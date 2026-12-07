// 말되냐 자동 시험 실행기: node tests/run.mjs [--quick] [--url=https://...]
// 설치할 것 없음. 이 폴더를 작은 서버로 띄우고 크롬(헤드리스)으로 tests/index.html을 연 뒤 결과를 출력한다.
// 크롬 위치가 다르면 CHROME 환경변수로 알려 준다.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const quick = process.argv.includes('--quick');
const urlArg = process.argv.find((a) => a.startsWith('--url='))?.slice(6);
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
if (!CHROME) { console.error('크롬을 찾지 못했어요. CHROME=/크롬/경로 node tests/run.mjs 로 알려 주세요.'); process.exit(2); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.mjs': 'text/javascript' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(root)) { res.writeHead(403).end(); return; }
  const file = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404).end(); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(buf); });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = urlArg || `http://127.0.0.1:${server.address().port}`;
const target = `${base.replace(/\/$/, '')}/tests/index.html${quick ? '?quick' : ''}`;

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'maldoenya-chrome-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${prof}`, '--remote-debugging-port=0', '--window-size=1300,1000', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
const done = (code) => { try { chrome.kill(); } catch {} server.close(); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(code); };

let port;
for (let i = 0; i < 100 && !port; i++) { try { port = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await new Promise((r) => setTimeout(r, 100)); } }
if (!port) { console.error('크롬이 켜지지 않았어요.'); done(2); }
const page = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(target)}`, { method: 'PUT' })).json();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

console.log('시험 주소:', target);
const t0 = Date.now();
let result = null;
while (!result && Date.now() - t0 < 240000) {
  await new Promise((r) => setTimeout(r, 1000));
  const r = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__result || null)', returnByValue: true });
  result = JSON.parse(r.result?.result?.value || 'null');
}
if (!result) { console.error('4분 안에 끝나지 않았어요.'); done(1); }
for (const r of result.results) console.log(`${r.status === 'pass' ? '통과' : r.status === 'fail' ? '실패' : '건너뜀'}  ${r.name}${r.msg ? '  - ' + r.msg : ''}`);
console.log(`\n통과 ${result.pass} · 실패 ${result.fail} · 건너뜀 ${result.skip}  (${((Date.now() - t0) / 1000).toFixed(0)}초)`);
done(result.fail ? 1 : 0);
