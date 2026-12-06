// The Windows cursor through clicks on the cases of cursor.html, in a real browser window, the real
// mouse moved and pressed by cursor.ps1 (SendInput: SetCursorPos moves the cursor but the window
// under it is not told), which reads the drawn cursor (GetCursorInfo) about every millisecond.
// It takes the owner's mouse: say first how long (about 5 s a case per browser, plus 5 s).
// Usage: node cursor.mjs brave|chrome [clicks per case, default 6] [cases, default abcde]
// Found 12-06 (Manhwara's flicker): every same-document history change — pushState, back,
// replaceState, a hash, one in a frame, one 300 ms after the click — draws the plain arrow (Chrome:
// appstarting) 5-10 ms over a grab or pointing hand, in Brave and Chrome alike; a popover does not.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdtempSync } from 'node:fs';
import { extname, join, normalize, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';

const here = dirname(fileURLToPath(import.meta.url));
const kit = join(here, '..', '..', 'kit', 'web');
const which = process.argv[2] ?? 'brave';
const clicks = Number(process.argv[3] ?? 6);
const cases = [...(process.argv[4] ?? 'abcde')];
const exe = { brave: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', chrome: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }[which];
if (!exe || !existsSync(exe)) throw new Error(`no browser ${which}`);
const wait = ms => new Promise(r => setTimeout(r, ms));

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.startsWith('/kit/') ? normalize(join(kit, path.slice(5))) : normalize(join(here, path));
    if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

// The cursor reader and mouse.
const ps = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(here, 'cursor.ps1')], { stdio: ['pipe', 'pipe', 'inherit'] });
const lines = createInterface({ input: ps.stdout });
const queue = []; let waiting = null;
lines.on('line', l => { if (waiting) { const w = waiting; waiting = null; w(l); } else queue.push(l); });
const line = () => queue.length ? Promise.resolve(queue.shift()) : new Promise(r => { waiting = r; });
const cmd = c => ps.stdin.write(c + '\n');
const dump = async () => { cmd('dump'); const out = []; for (let l; (l = await line()) !== 'end';) out.push(l); return out; };
if (await line() !== 'ready') throw new Error('cursor.ps1 not ready');

// The browser, a profile of its own, in a window.
const port = 9377;
const profile = mkdtempSync(join(tmpdir(), 'hs-cursor-'));
const browser = spawn(exe, [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--window-position=60,60', '--window-size=1000,760', 'about:blank'], { stdio: 'ignore' });
let targets;
for (let i = 0; i < 50 && !targets?.some(t => t.type === 'page'); i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { } await wait(200); }
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails)); return r.result.result.value; };
await send('Page.enable');
await send('Page.navigate', { url: `${origin}/cursor.html` });
await wait(2000);
await send('Page.bringToFront');

// Where the page's viewport stands on the screen: the mouse put in the window, the page tells.
const [sx, sy, ow, oh, dpr] = await js('[screenX, screenY, outerWidth, outerHeight, devicePixelRatio]');
cmd(`move ${Math.round((sx + ow / 2) * dpr)} ${Math.round((sy + oh / 2) * dpr)}`); await wait(300);
const [px, py] = [Math.round((sx + ow / 2) * dpr) + 3, Math.round((sy + oh / 2) * dpr) + 3];
cmd(`move ${px} ${py}`); await wait(300);
const at = await js('window.__at');
if (!at) throw new Error('the page saw no pointer: is its window in front?');
// Chromium's screenX does not meet the physical pixels at 125 %: the point sent is the measure.
const [ox, oy] = [px / dpr - at[0], py / dpr - at[1]];
await js(`addEventListener('click', () => { window.__clicks = (window.__clicks ?? 0) + 1; }, true)`);
console.error(`window ${sx},${sy} ${ow}x${oh} dpr ${dpr}; pointer at ${JSON.stringify(at)}; viewport origin ${ox},${oy}`);
const toScreen = (x, y) => [Math.round((ox + x) * dpr), Math.round((oy + y) * dpr)];
// One click in the blank, so the window has the mouse's focus.
cmd(`move ${toScreen(600, 700).join(' ')}`); await wait(200); cmd('down'); await wait(60); cmd('up'); await wait(300);
await dump();

const sel = { a: '#case-a .hk-order-handle', b: '#b', c: '#c', d: '#d', e: '#e', f: '#f', g: '#g', h: '#h', i: '#i', k: '#k', m: '#m', n: '#n' };
const report = [];
for (const k of cases) {
    const [x, y] = await js(`(() => { const r = document.querySelector('${sel[k]}').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    cmd(`move ${toScreen(x, y).join(' ')}`); await wait(500);
    cmd('state');
    const settled = await dump();
    const page = await js(`(() => { const [x, y] = window.__at ?? []; const el = document.elementFromPoint(x, y); return [x, y, el?.tagName + '#' + el?.id + '.' + el?.className, el && getComputedStyle(el).cursor, window.__clicks ?? 0]; })()`);
    console.error(`case ${k}: aimed at ${x},${y} → screen ${toScreen(x, y)}; page saw ${JSON.stringify(page)}; settle: ${settled.join(' | ')}`);
    const rest = settled.find(l => l.includes('--- state'))?.split(' ')[4];
    for (let i = 1; i <= clicks; i++) {
        cmd(`mark click ${i}`); cmd('down'); await wait(70); cmd('up'); await wait(650);
    }
    const log = await dump();
    console.error(`after case ${k}: history.length ${await js('history.length')}, frame ${JSON.stringify(await js('window.__frameSteps?.()'))}, clicks seen ${await js('window.__clicks')}`);
    const t0 = Number(log.find(l => l.includes('--- click 1'))?.split('\t')[0]);
    report.push(`\n=== ${which}, case ${k.toUpperCase()}: at rest the cursor is ${rest}`);
    let gaps = [];
    for (const l of log) {
        const [t, what] = l.split('\t');
        if (what.startsWith('poll gap')) { gaps.push(what.match(/[\d.]+/)[0]); continue; }
        report.push(`${(Number(t) - t0).toFixed(1).padStart(8)} ms  ${what}`);
    }
    report.push(`  worst poll gaps (ms): ${gaps.join(', ') || '-'}`);
    const away = log.filter(l => !l.includes('---') && !l.includes('poll gap')).map(l => l.split('\t')[1].split(' ')[0]).filter(n => n !== rest);
    report.push(`  SUMMARY ${k.toUpperCase()}: ${away.length} change(s) away from ${rest}${away.length ? ': ' + [...new Set(away)].join(', ') : ''}`);
}
console.log(report.join('\n'));
cmd('quit');
ws.close(); browser.kill(); server.close();
