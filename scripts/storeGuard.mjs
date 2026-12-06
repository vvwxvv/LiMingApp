import fs from "node:fs";
import path from "node:path";

/**
 * Refuse to run a test against the live local store.
 *
 * A test that writes to src/data/local-db/runtime not only risks the records
 * themselves, it also rotates the ten snapshots kept for recovery.
 */
export function assertIsolatedStore(dir) {
  const runtime = path.resolve("src/data/local-db");
  const target = path.resolve(dir || process.env.LOCAL_DATA_DIR || "");
  if (!dir && !process.env.LOCAL_DATA_DIR) {
    throw new Error("LOCAL_DATA_DIR is not set; point it at a copy, never at the live store");
  }
  if (target === runtime || target.startsWith(runtime + path.sep)) {
    throw new Error("refusing to run against the live store: " + target);
  }
  if (!fs.existsSync(target)) {
    throw new Error("LOCAL_DATA_DIR does not exist: " + target);
  }
  return target;
}
