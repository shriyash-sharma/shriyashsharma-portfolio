"""Authenticated dashboard report for website visitor presence."""

from datetime import date

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy.exc import ProgrammingError

from app.api.dependencies.auth import CurrentAdminUser
from app.api.dependencies.database import DbSessionDep
from app.schemas.website_visitor import WebsiteVisitorPresenceReport
from app.services.website_visitor_presence import presence_report

router = APIRouter(prefix="/admin/visitors", tags=["admin-visitors"])


@router.get("", response_model=WebsiteVisitorPresenceReport)
async def website_visitors(
    _: CurrentAdminUser,
    session: DbSessionDep,
    start: date | None = None,
    end: date | None = None,
    search: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
) -> WebsiteVisitorPresenceReport:
    try:
        return await presence_report(
            session,
            start=start,
            end=end,
            search=search,
            skip=skip,
            limit=limit,
        )
    except ProgrammingError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Visitor analytics table is not ready yet. "
                "Wait for the API redeploy (migrations) and retry."
            ),
        ) from exc
