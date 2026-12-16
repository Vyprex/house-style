// A check is seen to fail before it is trusted: this plants each fault below and runs the suite that
// should find it. It works in a scratch copy of kit/ and checks/, so the working files are never
// changed and stay usable meanwhile; the suites run from the copy unchanged.
//
// A clean pass of each suite comes first, and must find nothing; one that passed is kept by the
// content of kit/ and checks/ and not run again over the same files (cleanPass). Then each fault
// ends as one of:
//   caught       the check it names failed. The run is ended there, so a check after it is not
//                run: only one that failed before it is said beside it, and a suite that would
//                have thrown after it is caught all the same
//   not caught   other checks failed, not the one it names
//   missed       every check passed
//   did not run  the suite gave no closing summary line: it threw, or ran out of time
//   not planted  its text is not in its file exactly once; nothing was run
// How a suite is run, ended and cleared up after is in runs.mjs, which all.mjs shares. A run ended
// here, at its check or out of time, is ended with its server and Chrome in one act (endTree); a
// suite still there 10 s after is said so, and in the proof is WRONG. What was started
// detached, what was still closing, or on another system anything, would stay and take a port
// or a file of the next run. So each suite's temporary folder is inside the scratch folder, and
// whatever still names that folder on its command line is ended after every run; one its kill can
// no longer end, already ending, is set aside at the limit and said (runs.mjs, clearUp).
//
// Runs at once (`--at-once`) each have a scratch copy of their own, so a plant never reaches
// another run and what one leaves running is ended by it alone.
//
// Usage, from anywhere:
//   node kit/web/test/faults.mjs --whole <why>  every fault, a whole run, when the owner asks and one is due (d9203b1), <why> saying
//                                               which and checked: tag, commits since the last H<n> tag; harness <rev>,
//                                               harness lines in no function changed since that commit (harnessIn);
//                                               major, Chrome or Node a major on since the last (wholeRunDue). With no
//                                               fault named and no --whole, nothing runs: a whole run started by habit
//                                               took hours
//   node kit/web/test/faults.mjs <what> ...     the faults with that name, or whose check starts so
//   node kit/web/test/faults.mjs --changed <rev>  the gate of a kit change: every fault's --planted first, then the
//                                               faults the change bears on (touchedBy, and through a changed harness
//                                               function harnessIn, with the clean passes over it), and whether a whole
//                                               run is due: harness lines in no function (harnessIn), or on this device
//                                               a Chrome or Node major on since the last (wholeRunDue). The change is
//                                               everything since <rev>, committed or not: kit code is committed once its
//                                               suites pass and the gate run after it (the owner, 11-28), so <rev> is
//                                               the commit before the change's first, or HEAD for one not yet committed
//                                               (startOf); it is never assumed, as a gate after the commit would weigh
//                                               nothing
//   node kit/web/test/faults.mjs --proof        proves this tool on faults whose ending is known (or the named ones);
//                                               tests/faults-tool-faults.sh plants faults in this file for the proof to find
//   ... --list                                  those faults named, nothing run
//   ... --planted                               nothing run: whether each would be planted, its check named (seconds)
//   ... --fresh                                 every clean pass run again, kept or not
//   ... --at-once <n>                           n runs at once (default half the logical cores; 1 for one at a time)
//   ... --no-record                             --changed with every fault from the commit given, the run record not read
// A run records each fault caught in faults-ran.json, under the tree of kit/ and checks/ it ran on
// (ran.mjs); --changed starts each fault from the latest commit since <rev> holding the tree it was
// last caught on, and keeps it only where the change from there bears on it.
// Exit status 1 unless every fault ended as it should.

import { spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { atOnceOf, chromeVersion, cleanPass, clearUp, contentKey, discard, inTests, keptPasses, makeCopy, repo, run, seconds, share, slowestGone } from './runs.mjs';
import { changedUnits, checkAt, closure, loadersOf, mask, namesChanged, reach, read, rebound, scopedClosure } from './trace.mjs';
import { drop, record, recordFile, recordNow, stagedRefused, startsSince, treeNow, treeOf } from './ran.mjs';

const shared = 'kit/web/test/suite.mjs';

/**
 * Each fault: a `name`; the `file` to plant in, from the repository's top; a one-line `text` found
 * there exactly once (never across lines: files here may have CRLF ends) and what goes `with` it;
 * the `suite` to run; the `check` that must fail, as the start of its line.
 */
const css = 'kit/web/kit.css', picks = 'kit/web/picks.js', folding = 'kit/web/folding.js', cols = 'kit/web/columns.js', bars = 'kit/web/scrollbar.js', recipe = 'kit/configurator/recipes/list.js';
const cl = 'kit/web/tools/closing-layout.mjs', lo = 'list-options', lay = 'kit/web/layers.js', ctl = 'kit/web/controls.js', thm = 'kit/web/themes.js', ord = 'kit/web/order.js', ro = 'reorder', pm = 'pick-menu', cho = 'kit/web/choosing.js', pla = 'kit/web/places.js';
const liftedRule = 'html.hk-ordering .hk-lifted.hk-lifted { position: relative; z-index: 1; background: var(--surface-high); box-shadow: var(--shadow); transition: none; }';
const yields = 'const passed = i > from ? foot > s.top + s.height / 2 : lead < s.top + s.height / 2;';
const handleRule = '.hk-order-handle.hk-order-handle { width: 24px; height: 32px; color: var(--text-faint); cursor: grab; touch-action: none; }';
const faintEnd = '.hk-row.hk-row:is([aria-disabled="true"], [data-hk-off]) .hk-ink { color: color-mix(in srgb, var(--text) 60%, transparent); }';
const faintStart = '.hk-row.hk-row:is([aria-disabled="true"], [data-hk-off]),';
const faults = [
    // The bar in a row's cell.
    { name: 'bar gap', file: css, text: '.hk-row-bar { display: flex; align-items: center; gap: var(--space-3)', with: '.hk-row-bar { display: flex; align-items: center; gap: var(--space-2)', suite: lo, check: 'bar: progress 4 high' },
    { name: 'count room', file: css, text: '.hk-row-bar > .hk-figures { flex: none; width: var(--hk-bar-count, 76px)', with: '.hk-row-bar > .hk-figures { flex: none; width: var(--hk-bar-count, 60px)', suite: lo, check: 'bar: progress 4 high' },
    { name: 'share length', file: css, text: 'calc(var(--value, 0) * (100% - var(--hk-bar-count, 76px) - var(--space-3)))', with: 'calc(var(--value, 0) * 100%)', suite: lo, check: "bar: a share's length" },
    // The toggle.
    { name: 'sign not turned', file: css, text: '.hk-row-toggle[aria-expanded="true"] > .hk-icon { rotate: 90deg; }', with: '', suite: lo, check: 'sub-rows: the toggle opens the row' },
    { name: 'labels not swapped', file: picks, text: "if (other) { toggle.dataset.otherLabel = toggle.getAttribute('aria-label') ?? ''; toggle.setAttribute('aria-label', other); }", with: '', suite: lo, check: 'sub-rows: the toggle opens the row' },
    { name: 'change not said', file: picks, text: "say(toggle, 'change', open);", with: '', suite: lo, check: 'sub-rows: the toggle opens the row' },
    { name: 'change says the old', file: picks, text: "say(toggle, 'change', open);", with: "say(toggle, 'change', !open);", suite: lo, check: 'sub-rows: the toggle opens the row' },
    { name: 'closing says nothing', file: picks, text: "say(toggle, 'change', open);", with: "if (open) say(toggle, 'change', open);", suite: lo, check: 'sub-rows: change said with false' },
    { name: 'top not kept', file: picks, text: "say(toggle, 'change', open);", with: "say(toggle, 'change', open); scrollBy(0, 40);", suite: lo, check: 'sub-rows: a row partly off the top' },
    { name: 'turned after the framework', file: picks, text: "document.addEventListener('click', rowToggled, true);", with: "document.addEventListener('click', rowToggled);", suite: lo, check: "sub-rows: a framework's render" },
    { name: 'keys not heard', file: picks, text: "const toggle = e.target instanceof Element && e.target.closest('.hk-row-toggle');", with: "const toggle = e.detail > 0 && e.target instanceof Element && e.target.closest('.hk-row-toggle');", suite: lo, check: 'sub-rows: Enter and Space' },
    { name: 'focus lost', file: picks, text: "say(toggle, 'change', open);", with: "say(toggle, 'change', open); toggle.blur();", suite: lo, check: 'sub-rows: Enter and Space' },
    // The opened row and its box.
    { name: 'opened ground', file: css, text: '.hk-row-group[data-open] > .hk-row { background: var(--surface-low); }', with: '', suite: lo, check: 'sub-rows: the opened row on' },
    { name: 'box always shown', file: css, text: '.hk-row-group:not([data-open], [data-folding]) > .hk-sub-rows { display: none; }', with: '', suite: lo, check: 'sub-rows: the toggle opens the row' },
    // A press on a long list quick (H7): data-open follows the toggle, whoever turns it; the list
    // refitted only on a new width; the rows off the window not laid out, yet measured.
    { name: 'open not followed', file: picks, text: "if (r.target.matches('.hk-row-toggle')) openOf(r.target);", with: "if (r.target.matches('.hk-row-toggle')) {}", suite: lo, check: 'sub-rows: a group the app draws open or shut by aria-expanded alone' },
    { name: 'open written unseen', file: picks, text: 'for (const t of toggles(n)) found(t);', with: '', suite: lo, check: 'sub-rows: a group the app draws' },
    { name: 'refit on every resize', file: cols, text: ' && widths.get(target) !== contentRect.width', with: '', suite: lo, check: 'sub-rows: a row opened and closed fits' },
    { name: 'rows all laid out', file: css, text: 'content-visibility: auto; contain-intrinsic-block-size: auto var(--hk-row-height, 64px);', with: '', suite: lo, check: 'sub-rows: rows off the window not laid out' },
    { name: 'covers not drawn at 64', file: css, text: 'contain-intrinsic-block-size: auto max(var(--hk-row-height, 64px), 67px);', with: 'contain-intrinsic-block-size: auto var(--hk-row-height, 64px);', suite: lo, check: 'sub-rows: rows off the window not laid out' },
    { name: 'letters not drawn at 67', file: css, text: '.hk-row-group:has(> .hk-row > .hk-row-main > .hk-picture:not(.hk-letter))', with: '.hk-row-group:has(> .hk-row > .hk-row-main > .hk-picture)', suite: lo, check: 'sub-rows: rows off the window not laid out' },
    { name: 'picture rows kept a row high', file: css, text: '.hk-row:has(> .hk-row-main > .hk-picture) { contain-intrinsic-block-size: auto 0px; }', with: '', suite: lo, check: 'sub-rows: rows off the window not laid out' },
    { name: 'cover rows kept 67 inside', file: css, text: '.hk-row:has(> .hk-row-main > .hk-picture:not(.hk-letter)) { contain-intrinsic-block-size: auto 66px; }', with: '.hk-row:has(> .hk-row-main > .hk-picture:not(.hk-letter)) { contain-intrinsic-block-size: auto 67px; }', suite: lo, check: 'sub-rows: rows off the window not laid out' },
    { name: 'letter rows kept as covers', file: css, text: '.hk-row:has(> .hk-row-main > .hk-picture:not(.hk-letter)) { contain-intrinsic-block-size: auto 66px; }', with: '.hk-row:has(> .hk-row-main > .hk-picture) { contain-intrinsic-block-size: auto 66px; }', suite: lo, check: 'sub-rows: rows off the window not laid out' },
    { name: 'rows not drawn at 44',file: css, text: 'contain-intrinsic-block-size: auto var(--hk-row-height, 64px);', with: 'contain-intrinsic-block-size: auto 44px;', suite: lo, check: 'sub-rows: rows off the window not laid out' },
    { name: 'titles off the window unmeasured', file: cols, text: 'if (!cell || !ownedBy(list)(row)) continue;', with: 'if (!cell || !ownedBy(list)(row) || !row.checkVisibility({ contentVisibilityAuto: true })) continue;', suite: lo, check: 'sub-rows: a title in a row off the window' },
    // The sub-rows unfold and fold back by FLIP in --motion (H7, C; the owner's word, 2026-11-25).
    { name: 'sub-rows unmarked', file: picks, text: "group.toggleAttribute('data-hk-unfolding', open);", with: '', suite: lo, check: 'sub-rows: written in by the app' },
    { name: 'sub-rows mark kept', file: folding, text: "if (folds.get(group) === all) { settle(group); group.removeAttribute('data-hk-unfolding'); }", with: 'if (folds.get(group) === all) { settle(group); }', suite: lo, check: 'sub-rows: opened, the list laid out' },
    { name: 'sub-rows written in still', file: picks, text: "if (n.matches('.hk-sub-rows') && n.parentElement?.matches('.hk-row-group[data-hk-unfolding][data-open]') && !folds.has(n.parentElement)) unfold(n.parentElement, n);", with: '', suite: lo, check: 'sub-rows: written in by the app' },
    { name: 'sub-rows unfold off its time', file: css, text: '.hk-row-group { transition: none var(--motion) var(--ease); }', with: '.hk-row-group { transition: none 240ms var(--ease); }', suite: lo, check: 'sub-rows: they unfold and fold back in 240' },
    { name: 'sub-rows unfold off the ease', file: css, text: '.hk-row-group { transition: none var(--motion) var(--ease); }', with: '.hk-row-group { transition: none var(--motion) ease; }', suite: lo, check: 'sub-rows: opened, the list laid out' },
    { name: 'sub-rows animated under Off', file: folding, text: "if (!timing.duration) { group.removeAttribute('data-hk-unfolding'); return; }", with: '', suite: lo, check: 'sub-rows: they unfold and fold back in 240' },
    { name: 'sub-rows rows not slid down', file: folding, text: "all = below(group, h).map(r => r.animate({ translate: [`0 ${-h}px`, '0 0'] }, timing));", with: 'all = [];', suite: lo, check: 'sub-rows: opened, the list laid out' },
    { name: 'sub-rows rows slid up to open', file: folding, text: "all = below(group, h).map(r => r.animate({ translate: [`0 ${-h}px`, '0 0'] }, timing));", with: "all = below(group, h).map(r => r.animate({ translate: [`0 ${h}px`, '0 0'] }, timing));", suite: lo, check: 'sub-rows: opened, the list laid out' },
    { name: 'sub-rows box faded in', file: folding, text: 'all.push(box.animate({ clipPath: [shut, whole] }, timing));', with: 'all.push(box.animate({ opacity: [0, 1] }, timing));', suite: lo, check: 'sub-rows: opened, the list laid out' },
    { name: 'sub-rows rows past the window left', file: folding, text: 'if (r.top > innerHeight + h) break;', with: 'if (r.top > innerHeight) break;', suite: lo, check: 'sub-rows: opened, the list laid out' },
    { name: 'sub-rows every row moved', file: folding, text: 'if (r.top > innerHeight + h) break;', with: '', suite: lo, check: 'sub-rows: opened, the list laid out' },
    { name: 'sub-rows closed at once', file: folding, text: 'if (!box || !timing.duration || !box.checkVisibility()) { settle(group); return; }', with: 'settle(group); return;', suite: lo, check: 'sub-rows: closed, the box kept' },
    { name: 'sub-rows box hidden folding', file: css, text: '.hk-row-group:not([data-open], [data-folding]) > .hk-sub-rows { display: none; }', with: '.hk-row-group:not([data-open]) > .hk-sub-rows { display: none; }', suite: lo, check: 'sub-rows: closed, the box kept' },
    { name: 'sub-rows folded without margin', file: folding, text: "group.style.marginBottom = parseFloat(getComputedStyle(group).marginBottom) - h + 'px';", with: '', suite: lo, check: 'sub-rows: closed, the box kept' },
    { name: 'sub-rows box uncovered folding', file: folding, text: "all.push(box.animate({ clipPath: [whole, shut] }, { ...timing, fill: 'forwards' }));", with: "all.push(box.animate({ clipPath: [shut, whole] }, { ...timing, fill: 'forwards' }));", suite: lo, check: 'sub-rows: closed, the box kept' },
    { name: 'sub-rows rows not slid up', file: folding, text: "const all = rows.map(r => r.animate({ translate: [`0 ${h}px`, '0 0'] }, timing));", with: 'const all = [];', suite: lo, check: 'sub-rows: closed, the box kept' },
    { name: 'sub-rows margin left', file: folding, text: "group.style.marginBottom = '';", with: '', suite: lo, check: 'sub-rows: folded, the box goes' },
    { name: 'sub-rows fold run on by a press', file: picks, text: 'if (folds.has(group)) settle(group);', with: '', suite: lo, check: 'sub-rows: a press while they unfold' },
    { name: 'sub-rows fold run on by the app', file: picks, text: "if (group.hasAttribute(open ? 'data-folding' : 'data-hk-unfolding')) { settle(group); group.removeAttribute('data-hk-unfolding'); }", with: '', suite: lo, check: 'sub-rows: the app turning the toggle' },
    { name: 'sub-rows unfold when drawn', file: picks, text: "group.toggleAttribute('data-open', open);", with: "group.toggleAttribute('data-open', open); if (open) unfold(group, boxOf(group));", suite: lo, check: 'sub-rows: a group drawn again' },
    { name: 'sub-rows marked on the box', file: picks, text: "group.toggleAttribute('data-hk-unfolding', open);", with: "group.toggleAttribute('data-hk-unfolding', open && !!boxOf(group));", suite: lo, check: 'sub-rows: written in by the app' },
    { name: 'box height', file: css, text: 'max-height: var(--hk-sub-rows-height, 360px)', with: 'max-height: var(--hk-sub-rows-height, 500px)', suite: lo, check: 'sub-rows: the box 360' },
    { name: 'box 4 below the row', file: css, text: 'margin: var(--space-1) 0 var(--space-2) calc(32px', with: 'margin: var(--space-2) 0 var(--space-2) calc(32px', suite: lo, check: 'sub-rows: the box 360' },
    { name: 'box 8 above the next', file: css, text: 'margin: var(--space-1) 0 var(--space-2) calc(32px', with: 'margin: var(--space-1) 0 var(--space-1) calc(32px', suite: lo, check: 'sub-rows: the box 360' },
    { name: 'box start', file: css, text: 'calc(32px + var(--hk-column-gap, var(--space-3)))', with: '32px', suite: lo, check: 'sub-rows: their words' },
    { name: 'box start follows the gap', file: css, text: 'calc(32px + var(--hk-column-gap, var(--space-3)))', with: 'calc(32px + var(--hk-gap))', suite: lo, check: 'sub-rows: with the gap narrowed, their words' },
    { name: 'title follows the gap after the toggle', file: css, text: 'margin-left: calc(var(--hk-column-gap, var(--space-3)) - var(--hk-gap));', with: 'margin-left: 0;', suite: lo, check: 'sub-rows: with the gap narrowed, the cover' },
    { name: 'head row follows the gap after the toggle', file: css, text: ':is(hk-picks, .hk-list):has(.hk-row-group) .hk-list-head:not(.hk-sub-rows *) > :first-child + * {', with: '.hk-never {', suite: lo, check: 'sub-rows: with the gap narrowed, the cover' },
    { name: 'rows end 8 in', file: css, text: ':is(hk-picks, .hk-list)[data-hk-sub-rows] :is(.hk-list-head, .hk-row) { padding-right: var(--space-5); }', with: '', suite: lo, check: 'sub-rows: the rows, the head row' },
    { name: 'list never marked as opening', file: picks, text: "const marked = list => list?.toggleAttribute('data-hk-sub-rows', !!list.querySelector('.hk-row-toggle'));", with: 'const marked = () => {};', suite: lo, check: 'sub-rows: the rows, the head row' },
    { name: 'list mark kept with no row that opens', file: picks, text: 'if (gone.some(n => toggles(n).length)) marked(listOf(r.target));', with: '', suite: lo, check: 'sub-rows: a list left with no row that opens' },
    { name: 'line over first', file: css, text: '.hk-sub-rows .hk-row:first-child { border-top: 0; }', with: '', suite: lo, check: 'sub-rows: their words' },
    { name: 'first cell weight', file: css, text: '.hk-sub-rows .hk-row > :first-child { font-weight: var(--weight-strong); }', with: '', suite: lo, check: 'sub-rows: their words' },
    // Sub-rows give way by the row's rule (the owner's, 2026-11-22): their own title and ranks, the outer list's hiding stopping at the box.
    { name: 'outer hiding reaches the sub-rows', file: css, text: '[data-hk-hiding~="6"] [data-hk-hide="6"]):not(.hk-sub-rows *),', with: '[data-hk-hiding~="6"] [data-hk-hide="6"]),', suite: lo, check: "sub-rows: their columns give way by the row's rule" },
    { name: 'sub-rows never hide', file: css, text: '.hk-sub-rows [data-hk-hiding~="1"] [data-hk-hide="1"], ', with: '.hk-never [data-hk-hiding~="1"] [data-hk-hide="1"], ', suite: lo, check: "sub-rows: their columns give way by the row's rule" },
    { name: 'sub-rows without a title', file: recipe, text: 'style="--hk-columns: var(--hk-title) ${status} ${updated}"', with: 'style="--hk-columns: minmax(100px, 140px) minmax(0, 1fr) ${updated}"', suite: lo, check: "sub-rows: their columns give way by the row's rule" },
    { name: 'sub-row state unranked', file: recipe, text: `<span class="hk-secondary"\${hide(o, 'status')}>\${stateOf(n)}</span>`, with: '<span class="hk-secondary">${stateOf(n)}</span>', suite: lo, check: "sub-rows: their columns give way by the row's rule" },
    // The order of giving way and hiding (columns.js and its rules).
    { name: 'hides too soon', file: cols, text: 'for (let n = 0; ; n++) {', with: 'for (let n = 1; ; n++) {', suite: lo, check: 'narrowing, updated first' },
    { name: 'never hides', file: cols, text: 'if (n === order.length) {', with: 'if (true) {', suite: lo, check: 'narrowing, updated first' },
    { name: 'order turned round', file: cols, text: '.sort((a, b) => a - b);', with: '.sort((a, b) => b - a);', suite: lo, check: 'narrowing, updated first' },
    // One row of covers (H5, item 8).
    { name: 'one row covers stretched', file: css, text: '.hk-cover-grid { display: grid; grid-template-columns: repeat(auto-fill,', with: '.hk-cover-grid { display: grid; grid-template-columns: repeat(auto-fit,', suite: lo, check: 'one row: fewer covers or cards' },
    { name: 'one row cards stretched', file: css, text: '.hk-card-list.hk-one-row { display: grid; grid-template-columns: repeat(auto-fill,', with: '.hk-card-list.hk-one-row { display: grid; grid-template-columns: repeat(auto-fit,', suite: lo, check: 'one row: fewer covers or cards' },
    { name: 'one row only unseen', file: css, text: ':is(.hk-cover-grid, .hk-card-list).hk-one-row > [data-hk-past] { display: none; }', with: ':is(.hk-cover-grid, .hk-card-list).hk-one-row > [data-hk-past] { visibility: hidden; }', suite: lo, check: 'one row: as many covers' },
    { name: 'one row a cover over', file: cols, text: "[...grid.children].forEach((cell, i) => cell.toggleAttribute('data-hk-past', i >= fit));", with: "[...grid.children].forEach((cell, i) => cell.toggleAttribute('data-hk-past', i >= fit + 1));", suite: lo, check: 'one row: as many covers' },
    { name: 'one row fitted once', file: cols, text: 'if (target.matches(oneRows)) rowsResized.push(target); else', with: "if (target.matches(oneRows)) { if (!target.querySelector('[data-hk-past]')) rowsResized.push(target); } else", suite: lo, check: 'one row: fitted again' },
    // Several one rows: every grid's tracks read, then all marked (H8, Manhwara's Home reload).
    { name: 'one rows read as marked', file: cols, text: 'grids.forEach((grid, at) => {', with: 'grids.forEach((grid, at) => { templates[at] = getComputedStyle(grid).gridTemplateColumns;', suite: lo, check: 'one rows: four grids' },
    { name: 'one rows resized one by one', file: cols, text: 'if (target.matches(oneRows)) rowsResized.push(target); else', with: 'if (target.matches(oneRows)) fitOneRows([target]); else', suite: lo, check: 'one rows: four grids' },
    { name: 'one rows written one by one', file: cols, text: 'fitOneRows([...grids]);', with: 'for (const grid of grids) fitOneRows([grid]);', suite: lo, check: 'one rows: four grids' },
    // Cards in one row and the continue buttons' one width (H5, item 11).
    { name: 'cards one a line', file: css, text: '.hk-card-list.hk-one-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--hk-card-width, 340px), 1fr)); gap: 20px; }', with: '', suite: lo, check: 'one row of cards: as many' },
    { name: 'card row cards 320', file: css, text: 'minmax(var(--hk-card-width, 340px), 1fr)); gap: 20px; }', with: 'minmax(var(--hk-card-width, 320px), 1fr)); gap: 20px; }', suite: lo, check: 'one row of cards: as many' },
    { name: 'card row text at the end', file: css, text: '.hk-card-list.hk-one-row > .hk-card:not(:has(> .hk-check)) { grid-template-columns: auto minmax(0, 1fr); }', with: '', suite: lo, check: 'one row of cards: the text 18' },
    { name: 'card row text 16 after', file: css, text: '.hk-card > .hk-row-text { margin-inline-start: 2px; }', with: '', suite: lo, check: 'one row of cards: the text 18' },
    // A card whose text holds links of its own (H8).
    { name: 'linked card text after the end', file: css, text: '.hk-card-list > .hk-card:has(> .hk-picture) { grid-template-columns: 20px auto minmax(0, 1fr) auto; }', with: '', suite: lo, check: 'cards with links of their own: the picture' },
    { name: 'linked card no tick column', file: css, text: '.hk-card-list > .hk-card:has(> .hk-picture):not(:has(> .hk-check)) { grid-template-columns: auto minmax(0, 1fr) auto; }', with: '', suite: lo, check: 'cards with links of their own: the picture' },
    { name: 'linked card text 16 after', file: css, text: '.hk-card > .hk-row-text { margin-inline-start: 2px; }', with: '.hk-one-row > .hk-card > .hk-row-text { margin-inline-start: 2px; }', suite: lo, check: 'cards with links of their own: the picture' },
    { name: 'linked card end its own width', file: css, text: '.hk-card-list > .hk-card:has(> .hk-picture):not(:has(> .hk-check)) { grid-template-columns: auto minmax(0, 1fr) auto; }', with: '.hk-card-list > .hk-card:has(> .hk-picture):not(:has(> .hk-check)) { grid-template-columns: auto auto minmax(0, 1fr); }', suite: lo, check: 'cards with links of their own: the picture' },
    { name: 'linked card no links', file: recipe, text: "const links = linked ? `<span", with: "const links = false ? `<span", suite: lo, check: 'cards with links of their own: the picture' },
    { name: 'linked card one opener', file: recipe, text: "if (linked) return", with: 'if (false) return', suite: lo, check: 'cards with links of their own: the picture' },
    { name: 'linked card title not lit', file: css, text: '.hk-card > .hk-row-text > a:first-child:hover, .hk-card:has(> a.hk-picture:hover) > .hk-row-text > a:first-child { color: var(--accent); }', with: '.hk-card > .hk-row-text > a:first-child:hover { color: var(--accent); }', suite: lo, check: 'cards with links of their own: the title in the accent' },
    // A link inside the grey line (H9).
    { name: 'grey line links in the accent', file: css, text: ':is(.hk-secondary, .hk-in-layer .hk-row-text > :not(:first-child)) a:not(.hk-link, .hk-tag, .hk-see-all, .hk-button) { color: var(--text); }', with: '', suite: lo, check: 'cards with links of their own: a link in the grey line' },
    { name: 'grey line links unlit', file: css, text: ':is(.hk-secondary, .hk-in-layer .hk-row-text > :not(:first-child)) a:not(.hk-link, .hk-tag, .hk-see-all, .hk-button):hover { color: var(--accent); text-decoration: underline; }', with: '', suite: lo, check: 'cards with links of their own: a link in the grey line' },
    { name: 'grey line links lit, not underlined', file: css, text: ':is(.hk-secondary, .hk-in-layer .hk-row-text > :not(:first-child)) a:not(.hk-link, .hk-tag, .hk-see-all, .hk-button):hover { color: var(--accent); text-decoration: underline; }', with: ':is(.hk-secondary, .hk-in-layer .hk-row-text > :not(:first-child)) a:not(.hk-link, .hk-tag, .hk-see-all, .hk-button):hover { color: var(--accent); }', suite: lo, check: 'cards with links of their own: a link in the grey line' },
    { name: 'linked card link opens the series', file: recipe, text: "a.matches('[href^=\"#creator-\"]') ? `Went to:", with: "false ? `Went to:", suite: lo, check: 'cards with links of their own: the title in the accent' },
    { name: 'card row title plain', file: css, text: ':is(.hk-card .hk-row-main, .hk-card) > .hk-row-text > :first-child {', with: '.hk-card .hk-row-main > .hk-row-text > :first-child {', suite: lo, check: 'one row of cards: the text 18' },
    { name: 'continue not written', file: cols, text: "if (need) holder.style.setProperty('--hk-continue', need + 'px');", with: "if (false) holder.style.setProperty('--hk-continue', need + 'px');", suite: lo, check: "continue: a list's buttons" },
    { name: 'continue by the first', file: cols, text: 'Math.max(0, ...buttons.map(', with: 'Math.max(0, ...buttons.slice(0, 1).map(', suite: lo, check: 'continue: a row of cards first drawn' },
    { name: 'continue column kept', file: cols, text: 'if (going >= 0 && need) tracks[going] = widened(tracks[going], need);', with: '', suite: lo, check: "continue: a list's buttons" },
    { name: 'continue floor kept', file: cols, text: 'minmax(${Math.max(parseFloat(m[1]) || 0, need)}px,', with: 'minmax(${parseFloat(m[1]) || 0}px,', suite: lo, check: "continue: a list's buttons" },
    { name: 'continue unmeasured at first', file: cols, text: "if (target.matches('.hk-card-list') && !target.style.getPropertyValue('--hk-continue')) fitContinue(target);", with: '', suite: lo, check: 'continue: a row of cards first drawn' },
    { name: 'continue past uncounted', file: cols, text: "for (const card of past) card.removeAttribute('data-hk-past');", with: '', suite: lo, check: 'continue: a write into a row of cards' },
    { name: 'continue past left drawn', file: cols, text: "for (const card of past) card.setAttribute('data-hk-past', '');", with: '', suite: lo, check: 'continue: measuring a row of cards' },
    // What Manhwara's detail screen places (H5, item 12): the art across its top and the facts, and
    // the options they use, each on its own stage, the large cover and status picker on the button's.
    { name: 'backdrop blurred as a card', file: css, text: 'filter: blur(40px) saturate(140%) brightness(var(--art-dim)); opacity: var(--art-fade);', with: 'filter: blur(28px) saturate(140%) brightness(var(--art-dim)); opacity: var(--art-fade);', suite: 'controls', check: 'art across the top:' },
    { name: 'backdrop in front', file: css, text: 'position: absolute; inset: 0 0 auto; z-index: -1; height: 420px;', with: 'position: absolute; inset: 0 0 auto; z-index: 0; height: 420px;', suite: 'controls', check: 'art across the top:' },
    { name: 'large cover a grid\'s corners', file: css, text: '.hk-cover-picture.hk-large { border-radius: var(--radius-large);', with: '.hk-cover-picture.hk-large { border-radius: var(--radius);', suite: 'configurator', check: 'button stage: cover=on, the cover large' },
    { name: 'large cover zooms', file: css, text: '.hk-cover:hover > .hk-cover-picture:not(.hk-large) > img { transform: scale(1.03); }', with: '.hk-cover:hover > .hk-cover-picture > img { transform: scale(1.03); }', suite: 'configurator', check: 'button stage: cover=on, the large cover, opening nothing' },
    { name: 'button not its column\'s width', file: css, text: '.hk-button.hk-fill { display: flex; width: 100%; }', with: '', suite: 'configurator', check: 'button stage: fill=on' },
    { name: 'status not a button\'s size', file: css, text: 'hk-status.hk-large > .hk-status-pill { height: var(--control-height);', with: 'hk-status.hk-large > .hk-status-pill { height: var(--control-small);', suite: 'configurator', check: 'button stage: library=on, the status picker' },
    { name: 'empty status a grey dot', file: css, text: '.hk-status-pill:has(> .hk-status-add) > .hk-swatch { display: none; }', with: '', suite: 'configurator', check: 'button stage: fill=on, not in the library' },
    { name: 'empty status plus faint', file: css, text: '.hk-status-pill > .hk-status-add { opacity: 1; }', with: '', suite: 'configurator', check: 'button stage: fill=on, not in the library' },
    { name: 'empty status plus on a cover only', file: css, text: '.hk-status-pill > .hk-status-add { opacity: 1; }', with: '.hk-status-pill > .hk-status-add { display: none; }\n.hk-cover > hk-status.hk-corner > .hk-status-pill > .hk-status-add { display: block; }', suite: 'configurator', check: 'button stage: fill=on, not in the library' },
    { name: 'status large a pill', file: css, text: 'padding: 0 14px 0 var(--space-4); border-radius: var(--radius); font-size: var(--type-body); }', with: 'padding: 0 14px 0 var(--space-4); border-radius: var(--radius-pill); font-size: var(--type-body); }', suite: 'configurator', check: 'button stage: library=on, the status picker' },
    { name: 'facts padded 12', file: css, text: 'padding: 14px var(--space-4);', with: 'padding: var(--space-3) var(--space-4);', suite: 'controls', check: 'facts: a box' },
    { name: 'facts names in ink', file: css, text: '.hk-facts > dt { color: var(--text-faint); }', with: '', suite: 'controls', check: 'facts: a box' },
    { name: 'facts values at the start', file: css, text: '.hk-facts > dd { display: flex; justify-content: flex-end;', with: '.hk-facts > dd { display: flex; justify-content: flex-start;', suite: 'controls', check: 'facts: a box' },
    { name: 'facts opener\'s words before its ⌄', file: css, text: '.hk-facts > dd > button:not([class]) { display: inline-flex; align-items: center;', with: '.hk-facts > dd > button:not([class]) { display: inline-flex; flex-direction: row-reverse; align-items: center;', suite: 'controls', check: "facts: a menu's opener" },
    { name: 'facts rows 8 apart', file: css, text: 'grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 6px 14px;', with: 'grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: var(--space-2) 14px;', suite: 'controls', check: 'facts: a box' },
    // What a detail screen's second column shows (H5, item 13): the title split evenly, a line of
    // figures, tags, a long text folded, and the score's gold held to its floor.
    { name: 'title unbalanced', file: css, text: '.hk-title { font: 650 var(--type-title)/1.25 var(--font-display); text-wrap: balance; }', with: '.hk-title { font: 650 var(--type-title)/1.25 var(--font-display); }', suite: 'controls', check: 'title: on two lines' },
    { name: 'figures 12 across', file: css, text: 'gap: 6px 18px; margin: 0; color: var(--text-muted);', with: 'gap: 6px 12px; margin: 0; color: var(--text-muted);', suite: 'controls', check: 'line of figures: 13 px' },
    { name: 'figures of any width', file: css, text: 'color: var(--text-muted); font-size: var(--type-secondary); font-variant-numeric: tabular-nums; }', with: 'color: var(--text-muted); font-size: var(--type-secondary); }', suite: 'controls', check: 'line of figures: 13 px' },
    { name: 'lead figure amber', file: css, text: 'color: var(--score); font-size: 15px;', with: 'color: var(--warn); font-size: 15px;', suite: 'controls', check: 'line of figures: the lead figure' },
    { name: 'lead star its words\' size', file: css, text: '.hk-stat-lead > .hk-icon { width: 16px; height: 16px; }', with: '', suite: 'controls', check: 'line of figures: the lead figure' },
    { name: 'rank in the accent', file: css, text: '.hk-stats > strong { color: var(--text);', with: '.hk-stats > strong { color: var(--accent);', suite: 'controls', check: 'line of figures: the rank' },
    { name: 'tag a chip\'s height', file: css, text: 'display: inline-flex; align-items: center; height: 24px; padding: 0 10px;', with: 'display: inline-flex; align-items: center; height: 32px; padding: 0 10px;', suite: 'controls', check: 'tags: pills' },
    { name: 'tag on no ground', file: css, text: 'background: var(--surface-high); color: var(--text-muted); font-size: var(--type-small); white-space: nowrap;', with: 'color: var(--text-muted); font-size: var(--type-small); white-space: nowrap;', suite: 'controls', check: 'tags: pills' },
    { name: 'tag underlined', file: css, text: '.hk-tag:where(a, button):hover { background: var(--accent-soft); color: var(--accent); text-decoration: none; }', with: '.hk-tag:where(a, button):hover { background: var(--accent-soft); color: var(--accent); }', suite: 'controls', check: 'tags: under the pointer' },
    { name: 'tag untinted', file: css, text: '.hk-tag:where(a, button):hover { background: var(--accent-soft);', with: '.hk-tag:where(a, button):hover { background: var(--surface-high);', suite: 'controls', check: 'tags: under the pointer' },
    { name: 'tag that leads nowhere lights', file: css, text: '.hk-tag:where(a, button):hover {', with: '.hk-tag:hover {', suite: 'controls', check: 'tags: a tag that leads nowhere' },
    { name: 'button tag bordered', file: css, text: 'padding: 0 10px; border: 0; border-radius: var(--radius-pill);', with: 'padding: 0 10px; border-radius: var(--radius-pill);', suite: 'controls', check: 'tags: a button tag' },
    { name: 'text cut at four', file: css, text: 'hk-more[cut]:not([open]) > p { height: 3lh; }', with: 'hk-more[cut]:not([open]) > p { height: 4lh; }', suite: 'controls', check: 'long text: six lines' },
    { name: 'text never cut', file: ctl, text: 'const cut = lines > 5.5;', with: 'const cut = false;', suite: 'controls', check: 'long text: six lines' },
    { name: 'text cut past three', file: ctl, text: 'const cut = lines > 5.5;', with: 'const cut = lines > 3.5;', suite: 'controls', check: 'long text: four lines' },
    { name: 'More on a short text', file: css, text: 'hk-more:not([cut]) > .hk-button.inline { display: none; }', with: '', suite: 'controls', check: 'long text: four lines' },
    { name: 'Less never said', file: ctl, text: "this.button.textContent = open ? 'Less' : 'More';", with: "this.button.textContent = 'More';", suite: 'controls', check: 'long text: More shows it whole' },
    { name: 'More opens nothing', file: ctl, text: "this.button.addEventListener('click', () => this.toggleAttribute('open'));", with: '', suite: 'controls', check: 'long text: More shows it whole' },
    // More pressed, the text's room grows to the whole text in --motion, Less folds it back (H7, C).
    { name: 'text unmarked', file: ctl, text: "this.setAttribute('data-hk-unfolding', '');", with: '', suite: 'controls', check: 'long text: More pressed' },
    { name: 'text mark kept', file: ctl, text: "if (!e.target.getAnimations().some(a => a.transitionProperty === 'height')) this.removeAttribute('data-hk-unfolding');", with: '', suite: 'controls', check: 'long text: More pressed' },
    { name: 'text unmarked at a press back', file: ctl, text: "if (!e.target.getAnimations().some(a => a.transitionProperty === 'height')) this.removeAttribute('data-hk-unfolding');", with: "this.removeAttribute('data-hk-unfolding');", suite: 'controls', check: 'long text: pressed back while it moves' },
    { name: 'text marked under Off', file: ctl, text: "if (!getComputedStyle(p).transitionDuration.split(',').some(d => parseFloat(d) > 0)) this.removeAttribute('data-hk-unfolding');", with: '', suite: 'controls', check: 'long text: under Off' },
    { name: 'text marked when drawn open', file: ctl, text: 'if (!this.button) return; // drawn open', with: "if (!this.button) { this.toggleAttribute('data-hk-unfolding', this.hasAttribute('open')); return; }", suite: 'controls', check: 'long text: one drawn open' },
    { name: 'text unfold off its time', file: css, text: 'hk-more[data-hk-unfolding] > p { transition: height var(--motion) var(--ease); }', with: 'hk-more[data-hk-unfolding] > p { transition: height 240ms var(--ease); }', suite: 'controls', check: 'long text: it unfolds in 240' },
    { name: 'text eases when measured', file: css, text: 'hk-more[data-hk-unfolding] > p { transition: height var(--motion) var(--ease); }', with: 'hk-more[cut] > p { transition: height var(--motion) var(--ease); }', suite: 'controls', check: 'long text: one drawn open, or cut once its words come' },
    { name: 'text snaps', file: css, text: 'hk-more[cut] > p { overflow: hidden; interpolate-size: allow-keywords; }', with: 'hk-more[cut] > p { overflow: hidden; }', suite: 'controls', check: 'long text: More pressed' },
    { name: 'text cut kept at More', file: css, text: 'hk-more[cut]:not([open]):not([data-hk-unfolding]) > p {', with: 'hk-more[cut]:is(:not([open]), [data-hk-unfolding]) > p {', suite: 'controls', check: 'long text: More pressed' },
    { name: 'text cut at Less', file: css, text: 'hk-more[cut]:not([open]):not([data-hk-unfolding]) > p {', with: 'hk-more[cut]:not([open]) > p {', suite: 'controls', check: 'long text: Less folds it back' },
    { name: 'score unfloored', file: 'kit/web/theme.js', text: "'--score': toHex(ensure(scoreColour, on, floors.status)),", with: "'--score': toHex(scoreColour),", suite: 'theme', check: 'a light background: --score is' },
    // A status apart from the accent (the owner's, 2026-11-22 and 11-23): the lime and the yellow within 0.1, the red none, Rose clear of it.
    { name: 'status never apart', file: 'kit/web/theme.js', text: 'return toHex(other && apart(own, accentColour) < nearAccent && apart(other, accentColour) > apart(own, accentColour) ? other : own);', with: 'return toHex(own);', suite: 'theme', check: "Amber's warn the yellow" },
    { name: 'status apart however far', file: 'kit/web/theme.js', text: 'other && apart(own, accentColour) < nearAccent && ', with: 'other && ', suite: 'theme', check: 'Midnight Blue: --good is' },
    { name: 'other even if nearer', file: 'kit/web/theme.js', text: ' && apart(other, accentColour) > apart(own, accentColour) ?', with: ' ?', suite: 'theme', check: 'an accent at the amber takes the yellow' },
    { name: 'Nord\'s accent back', file: 'kit/web/theme.js', text: "{ id: 'teal', name: 'Teal', background: sharedBackground, accent: '#81e4d4' },", with: "{ id: 'teal', name: 'Teal', background: sharedBackground, accent: '#88c0d0' },", suite: 'theme', check: 'the shipped accents stand apart' },
    // A kept Nord or Dracula still as shipped becomes Teal or Lime where it stood; one changed stays.
    { name: 'kept list read as kept', file: 'kit/web/theme.js', text: 'return ok ? withReplaced({ presets: s.presets, chosen: String(s.chosen) }) : initialThemes();', with: 'return ok ? { presets: s.presets, chosen: String(s.chosen) } : initialThemes();', suite: 'theme', check: 'a kept list read from the browser' },
    { name: 'a changed Nord replaced', file: 'kit/web/theme.js', text: 'p.id === r.was.id && sameColours(p, r.was)', with: 'p.id === r.was.id', suite: 'theme', check: 'a Nord renamed and a Dracula recoloured' },
    { name: 'choice left on Nord', file: 'kit/web/theme.js', text: 'if (chosen === r.was.id) chosen = by.id;', with: '', suite: 'theme', check: 'a kept Nord and Dracula as shipped' },
    { name: 'Teal twice', file: 'kit/web/theme.js', text: '? presets.filter((_, j) => j !== i)', with: '? presets.map((p, j) => (j === i ? { ...by } : p))', suite: 'theme', check: 'a kept Nord beside a Teal' },
    { name: 'Teal put last', file: 'kit/web/theme.js', text: ': presets.map((p, j) => (j === i ? { ...by } : p));', with: ': [...presets.filter((_, j) => j !== i), { ...by }];', suite: 'theme', check: 'a kept Nord and Dracula as shipped' },
    // The owner's presets changed one by one (H8, Manhwara's 12-06).
    { name: 'a name change not a change', file: 'kit/web/theme.js', text: 'return s !== undefined && !sameColours(p, s);', with: 'return s !== undefined && !sameColours({ ...p, name: s.name }, s);', suite: 'theme', check: 'a shipped preset renamed' },
    { name: 'brought back last', file: 'kit/web/theme.js', text: 'presets.splice(after + 1, 0, { ...s });', with: 'presets.push({ ...s });', suite: 'theme', check: 'the deleted shipped presets come back' },
    { name: 'brought back after the one kept', file: 'kit/web/theme.js', text: 'if (at >= 0) { after = at; continue; }', with: 'if (at >= 0) continue;', suite: 'theme', check: 'three deleted, each comes back' },
    { name: 'bringing back none a change', file: 'kit/web/theme.js', text: 'return presets.length === state.presets.length ? state : { ...state, presets };', with: 'return { ...state, presets };', suite: 'theme', check: 'with none deleted' },
    { name: 'reset keeps the name', file: 'kit/web/theme.js', text: 'presets: state.presets.map(p => (p.id === id ? { ...s } : p)) } : state;', with: 'presets: state.presets.map(p => (p.id === id ? { ...s, name: p.name } : p)) } : state;', suite: 'theme', check: 'a shipped preset recoloured and renamed, reset' },
    { name: 'new theme the first accent', file: 'kit/web/theme.js', text: 'const accent = newAccents.reduce((best, c) => (distance(c) > distance(best) ? c : best));', with: 'const accent = newAccents[0];', suite: 'theme', check: 'its accent stands apart' },
    { name: 'new theme near the red', file: 'kit/web/theme.js', text: "const away = [parseHex(paletteOf(sharedBackground, shippedPresets[0].accent)['--danger']), ...state.presets.map(p => parseHex(p.accent))];", with: 'const away = state.presets.map(p => parseHex(p.accent));', suite: 'theme', check: 'its accent stands apart' },
    { name: 'new theme not chosen', file: 'kit/web/theme.js', text: 'return { presets: [...state.presets, preset], chosen: preset.id };', with: 'return { presets: [...state.presets, preset], chosen: state.chosen };', suite: 'theme', check: 'a new theme after the others' },
    { name: 'new themes one name', file: 'kit/web/theme.js', text: "for (let n = 2; taken.has(name); n++) name = `New theme ${n}`;", with: '', suite: 'theme', check: 'a second is New theme 2' },
    { name: 'unnamed presets dropped', file: 'kit/web/theme.js', text: 'const presets = [...named.map(id => byId.get(id)), ...rest];', with: 'const presets = named.map(id => byId.get(id));', suite: 'theme', check: 'an id gone is passed over' },
    { name: 'same order a change', file: 'kit/web/theme.js', text: 'return presets.every((p, i) => p === state.presets[i]) ? state : { ...state, presets };', with: 'return { ...state, presets };', suite: 'theme', check: 'the same order changes nothing' },
    { name: 'near narrowed', file: 'kit/web/theme.js', text: 'export const nearAccent = 0.1;', with: 'export const nearAccent = 0.05;', suite: 'theme', check: "Amber's warn the yellow" },
    { name: 'red given an other', file: 'kit/web/theme.js', text: 'const statusApart = { good: [180, 224, 90], warn: [242, 224, 90] };', with: 'const statusApart = { good: [180, 224, 90], warn: [242, 224, 90], danger: [229, 72, 77] };', suite: 'theme', check: 'the red has no other colour' },
    { name: 'Rose by the red', file: 'kit/web/theme.js', text: "accent: '#f08ad0' }", with: "accent: '#e890a8' }", suite: 'theme', check: 'Rose: its accent' },
    { name: 'a token beside the table', file: 'kit/web/theme.js', text: "'--scheme': dark ? 'dark' : 'light',", with: "'--scheme': dark ? 'dark' : 'light', '--beside': '0',", suite: 'theme', check: 'Midnight Blue: every token in the table' },
    // Upright tabs (H5, item 15): a column of links, each 40, padding 0 12, 8 corners, icon 18 then
    // 12 its word, 14 px muted, 2 apart; the one shown and under the pointer the rail's place's.
    { name: 'tab 36 high', file: css, text: 'gap: var(--space-3); flex: none; height: 40px; padding: 0 var(--space-3);', with: 'gap: var(--space-3); flex: none; height: 36px; padding: 0 var(--space-3);', suite: 'controls', check: 'tabs: 40 high' },
    { name: 'tab padding 8', file: css, text: 'gap: var(--space-3); flex: none; height: 40px; padding: 0 var(--space-3);', with: 'gap: var(--space-3); flex: none; height: 40px; padding: 0 var(--space-2);', suite: 'controls', check: 'tabs: 40 high' },
    { name: 'tab word 8 from its icon', file: css, text: 'gap: var(--space-3); flex: none; height: 40px; padding: 0 var(--space-3);', with: 'gap: var(--space-2); flex: none; height: 40px; padding: 0 var(--space-3);', suite: 'controls', check: 'tabs: 40 high' },
    { name: 'tab 12 corners', file: css, text: 'nowrap; border-radius: var(--radius-small); color: var(--text-muted); font-size: var(--type-body);', with: 'nowrap; border-radius: var(--radius); color: var(--text-muted); font-size: var(--type-body);', suite: 'controls', check: 'tabs: 40 high' },
    { name: 'tab 13 px', file: css, text: 'nowrap; border-radius: var(--radius-small); color: var(--text-muted); font-size: var(--type-body);', with: 'nowrap; border-radius: var(--radius-small); color: var(--text-muted); font-size: var(--type-secondary);', suite: 'controls', check: 'tabs: 40 high' },
    { name: 'tab icon 22', file: css, text: '.hk-tab .hk-icon { flex: none; width: 18px; height: 18px; }', with: '.hk-tab .hk-icon { flex: none; width: 22px; height: 22px; }', suite: 'controls', check: 'tabs: 40 high' },
    { name: 'tabs 4 apart', file: css, text: '.hk-tabs.hk-upright { display: flex; flex-direction: column; gap: 2px; }', with: '.hk-tabs.hk-upright { display: flex; flex-direction: column; gap: var(--space-1); }', suite: 'controls', check: 'tabs: 40 high' },
    { name: 'tabs across', file: css, text: '.hk-tabs.hk-upright { display: flex; flex-direction: column; gap: 2px; }', with: '.hk-tabs.hk-upright { display: flex; gap: 2px; }', suite: 'controls', check: 'tabs: a column of links' },
    { name: 'tab in ink', file: css, text: 'nowrap; border-radius: var(--radius-small); color: var(--text-muted); font-size: var(--type-body);', with: 'nowrap; border-radius: var(--radius-small); color: var(--text); font-size: var(--type-body);', suite: 'controls', check: 'tabs: one not shown' },
    { name: 'tab shown unlit', file: css, text: ':is(.hk-place, .hk-tab):is([aria-current="page"], [aria-expanded="true"]) {', with: '.hk-place:is([aria-current="page"], [aria-expanded="true"]) {', suite: 'controls', check: 'tabs: the one shown' },
    { name: 'tab shown bolder', file: css, text: '[aria-expanded="true"]) { background: var(--surface-high); color: var(--text); text-shadow: 0 0 0.6px currentColor; }', with: '[aria-expanded="true"]) { background: var(--surface-high); color: var(--text); font-weight: 600; }', suite: 'controls', check: 'tabs: the one shown' },
    { name: 'tab shown icon grey', file: css, text: ':is(.hk-place, .hk-tab)[aria-current="page"] .hk-icon {', with: '.hk-place[aria-current="page"] .hk-icon {', suite: 'controls', check: 'tabs: the one shown' },
    { name: 'tab underlined under the pointer', file: css, text: 'background: var(--hover); color: var(--text); text-decoration: none; }', with: 'background: var(--hover); color: var(--text); }', suite: 'controls', check: 'tabs: under the pointer' },
    { name: 'tab no shade', file: css, text: ':is(.hk-place, .hk-tab):hover {', with: '.hk-place:hover {', suite: 'controls', check: 'tabs: under the pointer' },
    // The kinds under Animations (H7): each switched off stills its parts alone; reduced motion
    // starts the level at Off until one is chosen; the kinds kept across the stage and the top bar.
    { name: 'slides marker moves', file: css, text: '[data-motion-off~="slides"] [data-hk-marked]::before,', with: '', suite: 'controls', check: 'kinds: slides switched off' },
    { name: 'slides icon fades', file: css, text: ' > * .hk-icon { transition-duration: 0s !important; }', with: ' > * .hk-none { transition-duration: 0s !important; }', suite: 'controls', check: 'kinds: slides switched off' },
    { name: 'slides words fade', file: css, text: ' > * { transition: background var(--motion-quick) !important; }', with: ' > * { }', suite: 'controls', check: 'kinds: slides switched off' },
    { name: 'slides take the shade', file: css, text: ' > * { transition: background var(--motion-quick) !important; }', with: ' > * { transition: none !important; }', suite: 'controls', check: 'kinds: slides switched off' },
    { name: 'fades menu moves', file: css, text: '[data-motion-off~="fades"] :is(:is(.hk-menu, .hk-popover)[popover], .hk-dialog,', with: '[data-motion-off~="fades"] :is(.hk-dialog,', suite: 'controls', check: 'kinds: fades switched off' },
    { name: 'fades tooltip moves', file: css, text: '.hk-dialog, .hk-tooltip, .hk-message,', with: '.hk-dialog, .hk-message,', suite: 'controls', check: 'kinds: fades switched off' },
    { name: 'fades bar moves', file: css, text: '.hk-message, hk-selection-bar, .hk-notice,', with: '.hk-message, .hk-notice,', suite: 'controls', check: 'kinds: fades switched off' },
    { name: 'fades reason moves', file: css, text: '.hk-notice, .hk-field-error),', with: '.hk-notice),', suite: 'controls', check: 'kinds: fades switched off' },
    { name: 'fades dimming moves', file: css, text: '[data-motion-off~="fades"] .hk-dialog::backdrop, [data', with: '[data-motion-off~="fades"] .hk-none, [data', suite: 'controls', check: 'kinds: fades switched off' },
    { name: 'fades tick moves', file: css, text: '[data-motion-off~="fades"] .hk-check :is(.hk-tick, .hk-some),', with: '[data-motion-off~="fades"] .hk-none,', suite: 'controls', check: 'kinds: fades switched off' },
    { name: 'fades cycle moves', file: css, text: '[data-motion-off~="fades"] .hk-cycle hk-fit > span {', with: '[data-motion-off~="fades"] .hk-none {', suite: 'controls', check: 'kinds: fades switched off' },
    { name: 'fades reset moves', file: css, text: '[data-motion-off~="fades"] .hk-reset { transition-property: background, color, border-color !important; }', with: '', suite: 'controls', check: 'kinds: fades switched off' },
    { name: 'fades take the reset colours', file: css, text: '[data-motion-off~="fades"] .hk-reset { transition-property: background, color, border-color !important; }', with: '[data-motion-off~="fades"] .hk-reset { transition-property: none !important; }', suite: 'controls', check: 'kinds: fades switched off' },
    { name: 'unfolds sub-rows move', file: css, text: '[data-motion-off~="unfolds"] :is(.hk-row-group, ', with: '[data-motion-off~="unfolds"] :is(', suite: 'controls', check: 'kinds: unfolds switched off' },
    { name: 'unfolds chevron turns', file: css, text: ':is(.hk-row-group, .hk-row-toggle > .hk-icon, hk-more > p)', with: ':is(.hk-row-group, hk-more > p)', suite: 'controls', check: 'kinds: unfolds switched off' },
    { name: 'unfolds text grows', file: css, text: ':is(.hk-row-group, .hk-row-toggle > .hk-icon, hk-more > p)', with: ':is(.hk-row-group, .hk-row-toggle > .hk-icon)', suite: 'controls', check: 'long text: unfolds switched off' },
    { name: 'loading placeholder fades in', file: css, text: '[data-motion-off~="loading"] .hk-waiting, [data', with: '[data-motion-off~="loading"] .hk-none, [data', suite: 'controls', check: 'kinds: loading switched off' },
    { name: 'loading light passes', file: css, text: '[data-motion-off~="loading"] .hk-waiting::after {', with: '[data-motion-off~="loading"] .hk-none::after {', suite: 'controls', check: 'kinds: loading switched off' },
    { name: 'reduced motion unheard', file: 'kit/web/theme.js', text: "level: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'normal'", with: "level: 'normal'", suite: 'configurator', check: 'motion: the system asking for reduced motion' },
    { name: 'initialMotion always normal', file: 'kit/web/theme.js', text: "level: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'normal'", with: "level: 'normal'", suite: 'theme', check: 'animations: before any choice' },
    { name: 'motion choice not kept', file: 'kit/web/theme.js', text: "const chosen = JSON.parse(localStorage.getItem(key) ?? 'null');", with: 'const chosen = null;', suite: 'configurator', check: 'motion: the system asking for reduced motion' },
    { name: 'stage painted without the kinds', file: 'kit/configurator/app.js', text: 'setMotion(motion, motionOff, root);', with: 'setMotion(motion, [], root);', suite: 'configurator', check: 'motion stage: fades switched off there' },
    { name: 'kinds from the stage unheard', file: 'kit/configurator/app.js', text: 'if (Array.isArray(e.data.off)) motionOff = e.data.off;', with: '', suite: 'configurator', check: 'motion stage: fades switched off there' },
    { name: 'switches not held under Off', file: 'kit/configurator/recipes/motion.js', text: "s.toggleAttribute('disabled', level === 'off');", with: '', suite: 'configurator', check: 'motion stage: under Off' },
    // The marker that slides (H7, A; marker.js).
    { name: 'marker no slide', file: css, text: 'transition: translate var(--motion) var(--ease), width var(--motion) var(--ease), height var(--motion) var(--ease);', with: 'transition: none;', suite: 'controls', check: 'marker: another chosen, the block slides' },
    { name: 'marker jumps', file: 'kit/web/marker.js', text: 'place(g, true);', with: 'place(g, false);', suite: 'controls', check: 'marker: another chosen, the block slides' },
    { name: 'marker off the scale', file: css, text: 'transition: translate var(--motion) var(--ease), width var(--motion) var(--ease), height var(--motion) var(--ease);', with: 'transition: translate 240ms var(--ease), width 240ms var(--ease), height 240ms var(--ease);', suite: 'controls', check: 'marker: 240 ms at Normal' },
    { name: 'marker still slides', file: css, text: '[data-hk-marked][data-hk-still]::before { transition: none; }', with: '', suite: 'controls', check: 'marker: the group resized' },
    { name: 'marker unscaled', file: 'kit/web/marker.js', text: 'k = gr.width / g.offsetWidth || 1;', with: 'k = 1;', suite: 'controls', check: 'marker: the group resized' },
    { name: 'marker beside the border', file: 'kit/web/marker.js', text: "set('--hk-marker-x', (r.left - gr.left) / k - g.clientLeft);", with: "set('--hk-marker-x', (r.left - gr.left) / k);", suite: 'controls', check: 'marker: one block on the chosen' },
    { name: 'marker chosen clears slowly', file: css, text: ' transition-property: color, text-shadow, opacity; }', with: ' }', suite: 'controls', check: 'marker: slowed, between where it stood' },
    { name: 'marker over its own ground', file: css, text: '{ background: transparent; box-shadow: none; transition', with: '{ box-shadow: none; transition', suite: 'controls', check: 'marker: one block on the chosen' },
    { name: 'marker under pills apart', file: 'kit/web/marker.js', text: "const groups = '.hk-segmented:not(.hk-apart), .hk-place-switch,", with: "const groups = '.hk-segmented, .hk-place-switch,", suite: 'controls', check: 'marker: one block on the chosen' },
    { name: 'marker kept when apart', file: 'kit/web/marker.js', text: 'if (!g.isConnected || !g.matches(groups)) forget(g);', with: 'if (!g.isConnected) forget(g);', suite: 'controls', check: 'marker: pills made apart' },
    { name: 'marker blind to a class', file: 'kit/web/marker.js', text: 'if (live.has(m.target) || m.target.matches(groups)) look = true;', with: '', suite: 'controls', check: 'marker: pills made apart' },
    { name: 'marker word snaps', file: css, text: 'transition: color var(--motion) var(--ease), text-shadow var(--motion) var(--ease), opacity var(--motion), background var(--motion-quick);', with: 'transition: text-shadow var(--motion) var(--ease), opacity var(--motion), background var(--motion-quick);', suite: 'controls', check: 'marker: the old tab' },
    { name: 'marker hover snaps', file: css, text: 'opacity var(--motion), background var(--motion-quick);', with: 'opacity var(--motion);', suite: 'controls', check: "marker: the pointer's shade on another tab" },
    { name: 'marker icon snaps', file: css, text: '.hk-rail-foot) > * .hk-icon { transition: color var(--motion) var(--ease); }', with: '.hk-rail-foot) > * .hk-icon { }', suite: 'controls', check: 'marker: the old tab' },
    // The fades (H7, B): the tick, the reset arrow, a field's reason, a cycle button's words.
    { name: 'tick snaps in', file: css, text: '    opacity: 1; scale: 1; transition: opacity var(--motion-quick), scale var(--motion-quick) var(--ease);', with: '    opacity: 1; scale: 1;', suite: 'controls', check: 'fades: the tick grows in' },
    { name: 'tick not from 0.6', file: css, text: '.hk-check :is(.hk-tick, .hk-some) { opacity: 0; scale: 0.6; }', with: '.hk-check :is(.hk-tick, .hk-some) { opacity: 0; }', suite: 'controls', check: 'fades: the tick grows in' },
    { name: 'tick in the flow', file: css, text: '.hk-check .hk-icon { position: absolute; inset: 0; margin: auto; width', with: '.hk-check .hk-icon { width', suite: 'controls', check: 'fades: the tick grows in' },
    { name: 'tick box unplaced', file: css, text: '.hk-check { position: relative; }', with: '', suite: 'controls', check: 'fades: the tick grows in' },
    { name: 'tick off the scale', file: css, text: '    opacity: 1; scale: 1; transition: opacity var(--motion-quick), scale var(--motion-quick) var(--ease);', with: '    opacity: 1; scale: 1; transition: opacity 120ms, scale 120ms var(--ease);', suite: 'controls', check: 'fades: the tick in 120 ms' },
    { name: 'tick fades out', file: css, text: '.hk-check :is(.hk-tick, .hk-some) { opacity: 0; scale: 0.6; }', with: '.hk-check :is(.hk-tick, .hk-some) { opacity: 0; scale: 0.6; transition: opacity var(--motion-quick); }', suite: 'controls', check: 'fades: unticked, the tick goes at once' },
    { name: 'dash unseen', file: css, text: '.hk-check[aria-checked="true"] .hk-tick, .hk-check[aria-checked="mixed"] .hk-some {', with: '.hk-check[aria-checked="true"] .hk-tick {', suite: 'controls', check: 'fades: some of a set' },
    { name: 'tick replayed when drawn', file: css, text: "/* On a picture (.hk-on-picture: a cover's)", with: "@starting-style { .hk-check[aria-checked=\"true\"] .hk-tick { opacity: 0; scale: 0.6; } } /* On a picture (.hk-on-picture: a cover's)", suite: 'controls', check: 'fades: a box drawn ticked' },
    { name: 'reset off its time', file: css, text: '        opacity var(--motion-quick), visibility var(--motion-quick);', with: '        opacity 120ms, visibility 120ms;', suite: 'controls', check: 'fades: the reset arrow in 120 ms' },
    { name: 'reset unfaded', file: css, text: '.hk-reset.away { visibility: hidden; opacity: 0; }', with: '.hk-reset.away { visibility: hidden; }', suite: 'controls', check: 'fades: the reset arrow comes' },
    { name: 'reset away but there', file: css, text: '.hk-reset.away { visibility: hidden; opacity: 0; }', with: '.hk-reset.away { opacity: 0; }', suite: 'controls', check: 'fades: the reset arrow goes' },
    { name: 'reset keeps the focus going', file: ctl, text: "if (!shown && this.button.matches(':focus')) this.button.blur();", with: '', suite: 'controls', check: 'fades: the reset arrow pressed goes' },
    { name: 'reset hidden at once', file: css, text: '        opacity var(--motion-quick), visibility var(--motion-quick);', with: '        opacity var(--motion-quick);', suite: 'controls', check: 'fades: the reset arrow goes' },
    { name: 'reason unfaded', file: css, text: '.hk-field-error:empty { opacity: 0; }', with: '', suite: 'controls', check: "fades: a field's reason fades in" },
    { name: 'reason off its time', file: css, text: 'color: var(--danger); transition: opacity var(--motion-quick); }', with: 'color: var(--danger); transition: opacity 120ms; }', suite: 'controls', check: "fades: a field's reason in 120 ms" },
    { name: 'cycle words rebuilt', file: ctl, text: "if (had.length === all.length && had.every((s, i) => s.localName === 'span' && s.textContent === all[i])) {", with: 'if (false) {', suite: 'controls', check: "fades: a cycle button's words cross-fade" },
    { name: 'cycle words snap', file: css, text: '.hk-cycle hk-fit > span:not(.hk-fit-shown) { opacity: 0; }', with: '', suite: 'controls', check: "fades: a cycle button's words cross-fade" },
    { name: 'cycle old word hidden at once', file: css, text: '.hk-cycle hk-fit > span { transition: opacity var(--motion-quick), visibility var(--motion-quick); }', with: '.hk-cycle hk-fit > span { transition: opacity var(--motion-quick); }', suite: 'controls', check: "fades: a cycle button's words cross-fade" },
    { name: 'cycle words at their start', file: css, text: 'button:not(.hk-cycle) hk-fit {', with: 'button hk-fit {', suite: 'controls', check: 'cycle: its shorter mode in its middle' },
    { name: 'cycle off its time', file: css, text: '.hk-cycle hk-fit > span { transition: opacity var(--motion-quick), visibility var(--motion-quick); }', with: '.hk-cycle hk-fit > span { transition: opacity 120ms, visibility 120ms; }', suite: 'controls', check: "fades: a cycle button's words in 120 ms" },
    // A group of settings (H5, item 16): padding 18 20, 12 corners, its heading 13 px 600 with an
    // icon 16 in the accent 8 before it and 16 under it, its rows 16 apart with no hairline; on a page
    // the low surface, the pills' bar one step up; in a panel the high surface, the bar the low one.
    { name: 'group padding 16', file: css, text: 'gap: var(--space-4); padding: 18px 20px; border-radius: var(--radius);', with: 'gap: var(--space-4); padding: var(--space-4); border-radius: var(--radius);', suite: 'controls', check: 'group of settings: padding 18 20' },
    { name: 'group 18 corners', file: css, text: 'gap: var(--space-4); padding: 18px 20px; border-radius: var(--radius);', with: 'gap: var(--space-4); padding: 18px 20px; border-radius: var(--radius-large);', suite: 'controls', check: 'group of settings: padding 18 20' },
    { name: 'group heading 14 px', file: css, text: 'gap: var(--space-2); margin: 0; font-size: var(--type-secondary); font-weight: var(--weight-strong); }', with: 'gap: var(--space-2); margin: 0; font-size: var(--type-body); font-weight: var(--weight-strong); }', suite: 'controls', check: 'group of settings: its heading' },
    { name: 'group heading 700', file: css, text: 'gap: var(--space-2); margin: 0; font-size: var(--type-secondary); font-weight: var(--weight-strong); }', with: 'gap: var(--space-2); margin: 0; font-size: var(--type-secondary); }', suite: 'controls', check: 'group of settings: its heading' },
    { name: 'group heading icon 12 from its words', file: css, text: '.hk-setting-group-head { display: flex; align-items: center; gap: var(--space-2);', with: '.hk-setting-group-head { display: flex; align-items: center; gap: var(--space-3);', suite: 'controls', check: 'group of settings: its heading' },
    { name: 'group heading icon grey', file: css, text: '.hk-setting-group-head > .hk-icon { flex: none; width: 16px; height: 16px; color: var(--accent); }', with: '.hk-setting-group-head > .hk-icon { flex: none; width: 16px; height: 16px; color: var(--text-muted); }', suite: 'controls', check: 'group of settings: its heading' },
    { name: 'group heading icon 18', file: css, text: '.hk-setting-group-head > .hk-icon { flex: none; width: 16px; height: 16px; color: var(--accent); }', with: '.hk-setting-group-head > .hk-icon { flex: none; width: 18px; height: 18px; color: var(--accent); }', suite: 'controls', check: 'group of settings: its heading' },
    { name: 'group rows 12 apart', file: css, text: 'display: flex; flex-direction: column; gap: var(--space-4); padding: 18px 20px;', with: 'display: flex; flex-direction: column; gap: var(--space-3); padding: 18px 20px;', suite: 'controls', check: 'group of settings: its rows 16 apart' },
    { name: 'group rows lined', file: css, text: '.hk-setting-group-head > .hk-icon {', with: '.hk-setting-group > .hk-setting-row + .hk-setting-row { border-top: 1px solid var(--hairline); } .hk-setting-group-head > .hk-icon {', suite: 'controls', check: 'group of settings: its rows 16 apart' },
    { name: 'group on the middle surface', file: css, text: 'background: var(--surface-low); --hk-pills-ground: var(--surface);', with: 'background: var(--surface); --hk-pills-ground: var(--surface);', suite: 'controls', check: 'group of settings: on a page' },
    { name: 'group bar not raised', file: css, text: 'background: var(--surface-low); --hk-pills-ground: var(--surface);', with: 'background: var(--surface-low);', suite: 'controls', check: 'group of settings: on a page' },
    { name: 'pills ground fixed', file: css, text: 'background: var(--hk-pills-ground, var(--surface-low));', with: 'background: var(--surface-low);', suite: 'controls', check: 'group of settings: on a page' },
    { name: 'group in a panel low', file: css, text: '.hk-setting-group.hk-in-layer { background: var(--surface-high);', with: '.hk-setting-group.hk-in-layer { background: var(--surface-low);', suite: 'controls', check: 'group of settings: in a panel' },
    { name: 'group in a panel bar raised', file: css, text: '.hk-setting-group.hk-in-layer { background: var(--surface-high); --hk-pills-ground: var(--surface-low);', with: '.hk-setting-group.hk-in-layer { background: var(--surface-high);', suite: 'controls', check: 'group of settings: in a panel' },
    // A field in a group (the owner's, 2026-11-22): on a page one step up and its focus one more; in a panel the kit's own.
    { name: 'group field not raised', file: css, text: ' --hk-field-ground: var(--surface); --hk-field-focus: var(--surface-high);', with: '', suite: 'controls', check: 'group of settings: a field on a page' },
    { name: 'group field focus not raised', file: css, text: ' --hk-field-focus: var(--surface-high);', with: '', suite: 'controls', check: 'group of settings: a field on a page' },
    { name: 'field ground fixed', file: css, text: 'background: var(--hk-field-ground, var(--surface-low));', with: 'background: var(--surface-low);', suite: 'controls', check: 'group of settings: a field on a page' },
    { name: 'field focus ground fixed', file: css, text: 'background: var(--hk-field-focus, var(--surface));', with: 'background: var(--surface);', suite: 'controls', check: 'group of settings: a field on a page' },
    { name: 'group in a panel field raised', file: css, text: ' --hk-field-ground: var(--surface-low); --hk-field-focus: var(--surface); }', with: ' }', suite: 'controls', check: 'group of settings: a field in a panel' },
    // A list in a group of settings (H5, item 19): rows 48, the faint ink under the pointer, reaching
    // 12 and 8 into the group's padding; a hairline between its rows, none over the first (item 5).
    { name: 'group list rows 64', file: css, text: 'calc(-1 * var(--space-2)); --hk-row-height: 48px; --hk-row-hover: var(--hover); --hk-first-line: 0; }', with: 'calc(-1 * var(--space-2)); --hk-row-hover: var(--hover); --hk-first-line: 0; }', suite: 'controls', check: 'group of settings, a list: on the group\'s ground' },
    { name: 'group list hover the low surface', file: css, text: 'calc(-1 * var(--space-2)); --hk-row-height: 48px; --hk-row-hover: var(--hover); --hk-first-line: 0; }', with: 'calc(-1 * var(--space-2)); --hk-row-height: 48px; --hk-first-line: 0; }', suite: 'controls', check: 'group of settings, a list: the faint ink' },
    { name: 'row hover not handed down', file: css, text: '.hk-row:hover { background: var(--hk-row-hover, var(--surface-low)); }', with: '.hk-row:hover { background: var(--surface-low); }', suite: 'controls', check: 'group of settings, a list: the faint ink' },
    { name: 'group list lined under the heading', file: css, text: '--hk-row-hover: var(--hover); --hk-first-line: 0; }', with: '--hk-row-hover: var(--hover); }', suite: 'controls', check: 'group of settings, a list: a hairline between its rows, none over the first' },
    { name: 'first line not handed down', file: css, text: '.hk-list > .hk-row:first-child { border-top-width: var(--hk-first-line, 1px); }', with: '.hk-list > .hk-row { border-top-width: var(--hk-first-line, 1px); }', suite: 'controls', check: 'group of settings, a list: a hairline between its rows, none over the first' },
    { name: 'group list inside the padding', file: css, text: '.hk-setting-group > .hk-list { margin-inline: calc(-1 * var(--space-3)) calc(-1 * var(--space-2));', with: '.hk-setting-group > .hk-list {', suite: 'controls', check: 'group of settings, a list: a row\'s handle on the heading\'s line' },
    { name: 'group list 12 into both sides', file: css, text: '.hk-setting-group > .hk-list { margin-inline: calc(-1 * var(--space-3)) calc(-1 * var(--space-2));', with: '.hk-setting-group > .hk-list { margin-inline: calc(-1 * var(--space-3));', suite: 'controls', check: 'group of settings, a list: a row\'s handle on the heading\'s line' },
    { name: 'handle held by a row switched off', file: ord, text: 'const isOff = b => b.getAttribute(\'aria-disabled\') === \'true\';', with: 'const isOff = b => b.getAttribute(\'aria-disabled\') === \'true\' || !!b.closest(\'.hk-row\')?.querySelector(\'.hk-switch[aria-checked="false"]\');', suite: 'controls', check: 'group of settings, a list: ↑ moves a row switched off' },
    // ↑ and ↓ on each shelf (hk-order-arrows; the owner's, 12-06): small icon buttons named for their
    // row, the ends greyed saying why and following the order, a click one place, focus kept or handed
    // to the other at an end; a handle greyed greys both, a row hidden is no end.
    { name: 'order arrows unnamed', file: ord, text: "put(button, 'aria-label', label);", with: '', suite: 'controls', check: 'group of settings, a list: ↑ and ↓ on each row' },
    { name: 'order arrows full size', file: ord, text: "b.className = 'hk-icon-button small hk-order-step';", with: "b.className = 'hk-icon-button hk-order-step';", suite: 'controls', check: 'group of settings, a list: ↑ and ↓ on each row' },
    { name: 'order arrows first not greyed', file: ord, text: 'i <= 0 ? reasons.first : null', with: 'null', suite: 'controls', check: 'group of settings, a list: the first row\'s ↑ and the last\'s ↓ greyed' },
    { name: 'order arrows last not greyed', file: ord, text: 'i < 0 || i === n - 1 ? reasons.last : null', with: 'i < 0 ? reasons.last : null', suite: 'controls', check: 'group of settings, a list: the first row\'s ↑ and the last\'s ↓ greyed' },
    { name: 'order arrows the wrong way', file: ord, text: "rows.indexOf(row) + (step === 'up' ? -1 : 1)", with: "rows.indexOf(row) + (step === 'up' ? 1 : -1)", suite: 'controls', check: 'group of settings, a list: ↓ moves its row one place down' },
    { name: 'order arrows focus not kept', file: ord, text: 'if (!target || isOff(target) || document.activeElement === target) return;', with: 'return;', suite: 'controls', check: 'group of settings, a list: focus kept on the ↓ pressed' },
    { name: 'order arrows focus left at an end', file: ord, text: "const target = pressed && isOff(pressed) ? arrows[step === 'up' ? 'down' : 'up'] : pressed;", with: 'const target = pressed;', suite: 'controls', check: 'group of settings, a list: ↑ to the top' },
    { name: 'order arrows ends marked late', file: ord, text: 'markArrows();', with: '', suite: 'controls', check: 'group of settings, a list: ↑ to the top' },
    { name: 'order arrows handle greyed alone', file: ord, text: "const off = handle.hasAttribute('disabled') ? (handle.dataset.tip ?? '') : null;", with: 'const off = null;', suite: 'controls', check: 'group of settings, a list: a handle greyed greys both' },
    { name: 'order arrows hidden row an end', file: ord, text: 'const rows = shown(rowsBeside(handle)); places.set(', with: 'const rows = rowsBeside(handle); places.set(', suite: 'controls', check: 'group of settings, a list: with the first row hidden' },
    { name: 'order arrows hiding unwatched', file: ord, text: "attributeFilter: ['hidden']", with: "attributeFilter: ['data-unwatched']", suite: 'controls', check: 'group of settings, a list: with the first row hidden' },
    // An action at a group's heading end (Manhwara's Restore): on the heading's line 12 after it, its
    // words ending with the rows', taking no height; there only while the shelves differ, a press
    // putting them back and focus on the first handle; on the catalogue as the group's.
    { name: 'heading action on a line of its own', file: css, text: '.hk-setting-group:has(> .hk-setting-group-head + :is(.hk-on-heading, hk-themes-bring-back):not([hidden])) { display: grid;', with: '.hk-setting-group:has(> .hk-setting-group-head + :is(.hk-on-heading, hk-themes-bring-back):not([hidden])) { display: flex;', suite: 'controls', check: 'group of settings, a heading\'s action: the quiet button on the heading\'s line' },
    { name: 'heading action rows in its column', file: css, text: '> :not(.hk-setting-group-head, .hk-on-heading, hk-themes-bring-back) { grid-column: 1 / -1; min-width: 0; }', with: '> :not(.hk-setting-group-head, .hk-on-heading, hk-themes-bring-back) { min-width: 0; }', suite: 'controls', check: 'group of settings, a heading\'s action: the quiet button on the heading\'s line' },
    { name: 'heading action 8 after the heading', file: css, text: 'grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--space-3); }', with: 'grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--space-2); }', suite: 'controls', check: 'group of settings, a heading\'s action: the quiet button on the heading\'s line' },
    { name: 'heading action takes height', file: css, text: 'align-self: center; margin-block: calc(var(--control-small) / -2); margin-inline-end: -10px; }', with: 'align-self: center; margin-inline-end: -10px; }', suite: 'controls', check: 'group of settings, a heading\'s action: it takes no height' },
    { name: 'heading action words short of the rows', file: css, text: 'align-self: center; margin-block: calc(var(--control-small) / -2); margin-inline-end: -10px; }', with: 'align-self: center; margin-block: calc(var(--control-small) / -2); }', suite: 'controls', check: 'group of settings, a heading\'s action: the quiet button on the heading\'s line' },
    { name: 'heading action never shown', file: 'kit/web/test/fixture.html', text: 'restore.hidden = same();', with: '', suite: 'controls', check: 'group of settings, a heading\'s action: the quiet button on the heading\'s line' },
    { name: 'heading action focus lost', file: 'kit/web/test/fixture.html', text: "shelves.querySelector('.hk-order-handle').focus();", with: '', suite: 'controls', check: 'group of settings, a heading\'s action: a press puts the shelves back' },
    { name: 'stage heading action always shown', file: 'kit/configurator/recipes/setting-group.js', text: 'data-tip="The usual order, every shelf as it came" hidden>', with: 'data-tip="The usual order, every shelf as it came">', suite: 'configurator', check: 'setting-group stage: Restore at the heading\'s end' },
    { name: 'stage heading action order kept', file: 'kit/configurator/recipes/setting-group.js', text: 'list.append(r); r.querySelector', with: 'r.querySelector', suite: 'configurator', check: 'setting-group stage: Restore at the heading\'s end' },
    { name: 'heading action placed by no part', file: 'kit/web/options.js', text: "            { part: 'button', marks: ['.quiet', '.hk-on-heading'], where: 'quiet, an action at its heading\\'s end", with: "            { part: 'button', marks: ['.quiet', '.hk-on-heading', '.hk-nowhere'], where: 'quiet, an action at its heading\\'s end", suite: 'configurator', check: 'parts: every kit part inside another\'s own elements' },
    { name: 'order arrows entry found nowhere', file: 'kit/web/options.js', text: "marks: ['.hk-order-step'], where:", with: "marks: ['.hk-order-steps'], where:", suite: 'configurator', check: "parts: every entry of a part's places is found" },
    // Settings, a pattern (H5, item 16): the side 230, sticky at 24 (84 under a top bar), the title's
    // line 40 14 over the tabs; 44 beside it the section, 820 at most, centred once the box is wide
    // enough, the side centred before it (H9, item 15); its heading's line 40 level with the title,
    // 14 under it the groups, 12 apart.
    { name: 'settings side 240', file: css, text: '.hk-settings-side { width: 230px;', with: '.hk-settings-side { width: 240px;', suite: 'controls', check: 'settings: the side 230' },
    { name: 'settings side scrolls away', file: css, text: 'justify-self: center; position: sticky; top: var(--space-5);', with: 'justify-self: center; top: var(--space-5);', suite: 'controls', check: 'settings: the side 230' },
    { name: 'settings side at the top', file: css, text: 'justify-self: center; position: sticky; top: var(--space-5);', with: 'justify-self: center; position: sticky; top: 0;', suite: 'controls', check: 'settings: the side 230' },
    { name: 'settings side under the top bar', file: css, text: '.hk-shell:has(.hk-topbar) .hk-settings-side { top: calc(60px + var(--space-5)); }', with: '', suite: 'controls', check: 'settings: the side 230' },
    { name: 'settings title its own line', file: css, text: '.hk-settings-side > .hk-title { display: flex; align-items: center; min-height: 40px; }', with: '', suite: 'controls', check: 'settings: the title on a line 40' },
    { name: 'settings tabs 12 under the title', file: css, text: 'display: flex; flex-direction: column; gap: 14px; min-width: 0; }', with: 'display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; }', suite: 'controls', check: 'settings: the title on a line 40' },
    { name: 'settings section 32 beside', file: css, text: '.hk-settings-side { width: 230px; margin-inline-end: 44px;', with: '.hk-settings-side { width: 230px; margin-inline-end: var(--space-6);', suite: 'controls', check: 'settings: the title on a line 40' },
    { name: 'settings section uncapped', file: css, text: 'minmax(274px, 1fr) minmax(0, 820px) minmax(0, 1fr);', with: 'minmax(274px, 1fr) minmax(0, 1fr) minmax(0, 1fr);', suite: 'controls', check: 'settings: the title on a line 40' },
    { name: 'settings section at the end', file: css, text: 'minmax(274px, 1fr) minmax(0, 820px) minmax(0, 1fr);', with: 'minmax(274px, 1fr) minmax(0, 820px);', suite: 'controls', check: 'settings: the title on a line 40' },
    { name: 'settings first column without the 44', file: css, text: 'minmax(274px, 1fr) minmax(0, 820px) minmax(0, 1fr);', with: 'minmax(230px, 1fr) minmax(0, 820px) minmax(0, 1fr);', suite: 'controls', check: 'settings: the title on a line 40' },
    { name: 'settings side at its column\'s start', file: css, text: 'margin-inline-end: 44px; justify-self: center;', with: 'margin-inline-end: 44px;', suite: 'controls', check: 'settings: the title on a line 40' },
    { name: 'settings box as wide as its content', file: css, text: '.hk-settings { display: grid; width: 100%;', with: '.hk-settings { display: grid;', suite: 'controls', check: 'settings: the title on a line 40' },
    { name: 'settings heading its own line', file: css, text: '.hk-settings-section > .hk-heading { display: flex; align-items: center; min-height: 40px; margin-bottom: 2px; }', with: '.hk-settings-section > .hk-heading { margin-bottom: 2px; }', suite: 'controls', check: 'settings: the heading on a line 40' },
    { name: 'settings groups 12 under the heading', file: css, text: 'align-items: center; min-height: 40px; margin-bottom: 2px; }', with: 'align-items: center; min-height: 40px; }', suite: 'controls', check: 'settings: the heading on a line 40' },
    { name: 'settings groups 16 apart', file: css, text: '.hk-settings-section { display: flex; flex-direction: column; gap: var(--space-3);', with: '.hk-settings-section { display: flex; flex-direction: column; gap: var(--space-4);', suite: 'controls', check: 'settings: the heading on a line 40' },
    // The theme picker (H5, item 17): cards 168 at least, 12 apart, 117 high, padding 12, radius 12,
    // 10 between its lines, each in its own theme's colours; the one on 2 px of the app's accent and
    // its tick; under the pointer its border muted grey. ← → a card, ↓ ↑ a row within its column.
    { name: 'themes 160 at least', file: css, text: 'repeat(auto-fill, minmax(168px, 1fr)); gap: var(--space-3); min-width: 0; }', with: 'repeat(auto-fill, minmax(160px, 1fr)); gap: var(--space-3); min-width: 0; }', suite: 'controls', check: 'themes: cards 168 at least' },
    { name: 'themes 16 apart', file: css, text: 'repeat(auto-fill, minmax(168px, 1fr)); gap: var(--space-3); min-width: 0; }', with: 'repeat(auto-fill, minmax(168px, 1fr)); gap: var(--space-4); min-width: 0; }', suite: 'controls', check: 'themes: cards 168 at least' },
    { name: 'themes card 120 high', file: css, text: 'width: 100%; min-width: 0; height: 117px; padding: var(--space-3);', with: 'width: 100%; min-width: 0; height: 120px; padding: var(--space-3);', suite: 'controls', check: 'themes: cards 168 at least' },
    { name: 'themes card padding 16', file: css, text: 'width: 100%; min-width: 0; height: 117px; padding: var(--space-3);', with: 'width: 100%; min-width: 0; height: 117px; padding: var(--space-4);', suite: 'controls', check: 'themes: cards 168 at least' },
    { name: 'themes card radius 8', file: css, text: 'border-radius: var(--radius); background: var(--hk-theme-bg);', with: 'border-radius: var(--radius-small); background: var(--hk-theme-bg);', suite: 'controls', check: 'themes: cards 168 at least' },
    { name: 'themes card lines 8 apart', file: css, text: 'gap: 10px; width: 100%; min-width: 0; height: 117px;', with: 'gap: 8px; width: 100%; min-width: 0; height: 117px;', suite: 'controls', check: 'themes: each in its own colours' },
    { name: 'themes card on the app ground', file: css, text: 'border-radius: var(--radius); background: var(--hk-theme-bg);', with: 'border-radius: var(--radius); background: var(--bg);', suite: 'controls', check: 'themes: a choice gone' },
    { name: "themes card the app's hairline", file: css, text: 'border: 1px solid rgb(var(--hk-theme-ink) / 0.12);', with: 'border: 1px solid var(--hairline-strong);', suite: 'controls', check: 'themes: a choice gone' },
    { name: "themes lines the app's text", file: css, text: 'border-radius: 3px; background: var(--hk-theme-text); opacity: 0.85; }', with: 'border-radius: 3px; background: var(--text); opacity: 0.85; }', suite: 'controls', check: 'themes: a choice gone' },
    { name: 'themes lines both full ink', file: css, text: '.hk-themes-lines > span + span { width: 60%; background: var(--hk-theme-muted); }', with: '.hk-themes-lines > span + span { width: 60%; }', suite: 'controls', check: 'themes: each in its own colours' },
    { name: 'themes second line whole', file: css, text: '.hk-themes-lines > span + span { width: 60%; background: var(--hk-theme-muted); }', with: '.hk-themes-lines > span + span { background: var(--hk-theme-muted); }', suite: 'controls', check: 'themes: each in its own colours' },
    { name: 'themes name 600', file: css, text: 'font-size: var(--type-secondary); font-weight: var(--weight-title); line-height: 19px;', with: 'font-size: var(--type-secondary); font-weight: var(--weight-strong); line-height: 19px;', suite: 'controls', check: 'themes: each in its own colours' },
    { name: "themes name the app's accent", file: css, text: '.hk-themes-name { overflow: hidden; margin-right: 29px; color: var(--hk-theme-accent);', with: '.hk-themes-name { overflow: hidden; margin-right: 29px; color: var(--accent);', suite: 'controls', check: 'themes: each in its own colours' },
    { name: 'themes cover 28 wide', file: css, text: 'flex: none; width: 26px; height: 36px; border-radius: 4px;', with: 'flex: none; width: 28px; height: 36px; border-radius: 4px;', suite: 'controls', check: 'themes: each in its own colours' },
    { name: 'themes pills both grey', file: css, text: '.hk-themes-pills > span:first-child { background: var(--hk-theme-accent); }', with: '', suite: 'controls', check: 'themes: each in its own colours' },
    { name: 'themes pills 30 wide', file: css, text: '.hk-themes-pills > span { width: 34px; height: 14px;', with: '.hk-themes-pills > span { width: 30px; height: 14px;', suite: 'controls', check: 'themes: each in its own colours' },
    { name: 'themes chosen no ring', file: css, text: '.hk-themes-card > [role="radio"][aria-checked="true"] { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }', with: '.hk-themes-card > [role="radio"][aria-checked="true"] { border-color: var(--accent); }', suite: 'controls', check: 'themes: the one on' },
    { name: 'themes chosen its own accent', file: css, text: '.hk-themes-card > [role="radio"][aria-checked="true"] { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }', with: '.hk-themes-card > [role="radio"][aria-checked="true"] { border-color: var(--hk-theme-accent); box-shadow: 0 0 0 1px var(--hk-theme-accent); }', suite: 'controls', check: 'themes: a choice gone' },
    { name: 'themes tick never shown', file: css, text: '.hk-themes-card > [aria-checked="true"] .hk-themes-pills > .hk-icon { visibility: visible; }', with: '', suite: 'controls', check: 'themes: the one on' },
    { name: 'themes tick always shown', file: css, text: 'color: var(--hk-theme-accent); stroke-width: 2.6; visibility: hidden; }', with: 'color: var(--hk-theme-accent); stroke-width: 2.6; }', suite: 'controls', check: 'themes: the one on' },
    { name: "themes hover the app's accent at half", file: css, text: '.hk-themes-card:hover > [role="radio"]:not([aria-checked="true"]) { border-color: var(--text-muted); }', with: '.hk-themes-card:hover > [role="radio"]:not([aria-checked="true"]) { border-color: color-mix(in srgb, var(--accent) 50%, transparent); }', suite: 'controls', check: 'themes: under the pointer' },
    { name: 'themes hover shaded', file: css, text: '.hk-themes-card:hover > [role="radio"]:not([aria-checked="true"]) { border-color: var(--text-muted); }', with: '.hk-themes-card:hover > [role="radio"]:not([aria-checked="true"]) { border-color: var(--text-muted); background: var(--hover); }', suite: 'controls', check: 'themes: under the pointer' },
    { name: 'themes card colours unset', file: thm, text: "for (const [k, token] of Object.entries(cardColours)) card.style.setProperty('--hk-theme-' + k, palette[token]);", with: '', suite: 'controls', check: 'themes: each in its own colours' },
    { name: 'themes unnamed', file: thm, text: "if (label !== null) this.group.setAttribute('aria-label', label);", with: '', suite: 'controls', check: 'themes: a card for each preset' },
    { name: 'themes every card tabbable', file: thm, text: 'radio.tabIndex = on ? 0 : -1;', with: 'radio.tabIndex = 0;', suite: 'controls', check: 'themes: the one on' },
    { name: 'themes a choice gone, none on', file: thm, text: 's.presets.find(p => p.id === s.chosen) ?? s.presets[0];', with: 's.presets.find(p => p.id === s.chosen);', suite: 'controls', check: 'themes: a choice gone' },
    { name: 'themes down by one', file: thm, text: 'ArrowDown: at + across < n ? at + across : at % across,', with: 'ArrowDown: (at + 1) % n,', suite: 'controls', check: 'themes: → ← a card' },
    { name: 'themes down round all', file: thm, text: 'ArrowDown: at + across < n ? at + across : at % across,', with: 'ArrowDown: (at + across) % n,', suite: 'controls', check: 'themes: six cards' },
    { name: 'themes up stops at the top', file: thm, text: 'ArrowUp: at - across >= 0 ? at - across : lastIn(at % across),', with: 'ArrowUp: at - across >= 0 ? at - across : at,', suite: 'controls', check: 'themes: six cards' },
    { name: 'themes up round all', file: thm, text: 'ArrowUp: at - across >= 0 ? at - across : lastIn(at % across),', with: 'ArrowUp: (at - across + n) % n,', suite: 'controls', check: 'themes: six cards' },
    { name: 'themes focus left behind', file: thm, text: 'radios[next].focus();', with: '', suite: 'controls', check: 'themes: → ← a card' },
    { name: 'themes says the same', file: thm, text: 'pick(id) { if (id !== this.themes.chosen) this.change(choose(this.themes, id)); }', with: 'pick(id) { this.change(choose(this.themes, id)); }', suite: 'controls', check: 'themes: six cards' },
    { name: 'themes says nothing', file: thm, text: "say(this, 'change', this.themes);", with: '', suite: 'controls', check: 'themes: a click chooses' },
    { name: 'themes drawn again for the same', file: thm, text: 'const redraw = !same(next.presets, this._themes?.presets) && !this.editing;', with: 'const redraw = !this.editing;', suite: 'controls', check: 'themes: the app writing' },
    { name: "themes ⋮ in the app's colours", file: css, text: '--text-muted: var(--hk-theme-muted); --text: var(--hk-theme-text); --hover: rgb(var(--hk-theme-ink) / 0.07);', with: '', suite: 'controls', check: 'themes: the ⋮ 6 in' },
    { name: "themes ⋮ hover the app's shade", file: css, text: ' --hover: rgb(var(--hk-theme-ink) / 0.07);', with: '', suite: 'controls', check: 'themes: the ⋮ 6 in' },
    { name: 'themes ⋮ 8 in', file: css, text: 'position: absolute; top: 6px; right: 6px;', with: 'position: absolute; top: 8px; right: 8px;', suite: 'controls', check: 'themes: the ⋮ 6 in' },
    // The themes' editor (hk-themes, H8; suite themes).
    { name: 'editor ⋮ every one tabbable', file: thm, text: "card.querySelector('.hk-themes-more').tabIndex = on ? 0 : -1;", with: "card.querySelector('.hk-themes-more').tabIndex = 0;", suite: 'themes', check: '⋮: one on each card' },
    { name: 'editor ⋮ unnamed', file: thm, text: "card.querySelector('.hk-themes-more').setAttribute('aria-label', `More for ${p.name}`);", with: '', suite: 'themes', check: '⋮: one on each card' },
    { name: 'editor ⋮ chooses nothing', file: thm, text: "this.pick(card.querySelector('[role=\"radio\"]').dataset.value);", with: "if (!e.target.closest('.hk-themes-more')) this.pick(card.querySelector('[role=\"radio\"]').dataset.value);", suite: 'themes', check: '⋮: a press chooses its card' },
    { name: 'editor menu unnamed', file: thm, text: "this.menu.setAttribute('label', `More for ${p.name}`);", with: '', suite: 'themes', check: 'menu: named for the theme on' },
    { name: 'editor menu reset never greyed', file: thm, text: 'greyed(this.resetItem, !changed, asShipped(p.name));', with: 'greyed(this.resetItem, false, asShipped(p.name));', suite: 'themes', check: 'menu: Reset to original greyed' },
    { name: 'editor greyed saying nothing', file: thm, text: 'b.dataset.tip = why;', with: '', suite: 'themes', check: 'menu: Reset to original greyed' },
    { name: 'editor menu reset on every theme', file: thm, text: 'if (!shipped) this.resetItem.remove();', with: '', suite: 'themes', check: "menu: no Reset to original on a theme of one's own" },
    { name: 'editor right-click chooses nothing', file: thm, text: 'this.pick(radio.dataset.value);', with: '', suite: 'themes', check: 'right-click: on a card it chooses it' },
    { name: 'editor right-click focus left', file: thm, text: "if (!radio.closest('.hk-themes-card').matches(':focus-within')) quietFocus(radio);", with: '', suite: 'themes', check: 'right-click: with no focus before' },
    { name: 'editor duplicate said over', file: thm, text: "if (act === 'duplicate') this.change(duplicatePreset(s, p.id));", with: "if (act === 'duplicate') this.change(duplicatePreset(s, p.id), `Duplicated ${p.name}`, s);", suite: 'themes', check: 'Duplicate: a copy after it' },
    { name: 'editor delete said nothing', file: thm, text: "this.change(deletePreset(s, p.id), `Deleted ${p.name}`, s);", with: 'this.change(deletePreset(s, p.id));', suite: 'themes', check: 'Delete: said, with an Undo' },
    { name: 'editor undo does nothing', file: thm, text: 'if (said) message(said, { undo: () => this.change(before) });', with: 'if (said) message(said, { undo: () => {} });', suite: 'themes', check: 'Delete: Undo brings it back' },
    { name: 'editor delete never greyed', file: thm, text: 'greyed(del, last, lastStays);', with: 'greyed(del, false, lastStays);', suite: 'themes', check: 'Delete: greyed on the last theme' },
    { name: 'editor bring back never there', file: thm, text: 'this.hidden = !(t?.themes?.presets.length && canBringBack(t.themes));', with: 'this.hidden = true;', suite: 'themes', check: 'bring back: there once one is deleted' },
    { name: 'editor bring back never told', file: thm, text: 'if (this.id) for (const b of document.querySelectorAll(`hk-themes-bring-back[for="${CSS.escape(this.id)}"]`)) b.update?.();', with: '', suite: 'themes', check: 'bring back: there once one is deleted' },
    { name: 'editor bring back silent', file: thm, text: "this.change(bringBackDeleted(s), 'The deleted themes are back', s);", with: 'this.change(bringBackDeleted(s));', suite: 'themes', check: 'bring back: said, with an Undo' },
    { name: 'editor bring back focus lost', file: thm, text: "if (this.hidden) { const on = t.querySelector('[role=\"radio\"][tabindex=\"0\"]'); if (on) quietFocus(on); }", with: '', suite: 'themes', check: 'bring back: said, with an Undo' },
    { name: 'editor edits the first', file: thm, text: 'this.editing.id = this.chosen.id;', with: 'this.editing.id = this.themes.presets[0].id;', suite: 'themes', check: 'edit: the dialog on the theme on' },
    { name: 'editor edit still Done', file: thm, text: "fresh ? 'Create' : 'Save'", with: "fresh ? 'Create' : 'Done'", suite: 'themes', check: 'edit: Cancel and Save' },
    // H9 item 17: the two colours side by side, 660, each arrow on its line before the hex.
    { name: 'editor dialog 440', file: css, text: '.hk-dialog.hk-themes-editor { width: min(660px, calc(100vw - 32px)); }', with: '', suite: 'themes', check: 'edit: 660 wide' },
    { name: 'editor colours one under the other', file: css, text: 'grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: var(--space-4) var(--space-5); }', with: 'gap: var(--space-4) var(--space-5); }', suite: 'themes', check: 'edit: 660 wide' },
    { name: 'editor picker its head\'s width', file: css, text: '.hk-themes-colour { min-width: 0; }', with: '.hk-themes-colour { min-width: 0; display: flex; align-items: center; }', suite: 'themes', check: 'edit: 660 wide' },
    { name: 'editor arrow beside the square', file: thm, text: 'if (hex && arrow.nextElementSibling !== hex) hex.before(arrow);', with: '', suite: 'themes', check: 'edit: 660 wide' },
    { name: 'editor arrow under the hex', file: css, text: '.hk-themes-colour .hk-color-head { grid-template-columns: 30px minmax(0, 1fr) auto 110px; }', with: '', suite: 'themes', check: 'edit: 660 wide' },
    // H9 item 18: the cards as they were until Save or Create; Cancel, Esc, × and Back put it back.
    { name: 'editor cards follow the draft', file: thm, text: 'get kept() { return this.editing?.before ?? this.themes; }', with: 'get kept() { return this.themes; }', suite: 'themes', check: 'edit: the name kept on Enter' },
    { name: 'editor cards drawn anew while editing', file: thm, text: 'const redraw = !same(next.presets, this._themes?.presets) && !this.editing;', with: 'const redraw = !same(next.presets, this._themes?.presets);', suite: 'themes', check: 'edit: its card stays as it was' },
    { name: 'editor cards not drawn at Save', file: thm, text: 'else this.draw();', with: 'else {}', suite: 'themes', check: 'edit: Save closes it, the card drawn as saved' },
    { name: 'editor colour not taken', file: thm, text: 'if (e instanceof CustomEvent && this.editing && e.detail?.value) this.editChosen({ [k]: e.detail.value });', with: '', suite: 'themes', check: "edit: a hex typed is the theme's at once" },
    { name: "editor fields' events heard", file: thm, text: "for (const type of ['input', 'change']) d.addEventListener(type, e => e.stopPropagation());", with: '', suite: 'themes', check: "edit: its fields' own input and change" },
    { name: 'editor dialog not kept up', file: thm, text: 'if (this.editing) this.fill();', with: '', suite: 'themes', check: "edit: Reset to original and the accent's reset arrow" },
    { name: 'editor arrows with no default', file: thm, text: "if (shipped) c.setAttribute('default', shipped[k]); else c.removeAttribute('default');", with: "c.removeAttribute('default');", suite: 'themes', check: "edit: Reset to original and the accent's reset arrow" },
    { name: 'editor name not kept on Enter', file: thm, text: "field.addEventListener('confirm', () => this.keepName());", with: '', suite: 'themes', check: 'edit: the name kept on Enter' },
    { name: 'editor name not kept on leaving', file: thm, text: "field.querySelector('input').addEventListener('blur', () => this.keepName());", with: '', suite: 'themes', check: 'edit: a name emptied is not kept' },
    { name: 'editor empty name kept', file: thm, text: 'if (name && name !== p.name) this.editChosen({ name });', with: 'if (name !== p.name) this.editChosen({ name });', suite: 'themes', check: 'edit: a name emptied is not kept' },
    { name: 'editor name dropped at Done', file: thm, text: 'if (!cancelled) this.keepName();', with: '', suite: 'themes', check: 'edit: Save pressed with focus in the name field' },
    { name: 'editor edit said nothing', file: thm, text: 'if (was && now && !same(was, now)) message(', with: 'if (false) message(', suite: 'themes', check: 'edit: Save closes it' },
    { name: 'editor edit said under its new name', file: thm, text: 'message(`${was.name} changed`', with: 'message(`${now.name} changed`', suite: 'themes', check: 'edit: Save closes it' },
    { name: 'editor edit said unchanged', file: thm, text: 'if (was && now && !same(was, now)) message(', with: 'if (was && now) message(', suite: 'themes', check: 'edit: Save with nothing changed says nothing' },
    { name: 'editor focus lost on drawing', file: thm, text: "if (had) this.group.querySelector(onMore ?", with: "if (false) this.group.querySelector(onMore ?", suite: 'themes', check: 'edit: focus back where the menu was opened from' },
    { name: 'editor focus on the card on drawing', file: thm, text: "this.group.querySelector(onMore ? '.hk-themes-more", with: "this.group.querySelector(false ? '.hk-themes-more", suite: 'themes', check: 'edit: focus back where the menu was opened from' },
    { name: 'editor dialog reset does nothing', file: thm, text: "if (act === 'reset') { const s = this.themes; this.change(resetToShipped(s, this.editing.id)); }", with: '', suite: 'themes', check: 'edit: Reset to original puts it back as it shipped' },
    { name: 'editor arrows on one of its own', file: thm, text: 'arrow.hidden = !shipped;', with: '', suite: 'themes', check: "edit: on one's own theme no reset arrows" },
    { name: 'editor dialog reset on one of its own', file: thm, text: 'reset.hidden = !shipped;', with: '', suite: 'themes', check: "edit: on one's own theme no reset arrows" },
    { name: 'editor new theme as an edit', file: thm, text: "this.newCard.addEventListener('click', () => this.edit(true));", with: "this.newCard.addEventListener('click', () => this.edit(false));", suite: 'themes', check: 'new theme: one made after the others' },
    { name: 'editor new theme titled Edit', file: thm, text: "fresh ? 'New theme' : 'Edit theme'", with: "'Edit theme'", suite: 'themes', check: 'new theme: the dialog on it' },
    { name: 'editor new theme name not selected', file: thm, text: "if (fresh) this.dialog.querySelector('hk-field input').select();", with: '', suite: 'themes', check: 'new theme: the dialog on it' },
    { name: 'editor draft kept on Cancel', file: thm, text: 'if (cancelled && !same(o.before, this.themes)) this.change(o.before);', with: 'if (false) this.change(o.before);', suite: 'themes', check: 'edit: Esc after a change puts the colours back' },
    { name: 'editor Esc as Save', file: thm, text: 'this.finish(true, false);', with: 'this.finish(false, false);', suite: 'themes', check: 'edit: Esc after a change puts the colours back' },
    { name: 'editor new theme card first', file: thm, text: 'this.replaceChildren(this.group, this.newCard, this.menu, this.dialog);', with: 'this.replaceChildren(this.newCard, this.group, this.menu, this.dialog);', suite: 'themes', check: 'new theme: its card drawn, on' },
    // The cards moved in their grid (order.js across, H8; suite themes).
    { name: 'grid none, all a list', file: ord, text: 'return n < 0 ? boxes.length : n;', with: 'return 1;', suite: 'themes', check: 'moved: Shift+→ moves the card a place on' },
    { name: 'grid one line', file: ord, text: 'const level = (a, b) => Math.abs(a.top - b.top) <= 1;', with: 'const level = () => true;', suite: 'themes', check: 'moved: Shift+↓ moves it a line down' },
    { name: 'grid right moves back', file: ord, text: "if (key === 'ArrowRight') return from + 1;", with: "if (key === 'ArrowRight') return from - 1;", suite: 'themes', check: 'moved: Shift+→ moves the card a place on' },
    { name: 'grid down a place', file: ord, text: '? Math.min(from + across, n - 1) : n;', with: '? Math.min(from + 1, n - 1) : n;', suite: 'themes', check: 'moved: Shift+↓ moves it a line down' },
    { name: 'grid down over none stays', file: ord, text: '? Math.min(from + across, n - 1) : n;', with: '? from + across : n;', suite: 'themes', check: 'moved: Shift+↓ over no place below' },
    { name: 'grid said at the top', file: ord, text: "(grid ? 'Moved to the start' : 'Moved to the top')", with: "'Moved to the top'", suite: 'themes', check: 'moved: at the start, said so' },
    { name: 'grid dragged up and down only', file: ord, text: 'if (grid) return followInGrid();', with: '', suite: 'themes', check: 'moved: it follows the pointer every way' },
    { name: 'grid lifted by down alone', file: ord, text: 'Math.max(grid ? Math.abs(x - startX) : 0, Math.abs(y - startY))', with: 'Math.abs(y - startY)', suite: 'themes', check: 'moved: past 4 across it lifts' },
    { name: 'grid pointer across unread', file: ord, text: 'x = ev.clientX;', with: '', suite: 'themes', check: 'moved: past 4 across it lifts' },
    { name: 'grid no room made', file: ord, text: "s.row.style.translate = j === i ? '' :", with: "s.row.style.translate = true ? '' :", suite: 'themes', check: 'moved: the cards between make room' },
    { name: 'grid lands where it was', file: ord, text: 'to = slots.reduce((best, s, i) => (far(s) < far(slots[best]) ? i : best), from);', with: 'to = from;', suite: 'themes', check: 'moved: the cards between make room' },
    { name: 'grid order not taken', file: thm, text: 'this.change(orderPresets(this.themes, e.detail.value));', with: '', suite: 'themes', check: 'moved: Shift+→ moves the card a place on' },
    { name: "grid handle's change heard", file: thm, text: 'e.stopPropagation();', with: '', suite: 'themes', check: 'moved: Shift+→ moves the card a place on' },
    { name: 'grid no handle', file: thm, text: 'card.append(handle);', with: '', suite: 'themes', check: 'moved: each card holds its handle' },
    { name: 'grid handle drawn', file: thm, text: "handle.setAttribute('grip', 'row');", with: '', suite: 'themes', check: 'moved: each card holds its handle' },
    { name: 'grid handle unnamed', file: thm, text: "handle.setAttribute('name', p.name);", with: '', suite: 'themes', check: 'moved: each card holds its handle' },
    { name: 'grid handle keyless', file: thm, text: "handle.setAttribute('value', p.id);", with: '', suite: 'themes', check: 'moved: Shift+→ moves the card a place on' },
    { name: 'grid lifted on the raised surface', file: css, text: 'html.hk-ordering .hk-themes-card.hk-lifted.hk-lifted { background: none; }', with: '', suite: 'themes', check: 'moved: past 4 across it lifts' },
    { name: 'grid lifted square', file: css, text: '.hk-themes-card { position: relative; min-width: 0; border-radius: var(--radius); }', with: '.hk-themes-card { position: relative; min-width: 0; }', suite: 'themes', check: 'moved: past 4 across it lifts' },
    { name: 'a colour under Settings', file: css, text: '.hk-settings-section { display: flex;', with: '.hk-settings-section { color: var(--text-muted); display: flex;', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    // A status picker on a cover (H5, item 10).
    { name: 'chip on the right', file: css, text: '.hk-corner.hk-start { right: auto; left: var(--space-2); }', with: '', suite: lo, check: 'status on the cover: a chip at the top left' },
    { name: 'chip a pill', file: css, text: 'gap: 3px; height: 22px; padding: 0 5px 0 7px;', with: 'gap: 3px; padding: 0 5px 0 7px;', suite: lo, check: 'status on the cover: a chip at the top left' },
    { name: 'chip tinted', file: css, text: 'padding: 0 5px 0 7px; background: var(--hk-swatch, var(--text-muted)); color: var(--on-accent);', with: 'padding: 0 5px 0 7px; color: var(--on-accent);', suite: lo, check: 'status on the cover: a chip at the top left' },
    { name: 'chip in its hue', file: css, text: 'padding: 0 5px 0 7px; background: var(--hk-swatch, var(--text-muted)); color: var(--on-accent);', with: 'padding: 0 5px 0 7px; background: var(--hk-swatch, var(--text-muted));', suite: lo, check: 'status on the cover: a chip at the top left' },
    { name: 'chip with a dot', file: css, text: '.hk-cover > hk-status.hk-corner > .hk-status-pill > .hk-swatch { display: none; }', with: '', suite: lo, check: 'status on the cover: a chip at the top left' },
    { name: 'bookmark always seen', file: css, text: '.hk-cover > hk-status.hk-corner:is([value=""], :not([value])) { opacity: 0; transition: opacity var(--motion); }', with: '', suite: lo, check: 'status on the cover, none yet: + Bookmark' },
    { name: 'bookmark never seen', file: css, text: '.hk-cover-card:is(:hover, :has(:focus-visible)) hk-status.hk-corner, .hk-cover > hk-status.hk-corner[data-hk-open] { opacity: 1; }', with: '', suite: lo, check: 'status on the cover, none yet: + Bookmark' },
    { name: 'bookmark not on focus', file: css, text: '.hk-cover-card:is(:hover, :has(:focus-visible)) hk-status.hk-corner,', with: '.hk-cover-card:hover hk-status.hk-corner,', suite: lo, check: 'status on the cover, none yet: + Bookmark' },
    { name: 'bookmark gone with its menu open', file: css, text: ', .hk-cover > hk-status.hk-corner[data-hk-open] { opacity: 1; }', with: ' { opacity: 1; }', suite: lo, check: 'status on the cover, none yet: its menu' },
    { name: 'bookmark grey', file: css, text: '.hk-cover > hk-status.hk-corner:is([value=""], :not([value])) > .hk-status-pill { background: rgb(0 0 0 / 0.6); color: #fff; }', with: '', suite: lo, check: 'status on the cover, none yet: + Bookmark' },
    { name: 'bookmark no plus', file: lay, text: "if (unset && !add) words.insertAdjacentHTML(", with: "if (false) words.insertAdjacentHTML(", suite: lo, check: 'status on the cover, none yet: + Bookmark' },
    { name: 'plus kept after a pick', file: lay, text: 'else if (!unset && add) add.remove();', with: '', suite: lo, check: 'status on the cover: a status picked' },
    { name: 'no Bookmark as', file: lay, text: "const bare = Boolean(picker && !picker.value), words = bare ? picker.getAttribute('heading') : null;", with: 'const bare = Boolean(picker && !picker.value), words = null;', suite: lo, check: 'status on the cover, none yet: its menu' },
    { name: 'menu head margined', file: css, text: '.hk-menu-head { margin: 0; padding: 6px 10px 2px;', with: '.hk-menu-head { padding: 6px 10px 2px;', suite: lo, check: 'status on the cover, none yet: Bookmark as no margin' },
    { name: 'heading kept', file: lay, text: '    } else head?.remove();', with: '    }', suite: lo, check: 'status on the cover, none yet: its menu' },
    { name: 'remove with no status', file: lay, text: 'item.hidden = bare;', with: 'item.hidden = false;', suite: lo, check: 'status on the cover, none yet: its menu' },
    { name: 'remove hidden for good', file: lay, text: 'item.hidden = bare;', with: 'item.hidden ||= bare;', suite: lo, check: 'status on the cover, none yet: its menu' },
    { name: 'hairline over nothing', file: lay, text: 'hr.hidden = bare && under.length > 0 && under.every(e => e.hidden);', with: 'hr.hidden = false;', suite: lo, check: 'status on the cover, none yet: its menu' },
    { name: 'arrow reaches hidden', file: lay, text: 'get stops() { return this.items.filter(b => !b.hidden).flatMap(', with: 'get stops() { return this.items.flatMap(', suite: lo, check: 'status on the cover, none yet: its menu' },
    { name: 'letter reaches hidden', file: lay, text: '.find(b => shown(b) && words(b).startsWith(k));', with: '.find(b => words(b).startsWith(k));', suite: lo, check: 'status on the cover, none yet: its menu' },
    { name: 'track kept', file: cols, text: "set('--hk-columns-shown', shown.map(i =>", with: "set('--hk-columns-shown', tracks.map((_, i) => i).map(i =>", suite: lo, check: 'narrowing, updated first' },
    { name: 'a cut title hides a column', file: cols, text: 'if (total(least, floor) <= room) {', with: 'if (false) {', suite: lo, check: 'narrowing, updated first' },
    { name: 'gap not counted', file: cols, text: 'const total = (gap, titleWidth) => floors + titleWidth + (shown.length - 1) * gap;', with: 'const total = (gap, titleWidth) => floors + titleWidth;', suite: lo, check: 'narrowing, updated first' },
    { name: 'columns give way before the title', file: cols, text: 'return write(mostGap, `minmax(${wide[0]}px, 1fr)`, false);', with: 'return write(mostGap, `minmax(${wide[0]}px, 1fr)`, true);', suite: lo, check: 'narrowing, updated first' },
    { name: 'gap never narrows for the floor', file: cols, text: 'if (titleRoom(mostGap) < floor) gap = gapWhere(', with: 'if (false) gap = gapWhere(', suite: lo, check: 'narrowing, updated first, 24 apart' },
    { name: 'gap never narrows for a title', file: cols, text: 'if (whole >= 0) {', with: 'if (false) {', suite: lo, check: 'narrowing: a shorter title cut at 24' },
    { name: 'gap narrows for a title no gap brings whole', file: cols, text: 'let gap = mostGap, titleLeast = floor;', with: 'let gap = least, titleLeast = floor;', suite: lo, check: 'narrowing: a title no gap brings whole' },
    { name: 'only the longest title brought whole', file: cols, text: 'const whole = wide.findIndex((w, i) => w > titleRoom(mostGap) && close[i] <= titleRoom(least));', with: 'const whole = close[0] <= titleRoom(least) ? 0 : -1;', suite: lo, check: 'narrowing: a shorter title cut at 24' },
    { name: 'titles not longest first', file: cols, text: 'return [...widths].sort((a, b) => b - a);', with: 'return [...widths];', suite: lo, check: 'narrowing, updated first' },
    { name: 'gap not back after a hide', file: cols, text: 'if (total(mostGap, wide[0]) <= room) return write(mostGap,', with: 'if (total(mostGap, wide[0]) <= room) return write(n ? least : mostGap,', suite: lo, check: 'narrowing, updated first, 24 apart' },
    { name: 'title margin not counted', file: cols, text: 'return words.map(w => w + parseFloat(c.marginLeft) + parseFloat(c.marginRight));', with: 'return words;', suite: lo, check: 'narrowing, updated first' },
    { name: 'title floor 150', file: cols, text: "const floorWritten = parseFloat(ls.getPropertyValue('--hk-title-floor')) || 200;", with: "const floorWritten = parseFloat(ls.getPropertyValue('--hk-title-floor')) || 150;", suite: lo, check: 'narrowing, updated first' },
    { name: 'first row measured alone', file: cols, text: "for (const row of list.querySelectorAll('.hk-row')) {", with: "for (const row of [list.querySelector('.hk-row')]) {", suite: lo, check: 'narrowing, updated first' },
    { name: 'cut words measured as shown', file: cols, text: 'end = range.getBoundingClientRect().right;', with: 'end = Math.min(range.getBoundingClientRect().right, n.parentElement.getBoundingClientRect().right);', suite: lo, check: 'fonts loaded' },
    { name: 'rows written unseen', file: cols, text: "for (const list of touched) fitColumns(list, 'written');", with: '', suite: lo, check: 'hide: a list whose rows come' },
    { name: 'rows written not measured', file: cols, text: "for (const list of touched) fitColumns(list, 'written');", with: 'for (const list of touched) fitColumns(list);', suite: lo, check: 'hide: a list whose rows come' },
    { name: 'fonts not heard', file: cols, text: "document.fonts?.addEventListener('loadingdone', remeasure);", with: '', suite: lo, check: 'fonts loaded' },
    { name: 'second rank shown', file: css, text: ':is([data-hk-hiding~="1"] [data-hk-hide="1"], [data-hk-hiding~="2"] [data-hk-hide="2"], ', with: ':is([data-hk-hiding~="1"] [data-hk-hide="1"], ', suite: lo, check: 'narrowing, updated first' },
    { name: 'tick box keeps the written gap', file: css, text: 'margin-left: calc(var(--hk-tick-to-picture, 20px) - var(--hk-gap));', with: 'margin-left: calc(var(--hk-tick-to-picture, 20px) - var(--hk-column-gap, var(--space-3)));', suite: 'list', check: 'columns: with the gap narrowed' },
    { name: 'columns shown come down', file: css, text: ' --hk-columns-shown: initial;', with: '', suite: lo, check: "sub-rows: the outer list's columns shown" },
    { name: 'gap shown comes down', file: css, text: ' --hk-gap-shown: initial;', with: '', suite: lo, check: 'sub-rows: their list keeps its own gap' },
    { name: 'figures never faint', file: css, text: '.hk-row .hk-figures:not(.hk-faint, .hk-ink) { color: var(--text-muted); }', with: '.hk-row .hk-figures:not(.hk-ink) { color: var(--text-muted); }', suite: lo, check: "a row's figures may be faint" },
    { name: 'figures never in ink', file: css, text: '.hk-row .hk-figures:not(.hk-faint, .hk-ink) { color: var(--text-muted); }', with: '.hk-row .hk-figures:not(.hk-faint) { color: var(--text-muted); }', suite: lo, check: "a row's figures may be in full ink" },
    { name: 'ink under the secondary', file: css, text: '.hk-ink { color: var(--text); }', with: ':where(.hk-ink) { color: var(--text); }', suite: lo, check: "a row's figures may be in full ink" },
    { name: 'head top comes down', file: css, text: ' --hk-head-top: 0px;', with: '', suite: lo, check: "sub-rows: the outer list's head row's place" },
    { name: 'box does not fade', file: css, text: ':is(.hk-row, .hk-row-group, .hk-card, .hk-cover-card, .hk-answer):not(.hk-waiting) { opacity: 0.5; }', with: ':is(.hk-row, .hk-card, .hk-cover-card, .hk-answer):not(.hk-waiting) { opacity: 0.5; }', suite: lo, check: 'sub-rows: a row with its box fades' },
    // The box's scrollbar and wheel.
    { name: 'scrollbar not drawn', file: bars, text: 'const read = () => this.draw();', with: 'const read = () => {};', suite: lo, check: "sub-rows: once opened, the box's scrollbar" },
    // History (12-06): no layer takes an entry; the mouse's back button and Alt+← close the topmost; a step arrived at closes every layer.
    // Fields one under another in a dialog (Manhwara's Asura login): the reason's room alone between
    // them, 23 from box to caption; what follows a field keeps the body's gap.
    { name: 'stacked fields take the dialog gap', file: css, text: '.hk-dialog-body > hk-field + hk-field { margin-top: calc(-1 * var(--space-4)); }', with: '', suite: 'layers', check: "dialog: a field under a field, the reason's room alone between them" },
    { name: 'stacked fields rule on whatever follows', file: css, text: '.hk-dialog-body > hk-field + hk-field { margin-top:', with: '.hk-dialog-body > hk-field + * { margin-top:', suite: 'layers', check: "dialog: what follows a field keeps the dialog's gap" },
    { name: 'stacked fields a gap short', file: css, text: '.hk-dialog-body > hk-field + hk-field { margin-top: calc(-1 * var(--space-4)); }', with: '.hk-dialog-body > hk-field + hk-field { margin-top: calc(-1 * var(--space-2)); }', suite: 'layers', check: "dialog: a field under a field, the reason's room alone between them" },
    // A password's eye (H8; Manhwara's Asura login): 4 in at its box's end, the box keeping room,
    // what follows 8 after the box; a press shows and hides, the caret kept, its name and icon
    // following, said aloud; hidden again as its form is sent or its dialog closes.
    { name: 'password eye never put', file: ctl, text: "if (this.input.type === 'password') this.addEye();", with: '', suite: 'controls', check: "field: a password's eye at the end inside its box" },
    { name: 'password eye room not kept', file: css, text: 'hk-field input:has(+ .hk-field-eye) { padding-inline-end: calc(var(--icon-button-small) + 8px); }', with: '', suite: 'controls', check: "field: a password's eye at the end inside its box" },
    { name: 'password eye outside its box', file: css, text: 'hk-field .hk-field-eye { position: relative; margin-inline: calc(-1 * (var(--icon-button-small) + 4px + var(--space-2))) 4px; }', with: 'hk-field .hk-field-eye { position: relative; }', suite: 'controls', check: "field: a password's eye at the end inside its box" },
    { name: 'password eye crowds what follows', file: css, text: 'var(--space-2))) 4px; }', with: 'var(--space-2))) 0px; }', suite: 'controls', check: "field: a password's eye at the end inside its box" },
    { name: 'password heard line takes a row', file: css, text: '.hk-field-said { position: absolute;', with: '.hk-field-said { position: static;', suite: 'controls', check: "field: a password's eye at the end inside its box" },
    { name: 'password eye takes the caret', file: ctl, text: "eye.addEventListener('mousedown', e => { if (document.activeElement === this.input) e.preventDefault(); });", with: '', suite: 'controls', check: 'field: the eye pressed shows the password' },
    { name: 'password eye a submit button', file: ctl, text: "eye.type = 'button';", with: '', suite: 'controls', check: 'field: the eye pressed shows the password' },
    { name: 'password eye name kept', file: ctl, text: "eye.setAttribute('aria-label', shown ? 'Hide password' : 'Show password');", with: "eye.setAttribute('aria-label', 'Show password');", suite: 'controls', check: 'field: the eye pressed shows the password' },
    { name: 'password eye icon kept', file: ctl, text: "eye.innerHTML = iconSvg(shown ? 'hide-password' : 'show-password');", with: "eye.innerHTML = iconSvg('show-password');", suite: 'controls', check: 'field: the eye pressed shows the password' },
    { name: 'password eye said nowhere', file: ctl, text: "heard.textContent = shown ? 'Password shown' : 'Password hidden';", with: '', suite: 'controls', check: 'field: the eye pressed shows the password' },
    { name: 'password shown through its sending', file: ctl, text: "this.input.form?.addEventListener('submit', hide);", with: '', suite: 'controls', check: 'field: its form sent, the password hidden again' },
    { name: 'password shown after its dialog', file: ctl, text: "this.closest('dialog')?.addEventListener('close', hide);", with: '', suite: 'controls', check: 'field: its dialog closed, the password hidden again' },
    // A menu or panel keeps the width it opened at while open, and takes its words' anew opened again (H8, *Stillness*).
    { name: 'menu width not held open', file: lay, text: "this.style.minWidth = `${this.getBoundingClientRect().width}px`;", with: '', suite: 'layers', check: 'facet menu: a count shortened while open' },
    { name: 'menu width held past its close', file: lay, text: "this.style.minWidth = '';", with: '', suite: 'layers', check: 'facet menu: a count shortened while open' },
    { name: 'a menu taking a history entry', file: lay, text: "el.setAttribute('popover', 'manual'); el.showPopover(); }", with: "el.setAttribute('popover', 'manual'); el.showPopover(); history.pushState(history.state, ''); }", suite: 'layers', check: 'menu: opened, it takes no history entry' },
    { name: 'a dialog taking a history entry', file: lay, text: "if (kind === 'dialog') { el.showModal(); pastTheHead(el); caretAtEnd(el); }", with: "if (kind === 'dialog') { el.showModal(); pastTheHead(el); caretAtEnd(el); history.pushState(history.state, ''); }", suite: 'layers', check: 'dialog: opened, it takes no history entry' },
    { name: "a dialog's entry left at a reload", file: lay, text: "if (kind === 'dialog') { el.showModal(); pastTheHead(el); caretAtEnd(el); }", with: "if (kind === 'dialog') { el.showModal(); pastTheHead(el); caretAtEnd(el); history.pushState(history.state, ''); }", suite: 'layers', check: 'dialog: a reload with it open' },
    { name: 'a dialog closed leaving a step behind', file: lay, text: "if (layer.kind === 'dialog') layer.el.close(); else if", with: "if (layer.kind === 'dialog') { layer.el.close(); history.pushState(history.state, ''); history.back(); } else if", suite: 'layers', check: 'dialog: closed, it leaves no step behind' },
    { name: 'a dialog closed taking the address back', file: lay, text: "if (layer.kind === 'dialog') layer.el.close(); else if", with: "if (layer.kind === 'dialog') { layer.el.close(); history.replaceState(history.state, '', location.pathname + location.search); } else if", suite: 'layers', check: 'dialog: an address written while it is open' },
    { name: 'a step arrived at leaving the layers open', file: lay, text: "addEventListener('popstate', () => { if (stack.length) close(stack[0].el, 'away', { focus: false }); }, true);", with: '', suite: 'layers', check: 'stack: Back to the step before closes every layer' },
    { name: 'a step arrived at closing the topmost alone', file: lay, text: "if (stack.length) close(stack[0].el, 'away', { focus: false });", with: "if (stack.length) close(stack.at(-1).el, 'away', { focus: false });", suite: 'layers', check: 'stack: Back to the step before closes every layer' },
    { name: 'focus put back on a screen left', file: lay, text: "close(stack[0].el, 'away', { focus: false });", with: "close(stack[0].el, 'away');", suite: 'layers', check: 'stack: a screen left by Back gets no focus put back' },
    { name: "a dialog's own focus kept on a screen left", file: lay, text: "if (!focus) { if (layer.kind === 'dialog' && focusIn === layer.opener) focusIn.blur(); }", with: "if (!focus) { }", suite: 'layers', check: 'stack: a screen left by Back gets no focus put back' },
    { name: 'a step arrived at said as Back', file: lay, text: "close(stack[0].el, 'away', { focus: false });", with: "close(stack[0].el, 'back', { focus: false });", suite: 'layers', check: 'stack: a screen left by Back gets no focus put back' },
    { name: 'a menu left open at Forward', file: lay, text: "addEventListener('popstate', () => { if (stack.length) close(stack[0].el, 'away', { focus: false }); }, true);", with: "addEventListener('popstate', () => { if (stack[0]?.kind === 'dialog') close(stack[0].el, 'away', { focus: false }); }, true);", suite: 'layers', check: 'stack: Forward to the next step closes a menu open' },
    { name: 'a dialog left to the browser by the back button', file: lay, text: "if (!top || !e.cancelable) return;", with: "if (!top || top.kind === 'dialog' || !e.cancelable) return;", suite: 'layers', check: "dialog: the mouse's back button closes it" },
    { name: 'the back button pressed as a click outside', file: lay, text: 'if (!top || e.button > 2 || inside(', with: 'if (!top || inside(', suite: 'layers', check: "menu: the mouse's back button closes it" },
    { name: 'the back button closing nothing', file: lay, text: "addEventListener('pointerup', e => { if (e.button === 3) backOnLayer(e); }, true);", with: '', suite: 'layers', check: "menu: the mouse's back button closes it" },
    { name: "the back button's Back let through", file: lay, text: "e.preventDefault(); close(top.el, 'back');", with: "close(top.el, 'back');", suite: 'layers', check: "menu: the mouse's back button closes it" },
    { name: 'Alt+← left to the browser', file: lay, text: ": e.key === 'ArrowLeft' && e.altKey", with: ': false && e.altKey', suite: 'layers', check: 'menu: Alt+← closes it too' },
    { name: 'Option+← taken on a Mac', file: lay, text: "const onMac = () => /mac/i.test(navigator.userAgentData?.platform || navigator.platform || '');", with: 'const onMac = () => false;', suite: 'layers', check: 'dialog on a Mac:' },
    { name: '⌘← taken in a field on a Mac', file: lay, text: "(e.key === 'ArrowLeft' && !typing(e.target))", with: "e.key === 'ArrowLeft'", suite: 'layers', check: 'dialog on a Mac:' },
    { name: '⌘[ left to the browser on a Mac', file: lay, text: "e.code === 'BracketLeft' || ", with: '', suite: 'layers', check: 'dialog on a Mac:' },
    { name: 'scrollbar drawn from a box not drawn', file: bars, text: "if (!el || (!this.hasAttribute('page') && !el.getClientRects().length)) return;", with: 'if (!el) return;', suite: 'layers', check: 'scrollbar: a box hidden and shown again' },
    { name: 'scrollbar drawn at each change', file: bars, text: 'this.due ||= requestAnimationFrame(read);', with: 'read();', suite: 'layers', check: "scrollbar: a frame's changes share one draw" },
    { name: 'scrollbar a frame behind its lines', file: bars, text: 'if (n instanceof Element && n.parentElement === box) sizes.observe(n);', with: ';', suite: 'layers', check: 'scrollbar: lines written inside a frame' },
    { name: 'scrollbar hold never said', file: bars, text: '        say(true);', with: '', suite: 'layers', check: 'scrollbar: hold said' },
    { name: 'scrollbar let go unsaid', file: bars, text: 'letGo(); say(false);', with: 'letGo();', suite: 'layers', check: 'scrollbar: hold said' },
    { name: 'scrollbar held past a cancelled press', file: bars, text: "for (const type of ['pointerup', 'pointercancel']) addEventListener(type, end);", with: "addEventListener('pointerup', end);", suite: 'layers', check: 'scrollbar: a press taken from the hand' },
    { name: 'scrollbar hidden written again', file: bars, text: 'if (this.hidden !== (m.size >= 1)) this.hidden = m.size >= 1;', with: 'this.hidden = m.size >= 1;', suite: 'layers', check: 'scrollbar: a box hidden and shown again' },
    { name: 'scrollbar arrows before its first measure', file: bars, text: "if (this.hasAttribute('page')) document.documentElement.classList.add('hk-own-scroll');", with: "this.toggleAttribute('arrows', !this.hasAttribute('no-arrows')); if (this.hasAttribute('page')) document.documentElement.classList.add('hk-own-scroll');", suite: 'layers', check: 'scrollbar: no arrows before its first measure' },
    { name: 'scrollbar arrows never given', file: bars, text: "this.toggleAttribute('arrows', !this.hasAttribute('no-arrows'));", with: '', suite: 'layers', check: 'scrollbar: measured, it has its arrows' },
    { name: 'scrollbar no-arrows not heard', file: bars, text: "this.toggleAttribute('arrows', !this.hasAttribute('no-arrows'));", with: "this.toggleAttribute('arrows', true);", suite: 'layers', check: 'scrollbar: measured, it has its arrows' },
    { name: 'wheel the browser\'s', file: bars, text: "if (!page) el.addEventListener('wheel', wheel, { passive: false });", with: '', suite: lo, check: 'sub-rows: the wheel moves the box' },
    { name: 'wheel stops at the end', file: bars, text: 'if (!this.glide && (dir > 0 ? el.scrollTop >= max - 0.5 : el.scrollTop <= 0.5)) return;', with: '', suite: lo, check: "sub-rows: from the box's end" },
    { name: 'wheel glides on an uncancelable turn', file: bars, text: 'if (!e.cancelable || !rows.length', with: 'if (!rows.length', suite: 'list', check: "wheel: a turn the browser will not let be stopped is the browser's" },
    { name: 'glide steps back first', file: bars, text: 'const dt = Math.max(0, Math.min(0.05, (now - g.last) / 1000));', with: 'const dt = Math.min(0.05, (now - g.last) / 1000);', suite: 'list', check: 'wheel: it glides there, never a step back' },
    { name: "a group's pick-all picks all", file: picks, text: 'const these = this.keysIn(this.scopeOf(box));', with: 'const these = this.keys;', suite: 'list', check: "groups: a group's pick-all picks its rows alone" },
    { name: "a group's box reads the whole list", file: picks, text: 'const scope = this.scopeOf(all), these = scope === this ? keys : this.keysIn(scope);', with: 'const scope = this, these = keys;', suite: 'list', check: "groups: a group's pick-all picks its rows alone" },
    { name: 'the bar never fades in', file: css, text: '@starting-style { hk-selection-bar { opacity: 0; translate: 0 8px; } }', with: 'hk-selection-bar { opacity: 0; }', suite: 'list', check: "groups: a group's pick-all picks its rows alone" },
    { name: 'wheel turn not stopped', file: bars, text: "if (!this.glide && (dir > 0 ? el.scrollTop >= max - 0.5 : el.scrollTop <= 0.5)) return;", with: "if (!this.glide && (dir > 0 ? el.scrollTop >= max - 0.5 : el.scrollTop <= 0.5)) return; else return this.glideTo(el.scrollTop + px);", suite: 'list', check: "wheel: the owner's recorded turns, replayed" },
    { name: 'glide never gives way', file: bars, text: 'if (Math.abs(el.scrollTop - g.set) > 1.5) { this.glide = null; return; }', with: '', suite: 'list', check: 'wheel: its glide gives way' },
    // A side region's bar, seen only while in use (H9, item 19).
    { name: 'side bar always seen', file: css, text: 'hk-scrollbar[side] { opacity: 0; transition', with: 'hk-scrollbar[side] { transition', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar never seen', file: css, text: 'hk-scrollbar[side][data-hk-in-use] { opacity: 1; }', with: '', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'every bar unseen at rest', file: css, text: 'hk-scrollbar[side] { opacity: 0;', with: 'hk-scrollbar { opacity: 0;', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side not heard', file: bars, text: "const offSide = !page && this.hasAttribute('side') ? this.watchUse(el) : null;", with: 'const offSide = null;', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar blind to the pointer coming', file: bars, text: "on(region, 'pointerenter', () => this.use('region', true));", with: '', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar blind to the pointer going', file: bars, text: "on(region, 'pointerleave', () => this.use('region', false));", with: '', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar blind to the pointer on it', file: bars, text: "on(this, 'pointerenter', () => this.use('bar', true));", with: '', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar blind to the focus', file: bars, text: "on(region, 'focusin', () => this.use('focus', true));", with: '', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar kept by focus gone', file: bars, text: "this.use('focus', region.contains(e.relatedTarget))", with: "this.use('focus', true)", suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar blind to a scroll', file: bars, text: "on(el, 'scroll', () => { this.use('moved', true);", with: "on(el, 'scroll', () => {", suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar kept after a scroll', file: bars, text: "quiet = setTimeout(() => this.use('moved', false), movedFor);", with: 'quiet = 0;', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar gone as it scrolls', file: bars, text: 'const movedFor = 800;', with: 'const movedFor = 0;', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar blind to the hand', file: bars, text: "this.use('held', true);", with: '', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: 'side bar kept by a hand let go', file: bars, text: "say(false); this.use('held', false); };", with: 'say(false); };', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    { name: "side bar's region its parent for another", file: bars, text: "const region = this.hasAttribute('for') ? el : this.parentElement", with: 'const region = this.parentElement', suite: 'layers', check: "scrollbar: a side region's bar seen only while in use" },
    // Many rows ticked at once start no row's fade (H8).
    { name: 'many at once never marked', file: picks, text: 'if (turned.length > 1) this.atOnce();', with: '', suite: 'list', check: "at once: all and none start no row's fade" },
    { name: 'one tick marked at once', file: picks, text: 'if (turned.length > 1) this.atOnce();', with: 'if (turned.length > 0) this.atOnce();', suite: 'list', check: 'at once: one row ticked fades as ever' },
    { name: 'pressed box loses its fade', file: css, text: '[data-hk-at-once] [data-pick] .hk-check:not(:focus) :is(.hk-tick, .hk-some) {', with: '[data-hk-at-once] [data-pick] .hk-check :is(.hk-tick, .hk-some), [data-hk-at-once] [data-pick] .hk-check {', suite: 'list', check: "at once: a Shift run starts no row's fade" },
    { name: 'at once rows keep their shade fade', file: css, text: '[data-hk-at-once] [data-pick], [data-hk-at-once]', with: '[data-hk-at-once]', suite: 'list', check: "at once: a Shift run starts no row's fade" },
    { name: 'Ctrl+A under Caps Lock picks nothing', file: picks, text: "if (e.key.toLowerCase() === 'a' && (e.ctrlKey", with: "if (e.key === 'a' && (e.ctrlKey", suite: 'list', check: 'keys: Ctrl+A under Caps Lock' },
    { name: 'at once never let go', file: picks, text: "this.atOnceFrame = requestAnimationFrame(() => this.removeAttribute('data-hk-at-once'));", with: '', suite: 'list', check: 'at once: let go once drawn' },
    // The shapes it is used in.
    { name: 'no empty cell for a row with nothing to open', file: recipe, text: `aria-label="Show its chapters" data-other-label="Hide its chapters"><svg class="hk-icon" data-icon="next"></svg></button>\` : '<span></span>');`, with: `aria-label="Show its chapters" data-other-label="Hide its chapters"><svg class="hk-icon" data-icon="next"></svg></button>\` : '');`, suite: lo, check: "sub-rows, the real queue: every row's title" },
    { name: 'no empty cell in the head row', file: recipe, text: "${opensRows(o, kind) ? '<span></span>' : ''}${first}", with: '${first}', suite: lo, check: "sub-rows, the search field in the head row: every row's title" },
    { name: 'group heading squeezed', file: css, text: '.hk-group-head:not(:has(> .hk-check)) { grid-template-columns: minmax(0, 1fr) auto; padding-left: 0; }', with: '', suite: lo, check: 'group heading without picking: its title' },
    { name: 'group heading where a row\'s content starts', file: css, text: 'grid-template-columns: minmax(0, 1fr) auto; padding-left: 0; }', with: 'grid-template-columns: minmax(0, 1fr) auto; }', suite: lo, check: 'group heading without picking: its title' },
    { name: 'section heading 16', file: css, text: '--type-heading: 18px;', with: '--type-heading: 16px;', suite: lo, check: 'group heading without picking: its title' },
    { name: 'card title the heading\'s size', file: css, text: 'font-size: 16px; font-weight: 650; line-height: 1.25;', with: 'font-size: var(--type-heading); font-weight: 650; line-height: 1.25;', suite: 'list', check: 'cards: the title 16 px' },
    { name: 'group tick box centred', file: css, text: '.hk-check.hk-on-heading { font-size: var(--type-heading); translate: 0 calc(10px - 0.5cap); }', with: '.hk-check.hk-on-heading { align-self: center; }', suite: 'list', check: 'alignment on the page' },
    { name: 'group tick box not beside a heading', file: 'kit/web/test/fixture.html', text: '<button class="hk-check hk-on-heading" role="checkbox" aria-checked="false" aria-label="Pick every new chapter"', with: '<button class="hk-check" role="checkbox" aria-checked="false" aria-label="Pick every new chapter"', suite: 'list', check: 'alignment on the page' },
    { name: 'stage group tick box not beside a heading', file: recipe, text: "tickBox(`Pick every series updated ${name.toLowerCase()}`, ' hk-on-heading')", with: "tickBox(`Pick every series updated ${name.toLowerCase()}`)", suite: lo, check: 'groups with picking' },
    { name: 'group head centred', file: css, text: 'align-items: baseline; align-content: center; column-gap: var(--space-3);', with: 'align-items: center; column-gap: var(--space-3);', suite: 'list', check: 'alignment on the page' },
    // The printed markup.
    { name: 'markup keeps an empty line', file: recipe, text: 'emptyLine(o)].filter(s => s.trim());', with: 'emptyLine(o)];', suite: 'configurator', check: 'head row none: the printed markup' },
    // A class kept whole in the printed markup (the side shows no code since the options were made clearer).
    { name: 'note breaks at a hyphen', file: 'kit/kit.html', text: '.kc-whole { white-space: nowrap; }', with: '', suite: 'configurator', check: 'markup: no word' },
    // The options made clearer (the owner, 2026-11-10): what each does, what it needs, what a pick put back.
    { name: 'says missing', file: 'kit/web/options.js', text: "says: 'How the owner sorts the list: in the header row, by a menu after the filters, or by a direction button alone.', ", with: '', suite: 'catalogue', check: 'says: every option' },
    { name: 'says unshown', file: 'kit/configurator/app.js', text: 'says = esc(saysTip(o, picked));', with: "says = '';", suite: 'configurator', check: 'side: each option says' },
    { name: 'markup not in the tooltip', file: 'kit/configurator/app.js', text: 'const how = o.onoff ? o.how :', with: "const how = o.onoff ? '' :", suite: 'configurator', check: 'side: each option says' },
    { name: 'unbuilt among the rest', file: 'kit/configurator/app.js', text: 'now = options.filter(o => isBuilt(o)), later = options.filter(o => !isBuilt(o));', with: 'now = options, later = [];', suite: 'configurator', check: 'side: each option says' },
    { name: 'groups out of order', file: 'kit/web/options.js', text: "group: 'Selecting rows', onoff: true, default: 'on'", with: "group: 'Rows', onoff: true, default: 'on'", suite: 'configurator', check: 'side: each option says' },
    { name: 'only the first need', file: 'kit/web/options.js', text: '.filter(([other, allowed]) => !allowed.includes(picked[other]))', with: '.filter(([other, allowed]) => !allowed.includes(picked[other])).slice(0, 1)', suite: 'configurator', check: 'needs: Sort button outlined' },
    { name: 'focus on what was set', file: 'kit/configurator/app.js', text: 'controlOf(wanted), [fix.dataset.fix]);', with: 'controlOf(fix.dataset.fix), [fix.dataset.fix]);', suite: 'configurator', check: 'needs: Sort button outlined' },
    { name: "a value's first way only", file: 'kit/configurator/app.js', text: 'data-tip="${esc(needsTip(part, sets))}"', with: 'data-tip="${esc(needsTip(part, sets.slice(0, 1)))}"', suite: 'configurator', check: "needs: a greyed value's tooltip" },
    { name: 'put back unsaid', file: 'kit/configurator/app.js', text: 'const back = changed ? putBack(state.part, before, picked, changed) : [];', with: 'const back = [];', suite: 'configurator', check: 'turned off:' },
    { name: 'undo restores one', file: 'kit/configurator/app.js', text: 'if (words) say(words, { undo: () => repick(before, focus) });', with: "if (words) say(words, { undo: () => repick(pickedOf(state.part, id => (id === 'picks' ? before[id] : state.picked[id])), focus) });", suite: 'configurator', check: 'turned off:' },
    { name: 'control moves under the pointer', file: 'kit/configurator/app.js', text: 'if (now && was !== undefined && side.contains(now)) side.scrollTop += now.getBoundingClientRect().top - was;', with: '', suite: 'configurator', check: 'turned off:' },
    // The frame (the kit.html rework, 11-27): opening a part, the parts column, the stage's width, the markup's lines.
    { name: 'link left out of sight', file: 'kit/configurator/app.js', text: '    showLink();', with: '', suite: 'configurator', check: 'frame at 1400' },
    { name: 'folded parts opened without their link', file: 'kit/configurator/app.js', text: 'if (open) showLink(); };', with: '};', suite: 'configurator', check: 'frame at 1000' },
    { name: 'clicked link moves', file: 'kit/configurator/app.js', text: 'if (link.top >= n.top && link.bottom <= bottom) return;', with: '', suite: 'configurator', check: 'frame: a link clicked in the navigation' },
    { name: 'full width named in the address', file: 'kit/configurator/app.js', text: 'state.w = w >= room() ? null : Math.max(narrowest, Math.round(w));', with: 'state.w = Math.max(narrowest, Math.round(Math.min(w, room())));', suite: 'configurator', check: 'frame: Full width from the menu' },
    { name: 'the stage\'s edge taken from the part', file: 'kit/configurator/app.js', text: "stage.style.width = w + edge() + 'px';", with: "stage.style.width = w + 'px';", suite: 'configurator', check: 'width: #list?w=440 draws the stage 440 wide' },
    { name: 'markup breaks words', file: 'kit/kit.html', text: 'white-space: pre-wrap; overflow-wrap: anywhere;', with: 'white-space: pre-wrap; word-break: break-all;', suite: 'configurator', check: 'markup: no word' },
    // The parts column (the rework): each group under its icon's heading, folded by a press and kept so.
    { name: 'a folded group kept for no one', file: 'kit/configurator/app.js', text: "const keepFolded = () => { try { localStorage.setItem(foldedKey, JSON.stringify([...folded])); } catch { /* kept for this visit only */ } };", with: 'const keepFolded = () => {};', suite: 'configurator', check: 'nav: a heading folds its group' },
    { name: 'the shown part\'s group unmarked', file: 'kit/configurator/app.js', text: "if (!open && id === shownGroup) { b.dataset.holdsShown = ''; b.dataset.tip = `It holds the part shown, ${state.part.name}`; }", with: 'if (false) {}', suite: 'configurator', check: 'nav: a heading folds its group' },
    { name: 'a folded group left folded for its part', file: 'kit/configurator/app.js', text: 'if (part === usingPage || !folded.delete(groupOf(part))) return;', with: 'return;', suite: 'configurator', check: 'nav: a heading folds its group' },
    // Its groups fold and open as a list's sub-rows do (folding.js), in the same time.
    { name: 'a parts group folded at once', file: 'kit/configurator/app.js', text: "(open ? unfold : fold)(s, s.querySelector(':scope > ul'));", with: '', suite: 'configurator', check: 'nav: a group folds as the sub-rows do' },
    { name: 'a parts group hidden folding', file: 'kit/kit.html', text: '.kc-group:not([data-folding]):has(', with: '.kc-group:has(', suite: 'configurator', check: 'nav: a group folds as the sub-rows do' },
    { name: 'a parts group gapped by its heading', file: 'kit/kit.html', text: '.kc-group-head { margin: 0; font: inherit; }', with: '.kc-group-head { margin: 0 0 var(--space-1); font: inherit; } .kc-nav .kc-group > ul { margin-top: 0 !important; }', suite: 'configurator', check: 'nav: a group folds as the sub-rows do' },
    { name: 'a parts group off its time', file: 'kit/kit.html', text: '.kc-group { transition: none var(--motion) var(--ease); }', with: '.kc-group { transition: none 240ms var(--ease); }', suite: 'configurator', check: "nav: a group's fold scaled by Animations" },
    { name: 'a parts group unfolds with Unfolds off', file: 'kit/kit.html', text: '[data-motion-off~="unfolds"] :is(.kc-group, .kc-chevron)', with: '[data-motion-off~="unfolds"] :is(.kc-chevron)', suite: 'configurator', check: "nav: a group's fold scaled by Animations" },
    { name: 'a parts group fold run on by a part', file: 'kit/configurator/app.js', text: "if (String(open) !== b.getAttribute('aria-expanded')) settle(s);", with: '', suite: 'configurator', check: 'nav: going to a part of a group still folding' },
    { name: 'a group without its icon', file: 'kit/configurator/app.js', text: '<svg class="hk-icon" data-icon="${icon}"></svg><span>${esc(name)}</span>', with: '<span>${esc(name)}</span>', suite: 'configurator', check: 'nav: Using the kit, the nine groups' },
    { name: 'Not built yet open at first', file: 'kit/configurator/app.js', text: `?? '["later"]')`, with: `?? '[]')`, suite: 'configurator', check: 'nav: Using the kit, the nine groups' },
    { name: 'a folded group\'s links shown', file: 'kit/kit.html', text: '.kc-group:not([data-folding]):has(> .kc-group-head > [aria-expanded="false"]) > ul { display: none; }', with: '', suite: 'configurator', check: 'nav: Using the kit, the nine groups' },
    // The tabs beside the stage (the rework).
    { name: 'a part opened anew on the tab left', file: 'kit/configurator/app.js', text: "if (shownPart !== part) { tab = 'options'; unfoldFor(part); }", with: 'if (shownPart !== part) { unfoldFor(part); }', suite: 'configurator', check: 'tabs: About shows its pane alone' },
    { name: 'the options\' scroll not kept', file: 'kit/configurator/app.js', text: 'if (side) side.scrollTop = optionsScroll.get(state.part.id) ?? 0;', with: 'if (side) side.scrollTop = 0;', suite: 'configurator', check: 'tabs: About shows its pane alone' },
    { name: 'every pane shown', file: 'kit/configurator/app.js', text: 'p.hidden = p.dataset.pane !== id;', with: 'p.hidden = false;', suite: 'configurator', check: 'tabs: About shows its pane alone' },
    { name: 'a part with no recipe given Markup', file: 'kit/configurator/app.js', text: "['about', 'About'], ...(configurable.has(part.id) ? [['markup', 'Markup']] : [])];", with: "['about', 'About'], ['markup', 'Markup']];", suite: 'configurator', check: 'waiting: the tile under Not built yet' },
    // Find a part (the rework): Ctrl K, the kit's search popup over every part.
    { name: 'the kinds run together', file: 'kit/configurator/app.js', text: "false, i > 0 && g.tier !== groups[i - 1].tier)).join('')", with: "false, false)).join('')", suite: 'configurator', check: 'nav: the kinds set apart' },
    { name: 'the kinds unruled', file: 'kit/kit.html', text: '    .kc-later, .kc-kind { margin-top:', with: '    .kc-later { margin-top:', suite: 'configurator', check: 'nav: the kinds set apart' },
    { name: 'a bare kit.html opens the first part', file: 'kit/configurator/app.js', text: 'const part = partOf(id) ?? usingPage;', with: 'const part = partOf(id) ?? parts[0];', suite: 'configurator', check: 'Using the kit: a bare kit.html opens it' },
    { name: 'find without Using the kit', file: 'kit/configurator/app.js', text: 'const all = [usingPage, ...parts.filter(', with: 'const all = [...parts.filter(', suite: 'configurator', check: 'find: Ctrl K opens every part' },
    { name: 'find by the name as written', file: 'kit/configurator/app.js', text: 'p.name.toLowerCase().includes(words)', with: 'p.name.includes(words)', suite: 'configurator', check: 'find: Ctrl K opens every part' },
    { name: 'a part found leaves the popup open', file: 'kit/configurator/app.js', text: "    closeDialog(findPopup, 'pick');", with: '', suite: 'configurator', check: 'find: Ctrl K opens every part' },
    { name: 'Ctrl K only with Shift', file: 'kit/configurator/app.js', text: "layerKey('Ctrl+K', findPopup", with: "layerKey('Ctrl+Shift+K', findPopup", suite: 'configurator', check: 'find: Ctrl K opens every part' },
    // A link naming a value its needs rule out (the rework's fault 18): the notice over the options, its Set.
    { name: 'a refused link unsaid', file: 'kit/configurator/app.js', text: '.map(o => ({ o, v: q.get(o.id) }));', with: '.map(o => ({ o, v: q.get(o.id) })).slice(0, 0);', suite: 'configurator', check: 'asked: a link asking for Rows that open' },
    { name: 'the notice\'s Set sets one', file: 'kit/configurator/app.js', text: 'repick(pickedOf(part, id => (id === o.id ? v : fixes[id] ?? before[id])), controlOf(o.id), [o.id, ...Object.keys(fixes)]);', with: 'repick(pickedOf(part, id => (id === o.id ? v : before[id])), controlOf(o.id), [o.id]);', suite: 'configurator', check: 'asked: a link asking for Rows that open' },
    { name: 'the notice kept after a pick', file: 'kit/configurator/app.js', text: '    state.asked = [];', with: '', suite: 'configurator', check: 'asked: a link asking for Rows that open' },
    { name: "search line the list's", file: 'kit/web/options.js', text: "line: 'What each part may vary, the search field',", with: "line: 'The parts every app has, a list',", suite: 'catalogue', check: "lines: no part's" },
    // Point 10 of the search review: what an app needs, in a part's use.
    { name: 'clear reason unsaid', file: 'kit/web/options.js', text: 'data-tip="No filter is on" as the filters change', with: 'data-tip as the filters change', suite: 'catalogue', check: "use: list says Clear filters' reason" },
    { name: 'count digits unsaid', file: 'kit/web/options.js', text: 'the menu sets --hk-count-digits (2 when not set)', with: 'the menu sets the digits (2 when not set)', suite: 'catalogue', check: "use: menu says a count's digits" },
    { name: 'grey lines unsaid', file: 'kit/web/options.js', text: 'is a p.hk-menu-head in that .hk-menu-list, after', with: 'is a p.hk-menu-head in the menu, after', suite: 'catalogue', check: "use: menu says a field's grey lines" },
    { name: 'zero reason unsaid', file: 'kit/web/options.js', text: 'aria-disabled="true" with its reason in data-tip ("Picked', with: 'aria-disabled="true" ("Picked', suite: 'catalogue', check: 'use: menu says the reason for a count of 0' },
    // H5 item 20: a pattern places parts and owns no look.
    { name: 'a dressed part called a pattern', file: 'kit/web/options.js', text: "{ id: 'dialog', name: 'Dialog', group: 'layers', state: built,", with: "{ id: 'dialog', name: 'Dialog', group: 'patterns', state: built,", suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    { name: 'a pattern called a part', file: 'kit/web/options.js', text: "{ id: 'figures', name: 'Page of figures', group: 'patterns',", with: "{ id: 'figures', name: 'Page of figures', group: 'content',", suite: 'catalogue', check: 'patterns: the five' },
    // H5 item 20 step 6: the catalogue's tiers, in the catalogue; its groups by what a part is for (the kit.html rework, 11-27).
    { name: 'a group out of its tier', file: 'kit/web/options.js', text: "{ id: 'controls', name: 'Controls', tier: 'part', icon: 'controls' },", with: "{ id: 'controls', name: 'Controls', tier: 'pattern', icon: 'controls' },", suite: 'catalogue', check: "tiers: each tier's groups together" },
    { name: 'a group in no tier', file: 'kit/web/options.js', text: "{ id: 'look', name: 'The look', tier: 'look', icon: 'the-look' },", with: "{ id: 'look', name: 'The look', tier: 'looks', icon: 'the-look' },", suite: 'catalogue', check: 'tiers: every group stands in a tier' },
    { name: 'a part in no group', file: 'kit/web/options.js', text: "{ id: 'back', name: 'Back and reload', group: 'moving',", with: "{ id: 'back', name: 'Back and reload', group: 'bars',", suite: 'catalogue', check: 'tiers: every part stands in a group' },
    { name: 'every option changed', file: 'kit/configurator/app.js', text: '.filter(o => picked[o.id] !== o.default).length;', with: '.length;', suite: 'configurator', check: 'side: the changed line' },
    { name: 'reset all drops the width', file: 'kit/configurator/app.js', text: "repick(pickedOf(state.part, id => (onStage(optionOf(state.part, id)) ? before[id] : null)), '#kc-reset-all', null, 'Every option back to its default');", with: "location.hash = '#' + state.part.id;", suite: 'configurator', check: 'side: the changed line' },
    { name: 'copy link copies the part', file: 'kit/configurator/app.js', text: 'writeText(location.href)', with: 'writeText(location.hash)', suite: 'configurator', check: 'side: Copy link' },
    { name: 'preset the window itself', file: 'kit/configurator/app.js', text: 'const roomAt = w => room() + (w - windowWidth())', with: 'const roomAt = w => w + (0 * windowWidth())', suite: 'configurator', check: 'width: "As in a 1100 × 700 window"' },
    { name: 'preset forgets the side', file: 'kit/configurator/app.js', text: ' - (besideAt(w) - besideAt(windowWidth()));', with: ';', suite: 'configurator', check: 'width: "As in a 1100 × 700 window"' },
    { name: 'stage taller than the window', file: 'kit/configurator/app.js', text: 'frame.style.height = (state.h && layered ? room : Math.min(tall, room))', with: 'frame.style.height = (state.h && layered ? room : tall)', suite: 'configurator', check: 'list stage: no taller than the window' },
    // The windows' heights (11-28): the stage as tall as this page gives it in a window that high.
    { name: 'window height not its room', file: 'kit/configurator/app.js', text: "work.clientHeight + high - document.documentElement.clientHeight - top - 24", with: "work.clientHeight - top - 24", suite: 'configurator', check: 'size: "As in a 1100 × 700 window"' },
    { name: 'window height left out', file: 'kit/configurator/app.js', text: 'const room = stageRoom(frame, state.h ?? undefined);', with: 'const room = stageRoom(frame);', suite: 'configurator', check: 'size: "As in a 1100 × 700 window"' },
    { name: 'window height not named', file: 'kit/configurator/app.js', text: "if (h) q.set('h', h);", with: '', suite: 'configurator', check: 'size: "As in a 1100 × 700 window"' },
    { name: 'window height not read', file: 'kit/configurator/app.js', text: "h = Number(q.get('h')) || null;", with: 'h = null;', suite: 'configurator', check: 'size: "As in a 1100 × 700 window"' },
    { name: 'window height dropped by the grip', file: 'kit/configurator/app.js', text: 'const set = (w, keep, h = state.h) => {', with: 'const set = (w, keep, h = null) => {', suite: 'configurator', check: 'size: "As in a 1100 × 700 window"' },
    { name: 'window height kept by Full width', file: 'kit/configurator/app.js', text: "if (v === 'full') set(Infinity, true, null);", with: "if (v === 'full') set(Infinity, true);", suite: 'configurator', check: 'size: "As in a 1100 × 700 window"' },
    { name: 'window height grown for a layer', file: 'kit/configurator/app.js', text: "frame.style.minHeight = layered && !state.h ? roomForLayers + 'px' : '';", with: "frame.style.minHeight = layered ? roomForLayers + 'px' : '';", suite: 'configurator', check: 'size: "As in a 1100 × 700 window"' },
    { name: 'window height unsaid', file: 'kit/configurator/app.js', text: 'as ? `As in a ${as.w} × ${as.h} window · ${w} px`', with: 'as ? `As in a ${as.w} window · ${w} px`', suite: 'configurator', check: 'size: "As in a 1100 × 700 window"' },
    // The layer stack (fixture.html, layers): a press outside goes no further.
    { name: 'current as the hover', file: css, text: '.hk-menu-item[aria-checked="true"] { background: var(--hairline-strong);', with: '.hk-menu-item[aria-checked="true"] { background: var(--hover);', suite: 'layers', check: 'menu: the current item shaded stronger' },
    { name: 'current item words under floor', file: css, text: '.hk-menu-item[aria-checked="true"]:not(.hk-facet):is(:hover, :focus-visible, [data-hk-chosen]) { color: rgb(var(--ink)); }', with: '', suite: 'layers', check: "menu: the current item's words under the pointer" },
    // A menu opens in 150 ms (H7, the owner's word 11-25).
    { name: 'open off its time', file: css, text: '--motion-open: calc(150ms * var(--motion-scale));', with: '--motion-open: calc(120ms * var(--motion-scale));', suite: 'layers', check: 'menu: it opens in 150 ms' },
    { name: 'open off the scale', file: css, text: '--motion-open: calc(150ms * var(--motion-scale));', with: '--motion-open: 150ms;', suite: 'layers', check: 'menu: it opens in 150 ms' },
    { name: 'open on the quick time', file: css, text: 'transition: opacity var(--motion-open), transform var(--motion-open) var(--ease);', with: 'transition: opacity var(--motion-quick), transform var(--motion-quick) var(--ease);', suite: 'layers', check: 'menu: it opens in 150 ms' },
    // A menu closing fades (H6, D5), in 120 and its rise going back (H7, the owner's word 11-25).
    { name: 'close off its time', file: css, text: '--motion-close: calc(120ms * var(--motion-scale));', with: '--motion-close: calc(90ms * var(--motion-scale));', suite: 'layers', check: 'menu: it closes in 120 ms' },
    { name: 'close off the scale', file: css, text: '--motion-close: calc(120ms * var(--motion-scale));', with: '--motion-close: 120ms;', suite: 'layers', check: 'menu: it closes in 120 ms' },
    { name: 'rise back at once', file: css, text: 'transition: opacity var(--motion-close) ease-in, transform var(--motion-close) ease-in, display', with: 'transition: opacity var(--motion-close) ease-in, display', suite: 'layers', check: 'menu: it closes in 120 ms' },
    // The menu's lines alone, by their indent: a dialog's closing (H7, B) says the same on its selector's line.
    { name: 'close unfaded', file: css, text: '    opacity: 0; transform: translateY(-4px);', with: '    opacity: 1; transform: translateY(-4px);', suite: 'layers', check: 'menu: closing, it fades where it stood' },
    { name: 'close without its rise back', file: css, text: '    opacity: 0; transform: translateY(-4px);', with: '    opacity: 0;', suite: 'layers', check: 'menu: closing, it fades where it stood' },
    { name: 'close gone at once', file: css, text: 'transform var(--motion-close) ease-in, display var(--motion-close) allow-discrete, overlay', with: 'transform var(--motion-close) ease-in, display var(--motion-close), overlay', suite: 'layers', check: 'menu: closing, it fades where it stood' },
    { name: 'close out of the top layer', file: css, text: 'transform var(--motion-close) ease-in, display var(--motion-close) allow-discrete, overlay var(--motion-close) allow-discrete;', with: 'transform var(--motion-close) ease-in, display var(--motion-close) allow-discrete, overlay var(--motion-close);', suite: 'layers', check: 'menu: closing, it fades where it stood' },
    { name: 'up closes rising', file: css, text: '[data-side="up"]:not(:popover-open) { transform: translateY(4px); }', with: '[data-side="up"]:not(:popover-open) { transform: translateY(-4px); }', suite: 'layers', check: 'menu: opened up, closing' },
    // Closing, a layer keeps its layout: one set only while open is lost as the close begins (H7, 11-25).
    { name: 'menu a column only while open', file: css, text: '.hk-menu { min-width: 180px; flex-direction: column; }', with: '.hk-menu { min-width: 180px; } .hk-menu:popover-open { flex-direction: column; }', suite: 'layers', check: 'menu: closing, its items stay where they were' },
    { name: 'panel a grid only while open', file: css, text: '.hk-filter-panel { grid-template-columns:', with: '.hk-filter-panel:popover-open { grid-template-columns:', suite: 'layers', check: 'filter panel: closing, its chips stay' },
    { name: 'top a column only while open', file: css, text: 'margin: 12vh auto auto; flex-direction: column; overflow: hidden; }', with: 'margin: 12vh auto auto; } .hk-dialog.hk-top[open] { flex-direction: column; overflow: hidden; }', suite: 'layers', check: 'dialog at the top: closing, its parts stay' },
    // A part's first frames (H7, the owner's look 11-25): no menu drawn before its script, nor the checks' page whole on a stage.
    { name: 'menu drawn before its script', file: css, text: ':is(hk-menu, hk-popover):not([popover]) { display: none; }', with: '', suite: 'configurator', check: "a part's first frames" },
    // A part's tab shows its page at once (H7, the owner's ask 11-25): the page before kept until the new one is drawn at its height.
    { name: 'coming page in sight', file: 'kit/kit.html', text: 'overflow: hidden; visibility: hidden;', with: 'overflow: hidden;', suite: 'configurator', check: "a part's tab shows its page at once" },
    { name: 'page before dropped at once', file: 'kit/configurator/app.js', text: 'for (const before of page.children) before.inert = true;', with: 'for (const before of [...page.children]) before.remove();', suite: 'configurator', check: "a part's tab shows its page at once" },
    // A part drawn in the stage's page as it stands (the owner's sure, 11-25): kept, the heading with it, what the part before left gone.
    // Fitted as it is drawn, not first by the ResizeObserver: check 16 looks each frame at the stage kept, and a draw (an import, no frame of its own) always lands before the look that follows, the observer after it; check 15 sees only a page loaded anew, by timing (11-27).
    { name: 'stage shown before fitted', file: 'kit/configurator/app.js', text: 'fitStage(); showMarkup();', with: 'showMarkup();', suite: 'configurator', check: "a part drawn in place: the stage's page kept" },
    { name: "stage loaded anew each press", file: 'kit/configurator/app.js', text: "return frame?.contentWindow?.drawPart ? frame : null;", with: "return null;", suite: 'configurator', check: "a part drawn in place: the stage's page kept" },
    { name: "heading before its stage", file: 'kit/configurator/app.js', text: "drawIn(kept, stageUrl(state)).then(drawn => {", with: "drawIn(kept, stageUrl(state)); Promise.resolve(true).then(drawn => {", suite: 'configurator', check: "a part drawn in place: the stage's page kept" },
    { name: "page left inert", file: 'kit/configurator/app.js', text: "shownPage.inert = false;", with: "", suite: 'configurator', check: "a part drawn in place: the stage's page kept" },
    { name: "a pick loads the stage anew", file: 'kit/configurator/app.js', text: "if (frame.contentWindow?.drawPart) drawIn(frame, stageUrl(state))", with: "if (false) drawIn(frame, stageUrl(state))", suite: 'configurator', check: "a part drawn in place: a pick drawn in the stage as it stands" },
    { name: "layers left open at the next part", file: 'kit/configurator/stage.html', text: "while (topLayer()) close(topLayer(), 'away');", with: "", suite: 'configurator', check: "a part drawn in place: a dialog open on the part before closed" },
    { name: "the stage's address not followed", file: 'kit/configurator/stage.html', text: "if (location.search !== '?' + q) history.replaceState(history.state, '', '?' + q);", with: "", suite: 'configurator', check: "a part drawn in place: a pick drawn in the stage as it stands" },    // A dialog closing fades too (H7, B), in the same 120.
    { name: 'dialog close off the scale', file: css, text: '.hk-dialog:not([open]) { opacity: 0; transition: opacity var(--motion-close) ease-in,', with: '.hk-dialog:not([open]) { opacity: 0; transition: opacity 120ms ease-in,', suite: 'layers', check: 'dialog: it closes in a fade of 120 ms' },
    { name: 'dialog close unfaded', file: css, text: '.hk-dialog:not([open]) { opacity: 0;', with: '.hk-dialog:not([open]) { opacity: 1;', suite: 'layers', check: 'dialog: closing, it fades where it stood' },
    { name: 'dialog close gone at once', file: css, text: 'ease-in, display var(--motion-close) allow-discrete, overlay var(--motion-close) allow-discrete; }', with: 'ease-in, display var(--motion-close), overlay var(--motion-close) allow-discrete; }', suite: 'layers', check: 'dialog: closing, it fades where it stood' },
    { name: 'dialog close out of the top layer', file: css, text: 'overlay var(--motion-close) allow-discrete; }', with: 'overlay var(--motion-close); }', suite: 'layers', check: 'dialog: closing, it fades where it stood' },
    { name: 'dimming fades under Off', file: css, text: ', [data-motion="off"] *::backdrop {', with: ' {', suite: 'layers', check: 'dialog: it closes in a fade of 120 ms' },
    { name: 'dimming gone at once', file: css, text: '.hk-dialog:not([open])::backdrop { opacity: 0; transition: opacity var(--motion-close) ease-in; }', with: '', suite: 'layers', check: 'dialog: closing, it fades where it stood' },
    // What had focus or the pointer in a layer keeps its look while the layer fades (H8; Agora's dialog field, 12-10).
    { name: 'a menu closing holds no look', file: css, text: ':is(:is(.hk-menu, .hk-popover)[popover]:not(:popover-open), .hk-dialog:not([open])) [data-hk-held]', with: '.hk-dialog:not([open]) [data-hk-held]', suite: 'layers', check: 'menu: closing, the item with focus keeps its shade and ring' },
    { name: 'a dialog closing holds no look', file: css, text: ':is(:is(.hk-menu, .hk-popover)[popover]:not(:popover-open), .hk-dialog:not([open])) [data-hk-held]', with: ':is(.hk-menu, .hk-popover)[popover]:not(:popover-open) [data-hk-held]', suite: 'layers', check: 'dialog: closing, the field with focus keeps its border' },
    { name: 'the ring held, drawn in', file: css, text: 'outline 0s var(--motion-close) allow-discrete, outline-offset 0s var(--motion-close);', with: 'outline 0s var(--motion-close) allow-discrete;', suite: 'layers', check: 'dialog: closing, the button with focus keeps its ring' },
    { name: 'the ring gone at once', file: css, text: 'outline 0s var(--motion-close) allow-discrete, outline-offset', with: 'outline 0s var(--motion-close), outline-offset', suite: 'layers', check: 'dialog: closing, the button with focus keeps its ring' },
    { name: 'the box round the focus not held', file: 'kit/web/layers.js', text: "':is(:hover, :focus-within)'", with: "':is(:hover, :focus)'", suite: 'layers', check: 'dialog: closing, the box round the field with focus' },
    { name: "the pointer's shade not held", file: 'kit/web/layers.js', text: "':is(:hover, :focus-within)'", with: "':focus-within'", suite: 'layers', check: 'menu: closing, the item under the pointer' },
    { name: 'the item picked held as it was', file: 'kit/web/layers.js', text: "if (reason !== 'pick') for (const lit", with: 'for (const lit', suite: 'layers', check: 'menu: closing at a pick' },
    { name: 'a look held from the close before', file: 'kit/web/layers.js', text: "for (const held of el.querySelectorAll('[data-hk-held]')) held.removeAttribute('data-hk-held');", with: '', suite: 'layers', check: 'menu: closing at a pick' },
    // A greyed opener opens neither its menu nor its dialog (Agora's read-only composer, 12-10).
    { name: 'greyed opener opens', file: ctl, text: `e.target.closest('[aria-disabled="true"]:not(.hk-row)')`, with: `e.target.closest('[aria-disabled="true"]:not(.hk-row, [data-menu], [data-dialog])')`, suite: 'layers', check: 'greyed opener: a press or Enter on it opens nothing' },
    { name: 'greyed opener opens its dialog', file: ctl, text: `e.target.closest('[aria-disabled="true"]:not(.hk-row)')`, with: `e.target.closest('[aria-disabled="true"]:not(.hk-row, [data-dialog])')`, suite: 'layers', check: 'greyed opener: a press or Enter on it opens nothing' },
    { name: 'tooltip under its menu', file: 'kit/web/tooltip.js', text: "tip.popover = 'manual';", with: "tip.showPopover = () => {}; tip.hidePopover = () => {};", suite: 'layers', check: "tooltip: a greyed item's reason" },
    // The sign on a picture: 26 round, black at 60 %, a white icon 15, 7 in from the bottom right; its label its tooltip.
    { name: 'sign square', file: css, text: 'width: 26px; height: 26px; border-radius: 50%; background: rgb(0 0 0 / 0.6);', with: 'width: 26px; height: 26px; background: rgb(0 0 0 / 0.6);', suite: 'list', check: 'covers: a sign 7 in' },
    { name: 'sign in the theme\'s ink', file: css, text: 'border-radius: 50%; background: rgb(0 0 0 / 0.6); color: #fff; }', with: 'border-radius: 50%; background: rgb(0 0 0 / 0.6); color: var(--text); }', suite: 'list', check: 'covers: a sign 7 in' },
    { name: 'sign icon 16', file: css, text: '.hk-sign > .hk-icon { width: 15px; height: 15px; }', with: '', suite: 'list', check: 'covers: a sign 7 in' },
    { name: 'sign icon at its top', file: css, text: '.hk-sign { display: inline-grid; place-items: center;', with: '.hk-sign { display: inline-grid;', suite: 'list', check: 'covers: a sign 7 in' },
    { name: 'sign in a badge\'s corner', file: css, text: '.hk-corner.hk-bottom { top: auto; right: 7px; bottom: 7px; }', with: '.hk-corner.hk-bottom { top: auto; bottom: 7px; }', suite: 'list', check: 'covers: a sign 7 in' },
    { name: 'sign without its tooltip', file: 'kit/web/tooltip.js', text: ", .hk-icons > button[aria-label], .hk-sign[aria-label]';", with: ", .hk-icons > button[aria-label]';", suite: 'list', check: 'covers: the sign\'s words in a tooltip' },
    // A state line on a heading's line: at its end, 40 high, at least 12 after the heading on its baseline, padding 4 4 4 12, gap 12, small buttons; .warn on the amber's tint.
    { name: 'state line 36 high', file: css, text: 'gap: var(--space-3); min-width: 0; height: var(--control-height);', with: 'gap: var(--space-3); min-width: 0; height: 36px;', suite: 'list', check: 'state line: at the heading\'s line\'s end' },
    { name: 'state line 8 after heading', file: css, text: ':is(.hk-list-title, .hk-group-title):has(> .hk-state:last-child) > :nth-last-child(2) { margin-right: calc(var(--space-3) - var(--space-2)); }', with: '', suite: 'list', check: 'state line: in a narrow grid' },
    // Its first form, on any element by a sibling's :has() (bedf434): every row a long list puts in looked at again.
    // The stepper's timing caught it only at times (139-200 ms against 150), so the rule is read as written.
    { name: 'state line\'s gap by a sibling :has', file: css, text: ':is(.hk-list-title, .hk-group-title):has(> .hk-state:last-child) > :nth-last-child(2) {', with: ':is(.hk-list-title, .hk-group-title) > :has(+ .hk-state) {', suite: 'restyles', check: 'restyles: no sibling\'s :has()' },
    { name: 'state line padding 3', file: css, text: 'margin-left: auto; padding: var(--space-1) var(--space-1) var(--space-1) var(--space-3);', with: 'margin-left: auto; padding: 3px 3px 3px var(--space-3);', suite: 'list', check: 'state line: at the heading\'s line\'s end' },
    // At the heading's line's end (H8), so its buttons stay put as its words change; sharing the line, before the view switch or the filters.
    { name: 'state line beside the heading', file: css, text: 'margin-left: auto; padding: var(--space-1)', with: 'margin-left: 0; padding: var(--space-1)', suite: 'list', check: 'state line: its buttons stay put' },
    { name: 'state line under the view switch', file: css, text: '.hk-list-top:not(.hk-one-line):has(> .hk-list-title > .hk-state) > .hk-segmented.hk-end { grid-area: 1 / 2; }', with: '', suite: 'configurator', check: 'list stage: the state line at its line\'s end' },
    { name: 'state line by the heading on one line', file: css, text: '.hk-list-top.hk-one-line > .hk-list-title:has(> .hk-state) { flex: 1 1 auto; }', with: '', suite: 'configurator', check: 'list stage: the state line at its line\'s end' },
    { name: 'notice padding 3', file: css, text: 'padding: var(--space-1) var(--space-1) var(--space-1) var(--space-3); border-radius', with: 'padding: 3px 3px 3px var(--space-3); border-radius', suite: 'list', check: 'notice bar: the whole width' },
    { name: 'button words centred', file: css, text: 'button:not(.hk-cycle) hk-fit { text-align: start; }', with: '', suite: 'list', check: "state line: its button's words start where they started" },
    { name: 'state line gap 10', file: css, text: 'display: flex; align-items: center; gap: var(--space-3); min-width: 0; height: var(--control-height);', with: 'display: flex; align-items: center; gap: 10px; min-width: 0; height: var(--control-height);', suite: 'list', check: 'state line: at the heading\'s line\'s end' },
    { name: 'state words off the heading\'s baseline', file: css, text: 'align-self: baseline; line-height: var(--control-small); overflow: hidden;', with: 'line-height: var(--control-small); overflow: hidden;', suite: 'list', check: 'state line: paused' },
    { name: 'state words at the line\'s top', file: css, text: 'align-self: baseline; line-height: var(--control-small); overflow: hidden;', with: 'align-self: baseline; overflow: hidden;', suite: 'list', check: 'state line: at the heading\'s line\'s end' },
    { name: 'state words widen the grid', file: css, text: '-webkit-line-clamp: 1; overflow-wrap: anywhere;', with: '-webkit-line-clamp: 1; white-space: nowrap;', suite: 'list', check: 'state line: in a narrow grid' },
    { name: 'state words wrap', file: css, text: '-webkit-line-clamp: 1; overflow-wrap', with: 'overflow-wrap', suite: 'list', check: 'state line: in a narrow grid' },
    // As wide as what it holds (H3, step 5): the line does not fill the heading's line.
    { name: 'state line fills the title', file: css, text: 'display: flex; align-items: center; gap: var(--space-3); min-width: 0; height: var(--control-height);', with: 'display: flex; flex: 1; align-items: center; gap: var(--space-3); min-width: 0; height: var(--control-height);', suite: 'list', check: 'state line: as wide as what it holds' },
    // The continue button and the rating on each item (H3, step 5).
    // Its 144 is held by the one-width check (H5 item 11): in rows the button only matches its column, narrowed with it.
    { name: 'continue column narrow', file: recipe, text: "continued = 'minmax(136px, 144px)'", with: "continued = 'minmax(96px, 104px)'", suite: lo, check: "continue: a list's buttons" },
    { name: 'rating column wide', file: recipe, text: "rated = '56px'", with: "rated = '80px'", suite: lo, check: 'continue and rating: in rows' },
    { name: 'rating before the status', file: recipe, text: "${readCell(o, s)}${state}${o.rating === 'on' ? ratingBox(s) : ''}", with: "${readCell(o, s)}${o.rating === 'on' ? ratingBox(s) : ''}${state}", suite: lo, check: 'continue and rating: in rows' },
    { name: 'rating says nothing', file: recipe, text: 'if (s) said.textContent = `The rating said change:', with: 'if (false) said.textContent = `The rating said change:', suite: lo, check: 'continue and rating: each says' },
    { name: 'card controls touching', file: 'kit/configurator/stage.html', text: '.app-card-end { display: grid; align-items: center; gap: var(--space-3); }', with: '.app-card-end { display: grid; align-items: center; }', suite: lo, check: 'continue and rating: on a card' },
    { name: 'cover rating under the status', file: 'kit/configurator/stage.html', text: 'grid-template-columns: minmax(0, 1fr) 56px; align-items: center;', with: 'grid-template-columns: minmax(0, 1fr); align-items: center;', suite: lo, check: 'continue and rating: on a cover' },
    { name: 'continue badge on a cover', file: recipe, text: "continueOf(s, '', false)", with: 'continueOf(s)', suite: lo, check: 'continue and rating: on a cover' },
    { name: 'cover title keeps two lines', file: css, text: '.hk-cover-title { overflow: hidden; font-weight', with: '.hk-cover-title { overflow: hidden; min-height: 2.6em; font-weight', suite: lo, check: 'covers: what follows the title' },
    { name: 'cover foot not at the foot', file: css, text: '.hk-cover-card > .hk-cover-title + * { margin-top: auto; }', with: '', suite: lo, check: 'covers: what follows the title' },
    { name: 'status column wider than it holds', file: recipe, text: "status = 'minmax(88px, 88px)'", with: "status = 'minmax(100px, 120px)'", suite: lo, check: 'narrowing' },
    { name: 'updated set to the end', file: recipe, text: "name('updated', '', hide(o, 'updated'))", with: "name('updated', 'hk-end', hide(o, 'updated'))", suite: lo, check: "columns: Updated's name" },
    { name: 'updated times set to the end', file: recipe, text: `<span class="hk-secondary"\${hide(o, 'updated')}>`, with: `<span class="hk-end hk-secondary"\${hide(o, 'updated')}>`, suite: lo, check: "columns: Updated's name" },
    { name: "the library's updated set to the end", file: 'kit/web/test/fixture.html', text: '<hk-sort class="kp-column" data-hk-hide="1" value="updated"', with: '<hk-sort class="hk-end kp-column" data-hk-hide="1" value="updated"', suite: 'list', check: 'head: the column sorted by' },
    { name: 'updated column wider than it holds', file: recipe, text: "updated = 'minmax(76px, 76px)'", with: "updated = 'minmax(84px, 88px)'", suite: lo, check: 'narrowing' },
    { name: 'warn buttons grey', file: css, text: '.hk-button.tint { background: color-mix(in srgb, var(--hk-button-tint, var(--accent) 12%), var(--surface-high)); }', with: '', suite: 'list', check: 'state line .warn: its buttons stand' },
    { name: 'state icon 20', file: css, text: '.hk-state > .hk-icon { flex: none; width: 18px; height: 18px; }', with: '', suite: 'list', check: 'state line: paused' },
    { name: 'state buttons full size', file: 'kit/web/test/fixture.html', text: 'class="hk-button small" id="state-pause"', with: 'class="hk-button" id="state-pause"', suite: 'list', check: 'state line: at the heading\'s line\'s end' },
    { name: 'state buttons 13 px', file: css, text: 'color: var(--text); font-size: var(--type-body); white-space: nowrap;', with: 'color: var(--text); white-space: nowrap;', suite: 'list', check: 'state line: at the heading\'s line\'s end' },
    { name: 'warn without its tint', file: css, text: ':is(.hk-state, .hk-notice).warn { background: color-mix(in srgb, var(--warn) 14%, var(--surface-low)); color', with: ':is(.hk-state, .hk-notice).warn { color', suite: 'list', check: 'state line .warn' },
    { name: 'warn words grey', file: css, text: 'warn) 14%, var(--surface-low)); color: var(--text); --hk', with: 'warn) 14%, var(--surface-low)); --hk', suite: 'list', check: 'state line .warn' },
    { name: 'warn icon grey', file: css, text: ':is(.hk-state, .hk-notice).warn > .hk-icon { color: var(--warn); }', with: '', suite: 'list', check: 'state line .warn' },
    { name: 'warn heading on the baseline', file: css, text: '.hk-list-title:has(> :is(.hk-state.warn, .hk-state.danger)) { align-items: center; }', with: '', suite: 'list', check: 'state line .warn' },
    { name: 'red heading on the baseline', file: css, text: ':is(.hk-state.warn, .hk-state.danger)) { align-items', with: ':is(.hk-state.warn)) { align-items', suite: 'configurator', check: 'list: state-line=danger changes' },
    // The notice bar (H4, item 9).
    { name: 'notice without its tint', file: css, text: '    background: var(--accent-soft); color: var(--text); font-size: var(--type-body); font-variant', with: '    color: var(--text); font-size: var(--type-body); font-variant', suite: 'list', check: 'notice bar: the whole width' },
    { name: 'notice glanced at', file: css, text: 'var(--accent-soft); color: var(--text); font-size: var(--type-body);', with: 'var(--accent-soft); color: var(--text-muted); font-size: var(--type-secondary);', suite: 'list', check: 'notice bar: the whole width' },
    { name: 'notice icon grey', file: css, text: '.hk-notice > .hk-icon { flex: none; width: 18px; height: 18px; color: var(--accent); }', with: '.hk-notice > .hk-icon { flex: none; width: 18px; height: 18px; }', suite: 'list', check: 'notice bar: the whole width' },
    { name: 'notice buttons full size', file: 'kit/web/test/fixture.html', text: 'class="hk-button small tint" id="notice-answer"', with: 'class="hk-button tint" id="notice-answer"', suite: 'list', check: 'notice bar: the whole width' },
    { name: 'notice words not filling', file: css, text: '.hk-notice-text { flex: 1; min-width: 0;', with: '.hk-notice-text { min-width: 0;', suite: 'list', check: 'notice bar: the whole width' },
    { name: 'notices touch', file: css, text: '.hk-notice + .hk-notice { margin-top: var(--space-2); }', with: '', suite: 'list', check: 'notice bar: several stack 8 apart' },
    { name: 'notice buttons grey', file: 'kit/web/test/fixture.html', text: 'class="hk-button small tint" id="notice-answer"', with: 'class="hk-button small" id="notice-answer"', suite: 'list', check: 'notice bar: its buttons stand' },
    { name: 'notice warn plain', file: css, text: ':is(.hk-state, .hk-notice).warn { background', with: '.hk-state.warn { background', suite: 'list', check: 'notice bar .warn' },
    { name: 'notice warn icon accent', file: css, text: ':is(.hk-state, .hk-notice).warn > .hk-icon', with: '.hk-state.warn > .hk-icon', suite: 'list', check: 'notice bar .warn' },
    { name: 'notice warn buttons accent', file: css, text: ' --hk-button-tint: var(--warn) 14%;', with: '', suite: 'list', check: 'notice bar .warn' },
    { name: 'notice progress at its own width', file: css, text: '.hk-notice > .hk-progress { flex: 0 1 160px; }', with: '', suite: 'list', check: 'notice bar with progress' },
    { name: 'notice lower once answered', file: css, text: 'min-height: var(--control-height); box-sizing: border-box;', with: 'box-sizing: border-box;', suite: 'list', check: 'notice bar: answered' },
    { name: 'notice tight once answered', file: css, text: '.hk-notice:not(:has(> .hk-button)) { padding-right: var(--space-3); }', with: '', suite: 'list', check: 'notice bar: answered' },
    // Drawn, it fades in and comes down 4 (H7, B).
    { name: 'notice appears at once', file: css, text: '@starting-style { .hk-notice { opacity: 0; translate: 0 -4px; } }', with: '', suite: 'list', check: 'notice bar: drawn, it fades in' },
    { name: 'notice comes up', file: css, text: '@starting-style { .hk-notice { opacity: 0; translate: 0 -4px; } }', with: '@starting-style { .hk-notice { opacity: 0; translate: 0 4px; } }', suite: 'list', check: 'notice bar: drawn, it fades in' },
    { name: 'notice off its time', file: css, text: '.hk-notice { transition: opacity var(--motion-quick), translate var(--motion-quick) var(--ease); }', with: '.hk-notice { transition: opacity 120ms, translate 120ms var(--ease); }', suite: 'list', check: 'notice bar: its fade in 120 ms' },
    { name: 'notice words cut', file: css, text: 'padding: var(--space-1) 0; overflow-wrap: anywhere; }', with: 'padding: var(--space-1) 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }', suite: 'list', check: 'notice bar: narrowed' },
    // A placeholder shows at once, fades in, and a light passes over it (H7, D; at once, 11-25).
    { name: 'placeholder waits', file: css, text: 'animation: hk-waiting-in var(--motion-quick) var(--ease); }', with: 'animation: hk-waiting-in var(--motion-quick) var(--ease) 300ms backwards; }', suite: 'list', check: 'loading: a placeholder shows at once' },
    { name: 'placeholder pops in', file: css, text: 'animation: hk-waiting-in var(--motion-quick) var(--ease)', with: 'animation: hk-waiting-in 0s var(--ease)', suite: 'list', check: 'loading: a placeholder shows at once' },
    { name: 'placeholder faint while busy', file: css, text: '.hk-answer):not(.hk-waiting) { opacity: 0.5; }', with: '.hk-answer) { opacity: 0.5; }', suite: 'list', check: 'loading: a placeholder shows at once' },
    { name: 'busy rows not faint', file: css, text: '.hk-cover-card, .hk-answer):not(.hk-waiting) { opacity: 0.5; }', with: '.hk-answer):not(.hk-cover-card) { opacity: 0.5; }', suite: 'list', check: 'loading: asked again' },
    // An answer card, as a row (H9; Manhwara's Find it yourself, 12-16).
    { name: 'busy answers not faint', file: css, text: '.hk-cover-card, .hk-answer):not(.hk-waiting)', with: '.hk-cover-card):not(.hk-waiting)', suite: 'controls', check: 'answer grid: asked again' },
    { name: 'light off the scale', file: css, text: '--motion-shimmer: calc(1600ms * var(--motion-scale));', with: '--motion-shimmer: 1600ms;', suite: 'list', check: 'loading: no wait' },
    { name: 'light passes once', file: css, text: 'ease-in-out infinite; }', with: 'ease-in-out; }', suite: 'list', check: 'loading: no wait' },
    { name: 'light waits', file: css, text: 'ease-in-out infinite; }', with: 'ease-in-out 300ms infinite; }', suite: 'list', check: 'loading: no wait' },
    { name: 'no light', file: css, text: '    animation: hk-shimmer var(--motion-shimmer) ease-in-out infinite; }', with: ' }', suite: 'list', check: 'loading: a faint light passes' },
    { name: 'page waiting waits', file: css, text: '.hk-waiting.hk-page-waiting > * { visibility: visible; }', with: '.hk-waiting.hk-page-waiting > * { visibility: visible; }\n.hk-page-waiting { animation-delay: 300ms; animation-fill-mode: backwards; }', suite: 'list', check: "page waiting: the reader's width" },
    { name: 'light by its left', file: css, text: '@keyframes hk-shimmer { to { translate: 100% 0; } }', with: '@keyframes hk-shimmer { to { left: 100%; } }', suite: 'list', check: 'loading: a faint light passes' },
    { name: 'light spills', file: css, text: '.hk-waiting { position: relative; overflow: hidden; animation', with: '.hk-waiting { position: relative; animation', suite: 'list', check: 'loading: a faint light passes' },
    { name: 'light placed by the page', file: css, text: '.hk-waiting { position: relative; overflow: hidden; animation', with: '.hk-waiting { overflow: hidden; animation', suite: 'list', check: 'loading: a faint light passes' },
    { name: 'placeholder rows skipped off screen', file: css, text: '.hk-waiting { content-visibility: visible; }', with: '', suite: 'list', check: 'loading: a placeholder row laid out off screen too' },
    { name: 'page waiting says nothing', file: css, text: '.hk-waiting.hk-page-waiting > * { visibility: visible; }', with: '', suite: 'list', check: "page waiting: the chapter's title" },
    { name: 'page waiting square', file: css, text: 'aspect-ratio: var(--hk-page-ratio, 0.7);', with: 'aspect-ratio: var(--hk-page-ratio, 1);', suite: 'list', check: "page waiting: the reader's width" },
    { name: 'page waiting narrower', file: css, text: 'gap: var(--space-1); width: 100%;', with: 'gap: var(--space-1); width: 60%;', suite: 'list', check: "page waiting: the reader's width" },
    { name: 'page waiting title plain', file: css, text: '.hk-page-waiting > strong { font-weight: var(--weight-strong); }', with: '', suite: 'list', check: "page waiting: the chapter's title" },
    { name: 'page waiting words at its top', file: css, text: 'display: grid; place-content: center; gap: var(--space-1);', with: 'display: grid; justify-content: center; gap: var(--space-1);', suite: 'list', check: "page waiting: the chapter's title" },
    { name: 'page waiting words to the start', file: css, text: 'border-radius: var(--radius-small); text-align: center; }', with: 'border-radius: var(--radius-small); }', suite: 'list', check: "page waiting: the chapter's title" },
    { name: 'page waiting astray', file: 'kit/web/options.js', text: "line: 'The parts every app has, a page waiting'", with: "line: 'The parts every app has, an empty list'", suite: 'catalogue', check: 'lines: no part' },
    // Read to a tenth (a bar easing in is 40.0000038 high), a bar 0.4 taller is still seen.
    { name: 'notice stage bars a little high', file: css, text: 'min-height: var(--control-height); box-sizing: border-box;', with: 'min-height: calc(var(--control-height) + 0.4px); box-sizing: border-box;', suite: 'configurator', check: 'notice stage: four bars' },
    { name: 'notice stage answer keeps its button',file: 'kit/configurator/recipes/notice.js', text: '        e.currentTarget.remove();', with: '', suite: 'configurator', check: 'notice stage: answered' },
    { name: 'notice stage buttons unsaid', file: 'kit/configurator/recipes/notice.js', text: "said.textContent = `The notice's ${b.textContent} pressed`;", with: '', suite: 'configurator', check: 'notice stage: answered' },
    // The stacked setting row (H4, item 10).
    { name: 'stacked row on one line', file: css, text: '.hk-setting-row.hk-stacked { flex-wrap: wrap; min-height: 0;', with: '.hk-setting-row.hk-stacked { min-height: 0;', suite: 'controls', check: 'stacked setting: the control 8 under' },
    { name: 'stacked name 14 px', file: css, text: '.hk-stacked { flex-wrap: wrap; min-height: 0; font-size: var(--type-secondary); }', with: '.hk-stacked { flex-wrap: wrap; min-height: 0; }', suite: 'controls', check: 'stacked setting: the name 13 px' },
    { name: 'stacked name in ink', file: css, text: '.hk-stacked > .hk-setting-label { display: block; color: var(--text-muted); }', with: '.hk-stacked > .hk-setting-label { display: block; }', suite: 'controls', check: 'stacked setting: the name 13 px' },
    { name: 'stacked value muted', file: css, text: '.hk-stacked > .hk-setting-value { color: var(--text-faint);', with: '.hk-stacked > .hk-setting-value { color: var(--text-muted);', suite: 'controls', check: 'stacked setting: the name 13 px' },
    { name: 'stacked arrow takes its line', file: css, text: '.hk-stacked > hk-reset { margin-block: calc((1lh - var(--control-small)) / 2); }', with: '', suite: 'controls', check: 'stacked setting: the control 8 under' },
    { name: 'stacked control its own width', file: css, text: 'hk-reset) { flex: 1 0 100%; min-width: 0;', with: 'hk-reset) { min-width: 0;', suite: 'controls', check: 'stacked setting: the control 8 under' },
    { name: "pills' type not their own", file: css, text: 'border: 1px solid var(--hairline); font-size: var(--type-body);', with: 'border: 1px solid var(--hairline);', suite: 'controls', check: 'stacked setting: the control 8 under' },
    { name: 'setting stacked option dead', file: 'kit/configurator/recipes/setting.js', text: "const stacked = o.stacked === 'on'", with: 'const stacked = false', suite: 'configurator', check: 'setting: stacked=on changes' },
    { name: 'setting stage unsaid', file: 'kit/configurator/recipes/setting.js', text: "said.textContent = `${name} said change: ${e.detail?.value}`;", with: '', suite: 'configurator', check: 'setting stage: the arrow puts' },
    // A setting doing nothing now (H9, item 12; Manhwara's Setting off).
    { name: 'setting off option dead', file: 'kit/configurator/recipes/setting.js', text: "const off = o.off === 'on',", with: 'const off = false,', suite: 'configurator', check: 'setting: off=on changes' },
    { name: 'setting off still pressed', file: 'kit/configurator/recipes/setting.js', text: "inert = off ? ' inert' : ''", with: "inert = ''", suite: 'configurator', check: 'setting stage (stacked=off): doing nothing' },
    { name: 'setting off not greyed', file: css, text: '.hk-setting-row > [inert] { opacity: 0.38; }', with: '', suite: 'configurator', check: 'setting stage (stacked=off): doing nothing' },
    { name: 'setting off reason in ink', file: css, text: '.hk-setting-off { color: var(--text-faint); }', with: '', suite: 'configurator', check: 'setting stage (stacked=off): doing nothing' },
    { name: 'setting off reason under the name stacked', file: css, text: '.hk-setting-row.hk-stacked > .hk-setting-off { flex: none; white-space: nowrap; }', with: '', suite: 'configurator', check: 'setting stage (stacked=on): doing nothing' },
    { name: 'setting off reason at 13 beside', file: css, text: '.hk-setting-label > .hk-setting-off { font-size: var(--type-small); }', with: '', suite: 'configurator', check: 'setting stage (stacked=off): doing nothing' },
    // The stacked row's arrow before its value, a stacked slider's value and arrow on the name's line, no arrow room with no default (H8).
    { name: 'stacked arrow after the value', file: 'kit/web/test/fixture.html', text: '<hk-reset for="pp"></hk-reset><span class="hk-setting-value"></span>', with: '<span class="hk-setting-value"></span><hk-reset for="pp"></hk-reset>', suite: 'controls', check: 'stacked setting: with a value in words' },
    { name: 'stacked slider not lifted', file: ctl, text: "this.classList.toggle('hk-slider-on-line', !this.hasAttribute('bare') &&", with: "this.classList.toggle('hk-slider-on-line', false &&", suite: 'controls', check: 'stacked setting: the control 8 under' },
    { name: 'lifted track not last', file: css, text: 'hk-slider.hk-slider-on-line > input[type="range"] { order: 1; flex: 1 0 100%; }', with: 'hk-slider.hk-slider-on-line > input[type="range"] { flex: 1 0 100%; }', suite: 'controls', check: 'stacked slider: its value' },
    { name: 'lifted track its own width', file: css, text: 'hk-slider.hk-slider-on-line > input[type="range"] { order: 1; flex: 1 0 100%; }', with: 'hk-slider.hk-slider-on-line > input[type="range"] { order: 1; }', suite: 'controls', check: 'stacked setting: the control 8 under' },
    { name: 'lifted arrow takes its line', file: css, text: 'hk-slider.hk-slider-on-line > hk-reset { margin-block: calc((1lh - var(--control-small)) / 2); }', with: '', suite: 'controls', check: 'stacked setting: the control 8 under' },
    { name: 'lifted value takes its line', file: css, text: '.hk-slider-room { margin-block: calc((1lh - 28px) / 2); margin-inline-end', with: '.hk-slider-room { margin-inline-end', suite: 'controls', check: 'stacked setting: the control 8 under' },
    { name: 'lifted figures short of the end', file: css, text: ' margin-inline-end: calc(-1px - var(--space-2)); }', with: ' }', suite: 'controls', check: 'stacked slider: its value' },
    { name: 'lifted type the body\'s', file: css, text: 'hk-slider.hk-slider-on-line { display: contents; font-size: var(--type-secondary); }', with: 'hk-slider.hk-slider-on-line { display: contents; }', suite: 'controls', check: 'stacked setting: the control 8 under' },
    { name: 'lifted words at the end', file: css, text: '.hk-stacked:has(> .hk-slider-on-line) > .hk-setting-value { flex: 1; min-width: 0; }', with: '', suite: 'controls', check: 'stacked slider: its value' },
    { name: 'lifted name grows', file: css, text: '.hk-stacked:has(> .hk-slider-on-line) > .hk-setting-label:has(~ .hk-setting-value) { flex: none; }', with: '', suite: 'controls', check: 'stacked slider: the row\'s own value' },
    { name: 'no default keeps arrow room', file: css, text: 'hk-slider:not([default]) > hk-reset { display: none; }', with: '', suite: 'controls', check: 'slider: with no default' },
    // A slider's value as a word (H4, item 11).
    { name: 'slider word unnamed', file: ctl, text: 'if (named) return named.word;', with: '', suite: 'controls', check: 'slider in words: a value with no word' },
    { name: 'slider word unsaid', file: ctl, text: "this.range.setAttribute('aria-valuetext', this.show(this.value));", with: '', suite: 'controls', check: 'slider in words: a value with no word' },
    { name: 'slider word not typed', file: ctl, text: 'const v = word ? word.v : parseFloat', with: 'const v = parseFloat', suite: 'controls', check: 'slider in words: typed' },
    { name: 'slider stops typed', file: ctl, text: 'const typed = !this.stops.length;', with: 'const typed = true;', suite: 'controls', check: 'slider of stops: the stop\'s word shown' },
    { name: 'slider stop box heard', file: ctl, text: "} else box.ariaHidden = 'true';", with: '}', suite: 'controls', check: 'slider of stops: the stop\'s word shown' },
    { name: 'slider stop by its place', file: ctl, text: 'this.set(s.length ? s[+this.range.value].v : +this.range.value);', with: 'this.set(+this.range.value);', suite: 'controls', check: 'slider of stops: → steps' },
    { name: 'slider stops not the range', file: ctl, text: 's.length ? { min: 0, max: s.length - 1, step: 1 } : ', with: '', suite: 'controls', check: 'slider of stops: → steps' },
    { name: 'slider room unfilled', file: ctl, text: 'this.room.append(...room.map(', with: '[].push(...room.map(', suite: 'controls', check: 'slider in words: the value\'s room' },
    { name: 'slider room under 64', file: css, text: 'display: inline-grid; min-width: var(--value-width, 64px);', with: 'display: inline-grid;', suite: 'controls', check: 'slider in words: the value\'s room' },
    { name: 'slider room no ends', file: css, text: 'hk-slider .hk-slider-room > * { grid-area: 1 / 1; padding: 0 var(--space-2); border: 1px solid transparent; }', with: 'hk-slider .hk-slider-room > * { grid-area: 1 / 1; }', suite: 'controls', check: 'slider in words: the value\'s room' },
    { name: 'slider word option dead', file: 'kit/configurator/recipes/slider.js', text: "const words = o.word === 'on',", with: 'const words = false,', suite: 'configurator', check: 'slider: word=on changes' },
    // The mark at the default (H4, item 12).
    { name: 'slider mark undrawn', file: css, text: 'background: linear-gradient(var(--text-faint), var(--text-faint)) no-repeat calc(7px', with: '--unused: linear-gradient(var(--text-faint), var(--text-faint)) no-repeat calc(7px', suite: 'controls', check: 'slider mark: #sw-read a line' },
    { name: 'slider mark without mark', file: css, text: 'hk-slider[mark][default] input[type="range"] {', with: 'hk-slider[default] input[type="range"] {', suite: 'controls', check: 'slider mark: none without mark' },
    { name: 'slider mark 3 wide', file: css, text: '50% / 2px 10px;', with: '50% / 3px 10px;', suite: 'controls', check: 'slider mark: #sw-read a line' },
    { name: 'slider mark 8 high', file: css, text: '50% / 2px 10px;', with: '50% / 2px 8px;', suite: 'controls', check: 'slider mark: #sw-read a line' },
    { name: 'slider mark muted', file: css, text: 'linear-gradient(var(--text-faint), var(--text-faint)) no-repeat', with: 'linear-gradient(var(--text-muted), var(--text-muted)) no-repeat', suite: 'controls', check: 'slider mark: #sw-read a line' },
    { name: 'slider mark a pixel off', file: css, text: 'calc(7px + (100% - 14px) * var(--hk-mark, 0))', with: 'calc(8px + (100% - 16px) * var(--hk-mark, 0))', suite: 'controls', check: 'slider mark: #sw-read a line' },
    { name: 'slider mark at the value', file: ctl, text: "String(share(s.length ? this.stopAt(d) : d))", with: 'String(share(at))', suite: 'controls', check: 'slider mark: #sw-read a line' },
    { name: 'slider mark stop by its value', file: ctl, text: "String(share(s.length ? this.stopAt(d) : d))", with: 'String(share(d))', suite: 'controls', check: 'slider mark: #sw-cache a line' },
    { name: 'slider mark option dead', file: 'kit/configurator/recipes/slider.js', text: "mark = o.mark === 'on' ? ' mark' : '';", with: "mark = '';", suite: 'configurator', check: 'slider: mark=on changes' },
    // The place picker (H4, item 13).
    { name: 'place two across', file: css, text: 'hk-place { display: grid; grid-template-columns: repeat(3, 1fr);', with: 'hk-place { display: grid; grid-template-columns: repeat(2, 1fr);', suite: 'controls', check: 'place picker: three across' },
    { name: 'place 8 apart', file: css, text: 'repeat(3, 1fr); gap: 6px; min-width: 0;', with: 'repeat(3, 1fr); gap: 8px; min-width: 0;', suite: 'controls', check: 'place picker: three across' },
    { name: 'place 36 high', file: css, text: 'position: relative; height: 40px; padding: 0;', with: 'position: relative; height: 36px; padding: 0;', suite: 'controls', check: 'place picker: three across' },
    { name: 'place mark 16 wide', file: css, text: 'width: 14px; height: 5px; border-radius: 3px; background: var(--text-faint);', with: 'width: 16px; height: 5px; border-radius: 3px; background: var(--text-faint);', suite: 'controls', check: 'place picker: the mark' },
    { name: 'place mark 6 from the top', file: css, text: 'hk-place > button[data-value^="t"] > span { top: 7px; }', with: 'hk-place > button[data-value^="t"] > span { top: 6px; }', suite: 'controls', check: 'place picker: the mark' },
    { name: 'place mark 8 from the bottom', file: css, text: 'hk-place > button[data-value^="b"] > span { bottom: 7px; }', with: 'hk-place > button[data-value^="b"] > span { bottom: 8px; }', suite: 'controls', check: 'place picker: the mark' },
    { name: 'place mark 7 from the side', file: css, text: 'hk-place > button[data-value$="l"] > span { left: 8px; }', with: 'hk-place > button[data-value$="l"] > span { left: 7px; }', suite: 'controls', check: 'place picker: the mark' },
    { name: 'place mark off centre', file: css, text: 'hk-place > button[data-value$="c"] > span { left: calc(50% - 7px); }', with: 'hk-place > button[data-value$="c"] > span { left: calc(50% - 6px); }', suite: 'controls', check: 'place picker: the mark' },
    { name: 'place chosen edge grey', file: css, text: 'hk-place > button[aria-checked="true"] { border-color: var(--accent);', with: 'hk-place > button[aria-checked="true"] {', suite: 'controls', check: 'place picker: the chosen one' },
    { name: 'place chosen mark faint', file: css, text: 'hk-place > button[aria-checked="true"] > span { background: var(--accent); }', with: '', suite: 'controls', check: 'place picker: the chosen one' },
    { name: 'place no shade under the pointer', file: css, text: 'hk-place > button:hover { background: var(--hover); }', with: '', suite: 'controls', check: 'place picker: under the pointer' },
    { name: 'place every one tabbed', file: ctl, text: "b.tabIndex = on || (!chosen && b.dataset.value === 'tl') ? 0 : -1;", with: 'b.tabIndex = 0;', suite: 'controls', check: 'place picker: the chosen one' },
    { name: 'place reset by its key', file: ctl, text: 'label: (el, d) => placeNames[d] ?? d,', with: 'label: (el, d) => d,', suite: 'controls', check: 'place picker: its name the row' },
    { name: 'place row unsaid', file: ctl, text: 'if (said) said.textContent = this.name;', with: '', suite: 'controls', check: 'place picker: its name the row' },
    { name: 'place no tooltip', file: ctl, text: 'b.dataset.tip = placeNames[p];', with: '', suite: 'controls', check: 'place picker: under the pointer' },
    { name: 'place click unsaid', file: ctl, text: 'if (b && b.dataset.value !== this.value) this.choose(b.dataset.value, false);', with: 'if (b && b.dataset.value !== this.value) this.value = b.dataset.value;', suite: 'controls', check: 'place picker: a click chooses' },
    { name: 'place up and down in a line', file: ctl, text: 'ArrowDown: (at + 3) % 6, ArrowUp: (at + 3) % 6', with: 'ArrowDown: (at + 1) % 6, ArrowUp: (at + 5) % 6', suite: 'controls', check: 'place picker: → and ←' },
    { name: 'place focus left behind', file: ctl, text: 'if (focus) this.querySelector(`button[data-value="${v}"]`).focus();', with: '', suite: 'controls', check: 'place picker: → and ←' },
    // The stepper (H4, item 14).
    { name: 'stepper arrows 8 from the middle', file: css, text: '.hk-stepper-row { display: flex; align-items: center; gap: 6px; }', with: '.hk-stepper-row { display: flex; align-items: center; gap: 8px; }', suite: 'controls', check: 'stepper: ‹ and › the icon buttons 40' },
    { name: 'stepper two lines 48 high', file: css, text: '.hk-stepper-middle.hk-two-lines { height: 52px; }', with: '.hk-stepper-middle.hk-two-lines { height: 48px; }', suite: 'controls', check: 'stepper: the middle 52' },
    { name: 'stepper middle padded 12 at its start', file: css, text: 'height: var(--control-height); padding: 0 var(--space-3) 0 14px;', with: 'height: var(--control-height); padding: 0 var(--space-3);', suite: 'controls', check: 'stepper: the middle 52' },
    { name: 'stepper middle on the card\'s ground', file: css, text: 'border: 0; border-radius: var(--radius); background: var(--surface); color: var(--text); text-align: left;', with: 'border: 0; border-radius: var(--radius); background: transparent; color: var(--text); text-align: left;', suite: 'controls', check: 'stepper: the middle 52' },
    { name: 'stepper no shade under the pointer', file: css, text: '.hk-stepper-middle:is(:hover, [aria-expanded="true"])', with: '.hk-stepper-middle:is([aria-expanded="true"])', suite: 'controls', check: 'stepper: the middle --surface-low under the pointer' },
    { name: 'stepper heading regular', file: css, text: '.hk-stepper-heading { font-size: var(--type-body); font-weight: var(--weight-strong); }', with: '.hk-stepper-heading { font-size: var(--type-body); }', suite: 'controls', check: 'stepper: the middle 52' },
    { name: 'stepper line in full ink', file: css, text: '.hk-stepper-line { font-size: var(--type-small); color: var(--text-muted); }', with: '.hk-stepper-line { font-size: var(--type-small); }', suite: 'controls', check: 'stepper: the middle 52' },
    { name: 'stepper chevron 20', file: css, text: '.hk-stepper-middle > .hk-icon { width: 18px; height: 18px;', with: '.hk-stepper-middle > .hk-icon { width: 20px; height: 20px;', suite: 'controls', check: 'stepper: the middle 52' },
    { name: 'stepper chevron with no list', file: css, text: '.hk-stepper-middle:not(.hk-opens) > .hk-icon { display: none; }', with: '', suite: 'controls', check: 'stepper: one line 40 high' },
    { name: 'stepper search blind to its heading', file: ctl, text: 'const text = `${this.#heading(item)} ${item.number ?? item.value}', with: 'const text = `${item.number ?? item.value}', suite: 'controls', check: 'stepper: its words found in a row\'s heading' },
    { name: 'stepper field change rises', file: ctl, text: "this.field.addEventListener('change', e => e.stopPropagation());", with: '', suite: 'controls', check: 'stepper: its words found in a row\'s heading' },
    { name: 'stepper Esc folds in its box alone', file: ctl, text: 'this.folds = e => {', with: 'this.folds = e => { if (!this.box.contains(e.target)) return;', suite: 'controls', check: 'stepper: Esc folds the list with the focus beside it' },
    { name: 'stepper Esc reaches the app', file: ctl, text: 'if (layer && !layer.contains(this)) return;', with: 'if (layer && !layer.contains(this)) return; if (!this.box.contains(e.target)) return void (this.open = false);', suite: 'controls', check: 'stepper: Esc folds the list with the focus beside it' },
    { name: 'stepper Esc taken from a layer over it', file: ctl, text: 'if (layer && !layer.contains(this)) return;', with: '', suite: 'controls', check: 'stepper: Esc in a layer over its open list' },
    { name: 'stepper Esc left to its own layer', file: ctl, text: 'if (layer && !layer.contains(this)) return;', with: 'if (layer) return;', suite: 'controls', check: 'stepper: inside a layer, Esc folds its list' },
    { name: 'stepper Esc takes the focus', file: ctl, text: 'if (inside) this.middle.focus();', with: 'this.middle.focus();', suite: 'controls', check: 'stepper: Esc folds the list with the focus beside it' },
    { name: 'stepper keys unnamed', file: ctl, text: 'else if (key) b.dataset.tip = `${way} ${step} (${keyName(key)})`;', with: '', suite: 'controls', check: 'stepper: the app\'s keys named' },
    { name: 'stepper chevron not turned', file: css, text: '.hk-stepper-middle[aria-expanded="true"] > .hk-icon { transform: rotate(180deg); }', with: '', suite: 'controls', check: 'stepper: open, the middle' },
    { name: 'stepper list 8 under the middle', file: css, text: 'gap: var(--space-2); margin-top: 10px; }', with: 'gap: var(--space-2); margin-top: 8px; }', suite: 'controls', check: 'stepper: 10 under it' },
    { name: 'stepper list 300 high', file: css, text: '.hk-stepper-box > .hk-scroll { max-height: 260px; }', with: '.hk-stepper-box > .hk-scroll { max-height: 300px; }', suite: 'controls', check: 'stepper: 10 under it' },
    { name: 'stepper rows 32', file: css, text: 'flex: none; min-height: 36px; padding: 6px 10px;', with: 'flex: none; min-height: 32px; padding: 6px 10px;', suite: 'controls', check: 'stepper: the current row in view' },
    { name: 'stepper row words at its top', file: css, text: 'display: flex; align-items: center; gap: var(--space-3); flex: none; min-height: 36px;', with: 'display: flex; align-items: baseline; gap: var(--space-3); flex: none; min-height: 36px;', suite: 'controls', check: 'stepper: the current row in view' },
    { name: 'stepper rows all laid out', file: css, text: 'content-visibility: auto; contain-intrinsic-size: auto 24px;', with: '', suite: 'controls', check: 'stepper: 5000 rows' },
    { name: 'stepper rows not drawn taken at 48', file: css, text: 'content-visibility: auto; contain-intrinsic-size: auto 24px;', with: 'content-visibility: auto; contain-intrinsic-size: auto 36px;', suite: 'controls', check: 'stepper: opening scrolls the list alone' },
    { name: 'stepper opening moves the page', file: ctl, text: 'this.list.scrollTop += mid(current) - mid(this.list);', with: "current.scrollIntoView({ block: 'center' });", suite: 'controls', check: 'stepper: opening scrolls the list alone' },
    { name: 'stepper current in the accent\'s tint', file: css, text: '.hk-stepper-list > button[aria-current="true"] { background: var(--hairline-strong);', with: '.hk-stepper-list > button[aria-current="true"] { background: var(--accent-soft);', suite: 'controls', check: 'stepper: the current row in view' },
    { name: 'stepper number in 36', file: css, text: '.hk-stepper-number { flex: none; min-width: 42px;', with: '.hk-stepper-number { flex: none; min-width: 36px;', suite: 'controls', check: 'stepper: the current row in view' },
    { name: 'stepper nothing found to the left', file: css, text: 'padding: var(--space-3); color: var(--text-faint); text-align: center; }', with: 'padding: var(--space-3); color: var(--text-faint); }', suite: 'controls', check: 'stepper: nothing found' },
    { name: 'stepper widens its column', file: css, text: 'hk-stepper { display: block; min-width: 0; contain: inline-size; }', with: 'hk-stepper { display: block; min-width: 0; }', suite: 'controls', check: 'stepper: the middle closes it again; the row never moves' },
    { name: 'stepper greyed with no why', file: ctl, text: 'if (end) b.dataset.tip = `This is the ${why} ${step}`;', with: 'if (false) delete b.dataset.tip;', suite: 'controls', check: 'stepper: no step that way' },
    { name: 'stepper arrow never greyed', file: ctl, text: "b.setAttribute('aria-disabled', String(end));", with: "b.setAttribute('aria-disabled', 'false');", suite: 'controls', check: 'stepper: no step that way' },
    { name: 'stepper one line as two', file: ctl, text: "this.middle.classList.toggle('hk-two-lines', !!line);", with: "this.middle.classList.toggle('hk-two-lines', true);", suite: 'controls', check: 'stepper: one line 40 high' },
    { name: 'stepper heading the number alone', file: ctl, text: 'return item.heading ?? `${step[0].toUpperCase() + step.slice(1)} ${item.number ?? item.value}`;', with: 'return item.heading ?? String(item.number ?? item.value);', suite: 'controls', check: 'stepper: the middle 52' },
    { name: 'stepper step unsaid', file: ctl, text: "if (!this.#items) return say(this, 'step', by);", with: 'if (!this.#items) return;', suite: 'controls', check: 'stepper: without items an arrow says step' },
    { name: 'stepper change unsaid', file: ctl, text: "if (to) { this.value = to.value; say(this, 'change', this.value); }", with: 'if (to) this.value = to.value;', suite: 'controls', check: 'stepper: › steps' },
    { name: 'stepper search not emptied', file: ctl, text: "this.field.value = '';", with: '', suite: 'controls', check: 'stepper: opened again its search empty' },
    { name: 'stepper search not focused', file: ctl, text: '        this.field.focus();', with: '', suite: 'controls', check: 'stepper: 10 under it' },
    { name: 'stepper search keeps the scroll', file: ctl, text: 'if (this.field.value.trim()) this.list.scrollTop = 0; else this.#centre();', with: 'if (!this.field.value.trim()) this.#centre();', suite: 'controls', check: 'stepper: the words show what is found from its first row' },
    { name: 'stepper search emptied not centred', file: ctl, text: 'if (this.field.value.trim()) this.list.scrollTop = 0; else this.#centre();', with: 'this.list.scrollTop = 0;', suite: 'controls', check: 'stepper: the words show what is found from its first row' },
    { name: 'stepper not scrolled to the current', file: ctl, text: 'this.list.scrollTop += mid(current) - mid(this.list);', with: '', suite: 'controls', check: 'stepper: the current row in view' },
    { name: 'stepper finds by number alone', file: ctl, text: "${item.number ?? item.value} ${item.name ?? ''}`.toLowerCase();", with: "${item.number ?? item.value}`.toLowerCase();", suite: 'controls', check: 'stepper: the words find the rows' },
    { name: 'stepper nothing found unsaid', file: ctl, text: "this.box.querySelector('.hk-stepper-empty').hidden = found > 0;", with: "this.box.querySelector('.hk-stepper-empty').hidden = true;", suite: 'controls', check: 'stepper: nothing found' },
    { name: 'stepper not chosen from the field', file: ctl, text: 'chooseFrom(this.field, { within: this.list,', with: '({ within: this.list,', suite: 'controls', check: 'stepper: ↓ and ↑' },
    { name: 'stepper rows in the Tab order', file: ctl, text: 'role="option" aria-selected="false" tabindex="-1"', with: 'role="option" aria-selected="false"', suite: 'controls', check: 'stepper: ↓ and ↑' },
    { name: 'stepper list not a listbox', file: ctl, text: 'hk-stepper-list" role="listbox"></div>', with: 'hk-stepper-list"></div>', suite: 'controls', check: 'stepper: ↓ and ↑' },
    { name: 'stepper chosen unshaded', file: css, text: '.hk-stepper-list > button:is(:hover, :focus-visible, [data-hk-chosen])', with: '.hk-stepper-list > button:is(:hover, :focus-visible)', suite: 'controls', check: 'stepper: ↓ and ↑' },
    { name: 'stepper Enter picks nothing', file: ctl, text: 'act: b => this.pick(b.dataset.value), leaveTo: this.box });', with: 'act: () => {}, leaveTo: this.box });', suite: 'controls', check: 'stepper: Enter picks' },
    { name: 'stepper picked stays open', file: ctl, text: 'pick(v) {', with: 'pick(v) { const box = this.box; queueMicrotask(() => { box.hidden = false; });', suite: 'controls', check: 'stepper: Enter picks' },
    { name: 'stepper Esc unheard', file: ctl, text: "if (e.key !== 'Escape' || e.defaultPrevented || !this.open) return;", with: 'return;', suite: 'controls', check: 'stepper: Esc closes' },
    { name: 'stepper Esc kept by the field', file: ctl, text: "input.closest('dialog, [popover], hk-stepper')) return;", with: "input.closest('dialog, [popover]')) return;", suite: 'controls', check: 'stepper: Esc closes' },
    { name: 'stepper current row left behind', file: ctl, text: "if (b.dataset.value === this.value) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');", with: '', suite: 'controls', check: 'stepper: opened again its search empty' },
    // A dialog's title with ×, and the wide dialog (H4, item 15).
    { name: 'dialog wide 520', file: css, text: '.hk-dialog.hk-wide { width: min(560px,', with: '.hk-dialog.hk-wide { width: min(520px,', suite: 'layers', check: 'dialog, wide: 560 wide' },
    { name: 'dialog × under the title', file: css, text: 'grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: var(--space-3); margin-bottom: -2px; }', with: 'grid-template-columns: minmax(0, 1fr); align-items: center; column-gap: var(--space-3); margin-bottom: -2px; }', suite: 'layers', check: 'dialog head: the title 18 px 600' },
    { name: 'dialog × off the title\'s line', file: css, text: 'grid-template-columns: minmax(0, 1fr) auto; align-items: center;', with: 'grid-template-columns: minmax(0, 1fr) auto; align-items: start;', suite: 'layers', check: 'dialog head: the title 18 px 600' },
    { name: 'dialog head 16 above what follows', file: css, text: 'column-gap: var(--space-3); margin-bottom: -2px; }', with: 'column-gap: var(--space-3); }', suite: 'layers', check: 'dialog head: the hint 8 under' },
    { name: 'dialog hint 12 under', file: css, text: '.hk-dialog-hint { grid-column: 1 / -1; margin: var(--space-2) 0 0;', with: '.hk-dialog-hint { grid-column: 1 / -1; margin: var(--space-3) 0 0;', suite: 'layers', check: 'dialog head: the hint 8 under' },
    { name: 'dialog hint 12 px', file: css, text: 'margin: var(--space-2) 0 0; font-size: var(--type-secondary); color: var(--text-faint); }', with: 'margin: var(--space-2) 0 0; font-size: var(--type-small); color: var(--text-faint); }', suite: 'layers', check: 'dialog head: the hint 8 under' },
    { name: 'dialog hint muted', file: css, text: 'margin: var(--space-2) 0 0; font-size: var(--type-secondary); color: var(--text-faint); }', with: 'margin: var(--space-2) 0 0; font-size: var(--type-secondary); color: var(--text-muted); }', suite: 'layers', check: 'dialog head: the hint 8 under' },
    { name: 'dialog reset beside the main', file: css, text: '.hk-dialog-actions > .hk-button.quiet:first-child { margin-right: auto; }', with: '', suite: 'layers', check: 'dialog foot: the reset at its start' },
    { name: 'dialog focus on its ×', file: lay, text: 'el.showModal(); pastTheHead(el);', with: 'el.showModal();', suite: 'layers', check: 'dialog head: opened, focus past the ×' },
    { name: 'dialog focus kept in the head', file: lay, text: ".find(c => !c.closest('.hk-dialog-head') && !c.disabled", with: '.find(c => !c.disabled', suite: 'layers', check: 'dialog head: opened, focus past the ×' },
    // Where a dialog's field starts (H8, Sonora's Go to page): a name's caret after it, a number selected.
    { name: 'dialog caret left at the start', file: lay, text: 'el.showModal(); pastTheHead(el); caretAtEnd(el); }', with: 'el.showModal(); pastTheHead(el); }', suite: 'layers', check: 'dialog: its field opens with the caret after its text, nothing selected' },
    { name: 'dialog number unselected', file: lay, text: " && !field.closest('hk-number, hk-slider')) {", with: ') {', suite: 'layers', check: 'dialog: a number field it opens on has its value selected' },
    { name: 'dialog number not selected on focus', file: ctl, text: "this.box.addEventListener('focus', () => this.box.select()); // what it holds, so typing replaces it", with: '', suite: 'layers', check: 'dialog: a number field it opens on has its value selected' },
    { name: 'dialog name selected as a number', file: lay, text: " && !field.closest('hk-number, hk-slider')) {", with: ') { if (field.closest(\'hk-field\')) { field.select(); return; }', suite: 'layers', check: 'dialog: its field opens with the caret after its text, nothing selected' },
    { name: 'dialog wide option dead', file: 'kit/configurator/recipes/dialog.js', text: "o.width === 'on' ? ' hk-wide' : ''", with: "''", suite: 'configurator', check: 'dialog: width=on changes' },
    { name: 'dialog stage × unsaid', file: 'kit/configurator/recipes/dialog.js', text: 'said.textContent = `The dialog said leave: ${e.detail.value}`;', with: '', suite: 'configurator', check: 'dialog stage: its × closes it' },
    // The shell: the top bar and the rail (H5, item 1), parts the shell places, a pattern (item 20).
    { name: 'a colour under the shell', file: css, text: '.hk-shell { display: grid; grid-template-columns: minmax(0, 1fr); min-height: 100vh; }', with: '.hk-shell { display: grid; grid-template-columns: minmax(0, 1fr); min-height: 100vh; background: var(--bg); }', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    { name: 'a font under the shell', file: css, text: '.hk-shell:has(> .hk-rail) { grid-template-columns: auto minmax(0, 1fr); }', with: '.hk-shell:has(> .hk-rail) { grid-template-columns: auto minmax(0, 1fr); font-size: var(--type-secondary); }', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    { name: "top bar's page draws a rail", file: 'kit/configurator/recipes/topbar.js', text: "const asTopBar = { kind: 'top' };", with: "const asTopBar = { kind: 'rail' };", suite: 'configurator', check: 'top bar stage: 60 high' },
    { name: "rail's page draws a top bar", file: 'kit/configurator/recipes/rail.js', text: "const asRail = { kind: 'rail' };", with: "const asRail = { kind: 'top' };", suite: 'configurator', check: 'rail stage: 80 wide' },
    { name: "shell's page without the kits' defaults", file: 'kit/configurator/recipes/shell.js', text: "    markup: (o, how) => draw({ ...kits, ...o }, how),", with: '    markup: (o, how) => draw(o, how),', suite: 'configurator', check: 'shell: kind=rail changes' },
    { name: 'shell top bar 56 high', file: css, text: 'minmax(240px, 480px) minmax(var(--hk-side, max-content), 1fr); height: 60px;', with: 'minmax(240px, 480px) minmax(var(--hk-side, max-content), 1fr); height: 56px;', suite: 'configurator', check: 'top bar stage: 60 high' },
    { name: 'shell field 400', file: css, text: 'minmax(240px, 480px) minmax(var(--hk-side, max-content), 1fr); height', with: 'minmax(240px, 400px) minmax(var(--hk-side, max-content), 1fr); height', suite: 'configurator', check: 'top bar stage: 60 high' },
    { name: 'shell field off the middle', file: css, text: 'minmax(240px, 480px) minmax(var(--hk-side, max-content), 1fr); height', with: 'minmax(240px, 480px) minmax(var(--hk-side, max-content), 2fr); height', suite: 'configurator', check: 'top bar stage: 60 high' },
    // The top bar narrowing and the rail's places in the middle (H5, item 1, the owner's look); the
    // field truly centred, leaning the app's pick (H8, the owner, 12-04).
    { name: 'shell field over the sides', file: css, text: 'grid-template-columns: minmax(var(--hk-side, max-content), 1fr) minmax(240px, 480px)', with: 'grid-template-columns: minmax(0, 1fr) minmax(240px, 480px)', suite: 'configurator', check: 'top bar stage, narrowing' },
    { name: 'shell field 16 from the sides', file: css, text: 'display: grid; align-items: center; column-gap: var(--space-5);', with: 'display: grid; align-items: center; column-gap: var(--space-4);', suite: 'configurator', check: 'top bar stage, narrowing' },
    { name: 'shell field leaning unpicked', file: 'kit/web/topbar.js', text: '    centre(bar);', with: '', suite: 'configurator', check: 'top bar stage, narrowing' },
    { name: 'shell sides as wide as the end', file: 'kit/web/topbar.js', text: "Math.max(...['start', 'end'].map(", with: "Math.max(...['end'].map(", suite: 'configurator', check: 'top bar stage, narrowing' },
    { name: 'shell lean ignored', file: 'kit/web/topbar.js', text: "    if (bar.matches('.hk-lean')) return;", with: '', suite: 'configurator', check: 'top bar stage, leaning' },
    { name: 'shell lean option dead', file: 'kit/configurator/recipes/shell.js', text: "const lean = o.lean === 'on' ? ' hk-lean' : '';", with: "const lean = '';", suite: 'configurator', check: 'top bar stage, leaning' },
    { name: 'shell places at the top though middle', file: css, text: '.hk-rail.hk-middle > .hk-rail-places { grid-row: 2; }', with: '', suite: 'configurator', check: 'rail stage: the places in the middle' },
    { name: 'shell middle foot under the places', file: css, text: '.hk-rail.hk-middle > .hk-rail-foot { grid-row: 3; align-self: end; margin-top: var(--space-5); }', with: '.hk-rail.hk-middle > .hk-rail-foot { grid-row: 3; margin-top: var(--space-5); }', suite: 'configurator', check: 'rail stage: the places in the middle' },
    { name: 'shell middle foot 32 under', file: css, text: '.hk-rail.hk-middle > .hk-rail-foot { grid-row: 3; align-self: end; margin-top: var(--space-5); }', with: '.hk-rail.hk-middle > .hk-rail-foot { grid-row: 3; align-self: end; margin-top: 32px; }', suite: 'configurator', check: 'rail stage: the places truly centred' },
    { name: 'shell middle places to the foot', file: css, text: '.hk-rail.hk-middle > .hk-rail-foot { grid-row: 3; align-self: end; margin-top: var(--space-5); }', with: '.hk-rail.hk-middle > .hk-rail-foot { grid-row: 3; align-self: end; }', suite: 'configurator', check: 'rail stage: the places rise' },
    { name: 'shell middle places under the foot', file: css, text: 'grid-template-rows: minmax(0, 1fr) auto minmax(max-content, 1fr);', with: 'grid-template-rows: minmax(0, 1fr) auto minmax(0, 1fr);', suite: 'configurator', check: 'rail stage: the places rise' },
    { name: 'shell middle option dead', file: 'kit/configurator/recipes/shell.js', text: "o.middle === 'on' ? ' hk-middle' : ''", with: "''", suite: 'configurator', check: 'rail stage: the places in the middle' },
    { name: 'shell name in the accent', file: css, text: 'color: var(--text); font-size: 16px; font-weight: var(--weight-title);', with: 'color: var(--accent); font-size: 16px; font-weight: var(--weight-title);', suite: 'configurator', check: 'top bar stage: 60 high' },
    { name: 'shell top bar scrolls away', file: css, text: 'position: sticky; top: 0; z-index: 5; box-sizing: border-box; display: grid;', with: 'position: relative; z-index: 5; box-sizing: border-box; display: grid;', suite: 'configurator', check: 'top bar stage: stays at the top' },
    { name: 'shell switch place shown flat', file: css, text: '.hk-place-switch[data-hk-marked]::before { border-radius: var(--radius-pill); background: var(--surface-variant);', with: '.hk-place-switch[data-hk-marked]::before { border-radius: var(--radius-pill); background: var(--surface-high);', suite: 'configurator', check: 'top bar stage: the places a switch' },
    { name: 'shell switch place shown on its own ground', file: css, text: '.hk-segmented[data-hk-marked] > button[aria-checked="true"], .hk-place-switch[data-hk-marked] > a[aria-current="page"],', with: '.hk-segmented[data-hk-marked] > button[aria-checked="true"],', suite: 'configurator', check: 'top bar stage: the places a switch' },
    { name: 'shell switch unmarked', file: 'kit/web/marker.js', text: "const groups = '.hk-segmented:not(.hk-apart), .hk-place-switch, .hk-tabs,", with: "const groups = '.hk-segmented:not(.hk-apart), .hk-tabs,", suite: 'configurator', check: 'top bar stage: the places a switch' },
    { name: 'shell switch 38 high', file: css, text: 'gap: 2px; padding: 3px; box-sizing: border-box; height: var(--control-height);', with: 'gap: 2px; padding: 3px; box-sizing: border-box; height: 38px;', suite: 'configurator', check: 'top bar stage: the places a switch' },
    { name: 'shell icons 8 apart', file: css, text: '.hk-topbar-end { grid-column: 3; justify-content: flex-end; gap: var(--space-1); }', with: '.hk-topbar-end { grid-column: 3; justify-content: flex-end; gap: var(--space-2); }', suite: 'configurator', check: 'top bar stage: the places a switch' },
    { name: 'shell wide field 560', file: css, text: 'minmax(320px, 640px)', with: 'minmax(320px, 560px)', suite: 'configurator', check: 'top bar stage, an address' },
    { name: 'shell rail 72 wide', file: css, text: 'gap: var(--space-1); width: 80px; height: 100vh;', with: 'gap: var(--space-1); width: 72px; height: 100vh;', suite: 'configurator', check: 'rail stage: 80 wide' },
    { name: 'shell places 8 apart', file: css, text: '.hk-rail-places, .hk-rail-foot { display: flex; flex-direction: column; gap: var(--space-1); }', with: '.hk-rail-places, .hk-rail-foot { display: flex; flex-direction: column; gap: var(--space-2); }', suite: 'configurator', check: 'rail stage: 80 wide' },
    { name: 'shell place 60 high', file: css, text: 'width: 64px; height: 56px; padding: 0;', with: 'width: 64px; height: 60px; padding: 0;', suite: 'configurator', check: 'rail stage: 80 wide' },
    { name: 'shell place shown icon in ink', file: css, text: ':is(.hk-place, .hk-tab)[aria-current="page"] .hk-icon { color: var(--accent); }', with: '', suite: 'configurator', check: 'rail stage: the place shown' },
    { name: 'shell place shown on the hover shade', file: css, text: ':is(.hk-rail-places, .hk-rail-foot)[data-hk-marked]::before { border-radius: var(--radius); background: var(--surface-high); }', with: ':is(.hk-rail-places, .hk-rail-foot)[data-hk-marked]::before { border-radius: var(--radius); background: var(--hover); }', suite: 'configurator', check: 'rail stage: the place shown' },
    { name: 'shell place shown on its own ground', file: css, text: '.hk-tabs[data-hk-marked] > .hk-tab[aria-current="page"], :is(.hk-rail-places, .hk-rail-foot)[data-hk-marked] > .hk-place[aria-current="page"] { background: transparent;', with: '.hk-tabs[data-hk-marked] > .hk-tab[aria-current="page"] { background: transparent;', suite: 'configurator', check: 'rail stage: the place shown' },
    { name: 'shell rail unmarked', file: 'kit/web/marker.js', text: ".hk-tabs, .hk-rail-places, .hk-rail-foot';", with: ".hk-tabs';", suite: 'configurator', check: 'rail stage: the place shown' },
    { name: 'shell rail marker off its group', file: css, text: '.hk-tabs, .hk-rail-places, .hk-rail-foot) { position: relative; isolation: isolate; }', with: '.hk-tabs) { position: relative; isolation: isolate; }', suite: 'configurator', check: 'rail stage: the place shown' },
    // The rail's places and its foot each a group (the owner, 11-24): the foot's places take a block of
    // their own, and the one left goes.
    { name: 'shell rail foot unmarked', file: 'kit/web/marker.js', text: ".hk-rail-places, .hk-rail-foot';", with: ".hk-rail-places';", suite: 'configurator', check: 'rail stage: its places and its foot each a group' },
    { name: 'shell rail shade snaps with none chosen', file: css, text: ':is(.hk-segmented[data-hk-marked], .hk-place-switch, .hk-tabs, .hk-rail-places, .hk-rail-foot) > * {', with: ':is(.hk-segmented, .hk-place-switch, .hk-tabs, .hk-rail-places, .hk-rail-foot)[data-hk-marked] > * {', suite: 'configurator', check: 'rail stage: its places and its foot each a group' },
    { name: 'marker left behind', file: 'kit/web/marker.js', text: "{ if (!on) g.removeAttribute('data-hk-marked'); return; }", with: '{ return; }', suite: 'configurator', check: 'rail stage: its places and its foot each a group' },
    { name: 'shell place icon 24', file: css, text: '.hk-place .hk-icon { width: 22px; height: 22px; }', with: '.hk-place .hk-icon { width: 24px; height: 24px; }', suite: 'configurator', check: 'rail stage: the place shown' },
    { name: 'shell place word 13 px', file: css, text: 'font: var(--weight-strong) var(--type-small)/1.2 var(--font);', with: 'font: var(--weight-strong) var(--type-secondary)/1.2 var(--font);', suite: 'configurator', check: 'rail stage: the place shown' },
    { name: 'shell rail foot under the places', file: css, text: '.hk-rail-foot { margin-top: auto; }', with: '', suite: 'configurator', check: 'rail stage: the place shown' },
    { name: 'shell rail over the page', file: css, text: '.hk-shell:has(> .hk-rail) { grid-template-columns: auto minmax(0, 1fr); }', with: '', suite: 'configurator', check: 'rail stage: beside it the top line' },
    { name: 'shell place no shade', file: css, text: ':is(.hk-place, .hk-tab):hover { background: var(--hover); color: var(--text); text-decoration: none; }', with: '', suite: 'configurator', check: 'rail stage: the pointer\'s shade' },
    { name: 'shell rail scrolls away', file: css, text: 'position: sticky; top: 0; z-index: 6; align-self: start;', with: 'position: relative; z-index: 6; align-self: start;', suite: 'configurator', check: 'rail stage: it and the top line stay' },
    { name: 'shell rail option dead', file: 'kit/configurator/recipes/shell.js', text: "if (o.kind === 'rail') {", with: 'if (false) {', suite: 'configurator', check: 'shell: kind=rail changes' },
    { name: 'shell address option dead', file: 'kit/configurator/recipes/shell.js', text: "const wide = o.field === 'on' ? ' hk-wide' : '';", with: "const wide = '';", suite: 'configurator', check: 'top bar stage, an address' },
    { name: 'shell stage place unsaid', file: 'kit/configurator/recipes/shell.js', text: 'said.textContent = `${names[place.dataset.place]} shown`;', with: '', suite: 'configurator', check: 'top bar stage: pressing the Library' },
    { name: 'shell place shown kept on another', file: 'kit/configurator/recipes/shell.js', text: "p.setAttribute('aria-current', 'page'); else p.removeAttribute('aria-current');", with: "p.setAttribute('aria-current', 'page');", suite: 'configurator', check: 'top bar stage: pressing the Library' },
    // The top bar below its least: what gives way (H5, item 1, the owner's second look).
    { name: 'shell gives option dead', file: 'kit/configurator/recipes/shell.js', text: "const gives = o.gives === 'words-more-search' ? '' :", with: "const gives = true ? '' :", suite: 'configurator', check: 'topbar: gives=more-search changes' },
    // The app's content its own, in its markup, the kit's default where it writes none (H5, item 1).
    { name: 'shell kit order unused', file: 'kit/web/topbar.js', text: '(bar.dataset.hkGiveWay ?? giveWayDefault)', with: "(bar.dataset.hkGiveWay ?? '')", suite: 'configurator', check: 'top bar stage at 400: all three ways taken' },
    { name: 'shell fold turns ignored', file: 'kit/web/topbar.js', text: 'const turn = i => Number(i.dataset.hkFold) || Infinity;', with: 'const turn = () => Infinity;', suite: 'configurator', check: 'top bar stage at 400, the bell to fold first' },
    { name: 'shell fold turns unwritten', file: 'kit/configurator/recipes/shell.js', text: "o.fold === kits ? '' :", with: "true ? '' :", suite: 'configurator', check: 'top bar stage at 400, the bell to fold first' },
    { name: 'order row moved ignored', file: 'kit/configurator/app.js', text: "const keys = e.target.localName === 'hk-handle' ? e.detail.value : rows.map(r => r.dataset.key);", with: 'const keys = rows.map(r => r.dataset.key);', suite: 'configurator', check: 'configurator, an order' },
    { name: 'order switch ignored', file: 'kit/configurator/app.js', text: "rows.filter(r => r.querySelector('hk-switch').value === 'on')", with: 'rows.filter(r => r)', suite: 'configurator', check: 'configurator, an order' },
    { name: 'order focus lost', file: 'kit/configurator/app.js', text: "const key = e.target.closest('.hk-row').dataset.key;", with: "const key = 'none';", suite: 'configurator', check: 'configurator, an order' },
    // The stage opened as a window of its own (H5, item 1, the owner's second look).
    { name: 'stage window not followed', file: 'kit/configurator/app.js', text: '    if (shownWindow() && configurable.has(state.part.id)) stageWindow.location.replace(new URL(stageUrl(state), location.href));', with: '', suite: 'configurator', check: 'configurator, Open as a window: the stage' },
    { name: 'stage window unpainted', file: 'kit/configurator/stage.html', text: '    opener?.postMessage({ stageShown: true }, location.origin);', with: '', suite: 'configurator', check: 'configurator, Open as a window: the stage' },
    { name: 'stage window size unasked', file: 'kit/configurator/app.js', text: 'stageWindow = open(stageUrl(state), stageWindowName, `popup,${size}`);', with: "stageWindow = open(stageUrl(state), stageWindowName, 'popup');", suite: 'configurator', check: 'configurator, Open as a window: the stage' },
    { name: 'order reset never shown', file: 'kit/configurator/app.js', text: 'list.atDefault = () => list.dataset.value === list.dataset.default;', with: 'list.atDefault = () => true;', suite: 'configurator', check: 'configurator, an order' },
    { name: 'shell words kept', file: css, text: '.hk-topbar[data-hk-gave~="words"] .hk-place-switch > a { gap: 0; padding: 0 12px; font-size: 0; }', with: '', suite: 'configurator', check: 'top bar stage at 600, words, more, search' },
    { name: 'shell words cut', file: css, text: '.hk-topbar[data-hk-gave~="words"] .hk-place-switch > a { gap: 0; padding: 0 12px; font-size: 0; }', with: '.hk-topbar[data-hk-gave~="words"] .hk-place-switch > a { gap: 0; padding: 0 12px; width: 40px; overflow: hidden; }', suite: 'configurator', check: 'top bar stage at 600, words, more, search' },
    { name: 'shell words without tooltips', file: 'kit/web/topbar.js', text: "if (!a.hasAttribute('data-tip')) { a.dataset.tip = a.textContent.trim(); a.dataset.hkTipWords = ''; }", with: '', suite: 'configurator', check: 'top bar stage at 600, words, more, search' },
    { name: 'shell folded icons shown', file: css, text: '.hk-topbar-end > [data-hk-folded] { display: none; }', with: '', suite: 'configurator', check: 'top bar stage at 600, words, more, search' },
    { name: 'shell field kept beside its icon', file: css, text: '.hk-topbar[data-hk-gave~="search"] > .hk-topbar-field { display: none; }', with: '', suite: 'configurator', check: 'top bar stage at 600, words, more, search' },
    { name: 'shell every way at once', file: 'kit/web/topbar.js', text: '        if (fits(bar)) break;', with: '', suite: 'configurator', check: 'top bar stage at 600, words, search, more' },
    { name: 'shell ways in a fixed order', file: 'kit/web/topbar.js', text: ".split(/\\s+/).filter(w => ways.includes(w));", with: ".split(/\\s+/).filter(w => ways.includes(w)).sort();", suite: 'configurator', check: 'top bar stage at 600, words, more, search' },
    { name: 'shell bell folds', file: 'kit/web/topbar.js', text: "const foldable = iconsOf(bar).filter(i => !i.hasAttribute('data-hk-stay'));", with: 'const foldable = iconsOf(bar);', suite: 'configurator', check: 'top bar stage at 360' },
    { name: 'shell open field in the end column', file: css, text: '> .hk-topbar-field { display: block; grid-column: auto; position: absolute;', with: '> .hk-topbar-field { display: block; position: absolute;', suite: 'configurator', check: 'top bar stage at 400 with an address' },
    { name: 'shell search icon unfocused field', file: 'kit/web/topbar.js', text: "            bar.querySelector('.hk-topbar-field input')?.focus();", with: '', suite: 'configurator', check: 'top bar stage at 400 with an address' },
    { name: 'shell Esc leaves focus nowhere', file: 'kit/web/topbar.js', text: '    if (icon) quietFocus(icon);', with: '', suite: 'configurator', check: 'top bar stage at 400 with an address' },
    { name: 'shell search icon unfolds', file: 'kit/web/topbar.js', text: '            if (popup) return openDialog(popup, b);', with: '', suite: 'configurator', check: 'top bar stage at 400: the search\'s icon' },
    { name: 'shell search icon no popup sign', file: 'kit/web/topbar.js', text: "            b.setAttribute('aria-haspopup', 'dialog');", with: '', suite: 'configurator', check: 'top bar stage at 400: the search\'s icon' },
    { name: 'shell More items buttons', file: 'kit/web/topbar.js', text: "icon.localName === 'a' && icon.hasAttribute('href') ? 'a' : 'button'", with: "'button'", suite: 'configurator', check: 'top bar stage at 400: More lists' },
    // Opened by a click, hk-menu's openAt makes the items its own (a2716e1); drawn again while open (a mark
    // changed), drawMenu's sync alone does (missed on its first check, the H9 gate, 12-16).
    { name: 'shell More items unmade', file: 'kit/web/topbar.js', text: 'menu.sync();', with: '', suite: 'configurator', check: 'top bar stage at 400, More open, a mark changed' },
    { name: 'More open not drawn again', file: 'kit/web/topbar.js', text: "if (!menu?.matches(':popover-open')) return;", with: 'return;', suite: 'configurator', check: 'top bar stage at 400, More open, a mark changed' },
    { name: 'More drawn again, focus lost', file: 'kit/web/topbar.js', text: 'if (at >= 0) menu.children[at]?.focus();', with: '', suite: 'configurator', check: 'top bar stage at 400, More open, a mark changed' },
    { name: 'shell More item does nothing', file: 'kit/web/topbar.js', text: '    else icon.click();', with: '', suite: 'configurator', check: 'top bar stage at 400: More lists' },
    // An icon's mark kept in More (H9 item 10, 12-14).
    { name: 'shell dot option dead', file: 'kit/configurator/recipes/shell.js', text: "const dot = o => (!o.dot || o.dot === 'none' ? ''", with: "const dot = o => (true ? ''", suite: 'configurator', check: 'topbar: dot=new changes' },
    { name: 'More item drops its dot', file: 'kit/web/topbar.js', text: "        if (mark?.matches('.hk-dot')) item.append(mark.cloneNode());", with: "        if (mark?.matches('.hk-dot')) ;", suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'More item drops its count', file: 'kit/web/topbar.js', text: '            item.append(count);', with: '', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'More item count not small', file: 'kit/web/topbar.js', text: "count.className = `hk-badge small${", with: "count.className = `hk-badge${", suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'More item shows the whole label', file: 'kit/web/topbar.js', text: "name = mark ? words.split(', ')[0] : words;", with: 'name = words;', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'More item label cut', file: 'kit/web/topbar.js', text: "        if (name !== words) item.setAttribute('aria-label', words);", with: '', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'More item hidden dot kept', file: 'kit/web/topbar.js', text: "(.hk-badge.hk-on-icon, .hk-dot):not([hidden])')", with: "(.hk-badge.hk-on-icon, .hk-dot)')", suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'More dot never amber', file: 'kit/web/topbar.js', text: "const warn = marks.some(m => m.matches('.warn'));", with: 'const warn = false;', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'More dot stays', file: 'kit/web/topbar.js', text: "if (!marks.length) { dot?.remove();", with: 'if (!marks.length) {', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'More marks unwatched', file: 'kit/web/topbar.js', text: "        if (end) marksWatcher.observe(", with: '        if (false) marksWatcher.observe(', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'More label unsaid', file: 'kit/web/topbar.js', text: "    if (more.getAttribute('aria-label') !== label) more.setAttribute('aria-label', label);", with: '', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'dot off the corner', file: 'kit/web/kit.css', text: '.hk-icon-button > .hk-dot { position: absolute; top: 7px; right: 7px;', with: '.hk-icon-button > .hk-dot { position: absolute; top: 4px; right: 2px;', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'dot amber unmade', file: 'kit/web/kit.css', text: '.hk-dot.warn { background: var(--warn); }', with: '', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'dot at its item\'s words', file: 'kit/web/kit.css', text: '.hk-menu-item > :is(.hk-dot, .hk-badge.small) { margin-inline-start: auto; }', with: '', suite: 'configurator', check: 'top bar stage at 400, marks folded' },
    { name: 'shell menu links not items', file: lay, text: "get items() { return [...this.querySelectorAll('button, a[href]')]", with: "get items() { return [...this.querySelectorAll('button')]", suite: 'configurator', check: 'top bar stage at 400: More lists' },
    { name: 'shell words not undone', file: 'kit/web/topbar.js', text: "else if (a.hasAttribute('data-hk-tip-words')) { a.removeAttribute('data-tip'); a.removeAttribute('data-hk-tip-words'); }", with: '', suite: 'configurator', check: 'top bar stage wide again' },
    // The bell's count, a badge on an icon's corner (H5, item 4).
    { name: 'bell count in the tint', file: css, text: 'padding: 0 4px; background: var(--accent); color: var(--on-accent);', with: 'padding: 0 4px;', suite: 'configurator', check: 'top bar stage: the bell\'s count on its icon\'s corner' },
    { name: 'bell count at the button\'s corner', file: css, text: 'position: absolute; top: 4px; right: 2px; min-width: 16px;', with: 'position: absolute; top: 0; right: 0; min-width: 16px;', suite: 'configurator', check: 'top bar stage: the bell\'s count on its icon\'s corner' },
    { name: 'bell count 22 high', file: css, text: 'min-width: 16px; height: 16px; padding: 0 4px; background: var(--accent)', with: 'min-width: 16px; padding: 0 4px; background: var(--accent)', suite: 'configurator', check: 'top bar stage: the bell\'s count on its icon\'s corner' },
    { name: 'bell count 18 high', file: css, text: 'min-width: 16px; height: 16px; padding: 0 4px; background: var(--accent)', with: 'min-width: 16px; height: 18px; padding: 0 4px; background: var(--accent)', suite: 'configurator', check: 'top bar stage: the bell\'s count on its icon\'s corner' },
    { name: 'bell count 12 px', file: css, text: 'font-size: var(--type-caption); line-height: 16px; text-shadow: none;', with: 'line-height: 16px; text-shadow: none;', suite: 'configurator', check: 'top bar stage: the bell\'s count on its icon\'s corner' },
    { name: 'bell count off its button', file: css, text: ':is(.hk-icon-button, .hk-place):has(> .hk-badge.hk-on-icon) { position: relative; }', with: '', suite: 'configurator', check: 'top bar stage: the bell\'s count on its icon\'s corner' },
    { name: 'bell count unnamed', file: 'kit/configurator/recipes/shell.js', text: '`New chapters, ${o.count}`', with: "'New chapters'", suite: 'configurator', check: 'top bar stage: the bell\'s count on its icon\'s corner' },
    { name: 'bell count 30 wide', file: css, text: 'right: 2px; min-width: 16px; height: 16px;', with: 'right: 2px; height: 16px;', suite: 'configurator', check: 'top bar stage: the bell\'s count 16 wide' },
    { name: 'bell count shown with none', file: 'kit/configurator/recipes/shell.js', text: "const count = o => (o.count === 'none' ? '' :", with: "const count = o => (false ? '' :", suite: 'configurator', check: 'top bar stage: the bell\'s count 16 wide' },
    { name: 'bell count in the rail at the block\'s corner', file: css, text: '.hk-place > .hk-badge.hk-on-icon { top: 2px; right: 13px; }', with: '', suite: 'configurator', check: 'shell stage: the bell lit while its list is open' },
    { name: 'bell count thickened in the lit block', file: css, text: 'line-height: 16px; text-shadow: none; pointer-events: none;', with: 'line-height: 16px; pointer-events: none;', suite: 'configurator', check: 'shell stage: the bell lit while its list is open' },
    // The bell opening a panel, placed by layers.js, a key's focus on its first control: on the shell's
    // stage. The list in it is the app's (Manhwara's, H5 items 5 and 20, in reviews/h5-2026-11-18/
    // manhwara/); a list's rows' scroll and their end giving way on the list's stage (kind=layer),
    // where the list's look is checked.
    { name: 'bell panel under the rail\'s bell', file: lay, text: "if (opener.matches('.hk-rail-foot > *')) return { anchor: opener, beside: opener.closest('.hk-rail') };", with: '', suite: 'configurator', check: 'shell stage, rail: the bell\'s panel 6 past the rail' },
    { name: 'bell panel off the window beside the rail', file: lay, text: "side = a.top + h <= vh - edge ? 'down' : 'up';", with: "side = 'down';", suite: 'configurator', check: 'shell stage, rail: the bell\'s panel 6 past the rail' },
    { name: 'bell first focus on the act', file: lay, text: "'[autofocus], input, a[href], button:not([aria-disabled=\"true\"])'", with: "'[autofocus], input, button:not([aria-disabled=\"true\"])'", suite: 'configurator', check: 'shell stage, by the keys: Enter on the bell' },
    { name: 'layer rows unbounded', file: css, text: '.hk-in-layer > .hk-scroll { flex: 0 1 auto; max-height: 396px; }', with: '.hk-in-layer > .hk-scroll { flex: 0 1 auto; }', suite: 'list-options', check: 'list in a layer, in their own scroll' },
    { name: 'layer rows a sliver of the seventh', file: css, text: '.hk-in-layer > .hk-scroll { flex: 0 1 auto; max-height: 396px; }', with: '.hk-in-layer > .hk-scroll { flex: 0 1 auto; max-height: 400px; }', suite: 'list-options', check: 'list in a layer, in their own scroll: rows with one grey line' },
    { name: 'layer rows of 78 a sliver of the sixth', file: css, text: '.hk-in-layer > .hk-scroll:has(.hk-row > .hk-row-main > .hk-row-text > :nth-child(3)) { max-height: 390px; }', with: '', suite: 'list-options', check: 'list in a layer, in their own scroll: rows with two grey lines' },
    { name: 'layer rows under the bar', file: css, text: '.hk-in-layer > .hk-scroll:has(> hk-scrollbar:not([hidden])) > .hk-scroll-area { padding-right: var(--space-3); }', with: '', suite: 'list-options', check: 'list in a layer, in their own scroll' },
    { name: 'row end time first', file: css, text: '.hk-row-end-swap .hk-badge { grid-column: 1; min-width: 36px; }', with: '.hk-row-end-swap .hk-badge { grid-column: 3; min-width: 36px; }', suite: 'list-options', check: 'list in a layer, its end giving way: at rest' },
    { name: 'row end time 5 from the badge', file: css, text: 'align-items: center; column-gap: 10px; pointer-events: none; }', with: 'align-items: center; column-gap: 5px; pointer-events: none; }', suite: 'list-options', check: 'list in a layer, its end giving way: at rest' },
    { name: 'row end time 11 px', file: css, text: '.hk-row-end-swap > .hk-row-end-words > :not(.hk-badge) { grid-column: 2; text-align: right; font-size: var(--type-small);', with: '.hk-row-end-swap > .hk-row-end-words > :not(.hk-badge) { grid-column: 2; text-align: right; font-size: var(--type-caption);', suite: 'list-options', check: 'list in a layer, its end giving way: at rest' },
    { name: 'row end badges uneven', file: css, text: '.hk-row-end-swap .hk-badge { grid-column: 1; min-width: 36px; }', with: '.hk-row-end-swap .hk-badge { grid-column: 1; }', suite: 'list-options', check: 'list in a layer, its end giving way: at rest' },
    { name: 'row end times ragged', file: css, text: '{ grid-column: 2; text-align: right; font-size', with: '{ grid-column: 2; font-size', suite: 'list-options', check: 'list in a layer, its end giving way: at rest' },
    { name: 'row end time at the start without a badge', file: css, text: '{ grid-column: 2; text-align: right; font-size', with: '{ text-align: right; font-size', suite: 'list-options', check: 'list in a layer, its end giving way: at rest' },
    { name: 'row end time column its words', file: css, text: 'grid-template-columns: auto minmax(48px, auto);', with: 'grid-template-columns: auto auto;', suite: 'list-options', check: 'list in a layer, its end giving way: at rest' },
    { name: 'row end no column', file: css, text: '.hk-row-end-swap { display: grid; flex: none; width: 104px;', with: '.hk-row-end-swap { display: grid; flex: none;', suite: 'list-options', check: 'list in a layer, its end giving way: at rest' },
    { name: 'row end words always shown', file: css, text: ':is(:hover, :has(:focus-visible)) > .hk-row-end-swap > .hk-row-end-words { opacity: 0; }', with: '', suite: 'list-options', check: 'list in a layer, its end giving way: under the pointer' },
    { name: 'row end act always shown', file: css, text: '.hk-row-end-swap > .hk-icon-button { opacity: 0; }', with: '', suite: 'list-options', check: 'list in a layer, its end giving way: at rest' },
    { name: 'row end act by the pointer alone', file: css, text: ':is(:hover, :has(:focus-visible)) > .hk-row-end-swap > .hk-icon-button { opacity: 1; }', with: ':hover > .hk-row-end-swap > .hk-icon-button { opacity: 1; }', suite: 'list-options', check: 'list in a layer, its end giving way: by the keys' },
    { name: 'row end act square', file: css, text: '.hk-icon-button.round { border-radius: var(--radius-pill);', with: '.hk-icon-button.round {', suite: 'list-options', check: 'list in a layer, its end giving way: under the pointer' },
    { name: 'row end act not round', file: recipe, text: '<button class="hk-icon-button small round" data-mark-one', with: '<button class="hk-icon-button small" data-mark-one', suite: 'list-options', check: 'list in a layer, its end giving way: under the pointer' },
    { name: 'own rows never marked', file: picks, text: "const items = '.hk-row, .hk-card, .hk-cover-card, [data-pick]';", with: "const items = '.hk-row, .hk-card, .hk-cover-card';", suite: 'controls', check: 'pick: an app\'s own row' },
    { name: 'icon button opener drawn as a sign', file: css, text: '.hk-status-pill, .hk-icon-button) > .hk-icon:last-child', with: '.hk-status-pill) > .hk-icon:last-child', suite: 'layers', check: 'icon button opening a menu' },
    { name: 'row end words take the press', file: css, text: 'column-gap: 10px; pointer-events: none; }', with: 'column-gap: 10px; }', suite: 'list-options', check: 'list in a layer, its end giving way: a press at Mark read' },
    { name: 'row end act off the row\'s inset', file: css, text: '.hk-row-end-swap > .hk-icon-button { opacity: 0; }', with: '.hk-row-end-swap > .hk-icon-button { margin-right: -2px; opacity: 0; }', suite: 'list-options', check: 'list in a layer, its end giving way: under the pointer' },
    { name: 'top bar icon unlit while open', file: css, text: '.hk-icon-button:is([aria-current="page"], [aria-haspopup][aria-expanded="true"]) { background: var(--hover); color: var(--text); }', with: '', suite: 'configurator', check: 'shell stage: the bell lit while its list is open' },
    // A pressed icon button keeps its accent under the pointer and while what it opens is open (Agora, 12-10).
    { name: 'pressed icon button grey under the pointer', file: css, text: '.hk-icon-button.hk-icon-button[aria-pressed="true"] {', with: '.hk-icon-button[aria-pressed="true"] {', suite: 'controls', check: 'icon button: pressed, its accent and tint kept under the pointer' },
    { name: 'pressed icon button no edge', file: css, text: '.hk-icon-button[aria-pressed="true"]:not(:disabled, [aria-disabled="true"]):hover { box-shadow: inset 0 0 0 1px var(--accent-ring); }', with: '', suite: 'controls', check: 'icon button: pressed, its accent and tint kept under the pointer' },
    { name: 'pressed icon button grey while open', file: css, text: '.hk-icon-button.hk-icon-button[aria-pressed="true"] {', with: '.hk-icon-button.hk-icon-button[aria-pressed="true"]:not([aria-expanded="true"]) {', suite: 'controls', check: 'icon button: pressed, its accent and tint kept while what it opens is open' },
    // Words in a control of one height start on a whole px of it, their capitals on its middle (Agora, 12-10).
    { name: 'words at a part of a px', file: css, text: '{ line-height: round(1.45em, 2px); }', with: '{ }', suite: 'controls', check: 'words: in every control of one height' },
    { name: 'status pill words at a part of a px', file: css, text: '.hk-status-pill, .hk-stepper-middle:not(.hk-two-lines) { line-height', with: '.hk-stepper-middle:not(.hk-two-lines) { line-height', suite: 'controls', check: 'words: in every control of one height' },
    { name: 'badge figures low', file: css, text: 'line-height: 20px; /* 2 under its height', with: 'line-height: 22px; /* 2 under its height', suite: 'controls', check: "words: their capitals' middle" },
    { name: 'tag words low', file: css, text: 'padding-bottom: 2px; /* 12 px letters', with: '/* 12 px letters', suite: 'controls', check: "words: their capitals' middle" },
    { name: 'cover status words low', file: css, text: 'padding-bottom: 2px; /* its words on its middle', with: '/* its words on its middle', suite: lo, check: 'status on the cover: a chip at the top left' },
    { name: 'cover status icon high', file: css, text: '> .hk-status-pill > .hk-icon { width: 12px; height: 12px; margin-top: 2px; }', with: '> .hk-status-pill > .hk-icon { width: 12px; height: 12px; }', suite: 'configurator', check: 'list: status-place=corner changes' },
    { name: 'row end act unsaid', file: 'kit/configurator/recipes/list.js', text: ' data-tip="Mark read: the chapters stay unread"', with: '', suite: 'list-options', check: 'list in a layer, its end giving way: under the pointer' },
    // The search popup, the shell's (H5, items 2 and 20): the search field drawn as a button, a dialog at the top, the large field, a list in a layer.
    { name: 'search button square', file: css, text: '.hk-search.hk-pill.hk-opens { border-radius: var(--radius-pill); }', with: '', suite: 'configurator', check: 'shell stage, search: the button' },
    // Its shape the shell's pick (H8): a box has a field's corners.
    { name: 'shell shape option dead', file: 'kit/configurator/recipes/shell.js', text: "o.shape === 'field' ? '' : ' hk-pill'", with: "' hk-pill'", suite: 'configurator', check: 'shell: shape=field changes' },
    { name: 'search box corners 4', file: css, text: 'border: 1px solid var(--hairline-strong); border-radius: var(--radius); background: var(--surface-low); color: var(--text-faint);', with: 'border: 1px solid var(--hairline-strong); border-radius: 4px; background: var(--surface-low); color: var(--text-faint);', suite: 'configurator', check: 'shell stage, search, a box' },
    { name: 'search key sign 22', file: css, text: 'height: 20px; padding: 0 6px;', with: 'height: 22px; padding: 0 6px;', suite: 'configurator', check: 'shell stage, search: the button' },
    { name: 'search popup 440', file: 'kit/configurator/recipes/shell.js', text: '<dialog class="hk-dialog hk-wide hk-top hk-search-popup"', with: '<dialog class="hk-dialog hk-top hk-search-popup"', suite: 'configurator', check: 'shell stage, search: pressed' },
    { name: 'search popup centred', file: css, text: 'margin: 12vh auto auto; flex-direction: column;', with: 'flex-direction: column;', suite: 'configurator', check: 'shell stage, search: pressed' },
    { name: 'search popup field 40', file: css, text: '.hk-search.hk-large > input { height: 48px; }', with: '', suite: 'configurator', check: 'shell stage, search: pressed' },
    { name: 'search popup field at the edge', file: css, text: '.hk-search-popup > .hk-search { flex: none; margin: var(--space-2); }', with: '.hk-search-popup > .hk-search { flex: none; }', suite: 'configurator', check: 'shell stage, search: pressed' },
    { name: 'search popup list at the edge', file: css, text: '.hk-search-popup > .hk-in-layer { --hk-list-inset: 0 6px 6px; }', with: '.hk-search-popup > .hk-in-layer { }', suite: 'configurator', check: 'shell stage, search, typed: none chosen' },
    { name: 'a list in a layer not a column', file: css, text: '.hk-list.hk-in-layer { display: flex; flex-direction: column; padding: var(--hk-list-inset, 0); }', with: '.hk-list.hk-in-layer { padding: var(--hk-list-inset, 0); }', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'a list in a layer not set in', file: css, text: '.hk-list.hk-in-layer { display: flex; flex-direction: column; padding: var(--hk-list-inset, 0); }', with: '.hk-list.hk-in-layer { display: flex; flex-direction: column; }', suite: 'configurator', check: 'shell stage, search, typed: none chosen' },
    { name: 'search popup empty list shown', file: css, text: '.hk-list.hk-in-layer:empty { display: none; }', with: '', suite: 'configurator', check: 'shell stage, search: pressed' },
    { name: 'search popup not a column', file: css, text: '.hk-dialog.hk-top[open] { display: flex; }', with: '', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'search popup rows unshortened', file: css, text: '.hk-dialog.hk-top > * { min-height: 0; }', with: '', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'search Ctrl K dead', file: 'kit/web/topbar.js', text: "layerKey('Ctrl+K /',", with: "layerKey('/',", suite: 'configurator', check: 'shell stage, search: Ctrl K' },
    { name: 'search slash in a field', file: lay, text: '|| (types(e) && takesKeys(e.target))) return;', with: ') return;', suite: 'configurator', check: 'shell stage, search: Ctrl K' },
    { name: 'search Ctrl K over it the browser\'s', file: lay, text: 'return take(e);', with: 'return void (taken = e.code);', suite: 'configurator', check: 'shell stage, search: Ctrl K again' },
    { name: 'search Ctrl K over it keeps it', file: lay, text: "if (s.layerOf() !== top) continue; close(top, 'cancel'); }", with: "if (s.layerOf() !== top) continue; }", suite: 'configurator', check: 'shell stage, search: Ctrl K again' },
    { name: 'search Ctrl K held acts again', file: lay, text: 'if (e.defaultPrevented || e.repeat || !e.key', with: 'if (!e.key', suite: 'configurator', check: 'shell stage, search: Ctrl K again' },
    { name: 'search Ctrl K held the browser\'s', file: lay, text: 'if (e.repeat && e.code === taken) e.preventDefault(); else taken = null;', with: 'if (!(e.repeat && e.code === taken)) taken = null;', suite: 'configurator', check: 'shell stage, search: Ctrl K again' },
    { name: 'a shortcut held kept by no code', file: lay, text: 'if (e.repeat && e.code === taken) e.preventDefault();', with: 'if (e.repeat && taken !== null && e.key === taken) e.preventDefault();', suite: 'layers', check: 'shortcut: its key opens the dialog' },
    { name: 'put back loud by a key held', file: lay, text: "(e.repeat || ['Shift',", with: "(['Shift',", suite: 'configurator', check: 'shell stage, search: Ctrl K again' },
    { name: 'find Ctrl K again its own', file: 'kit/configurator/app.js', text: "layerKey('Ctrl+K', findPopup, openFind);", with: "layerKey('Ctrl+K', null, openFind);", suite: 'configurator', check: 'find: Ctrl K again closes it' },
    { name: 'search with no bar shown', file: 'kit/web/topbar.js', text: '.find(b => popupOf(b) && b.checkVisibility());', with: '.find(b => popupOf(b));', suite: 'configurator', check: 'shell stage, search: Ctrl K' },
    // A shortcut that opens a layer closes it again (layerKey, 12-12), and the menu key on a row.
    { name: 'a shortcut\'s sign counts Shift', file: lay, text: "(e.shiftKey && (letter || !sign) ? 'Shift+' : '')", with: "(e.shiftKey ? 'Shift+' : '')", suite: 'layers', check: 'shortcut: a sign\'s Shift is not counted' },
    { name: 'a shortcut\'s letter drops Shift', file: lay, text: "(e.shiftKey && (letter || !sign) ? 'Shift+' : '')", with: "(e.shiftKey && !sign ? 'Shift+' : '')", suite: 'layers', check: 'shortcut: with nothing to open here' },
    { name: 'a shortcut by ⌘ unheard', file: lay, text: "(e.ctrlKey || e.metaKey ? 'Ctrl+' : '')", with: "(e.ctrlKey ? 'Ctrl+' : '')", suite: 'layers', check: 'shortcut: with nothing to open here' },
    { name: 'a shortcut with nothing to open kept', file: lay, text: 'else if (s.show() === false) continue;', with: 'else s.show();', suite: 'layers', check: 'shortcut: with nothing to open here' },
    { name: 'a shortcut over another layer', file: lay, text: 'if (s.layerOf() !== top) continue;', with: 'if (s.layerOf() !== top) { s.show(); return take(e); }', suite: 'layers', check: 'shortcut: under a menu its dialog stays' },
    { name: 'a shortcut types into a select', file: lay, text: '|| el instanceof HTMLSelectElement;', with: ';', suite: 'layers', check: 'shortcut: a key that types is left to a select' },
    { name: 'a menu\'s shortcut taken as a letter', file: lay, text: ' && !closedBy(this, e)) {', with: ') {', suite: 'layers', check: 'shortcut: a letter that opens a menu' },
    { name: 'the menu key again opens it again', file: lay, text: "{ take(e); close(top, 'cancel'); return; }", with: '{ }', suite: 'layers', check: 'row: the menu key opens its menu' },
    { name: 'the menu key held opens it again', file: lay, text: "(e.key === 'F10' && e.shiftKey)) || e.repeat ||", with: "(e.key === 'F10' && e.shiftKey)) ||", suite: 'layers', check: 'row: the menu key opens its menu' },
    { name: 'the browser\'s menu over a row\'s', file: lay, text: "if (taken !== null && lastInput === 'key') {", with: 'if (false) {', suite: 'layers', check: 'row: the menu key opens its menu' },
    { name: 'a right-click after the menu key kept', file: lay, text: "if (taken !== null && lastInput === 'key') {", with: 'if (taken !== null) {', suite: 'layers', check: 'row: a right-click after the menu key' },
    // A pattern's CSS sets layout alone: a colour or a font under the search's class is a part's look.
    { name: 'a colour under the search', file: css, text: '.hk-search-popup > .hk-in-layer {', with: '.hk-search-popup > .hk-in-layer { color: var(--text-muted);', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    { name: 'a ground under the search', file: css, text: '.hk-search-popup > .hk-in-layer { --hk-list-inset: 0 6px 6px; }', with: '.hk-search-popup > .hk-in-layer { --hk-list-inset: 0 6px 6px; --hk-raised-ground: var(--surface); }', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    { name: 'a font under the search', file: css, text: '.hk-search-popup > .hk-search { flex: none;', with: '.hk-search-popup > .hk-search { font-size: var(--type-secondary); flex: none;', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    // What the search popup finds (H5, items 3 and 20) is the app's (Manhwara's in reviews/h5-2026-11-18/
    // manhwara/); the list's look is list-options' faults'; here the rows chosen from the field and the
    // keys, on the shell stage's own rows.
    { name: 'found chosen unshaded', file: css, text: '.hk-in-layer .hk-row:is(:hover, [aria-selected="true"]) { background: var(--surface-high);', with: '.hk-in-layer .hk-row:hover { background: var(--surface-high);', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found sign no room', file: css, text: '.hk-in-layer .hk-row[role="option"]::after { content: "↵" / ""; visibility: hidden; }', with: '.hk-in-layer .hk-row[role="option"]::after { content: "↵" / ""; display: none; }', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found sign never shown', file: css, text: '.hk-in-layer .hk-row[aria-selected="true"]::after { visibility: visible; }', with: '', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found sign not a key', file: css, text: '.hk-key-sign, .hk-in-layer .hk-row[role="option"]::after {', with: '.hk-key-sign {', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found rows a list\'s, not options', file: 'kit/configurator/recipes/shell.js', text: '<div class="hk-row" role="option" aria-selected="false" data-series="${s.id}">', with: '<div class="hk-row" role="listitem" data-series="${s.id}">', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    // A field over a list, one key model (choosing.js, H5 item 21): planted in it, the shell stage's search checks find it.
    { name: 'found down wraps', file: cho, text: 'list[Math.min(at + 1, list.length - 1)]', with: 'list[(at + 1) % list.length]', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found up from the first to the last', file: cho, text: 'at > 0 ? list[at - 1] : null', with: 'list[(at - 1 + list.length) % list.length]', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found up from the first stays', file: cho, text: 'at > 0 ? list[at - 1] : null', with: 'list[Math.max(at - 1, 0)]', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found down past the last out of sight', file: cho, text: 'if (scroll) to.scrollIntoView', with: 'if (false) to.scrollIntoView', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found pointer does not choose', file: cho, text: "&& !takesFocus(r)) choose(r, { scroll: false });", with: "&& false) choose(r, { scroll: false });", suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found not a combobox', file: cho, text: "field.setAttribute('role', 'combobox');", with: '', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found typing keeps the choice', file: cho, text: "field.addEventListener('input', () => { choose(null); expanded(); });", with: "field.addEventListener('input', () => { expanded(); });", suite: 'configurator', check: 'shell stage, search, typed: none chosen' },
    // Enter with none chosen (the owner, 2026-11-23, item 13a): the search page, else the field left.
    { name: 'found Enter on the first', file: cho, text: 'if (at >= 0) { e.preventDefault(); act(list[at]); return; }', with: 'if (list.length) { e.preventDefault(); act(list[Math.max(at, 0)]); return; }', suite: 'configurator', check: 'shell stage, search, typed: none chosen' },
    { name: 'found Enter no search page', file: 'kit/web/topbar.js', text: 'confirm: () => { const page = searchPageOf(popup); page?.click(); return !!page; }', with: 'confirm: () => false', suite: 'configurator', check: 'shell stage, search, typed: none chosen' },
    { name: 'found Enter keeps the field', file: cho, text: 'if (!confirm()) leave();', with: 'confirm();', suite: 'configurator', check: 'shell stage, search, no search page' },
    { name: 'found left keys dead', file: cho, text: 'leaveTo.addEventListener(\'keydown\', e => { if (e.target === leaveTo) keyed(e, false); });', with: '', suite: 'configurator', check: 'shell stage, search, no search page' },
    { name: 'found left names nothing', file: cho, text: 'for (const n of naming()) n.setAttribute', with: 'for (const n of [field]) n.setAttribute', suite: 'configurator', check: 'shell stage, search, no search page' },
    { name: 'found left up stays', file: cho, text: 'if (!to && !inField) { field.focus({ preventScroll: true }); choose(null); return; }', with: 'if (!to && !inField) return;', suite: 'layers', check: 'facets with a field: Enter with none chosen' },
    { name: 'found left ringed', file: cho, text: "leaveTo.setAttribute('data-hk-quiet', '');", with: '', suite: 'controls', check: 'stepper: opened again' },
    { name: 'menu left keys its own', file: lay, text: "(e.target === this.field || (e.target === this && e.key !== 'Tab'))", with: '(e.target === this.field)', suite: 'layers', check: 'facets with a field: Enter with none chosen' },
    { name: 'stepper left for its list', file: ctl, text: 'act: b => this.pick(b.dataset.value), leaveTo: this.box });', with: 'act: b => this.pick(b.dataset.value) });', suite: 'controls', check: 'stepper: opened again' },
    { name: 'found focus back keeps the choice', file: cho, text: 'if (!within.contains(e.relatedTarget)) { choose(null); expanded(); }', with: 'if (!within.contains(e.relatedTarget)) { expanded(); }', suite: 'controls', check: 'stepper: opened again' },
    { name: 'found not wired', file: 'kit/web/topbar.js', text: 'chooseFrom(e.target, { within: popup,', with: '({ within: popup,', suite: 'configurator', check: 'shell stage, search, ↓ ↑' },
    { name: 'found expanded never false', file: cho, text: "String(rows().length > 0)", with: "'true'", suite: 'configurator', check: 'shell stage, search: nothing found' },
    { name: 'found picker opens', file: 'kit/web/topbar.js', text: "row.querySelector('[data-hk-act]') ?? row.querySelector('.hk-row-main')", with: "row.querySelector('.hk-row-main')", suite: 'configurator', check: 'shell stage, search, a row\'s own action' },
    // Moving around (places.js, on places.html; H5, item 7).
    { name: 'places left to the browser', file: pla, text: "history.scrollRestoration = 'manual';", with: '', suite: 'places', check: "places: the browser's own memory of places off" },
    { name: 'a place per address', file: pla, text: 'const known = keyOf(history.state);', with: "const known = location.hash || keyOf(history.state);", suite: 'places', check: 'places: the same address twice' },
    { name: 'the first load given no key', file: pla, text: "history.replaceState({ ...(history.state ?? {}), place: key }, '');", with: '', suite: 'places', check: 'places: Back to Home, left at 1600' },
    { name: "a new screen the step's key", file: pla, text: "history.pushState({ place: newKey(), stepped: true }, '', address);", with: "history.pushState(history.state, '', address);", suite: 'places', check: 'places: Back to Home, left at 1600' },
    { name: 'a place not held as the screen arranges itself', file: pla, text: 'for (const w of watched()) grown.observe(w);', with: '', suite: 'places', check: 'places: Back to Home, left at 1600' },
    { name: 'a place held through the wheel', file: pla, text: 'for (const i of inputs) on.addEventListener(i, stop, true);', with: '', suite: 'places', check: 'places: the wheel turned' },
    { name: 'a place held past its time', file: pla, text: 'timer = setTimeout(stop, y <= 0 ? settleFor : settleAfterReach);', with: '', suite: 'places', check: 'places: a second on' },
    { name: 'anchoring left on while held', file: pla, text: "el.style.overflowAnchor = 'none';", with: '', suite: 'places', check: "places: the browser's scroll anchoring off" },
    { name: 'places forgotten at a reload', file: pla, text: 'sessionStorage.setItem(storeKey, JSON.stringify([...places]));', with: '', suite: 'places', check: 'places: a reload, the series at 500' },
    { name: 'a variant a step', file: pla, text: "history.replaceState({ ...(history.state ?? {}), place: currentStepKey() }, '', address);", with: "history.pushState({ place: currentStepKey() }, '', address);", suite: 'places', check: 'places: a variant switched' },
    { name: 'a variant loses its place', file: pla, text: "history.replaceState({ ...(history.state ?? {}), place: currentStepKey() }, '', address);", with: "history.replaceState(null, '', address);", suite: 'places', check: 'places: Forward to the variant' },
    { name: 'own place not kept', file: pla, text: 'keep(ownPlaces, currentStepKey(), place, ownKept);', with: '', suite: 'places', check: "places: Back, the step's own place kept" },
    { name: 'own places forgotten at a reload', file: pla, text: 'sessionStorage.setItem(ownStoreKey, JSON.stringify([...ownPlaces]));', with: '', suite: 'places', check: "places: a reload, the step's own place kept" },
    { name: 'own places all kept', file: pla, text: 'keep(ownPlaces, currentStepKey(), place, ownKept);', with: 'keep(ownPlaces, currentStepKey(), place, Infinity);', suite: 'places', check: "places: a screen's own places, the latest 50" },
    { name: "own places not under the app's name", file: pla, text: 'ownStoreKey = `${app}.ownPlaces`;', with: '', suite: 'places', check: "places: a screen's own places, the latest 50" },
    // What places.js grew after (H8, from Manhwara's places.ts): the wait for a screen still drawing,
    // a box's scroll, the page's scroll not kept while cut short, a step's visit state, the latest 100.
    { name: 'a place let go before a late screen reaches it', file: pla, text: 'const settleWait = 4000;', with: 'const settleWait = 1000;', suite: 'places', check: 'places: Back to the library, its rows come' },
    { name: 'a place never reached held for ever', file: pla, text: 'timer = setTimeout(stop, y > 0 ? settleWait : settleFor);', with: '', suite: 'places', check: 'places: a place the screen never reaches' },
    { name: "a box's rows not watched", file: pla, text: 'rows.observe(el, { childList: true, subtree: true });', with: '', suite: 'places', check: "places: Back to the library, its box's rows" },
    { name: 'a box not put back', file: pla, text: '() => { el.scrollTop = y; }', with: '() => {}', suite: 'places', check: "places: Back to the library, its box's rows" },
    { name: 'a scroll cut short kept', file: pla, text: "addEventListener('scroll', () => { if (settling === 0) keep(", with: "addEventListener('scroll', () => { if (true) keep(", suite: 'places', check: 'places: a reload while the screen is cut short' },
    { name: 'a place reached not yet kept', file: pla, text: 'reached, reached).stop;', with: 'reached, () => {}).stop;', suite: 'places', check: 'places: a screen scrolled as soon as it reaches' },
    { name: 'a hold let go early still not kept', file: pla, text: '.filter(Boolean), reached, reached).stop;', with: '.filter(Boolean), () => {}, reached).stop;', suite: 'places', check: 'places: the wheel turned while the screen is cut short' },
    { name: 'a step left keeps no place', file: pla, text: '    if (settling === 0) keep(places, currentStepKey(), scrollY, placesKept);', with: '', suite: 'places', check: 'places: a step left in the frame it was scrolled' },
    { name: 'visit slots not merged', file: pla, text: '{ ...visits.get(step), [slot]: value }', with: '{ [slot]: value }', suite: 'places', check: "places: Back, what the step's screen held" },
    { name: 'a visit kept for the step shown, not the one named', file: pla, text: 'keep(visits, step, { ...visits.get(step), [slot]: value }, visitsKept);', with: 'keep(visits, currentStepKey(), { ...visits.get(step), [slot]: value }, visitsKept);', suite: 'places', check: "places: Back, what the step's screen held" },
    { name: 'visits forgotten at a reload', file: pla, text: 'sessionStorage.setItem(visitStoreKey, JSON.stringify([...visits]));', with: '', suite: 'places', check: "places: a reload, what the step's screen held" },
    { name: 'visits not read back', file: pla, text: "restore(visits, visitStoreKey, v => v !== null && typeof v === 'object');", with: '', suite: 'places', check: "places: a reload, what the step's screen held" },
    { name: 'a slot not cleared', file: pla, text: 'if (!held || !(slot in held)) return;', with: 'return;', suite: 'places', check: 'places: a slot cleared' },
    { name: 'the last slot not cleared', file: pla, text: 'else visits.delete(step);', with: '', suite: 'places', check: 'places: every slot cleared' },
    { name: 'nothing kept as the tab is hidden', file: pla, text: "document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') store(); });", with: '', suite: 'places', check: 'places: a tab hidden' },
    { name: "visits not under the app's name", file: pla, text: 'visitStoreKey = `${app}.visitStates`;', with: '', suite: 'places', check: 'places: a tab hidden' },
    { name: 'visits all kept', file: pla, text: 'const visitsKept = 100;', with: 'const visitsKept = Infinity;', suite: 'places', check: 'places: what screens held, the latest 100' },
    { name: 'places all kept', file: pla, text: 'const placesKept = 100;', with: 'const placesKept = Infinity;', suite: 'places', check: "places: the latest 100 steps' places" },
    // A screen's own Back button (12-08, stepBack): one step back where the app made the step shown, else to the screen it belongs under.
    { name: "a screen's own Back out of the app", file: pla, text: 'if (history.state?.stepped === true) { history.back(); return true; }', with: 'history.back(); return true;', suite: 'places', check: "places: a screen's own Back, the screen opened by its address" },
    { name: "a screen's own Back always a new step", file: pla, text: 'if (history.state?.stepped === true) { history.back(); return true; }', with: '', suite: 'places', check: "places: a screen's own Back, a step of the app's before it" },
    { name: "a step not said the app's", file: pla, text: "history.pushState({ place: newKey(), stepped: true }, '', address);", with: "history.pushState({ place: newKey() }, '', address);", suite: 'places', check: "places: a screen's own Back, a step of the app's before it" },
    // The search field's and the dialog's new options (H5, item 20), each seen on its stage.
    { name: 'search large dead', file: 'kit/configurator/recipes/search.js', text: "large: ' hk-large' }[o.size]", with: "large: '' }[o.size]", suite: 'configurator', check: 'search: size=large changes' },
    { name: 'search small dead', file: 'kit/configurator/recipes/search.js', text: "${{ small: ' small',", with: "${{ small: '',", suite: 'configurator', check: 'search: size=small changes' },
    { name: 'dialog top dead', file: 'kit/configurator/recipes/dialog.js', text: "${o.top === 'on' ? ' hk-top' : ''}", with: '', suite: 'configurator', check: 'dialog: top=on changes' },
    // The key editor (H4, item 16).
    { name: 'keys box on the dialog\'s ground', file: css, text: '.hk-keys-list { border-radius: var(--radius); background: var(--surface-low); }', with: '.hk-keys-list { border-radius: var(--radius); }', suite: 'layers', check: 'key editor: the rows in a box' },
    { name: 'keys rows 40', file: css, text: 'min-height: 44px; padding: 0 var(--space-2) 0 var(--space-3); }', with: 'min-height: 40px; padding: 0 var(--space-2) 0 var(--space-3); }', suite: 'layers', check: 'key editor: the rows in a box' },
    { name: 'keys line above the first row', file: css, text: '.hk-keys-row + .hk-keys-row { border-top: 1px solid var(--hairline); }', with: '.hk-keys-row { border-top: 1px solid var(--hairline); }', suite: 'layers', check: 'key editor: the rows in a box' },
    { name: 'keys action in ink', file: css, text: '.hk-keys-action { min-width: 0; font-size: var(--type-body); color: var(--text-muted); }', with: '.hk-keys-action { min-width: 0; font-size: var(--type-body); }', suite: 'layers', check: 'key editor: the rows in a box' },
    { name: 'keys caps 8 apart', file: css, text: '.hk-keys-caps { display: flex; flex: none; align-items: center; gap: 6px; }', with: '.hk-keys-caps { display: flex; flex: none; align-items: center; gap: 8px; }', suite: 'layers', check: 'key editor: under two keys a +' },
    { name: 'keys caps 12 from the row\'s end', file: css, text: 'min-height: 44px; padding: 0 var(--space-2) 0 var(--space-3); }', with: 'min-height: 44px; padding: 0 var(--space-3); }', suite: 'layers', check: 'key editor: under two keys a +' },
    { name: 'key cap 30 high', file: css, text: 'display: inline-flex; align-items: stretch; height: 32px; border: 1px solid', with: 'display: inline-flex; align-items: stretch; height: 30px; border: 1px solid', suite: 'layers', check: 'key editor: a cap 32' },
    { name: 'key cap\'s foot 1', file: css, text: 'border: 1px solid var(--hairline-strong); border-bottom-width: 2px;', with: 'border: 1px solid var(--hairline-strong);', suite: 'layers', check: 'key editor: a cap 32' },
    { name: 'key cap on the box\'s ground', file: css, text: 'border-radius: var(--radius-small); background: var(--surface-high); transition: border-color', with: 'border-radius: var(--radius-small); background: transparent; transition: border-color', suite: 'layers', check: 'key editor: a cap 32' },
    { name: 'key regular', file: css, text: 'font-size: var(--type-small); font-weight: var(--weight-strong); white-space: nowrap;', with: 'font-size: var(--type-small); white-space: nowrap;', suite: 'layers', check: 'key editor: a cap 32' },
    { name: 'key in 30', file: css, text: 'min-width: 34px; padding: 0 var(--space-2); border-radius: 7px 0 0 7px;', with: 'min-width: 30px; padding: 0 var(--space-2); border-radius: 7px 0 0 7px;', suite: 'layers', check: 'key editor: a cap 32' },
    { name: 'key × 24 wide', file: css, text: '.hk-key-remove { display: grid; place-items: center; width: 22px;', with: '.hk-key-remove { display: grid; place-items: center; width: 24px;', suite: 'layers', check: 'key editor: a cap 32' },
    { name: 'key × with no hairline', file: css, text: 'border-left: 1px solid var(--hairline) !important; ', with: '', suite: 'layers', check: 'key editor: a cap 32' },
    { name: 'key × icon 14', file: css, text: '.hk-key-remove > .hk-icon { width: 12px; height: 12px; }', with: '.hk-key-remove > .hk-icon { width: 14px; height: 14px; }', suite: 'layers', check: 'key editor: a cap 32' },
    { name: 'key × muted', file: css, text: 'border-radius: 0 7px 7px 0; color: var(--text-faint); }', with: 'border-radius: 0 7px 7px 0; color: var(--text-muted); }', suite: 'layers', check: 'key editor: a cap 32' },
    { name: 'key × no shade under the pointer', file: css, text: '.hk-key > button:hover { background: var(--hairline-strong); }', with: '', suite: 'layers', check: 'key editor: a key\'s × under the pointer' },
    { name: 'key × faint under the pointer', file: css, text: '.hk-key-remove:hover { color: var(--text); }', with: '', suite: 'layers', check: 'key editor: a key\'s × under the pointer' },
    { name: 'key + solid', file: css, text: 'min-width: 32px; height: 32px; padding: 0; border: 1px dashed', with: 'min-width: 32px; height: 32px; padding: 0; border: 1px solid', suite: 'layers', check: 'key editor: under two keys a +' },
    { name: 'key listening border grey', file: css, text: '.hk-key.hk-listening, .hk-key-add.hk-listening { border-color: var(--accent); }', with: '', suite: 'layers', check: 'key editor: a cap pressed says Press a key' },
    { name: 'key listening words in ink', file: css, text: '.hk-key.hk-listening > .hk-key-main, .hk-key-add.hk-listening { color: var(--accent); }', with: '', suite: 'layers', check: 'key editor: a cap pressed says Press a key' },
    { name: 'keys note 8 under the rows', file: css, text: 'hk-keys { display: grid; gap: var(--space-3); }', with: 'hk-keys { display: grid; gap: var(--space-2); }', suite: 'layers', check: 'key editor: the note 13 px' },
    { name: 'keys note in ink', file: css, text: 'background: var(--accent-soft); color: var(--accent); font-size: var(--type-secondary); }', with: 'background: var(--accent-soft); font-size: var(--type-secondary); }', suite: 'layers', check: 'key editor: the note 13 px' },
    { name: 'keys note 12 px', file: css, text: 'color: var(--accent); font-size: var(--type-secondary); }', with: 'color: var(--accent); font-size: var(--type-small); }', suite: 'layers', check: 'key editor: the note 13 px' },
    { name: 'keys heard by the app', file: ctl, text: '        e.stopImmediatePropagation();', with: '', suite: 'layers', check: 'key editor: the key pressed takes the cap\'s place' },
    { name: 'keys Esc taken as a key', file: ctl, text: "if (e.key === 'Escape') return this.stop();", with: '', suite: 'layers', check: 'key editor: Esc cancels the listening alone' },
    { name: 'keys moved key kept by the other', file: ctl, text: 'if (from) next[from.value] = next[from.value].filter(k => k !== key);', with: '', suite: 'layers', check: 'key editor: the key pressed takes the cap\'s place' },
    { name: 'keys move unsaid', file: ctl, text: "this.#say(from ? `${keyName(key)} moved here from “${from.name}”.` : '');", with: "this.#say('');", suite: 'layers', check: 'key editor: a note says where the key moved from' },
    { name: 'keys change unsaid on a removal', file: ctl, text: "#changed(action, slot) { this.#focus(action, slot); say(this, 'change', this.value); }", with: '#changed(action, slot) { this.#focus(action, slot); }', suite: 'layers', check: 'key editor: a key\'s × removes it' },
    { name: 'keys change unsaid on a key', file: ctl, text: "say(this, 'change', this.value); // focus stays on the cap", with: '// focus stays on the cap', suite: 'layers', check: 'key editor: the key pressed takes the cap\'s place' },
    { name: 'keys focus lost on a removal', file: ctl, text: 'this.#changed(action, Math.min(slot, next[action].length));', with: "say(this, 'change', this.value);", suite: 'layers', check: 'key editor: a key\'s × removes it' },
    { name: 'keys focus lost on listening', file: ctl, text: "(row?.querySelector(`[data-slot=\"${was.slot}\"]${was.remove ? '.hk-key-remove' : ':not(.hk-key-remove)'}`) ?? row?.querySelector('button'))?.focus();", with: '', suite: 'layers', check: 'key editor: from the keyboard, Enter listens' },
    { name: 'keys hint unchanged', file: ctl, text: 'if (this.hint) this.hint.textContent = `Press the new key for “${name}”. Esc cancels.`;', with: '', suite: 'layers', check: 'key editor: a cap pressed says Press a key' },
    { name: 'keys hint left listening', file: ctl, text: 'if (this.hint) this.hint.textContent = this.hintWords;', with: '', suite: 'layers', check: 'key editor: Esc cancels the listening alone' },
    { name: 'keys press elsewhere unheard', file: ctl, text: "addEventListener('pointerdown', this.pressed, true);", with: '', suite: 'layers', check: 'key editor: a press elsewhere stops' },
    { name: 'keys another cap needs two presses', file: ctl, text: "this.pressed = e => { if (!(this.list.contains(e.target) && e.target.closest('button[data-slot]'))) this.stop(); };", with: 'this.pressed = () => this.stop();', suite: 'layers', check: 'key editor: another cap pressed while listening' },
    { name: 'keys listening cap pressed again listens on', file: ctl, text: 'if (this.listening?.action === action && this.listening.slot === slot) return this.stop();', with: '', suite: 'layers', check: 'key editor: the listening cap pressed again stops it' },
    { name: 'keys a third key', file: ctl, text: "const add = keys.length < most ?", with: "const add = keys.length < most + 1 ?", suite: 'layers', check: 'key editor: under two keys a +' },
    { name: 'keys note kept on a new map', file: ctl, text: "this.#say(''); // what the note said of the keys before may hold no more", with: '', suite: 'layers', check: 'key editor: the app writing another map takes the note away' },
    { name: 'keys note kept on closing', file: ctl, text: "this.closed = () => { this.stop(); this.#say(''); };", with: 'this.closed = () => this.stop();', suite: 'layers', check: 'key editor: opened again, no listening and no note' },
    { name: 'keys Shift+Space as written', file: ctl, text: "return mods.split('+').filter(Boolean).concat(keyWords[base] ?? base).join(' ');", with: 'return key;', suite: 'layers', check: 'key editor: from the keyboard, Enter listens' },
    { name: 'keys arrows by name', file: ctl, text: "ArrowLeft: '←', ArrowRight: '→',", with: '', suite: 'layers', check: 'key editor: Esc cancels the listening alone' },
    { name: 'keys Win+G taken as G', file: ctl, text: "if (e.metaKey || ['Shift',", with: "if (['Shift',", suite: 'layers', check: 'key editor: a press with the Windows key' },
    { name: 'keys Win press taken as no key', file: ctl, text: "if (e.key !== 'Escape' && keyOf(e) === null) return;", with: "if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;", suite: 'layers', check: 'key editor: a press with the Windows key' },
    { name: 'keys hint not the described one', file: ctl, text: "this.hint = (described && document.getElementById(described)) || dialog?.querySelector('.hk-dialog-hint') || null;", with: 'this.hint = null;', suite: 'layers', check: 'key editor: a cap pressed says Press a key' },
    { name: 'amber badge on the accent\'s tint', file: css, text: '.hk-badge.warn { background: color-mix(in srgb, var(--warn) 12%, transparent); color', with: '.hk-badge.warn { color', suite: 'configurator', check: 'badge stage: amber' },
    { name: 'amber badge in the accent', file: css, text: '12%, transparent); color: var(--warn); }', with: '12%, transparent); }', suite: 'configurator', check: 'badge stage: amber' },
    { name: 'badge full size in a grey line', file: 'kit/configurator/recipes/badge.js', text: 'class="hk-badge small warn"', with: 'class="hk-badge warn"', suite: 'configurator', check: 'badge stage: amber' },
    { name: 'badge full size in a button', file: 'kit/configurator/recipes/badge.js', text: "${badge(s, false, ' small')}", with: '${badge(s)}', suite: 'configurator', check: 'badge stage: once seen' },
    { name: 'small badge dead', file: css, text: '.hk-badge.small { min-width', with: '.hk-badge.big { min-width', suite: 'configurator', check: 'badge stage: once seen' },
    { name: 'progress badge full size', file: 'kit/web/test/fixture.html', text: '<span>141 / 144</span><span class="hk-badge small">', with: '<span>141 / 144</span><span class="hk-badge">', suite: 'controls', check: 'progress button: 32 high' },
    { name: 'badge on a picture dead', file: css, text: '.hk-badge.hk-on-picture { background', with: '.hk-badge.hk-on-art { background', suite: 'configurator', check: 'badge stage: on a row' },
    { name: 'cover tick box on a picture dead', file: css, text: '.hk-check.hk-on-picture { background', with: '.hk-check.hk-on-art { background', suite: 'list', check: 'covers: the tick box on the cover' },
    { name: 'cover tick box not on a picture', file: 'kit/web/test/fixture.html', text: "${tickBox('Pick ' + s.title, ' hk-on-picture')}", with: "${tickBox('Pick ' + s.title)}", suite: 'list', check: 'covers: the tick box on the cover' },
    { name: 'stage cover tick box not on a picture', file: recipe, text: "kind === 'covers' ? ' hk-on-picture' : ''", with: "''", suite: lo, check: 'covers: a picked cover' },
    { name: 'picked cover tick box dark', file: css, text: '.hk-check.hk-on-picture:is([aria-checked="true"], [aria-checked="mixed"]) { background: var(--accent); border-color: var(--accent); }', with: '', suite: lo, check: 'covers: a picked cover' },
    { name: 'cover badge not on a picture', file: 'kit/web/test/fixture.html', text: '<span class="hk-badge hk-on-picture hk-corner" aria-label="${s.fresh} new">', with: '<span class="hk-badge hk-corner" aria-label="${s.fresh} new">', suite: 'list', check: 'covers: the tick box on the cover' },
    { name: 'badge makes a grey line higher', file: css, text: '.hk-secondary .hk-badge { margin-block: -1px; }', with: '', suite: 'configurator', check: 'badge stage: amber' },
    { name: 'card art dark on light', file: css, text: 'brightness(var(--art-dim)); opacity: calc(0.85 * var(--art-fade));', with: 'brightness(0.5); opacity: 0.85;', suite: 'list', check: 'cards: on a light theme the cover kept bright' },
    { name: 'own button press goes through', file: lay, text: 'spend = e.button === 0;', with: 'spend = false;', suite: 'layers', check: 'menu: its own button closes it again' },
    { name: 'outside press spent', file: lay, text: 'if (through) { refocus = top.opener; return; }', with: '', suite: 'layers', check: 'menu: the click that closed it went on' },
    { name: 'own button reopens', file: lay, text: 'const through = !top.opener?.contains(e.target) && ', with: 'const through = ', suite: 'layers', check: 'menu: its own button closes it again' },
    { name: 'pressed through the layer beneath', file: lay, text: ' && (!below || inside(below.el, e.target, e.clientX, e.clientY));', with: ';', suite: 'layers', check: 'stack: a click outside a menu and the panel beneath it' },
    { name: 'focus dropped on plain words', file: lay, text: '        setTimeout(() => { if ((!document.activeElement || document.activeElement === document.body) && back.isConnected) quietFocus(back); });', with: '', suite: 'layers', check: 'menu: a click outside on plain words' },
    // A filter's facets and its chip (fixture.html, layers).
    { name: 'one stays open', file: lay, text: "if (this.facets === 'one') close(this, 'pick');", with: '', suite: 'layers', check: 'facets, one: a pick closes' },
    { name: 'several closes', file: lay, text: "if (this.facets === 'one') close(this, 'pick');", with: "close(this, 'pick');", suite: 'layers', check: 'facets, several: each pick leaves' },
    { name: 'picked again stays', file: lay, text: "const now = this.facets !== 'one' ? (has ? rest : [...rest, v]) : has ? [] : [v];", with: "const now = this.facets !== 'one' ? (has ? rest : [...rest, v]) : [v];", suite: 'layers', check: 'facets, one: the picked one picked again' },
    { name: 'facets not tick boxes', file: lay, text: "b.setAttribute('role', several ? 'menuitemcheckbox' : 'menuitemradio');", with: "b.setAttribute('role', several ? 'menuitem' : 'menuitemradio');", suite: 'layers', check: 'facets, several: each a tick box' },
    { name: 'one facets tick boxes', file: lay, text: "b.setAttribute('role', several ? 'menuitemcheckbox' : 'menuitemradio');", with: "b.setAttribute('role', 'menuitemcheckbox');", suite: 'layers', check: "facets, one: each one of the menu's" },
    { name: 'one keeps a tick room', file: lay, text: "b.classList.add('hk-menu-item', 'hk-facet');", with: "b.classList.add('hk-menu-item', 'hk-facet'); if (!b.querySelector('.hk-facet-tick')) b.insertAdjacentHTML('afterbegin', '<span class=\"hk-facet-tick\" style=\"display: inline-flex; width: 16px\"></span>');", suite: 'layers', check: "facets, one: each one of the menu's" },
    { name: 'several keeps a tick room', file: lay, text: "b.classList.add('hk-menu-item', 'hk-facet');", with: "b.classList.add('hk-menu-item', 'hk-facet'); if (several && !b.querySelector('.hk-facet-tick')) b.insertAdjacentHTML('afterbegin', '<span class=\"hk-facet-tick\" style=\"display: inline-flex; width: 16px\"></span>');", suite: 'layers', check: 'facets, several: each a tick box of the menu, nothing before' },
    { name: 'a room made at the tick', file: lay, text: "b.classList.add('hk-menu-item', 'hk-facet');", with: "b.classList.add('hk-menu-item', 'hk-facet'); if (b.getAttribute('aria-checked') === 'true' && !b.querySelector('.hk-facet-tick')) b.insertAdjacentHTML('afterbegin', '<span class=\"hk-facet-tick\" style=\"display: inline-flex; width: 16px\"></span>');", suite: 'layers', check: 'facets, several: picked, its words in the accent' },
    { name: 'one picked not accent', file: css, text: '.hk-facet[aria-checked="true"] { background: transparent; color: var(--accent);', with: '.hk-facet[aria-checked="true"] { background: transparent;', suite: 'layers', check: 'facets, one: the picked one in the accent' },
    { name: 'count beside the words', file: css, text: '.hk-menu-item > .hk-count { margin-inline-start: auto;', with: '.hk-menu-item > .hk-count { margin-inline-start: 8px;', suite: 'layers', check: "facets: the count at the item's end" },
    { name: 'several picked not accent', file: css, text: '.hk-facet[aria-checked="true"] { background: transparent; color: var(--accent);', with: '.hk-facet[aria-checked="true"] { background: transparent; } .hk-facet[role="menuitemradio"][aria-checked="true"] { color: var(--accent);', suite: 'layers', check: 'facets, several: picked, its words in the accent' },
    { name: 'no columns', file: css, text: '.hk-menu-columns { display: grid;', with: '.hk-menu-columns { display: block;', suite: 'layers', check: 'facets, several: in columns' },
    { name: 'chips their own widths', file: css, text: 'hk-filter { position: relative; display: inline-flex; flex: none; width: var(--hk-filter-width, auto); }', with: 'hk-filter { position: relative; display: inline-flex; flex: none; }', suite: 'layers', check: 'facets: the chips one width' },
    { name: 'set chip keeps its name', file: lay, text: "const text = !n ? label : several ? `${label} · ${n}` : picked[0];", with: 'const text = label;', suite: 'layers', check: 'filter chip: set, it names' },
    { name: 'filter label read once', file: lay, text: "static observedAttributes = ['label', 'menu'];", with: '', suite: 'layers', check: 'filter chip: its label read as the app sets it again' },
    { name: 'filter clear named once', file: lay, text: "clear.setAttribute('aria-label', `Clear ${label}`);", with: '', suite: 'layers', check: 'filter chip: its label read as the app sets it again' },
    { name: 'set chip not chosen', file: css, text: '.hk-chip.hk-chosen { background: var(--accent-soft); border-color: transparent; color: var(--accent); }', with: '', suite: 'layers', check: 'filter chip: set, the chip chosen' },
    { name: 'set chip not given chosen', file: lay, text: "this.chip.classList.toggle('hk-chosen', n > 0);", with: '', suite: 'layers', check: 'filter chip: set, the chip chosen' },
    { name: 'set chip deepens', file: css, text: '.hk-chip.hk-chosen:not(:disabled):hover { background: var(--accent-soft); border-color: var(--accent-ring); color: var(--accent); }', with: '.hk-chip.hk-chosen:not(:disabled):hover { background: color-mix(in srgb, var(--accent) 24%, transparent); color: var(--accent); }', suite: 'layers', check: 'filter chip: set, under the pointer' },
    { name: 'set chip keeps its sign', file: css, text: '.hk-chip[data-menu].hk-chosen > .hk-icon { visibility: hidden; }', with: '', suite: 'layers', check: 'filter chip: set, its ⌄ leaves its room' },
    { name: 'menu chip packed', file: css, text: '.hk-chip[data-menu] { justify-content: space-between; gap: var(--space-2); }', with: '', suite: 'layers', check: 'filter chip: its × centred' },
    { name: 'chip words uncut', file: css, text: '.hk-chip > .hk-chip-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }', with: '', suite: 'layers', check: 'filter chip: a long value cut' },
    { name: 'menu chip sign 16', file: css, text: '.hk-chip[data-menu] > .hk-icon { flex: none; width: 14px; height: 14px; }', with: '.hk-chip[data-menu] > .hk-icon { flex: none; width: 16px; height: 16px; }', suite: 'layers', check: 'filter chip: a long value cut' },
    // The accent's tint, measured where it is painted.
    { name: 'tint stronger than measured', file: css, text: '--accent-soft: color-mix(in srgb, var(--accent) 12%, transparent);', with: '--accent-soft: color-mix(in srgb, var(--accent) 16%, transparent);', suite: 'theme', check: "kit.css paints the accent's tint" },
    { name: 'accent not fitted to its tint', file: 'kit/web/theme.js', text: 'return ensure(accent, groundsOf(bg), floors.accent, c => tintsOf(c, tinted.map(k => surfaces[k])));', with: 'return ensure(accent, groundsOf(bg), floors.accent);', suite: 'theme', check: "on the accent's tint:" },
    { name: 'clear sign deepens', file: css, text: '.hk-filter-clear:hover { background: color-mix(in srgb, var(--accent) 20%, transparent); }', with: '.hk-filter-clear:hover { background: color-mix(in srgb, var(--accent) 24%, transparent); }', suite: 'theme', check: 'the × under the pointer' },
    { name: 'rows not fitted to the tint', file: 'kit/web/theme.js', text: 'return [...groundsOf(bg), ...tintsOf(accent, tinted.slice(0, 3).map(k => surfaces[k]))];', with: 'return groundsOf(bg);', suite: 'theme', check: "on the accent's tint:" },
    { name: 'x after the chip', file: css, text: 'position: absolute; top: 50%; right: 9px; translate: 0 -50%; display: inline-grid; place-items: center;', with: 'position: static; display: inline-grid; place-items: center;', suite: 'layers', check: 'filter chip: its × centred' },
    { name: 'x says nothing', file: lay, text: "say(menu, 'change', menu.told([]));", with: '', suite: 'layers', check: 'filter chip: its × clears it' },
    // Three states (H6, D3).
    { name: 'three never leaves out', file: lay, text: 'nowOut = has ? [...out, v] : out.filter(x => x !== v);', with: 'nowOut = out.filter(x => x !== v);', suite: 'layers', check: 'facets, three: a press ticks' },
    { name: 'left out not mixed', file: lay, text: "const on = left ? 'mixed' : String(", with: "const on = left ? 'false' : String(", suite: 'layers', check: 'facets, three: a press ticks' },
    { name: 'left out draws its ×', file: lay, text: "b.classList.add('hk-menu-item', 'hk-facet');", with: "b.classList.add('hk-menu-item', 'hk-facet'); if (several && !b.querySelector('.hk-facet-tick')) b.insertAdjacentHTML('afterbegin', `<span class=\\\"hk-facet-tick\\\">${iconSvg('done')}${three ? iconSvg('close') : ''}</span>`);", suite: 'layers', check: 'facets, three: left out, no ×' },
    { name: 'left out words in ink', file: css, text: '.hk-facet[aria-checked="mixed"] { background: transparent; color: var(--text-muted); }', with: '.hk-facet[aria-checked="mixed"] { background: transparent; }', suite: 'layers', check: 'facets, three: left out, no ×, the words in the muted grey' },
    { name: 'left out struck whole', file: css, text: '::highlight(hk-left-out) { text-decoration: line-through; text-decoration-thickness: 1px; }', with: '.hk-facet[aria-checked="mixed"] { text-decoration: line-through; }', suite: 'layers', check: 'facets, three: left out, its words struck in the pixels' },
    { name: 'left out unstruck', file: css, text: '::highlight(hk-left-out) { text-decoration: line-through; text-decoration-thickness: 1px; }', with: '', suite: 'layers', check: 'facets, three: left out, its words struck in the pixels' },
    { name: 'left out read as partly', file: lay, text: 'if (left && !said) b.insertBefore(', with: 'if (false && !said) b.insertBefore(', suite: 'layers', check: 'facets, three: left out, its name read' },
    { name: 'ticked draws its ✓', file: lay, text: "b.classList.add('hk-menu-item', 'hk-facet');", with: "b.classList.add('hk-menu-item', 'hk-facet'); if (several && !b.querySelector('.hk-facet-tick')) b.insertAdjacentHTML('afterbegin', `<span class=\\\"hk-facet-tick\\\">${iconSvg('done')}${three ? iconSvg('close') : ''}</span>`);", suite: 'layers', check: 'facets, three: ticked, the words in the accent' },
    { name: 'space not a press', file: lay, text: "else if (e.key === 'Tab') { e.preventDefault(); close(this, 'cancel'); }", with: "else if (e.key === 'Tab') { e.preventDefault(); close(this, 'cancel'); } else if (e.key === ' ') e.preventDefault();", suite: 'layers', check: 'facets, three: Space and Enter' },
    { name: 'chip counts the ticked', file: lay, text: 'n = picked.length + out.length;', with: 'n = picked.length;', suite: 'layers', check: 'filter chip, three: counting both' },
    { name: 'x keeps the left out', file: lay, text: '                menu.out = [];', with: '', suite: 'layers', check: 'filter chip, three: its × clears' },
    { name: 'several keeps three\'s left out', file: lay, text: 'else if (!left) said?.remove();', with: '', suite: 'layers', check: 'facets, three: set back to several' },
    { name: 'field not focused', file: lay, text: 'this.field.focus({ preventScroll: true }); return; }', with: 'return; }', suite: 'layers', check: 'facets with a field: opened by the pointer' },
    { name: 'found not taken', file: lay, text: "if (this.facets) new MutationObserver(() => this.sync()).observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['value'] });", with: '', suite: 'layers', check: 'facets with a field: the facets found taken' },
    { name: 'menu width jumps', file: css, text: '.hk-menu[facets]:has(> .hk-search) { width: var(--hk-menu-width, 254px); }', with: '', suite: 'layers', check: 'facets with a field: the facets found taken' },
    { name: 'facets not chosen from the field', file: lay, text: 'if (this.field) { this.chooser(); this.field', with: 'if (this.field) { this.field', suite: 'layers', check: 'facets with a field: ↓ chooses' },
    { name: 'facet chosen unshaded', file: css, text: '.hk-facet:not([aria-disabled="true"]):is(:hover, :focus-visible, [data-hk-chosen])', with: '.hk-facet:not([aria-disabled="true"]):is(:hover, :focus-visible)', suite: 'layers', check: 'facets with a field: ↓ chooses' },
    { name: 'facets keys still move focus', file: lay, text: "if (this.field && (e.target === this.field || (e.target === this && e.key !== 'Tab'))) return;", with: "if (this.field && (e.target === this.field || (e.target === this && e.key !== 'Tab'))) { if (e.key === 'ArrowDown') move(0); return; }", suite: 'layers', check: 'facets with a field: ↓ chooses' },
    { name: "the field's change leaks", file: lay, text: '                e.stopImmediatePropagation();', with: '', suite: 'layers', check: "facets with a field: the field's own change" },
    { name: 'facets pointer chooses nothing', file: lay, text: "row: '.hk-menu-item', rows: () => this.stops", with: "row: '.hk-none', rows: () => this.stops", suite: 'layers', check: 'facets with a field: the pointer' },
    { name: 'own slider chosen, not focused', file: lay, text: "takesFocus: s => s instanceof HTMLInputElement && s.type === 'range' });", with: 'takesFocus: () => false });', suite: 'layers', check: 'own value with a field' },
    { name: 'own slider up the menu\'s', file: lay, text: "if (this.field && at >= 0 && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {", with: 'if (false) {', suite: 'layers', check: 'own value with a field' },
    { name: 'own slider down wraps to the field', file: lay, text: "if (!to && e.key === 'ArrowDown') return;", with: '', suite: 'layers', check: 'own value with a field' },
    // The search page: the typed words marked, the sort group and its direction button.
    // A row with a picture is as tall as what it holds (the cover and 8 above and below), not its --hk-row-height.
    { name: 'cover rows clipped', file: css, text: '.hk-row:has(> .hk-row-main > .hk-picture) { height: auto; min-height: var(--hk-row-height, 64px); }', with: '', suite: lo, check: 'a row with a cover' },
    { name: 'marks by case', file: 'kit/web/controls.js', text: 'for (const w of words) for (let i = low.indexOf(w); i >= 0; i = low.indexOf(w, i + 1))', with: 'for (const w of words) for (let i = t.indexOf(w); i >= 0; i = t.indexOf(w, i + 1))', suite: lo, check: 'marked: every place' },
    { name: 'marks bold', file: css, text: '.hk-row-text mark, .hk-cover-title mark { background: none; color: var(--accent); font-weight: inherit; }', with: '.hk-row-text mark, .hk-cover-title mark { background: none; color: var(--accent); font-weight: 800; }', suite: lo, check: 'marked: the title keeps its width' },
    // The sort group: at the line's end, the button against the group's end, nothing mirrored; its
    // room the longest name's, unseen and out of reach; the menu opening from the group's end.
    { name: 'group by the spring', file: css, text: '.hk-sort-group { display: inline-grid; justify-items: end; align-items: center; margin-left: auto; }', with: '.hk-sort-group { display: inline-grid; justify-items: end; align-items: center; }', suite: lo, check: 'sort group: at the end of its line' },
    { name: 'button at the group\'s start', file: css, text: '.hk-sort-group { display: inline-grid; justify-items: end;', with: '.hk-sort-group { display: inline-grid; justify-items: start;', suite: lo, check: 'sort group: at the end of its line' },
    { name: 'mirrored again', file: css, text: '.hk-sort-group > * { grid-area: 1 / 1; }', with: '.hk-sort-group > * { grid-area: 1 / 1; flex-direction: row-reverse; }', suite: lo, check: 'sort group: at the end of its line' },
    { name: 'room not under the button', file: css, text: '.hk-sort-group > * { grid-area: 1 / 1; }', with: '', suite: lo, check: 'sort group: its room' },
    { name: 'room seen', file: css, text: '.hk-sort-group > .hk-sort-room { visibility: hidden; }', with: '', suite: lo, check: 'sort group: its room' },
    { name: 'room in reach', file: lay, text: 'room.inert = true;', with: '', suite: lo, check: 'sort group: its room' },
    { name: 'no room', file: lay, text: 'group.insertBefore(room, opener);', with: '', suite: lo, check: 'sort group: its room' },
    { name: 'room the first name\'s', file: lay, text: "fit.setAttribute('values', labels.join('|'));", with: "fit.setAttribute('values', labels[0] ?? '');", suite: lo, check: 'sort group: whichever sort' },
    { name: 'menu from the button', file: lay, text: "if (group) return { anchor: group, align: group.classList.contains('hk-start') ? 'start' : 'end' };", with: '', suite: lo, check: 'sort group: whichever sort' },
    { name: 'end alignment ignored', file: lay, text: "if (align === 'end') x = a.right - w >= edge ? a.right - w : a.left;", with: 'if (false) x = 0;', suite: lo, check: 'sort group: whichever sort' },
    { name: 'start opens from the end', file: lay, text: "group.classList.contains('hk-start') ? 'start' : 'end'", with: "'end'", suite: lo, check: 'sort group: .hk-start' },
    { name: 'outlined beside chips', file: css, text: ':is(.hk-list-tools:has(> hk-filter, > hk-chips), .hk-list-tools:has(> hk-filter, > hk-chips) + .hk-list-tools) > .hk-sort-group > .hk-sort-menu:hover { background: var(--hover); }', with: ':is(.hk-list-tools:has(> hk-filter, > hk-chips), .hk-list-tools:has(> hk-filter, > hk-chips) + .hk-list-tools) > .hk-sort-group > .hk-sort-menu { border: 1px solid var(--hairline-strong); }', suite: lo, check: 'sort group: the menu\'s button its own look' },
    // A cover under the pointer, whatever over its picture the pointer is on.
    { name: 'cover title follows the picture', file: css, text: '.hk-cover-card:has(> .hk-cover:hover > :is(a, button).hk-cover-picture)', with: '.hk-cover-card:has(> .hk-cover > :is(a, button).hk-cover-picture:hover)', suite: lo, check: 'opens on covers: the pointer on a tick box' },
    // A cover title that is a button: from its top, its words clamped.
    { name: 'button title unclamped', file: css, text: '.hk-cover-title:not(button), button.hk-cover-title > span {', with: '.hk-cover-title:not(button) {', suite: lo, check: 'opens on covers: a button title' },
    { name: 'cover zoom follows the picture', file: css, text: '.hk-cover:hover > .hk-cover-picture:not(.hk-large) > img { transform: scale(1.03); }', with: '.hk-cover-picture:not(.hk-large):hover > img { transform: scale(1.03); }', suite: lo, check: 'opens on covers: the pointer on a tick box' },
    { name: 'outlined not drawn', file: css, text: '> .hk-sort-group.hk-outlined > .hk-sort-menu {', with: '> .hk-sort-group.hk-outlined > .hk-sort-none {', suite: lo, check: 'sort group: .hk-outlined' },
    // The sort menu's orders: one order shown alone and greyed; the direction button alone.
    { name: 'one order turns', file: lay, text: 'if (names.length === 1) return [[own, names[0]]];', with: '', suite: lo, check: 'sort menu: a sort with one order' },
    { name: 'direction tooltip bare', file: lay, text: "this.button.setAttribute('aria-label', now && other ? `${now}: press for ${lowerFirst(other)}` : 'Sort direction');", with: "this.button.setAttribute('aria-label', 'Sort direction');", suite: lo, check: 'direction button alone' },
    { name: 'direction alone silent', file: lay, text: "this.dispatchEvent(new CustomEvent('sort', { bubbles: true, detail: { order: this.order } }));", with: '', suite: lo, check: 'direction button alone' },
    // One menu serving many things (H8, the themes' ⋮): named anew, its items written late taken as it opens.
    { name: 'a menu renamed unread', file: lay, text: "if (now) this.setAttribute('aria-label', now);", with: '', suite: 'layers', check: 'row: its menu named anew' },
    { name: "a menu's label unobserved", file: lay, text: "static observedAttributes = ['value', 'order', 'facets', 'out', 'label'];", with: "static observedAttributes = ['value', 'order', 'facets', 'out'];", suite: 'layers', check: 'row: its menu named anew' },
    { name: 'a plain menu drawn once', file: lay, text: 'openAt(where, opener) { if (!this.facets) this.sync(); super.openAt(where, opener); }', with: "openAt(where, opener) { if (this.hasAttribute('order')) this.sync(); super.openAt(where, opener); }", suite: 'layers', check: 'row: an item written after the menu' },
    // A link in the accent among grey words, underlined under the pointer alone.
    { name: 'link underlined at rest', file: css, text: '.hk-link { color: var(--accent); text-decoration: none;', with: '.hk-link { color: var(--accent); text-decoration: underline;', suite: lo, check: 'link among grey words' },
    // The chips' line: the ⌄ 14, the lone chip's words at the chips' inset, the × where the ⌄ was.
    { name: 'chip sign 16', file: css, text: '[aria-haspopup]:not(.hk-chip, .hk-sort-menu, .hk-pick-menu, .hk-status-pill, .hk-icon-button) > .hk-icon:last-child {', with: '[aria-haspopup]:not(.hk-sort-menu, .hk-pick-menu, .hk-status-pill, .hk-icon-button) > .hk-icon:last-child {', suite: lo, check: 'chips: the ⌄ 14' },
    { name: 'lone chip centred', file: css, text: 'hk-chips.hk-filter-width > :is(.hk-chip, button) { width: var(--hk-filter-width, auto); }', with: 'hk-chips.hk-filter-width > :is(.hk-chip, button) { width: var(--hk-filter-width, auto); justify-content: center; }', suite: lo, check: "chips: the lone chip's words" },
    { name: 'cross off its place', file: css, text: 'position: absolute; top: 50%; right: 9px; translate: 0 -50%;', with: 'position: absolute; top: 50%; right: 5px; translate: 0 -50%;', suite: lo, check: "chips: a set chip's ×" },
    { name: 'cross off, the menus', file: css, text: 'position: absolute; top: 50%; right: 9px; translate: 0 -50%;', with: 'position: absolute; top: 50%; right: 5px; translate: 0 -50%;', suite: 'layers', check: "filter chip: its × centred" },
    // The sort menu in the list: a sort in its own order, the current one picked again staying, an
    // order picked turning the list; its orders drawn and named; the order's arrow wherever it shows.
    { name: 'repick turns', file: lay, text: 'const order = item.dataset.order ?? (item.dataset.value !== this.value ? firstOf(item) : this.order);', with: 'const order = item.dataset.order ?? (item.dataset.value !== this.value ? firstOf(item) : otherOrder(this.order));', suite: 'list', check: 'sort menu: the current sort picked again stays' },
    { name: 'repick says sort', file: lay, text: 'if (value === this.value && order === this.order) return;', with: '', suite: 'list', check: 'sort menu: the current sort picked again stays' },
    { name: 'order pick ignored', file: lay, text: 'const order = item.dataset.order ?? (item.dataset.value', with: 'const order = (item.dataset.value', suite: 'list', check: 'sort menu: an order picked turns' },
    { name: 'orders not drawn', file: lay, text: 'if (sorting) this.drawOrders();', with: '', suite: 'list', check: 'sort menu: under a hairline' },
    { name: 'orders unnamed', file: lay, text: "const own = firstOf(item), names = (item.dataset.orders ?? '').split('|').filter(Boolean);", with: 'const own = firstOf(item), names = [];', suite: 'list', check: 'sort menu: under a hairline' },
    { name: 'arrow by the column\'s own order', file: 'kit/web/controls.js', text: "insertAdjacentHTML('beforeend', iconSvg(orderIcon(this.order)));", with: "insertAdjacentHTML('beforeend', iconSvg(orderIcon(this.order === this.first ? 'ascending' : 'descending')));", suite: 'list', check: 'sort: another column sorts' },
    { name: 'menu arrow not drawn', file: lay, text: "for (const s of opener.querySelectorAll('.hk-sort-sign')) if (s.dataset.sign !== sign) { s.dataset.sign = sign; s.innerHTML = iconSvg(sign); }", with: '', suite: 'list', check: 'cards: the head row keeps Title' },
    { name: 'menu label bare', file: lay, text: "if (opener.getAttribute('aria-label') !== label) opener.setAttribute('aria-label', label);", with: '', suite: 'list', check: 'sort menu: another sort in its own order' },
    { name: 'menu off the head row\'s end', file: css, text: '.hk-list-head > .hk-sort-menu { justify-self: end; }', with: '', suite: 'list', check: 'sort menu: a pick sorts by it' },
    { name: 'baseline from the arrow', file: css, text: ".hk-sort-sign::before { content: '\\200b'; }", with: '', suite: 'list', check: 'cards: aligned' },
    // The quiet button: its × and words muted, a ground under the pointer, never underlined.
    { name: 'quiet in the accent', file: css, text: 'background: none; color: var(--text-muted); }', with: 'background: none; color: var(--accent); }', suite: 'controls', check: 'quiet button: its ×' },
    // See all (H5, item 6): the one link in the quiet look.
    { name: 'See all in the accent', file: css, text: 'border-radius: var(--radius-small); color: var(--text-muted); font-size: var(--type-body); white-space: nowrap; text-decoration: none;', with: 'border-radius: var(--radius-small); color: var(--accent); font-size: var(--type-body); white-space: nowrap; text-decoration: none;', suite: 'controls', check: 'See all: a real link' },
    { name: 'See all underlined', file: css, text: '.hk-see-all > .hk-icon { width: 14px; height: 14px; }', with: '.hk-see-all > .hk-icon { width: 14px; height: 14px; } .hk-see-all { text-decoration: underline; }', suite: 'controls', check: 'See all: a real link' },
    { name: 'See all icon full size', file: css, text: '.hk-see-all > .hk-icon { width: 14px; height: 14px; }', with: '', suite: 'controls', check: 'See all: a real link' },
    { name: 'See all padded evenly', file: css, text: 'gap: var(--space-1); height: 32px; padding: 0 var(--space-2) 0 var(--space-3);', with: 'gap: var(--space-1); height: 32px; padding: 0 var(--space-3);', suite: 'controls', check: 'See all: a real link' },
    { name: 'See all grey under the pointer', file: css, text: '.hk-see-all:hover { background: var(--hairline-strong); color: var(--text);', with: '.hk-see-all:hover { background: var(--hairline-strong);', suite: 'controls', check: 'See all: under the pointer' },
    { name: 'See all no ground under the pointer', file: css, text: '.hk-see-all:hover { background: var(--hairline-strong); color', with: '.hk-see-all:hover { color', suite: 'controls', check: 'See all: under the pointer' },
    { name: 'See all underlined under the pointer', file: css, text: 'background: var(--hairline-strong); color: var(--text); text-decoration: none; }', with: 'background: var(--hairline-strong); color: var(--text); }', suite: 'controls', check: 'See all: under the pointer' },
    { name: 'quiet icon full size', file: css, text: '.hk-button.quiet .hk-icon { width: 14px; height: 14px; }', with: '', suite: 'controls', check: 'quiet button: its ×' },
    // The small button, the kit's one small size: 32 in a row and in the selection bar, by the bar itself.
    { name: 'icon in words full size', file: css, text: ':is(.hk-secondary, .hk-note) > .hk-icon { --hk-word-icon: 15px;', with: ':is(.hk-secondary, .hk-note) > .hk-icon { --hk-word-icon: 20px;', suite: 'controls', check: 'icon in words:' },
    { name: 'icon in a note as in a grey line', file: css, text: '.hk-note > .hk-icon { --hk-word-icon: 14px; }', with: '', suite: 'controls', check: 'icon in words:' },
    { name: 'icon in words against them', file: css, text: 'margin-inline-end: 6px; vertical-align', with: 'vertical-align', suite: 'controls', check: 'icon in words:' },
    { name: 'icon in words on their baseline', file: css, text: 'vertical-align: calc(0.5cap - var(--hk-word-icon) / 2); }', with: '}', suite: 'controls', check: 'icon in words:' },
    { name: 'icon in words faint', file: css, text: 'margin-inline-end: 6px; vertical-align', with: 'color: var(--text-faint); margin-inline-end: 6px; vertical-align', suite: 'controls', check: 'icon in words:' },
    { name: 'inline action 40 high', file: css, text: '.hk-button.inline { height: auto; ', with: '.hk-button.inline { ', suite: 'controls', check: 'inline action: the accent' },
    { name: 'inline action padded', file: css, text: '.hk-button.inline { height: auto; padding: 0; ', with: '.hk-button.inline { height: auto; ', suite: 'controls', check: 'inline action: the accent' },
    { name: 'inline action rounded', file: css, text: 'padding: 0; border-radius: 0; background: none; color: var(--accent);', with: 'padding: 0; background: none; color: var(--accent);', suite: 'controls', check: 'inline action: the accent' },
    { name: 'inline action on a ground', file: css, text: 'border-radius: 0; background: none; color: var(--accent);', with: 'border-radius: 0; color: var(--accent);', suite: 'controls', check: 'inline action: the accent' },
    { name: 'inline action in ink', file: css, text: 'background: none; color: var(--accent); font-size: inherit; font-weight: var(--weight-strong); }', with: 'background: none; font-size: inherit; font-weight: var(--weight-strong); }', suite: 'controls', check: 'inline action: the accent' },
    { name: 'inline action regular', file: css, text: 'border-radius: 0; background: none; color: var(--accent); font-size: inherit; font-weight: var(--weight-strong); }', with: 'border-radius: 0; background: none; color: var(--accent); font-size: inherit; }', suite: 'controls', check: 'inline action: the accent' },
    { name: 'inline action at 14', file: css, text: 'color: var(--accent); font-size: inherit; font-weight', with: 'color: var(--accent); font-weight', suite: 'controls', check: 'inline action: the accent' },
    { name: 'inline action hover ground', file: css, text: '.hk-button.inline:not(:disabled, [aria-disabled="true"]):hover { background: none; ', with: '.hk-button.inline:not(:disabled, [aria-disabled="true"]):hover { ', suite: 'controls', check: 'inline action: under the pointer' },
    { name: 'inline action never underlined', file: css, text: ':hover { background: none; text-decoration: underline; text-underline-offset: 3px; }', with: ':hover { background: none; }', suite: 'controls', check: 'inline action: under the pointer' },
    // Answer lines (H4, items 1-4): the box, the detail beside the words, the danger answer, the pointer's grey.
    { name: 'answer 44 high', file: css, text: 'min-height: 52px; padding: 0 var(--space-4); text-align', with: 'min-height: 44px; padding: 0 var(--space-4); text-align', suite: 'controls', check: 'answer lines: 52 high' },
    { name: 'answer padded 12 16', file: css, text: 'min-height: 52px; padding: 0 var(--space-4); text-align', with: 'min-height: 52px; padding: 12px var(--space-4); text-align', suite: 'controls', check: 'answer lines: 52 high' },
    { name: 'answer radius 8', file: css, text: 'padding: 0 var(--space-4); text-align: left; white-space: nowrap;', with: 'padding: 0 var(--space-4); text-align: left; white-space: nowrap; border-radius: var(--radius-small);', suite: 'controls', check: 'answer lines: 52 high' },
    { name: 'answer on --surface', file: css, text: 'padding: 0 var(--space-4); text-align: left; white-space: nowrap;', with: 'padding: 0 var(--space-4); text-align: left; white-space: nowrap; background: var(--surface);', suite: 'controls', check: 'answer lines: 52 high' },
    { name: 'answer wraps', file: css, text: 'padding: 0 var(--space-4); text-align: left; white-space: nowrap;', with: 'padding: 0 var(--space-4); text-align: left;', suite: 'controls', check: 'answer lines: a long detail' },
    { name: 'answer detail off the baseline', file: css, text: 'align-items: baseline; column-gap: var(--space-3);', with: 'align-items: center; column-gap: var(--space-3);', suite: 'controls', check: 'answer lines: the detail' },
    { name: 'answer detail 14 after', file: css, text: 'align-items: baseline; column-gap: var(--space-3);', with: 'align-items: baseline; column-gap: 14px;', suite: 'controls', check: 'answer lines: the detail' },
    { name: 'answer detail 12 px', file: css, text: 'text-overflow: ellipsis; font-size: var(--type-secondary); color: var(--text-faint); }', with: 'text-overflow: ellipsis; color: var(--text-faint); }', suite: 'controls', check: 'answer lines: the detail' },
    { name: 'answer detail muted', file: css, text: 'text-overflow: ellipsis; font-size: var(--type-secondary); color: var(--text-faint); }', with: 'text-overflow: ellipsis; font-size: var(--type-secondary); }', suite: 'controls', check: 'answer lines: the detail' },
    { name: 'answer detail not cut', file: css, text: 'overflow: hidden; text-overflow: ellipsis; font-size: var(--type-secondary)', with: 'font-size: var(--type-secondary)', suite: 'controls', check: 'answer lines: a long detail' },
    { name: 'answer detail never shrinks', file: css, text: '.hk-answer:has(> .hk-note) { grid-template-columns: max-content minmax(0, 1fr); }', with: '', suite: 'controls', check: 'answer lines: a long detail' },
    { name: 'answer danger in ink', file: css, text: '.hk-answer.danger { color: var(--danger); }', with: '', suite: 'controls', check: 'answer lines: the danger answer\'s words' },
    { name: 'answer danger at rest bordered', file: css, text: '.hk-answer.danger { color: var(--danger); }', with: '.hk-answer.danger { color: var(--danger); border-color: var(--danger); }', suite: 'controls', check: 'answer lines: the danger answer\'s words' },
    { name: 'answer danger grey underneath', file: css, text: 'border-color: var(--danger); background: color-mix(in srgb, var(--danger) 14%, transparent); }', with: '}', suite: 'controls', check: 'answer lines: the danger one under' },
    { name: 'answer hover in the accent', file: css, text: '.hk-answer:not(.hk-own, :disabled, [aria-disabled="true"]):hover { background: var(--surface); }', with: '.hk-answer:not(.hk-own, :disabled, [aria-disabled="true"]):hover { border-color: var(--accent); background: var(--accent-soft); }', suite: 'controls', check: 'answer lines: under the pointer' },
    { name: 'answer detail option dead', file: 'kit/configurator/recipes/answers.js', text: "const detail = text => (o.detail !== 'off'", with: "const detail = text => (false", suite: 'configurator', check: 'answers: detail=on changes' },
    // Answers described and several at once (H9, item 8; Agora's question cards).
    { name: 'answer under option dead', file: 'kit/configurator/recipes/answers.js', text: "const under = o.detail === 'under'", with: 'const under = false', suite: 'configurator', check: 'answers stage: described' },
    { name: 'answer several option dead', file: 'kit/configurator/recipes/answers.js', text: "const several = o.several === 'on'", with: 'const several = false', suite: 'configurator', check: 'answers: several=on changes' },
    { name: 'described detail beside', file: css, text: 'grid-auto-flow: row; grid-template-columns: minmax(0, 1fr); align-items: start; row-gap: 2px;', with: 'align-items: start;', suite: 'configurator', check: 'answers stage: described' },
    { name: 'described padded as a line', file: css, text: 'padding: 9px var(--space-4) 10px; white-space: normal; }', with: 'white-space: normal; }', suite: 'configurator', check: 'answers stage: described' },
    { name: 'described words not bold', file: css, text: '> :not(.hk-note, .hk-check) { font-weight: var(--weight-strong); line-height: 1.35; }', with: '> :not(.hk-note, .hk-check) { line-height: 1.35; }', suite: 'configurator', check: 'answers stage: described' },
    { name: 'described detail at 13', file: css, text: 'font-size: var(--type-small); line-height: 1.4; color: var(--text-muted); text-wrap: pretty;', with: 'font-size: var(--type-secondary); line-height: 1.4; color: var(--text-muted); text-wrap: pretty;', suite: 'configurator', check: 'answers stage: described' },
    { name: 'several box off the middle', file: css, text: '.hk-answer > .hk-check { align-self: center; }', with: '', suite: 'configurator', check: 'answers stage (several=on' },
    { name: 'several detail away from its words', file: css, text: '.hk-answer:has(> .hk-check):has(> .hk-note) { grid-template-columns: max-content max-content minmax(0, 1fr); }', with: '', suite: 'configurator', check: 'answers stage (several=on&detail=on)' },
    { name: 'several described box over the words', file: css, text: '.hk-answers.hk-described > .hk-answer:has(> .hk-check) { grid-template-columns: auto minmax(0, 1fr); column-gap: var(--space-3); }', with: '', suite: 'configurator', check: 'answers stage (several=on&detail=under)' },
    { name: 'several described box on one line', file: css, text: '.hk-described > .hk-answer > .hk-check { grid-row: 1 / span 2; }', with: '', suite: 'configurator', check: 'answers stage (several=on&detail=under)' },
    { name: 'several ticked box empty', file: css, text: ':is([aria-pressed="true"], [aria-checked="true"]) > .hk-check.hk-in-control { border', with: ':is([aria-pressed="true"]) > .hk-check.hk-in-control { border', suite: 'configurator', check: 'answers stage (several=on)' },
    { name: 'several ticked with no tick', file: css, text: ':is([aria-pressed="true"], [aria-checked="true"]) > .hk-check.hk-in-control > .hk-tick', with: ':is([aria-pressed="true"]) > .hk-check.hk-in-control > .hk-tick', suite: 'configurator', check: 'answers stage (several=on)' },
    { name: 'several a press ticks nothing', file: 'kit/configurator/recipes/answers.js', text: "t.addEventListener('click', () => t.setAttribute('aria-checked', String(t.getAttribute('aria-checked') !== 'true')));", with: '', suite: 'configurator', check: 'answers stage (several=on)' },
    { name: 'answer danger option dead', file: 'kit/configurator/recipes/answers.js', text: "const danger = o.danger === 'on'", with: 'const danger = false', suite: 'configurator', check: 'answers: danger=on changes' },
    { name: 'answer greyed shaded', file: css, text: '.hk-answer:not(.hk-own, :disabled, [aria-disabled="true"]):hover { background', with: '.hk-answer:not(.hk-own):hover { background', suite: 'controls', check: 'answer lines: a greyed one' },
    // Answer lines in a radio group, the arrows moving the pick and the focus (H8, Manhwara's library dialog).
    { name: 'answer arrows pick nothing', file: ctl, text: 'all[i].click();', with: '', suite: 'controls', check: 'answer lines in a radio group' },
    { name: 'answer arrows leave the focus', file: ctl, text: 'all[i].focus();', with: '', suite: 'controls', check: 'answer lines in a radio group' },
    { name: 'answer arrows stop on a greyed one', file: ctl, text: 'if (all[i] === at || !open(all[i])) continue;', with: 'if (all[i] === at) continue;', suite: 'controls', check: 'answer lines in a radio group' },
    { name: 'answer arrows stop at the end', file: ctl, text: 'i = (i + step + all.length) % all.length;', with: 'i = Math.max(0, Math.min(all.length - 1, i + step));', suite: 'controls', check: 'answer lines in a radio group' },
    // One's own answer and the grid of answers with a picture (H4, items 5 and 7).
    { name: 'answers widen their holder', file: css, text: '.hk-answers { display: grid; grid-template-columns: minmax(0, 1fr); gap', with: '.hk-answers { display: grid; gap', suite: 'controls', check: 'own answer: too narrow' },
    { name: 'answer detail only a direct note', file: css, text: '.hk-answer .hk-note { min-width: 0;', with: '.hk-answer > .hk-note { min-width: 0;', suite: 'controls', check: 'own answer: its name 14 px' },
    { name: 'nothing found not inset', file: css, text: '.hk-answers > .hk-note { margin: 0; padding: 0 calc(var(--space-4) + 1px); }', with: '.hk-answers > .hk-note { margin: 0; }', suite: 'controls', check: 'own answer: nothing found' },
    { name: 'nothing found inset 16', file: css, text: '.hk-answers > .hk-note { margin: 0; padding: 0 calc(var(--space-4) + 1px); }', with: '.hk-answers > .hk-note { margin: 0; padding: 0 var(--space-4); }', suite: 'controls', check: 'own answer: nothing found' },
    { name: 'own answer padded 0 16', file: css, text: 'gap: var(--space-2); padding: 0 var(--space-2) 0 var(--space-4); font-size', with: 'gap: var(--space-2); padding: 0 var(--space-4); font-size', suite: 'controls', check: 'own answer: the answer\'s box' },
    { name: 'own answer shaded', file: css, text: '.hk-answer:not(.hk-own, :disabled, [aria-disabled="true"]):hover { background', with: '.hk-answer:not(:disabled, [aria-disabled="true"]):hover { background', suite: 'controls', check: 'own answer: no pointer shade' },
    { name: 'own answer controls 12 apart', file: css, text: '.hk-answer.hk-own { display: flex; align-items: center; gap: var(--space-2);', with: '.hk-answer.hk-own { display: flex; align-items: center; gap: var(--space-3);', suite: 'controls', check: 'own answer: its controls' },
    { name: 'own answer controls on the top', file: css, text: '.hk-answer.hk-own { display: flex; align-items: center; gap', with: '.hk-answer.hk-own { display: flex; align-items: start; gap', suite: 'controls', check: 'own answer: its controls' },
    { name: 'own answer words in ink', file: css, text: 'padding: 0 var(--space-2) 0 var(--space-4); font-size: var(--type-secondary); color: var(--text-muted); }', with: 'padding: 0 var(--space-2) 0 var(--space-4); }', suite: 'controls', check: 'own answer: its controls' },
    { name: 'own answer buttons 13 px', file: css, text: 'color: var(--text); font-size: var(--type-body); white-space: nowrap;', with: 'color: var(--text); white-space: nowrap;', suite: 'controls', check: 'own answer: its controls' },
    { name: 'own answer controls not at the end', file: css, text: '.hk-own > :first-child { flex: auto; min-width: 0;', with: '.hk-own > :first-child { min-width: 0;', suite: 'controls', check: 'own answer: its controls' },
    { name: 'own answer name 13 px', file: css, text: 'text-overflow: ellipsis; font-size: var(--type-body); color: var(--text); }', with: 'text-overflow: ellipsis; color: var(--text); }', suite: 'controls', check: 'own answer: its name 14 px' },
    { name: 'own answer name muted', file: css, text: 'text-overflow: ellipsis; font-size: var(--type-body); color: var(--text); }', with: 'text-overflow: ellipsis; font-size: var(--type-body); }', suite: 'controls', check: 'own answer: its name 14 px' },
    { name: 'own answer detail 14 after', file: css, text: '.hk-own > :first-child > .hk-note { margin-left: var(--space-3); }', with: '.hk-own > :first-child > .hk-note { margin-left: 14px; }', suite: 'controls', check: 'own answer: its name 14 px' },
    { name: 'own answer name never cut', file: css, text: '.hk-own > :first-child { flex: auto; min-width: 0; overflow: hidden; text-overflow: ellipsis;', with: '.hk-own > :first-child { flex: auto; min-width: 0;', suite: 'controls', check: 'own answer: too narrow' },
    { name: 'own answer focus unseen', file: css, text: '.hk-own:focus-within { border-color: var(--text-muted); }', with: '', suite: 'controls', check: 'own answer: its border the muted grey' },
    { name: 'own answer focus in the accent', file: css, text: '.hk-own:focus-within { border-color: var(--text-muted); }', with: '.hk-own:focus-within { border-color: var(--accent); }', suite: 'controls', check: 'own answer: its border the muted grey' },
    { name: 'own answer search 260 wide', file: css, text: '.hk-own > .hk-search { flex: 0 1 230px; }', with: '.hk-own > .hk-search { flex: 0 1 260px; }', suite: 'controls', check: 'own answer: two pill search fields' },
    { name: 'own answer search 40 high', file: css, text: '.hk-search.small > input { height: var(--control-small); }', with: '', suite: 'controls', check: 'own answer: two pill search fields' },
    { name: 'own answer search not made small', file: 'kit/web/test/fixture.html', text: '<div class="hk-search hk-pill small"><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="Search AniList"', with: '<div class="hk-search hk-pill"><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="Search AniList"', suite: 'controls', check: 'own answer: two pill search fields' },
    { name: 'head row search not made small', file: 'kit/web/test/fixture.html', text: '<hk-sort value="title">Title</hk-sort><label class="hk-search hk-pill small">', with: '<hk-sort value="title">Title</hk-sort><label class="hk-search hk-pill">', suite: 'list', check: 'head: with the search field in it' },
    { name: 'head row search not small on the stage', file: recipe, text: "${name('title')}${searchField(true, false, true)}</span>", with: "${name('title')}${searchField(true)}</span>", suite: lo, check: 'sub-rows, the search field in the head row: as asked' },
    { name: 'head row with the search 52', file: css, text: '.hk-list:has(> .hk-list-head .hk-search) { --hk-head-height: 48px; }', with: '.hk-list:has(> .hk-list-head .hk-search) { --hk-head-height: 52px; }', suite: 'list', check: 'head: with the search field in it' },
    { name: 'search in the type around it', file: css, text: '    font-size: var(--type-body); font-weight: normal; letter-spacing: normal; text-transform: none; color: var(--text); }', with: '    font-weight: normal; letter-spacing: normal; text-transform: none; color: var(--text); }', suite: 'list', check: 'head: the search field right after the first column\'s name' },
    // Another status, one's own answer with H3's status picker (H4, item 6).
    { name: 'status placeholder unsaid', file: lay, text: "const name = item ? wordsOf(item) : unset ? this.getAttribute('placeholder') : this.value;", with: 'const name = item ? wordsOf(item) : this.value;', suite: 'controls', check: 'own answer: another status, the status picker' },
    { name: 'status placeholder labelled as a status', file: lay, text: "this.button.setAttribute('aria-label', unset ? name : `", with: "this.button.setAttribute('aria-label', `", suite: 'controls', check: 'own answer: another status, the status picker' },
    { name: 'own status border lost with its menu open', file: css, text: '.hk-own:has(> hk-status[data-hk-open]) { border-color: var(--text-muted); }', with: '', suite: 'controls', check: 'own answer: another status, its border' },
    { name: 'status picker never marked open', file: lay, text: "if (b.parentElement?.localName === 'hk-status') b.parentElement.toggleAttribute('data-hk-open', on);", with: '', suite: 'controls', check: 'own answer: another status, its border' },
    { name: 'own answer name never shrinks', file: css, text: '.hk-own > :first-child { flex: auto; min-width: 0;', with: '.hk-own > :first-child { flex: none; min-width: 0;', suite: 'controls', check: 'own answer: another status, too narrow' },
    { name: 'answer grid one column', file: css, text: '.hk-answers.hk-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }', with: '', suite: 'controls', check: 'answer grid: two columns' },
    { name: 'answer grid padded 8', file: css, text: 'padding: var(--space-2) var(--space-3) var(--space-2) var(--space-2); }', with: 'padding: var(--space-2); }', suite: 'controls', check: 'answer grid: each an answer line' },
    { name: 'answer grid picture 36 × 50', file: css, text: '.hk-grid > .hk-answer > .hk-picture { width: 28px; height: 40px; border-radius: 4px; }', with: '', suite: 'controls', check: 'answer grid: each an answer line' },
    { name: 'answer grid picture radius 6', file: css, text: '.hk-grid > .hk-answer > .hk-picture { width: 28px; height: 40px; border-radius: 4px; }', with: '.hk-grid > .hk-answer > .hk-picture { width: 28px; height: 40px; }', suite: 'controls', check: 'answer grid: the picture' },
    { name: 'answer grid text 16 after', file: css, text: '.hk-grid > .hk-answer { display: flex; align-items: center; gap: var(--space-3);', with: '.hk-grid > .hk-answer { display: flex; align-items: center; gap: var(--space-4);', suite: 'controls', check: 'answer grid: the picture' },
    { name: 'answer grid lines 2 apart', file: css, text: '.hk-grid > .hk-answer > .hk-row-text { flex: 1; gap: 0; }', with: '.hk-grid > .hk-answer > .hk-row-text { flex: 1; }', suite: 'controls', check: 'answer grid: each an answer line' },
    { name: 'answer grid title regular', file: css, text: '.hk-grid > .hk-answer > .hk-row-text > :first-child { font-weight: var(--weight-strong); }', with: '', suite: 'controls', check: 'answer grid: the picture' },
    { name: 'answer own option dead', file: 'kit/configurator/recipes/answers.js', text: "const own = o.own === 'on'", with: 'const own = false', suite: 'configurator', check: 'answers: own=on changes' },
    { name: 'answer grid option dead', file: 'kit/configurator/recipes/answers.js', text: "const grid = o.grid === 'on'", with: 'const grid = false', suite: 'configurator', check: 'answers: grid=on changes' },
    // Chips with a picture and a tick, and chips that remove in the red's tint (H4, item 8).
    { name: 'removing chip in the accent', file: css, text: '.hk-chips.danger > .hk-chip[aria-pressed="true"] { background: color-mix(in srgb, var(--danger) 14%, transparent); color: var(--danger); }', with: '', suite: 'controls', check: 'picture chips: ticked where it removes' },
    { name: 'removing chip words in the accent', file: css, text: '.hk-chips.danger > .hk-chip[aria-pressed="true"] { background: color-mix(in srgb, var(--danger) 14%, transparent); color: var(--danger); }', with: '.hk-chips.danger > .hk-chip[aria-pressed="true"] { background: color-mix(in srgb, var(--danger) 14%, transparent); }', suite: 'controls', check: 'picture chips: ticked where it removes' },
    { name: 'every chosen chip red', file: css, text: '.hk-chips.danger > .hk-chip[aria-pressed="true"] { background', with: '.hk-chips > .hk-chip[aria-pressed="true"] { background', suite: 'controls', check: 'chips: a plain chip chosen' },
    { name: 'removing chip hover in the accent', file: css, text: '.hk-chips.danger > .hk-chip[aria-pressed="true"]:not(:disabled, [aria-disabled="true"]):hover { background: color-mix(in srgb, var(--danger) 14%, transparent); border-color: color-mix(in srgb, var(--danger) 45%, transparent); color: var(--danger); }', with: '', suite: 'controls', check: 'picture chips: ticked under the pointer' },
    { name: 'removing chip hover edge full red', file: css, text: 'border-color: color-mix(in srgb, var(--danger) 45%, transparent); color: var(--danger); }', with: 'border-color: var(--danger); color: var(--danger); }', suite: 'controls', check: 'picture chips: ticked under the pointer' },
    { name: 'picture chip padded 0 12', file: css, text: 'max-width: 280px; padding: 0 var(--space-3) 0 var(--space-2); }', with: 'max-width: 280px; }', suite: 'controls', check: 'picture chips: the kit\'s chip' },
    { name: 'picture chip 4 apart within', file: css, text: '.hk-chip:has(> .hk-picture) { gap: var(--space-2);', with: '.hk-chip:has(> .hk-picture) { gap: var(--space-1);', suite: 'controls', check: 'picture chips: the tick box 20 first' },
    { name: 'picture chip unlimited', file: css, text: '.hk-chip:has(> .hk-picture) { gap: var(--space-2); max-width: 280px;', with: '.hk-chip:has(> .hk-picture) { gap: var(--space-2);', suite: 'controls', check: 'picture chips: 280 at most' },
    { name: 'picture chip picture 36 × 50', file: css, text: '.hk-chip > .hk-picture { width: 20px; height: 26px; border-radius: 4px; }', with: '', suite: 'controls', check: 'picture chips: the tick box 20 first' },
    { name: 'picture chip picture radius 6', file: css, text: '.hk-chip > .hk-picture { width: 20px; height: 26px; border-radius: 4px; }', with: '.hk-chip > .hk-picture { width: 20px; height: 26px; }', suite: 'controls', check: 'picture chips: the tick box 20 first' },
    { name: 'picture chip title never cut', file: css, text: '.hk-chip > .hk-picture ~ span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }', with: '', suite: 'controls', check: 'picture chips: 280 at most' },
    { name: 'picture chip box grey under the pointer', file: css, text: ':not([aria-pressed="true"], [aria-checked="true"], :disabled, [aria-disabled="true"]):hover > .hk-check.hk-in-control { border-color: var(--text); }', with: '', suite: 'controls', check: 'picture chips: unticked under the pointer' },
    { name: 'picture chip ticked box ink underneath', file: css, text: ':not([aria-pressed="true"], [aria-checked="true"], :disabled, [aria-disabled="true"]):hover > .hk-check.hk-in-control', with: ':not([aria-checked="true"], :disabled, [aria-disabled="true"]):hover > .hk-check.hk-in-control', suite: 'controls', check: 'picture chips: ticked under the pointer' },
    { name: 'picture chip box never filled', file: css, text: ':is([aria-pressed="true"], [aria-checked="true"]) > .hk-check.hk-in-control { border-color: var(--accent); background: var(--accent); }', with: '', suite: 'controls', check: 'picture chips: ticked where it removes' },
    { name: 'picture chip tick unseen', file: css, text: ':is([aria-pressed="true"], [aria-checked="true"]) > .hk-check.hk-in-control > .hk-tick { opacity: 1; scale: 1; transition: opacity var(--motion-quick), scale var(--motion-quick) var(--ease); }', with: '', suite: 'controls', check: 'picture chips: ticked where it removes' },
    { name: 'picture chip box not in a control', file: ctl, text: "box.className = 'hk-check hk-in-control';", with: "box.className = 'hk-check';", suite: 'controls', check: 'picture chips: ticked where it removes' },
    { name: 'picture chip no tick box', file: ctl, text: "if (b.querySelector(':scope > .hk-picture') && !b.querySelector(':scope > .hk-check')) {", with: 'if (false) {', suite: 'controls', check: 'picture chips: the tick box 20 first' },
    { name: 'tick box on every chip', file: ctl, text: "if (b.querySelector(':scope > .hk-picture') && !b.querySelector(':scope > .hk-check')) {", with: "if (!b.querySelector(':scope > .hk-check')) {", suite: 'controls', check: 'chips: a plain chip chosen' },
    { name: 'picture chip box read aloud', file: ctl, text: "box.setAttribute('aria-hidden', 'true');", with: '', suite: 'controls', check: 'picture chips: the tick box 20 first' },
    { name: 'picture chip box after the picture', file: ctl, text: 'b.prepend(box);', with: "b.querySelector(':scope > .hk-picture').after(box);", suite: 'controls', check: 'picture chips: the tick box 20 first' },
    { name: 'chips picture option dead', file: 'kit/configurator/recipes/chips.js', text: "if (o.picture === 'on')", with: 'if (false)', suite: 'configurator', check: 'chips: picture=on changes' },
    { name: 'small button not small', file: css, text: '.hk-button.small { gap: 6px; height: var(--control-small); padding: 0 var(--space-3); border-radius: var(--radius-small); }', with: '', suite: 'controls', check: 'small button:' },
    { name: 'small button icon 18', file: css, text: '.hk-button.small .hk-icon { width: 16px; height: 16px; }', with: '', suite: 'controls', check: 'small button:' },
    { name: 'bar button not small', file: 'kit/web/test/fixture.html', text: 'class="hk-button small flat" data-act="Marked read"', with: 'class="hk-button flat" data-act="Marked read"', suite: 'list', check: 'bar: its buttons small' },
    { name: 'bar buttons grounded', file: css, text: '.hk-button.flat { background: transparent; }', with: '', suite: 'list', check: 'bar: its buttons small' },
    { name: 'small icon button at 40', file: css, text: '.hk-icon-button.small { width: var(--icon-button-small); height: var(--icon-button-small);', with: '.hk-icon-button.small {', suite: 'controls', check: 'small button:' },
    // The selection bar's look (H6, chikari's D6; the owner's third look): Selected 3 / 54, Clear, flat.
    { name: 'bar count words in ink', file: css, text: '.hk-selection-count { margin-right: var(--space-1); color: var(--text-muted);', with: '.hk-selection-count { margin-right: var(--space-1); color: var(--text);', suite: 'list', check: 'bar: Selected and / 24 muted' },
    { name: 'bar count figure plain', file: css, text: ':is(hk-selection-bar .hk-selection-count, .hk-bar-ask) b { color: var(--text); font-weight: var(--weight-strong); }', with: '', suite: 'list', check: 'bar: Selected and / 24 muted' },
    { name: 'bar count figures of their own widths', file: css, text: 'hk-selection-bar .hk-selection-count { margin-right: var(--space-1); color: var(--text-muted); font-variant-numeric: tabular-nums; }', with: 'hk-selection-bar .hk-selection-count { margin-right: var(--space-1); color: var(--text-muted); }', suite: 'list', check: 'bar: Selected and / 24 muted' },
    { name: 'bar count 12 before Clear', file: css, text: '.hk-selection-count { margin-right: var(--space-1);', with: '.hk-selection-count { margin-right: var(--space-2);', suite: 'list', check: 'bar: Selected and / 24 muted' },
    { name: 'bar count figure not apart', file: picks, text: ".replaceAll('{n}', `<b>${n.toLocaleString('en')}</b>`);", with: ".replaceAll('{n}', n.toLocaleString('en'));", suite: 'list', check: 'bar: Selected and / 24 muted' },
    { name: 'bar count all unfilled', file: picks, text: ".replaceAll('{all}', all.toLocaleString('en'))", with: '', suite: 'list', check: 'bar: shown, "Selected 1 / 24"' },
    { name: 'bar count all only shown', file: picks, text: "get held() { return this.querySelectorAll('[data-pick]').length; }", with: 'get held() { return this.keys.length; }', suite: 'list', check: 'bar: {all} the rows the list holds' },
    { name: 'bar Clear unfilled', file: picks, text: "if (!b.innerHTML.trim()) b.textContent = 'Clear';", with: '', suite: 'list', check: 'bar: Selected and / 24 muted' },
    { name: 'bar Clear Esc unsaid', file: picks, text: "b.setAttribute('aria-keyshortcuts', 'Escape');", with: '', suite: 'list', check: 'bar: Selected and / 24 muted' },
    { name: 'bar Clear a flat button', file: 'kit/web/test/fixture.html', text: 'class="hk-button inline" id="bar-foot-none"', with: 'class="hk-button small flat" id="bar-foot-none"', suite: 'list', check: 'bar: Selected and / 24 muted' },
    { name: 'bar Clear against the actions', file: css, text: 'hk-selection-bar > [data-pick-none] { margin-right: var(--space-3); }', with: '', suite: 'list', check: 'bar: Selected and / 24 muted' },
    { name: 'bar Delete grey under the pointer', file: css, text: '.hk-button.flat.danger:not(:disabled, [aria-disabled="true"]):hover { background: color-mix(in srgb, var(--danger) 12%, transparent); }', with: '', suite: 'list', check: "bar: Delete under the pointer takes the danger red's tint" },
    { name: 'confirm after the question', file: css, text: '.hk-bar-question > .hk-bar-ask { margin-right: auto;', with: '.hk-bar-question > .hk-bar-ask {', suite: 'list', check: 'ask: the confirming Delete where Delete stood' },
    { name: 'question in ink', file: css, text: 'padding-right: var(--space-3); color: var(--text-muted); font-variant-numeric: tabular-nums; }', with: 'padding-right: var(--space-3); font-variant-numeric: tabular-nums; }', suite: 'list', check: 'ask: the confirming Delete where Delete stood' },
    { name: 'question figure plain', file: picks, text: "b.dataset.ask, n)}</span>", with: "b.dataset.ask, n).replace(/<\\/?b>/g, '')}</span>", suite: 'list', check: 'ask: the confirming Delete where Delete stood' },
    { name: 'asked buttons full size', file: picks, text: '<button class="hk-button small flat" data-hk-cancel>', with: '<button class="hk-button flat" data-hk-cancel>', suite: 'list', check: 'ask: Cancel and the action again small' },
    // The number field (H3, item 3): Manhwara's rating box, small in a row, and a wait in ms at 40.
    { name: 'number small at 40', file: css, text: 'hk-number.small .hk-input { height: var(--control-small);', with: 'hk-number.small .hk-input { height: var(--control-height);', suite: 'controls', check: 'number field: small, 32 × 56' },
    { name: 'number width not the app\'s', file: css, text: 'hk-number { display: inline-flex; flex: none; width: var(--hk-number-width, 80px); }', with: 'hk-number { display: inline-flex; flex: none; width: 80px; }', suite: 'controls', check: 'number field: 40 high elsewhere' },
    { name: 'number figures at the left', file: css, text: 'padding: 0 var(--space-2); text-align: center; font-variant-numeric: tabular-nums; }', with: 'padding: 0 var(--space-2); }', suite: 'controls', check: 'number field: figures centred' },
    { name: 'number focus in the accent', file: css, text: 'hk-number .hk-input { width: 100%;', with: 'hk-number .hk-input:focus { border-color: var(--accent); } hk-number .hk-input { width: 100%;', suite: 'controls', check: 'fields: one with focus' },
    // The search field's focus stays the kit's grey (H3, item 12): Manhwara's accent gives way.
    { name: 'search focus in the accent', file: css, text: '.hk-search > input:focus { border-color: var(--text-muted);', with: '.hk-search > input:focus { border-color: var(--accent);', suite: 'controls', check: 'fields: one with focus' },
    { name: 'number value not in its ARIA', file: ctl, text: "aria('aria-valuenow', this.value);", with: '', suite: 'controls', check: 'number field: its value and range in its ARIA' },
    { name: 'number click selects nothing', file: ctl, text: "this.box.addEventListener('focus', () => this.box.select()); // what it holds, so typing replaces it", with: '', suite: 'controls', check: 'number field: a click selects' },
    { name: 'number arrows dead', file: ctl, text: 'if (dir) { e.preventDefault(); this.stepBy(dir); }', with: '', suite: 'controls', check: 'number field: ↑ steps' },
    { name: 'number not clamped', file: ctl, text: 'return Math.round(Math.min(this.max, Math.max(this.min, v)) * f) / f; }', with: 'return Math.round(v * f) / f; }', suite: 'controls', check: 'number field: Enter keeps what was typed, clamped' },
    { name: 'number not rounded', file: ctl, text: 'return Math.round(Math.min(this.max, Math.max(this.min, v)) * f) / f; }', with: 'return Math.min(this.max, Math.max(this.min, v)); }', suite: 'controls', check: 'number field: leaving keeps' },
    { name: 'number says what changed nothing', file: ctl, text: 'if (v === this.value) return;', with: '', suite: 'controls', check: 'number field: ↑ at its top' },
    { name: 'number takes words', file: ctl, text: '? Number(t) : undefined;', with: '? Number(t) : parseFloat(t);', suite: 'controls', check: 'number field: what is no number' },
    { name: 'number comma no point', file: ctl, text: "t.replace(',', '.')", with: 't', suite: 'controls', check: 'number field: a comma read as the decimal point' },
    { name: 'number thousands a point', file: ctl, text: "t.replaceAll(',', '')", with: "t.replace(',', '.')", suite: 'controls', check: 'number field: left as it was' },
    { name: 'number minus not read', file: ctl, text: "t = t.replace(/^[−–]/, '-');", with: '', suite: 'controls', check: 'number field: the true minus sign' },
    { name: 'number Esc keeps the typed', file: ctl, text: 'this.box.value = this.show(this.value); // the old value back first: leaving keeps what the box holds', with: '', suite: 'controls', check: 'number field: Esc puts the old value back' },
    { name: 'number Esc says nothing', file: ctl, text: "say(this, 'leave', this.value);", with: '', suite: 'controls', check: 'number field: Esc puts the old value back' },
    { name: 'number never empty', file: ctl, text: 'this.keep(read === null ? null : this.fit(read));', with: 'if (read !== null) this.keep(this.fit(read));', suite: 'controls', check: 'number field: empty clears it' },
    { name: 'number required emptied', file: ctl, text: "!(read === null && this.hasAttribute('required'))", with: 'true', suite: 'controls', check: 'number field: one that needs a value' },
    { name: 'number nothing from empty', file: ctl, text: 'from === null ? (Number.isFinite(this.min) ? this.min : 0) :', with: 'from === null ? NaN :', suite: 'controls', check: 'number field: from empty' },
    { name: 'number reset quiet', file: ctl, text: 'apply: (el, d) => { el.keep(readNumber(d) ?? null); el.sync(); },', with: 'apply: (el, d) => { el.value = readNumber(d) ?? null; el.sync(); },', suite: 'controls', check: 'number field: its reset arrow' },
    { name: 'number option dead', file: 'kit/configurator/recipes/field.js', text: "if (o.number === 'on')", with: 'if (false)', suite: 'configurator', check: 'field: number=on changes' },
    // A bar action opening a menu (H3, item 2): Set status.
    { name: 'bar menu ⌄ not turned', file: css, text: '.hk-icon:has(> path[d="m6 9 6 6 6-6"]) { rotate: 180deg; }', with: '.hk-icon:has(> path[d="m6 9 6 6 6-6"]) { rotate: none; }', suite: 'list', check: 'bar menu: Set status opens' },
    // The rating standing in the bar (H6, D6): its star, Enter rating every row picked, Esc.
    { name: 'bar field not made small', file: picks, text: "for (const f of this.querySelectorAll('hk-number')) f.classList.add('small');", with: '', suite: 'list', check: 'bar field: a small number field 76 × 32' },
    { name: 'bar field small in 14', file: css, text: 'border-radius: var(--radius-small); font-size: var(--type-secondary); }', with: 'border-radius: var(--radius-small); }', suite: 'list', check: 'bar field: a small number field 76 × 32' },
    { name: 'number star never drawn', file: ctl, text: "if (name && (!sign || sign.dataset.hkIcon !== name)) {", with: 'if (false) {', suite: 'list', check: 'bar field: a small number field 76 × 32' },
    { name: 'number star in ink', file: css, text: 'width: 14px; height: 14px; color: var(--text-faint); pointer-events: none; }', with: 'width: 14px; height: 14px; pointer-events: none; }', suite: 'list', check: 'bar field: a small number field 76 × 32' },
    { name: 'number star field 56', file: css, text: 'hk-number[icon].small { width: var(--hk-number-width, 76px); }', with: '', suite: 'list', check: 'bar field: a small number field 76 × 32' },
    { name: 'number figures over the star', file: css, text: 'hk-number[icon] .hk-input { padding-left: 28px; }', with: '', suite: 'list', check: 'bar field: a small number field 76 × 32' },
    { name: 'number star never gold', file: css, text: 'hk-number[icon="score"][data-hk-typed] > .hk-icon { color: var(--score); }', with: '', suite: 'list', check: 'bar field: the star gold once something is typed' },
    { name: 'number typing unmarked', file: ctl, text: "this.box.addEventListener('input', e => { e.stopPropagation(); this.markTyped(); });", with: "this.box.addEventListener('input', e => e.stopPropagation());", suite: 'list', check: 'bar field: the star gold once something is typed' },
    { name: 'bar field Enter on nothing escapes', file: picks, text: 'if (e.detail.value == null) { e.stopPropagation();', with: 'if (e.detail.value == null) {', suite: 'list', check: 'bar field: Enter on nothing' },
    { name: 'bar field Enter on nothing leaves it', file: picks, text: "queueMicrotask(() => field.querySelector('input')?.focus()); return; }", with: 'return; }', suite: 'list', check: 'bar field: Enter on nothing' },
    { name: 'bar field kept once rated', file: picks, text: "queueMicrotask(() => { this.empty(field); field.querySelector('input')?.focus(); });", with: "queueMicrotask(() => { field.querySelector('input')?.focus(); });", suite: 'list', check: 'bar field: Enter rates every row picked' },
    { name: 'bar field left once rated', file: picks, text: "queueMicrotask(() => { this.empty(field); field.querySelector('input')?.focus(); });", with: 'queueMicrotask(() => { this.empty(field); });', suite: 'list', check: 'bar field: Enter rates every row picked' },
    { name: 'bar field Esc leaves the field', file: picks, text: '                e.preventDefault(); e.stopPropagation();', with: '                e.preventDefault();', suite: 'list', check: 'bar field: Esc empties it' },
    { name: 'bar field Esc on empty stays', file: picks, text: '                else this.list()?.pickNone();', with: '', suite: 'list', check: 'bar field: Esc on an empty field picks none' },
    { name: 'bar field typed kept for the next', file: picks, text: "if (n === 0) for (const f of this.querySelectorAll('hk-number')) if (this.fieldOf(f)) this.empty(f);", with: '', suite: 'list', check: 'bar field: what was typed goes with the bar' },
    // Focus put back is quiet (H3, step 5): no ring until the next key, after a key as after the pointer.
    { name: 'put back loud after a key', file: lay, text: '|| !focusIn.isConnected)) quietFocus(layer.opener);', with: '|| !focusIn.isConnected)) { if (layer.byPointer) quietFocus(layer.opener); else layer.opener.focus({ preventScroll: true }); }', suite: 'layers', check: 'menu: closed after a key' },
    { name: 'dialog put back loud after a key', file: lay, text: '|| !focusIn.isConnected)) quietFocus(layer.opener);', with: "|| !focusIn.isConnected)) { if (layer.byPointer || layer.kind !== 'dialog') quietFocus(layer.opener); else layer.opener.focus({ preventScroll: true }); }", suite: 'layers', check: 'dialog: opened by a key' },
    { name: 'question left loud', file: picks, text: 'if (focusBack && button.isConnected && !this.hidden) quietFocus(button);', with: 'if (focusBack && button.isConnected && !this.hidden) button.focus();', suite: 'list', check: 'ask: focus put back on Delete' },
    { name: 'bar gone loud', file: picks, text: '        if (box) quietFocus(box);', with: '        if (box) box.focus({ preventScroll: true });', suite: 'list', check: 'keys: Esc in the bar picks none' },
    // Quiet focus has no tooltip, and stays quiet after Esc again and the window left and come back.
    { name: 'put back with its tooltip', file: 'kit/web/tooltip.js', text: "el.matches(':focus-visible:not([data-hk-quiet])')", with: "el.matches(':focus-visible')", suite: 'layers', check: 'icon button: focus put back with no ring and no tooltip' },
    { name: 'put back loud after Esc again', file: lay, text: "['Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(e.key)", with: "['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)", suite: 'layers', check: 'icon button: focus put back with no ring and no tooltip' },
    { name: 'put back loud as the window comes back', file: lay, text: "        if (e.type === 'blur' && document.activeElement === el) return;", with: '', suite: 'layers', check: 'icon button: focus put back with no ring and no tooltip' },
    { name: 'found left loud as the window comes back', file: cho, text: "if (document.activeElement !== leaveTo) { leaveTo.removeAttribute('data-hk-quiet');", with: "if (true) { leaveTo.removeAttribute('data-hk-quiet');", suite: 'configurator', check: 'shell stage, search, no search page' },
    { name: 'bar-menu option dead', file: recipe, text: "<button class=\"hk-button small flat\" data-act=\"Marked read\"><svg class=\"hk-icon\" data-icon=\"done\"></svg>Mark read</button>${o['bar-menu'] === 'on' ?", with: "<button class=\"hk-button small flat\" data-act=\"Marked read\"><svg class=\"hk-icon\" data-icon=\"done\"></svg>Mark read</button>${false ?", suite: 'configurator', check: 'list: bar-menu=on changes' },
    // The status picker (H3, item 4): a pill in the status's colour, one menu shared by every picker.
    { name: 'status pill 30', file: css, text: '    display: inline-flex; align-items: center; gap: 6px; width: 100%; min-width: 0; height: var(--control-small);', with: '    display: inline-flex; align-items: center; gap: 6px; width: 100%; min-width: 0; height: 30px;', suite: 'layers', check: 'status picker: a pill 32 high' },
    { name: 'status tint 20', file: css, text: '    background: color-mix(in srgb, var(--hk-swatch, var(--text-muted)) 16%, transparent); color: var(--hk-swatch, var(--text-muted));', with: '    background: color-mix(in srgb, var(--hk-swatch, var(--text-muted)) 20%, transparent); color: var(--hk-swatch, var(--text-muted));', suite: 'layers', check: "status picker: in its status's colour" },
    { name: 'status chevron full', file: css, text: '.hk-status-pill > .hk-icon { flex: none; width: 14px; height: 14px; opacity: 0.7; }', with: '.hk-status-pill > .hk-icon { flex: none; width: 14px; height: 14px; }', suite: 'layers', check: 'status picker: a dot 8' },
    { name: 'status named by its value', file: lay, text: "const name = item ? wordsOf(item) : unset ? this.getAttribute('placeholder') : this.value;", with: 'const name = this.value;', suite: 'layers', check: "status picker: named from its menu's item" },
    { name: 'status ARIA at the first open', file: lay, text: "if (menu && this.button.getAttribute('aria-controls') !== id) for (const [a, v] of", with: 'if (false) for (const [a, v] of', suite: 'layers', check: "status picker: a menu's button to assistive tech" },
    { name: "status chevron a menu button's", file: css, text: '[aria-haspopup]:not(.hk-chip, .hk-sort-menu, .hk-pick-menu, .hk-status-pill, .hk-icon-button) > .hk-icon:last-child', with: '[aria-haspopup]:not(.hk-chip, .hk-sort-menu, .hk-pick-menu, .hk-icon-button) > .hk-icon:last-child', suite: 'layers', check: 'status picker: a dot 8' },
    { name: 'status colour resolved', file: lay, text: "const hue = item?.style.getPropertyValue('--hk-swatch').trim();", with: "const hue = item && getComputedStyle(item).getPropertyValue('--hk-swatch').trim();", suite: 'layers', check: "status picker: the kit's green kept" },
    { name: 'status fill lost', file: css, text: 'hk-status.hk-fill { display: flex; width: 100%; }', with: '', suite: 'layers', check: 'status picker: .hk-fill as wide' },
    { name: 'status hover same', file: css, text: '.hk-status-pill:hover { background: color-mix(in srgb, var(--hk-swatch, var(--text-muted)) 26%, transparent); }', with: '', suite: 'layers', check: 'status picker: 26 %' },
    { name: 'status menu not its value', file: lay, text: 'if (menu.value !== picker.value) menu.value = picker.value;', with: '', suite: 'layers', check: 'status picker: its menu opens under it' },
    { name: 'status action a choice', file: lay, text: "const radio = choosing && (b.hasAttribute('data-value') || b.hasAttribute('data-order'));", with: 'const radio = choosing;', suite: 'layers', check: 'status picker: its menu opens under it' },
    { name: 'every opener expanded', file: lay, text: 'const openers = this.openers, from = openers.includes(opener) ? [opener] : openers;', with: 'const openers = this.openers, from = openers;', suite: 'layers', check: 'status picker: only the picker it opened from' },
    { name: 'status dot with its margin', file: css, text: '.hk-menu-item > .hk-swatch { flex: none; margin: 0; }', with: '', suite: 'layers', check: "status picker: each status's dot" },
    { name: 'status pick said by the menu', file: lay, text: "e.stopImmediatePropagation(); // no listener hears the menu's change, whenever it was added", with: '', suite: 'layers', check: 'status picker: change said by the picker' },
    { name: 'status pick quiet', file: lay, text: "    say(picker, 'change', picker.value);", with: '', suite: 'layers', check: 'status picker: change said by the picker' },
    { name: 'status pick not taken', file: lay, text: '    picker.value = e.detail.value;', with: '', suite: 'layers', check: 'status picker: a status picked closes' },
    { name: 'status pill drawn again', file: lay, text: 'if (this.button.dataset.menu !== id) this.button.dataset.menu = id;', with: 'this.button.replaceWith(this.button = this.button.cloneNode(true)); this.button.dataset.menu = id;', suite: 'layers', check: 'status picker: focus back on the picker' },
    { name: 'status menu keeps the first value', file: lay, text: 'if (menu.value !== picker.value) menu.value = picker.value;', with: 'if (!menu.value) menu.value = picker.value;', suite: 'layers', check: "status picker: the shared menu opens with each picker's own value" },
    { name: 'status action quiet', file: lay, text: "    say(picker, 'confirm', item.getAttribute('value'));", with: '', suite: 'layers', check: 'status picker: Remove says confirm' },
    { name: 'action changes the value', file: lay, text: "} else if (this.hasAttribute('value') && item.hasAttribute('data-value') && item.dataset.value !== this.value) {", with: "} else if (this.hasAttribute('value') && item.dataset.value !== this.value) {", suite: 'layers', check: 'status picker: Remove says confirm' },
    { name: 'status menu valued late', file: lay, text: 'if (menu.value !== picker.value) menu.value = picker.value;', with: 'setTimeout(() => { if (menu.value !== picker.value) menu.value = picker.value; });', suite: 'layers', check: 'status picker: by keys' },
    { name: 'status set said', file: lay, text: "set value(v) { this.setAttribute('value', String(v)); }", with: "set value(v) { this.setAttribute('value', String(v)); say(this, 'change', String(v)); }", suite: 'layers', check: 'status picker: a value set by a script' },
    { name: 'status option dead', file: recipe, text: "const pickers = o => o.status === 'on';", with: 'const pickers = o => false;', suite: 'configurator', check: 'list: status=on changes' },
    // The message after a change: its place, its look, its times, what holds it, Undo, a fault.
    { name: 'message region late', file: lay, text: "if (document.body) regionOf(); else addEventListener('DOMContentLoaded', regionOf, { once: true });", with: '', suite: 'layers', check: 'message: its live region' },
    { name: 'message at the left', file: css, text: 'display: flex; justify-content: center; padding: 0 var(--space-4); pointer-events: none;', with: 'display: flex; padding: 0 var(--space-4); pointer-events: none;', suite: 'layers', check: 'message: at the top' },
    { name: 'message top fixed', file: css, text: 'top: var(--hk-message-top, var(--space-4));', with: 'top: var(--space-4);', suite: 'layers', check: 'message: --hk-message-top' },
    { name: 'message padding 9', file: css, text: 'padding: var(--space-2) var(--space-4); pointer-events: auto;', with: 'padding: 9px var(--space-4); pointer-events: auto;', suite: 'layers', check: 'message: a pill' },
    { name: 'message on the menu\'s grey', file: css, text: 'background: var(--surface-variant); color: var(--text); box-shadow: var(--shadow);', with: 'background: var(--surface-high); color: var(--text); box-shadow: var(--shadow);', suite: 'layers', check: 'message: a pill' },
    { name: 'undo 700', file: css, text: 'font-weight: var(--weight-strong); color: var(--accent); cursor: pointer;', with: 'font-weight: var(--weight-title); color: var(--accent); cursor: pointer;', suite: 'layers', check: 'message: Undo in the accent' },
    { name: 'undo 14 after', file: css, text: 'gap: var(--space-4); max-width: 100%;', with: 'gap: 14px; max-width: 100%;', suite: 'layers', check: 'message: Undo in the accent' },
    { name: 'messages pile up', file: lay, text: '    before?.go();', with: '', suite: 'layers', check: 'message: one at a time' },
    { name: 'message 3 s', file: lay, text: 'alone: 2400 }', with: 'alone: 3000 }', suite: 'layers', check: 'message: without Undo' },
    { name: 'undo message short', file: lay, text: 'withUndo: 6000,', with: 'withUndo: 2400,', suite: 'layers', check: 'message: with Undo' },
    { name: 'message not held by the pointer', file: lay, text: "box.addEventListener('pointerenter', () => { pointer = true; wait(); });", with: '', suite: 'layers', check: 'message: held while the pointer' },
    { name: 'message not held by focus', file: lay, text: 'focus = true; wait();', with: 'wait();', suite: 'layers', check: 'message: held while focus' },
    { name: 'focus lost after undo', file: lay, text: 'if (hadFocus && cameFrom?.isConnected) cameFrom.focus({ preventScroll: true });', with: '', suite: 'layers', check: 'message: held while focus' },
    { name: 'undo not called', file: lay, text: '{ leave(true); undo(); }', with: '{ leave(true); }', suite: 'layers', check: 'message: held while focus' },
    { name: 'fault leaves', file: lay, text: 'if (!left && !fault && !pointer && !focus)', with: 'if (!left && !pointer && !focus)', suite: 'layers', check: 'message: a fault stays' },
    { name: 'fault sign grey', file: css, text: 'margin-right: calc(var(--space-2) - var(--space-4)); color: var(--danger); }', with: 'margin-right: calc(var(--space-2) - var(--space-4)); }', suite: 'layers', check: 'message: a fault, its sign' },
    { name: 'fault without its ×', file: lay, text: "(fault ? `<button class=\"hk-message-close\"", with: "(false ? `<button class=\"hk-message-close\"", suite: 'layers', check: 'message: a fault, its sign' },
    // H9, part 1: a tooltip and its own open layer, a panel at the side, a dialog by the pointer, a
    // message's gone and its place over a dialog, a shortcut's keys by a function.
    { name: "tooltip over its own open menu", file: "kit/web/tooltip.js", text: " || el.matches(ownLayerOpen)) return;", with: ") return;", suite: 'layers', check: "tooltip: none on a button whose menu is open" },
    { name: "tooltip kept from an open toggle", file: "kit/web/tooltip.js", text: "const ownLayerOpen = '[aria-haspopup][aria-expanded=\"true\"]';", with: "const ownLayerOpen = '[aria-expanded=\"true\"]';", suite: 'layers', check: "tooltip: a toggle that is expanded" },
    { name: "side panel gone at a scroll", file: lay, text: "!['dialog', 'side'].includes(stack.at(-1).kind)", with: "stack.at(-1).kind !== 'dialog'", suite: 'layers', check: "side panel: a scroll and a resize" },
    { name: "side panel keeping the menu over it", file: lay, text: "!['dialog', 'side'].includes(stack.at(-1).kind)", with: "stack.at(-1).kind !== 'dialog' && stack[0].kind !== 'side'", suite: 'layers', check: "side panel: a menu opened from it" },
    { name: "dialog by the pointer ringed", file: lay, text: "if (openedByPointer(el) && el.contains(document.activeElement)) quietFocus(document.activeElement);", with: "", suite: 'layers', check: "dialog: opened by the pointer from a text field" },
    { name: "dialog by a key quiet", file: lay, text: "if (openedByPointer(el) && el.contains(document.activeElement)) quietFocus(document.activeElement);", with: "if (el.contains(document.activeElement)) quietFocus(document.activeElement);", suite: 'layers', check: "dialog: opened by a key, its first control has the ring" },
    { name: "tooltip asked before the dialog is quiet", file: "kit/web/tooltip.js", text: "if (el) queueMicrotask(() => { if (focusedByKey(el)) { byKey = el; show(el); } });", with: "if (el && focusedByKey(el)) { byKey = el; show(el); }", suite: 'layers', check: "dialog: opened so, an icon button first in it" },
    { name: "quiet field without its border", file: css, text: "[data-hk-quiet]:focus-visible { outline: none; }", with: "[data-hk-quiet]:focus-visible { outline: none; } #rename-field input[data-hk-quiet] { border-color: var(--hairline); }", suite: 'layers', check: "dialog: opened by the pointer, a text field first in it" },
    { name: "message gone unsaid", file: lay, text: "if (undo && !undone) gone?.();", with: "", suite: 'layers', check: "message: gone called once" },
    { name: "message gone twice", file: lay, text: "        if (left) return;", with: "        if (left) { gone?.(); return; }", suite: 'layers', check: "message: gone called once" },
    { name: "message gone after its Undo", file: lay, text: "if (undo && !undone) gone?.();", with: "if (undo) gone?.();", suite: 'layers', check: "message: Undo pressed, undo is called" },
    { name: "message before gone first", file: lay, text: "    const before = current;", with: "    const before = current; before?.go();", suite: 'layers', check: "message: what a gone says stands alone" },
    { name: "message under the dialog", file: lay, text: "const home = stack.findLast(l => l.kind === 'dialog' && l.el.isConnected)?.el ?? document.body;", with: "const home = document.body;", suite: 'layers', check: "message: over an open dialog" },
    { name: "message not shown in the dialog", file: lay, text: "if (home !== document.body) region.showPopover();", with: "", suite: 'layers', check: "message: over an open dialog" },
    { name: "message in the browser's popover look", file: css, text: ".hk-messages[popover] { bottom: auto; width: auto; height: auto; margin: 0; border: 0; background: none; color: inherit; overflow: visible; }", with: "", suite: 'layers', check: "message: over an open dialog" },
    { name: "message closing its dialog by Undo", file: lay, text: "addEventListener('click', () => { leave(true); undo(); });", with: "addEventListener('click', () => { leave(true); undo(); if (topLayer()) close(topLayer()); });", suite: 'layers', check: "message: its Undo pressed over a dialog" },
    { name: "message in the lowest dialog", file: lay, text: "stack.findLast(l => l.kind === 'dialog'", with: "stack.find(l => l.kind === 'dialog'", suite: 'layers', check: "message: with a dialog over a dialog" },
    { name: "message left in a closed dialog", file: lay, text: "if (layer.kind === 'dialog') regionOf(); // the message out of it, before it goes", with: "", suite: 'layers', check: "message: with a dialog over a dialog" },
    { name: "message a popover on the page", file: lay, text: "    region.toggleAttribute('popover', false);", with: "", suite: 'layers', check: "message: with a dialog over a dialog" },
    { name: "message coming in again", file: css, text: ".hk-message[data-hk-moved] { transition: none; }", with: "", suite: 'layers', check: "message: one shown as a dialog opens" },
    { name: "message lost with its dialog", file: lay, text: "if (region && !region.isConnected) regionOf();", with: "", suite: 'layers', check: "message: the app taking its dialog off" },
    { name: "shortcut keys read once", file: lay, text: "const fixed = typeof keys === 'function' ? null : named(keys);", with: "const fixed = named(typeof keys === 'function' ? keys() : keys);", suite: 'layers', check: "shortcut: keys by a function" },
    { name: "shortcut's array of keys unread", file: lay, text: "const named = k => [k ?? []].flat().flatMap(one => one.split(' ')).filter(Boolean);", with: "const named = k => String(k ?? '').split(' ').filter(Boolean);", suite: 'layers', check: "shortcut: keys by a function" },
    { name: "shortcut by a function taken as a letter", file: lay, text: "shortcuts.some(s => s.has(pressed(e)) && s.layerOf() === layer);", with: "shortcuts.some(s => s.has('T') && s.has(pressed(e)) && s.layerOf() === layer);", suite: 'layers', check: "shortcut: a letter by a function" },
    { name: "shortcut not dropped", file: lay, text: "if (i >= 0) shortcuts.splice(i, 1);", with: "", suite: 'layers', check: "shortcut: dropped, its key" },
    { name: "shortcut dropped twice takes another", file: lay, text: "if (i >= 0) shortcuts.splice(i, 1);", with: "shortcuts.splice(i, 1);", suite: 'layers', check: "shortcut: dropped, its key" },
    // Its part 1, 11 to 14: the filled danger button, a tooltip over the scroll focus brings, a stacked row
    // of two controls, the themes' Bring back before its picker and after a group's heading.
    { name: 'filled danger in the accent', file: css, text: '.hk-button.danger.primary:not(:disabled, [aria-disabled="true"]):hover { background: color-mix(in srgb, var(--danger) 88%, rgb(var(--ink))); }', with: '', suite: 'controls', check: 'button: a filled danger one keeps its red' },
    { name: 'filled danger greyed lit', file: css, text: '.hk-button.danger.primary:not(:disabled, [aria-disabled="true"]):hover {', with: '.hk-button.danger.primary:hover {', suite: 'controls', check: 'button: a filled danger one keeps its red' },
    { name: 'tooltip lost to its own scroll', file: 'kit/web/tooltip.js', text: 'clearTimeout(timer); show(byKey);', with: '', suite: 'controls', check: 'tooltip: a thing a key brings in from off the window' },
    { name: 'tooltip taken by the resting pointer', file: 'kit/web/tooltip.js', text: 'clearTimeout(timer); show(byKey);', with: 'show(byKey);', suite: 'controls', check: 'tooltip: a thing a key brings in from off the window' },
    { name: 'tooltip back after Esc', file: 'kit/web/tooltip.js', text: "for (const act of ['keydown', 'pointerdown',", with: "for (const act of ['pointerdown',", suite: 'controls', check: 'tooltip: Esc while that scroll runs' },
    { name: 'tooltip left up by a scroll', file: 'kit/web/tooltip.js', text: "document.addEventListener('scroll', hide, true);", with: '', suite: 'controls', check: 'tooltip: none for a thing the app' },
    { name: 'tooltip for a thing out of sight', file: 'kit/web/tooltip.js', text: 'if (r.bottom <= box.top || r.top >= box.bottom) return;', with: 'if (r.bottom <= 0 || r.top >= innerHeight) return;', suite: 'controls', check: 'tooltip: none for a thing the app' },
    { name: 'stacked pills before the value', file: css, text: '.hk-stacked:has(> .hk-slider-on-line) > :not(.hk-setting-label, .hk-setting-value, hk-reset) { order: 1; }', with: '', suite: 'controls', check: 'stacked slider: with pills before it' },
    { name: 'bring back throws before its picker', file: thm, text: 't?.themes?.presets.length', with: 't?.themes.presets.length', suite: 'themes', check: 'bring back: written before its picker' },
    { name: 'bring back off the group heading', file: css, text: '.hk-setting-group-head + :is(.hk-button.quiet.hk-on-heading, hk-themes-bring-back) { align-self', with: '.hk-setting-group-head + .hk-button.quiet.hk-on-heading { align-self', suite: 'themes', check: "bring back: after a group's heading" },
    { name: 'bring back on a line of its own', file: css, text: '.hk-setting-group:has(> .hk-setting-group-head + :is(.hk-on-heading, hk-themes-bring-back):not([hidden])) { display: grid;', with: '.hk-setting-group:has(> .hk-setting-group-head + .hk-on-heading:not([hidden])) { display: grid;', suite: 'themes', check: "bring back: after a group's heading" },
    // Its part 4: the tooltip of a text cut short, and a dialog's over a pointer that rests.
    { name: 'cut by a line higher than its box', file: 'kit/web/tooltip.js', text: '> parseFloat(fontSize) / 2);', with: '> 0);', suite: 'layers', check: 'tooltip: none on a whole title' },
    { name: 'cut by its height alone', file: 'kit/web/tooltip.js', text: 'el.scrollWidth > el.clientWidth || ', with: '', suite: 'layers', check: 'tooltip: a text cut short says itself' },
    { name: 'cut by its width alone', file: 'kit/web/tooltip.js', text: ' || el.scrollHeight - el.clientHeight > parseFloat(fontSize) / 2);', with: ');', suite: 'layers', check: 'tooltip: a text cut short says itself' },
    { name: 'cut or not, its words', file: 'kit/web/tooltip.js', text: ".filter(cutsItself).map(", with: ".slice(0, 1).map(", suite: 'layers', check: 'tooltip: a text cut short says itself' },
    { name: 'cut read on the mark alone', file: 'kit/web/tooltip.js', text: "[el, ...el.querySelectorAll('*')].filter(cutsItself)", with: '[el].filter(cutsItself)', suite: 'layers', check: 'tooltip: a text cut short says itself' },
    { name: "cut for a screen reader's words", file: 'kit/web/tooltip.js', text: ' && el.clientWidth > 1', with: '', suite: 'layers', check: 'tooltip: none for words said' },
    { name: 'cut where it scrolls', file: 'kit/web/tooltip.js', text: '/hidden|clip/.test(overflow)', with: '/hidden|clip|auto/.test(overflow)', suite: 'layers', check: 'tooltip: none for words said' },
    { name: 'whole title silencing its reason', file: 'kit/web/tooltip.js', text: 'while (el && !textOf(el)) el = el.parentElement?.closest(marks) ?? null;', with: '', suite: 'layers', check: 'tooltip: a title not cut leaves it' },
    { name: 'cut words before the reason', file: 'kit/web/tooltip.js', text: "el => el.getAttribute('data-tip') || (el.hasAttribute('data-tip-cut') && cutWords(el)) ||", with: "el => (el.hasAttribute('data-tip-cut') && cutWords(el)) || el.getAttribute('data-tip') ||", suite: 'layers', check: 'tooltip: a title not cut leaves it' },
    { name: 'cut title not for a key', file: 'kit/web/tooltip.js', text: 'if (focusedByKey(el)) { byKey = el; show(el); }', with: "if (focusedByKey(el)) { byKey = el; if (!el.hasAttribute('data-tip-cut')) show(el); }", suite: 'layers', check: 'tooltip: a key on a control whose title is cut' },
    { name: "dialog's tooltip lost to what comes under the pointer", file: 'kit/web/tooltip.js', text: 'if (!heldByKey()) over(e);', with: 'over(e);', suite: 'layers', check: 'dialog: opened by a key under a resting pointer' },
    { name: "dialog's tooltip lost to what went from under it", file: 'kit/web/tooltip.js', text: 'if (heldByKey()) return; ', with: '', suite: 'layers', check: 'dialog: opened by a key under a resting pointer' },
    { name: "dialog's tooltip kept as the pointer moves", file: 'kit/web/tooltip.js', text: 'if (heldByKey()) over(e);', with: '', suite: 'layers', check: 'dialog: opened by a key under a resting pointer' },
    { name: "dialog's tooltip left when it is taken off", file: 'kit/web/tooltip.js', text: "document.addEventListener('focusout', () => { byKey = null; hide(); });", with: '', suite: 'layers', check: "dialog: taken off by the app" },
    // Its part 1, item 4: only the rows written measured, what is kept held to its words, its writes and its being drawn.
    { name: 'written: every title measured', file: cols, text: 'if (kept?.words === words && row.checkVisibility())', with: 'if (false)', suite: lo, check: 'rows written: their titles alone' },
    { name: 'written: every button measured', file: cols, text: 'fitContinue(list, false); }', with: 'fitContinue(list); }', suite: lo, check: 'rows written: their continue buttons alone' },
    { name: 'asked: titles still kept', file: cols, text: 'if (measure === true) forgetIn(list);', with: '', suite: lo, check: 'rows written: their titles alone' },
    { name: 'asked: buttons still kept', file: cols, text: 'if (every) forgetIn(holder);', with: '', suite: lo, check: 'card shown again: the fonts' },
    { name: 'kept title uncounted', file: cols, text: '{ widths.add(kept.width); continue; }', with: 'continue;', suite: lo, check: 'rows written: the longest title' },
    { name: 'kept button uncounted', file: cols, text: '...buttons.map(widthOf), widthOf(kept))', with: '...buttons.map(widthOf))', suite: lo, check: 'rows written: their continue buttons alone' },
    { name: 'title kept whatever its words', file: cols, text: 'kept?.words === words && row.checkVisibility()', with: 'kept && row.checkVisibility()', suite: lo, check: 'rows written: words changed in place' },
    { name: 'button kept whatever its words', file: cols, text: 'buttonWidths.get(b)?.words === b.textContent', with: 'buttonWidths.has(b)', suite: lo, check: 'rows written: words changed in place' },
    { name: 'title kept past a picture', file: cols, text: "    titles.delete(at?.closest('.hk-row'));", with: '', suite: lo, check: 'rows written: a picture written' },
    { name: 'button kept past a picture', file: cols, text: '    buttonWidths.delete(at?.closest(continues));', with: '', suite: lo, check: 'rows written: a picture written' },
    { name: 'row put back still kept', file: cols, text: '{ titles.delete(e); buttonWidths.delete(e); }', with: 'buttonWidths.delete(e);', suite: lo, check: 'rows written: their titles alone' },
    { name: 'button put back still kept', file: cols, text: '{ titles.delete(e); buttonWidths.delete(e); }', with: 'titles.delete(e);', suite: lo, check: 'rows written: their continue buttons alone' },
    { name: 'hidden title counted', file: cols, text: 'kept?.words === words && row.checkVisibility()', with: 'kept?.words === words', suite: lo, check: 'rows written: a row hidden' },
    { name: 'hidden button counted', file: cols, text: '.find(b => b.checkVisibility());', with: '[0];', suite: lo, check: 'rows written: a row hidden' },
    { name: 'kept button the narrowest', file: cols, text: '.sort((a, b) => widthOf(b) - widthOf(a))', with: '.sort((a, b) => widthOf(a) - widthOf(b))', suite: lo, check: 'rows written: their continue buttons alone' },
    { name: 'gap tried on the list', file: cols, text: "titleCell.style.setProperty('--hk-gap', gap + 'px');", with: "set('--hk-gap-shown', gap + 'px');", suite: lo, check: 'rows written: no gap tried' },
    { name: 'gap left on the cell', file: cols, text: "titleCell.style.removeProperty('--hk-gap');", with: '', suite: lo, check: 'rows written: no gap tried' },
    { name: 'empty row read', file: cols, text: 'r => r.children[title] && ownedBy(list)(r)', with: 'r => ownedBy(list)(r)', suite: lo, check: 'rows written: an empty row' },
    // Its part 1, items 17 and 18: what a filter hid or a kept screen held, shown again; the box that scrolls around the row pressed.
    { name: 'row shown again unheard', file: cols, text: ", attributes: true, attributeFilter: ['hidden'] });", with: ' });', suite: lo, check: 'row shown again: it counts' },
    { name: 'row hidden fits its list', file: cols, text: "type === 'attributes' && !target.hasAttribute('hidden') &&", with: "type === 'attributes' &&", suite: lo, check: 'row hidden: it moves no column' },
    { name: 'row shown again measured again', file: cols, text: "if (r.type === 'childList') forget(r);", with: 'forget(r);', suite: lo, check: 'row shown again: it counts' },
    { name: 'group shown again unheard', file: cols, text: '(target.matches(parts) || target.querySelector(parts) !== null)', with: 'target.matches(parts)', suite: lo, check: 'row shown again: one in a group' },
    { name: 'list not shown, its rows written unheard', file: cols, text: '{ if (measure) measured.delete(list); return; }', with: 'return;', suite: lo, check: 'list shown again: the rows written' },
    { name: 'cards not shown, theirs written unheard', file: cols, text: "if (!holder.checkVisibility()) holder.style.removeProperty('--hk-continue');", with: '', suite: lo, check: 'cards shown again' },
    { name: 'fonts loaded, a list not shown kept', file: cols, text: 'if (measure === true) forgetIn(list);', with: 'if (measure === true && list.checkVisibility()) forgetIn(list);', suite: lo, check: 'list shown again: the fonts' },
    { name: 'fonts loaded, a row hidden kept', file: cols, text: 'for (const e of [el, ...el.querySelectorAll(parts)])', with: 'for (const e of [el, ...el.querySelectorAll(parts)].filter(e => e.checkVisibility()))', suite: lo, check: 'row shown again: the fonts' },
    { name: 'drag scrolls what is around the list alone', file: picks, text: 'scrollerOf(row)', with: 'scrollerOf(this)', suite: 'list', check: 'drag: the scrolling box inside the list' },
    { name: "row lifted scrolls what is around its rows' parent", file: ord, text: 'scrollerOf(row)', with: 'scrollerOf(holder)', suite: ro, check: 'order: the rows straight in the box' },
    { name: 'fonts loaded, titles kept', file: cols, text: 'if (watched.has(list)) fitColumns(list, true);', with: "if (watched.has(list)) fitColumns(list, 'written');", suite: lo, check: 'fonts loaded' },
    { name: 'long text on one line', file: css, text: 'hk-more > p { margin: 0; white-space: pre-line; }', with: 'hk-more > p { margin: 0; }', suite: 'controls', check: 'long text: its line breaks' },
    // The progress button: its words at its start, its ends 12 and 8, its cell's width, a faint icon, a line along its foot.
    { name: 'progress words not first', file: css, text: '.hk-progress-button > span:first-child { flex: 1; min-width: 0;', with: '.hk-progress-button > span:first-child { min-width: 0;', suite: 'controls', check: 'progress button: 32 high' },
    { name: 'progress ends 12', file: css, text: '.hk-button.hk-progress-button.small { padding: 0 var(--space-2) 0 var(--space-3); }', with: '', suite: 'controls', check: 'progress button: 32 high' },
    { name: 'progress not its cell\'s width', file: css, text: '.hk-button.hk-fill { display: flex; width: 100%; }', with: '', suite: 'controls', check: 'progress button: 32 high' },
    { name: 'progress icon full ink', file: css, text: '.hk-progress-button > .hk-icon { color: var(--text-faint); }', with: '', suite: 'controls', check: 'progress button: 32 high' },
    { name: 'progress figures proportional', file: css, text: 'justify-content: flex-start; font-variant-numeric: tabular-nums; }', with: 'justify-content: flex-start; }', suite: 'controls', check: 'progress button: 32 high' },
    { name: 'progress line full length', file: css, text: 'width: calc(clamp(0, var(--value, 0), 1) * 100%);', with: 'width: 100%;', suite: 'controls', check: 'progress button: a line' },
    { name: 'progress line grey when new', file: css, text: '.hk-progress-button.new::after { background: var(--accent); opacity: 1; }', with: '', suite: 'controls', check: 'progress button: a line' },
    { name: 'progress option dead', file: 'kit/configurator/recipes/button.js', text: "</p>${o.progress === 'on' ? progress(c) : ''}${o.fill", with: "</p>${o.fill", suite: 'configurator', check: 'button: progress=on changes' },
    { name: 'fill option dead', file: 'kit/configurator/recipes/button.js', text: "${o.fill === 'on' ? fill(o, c, print) : ''}`;", with: '`;', suite: 'configurator', check: 'button: fill=on changes' },
    // H3's state line and sign on the list's page of kit.html, where the owner sees them.
    { name: 'state line option dead', file: 'kit/configurator/recipes/list.js', text: '<h3 class="hk-title">Library</h3>${count}${state}</div>', with: '<h3 class="hk-title">Library</h3>${count}</div>', suite: 'configurator', check: 'list: state-line=on changes' },
    { name: 'state line never amber', file: 'kit/configurator/recipes/list.js', text: '<div class="hk-state warn">', with: '<div class="hk-state">', suite: 'configurator', check: 'list stage: the state line' },
    { name: 'no sign on the covers', file: 'kit/configurator/recipes/list.js', text: "${s.waiting ? waitSign : ''}", with: '', suite: 'configurator', check: 'list stage: the state line' },
    { name: 'every cover waits', file: 'kit/configurator/recipes/list.js', text: '${s.waiting ? waitSign', with: '${true ? waitSign', suite: 'configurator', check: 'list stage: the state line' },
    { name: 'small option dead', file: 'kit/configurator/recipes/button.js', text: "const c = o.small === 'on' ? ' small' : '';", with: "const c = '';", suite: 'configurator', check: 'button: small=on changes' },
    { name: 'quiet underlined, no ground',file: css, text: '.hk-button.quiet:not(:disabled, [aria-disabled="true"]):hover { background: var(--hover); color: var(--text); }', with: '.hk-button.quiet:not(:disabled, [aria-disabled="true"]):hover { background: none; text-decoration: underline; }', suite: 'controls', check: 'quiet button: under the pointer' },
    // A facet menu's held controls: their change stopped on its way down, their buttons not items; properties settable.
    { name: 'held change heard', file: lay, text: "if (e.target === this || (e.target instanceof Element && e.target.parentElement?.closest('hk-slider'))) return;", with: 'return;', suite: 'layers', check: "facets with a field: the field's own change reaches nothing" },
    { name: 'held change on the way up', file: lay, text: '            }, { capture: true });', with: '            });', suite: 'layers', check: 'facets: what the menu holds says change' },
    { name: 'held buttons items', file: lay, text: "get items() { return [...this.querySelectorAll('button, a[href]')].filter(b => b.closest('hk-menu') === this && !heldIn(b, this)); }", with: "get items() { return [...this.querySelectorAll('button, a[href]')].filter(b => b.closest('hk-menu') === this && !b.closest('.hk-search')); }", suite: 'layers', check: 'menu: its items its own buttons' },
    { name: 'facets read-only', file: lay, text: "set facets(f) { if (f) this.setAttribute('facets', f); else this.removeAttribute('facets'); }", with: '', suite: 'layers', check: 'properties: menu, order, facets' },
    { name: 'filter menu read-only', file: lay, text: "set menu(m) { this.setAttribute('menu', typeof m === 'string' ? m : m?.id ?? ''); this.chip?.setAttribute('data-menu', this.getAttribute('menu')); this.sync(); }", with: '', suite: 'layers', check: 'properties: menu, order, facets' },
    // A value of one's own under the facets: the facet following its slider, the slider set in, keys, picks.
    { name: 'own words not written', file: lay, text: "if (fit.getAttribute('value') !== ownWords(b, n)) fit.setAttribute('value', ownWords(b, n));", with: '', suite: 'layers', check: "own value: the facet's words and value" },
    { name: 'own value bare', file: lay, text: "if (b.dataset.value !== 'own:' + n) b.dataset.value = 'own:' + n;", with: 'b.dataset.value = String(n);', suite: 'layers', check: "own value: the facet's words and value" },
    { name: 'own slider at the edge', file: css, text: '.hk-menu[facets] { --hk-slider-inset: 0 6px 12px 6px; }', with: '', suite: 'layers', check: 'own value: in a pick-one menu' },
    { name: 'own slider past the words', file: css, text: '.hk-menu[facets] { --hk-slider-inset: 0 6px 12px 6px; }', with: '.hk-menu[facets] { --hk-slider-inset: 0 6px 12px 30px; }', suite: 'layers', check: 'own value: in a pick-one menu' },
    { name: 'own slider set in for a tick', file: css, text: '.hk-menu[facets] { --hk-slider-inset: 0 6px 12px 6px; }', with: '.hk-menu[facets] { --hk-slider-inset: 0 6px 12px 6px; } .hk-menu[facets="several"] { --hk-slider-inset: 0 6px 12px 30px; }', suite: 'layers', check: 'own value: picking several' },
    { name: 'slider inset unread', file: css, text: 'min-width: 0; padding: var(--hk-slider-inset, 0);', with: 'min-width: 0;', suite: 'layers', check: 'own value: in a pick-one menu' },
    { name: 'own slider not bare', file: 'kit/web/test/fixture.html', text: '<hk-slider bare min="1"', with: '<hk-slider min="1"', suite: 'layers', check: 'own value: in a pick-one menu' },
    { name: 'own box and reset shown', file: css, text: 'hk-slider[bare] > :is(hk-reset, .hk-slider-room) { display: none; }', with: '', suite: 'layers', check: 'own value: in a pick-one menu' },
    // Patterns step 3: a larger part never restyles a smaller one, named (the catalogue) or reached (restyles, in Chrome).
    { name: 'a part restyled by name', file: css, text: '.hk-row-end-swap > .hk-icon-button { opacity: 0; }', with: '.hk-row-end-swap > .hk-icon-button { opacity: 0; color: var(--accent); }', suite: 'catalogue', check: 'restyles: a larger part never restyles a smaller one' },
    { name: "the bar's ⌄ gone, still listed", file: css, text: 'hk-selection-bar .hk-button[data-menu] > .hk-icon:has(> path[d="m6 9 6 6 6-6"]) { rotate: 180deg; }', with: '', suite: 'catalogue', check: 'restyles: what is listed still to go is still there' },
    { name: 'a margin taken for a look', file: 'kit/web/test/parts-css.mjs', text: "const placingName = /^(--.*|margin(-[a-z-]+)?|position|", with: "const placingName = /^(--.*|position|", suite: 'catalogue', check: 'restyles: a larger part never restyles a smaller one' },
    // No "a turn taken for placing": the one turn under another part's name (the bar's ⌄) is on a
    // piece, which restyles with all it sets, so no plant in the placing names can fail a check.
    { name: "the stacked control's type the row's", file: css, text: 'hk-reset) { flex: 1 0 100%; min-width: 0; }', with: 'hk-reset) { flex: 1 0 100%; min-width: 0; font-size: var(--type-body); }', suite: 'restyles', check: 'restyles: a rule reaching a part it does not name' },
    { name: "the foot's link rule reaching See all", file: css, text: '.hk-list-foot > a:not(.hk-see-all) {', with: '.hk-list-foot > a {', suite: 'restyles', check: 'restyles: a rule reaching a part it does not name' },
    { name: 'scroll-margin taken for a look', file: 'kit/web/test/parts-css.mjs', text: '|user-select|scroll-margin(-[a-z-]+)?)$/;', with: '|user-select)$/;', suite: 'restyles', check: 'restyles: a rule reaching a part it does not name' },
    { name: 'a least height of 0 taken for a look', file: 'kit/web/test/parts-css.mjs', text: "/^min-(height|width)$/.test(p) && /^0(px)?$/.test(v)", with: 'false', suite: 'restyles', check: 'restyles: a rule reaching a part it does not name' },
    // The search popup's list, on the top bar's stage alone: set in by its own inset, not the pattern's padding (the owner's word, 11-23).
    { name: "the search popup's list padded by the pattern", file: css, text: '.hk-search-popup > .hk-in-layer { --hk-list-inset: 0 6px 6px; }', with: '.hk-search-popup > .hk-in-layer { padding: 0 6px 6px; }', suite: 'restyles', check: 'restyles: a rule reaching a part it does not name never restyles it' },
    // A state taken out of a :not() leaves nothing Chrome cannot read (H8).
    { name: 'an emptied :not() asked as it is', file: 'kit/web/test/restyles.test.mjs', text: ".replace(/:not\\(\\)/g, '');", with: ';', suite: 'restyles', check: 'restyles: ' },
    // Patterns step 4: what a part places is on its places (placed.mjs, in the configurator suite), and its page lists them.
    { name: 'a placing undeclared', file: 'kit/web/options.js', text: "{ part: 'switch', where: ", with: "{ part: 'pills', where: ", suite: 'configurator', check: "parts: every kit part inside another's own elements" },
    { name: 'a list in a group undeclared', file: 'kit/web/options.js', text: "{ part: 'list', where: 'a list of the app\\'s own among its rows, on its ground", with: "{ part: 'chips', where: 'a list of the app\\'s own among its rows, on its ground", suite: 'configurator', check: "parts: every kit part inside another's own elements" },
    { name: "an entry's need wrong", file: 'kit/web/options.js', text: "needs: { switch: ['on'] } },", with: "needs: { switch: ['off'] } },", suite: 'configurator', check: "parts: on a part's own stage" },
    { name: 'an entry found nowhere', file: 'kit/web/options.js', text: "{ part: 'switch', where: ", with: "{ part: 'cycle', where: 'nowhere' }, { part: 'switch', where: ", suite: 'configurator', check: "parts: every entry of a part's places is found" },
    // The controls drawn by a recipe (11-25), and a recipe with no options not marked as having some.
    { name: 'tick box a press does nothing', file: 'kit/configurator/recipes/tick-boxes.js', text: "c.setAttribute('aria-checked', c.getAttribute('aria-checked') === 'true' ? 'false' : 'true');", with: '', suite: 'configurator', check: 'tick-boxes stage: off, on and some' },
    // A tick box with words of its own (H9, item 13; Manhwara's TickLine).
    { name: 'tick line box against its words', file: css, text: 'align-items: center; column-gap: var(--space-3); row-gap: 2px;', with: 'align-items: center; row-gap: 2px;', suite: 'configurator', check: 'tick-boxes stage: a line of its own' },
    { name: 'tick line note under the box', file: css, text: '.hk-tick-line > .hk-note { grid-column: 2; }', with: '', suite: 'configurator', check: 'tick-boxes stage: a line greyed' },
    { name: 'tick line greyed in full', file: css, text: '.hk-tick-line[aria-disabled="true"] > :not(.hk-note) { opacity: 0.38; }', with: '', suite: 'configurator', check: 'tick-boxes stage: a line greyed' },
    { name: 'tick line a press does nothing', file: 'kit/configurator/recipes/tick-boxes.js', text: "l.setAttribute('aria-pressed', String(l.getAttribute('aria-pressed') !== 'true'));", with: '', suite: 'configurator', check: 'tick-boxes stage: a line of its own' },
    { name: 'switch unsaid', file: 'kit/configurator/recipes/switch.js', text: 'said.textContent = `The switch said change: ${e.detail?.value}`;', with: '', suite: 'configurator', check: 'switch stage: on, off its default' },
    { name: 'switch at its default', file: 'kit/configurator/recipes/switch.js', text: 'default="off" checked>', with: 'default="on" checked>', suite: 'configurator', check: 'switch stage: on, off its default' },
    { name: 'cycle with no default', file: 'kit/configurator/recipes/cycle.js', text: 'value="Hold" default="Hold"', with: 'value="Hold"', suite: 'configurator', check: 'cycle stage: at Hold with no arrow' },
    { name: 'cycle unsaid', file: 'kit/configurator/recipes/cycle.js', text: "said.textContent = `${e.target.getAttribute('label')} said change: ${e.detail?.value}`;", with: '', suite: 'configurator', check: 'cycle stage: at Hold with no arrow' },
    // The next five controls drawn by a recipe (11-26).
    { name: 'a link within the app followed', file: 'kit/configurator/recipes/link.js', text: "a.addEventListener('click', e => { e.preventDefault(); said", with: "a.addEventListener('click', e => { said", suite: 'configurator', check: 'link stage: four links and See all' },
    { name: 'the ranked bar its own width', file: 'kit/configurator/recipes/progress.js', text: '<span class="app-rank"><span class="hk-rank" style="--value: .5"></span></span>', with: '<span class="hk-rank" style="--value: .5; width: 120px"></span>', suite: 'configurator', check: 'progress stage: the bars at 42 and 70' },
    { name: 'the ranked bar\'s box unsized', file: 'kit/configurator/stage.html', text: '    .app-rank { width: 120px; }', with: '', suite: 'configurator', check: 'progress stage: the bars at 42 and 70' },
    { name: 'colour unsaid', file: 'kit/configurator/recipes/colour.js', text: 'said.textContent = `The accent said change: ${e.detail?.value}`;', with: '', suite: 'configurator', check: 'colour stage: the accent at its default' },
    { name: 'colour with no default', file: 'kit/configurator/recipes/colour.js', text: 'value="#6e9be8" default="#6e9be8"', with: 'value="#6e9be8"', suite: 'configurator', check: 'colour stage: the accent at its default' },
    { name: 'place picker at its default', file: 'kit/configurator/recipes/place-picker.js', text: 'value="br" default="bc"', with: 'value="bc" default="bc"', suite: 'configurator', check: 'place-picker stage: six places' },
    { name: 'place picker unsaid', file: 'kit/configurator/recipes/place-picker.js', text: 'said.textContent = `Label position said change: ${e.detail?.value}`;', with: '', suite: 'configurator', check: 'place-picker stage: six places' },
    { name: 'stepper with no chapters', file: 'kit/configurator/recipes/stepper.js', text: 'chapter.items = Array.from(', with: 'chapter.none = Array.from(', suite: 'configurator', check: 'stepper stage: on raised cards' },
    { name: "the week's heading unwritten", file: 'kit/configurator/recipes/stepper.js', text: "week.setAttribute('heading', at === 0 ? 'This week' : at === 1 ? 'Next week' : `In ${at} weeks`);", with: '', suite: 'configurator', check: 'stepper stage: on raised cards' },
    // And three more (11-26).
    { name: 'icon buttons small, More alone', file: 'kit/configurator/recipes/icon-button.js', text: '<button class="hk-icon-button${c}" aria-label="Edit">', with: '<button class="hk-icon-button" aria-label="Edit">', suite: 'configurator', check: 'icon-button stage: six, Filter lit' },
    { name: 'group in a panel on its own ground', file: 'kit/configurator/stage.html', text: '.app-card { background: var(--surface-low);', with: '.app-card { background: var(--surface-high);', suite: 'configurator', check: 'setting-group stage: on a page and in a panel' },
    { name: 'shelves not rewritten on a move', file: 'kit/configurator/recipes/setting-group.js', text: 'for (const key of e.detail.value) list.append(list.querySelector(`[data-key="${key}"]`));', with: '', suite: 'configurator', check: 'setting-group stage: on a page and in a panel' },
    { name: 'a settings tab followed', file: 'kit/configurator/recipes/settings.js', text: "a.addEventListener('click', e => { e.preventDefault(); said", with: "a.addEventListener('click', e => { said", suite: 'configurator', check: 'settings stage: the section beside the side' },
    { name: 'settings with no tab picked', file: 'kit/configurator/recipes/settings.js', text: `\${id === 'reader' ? ' aria-current="page"' : ''}`, with: '', suite: 'configurator', check: 'settings stage: the section beside the side' },
    { name: 'settings where its side sticks', file: 'kit/configurator/stage.html', text: '#stage:has(> .hk-settings) { padding-top: var(--space-5); }', with: '', suite: 'configurator', check: 'settings stage: the section beside the side' },
    // An action at a Settings section heading's end (H9, item 11; Manhwara's Bring back deleted themes).
    { name: 'settings action under its heading', file: css, text: '.hk-settings-section:has(> .hk-heading + :is(.hk-on-heading, hk-themes-bring-back):not([hidden])) { display: grid; grid-template-columns: minmax(0, 1fr) auto; }', with: '', suite: 'configurator', check: 'settings stage: an action at the heading' },
    { name: 'settings groups in the heading\'s column', file: css, text: ':not(.hk-heading, .hk-on-heading, hk-themes-bring-back) { grid-column: 1 / -1; }', with: ':not(.hk-heading, .hk-on-heading, hk-themes-bring-back) { }', suite: 'configurator', check: 'settings stage: an action at the heading' },
    { name: 'settings action at the line\'s top', file: css, text: 'align-self: start; margin-top: calc((40px - var(--control-small)) / 2); margin-inline-end: -10px; }', with: 'align-self: start; margin-inline-end: -10px; }', suite: 'configurator', check: 'settings stage: an action at the heading' },
    { name: 'settings action short of the edge', file: css, text: 'align-self: start; margin-top: calc((40px - var(--control-small)) / 2); margin-inline-end: -10px; }', with: 'align-self: start; margin-top: calc((40px - var(--control-small)) / 2); }', suite: 'configurator', check: 'settings stage: an action at the heading' },
    { name: 'settings action unsaid', file: 'kit/configurator/recipes/settings.js', text: "said.textContent = 'Reset the reader pressed';", with: '', suite: 'configurator', check: 'settings stage: an action at the heading' },
    // The layers but the menu (11-26).
    { name: 'panel with Reading not pressed', file: 'kit/configurator/recipes/panel.js', text: '<button data-value="reading" aria-pressed="true">Reading</button>', with: '<button data-value="reading">Reading</button>', suite: 'configurator', check: 'panel stage: Filters opens it' },
    { name: 'a press in the panel unsaid', file: 'kit/configurator/recipes/panel.js', text: "if (e.target.matches('hk-chips')) said.textContent", with: 'if (false) said.textContent', suite: 'configurator', check: 'panel stage: Filters opens it' },
    { name: 'Undo unsaid', file: 'kit/configurator/recipes/message.js', text: "undo: () => { said.textContent = 'Undone: Solo Leveling, chapter 56'; }", with: 'undo: () => {}', suite: 'configurator', check: 'message stage: one at a time' },
    { name: 'the sync\'s message no fault', file: 'kit/configurator/recipes/message.js', text: "say('Sync failed: the server did not answer', { fault: true })", with: "say('Sync failed: the server did not answer')", suite: 'configurator', check: 'message stage: one at a time' },
    { name: 'a message left by its part', file: 'kit/configurator/stage.html', text: "for (const m of document.querySelectorAll('.hk-message')) m.remove();", with: '', suite: 'configurator', check: 'message stage: one at a time' },
    { name: 'key editor\'s dialog not wide', file: 'kit/configurator/recipes/key-editor.js', text: '<dialog class="hk-dialog hk-wide" id="app-keys"', with: '<dialog class="hk-dialog" id="app-keys"', suite: 'configurator', check: 'key-editor stage: 560 wide' },
    { name: 'key editor with no Fullscreen', file: 'kit/configurator/recipes/key-editor.js', text: "{ value: 'fullscreen', name: 'Fullscreen' }", with: '', suite: 'configurator', check: 'key-editor stage: 560 wide' },
    { name: 'the app\'s keys unheard', file: 'kit/configurator/recipes/key-editor.js', text: 'if (dialog.open && Object.values(keys.value).flat().includes(keyOf(e)))', with: 'if (false)', suite: 'configurator', check: 'key-editor stage: 560 wide' },
    { name: 'Reset all to default keeping the keys', file: 'kit/configurator/recipes/key-editor.js', text: "keys.value = byDefault; said.textContent = 'Shortcuts reset to default';", with: "said.textContent = 'Shortcuts reset to default';", suite: 'configurator', check: 'key-editor stage: 560 wide' },
    // The menu (11-26).
    { name: 'the menu\'s Sync not greyed', file: 'kit/configurator/recipes/menu.js', text: '<button aria-disabled="true" data-tip="Sync: waiting for the connection">', with: '<button data-tip="Sync: waiting for the connection">', suite: 'configurator', check: 'menu stage: as Choices' },
    { name: 'a row\'s action unsaid', file: 'kit/configurator/recipes/menu.js', text: "for (const b of root.querySelectorAll('[data-act]'))", with: 'for (const b of [])', suite: 'configurator', check: 'menu stage: as Choices' },
    { name: 'Sorts drawn as one of many', file: 'kit/configurator/recipes/menu.js', text: "const sort = o.facets === 'sort'", with: 'const sort = false', suite: 'configurator', check: 'menu stage: as Sorts' },
    { name: 'the sort menu with no order', file: 'kit/configurator/recipes/menu.js', text: 'value="added" order="descending"', with: 'value="added"', suite: 'configurator', check: 'menu stage: as Sorts' },
    { name: 'a status counted', file: 'kit/configurator/recipes/menu.js', text: '${statusNames[s]}</button>', with: '${statusNames[s]}<span class="hk-count">9</span></button>', suite: 'configurator', check: 'menu stage: as Sorts' },
    { name: 'Sorts drawn as a filter', file: 'kit/configurator/recipes/menu.js', text: "o.facets === 'none' || o.facets === 'sort' ?", with: "o.facets === 'none' ?", suite: 'configurator', check: 'menu stage: as Sorts' },
    { name: 'a card offered a grey line', file: 'kit/web/options.js', text: "needs: { kind: ['page', 'box', 'layer'] }, why: 'a card always has its grey line, a cover none'", with: "why: 'a card always has its grey line, a cover none'", suite: 'catalogue', check: 'draws: every value of an option' },
    { name: 'no head row with the sort in it', file: 'kit/web/options.js', text: "search: ['none', 'top', 'fill'], sort: ['none', 'menu-tools', 'direction'] }, { picks", with: "search: ['none', 'top', 'fill'] }, { picks", suite: 'configurator', check: "needs: a greyed value's tooltip says each way to have it" },
    { name: 'Count outside a filter', file: 'kit/web/options.js', text: "needs: { facets: ['one', 'several', 'three'] }, why: 'a count says", with: "why: 'a count says", suite: 'configurator', check: 'menu stage: as Sorts' },
    { name: 'Genres not in columns', file: 'kit/configurator/recipes/menu.js', text: "o.columns === 'on' ? `<div class=\"hk-menu-columns\">", with: "false ? `<div class=\"hk-menu-columns\">", suite: 'configurator', check: 'menu stage: a filter' },
    { name: 'three states given a grey line', file: 'kit/configurator/recipes/menu.js', text: "const heads = { several: 'A series must have every genre picked' };", with: "const heads = { several: 'A series must have every genre picked', three: 'A series has every genre ticked' };", suite: 'configurator', check: 'menu stage: a filter' },
    { name: 'Creator\'s names not found as typed', file: 'kit/configurator/recipes/menu.js', text: "field.addEventListener('input', find);", with: '', suite: 'configurator', check: 'menu stage: a filter' },
    { name: 'Length\'s count unwritten', file: 'kit/configurator/recipes/menu.js', text: 'if (c) c.textContent = atLeast(e.detail.value);', with: '', suite: 'configurator', check: 'menu stage: a filter' },
    { name: 'Novel not greyed', file: 'kit/configurator/recipes/menu.js', text: "c === 0 && o.detail === 'on'", with: 'false', suite: 'configurator', check: 'menu stage: Type picks one' },
    // The themes (11-26).
    { name: 'a theme chosen on the stage unsaid', file: 'kit/configurator/recipes/themes.js', text: 'said.textContent = `Theme said change: ${chosenPreset(themes).id}`;', with: '', suite: 'configurator', check: 'themes stage: eight presets' },
    { name: 'a theme chosen on the stage not kept', file: 'kit/configurator/recipes/themes.js', text: '        store.save(themes);', with: '', suite: 'configurator', check: 'themes stage: eight presets' },
    { name: 'the top bar\'s theme not followed on the stage', file: 'kit/configurator/recipes/themes.js', text: "if (e.key === 'house-kit.theme') { themes = store.load(); show(); }", with: '', suite: 'configurator', check: 'themes stage: eight presets' },
    // The colours (11-26).
    { name: 'what is on the accent measured against the background', file: 'kit/configurator/recipes/colours.js', text: "k === '--on-accent' ? parseHex(p['--accent']) : bg", with: 'bg', suite: 'configurator', check: 'colours stage: fourteen tokens' },
    { name: 'the top bar\'s theme not followed by the colours', file: 'kit/configurator/recipes/colours.js', text: "if (e.key === 'house-kit.theme') draw();", with: '', suite: 'configurator', check: 'colours stage: fourteen tokens' },
    { name: 'the swatches of the shipped theme, not the chosen', file: 'kit/configurator/recipes/colours.js', text: 'const t = chosenPreset(store.load())', with: 'const t = chosenPreset({ ...store.load(), chosen: \'\' })', suite: 'configurator', check: 'colours stage: fourteen tokens' },
    // The type (11-26).
    { name: 'a screen\'s title set as a section\'s heading', file: 'kit/configurator/recipes/type.js', text: '<span class="hk-title">Library</span>', with: '<span class="hk-heading">Library</span>', suite: 'configurator', check: 'type stage: ten steps' },
    { name: 'the count of one width without .hk-figures', file: 'kit/configurator/recipes/type.js', text: 'class="app-counter hk-figures"', with: 'class="app-counter"', suite: 'configurator', check: 'type stage: ten steps' },
    { name: 'the counts standing still', file: 'kit/configurator/recipes/type.js', text: "for (const c of counts) c.textContent = n.toLocaleString('en');", with: '', suite: 'configurator', check: 'type stage: ten steps' },
    // Space and radii (11-26).
    { name: 'a step\'s bar not as wide as its name', file: 'kit/configurator/recipes/space.js', text: '[3, 12], [4, 16]', with: '[4, 12], [4, 16]', suite: 'configurator', check: 'space stage: seven steps' },
    { name: 'a square rounded by another radius', file: 'kit/configurator/recipes/space.js', text: "['--radius', 'control 12']", with: "['--radius-small', 'control 12']", suite: 'configurator', check: 'space stage: seven steps' },
    { name: 'the steps\' bars not in the accent', file: 'kit/configurator/stage.html', text: '.app-space { background: var(--accent);', with: '.app-space { background: var(--text-muted);', suite: 'configurator', check: 'space stage: seven steps' },
    { name: 'the radii close under the steps', file: 'kit/configurator/stage.html', text: '.app-radii { margin-top: var(--space-5); }', with: '', suite: 'configurator', check: 'space stage: seven steps' },
    // Motion (11-26).
    { name: 'the top bar\'s level unheard on the stage', file: 'kit/configurator/recipes/motion.js', text: 'level = e.data.motion;', with: '', suite: 'configurator', check: 'top bar: the animations picked there' },
    { name: 'the stage\'s level untold to the top bar', file: 'kit/configurator/recipes/motion.js', text: 'if (parent !== window) parent.postMessage({ motion: level, off }, location.origin);', with: '', suite: 'configurator', check: 'top bar: the animations picked on the stage' },
    { name: 'the box standing still when pressed', file: 'kit/configurator/recipes/motion.js', text: "e => e.currentTarget.classList.toggle('end')", with: 'e => e', suite: 'configurator', check: "motion stage: the box moves" },
    { name: 'the box\'s track not round it', file: 'kit/configurator/stage.html', text: '.app-motion-track { display: block; box-sizing: border-box; position: relative;', with: '.app-motion-track { display: block; box-sizing: border-box;', suite: 'configurator', check: 'motion stage: the moving box in the middle' },
    { name: 'the level picked not kept', file: 'kit/configurator/recipes/motion.js', text: 'kept.save({ level, off });', with: '', suite: 'configurator', check: 'motion stage: the animations picked there kept' },
    // The speed one row as any setting (H9, item 16; Agora's).
    { name: 'the speed\'s pills unheard', file: 'kit/configurator/recipes/motion.js', text: "levels.addEventListener('change', e => { level = e.detail.value; chosen(); });", with: '', suite: 'configurator', check: 'top bar: the animations picked on the stage' },
    { name: 'the speed\'s pills not set to the level', file: 'kit/configurator/recipes/motion.js', text: 'levels.value = level;', with: '', suite: 'configurator', check: 'top bar: the animations picked there' },
    { name: 'the speed with no reset arrow', file: 'kit/configurator/recipes/motion.js', text: '<hk-reset for="app-motion-levels"></hk-reset>', with: '', suite: 'configurator', check: 'motion stage: the speed one row' },
    { name: 'the speed with no default', file: 'kit/configurator/recipes/motion.js', text: 'default="${initialMotion().level}" aria-labelledby="app-motion-name"', with: 'aria-labelledby="app-motion-name"', suite: 'configurator', check: 'motion stage: off Normal' },
    { name: 'the speed reset always Normal', file: 'kit/configurator/recipes/motion.js', text: 'default="${initialMotion().level}"', with: 'default="normal"', suite: 'configurator', check: "motion stage: Speed's reset arrow" },
    { name: 'the speed under its name', file: 'kit/configurator/recipes/motion.js', text: '<div class="hk-setting-row"><span class="hk-setting-label"><span id="app-motion-name">', with: '<div class="hk-setting-row hk-stacked"><span class="hk-setting-label"><span id="app-motion-name">', suite: 'configurator', check: 'motion stage: the speed one row' },
    // Icons and signs (11-26).
    { name: 'an icon left out', file: 'kit/configurator/recipes/icons.js', text: '${iconNames.map(n =>', with: '${iconNames.slice(1).map(n =>', suite: 'configurator', check: 'icons stage' },
    { name: 'the icons named but not drawn', file: 'kit/configurator/recipes/icons.js', text: '<svg class="hk-icon" data-icon="${n}">', with: '<svg class="hk-icon" data-name="${n}">', suite: 'configurator', check: 'icons stage' },
    { name: 'the meaning under Lucide\'s name', file: 'kit/configurator/recipes/icons.js', text: '<code>${lucideNames[n]}</code>', with: '<code>${n}</code>', suite: 'configurator', check: 'icons stage' },
    { name: 'the icons in one column', file: 'kit/configurator/stage.html', text: '.app-icons { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));', with: '.app-icons { display: grid;', suite: 'configurator', check: 'icons stage' },
    { name: 'the grey line without its icon', file: 'kit/configurator/recipes/icons.js', text: '<svg class="hk-icon" data-icon="locked"></svg>Early', with: 'Early', suite: 'configurator', check: 'icons stage' },
    { name: 'the small line set as a grey line', file: 'kit/configurator/recipes/icons.js', text: '<div class="hk-note" id="app-words-note">', with: '<div class="hk-secondary" id="app-words-note">', suite: 'configurator', check: 'icons stage' },
    // Icons with no element of their own (H9).
    { name: 'mask icon small full size', file: css, text: ', .hk-icon-button.small[data-mask]::before { width: 18px;', with: ' { width: 18px;', suite: 'configurator', check: 'icon as a mask: in an icon button' },
    { name: 'mask icon round full size', file: css, text: ', .hk-icon-button.round[data-mask]::before { width: 14px;', with: ' { width: 14px;', suite: 'configurator', check: 'icon as a mask: in an icon button' },
    { name: 'mask icon in a button 18', file: css, text: "[data-mask]::before { content: ''; display: block; flex: none; width: var(--icon-size); height: var(--icon-size);", with: "[data-mask]::before { content: ''; display: block; flex: none; width: 18px; height: 18px;", suite: 'configurator', check: 'icon as a mask: in an icon button' },
    { name: 'mask icon in words not in their line', file: css, text: ':is(.hk-secondary, .hk-note)[data-mask]::before,', with: '.hk-none[data-mask]::before,', suite: 'configurator', check: 'icon as a mask: in an icon button' },
    { name: 'mask icon in a small line 15', file: css, text: '.hk-note[data-mask]::before { --hk-word-icon: 14px; }', with: '', suite: 'configurator', check: 'icon as a mask: in an icon button' },
    { name: 'mask icon in full ink', file: css, text: 'height: var(--icon-size); background: currentColor; }', with: 'height: var(--icon-size); background: var(--text); }', suite: 'configurator', check: 'icon as a mask: in an icon button' },
    { name: 'mask icon unmasked', file: 'kit/configurator/recipes/icons.js', text: 'const setup = () => maskIcons(...twins.map(t => t[2]));', with: 'const setup = () => maskIcons(...twins.slice(1).map(t => t[2]));', suite: 'configurator', check: 'icon as a mask: in an icon button' },
    { name: 'mask icon made twice', file: 'kit/web/icons.js', text: '        if (masked.has(name)) continue;', with: '', suite: 'configurator', check: 'icon as a mask: a name asked for again' },
    // The scrollbar (11-26).
    { name: 'the box too short a list to scroll', file: 'kit/configurator/recipes/scrollbar.js', text: '${lines(40)}', with: '${lines(4)}', suite: 'configurator', check: 'scrollbar stage' },
    { name: 'nothing to scroll given enough to', file: 'kit/configurator/recipes/scrollbar.js', text: '${lines(2)}', with: '${lines(40)}', suite: 'configurator', check: 'scrollbar stage' },
    { name: 'the chapters not lines', file: 'kit/configurator/recipes/scrollbar.js', text: '<div class="app-line">', with: '<div>', suite: 'configurator', check: 'scrollbar stage' },
    { name: 'scrollbar side option dead', file: 'kit/configurator/recipes/scrollbar.js', text: "const side = o.side === 'on';", with: 'const side = false;', suite: 'configurator', check: 'scrollbar: side=on changes' },
    { name: "the parts column's bar always seen", file: 'kit/kit.html', text: 'id="kc-nav"></nav><hk-scrollbar side>', with: 'id="kc-nav"></nav><hk-scrollbar>', suite: 'configurator', check: "side: the parts column's and the tabs' bars" },
    { name: "the tabs' bars always seen", file: 'kit/configurator/app.js', text: '${html}</div><hk-scrollbar side></hk-scrollbar>', with: '${html}</div><hk-scrollbar></hk-scrollbar>', suite: 'configurator', check: "side: the parts column's and the tabs' bars" },
    { name: 'the boxes not 220 high', file: 'kit/configurator/stage.html', text: '.app-scroll { height: 220px;', with: '.app-scroll {', suite: 'configurator', check: 'scrollbar stage' },
    { name: 'the boxes on the page\'s ground', file: 'kit/configurator/stage.html', text: 'border-radius: var(--radius); background: var(--surface); overflow: hidden; }', with: 'border-radius: var(--radius); overflow: hidden; }', suite: 'configurator', check: 'scrollbar stage' },
    // The empty list (11-26).
    { name: 'the empty list without its head row', file: 'kit/configurator/recipes/empty.js', text: '<div class="hk-list-head"><span></span><span>Chapter</span><span class="hk-end">Size</span></div>', with: '', suite: 'configurator', check: 'empty stage' },
    { name: 'the empty line not the kit\'s', file: 'kit/configurator/recipes/empty.js', text: '<div class="hk-empty">', with: '<div>', suite: 'configurator', check: 'empty stage' },
    { name: 'the count at the heading\'s size', file: 'kit/configurator/recipes/empty.js', text: '<span class="hk-list-count" style="font-size: var(--type-secondary)">', with: '<span class="hk-list-count">', suite: 'configurator', check: 'empty stage' },
    { name: 'the heading against the list', file: 'kit/configurator/stage.html', text: '.app-empty { display: grid; gap: var(--space-3);', with: '.app-empty { display: grid;', suite: 'configurator', check: 'empty stage' },
    { name: 'the empty list the stage\'s width', file: 'kit/configurator/stage.html', text: '.app-empty { display: grid; gap: var(--space-3); max-width: 520px; }', with: '.app-empty { display: grid; gap: var(--space-3); }', suite: 'configurator', check: 'empty stage' },
    // A page waiting (11-26).
    { name: 'the page waiting a plain placeholder', file: 'kit/configurator/recipes/page-waiting.js', text: '<div class="hk-waiting hk-page-waiting" role="status">', with: '<div class="hk-waiting" role="status">', suite: 'configurator', check: 'page waiting stage' },
    { name: 'the page waiting no status', file: 'kit/configurator/recipes/page-waiting.js', text: '<div class="hk-waiting hk-page-waiting" role="status">', with: '<div class="hk-waiting hk-page-waiting">', suite: 'configurator', check: 'page waiting stage' },
    { name: 'the first page never back', file: 'kit/configurator/recipes/page-waiting.js', text: 'if (n === opens) reader.innerHTML = page();', with: 'if (n === opens) return;', suite: 'configurator', check: 'page waiting stage' },
    { name: 'the reader the stage\'s width', file: 'kit/configurator/stage.html', text: '.app-reader { width: 300px; }', with: '.app-reader { }', suite: 'configurator', check: 'page waiting stage' },
    { name: 'the reader\'s page at its own ratio', file: 'kit/configurator/stage.html', text: 'width: 100%; aspect-ratio: 0.7; object-fit: cover;', with: 'width: 100%; object-fit: cover;', suite: 'configurator', check: 'page waiting stage' },
    // The art across a screen's top (11-26).
    { name: 'the backdrop with no art', file: 'kit/configurator/recipes/backdrop.js', text: `<span class="hk-backdrop" style="--hk-art: url('\${art}')"></span>`, with: '<span class="hk-backdrop"></span>', suite: 'configurator', check: 'backdrop stage' },
    { name: 'the series screen not isolating its art', file: 'kit/configurator/stage.html', text: '.app-detail { position: relative; isolation: isolate;', with: '.app-detail { position: relative;', suite: 'configurator', check: 'backdrop stage' },
    { name: 'the series screen its art\'s height', file: 'kit/configurator/stage.html', text: 'isolation: isolate; height: 300px; max-width: 520px;', with: 'isolation: isolate; max-width: 520px;', suite: 'configurator', check: 'backdrop stage' },
    { name: 'the series screen the stage\'s width', file: 'kit/configurator/stage.html', text: 'height: 300px; max-width: 520px; overflow: hidden; }', with: 'height: 300px; overflow: hidden; }', suite: 'configurator', check: 'backdrop stage' },
    { name: 'the title at the screen\'s top', file: 'kit/configurator/stage.html', text: '.app-detail > .hk-heading { margin: 0; padding: 120px var(--space-4) 0; }', with: '.app-detail > .hk-heading { margin: 0; }', suite: 'configurator', check: 'backdrop stage' },
    // The facts (11-26).
    { name: 'the facts the stage\'s width', file: 'kit/configurator/stage.html', text: '.app-facts { width: 260px; }', with: '.app-facts { }', suite: 'configurator', check: 'facts stage' },
    { name: 'a fact left out', file: 'kit/configurator/recipes/facts.js', text: '<dt>Latest</dt><dd>2 d ago</dd>', with: '', suite: 'configurator', check: 'facts stage' },
    { name: 'the rating a number field at its own size', file: 'kit/configurator/recipes/facts.js', text: '<hk-number class="small" min="1"', with: '<hk-number min="1"', suite: 'configurator', check: 'facts stage' },
    { name: 'AniList\'s opener opening nothing', file: 'kit/configurator/recipes/facts.js', text: '<button data-menu="app-anilist">', with: '<button>', suite: 'configurator', check: 'facts stage' },
    { name: 'a press in the facts\' menu not said', file: 'kit/configurator/recipes/facts.js', text: "b.addEventListener('click', () => say(`Pressed: ${b.textContent}`));", with: 'void b;', suite: 'configurator', check: 'facts stage' },
    // A line of figures (11-26).
    { name: 'the figures the stage\'s width', file: 'kit/configurator/stage.html', text: '.app-stats { max-width: 420px; }', with: '.app-stats { }', suite: 'configurator', check: 'stats stage' },
    { name: 'the figures against their title', file: 'kit/configurator/stage.html', text: '.app-stats > .hk-stats { margin-top: var(--space-3); }', with: '.app-stats > .hk-stats { margin-top: 0; }', suite: 'configurator', check: 'stats stage' },
    { name: 'a figure left out', file: 'kit/configurator/recipes/stats.js', text: '<span>38K bookmarks</span>', with: '', suite: 'configurator', check: 'stats stage' },
    { name: 'the lead figure without its star', file: 'kit/configurator/recipes/stats.js', text: 'hk-stat-lead"><svg class="hk-icon" data-icon="score"></svg>4.9', with: 'hk-stat-lead">4.9', suite: 'configurator', check: 'stats stage' },
    { name: 'the figures\' link not said', file: 'kit/configurator/recipes/stats.js', text: "a.addEventListener('click', e => { e.preventDefault(); said.textContent = `The link would open: ${a.textContent}`; });", with: 'void a;', suite: 'configurator', check: 'stats stage' },
    // Tags (11-26).
    { name: 'a tag left out', file: 'kit/configurator/recipes/tags.js', text: '<a class="hk-tag" href="#fantasy">Fantasy</a>', with: '', suite: 'configurator', check: 'tags stage' },
    { name: 'a tag drawn as a plain link', file: 'kit/configurator/recipes/tags.js', text: '<a class="hk-tag" href="#regression">', with: '<a class="hk-link" href="#regression">', suite: 'configurator', check: 'tags stage' },
    { name: 'the tags\' search not said', file: 'kit/configurator/recipes/tags.js', text: "a.addEventListener('click', e => { e.preventDefault(); said.textContent = `The link would open: a search by ${a.textContent}`; });", with: 'void a;', suite: 'configurator', check: 'tags stage' },
    // H9 part 2, group A: green, red and outlined badges; red notices and state lines; the small ring,
    // the dialog for code, a rating in a grey line, a divider among tags; statuses on their own tints.
    { name: 'green badge on no tint', file: css, text: '.hk-badge.good { background: color-mix(in srgb, var(--good) 12%, transparent); color', with: '.hk-badge.good { color', suite: 'configurator', check: 'badge stage: green and red' },
    { name: 'red badge in the accent', file: css, text: '.hk-badge.danger { background: color-mix(in srgb, var(--danger) 12%, transparent); color: var(--danger); }', with: '.hk-badge.danger { background: color-mix(in srgb, var(--danger) 12%, transparent); }', suite: 'configurator', check: 'badge stage: green and red' },
    { name: 'outlined badge on the accent\'s tint', file: css, text: '.hk-badge.outlined { border: 1px solid var(--hairline-strong); background: none;', with: '.hk-badge.outlined { border: 1px solid var(--hairline-strong);', suite: 'configurator', check: 'badge stage: green and red' },
    { name: 'outlined badge edge faint', file: css, text: '.hk-badge.outlined { border: 1px solid var(--hairline-strong);', with: '.hk-badge.outlined { border: 1px solid var(--hairline);', suite: 'configurator', check: 'badge stage: green and red' },
    { name: 'outlined badge words in the accent', file: css, text: 'background: none; color: var(--text-muted); font-weight: var(--weight-strong); line-height: 18px; }', with: 'background: none; font-weight: var(--weight-strong); line-height: 18px; }', suite: 'configurator', check: 'badge stage: green and red' },
    { name: 'outlined badge words bold', file: css, text: 'color: var(--text-muted); font-weight: var(--weight-strong); line-height: 18px; }', with: 'color: var(--text-muted); line-height: 18px; }', suite: 'configurator', check: 'badge stage: green and red' },
    { name: 'red notice plain', file: css, text: ':is(.hk-state, .hk-notice).danger { background', with: '.hk-state.danger { background', suite: 'list', check: 'notice bar .danger' },
    { name: 'red notice icon accent', file: css, text: ':is(.hk-state, .hk-notice).danger > .hk-icon', with: '.hk-state.danger > .hk-icon', suite: 'list', check: 'notice bar .danger' },
    { name: 'red notice buttons amber', file: css, text: ' --hk-button-tint: var(--danger) 14%;', with: ' --hk-button-tint: var(--warn) 14%;', suite: 'list', check: 'notice bar .danger' },
    { name: 'notice stage red drawn amber', file: 'kit/configurator/recipes/notice.js', text: "notice('danger', 'fault', 'Your Asura", with: "notice('warn', 'fault', 'Your Asura", suite: 'configurator', check: 'notice stage: four bars' },
    { name: 'red state line drawn amber', file: recipe, text: '<div class="hk-state danger">', with: '<div class="hk-state warn">', suite: 'configurator', check: 'list stage: the red state line' },
    { name: 'small ring full size', file: css, text: 'hk-ring.small { width: 16px; height: 16px; vertical-align: middle; }', with: 'hk-ring.small { vertical-align: middle; }', suite: 'configurator', check: 'progress stage: the bars at 42' },
    { name: 'small ring in the accent', file: css, text: 'hk-ring.small .hk-ring-fill { stroke: currentColor; }', with: '', suite: 'configurator', check: 'progress stage: the bars at 42' },
    { name: 'dialog for code dead', file: css, text: '.hk-dialog.hk-extra-wide { width: min(920px', with: '.hk-dialog.hk-extra { width: min(920px', suite: 'configurator', check: 'dialog stage: for code' },
    { name: 'rating in the grey', file: css, text: '.hk-rating { color: var(--score); font-weight', with: '.hk-rating { font-weight', suite: 'configurator', check: 'stats stage: a rating' },
    { name: 'rating star 15 in a small line', file: css, text: '.hk-note .hk-rating > .hk-icon { --hk-word-icon: 14px; }', with: '', suite: 'configurator', check: 'stats stage: a rating' },
    { name: 'rating star 6 before its figure', file: css, text: 'height: var(--hk-word-icon); margin-inline-end: 4px;', with: 'height: var(--hk-word-icon); margin-inline-end: 6px;', suite: 'configurator', check: 'stats stage: a rating' },
    { name: 'rating star on the baseline', file: css, text: 'vertical-align: calc(0.5cap - var(--hk-word-icon) / 2); fill: currentColor; }', with: 'fill: currentColor; }', suite: 'configurator', check: 'stats stage: a rating' },
    { name: 'rating star unfilled', file: css, text: 'var(--hk-word-icon) / 2); fill: currentColor; }', with: 'var(--hk-word-icon) / 2); }', suite: 'configurator', check: 'stats stage: a rating' },
    { name: 'tags divider tight', file: css, text: 'height: 14px; margin: 0 4px; background: var(--hairline-strong); }', with: 'height: 14px; background: var(--hairline-strong); }', suite: 'configurator', check: 'tags stage: the type, a divider' },
    { name: 'tags divider faint', file: css, text: 'margin: 0 4px; background: var(--hairline-strong); }', with: 'margin: 0 4px; background: var(--hairline); }', suite: 'configurator', check: 'tags stage: the type, a divider' },
    { name: 'tags divider at their top', file: css, text: '.hk-tags > .hk-divider { align-self: center;', with: '.hk-tags > .hk-divider { align-self: start;', suite: 'configurator', check: 'tags stage: the type, a divider' },
    { name: 'statuses not measured on their tints', file: 'kit/web/theme.js', text: 'ensure(statusColours[k], on, floors.status, ownTints)', with: 'ensure(statusColours[k], on, floors.status)', suite: 'theme', check: 'on its own tint at' },
    // A long text, folded (11-26).
    { name: 'the long texts the stage\'s width', file: 'kit/configurator/stage.html', text: '.app-more { display: grid; gap: var(--space-3); max-width: 420px; }', with: '.app-more { display: grid; gap: var(--space-3); }', suite: 'configurator', check: 'more stage' },
    { name: 'the long texts 12 apart alone', file: 'kit/configurator/stage.html', text: '.app-more > hk-more + hk-more { margin-top: var(--space-4); }', with: '', suite: 'configurator', check: 'more stage' },
    { name: 'the short text a plain paragraph', file: 'kit/configurator/recipes/more.js', text: '<hk-more><p>A lantern keeper finds', with: '<p><p>A lantern keeper finds', suite: 'configurator', check: 'more stage' },
    // The theme picker (11-26).
    { name: 'the theme picker drawn with no presets', file: 'kit/configurator/recipes/theme-picker.js', text: 'setup: themes.setup', with: 'setup: () => {}', suite: 'configurator', check: 'theme-picker stage' },
    { name: 'the theme picker drawn as another part', file: 'kit/configurator/recipes/theme-picker.js', text: "import themes from './themes.js';", with: "import themes from './tags.js';", suite: 'configurator', check: 'theme-picker stage' },
    // Upright tabs (11-26).
    { name: 'the tabs the stage\'s width', file: 'kit/configurator/stage.html', text: '#stage > .hk-tabs.hk-upright { width: 230px; }', with: '', suite: 'configurator', check: 'tabs stage' },
    { name: 'a tab clicked not shown', file: 'kit/configurator/recipes/tabs.js', text: "if (t === tab) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');", with: ';', suite: 'configurator', check: 'tabs stage' },
    { name: 'a tab clicked with Ctrl taken', file: 'kit/configurator/recipes/tabs.js', text: 'if (!tab || e.button !== 0 || e.ctrlKey || e.metaKey', with: 'if (!tab || e.button !== 0 || e.metaKey', suite: 'configurator', check: 'tabs stage' },
    // Back, Forward and a reload (11-26), the last part framed from the checks' page.
    { name: 'a built part without its recipe', file: 'kit/web/options.js', text: "{ id: 'back', name: 'Back and reload'", with: "{ id: 'backs', name: 'Back and reload'", suite: 'configurator', check: 'configurator: every built part drawn by a recipe' },
    { name: 'back\'s lines the stage\'s width', file: 'kit/configurator/recipes/back.js', text: '<div class="app-words">', with: '<div>', suite: 'configurator', check: 'back stage' },
    { name: 'back\'s link to no page', file: 'kit/configurator/recipes/back.js', text: 'href="../web/test/places.html"', with: 'href="places.html"', suite: 'configurator', check: 'back stage' },
    { name: 'a stage gone to another page drawn in', file: 'kit/configurator/app.js', text: "return frame?.contentWindow?.drawPart ? frame : null;", with: "return frame;", suite: 'configurator', check: 'back stage' },
    { name: 'what a panel holds undeclared', file: 'kit/web/options.js', text: "holds: { in: 'hk-popover > *',", with: "holds: { in: 'hk-popover > .hk-nothing',", suite: 'configurator', check: "parts: every kit part inside another's own elements" },
    { name: "the selection bar not the list's", file: 'kit/web/test/parts-css.mjs', text: "export const pieces = { list: ['hk-picks', 'hk-selection-bar'] };", with: "export const pieces = { list: ['hk-picks'] };", suite: 'configurator', check: "parts: every entry of a part's places is found" },
    { name: "the fixture's own buttons read as placed", file: 'kit/web/test/placed.mjs', text: "export const scenery = ['#load-anew', '#load-again'];", with: 'export const scenery = [];', suite: 'configurator', check: "parts: every kit part inside another's own elements" },
    { name: 'the look owning parts', file: 'kit/web/test/placed.mjs', text: "tierOf(x) !== 'look' && ", with: '', suite: 'configurator', check: "parts: every kit part inside another's own elements" },
    { name: 'every entry listed whatever is picked', file: 'kit/configurator/app.js', text: 'const shown = (part.places ?? []).filter(e => !picks || needsOf({ needs: e.needs }, picked).length === 0);', with: 'const shown = part.places ?? [];', suite: 'configurator', check: 'parts: a page lists its parts' },
    // The facet menu's insets and hover (the search review's pictures).
    { name: 'facets 8 in', file: css, text: '.hk-facet { gap: 8px; padding: 0 6px; }', with: '.hk-facet { gap: 8px; padding: 0 8px; }', suite: 'layers', check: 'facet menu insets: picking one' },
    { name: 'slider low', file: css, text: '.hk-menu[facets] { --hk-slider-inset: 0 6px 12px 6px; }', with: '.hk-menu[facets] { --hk-slider-inset: 0 6px 6px 6px; }', suite: 'layers', check: 'facet menu insets: picking one' },
    { name: 'grey head low', file: css, text: '.hk-menu[facets] .hk-menu-head { margin: 0; padding: 7px 6px 8px; }', with: '', suite: 'layers', check: 'facet menu insets: picking several' },
    { name: 'grey foot low', file: css, text: '.hk-menu[facets] .hk-menu-head { margin: 0; padding: 7px 6px 8px; }', with: '.hk-menu[facets] .hk-menu-head { margin: 0; padding: 7px 6px 2px; }', suite: 'layers', check: 'facet menu insets: the field the menu\'s head' },
    { name: 'field a box in the panel', file: css, text: '.hk-menu[facets] > .hk-search { margin: -6px -6px 6px; }', with: '.hk-menu[facets] > .hk-search { margin: 6px 6px var(--space-2); }', suite: 'layers', check: 'facet menu insets: the field the menu\'s head' },
    { name: 'field keeps its edges', file: css, text: '.hk-search.hk-head > input { height: var(--control-height); border: 0; border-bottom: 1px solid var(--hairline-strong); border-radius: 0; background: transparent; }', with: '.hk-search.hk-head > input { height: var(--control-height); border-bottom: 1px solid var(--hairline-strong); border-radius: 0; background: transparent; }', suite: 'layers', check: 'facet menu insets: the field the menu\'s head' },
    { name: 'field no line under', file: css, text: '.hk-search.hk-head > input { height: var(--control-height); border: 0; border-bottom: 1px solid var(--hairline-strong); border-radius: 0; background: transparent; }', with: '.hk-search.hk-head > input { height: var(--control-height); border: 0; border-radius: 0; background: transparent; }', suite: 'layers', check: 'facet menu insets: the field the menu\'s head' },
    { name: 'field small', file: css, text: '.hk-search.hk-head > input { height: var(--control-height); border: 0; border-bottom: 1px solid var(--hairline-strong); border-radius: 0; background: transparent; }', with: '.hk-search.hk-head > input { height: var(--control-small); border: 0; border-bottom: 1px solid var(--hairline-strong); border-radius: 0; background: transparent; }', suite: 'layers', check: 'facet menu insets: the field the menu\'s head' },
    { name: 'field line unlit at focus', file: css, text: '.hk-search.hk-head > input:focus { border-bottom-color: var(--outline); background: transparent; }', with: '.hk-search.hk-head > input:focus { background: transparent; }', suite: 'layers', check: 'facet menu insets: the field the menu\'s head' },
    { name: 'field grounded at focus', file: css, text: '.hk-search.hk-head > input:focus { border-bottom-color: var(--outline); background: transparent; }', with: '.hk-search.hk-head > input:focus { border-bottom-color: var(--outline); }', suite: 'layers', check: 'facet menu insets: the field the menu\'s head' },
    { name: 'field not made the head', file: lay, text: "this.querySelector(':scope > .hk-search')?.classList.add('hk-head');", with: '', suite: 'layers', check: 'facet menu insets: the field the menu\'s head' },
    { name: 'field × at the edge', file: css, text: '.hk-search.hk-head > .hk-search-clear { right: 6px; }', with: '', suite: 'layers', check: 'facet menu insets: the field the menu\'s head' },
    { name: 'facet hover faint', file: css, text: '.hk-facet:not([aria-disabled="true"]):is(:hover, :focus-visible, [data-hk-chosen]) { background: var(--hairline-strong); }', with: '', suite: 'layers', check: 'facet menu: a facet under the pointer' },
    { name: 'facets set unseen', file: lay, text: "static observedAttributes = ['value', 'order', 'facets', 'out', 'label'];", with: "static observedAttributes = ['value', 'order', 'out', 'label'];", suite: 'layers', check: 'own value: picking several' },
    { name: 'no slide', file: lay, text: "say(this, 'slide', slid(e.target));", with: '', suite: 'layers', check: 'own value: dragged' },
    { name: 'let go picks nothing', file: lay, text: 'if (item) this.pickOwn(item);', with: '', suite: 'layers', check: 'own value: let go' },
    { name: 'let go closes', file: lay, text: "if (now.join('|') === was.join('|')) return;", with: "close(this, 'pick'); if (now.join('|') === was.join('|')) return;", suite: 'layers', check: 'own value: let go' },
    { name: 'chip follows the slide', file: lay, text: 'return this.items.flatMap(b => (sliderOf(b) ? (own ? [ownWords(b, own.slice(4))] : []) : picked.includes(b.dataset.value) ? [wordsOf(b)] : []));', with: 'return this.items.flatMap(b => (sliderOf(b) ? (own ? [ownWords(b, slid(sliderOf(b)))] : []) : picked.includes(b.dataset.value) ? [wordsOf(b)] : []));', suite: 'layers', check: 'own value: moved after it is set' },
    { name: 'own tick only exact', file: lay, text: "const on = left ? 'mixed' : String(slider ? picked.some(ownValue) : picked.includes(b.dataset.value));", with: "const on = left ? 'mixed' : String(picked.includes(b.dataset.value));", suite: 'layers', check: 'own value: moved after it is set' },
    { name: 'arrows move the slider', file: lay, text: "if (e.target instanceof HTMLInputElement && e.target.type === 'range' && stops.includes(e.target) && !['ArrowUp', 'ArrowDown', 'Tab'].includes(e.key)) return;", with: "if (e.target instanceof HTMLInputElement && e.target.type === 'range') return;", suite: 'layers', check: 'own value: ↑ from the slider' },
    { name: 'slider no stop', file: lay, text: "get stops() { return this.items.filter(b => !b.hidden).flatMap(b => { const r = sliderOf(b)?.querySelector('input[type=\"range\"]'); return r ? [b, r] : [b]; }); }", with: 'get stops() { return this.items; }', suite: 'layers', check: 'own value: ↓ from its facet to the slider' },
    { name: 'app value not followed', file: lay, text: "for (const b of this.items) { const s = sliderOf(b); if (s && s.getAttribute('value') !== n) s.setAttribute('value', n); }", with: '', suite: 'layers', check: "own value: the menu's value set to own:300" },
    { name: 'own width follows', file: lay, text: "if (fit.getAttribute('values') !== widest) fit.setAttribute('values', widest);", with: '', suite: 'layers', check: 'own value: its words one width' },
    { name: 'own picked while moved', file: lay, text: 'const has = own ? was.some(ownValue) : was.includes(v), rest = was.filter(x => (own ? !ownValue(x) : x !== v));', with: 'const has = was.includes(v), rest = was.filter(x => x !== v);', suite: 'layers', check: 'own value: picked while moved off' },
    { name: 'clear never greyed', file: recipe, text: "c.setAttribute('aria-disabled', String(nothing));", with: "c.setAttribute('aria-disabled', 'false');", suite: lo, check: 'facets: Clear filters greyed' },
    // The search's second pass: the tools' two lines, the view switch, banners, More and its panel.
    { name: 'field not filling', file: css, text: '.hk-list-tools > .hk-search.hk-fill { flex: 1 1 200px; }', with: '', suite: lo, check: 'second pass: the field first' },
    { name: 'field floor too wide', file: css, text: '.hk-list-tools > .hk-search.hk-fill { flex: 1 1 200px; }', with: '.hk-list-tools > .hk-search.hk-fill { flex: 1 1 240px; }', suite: lo, check: 'second pass: the field first' },
    { name: 'field 40 beside chips', file: recipe, text: 'searchField(false, fill, Boolean(chips || facets))', with: 'searchField(false, fill)', suite: lo, check: 'second pass: the field first' },
    { name: 'More at the filters\' width', file: css, text: 'hk-filter[panel] { width: 32px; }', with: '', suite: lo, check: 'second pass: the field first' },
    { name: 'clear not small', file: recipe, text: `const clearAll = '<button class="hk-button quiet small" data-clear-filters>`, with: `const clearAll = '<button class="hk-button quiet" data-clear-filters>`, suite: lo, check: 'second pass: Clear filters and the sort' },
    { name: 'second line 12 below', file: css, text: '.hk-list-tools + .hk-list-tools { margin-top: calc(var(--space-2) - var(--space-3)); }', with: '', suite: lo, check: 'second pass: Clear filters and the sort' },
    { name: 'switch on a line of its own', file: css, text: '.hk-list-top:not(.hk-one-line) > .hk-segmented.hk-end { grid-area: 1 / 1; justify-self: end; align-self: center; }', with: '', suite: lo, check: 'second pass: the view switch' },
    // One-line list top (H9, Manhwara): 40 high, centred, heading and count trimmed to their capitals.
    { name: 'one-line list top not 40 high', file: css, text: '.hk-list-top.hk-one-line { display: flex; flex-wrap: wrap; align-items: center; min-height: var(--control-height);', with: '.hk-list-top.hk-one-line { display: flex; flex-wrap: wrap; align-items: center;', suite: lo, check: 'one-line list top' },
    { name: 'one-line list top on baseline', file: css, text: '.hk-list-top.hk-one-line { display: flex; flex-wrap: wrap; align-items: center; min-height: var(--control-height);', with: '.hk-list-top.hk-one-line { display: flex; flex-wrap: wrap; align-items: baseline; min-height: var(--control-height);', suite: lo, check: 'one-line list top' },
    { name: 'one-line heading untrimmed', file: css, text: '.hk-list-top.hk-one-line :is(.hk-title, .hk-list-count) { text-box: trim-both cap alphabetic; }', with: '', suite: lo, check: 'one-line list top' },
    { name: 'one-line count untrimmed', file: css, text: '.hk-list-top.hk-one-line :is(.hk-title, .hk-list-count) { text-box: trim-both cap alphabetic; }', with: '.hk-list-top.hk-one-line .hk-title { text-box: trim-both cap alphabetic; }', suite: lo, check: 'one-line list top' },
    { name: 'switch offers rows', file: recipe, text: "${isRows(o.kind) ? '<button data-value=\"rows\"", with: "${true ? '<button data-value=\"rows\"", suite: lo, check: 'second pass: the view switch' },
    { name: 'banner keeps the tick column', file: css, text: '.hk-card-list > .hk-card:not(:has(> .hk-check)) { grid-template-columns: minmax(0, 1fr) auto; }', with: '', suite: lo, check: 'second pass: a banner' },
    { name: 'panel from More\'s start', file: lay, text: "if (opener.matches('hk-filter[panel] > .hk-chip')) return { anchor: opener, align: 'end' };", with: '', suite: lo, check: 'More: its panel ends' },
    { name: 'panel one chip a line', file: css, text: '.hk-filter-panel { grid-template-columns: repeat(2, var(--hk-filter-width, auto));', with: '.hk-filter-panel { grid-template-columns: repeat(1, var(--hk-filter-width, auto));', suite: lo, check: 'More: its panel ends' },
    { name: 'lone chip narrow in the panel', file: css, text: ':is(.hk-list-tools, .hk-filter-panel) > hk-chips.hk-filter-width', with: '.hk-list-tools > hk-chips.hk-filter-width', suite: lo, check: 'More: its panel ends' },
    { name: 'badge not following', file: lay, text: "this.watcher.observe(panel, { subtree: true, childList: true, attributes: true, attributeFilter: ['set', 'aria-pressed'] });", with: '', suite: lo, check: 'More: named' },
    { name: 'badge counts menus alone', file: lay, text: "panel.querySelectorAll('hk-filter[set] > .hk-chip, hk-chips > [aria-pressed=\"true\"]')", with: "panel.querySelectorAll('hk-filter[set] > .hk-chip')", suite: lo, check: 'More: named' },
    { name: 'More set itself', file: lay, text: "this.removeAttribute('set');", with: "this.toggleAttribute('set', set.length > 0);", suite: lo, check: 'More: named' },
    { name: 'More not the icon alone', file: lay, text: "this.chip.classList.toggle('hk-icon-only', panel);", with: '', suite: lo, check: 'More: the badge on its corner' },
    { name: 'icon alone padded', file: css, text: '.hk-chip.hk-icon-only { justify-content: center; padding: 0; }', with: '', suite: lo, check: 'More: the badge on its corner' },
    { name: 'icon alone 14', file: css, text: '.hk-chip.hk-icon-only > .hk-icon { width: 16px; height: 16px; }', with: '', suite: lo, check: 'More: the badge on its corner' },
    { name: 'badge in the chip', file: lay, text: '<span class="hk-badge hk-on-icon" hidden>', with: '<span class="hk-badge" hidden>', suite: lo, check: 'More: the badge on its corner' },
    { name: 'More unnamed', file: lay, text: "this.chip.setAttribute('aria-label', set.length ? `${label}, ${set.length} set` : label);", with: '', suite: lo, check: 'More: named' },
    { name: 'never faint while typing', file: recipe, text: "if (o.loading !== 'faint') return show();", with: 'return show();', suite: lo, check: 'second pass: the rows faint' },
    { name: 'sub-row words wrap', file: css, text: '.hk-sub-rows .hk-row > * { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }', with: '', suite: lo, check: 'sub-rows: past their columns, the title alone' },
    // Batch (4), point 1: the faint row.
    { name: 'faint row too weak', file: css, text: faintEnd, with: faintEnd.replace('60%', '50%'), suite: 'theme', check: "a faint row's words:" },
    { name: 'faint row too strong', file: css, text: faintEnd, with: faintEnd.replace('60%', '70%'), suite: lo, check: 'faint: a switched-off row: its words at 60 %' },
    { name: 'off row not faint', file: css, text: faintStart, with: '.hk-row.hk-row:is([aria-disabled="true"]),', suite: lo, check: 'faint: a switched-off row: its words at 60 %' },
    { name: 'unavailable row not faint', file: css, text: faintStart, with: '.hk-row.hk-row:is([data-hk-off]),', suite: lo, check: 'faint: an unavailable row: its words at 60 %' },
    { name: 'faint row fades grey words', file: css, text: faintEnd, with: faintEnd.replace('.hk-ink {', ':is(.hk-ink, .hk-secondary) {'), suite: lo, check: 'faint: a switched-off row: grey words stay' },
    { name: 'faint row leaves full ink', file: css, text: faintEnd, with: faintEnd.replace('.hk-ink {', '.hk-never {'), suite: lo, check: 'faint: full ink set on a cell' },
    { name: 'faint row fades whole', file: css, text: faintEnd, with: faintEnd.replace('transparent); }', 'transparent); opacity: 0.6; }'), suite: lo, check: 'faint: a switched-off row: the picture' },
    { name: 'faint row loses hover', file: css, text: faintEnd, with: faintEnd.replace('transparent); }', 'transparent); background: none; }'), suite: lo, check: 'faint: hover as any row' },
    { name: 'click guard takes the row', file: ctl, text: `e.target.closest('[aria-disabled="true"]:not(.hk-row)')`, with: `e.target.closest('[aria-disabled="true"]')`, suite: lo, check: 'faint: what an unavailable row holds' },
    { name: 'held switch clicks through', file: ctl, text: `e.target.closest('[aria-disabled="true"]:not(.hk-row)')`, with: `e.target.closest('[aria-disabled="true"]:not(.hk-row, .hk-switch)')`, suite: lo, check: 'faint: a held-off switch: a click changes nothing' },
    { name: 'held reason off the button', file: ctl, text: 'if (this.dataset.tip) this.button.dataset.tip = this.dataset.tip; else delete this.button.dataset.tip;', with: '', suite: lo, check: 'faint: a held-off switch says why' },
    // H7: the marks that stand in for the :has() rules over aria-checked (a press restyled the whole
    // list, kit/measure/check-cost.mjs): picks.js's data-hk-picked and data-hk-any-picked, hk-switch's
    // data-hk-off, and the kit.css rules that read them.
    { name: 'picked row untinted', file: css, text: '.hk-row.hk-row[data-hk-picked] { background: var(--accent-soft); }', with: '', suite: 'list', check: 'pick: a picked row is marked' },
    { name: 'picked card edge gone', file: css, text: '.hk-card-list > .hk-card.hk-card[data-hk-picked] { border-color: var(--accent); }', with: '', suite: 'list', check: 'cards: the pick kept from the rows' },
    { name: 'picked cover unringed', file: css, text: '.hk-cover-card.hk-cover-card[data-hk-picked] .hk-cover-picture {', with: '.hk-cover-card.hk-cover-card[data-hk-never] .hk-cover-picture {', suite: 'list', check: 'covers: a picked cover ringed' },
    // H8 (Manhwara's request): a ticked box in full, the others faint while some are ticked.
    { name: 'ticked box goes faint', file: css, text: 'hk-picks :is(.hk-row, .hk-card, .hk-cover-card) .hk-check:is([aria-checked="true"], [aria-checked="mixed"]) { opacity: 1; }', with: 'hk-picks :is(.hk-row, .hk-card, .hk-cover-card) .hk-check:is([data-hk-never]) { opacity: 1; }', suite: 'list', check: 'ticks: a ticked box stays in full with the pointer gone' },
    { name: 'every box lit with one picked', file: css, text: 'hk-picks :is(.hk-row, .hk-card, .hk-cover-card) .hk-check:is([aria-checked="true"], [aria-checked="mixed"]) { opacity: 1; }', with: 'hk-picks :is(.hk-row, .hk-card, .hk-cover-card) .hk-check:is([aria-checked="true"], [aria-checked="mixed"]) { opacity: 1; }\nhk-picks[data-hk-any-picked] :is(.hk-row, .hk-card, .hk-cover-card) .hk-check.hk-check.hk-check { opacity: 1; }', suite: 'list', check: 'ticks: once one is ticked, the other rows\' boxes stay faint' },
    { name: 'tick leaves its row unmarked', file: picks, text: "else if (r.target.matches('.hk-check')) { pickedIn(r.target.closest(items)); lists.add(r.target.closest('hk-picks')); }", with: "else if (r.target.matches('.hk-check')) lists.add(r.target.closest('hk-picks'));", suite: 'list', check: 'pick: a picked row is marked' },
    { name: 'tick not watched', file: picks, text: "attributeFilter: ['aria-expanded', 'aria-checked'] });", with: "attributeFilter: ['aria-expanded'] });", suite: 'list', check: 'pick: a picked row is marked' },
    { name: 'box drawn ticked unmarked', file: picks, text: "for (const b of boxes(n)) { pickedIn(b.closest(items)); lists.add(b.closest('hk-picks')); }", with: "for (const b of boxes(n)) lists.add(b.closest('hk-picks'));", suite: lo, check: 'pick: a row the app writes again with its box ticked stays tinted' },
    { name: 'box gone keeps its mark', file: picks, text: "if (gone.some(n => boxes(n).length)) { pickedIn(r.target.closest(items)); lists.add(r.target.closest('hk-picks')); }", with: '', suite: lo, check: "pick: a picked row's box taken away" },
    { name: 'list mark never kept', file: picks, text: 'for (const l of lists) anyPicked(l);', with: '', suite: 'controls', check: "pick: an app's own row with data-pick is marked picked" },
    { name: 'boxes ticked at the start unmarked', file: picks, text: "for (const b of document.querySelectorAll('.hk-check')) pickedIn(b.closest(items));", with: '', suite: 'controls', check: "pick: a row ticked in the page's HTML is tinted once the page is up" },
    { name: 'switch leaves its row unmarked', file: ctl, text: "offIn(this.row = this.closest('.hk-row'));", with: "this.row = this.closest('.hk-row');", suite: lo, check: 'faint: a switched-off row: the switch alone turns the words faint and back' },
    { name: 'switch gone leaves its row faint', file: ctl, text: 'disconnectedCallback() { offIn(this.row); this.row = null; }', with: 'disconnectedCallback() { this.row = null; }', suite: lo, check: 'faint: the faint follows a switched-off switch, off the row it leaves' },
    // Batch (4), point 2: rows moved by hand.
    { name: 'drag at once', file: ord, text: 'const dragAfter = 4;', with: 'const dragAfter = 1;', suite: ro, check: 'order: a press moved under 4 px' },
    { name: 'drag late', file: ord, text: 'const dragAfter = 4;', with: 'const dragAfter = 9;', suite: ro, check: 'order: past 4 px the row lifts' },
    { name: 'lifted row not raised', file: css, text: liftedRule, with: liftedRule.replace('background: var(--surface-high); ', ''), suite: ro, check: 'order: past 4 px the row lifts' },
    { name: 'lifted row under the rest', file: css, text: liftedRule, with: liftedRule.replace('z-index: 1; ', ''), suite: ro, check: 'order: past 4 px the row lifts' },
    { name: 'lifted row goes sideways', file: ord, text: 'row.style.translate = `0 ${dy}px`;', with: 'row.style.translate = `${dy}px ${dy}px`;', suite: ro, check: 'order: it follows the pointer up and down only' },
    { name: 'makes way early', file: ord, text: yields, with: yields.replace('foot > s.top + s.height / 2', 'foot > s.top'), suite: ro, check: 'order: a row not yet passed' },
    { name: 'makes way late', file: ord, text: yields, with: yields.replace('foot > s.top + s.height / 2', 'foot > s.top + s.height'), suite: ro, check: 'order: a row makes way' },
    { name: 'no glide', file: css, text: 'html.hk-ordering :has(> hk-handle) { transition: translate var(--motion-quick) var(--ease); }', with: '', suite: ro, check: 'order: the others glide' },
    { name: 'row never returns', file: ord, text: "s.row.style.translate = passed ? `0 ${i > from ? -self.height : self.height}px` : '';", with: 'if (passed) s.row.style.translate = `0 ${i > from ? -self.height : self.height}px`;', suite: ro, check: 'order: back above its middle' },
    { name: 'release says nothing', file: ord, text: 'if (to !== from) moveTo(handle, to, true);', with: '', suite: ro, check: 'order: change said once on release' },
    { name: 'release says when nothing moved', file: ord, text: 'if (to === from || to < 0 || to >= rows.length) return;', with: '', suite: ro, check: 'no page errors' },
    { name: 'left lifted', file: ord, text: "row.classList.remove('hk-lifted');", with: '', suite: ro, check: 'order: on release nothing is left lifted' },
    { name: 'drag ends in a menu', file: ord, text: 'if (swallowClick) { e.preventDefault(); e.stopImmediatePropagation(); return; }', with: '', suite: ro, check: 'order: dragged and let go where it began' },
    { name: 'focus not put back', file: ord, text: 'if (grip ? grip.contains(document.activeElement) : !now.button || document.activeElement === now.button) return;', with: 'return;', suite: ro, check: 'order: focus stays on the handle after a drag' },
    { name: 'Esc ignored', file: ord, text: "if (ev.key !== 'Escape' || state !== 'lifted') return;", with: 'return;', suite: ro, check: 'order: Esc puts the row back' },
    { name: 'Esc then pointer moves', file: ord, text: "state = 'put back';", with: "state = 'pressed';", suite: ro, check: 'order: after Esc the pointer moves nothing' },
    { name: 'Esc release opens the menu', file: ord, text: 'swallowClick = true;', with: "swallowClick = state === 'lifted';", suite: ro, check: 'order: after Esc the release opens no menu' },
    { name: 'goes past the first', file: ord, text: 'const dy = Math.max(slots[0].top - self.top, Math.min(last.top + last.height - self.height - self.top, moved));', with: 'const dy = Math.min(last.top + last.height - self.height - self.top, moved);', suite: ro, check: 'order: the row goes no higher' },
    { name: 'grid ← → in a list too', file: ord, text: "if (across === 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;", with: '', suite: ro, check: 'order: ← → in a list move nothing' },
    { name: 'arrows taken by nothing', file: ord, text: "if (key === 'ArrowUp') return from - across;", with: "if (key === 'ArrowUp') return from;", suite: ro, check: 'order: ↑ moves the row up one' },
    { name: 'said at once', file: ord, text: 'saying = setTimeout(() => { voice.textContent = words; }, sayAfter);', with: 'voice.textContent = words;', suite: ro, check: 'order: a run of moves is said once' },
    { name: 'said only by keys', file: ord, text: "if (to !== from) moveTo(handle, to, true);", with: "if (to !== from) { const v = document.querySelector('.hk-order-said'); moveTo(handle, to, true); setTimeout(() => { if (v) v.textContent = ''; clearTimeout(saying); }); }", suite: ro, check: 'order: a drag is said aloud' },
    { name: 'said loudly or not at all', file: ord, text: "voice.setAttribute('aria-live', 'polite');", with: '', suite: ro, check: 'order: said politely' },
    { name: 'between the wrong rows', file: ord, text: '`Moved between ${nameOf(others[to - 1])} and ${nameOf(others[to])}`', with: '`Moved between ${nameOf(others[to])} and ${nameOf(others[to - 1])}`', suite: ro, check: 'order: between two, said' },
    { name: 'menu not greyed at the ends', file: ord, text: 'item.dataset.tip = reasons[m.atEnd];', with: '', suite: ro, check: 'order: on the first row' },
    { name: 'last row\'s reason wrong', file: ord, text: "last: 'Already last'", with: "last: 'Already first'", suite: ro, check: 'order: on the last row' },
    { name: 'to bottom stops short', file: ord, text: "to: (_, n) => n - 1, atEnd: 'last'", with: "to: (_, n) => n - 2, atEnd: 'last'", suite: ro, check: 'order: Move to bottom' },
    { name: 'to top stops short', file: ord, text: "to: () => 0, atEnd: 'first'", with: "to: () => 1, atEnd: 'first'", suite: ro, check: 'order: Move to top' },
    { name: 'the menu for another row', file: ord, text: 'if (button && !isOff(button)) fillMenu(button.parentElement);', with: 'if (button && !isOff(button) && !forHandle) fillMenu(button.parentElement);', suite: ro, check: 'order: on the last row' },
    { name: 'greyed handle drags', file: ord, text: 'if (button) { if (!isOff(button)) pressed(button.parentElement, e); return; }', with: 'if (button) { pressed(button.parentElement, e); return; }', suite: ro, check: 'order: a greyed handle does not drag' },
    { name: 'greyed handle opens the menu', file: ord, text: 'else this.button.dataset.menu = menuId;', with: 'this.button.dataset.menu = menuId;', suite: ro, check: 'order: a handle greyed' },
    { name: 'greyed handle takes keys', file: ord, text: 'const handle = button ? (isOff(button) ? null : button.parentElement)', with: 'const handle = button ? button.parentElement', suite: ro, check: 'order: a greyed handle takes no key' },
    { name: 'greyed handle\'s reason lost', file: ord, text: 'if (this.dataset.tip) this.button.dataset.tip = this.dataset.tip; else delete this.button.dataset.tip;', with: '', suite: ro, check: 'order: a handle greyed' },
    { name: 'hidden row loses its place', file: ord, text: 'keys.indexOf(handleIn(others[to]).value)', with: 'to', suite: ro, check: 'order: a row moved past a hidden one' },
    { name: 'moves across groups', file: ord, text: "const rowsBeside = handle => [...rowOf(handle).parentElement.children].filter(handleIn);", with: "const rowsBeside = handle => [...handle.closest('hk-picks, .hk-list').querySelectorAll('.hk-row')].filter(handleIn);", suite: ro, check: 'order: the last row of a group' },
    { name: 'list does not scroll', file: ord, text: 'scroller.scrollTop = before + way * Math.max(1, Math.round(speed * seconds));', with: '', suite: ro, check: 'order: within 20 of its edge' },
    { name: 'edge too deep', file: ord, text: 'const edge = 20;', with: 'const edge = 48;', suite: ro, check: 'order: more than 20 from the edge' },
    { name: 'scroll not followed', file: ord, text: 'const moved = y - startY + scroller.scrollTop - startScroll;', with: 'const moved = y - startY;', suite: ro, check: 'order: the row stays under the pointer' },
    { name: 'handle not faint', file: css, text: handleRule, with: handleRule.replace(' color: var(--text-faint);', ''), suite: ro, check: 'order: the handle faint at rest' },
    { name: 'handle too wide', file: css, text: handleRule, with: handleRule.replace('width: 24px', 'width: 32px'), suite: ro, check: 'order: the handle in a room of 24' },
    { name: 'handle apart from its title', file: css, text: ':is(.hk-list-head, .hk-row) > :is(hk-handle:not([grip="row"]), .hk-order-room) + * { margin-left: calc(var(--space-2) - var(--hk-gap)); }', with: '', suite: ro, check: 'order: 8 from the handle' },
    { name: 'head row keeps no room', file: recipe, text: `\${handled(o) && isRows(kind) ? '<span class="hk-order-room"></span>' : ''}`, with: '', suite: ro, check: 'order: the head row keeps the room' },
    { name: 'handle unnamed', file: ord, text: "this.button.setAttribute('aria-label', `Move ${this.getAttribute('name') ?? ''}`.trim());", with: '', suite: ro, check: 'order: the handle named for its row' },
    { name: 'Shift ignored on a handle', file: ord, text: 'const handle = button ? (isOff(button) ? null : button.parentElement)', with: 'const handle = button ? (isOff(button) || e.shiftKey ? null : button.parentElement)', suite: ro, check: 'order: Shift+↓ on the handle moves it too' },
    // No handle (grip="row"): the row, or its .hk-grip, pressed.
    { name: 'bare row not pressed', file: ord, text: 'if (bare) pressed(bare, e);', with: '', suite: ro, check: 'order, no handle: past 4 px the row pressed lifts' },
    { name: 'a finger drags a bare row', file: ord, text: "const bare = e.pointerType !== 'touch' && bareAt(e.target);", with: 'const bare = bareAt(e.target);', suite: ro, check: 'order, no handle: a finger dragged' },
    { name: 'bare row moves without Shift', file: ord, text: ': e.shiftKey ? bareAt(e.target) : null;', with: ': bareAt(e.target);', suite: ro, check: 'order, no handle: ↑ alone moves nothing' },
    { name: 'bare row takes no keys', file: ord, text: ': e.shiftKey ? bareAt(e.target) : null;', with: ': null;', suite: ro, check: 'order, no handle: Shift+↑ moves the row up one' },
    { name: '.hk-grip ignored', file: ord, text: "const gripOf = row => row.querySelector(':scope > .hk-grip') ?? row;", with: 'const gripOf = row => row;', suite: ro, check: 'order, no handle: a press outside the .hk-grip' },
    { name: 'a tick box drags its row', file: ord, text: '[contenteditable]:not([contenteditable="false"]), .hk-check, hk-handle', with: '[contenteditable]:not([contenteditable="false"]), hk-handle', suite: ro, check: 'order, no handle: a press on a tick box' },
    { name: 'greyed bare row moves', file: ord, text: "return isBare(h) && !h.hasAttribute('disabled') && gripOf(el)", with: 'return isBare(h) && gripOf(el)', suite: ro, check: 'order, no handle: greyed, the row does not lift' },
    { name: 'focus back on the tick box', file: ord, text: 'all.find(el => !el.closest(ownPress)) ?? all[0]', with: 'all[0]', suite: ro, check: 'order, no handle: Shift+↓ moves it back down' },
    { name: 'focus not back in the grip', file: ord, text: 'const target = grip ? all.find(el => !el.closest(ownPress)) ?? all[0] : now.button;', with: 'const target = grip ? null : now.button;', suite: ro, check: 'order, no handle: focus back in the row moved' },
    { name: "a link's own drag in a bare row", file: ord, text: 'function noNative(ev) { ev.preventDefault(); }', with: 'function noNative() {}', suite: ro, check: "order, no handle: while pressed, a link's own drag is stopped" },
    { name: 'only a list row moves', file: ord, text: 'const rowOf = handle => handle.parentElement;', with: "const rowOf = handle => handle.closest('.hk-row');", suite: ro, check: "order, no handle: a card of the app's lifts" },
    { name: 'bare handle takes room', file: css, text: 'hk-handle[grip="row"] { display: none; }', with: '', suite: ro, check: 'order, no handle: nothing drawn and no column kept' },
    { name: 'bare row selects text', file: css, text: ':has(> hk-handle[grip="row"]):not(:has(> .hk-grip)), :has(> hk-handle[grip="row"]) > .hk-grip { user-select: none; }', with: '', suite: ro, check: 'order, no handle: the row pressed selects no text' },
    { name: 'a whole card unselectable', file: css, text: ':has(> hk-handle[grip="row"]):not(:has(> .hk-grip)), :has(> hk-handle[grip="row"]) > .hk-grip { user-select: none; }', with: ':has(> hk-handle[grip="row"]) { user-select: none; }', suite: ro, check: 'order, no handle: its .hk-grip selects no text' },
    { name: "bare handle at the row's start", file: recipe, text: '${tick}${handle}${opensHere', with: '${tick}${handle}${bare}${opensHere', suite: ro, check: 'order, no handle: nothing drawn and no column kept' },
    { name: 'handle column kept with no handle', file: recipe, text: "const lead = tick + (handled(o) ? '24px '", with: "const lead = tick + (o.order === 'on' ? '24px '", suite: ro, check: 'order, no handle: nothing drawn and no column kept' },
    // Batch (4), point 3: the pick menu.
    { name: 'pick sign 16', file: css, text: '.hk-pick-menu .hk-icon { width: 14px; height: 14px; }', with: '', suite: pm, check: 'pick menu: the ⌄ 14 in a room 16' },
    { name: 'pick sign an opener\'s', file: css, text: '[aria-haspopup]:not(.hk-chip, .hk-sort-menu, .hk-pick-menu, .hk-status-pill, .hk-icon-button)', with: '[aria-haspopup]:not(.hk-chip, .hk-sort-menu, .hk-status-pill, .hk-icon-button)', suite: pm, check: 'pick menu: the ⌄ 14 in a room 16' },
    { name: 'pick room too wide', file: css, text: 'width: 16px; height: 40px;', with: 'width: 20px; height: 40px;', suite: pm, check: 'pick menu: the ⌄ 14 in a room 16' },
    { name: 'pick sign at the start', file: css, text: 'grid-area: 1 / 1; justify-self: end; display: inline-grid;', with: 'grid-area: 1 / 1; display: inline-grid;', suite: pm, check: 'pick menu: the ⌄ straight after the box' },
    { name: 'head box pushed along', file: css, text: '.hk-list-head:has(> .hk-pick-menu) > .hk-check { grid-area: 1 / 1; }', with: '', suite: pm, check: 'pick menu: the ⌄ straight after the box' },
    { name: 'rows keep 20', file: recipe, text: "(o['pick-menu'] === 'on' ? '36px ' : '20px ')", with: "'20px '", suite: pm, check: 'pick menu: the rows\' box column 36' },
    { name: 'name off the titles', file: css, text: ':is(.hk-list-head, .hk-row) > :is(.hk-check, .hk-pick-menu) + * {', with: ':is(.hk-list-head, .hk-row) > .hk-check + * {', suite: pm, check: 'pick menu: gap=24' },
    { name: 'name off the covers', file: css, text: '.hk-list-head > :is(.hk-check, .hk-pick-menu) + * {', with: '.hk-list-head > .hk-check + * {', suite: pm, check: 'pick menu: picture=cover' },
    { name: 'pick sign faint', file: css, text: 'border-radius: var(--radius-small); background: none; color: var(--text-muted); cursor: pointer;', with: 'border-radius: var(--radius-small); background: none; color: var(--text-faint); cursor: pointer;', suite: pm, check: 'pick menu: the ⌄ grey at rest' },
    { name: 'pick sign dim under the pointer', file: css, text: '.hk-pick-menu:not([aria-disabled="true"]):is(:hover, [aria-expanded="true"]) { color: var(--text); }', with: '', suite: pm, check: 'pick menu: the ⌄ in full under the pointer' },
    { name: 'pick sign undrawn', file: picks, text: "if (!b.innerHTML.trim()) b.innerHTML = iconSvg('opens-here');", with: '', suite: pm, check: 'pick menu: the ⌄ drawn and named' },
    { name: 'pick sign unnamed', file: picks, text: "if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', 'Ways to pick');", with: '', suite: pm, check: 'pick menu: the ⌄ drawn and named' },
    { name: 'pick sign never greyed', file: picks, text: 'greyed(b, keys.length === 0);', with: '', suite: pm, check: 'pick menu: with no row to pick the ⌄ greyed' },
    { name: 'pick reason stays', file: picks, text: "else if (!none && 'hkTipOwn' in b.dataset) { delete b.dataset.tip; delete b.dataset.hkTipOwn; }", with: '', suite: pm, check: 'pick menu: rows back' },
    { name: 'ways after the rules', file: picks, text: "menu.insertAdjacentHTML('afterbegin', ways", with: "menu.insertAdjacentHTML('beforeend', ways", suite: pm, check: 'pick menu: All, None, Invert, a line' },
    { name: 'line never', file: picks, text: 'if (rules && !line)', with: 'if (false)', suite: pm, check: 'pick menu: All, None, Invert, a line' },
    { name: 'line always', file: picks, text: 'if (rules && !line)', with: 'if (!line)', suite: pm, check: 'pick menu: no line without the app\'s rules' },
    { name: 'line stays', file: picks, text: 'else if (!rules && line) line.remove();', with: '', suite: pm, check: 'pick menu: the line goes with the last rule' },
    { name: 'ways not the menu\'s', file: picks, text: '    menu.sync?.();', with: '', suite: pm, check: 'pick menu: its items, the kit\'s' },
    { name: 'All picks none', file: picks, text: "act: l => l.pickAll(),", with: "act: l => l.pickNone(),", suite: pm, check: 'pick menu: All picks every row shown' },
    { name: 'All never greyed', file: picks, text: 'idle: l => l.keys.every(k => l.picked.has(k))', with: 'idle: () => false', suite: pm, check: 'pick menu: All greyed with every row picked' },
    { name: 'None never greyed', file: picks, text: 'idle: l => l.value.length === 0', with: 'idle: () => false', suite: pm, check: 'pick menu: None greyed with nothing picked' },
    { name: 'None\'s reason wrong', file: picks, text: "why: 'No row is picked'", with: "why: 'Every row is picked'", suite: pm, check: 'pick menu: None greyed with nothing picked' },
    { name: 'ways stay greyed', file: picks, text: 'else { b.removeAttribute(\'aria-disabled\'); delete b.dataset.tip; } };', with: 'else {} };', suite: pm, check: 'pick menu: All greyed with every row picked' },
    { name: 'Invert picks all', file: picks, text: 'pickInvert() { this.set(this.keys.filter(k => !this.picked.has(k))); }', with: 'pickInvert() { this.set(this.keys); }', suite: pm, check: 'pick menu: Invert picks the others alone' },
    { name: 'rule adds', file: picks, text: 'else pickingIn.set(pickingIn.keysOf(item.dataset.rule));', with: 'else pickingIn.set([...pickingIn.value, ...pickingIn.keysOf(item.dataset.rule)]);', suite: pm, check: 'pick menu: a rule picks the rows that fit it' },
    { name: 'rule reaches hidden rows', file: picks, text: 'keysOf(rule) { return this.rows().filter(', with: "keysOf(rule) { return [...this.querySelectorAll('[data-pick]')].filter(", suite: pm, check: 'pick menu: a rule no row shown fits greyed' },
    { name: 'rule never greyed', file: picks, text: "set(b, !list.keysOf(b.dataset.rule).length && (b.dataset.none || 'No row shown is one'));", with: 'set(b, false);', suite: pm, check: 'pick menu: a rule no row shown fits greyed' },
    { name: 'rule\'s reason the kit\'s', file: picks, text: '(b.dataset.none || ', with: "('' || ", suite: pm, check: 'pick menu: a rule no row shown fits greyed' },
    { name: 'rule without a reason', file: picks, text: "|| 'No row shown is one')", with: "|| '')", suite: pm, check: 'pick menu: without the app\'s reason, the kit\'s' },
    { name: 'switch off the heading\'s middle', file: css, text: '.hk-list-title { grid-area: 1 / 1; align-self: center; }', with: '.hk-list-title { grid-area: 1 / 1; }', suite: 'configurator', check: 'list: views=on changes' },
    { name: 'needs line at its top', file: 'kit/kit.html', text: '.kc-side .kc-needs { display: flex; align-items: center;', with: '.kc-side .kc-needs { display: flex; align-items: flex-start;', suite: 'configurator', check: "alignment on kit.html: every part's page" },
    // The waits: one that runs out with nothing reading its answer, and kit.html never saying a page with no stage is whole.
    { name: 'a wait nothing reads runs out', file: shared, text: 'export async function finish() {', with: "export async function finish() { await until('false', 200);", suite: pm, check: 'no wait ran out' },
    { name: 'waiting said as agreed', file: 'kit/web/options.js', text: "says: `Not built: waiting until ${when}.`", with: "says: 'Not built yet: built when a project needs it.'", suite: 'configurator', check: 'waiting: the tile under Not built yet' },
    { name: 'waiting as agreed', file: 'kit/web/options.js', text: "const waiting = wants => ({ state: 'waiting',", with: "const waiting = wants => ({ state: 'agreed',", suite: 'catalogue', check: 'state: what is not built' },
    { name: 'one waits no more', file: 'kit/web/options.js', text: "group: 'State', onoff: true, default: 'off', ...waiting() },", with: "group: 'State', onoff: true, default: 'off', ...agreed() },", suite: 'catalogue', check: 'state: the six' },
    { name: 'agreed with a round', file: 'kit/web/options.js', text: "const agreed = () => ({ state: 'agreed' });", with: "const agreed = () => ({ state: 'agreed', round: '4' });", suite: 'catalogue', check: 'state: what is not built' },
    { name: 'a part\'s id twice', file: 'kit/web/options.js', text: "{ id: 'back', name: 'Back and reload', group: 'moving',", with: "{ id: 'tabs', name: 'Back and reload', group: 'moving',", suite: 'catalogue', check: 'ids: every part\'s id and name its own' },
    { name: 'a part\'s name twice', file: 'kit/web/options.js', text: "{ id: 'back', name: 'Back and reload', group: 'moving',", with: "{ id: 'back', name: 'Upright tabs', group: 'moving',", suite: 'catalogue', check: 'ids: every part\'s id and name its own' },
    { name: 'agreed said as a round', file: 'kit/web/options.js', text: "const when = 'a project needs it';", with: "const when = 'round 6 builds it';", suite: 'configurator', check: 'waiting: the tile under Not built yet' },
    { name: 'a page with no stage never whole', file: 'kit/configurator/app.js', text: "if (part.state !== 'built') { shown(); return; }", with: "if (part.state !== 'built') { for (const b of [...page.children]) if (b !== next) b.remove(); next.className = 'kc-shown'; coming = null; return; }", suite: 'configurator', check: 'no wait ran out' },
    // The settle: an eased value read before its transition is over, and a page whose history never comes to rest.
    { name: 'an eased value read at rest alone', file: 'kit/web/test/waits.mjs', text: 'const eased = () => settled(noEasing);', with: 'const eased = () => settled();', suite: lo, check: 'sub-rows: the toggle opens the row' },
    // The layers suite's waits: a Back never answered, a menu's place read while it comes in. No fault
    // for a Back left uncounted: the suite passes without the count, the browser's answers to its
    // commands taking longer than the popstate; one counted and never answered shows the count is read.
    { name: 'a Back never answered', file: 'kit/web/test/waits.mjs', text: "addEventListener('popstate', () => { answered++; }, true);", with: '', suite: 'layers', check: 'no wait ran out' },
    { name: 'an eased place read at rest alone', file: 'kit/web/test/waits.mjs', text: 'const eased = () => settled(noEasing);', with: 'const eased = () => settled();', suite: 'layers', check: 'row: a right-click opens its menu at the pointer' },
    // A list in a layer (H5, item 20 step 2; the walk-through's item 4, the owner's (a)): the page
    // list's parts in it, its heading line, groups, ends, foot and empty line; the panel's ground.
    { name: 'layer rows unlined', file: css, text: 'border-top: 1px solid var(--hairline); border-radius: var(--radius-small);', with: 'border-top: 0; border-radius: var(--radius-small);', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer two lines 66', file: css, text: '.hk-in-layer .hk-row:has(> .hk-row-main > .hk-row-text > :nth-child(3)) { min-height: 78px; }', with: '', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer rows by the screen\'s row height', file: css, text: '--hk-row-height: 66px; display: flex;', with: 'display: flex;', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer cover radius 8', file: css, text: '.hk-in-layer .hk-row-text > :not(:first-child) {', with: '.hk-in-layer .hk-picture { border-radius: var(--radius-small); } .hk-in-layer .hk-row-text > :not(:first-child) {', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer grey lines faint', file: css, text: '.hk-in-layer .hk-row-text > :not(:first-child) { font-size: var(--type-small); color: var(--text-muted); }', with: '.hk-in-layer .hk-row-text > :not(:first-child) { font-size: var(--type-small); color: var(--text-faint); }', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer row end at the edge', file: css, text: 'min-height: var(--hk-row-height); padding: 0 var(--space-2) 0 var(--space-3);', with: 'min-height: var(--hk-row-height); padding: 0 0 0 var(--space-3);', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer row start 8 in', file: css, text: 'min-height: var(--hk-row-height); padding: 0 var(--space-2) 0 var(--space-3);', with: 'min-height: var(--hk-row-height); padding: 0 var(--space-2);', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer status no column', file: css, text: '.hk-in-layer .hk-row-end:has(> hk-status) { width: 132px; }', with: '', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer heading 14 px', file: css, text: 'margin: 0; font-weight: var(--weight-strong); font-size: var(--type-heading); }', with: 'margin: 0; font-weight: var(--weight-strong); font-size: var(--type-body); }', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer count at the end', file: css, text: '.hk-in-layer > .hk-list-title > :first-child { flex: none;', with: '.hk-in-layer > .hk-list-title > :first-child { flex: 1;', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer count 12 after', file: css, text: '.hk-in-layer > .hk-list-title { align-items: baseline; gap: var(--space-2);', with: '.hk-in-layer > .hk-list-title { align-items: baseline; gap: var(--space-3);', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer count 13 faint', file: css, text: '.hk-in-layer > .hk-list-title > .hk-list-count { font-size: var(--type-heading); color: var(--text-muted); }', with: '.hk-in-layer > .hk-list-title > .hk-list-count { font-size: var(--type-secondary); color: var(--text-faint); }', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer hover letter sinks', file: css, text: 'width: 38px; height: 38px; border-radius: 50%; background: var(--hk-raised-ground, var(--surface-high));', with: 'width: 38px; height: 38px; border-radius: 50%; background: var(--surface-high);', suite: lo, check: 'list in a layer: on the row under the pointer' },
    { name: 'layer hover button sinks', file: css, text: '    background: var(--hk-raised-ground, var(--surface-high)); color: var(--text); font-size: var(--type-body); white-space: nowrap;', with: '    background: var(--surface-high); color: var(--text); font-size: var(--type-body); white-space: nowrap;', suite: lo, check: 'list in a layer: on the row under the pointer' },
    { name: 'layer raised at rest', file: css, text: '    --hk-row-height: 66px; display: flex;', with: '    --hk-raised-ground: var(--surface-variant); --hk-row-height: 66px; display: flex;', suite: lo, check: 'list in a layer: on the row under the pointer' },
    { name: 'layer raised none', file: css, text: '    --hk-raised-ground: var(--surface-variant); --hk-raised-hover:', with: '    --hk-raised-hover:', suite: lo, check: 'list in a layer: on the row under the pointer' },
    { name: 'layer raised button no hover', file: css, text: '.hk-button:not(:disabled, [aria-disabled="true"]):hover { background: var(--hk-raised-hover, var(--surface-variant)); }', with: '.hk-button:not(:disabled, [aria-disabled="true"]):hover { background: var(--surface-variant); }', suite: lo, check: 'list in a layer: on the row under the pointer' },
    { name: 'layer panel on the menus\' ground', file: css, text: '.hk-popover[popover]:has(> .hk-list.hk-in-layer) { background: var(--surface); }', with: '', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'every panel on the dialogs\' ground', file: css, text: '.hk-popover[popover]:has(> .hk-list.hk-in-layer) { background: var(--surface); }', with: '.hk-popover[popover] { background: var(--surface); }', suite: lo, check: 'list in a layer: rows 66' },
    { name: 'layer rows the menu\'s shade', file: css, text: '.hk-in-layer .hk-row:is(:hover, [aria-selected="true"]) { background: var(--surface-high);', with: '.hk-in-layer .hk-row:is(:hover, [aria-selected="true"]) { background: var(--hover);', suite: lo, check: 'list in a layer: under the pointer' },
    { name: 'layer group line 30', file: css, text: '.hk-in-layer .hk-group-head { display: flex; align-items: center; justify-content: space-between; height: 44px;', with: '.hk-in-layer .hk-group-head { display: flex; align-items: center; justify-content: space-between; height: 30px;', suite: lo, check: 'list in a layer: groups 12 apart' },
    { name: 'layer group heading faint', file: css, text: '.hk-in-layer .hk-group-head > :first-child { margin: 0; font-size: var(--type-body); font-weight: var(--weight-strong); color: var(--text); }', with: '.hk-in-layer .hk-group-head > :first-child { margin: 0; font-size: var(--type-body); font-weight: var(--weight-strong); color: var(--text-faint); }', suite: lo, check: 'list in a layer: groups 12 apart' },
    { name: 'layer group heading 12 px', file: css, text: '.hk-in-layer .hk-group-head > :first-child { margin: 0; font-size: var(--type-body);', with: '.hk-in-layer .hk-group-head > :first-child { margin: 0; font-size: var(--type-small);', suite: lo, check: 'list in a layer: groups 12 apart' },
    { name: 'layer groups 4 apart', file: css, text: '.hk-in-layer .hk-group + .hk-group { margin-top: var(--space-3); }', with: '.hk-in-layer .hk-group + .hk-group { margin-top: var(--space-1); }', suite: lo, check: 'list in a layer: groups 12 apart' },
    { name: 'layer group heading off the rows\' inset', file: css, text: 'height: 44px; gap: var(--space-3); padding: 0 var(--space-1) 0 var(--space-3); }', with: 'height: 44px; gap: var(--space-3); padding: 0 var(--space-1) 0 var(--space-2); }', suite: lo, check: 'list in a layer: groups 12 apart' },
    { name: 'layer group action 8 from the end', file: css, text: 'height: 44px; gap: var(--space-3); padding: 0 var(--space-1) 0 var(--space-3); }', with: 'height: 44px; gap: var(--space-3); padding: 0 var(--space-2) 0 var(--space-3); }', suite: lo, check: 'list in a layer: groups 12 apart' },
    { name: 'layer group See all in its foot form', file: recipe, text: `'<a class="hk-see-all" href="#earlier">`, with: `'<a class="hk-see-all hk-in-foot" href="#earlier">`, suite: lo, check: 'list in a layer: groups 12 apart' },
    { name: 'layer group Mark read at its own size', file: recipe, text: `'<button class="hk-button quiet hk-on-heading" data-mark="today">`, with: `'<button class="hk-button quiet" data-mark="today">`, suite: lo, check: 'list in a layer: groups 12 apart' },
    { name: 'heading-line quiet button dead', file: css, text: '.hk-button.quiet.hk-on-heading { height: var(--control-small); }', with: '', suite: lo, check: 'list in a layer: groups 12 apart' },
    { name: 'layer group action no ground', file: css, text: '.hk-button.quiet.hk-on-heading:not(:disabled, [aria-disabled="true"]):hover { background: var(--hairline-strong); color: var(--text); }', with: '', suite: lo, check: 'list in a layer: a group\'s action' },
    { name: 'layer foot inside the inset', file: css, text: 'margin: 6px calc(-1 * var(--hk-layer-inset)) calc(-1 * var(--hk-layer-inset));', with: 'margin: 6px 0 0;', suite: lo, check: 'list in a layer: its foot' },
    { name: 'layer foot no hairline', file: css, text: 'calc(-1 * var(--hk-layer-inset)); border-top: 1px solid var(--hairline); }', with: 'calc(-1 * var(--hk-layer-inset)); }', suite: lo, check: 'list in a layer: its foot' },
    { name: 'layer foot See all in the accent', file: css, text: '.hk-list-foot > a:not(.hk-see-all) {', with: '.hk-list-foot > a {', suite: lo, check: 'list in a layer: its foot' },
    { name: 'layer foot link 32', file: css, text: 'gap: var(--space-1); height: 40px;', with: 'gap: var(--space-1);', suite: lo, check: 'list in a layer: its foot' },
    { name: 'layer foot See all at a shelf\'s size', file: recipe, text: `'<a class="hk-see-all hk-in-foot" href="#library">`, with: `'<a class="hk-see-all" href="#library">`, suite: lo, check: 'list in a layer: its foot' },
    { name: 'foot See all dead', file: css, text: '.hk-see-all.hk-in-foot { display: flex; justify-content: center; height: 40px; padding: 0; border-radius: 0; font-size: var(--type-secondary); font-weight: var(--weight-strong); }', with: '', suite: lo, check: 'list in a layer: its foot' },
    { name: 'foot See all 32', file: css, text: '.hk-see-all.hk-in-foot { display: flex; justify-content: center; height: 40px;', with: '.hk-see-all.hk-in-foot { display: flex; justify-content: center;', suite: lo, check: 'list in a layer: its foot' },
    { name: 'layer foot setting at its own size', file: recipe, text: `'<div class="hk-setting-row hk-in-foot"><span class="hk-setting-label">Only series`, with: `'<div class="hk-setting-row"><span class="hk-setting-label">Only series`, suite: lo, check: 'list in a layer: its foot' },
    { name: 'foot setting dead', file: css, text: '.hk-setting-row.hk-in-foot { min-height: 0; padding: 12px 16px 8px; font-size: var(--type-secondary); color: var(--text-muted); }', with: '', suite: lo, check: 'list in a layer: its foot' },
    { name: 'layer foot count in the accent', file: css, text: '.hk-list-foot > a:not(.hk-see-all) > span:first-child { color: var(--text-muted); }', with: '', suite: lo, check: 'list in a layer: its foot' },
    { name: 'layer foot setting no hairline', file: css, text: '.hk-setting-row.hk-in-foot:not(:first-child) { border-top: 1px solid var(--hairline); }', with: '', suite: lo, check: 'list in a layer: its foot' },
    { name: 'layer foot setting 14 px', file: css, text: 'padding: 12px 16px 8px; font-size: var(--type-secondary); color: var(--text-muted); }', with: 'padding: 12px 16px 8px; color: var(--text-muted); }', suite: lo, check: 'list in a layer: its foot' },
    { name: 'layer empty muted', file: css, text: '.hk-empty.hk-in-layer > p { color: var(--text-faint); }', with: '', suite: lo, check: 'list in a layer: with nothing' },
    { name: 'layer empty at its own size', file: recipe, text: `'<div class="hk-empty hk-in-layer"><p>Nothing updated lately`, with: `'<div class="hk-empty"><p>Nothing updated lately`, suite: lo, check: 'list in a layer: with nothing' },
    { name: 'layer empty form dead', file: css, text: '.hk-empty.hk-in-layer { padding: 22px var(--space-2) 26px; }', with: '', suite: lo, check: 'list in a layer: with nothing' },
    { name: 'group empty at its own size', file: 'kit/web/test/fixture.html', text: '`<div class="hk-empty small"><p>${empty}</p></div>`', with: '`<div class="hk-empty"><p>${empty}</p></div>`', suite: 'list', check: 'groups: a group with nothing to pick' },
    { name: 'small empty dead', file: css, text: '.hk-empty.small { padding-block: var(--space-5); }', with: '', suite: 'list', check: 'groups: a group with nothing to pick' },
    // The list suite's waits: a tick box's opacity read while it eases, and a wait of its own, its answer read by nothing, running out.
    { name: 'an eased opacity read at rest alone', file: 'kit/web/test/waits.mjs', text: 'const eased = () => settled(noEasing);', with: 'const eased = () => settled();', suite: 'list', check: 'ticks: hovering a row shows its box in full' },
    { name: 'a wait of the list suite runs out', file: inTests('list'), text: 'await setTop(300); await until(noGlide);', with: "await setTop(300); await until('false', 200);", suite: 'list', check: 'no wait ran out' },
    // The reorder suite's waits: the handle's colour read while it eases, and its wait for a move said aloud running out.
    { name: 'an eased colour read at rest alone', file: 'kit/web/test/waits.mjs', text: 'const eased = () => settled(noEasing);', with: 'const eased = () => settled();', suite: ro, check: 'order: the handle in full under the pointer' },
    { name: 'a wait of the reorder suite runs out', file: inTests(ro), text: "const spoken = () => until(`!!document.querySelector('.hk-order-said')?.textContent`);", with: "const spoken = () => until('false', 200);", suite: ro, check: 'no wait ran out' },
    // The controls suite's waits: a pill's ground read while it eases, and a wait of its own, its answer read by nothing, running out.
    { name: 'an eased ground read at rest alone', file: 'kit/web/test/waits.mjs', text: 'const eased = () => settled(noEasing);', with: 'const eased = () => settled();', suite: 'controls', check: 'pills: the chosen one grey' },
    { name: 'a wait of the controls suite runs out', file: inTests('controls'), text: "await p.mouse('mouseMoved', at.x, at.y, 'none'); await eased(); const l = await answerLook(sel);", with: "await p.mouse('mouseMoved', at.x, at.y, 'none'); await until('false', 200); const l = await answerLook(sel);", suite: 'controls', check: 'no wait ran out' },
    // The configurator suite's wait for its stage's own transitions: the moving box read on its way. A wait
    // of its own running out is "a page with no stage never whole", above.
    { name: 'a place eased on the stage read at rest alone', file: inTests('configurator'), text: 'const stageEased = async () => { await p.drawn(); await until(`document', with: 'const stageEased = async () => { await p.drawn(); await until(`true || document', suite: 'configurator', check: 'motion stage: the box moves' },
    // The elements' types (elements.d.ts) against what each element observes (H8, hk-number's icon).
    { name: 'an observed attribute untyped', file: 'kit/web/elements.d.ts', text: 'required?: boolean; icon?: string };', with: 'required?: boolean };', suite: 'types', check: 'hk-number: every attribute' },
    { name: 'an untyped element unread', file: 'kit/web/elements.d.ts', text: "'hk-icon': { name: string };", with: '', suite: 'types', check: 'hk-icon: every attribute' },
    { name: 'an attribute read untyped', file: 'kit/web/elements.d.ts', text: "{ page?: boolean | ''; for?: string; 'no-arrows'?: boolean | '';", with: "{ page?: boolean | ''; for?: string;", suite: 'types', check: 'hk-scrollbar: every attribute it reads' },
    { name: 'an attribute named as a method', file: bars, text: '    press(e) {', with: '    page(e) {', suite: 'types', check: "hk-scrollbar: no attribute has a method's name" },
    { name: 'an element with no attributes entry', file: 'kit/web/elements.d.ts', text: "'hk-order-arrows': {};", with: '', suite: 'types', check: 'hk-order-arrows: in HTMLElementTagNameMap and HkAttributes' },
    { name: 'an element out of the tag map', file: 'kit/web/elements.d.ts', text: "'hk-icon': HkIconElement; 'hk-more': HkMoreElement;", with: "'hk-icon': HkIconElement;", suite: 'types', check: 'hk-more: in HTMLElementTagNameMap and HkAttributes' },
    { name: 'a reset default untyped', file: 'kit/web/elements.d.ts', text: "'hk-color': { value?: string; label?: string; default?: string };", with: "'hk-color': { value?: string; label?: string };", suite: 'types', check: 'hk-color: answers the reset arrow' },
    // The closing-layout check (tools/closing-layout.mjs): what it reads as a layer open, what it lets
    // through, and the command a project's check step runs.
    { name: 'display held no more', file: cl, text: ": subject ? properties.filter(p => p !== 'display') : [];", with: ': subject ? properties : [];', suite: 'closing-layout', check: 'display alone while open' },
    { name: "an ancestor's open state not read", file: cl, text: 'const wrong = ancestor ? properties : subject', with: 'const wrong = subject', suite: 'closing-layout', check: 'an ancestor open' },
    { name: ':not() read as open', file: cl, text: '/^:(not|has)\\(/i', with: '/^:(has)\\(/i', suite: 'closing-layout', check: 'the closed state: :not()' },
    { name: ':has() read as open', file: cl, text: '/^:(not|has)\\(/i', with: '/^:(not)\\(/i', suite: 'closing-layout', check: 'elsewhere: :has()' },
    { name: "every [open] a dialog's", file: cl, text: 'return dialog && /', with: 'return /', suite: 'closing-layout', check: "[open] not a dialog's" },
    { name: 'a dialog by its class missed', file: cl, text: '|[.#][\\w-]*dialog/i', with: '/i', suite: 'closing-layout', check: "a dialog's [open]: a class" },
    { name: ':open missed', file: cl, text: '|:open(?![\\w-])/i', with: '/i', suite: 'closing-layout', check: "a dialog's [open]: :open on an id" },
    { name: ':modal missed', file: cl, text: '|:modal(?![\\w-])/i', with: '/i', suite: 'closing-layout', check: ':modal' },
    { name: '@starting-style read', file: cl, text: 'const grouping = /^@(media|', with: 'const grouping = /^@(starting-style|media|', suite: 'closing-layout', check: '@starting-style' },
    { name: 'comments read', file: cl, text: 'const t = blankComments(css)', with: 'const t = css', suite: 'closing-layout', check: 'the line' },
    { name: "the line at the prelude's whitespace", file: cl, text: 'start = i + prelude.length - prelude.trimStart().length', with: 'start = i', suite: 'closing-layout', check: "Manhwara's bell: said on line 3" },
    { name: '@media not read', file: cl, text: 'const grouping = /^@(media|', with: 'const grouping = /^@(', suite: 'closing-layout', check: 'in @media' },
    { name: '& not its parent', file: cl, text: "s.replaceAll('&', p)", with: "s.replaceAll('&', '')", suite: 'closing-layout', check: 'nested rules: &' },
    { name: 'a nested rule not under its parent', file: cl, text: ': `${p} ${s}`', with: ': s', suite: 'closing-layout', check: 'nested rules: no &' },
    { name: "an @media in a rule not the rule's", file: cl, text: 'if (declared) rule(parents, start, inner); else block(...inner, parents);', with: 'block(...inner, parents);', suite: 'closing-layout', check: 'nested rules: @media in a rule' },
    { name: 'house-kit read', file: cl, text: "'dist', 'build', 'house-kit', ", with: "'dist', 'build', ", suite: 'closing-layout', check: 'the command: a folder' },
    { name: 'a fault ends well', file: cl, text: 'process.exit(wrong ? 1 : 0);', with: 'process.exit(0);', suite: 'closing-layout', check: 'the command: exit 1' },
    // Times in words (time.js, H9 part 4), no browser.
    { name: 'no just now', file: 'kit/web/time.js', text: "if (minutes < 1) return 'just now';", with: "if (false) return 'just now';", suite: 'time', check: 'ago: under a minute' },
    { name: 'a time ahead in minutes', file: 'kit/web/time.js', text: 'if (minutes < 1) return', with: 'if (minutes === 0) return', suite: 'time', check: 'ago: under a minute' },
    { name: '60 min ago', file: 'kit/web/time.js', text: 'if (minutes < 60) return', with: 'if (minutes <= 60) return', suite: 'time', check: 'ago: hours under a day' },
    { name: 'yesterday from midnight', file: 'kit/web/time.js', text: 'if (minutes < 1440) return', with: 'if (minutes < 1440 && !calendarDays(at, now)) return', suite: 'time', check: 'ago: hours under a day' },
    { name: 'days by 24 hours', file: 'kit/web/time.js', text: 'const days = calendarDays(at, now);', with: 'const days = Math.floor(minutes / 1440);', suite: 'time', check: 'ago: days by the calendar' },
    { name: 'days not rounded', file: 'kit/web/time.js', text: 'return Math.round((midnight(now)', with: 'return Math.floor((midnight(now)', suite: 'time', check: 'ago: across a day of 23 hours' },
    { name: 'days without end', file: 'kit/web/time.js', text: 'return days < 7 ?', with: 'return days ?', suite: 'time', check: 'ago: from 7 days on the date' },
    { name: 'the year by the clock', file: 'kit/web/time.js', text: ': dateLabel(at, now);', with: ': dateLabel(at);', suite: 'time', check: 'ago: from 7 days on the date' },
    { name: 'the year always', file: 'kit/web/time.js', text: '? thisYear : otherYear)', with: '? otherYear : otherYear)', suite: 'time', check: 'date: the year only' },
    { name: 'the year never', file: 'kit/web/time.js', text: '? thisYear : otherYear)', with: '? thisYear : thisYear)', suite: 'time', check: 'date: the year only' },
    { name: 'the region dropped', file: 'kit/web/time.js', text: 'return region ? `en-${region}` : \'en\';', with: "return 'en';", suite: 'time', check: 'date: English words' },
    { name: 'times in the system\'s language', file: 'kit/web/time.js', text: 'const english = englishOf(locale);', with: 'const english = locale;', suite: 'time', check: 'date: English words' },
    { name: 'a likeliest region not taken', file: 'kit/web/time.js', text: 'said.region ?? said.maximize().region;', with: 'said.region;', suite: 'time', check: 'date: a language with no region' },
    { name: 'the clock by English', file: 'kit/web/time.js', text: "minute: '2-digit', hourCycle };", with: "minute: '2-digit' };", suite: 'time', check: 'clock: the system\'s hours' },
    { name: 'exact without its year', file: 'kit/web/time.js', text: "exact = form({ ...day, year: 'numeric', ...time });", with: 'exact = form({ ...day, ...time });', suite: 'time', check: 'exact: the date with its year' },
];

/**
 * The tool's own proof: each ends as `expect` says; `left` says whether the run must leave processes
 * to end (in a suite with no browser: Chrome may still be closing when it is asked), `within` that it
 * took no longer.
 */
const proof = [
    { name: 'a fault its check finds', file: inTests('catalogue'), text: 'styled.size > 90', with: 'styled.size > 99999', suite: 'catalogue', check: 'kit.css read', expect: 'caught', left: false },
    { name: 'a fault tripping only another check', file: inTests('catalogue'), text: 'styled.size > 90', with: 'styled.size > 99999', suite: 'catalogue', check: 'every class in kit.css', expect: 'not caught' },
    { name: 'a fault that breaks nothing', file: inTests('catalogue'), text: "// 4. A part's classes once each.", with: '// 4. Planted, and it breaks nothing.', suite: 'catalogue', check: 'every class in kit.css', expect: 'missed' },
    { name: 'a text found twice', file: inTests('catalogue'), text: 'join(web,', with: 'join(web ,', suite: 'catalogue', check: 'every class in kit.css', expect: 'not planted' },
    { name: 'a text found nowhere', file: inTests('catalogue'), text: 'no such words in this file', with: '', suite: 'catalogue', check: 'every class in kit.css', expect: 'not planted' },
    { name: 'a check no suite has', file: inTests('catalogue'), text: 'styled.size > 90', with: 'styled.size > 99999', suite: 'catalogue', check: 'no such check', expect: 'not planted' },
    { name: 'a suite that throws, its browser open', file: shared, text: 'export const base =', with: "throw new Error('planted'); export const base =", suite: 'list-options', check: 'no page errors', expect: 'did not run' },
    { name: 'a suite that never ends', file: shared, text: 'export const base =', with: 'await new Promise(() => {}); export const base =', suite: 'list-options', check: 'no page errors', expect: 'did not run', timeout: 15000 },
    { name: 'a suite that throws, something left running', file: inTests('catalogue'), text: 'let failures = 0;', with: "(await import('node:child_process')).spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)', process.argv[1]], { detached: true, stdio: 'ignore' }).unref(); throw new Error('planted'); let failures = 0;", suite: 'catalogue', check: 'kit.css read', expect: 'did not run', left: true },
    // Its check failed with the browser open, and the suite would never end: ended there, nothing left.
    { name: 'a suite that goes on after its check failed', file: shared, text: 'let failures = 0;', with: "let failures = 0; console.log('FAIL  no page errors'); await new Promise(() => {});", suite: 'list-options', check: 'no page errors', expect: 'caught', timeout: 90000, within: 30000 },
];

/**
 * The commit a change starts from, `rev` as git names one, given after `flag`: `{ hash, said }`, or
 * `{ refused }` when there is none, git has no such commit, or it is not HEAD nor before it (a
 * commit on another line would weigh that line's work as this change's).
 */
function startOf(top, rev, flag) {
    if (rev === undefined) return { refused: `${flag} takes the commit the change starts from: the one before its first commit, or HEAD for a change not yet committed` };
    const git = (...a) => spawnSync('git', ['-C', top, ...a], { encoding: 'utf8' });
    const r = git('rev-parse', '--verify', '--quiet', `${rev}^{commit}`);
    if (r.status !== 0) return { refused: `${flag} ${rev}: git has no such commit` };
    const hash = r.stdout.trim();
    if (git('merge-base', '--is-ancestor', hash, 'HEAD').status !== 0) return { refused: `${flag} ${rev}: not HEAD nor a commit before it` };
    const on = git('rev-list', '--count', `${hash}..HEAD`).stdout.trim();
    return { hash, said: `from ${hash.slice(0, 7)}, ${on} commit${on === '1' ? '' : 's'} on, and what is not yet committed` };
}

/** This file as it was at the commit `base`, from the repository's top; null where it was not. */
function faultsAt(top, base) {
    const r = spawnSync('git', ['-C', top, 'show', `${base}:kit/web/test/faults.mjs`], { encoding: 'utf8', maxBuffer: 1 << 26 });
    return r.status === 0 ? r.stdout : null;
}

/** A file's text at the commit `base`, or null where git has none there (a file new since). */
function textAt(top, base, file) {
    const r = spawnSync('git', ['-C', top, 'show', `${base}:${file}`], { encoding: 'utf8', maxBuffer: 1 << 26 });
    return r.status === 0 ? r.stdout : null;
}

/**
 * The files that differ from the commit `base`, committed since or not, new ones too, from the
 * repository's top: a moved file under both its names.
 */
function changedFiles(top, base) {
    const git = (...a) => {
        const r = spawnSync('git', ['-C', top, ...a], { encoding: 'utf8' });
        if (r.status !== 0) throw new Error(`git ${a[0]} did not run: ${(r.stderr ?? '').trim() || r.error?.message}`);
        return r.stdout.split('\0').filter(Boolean);
    };
    return [...new Set([...git('diff', '--name-only', '--no-renames', '-z', base), ...git('ls-files', '--others', '--exclude-standard', '-z')])];
}

/**
 * A suite's files: its own and, followed on from it, each file of the tests' folder and of checks/
 * that one of them names (an import, the checks' page in an address). The kit's files it reads are
 * not its own: they are what it checks.
 */
function madeOf(suite, top) {
    const filesIn = folder => readdirSync(join(top, folder), { withFileTypes: true }).filter(e => e.isFile()).map(e => `${folder}/${e.name}`);
    const helpers = [...filesIn('kit/web/test').filter(f => !f.endsWith('.test.mjs') && !f.endsWith('/faults.mjs')), ...filesIn('checks')];
    const files = new Set([inTests(suite)]);
    for (const f of files) {
        const text = readFileSync(join(top, f), 'utf8');
        for (const h of helpers) if (text.includes('/' + basename(h))) files.add(h);
    }
    return files;
}

/**
 * The comment-free text of each script a suite is made of (madeOf): where --planted looks for a
 * fault's check (checkAt). Exact for a name written whole; of a name built in a template, only the
 * words before the check ends in a `${…}` are known, so a rename after them goes unseen (the run's
 * clean pass sees it).
 */
const scriptsOf = (suite, top) => [...madeOf(suite, top)].filter(f => /\.m?js$/.test(f)).map(f => mask(readFileSync(join(top, f), 'utf8')).text);

/**
 * The lines of `file`, from the repository's top, that differ from the commit `base`, numbered as
 * they are now (a line taken out marks those either side); null for a file git does not have.
 */
function changedLines(top, file, base) {
    const r = spawnSync('git', ['-C', top, 'diff', '-U0', '--no-color', '--no-ext-diff', base, '--', file], { encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status !== 0) throw new Error(`git diff did not run: ${(r.stderr ?? '').trim() || r.error?.message}`);
    if (!r.stdout) return spawnSync('git', ['-C', top, 'ls-files', '--error-unmatch', '--', file]).status === 0 ? new Set() : null;
    const lines = new Set();
    for (const m of r.stdout.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
        const start = +m[1], n = m[2] === undefined ? 1 : +m[2];
        if (n === 0) { lines.add(start); lines.add(start + 1); } else for (let i = start; i < start + n; i++) lines.add(i);
    }
    return lines;
}

/** Brace pairs of a script, [open, close] by index, past its strings, template text and comments. */
function bracePairs(t) {
    const pairs = [], open = [];
    for (let i = 0; i < t.length; i++) {
        const ch = t[i];
        if (ch === '/' && t[i + 1] === '/') { i = t.indexOf('\n', i); if (i < 0) break; continue; }
        if (ch === '/' && t[i + 1] === '*') { i = t.indexOf('*/', i + 2) + 1; if (i <= 0) break; continue; }
        if (ch === "'" || ch === '"') { for (i++; i < t.length && t[i] !== ch && t[i] !== '\n'; i++) if (t[i] === '\\') i++; continue; }
        if (ch === '`') { for (i++; i < t.length && t[i] !== '`'; i++) if (t[i] === '\\') i++; continue; }
        if (ch === '{') open.push(i);
        else if (ch === '}' && open.length) pairs.push([open.pop(), i]);
    }
    return pairs;
}

/**
 * The first and last line of what a fault's text, at `at` in a kit file, stands in: in CSS its rule,
 * from the end of the one before; in a script the innermost function, else the outermost block, else
 * its own lines.
 */
function blockOf(text, file, at, length) {
    const lineAt = i => text.slice(0, i).split('\n').length;
    if (file.endsWith('.css')) {
        const end = text.indexOf('}', at + length - 1);
        let start = text.lastIndexOf('}', at - 1) + 1;
        while (start < at && /\s/.test(text[start])) start++;
        return [lineAt(start), lineAt(end < 0 ? text.length : end)];
    }
    const around = bracePairs(text).filter(([o, c]) => o < at && c >= at + length).sort((a, b) => (a[1] - a[0]) - (b[1] - b[0]));
    const fn = around.find(([o]) => /function\b|=>\s*$|^\s*(async\s+)?[\w$]+\s*\([^)]*\)\s*$/.test(text.slice(text.lastIndexOf('\n', o) + 1, o))) ?? around.at(-1);
    return fn ? [lineAt(fn[0]), lineAt(fn[1])] : [lineAt(at), lineAt(at + length)];
}

/**
 * The faults of `list` new or edited since `head`, faults.mjs as the change began: each compared whole,
 * by its name, with the faults `head` makes. When `head` cannot be read so, every one.
 */
async function editedOf(head, list) {
    const end = head.indexOf('\nconst args = process.argv');
    if (end < 0) return list;
    const dir = mkdtempSync(join(tmpdir(), 'house-faults-head-'));
    try {
        const file = join(dir, 'head.mjs');
        // Only its own imports are pointed home: a fault's text may hold a `from './…'` of a kit file.
        writeFileSync(file, head.slice(0, end).replace(/^(import [^'\n]* from )'\.\/([\w.-]+)'/gm, (_, at, f) => `${at}'${pathToFileURL(join(repo, 'kit/web/test', f)).href}'`) + '\nexport { faults };\n');
        const was = new Map((await import(pathToFileURL(file).href)).faults.map(f => [f.name, JSON.stringify(f)]));
        return list.filter(f => was.get(f.name) !== JSON.stringify(f));
    } catch { return list; } finally { rmSync(dir, { recursive: true, force: true }); }
}

/**
 * The faults a change to `files` bears on, the gate before a kit commit:
 * each new or edited in faults.mjs (`edited`), and each planted in one of them: in the tests' folder
 * or checks/ always, in a kit file when a changed line (`linesOf`, null for every line) is in what
 * its text stands in (blockOf). A suite's other faults are not rerun here for its changed test file
 * or page: a changed test file reruns those whose check reaches a changed line (checksIn), a page
 * changed or cut where a check reads it its suites' whole (tools/suite-faults.sh, by hand), and a
 * changed harness function reruns those whose check goes through it (harnessIn). Replayed over the kit's history (kit/measure/fault-selection.mjs),
 * a fault rerun for a change elsewhere in its file never found anything, and a suite's faults
 * rerun whole for any file it is made of took nine tenths of the gate's time.
 */
function touchedBy(files, list, top, linesOf = () => null, edited = []) {
    const changed = new Set(files);
    const near = f => {
        if (!changed.has(f.file)) return false;
        const lines = /^(kit\/web\/test|checks)\//.test(f.file) ? null : linesOf(f.file);
        if (!lines) return true;
        let text;
        try { text = readFileSync(join(top, f.file), 'utf8'); } catch { return true; }
        const at = text.indexOf(f.text);
        if (at < 0) return true;
        const [from, to] = blockOf(text, f.file, at, f.text.length);
        return [...lines].some(l => l >= from && l <= to);
    };
    return list.filter(f => edited.includes(f) || near(f));
}

/** What says what is right in a suite's own files, beside its test file: its page, and the order its columns should take. */
const rightBy = new Set(['kit/web/test/fixture.html', 'kit/web/test/order.mjs']);

/**
 * What a change to a suite's harness bears on: `files`, those of `files` that are one (part of a
 * suite, madeOf, and neither a suite's test file, nor what says what is right, rightBy, nor a page
 * only one suite loads, which is that suite's own as its test file is: how a suite runs, waits or
 * reads); `suites`, those made of them, whose clean passes run again; `faults`, those
 * whose check reaches back, since its page was last loaded, through a function a changed line
 * (`linesOf`, null for every line) is in or one resting on it (trace.mjs), and those whose check
 * is not in their test file (the shared finish's, which reads the whole run); and `none`, the
 * changed lines in no function, which only a whole run, detached, can answer for.
 * Replayed over the harness's history (kit/measure/harness-trace.mjs), item 4's change to the
 * alignment check reran 96 faults of 842, where it had started a whole run; one to how a suite
 * waits or opens Chrome is still nearly all of them.
 */
function harnessIn(files, list, top, linesOf = () => null) {
    const suites = [...new Set(list.map(f => f.suite))], made = new Map(suites.map(s => [s, madeOf(s, top)]));
    const ownPage = f => f.endsWith('.html') && [...made.values()].filter(m => m.has(f)).length === 1;
    const harness = files.filter(f => [...made.values()].some(m => m.has(f)) && !f.endsWith('.test.mjs') && !rightBy.has(f) && !ownPage(f));
    const over = suites.filter(s => harness.some(f => made.get(s).has(f)));
    const reads = new Map(), readOf = (f, test = false) => { if (!reads.has(f)) reads.set(f, read(readFileSync(join(top, f), 'utf8'), test)); return reads.get(f); };
    const names = new Set(), none = [];
    for (const f of harness) {
        if (!/\.m?js$/.test(f)) { none.push(f); continue; }
        let r;
        try { r = changedUnits(readOf(f), linesOf(f)); } catch { none.push(`${f}, not read`); continue; }
        for (const n of r.names) names.add(n);
        none.push(...r.none.map(l => `${f}:${l}`));
    }
    const traced = new Map();
    const tracing = s => {
        if (!traced.has(s)) {
            const test = readOf(inTests(s), true), sources = [test, ...[...made.get(s)].filter(x => x !== inTests(s) && /\.m?js$/.test(x)).map(x => readOf(x))];
            traced.set(s, { test, changed: closure(sources, names), loaders: loadersOf(sources) });
        }
        return traced.get(s);
    };
    const faults = list.filter(f => {
        if (!names.size || !over.includes(f.suite)) return false;
        const { test, changed, loaders } = tracing(f.suite), at = checkAt(test.plain, f.check);
        return !at.length || at.some(a => { const words = reach(test, a, 'sinceLoad', loaders); return !words || [...words].some(w => changed.has(w)); });
    });
    return { files: harness, suites: over, faults, none };
}

/**
 * What a change to a suite's own test file bears on (12-10, in place of its faults whole): each of
 * its faults whose check reaches (trace.mjs, reach, `how`) a changed line (`linesOf`, null for every
 * line) of more than comments, or names a function of the file a changed line is in or one resting
 * on it; and those whose check is not in the file. An edit that weakens a check reruns the faults
 * that check catches; one elsewhere in the file, none of them.
 * The reach is the check's own statement (12-11, the owner's go), with the values it reads as made
 * and the statements calling the function it is in; back to its page's load (`how` 'sinceLoad') the
 * gate only lists, unrun. The gates' 15 past misses (kit/measure/gate-misses.mjs) were all picked
 * without checksIn, none needing the reach to the load; on e85318f the gate goes from 326 to 164.
 * A name is followed where it is known (12-11, trace.mjs scopedClosure): a function in one block is
 * not another block's of the same name; a value changed counts where a check reads it as made, not
 * wherever its name is written; and an import line edited (`wasOf`, the file at the change's start,
 * null for unknown) changes the names it binds anew alone, not every name it binds. On the themes
 * item's change (--changed e85318f) the gate went from 374 faults to 326 (174 by a check here); most
 * of the rest reach, since their page's load, a changed line before them, which reading cannot weigh.
 */
function checksIn(files, list, top, linesOf = () => null, wasOf = () => null, how = 'statement') {
    const out = [];
    for (const suite of [...new Set(list.map(f => f.suite))]) {
        const file = inTests(suite);
        if (!files.includes(file)) continue;
        let test;
        try { test = read(readFileSync(join(top, file), 'utf8'), true); } catch { out.push(...list.filter(f => f.suite === suite)); continue; }
        const plainLines = test.plain.split('\n');
        const lines = [...(linesOf(file) ?? plainLines.map((_, i) => i + 1))].filter(l => plainLines[l - 1]?.trim());
        if (!lines.length) continue;
        const sources = [test, ...[...madeOf(suite, top)].filter(x => x !== file && /\.m?js$/.test(x)).map(x => read(readFileSync(join(top, x), 'utf8')))];
        const was = wasOf(file), bound = was === null ? undefined : rebound(was, test.text);
        const changed = scopedClosure(test, changedUnits(test, new Set(lines), bound).seeds), loaders = loadersOf(sources);
        for (const f of list.filter(f => f.suite === suite)) {
            const at = checkAt(test.plain, f.check);
            if (!at.length || at.some(a => {
                const words = reach(test, a, how, loaders);
                return !words || namesChanged(test, words, changed)
                    || words.spans.some(([s, e]) => { const [from, to] = [test.line(s), test.line(Math.max(s, e - 1))]; return lines.some(l => l >= from && l <= to); });
            })) out.push(f);
        }
    }
    return out;
}

/**
 * Whether a whole run is due on this device: Chrome or Node a major version on since the last
 * (wholeRun, written at its end). Said, not started: a whole run is the owner's to ask for, run detached. With none recorded, that is
 * only said: the next tag's whole run writes the record, and a change asks for none by itself.
 */
const wholeRun = join(tmpdir(), 'house-whole-run.json');
function wholeRunDue() {
    let last;
    try { last = JSON.parse(readFileSync(wholeRun, 'utf8')); } catch { return { due: false, said: 'no whole run recorded on this device yet: the next tag\'s writes the record' }; }
    const major = v => String(v).replace(/^v/, '').split('.')[0];
    const now = { Chrome: chromeVersion(), Node: process.version };
    const moved = Object.keys(now).filter(k => major(last[k]) !== major(now[k])).map(k => `${k} ${last[k]} to ${now[k]}`);
    return moved.length ? { due: true, said: `a whole run may be asked for: since the last, ${last.on}, ${moved.join(', ')}; the owner's to ask (--whole major, run detached)` }
        : { due: false, said: `the last whole run: ${last.on}, ${last.result}` };
}

/**
 * What refuses a whole run, or '' when it is due (d9203b1): `why` is what `--whole` was given, and each
 * reason is checked against what is so: `sinceTag`, the commits since the last H<n> tag; `harnessNone`,
 * the changed harness lines in no function; `majorMoved`, Chrome or Node a major on since the last.
 * A rule held only in words slipped (LESSONS.md, 2026-11-20): this one the tool holds.
 */
function wholeRefused(why, { sinceTag = 0, harnessNone = 0, majorMoved = false } = {}) {
    const rule = 'a whole run comes only for a tag, harness lines in no function or a Chrome or Node major (d9203b1)';
    if (why === undefined) return `no fault named: that is every fault, a whole run, and ${rule}; when the owner asks for one, say which with --whole tag|harness|major`;
    if (why === 'tag') return sinceTag > 0 ? '' : 'nothing since the last H<n> tag, so no tag is coming';
    if (why === 'harness') return harnessNone > 0 ? '' : 'no harness line in no function has changed since the commit given';
    if (why === 'major') return majorMoved ? '' : 'Chrome and Node are on the majors of the last whole run, or none is recorded';
    return `--whole takes tag, harness or major, not "${why}": ${rule}`;
}

/** The facts wholeRefused weighs for `why`, only that one's: the others can take seconds; `base`, the commit a harness change starts from. */
function wholeFacts(why, base) {
    if (why === 'tag') {
        const tag = spawnSync('git', ['-C', repo, 'describe', '--tags', '--abbrev=0', '--match', 'H[0-9]*'], { encoding: 'utf8' });
        const since = spawnSync('git', ['-C', repo, 'rev-list', '--count', tag.status === 0 ? `${tag.stdout.trim()}..HEAD` : 'HEAD'], { encoding: 'utf8' });
        return { sinceTag: since.status === 0 ? Number(since.stdout.trim()) : 0 };
    }
    if (why === 'harness') return { harnessNone: harnessIn(changedFiles(repo, base), faults, repo, f => changedLines(repo, f, base)).none.length };
    if (why === 'major') return { majorMoved: wholeRunDue().due };
    return {};
}

/**
 * The gate's selection over `list` for a change from the commit `base` to the files as they are now:
 * the faults it bears on (touchedBy, harnessIn, checksIn), those it lists unrun, and the harness found.
 */
async function gateFrom(base, list) {
    const files = changedFiles(repo, base), head = faultsAt(repo, base);
    const edited = !files.includes('kit/web/test/faults.mjs') ? [] : head !== null ? await editedOf(head, list) : list;
    const linesOf = f => changedLines(repo, f, base), wasOf = f => textAt(repo, base, f);
    const touched = touchedBy(files, list, repo, linesOf, edited);
    const harness = harnessIn(files, list, repo, linesOf);
    const through = harness.faults.filter(f => !touched.includes(f));
    touched.push(...through);
    const checked = checksIn(files, list, repo, linesOf, wasOf).filter(f => !touched.includes(f));
    touched.push(...checked);
    // Those whose check reaches a changed line only back to its page's load: listed, not run (12-11).
    const unrun = checksIn(files, list, repo, linesOf, wasOf, 'sinceLoad').filter(f => !touched.includes(f));
    return { touched, unrun, edited, through, checked, harness };
}

const args = process.argv.slice(2);
const atOnce = atOnceOf(args);
const flag = name => { const at = args.indexOf(name); if (at >= 0) args.splice(at, 1); return at >= 0; };
const valueOf = name => { const at = args.indexOf(name); if (at < 0) return undefined; const v = args[at + 1] ?? ''; args.splice(at, 2); return v; };
// The commit a change starts from, at `at`, where its flag was: what follows the flag, unless another flag does.
const revAt = at => at >= 0 && at < args.length && !args[at].startsWith('--') ? args.splice(at, 1)[0] : undefined;
const wholeAt = args.indexOf('--whole'), wholeWhy = valueOf('--whole'), harnessFrom = wholeWhy === 'harness' ? revAt(wholeAt) : undefined;
const changedAt = args.indexOf('--changed'), byChange = flag('--changed'), changedFrom = byChange ? revAt(changedAt) : undefined;
const onlyPlanted = flag('--planted'), fresh = flag('--fresh'), listed = flag('--list'), proving = flag('--proof'), noRecord = flag('--no-record');

/**
 * What the tool does beyond planting, proved with `--proof` as the faults are: each has a store for
 * kept passes of its own and says what went wrong, or nothing.
 */
const toolProof = [
    { name: 'a clean pass over the same files is kept', async run(copy, store) {
        const first = await cleanPass(copy, 'catalogue', store), second = await cleanPass(copy, 'catalogue', store);
        return first.kept ? 'the first pass was not run' : !second.kept ? 'the second pass was run again' : String(second.passed) !== String(first.passed) ? 'the kept pass names other checks' : '';
    } },
    { name: 'a clean pass over other files is run again', async run(copy, store) {
        await cleanPass(copy, 'catalogue', store);
        const path = join(copy.scratch, 'checks', 'tokens.mjs'), was = readFileSync(path, 'utf8');
        writeFileSync(path, was + '// changed\n');
        try { if ((await cleanPass(copy, 'catalogue', store)).kept) return 'kept though a file of checks/ had changed'; } finally { writeFileSync(path, was); }
        return (await cleanPass(copy, 'catalogue', store)).kept ? '' : 'not kept once the file read as before';
    } },
    { name: 'a clean pass that fails is not kept', async run(copy, store) {
        const path = join(copy.scratch, inTests('catalogue')), was = readFileSync(path, 'utf8');
        writeFileSync(path, was.replace('styled.size > 90', 'styled.size > 99999'));
        try {
            const first = await cleanPass(copy, 'catalogue', store), second = await cleanPass(copy, 'catalogue', store);
            return !first.failed.length ? 'the planted pass did not fail' : second.kept ? 'a failed pass was kept' : '';
        } finally { writeFileSync(path, was); }
    } },
    { name: 'a job that throws ends the sharing, after the jobs going', async run() {
        // Two at once: job 0 throws at 50 ms while job 1 runs on to 400 ms; jobs 2 to 5 are never given out.
        const started = [], ended = [];
        let caught;
        await share([{}, {}], [0, 1, 2, 3, 4, 5], async (_, j) => {
            started.push(j);
            await new Promise(r => setTimeout(r, j === 0 ? 50 : 400));
            if (j === 0) throw new Error('planted');
            ended.push(j);
        }).catch(e => { caught = e; });
        return caught?.message !== 'planted' ? `the throw was not passed on${caught ? `, but: ${caught.message}` : ''}`
            : !ended.includes(1) ? 'passed on before the job going had ended'
            : started.length > 2 ? `jobs given out after the throw: ${started.slice(2).join(', ')}` : '';
    } },
    { name: 'under low memory one run at a time, said', async run() {
        // Just under and just over the line, without a number and with one given; what each says.
        const GB = 1024 ** 3, half = Math.max(1, Math.floor(availableParallelism() / 2));
        const at = (args, free) => { const said = []; return { n: atOnceOf(args, free, l => said.push(l)), said: said.join(' | ') }; };
        const under = at([], 2.4 * GB), over = at([], 2.6 * GB), given = at(['--at-once', '3'], 2.4 * GB);
        return under.n !== 1 ? `${under.n} at once with 2.4 GB free`
            : !/^1 at once: 2\.4 GB free, under 2\.5 GB$/.test(under.said) ? `said with 2.4 GB free: "${under.said}"`
            : over.n !== half || over.said ? `with 2.6 GB free: ${over.n} at once, not ${half}${over.said ? `, said "${over.said}"` : ''}`
            : given.n !== 3 ? `--at-once 3 with 2.4 GB free ran ${given.n}`
            : !/^3 at once, as given: 2\.4 GB free/.test(given.said) ? `--at-once 3 with 2.4 GB free said: "${given.said}"` : '';
    } },
    { name: "a run's temp is emptied after it", async run(copy) {
        // A profile left in the copy's temp, as a Chrome ended at its check leaves one: gone once a run has ended.
        mkdirSync(join(copy.temp, 'left-profile'), { recursive: true });
        writeFileSync(join(copy.temp, 'left-profile', 'planted'), 'x');
        const r = await run(copy, 'catalogue', 60000), left = readdirSync(copy.temp);
        return !r.finished ? 'the run did not finish' : left.length ? `left in its temp: ${left.join(', ')}` : '';
    } },
    { name: 'what a run left is waited for as long as the slowest measured', async run(copy) {
        // A process naming no mark starts one that names the copy's, again every 200 ms for as long as the
        // slowest measured took to go: to clearUp, one process still there all that time.
        const keep = `const { spawn } = require('node:child_process'); const until = Date.now() + ${slowestGone};
            const one = () => { spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', process.env.MARK], { stdio: 'ignore' }); };
            one(); console.log('started'); const t = setInterval(() => { if (Date.now() > until) clearInterval(t); else one(); }, 200);`;
        const keeper = spawn(process.execPath, ['-e', keep], { env: { ...process.env, MARK: copy.mark }, stdio: ['ignore', 'pipe', 'ignore'] });
        await new Promise(r => keeper.stdout.once('data', r));
        try {
            const { found, took } = await clearUp(copy);
            return !found ? 'found nothing' : took < slowestGone / 2 ? `gone in ${took} ms, before the keeper stopped` : '';
        } catch (e) { return e.message; } finally { keeper.kill(); }
    } },
    { name: 'what its kill cannot end is set aside at the limit', async run(copy) {
        // A process naming the copy's mark, and a kill that fails and leaves it: as one whose ending is stuck.
        const one = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)', copy.mark], { stdio: 'ignore' });
        await new Promise(r => one.once('spawn', r));
        // Waited on to the limit as any, as one ending the usual way gives its memory back meanwhile; then set aside.
        const failing = () => ({ failed: true, said: 'planted' }), limit = 2000;
        try {
            const first = await clearUp(copy, limit, failing), began = Date.now(), second = await clearUp(copy, limit, failing);
            return first.ending.length !== 1 || first.ending[0] !== String(one.pid) ? `set aside: ${first.ending.join(', ') || 'none'}, not ${one.pid}`
                : first.took < limit ? `set aside after ${first.took} ms, before the limit` : second.found || Date.now() - began > limit ? 'waited on again by the next clearing' : '';
        } catch (e) { return e.message.split('\n')[0]; } finally { one.kill(); }
    } },
    { name: 'a check found by its words', async run(copy) {
        // Each case: a suite, a check, and whether --planted finds it in the scripts the suite is made of.
        const cases = [
            ['catalogue', 'every class in kit.css', true],
            ['configurator', 'button: fill=on changes', true],                          // `${id}: ${o.id}=${v.id} changes …`
            ['configurator', "parts: every entry of a part's places is found", true],  // in placed.mjs, which the suite loads
            ['theme', 'Midnight Blue: --good is', true],
            ['catalogue', 'zz nothing like it', false],                                // a ${…} taking it whole: `${failures} failed`
            ['configurator', 'shell stage, search, what it finds:', false],            // a renamed check, `${id}: …`'s colon its only match
            ['theme', 'Midnight Blue: --good', false],                                 // words only in the ${…}s
        ];
        for (const [suite, check, found] of cases) {
            if (scriptsOf(suite, copy.scratch).some(t => checkAt(t, check).length) !== found) return `${suite}, "${check}": ${found ? 'not found' : 'found'}`;
        }
        return '';
    } },
    { name: "a change's faults", async run(copy) {
        // Each case: the files changed, the suites made of them (madeOf), and whether they are a harness.
        const all = [...new Set(faults.map(f => f.suite))];
        const cases = [
            ['a kit file', [cols], [], false],
            ["a suite's own file", [inTests(ro)], [ro], false],
            ['what the suites over the stages share', [shared], ['configurator', lo, pm, 'places', ro, 'restyles', 'themes'], true],
            ["the checks' page", ['kit/web/test/fixture.html'], ['configurator', 'controls', 'layers', 'list', 'restyles'], false],
            // places.html, once places' own, is loaded by configurator too since back's link opens it (11-27): no page is one suite's own now.
            ["a page two suites load", ['kit/web/test/places.html'], ['configurator', 'places'], true],
            ['the order columns should take', ['kit/web/test/order.mjs'], ['list', lo], false],
            ['the browser', ['checks/browser.mjs'], all.filter(s => !['catalogue', 'theme', 'closing-layout', 'types', 'time'].includes(s)), true],
            ['a file of neither', ['README.md', 'kit/web/test/faults.mjs'], [], false],
        ];
        for (const [what, files, suites, isHarness] of cases) {
            // Only the faults planted in the files: a suite's others are left to the whole run.
            const got = touchedBy(files, faults, copy.scratch), want = faults.filter(f => files.includes(f.file));
            if (got.length !== want.length || got.some(f => !want.includes(f))) return `${what}: ${got.length} faults, not the ${want.length} planted in it`;
            const made = all.filter(s => files.some(f => madeOf(s, copy.scratch).has(f)));
            if (made.sort().join() !== [...suites].sort().join()) return `${what}: part of ${made.join(', ') || 'no suite'}, not ${suites.join(', ') || 'none'}`;
            const harness = harnessIn(files, faults, copy.scratch);
            if (!!harness.files.length !== isHarness) return `${what}: ${harness.files.length ? 'taken as a harness' : 'not taken as a harness'}`;
        }
        // A page two suites load is a harness: theirs both, not either's own.
        const page = 'kit/web/test/both.html', loading = [inTests('places'), inTests(ro)], were = loading.map(f => readFileSync(join(copy.scratch, f), 'utf8'));
        writeFileSync(join(copy.scratch, page), '<!doctype html>\n');
        try {
            loading.forEach((f, i) => writeFileSync(join(copy.scratch, f), were[i] + '\n// /both.html\n'));
            if (!harnessIn([page], faults, copy.scratch).files.length) return 'a page two suites load: not taken as a harness';
            // And one only places loads is its own, as its test file is: no harness (12-11; none such in the kit now).
            writeFileSync(join(copy.scratch, loading[1]), were[1]);
            if (harnessIn([page], faults, copy.scratch).files.length) return "a page one suite loads: taken as a harness, not as the suite's own";
        } finally { loading.forEach((f, i) => writeFileSync(join(copy.scratch, f), were[i])); rmSync(join(copy.scratch, page), { force: true }); }
        if (!touchedBy([cols], faults, copy.scratch).length) return 'a kit file: none of its faults';
        // A changed line in a kit file: the faults of the rule or function it is in, not all of the file's.
        const lineOf = (file, f) => readFileSync(join(copy.scratch, file), 'utf8').split(f.text)[0].split('\n').length;
        for (const [file, name] of [[css, 'line over first'], [cols, 'fonts not heard']]) {
            const one = faults.find(f => f.name === name), all = faults.filter(f => f.file === file);
            const got = touchedBy([file], faults, copy.scratch, () => new Set([lineOf(file, one)]));
            if (!got.includes(one)) return `a changed line in ${file}: not the fault planted on it`;
            if (got.length >= all.length) return `a changed line in ${file}: all ${all.length} of the file's faults`;
            if (file === css && got.some(f => lineOf(css, f) !== lineOf(css, one))) return 'a changed line in a one-line rule: a fault of another rule';
        }
        // A changed line of a suite's test file: the faults of the checks reaching it since their page's load, not the suite's all; a comment, none.
        const layersTest = inTests('layers'), ofLayers = faults.filter(f => f.suite === 'layers'), altFaults = faults.filter(f => f.check === 'menu: Alt+← closes it too');
        const lineIn = text => { const parts = readFileSync(join(copy.scratch, layersTest), 'utf8').split(text); if (parts.length !== 2) throw new Error(`"${text}" is not once in ${layersTest}`); return parts[0].split('\n').length; };
        const byCheck = checksIn([layersTest], faults, copy.scratch, () => new Set([lineIn("'menu: Alt+← closes it too")]));
        if (!altFaults.length || altFaults.some(f => !byCheck.includes(f))) return 'a changed check: not its own faults';
        if (byCheck.some(f => f.suite !== 'layers')) return "a changed check: another suite's faults";
        if (byCheck.length * 4 > ofLayers.length) return `a changed check: ${byCheck.length} of the suite's ${ofLayers.length} faults`;
        // A comment within a loop, before checks of it: still no change to any (one within a check's statement, below).
        const byComment = checksIn([layersTest], faults, copy.scratch, () => new Set([lineIn("// A facet under the pointer: shaded at the hairline's strength")]));
        if (byComment.length) return `a changed comment of a test file: ${byComment.length} faults`;
        // A name followed where it is known (12-11): in a test file of its own, written over layers' in the copy.
        const own = [
            "import { p, ok } from './suite.mjs';",
            "import { wait } from '../../../checks/browser.mjs';",
            "await p.load('/a.html');",
            "ok([1].some(made => made), 'zeroth: a parameter named as the value');",
            "const made = 'kept';",
            '{',
            "    const look = () => p.js('2');",
            "    ok(await look(), 'second: another look');",
            '}',
            '{',
            "    const look = () => p.js('1');",
            "    ok(await look(), 'first: its own look');",
            '}',
            "await p.load('/b.html');",
            "ok(await wait(made), 'third: reads the value');",
            'ok(true,',
            '    // a comment within a check',
            "    'fourth: a comment in its statement');",
            '',
        ].join('\n');
        const checks = ['zeroth', 'second', 'first', 'third', 'fourth'].map(w => ({ name: w, suite: 'layers', check: own.split('\n').find(l => l.includes(`'${w}: `)).replace(/^.*'(\w+: [^']*)'.*$/, '$1') }));
        const ownLine = text => own.split('\n').findIndex(l => l.includes(text)) + 1;
        const wasLayers = readFileSync(join(copy.scratch, layersTest), 'utf8');
        writeFileSync(join(copy.scratch, layersTest), own);
        try {
            const picked = (text, was = null, how) => checksIn([layersTest], checks, copy.scratch, () => new Set([ownLine(text)]), () => was, how).map(f => f.name).join() || 'none';
            const cases = [
                ["const look = () => p.js('1')", null, 'first', "a function changed in one block: another block's of the same name"],
                // The check reading it as made; not those after it since the load, nor one before it naming a parameter so.
                ["const made = 'kept'", null, 'third', 'a value changed: the checks after it, or a parameter of its name before it'],
                // Back to the page's load, as the gate lists unrun: those after it (fourth through third), still not the one before it.
                ["const made = 'kept'", null, 'second,first,third,fourth', 'a value changed, back to the load: a parameter of its name before it', 'sinceLoad'],
                // A comment within a check's own statement, which its reach takes (12-11): still no change to it.
                ['// a comment within a check', null, 'none', 'a comment within a check: read as a change'],
                ['import { p, ok }', own.replace('{ p, ok }', '{ p, ok, settled }'), 'none', 'an import line dropping a name no check uses: the checks of its other names'],
                ['import { wait }', own.replace("{ wait } from '../../../checks/browser.mjs'", "{ wait } from './waits.mjs'"), 'third', 'an import line binding a name anew: not the check naming it'],
            ];
            for (const [text, was, want, what, how] of cases) { const got = picked(text, was, how); if (got !== want) return `${what} (${got}, not ${want})`; }
        } finally { writeFileSync(join(copy.scratch, layersTest), wasLayers); }
        if (checksIn([cols], faults, copy.scratch).length) return 'a kit file taken as a test file';
        const edited = touchedBy([], faults, copy.scratch, undefined, [faults[0]]);
        return edited.length === 1 && edited[0] === faults[0] ? '' : `an edited fault, no file changed: ${edited.length} faults`;
    } },
    { name: "a harness change's faults", async run(copy) {
        // A line changed in each place: what it reruns, whether a whole run is due.
        const top = copy.scratch, align = 'checks/align.mjs', waits = 'kit/web/test/waits.mjs', browser = 'checks/browser.mjs';
        const on = (file, text) => { const before = readFileSync(join(top, file), 'utf8').split(text); return before.length === 2 ? before[0].split('\n').length : null; };
        const at = (file, text) => { const l = on(file, text); if (l === null) throw new Error(`"${text}" is not once in ${file}`); return f => f === file ? new Set([l]) : new Set(); };
        const over = s => faults.filter(f => s.includes(f.suite));
        try {
            // In the alignment audit: its checks, and those after it on the same page; not the suites' others.
            const audit = harnessIn([align], faults, top, at(align, 'const laid = c => c.nodeType === 1'));
            const reads = faults.filter(f => /^(alignment on the page|cards: aligned)/.test(f.check));
            if (audit.none.length) return `a line of the audit: a whole run asked for (${audit.none.join(', ')})`;
            if (reads.some(f => !audit.faults.includes(f))) return `a line of the audit: not rerun ${reads.filter(f => !audit.faults.includes(f)).map(f => f.name).join(', ')}`;
            if (audit.faults.length * 2 > over(audit.suites).length) return `a line of the audit: ${audit.faults.length} of the ${over(audit.suites).length} faults over it`;
            // Run only from the command line: nothing rerun, but the clean passes.
            const own = harnessIn([align], faults, top, at(align, 'const urls = process.argv.slice(2);'));
            if (own.faults.length || own.none.length || !own.suites.length) return `a line the suites never run: ${own.faults.length} faults, ${own.none.length} lines in no function, ${own.suites.length} clean passes`;
            // How a suite waits: nearly all; a function within one, as the one it is in, not every word like its name.
            const until = harnessIn([waits], faults, top, at(waits, 'for (const end = Date.now() + ms; Date.now() < end; await wait(25))'));
            if (until.faults.length * 10 < over(until.suites).length * 9) return `a line of until: ${until.faults.length} of the ${over(until.suites).length} faults over it`;
            const inner = harnessIn([waits], faults, top, at(waits, "const set = how => p.js("));
            const slowed = faults.filter(f => /slowed|eased/.test(f.name + f.check));
            if (!inner.faults.length || inner.faults.length >= until.faults.length) return `a line of slowed's set: ${inner.faults.length} faults, until's ${until.faults.length}`;
            // Named by no check, only by the functions that load a page: reached through them.
            const whole = harnessIn([shared], faults, top, at(shared, 'const whole = async () => { await until('));
            if (!whole.faults.length) return 'a line of whole, which every load goes through: no fault';
            // A line in no function: a whole run is due.
            const path = join(top, browser), was = readFileSync(path, 'utf8');
            writeFileSync(path, was + '\nawait Promise.resolve();\n');
            try {
                const loose = harnessIn([browser], faults, top, at(browser, 'await Promise.resolve();'));
                if (!loose.none.length) return 'a line in no function: no whole run asked for';
            } finally { writeFileSync(path, was); }
            return slowed.length ? '' : 'no fault of slowed or eased to compare';
        } catch (e) { return e.message; }
    } },
    { name: 'faults edited since the last commit', async run(copy) {
        const src = readFileSync(join(copy.scratch, 'kit/web/test/faults.mjs'), 'utf8');
        const [a, b] = faults;
        const head = src.replace(`{ name: '${a.name}', `, `{ name: '${a.name}', timeout: 1, `).replace(`{ name: '${b.name}', `, `{ name: '${b.name} as it was', `);
        if (head === src || head.includes(`{ name: '${b.name}', `)) return 'the proof could not write its last commit';
        const same = await editedOf(src, faults), got = await editedOf(head, faults);
        return same.length ? `${same.length} edited against itself`
            : got.length !== 2 || !got.includes(a) || !got.includes(b) ? `found ${got.map(f => f.name).join(', ') || 'none'}, not the edited and the new` : '';
    } },
    { name: 'a pass under another Chrome is not kept', async run(copy) {
        return contentKey(copy.scratch, '1.0.0.0') === contentKey(copy.scratch, '2.0.0.0') ? 'the same key under two Chromes' : '';
    } },
    { name: "a change's files, as git says", async run(copy) {
        const top = join(copy.temp, 'changed');
        rmSync(top, { recursive: true, force: true });
        mkdirSync(top);
        const git = (...a) => {
            const r = spawnSync('git', ['-C', top, '-c', 'user.name=proof', '-c', 'user.email=', '-c', 'commit.gpgsign=false', '-c', `core.hooksPath=${join(top, 'none')}`, ...a], { encoding: 'utf8' });
            if (r.status !== 0) throw new Error(`git ${a[0]}: ${r.stderr}`);
        };
        const write = (name, text) => writeFileSync(join(top, name), text);
        const head = () => spawnSync('git', ['-C', top, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
        git('init', '-q');
        for (const n of ['edited', 'staged', 'moved', 'deleted', 'same', 'committed']) write(n, n + '\n');
        write('lines', 'one\ntwo\nthree\n');
        const tool = 'kit/web/test/faults.mjs';
        mkdirSync(join(top, 'kit/web/test'), { recursive: true });
        write(tool, 'as the change began\n');
        git('add', '.');
        git('commit', '-q', '-m', 'proof');
        const start = head();
        // A commit on another line, not before HEAD.
        git('checkout', '-q', '-b', 'aside'); write('aside', 'aside\n'); git('add', 'aside'); git('commit', '-q', '-m', 'aside');
        const aside = head();
        git('checkout', '-q', '-');
        // The change's first commit, made before its gate: a file edited and one added, a line of lines.
        write('committed', 'now\n'); write('added', 'added\n'); write('lines', 'one\n2\nthree\n'); write(tool, 'as committed\n');
        git('add', '.');
        git('commit', '-q', '-m', 'the change');
        const second = head();
        write('edited', 'now\n'); write('staged', 'now\n'); write('new', 'new\n'); write('.gitignore', 'ignored\n'); write('ignored', '');
        git('add', 'staged');
        git('mv', 'moved', 'named anew');
        rmSync(join(top, 'deleted'));
        const uncommitted = ['.gitignore', 'deleted', 'edited', 'moved', 'named anew', 'new', 'staged'];
        const got = changedFiles(top, start).sort().join(', '), want = [...uncommitted, 'added', 'committed', 'lines', tool].sort().join(', ');
        if (got !== want) return `from the change's start, git said: ${got}`;
        const now = changedFiles(top, 'HEAD').sort().join(', ');
        if (now !== uncommitted.sort().join(', ')) return `from HEAD, git said: ${now}`;
        const lines = [...changedLines(top, 'lines', start) ?? []].join(', ');
        if (lines !== '2') return `the lines of a file committed since the start: ${lines || 'none'}, not 2`;
        // A file as it was at the start (an import line's names weighed, checksIn), and none for one added since.
        if (textAt(top, start, 'lines') !== 'one\ntwo\nthree\n' || textAt(top, start, 'added') !== null) return "a file read as at the change's start: not as it was";
        // The faults edited are weighed against this file as the change began, not as last committed.
        const was = faultsAt(top, start)?.trim();
        if (was !== 'as the change began') return `faults.mjs from the change's start read as: ${was}`;
        if (faultsAt(top, aside.replace(/./g, '0')) !== null) return 'faults.mjs read at a commit git has not';
        // The start itself: given, a commit, and HEAD or before it.
        const cases = [[undefined, false], ['no-such-commit', false], [aside, false], [start, true], ['HEAD', true], [second.slice(0, 7), true]];
        for (const [rev, taken] of cases) {
            const s = startOf(top, rev, '--changed');
            if (!s.refused !== taken) return `--changed ${rev ?? '(none)'}: ${taken ? `refused: ${s.refused}` : 'taken'}`;
        }
        const said = startOf(top, start, '--changed').said;
        return said.startsWith(`from ${start.slice(0, 7)}, 1 commit on`) ? '' : `the start said as: ${said}`;
    } },
    { name: 'the run record, as git says', async run(copy) {
        const top = join(copy.temp, 'ran');
        rmSync(top, { recursive: true, force: true });
        mkdirSync(join(top, 'kit'), { recursive: true }); mkdirSync(join(top, 'checks'));
        const git = (...a) => {
            const r = spawnSync('git', ['-C', top, '-c', 'user.name=proof', '-c', 'user.email=', '-c', 'commit.gpgsign=false', '-c', `core.hooksPath=${join(top, 'none')}`, ...a], { encoding: 'utf8' });
            if (r.status !== 0) throw new Error(`git ${a[0]}: ${r.stderr}`);
            return r.stdout.trim();
        };
        const write = (name, text) => writeFileSync(join(top, name), text);
        git('init', '-q');
        write('kit/a.css', 'a\n'); write('checks/b.mjs', 'b\n'); write('README', 'r\n'); write('.gitignore', 'kit/ignored\n');
        git('add', '.'); git('commit', '-q', '-m', 'start');
        const c0 = git('rev-parse', 'HEAD'), t0 = treeNow(top);
        if (t0 !== treeOf(top, 'HEAD')) return 'the working files read as another tree than the commit holding them';
        write('README', 'r2\n'); write('kit/ignored', 'x\n');
        if (treeNow(top) !== t0) return 'a file outside kit/ and checks/, or one git ignores, changed the tree';
        write('kit/new', 'n\n');
        if (treeNow(top) === t0) return 'a new file in kit/ left out of the tree';
        rmSync(join(top, 'kit/new'));
        write('checks/b.mjs', 'b2\n');
        const t1 = treeNow(top);
        if (t1 === t0) return 'an edited file in checks/ left out of the tree';
        record(top, t1, [['x', 'caught'], ['y', 'missed'], ['w', 'did not run']]);
        if (Object.keys(recordNow(top)).join() !== 'x') return `recorded: ${Object.keys(recordNow(top)).join(', ')}, not the one caught alone`;
        // The commit: its new entries on the tree it holds, and only then.
        git('add', recordFile);
        if (!stagedRefused(top).includes('x')) return 'an entry caught on files not committed let through';
        git('add', 'checks');
        if (stagedRefused(top)) return `an entry on the files committed refused: ${stagedRefused(top)}`;
        git('commit', '-q', '-m', 'x caught');
        const c1 = git('rev-parse', 'HEAD');
        write('kit/a.css', 'a2\n'); git('add', 'kit'); git('commit', '-q', '-m', 'a changed');
        const c2 = git('rev-parse', 'HEAD');
        // An entry kept from before stands on its own commit; a new one on another tree is refused, and dropped.
        record(top, t0, [['z', 'caught']]); git('add', recordFile);
        if (!stagedRefused(top).includes('z') || stagedRefused(top).includes('x')) return `with x kept and z new on an old tree: ${stagedRefused(top) || 'nothing refused'}`;
        const dropped = drop(top);
        if (dropped.join() !== 'z' || Object.keys(recordNow(top)).join() !== 'x') return `dropped ${dropped.join(', ') || 'none'}, left ${Object.keys(recordNow(top)).join(', ')}`;
        record(top, treeNow(top), [['v', 'caught']]); git('add', recordFile);
        if (stagedRefused(top)) return `x kept from its own commit refused: ${stagedRefused(top)}`;
        // Where each starts: x on c1's tree from c1, v from c2; one caught only at the start, or on files never committed, from the start.
        record(top, t0, [['u', 'caught']]); record(top, 'f'.repeat(40), [['q', 'caught']]);
        const s = startsSince(top, c0);
        const at = n => s.get(n)?.slice(0, 7) ?? 'the start';
        return s.get('x') !== c1 || s.get('v') !== c2 ? `x starts from ${at('x')}, v from ${at('v')}: not ${c1.slice(0, 7)} and ${c2.slice(0, 7)}` : s.has('u') || s.has('q') ? `started late: ${['u', 'q'].filter(n => s.has(n)).join(', ')}` : '';
    } },
    { name: "a change's faults from the run record", async run(copy) {
        // A copy of kit/ and checks/ in a repository: one fault's line changed and committed, then the gate
        // from the start with no record, with it, with it not read, and with the line changed after it.
        const top = join(copy.temp, 'gate');
        rmSync(top, { recursive: true, force: true });
        mkdirSync(top);
        for (const d of ['kit', 'checks']) cpSync(join(copy.scratch, d), join(top, d), { recursive: true });
        const git = (...a) => {
            const r = spawnSync('git', ['-C', top, '-c', 'user.name=proof', '-c', 'user.email=', '-c', 'commit.gpgsign=false', '-c', `core.hooksPath=${join(top, 'none')}`, ...a], { encoding: 'utf8' });
            if (r.status !== 0) throw new Error(`git ${a[0]}: ${r.stderr}`);
            return r.stdout.trim();
        };
        const f = faults.find(x => x.file === css), path = join(top, css);
        const nudge = () => writeFileSync(path, readFileSync(path, 'utf8').replace(f.text, () => f.text + ' '));
        git('init', '-q'); git('add', '.'); git('commit', '-q', '-m', 'start');
        const start = git('rev-parse', 'HEAD');
        nudge(); git('add', '.'); git('commit', '-q', '-m', 'its line');
        const gate = (...extra) => {
            const r = spawnSync(process.execPath, [join(top, 'kit/web/test/faults.mjs'), '--changed', start, '--list', ...extra], { encoding: 'utf8' });
            if (r.status !== 0) throw new Error(`the gate: exit ${r.status}: ${r.stdout.trim().split('\n').at(-1)}`);
            return r.stdout.split('\n').some(l => l.startsWith(`${f.name}  [`));
        };
        if (!gate()) return `"${f.name}" not kept with no record, its line changed`;
        record(top, treeOf(top, 'HEAD'), [[f.name, 'caught']]); git('add', '.'); git('commit', '-q', '-m', 'caught');
        if (gate()) return `"${f.name}" kept though caught on the files as they are`;
        if (!gate('--no-record')) return `"${f.name}" not kept under --no-record`;
        nudge();
        if (!gate()) return `"${f.name}" not kept, its line changed after it was caught`;
        record(top, 'f'.repeat(40), [[f.name, 'caught']]);
        return gate() ? '' : `"${f.name}" not kept, caught on files never committed`;
    } },
    { name: 'a whole run only when due', async run(copy) {
        // Each case: what --whole was given, the facts, and whether it runs.
        const cases = [
            [undefined, { sinceTag: 5, harnessNone: 2, majorMoved: true }, false],
            ['tag', { sinceTag: 0 }, false], ['tag', { sinceTag: 3 }, true],
            ['harness', { harnessNone: 0, sinceTag: 3, majorMoved: true }, false], ['harness', { harnessNone: 1 }, true],
            ['major', { majorMoved: false, sinceTag: 3, harnessNone: 1 }, false], ['major', { majorMoved: true }, true],
            ['', { sinceTag: 3, harnessNone: 1, majorMoved: true }, false], ['nightly', { sinceTag: 3, harnessNone: 1, majorMoved: true }, false],
        ];
        for (const [why, facts, runs] of cases) {
            if (!wholeRefused(why, facts) !== runs) return `--whole ${why ?? '(none)'} with ${JSON.stringify(facts)}: ${runs ? 'refused' : 'run'}`;
        }
        // The tool itself, with nothing named: it stops before a copy or a clean pass, and says why.
        const tool = join(copy.scratch, 'kit/web/test/faults.mjs');
        // And --changed or --whole harness with no commit to start from: a flag after it is not one.
        const none = /^not run: (--changed|--whole harness) takes the commit/m;
        for (const [extra, said = /^not run: /m] of [[[]], [['--fresh']], [['--whole', 'nightly']], [['--changed'], none], [['--changed', '--fresh'], none], [['--whole', 'harness'], none]]) {
            const r = spawnSync(process.execPath, [tool, '--list', ...extra], { encoding: 'utf8' });
            if (r.status !== 1 || !said.test(r.stdout)) return `--list ${extra.join(' ')}: exit ${r.status}, ${r.stdout.trim().split('\n').at(-1)}`;
        }
        const named = spawnSync(process.execPath, [tool, '--list', '--whole', 'tag', faults[0].name], { encoding: 'utf8' });
        return named.status === 1 ? '' : '--whole with a fault named was taken';
    } },
];

const every = proving ? proof : faults;
const called = a => f => f.name === a || f.check?.startsWith(a);
for (const a of args) {
    if (![...every, ...(proving ? toolProof : [])].some(called(a))) { console.log(`no fault and no check called "${a}"; --list says what there is`); process.exit(1); }
}
// Every fault planted is a whole run; --planted plants nothing and --proof proves the tool.
if (wholeWhy !== undefined && (args.length || byChange || proving || onlyPlanted)) { console.log('--whole runs every fault: it takes no fault named, --changed, --proof or --planted'); process.exit(1); }
const from = byChange && !proving ? startOf(repo, changedFrom, '--changed') : wholeWhy === 'harness' ? startOf(repo, harnessFrom, '--whole harness') : {};
if (from.refused) { console.log(`not run: ${from.refused}`); process.exit(1); }
let touched = [], cleanAlso = [], unrun = [];
if (byChange && !proving) {
    // Each fault from where its change starts: the commit given, or a later one the run record holds
    // it caught on (ran.mjs); one process for every start, as the selection reads the files as they are.
    const starts = noRecord ? new Map() : startsSince(repo, from.hash), groups = new Map();
    for (const f of faults) { const s = starts.get(f.name) ?? from.hash; groups.set(s, [...groups.get(s) ?? [], f]); }
    const edited = [], through = [], checked = [];
    const harness = { files: [], suites: [], none: [] };
    for (const [base, list] of groups) {
        const g = await gateFrom(base, list);
        touched.push(...g.touched); unrun.push(...g.unrun); edited.push(...g.edited); through.push(...g.through); checked.push(...g.checked);
        for (const k of Object.keys(harness)) harness[k] = [...new Set([...harness[k], ...g.harness[k]])];
    }
    cleanAlso = harness.suites;
    console.log(`--changed: ${from.said}: ${touched.length} faults, ${edited.length} of them new or edited, ${through.length} through a changed harness function, ${checked.length} by a check its test file changed; the others planted in a changed test file, or in the rule or function of a changed kit line`);
    const late = faults.filter(f => starts.has(f.name)).length;
    console.log(noRecord ? `the run record not read (--no-record): every fault from ${from.hash.slice(0, 7)}`
        : `the run record (${recordFile}): ${late} faults start from a later commit they were caught on, ${groups.size - (groups.has(from.hash) ? 1 : 0)} commits in all; ${faults.length - late} from ${from.hash.slice(0, 7)}`);
    if (unrun.length) console.log(`not run: ${unrun.length} faults whose check reaches a changed line of its test file only back to its page's load${listed ? ', listed below' : ` (${unrun.slice(0, 6).map(f => f.name).join(', ')}${unrun.length > 6 ? ', …; --list names them all' : ''})`}; the owner's to ask by name`);
    if (harness.files.length) console.log(`the harness changed (${harness.files.join(', ')}): the clean passes of ${harness.suites.join(', ')} run again`);
    if (harness.none.length) console.log(`a whole run may be asked for: harness lines in no function (${harness.none.slice(0, 6).join(', ')}${harness.none.length > 6 ? ', …' : ''}); the owner's to ask (--whole harness ${changedFrom}, run detached)`);
    console.log(wholeRunDue().said);
}
const chosen = args.length || byChange ? every.filter(f => args.some(a => called(a)(f)) || touched.includes(f)) : every;
const tools = !proving ? [] : args.length ? toolProof.filter(t => args.some(a => called(a)(t))) : toolProof;
if (!args.length && !byChange && !proving && !onlyPlanted) {
    const refused = wholeRefused(wholeWhy, wholeFacts(wholeWhy, from.hash));
    if (refused) { console.log(`not run: ${refused}`); process.exit(1); }
    console.log(`a whole run (--whole ${wholeWhy}): ${chosen.length} faults`);
}
if (listed) {
    for (const f of chosen) console.log(`${f.name}  [${f.suite}]  ${f.check}`);
    console.log(`${chosen.length} faults`);
    for (const f of unrun) console.log(`not run  ${f.name}  [${f.suite}]  ${f.check}`);
    if (unrun.length) console.log(`${unrun.length} not run`);
    process.exit(0);
}
// What can be known without running anything, in seconds: each fault's text once in its file, on one
// line, and its check's words in a script its suite is made of, as they read there (namedIn). A commit
// that rewrites a line finds here the faults it left stale (LESSONS.md, 2026-11-08); --changed asks it
// of every fault, as a change far from a fault can still make its text twice.
if (onlyPlanted || (byChange && !proving)) {
    const scripts = new Map(), source = suite => scripts.get(suite) ?? scripts.set(suite, scriptsOf(suite, repo)).get(suite);
    const writes = (texts, check) => texts.some(t => checkAt(t, check).length);
    let stale = 0;
    const asked = onlyPlanted ? chosen : faults;
    for (const f of asked) {
        const times = readFileSync(join(repo, f.file), 'utf8').split(f.text).length - 1;
        const why = /[\r\n]/.test(f.text) ? 'its text spans lines' : times !== 1 ? `its text is in ${f.file} ${times} times`
            : !writes(source(f.suite), f.check) ? `${f.suite}'s source has no check "${f.check}"` : '';
        if (why) { stale++; console.log(`STALE  ${f.name}: ${why}`); }
    }
    console.log(stale ? `${stale} of ${asked.length} stale${onlyPlanted ? '' : ': nothing run'}` : `all ${asked.length} would be planted`);
    if (onlyPlanted || stale) process.exit(stale ? 1 : 0);
}
if (!chosen.length && !tools.length && !cleanAlso.length) { console.log('no faults to plant'); process.exit(0); }

/** Plants the fault, runs its suite until its check has failed, puts the file back. */
async function plant(copy, f, limit) {
    const path = join(copy.scratch, f.file);
    const was = readFileSync(path, 'utf8');
    const times = was.split(f.text).length - 1;
    if (/[\r\n]/.test(f.text) || times !== 1) return { verdict: 'not planted', said: `its text is in ${f.file} ${times} times` };
    writeFileSync(path, was.replace(f.text, () => f.with));
    try {
        const r = await run(copy, f.suite, f.timeout ?? limit, f.check);
        const verdict = r.failed.some(l => l.startsWith(f.check)) ? 'caught' : !r.finished ? 'did not run' : !r.failed.length ? 'missed' : 'not caught';
        const others = r.failed.filter(l => !l.startsWith(f.check)).map(l => l.slice(0, 70));
        const said = [verdict === 'did not run' ? (r.timedOut ? 'out of time' : r.lines.find(l => /Error/.test(l)) ?? r.lines.at(-1) ?? 'nothing printed')
            : others.length ? `also failed: ${others.join(' · ')}` : '', r.stuck ? 'its suite was still there 10 s after it was ended' : '',
            r.ending ? `${r.ending} left still ending past its kill at the limit, set aside` : ''].filter(Boolean).join('; ');
        return { verdict, said, took: r.took, left: r.left, stuck: r.stuck };
    } finally {
        writeFileSync(path, was);
    }
}

let bad = 0;
const copies = [];
const began = Date.now();
// The tree the copies are made of, for the run record: read before and after they are made, and none
// when the files changed meanwhile. The proof records nothing.
let tree = '';
const endings = [];
try {
    const before = proving ? '' : treeNow(repo);
    for (let i = 0; i < Math.max(1, Math.min(atOnce, chosen.length)); i++) copies.push(makeCopy());
    tree = before && treeNow(repo) === before ? before : '';
    if (before && !tree) console.log('kit/ or checks/ changed while the copies were made: nothing will be recorded');
    // The proof keeps its passes in its own scratch folder: it neither reads nor leaves one of a real run.
    const store = proving ? join(copies[0].scratch, 'kept') : keptPasses();

    // The clean passes, as many at once as the faults will be. Anything found here is no fault's doing,
    // and every ending after it would mean nothing.
    const clean = new Map();
    let dirty = false;
    await share(copies, [...new Set([...chosen.map(f => f.suite), ...cleanAlso])], async (copy, suite) => {
        if (dirty) return;
        const r = await cleanPass(copy, suite, store, fresh);
        if (!r.finished || r.failed.length) {
            console.log(`the clean pass of ${suite} did not pass, so no fault was planted:\n` + (r.failed.length ? r.failed.join('\n') : r.lines.slice(-8).join('\n')));
            dirty = true;
            return;
        }
        clean.set(suite, r);
        console.log(`clean     ${suite} (${r.kept ? `kept from ${r.on}, ${seconds(r.took)} then` : seconds(r.took)})`);
    });
    if (dirty) { bad++; throw new Error('not clean'); }

    // Said as each ends: with runs at once, not in the list's order.
    const counts = {};
    const say = (right, verdict, name, rest) => {
        counts[verdict] = (counts[verdict] ?? 0) + 1;
        if (!right) bad++;
        console.log(`${right ? 'as it should ' : 'WRONG        '}${verdict.padEnd(12)} ${name}${rest}`);
    };
    await share(copies, chosen, async (copy, f) => {
        const c = clean.get(f.suite);
        // A suite that prints what passed can say at once that a named check is not among them.
        const named = !c.passed.length || c.passed.some(l => l.startsWith(f.check));
        // Runs at once share the machine, so each has longer before it is out of time.
        const r = named ? await plant(copy, f, Math.max(60000, 3 * c.took * copies.length)) : { verdict: 'not planted', said: `${f.suite} has no check starting "${f.check}"` };
        const right = !proving ? r.verdict === 'caught'
            : r.verdict === f.expect && !r.stuck && (f.left === undefined || f.left === r.left > 0) && (f.within === undefined || r.took <= f.within);
        const left = proving && r.left ? `, ended ${r.left} left running` : '';
        endings.push([f.name, r.verdict]);
        say(right, r.verdict, f.name, `${r.took === undefined ? '' : ` (${seconds(r.took)}${left})`}${r.said ? ': ' + r.said : ''}`);
    });
    for (const [i, t] of tools.entries()) {
        const wrong = await t.run(copies[0], join(copies[0].scratch, `kept-${i}`));
        say(!wrong, wrong ? 'not proved' : 'proved', t.name, wrong ? ': ' + wrong : '');
    }
    const result = `${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(', ')}; ${bad ? `${bad} not as they should be` : 'all as they should be'}`;
    console.log(`\n${result} (${seconds(Date.now() - began)}, ${copies.length} at once)`);
    if (!args.length && !byChange && !proving) {
        writeFileSync(wholeRun, JSON.stringify({ on: new Date().toLocaleString('sv-SE').slice(0, 16), Chrome: chromeVersion(), Node: process.version, result }));
    }
} catch (e) {
    if (e.message !== 'not clean') { console.log(String(e.stack ?? e)); bad++; }
} finally {
    await discard(copies);
    if (tree) { const n = record(repo, tree, endings); if (n) console.log(`${n} caught written to ${recordFile}, on ${tree.slice(0, 7)}`); }
}
process.exit(bad ? 1 : 0);
