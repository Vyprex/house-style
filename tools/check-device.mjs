// Says whether this device is set up as README.md, "A new device", asks: the programs it lists,
// each on hand and at the version it names where it names one, Claude Code's, agy's and Codex's
// user settings against the blocks there, the plugins, each language server proved by an `initialize`
// it answers, and what the builds need. Changes nothing but with --apply, save building the
// status line into its git-ignored target folder. Exits 1 if anything is missing or differs.
//   node tools/check-device.mjs              everything (the language servers take minutes)
//   node tools/check-device.mjs --programs   the programs alone
//   node tools/check-device.mjs --apply      merges both settings blocks in (the block's value
//     in place of one that differs, every other setting kept) and copies the status line's
//     build to both places, then checks the programs, the settings and the status line;
//     Codex's block (~/.codex/config.toml) it checks and never merges
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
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
const reg = (scope, name = 'Path') => execFileSync('powershell.exe', ['-NoProfile', '-Command',
  `[Environment]::GetEnvironmentVariable('${name}','${scope}')`], { encoding: 'utf8' }).trim();
const PATH = `${reg('Machine')};${reg('User')}`;
const env = { ...process.env, PATH, Path: PATH };
const run = (command) => {
  const r = spawnSync(command, { shell: true, env, encoding: 'utf8', windowsHide: true });
  return { code: r.status, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim() };
};
const finish = () => {
  console.log(faults ? `\n${faults} to set up: README.md, A new device` : '\nthis device is set up');
  process.exit(faults ? 1 : 0);
};

// --- The programs. `found` is a version, '' for one on hand that tells none, null for none.
console.log('--- programs');
const has = (what, found, want = '') => {
  if (found == null) bad(`${what}: not found`);
  else if (!found.startsWith(want)) bad(`${what}: ${found} here, README.md asks ${want.replace(/\.$/, '')}`);
  else ok(found ? `${what} ${found}` : what);
};
const versionOf = (command) => {
  const r = run(command);
  return r.code === 0 ? (r.out.match(/\d+(\.\d+)+/)?.[0] ?? '') : null;
};
const installed = execFileSync('powershell.exe', ['-NoProfile', '-Command', `Get-ItemProperty ${
  ['HKLM:\\Software', 'HKLM:\\Software\\WOW6432Node', 'HKCU:\\Software']
    .map((hive) => `${hive}\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*`).join(',')
} -ErrorAction SilentlyContinue | ? DisplayName | % { $_.DisplayName + '|' + $_.DisplayVersion + '|' + $_.InstallLocation + '|' + $_.UninstallString }`],
{ encoding: 'utf8' }).split(/\r?\n/).filter(Boolean).map((line) => {
  // Where it is: its InstallLocation, or else the folder of its uninstaller (Android Studio's).
  const [name, version, at, uninstall] = line.split('|');
  const uninstaller = uninstall?.match(/^"?([^"]*\.exe)/i)?.[1];
  return { name, version: version ?? '', at: at || (uninstaller ? dirname(uninstaller) : '') };
});
const listed = (name) => installed.find((p) => name.test(p.name)) ?? null;
const entries = (folder) => (existsSync(folder) ? readdirSync(folder) : []);
const localData = process.env.LOCALAPPDATA ?? join(home, 'AppData', 'Local');

has('Git', versionOf('git --version'));
has('Node.js', versionOf('node --version'), '24.');
has('GitHub CLI', versionOf('gh --version'));
check(run('gh auth status').code === 0, 'GitHub CLI signed in', 'gh auth login');
has('Claude Code', versionOf('claude --version'));
has('agy', versionOf('agy --version'));
has('Codex', versionOf('codex --version'));
check(run('codex login status').code === 0, 'Codex signed in', 'codex login');
has(process.env.CHROME ? `Chrome (CHROME)` : 'Google Chrome',
  process.env.CHROME ? (existsSync(process.env.CHROME) ? '' : null) : listed(/^Google Chrome$/)?.version ?? null);
