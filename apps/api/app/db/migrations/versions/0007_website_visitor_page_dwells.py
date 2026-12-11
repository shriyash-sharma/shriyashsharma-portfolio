"""website visitor per-page dwell map

Revision ID: 0007_website_visitor_page_dwells
Revises: 0006_website_visitor_dwell
"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0007_website_visitor_page_dwells"
down_revision: str | None = "0006_website_visitor_dwell"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "website_visitor_presences",
        sa.Column(
            "page_dwells",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=True,
        ),
    )


def downgrade() -> None:
    op.drop_column("website_visitor_presences", "page_dwells")
