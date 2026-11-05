// The house themes (INTERFACE.md, *The look*). A preset is a name, a background and an accent;
// every other colour is derived from those two, and contrast is enforced, not picked: a colour
// too faint against the background is moved toward white (black on a light background) in
// twentieths until it clears its floor. The owner keeps the presets: any can be chosen, edited,
// renamed, duplicated or deleted (all but the last), and Restore brings back the shipped ones.
//
// The Android kit implements the same rules; both pass kit/theme-table.json.

export const sharedBackground = '#141414';

/** The presets the app ships, Midnight Blue first and the default. */
export const shippedPresets = Object.freeze([
    { id: 'midnight', name: 'Midnight Blue', background: sharedBackground, accent: '#6e9be8' },
    { id: 'slate', name: 'Slate', background: sharedBackground, accent: '#8ab4c8' },
    { id: 'purple', name: 'Deep Purple', background: sharedBackground, accent: '#b18af0' },
    { id: 'forest', name: 'Forest', background: sharedBackground, accent: '#7fc08a' },
    { id: 'nord', name: 'Nord', background: sharedBackground, accent: '#88c0d0' },
    { id: 'dracula', name: 'Dracula', background: sharedBackground, accent: '#bd93f9' },
    { id: 'rose', name: 'Rose', background: sharedBackground, accent: '#e890a8' },
    { id: 'amber', name: 'Amber', background: sharedBackground, accent: '#e6b566' },
].map(p => Object.freeze(p)));

// --- Colour ---------------------------------------------------------------------------------