has('Brave', listed(/^Brave$/)?.version ?? null);
const chromeData = join(localData, 'Google', 'Chrome', 'User Data');
const claudeInChrome = entries(chromeData)
  .flatMap((profile) => entries(join(chromeData, profile, 'Extensions', 'fcoeoabgfenejglbffodgkkbkcdhcgfn'))).sort();
has('the Claude in Chrome extension', claudeInChrome.length ? claudeInChrome.at(-1).replace(/_\d+$/, '') : null);
const studio = listed(/^Android Studio$/);
has('Android Studio', studio?.version ?? null);
check(studio && studio.at && existsSync(join(studio.at, 'jbr', 'bin', 'java.exe')), "Android Studio's jbr");
const sdk = process.env.ANDROID_HOME || join(localData, 'Android', 'Sdk');
has('Android SDK platform 37', entries(join(sdk, 'platforms')).map((p) => p.replace(/^android-/, ''))
  .find((p) => /^37(\.|$)/.test(p)) ?? null);
has('Android SDK build-tools', entries(join(sdk, 'build-tools')).includes('36.0.0') ? '36.0.0' : null);
has('Android SDK platform-tools', versionOf(`"${join(sdk, 'platform-tools', 'adb.exe')}" --version`));
has('Android emulator', existsSync(join(sdk, 'emulator', 'emulator.exe')) ? '' : null);
const playStore = entries(join(sdk, 'system-images')).flatMap((level) => entries(join(sdk, 'system-images', level))
  .filter((kind) => /playstore/.test(kind)).map((kind) => `${level} ${kind}`));
has('a Play Store system image', playStore[0] ?? null);
const avds = entries(join(home, '.android', 'avd')).filter((f) => f.endsWith('.ini')).map((f) => f.slice(0, -4));
has('an AVD', avds.length ? avds.join(', ') : null);
note('the phone paired for wireless adb is not checked');
has('Java on PATH', versionOf('java -version'), '25.');
const javaHome = reg('User', 'JAVA_HOME') || reg('Machine', 'JAVA_HOME');
has('JAVA_HOME', javaHome ? versionOf(`"${join(javaHome, 'bin', 'java.exe')}" -version`) : null, '25.');
has('Python 3.12 (py -3.12)', versionOf('py -3.12 --version'), '3.12.');
has('rustup', versionOf('rustup --version'));
has('cargo', versionOf('cargo --version'));
has('VB-Audio Virtual Cable', listed(/VB-?CABLE/i)?.version ?? null);
const sumatra = join(localData, 'SumatraPDF', 'SumatraPDF.exe');
has('SumatraPDF', existsSync(sumatra) ? execFileSync('powershell.exe', ['-NoProfile', '-Command',
  `(Get-Item -LiteralPath '${sumatra}').VersionInfo.ProductVersion`], { encoding: 'utf8' }).trim() : null);
if (process.argv.includes('--programs')) finish();

// --- Settings, against the blocks. A value in env that is no plain flag is never printed.
const readme = readFileSync(join(house, 'README.md'), 'utf8');
const NESTED = ['env', 'enabledPlugins', 'statusLine', 'pluginConfigs'];
const flat = (o) => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => (NESTED.includes(k) && v && typeof v === 'object'
  ? Object.entries(v).map(([n, w]) => [`${k}.${n}`, w]) : [[k, v]])));
const shown = (k, v) => (k.startsWith('env.') && !/^(0|1|true|false)$/.test(String(v))
  ? '<masked>' : JSON.stringify(v));
