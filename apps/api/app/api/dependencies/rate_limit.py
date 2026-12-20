"""Rate-limit dependencies for expensive public endpoints."""

import hmac

from fastapi import HTTPException, Request, status

from app.core.config import get_settings
from app.core.rate_limit import get_assistant_rate_limiter


def _is_trusted_proxy(request: Request, secret: str) -> bool:
    sent = request.headers.get("X-Internal-Proxy-Secret", "")
    return bool(sent) and hmac.compare_digest(sent.encode(), secret.encode())


def get_client_ip(request: Request) -> str:
    """Visitor IP used for rate limits and analytics.

    With INTERNAL_PROXY_SECRET set, the first X-Forwarded-For entry is only
    believed on requests from our own Next.js server (which sends the secret).
    Any other request is keyed by the last entry, the one the hosting proxy
    appended, which a caller cannot choose. Without the secret the old
    behaviour (first entry) is kept so the site keeps working until the
    secret is configured on both sides.
    """
    forwarded = [
        part.strip()
        for part in request.headers.get("X-Forwarded-For", "").split(",")
        if part.strip()
    ]
    secret = get_settings().internal_proxy_secret.strip()

    if forwarded:
        if not secret or _is_trusted_proxy(request, secret):
            return forwarded[0]
        return forwarded[-1]

    if request.client and request.client.host:
        return request.client.host

    return "unknown"


def get_edge_geo(request: Request) -> dict[str, str | None] | None:
    """Visitor city / region / country sent by our Next.js server.

    The web app reads them from Vercel's own geo headers. Like the forwarded
    IP, they are only believed from our server once INTERNAL_PROXY_SECRET is
    set; they feed analytics only, never access decisions.
    """
    secret = get_settings().internal_proxy_secret.strip()
    if secret and not _is_trusted_proxy(request, secret):
        return None

    def clean(name: str) -> str | None:
        value = request.headers.get(name, "").strip()[:128]
        return value or None

    geo = {
        "city": clean("X-Visitor-City"),
        "region": clean("X-Visitor-Region"),
        "country_name": clean("X-Visitor-Country"),
    }
    return geo if geo["country_name"] or geo["city"] else None


async def _enforce(
    request: Request,
    *,
    bucket: str,
    limit: int,
    window_seconds: float,
    message: str,
) -> None:
    settings = get_settings()
    if settings.app_env == "test" or limit <= 0:
        return
    allowed, retry_after = await get_assistant_rate_limiter().allow(
        f"{bucket}:{get_client_ip(request)}",
        limit=limit,
        window_seconds=window_seconds,
    )
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=message,
            headers={"Retry-After": str(retry_after)},
        )


async def enforce_login_rate_limit(request: Request) -> None:
    await _enforce(
        request,
        bucket="login-ip",
        limit=get_settings().login_rate_limit_per_ip,
        window_seconds=15 * 60.0,
        message="Too many sign-in attempts. Please wait and try again.",
    )


async def enforce_login_email_rate_limit(email: str) -> None:
    """Second login guard keyed by account, against attacks spread over many IPs."""
    settings = get_settings()
    if settings.app_env == "test" or settings.login_rate_limit_per_email <= 0:
        return
    allowed, retry_after = await get_assistant_rate_limiter().allow(
        f"login-email:{email.strip().lower()}",
        limit=settings.login_rate_limit_per_email,
        window_seconds=60 * 60.0,
    )
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many sign-in attempts. Please wait and try again.",
            headers={"Retry-After": str(retry_after)},
        )


async def enforce_search_rate_limit(request: Request) -> None:
    await _enforce(
        request,
        bucket="search",
        limit=get_settings().search_rate_limit_per_minute,
        window_seconds=60.0,
        message="Too many search requests from this address. Please wait a minute.",
    )


async def enforce_presence_rate_limit(request: Request) -> None:
    await _enforce(
        request,
        bucket="presence",
        limit=get_settings().presence_rate_limit_per_minute,
        window_seconds=60.0,
        message="Too many requests.",
    )


async def enforce_assistant_rate_limit(request: Request) -> None:
    settings = get_settings()
    if settings.app_env == "test" or settings.assistant_rate_limit_per_minute <= 0:
        return

    allowed, retry_after = await get_assistant_rate_limiter().allow(
        get_client_ip(request),
        limit=settings.assistant_rate_limit_per_minute,
        window_seconds=60.0,
    )
    if allowed:
        return

    raise HTTPException(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        detail=(
            "Too many assistant requests from this address. "
            "Please wait before trying again."
        ),
        headers={"Retry-After": str(retry_after)},
    )


async def enforce_ai_lab_rate_limit(request: Request) -> None:
    """Same per-minute limit as the assistant, but a separate bucket.

    Using the AI Lab no longer eats into a visitor's assistant quota (and the
    other way round).
    """
    settings = get_settings()
    if settings.app_env == "test" or settings.assistant_rate_limit_per_minute <= 0:
        return

    allowed, retry_after = await get_assistant_rate_limiter().allow(
        f"ai-lab:{get_client_ip(request)}",
        limit=settings.assistant_rate_limit_per_minute,
        window_seconds=60.0,
    )
    if allowed:
        return

    raise HTTPException(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        detail=(
            "Too many AI Lab requests from this address. "
            "Please wait a minute before trying again."
        ),
        headers={"Retry-After": str(retry_after)},
    )
