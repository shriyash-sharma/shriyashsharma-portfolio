"""website visitor dwell seconds

Revision ID: 0006_website_visitor_dwell
Revises: 0005_website_visitor_presences
"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0006_website_visitor_dwell"
down_revision: str | None = "0005_website_visitor_presences"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "website_visitor_presences",
        sa.Column("client_session_id", sa.String(length=64), nullable=True),
    )
    op.add_column(
        "website_visitor_presences",
        sa.Column("dwell_seconds", sa.Integer(), nullable=True),
    )
    op.create_index(
        "ix_website_visitor_presences_client_session_id",
        "website_visitor_presences",
        ["client_session_id"],
        unique=True,
    )


def downgrade() -> None:
    op.drop_index(
        "ix_website_visitor_presences_client_session_id",
        table_name="website_visitor_presences",
    )
    op.drop_column("website_visitor_presences", "dwell_seconds")
    op.drop_column("website_visitor_presences", "client_session_id")
