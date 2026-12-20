import { test } from "node:test";
import assert from "node:assert/strict";
import { edgeGeoHeaders } from "../../src/lib/api/edge-geo.ts";

test("decodes city and names the country", () => {
  const h = new Headers({ "x-vercel-ip-city": "S%C3%A3o%20Paulo", "x-vercel-ip-country": "br" });
  assert.deepEqual(edgeGeoHeaders(h), { "X-Visitor-City": "São Paulo", "X-Visitor-Country": "Brazil" });
});

test("India with Pune", () => {
  const h = new Headers({ "x-vercel-ip-city": "Pune", "x-vercel-ip-country": "IN" });
  assert.deepEqual(edgeGeoHeaders(h), { "X-Visitor-City": "Pune", "X-Visitor-Country": "India" });
});

test("no headers, bad code, bad encoding", () => {
  assert.deepEqual(edgeGeoHeaders(new Headers()), {});
  assert.deepEqual(edgeGeoHeaders(new Headers({ "x-vercel-ip-country": "XYZ" })), {});
  assert.deepEqual(edgeGeoHeaders(new Headers({ "x-vercel-ip-city": "%E0%A4" })), { "X-Visitor-City": "%E0%A4" });
});
