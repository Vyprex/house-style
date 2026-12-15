// The scrollbar, as its two cards on the checks' page drew it: a box 220 high on --surface holding
// forty chapters, its bar drawn over the box's edge so nothing moves sideways when it comes or goes;
// then a box of two chapters, nothing to scroll, with no bar at all. One option: the first box as a
// side region's, its bar seen only while the box is in use (side). The bar is the kit's, its handle
// dragged, its track pressed, its arrows held.

const place = (id, name, body) => `<section class="app-place" aria-labelledby="${id}"><h3 class="hk-heading" id="${id}">${name}</h3>
${body}
</section>`;

const lines = n => Array.from({ length: n }, (_, i) => `    <div class="app-line">Chapter ${i + 1}</div>`).join('\n');

/** The part's markup; nothing differs for the markup shown to copy. */
function markup(o = {}) {
    const side = o.side === 'on';
    return [place('app-scrolls-name', side ? 'A side region that scrolls' : 'A box that scrolls', `<div class="hk-scroll app-scroll"><div class="hk-scroll-area" id="app-scroll-area">
${lines(40)}
</div><hk-scrollbar${side ? ' side' : ''}></hk-scrollbar></div>${side ? `
<p class="hk-note">Its bar shows only while the box is in use: the pointer or the focus in it, or a scroll.</p>` : ''}`),
    place('app-short-name', 'Nothing to scroll', `<div class="hk-scroll app-scroll"><div class="hk-scroll-area" id="app-scroll-short">
${lines(2)}
</div><hk-scrollbar></hk-scrollbar></div>
<p class="hk-note">No bar at all.</p>`)].join('\n');
}

export default { markup };
