// /api/auth/verify is retired. The session endpoint is /api/auth/session.
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { message: "Retired. Use /api/auth/session." },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
