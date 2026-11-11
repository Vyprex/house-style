// What the suites over kit.html and its stages share: the kit's server on a port of its own, one
// headless Chrome page, the checks' count and how to get to a stage. Importing this starts them;
// finish() says the last checks and ends the run.

import { launch, wait } from '../../../checks/browser.mjs';
import { serveKit } from './server.mjs';

const { server, port } = await serveKit();
export const p = await launch({ width: 1400, height: 1000 });
export const base = `http://localhost:${port}`;
let failures = 0;
export const ok = (good, what) => { console.log((good ? 'ok    ' : 'FAIL  ') + what); if (!good) failures++; };

/** Where a wait was asked from: the suite's own line, as file:line. */
const asker = () => /([\w.-]+\.test\.mjs):(\d+)/.exec(new Error().stack)?.slice(1).join(':') ?? 'suite.mjs';
const ranOut = new Map();
/**
 * Waits for `expr` to be true in the page, asking every 25 ms, for `ms` at most: true as soon as it
 * is. A wait that runs out returns false and is named by finish(): a check that fails says so
 * itself, but one whose answer nothing reads would cost its whole length in every run, unseen.
 */
export const until = async (expr, ms = 4000) => {
    const from = asker();
    for (const end = Date.now() + ms; Date.now() < end; await wait(25)) if (await p.js(expr)) return true;
    const what = `${from}, ${ms} ms: ${expr.replace(/\s+/g, ' ').slice(0, 90)}`;
    ranOut.set(what, (ranOut.get(what) ?? 0) + 1);
    return false;
};
export const resize = width => p.send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });

// kit.html and a stage each say when they are whole (data-ready on the root): a check waits for
// that and for what the page measures once drawn, however long the machine takes, and no longer.
const whole = async () => { await until(`document.documentElement.dataset.ready === 'true'`); await p.drawn(); };
/** kit.html at a place and its options, loaded anew and read from the address, as a person coming back to it would. */
export const opened = async hash => { await p.load('about:blank'); await p.load(`${base}/kit.html${hash}`); await whole(); };
/** A part's stage alone, the list's unless another is named, with these options, at this width. */
export const onStage = async (query, width = 1400, part = 'list') => { await resize(width); await p.load(`${base}/configurator/stage.html?part=${part}&${query}`); await whole(); };

export async function finish() {
    ok(p.errors.length === 0, `no page errors${p.errors.length ? ':\n' + p.errors.join('\n') : ''}`);
    ok(ranOut.size === 0, `no wait ran out${ranOut.size ? ':\n' + [...ranOut].map(([what, times]) => `${times > 1 ? times + ' times ' : ''}at ${what}`).join('\n') : ''}`);
    await p.close();
    server.kill();
    console.log(failures ? `${failures} failed` : 'all passed');
    process.exit(failures ? 1 : 0);
}