/** '#rrggbb' (the # optional, either case) as [r, g, b], or null for anything else. */
export function parseHex(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
}
export function toHex(rgb) {
    return '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** WCAG relative luminance. */
export function luminance(rgb) {
    const ch = rgb.map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
/** WCAG contrast ratio of two colours, 1 to 21. */
export function contrast(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}
const white = [255, 255, 255], black = [0, 0, 0];
/** Whether a background is dark: white reads better on it than black. */
const isDark = bg => contrast(white, bg) >= contrast(black, bg);

/** `fg` moved toward white on a dark `bg` (black on a light one), in twentieths, until it reaches `ratio`. */
function ensure(fg, bg, ratio) {
    const target = isDark(bg) ? white : black;
    for (let i = 0; i <= 20; i++) {
        const c = mix(fg, target, i / 20);
        if (contrast(c, bg) >= ratio) return c;
    }
    return target;
}

/** The floors every derived colour clears against the background. */
export const floors = Object.freeze({ text: 8, muted: 4.5, accent: 4.5, status: 4.5, faint: 3, outline: 3 });

/**
 * A background on which text can clear its floor: one too near the middle grey for that — neither
 * white nor black reaches 8:1 on it — is moved toward black if it is dark (white if it is light),
 * in twentieths, until white (or black) text does.
 */
function fitBackground(bg) {
    const dark = isDark(bg), end = dark ? black : white, text = dark ? white : black;
    for (let i = 0; i <= 20; i++) {
        const c = mix(bg, end, i / 20);
        if (contrast(text, c) >= floors.text) return c;
    }
    return end;
}

/** The colours of statuses, before contrast: good, a fault or a wait (amber), and what destroys (red). */
const statusColours = { good: [91, 181, 133], warn: [219, 162, 74], danger: [223, 109, 102] };

/**
 * Every colour token from a background and an accent, as CSS custom properties. A background
 * that is no colour gives the shared one; an accent that is none gives Midnight Blue's.
 */
export function paletteOf(background, accent) {
    const bg = fitBackground(parseHex(background) ?? parseHex(sharedBackground));
    const dark = isDark(bg);
    const toward = dark ? white : black;
    // Surfaces step away from the background; on a light one toward black, and less far.
    const step = t => mix(bg, toward, dark ? t : t * 0.6);
    const accentColour = ensure(parseHex(accent) ?? parseHex(shippedPresets[0].accent), bg, floors.accent);
    // On the accent: white, or the accent's own darkest shade, whichever reads better.
    const shade = accentColour.map(v => Math.round(v * 0.14));
    const onAccent = contrast(white, accentColour) >= contrast(shade, accentColour) ? white : shade;
    const status = k => toHex(ensure(statusColours[k], bg, floors.status));
    return {
        '--bg': toHex(bg),
        '--surface-low': toHex(step(0.03)),
        '--surface': toHex(step(0.06)),
        '--surface-high': toHex(step(0.102)),
        '--surface-variant': toHex(step(0.14)),
        '--accent': toHex(accentColour),
        '--on-accent': toHex(onAccent),
        '--text': toHex(ensure(mix(bg, toward, 0.945), bg, floors.text)),
        '--text-muted': toHex(ensure(mix(bg, toward, 0.63), bg, floors.muted)),
        '--text-faint': toHex(ensure(mix(bg, toward, 0.447), bg, floors.faint)),
        '--outline': toHex(ensure(mix(bg, toward, 0.3), bg, floors.outline)),
        '--good': status('good'),
        '--warn': status('warn'),
        '--danger': status('danger'),
        // Hairlines and faint fills are this at a low opacity: white on dark, black on light.
        '--ink': dark ? '255 255 255' : '0 0 0',
        '--scheme': dark ? 'dark' : 'light',
    };
}

/** Sets every token on `root` (the document by default). */
export function paint(palette, root = document.documentElement) {
    for (const [k, v] of Object.entries(palette)) root.style.setProperty(k, v);
    root.style.colorScheme = palette['--scheme'];
}

// --- The owner's presets ---------------------------------------------------------------------

/** A fresh state: the shipped presets, Midnight Blue chosen. */
export function initialThemes() {
    return { presets: shippedPresets.map(p => ({ ...p })), chosen: shippedPresets[0].id };
}

const sameColours = (a, b) => a.name === b.name && a.background.toLowerCase() === b.background.toLowerCase()
    && a.accent.toLowerCase() === b.accent.toLowerCase();

/** The preset chosen, or the first one if the choice is gone. */
export function chosenPreset(state) {
    return state.presets.find(p => p.id === state.chosen) ?? state.presets[0];
}
export function choose(state, id) {
    return state.presets.some(p => p.id === id) ? { ...state, chosen: id } : state;
}
/** `changes` holds any of name, background and accent; a colour that is no colour is ignored. */
export function editPreset(state, id, changes) {
    const fix = { ...changes };
    for (const k of ['background', 'accent']) {
        if (k in fix) { const rgb = parseHex(fix[k]); if (rgb) fix[k] = toHex(rgb); else delete fix[k]; }
    }
    if ('name' in fix && !String(fix.name).trim()) delete fix.name;
    return { ...state, presets: state.presets.map(p => (p.id === id ? { ...p, ...fix } : p)) };
}
const newId = () => 'own-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/** A copy after the preset, named "<name> copy" (or "copy 2" …), and chosen. */
export function duplicatePreset(state, id) {
    const i = state.presets.findIndex(p => p.id === id);
    if (i < 0) return state;
    const taken = new Set(state.presets.map(p => p.name));
    let name = state.presets[i].name + ' copy';
    for (let n = 2; taken.has(name); n++) name = `${state.presets[i].name} copy ${n}`;
    const copy = { ...state.presets[i], id: newId(), name };
    const presets = [...state.presets.slice(0, i + 1), copy, ...state.presets.slice(i + 1)];
    return { presets, chosen: copy.id };
}
/** Removes a preset unless it is the last one; the choice moves to the one before it. */
export function deletePreset(state, id) {
    const i = state.presets.findIndex(p => p.id === id);
    if (i < 0 || state.presets.length === 1) return state;
    const presets = state.presets.filter(p => p.id !== id);
    const chosen = state.chosen === id ? presets[Math.max(0, i - 1)].id : state.chosen;
    return { presets, chosen };
}
/** Whether Restore would change anything: a shipped preset deleted or changed. */
export function canRestore(state) {
    return shippedPresets.some(s => { const p = state.presets.find(x => x.id === s.id); return !p || !sameColours(p, s); });
}
/** Brings back every shipped preset deleted or changed, in its shipped place; the owner's own stay. */
export function restoreShipped(state) {
    const own = state.presets.filter(p => !shippedPresets.some(s => s.id === p.id));
    return { presets: [...shippedPresets.map(s => ({ ...s })), ...own], chosen: state.chosen };
}

// --- Keeping them -----------------------------------------------------------------------------

/**
 * The themes kept in this browser under `<app>.theme`, and the painted palette under
 * `<app>.palette`, which theme-early.js paints before the first frame.
 */
export function themeStore(app) {
    const key = app + '.theme', paletteKey = app + '.palette';
    return {
        load() {
            try {
                const s = JSON.parse(localStorage.getItem(key) ?? 'null');
                const ok = s && Array.isArray(s.presets) && s.presets.length > 0
                    && s.presets.every(p => p && typeof p.id === 'string' && typeof p.name === 'string' && parseHex(p.background) && parseHex(p.accent));
                return ok ? { presets: s.presets, chosen: String(s.chosen) } : initialThemes();
            } catch { return initialThemes(); }
        },
        /** Keeps the state and paints its chosen preset. */
        save(state) {
            const p = chosenPreset(state);
            const palette = paletteOf(p.background, p.accent);
            paint(palette);
            try {
                localStorage.setItem(key, JSON.stringify(state));
                localStorage.setItem(paletteKey, JSON.stringify(palette));
            } catch { /* storage unavailable: the theme lasts this visit */ }
        },
    };
}

// --- Motion -----------------------------------------------------------------------------------

/** The one animations setting: how long every movement takes against Normal; Off stops them all. */
export const motionLevels = Object.freeze([
    { id: 'off', label: 'Off', scale: 0 }, { id: 'fast', label: 'Fast', scale: 0.5 },
    { id: 'normal', label: 'Normal', scale: 1 }, { id: 'slow', label: 'Slow', scale: 1.6 },
]);
/**
 * Sets the level on the document; `kinds` names each kind of movement the app has that the owner
 * switched off, which CSS reads as `[data-motion-off~="<kind>"]`.
 */
export function setMotion(level, kinds = [], root = document.documentElement) {
    const l = motionLevels.find(m => m.id === level) ?? motionLevels[2];
    root.style.setProperty('--motion-scale', String(l.scale));
    root.dataset.motion = l.id;
    root.dataset.motionOff = kinds.join(' ');
}
