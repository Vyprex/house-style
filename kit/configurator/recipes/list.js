// A list of things, from the options picked (web/options.js, part `list`): `markup` writes what an
// app writes — the list's top, its head row, the rows of the sample library, the selection bar —
// and `setup` does what the app does around the kit: it searches, filters and sorts the rows, writes
// them again for another view, deletes what the bar confirms, loads. The kit's own behaviour
// (picking, the bar, the menus, the scrollbar) is the kit's, wired by nothing here.

import { library, statusNames, statuses, swatches, ago, coverOf, fillIcons, esc } from '../common.js';

const kinds = { page: '', box: '', cards: 'hk-card-list', covers: 'hk-cover-grid' };
const isRows = kind => kind === 'page' || kind === 'box';
const sortNames = { title: 'Title', chapter: 'Read', status: 'Status', updated: 'Updated' };
const firstOf = v => (v === 'updated' || v === 'chapter' ? 'descending' : 'ascending');
const groupsOf = [['today', 'Today', s => s.hoursAgo < 24], ['yesterday', 'Yesterday', s => s.hoursAgo >= 24 && s.hoursAgo < 48], ['earlier', 'Earlier', s => s.hoursAgo >= 48]];

const tickBox = label => `<button class="hk-check" role="checkbox" aria-checked="false" aria-label="${esc(label)}"><svg class="hk-icon hk-tick" data-icon="done"></svg><svg class="hk-icon hk-some" data-icon="some"></svg></button>`;
const statusOf = (s, rank = '') => `<span class="app-status hk-secondary"${rank}><span class="hk-swatch" style="--hk-swatch: ${swatches[s.status]}"></span>${statusNames[s.status]}</span>`;
const searchField = pill => `<label class="hk-search${pill ? ' hk-pill' : ''}"><svg class="hk-icon" data-icon="search"></svg><input type="search" placeholder="Search the library" aria-label="Search the library"><button class="hk-search-clear" aria-label="Clear the search"><svg class="hk-icon" data-icon="close"></svg></button></label>`;
const sortButton = () => `<button class="hk-sort-menu" data-menu="list-sort"><hk-fit data-menu-value></hk-fit><span class="hk-sort-sign"></span></button>`;
/** The sort menu's button stands where no names sort: over cards and covers, with no head row, or wherever the project picked a menu. */
const sortsByMenu = (o, kind) => o.sort === 'menu' || (o.sort === 'names' && (!isRows(kind) || o.head === 'none'));
/** Where it stands: at the head row's end over cards and covers, else over the list, after the tools. */
const menuInHead = (o, kind) => !isRows(kind) && o.head !== 'none';

/**
 * The list's columns, as custom properties on it: the tick box, the title, Read, Status, Updated.
 * The title var(--hk-title), each other minmax(its floor, its width): the kit's columns script
 * narrows them in the order INTERFACE.md gives.
 */
const read = 'minmax(44px, 64px)', barCell = 'minmax(140px, 220px)', status = 'minmax(100px, 120px)', updated = 'minmax(84px, 88px)';
/** Whether its rows open to sub-rows: over rows on the page only, so not in another view. */
const opensRows = (o, kind) => o['sub-rows'] === 'on' && kind === 'page';
function columnsOf(o, kind) {
    const tick = o.picks === 'on' ? '20px ' : '';
    if (!isRows(kind)) return `--hk-columns: ${tick}minmax(0, 1fr) auto`;
    const lead = tick + (opensRows(o, kind) ? '32px ' : ''), second = o.bar === 'none' ? read : barCell;
    const props = [`--hk-columns: ${lead}var(--hk-title) ${second} ${status} ${updated}`];
    if (o.gap === '24') props.push('--hk-column-gap: 24px');
    if (o['head-top'] === 'on') props.push('--hk-head-top: 56px');
    return props.join('; ');
}
/** The list's own classes: none beyond what it is. */
const listClasses = o => (o.picks === 'on' ? '' : 'hk-list');
/**
 * Each column's rank in the order of importance, as its name and cells carry it: the first to hide
 * "1". Read, Status and Updated: the least important first, as the order picked says.
 */
