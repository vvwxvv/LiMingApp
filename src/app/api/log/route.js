/**
 * POST /api/log - client-side error intake.
 *
 * Public by necessity (a crash happens before anyone signs in), so it is
 * rate-limited and only accepts the four fields the sink keeps. GET is not
 * exposed: reading the log is the operator's job, through the platform drain.
 */

import { NextResponse } from "next/server";
import { rateLimit } from "@/app/api/_lib/rateLimit";
import { recordError } from "@/app/api/_lib/logSink";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const limited = rateLimit(request, { name: "log", limit: 20, windowMs: 60 * 1000 });
  if (limited) return limited;

  let body = null;
  try { body = await request.json(); } catch { body = null; }
  if (!body || typeof body.message !== "string") {
    return NextResponse.json({ message: "message is required" }, { status: 400 });
  }

  await recordError({ ...body, source: "client" });
  return new NextResponse(null, { status: 204 });
}

