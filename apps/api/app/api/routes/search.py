from fastapi import APIRouter, Depends

from app.api.dependencies.rate_limit import enforce_search_rate_limit
from app.schemas.search import SearchRequest, SearchResponse
from app.services.search_service import semantic_search

router = APIRouter(prefix="/search", tags=["search"])


@router.post(
    "",
    response_model=SearchResponse,
    dependencies=[Depends(enforce_search_rate_limit)],
)
async def search(payload: SearchRequest) -> SearchResponse:
    return await semantic_search(payload)
