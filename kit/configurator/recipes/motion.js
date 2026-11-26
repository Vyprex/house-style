// Motion, as its card on the checks' page drew it: the animations' four levels in a row of pills,
// a box that moves along its track when pressed, then a switch for each of the kit's kinds with what
// it moves. No options on the stage: the levels and kinds are the kit's. What is chosen is kept by
// the kit's store (house-kit's), so the system's reduced motion starts it at Off until one is chosen;
// it is told to the configurator's top bar by a message, and one picked there is heard here. Off
// overrides every switch, so under it they are held off.

import { motionLevels, motionKinds, motionStore, setMotion } from '../../web/theme.js';

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-pick" role="radiogroup" aria-label="Animations" id="app-motion-levels">
${motionLevels.map(m => `    <button role="radio" aria-checked="false" data-level="${m.id}">${m.label}</button>`).join('\n')}
</div>
<button class="app-bare app-motion-track" id="app-motion-track" aria-label="Move"><span class="app-motion-dot"></span></button>
<div class="app-motion-kinds" id="app-motion-kinds">
${motionKinds.map(k => `    <div class="hk-setting-row"><span class="hk-setting-label">${k.label}<span class="hk-note">${k.moves}</span></span>
        <hk-switch data-kind="${k.id}" label="${k.label}"></hk-switch></div>`).join('\n')}
</div>`;
}

function setup(root) {
    const kept = motionStore('house-kit');
    let { level, off } = kept.load();
    const levels = root.querySelector('#app-motion-levels'), kinds = root.querySelector('#app-motion-kinds');
    function show() {
        setMotion(level, off);
        for (const b of levels.querySelectorAll('button')) b.setAttribute('aria-checked', String(b.dataset.level === level));
        for (const s of kinds.querySelectorAll('hk-switch')) {
            s.checked = !off.includes(s.dataset.kind);
            s.toggleAttribute('disabled', level === 'off');
            if (level === 'off') s.dataset.tip = 'Animations are Off'; else delete s.dataset.tip;
        }
    }
    function chosen() {
        kept.save({ level, off });
        show();
        if (parent !== window) parent.postMessage({ motion: level, off }, location.origin);
    }
    levels.addEventListener('click', e => {
        const b = e.target.closest('button[data-level]');
        if (b) { level = b.dataset.level; chosen(); }
    });
    kinds.addEventListener('change', e => {
        const k = e.target.dataset.kind;
        off = e.detail.value ? off.filter(o => o !== k) : [...off, k];
        chosen();
    });
    root.querySelector('#app-motion-track').addEventListener('click', e => e.currentTarget.classList.toggle('end'));
    // Heard on the stage's window, kept to this stage: a stage drawn anew empties root, and the pills with it.
    const heard = e => {
        if (!levels.isConnected) { removeEventListener('message', heard); return; }
        if (e.origin !== location.origin || !e.data?.motion) return;
        level = e.data.motion;
        if (Array.isArray(e.data.off)) off = e.data.off;
        show();
    };
    addEventListener('message', heard);
    show();
}

export default { markup, setup };
