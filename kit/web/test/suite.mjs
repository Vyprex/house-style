// What the suites over kit.html and its stages share: the kit's server on a port of its own, one
// headless Chrome page, the checks' count and how to get to a stage. Importing this starts them;
// finish() says the last check and ends the run.

import { launch, wait } from '../../../checks/browser.mjs';
import { serveKit } from './server.mjs';

const { server, port } = await serveKit();
export const p = await launch({ width: 1400, height: 1000 });
export const base = `http://localhost:${port}`;
let failures = 0;
export const ok = (good, what) => { console.log((good ? 'ok    ' : 'FAIL  ') + what); if (!good) failures++; };
export const until = async (expr, ms = 4000) => { for (let t = 0; t < ms; t += 100) { if (await p.js(expr)) return true; await wait(100); } return false; };
export const resize = width => p.send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });

/** kit.html at a place and its options, read from the address as a person coming back to it would. */
export const opened = async hash => { await p.open(`${base}/kit.html${hash}`, 300); await p.reload(1500); await until(`document.querySelector('.kc-stage iframe')?.contentDocument?.readyState === 'complete'`); await wait(300); };
/** The list's stage alone, with these options, at this width. */
export const onStage = async (query, width = 1400) => { await resize(width); await p.open(`${base}/configurator/stage.html?part=list&${query}`, 300); await until(`document.documentElement.dataset.ready === 'true'`); await wait(150); };

export async function finish() {
    ok(p.errors.length === 0, `no page errors${p.errors.length ? ':\n' + p.errors.join('\n') : ''}`);
    await p.close();
    server.kill();
    console.log(failures ? `${failures} failed` : 'all passed');
    process.exit(failures ? 1 : 0);
}
