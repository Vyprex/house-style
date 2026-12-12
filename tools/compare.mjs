// Live Old/New comparison wrapper for static web builds. Serves each folder on its own local
// port so localStorage and theme state stay isolated, injects a small in-memory postMessage
// bridge into HTML responses (no files touched on disk) for route/scroll sync and the Alt+X
// flip hotkey, and keeps both iframes mounted at full size with visibility: hidden so layout
// observers stay valid across flips and width changes. The wrapper opened at another name for
// its address (localhost) is sent on to the printed one, whose origin the bridge posts to.
//
// Usage:
//   node tools/compare.mjs <old-dir> <new-dir> [--port 5180] [--old-label Old] [--new-label New] [--proto]

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.map': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
    '.otf': 'font/otf',
    '.wasm': 'application/wasm',
};

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function bridgeScript(side, parentOrigin) {
    // Runs only inside the compare wrapper iframe; when opened alone in a top-level tab
    // (Open New alone) this exits immediately without wrapping history or keys.
    return `<script data-compare-bridge>(function(){
if(window.parent===window)return;
var SIDE=${JSON.stringify(side)};
var PARENT=${JSON.stringify(parentOrigin)};
var origPush=history.pushState;
var origReplace=history.replaceState;
var applyingRoute=false;
var suppressScrollUntil=0;
var pendingScrollRaf=0;
var pendingScrollRaf2=0;
var lastRoute=location.pathname+location.search+location.hash;

function routeNow(){return location.pathname+location.search+location.hash;}
function send(msg){msg.side=SIDE;window.parent.postMessage(msg,PARENT);}
function emitRoute(force){
  if(applyingRoute)return;
  var r=routeNow();
  if(!force&&r===lastRoute)return;
  lastRoute=r;
  send({type:'compare:route',route:r,scrollX:window.scrollX,scrollY:window.scrollY});
}

history.pushState=function(){
  var out=origPush.apply(this,arguments);
  emitRoute(false);
  return out;
};
history.replaceState=function(){
  var out=origReplace.apply(this,arguments);
  emitRoute(false);
  return out;
};
window.addEventListener('popstate',function(){emitRoute(false);});
window.addEventListener('hashchange',function(){emitRoute(false);});

var scrollRaf=0;
window.addEventListener('scroll',function(){
  if(performance.now()<suppressScrollUntil)return;
  if(scrollRaf)return;
  scrollRaf=requestAnimationFrame(function(){
    scrollRaf=0;
    if(performance.now()<suppressScrollUntil)return;
    send({type:'compare:scroll',scrollX:window.scrollX,scrollY:window.scrollY});
  });
},{passive:true});

function cancelPendingScroll(){
  if(pendingScrollRaf){cancelAnimationFrame(pendingScrollRaf);pendingScrollRaf=0;}
  if(pendingScrollRaf2){cancelAnimationFrame(pendingScrollRaf2);pendingScrollRaf2=0;}
}
['wheel','pointerdown','touchstart'].forEach(function(ev){
  window.addEventListener(ev,cancelPendingScroll,{capture:true,passive:true});
});

function applyScroll(x,y){
  cancelPendingScroll();
  var doScroll=function(){
    suppressScrollUntil=performance.now()+120;
    try{window.scrollTo({left:x,top:y,behavior:'instant'});}
    catch(e){window.scrollTo(x,y);}
  };
  doScroll();
  // Re-apply after two animation frames so post-popstate layout and settle observers land on target.
  pendingScrollRaf=requestAnimationFrame(function(){
    pendingScrollRaf=0;
    doScroll();
    pendingScrollRaf2=requestAnimationFrame(function(){
      pendingScrollRaf2=0;
      doScroll();
    });
  });
}

function applyRoute(route){
  if(typeof route!=='string'||!route)return;
  if(route===routeNow()){lastRoute=route;return;}
  var oldUrl=location.href;
  var oldHash=location.hash;
  applyingRoute=true;
  try{
    origReplace.call(history,history.state,'',route);
    lastRoute=routeNow();
    window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));
    if(location.hash!==oldHash){
      try{window.dispatchEvent(new HashChangeEvent('hashchange',{oldURL:oldUrl,newURL:location.href}));}
      catch(e){window.dispatchEvent(new Event('hashchange'));}
    }
  }finally{
    applyingRoute=false;
  }
}

window.addEventListener('keydown',function(e){
  // Alt+X alone (never Ctrl+Alt/AltGr) flips Old/New without conflicting with app or browser keys.
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.code==='KeyX'){
    e.preventDefault();
    e.stopPropagation();
    send({type:'compare:flip'});
  }
},true);

window.addEventListener('message',function(e){
  if(e.origin!==PARENT||!e.data||typeof e.data!=='object')return;
  if(e.data.type==='compare:set-route'){
    applyRoute(e.data.route);
    if(typeof e.data.scrollX==='number'&&typeof e.data.scrollY==='number'){
      applyScroll(e.data.scrollX,e.data.scrollY);
    }
  }else if(e.data.type==='compare:set-scroll'){
    applyScroll(e.data.scrollX||0,e.data.scrollY||0);
  }
});

function announce(){
  lastRoute=routeNow();
  send({type:'compare:ready',route:lastRoute,scrollX:window.scrollX,scrollY:window.scrollY});
}
announce();
window.addEventListener('load',announce);
})();</script>`;
}

