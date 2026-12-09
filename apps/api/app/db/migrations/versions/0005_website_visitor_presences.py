"""website visitor presence analytics

Revision ID: 0005_website_visitor_presences
Revises: 0004_knowledge_hnsw_index
Create Date: 2026-12-09
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0005_website_visitor_presences"
down_revision: str | None = "0004_knowledge_hnsw_index"
branch_labels: Sequence[str] | None = None
depends_on: Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "website_visitor_presences",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("ip_address", sa.String(length=64), nullable=True),
        sa.Column("user_agent", sa.String(length=512), nullable=True),
        sa.Column("page_path", sa.String(length=512), nullable=True),
        sa.Column("referrer", sa.String(length=512), nullable=True),
        sa.Column("landing_source", sa.String(length=256), nullable=True),
        sa.Column("nav_type", sa.String(length=32), nullable=True),
        sa.Column("device_type", sa.String(length=32), nullable=True),
        sa.Column("device_os", sa.String(length=64), nullable=True),
        sa.Column("device_browser", sa.String(length=64), nullable=True),
        sa.Column("locale", sa.String(length=32), nullable=True),
        sa.Column("ip_city", sa.String(length=128), nullable=True),
        sa.Column("ip_region", sa.String(length=128), nullable=True),
        sa.Column("ip_country", sa.String(length=128), nullable=True),
        sa.Column("ip_lookup_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
    )
    op.create_index(
        "ix_website_visitor_presences_created_at",
        "website_visitor_presences",
        ["created_at"],
    )
    op.create_index(
        "ix_website_visitor_presences_ip_country",
        "website_visitor_presences",
        ["ip_country"],
    )
    op.create_index(
        "ix_website_visitor_presences_ip_city",
        "website_visitor_presences",
        ["ip_city"],
    )
    op.create_index(
        "ix_website_visitor_presences_landing_source",
        "website_visitor_presences",
        ["landing_source"],
    )
    op.create_index(
        "ix_website_visitor_presences_device_type",
        "website_visitor_presences",
        ["device_type"],
    )


def downgrade() -> None:
    op.drop_index(
        "ix_website_visitor_presences_device_type",
        table_name="website_visitor_presences",
    )
    op.drop_index(
        "ix_website_visitor_presences_landing_source",
        table_name="website_visitor_presences",
    )
    op.drop_index(
        "ix_website_visitor_presences_ip_city",
        table_name="website_visitor_presences",
    )
    op.drop_index(
        "ix_website_visitor_presences_ip_country",
        table_name="website_visitor_presences",
    )
    op.drop_index(
        "ix_website_visitor_presences_created_at",
        table_name="website_visitor_presences",
    )
    op.drop_table("website_visitor_presences")
