"use client";

/**
 * Fire-and-forget client error report.
 *
 * Called from the error boundaries. It sends four fields, never the user's
 * cookies or state, and swallows its own failures: a reporting error must not
 * turn one broken page into two.
 */

export default function reportClientError(error, extra = {}) {
  if (typeof window === "undefined") return;
  const payload = {
    message: String((error && error.message) || error || "unknown error").slice(0, 300),
    stack: error && error.stack ? String(error.stack).slice(0, 1200) : undefined,
    path: window.location.pathname.slice(0, 200),
    digest: error && error.digest ? String(error.digest).slice(0, 60) : extra.digest,
  };
  try {
    fetch("/api/log", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}

