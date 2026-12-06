// app/api/proxy/route.ts
//
// Phase 0 stopgap: DISABLED.
//
// This route used to forward any http(s) URL, with an empty allowlist, which
// made it an SSRF primitive (internal services, cloud metadata). It is now a
// 404 until it gets a real allowlist + admin auth — or gets deleted together
// with its only consumer (hooks/useFetchUrl.js).

import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
