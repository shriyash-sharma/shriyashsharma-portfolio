/** Visitor location from Vercel's edge geo headers. */

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

/**
 * Visitor location from Vercel's own edge geo headers, so the API does not
 * depend on rate-limited third-party IP lookups. City arrives URL-encoded and
 * country as an ISO code; the region code ("MH") is left out as unreadable.
 */
export function edgeGeoHeaders(headers: Headers): Record<string, string> {
  const out: Record<string, string> = {};
  const rawCity = headers.get("x-vercel-ip-city")?.trim();
  if (rawCity) {
    try {
      out["X-Visitor-City"] = decodeURIComponent(rawCity).slice(0, 128);
    } catch {
      out["X-Visitor-City"] = rawCity.slice(0, 128);
    }
  }
  const code = headers.get("x-vercel-ip-country")?.trim().toUpperCase();
  if (code && /^[A-Z]{2}$/.test(code)) {
    let name: string | undefined;
    try {
      name = countryNames.of(code);
    } catch {
      name = undefined;
    }
    out["X-Visitor-Country"] = name ?? code;
  }
  return out;
}
