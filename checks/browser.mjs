// Drives headless Chrome over the DevTools protocol, for the house checks: opens a page, runs
// script in it, clicks and presses keys as a person would, takes pictures, and gathers every
// error the page throws or logs. Taken from Manhwara's local/checks.

import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const chromePath = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export const wait = ms => new Promise(r => setTimeout(r, ms));

/**
 * A browser with one page, `width` × `height` CSS px at a device scale of 1. Its scrollbars are
 * hidden unless `scrollbars`: a check that a browser bar takes no room needs them.
 */
export async function launch({ width = 1600, height = 1000, scrollbars = false } = {}) {
    // Port 0: Chrome takes one the system says is free and writes it in its profile. A port picked
    // at random here could be another suite's Chrome, run at once, and this one would drive that.
    const profile = mkdtempSync(join(tmpdir(), 'house-chrome-'));
    const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
        `--window-size=${width},${height}`, '--no-first-run', ...(scrollbars ? [] : ['--hide-scrollbars']), 'about:blank'], { stdio: 'ignore' });
    let targets;
    for (let i = 0; i < 75 && !targets; i++) {
        try {
            const port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0];
            targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
        } catch { await wait(200); }
    }
    if (!targets) { chrome.kill(); throw new Error('Chrome did not start at ' + chromePath); }
    const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((ok, no) => { ws.addEventListener('open', ok); ws.addEventListener('error', no); });
    let id = 0;
    const pending = new Map();
    const errors = [];
    // The loads that have ended, each by the loader the browser names in answering Page.navigate:
    // load() waits for its own, whichever of that answer and the load's end comes first.
    const loaded = new Set(), awaited = new Map();
    ws.addEventListener('message', m => {
        const d = JSON.parse(m.data);
        if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
        if (d.method === 'Page.lifecycleEvent' && d.params.name === 'load') { loaded.add(d.params.loaderId); awaited.get(d.params.loaderId)?.(); }
        if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
        if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map(a => a.value ?? a.description).join(' '));
        if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(d.params.entry.text + ' ' + (d.params.entry.url ?? ''));
    });
    const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    await send('Runtime.enable');
    await send('Page.enable');
    await send('Log.enable');
    await send('Page.setLifecycleEventsEnabled', { enabled: true });
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

    const page = {
        errors, send,
        /** The value of an expression in the page; a promise is awaited. */
        async js(expr) {
            const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
            if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text);
            return r.result.result.value;
        },
        async open(url, settle = 600) { await send('Page.navigate', { url }); await wait(settle); },
        async reload(settle = 600) { await send('Page.reload'); await wait(settle); },
        /**
         * Opens `url` and returns once it has loaded, as its load event says, with no time waited
         * after. An address that differs from the page's own only after its # is reached within the
         * page: nothing loads, and this returns at once.
         */
        async load(url) {
            const r = await send('Page.navigate', { url });
            if (r.result.errorText) throw new Error(`${url}: ${r.result.errorText}`);
            const loader = r.result.loaderId;
            if (!loader || loaded.has(loader)) return;
            await new Promise((done, late) => {
                const timer = setTimeout(() => late(new Error(`${url} did not load in 30 s`)), 30000);
                awaited.set(loader, () => { clearTimeout(timer); awaited.delete(loader); done(); });
            });
        },
        /**
         * Returns once the page has drawn `frames` more frames: what a ResizeObserver or an element's
         * own measuring puts in place after a change is there by then, however busy the machine is.
         */
        async drawn(frames = 2) {
            await page.js(`new Promise(done => { let left = ${frames}; const next = () => (left-- ? requestAnimationFrame(next) : done()); next(); })`);
        },
        async shot(file) {
            const r = await send('Page.captureScreenshot', { format: 'png' });
            writeFileSync(file, Buffer.from(r.result.data, 'base64'));
        },
        /** The middle of the first element `selector` finds, scrolled into view, or null. */
        async centre(selector) {
            return page.js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null;
                e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
        },
        async mouse(type, x, y, button = 'left', extra = {}) {
            await send('Input.dispatchMouseEvent', { type, x, y, button, clickCount: type === 'mouseMoved' ? 0 : 1, ...extra });
        },
        /** A real click at the element's middle; `button` 'right' for a context menu, 'back' for the mouse's back button. */
        async click(selector, button = 'left') {
            const at = await page.centre(selector);
            if (!at) throw new Error('nothing at ' + selector);
            await page.mouse('mouseMoved', at.x, at.y, 'none');
            await page.mouse('mousePressed', at.x, at.y, button);
            await page.mouse('mouseReleased', at.x, at.y, button);
        },
        async clickAt(x, y, button = 'left') {
            await page.mouse('mouseMoved', x, y, 'none');
            await page.mouse('mousePressed', x, y, button);
            await page.mouse('mouseReleased', x, y, button);
        },
        /** A key pressed and let go: 'Escape', 'Enter', 'Tab' or a letter. */
        async key(key, modifiers = 0) {
            const codes = { Escape: 27, Enter: 13, Tab: 9, Backspace: 8, ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, ' ': 32 };
            const code = codes[key] ?? key.toUpperCase().charCodeAt(0);
            const base = { key, code: key.length === 1 ? 'Key' + key.toUpperCase() : key, windowsVirtualKeyCode: code, modifiers };
            // Enter carries its character, as a real key does: without it a focused button is not pressed.
            // With Ctrl or ⌘ held (modifiers 2, 4) a letter carries none: Ctrl+A types no "a".
            const text = modifiers & 6 ? undefined : key.length === 1 ? key : key === 'Enter' ? '\r' : undefined;
            await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...base, text });
            await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
        },
        async close() { ws.close(); chrome.kill(); await wait(300); try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome still holds it */ } },
    };
    return page;
}
