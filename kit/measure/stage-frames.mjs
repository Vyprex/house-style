// The empty stage the owner saw opening a part's tab (11-25): how many frames, after a part's link
// is pressed, the stage is in sight with nothing drawn in it, and how many frames until it stands at
// its height. kit.html loaded at one part, then each part's link pressed in turn; for each frame
// until the page is whole and 30 frames on, a recorder in kit.html notes the stage's frame: its
// height, and what it shows: blank (no page yet, or about:blank), hidden (the checks' page still
// cut down, kp-pruning), unready (stage.html before its recipe has drawn #stage), or drawn.
// The frames still showing the previous part's stage, before kit.html redraws at its hashchange,
// are counted apart and the rest counted from the first new one. Prints, for each part, the frames
// not drawn, the frame it was first drawn, the frame its height
// last changed, the frame the page said whole, and the time in ms; then the totals.
// node kit/measure/stage-frames.mjs [part …]
import { launch } from '../../checks/browser.mjs';
import { serveKit } from '../web/test/server.mjs';

const { server, port } = await serveKit();
const base = `http://localhost:${port}`;
const p = await launch({ width: 1400, height: 1000 });
try {
    await p.load(`${base}/kit.html`);
    await p.js(`new Promise(r => { const t = () => document.documentElement.dataset.ready === 'true' ? r() : setTimeout(t, 20); t(); })`);
    const all = await p.js(`[...document.querySelectorAll('#kc-nav a')].map(a => a.hash.slice(1))`);
    const parts = process.argv.length > 2 ? process.argv.slice(2) : all;
    const sum = { parts: 0, staged: 0, empty: 0, emptyParts: 0, worstEmpty: 0, ms: 0, jumps: 0 };
    for (const id of parts) {
        const r = await p.js(`new Promise(done => {
            const log = [];
            let n = 0, after = -1;
            // The stage in sight: not one of a page drawn unseen (.kc-coming) while the page before stays.
            const inSight = () => [...document.querySelectorAll('.kc-stage iframe')].find(f => !f.closest('.kc-coming'));
            const t0 = performance.now(), old = inSight();
            const look = () => {
                const f = inSight(), d = f?.contentDocument;
                let shows = 'no stage';
                if (f && f === old) shows = 'previous';
                else if (f) {
                    if (!d || d.URL === 'about:blank' || !d.body) shows = 'blank';
                    else if (d.documentElement.classList.contains('kp-pruning')) shows = 'hidden';
                    else if (d.getElementById('stage') && !d.getElementById('stage').childElementCount && /stage\\.html/.test(d.URL)) shows = 'unready';
                    else shows = 'drawn';
                }
                const whole = shows !== 'previous' && document.documentElement.dataset.ready === 'true';
                log.push({ n, ms: Math.round(performance.now() - t0), shows, h: f ? Math.round(f.getBoundingClientRect().height) : 0, whole });
                if (after < 0 && whole) after = n;
                if ((after >= 0 && n - after >= 30) || n >= 300) return done(log);
                n++; requestAnimationFrame(look);
            };
            document.querySelector('#kc-nav a[href="#${id}"]').click();
            look();
        })`);
        sum.parts++;
        const prev = r.filter(f => f.shows === 'previous').length;
        r.splice(0, prev);
        if (r[0].shows === 'no stage') { console.log(`${id}: no stage (not built)`); continue; }
        sum.staged++;
        const empty = r.filter(f => f.shows !== 'drawn');
        const drawn = r.find(f => f.shows === 'drawn');
        let last = 0;
        for (let i = 1; i < r.length; i++) if (r[i].h !== r[i - 1].h) last = i;
        const whole = r.find(f => f.whole);
        const kinds = [...new Set(empty.map(f => f.shows))].join(', ');
        console.log(`${id}: ${prev} frames the previous part's, then ${empty.length} frames not drawn${kinds ? ` (${kinds})` : ''}; drawn at frame ${drawn?.n ?? '-'}`
            + ` (${drawn?.ms ?? '-'} ms); height ${r[0].h} -> ${r.at(-1).h}, last changed at frame ${last} (${r[last].ms} ms); whole at frame ${whole?.n} (${whole?.ms} ms)`);
        sum.empty += empty.length; sum.ms += drawn?.ms ?? 0;
        if (empty.length) sum.emptyParts++;
        sum.worstEmpty = Math.max(sum.worstEmpty, empty.length);
        if (r[0].h !== r.at(-1).h) sum.jumps++;
    }
    console.log(`${sum.parts} parts pressed, ${sum.staged} with a stage: ${sum.emptyParts} shown empty first, ${sum.empty} frames empty in all`
        + ` (at most ${sum.worstEmpty} in one), on average drawn at ${Math.round(sum.ms / Math.max(sum.staged, 1))} ms; ${sum.jumps} changed height after the first frame`);
} finally {
    await p.close();
    server.kill();
}
