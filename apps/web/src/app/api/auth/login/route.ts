/**
 * Same-origin login bridge for the dashboard.
 *
 * The browser posts credentials to this Next.js route, which forwards them to
 * the backend auth API and stores the returned access token as an HttpOnly
 * cookie. This keeps credential exchange and cookie issuance on the web origin
 * instead of exposing backend auth mechanics directly to the client.
 */

import { NextResponse } from "next/server";
import type { AdminAuthResponse } from "@/lib/api/contracts/admin";
import { httpClient, ApiError } from "@/lib/api/http-client";
import { dashboardAuthCookieName } from "@/lib/auth/constants";
import {
  backendProxyHeaders,
  checkLoginRateLimit,
  getRequestClientIp,
} from "@/lib/api/rate-limit";

const MAX_EMAIL = 254;
const MAX_PASSWORD = 256;

export async function POST(request: Request) {
  let payload: { email?: unknown; password?: unknown };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ detail: "Invalid request" }, { status: 400 });
  }

  const email = typeof payload.email === "string" ? payload.email : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  if (!email || !password || email.length > MAX_EMAIL || password.length > MAX_PASSWORD) {
    return NextResponse.json({ detail: "Invalid email or password" }, { status: 400 });
  }

  const clientIp = getRequestClientIp(request);
  const rate = checkLoginRateLimit(clientIp, email);
  if (!rate.allowed) {
    return NextResponse.json(
      { detail: "Too many sign-in attempts. Please wait and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const response = await httpClient.post<AdminAuthResponse>(
      "/auth/login",
      { email, password },
      { cache: "no-store", headers: backendProxyHeaders(clientIp) }
    );

    const nextResponse = NextResponse.json({ user: response.user });
    nextResponse.cookies.set(dashboardAuthCookieName, response.access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: response.expires_in,
    });
    return nextResponse;
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { detail: error.message },
        { status: error.status }
      );
    }

    return NextResponse.json({ detail: "Unable to sign in" }, { status: 500 });
  }
}