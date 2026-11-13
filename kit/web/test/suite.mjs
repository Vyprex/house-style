// What the suites over kit.html and its stages share: the kit's server on a port of its own, one
// headless Chrome page, the checks' count and how to get to a stage. Importing this starts them;
// finish() says the last checks and ends the run.

import { launch } from '../../../checks/browser.mjs';
import { serveKit } from './server.mjs';
import { waits } from './waits.mjs';

const { server, port } = await serveKit();
export const p = await launch({ width: 1400, height: 1000 });
export const base = `http://localhost:${port}`;
let failures = 0;
export const ok = (good, what) => { console.log((good ? 'ok    ' : 'FAIL  ') + what); if (!good) failures++; };

const { until, settled, eased, slowed, late } = waits(p);
export { until, settled, eased, slowed };
/** The window at a new width, once the page has it. */
export const resize = async width => {
    await p.send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
    await until(`innerWidth === ${width}`);
};

// kit.html and a stage each say when they are whole (data-ready on the root): a check waits for
// that and for what the page measures once drawn, however long the machine takes, and no longer.
const whole = async () => { await until(`document.documentElement.dataset.ready === 'true'`); await p.drawn(); };
/** kit.html at a place and its options, loaded anew and read from the address, as a person coming back to it would. */
export const opened = async hash => { await p.load('about:blank'); await p.load(`${base}/kit.html${hash}`); await whole(); };
/** A part's stage alone, the list's unless another is named, with these options, at this width. */
export const onStage = async (query, width = 1400, part = 'list') => { await resize(width); await p.load(`${base}/configurator/stage.html?part=${part}&${query}`); await whole(); };

export async function finish() {
    ok(p.errors.length === 0, `no page errors${p.errors.length ? ':\n' + p.errors.join('\n') : ''}`);
    ok(!late(), `no wait ran out${late()}`);
    await p.close();
    server.kill();
    console.log(failures ? `${failures} failed` : 'all passed');
    process.exit(failures ? 1 : 0);
}
