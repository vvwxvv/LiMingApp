/**
 * Fixed-window rate limiting for the public write endpoints.
 *
 * WHY  The contact and newsletter forms accept anonymous POSTs. Without a cap,
 * one script can fill the collection (and the mail quota) in a minute.
 *
 * SCOPE  The window lives in this process. On a single Node server that is a
 * real limit; on serverless it is per instance, so treat it as a speed bump
 * until the counter moves into Mongo. Callers get a 429 with Retry-After,
 * which is enough to stop naive floods and to keep the form honest.
 */

import { NextResponse } from "next/server";

const buckets = new Map();

/* ── Single-instance assumption ────────────────────────────────────────────
   The buckets below live in this process. With two replicas behind a load
   balancer each one keeps its own count, so the effective limit doubles. That
   is fine for the single-host deployment this app ships as, but it must not be
   discovered in production: the first request announces it once. */
let warned = false;
function warnIfScaledOut() {
  if (warned || process.env.RATE_LIMIT_STORE === "shared") return;
  const replicas = Number(process.env.WEB_CONCURRENCY || process.env.REPLICAS || 1);
  if (replicas <= 1) return;
  warned = true;
  console.warn(
    "[rate-limit] in-memory buckets with " + replicas + " workers: limits are per process. " +
      "Set RATE_LIMIT_STORE=shared and back rateLimit() with a shared store before scaling out."
  );
}

function clientIp(request) {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

function sweep(now) {
  if (buckets.size < 500) return;
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(key);
  }
}

/**
 * @returns {null | NextResponse} null when the request may proceed.
 */
export function rateLimit(request, { name, limit, windowMs }) {
  warnIfScaledOut();
  const now = Date.now();
  const key = name + ":" + clientIp(request);
  let entry = buckets.get(key);

  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    buckets.set(key, entry);
  }

  entry.count += 1;
  sweep(now);

  if (entry.count <= limit) return null;

  const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
  return NextResponse.json(
    { message: "Too many requests. Please try again later." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}

