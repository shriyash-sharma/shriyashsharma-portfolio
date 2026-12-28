"""Record and summarise public-site visitor presence."""

from __future__ import annotations

import asyncio
import logging
from datetime import UTC, date, datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

from sqlalchemy import ColumnElement, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import InstrumentedAttribute

from app.db.models.website_visitor_presence import WebsiteVisitorPresence
from app.db.session import AsyncSessionLocal
from app.schemas.website_visitor import (
    WebsiteVisitorCountItem,
    WebsiteVisitorPresenceItem,
    WebsiteVisitorPresenceReport,
    WebsiteVisitorPresenceSummary,
)
from app.services.ip_geo import lookup_ip, public_ip, text_field
from app.services.visitor_device import parse_visitor_device

logger = logging.getLogger(__name__)

_IST = ZoneInfo("Asia/Kolkata")
_BACKGROUND_BATCH = 20
_background_lock = asyncio.Lock()

_BOT_UA_FRAGMENTS = (
    "%bot%",
    "%crawl%",
    "%spider%",
    "%meta-webindexer%",
    "%facebookexternalhit%",
    "%meta-external%",
    "%bytespider%",
    "%semrush%",
    "%ahrefs%",
    "%python-requests%",
    "%python-httpx%",
)
_META_IP_PREFIXES = (
    "173.252.%",
    "157.240.%",
    "69.171.%",
    "69.63.%",
    "31.13.%",
    "66.220.%",
    "185.60.%",
    "204.15.%",
    "57.144.%",
)


def _human_only_clauses() -> list[ColumnElement[bool]]:
    ua = WebsiteVisitorPresence.user_agent
    ip = WebsiteVisitorPresence.ip_address
    not_bot_ua = [~ua.ilike(fragment) for fragment in _BOT_UA_FRAGMENTS]
    has_ua = ua.is_not(None) & (ua != "")
    not_meta_ip = [~ip.like(prefix) for prefix in _META_IP_PREFIXES]
    return [has_ua, *not_bot_ua, *not_meta_ip]


def _is_bot_visit(ip: str | None, user_agent: str | None) -> bool:
    """Same rules as _human_only_clauses, applied before anything is stored."""
    ua = (user_agent or "").strip().lower()
    if not ua:
        return True
    tokens = (
        "bot",
        "crawl",
        "spider",
        "meta-webindexer",
        "facebookexternalhit",
        "meta-external",
        "bytespider",
        "semrush",
        "ahrefs",
        "python-requests",
        "python-httpx",
    )
    if any(token in ua for token in tokens):
        return True
    address = (ip or "").strip()
    return any(address.startswith(prefix.rstrip("%")) for prefix in _META_IP_PREFIXES)


def _ist_day_bounds(
    start: date | None, end: date | None
) -> tuple[datetime | None, datetime | None]:
    lo = datetime.combine(start, datetime.min.time(), tzinfo=_IST) if start else None
    hi = (
        datetime.combine(end + timedelta(days=1), datetime.min.time(), tzinfo=_IST)
        if end
        else None
    )
    return lo, hi


# Shorter stays are bounces and are never stored. Keep in step with
# PRESENCE_DWELL_MS in the web app.
MIN_LOGGED_DWELL_SECONDS = 4
_MAX_DWELL_SECONDS = 7 * 24 * 3600
_MAX_PAGE_DWELLS = 40


def _clamp_dwell(dwell_seconds: int | None) -> int:
    try:
        value = int(dwell_seconds or 0)
    except (TypeError, ValueError):
        return 0
    return max(0, min(value, _MAX_DWELL_SECONDS))


def _normalize_page_dwells(raw: dict[str, Any] | None) -> dict[str, int] | None:
    if not isinstance(raw, dict) or not raw:
        return None
    cleaned: dict[str, int] = {}
    for key, value in raw.items():
        path = str(key or "").strip()[:512]
        if not path.startswith("/"):
            continue
        seconds = _clamp_dwell(value if isinstance(value, int) else None)
        if seconds <= 0:
            continue
        cleaned[path] = max(cleaned.get(path, 0), seconds)
        if len(cleaned) >= _MAX_PAGE_DWELLS:
            break
    return cleaned or None


