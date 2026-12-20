/**
 * Same-origin proxy for public visitor presence pings.
 * Forwards client IP so the API can geo-resolve and filter crawlers.
 */

import { createBackendUrl } from "@/lib/api/backend-url";
import {
  backendProxyHeaders,
  checkPresenceRateLimit,
  getRequestClientIp,
} from "@/lib/api/rate-limit";
import { edgeGeoHeaders } from "@/lib/api/edge-geo";

/** Presence pings are tiny; anything bigger is not from our own script. */
const MAX_BODY_BYTES = 16_384;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const clientIp = getRequestClientIp(request);
  const rate = checkPresenceRateLimit(clientIp);
  if (!rate.allowed) {
    return new Response(null, {
      status: 429,
      headers: { "Retry-After": String(rate.retryAfterSeconds) },
    });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return new Response(null, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 204 });
  }

  try {
    const upstream = await fetch(createBackendUrl("/visitor/presence"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...backendProxyHeaders(clientIp),
        ...edgeGeoHeaders(request.headers),
        "User-Agent": request.headers.get("user-agent") ?? "",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    return new Response(null, { status: upstream.status === 204 ? 204 : upstream.status });
  } catch {
    return new Response(null, { status: 204 });
  }
}
