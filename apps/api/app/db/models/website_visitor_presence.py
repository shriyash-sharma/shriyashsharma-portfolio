"""Public-site visitor presence for dashboard analytics."""

from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, Index, Integer, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class WebsiteVisitorPresence(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """One row after a real browser stays briefly on the public site."""

    __tablename__ = "website_visitor_presences"
    __table_args__ = (
        Index("ix_website_visitor_presences_created_at", "created_at"),
        Index("ix_website_visitor_presences_ip_country", "ip_country"),
        Index("ix_website_visitor_presences_ip_city", "ip_city"),
        Index("ix_website_visitor_presences_landing_source", "landing_source"),
        Index("ix_website_visitor_presences_device_type", "device_type"),
        Index(
            "ix_website_visitor_presences_client_session_id",
            "client_session_id",
            unique=True,
        ),
    )

    ip_address: Mapped[str | None] = mapped_column(String(64), nullable=True)
    user_agent: Mapped[str | None] = mapped_column(String(512), nullable=True)
    client_session_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    dwell_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    page_dwells: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    page_path: Mapped[str | None] = mapped_column(String(512), nullable=True)
    referrer: Mapped[str | None] = mapped_column(String(512), nullable=True)
    landing_source: Mapped[str | None] = mapped_column(String(256), nullable=True)
    nav_type: Mapped[str | None] = mapped_column(String(32), nullable=True)
    device_type: Mapped[str | None] = mapped_column(String(32), nullable=True)
    device_os: Mapped[str | None] = mapped_column(String(64), nullable=True)
    device_browser: Mapped[str | None] = mapped_column(String(64), nullable=True)
    locale: Mapped[str | None] = mapped_column(String(32), nullable=True)

    ip_city: Mapped[str | None] = mapped_column(String(128), nullable=True)
    ip_region: Mapped[str | None] = mapped_column(String(128), nullable=True)
    ip_country: Mapped[str | None] = mapped_column(String(128), nullable=True)
    ip_lookup_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
