// Manhwara's own patterns, the shelf and the detail screen: the faults the kit's faults.mjs planted
// in them until they left the kit (patterns step 2a), each in kit.css (now patterns.css here) for the
// check named (now checks.mjs here) in the suite named. Not run here. At Manhwara's H5 carry, each
// planted in its own stylesheet for its own check, and seen caught before that check is trusted
// (README.md). The last of each pattern was caught by the catalogue's check that CSS under a
// pattern's classes sets layout alone; Manhwara's own check takes it, as its rules are its own.

const css = 'kit/web/kit.css', lo = 'list-options';

export const faults = [
    // A shelf (H5, item 8).
    { name: 'shelf top low', file: css, text: '.hk-shelf > .hk-list-top { min-height: var(--control-height); }', with: '', suite: lo, check: 'shelf: its top 40 high' },
    { name: 'shelf top centred', file: css, text: '.hk-shelf > .hk-list-top:has(> .hk-list-title + .hk-end) { align-items: baseline; align-content: center; }', with: '', suite: 'configurator', check: 'shelf: items=few changes what the stage shows' },
    { name: 'shelves 48 apart', file: css, text: '.hk-shelf + .hk-shelf { margin-top: 40px; }', with: '.hk-shelf + .hk-shelf { margin-top: var(--space-7); }', suite: lo, check: 'shelf: its top 40 high' },
    { name: 'shelf dressed', file: css, text: '.hk-shelf + .hk-shelf { margin-top: 40px; }', with: '.hk-shelf + .hk-shelf { margin-top: 40px; color: var(--accent); }', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
    // A detail screen (H5, item 12).
    { name: 'detail not isolated', file: css, text: '.hk-detail { position: relative; isolation: isolate;', with: '.hk-detail { position: relative;', suite: 'configurator', check: 'detail stage: the art across its top' },
    { name: 'detail side scrolls away', file: css, text: '.hk-detail-side { position: sticky; top: 24px;', with: '.hk-detail-side { position: static; top: 24px;', suite: 'configurator', check: 'detail stage: two columns' },
    { name: 'detail columns 32 apart', file: css, text: 'grid-template-columns: 260px minmax(0, 1fr); gap: 36px; padding-top: 120px; }', with: 'grid-template-columns: 260px minmax(0, 1fr); gap: var(--space-6); padding-top: 120px; }', suite: 'configurator', check: 'detail stage: two columns' },
    { name: 'detail cover close', file: css, text: '.hk-detail-side > .hk-cover { margin-bottom: 8px; }', with: '', suite: 'configurator', check: "detail stage: the cover the column's width" },
    { name: 'detail facts close', file: css, text: '.hk-detail-side > .hk-facts { margin-top: 10px; }', with: '', suite: 'configurator', check: "detail stage: the cover the column's width" },
    { name: 'detail dressed', file: css, text: '.hk-detail-main { min-width: 0; }', with: '.hk-detail-main { min-width: 0; color: var(--accent); }', suite: 'catalogue', check: "patterns: CSS under a pattern's classes" },
];
