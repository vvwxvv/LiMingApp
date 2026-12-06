/** Pure write-authorization rules (no Next imports, unit-testable). */

export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser callers still need a valid session
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

/** Returns { status, message } to reject, or null to allow. */
export function evaluateWrite(request, isSessionValid) {
  if (!isSameOrigin(request)) return { status: 403, message: "Cross-origin write blocked" };
  if (!isSessionValid(request)) return { status: 401, message: "Unauthorized" };
  return null;
}
