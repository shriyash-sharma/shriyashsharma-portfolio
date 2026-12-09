/**
 * Same-origin proxy for public visitor presence pings.
 * Forwards client IP so the API can geo-resolve and filter crawlers.
 */

import { createBackendUrl } from "@/lib/api/backend-url";
import { getRequestClientIp } from "@/lib/api/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(null, { status: 204 });
  }

  const clientIp = getRequestClientIp(request);
  try {
    const upstream = await fetch(createBackendUrl("/visitor/presence"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Forwarded-For": clientIp,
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
