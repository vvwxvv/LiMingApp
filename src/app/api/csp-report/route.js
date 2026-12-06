/**
 * POST /api/csp-report - where the report-only CSP sends violations.
 *
 * Public by necessity (the browser posts it), so it is rate-limited and stores
 * only the directive, the blocked URI and the document path. The sink discards
 * anything else. Nothing here can change application state.
 */

import { NextResponse } from "next/server";
import { rateLimit } from "@/app/api/_lib/rateLimit";
import { recordError } from "@/app/api/_lib/logSink";

export const dynamic = "force-dynamic";

const cut = (v, n) => (typeof v === "string" ? v.slice(0, n) : undefined);

export async function POST(request) {
  const limited = rateLimit(request, { name: "csp-report", limit: 30, windowMs: 60 * 1000 });
  if (limited) return limited;

  let body = null;
  try { body = await request.json(); } catch { body = null; }

  // Legacy reports come as {"csp-report": {...}}, modern ones as {body: {...}}
  // or an array of reports.
  const raw = Array.isArray(body) ? body[0] : body;
  const report = raw && (raw["csp-report"] || raw.body || raw);

  const directive = report && (report["violated-directive"] || report.violatedDirective || report.effectiveDirective);
  const blocked = report && (report["blocked-uri"] || report.blockedURL);
  if (!directive && !blocked) {
    return NextResponse.json({ message: "report is required" }, { status: 400 });
  }

  await recordError({
    level: "warn",
    source: "csp",
    message: cut(directive, 120) || "csp violation",
    path: cut(report["document-uri"] || report.documentURL, 200),
    stack: cut(blocked, 300),
  });

  return new NextResponse(null, { status: 204 });
}

