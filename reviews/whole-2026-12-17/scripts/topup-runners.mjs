// Stage 3a C. Read committed declarations, never run project code.
// node reviews/whole-2026-12-17/scripts/topup-runners.mjs [--stdout]
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HOUSE_PROJECTS } from './owner-kinds.mjs';
import { bump, normPath, segmentsOf, WINDOW_B } from './topup-ab.mjs';

const npm = /^(?:test(?::pw)?|build|check|lint)$/;
const gradle = /^(?:build|check|test|assembleDebug(?:AndroidTest)?|assembleInspect|lint(?:Debug)?|testDebugUnitTest|jvmTest|testAndroidHostTest|connectedDebugAndroidTest)$/;
const cargo = /^(?:build|test|clippy|check|fmt)$/;
const leaf = (p) => posix.basename(normPath(p)).replace(/\.(cmd|exe|bat)$/, '');

// Closed vocabulary only. A compound shell command is a request, even if a later
// segment never starts. Cwd changes cannot be inferred reliably from the session.
function requests([bin, ...args]) {
  const cmd = leaf(bin);
  if (cmd === 'npm') {
    const target = args[0] === 'run' ? args[1] : args[0];
    if (npm.test(target)) return ['npm.' + target];
  }
  if (cmd === 'node') {
    const path = normPath(args[0]);
    if (/(^|\/)tests\/run\.mjs$/.test(path)) return ['node.run'];
    if (/(^|\/)tools\/checks\/.+\.mjs$/.test(path)) return ['node.manual'];
    if (path === '--test') return ['node.test'];
    if (/playwright\/cli\.js$/.test(path) && args[1] === 'test') return ['playwright'];
  }
  if (cmd === 'npx' && args[0] === 'playwright' && args[1] === 'test') return ['playwright'];
  if (cmd === 'gradlew') return args
    .filter((a,i) => !a.startsWith('-') && !['-x','--exclude-task'].includes(args[i-1]))
    .map(a => a.split(':').at(-1)).filter(a => gradle.test(a)).map(a => 'gradle.' + a);
  if (cmd === 'cargo' && cargo.test(args[0])) return ['cargo.' + args[0]];
  if (cmd === 'pytest' || (/^(python3?|py)$/.test(cmd) && args.includes('-m') && args[args.indexOf('-m')+1] === 'pytest')) return ['pytest'];
  if (cmd === 'adb' && args.includes('instrument')) return ['instrument'];
  return [];
}

export function observed(sessions) {
  const out = {};
  for (const { project, events } of sessions) {
    const ran = new Set(events.filter(e => e.kind === 'result' && e.refusal === null).map(e => e.id));
    for (const e of events) {
      if (e.t < WINDOW_B || e.kind !== 'tool' || e.tool !== 'shell' || !ran.has(e.id)) continue;
      for (const label of segmentsOf(e.command).flatMap(requests)) bump(out[project] ??= {}, label);
    }
  }
  return out;
}

