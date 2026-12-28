"""Run Alembic upgrades from process startup (Render free may skip preDeploy)."""

from __future__ import annotations

import logging
from pathlib import Path

from alembic import command
from alembic.config import Config

logger = logging.getLogger(__name__)


def run_alembic_upgrade_head() -> None:
    """Apply pending migrations against DATABASE_URL from the environment."""
    api_root = Path(__file__).resolve().parents[2]
    config = Config(str(api_root / "alembic.ini"))
    config.set_main_option(
        "script_location", str(api_root / "app" / "db" / "migrations")
    )
    logger.info("Running alembic upgrade head")
    command.upgrade(config, "head")
    logger.info("Alembic upgrade head finished")
