// The bell, from the options picked (web/options.js, part `bell`; H5, item 5): Manhwara's top bar or
// the rail as the shell draws them (recipes/shell.js), the bell opening its list in the shell's
// panel's place: under the bell, its end at the bell's, in a top bar; beside the rail, its top at
// the bell's. Its rows as many as make up the count (the stage's pick), none its empty line; under
// the pointer, or with a key's focus in it, a row's end gives way to Mark read, which takes the row
// away and the count with it. A row or See all opens its screen and closes the list. What is
// pressed is written under the stage.

import shell, { count, bellName } from './shell.js';
import { library, coverOf, esc, ago } from '../common.js';
import { close } from '../../web/layers.js';

/** The shell's options as Manhwara's, but the kind, the stage's pick here. */
const asManhwara = { field: 'off', gives: 'words-more-search', fold: 'settings-downloads', middle: 'off' };

// The bell's list: the series with new chapters, the latest first, each with how many and when.
const news = [[4, 3, 2], [11, 1, 5], [1, 2, 9], [16, 1, 26], [8, 4, 30], [20, 1, 49], [13, 2, 52], [6, 1, 70], [18, 1, 96], [2, 3, 120], [23, 1, 150], [9, 2, 200]];
/** The rows that make up the count: as many as reach it, the last taking what is left (19: ten rows; 128: all, the last 108). */
function newsOf(count) {
    const rows = [];
    let left = count === 'none' ? 0 : Number(count);
    const series = library();
    for (const [i, n, h] of news) {
        if (left <= 0) break;
        const last = rows.length === news.length - 1, take = last ? left : Math.min(n, left);
        rows.push({ s: series[i], n: take, h });
        left -= take;
    }
    return rows;
}
const chapters = ({ s, n }) => (n === 1 ? `Chapter ${s.total}` : `Chapters ${s.total - n + 1}–${s.total}`);
const newsRow = r => `<div class="hk-row" role="listitem" data-series="${r.s.id}" data-new="${r.n}"><a class="hk-row-main" href="#series/${r.s.id}"><img class="hk-picture" src="${coverOf(r.s.title)}" alt=""><span class="hk-row-text"><span>${esc(r.s.title)}</span><span>${chapters(r)}</span></span></a>`
    + `<div class="hk-row-end-swap"><span class="hk-row-end-words"><span>${ago(r.h)}</span><span class="hk-badge">+${r.n}</span></span><button class="hk-icon-button" aria-label="Mark read" data-tip="Mark read: the chapters stay unread"><svg class="hk-icon" data-icon="done"></svg></button></div></div>`;
const emptyNews = '<div class="hk-empty"><p>You\'re up to date on everything you follow closely.</p></div>';
/** The list the bell opens, a list in a layer (the list's kind layer): its heading line, its rows in their scroll (or the empty line), its foot See all and the setting. */
const bellList = o => {
    const rows = newsOf(o.count);
    return `
        <hk-popover id="bell-list" class="hk-bell-list" label="New chapters"><div class="hk-list hk-in-layer">
            <div class="hk-list-title"><h2>New chapters</h2>${o.count === 'none' ? '' : `<span class="hk-list-count">${o.count}</span>`}</div>
            ${rows.length ? `<div class="hk-scroll"><div class="hk-scroll-area" role="list" aria-label="New chapters">${rows.map(newsRow).join('')}</div><hk-scrollbar></hk-scrollbar></div>` : emptyNews}
            <div class="hk-list-foot"><a class="hk-see-all" href="#new-chapters">See all<svg class="hk-icon" data-icon="next"></svg></a>
            <div class="hk-setting-row"><span class="hk-setting-label">Only series I'm caught up on</span><hk-switch label="Only series I'm caught up on" checked></hk-switch></div></div>
        </div></hk-popover>`;
};

/** The list's own: a row or See all opens its screen and closes the list; Mark read takes the row away, the count with it, focus on the next row (or the list, the last gone). */
function act(root, o, { said }) {
    const list = root.querySelector('.hk-bell-list');
    const titleOf = el => library().find(s => s.id === el.closest('[data-series]')?.dataset.series)?.title;
    list.addEventListener('click', e => {
        const t = e.target instanceof Element ? e.target : null;
        const opened = t?.closest('.hk-row-main, .hk-see-all'), done = t?.closest('.hk-row-end-swap > button');
        if (opened) {
            e.preventDefault();
            said.textContent = opened.matches('.hk-see-all') ? 'See all: New chapters' : `Opened: ${titleOf(opened)}`;
            close(list);
        } else if (done) {
            const row = done.closest('.hk-row'), next = row.nextElementSibling ?? row.previousElementSibling;
            const left = [...list.querySelectorAll('.hk-row')].reduce((n, r) => n + Number(r.dataset.new), 0) - Number(row.dataset.new);
            said.textContent = `Marked read: ${titleOf(row)}`;
            row.remove();
            const counted = { ...o, count: left ? String(left) : 'none' };
            for (const bell of root.querySelectorAll('[data-menu="bell-list"]')) {
                bell.querySelector('.hk-on-icon')?.remove();
                bell.insertAdjacentHTML('beforeend', count(counted));
                bell.setAttribute('aria-label', bellName(counted));
            }
            const head = list.querySelector('.hk-list-title');
            head.querySelector('.hk-list-count')?.remove();
            if (left) head.insertAdjacentHTML('beforeend', `<span class="hk-list-count">${left}</span>`);
            else list.querySelector('.hk-in-layer > .hk-scroll').outerHTML = emptyNews;
            if (next) next.querySelector('.hk-row-main').focus(); else { list.tabIndex = -1; list.focus(); }
        }
    });
    list.addEventListener('change', e => { said.textContent = `Only series I'm caught up on: ${e.detail?.value ? 'on' : 'off'}`; });
}

/** The count at the shell's default where the stage picks none, as the shell's own. */
const withCount = o => ({ count: '19', ...asManhwara, ...o });

export default {
    markup: (o, how) => shell.markup({ ...withCount(o), panel: bellList(withCount(o)) }, how),
    setup(root, o, how) {
        shell.setup(root, withCount(o), how);
        act(root, withCount(o), how);
    },
};
