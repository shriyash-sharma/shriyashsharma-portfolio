/**
 * Dashboard BFF for website visitor analysis.
 */

import { proxyBackendRequest } from "@/lib/api/route-utils";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const qs = url.searchParams.toString();
  return proxyBackendRequest(`/admin/visitors${qs ? `?${qs}` : ""}`);
}