const orders = { updated: { updated: 1, status: 2, chapter: 3 }, status: { status: 1, updated: 2, chapter: 3 } };
const hide = (o, column) => ` data-hk-hide="${orders[o.hide][column]}"`;
/** What opens a series, where the rows open it: a link to its page (here an address of its own). */
const opener = (o, s, cls, inner) => (o.opens === 'on' ? `<a class="${cls}" href="#series-${s.id}">${inner}</a>` : `<span class="${cls}">${inner}</span>`);

/** The Read column's cell: the figure, or a bar and its figures. A series stopped has its bar amber; a share is against the most read. */
const mostRead = Math.max(...library().map(s => s.read));
function readCell(o, s) {
    const rank = hide(o, 'chapter');
    if (o.bar === 'progress') return `<span class="hk-row-bar"${rank}><span class="hk-progress${s.status === 'paused' ? ' halted' : ''}" style="--value: ${(s.read / s.total).toFixed(3)}"><span></span></span><span class="hk-secondary hk-figures">${s.read} of ${s.total}</span></span>`;
    if (o.bar === 'share') return `<span class="hk-row-bar"${rank}><span class="hk-rank" style="--value: ${(s.read / mostRead).toFixed(3)}"></span><span class="hk-secondary hk-figures">${s.read}</span></span>`;
    return `<span class="hk-end hk-figures"${rank}>${s.read}</span>`;
}

/** A series' last chapters, as sub-rows; a series planned, nothing read of it, has nothing to open. */
const chaptersOf = s => (s.status === 'planning' ? [] : Array.from({ length: 12 }, (_, i) => s.total - i).filter(n => n > 0));
const toggleOf = s => (chaptersOf(s).length ? `<button class="hk-icon-button small hk-row-toggle" aria-expanded="false" aria-controls="chapters-${s.id}" aria-label="Show its chapters" data-other-label="Hide its chapters"><svg class="hk-icon" data-icon="next"></svg></button>` : '<span></span>');
function subRowsOf(s, print) {
    const all = chaptersOf(s);
    if (!all.length) return '';
    const stateOf = n => (n <= s.read ? 'Read' : n > s.total - s.fresh ? 'New' : 'Not read');
    const rows = (print ? all.slice(0, 2) : all).map(n => `<div class="hk-row"><span>Chapter ${n}</span><span class="hk-secondary">${stateOf(n)}</span><span class="hk-end hk-secondary">${ago(s.hoursAgo + (s.total - n) * 168)}</span></div>`).join('')
        + (print ? `\n<!-- ${all.length - 2} more written the same way -->` : '');
    return `<div class="hk-sub-rows hk-scroll" id="chapters-${s.id}"><div class="hk-scroll-area"><div class="hk-list" style="--hk-columns: minmax(100px, 140px) minmax(0, 1fr) ${updated}">${rows}</div></div><hk-scrollbar></hk-scrollbar></div>`;
}

