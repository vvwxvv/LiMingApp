#!/usr/bin/env node
// Docs drift check — catches the manager guide referencing UI that no longer
// exists. Run: node scripts/docs-drift-check.mjs  (npm run docs:check)
//
// It is intentionally cheap and heuristic: it cannot know every label, but it
// catches the failure mode that actually bit us — a screenshot file that moved,
// a chapter count that no longer matches, and known dead feature names.
import fs from "node:fs";
import path from "node:path";

const GUIDE = "src/data/manager_user_guide_doc.json";
const PUBLIC = "public";
let problems = 0;

const guide = JSON.parse(fs.readFileSync(GUIDE, "utf8"));
const sections = Array.isArray(guide.sections) ? guide.sections : [];
const parts = Array.isArray(guide.parts) ? guide.parts : [];

// 1) every referenced image must exist
const imgs = [];
for (const s of sections) for (const b of s.blocks || []) if (b.type === "image" && b.src) imgs.push(b.src);
for (const src of imgs) {
  const file = path.join(PUBLIC, String(src).replace(/^\//, ""));
  if (!fs.existsSync(file)) { console.error("MISSING IMAGE: " + src); problems++; }
}

// 2) every section belongs to a declared part (when parts exist)
if (parts.length) {
  const ids = new Set(parts.map((p) => p.id));
  for (const s of sections) if (!ids.has(s.group)) { console.error("SECTION GROUP NOT IN PARTS: " + s.id + " -> " + s.group); problems++; }
}

// 3) subtitle chapter count must match the real section count (only if it names one)
const CNT = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15 };
const m = String((guide.subtitle && guide.subtitle.en) || "").match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen)\s+chapters?\b/i);
if (m) {
  const n = CNT[m[1].toLowerCase()];
  if (n !== sections.length) { console.error("CHAPTER COUNT MISMATCH: subtitle says " + n + ", real sections=" + sections.length); problems++; }
}

// 4) freshness (soft warning only)
const updated = new Date(String(guide.updated || ""));
if (Number.isFinite(updated.getTime())) {
  const ageDays = (Date.now() - updated.getTime()) / 86400000;
  if (ageDays > 120) console.warn("STALE: guide last updated " + Math.round(ageDays) + " days ago (" + guide.updated + ")");
}

// 5) per-page contexts: every referenced section id must exist
try {
  const ctx = JSON.parse(fs.readFileSync("src/data/manager_guide_contexts.json", "utf8"));
  const ids = new Set(sections.map((s) => s.id));
  for (const c of ctx.contexts || []) {
    if (!c.route && !c.match) { console.error("CONTEXT needs route or match"); problems++; continue; }
    for (const sid of c.sections || []) {
      if (!ids.has(sid)) { console.error("CONTEXT " + c.route + " -> unknown section: " + sid); problems++; }
    }
    if (c.screenshot) {
      const f = path.join(PUBLIC, String(c.screenshot).replace(/^\//, ""));
      if (!fs.existsSync(f)) { console.error("CONTEXT " + (c.route || c.match) + " -> missing screenshot: " + c.screenshot); problems++; }
    }
  }
} catch (e) {
  console.error("CONTEXT read failed: " + e.message);
  problems++;
}

// 6) known dead feature names (soft warning — confirm against the UI)
const corpus = JSON.stringify(guide);
for (const dead of ["Sync Images"]) {
  if (corpus.includes(dead)) console.warn("CHECK: guide mentions '" + dead + "' — confirm it still exists in the UI");
}

console.log(
  problems
    ? "docs drift: " + problems + " problem(s)"
    : "docs drift: OK (" + imgs.length + " images, " + sections.length + " sections, " + parts.length + " parts)"
);
process.exit(problems ? 1 : 0);
