"""Parse visitor User-Agent into device / OS / browser labels."""

from __future__ import annotations

import re


def _first(patterns: tuple[str, ...], text: str) -> str | None:
    for pattern in patterns:
        match = re.search(pattern, text, re.I)
        if match:
            return match.group(1) if match.lastindex else match.group(0)
    return None


def device_type_from_ua(user_agent: str | None) -> str | None:
    ua = (user_agent or "").strip()
    if not ua:
        return None
    if re.search(r"ipad|tablet|kindle|silk|playbook", ua, re.I):
        return "tablet"
    if re.search(
        r"mobile|iphone|ipod|android.*mobile|windows phone|blackberry", ua, re.I
    ):
        return "mobile"
    if re.search(r"android", ua, re.I) and not re.search(r"mobile", ua, re.I):
        return "tablet"
    return "desktop"


def os_from_ua(user_agent: str | None) -> str | None:
    ua = (user_agent or "").strip()
    if not ua:
        return None
    if re.search(r"android", ua, re.I):
        ver = _first((r"Android\s([\d._]+)",), ua)
        return f"Android {ver}" if ver else "Android"
    if re.search(r"iphone|ipad|ipod", ua, re.I):
        ver = _first((r"OS\s([\d_]+)",), ua)
        if ver:
            return f"iOS {ver.replace('_', '.')}"
        return "iOS"
    if re.search(r"windows nt 10", ua, re.I):
        return "Windows 10/11"
    if re.search(r"windows nt 6\.3", ua, re.I):
        return "Windows 8.1"
    if re.search(r"windows nt 6\.1", ua, re.I):
        return "Windows 7"
    if re.search(r"windows", ua, re.I):
        return "Windows"
    if re.search(r"mac os x", ua, re.I):
        ver = _first((r"Mac OS X\s([\d_]+)",), ua)
        if ver:
            return f"macOS {ver.replace('_', '.')}"
        return "macOS"
    if re.search(r"cros", ua, re.I):
        return "Chrome OS"
    if re.search(r"linux", ua, re.I):
        return "Linux"
    return None


def browser_from_ua(user_agent: str | None) -> str | None:
    ua = (user_agent or "").strip()
    if not ua:
        return None
    named = (
        (r"Edg(?:e|A|iOS)?/([\d.]+)", "Edge"),
        (r"OPR/([\d.]+)", "Opera"),
        (r"SamsungBrowser/([\d.]+)", "Samsung Internet"),
        (r"Firefox/([\d.]+)", "Firefox"),
        (r"CriOS/([\d.]+)", "Chrome"),
        (r"Chrome/([\d.]+)", "Chrome"),
        (r"Version/([\d.]+).*Safari/", "Safari"),
        (r"Safari/([\d.]+)", "Safari"),
    )
    for pattern, name in named:
        match = re.search(pattern, ua, re.I)
        if match:
            ver = match.group(1).split(".")[0]
            return f"{name} {ver}"
    return None


def parse_visitor_device(user_agent: str | None) -> dict[str, str | None]:
    return {
        "device_type": device_type_from_ua(user_agent),
        "device_os": os_from_ua(user_agent),
        "device_browser": browser_from_ua(user_agent),
    }
