/**
 * CORS for /api/* only (Next 16 proxy convention).
 *
 * The previous configuration answered with "Access-Control-Allow-Origin: *"
 * AND "Allow-Credentials: true" on every API route, which browsers reject.
 * This echoes the caller origin only when it is allowlisted, adds Vary so
 * caches do not mix answers, and answers preflights. The CSP lives in
 * next.config.js because it belongs to pages, not to API responses.
 */

import { NextResponse } from "next/server";

const METHODS = "GET,OPTIONS,PATCH,DELETE,POST,PUT";
const HEADERS =
  "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization";

function ownOrigins() {
  const raw = [
    process.env.NEXT_PUBLIC_APP_WEBSIT_FULL_ADDRESS,
    process.env.NEXT_PUBLIC_APP_WEBSIT_SIMPLE_ADDRESS,
    process.env.CORS_ALLOWED_ORIGINS,
  ]
    .filter(Boolean)
    .join(",");

  const list = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((value) => {
      if (/^https?:\/\//i.test(value)) return value.replace(/\/$/, "");
      return "https://" + value.replace(/\/$/, "");
    });

  if (process.env.NODE_ENV !== "production") {
    list.push("http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001");
  }
  return new Set(list);
}

const ALLOWED = ownOrigins();

/** @returns {string|null} the origin to echo, or null when it is not allowed. */
export function allowedOrigin(origin) {
  if (!origin) return null;
  return ALLOWED.has(origin.replace(/\/$/, "")) ? origin : null;
}

export default function proxy(request) {
  const origin = request.headers.get("origin");
  const echo = allowedOrigin(origin);

  if (request.method === "OPTIONS") {
    const res = new NextResponse(null, { status: 204 });
    res.headers.set("Vary", "Origin");
    if (echo) {
      res.headers.set("Access-Control-Allow-Origin", echo);
      res.headers.set("Access-Control-Allow-Credentials", "true");
      res.headers.set("Access-Control-Allow-Methods", METHODS);
      res.headers.set("Access-Control-Allow-Headers", HEADERS);
      res.headers.set("Access-Control-Max-Age", "86400");
    }
    return res;
  }

  const res = NextResponse.next();
  res.headers.set("Vary", "Origin");
  if (echo) {
    res.headers.set("Access-Control-Allow-Origin", echo);
    res.headers.set("Access-Control-Allow-Credentials", "true");
  }
  return res;
}

export const config = { matcher: "/api/:path*" };

