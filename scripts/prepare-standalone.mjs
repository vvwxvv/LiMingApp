#!/usr/bin/env node
// The standalone output does not include public/ or .next/static, so a server
// started from .next/standalone serves HTML but 404s every asset. Copy them in
// as part of the build instead of by hand.

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const STANDALONE = path.join(".next", "standalone");

if (!fs.existsSync(path.join(STANDALONE, "server.js"))) {
  console.error("no standalone build found at " + STANDALONE);
  process.exit(1);
}

const copy = (from, to) => {
  if (!fs.existsSync(from)) return false;
  fs.rmSync(to, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true });
  return true;
};

const staticOk = copy(path.join(".next", "static"), path.join(STANDALONE, ".next", "static"));
const publicOk = copy("public", path.join(STANDALONE, "public"));

console.log("[standalone] static: " + (staticOk ? "copied" : "missing") + ", public: " + (publicOk ? "copied" : "missing"));

// Record the exact source revision this standalone server was built from, so
// scripts/with-test-data.mjs can refuse a stale build (src/ changed since).
let buildRev = "unknown";
try { buildRev = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim(); } catch {}
fs.writeFileSync(path.join(".next", ".build-rev"), buildRev + "\n");
console.log("[standalone] build-rev: " + buildRev);
