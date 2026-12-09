"""Detect crawlers so presence analytics stay human-only."""

from __future__ import annotations

import re

_BOT_UA = re.compile(
    r"""
    bot|crawl|spider|slurp|scrapy|
    facebookexternalhit|facebot|meta-externalagent|meta-externalfetcher|
    meta-webindexer|
    twitterbot|linkedinbot|whatsapp|telegrambot|
    googlebot|bingbot|yandex|baiduspider|duckduckbot|applebot|
    bytespider|petalbot|semrush|ahrefs|mj12bot|dotbot|
    pingdom|uptimerobot|lighthouse|pagespeed|headlesschrome|
    python-requests|python-httpx|curl/|wget|httpclient|go-http-client
    """,
    re.I | re.X,
)

_META_IP = re.compile(
    r"^(?:173\.252\.|157\.240\.|69\.171\.|69\.63\.|31\.13\.|"
    r"66\.220\.|185\.60\.|204\.15\.|57\.144\.)"
)


def is_bot_user_agent(user_agent: str | None) -> bool:
    ua = (user_agent or "").strip()
    if not ua:
        return True
    return bool(_BOT_UA.search(ua))


def is_meta_crawler_ip(ip: str | None) -> bool:
    if not ip:
        return False
    return bool(_META_IP.match(ip.strip()))


def is_bot_presence(*, ip: str | None, user_agent: str | None) -> bool:
    if is_bot_user_agent(user_agent):
        return True
    if is_meta_crawler_ip(ip):
        return True
    return False
