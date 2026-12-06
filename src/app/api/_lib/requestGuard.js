/**
 * Write guard for API shells. The rules live in lib/writePolicy.js (pure);
 * this file only adapts them to NextResponse.
 */
import { NextResponse } from "next/server";
import { isSessionValid } from "@/lib/patternSession";
import { isSameOrigin, evaluateWrite } from "@/lib/writePolicy";
import { isPublicReadCollection } from "@/app/api/_lib/readPolicy";

export { isSameOrigin };

export function writeGuard(request) {
  const denied = evaluateWrite(request, isSessionValid);
  if (!denied) return null;
  return NextResponse.json({ message: denied.message }, { status: denied.status });
}

/**
 * Read guard for single-item routes: public content is anonymous, everything
 * else needs the same session writeGuard checks (origin, then session).
 */
export function guardRead(request, collectionName) {
  if (isPublicReadCollection(collectionName)) return null;
  return writeGuard(request);
}