/** One series as a row, a card or a cover card; `print` names the cover's file instead of drawing it. */
function itemOf(s, o, kind, print) {
    const key = o.picks === 'on' ? `data-pick="${s.id}"` : `data-id="${s.id}"`;
    const tick = o.picks === 'on' ? tickBox('Pick ' + s.title) : '';
    const cover = print ? `covers/${s.id}.jpg` : coverOf(s.title);
    const secondary = `<span class="hk-secondary">Read to chapter ${s.read} · Updated ${ago(s.hoursAgo)}</span>`;
    if (kind === 'cards') return `<div class="hk-card" ${key}><span class="hk-card-art" style="--hk-art: url('${cover}')"></span>${tick}
        ${opener(o, s, 'hk-row-main', `<img class="hk-picture" src="${cover}" alt=""><span class="hk-row-text"><span>${esc(s.title)}</span>${secondary}</span>`)}
        <span class="app-card-end">${statusOf(s)}</span></div>`;
    if (kind === 'covers') return `<div class="hk-cover-card" ${key}><div class="hk-cover">${opener(o, s, 'hk-cover-picture', `<img src="${cover}" alt="">`)}${tick}${s.fresh ? `<span class="hk-badge hk-corner" aria-label="${s.fresh} new">+${s.fresh}</span>` : ''}</div>
        ${opener(o, s, 'hk-cover-title', esc(s.title))}${statusOf(s)}</div>`;
    const text = `<span class="hk-row-text"><span>${esc(s.title)}</span>${o.secondary === 'on' ? secondary : ''}</span>`;
    const main = o.picture === 'cover' ? opener(o, s, 'hk-row-main', `<img class="hk-picture" src="${cover}" alt="">${text}`)
        : o.picture === 'letter' ? opener(o, s, 'hk-row-main', `<span class="hk-picture hk-letter" aria-hidden="true"><span>${esc(s.title[0])}</span></span>${text}`)
        : o.opens === 'on' ? opener(o, s, 'hk-row-main', text) : text;
    const opensHere = opensRows(o, kind);
    const row = `<div class="hk-row" ${key}>${tick}${opensHere ? toggleOf(s) : ''}
        ${main}
        ${readCell(o, s)}${statusOf(s, hide(o, 'status'))}<span class="hk-end hk-secondary"${hide(o, 'updated')}>${ago(s.hoursAgo)}</span></div>`;
    return opensHere ? `<div class="hk-row-group">${row}${subRowsOf(s, print)}</div>` : row;
}

/** The rows, under their group headings where the list has groups; `rows` cuts each run short, for the printed markup. */
function itemsOf(series, o, kind, { print = false, rows = Infinity } = {}) {
    const run = list => list.slice(0, rows).map(s => itemOf(s, o, kind, print)).join('\n')
        + (list.length > rows ? `\n<!-- ${list.length - rows} more written the same way -->` : '');
    if (o.groups !== 'on') return `<div class="${kinds[kind]}" data-rows>${run(series)}</div>`;
    return groupsOf.map(([id, name, holds]) => `<section class="hk-group" data-pick-group aria-labelledby="group-${id}">
        <div class="hk-group-head">${o.picks === 'on' ? tickBox(`Pick every series updated ${name.toLowerCase()}`).replace('<button', '<button data-pick-all') : ''}<div class="hk-group-title"><h4 class="hk-heading" id="group-${id}">${name}</h4><span class="hk-note"></span></div></div>
        <div class="${kinds[kind]}" data-rows="${id}">${run(series.filter(holds))}</div></section>`).join('\n');
}

function headOf(o, kind) {
    if (o.head === 'none') return '';
    const pickAll = o.picks === 'on' ? tickBox('Pick every row shown').replace('<button', '<button data-pick-all') : '';
    const name = (v, cls = '', rank = '') => o.sort === 'names' && isRows(kind)
        ? `<hk-sort${cls ? ` class="${cls}"` : ''}${rank} value="${v}"${firstOf(v) === 'descending' ? ' first="descending"' : ''}${v === 'updated' ? ' aria-sort="descending"' : ''}>${sortNames[v]}</hk-sort>`
        : `<span${cls ? ` class="${cls}"` : ''}${rank}>${sortNames[v]}</span>`;
    const first = o.search === 'head' ? `<span class="hk-head-cell">${name('title')}${searchField(true)}</span>` : name('title');
    const rest = isRows(kind) ? name('chapter', o.bar === 'none' ? 'hk-end' : '', hide(o, 'chapter')) + name('status', '', hide(o, 'status')) + name('updated', 'hk-end', hide(o, 'updated')) : '';
    const menu = sortsByMenu(o, kind) && menuInHead(o, kind) ? sortButton() : '';
    return `<div class="hk-list-head">${pickAll}${opensRows(o, kind) ? '<span></span>' : ''}${first}${rest}${menu}</div>`;
}