function injectBridge(html, scriptTag) {
    if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, `${scriptTag}\n</head>`);
    if (/<body[^>]*>/i.test(html)) return html.replace(/<body[^>]*>/i, m => `${m}\n${scriptTag}`);
    return `${scriptTag}\n${html}`;
}

function wrapperHtml({ oldOrigin, newOrigin, oldLabel, newLabel }) {
    const safeOld = escapeHtml(oldLabel);
    const safeNew = escapeHtml(newLabel);
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='7' height='14' x='1' y='1' rx='2' fill='%23d89643'/%3E%3Crect width='7' height='14' x='8' y='1' rx='2' fill='%234c8bf5'/%3E%3C/svg%3E">
<title>${safeOld} / ${safeNew} — Compare</title>
<style>
*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0;
  height: 100%;
  overflow: hidden;
  background: #0c0c0f;
  color: #e6e6ee;
  font: 13px/1.35 system-ui, -apple-system, "Segoe UI", sans-serif;
}
body {
  display: flex;
  flex-direction: column;
}
.bar {
  flex: 0 0 40px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  background: #14141a;
  border-bottom: 1px solid #292935;
  user-select: none;
}
.group {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: 7px;
  background: #0d0d12;
  border: 1px solid #262632;
}
button, .link-btn {
  appearance: none;
  border: 0;
  border-radius: 5px;
  padding: 4px 10px;
  background: transparent;
  color: #a6a6b8;
  font: 500 12px/1.2 inherit;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}
