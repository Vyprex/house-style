// Motion, as Settings shows it (H9, item 16; Agora's Animations): a group of settings, Animations,
// its speed one row as any setting, the name and its grey line at the start, the reset arrow and the
// four levels' pills at the end, then a switch for each of the kit's kinds with what it moves; under
// the group a box that moves along its track when pressed. No options on the stage: the levels and
// kinds are the kit's. What is chosen is kept by the kit's store (house-kit's), so the system's
// reduced motion starts it at Off until one is chosen; it is told to the configurator's top bar by a
// message, and one picked there is heard here. Off overrides every switch, so under it they are held off.

import { initialMotion, motionLevels, motionKinds, motionStore, setMotion } from '../../web/theme.js';

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<section class="hk-setting-group" aria-labelledby="app-motion-head" style="max-width: 520px">
    <h3 class="hk-setting-group-head" id="app-motion-head"><svg class="hk-icon" data-icon="animations"></svg>Animations</h3>
    <div class="hk-setting-row"><span class="hk-setting-label"><span id="app-motion-name">Speed</span><span class="hk-note">Off stills everything that moves</span></span>
        <hk-reset for="app-motion-levels"></hk-reset><hk-segmented id="app-motion-levels" default="${initialMotion().level}" aria-labelledby="app-motion-name">${motionLevels.map(m => `<button data-value="${m.id}">${m.label}</button>`).join('')}</hk-segmented></div>
${motionKinds.map(k => `    <div class="hk-setting-row"><span class="hk-setting-label">${k.label}<span class="hk-note">${k.moves}</span></span>
        <hk-switch data-kind="${k.id}" label="${k.label}"></hk-switch></div>`).join('\n')}
</section>
<button class="app-bare app-motion-track" id="app-motion-track" aria-label="Move"><span class="app-motion-dot"></span></button>`;
}

function setup(root) {
    const kept = motionStore('house-kit');
    let { level, off } = kept.load();
    const levels = root.querySelector('#app-motion-levels'), kinds = root.querySelectorAll('hk-switch[data-kind]');
    function show() {
        setMotion(level, off);
        levels.value = level;
        for (const s of kinds) {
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
    // The pills' change, a press or the reset arrow's; a switch's change is the kind's.
    levels.addEventListener('change', e => { level = e.detail.value; chosen(); });
    for (const s of kinds) s.addEventListener('change', e => {
        const k = s.dataset.kind;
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
