"""Visits are stored only after a stay of at least four seconds."""

import asyncio
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.db.models.website_visitor_presence import WebsiteVisitorPresence
from app.services.website_visitor_presence import record_presence


def _record(
    dwell: int | None, existing: WebsiteVisitorPresence | None = None
) -> tuple[WebsiteVisitorPresence | None, MagicMock]:
    db = MagicMock()
    db.scalar = AsyncMock(return_value=existing)
    db.commit = AsyncMock()
    db.refresh = AsyncMock()
    row = asyncio.run(
        record_presence(
            db,
            ip="49.36.10.21",
            user_agent="Mozilla/5.0",
            page_path="/",
            referrer=None,
            locale=None,
            client_session_id="sess-1",
            dwell_seconds=dwell,
        )
    )
    return row, db


@pytest.mark.parametrize("dwell", [None, 0, 3])
def test_short_stay_is_not_stored(dwell: int | None) -> None:
    row, db = _record(dwell)
    assert row is None
    db.add.assert_not_called()
    db.commit.assert_not_awaited()


def test_four_second_stay_is_stored() -> None:
    row, db = _record(4)
    assert row is not None
    assert row.dwell_seconds == 4
    db.add.assert_called_once_with(row)


def test_heartbeat_updates_the_saved_visit() -> None:
    saved = WebsiteVisitorPresence(client_session_id="sess-1", dwell_seconds=4)
    row, db = _record(19, saved)
    assert row is saved
    assert saved.dwell_seconds == 19
    db.add.assert_not_called()
