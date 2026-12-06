// Server-side pattern session: scrypt pattern check + signed HttpOnly cookie.
import { scryptSync, timingSafeEqual, randomUUID } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import jwt from "jsonwebtoken";
import { assertPatternInput, expandPattern } from "@/lib/patternNormalize.mjs";

const SESSION_COOKIE = "lm_session";
const SESSION_MAX_AGE_DAYS = Number(process.env.SESSION_MAX_AGE_DAYS || 7);

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error("JWT_SECRET is not set");
  return value;
}

export function verifyPattern(pattern) {
  const stored = process.env.PATTERN_HASH || "";
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) throw new Error("PATTERN_HASH is not configured");

  // Canonicalise like the UI does, so a fast drag over 5 counts as 1-5-9.
  const key = expandPattern(assertPatternInput(pattern)).join("-");
  const actual = scryptSync(key, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function signSession() {
  return jwt.sign({ sub: "manager", kind: "pattern", jti: randomUUID() }, secret(), {
    expiresIn: SESSION_MAX_AGE_DAYS + "d",
  });
}

/* ── Logout revocation ──────────────────────────────────────────────────────
   Stateless JWT alone means a copied cookie survives logout. We keep a small
   file of revoked jti values (pruned by exp) so "log out" really ends a session.
   Single-instance app: not shared across hosts. */
function revocationFile() {
  return (
    process.env.SESSION_REVOCATION_FILE ||
    path.join(process.cwd(), "data", "local-db", "runtime", "revoked-sessions.json")
  );
}

function readRevocations() {
  try {
    const parsed = JSON.parse(readFileSync(revocationFile(), "utf8"));
    const now = Math.floor(Date.now() / 1000);
    return Array.isArray(parsed) ? parsed.filter((r) => r && r.exp > now) : [];
  } catch {
    return [];
  }
}

function isRevoked(jti) {
  if (!jti) return false;
  return readRevocations().some((r) => r.jti === jti);
}

function writeRevocation(jti, exp) {
  if (!jti || !exp) return;
  const list = readRevocations().filter((r) => r.jti !== jti);
  list.push({ jti, exp });
  try {
    mkdirSync(path.dirname(revocationFile()), { recursive: true });
    writeFileSync(revocationFile(), JSON.stringify(list), "utf8");
  } catch {
    /* best effort: a failed write must not break logout */
  }
}

function readSession(request) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\s*)lm_session=([^;]+)/);
  const token = match ? decodeURIComponent(match[1]) : null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, secret());
    if (payload?.kind !== "pattern") return null;
    if (isRevoked(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Revoke the session carried by this request (called on logout). */
export function revokeSession(request) {
  const payload = readSession(request);
  if (payload) writeRevocation(payload.jti, payload.exp);
  return Boolean(payload);
}

export function isSessionValid(request) {
  return Boolean(readSession(request));
}

export function sessionCookie(token, { secure = false } = {}) {
  const maxAge = SESSION_MAX_AGE_DAYS * 24 * 60 * 60;
  return [
    SESSION_COOKIE + "=" + token,
    "Path=/",
    "HttpOnly",
    secure ? "Secure" : "",
    "SameSite=Strict",
    "Max-Age=" + maxAge,
  ].filter(Boolean).join("; ");
}

export function clearSessionCookie({ secure = false } = {}) {
  return [
    SESSION_COOKIE + "=",
    "Path=/",
    "HttpOnly",
    secure ? "Secure" : "",
    "SameSite=Strict",
    "Max-Age=0",
  ].filter(Boolean).join("; ");
}

export function isSecureRequest(request) {
  // Explicit override wins: 1 = always Secure, 0 = never (plain-http local run).
  if (process.env.FORCE_SECURE_COOKIES === "1") return true;
  if (process.env.FORCE_SECURE_COOKIES === "0") return false;
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  try { return new URL(request.url).protocol === "https:"; } catch { return false; }
}

/* Rate limiting (local single process; no AuthAttempt collection yet).
   State lives on globalThis so a dev-server hot reload does not reset it.
   Limits: 5 failures per 15 min locks that key; 20 failures per hour lock
   EVERY key for 15 min. A locked request returns 429 even with a valid pattern. */
const attempts =
  globalThis.__LM_PATTERN_ATTEMPTS__ ||
  (globalThis.__LM_PATTERN_ATTEMPTS__ = { byIp: new Map(), global: [], globalLockedUntil: 0 });

const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const GLOBAL_WINDOW_MS = 60 * 60 * 1000;
const GLOBAL_MAX = 20;

/**
 * Which bucket this request counts against.
 *
 * x-forwarded-for / x-real-ip are client-controlled unless a trusted proxy
 * rewrites them, so they are ignored by default (TRUST_PROXY_HEADERS!=1).
 * Locally that means one shared bucket: the global cap is the real brake.
 */
export function patternClientKey(request) {
  if (process.env.TRUST_PROXY_HEADERS === "1") {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    const real = request.headers.get("x-real-ip");
    if (real) return real;
  }
  return "local";
}

const prune = (now) => {
  attempts.global = attempts.global.filter((t) => now - t < GLOBAL_WINDOW_MS);
};

export function rateLimitState(ip) {
  const now = Date.now();
  const entry = attempts.byIp.get(ip) || { failures: [], lockedUntil: 0 };
  entry.failures = entry.failures.filter((t) => now - t < WINDOW_MS);
  prune(now);
  if (attempts.global.length >= GLOBAL_MAX && attempts.globalLockedUntil < now) {
    attempts.globalLockedUntil = now + LOCK_MS;
  }
  const globalLocked = attempts.globalLockedUntil > now;
  const locked = entry.lockedUntil > now || globalLocked;
  return {
    locked,
    globalLocked,
    retryAfterMs: locked
      ? Math.max(entry.lockedUntil - now, globalLocked ? attempts.globalLockedUntil - now : 0)
      : 0,
    failures: entry.failures.length,
  };
}

export function recordFailure(ip) {
  const now = Date.now();
  const entry = attempts.byIp.get(ip) || { failures: [], lockedUntil: 0 };
  entry.failures = entry.failures.filter((t) => now - t < WINDOW_MS);
  entry.failures.push(now);
  if (entry.failures.length >= MAX_FAILURES) entry.lockedUntil = now + LOCK_MS;
  attempts.byIp.set(ip, entry);
  attempts.global.push(now);
  prune(now);
  if (attempts.global.length >= GLOBAL_MAX) attempts.globalLockedUntil = now + LOCK_MS;
}

export function clearFailures(ip) {
  attempts.byIp.delete(ip);
}
