// POST /api/auth/refresh is retired.
//
// The manager signs in with the pattern lock (/api/auth/pattern) and carries an
// HttpOnly lm_session cookie. Accepting a second credential here would mean a
// second way to bypass the lock, so these routes no longer authenticate anyone.
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  return NextResponse.json(
    { message: "Retired. Use /api/auth/pattern." },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
