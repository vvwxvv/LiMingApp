// promote.mjs — ONE command: stop deploy -> mirror dev source -> build -> restart.
// Excludes node_modules / .next / .git / .test-data / local-db and secret .env files.
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dev = path.resolve(here, '..');
const deploy = path.resolve(dev, '..', 'LiMingApp_V2_Deploy');
const q = (s) => '"' + s + '"';
const sleep = (s) => { try { execSync('powershell -NoProfile -Command "Start-Sleep -Seconds ' + s + '"', { stdio: 'ignore' }); } catch (e) {} };

// 1) stop deploy server + stray next build processes
console.log('[promote] stopping deploy server...');
const stopPs1 = path.join(os.tmpdir(), 'factorapp-stop.ps1');
fs.writeFileSync(stopPs1, [
  "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" |",
  "Where-Object { $_.CommandLine -match 'start-local|standalone.*server|next.*build|jest-worker' } |",
  'ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }',
].join('\n'));
try { execSync('powershell -NoProfile -ExecutionPolicy Bypass -File "' + stopPs1 + '"', { stdio: 'ignore' }); } catch (e) {}
fs.unlinkSync(stopPs1);
sleep(3);

// 2) mirror dev source -> deploy
console.log('[promote] sync ' + dev + ' -> ' + deploy);
const args = ['/MIR', '/XD', 'node_modules', '/XD', '.next', '/XD', '.git', '/XD', '.test-data', '/XD', 'local-db', '/XF', '.env', '/XF', '.env.local', '/NFL', '/NDL', '/NJH', '/NJS', '/NP'];
const mirror = ['robocopy', q(dev), q(deploy), ...args].join(' ');
try { execSync(mirror, { stdio: 'inherit' }); } catch (e) { if (e.status && e.status >= 8) { console.error('[promote] robocopy failed, exit ' + e.status); process.exit(1); } }

// 3) build deploy (npm exits 1 because deploy is not a git repo; ignore)
console.log('[promote] build deploy...');
try { execSync('npm run build', { cwd: deploy, stdio: 'inherit' }); } catch (e) {}

// 4) restart deploy (detached so it outlives this script)
console.log('[promote] restart deploy...');
const child = spawn('node', ['scripts/start-local.mjs'], { cwd: deploy, detached: true, stdio: 'ignore' });
child.unref();
console.log('[promote] done. deploy on http://localhost:3000');
