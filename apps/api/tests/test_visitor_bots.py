from app.services.visitor_bots import (
    is_bot_presence,
    is_bot_user_agent,
    is_meta_crawler_ip,
)


def test_meta_webindexer_is_bot() -> None:
    ua = (
        "Mozilla/5.0 (compatible; meta-webindexer/1.0; "
        "+https://developers.facebook.com/docs/sharing/webmasters/crawler)"
    )
    assert is_bot_user_agent(ua)
    assert is_bot_presence(ip="1.2.3.4", user_agent=ua)


def test_meta_ip_alone_is_bot() -> None:
    assert is_meta_crawler_ip("173.252.70.43")
    assert is_bot_presence(
        ip="173.252.70.43",
        user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/158",
    )


def test_real_browser_is_not_bot() -> None:
    ua = (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"
    )
    assert not is_bot_user_agent(ua)
    assert not is_bot_presence(ip="106.195.13.96", user_agent=ua)


def test_empty_ua_is_bot() -> None:
    assert is_bot_presence(ip="8.8.8.8", user_agent=None)
    assert is_bot_presence(ip="8.8.8.8", user_agent="")
