// Drives `kotlin-lsp --stdio` over a project root as a session's plugin would, and reports what it
// gives: the import's progress, diagnostics of opened files, and references at given positions
// (line 1-based, character 0-based). A measurement to read: it decides nothing and changes nothing.
//   node tools/lsp-trial.mjs <root> <open: rel/path.kt,...> <refs: rel/path.kt:line:char,...> [maxImportMin]
// The 2026-11-15 trial ran it from a clone of Ventura, with a type error planted at
// ActivityRepository.kt:233, over that file and PointCodec.kt, with references at
// PointCodec.kt:25:8 and tracking/LocationSource.kt:12:8.
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const [root, opens = '', refs = '', maxMin = '20'] = process.argv.slice(2);
const rootAbs = resolve(root);
const uri = (rel) => pathToFileURL(join(rootAbs, rel)).href;
const key = (u) => decodeURIComponent(u).toLowerCase();
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);

const child = spawn('kotlin-lsp --stdio', { shell: true, windowsHide: true });
child.stderr.on('data', () => {});
child.on('exit', (c) => log('server exited', c));
let buf = Buffer.alloc(0), id = 0;
const pending = new Map(), progress = new Map(), diags = new Map();
let lastProgress = Date.now(), everProgress = false;
const send = (m) => {
  const s = JSON.stringify({ jsonrpc: '2.0', ...m });
  child.stdin.write(`Content-Length: ${Buffer.byteLength(s)}\r\n\r\n${s}`);
};
const request = (method, params) => new Promise((done) => {
  const n = ++id; pending.set(n, done); send({ id: n, method, params });
});
child.stdout.on('data', (d) => {
  buf = Buffer.concat([buf, d]);
  for (;;) {
    const head = buf.indexOf('\r\n\r\n');
    if (head < 0) return;
    const len = Number(/Content-Length: (\d+)/i.exec(buf.subarray(0, head).toString())[1]);
    if (buf.length < head + 4 + len) return;
    const msg = JSON.parse(buf.subarray(head + 4, head + 4 + len).toString());
    buf = buf.subarray(head + 4 + len);
    onMessage(msg);
  }
});
function onMessage(m) {
  if (m.id !== undefined && !m.method) { pending.get(m.id)?.(m); pending.delete(m.id); return; }
  if (m.id !== undefined) { // a request from the server
    const result = m.method === 'workspace/configuration' ? m.params.items.map(() => null) : null;
    send({ id: m.id, result });
    return;
  }
  if (m.method === '$/progress') {
    const v = m.params.value; everProgress = true; lastProgress = Date.now();
    if (v.kind === 'begin') { progress.set(m.params.token, v.title); log('progress begin:', v.title, v.message ?? ''); }
    if (v.kind === 'end') { log('progress end:', progress.get(m.params.token), v.message ?? ''); progress.delete(m.params.token); }
  } else if (m.method === 'textDocument/publishDiagnostics') {
    diags.set(key(m.params.uri), m.params.diagnostics);
    log('diagnostics', fileURLToPath(m.params.uri).slice(rootAbs.length + 1), m.params.diagnostics.length);
  } else if (m.method === 'window/logMessage' || m.method === 'window/showMessage') {
    if (m.params.type <= 2) log('server says:', m.params.message.slice(0, 300));
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const show = (list) => list.forEach((d) => console.log(`    L${d.range.start.line + 1}:${d.range.start.character + 1} sev${d.severity} ${String(d.message).split('\n')[0].slice(0, 160)}`));

try {
  const init = await request('initialize', {
    processId: process.pid, rootUri: pathToFileURL(rootAbs).href,
    workspaceFolders: [{ uri: pathToFileURL(rootAbs).href, name: 'root' }],
    capabilities: {
      window: { workDoneProgress: true },
      textDocument: { publishDiagnostics: {}, diagnostic: {}, references: {}, synchronization: {} },
      workspace: { configuration: true, workspaceFolders: true },
    },
  });
  log('initialized; diagnosticProvider:', JSON.stringify(init.result?.capabilities?.diagnosticProvider ?? null));
  send({ method: 'initialized', params: {} });
  // The import: wait till no progress is open and none came for 20 s (or none ever after 60 s).
  const limit = t0 + Number(maxMin) * 60000;
  while (Date.now() < limit) {
    await sleep(2000);
    const quiet = Date.now() - lastProgress;
    if (progress.size === 0 && (everProgress ? quiet > 20000 : quiet > 60000)) break;
  }
  log('import settled; open progress:', [...progress.values()].join(' | ') || 'none');
  for (const rel of opens.split(',').filter(Boolean)) {
    send({ method: 'textDocument/didOpen', params: { textDocument: { uri: uri(rel), languageId: 'kotlin', version: 1, text: readFileSync(join(rootAbs, rel), 'utf8') } } });
  }
  for (const rel of opens.split(',').filter(Boolean)) {
    const start = Date.now();
    while (!diags.has(key(uri(rel))) && Date.now() - start < 180000) await sleep(500);
    log('first diagnostics for', rel);
    let list = diags.get(key(uri(rel)));
    if (!list && init.result?.capabilities?.diagnosticProvider) {
      const r = await request('textDocument/diagnostic', { textDocument: { uri: uri(rel) } });
      list = r.result?.items; log('pulled diagnostics for', rel);
    }
    console.log(`  ${rel}: ${list ? list.length : 'none in 3 min'}`); if (list) show(list);
  }
  await sleep(5000); // a later, fuller publish
  for (const rel of opens.split(',').filter(Boolean)) {
    const list = diags.get(key(uri(rel))); console.log(`  after 5 s more, ${rel}: ${list?.length ?? 'none'}`); if (list) show(list);
  }
  for (const spec of refs.split(',').filter(Boolean)) {
    const [rel, line, ch] = spec.split(':');
    send({ method: 'textDocument/didOpen', params: { textDocument: { uri: uri(rel), languageId: 'kotlin', version: 1, text: readFileSync(join(rootAbs, rel), 'utf8') } } });
    const s = Date.now();
    const r = await request('textDocument/references', { textDocument: { uri: uri(rel) }, position: { line: line - 1, character: Number(ch) }, context: { includeDeclaration: true } });
    if (r.error) { log('references error', spec, r.error.message); continue; }
    log(`references ${spec}: ${r.result?.length ?? 0} in ${Date.now() - s} ms`);
    for (const l of r.result ?? []) console.log(`    ${fileURLToPath(l.uri).slice(rootAbs.length + 1)}:${l.range.start.line + 1}`);
  }
  await request('shutdown', null);
  send({ method: 'exit' });
} finally {
  await sleep(1000);
  spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
  log('done');
}