function topOf(o, kind) {
    const count = o.count === 'on' ? '<span class="hk-list-count"></span>' : '';
    const pills = o.filters === 'pills' ? `<hk-segmented class="hk-apart" value="all" aria-label="Show"><button data-value="all">All<span class="hk-count"></span></button>${statuses.map(s =>
        `<button data-value="${s}" style="--hk-swatch: ${swatches[s]}"><span class="hk-swatch"></span>${statusNames[s]}<span class="hk-count"></span></button>`).join('')}</hk-segmented>` : '';
    const chips = o.filters === 'chips' ? `<hk-chips aria-label="Show">${statuses.map(s => `<button data-value="${s}">${statusNames[s]}</button>`).join('')}</hk-chips>
        <button class="hk-button quiet" data-clear-filters>Clear filters</button>` : '';
    const menu = sortsByMenu(o, kind) && !menuInHead(o, kind) ? `<span class="hk-spring"></span>${sortButton()}` : '';
    const tools = o.search === 'top' || chips || menu ? `<div class="hk-list-tools">${o.search === 'top' ? searchField(false) : ''}${chips}${menu}</div>` : '';
    const views = o.views === 'on' ? `<hk-segmented class="hk-icons hk-end" value="${isRows(kind) ? 'rows' : kind}" aria-label="View">
        <button data-value="rows" aria-label="As rows"><svg class="hk-icon" data-icon="view-rows"></svg></button>
        <button data-value="cards" aria-label="As cards"><svg class="hk-icon" data-icon="view-cards"></svg></button>
        <button data-value="covers" aria-label="As covers"><svg class="hk-icon" data-icon="view-covers"></svg></button></hk-segmented>` : '';
    return `<div class="hk-list-top${o['one-line'] === 'on' ? ' hk-one-line' : ''}">
    <div class="hk-list-title"><h3 class="hk-title">Library</h3>${count}</div>${pills}${tools}${views}</div>`;
}

const emptyLine = o => (o.search !== 'none' || o.filters !== 'none'
    ? '<div class="hk-empty" hidden><p>No series in the library has these words in its title, with these filters on.</p><button class="hk-button quiet" data-clear-filters>Clear filters</button></div>'
    : '<div class="hk-empty" hidden><p>Nothing in the library: a series added from the search page waits here.</p></div>');

/** The part's markup; `print` for the markup shown to copy (the covers named, the rows cut short). */
function markup(o, { print = false } = {}) {
    const kind = o.kind, series = library();
    const tag = o.picks === 'on' ? 'hk-picks' : 'div';
    // A part with nothing to write (no head row, say) leaves no empty line in the printed markup.
    const inner = [headOf(o, kind), itemsOf(series, o, kind, { print, rows: print ? 2 : Infinity }), emptyLine(o)].filter(s => s.trim());
    const list = `<${tag} id="list" class="${listClasses(o)}"${o.picks === 'on' ? ' main' : ''} style="${columnsOf(o, kind)}">
    ${inner.join('\n    ')}
</${tag}>`.replace(' class=""', '');
    const placed = kind === 'box' ? `<div class="hk-scroll" style="height: 392px"><div class="hk-scroll-area">
${list}
</div><hk-scrollbar></hk-scrollbar></div>` : list;
    const bar = o.picks === 'on' ? `
<hk-selection-bar for="list" hidden aria-label="The picked series"><span class="hk-selection-count" data-count="{n} picked"></span><span class="hk-bar-gap"></span>
    <button class="hk-button" data-act="Marked read"><svg class="hk-icon" data-icon="done"></svg>Mark read</button>
    <button class="hk-button danger" value="delete" data-ask="Delete {n} series?" data-ask-one="Delete 1 series?"><svg class="hk-icon" data-icon="delete"></svg>Delete</button>
    <button class="hk-icon-button" data-pick-none></button></hk-selection-bar>` : '';
    const menu = sortsByMenu(o, kind) || (o.views === 'on' && o.sort === 'names') ? `
<hk-menu id="list-sort" label="Sort" value="updated" order="descending">
    ${Object.entries(sortNames).map(([v, n]) => `<button data-value="${v}"${firstOf(v) === 'descending' ? ' data-first="descending"' : ''}>${n}</button>`).join('')}</hk-menu>` : '';
    // The app's own bar, staying at the window's top, where the head row sticks below it.
    const appBar = o['head-top'] === 'on' ? '<header class="app-bar">The app\'s own top bar, 56 high</header>\n' : '';
    return `${appBar}${topOf(o, kind)}\n${placed}${bar}${menu}`;
}

