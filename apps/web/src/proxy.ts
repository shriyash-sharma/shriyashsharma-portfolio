/**
 * Edge request coordination for the Next.js application.
 *
 * This proxy enforces two platform-wide concerns before a request reaches the
 * route tree: dashboard session gating and locale normalization. It keeps the
 * default locale unprefixed, rewrites non-default locale paths back onto the
 * shared route tree, and redirects unauthenticated dashboard traffic to login.
 *
 * Architectural role:
 * - Preserve same-origin session behavior for dashboard pages.
 * - Keep locale-aware routing orthogonal to page implementation details.
 * - Allow localized content expansion without duplicating the app structure.
 */

import { NextRequest, NextResponse } from "next/server";
import { dashboardAuthCookieName } from "@/lib/auth/constants";
import {
  defaultLocale,
  getPathLocale,
  isLocale,
  localeRoutingEnabled,
  localizePath,
  stripLocaleFromPath,
} from "@/lib/i18n/config";
import { getPreferredLocale, localeCookieName } from "@/lib/i18n/routing";
import { checkGlobalApiRateLimit, getRequestClientIp } from "@/lib/api/rate-limit";

const localeCookieOptions = {
  path: "/",
  sameSite: "lax",
  // Browsers ignore Secure cookies on plain-http localhost, so only set it in production.
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 24 * 365,
} as const;

const PUBLIC_FILE = /\.(.*)$/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Blanket per-IP ceiling for every API route, on top of each route's own limit.
  if (pathname.startsWith("/api")) {
    const rate = checkGlobalApiRateLimit(getRequestClientIp(request));
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  const normalizedPath = stripLocaleFromPath(pathname);
  const hasDashboardSession = request.cookies.has(dashboardAuthCookieName);

  if (normalizedPath.startsWith("/dashboard") && !hasDashboardSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", normalizedPath);
    return NextResponse.redirect(url);
  }

  // Do not redirect /login → /dashboard based on cookie presence alone.
  // Stale tokens are validated on the login page via /auth/session.

  const pathLocale = getPathLocale(pathname);

  // Locale-prefixed URLs are not publicly served until full translations ship.
  // Permanent redirect consolidates signals on unprefixed English canonicals.
  if (!localeRoutingEnabled && pathLocale !== defaultLocale) {
    const url = request.nextUrl.clone();
    url.pathname = stripLocaleFromPath(pathname);
    return NextResponse.redirect(url, 308);
  }

  const preferredLocale = getPreferredLocale(
    request.headers.get("accept-language")
  );
  const cookieLocale = request.cookies.get(localeCookieName)?.value;

  if (pathLocale !== defaultLocale) {
    const url = request.nextUrl.clone();
    url.pathname = stripLocaleFromPath(pathname);

    const response = NextResponse.rewrite(url);

    response.cookies.set(localeCookieName, pathLocale, localeCookieOptions);

    return response;
  }

  const detectedLocale = isLocale(cookieLocale) ? cookieLocale : preferredLocale;

  if (
    localeRoutingEnabled &&
    !cookieLocale &&
    pathname === "/" &&
    detectedLocale !== defaultLocale
  ) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(pathname, detectedLocale);

    const response = NextResponse.redirect(url);
    response.cookies.set(localeCookieName, detectedLocale, localeCookieOptions);

    return response;
  }

  const response = NextResponse.next();

  response.cookies.set(localeCookieName, defaultLocale, localeCookieOptions);

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