const script = /\.(?:[cm]?js|tsx?|sh|ps1)$/;
const native = /\.(?:kt|py|rs)$/;
const pointer = (file) => {
  if (!/^[\w. -]+(?:\/[\w. -]+)*$/.test(file) || file.split('/').some(s => s === '..' || s === '.'))
    throw new Error('unsafe repository path');
  return file;
};
const lines = text => text.split(/\r?\n/);
const clean = text => text.replace(/(^|[ \t;])\/\/[^\n]*|\/\*[\s\S]*?\*\//gm, m => m.replace(/[^\n]/g,' '));
const at = (file, text, i) => ({file:pointer(file), line:text.slice(0,i).split('\n').length});
const topics = {
  recovery: /backup|restore|recover|rollback|corrupt|data.?loss/i,
  update: /migrat|upgrade|downgrade|update(?:r|App|Version|Install)|installUpdate|schemaVersion/i,
};

function nativeSuite(file, text) {
  if (file.endsWith('.kt')) return /@(?:[\w.]+\.)?Test\b/.test(text);
  if (file.endsWith('.py')) return /(?:^|\/)(test_\w+|\w+_test)\.py$/.test(file) && /\bdef test\w*\s*\(/.test(text);
  return file.endsWith('.rs') && /#\[(?:\w+::)?test\]/.test(text);
}

// Literal top-level includes and Kotlin JVM plugin spellings in Kotlin DSL.
function jvmModules(tree) {
  const modules = new Set();
  const settings = clean(tree['settings.gradle.kts'] ?? '');
  const plugin = /\b(?:alias\(\s*libs\.plugins\.kotlin\.jvm|kotlin\(\s*"jvm"|id\(\s*"org\.jetbrains\.kotlin\.jvm")\s*\)/;
  for (const [,args] of settings.matchAll(/\binclude\s*\(([^)]*)\)/g)) {
    for (const [,name] of args.matchAll(/":?([\w.-]+)"/g)) {
      const config = clean(tree[name + '/build.gradle.kts'] ?? '');
      if (plugin.test(config)) modules.add(name);
    }
  }
  return modules;
}

export function inventory(tree) {
  const paths = Object.keys(tree).sort();
  const roots = {}, files = {}, flags = [], recovery = [];
  const docs = paths.filter(p => p.endsWith('.md')).map(p => tree[p]).join('\n').replaceAll('\\','/');
  const dev = tree['DEVELOPMENT.md'] ?? '';
  const suites = paths.filter(p => native.test(p) && nativeSuite(p,tree[p]));
  const candidates = paths.filter(p => script.test(p) && !p.includes('house-kit/') &&
    (/(^|\/)(?:tests?|checks)\//.test(p) || /\.(?:selftest|spec|test)\.[cm]?[jt]sx?$/.test(p)));
  const root = key => roots[key] ??= { declarations:[], files:[], inputs:[], unresolved:[] };
  const declared = (key, file, i) => {
    const r = root(key);
    r.declarations.push(at(file,tree[file],i));
    return r;
  };

  for (const p of paths.filter(p => /(?:build.gradle.kts|tsconfig.json|package.json|DEVELOPMENT.md)$/.test(p))) {
    lines(tree[p]).forEach((line,i) => {
      if (/^\s*\/\//.test(line)) return;
      const add = name => flags.push({file:pointer(p),line:i+1,name});
      if (p.endsWith('.kts')) {
        const match = /\b(allWarningsAsErrors|warningsAsErrors|abortOnError)(?:\.set\(|\s*=\s*)true\b/.exec(line);
        if (match) add(match[1]);
      }
      if (p.endsWith('tsconfig.json')) for (const m of line.matchAll(/"(strict|noUnusedLocals|noUnusedParameters|noFallthroughCasesInSwitch|skipLibCheck)"\s*:\s*true/g)) add(m[1]);
      if (p.endsWith('package.json') && /tsc\s+--noEmit/.test(line)) add('noEmit');
      if (/cargo clippy.*-D\s*warnings/.test(line)) add('denyWarnings');
      if (/gradlew.*--warning-mode\s+all/.test(line)) add('warningModeAll');
    });
  }

  // Infer build -> check -> test for included JVM projects only.
  const jvm = jvmModules(tree);
  let aggregateBuild = false;
  for (const m of dev.matchAll(/\bgradlew(?:\.bat)?\s+((?::?[\w:]+[ \t]*)+)/g)) {
    for (const task of m[1].trim().split(/\s+/)) {
      const [name,module] = task.split(':').reverse();
      if (!gradle.test(name)) continue;
      const r = declared('gradle.' + name,'DEVELOPMENT.md',m.index);
      if (task === 'build') aggregateBuild = true;
      const runsJvm = ['build','check','test'].includes(name);
      for (const p of suites) {
        const src = /^([^/]+)\/src\/(\w+)\/.*\.kt$/.exec(p);
        if (!src || (module && src[1] !== module)) continue;
        const config = tree[src[1] + '/build.gradle.kts'];
        if (!config) continue;
        const set = src[2];
        const host = name === 'testAndroidHostTest';
        const shared = host ? /androidHostTest.*dependsOn\(jvmSharedTest\)/ : /jvmTest.*dependsOn\(jvmSharedTest\)/;
        if ((runsJvm && jvm.has(src[1]) && set === 'test') ||
            (name === 'testDebugUnitTest' && set === 'test') ||
            (name === 'connectedDebugAndroidTest' && set === 'androidTest') ||
            ((host || name === 'jvmTest') && (set === (host ? 'androidHostTest' : 'jvmTest') ||
              set === 'commonTest' || (set === 'jvmSharedTest' && shared.test(config))))) r.files.push(p);
      }
    }
  }
  const instrument = dev.search(/\badb\b.*\bam instrument\b/);
  if (instrument >= 0) declared('instrument','DEVELOPMENT.md',instrument).files.push(...suites.filter(p => /\/src\/androidTest\/.*\.kt$/.test(p)));
  const pytest = dev.search(/(?:-m\s+|^|\x60)pytest\b/m);
  if (pytest >= 0) {
    const configured = /testpaths\s*=\s*\[([^\]]*)\]/.exec(tree['pyproject.toml'] ?? '');
    const dirs = configured ? Array.from(configured[1].matchAll(/['"]([^'"]+)['"]/g), m => m[1] + '/') : [''];
    declared('pytest','DEVELOPMENT.md',pytest).files.push(...suites.filter(p => p.endsWith('.py') && dirs.some(dir => p.startsWith(dir))));
  }
  for (const m of dev.matchAll(/\bcargo\s+(\w+)/g)) {
    if (!cargo.test(m[1])) continue;
    const r = declared('cargo.' + m[1],'DEVELOPMENT.md',m.index);
    if (m[1] !== 'test') continue;
    const members = /members\s*=\s*\[([^\]]*)\]/.exec(tree['Cargo.toml'] ?? '');
    const dirs = members ? Array.from(members[1].matchAll(/"([^"]+)"/g), v => v[1] + '/') : [''];
    r.files.push(...suites.filter(p => p.endsWith('.rs') && dirs.some(dir => p.startsWith(dir))));
  }

  for (const pkg of paths.filter(p => /(^|\/)package\.json$/.test(p) && !p.includes('house-kit/'))) {
    const base = posix.dirname(pkg);
    const scripts = JSON.parse(tree[pkg]).scripts ?? {};
    const local = p => posix.join(base,p);
    for (const key of Object.keys(scripts).filter(k => npm.test(k))) {
      const r = declared('npm.' + key,pkg,tree[pkg].indexOf('"' + key + '"'));
      const seen = new Set();
      function playwright(from) {
        const cfg = paths.find(p => /^playwright\.config\.[cm]?[jt]s$/.test(posix.relative(base,p)));
        const config = tree[cfg] ?? '';
        const dir = /testDir:\s*['"]([^'"]+)/.exec(config)?.[1];
        if (!dir || (/testMatch:/.test(config) && !config.includes('/.*\\.spec\\.js/'))) {
          r.unresolved.push(from);
          return;
        }
        const match = /testMatch:/.test(config) ? /\.spec\.js$/ : /\.(test|spec)\.[cm]?[jt]sx?$/;
        const prefix = local(dir).replace(/\/$/,'') + '/';
        for (const file of paths) if (file.startsWith(prefix) && match.test(file)) visit(file,from);
      }
      function visit(file,from) {
        if (file.startsWith('../')) {
          const sibling = /^(?:\.\.\/)+house-style\/(.+)$/.exec(file);
          if (sibling) r.inputs.push({...from,type:'live',path:pointer(sibling[1])});
          else r.unresolved.push(from);
          return;
        }
        if (!Object.hasOwn(tree,file)) { r.unresolved.push(from); return; }
        if (seen.has(file)) return;
        seen.add(file);
        r.files.push(pointer(file));
        if (file.includes('house-kit/')) r.inputs.push({...from,type:'pinned',path:file});
        const text = clean(tree[file]);
        const here = m => at(file,text,m.index);
        for (const m of text.matchAll(/\b(?:from\s+|import\s*(?:\(\s*)?|require\(\s*)['"](\.[^'"]+)['"]/g)) {
          visit(posix.join(posix.dirname(file),m[1]),here(m));
        }
        for (const m of text.matchAll(/\b(?:import|require)\(\s*(?!\s*['"])/g)) r.unresolved.push(here(m));
        // Agora's runner binds resolve() names first, then passes them to
        // runStep or spawn. An unused constant does not establish a call.
        const vars = new Map([['repoRoot',base]]);
        for (const m of text.matchAll(/const\s+(\w+)\s*=\s*resolve\((\w+)((?:,\s*['"][^'"]+['"])+)\)/g)) {
          if (vars.has(m[2])) vars.set(m[1],posix.join(vars.get(m[2]),...Array.from(m[3].matchAll(/['"]([^'"]+)['"]/g),v => v[1])));
        }
        for (const m of text.matchAll(/\b(?:runStep|spawn|execFileSync)\(\s*(?:'[^']*'|"[^"]*"|process\.execPath)\s*,\s*\[\s*(\w+|['"][^'"]+['"])/g)) {
          const target = vars.get(m[1]) ?? (/^['"]/.test(m[1]) ? local(m[1].slice(1,-1)) : null);
          if (!target) r.unresolved.push(here(m));
          else if (target.endsWith('node_modules/playwright/cli.js')) playwright(here(m));
          else visit(target,here(m));
        }
      }
      function follow(name) {
        if (seen.has('npm:' + name)) return;
        seen.add('npm:' + name);
        const from = at(pkg,tree[pkg],tree[pkg].indexOf('"' + name + '"'));
        if (!Object.hasOwn(scripts,name)) { r.unresolved.push(from); return; }
        for (const [command,arg,next] of segmentsOf(scripts[name])) {
          if (command === 'node' && arg) visit(local(arg),from);
          else if (command === 'npm' && arg === 'run') follow(next);
          else if (command === 'playwright' && arg === 'test') playwright(from);
          else if (command !== 'tsc') r.unresolved.push(from);
        }
      }
      follow(key);
      if (scripts[key] === 'node tests/run.mjs' && dev.includes(scripts[key])) {
        roots['node.run'] = { ...r, declarations:[at('DEVELOPMENT.md',dev,dev.indexOf(scripts[key]))] };
      }
    }
  }

  // The documented aggregate Gradle build in Manhwara explicitly names
  // both test reports. Keep that evidence separate from task discovery.
  if (aggregateBuild && dev.includes('test-results/jvmTest/') && dev.includes('testAndroidHostTest/')) {
    for (const k of ['gradle.jvmTest','gradle.testAndroidHostTest']) {
      if (roots[k]) roots['gradle.build'].files.push(...roots[k].files);
    }
  }
  const linked = new Set();
  for (const r of Object.values(roots)) {
    r.files = [...new Set(r.files.map(pointer))].sort();
    for (const f of r.files) linked.add(f);
  }
  for (const p of [...candidates,...suites]) {
    const name = posix.basename(p);
    files[pointer(p)] = linked.has(p) ? 'reachable' :
      ['node ','bash ','pwsh '].some(cmd => docs.includes(cmd + p)) ? 'manual' :
        docs.includes(name) ? 'prose' : 'unlinked';
    for (const [topic,re] of Object.entries(topics)) {
      const i = tree[p].search(re);
      if (i >= 0 || re.test(name)) recovery.push({topic,...at(p,tree[p],Math.max(i,0))});
    }
  }
  return {roots, flags, files, recovery};
}

// Read a single revision. No checkout, ignored files or generated output.
export function snapshot(dir) {
  const git = (...args) => execFileSync('git',['-C',dir,...args],{encoding:'utf8',maxBuffer:1 << 27,windowsHide:true});
  const head = git('rev-parse','HEAD').trim();
  const tree = Object.create(null);
  const paths = git('ls-tree','-rz','--name-only',head).split('\0').filter(file =>
    !/(^|\/)node_modules\//.test(file) && /\.(md|kts|kt|rs|py|toml|[cm]?js|tsx?|sh|ps1)$|(?:package|tsconfig)\.json$/.test(file));
  if (paths.some(p => /[\r\n]/.test(p))) throw new Error('invalid path');
  const blobs = execFileSync('git',['-C',dir,'cat-file','--batch'],{
    input:paths.map(p => head + ':' + p + '\n').join(''),maxBuffer:1 << 29,windowsHide:true,
  });
  let start = 0;
  for (const file of paths) {
    const end = blobs.indexOf(10,start);
    const size = / blob (\d+)$/.exec(blobs.toString('utf8',start,end));
    if (!size) throw new Error('missing blob');
    start = end + 1;
    tree[file] = blobs.toString('utf8',start,start + Number(size[1]));
    start += Number(size[1]) + 1;
  }
  return {head:head.slice(0,10),...inventory(tree)};
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const review = dirname(dirname(fileURLToPath(import.meta.url)));
  const out = {};
  if (process.argv.slice(2).some(a => a !== '--stdout')) throw new Error('unknown option');
  for (const project of HOUSE_PROJECTS.slice(1)) out[project] = snapshot(join(review,'../../../Projects',project));
  const json = JSON.stringify(out,null,2) + '\n';
  if (process.argv.includes('--stdout')) process.stdout.write(json);
  else writeFileSync(join(review,'data/topup-runners.json'),json);
}