button:hover, .link-btn:hover {
  color: #f0f0f7;
  background: #1f1f2a;
}
button:focus-visible, .link-btn:focus-visible {
  outline: 2px solid #6b9cff;
  outline-offset: 1px;
}
button[aria-pressed="true"] {
  color: #ffffff;
  background: #2b2b3a;
}
button[data-side="old"][aria-pressed="true"] {
  background: #5a3f1e;
  color: #ffe3ba;
}
button[data-side="new"][aria-pressed="true"] {
  background: #23498a;
  color: #dcebff;
}
.kbd {
  font: 500 11px/1 ui-monospace, SFMono-Regular, Consolas, monospace;
  color: #8f8fa3;
  padding: 2px 5px;
  border-radius: 4px;
  border: 1px solid #2c2c38;
  background: #101016;
}
.route {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 12px/1.2 ui-monospace, SFMono-Regular, Consolas, monospace;
  color: #8f8fa3;
  text-align: center;
}
.right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.sync-btn {
  border: 1px solid #262632;
  background: #0d0d12;
}
.sync-btn[aria-pressed="true"] {
  border-color: #2f5b43;
  background: #152b20;
  color: #a9ebc4;
}
.link-btn {
  border: 1px solid #2c2c38;
  background: #191922;
  color: #d6d6e4;
}
.viewport {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  display: flex;
  justify-content: center;
  overflow: hidden;
  background: #0a0a0d;
}
.stage {
  position: relative;
  height: 100%;
  width: 100%;
  max-width: 100%;
  background: #000;
}
.stage.framed {
  box-shadow: -1px 0 0 #2a2a36, 1px 0 0 #2a2a36;
}
.stage iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  background: transparent;
}
.stage iframe[data-active="false"] {
  visibility: hidden;
  pointer-events: none;
  z-index: 0;
}
.stage iframe[data-active="true"] {
  visibility: visible;
  pointer-events: auto;
  z-index: 1;
}
</style>
</head>
<body>
  <header class="bar">
    <div class="group" role="group" aria-label="Build">
      <button type="button" id="btn-old" data-side="old" aria-pressed="false">${safeOld}</button>
      <button type="button" id="btn-new" data-side="new" aria-pressed="true">${safeNew}</button>
    </div>
    <span class="kbd" title="Flip between ${safeOld} and ${safeNew}">Alt+X</span>
    <div class="group" role="group" aria-label="Width">
      <button type="button" data-width="full" aria-pressed="true">Full</button>
      <button type="button" data-width="1400" aria-pressed="false">1400</button>
      <button type="button" data-width="1100" aria-pressed="false">1100</button>
    </div>
    <div class="route" id="route-label"></div>
    <div class="right">
      <button type="button" id="btn-sync" class="sync-btn" aria-pressed="true" title="Keep route and scroll synced">Sync</button>
      <a id="open-new" class="link-btn" href="${escapeHtml(newOrigin)}/" target="_blank" rel="noopener">Open ${safeNew} alone ↗</a>
    </div>
  </header>
  <main class="viewport">
    <div class="stage" id="stage">
      <iframe id="frame-old" data-side="old" data-active="false" tabindex="-1" title="${safeOld}" src="${escapeHtml(oldOrigin)}/"></iframe>
      <iframe id="frame-new" data-side="new" data-active="true" title="${safeNew}" src="${escapeHtml(newOrigin)}/"></iframe>
    </div>
  </main>
