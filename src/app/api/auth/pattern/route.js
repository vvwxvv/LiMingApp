import { NextResponse } from "next/server";
import {
  verifyPattern,
  signSession,
  sessionCookie,
  isSecureRequest,
  rateLimitState,
  recordFailure,
  clearFailures,
  patternClientKey,
} from "@/lib/patternSession";

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function POST(request) {
  const ip = patternClientKey(request);
  const state = rateLimitState(ip);
  if (state.locked) {
    return NextResponse.json(
      { message: "Too many attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(state.retryAfterMs / 1000)) } }
    );
  }

  let body;
  try { body = await request.json(); } catch { body = null; }
  const pattern = body?.pattern;

  let ok = false;
  try {
    ok = verifyPattern(pattern);
  } catch {
    ok = false;
  }

  if (!ok) {
    recordFailure(ip);
    await delay(500);
    return NextResponse.json({ message: "Invalid pattern" }, { status: 401 });
  }

  clearFailures(ip);
  const token = signSession();
  const secure = isSecureRequest(request);
  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Set-Cookie": sessionCookie(token, { secure }) } }
  );
}
