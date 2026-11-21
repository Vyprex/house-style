// One key model for a field over a list (INTERFACE.md, On the desktop, Keyboard; H5, item 21): the
// global search over what it finds, a menu's search over its facets, the stepper's search over its
// steps. The field keeps focus throughout: ↓ ↑ choose a row (data-hk-chosen, aria-selected too on a
// row that is an option; the field's aria-activedescendant naming it), scrolled into sight, never
// wrapping: ↓ stays on the last row, ↑ from the first goes back to the field with none chosen, where
// ↑ does nothing more. Enter acts on the chosen row, or on the first with none chosen. Typing still
// types, and starts over with none chosen, as does focus coming back into the field from outside
// the list. The pointer moving over a row chooses it, so one row alone is shaded.
//
// A row that takes keys of its own (a slider of one's own under a facet) takes focus as ↓ or ↑
// reaches it, none chosen; from it the part's own ↑ ↓ bring focus back, through its chooser.
//
//   chooseFrom(field, { within, controls, row, rows, act, takesFocus })
//     within      the element holding the rows, whose pointer moves are read
//     controls    the element the field's aria-controls names (within unless said)
//     row         a selector for a row, for the pointer
//     rows()      the rows shown, in their order
//     act(row)    what Enter does to a row
//     takesFocus  (row) => whether the row takes focus itself
// Wired once per field; it returns the field's chooser, { choose(row), chosen() }.

let ids = 0;

export function chooseFrom(field, { within, controls = within, row, rows, act, takesFocus = () => false }) {
    if (field.hkChooser) return field.hkChooser;
    const chosen = () => rows().find(r => r.hasAttribute('data-hk-chosen')) ?? null;
    const choose = (to, { scroll = true } = {}) => {
        for (const r of within.querySelectorAll('[data-hk-chosen]')) if (r !== to) unmark(r);
        if (!to) { field.removeAttribute('aria-activedescendant'); return; }
        to.id ||= `hk-chosen-${++ids}`;
        to.setAttribute('data-hk-chosen', '');
        if (to.getAttribute('role') === 'option') to.setAttribute('aria-selected', 'true');
        field.setAttribute('aria-activedescendant', to.id);
        if (scroll) to.scrollIntoView({ block: 'nearest' });
    };
    // For a screen reader: a combobox over the rows, saying whether any are shown.
    const expanded = () => field.setAttribute('aria-expanded', String(rows().length > 0));
    field.setAttribute('role', 'combobox');
    field.setAttribute('aria-autocomplete', 'list');
    controls.id ||= `hk-choices-${++ids}`;
    field.setAttribute('aria-controls', controls.id);
    field.addEventListener('keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return;
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Enter') return;
        const list = rows();
        if (!list.length) return;
        e.preventDefault();
        const at = list.findIndex(r => r.hasAttribute('data-hk-chosen'));
        if (e.key === 'Enter') { act(list[Math.max(at, 0)]); return; }
        const to = e.key === 'ArrowDown' ? list[Math.min(at + 1, list.length - 1)] : at > 0 ? list[at - 1] : null;
        if (to && takesFocus(to)) { choose(null); to.focus(); return; }
        choose(to);
    });
    field.addEventListener('input', () => { choose(null); expanded(); });
    field.addEventListener('focus', e => { if (!within.contains(e.relatedTarget)) { choose(null); expanded(); } });
    within.addEventListener('pointermove', e => {
        const r = e.target instanceof Element && e.target.closest(row);
        if (r && within.contains(r) && !r.hasAttribute('data-hk-chosen') && !takesFocus(r)) choose(r, { scroll: false });
    });
    expanded();
    return (field.hkChooser = { choose, chosen });
}

function unmark(r) {
    r.removeAttribute('data-hk-chosen');
    if (r.getAttribute('role') === 'option') r.setAttribute('aria-selected', 'false');
}