function setup(root, o, { demo, said }) {
    let series = library();
    let kind = o.kind;
    let sortBy = { value: 'updated', order: 'descending' };
    const list = root.querySelector('#list');
    const search = () => root.querySelector('.hk-search input');
    const pills = root.querySelector('.hk-list-top hk-segmented.hk-apart');
    const chips = root.querySelector('.hk-list-top hk-chips');
    const menu = root.querySelector('#list-sort');
    const key = o.picks === 'on' ? 'pick' : 'id';
    const sorts = { updated: (a, b) => a.hoursAgo - b.hoursAgo, title: (a, b) => a.title.localeCompare(b.title), chapter: (a, b) => b.read - a.read,
        status: (a, b) => statuses.indexOf(a.status) - statuses.indexOf(b.status) || a.title.localeCompare(b.title) };

    // Searches, filters and sorts: each row is moved into its order and hidden or shown, never written again.
    function show() {
        const words = (search()?.value ?? '').trim().toLowerCase();
        const wanted = pills ? [pills.value] : chips?.value?.length ? chips.value : ['all'];
        const passes = s => wanted.includes('all') || wanted.includes(s.status);
        const turned = sortBy.order === firstOf(sortBy.value) ? 1 : -1;
        const matching = new Set(series.filter(s => s.title.toLowerCase().includes(words)).map(s => s.id));
        let shown = 0;
        for (const s of [...series].sort((a, b) => turned * sorts[sortBy.value](a, b))) {
            const found = list.querySelector(`[data-${key}="${s.id}"]`), item = found.closest('.hk-row-group') ?? found;
            item.parentElement.append(item);
            item.hidden = !(matching.has(s.id) && passes(s));
            if (!item.hidden) shown++;
        }
        if (pills) for (const b of pills.querySelectorAll('button[data-value]')) {
            const v = b.dataset.value;
            b.querySelector('.hk-count').textContent = series.filter(s => matching.has(s.id) && (v === 'all' || s.status === v)).length;
        }
        for (const g of list.querySelectorAll('.hk-group')) {
            const n = [...g.querySelectorAll(`[data-${key}]`)].filter(r => !r.closest('[hidden]')).length;
            g.querySelector('.hk-group-title .hk-note').textContent = n ? `${n} series` : '';
        }
        const count = root.querySelector('.hk-list-count');
        if (count) count.textContent = String(shown);
        list.querySelector('.hk-empty').hidden = shown > 0;
        for (const c of root.querySelectorAll('[data-clear-filters]')) {
            const nothing = !words && !(chips?.value?.length) && (!pills || pills.value === 'all');
            if (c.closest('.hk-empty')) continue;
            c.setAttribute('aria-disabled', String(nothing));
            if (nothing) c.dataset.tip = 'No filter is on'; else delete c.dataset.tip;
        }
    }
    // Another view: the rows written again in its kind, the picks kept.
    function write() {
        const picked = o.picks === 'on' ? list.value : [];
        list.querySelector('.hk-list-head')?.remove();
        list.insertAdjacentHTML('afterbegin', headOf(o, kind));
        for (const r of list.querySelectorAll('[data-rows], .hk-group')) r.remove();
        list.querySelector('.hk-empty').insertAdjacentHTML('beforebegin', itemsOf(series, o, kind));
        list.setAttribute('style', columnsOf(o, kind));
        fillIcons(list);
        wireHead();
        if (o.picks === 'on') list.value = picked;
        show();
    }
    const sorted = e => {
        const by = list.querySelector('hk-sort:not([aria-sort="none"])');
        sortBy = e?.detail?.value ? { value: e.detail.value, order: e.detail.order } : by ? { value: by.value, order: by.order } : sortBy;
        for (const h of list.querySelectorAll('hk-sort')) h.order = h.value === sortBy.value ? sortBy.order : 'none';
        if (menu) { menu.value = sortBy.value; menu.order = sortBy.order; }
        show();
    };
    const clear = () => {
        if (search()) search().value = '';
        if (pills) pills.value = 'all';
        if (chips) chips.value = [];
        show();
    };
    function wireHead() {
        search()?.addEventListener('input', show);
        for (const h of list.querySelectorAll('hk-sort')) h.order = h.value === sortBy.value ? sortBy.order : 'none';
    }
    list.addEventListener('sort', sorted);
    menu?.addEventListener('sort', sorted);
    pills?.addEventListener('change', show);
    chips?.addEventListener('change', show);
    root.querySelector('.hk-list-top .hk-search input')?.addEventListener('input', show);
    root.addEventListener('click', e => { if (e.target.closest('[data-clear-filters]:not([aria-disabled="true"])')) clear(); });
    // A row that opens its series: the app goes to the series' page; here it says so.
    root.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#series-"]');
        if (!a) return;
        e.preventDefault();
        said.textContent = `Opened: ${series.find(s => '#series-' + s.id === a.getAttribute('href'))?.title}`;
    });
    // A row opened or closed: the sample has its chapters written already; an app may draw them now.
    root.addEventListener('change', e => { if (e.target.closest('.hk-row-toggle')) said.textContent = `The toggle said change: ${e.detail.value}`; });
    root.querySelector('hk-segmented.hk-icons')?.addEventListener('change', e => { kind = e.detail.value === 'rows' ? o.kind : e.detail.value; write(); });
    wireHead();

    // What the app does with the picked: the bar's actions; Delete asks inside the bar, its answer acts.
    if (o.picks === 'on') {
        const bar = root.querySelector('hk-selection-bar');
        for (const b of bar.querySelectorAll('[data-act]')) b.addEventListener('click', () => { said.textContent = `${b.dataset.act}: ${list.value.length} series`; });
        bar.addEventListener('confirm', () => {
            const gone = new Set(list.value);
            series = series.filter(s => !gone.has(s.id));
            for (const id of gone) list.querySelector(`[data-pick="${id}"]`).remove();
            show();
            said.textContent = `Deleted: ${gone.size} series`;
        });
        list.addEventListener('change', e => { if (e.target === list) said.textContent = `The list said change: ${e.detail.value.length} picked`; });
    }

    // Loading, from the stage's own button: placeholders in each place until the rows come, or the rows kept faint.
    if (o.loading !== 'none') {
        demo.innerHTML = `<button class="hk-button" id="load">Load again</button><span class="hk-note">${o.loading === 'faint' ? 'The rows stay, faint, until the answer comes' : 'A placeholder in each place until the rows come'}</span>`;
        demo.querySelector('#load').addEventListener('click', () => {
            const holders = [...list.querySelectorAll('[data-rows]')];
            if (o.loading === 'faint') for (const h of holders) h.setAttribute('aria-busy', 'true');
            else for (const item of list.querySelectorAll(`[data-${key}]:not([hidden])`)) { item.classList.add('hk-waiting'); item.setAttribute('aria-hidden', 'true'); }
            setTimeout(() => {
                for (const h of holders) h.removeAttribute('aria-busy');
                for (const item of list.querySelectorAll('.hk-waiting')) { item.classList.remove('hk-waiting'); item.removeAttribute('aria-hidden'); }
            }, 1200);
        });
    }
    sorted();
}

export default { markup, setup };
