"""Schemas for public-site visitor presence."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class RecordVisitorPresenceRequest(BaseModel):
    path: str | None = Field(None, max_length=512)
    referrer: str | None = Field(None, max_length=512)
    locale: str | None = Field(None, max_length=32)
    landing_source: str | None = Field(None, max_length=256)
    nav_type: str | None = Field(None, max_length=32)
    session_id: str | None = Field(None, max_length=64)
    dwell_seconds: int | None = Field(None, ge=0, le=604800)
    page_dwells: dict[str, int] | None = None


class WebsiteVisitorCountItem(BaseModel):
    name: str
    count: int


class WebsiteVisitorPresenceSummary(BaseModel):
    total: int
    unique_ips: int
    today_count: int
    last_7d_count: int
    top_countries: list[WebsiteVisitorCountItem] = Field(default_factory=list)
    top_cities: list[WebsiteVisitorCountItem] = Field(default_factory=list)
    top_landing_sources: list[WebsiteVisitorCountItem] = Field(default_factory=list)
    top_device_types: list[WebsiteVisitorCountItem] = Field(default_factory=list)
    top_pages: list[WebsiteVisitorCountItem] = Field(default_factory=list)
    avg_dwell_seconds: int | None = None


class WebsiteVisitorPresenceItem(BaseModel):
    id: UUID
    ip_address: str | None = None
    place: str | None = None
    ip_city: str | None = None
    ip_region: str | None = None
    ip_country: str | None = None
    page_path: str | None = None
    referrer: str | None = None
    landing_source: str | None = None
    nav_type: str | None = None
    device_type: str | None = None
    device_os: str | None = None
    device_browser: str | None = None
    locale: str | None = None
    dwell_seconds: int | None = None
    page_dwells: dict[str, int] | None = None
    created_at: datetime


class WebsiteVisitorPresenceReport(BaseModel):
    summary: WebsiteVisitorPresenceSummary
    items: list[WebsiteVisitorPresenceItem]
    total: int
    skip: int
    limit: int
