// Settings, the screen, as the checks' page showed it: the title over the upright tabs in a side
// that stays as the page scrolls (Themes, Reader picked, Downloads and storage), beside it one
// section, Reader, its heading level with the title, its groups of settings under it (Strip with
// the gap between pages, Reading with Hide the cursor), and at the heading's end its one action,
// Reset the reader (H9, item 11; Manhwara's Bring back deleted themes). No options on the stage. A tab goes where
// the app routes it, its section drawn and the step replaced; here what it would open is written
// under them, as what each setting said.

const tabs = [['themes', 'theme', 'Themes'], ['reader', 'library', 'Reader'], ['downloads', 'download', 'Downloads and storage']];

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="hk-settings">
    <div class="hk-settings-side"><h1 class="hk-title">Settings</h1>
        <nav class="hk-tabs hk-upright" aria-label="Settings">${tabs.map(([id, icon, name]) => `
            <a class="hk-tab" href="#settings-${id}"${id === 'reader' ? ' aria-current="page"' : ''}><svg class="hk-icon" data-icon="${icon}"></svg>${name}</a>`).join('')}</nav></div>
    <div class="hk-settings-section"><h2 class="hk-heading">Reader</h2>
        <button class="hk-button quiet hk-on-heading" id="app-reader-reset"><svg class="hk-icon" data-icon="reset"></svg>Reset the reader</button>
        <section class="hk-setting-group" aria-labelledby="app-sg-strip"><h3 class="hk-setting-group-head" id="app-sg-strip"><svg class="hk-icon" data-icon="view-rows"></svg>Strip</h3>
            <div class="hk-setting-row hk-stacked"><span class="hk-setting-label" id="app-sg-gap-name">Gap between pages</span>
                <hk-segmented id="app-sg-gap" value="8" aria-labelledby="app-sg-gap-name"><button data-value="0">None</button><button data-value="8">Small</button><button data-value="24">Large</button></hk-segmented></div></section>
        <section class="hk-setting-group" aria-labelledby="app-sg-reading"><h3 class="hk-setting-group-head" id="app-sg-reading"><svg class="hk-icon" data-icon="library"></svg>Reading</h3>
            <div class="hk-setting-row"><span class="hk-setting-label">Hide the cursor</span>
                <hk-switch id="app-sg-cursor" label="Hide the cursor" checked></hk-switch></div></section></div>
</div>`;
}

function setup(root, o, { said }) {
    root.querySelector('#app-reader-reset').addEventListener('click', () => { said.textContent = 'Reset the reader pressed'; });
    for (const a of root.querySelectorAll('.hk-tab')) a.addEventListener('click', e => { e.preventDefault(); said.textContent = `The tab would open: ${a.textContent}`; });
    root.addEventListener('change', e => {
        const named = e.target.getAttribute('aria-labelledby');
        said.textContent = `${e.target.getAttribute('label') ?? root.querySelector(`#${named}`)?.textContent} said change: ${e.detail?.value}`;
    });
}

export default { markup, setup };
