#!/usr/bin/env node
// Start the standalone server pointed at the repo's data store.
//
// .next/standalone/server.js chdir()s into .next/standalone, so a relative
// LOCAL_DATA_DIR would resolve to .next/standalone/src/data/local-db — a traced
// copy that the next build deletes. Resolve an absolute path here, but never
// override what the caller already set, and never force DATA_SOURCE or a bind
// address the operator did not ask for.

import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const env = {
  ...process.env,
  LOCAL_DATA_DIR: process.env.LOCAL_DATA_DIR || path.join(root, "src", "data", "local-db"),
};

console.log("[start] LOCAL_DATA_DIR=" + env.LOCAL_DATA_DIR);

const child = spawn(process.execPath, [path.join(".next", "standalone", "server.js")], {
  cwd: root,
  env,
  stdio: "inherit",
});
child.on("exit", (code) => process.exit(code ?? 0));