const apply = process.argv.includes('--apply');
const merge = (block, settingsFile, target) => {
  const was = existsSync(settingsFile) ? readFileSync(settingsFile, 'utf8') : '';
  const here = was ? JSON.parse(was) : {};
  for (const [k, v] of Object.entries(block)) {
    const into = NESTED.includes(k) && v && typeof v === 'object' && here[k] && typeof here[k] === 'object';
    here[k] = into ? { ...here[k], ...v } : v;
  }
  if (was && JSON.stringify(JSON.parse(was)) === JSON.stringify(here)) return;
  mkdirSync(dirname(settingsFile), { recursive: true });
  writeFileSync(settingsFile, `${JSON.stringify(here, null, 2)}\n`);
  note(`the block merged into ${target}`);
};
const checkSettings = (heading, target, settingsFile) => {
  console.log(`--- ${heading}`);
  const re = new RegExp(`Merge this into \`${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\`[\\s\\S]*?\`\`\`json\\r?\\n([\\s\\S]*?)\`\`\``);
  const block = JSON.parse(readme.match(re)[1]);
  if (apply) merge(block, settingsFile, target);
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

// Codex's block, in TOML: each `key = value` line, under its table, the same text here as there
// (spaces aside). Checked only, never merged, even with --apply: ~/.codex is the owner's.
console.log('--- Codex settings');
const tomlKeys = (text) => {
  const keys = {};
  let table = '';
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, '').trim();
    const head = line.match(/^\[([^\]]+)\]$/);
    if (head) table = `${head[1].trim()}.`;
    else if (/^[A-Za-z0-9_.-]+\s*=/.test(line)) {
      const [k, ...v] = line.split('=');
      keys[`${table}${k.trim()}`] = v.join('=').replace(/\s+/g, '');
    }
  }
  return keys;
};
const codexBlock = tomlKeys(readme.match(/Merge this into `~\/\.codex\/config\.toml`[\s\S]*?```toml\r?\n([\s\S]*?)```/)[1]);
const codexFile = join(home, '.codex', 'config.toml');
const codexHere = tomlKeys(existsSync(codexFile) ? readFileSync(codexFile, 'utf8') : '');
for (const [k, v] of Object.entries(codexBlock)) {
  if (!(k in codexHere)) bad(`${k} is missing (the block: ${v})`);
  else check(codexHere[k] === v, k, `the block: ${v}, here: ${codexHere[k]}`);
}

// --- The status line: tools/statusline built (into its git-ignored target folder, at once when
// nothing changed), and each place holding that build. One in use cannot be overwritten, but can
// be renamed: it is set aside and removed once it can be.
console.log('--- status line');
const crate = join(house, 'tools', 'statusline');
const built = join(crate, 'target', 'release', 'statusline.exe');
const build = run(`cargo build --release --quiet --manifest-path "${join(crate, 'Cargo.toml')}"`);
check(build.code === 0 && existsSync(built), 'tools/statusline builds', build.out.split(/\r?\n/).slice(-3).join(' ') || 'no program built');
const same = (a, b) => existsSync(a) && existsSync(b) && readFileSync(a).equals(readFileSync(b));
for (const [label, folder] of [['~/.claude', join(home, '.claude')], ['~/.gemini/antigravity-cli', join(home, '.gemini', 'antigravity-cli')]]) {
  const file = join(folder, 'statusline.exe');
  if (apply && existsSync(built) && !same(built, file)) {
    mkdirSync(folder, { recursive: true });
    if (existsSync(file)) renameSync(file, `${file}.${Date.now()}.old`);
    copyFileSync(built, file);
    note(`tools/statusline's build copied to ${label}`);
  }
  for (const old of entries(folder).filter((f) => /^statusline\.exe\.\d+\.old$/.test(f))) {
    try { unlinkSync(join(folder, old)); } catch { /* still running: the next run takes it */ }
  }
  check(same(built, file), `${label}/statusline.exe is tools/statusline's build`);
  // The Node script it replaced (2026-12-17).
  const script = join(folder, 'statusline.js');
  if (apply && existsSync(script)) { unlinkSync(script); note(`${label}/statusline.js removed`); }
  else if (existsSync(script)) note(`${label}/statusline.js is no longer used: --apply removes it`);
}
if (apply) finish();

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

finish();
