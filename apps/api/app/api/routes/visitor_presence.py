"""Public visitor presence ping for the marketing site."""

from fastapi import APIRouter, BackgroundTasks, Depends, Request, status

from app.api.dependencies.database import DbSessionDep
from app.api.dependencies.rate_limit import (
    enforce_presence_rate_limit,
    get_client_ip,
    get_edge_geo,
)
from app.schemas.website_visitor import RecordVisitorPresenceRequest
from app.services.visitor_bots import is_bot_presence
from app.services.website_visitor_presence import (
    record_presence,
    resolve_pending_presences,
)

router = APIRouter(prefix="/visitor", tags=["visitor-presence"])


@router.post(
    "/presence",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(enforce_presence_rate_limit)],
)
async def record_visitor_presence(
    request: Request,
    payload: RecordVisitorPresenceRequest,
    db: DbSessionDep,
    background_tasks: BackgroundTasks,
) -> None:
    ip = get_client_ip(request)
    user_agent = request.headers.get("user-agent")
    if is_bot_presence(ip=ip, user_agent=user_agent):
        return
    row = await record_presence(
        db,
        ip=None if ip == "unknown" else ip,
        user_agent=user_agent,
        page_path=payload.path,
        referrer=payload.referrer,
        locale=payload.locale,
        landing_source=payload.landing_source,
        nav_type=payload.nav_type,
        client_session_id=payload.session_id,
        dwell_seconds=payload.dwell_seconds,
        page_dwells=payload.page_dwells,
        edge_geo=get_edge_geo(request),
    )
    if row is not None:
        background_tasks.add_task(resolve_pending_presences)
