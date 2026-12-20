/**
 * Typed HTTP client boundary for backend access.
 *
 * UI code and server components call through this module instead of touching
 * fetch() directly. That keeps auth propagation, timeout policy, error mapping,
 * and future tracing or streaming behavior concentrated in one place.
 *
 * Boundaries:
 * - Endpoint-specific knowledge belongs in endpoint wrappers.
 * - Session lookup belongs in auth/session or route utilities.
 * - This layer is transport-oriented and intentionally thin.
 */

import { resolveBackendBaseUrl } from "@/lib/api/backend-url";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    message?: string
  ) {
    super(message ?? `HTTP ${status}: ${statusText}`);
    this.name = "ApiError";
  }
}

export type RequestOptions = RequestInit & {
  timeoutMs?: number;
  token?: string;
};

function createUrl(path: string): string {
  if (path.startsWith("http")) {
    return path;
  }

  return new URL(path, `${resolveBackendBaseUrl()}/`).toString();
}

function withJsonContentType(headers: HeadersInit | undefined): Headers {
  const merged = new Headers(headers);
  if (!merged.has("Content-Type")) {
    merged.set("Content-Type", "application/json");
  }
  return merged;
}

/** FastAPI sends `detail` as a string, or as a list of validation errors. */
function errorMessageFrom(detail: unknown): string | undefined {
  if (typeof detail === "string") {
    return detail;
  }
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) =>
        item && typeof item === "object" && "msg" in item ? String(item.msg) : null
      )
      .filter((msg): msg is string => Boolean(msg));
    return messages.length > 0 ? messages.join("; ") : undefined;
  }
  return undefined;
}

async function request<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { timeoutMs = 10_000, token, headers, ...init } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const requestHeaders = new Headers(headers);

  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(createUrl(path), {
      ...init,
      headers: requestHeaders,
      signal: controller.signal,
    });

    if (!response.ok) {
      let message: string | undefined;

      try {
        const payload = (await response.json()) as
          | { detail?: unknown; message?: unknown }
          | null;
        message = errorMessageFrom(payload?.detail ?? payload?.message);
      } catch {
        message = undefined;
      }

      throw new ApiError(response.status, response.statusText, message);
    }

    if (response.status === 204 || init.method === "HEAD") {
      return undefined as T;
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export const httpClient = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { method: "GET", ...options }),

  head: <T = void>(path: string, options?: RequestOptions) =>
    request<T>(path, { method: "HEAD", ...options }),

  post: <T>(path: string, body: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "POST",
      // Merge, never replace: callers that pass extra headers (proxy IP,
      // auth) must keep the JSON content type or FastAPI rejects the body.
      headers: withJsonContentType(options?.headers),
      body: JSON.stringify(body),
    }),

  put: <T>(path: string, body: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: "PUT",
      // Merge, never replace: callers that pass extra headers (proxy IP,
      // auth) must keep the JSON content type or FastAPI rejects the body.
      headers: withJsonContentType(options?.headers),
      body: JSON.stringify(body),
    }),

  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { method: "DELETE", ...options }),
};