def _merge_page_dwells(
    existing: dict[str, Any] | None, incoming: dict[str, int] | None
) -> dict[str, int] | None:
    if not incoming:
        return existing if isinstance(existing, dict) else None
    merged: dict[str, int] = {}
    if isinstance(existing, dict):
        for key, value in existing.items():
            path = str(key or "").strip()[:512]
            if not path.startswith("/"):
                continue
            seconds = _clamp_dwell(value if isinstance(value, int) else None)
            if seconds > 0:
                merged[path] = seconds
    for path, seconds in incoming.items():
        merged[path] = max(merged.get(path, 0), seconds)
    if len(merged) > _MAX_PAGE_DWELLS:
        top = sorted(merged.items(), key=lambda item: item[1], reverse=True)
        merged = dict(top[:_MAX_PAGE_DWELLS])
    return merged or None


async def record_presence(
    db: AsyncSession,
    *,
    ip: str | None,
    user_agent: str | None,
    page_path: str | None,
    referrer: str | None,
    locale: str | None,
    landing_source: str | None = None,
    nav_type: str | None = None,
    client_session_id: str | None = None,
    dwell_seconds: int | None = None,
    page_dwells: dict[str, Any] | None = None,
    edge_geo: dict[str, str | None] | None = None,
) -> WebsiteVisitorPresence | None:
    """Create or update a visit.

    Returns None for bots and for stays too short to log.
    """
    if _is_bot_visit(ip, user_agent):
        return None
    dwell = _clamp_dwell(dwell_seconds)
    pages = _normalize_page_dwells(page_dwells)
    sid = (client_session_id or "").strip()[:64] or None
    if sid:
        existing = await db.scalar(
            select(WebsiteVisitorPresence).where(
                WebsiteVisitorPresence.client_session_id == sid
            )
        )
        if existing is not None:
            if dwell > (existing.dwell_seconds or 0):
                existing.dwell_seconds = dwell
            merged = _merge_page_dwells(existing.page_dwells, pages)
            if merged is not None:
                existing.page_dwells = merged
            if existing.ip_country is None and edge_geo:
                _apply_geo(existing, edge_geo)
            await db.commit()
            await db.refresh(existing)
            return existing

    if dwell < MIN_LOGGED_DWELL_SECONDS:
        return None

    device = parse_visitor_device(user_agent)
    row = WebsiteVisitorPresence(
        ip_address=(ip or None) and ip[:64],
        user_agent=(user_agent or None) and user_agent[:512],
        client_session_id=sid,
        dwell_seconds=dwell or None,
        page_dwells=pages,
        page_path=(page_path or None) and page_path[:512],
        referrer=(referrer or None) and referrer[:512],
        landing_source=(landing_source or None) and landing_source[:256],
        nav_type=(nav_type or None) and nav_type[:32],
        device_type=device["device_type"],
        device_os=(device["device_os"] or None) and device["device_os"][:64],
        device_browser=(device["device_browser"] or None)
        and device["device_browser"][:64],
        locale=(locale or None) and locale[:32],
    )
    if edge_geo:
        # Location from the hosting edge (Vercel): no third-party lookup needed.
        _apply_geo(row, edge_geo)
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return row


def _apply_geo(row: WebsiteVisitorPresence, geo: dict[str, str | None]) -> None:
    row.ip_city = text_field(geo, "city")
    row.ip_region = text_field(geo, "region")
    row.ip_country = text_field(geo, "country_name")
    row.ip_lookup_at = datetime.now(UTC)


async def _resolve_row(row: WebsiteVisitorPresence) -> bool:
    if row.ip_lookup_at is not None:
        return False
    now = datetime.now(UTC)
    ip = public_ip(row.ip_address)
    data = await lookup_ip(ip) if ip else None
    if data is not None:
        row.ip_city = text_field(data, "city")
        row.ip_region = text_field(data, "region")
        row.ip_country = text_field(data, "country_name")
    if data is not None or ip is None:
        row.ip_lookup_at = now
        return True
    return False