<script>
(function(){
  var ORIGINS = { old: ${JSON.stringify(oldOrigin)}, new: ${JSON.stringify(newOrigin)} };
  var frames = {
    old: document.getElementById('frame-old'),
    new: document.getElementById('frame-new')
  };
  var sideBtns = {
    old: document.getElementById('btn-old'),
    new: document.getElementById('btn-new')
  };
  var widthBtns = Array.from(document.querySelectorAll('[data-width]'));
  var stage = document.getElementById('stage');
  var routeLabel = document.getElementById('route-label');
  var syncBtn = document.getElementById('btn-sync');
  var openNew = document.getElementById('open-new');
  var STORE_KEY = 'house.compare.state';

  var saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) {}

  var state = {
    active: saved.active === 'old' ? 'old' : 'new',
    width: (saved.width === '1400' || saved.width === '1100') ? saved.width : 'full',
    sync: saved.sync !== false,
    route: typeof saved.route === 'string' && saved.route ? saved.route : '/',
    scroll: { x: 0, y: 0 },
    ready: { old: false, new: false }
  };

  function persist() {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({
        active: state.active,
        width: state.width,
        sync: state.sync,
        route: state.route
      }));
    } catch (e) {}
  }

  function other(side) { return side === 'old' ? 'new' : 'old'; }

  function updateLinks() {
    // At an app's root a bare / says nothing and reads as a real address: show nothing there.
    var label = state.route === '/' ? '' : state.route;
    routeLabel.textContent = label;
    routeLabel.title = label;
    openNew.href = ORIGINS.new + state.route;
  }

  function postTo(side, msg) {
    var win = frames[side].contentWindow;
    if (!win) return;
    win.postMessage(msg, ORIGINS[side]);
  }

  function syncOther(includeRoute, includeScroll) {
    if (!state.sync) return;
    var target = other(state.active);
    if (!state.ready[target]) return;
    if (includeRoute) {
      var msg = { type: 'compare:set-route', route: state.route };
      if (includeScroll) { msg.scrollX = state.scroll.x; msg.scrollY = state.scroll.y; }
      postTo(target, msg);
    } else {
      postTo(target, { type: 'compare:set-scroll', scrollX: state.scroll.x, scrollY: state.scroll.y });
    }
  }

  function setActive(side, focusFrame) {
    if (side !== 'old' && side !== 'new') return;
    var changed = side !== state.active;
    if (changed && state.sync && state.ready[side]) {
      postTo(side, { type: 'compare:set-route', route: state.route, scrollX: state.scroll.x, scrollY: state.scroll.y });
    }
    state.active = side;
    ['old', 'new'].forEach(function(s) {
      var isActive = s === side;
      frames[s].dataset.active = String(isActive);
      if (isActive) frames[s].removeAttribute('tabindex');
      else frames[s].setAttribute('tabindex', '-1');
      sideBtns[s].setAttribute('aria-pressed', String(isActive));
    });
    if (focusFrame) {
      try { frames[side].focus(); } catch (e) {}
    }
    persist();
  }

  function setWidth(w) {
    state.width = w;
    if (w === 'full') {
      stage.style.width = '100%';
      stage.classList.remove('framed');
    } else {
      stage.style.width = w + 'px';
      stage.classList.add('framed');
    }
    widthBtns.forEach(function(b) {
      b.setAttribute('aria-pressed', String(b.dataset.width === w));
    });
    persist();
  }

  function setSync(on) {
    state.sync = Boolean(on);
    syncBtn.setAttribute('aria-pressed', String(state.sync));
    if (state.sync) syncOther(true, true);
    persist();
  }

  sideBtns.old.addEventListener('click', function() { setActive('old', true); });
  sideBtns.new.addEventListener('click', function() { setActive('new', true); });
  widthBtns.forEach(function(b) {
    b.addEventListener('click', function() { setWidth(b.dataset.width); });
  });
  syncBtn.addEventListener('click', function() { setSync(!state.sync); });

  window.addEventListener('keydown', function(e) {
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.code === 'KeyX') {
      e.preventDefault();
      setActive(other(state.active), true);
    }
  }, true);

  window.addEventListener('message', function(e) {
    var data = e.data;
    if (!data || typeof data !== 'object') return;
    var side = data.side;
    if (side !== 'old' && side !== 'new') return;
    if (e.origin !== ORIGINS[side]) return;

    if (data.type === 'compare:flip') {
      setActive(other(state.active), true);
      return;
    }

    if (data.type === 'compare:ready') {
      var firstReady = !state.ready[side];
      state.ready[side] = true;
      if (side === state.active) {
        if (firstReady && state.route && state.route !== '/' && data.route === '/') {
          postTo(side, { type: 'compare:set-route', route: state.route, scrollX: state.scroll.x, scrollY: state.scroll.y });
        } else if (typeof data.route === 'string' && data.route) {
          state.route = data.route;
          state.scroll = { x: data.scrollX || 0, y: data.scrollY || 0 };
          updateLinks();
          persist();
        }
        syncOther(true, true);
      } else if (state.sync) {
        postTo(side, { type: 'compare:set-route', route: state.route, scrollX: state.scroll.x, scrollY: state.scroll.y });
      }
      return;
    }

    // Only the visible frame drives route and scroll; hidden-frame layout or startup never clobbers it.
    if (side !== state.active) return;

    if (data.type === 'compare:route' && typeof data.route === 'string') {
      state.route = data.route;
      state.scroll = { x: data.scrollX || 0, y: data.scrollY || 0 };
      updateLinks();
      persist();
      syncOther(true, false);
    } else if (data.type === 'compare:scroll') {
      state.scroll = { x: data.scrollX || 0, y: data.scrollY || 0 };
      syncOther(false, true);
    }
  });

  setActive(state.active, false);
  setWidth(state.width);
  syncBtn.setAttribute('aria-pressed', String(state.sync));
  updateLinks();
})();
</script>
</body>
</html>`;
}

function listen(server, port, host) {
    return new Promise((resolveListen, rejectListen) => {
        const onError = (err) => {
            server.off('listening', onListening);
            rejectListen(err);
        };
        const onListening = () => {
            server.off('error', onError);
            resolveListen(server.address().port);
        };
        server.once('error', onError);
        server.once('listening', onListening);
        server.listen(port, host);
    });
}

async function listenWithFallback(server, preferredPort, host) {
    if (!preferredPort) return listen(server, 0, host);
    try {
        return await listen(server, preferredPort, host);
    } catch (err) {
        if (err && err.code === 'EADDRINUSE') return listen(server, 0, host);
        throw err;
    }
}

const PROTO_CHECK_RE = /location\.protocol\s*===\s*["']https?:["']\s*\|\|\s*location\.protocol\s*===\s*["']https?:["']/g;

function rewriteProto(js) {
    return js.replace(PROTO_CHECK_RE, 'false');
}

function createStaticServer(rootDir, side, getParentOrigin, { proto = false } = {}) {
    const root = resolve(rootDir);
    const rootPrefix = root.endsWith(sep) ? root : root + sep;

    return createServer(async (req, res) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
            res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' }).end('Method not allowed');
            return;
        }
        let pathname;
        try {
            const rawPath = (req.url ?? '/').split(/[?#]/)[0];
            pathname = decodeURIComponent(rawPath);
        } catch {
            res.writeHead(400).end('Bad request');
            return;
        }
        const candidate = normalize(join(root, pathname));
        if (candidate !== root && !candidate.startsWith(rootPrefix)) {
            res.writeHead(403).end('Forbidden');
            return;
        }

        let target = candidate;
        try {
            const info = await stat(target);
            if (info.isDirectory()) target = join(target, 'index.html');
        } catch {
            // SPA pathname fallback only for browser HTML navigation, never API or asset fetches.
            const acceptsHtml = (req.headers.accept ?? '').includes('text/html');
            if (!extname(target) && acceptsHtml && !pathname.startsWith('/api/')) {
                target = join(root, 'index.html');
            } else {
                res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }).end('Not found');
                return;
            }
        }

        try {
            const ext = extname(target).toLowerCase();
            const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
            if (ext === '.html') {
                const raw = await readFile(target, 'utf8');
                const body = injectBridge(raw, bridgeScript(side, getParentOrigin()));
                res.writeHead(200, { 'content-type': contentType, 'cache-control': 'no-store' });
                res.end(req.method === 'HEAD' ? undefined : body);
            } else if (proto && (ext === '.js' || ext === '.mjs')) {
                const raw = await readFile(target, 'utf8');
                const body = rewriteProto(raw);
                res.writeHead(200, { 'content-type': contentType, 'cache-control': 'no-store' });
                res.end(req.method === 'HEAD' ? undefined : body);
            } else {
                const body = await readFile(target);
                res.writeHead(200, { 'content-type': contentType, 'cache-control': 'no-store' });
                res.end(req.method === 'HEAD' ? undefined : body);
            }
        } catch {
            res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }).end('Not found');
        }
    });
}

async function assertDir(dir, label) {
    let info;
    try {
        info = await stat(dir);
    } catch {
        throw new Error(`${label} folder does not exist: ${dir}`);
    }
    if (!info.isDirectory()) {
        throw new Error(`${label} path is not a folder: ${dir}`);
    }
}

export async function startCompare({
    oldDir,
    newDir,
    port = 5180,
    oldLabel = 'Old',
    newLabel = 'New',
    host = '127.0.0.1',
    proto = false,
}) {
    await assertDir(oldDir, oldLabel);
    await assertDir(newDir, newLabel);

    let wrapperOrigin = '';
    const oldServer = createStaticServer(oldDir, 'old', () => wrapperOrigin, { proto });
    const newServer = createStaticServer(newDir, 'new', () => wrapperOrigin, { proto });

    let oldOrigin = '';
    let newOrigin = '';
    const wrapperServer = createServer((req, res) => {
        // Opened at another name for this address (localhost), sent on to the printed one: the
        // frames post to that exact origin and the browser drops what is posted to any other.
        if (`http://${req.headers.host}` !== wrapperOrigin) {
            res.writeHead(307, { location: `${wrapperOrigin}${req.url}`, 'cache-control': 'no-store' }).end();
            return;
        }
        const pathname = new URL(req.url, 'http://localhost').pathname;
        if (pathname === '/favicon.ico') {
            res.writeHead(204).end();
            return;
        }
        if (pathname !== '/' && pathname !== '/index.html') {
            res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
            return;
        }
        const html = wrapperHtml({ oldOrigin, newOrigin, oldLabel, newLabel });
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        res.end(req.method === 'HEAD' ? undefined : html);
    });

    const wrapperPort = await listen(wrapperServer, port, host);
    wrapperOrigin = `http://${host}:${wrapperPort}`;

    const oldPort = await listenWithFallback(oldServer, port ? wrapperPort + 1 : 0, host);
    oldOrigin = `http://${host}:${oldPort}`;

    const newPort = await listenWithFallback(newServer, port ? wrapperPort + 2 : 0, host);
    newOrigin = `http://${host}:${newPort}`;

    const close = () => Promise.all([wrapperServer, oldServer, newServer].map(s => new Promise(r => s.close(r))));

    return {
        url: `${wrapperOrigin}/`,
        oldUrl: `${oldOrigin}/`,
        newUrl: `${newOrigin}/`,
        wrapperPort,
        oldPort,
        newPort,
        close,
    };
}

