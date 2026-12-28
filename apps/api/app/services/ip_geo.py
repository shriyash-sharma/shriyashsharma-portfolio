"""Approximate city / region / country from a public IP."""

from __future__ import annotations

import ipaddress
import logging
from typing import Any

import httpx

logger = logging.getLogger(__name__)

_LOOKUP_TIMEOUT = httpx.Timeout(4.0)
_USER_AGENT = "ShriyashSharmaPortfolio/1.0 (ip geo lookup)"


def public_ip(ip: str | None) -> str | None:
    if not ip or ip == "unknown":
        return None
    try:
        addr = ipaddress.ip_address(ip.strip())
    except ValueError:
        return None
    return None if not addr.is_global else str(addr)


def text_field(data: dict[str, Any], key: str) -> str | None:
    value = data.get(key)
    return value.strip()[:128] or None if isinstance(value, str) else None


def _normalize(
    *,
    city: str | None,
    region: str | None,
    country: str | None,
) -> dict[str, str | None] | None:
    city_s = (city or "").strip()[:128] or None
    region_s = (region or "").strip()[:128] or None
    country_s = (country or "").strip()[:128] or None
    if not any((city_s, region_s, country_s)):
        return None
    return {
        "city": city_s,
        "region": region_s,
        "country_name": country_s,
    }


async def _get_json(url: str) -> dict[str, Any] | None:
    try:
        async with httpx.AsyncClient(timeout=_LOOKUP_TIMEOUT) as client:
            resp = await client.get(url, headers={"User-Agent": _USER_AGENT})
        if resp.status_code != 200:
            return None
        data = resp.json()
    except (httpx.HTTPError, ValueError):
        return None
    return data if isinstance(data, dict) else None


async def _from_ipapi(ip: str) -> dict[str, str | None] | None:
    data = await _get_json(f"https://ipapi.co/{ip}/json/")
    if not data or data.get("error"):
        return None
    return _normalize(
        city=text_field(data, "city"),
        region=text_field(data, "region"),
        country=text_field(data, "country_name"),
    )


async def _from_ip_api(ip: str) -> dict[str, str | None] | None:
    data = await _get_json(
        f"http://ip-api.com/json/{ip}?fields=status,message,country,regionName,city"
    )
    if not data or data.get("status") != "success":
        return None
    return _normalize(
        city=text_field(data, "city"),
        region=text_field(data, "regionName"),
        country=text_field(data, "country"),
    )


async def _from_ipwho(ip: str) -> dict[str, str | None] | None:
    data = await _get_json(f"https://ipwho.is/{ip}")
    if not data or data.get("success") is False:
        return None
    return _normalize(
        city=text_field(data, "city"),
        region=text_field(data, "region"),
        country=text_field(data, "country"),
    )


async def lookup_ip(ip: str) -> dict[str, str | None] | None:
    for provider in (_from_ipapi, _from_ip_api, _from_ipwho):
        try:
            data = await provider(ip)
        except Exception:
            logger.exception("IP geo provider %s failed for %s", provider.__name__, ip)
            continue
        if data is not None:
            return data
    return None