async def resolve_pending_presences() -> None:
    if _background_lock.locked():
        return
    async with _background_lock:
        try:
            async with AsyncSessionLocal() as db:
                rows = (
                    await db.scalars(
                        select(WebsiteVisitorPresence)
                        .where(WebsiteVisitorPresence.ip_lookup_at.is_(None))
                        .order_by(WebsiteVisitorPresence.created_at.desc())
                        .limit(_BACKGROUND_BATCH)
                    )
                ).all()
                changed = False
                for row in rows:
                    if await _resolve_row(row):
                        changed = True
                if changed:
                    await db.commit()
        except Exception:
            logger.exception("Website visitor presence geo resolve failed")


def _place(row: WebsiteVisitorPresence) -> str | None:
    parts = [p for p in (row.ip_city, row.ip_region, row.ip_country) if p]
    return ", ".join(dict.fromkeys(parts)) or None


def _fill_device_from_ua(row: WebsiteVisitorPresence) -> bool:
    if row.device_type and row.device_os and row.device_browser:
        return False
    if not row.user_agent:
        return False
    device = parse_visitor_device(row.user_agent)
    changed = False
    if not row.device_type and device["device_type"]:
        row.device_type = device["device_type"]
        changed = True
    if not row.device_os and device["device_os"]:
        row.device_os = device["device_os"][:64]
        changed = True
    if not row.device_browser and device["device_browser"]:
        row.device_browser = device["device_browser"][:64]
        changed = True
    return changed


async def _top_counts(
    db: AsyncSession,
    column: InstrumentedAttribute[str | None],
    *,
    clauses: list[ColumnElement[bool]],
    limit: int = 10,
) -> list[WebsiteVisitorCountItem]:
    result = await db.execute(
        select(column, func.count())
        .where(*clauses, column.is_not(None), column != "")
        .group_by(column)
        .order_by(func.count().desc())
        .limit(limit)
    )
    return [
        WebsiteVisitorCountItem(name=str(name), count=int(count))
        for name, count in result.all()
    ]


