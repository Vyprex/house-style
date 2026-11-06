// What the configurator's recipes share: the sample library (Manhwara's kind of content, drawn here
// so the page needs nothing from outside) and the icons named in markup by meaning.

import { iconSvg } from '../web/icons.js';

export const statusNames = { reading: 'Reading', planning: 'Plan to read', paused: 'On hold', completed: 'Completed', dropped: 'Dropped' };
export const statuses = Object.keys(statusNames);
export const swatches = { reading: '#5b9be6', planning: '#9a8cf0', paused: '#dba24a', completed: '#5bb585', dropped: '#df6d66' };

const titles = ['The Lantern Keeper', 'Ash and Ivory', 'North of the Tide', 'A Crown of Moths', 'Second Bell', 'The Quiet Forge',
    'Glass Harbour', 'Under the Ninth Moon', 'Paper Wolves', 'The Last Cartographer', 'Salt Road', 'Hollow Choir',
    'Iron Orchard', 'Seven Locks', 'The Copper Heir', 'Winter Ledger', 'Starfall Inn', 'The Long Errand',
    'Bramble Court', 'A Debt of Ravens', 'Low Country', 'The Weaver’s Gate', 'Cinder Path', 'Moonwell'];

/** The library: 24 series, each with a status, the chapter read to, when it last updated, and new chapters. */
export const library = () => titles.map((title, i) => ({
    id: 's' + (i + 1), title, status: statuses[(i * 3) % 5], read: (i * 37) % 180 + 4, hoursAgo: (i * 13) % 70 + 1, fresh: i % 4 === 0 ? 1 + i % 3 : 0,
}));

export const ago = h => (h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`);

/** A cover drawn for a title: a sky in two hues, a moon, a hill. */
export function coverOf(title) {
    const n = [...title].reduce((sum, c) => sum + c.charCodeAt(0), 0), h = (n * 47) % 360, h2 = (h + 40) % 360;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 50"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">`
        + `<stop offset="0" stop-color="hsl(${h} 45% 40%)"/><stop offset="1" stop-color="hsl(${h2} 50% 16%)"/></linearGradient></defs>`
        + `<rect width="36" height="50" fill="url(#g)"/><circle cx="${8 + (n * 7) % 20}" cy="${12 + n % 6}" r="5" fill="hsl(${h} 70% 85%)" opacity=".85"/>`
        + `<path d="M0 38 Q12 ${28 + n % 8} 22 36 T36 33 V50 H0Z" fill="hsl(${h2} 35% 9%)" opacity=".85"/></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/** Each <svg data-icon="<meaning>"> in the markup drawn as that icon (iconSvg from web/icons.js), its classes kept. */
export function fillIcons(root) {
    for (const s of root.querySelectorAll('svg[data-icon]')) s.outerHTML = iconSvg(s.dataset.icon).replace('class="hk-icon"', `class="${s.getAttribute('class')}"`);
}

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
