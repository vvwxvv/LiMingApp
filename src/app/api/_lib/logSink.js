/**
 * One place where a caught error becomes a record.
 *
 * The app must not depend on a vendor to notice a failure, and it must not leak
 * what it does not need. Entries are trimmed to a few fields, and the sinks are
 * chosen at call time:
 *
 *   console   always (captured by the platform's log drain)
 *   file      DATA_SOURCE=local, so a local run keeps a copy on disk
 *   webhook   LOG_WEBHOOK_URL, a plain POST for Sentry/your own collector later
 *
 * Nothing here reads cookies, headers or request bodies.
 */

import fs from "node:fs";
import path from "node:path";
import { DATA_SOURCE } from "./dataSource.mjs";

const MAX_MESSAGE = 300;
const MAX_STACK = 1200;

const cut = (value, max) => (typeof value === "string" ? value.slice(0, max) : undefined);

/** Turns any input into the only shape a sink may receive. */
export function normalizeEntry(input = {}) {
  return {
    at: new Date().toISOString(),
    level: input.level === "warn" ? "warn" : "error",
    source: cut(input.source, 20) || "server",
    message: cut(input.message, MAX_MESSAGE) || "unknown error",
    stack: cut(input.stack, MAX_STACK),
    path: cut(input.path, 200),
    digest: cut(input.digest, 60),
  };
}

function writeFile(entry) {
  if (DATA_SOURCE !== "local") return;
  try {
    const dir = process.env.LOCAL_LOG_DIR || "src/data/local-logs";
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, "errors.jsonl"), JSON.stringify(entry) + "\n", "utf8");
  } catch {
    /* logging must never throw into the request path */
  }
}

async function postWebhook(entry) {
  const url = process.env.LOG_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(entry),
    });
  } catch {
    /* best effort */
  }
}

/** @returns {Promise<object>} the stored entry (useful in tests). */
export async function recordError(input) {
  const entry = normalizeEntry(input);
  console.error("[error]", JSON.stringify(entry));
  writeFile(entry);
  await postWebhook(entry);
  return entry;
}

