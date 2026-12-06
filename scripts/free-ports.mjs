// Deploy-relevant: free the dev/test ports before a build so a running server
// isn't holding .next/standalone (EBUSY: resource busy or locked, rmdir).
import { execSync } from "node:child_process";

// Only the standalone/test servers (:3200/:3210) lock .next/standalone.
// Leave the dev server (:3000, next dev) alone so the build never kills it.
const PORTS = new Set([3200, 3210]);

function listeningPids() {
  let out = "";
  try { out = execSync("netstat -ano -p tcp", { encoding: "utf8" }); } catch { return []; }
  const pids = new Set();
  for (const line of out.split(/\r?\n/)) {
    if (!/LISTENING/i.test(line)) continue;
    const cols = line.trim().split(/\s+/);
    const local = cols[1] || "";
    const pid = cols[cols.length - 1] || "";
    const m = local.match(/:(\d+)$/);
    if (m && PORTS.has(Number(m[1])) && /^\d+$/.test(pid)) pids.add(pid);
  }
  return [...pids];
}

let freed = 0;
for (const pid of listeningPids()) {
  try { execSync("taskkill /PID " + pid + " /F", { stdio: "ignore" }); freed++; } catch {}
}
if (freed) console.log("[free-ports] stopped " + freed + " dev/test server(s) before build");
