// How a suite waits for its page rather than for a time: until() asks the page until something is
// true, settled() and eased() wait for it to come to rest after an act. A suite makes them for its
// page with waits(p), and ends on the check "no wait ran out", which late() words.

import { wait } from '../../../checks/browser.mjs';

/** Where a wait was asked from: the suite's own line, as file:line. */
const asker = () => /([\w.-]+\.test\.mjs):(\d+)/.exec(new Error().stack)?.slice(1).join(':') ?? 'not in a suite';

// At rest: the history holds one entry for each layer open (layers.js; the tooltip is a popover
// too, and no layer). Eased: no transition or animation that ends is still running.
const atRest = `(history.state?.hkLayer ?? 0) === document.querySelectorAll(':popover-open:not(#hk-tooltip), dialog[open]').length`;
const noEasing = `document.getAnimations().every(a => a.playState !== 'running' || a.effect?.getComputedTiming().endTime === Infinity)`;

/** The waits of one page `p` (checks/browser.mjs): { until, settled, eased, late }. */
export function waits(p) {
    const ranOut = new Map();
    /**
     * Waits for `expr` to be true in the page, asking every 25 ms, for `ms` at most: true as soon as
     * it is. A wait that runs out returns false and is named by late(): a check that fails says so
     * itself, but one whose answer nothing reads would cost its whole length in every run, unseen.
     */
    const until = async (expr, ms = 4000, from = asker()) => {
        for (const end = Date.now() + ms; Date.now() < end; await wait(25)) if (await p.js(expr)) return true;
        const what = `${from}, ${ms} ms: ${expr.replace(/\s+/g, ' ').slice(0, 90)}`;
        ranOut.set(what, (ranOut.get(what) ?? 0) + 1);
        return false;
    };
    let restless = false;
    /**
     * Waits for the page to come to rest after an act (a press, a key, a value set, a new width), in
     * place of a time slept: two frames drawn, so the act's listeners have run and what they changed
     * is laid out; then the history as the layers left it, since a layer closed takes its entry away
     * with history.back(), answered by a popstate no frame bounds. A state, a size or a place is
     * read after this; a value that eases (a colour, an opacity, a turn, a scale, the place of a
     * layer just opened, which comes in on a transform) after eased(). What a timer of the page's
     * own brings (an answer, a tooltip under the pointer, a wheel's glide) is no part of rest: a
     * suite waits for that by name, with until(). A page that never rests is named once, by the
     * wait that ran out; after it each settle sleeps 300 ms, as the suites did, so a fault that
     * keeps the page from resting costs its run no more than it did.
     */
    const settled = async (also = 'true', from = asker()) => {
        await p.drawn();
        if (restless) return wait(300);
        restless = !await until(`${atRest} && ${also}`, 4000, from);
    };
    /** At rest, and every transition over: what a check reads of an eased value is where it ends. */
    const eased = () => settled(noEasing);
    /** For the check "no wait ran out": nothing when none did, or each wait that did, with its line. */
    const late = () => (ranOut.size ? ':\n' + [...ranOut].map(([what, times]) => `${times > 1 ? times + ' times ' : ''}at ${what}`).join('\n') : '');
    return { until, settled, eased, late };
}
