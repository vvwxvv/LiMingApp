import { NextResponse } from "next/server";
import { clearSessionCookie, isSecureRequest, revokeSession } from "@/lib/patternSession";

export async function POST(request) {
  revokeSession(request);
  return NextResponse.json(
    { ok: true },
    {
      headers: {
        "Set-Cookie": clearSessionCookie({ secure: isSecureRequest(request) }),
        "Cache-Control": "no-store",
      },
    }
  );
}
