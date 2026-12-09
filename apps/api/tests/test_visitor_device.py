from app.services.visitor_device import parse_visitor_device


def test_mac_chrome_desktop() -> None:
    ua = (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"
    )
    parsed = parse_visitor_device(ua)
    assert parsed["device_type"] == "desktop"
    assert parsed["device_os"] == "macOS 10.15.7"
    assert parsed["device_browser"] == "Chrome 158"


def test_android_chrome_mobile() -> None:
    ua = (
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
    )
    parsed = parse_visitor_device(ua)
    assert parsed["device_type"] == "mobile"
    assert parsed["device_os"] == "Android 14"
    assert parsed["device_browser"] == "Chrome 120"
