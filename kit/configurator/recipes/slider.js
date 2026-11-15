// A slider, from the options picked (web/options.js, part `slider`): two of Manhwara's settings,
// 360 wide, stacked as its reader panel and Settings page have them. Its value as a word: Counts as
// read at says The end at 100 and its figures below; the cache is a slider of seven stops, each a
// size, shown and stepped by ← and →, not typed. Without it: the figures everywhere, and the cache
// any whole number of GB, typed. The mark at the default: a line across each track where its
// default is (Counts as read at's under its thumb, at 100). What each said is written under them.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o) {
    const words = o.word === 'on', mark = o.mark === 'on' ? ' mark' : '';
    const cache = words
        ? 'stops="256:256 MB|512:512 MB|1024:1 GB|2048:2 GB|3072:3 GB|5120:5 GB|10240:10 GB" value="2048" default="1024"'
        : 'min="1" max="10" step="1" value="2" default="1" unit=" GB"';
    return `<div style="display: grid; gap: var(--space-4); max-width: 360px">
<div class="hk-setting-row hk-stacked"><span class="hk-setting-label">Counts as read at</span>
    <hk-slider id="app-read" min="50" max="100" step="5" value="100" default="100" unit="%"${words ? ' words="100:The end"' : ''} label="Counts as read at"${mark}></hk-slider></div>
<div class="hk-setting-row hk-stacked"><span class="hk-setting-label">Cache up to</span>
    <hk-slider id="app-cache" ${cache} label="Cache up to"${mark}></hk-slider></div>
</div>`;
}

function setup(root, o, { said }) {
    root.addEventListener('change', e => { said.textContent = `${e.target.getAttribute('label')} said change: ${e.detail?.value}`; });
}

export default { markup, setup };
