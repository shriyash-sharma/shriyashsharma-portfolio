"""Login/search/presence limits and spoof-resistant client IP detection."""

from collections.abc import Callable, Iterator
from typing import Any

import pytest
from fastapi import HTTPException
from starlette.requests import Request

from app.api.dependencies import rate_limit as rl
from app.core.config import Settings
from app.core.rate_limit import get_assistant_rate_limiter

SettingsFactory = Callable[..., Settings]


def make_request(headers: dict[str, str], client_host: str = "10.0.0.1") -> Request:
    scope = {
        "type": "http",
        "method": "POST",
        "path": "/",
        "headers": [(k.lower().encode(), v.encode()) for k, v in headers.items()],
        "client": (client_host, 1234),
    }
    return Request(scope)


@pytest.fixture
def settings(monkeypatch: pytest.MonkeyPatch) -> Iterator[SettingsFactory]:
    def use(**overrides: Any) -> Settings:
        value = Settings(app_env="development", **overrides)
        monkeypatch.setattr(rl, "get_settings", lambda: value)
        return value

    get_assistant_rate_limiter()._hits.clear()  # noqa: SLF001
    yield use
    get_assistant_rate_limiter()._hits.clear()  # noqa: SLF001


def test_without_secret_first_forwarded_ip_is_used(settings: SettingsFactory) -> None:
    settings(internal_proxy_secret="")
    request = make_request({"X-Forwarded-For": "1.1.1.1, 2.2.2.2"})
    assert rl.get_client_ip(request) == "1.1.1.1"


def test_with_secret_trusted_proxy_keeps_visitor_ip(settings: SettingsFactory) -> None:
    settings(internal_proxy_secret="s3cret")
    request = make_request(
        {"X-Forwarded-For": "1.1.1.1, 9.9.9.9", "X-Internal-Proxy-Secret": "s3cret"}
    )
    assert rl.get_client_ip(request) == "1.1.1.1"


def test_with_secret_spoofed_header_falls_back_to_proxy_seen_ip(
    settings: SettingsFactory,
) -> None:
    settings(internal_proxy_secret="s3cret")
    spoofed = make_request({"X-Forwarded-For": "6.6.6.6, 203.0.113.7"})
    assert rl.get_client_ip(spoofed) == "203.0.113.7"
    wrong = make_request(
        {"X-Forwarded-For": "6.6.6.6, 203.0.113.7", "X-Internal-Proxy-Secret": "nope"}
    )
    assert rl.get_client_ip(wrong) == "203.0.113.7"


def test_no_forwarded_header_uses_socket_peer(settings: SettingsFactory) -> None:
    settings()
    assert (
        rl.get_client_ip(make_request({}, client_host="198.51.100.4")) == "198.51.100.4"
    )


@pytest.mark.asyncio
async def test_login_ip_limit_blocks_sixth_attempt(settings: SettingsFactory) -> None:
    settings(login_rate_limit_per_ip=5)
    request = make_request({"X-Forwarded-For": "1.2.3.4"})
    for _ in range(5):
        await rl.enforce_login_rate_limit(request)
    with pytest.raises(HTTPException) as error:
        await rl.enforce_login_rate_limit(request)
    assert error.value.status_code == 429
    assert error.value.headers and error.value.headers["Retry-After"]


@pytest.mark.asyncio
async def test_login_email_limit_is_case_insensitive(settings: SettingsFactory) -> None:
    settings(login_rate_limit_per_email=2)
    await rl.enforce_login_email_rate_limit("Admin@Example.com")
    await rl.enforce_login_email_rate_limit("admin@example.com ")
    with pytest.raises(HTTPException) as error:
        await rl.enforce_login_email_rate_limit("ADMIN@example.com")
    assert error.value.status_code == 429


@pytest.mark.asyncio
async def test_spoofing_ip_does_not_reset_limit_when_secret_set(
    settings: SettingsFactory,
) -> None:
    settings(internal_proxy_secret="s3cret", search_rate_limit_per_minute=3)
    for i in range(3):
        await rl.enforce_search_rate_limit(
            make_request({"X-Forwarded-For": f"6.6.6.{i}, 203.0.113.7"})
        )
    with pytest.raises(HTTPException):
        await rl.enforce_search_rate_limit(
            make_request({"X-Forwarded-For": "6.6.6.99, 203.0.113.7"})
        )


@pytest.mark.asyncio
async def test_presence_limit_and_buckets_are_separate(
    settings: SettingsFactory,
) -> None:
    settings(presence_rate_limit_per_minute=2, search_rate_limit_per_minute=2)
    request = make_request({"X-Forwarded-For": "5.5.5.5"})
    await rl.enforce_presence_rate_limit(request)
    await rl.enforce_presence_rate_limit(request)
    with pytest.raises(HTTPException):
        await rl.enforce_presence_rate_limit(request)
    # Search has its own bucket, so it is still allowed.
    await rl.enforce_search_rate_limit(request)


@pytest.mark.asyncio
async def test_limits_disabled_in_test_env_and_when_zero(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(
        rl, "get_settings", lambda: Settings(app_env="test", login_rate_limit_per_ip=1)
    )
    request = make_request({"X-Forwarded-For": "7.7.7.7"})
    for _ in range(5):
        await rl.enforce_login_rate_limit(request)
    monkeypatch.setattr(
        rl,
        "get_settings",
        lambda: Settings(app_env="development", search_rate_limit_per_minute=0),
    )
    for _ in range(5):
        await rl.enforce_search_rate_limit(request)


def test_edge_geo_read_from_our_headers(settings: SettingsFactory) -> None:
    settings(internal_proxy_secret="")
    request = make_request({"X-Visitor-City": "Pune", "X-Visitor-Country": "India"})
    assert rl.get_edge_geo(request) == {
        "city": "Pune",
        "region": None,
        "country_name": "India",
    }


def test_edge_geo_absent_returns_none(settings: SettingsFactory) -> None:
    settings(internal_proxy_secret="")
    assert rl.get_edge_geo(make_request({})) is None


def test_edge_geo_needs_secret_when_configured(settings: SettingsFactory) -> None:
    settings(internal_proxy_secret="s3cret")
    headers = {"X-Visitor-City": "Pune", "X-Visitor-Country": "India"}
    assert rl.get_edge_geo(make_request(headers)) is None
    trusted = make_request({**headers, "X-Internal-Proxy-Secret": "s3cret"})
    geo = rl.get_edge_geo(trusted)
    assert geo is not None
    assert geo["country_name"] == "India"