function parseArgs(argv) {
    const pos = [];
    const opts = { port: 5180, oldLabel: 'Old', newLabel: 'New', proto: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--port' && i + 1 < argv.length) { opts.port = Number(argv[++i]); }
        else if (a === '--old-label' && i + 1 < argv.length) { opts.oldLabel = argv[++i]; }
        else if (a === '--new-label' && i + 1 < argv.length) { opts.newLabel = argv[++i]; }
        else if (a === '--proto') { opts.proto = true; }
        else if (a === '-h' || a === '--help') { opts.help = true; }
        else if (a.startsWith('--')) { throw new Error(`Unknown option: ${a}`); }
        else { pos.push(a); }
    }
    if (opts.help || pos.length !== 2 || !Number.isInteger(opts.port) || opts.port < 0) {
        return { help: true };
    }
    return { oldDir: pos[0], newDir: pos[1], ...opts };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
        console.log('Usage: node tools/compare.mjs <old-dir> <new-dir> [--port 5180] [--old-label Old] [--new-label New] [--proto]');
        process.exit(args.help && (process.argv.includes('-h') || process.argv.includes('--help')) ? 0 : 1);
    }
    try {
        const started = await startCompare(args);
        console.log(`Compare wrapper: ${started.url}${args.proto ? ' (proto mode)' : ''}`);
        console.log(`  ${args.oldLabel}: ${started.oldUrl} (${resolve(args.oldDir)})`);
        console.log(`  ${args.newLabel}: ${started.newUrl} (${resolve(args.newDir)})`);
        console.log('Flip with Alt+X or the top bar. Ctrl+C to stop.');
        process.on('SIGINT', async () => { await started.close(); process.exit(0); });
        process.on('SIGTERM', async () => { await started.close(); process.exit(0); });
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}
