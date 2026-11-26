// Space and radii, as its card on the checks' page drew them: the seven steps of space each a bar in
// the accent as wide as its step, named under it, then the three radii each a square rounded by
// one, named under it. No options on the stage: the steps and radii are the kit's.

const steps = [[1, 4], [2, 8], [3, 12], [4, 16], [5, 24], [6, 32], [7, 48]];
const radii = [['--radius-large', 'large 18'], ['--radius', 'control 12'], ['--radius-small', 'small 8']];

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-measure">
${steps.map(([n, px]) => `    <div><span class="app-space" style="width: var(--space-${n})"></span><code>${px}px</code></div>`).join('\n')}
</div>
<div class="app-measure app-radii">
${radii.map(([token, name]) => `    <div><span class="app-radius" style="border-radius: var(${token})"></span><code>${name}</code></div>`).join('\n')}
</div>`;
}

export default { markup };
