/**
 * Sliding-window rate limiter for same-origin API routes (e.g. assistant).
 *
 * In-memory and per Node process — sufficient for dev and single-instance hosts.
 * Pair with FastAPI limits on `/assistant` for defense in depth.
 */

type HitRecord = {
  timestamps: number[];
};

const hitsByKey = new Map<string, HitRecord>();

function prune(timestamps: number[], windowMs: number, now: number): number[] {
  const cutoff = now - windowMs;
  return timestamps.filter((t) => t > cutoff);
}

/**
 * Client IP for rate limiting. Prefers headers Vercel sets itself (a client
 * cannot overwrite them), and only then the first X-Forwarded-For value,
 * which a client can spoof when nothing in front of us rewrites it.
 */
export function getRequestClientIp(request: Request): string {
  for (const header of ["x-vercel-forwarded-for", "x-real-ip"]) {
    const value = request.headers.get(header)?.split(",")[0]?.trim();
    if (value) return value;
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const client = forwarded.split(",")[0]?.trim();
    if (client) return client;
  }

  return "unknown";
}

/**
 * Headers for server-to-backend calls: the real visitor IP plus, when
 * INTERNAL_PROXY_SECRET is set on both Vercel and the API, a shared secret
 * that tells the API it may trust that IP. Without the secret the API uses
 * the address its own proxy saw, so a spoofed X-Forwarded-For sent straight
 * to the public API cannot dodge its rate limits.
 */
export function backendProxyHeaders(clientIp: string): Record<string, string> {
  const headers: Record<string, string> = { "X-Forwarded-For": clientIp };
  const secret = process.env.INTERNAL_PROXY_SECRET?.trim();
  if (secret) headers["X-Internal-Proxy-Secret"] = secret;
  return headers;
}

export function checkRateLimit(
  key: string,
  options: { limit: number; windowMs: number }
): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
  const { limit, windowMs } = options;
  if (limit <= 0) {
    return { allowed: true };
  }

  const now = Date.now();
  const record = hitsByKey.get(key) ?? { timestamps: [] };
  const timestamps = prune(record.timestamps, windowMs, now);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    hitsByKey.set(key, { timestamps });
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  hitsByKey.set(key, { timestamps });
  return { allowed: true };
}

const DEFAULT_ASSISTANT_LIMIT_PER_MINUTE = 10;
const ASSISTANT_WINDOW_MS = 60_000;

function limitPerMinute(envName: string, fallback: number): number {
  const raw = process.env[envName];
  if (raw === undefined || raw === "") {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function assistantLimitPerMinute(): number {
  return limitPerMinute(
    "ASSISTANT_RATE_LIMIT_PER_MINUTE",
    DEFAULT_ASSISTANT_LIMIT_PER_MINUTE
  );
}

export function checkAssistantRateLimit(clientIp: string) {
  return checkRateLimit(`assistant:${clientIp}`, {
    limit: assistantLimitPerMinute(),
    windowMs: ASSISTANT_WINDOW_MS,
  });
}

/** Dashboard sign-in: 5 tries per 15 minutes per IP, 20 per hour per email. */
export function checkLoginRateLimit(clientIp: string, email: string) {
  const byIp = checkRateLimit(`login-ip:${clientIp}`, { limit: 5, windowMs: 15 * 60_000 });
  if (!byIp.allowed) return byIp;
  return checkRateLimit(`login-email:${email.trim().toLowerCase()}`, {
    limit: 20,
    windowMs: 60 * 60_000,
  });
}

/** Visitor presence pings: generous for real browsing, blocks floods. */
export function checkPresenceRateLimit(clientIp: string) {
  return checkRateLimit(`presence:${clientIp}`, { limit: 60, windowMs: 60_000 });
}

/** Blanket ceiling for every /api route, applied in the proxy. */
export function checkGlobalApiRateLimit(clientIp: string) {
  return checkRateLimit(`api:${clientIp}`, {
    limit: limitPerMinute("API_RATE_LIMIT_PER_MINUTE", 120),
    windowMs: 60_000,
  });
}

/**
 * AI Lab tools get their own bucket so using them does not eat into a
 * visitor's assistant quota. Defaults to the assistant limit unless
 * AI_LAB_RATE_LIMIT_PER_MINUTE is set.
 */
export function checkAiLabRateLimit(clientIp: string) {
  return checkRateLimit(`ai-lab:${clientIp}`, {
    limit: limitPerMinute("AI_LAB_RATE_LIMIT_PER_MINUTE", assistantLimitPerMinute()),
    windowMs: ASSISTANT_WINDOW_MS,
  });
}
