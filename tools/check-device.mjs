// Says whether this device is set up as README.md, "A new device", asks: Claude Code's and agy's
// user settings against the blocks there, the plugins, each language server proved by an
// `initialize` it answers, and what the builds need. Changes nothing. Exits 1 if anything is
// missing or differs.
//   node tools/check-device.mjs
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const house = join(dirname(fileURLToPath(import.meta.url)), '..');
const home = homedir();
let faults = 0;
const ok = (what) => console.log(`ok    ${what}`);
const bad = (what) => { faults++; console.log(`FAIL  ${what}`); };
const note = (what) => console.log(`note  ${what}`);
const check = (good, what, why = '') => (good ? ok(what) : bad(why ? `${what}: ${why}` : what));

// The PATH a new session gets, not the one this process happened to start with.
const reg = (scope) => execFileSync('powershell.exe', ['-NoProfile', '-Command',
  `[Environment]::GetEnvironmentVariable('Path','${scope}')`], { encoding: 'utf8' }).trim();
const PATH = `${reg('Machine')};${reg('User')}`;
const env = { ...process.env, PATH, Path: PATH };
const run = (command) => {
  const r = spawnSync(command, { shell: true, env, encoding: 'utf8', windowsHide: true });
  return { code: r.status, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim() };
};

// --- Settings, against the blocks. A value in env that is no plain flag is never printed.
const readme = readFileSync(join(house, 'README.md'), 'utf8');
const NESTED = ['env', 'enabledPlugins', 'statusLine', 'pluginConfigs'];
const flat = (o) => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => (NESTED.includes(k) && v && typeof v === 'object'
  ? Object.entries(v).map(([n, w]) => [`${k}.${n}`, w]) : [[k, v]])));
const shown = (k, v) => (k.startsWith('env.') && !/^(0|1|true|false)$/.test(String(v))
  ? '<masked>' : JSON.stringify(v));
const checkSettings = (heading, target, settingsFile) => {
  console.log(`--- ${heading}`);
  const re = new RegExp(`Merge this into \`${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\`[\\s\\S]*?\`\`\`json\\r?\\n([\\s\\S]*?)\`\`\``);
  const block = JSON.parse(readme.match(re)[1]);
  const here = existsSync(settingsFile) ? JSON.parse(readFileSync(settingsFile, 'utf8')) : {};
  const want = flat(block), have = flat(here);
  for (const k of Object.keys(want)) {
    if (!(k in have)) bad(`${k} is missing (the block: ${shown(k, want[k])})`);
    else if (JSON.stringify(want[k]) !== JSON.stringify(have[k])) {
      bad(`${k} differs (the block: ${shown(k, want[k])}, here: ${shown(k, have[k])})`);
    } else ok(k);
  }
  for (const k of Object.keys(have)) if (!(k in want)) note(`${k} is set here and not in the block`);
  return block;
};

const block = checkSettings('settings', '~/.claude/settings.json', join(home, '.claude', 'settings.json'));
checkSettings('agy settings', '~/.gemini/antigravity-cli/settings.json', join(home, '.gemini', 'antigravity-cli', 'settings.json'));

// --- The status line, line ends aside.
console.log('--- status line');
const text = (f) => readFileSync(f, 'utf8').replace(/\r/g, '');
const src = text(join(house, 'tools', 'statusline.js'));
for (const [label, file] of [
  ['~/.claude/statusline.js', join(home, '.claude', 'statusline.js')],
  ['~/.gemini/antigravity-cli/statusline.js', join(home, '.gemini', 'antigravity-cli', 'statusline.js')],
]) {
  check(existsSync(file) && text(file) === src, `${label} is tools/statusline.js`);
}

// --- Plugins: each one the block turns on.
console.log('--- plugins');
const plugins = run('claude plugin list').out;
for (const [name, on] of Object.entries(block.enabledPlugins)) {
  if (on) check(plugins.includes(name), name, 'not installed');
}

// --- Language servers: started as their plugins start them, by the bare name.
console.log('--- language servers (up to a few minutes)');
const message = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize',
  params: { processId: process.pid, rootUri: null, capabilities: {} } });
const frame = `Content-Length: ${Buffer.byteLength(message)}\r\n\r\n${message}`;
const answers = (command, seconds) => new Promise((done) => {
  const child = spawn(command, { shell: true, env, windowsHide: true });
  let out = '', finished = false;
  const end = (why) => {
    if (finished) return;
    finished = true;
    spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
    done(why);
  };
  child.stdout.on('data', (d) => { out += d; if (out.includes('"capabilities"')) end(''); });
  child.stderr.on('data', () => {});
  child.stdin.on('error', () => {});
  child.on('exit', (c) => end(`exited with ${c} before answering`));
  child.stdin.write(frame);
  setTimeout(() => end(`no answer in ${seconds} s`), seconds * 1000);
});
for (const command of ['pyright-langserver --stdio', 'rust-analyzer', 'jdtls', 'kotlin-lsp --stdio', 'typescript-language-server --stdio']) {
  const why = await answers(command, 180);
  check(!why, `${command} answers initialize`, why);
}

// --- What the builds need.
console.log('--- builds');
const py = run('py -3.12 --version');
check(py.code === 0 && py.out.startsWith('Python 3.12'), 'Python 3.12', py.out.split('\n')[0]);
const vswhere = join(process.env['ProgramFiles(x86)'] ?? '', 'Microsoft Visual Studio', 'Installer', 'vswhere.exe');
const msvc = existsSync(vswhere) ? execFileSync(vswhere, ['-products', '*', '-requires',
  'Microsoft.VisualStudio.Component.VC.Tools.x86.x64', '-property', 'installationPath'], { encoding: 'utf8' }).trim() : '';
check(msvc !== '', 'the MSVC build tools');
const projects = join(house, '..', 'Projects');
if (!existsSync(projects)) bad(`no Projects folder beside house-style`);
else {
  for (const name of readdirSync(projects)) {
    const folder = join(projects, name);
    if (!existsSync(join(folder, 'settings.gradle.kts'))) continue;
    const props = join(folder, 'local.properties');
    const sdk = existsSync(props) ? readFileSync(props, 'utf8').match(/^sdk\.dir=(.*)$/m)?.[1]
      .trim().replace(/\\(.)/g, '$1') : undefined;
    check(sdk && existsSync(sdk), `${name}'s local.properties names an SDK that exists`);
  }
}

console.log(faults ? `\n${faults} to set up: README.md, A new device` : '\nthis device is set up');
process.exit(faults ? 1 : 0);