async def presence_report(
    db: AsyncSession,
    *,
    start: date | None = None,
    end: date | None = None,
    search: str | None = None,
    skip: int = 0,
    limit: int = 50,
) -> WebsiteVisitorPresenceReport:
    pending = (
        await db.scalars(
            select(WebsiteVisitorPresence)
            .where(WebsiteVisitorPresence.ip_lookup_at.is_(None))
            .order_by(WebsiteVisitorPresence.created_at.desc())
            .limit(25)
        )
    ).all()
    for row in pending:
        await _resolve_row(row)

    needs_device = (
        await db.scalars(
            select(WebsiteVisitorPresence)
            .where(
                WebsiteVisitorPresence.user_agent.is_not(None),
                WebsiteVisitorPresence.device_type.is_(None),
            )
            .order_by(WebsiteVisitorPresence.created_at.desc())
            .limit(50)
        )
    ).all()
    device_changed = False
    for row in needs_device:
        if _fill_device_from_ua(row):
            device_changed = True
    if pending or device_changed:
        await db.commit()

    lo, hi = _ist_day_bounds(start, end)
    base_clauses = [*_human_only_clauses()]
    if lo is not None:
        base_clauses.append(WebsiteVisitorPresence.created_at >= lo)
    if hi is not None:
        base_clauses.append(WebsiteVisitorPresence.created_at < hi)
    if search and search.strip():
        q = f"%{search.strip()}%"
        base_clauses.append(
            or_(
                WebsiteVisitorPresence.ip_city.ilike(q),
                WebsiteVisitorPresence.ip_region.ilike(q),
                WebsiteVisitorPresence.ip_country.ilike(q),
                WebsiteVisitorPresence.ip_address.ilike(q),
                WebsiteVisitorPresence.page_path.ilike(q),
                WebsiteVisitorPresence.landing_source.ilike(q),
                WebsiteVisitorPresence.device_type.ilike(q),
                WebsiteVisitorPresence.device_os.ilike(q),
                WebsiteVisitorPresence.device_browser.ilike(q),
            )
        )

    total = int(
        await db.scalar(
            select(func.count())
            .select_from(WebsiteVisitorPresence)
            .where(*base_clauses)
        )
        or 0
    )
    unique_ips = int(
        await db.scalar(
            select(func.count(func.distinct(WebsiteVisitorPresence.ip_address))).where(
                *base_clauses,
                WebsiteVisitorPresence.ip_address.is_not(None),
            )
        )
        or 0
    )

    today = datetime.now(_IST).date()
    today_lo, today_hi = _ist_day_bounds(today, today)
    week_lo, _ = _ist_day_bounds(today - timedelta(days=6), today)
    human = _human_only_clauses()
    today_count = int(
        await db.scalar(
            select(func.count())
            .select_from(WebsiteVisitorPresence)
            .where(
                WebsiteVisitorPresence.created_at >= today_lo,
                WebsiteVisitorPresence.created_at < today_hi,
                *human,
            )
        )
        or 0
    )
    last_7d_count = int(
        await db.scalar(
            select(func.count())
            .select_from(WebsiteVisitorPresence)
            .where(WebsiteVisitorPresence.created_at >= week_lo, *human)
        )
        or 0
    )

    top_countries = await _top_counts(
        db, WebsiteVisitorPresence.ip_country, clauses=base_clauses
    )
    top_cities = await _top_counts(
        db, WebsiteVisitorPresence.ip_city, clauses=base_clauses
    )
    top_landing_sources = await _top_counts(
        db, WebsiteVisitorPresence.landing_source, clauses=base_clauses
    )
    top_device_types = await _top_counts(
        db, WebsiteVisitorPresence.device_type, clauses=base_clauses
    )
    top_pages = await _top_counts(
        db, WebsiteVisitorPresence.page_path, clauses=base_clauses
    )
    avg_dwell_raw = await db.scalar(
        select(func.avg(WebsiteVisitorPresence.dwell_seconds)).where(
            WebsiteVisitorPresence.dwell_seconds.is_not(None),
            *base_clauses,
        )
    )
    avg_dwell_seconds = (
        int(round(float(avg_dwell_raw))) if avg_dwell_raw is not None else None
    )

    rows = (
        await db.scalars(
            select(WebsiteVisitorPresence)
            .where(*base_clauses)
            .order_by(WebsiteVisitorPresence.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
    ).all()

    items = [
        WebsiteVisitorPresenceItem(
            id=row.id,
            ip_address=row.ip_address,
            place=_place(row),
            ip_city=row.ip_city,
            ip_region=row.ip_region,
            ip_country=row.ip_country,
            page_path=row.page_path,
            referrer=row.referrer,
            landing_source=row.landing_source,
            nav_type=row.nav_type,
            device_type=row.device_type,
            device_os=row.device_os,
            device_browser=row.device_browser,
            locale=row.locale,
            dwell_seconds=row.dwell_seconds,
            page_dwells=(
                {
                    str(k): int(v)
                    for k, v in row.page_dwells.items()
                    if isinstance(k, str) and isinstance(v, (int, float))
                }
                if isinstance(row.page_dwells, dict)
                else None
            ),
            created_at=row.created_at,
        )
        for row in rows
    ]

    return WebsiteVisitorPresenceReport(
        summary=WebsiteVisitorPresenceSummary(
            total=total,
            unique_ips=unique_ips,
            today_count=today_count,
            last_7d_count=last_7d_count,
            top_countries=top_countries,
            top_cities=top_cities,
            top_landing_sources=top_landing_sources,
            top_device_types=top_device_types,
            top_pages=top_pages,
            avg_dwell_seconds=avg_dwell_seconds,
        ),
        items=items,
        total=total,
        skip=skip,
        limit=limit,
    )
