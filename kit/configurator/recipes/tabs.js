// Upright tabs, as their card on the checks' page drew them: a screen's sections, as Manhwara's
// Settings, 230 wide (the stage's rule), each tab a link to its section's address, Themes shown. No
// options on the stage: which sections are the app's. A plain click shows its tab as the app does,
// the marker sliding to it, and says it; a middle or modified click is the browser's.

const tabs = [['themes', 'theme', 'Themes'], ['chapters', 'needs-you', 'New chapters'], ['downloads', 'download', 'Downloads and storage'], ['about', 'info', 'About']];

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<nav class="hk-tabs hk-upright" aria-label="Settings">${tabs.map(([id, icon, name]) => `
    <a class="hk-tab" href="#tabs-${id}"${id === 'themes' ? ' aria-current="page"' : ''}><svg class="hk-icon" data-icon="${icon}"></svg>${name}</a>`).join('')}</nav>`;
}

function setup(root, o, { said }) {
    root.querySelector('.hk-tabs').addEventListener('click', e => {
        const tab = e.target.closest('.hk-tab');
        if (!tab || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        for (const t of e.currentTarget.querySelectorAll('.hk-tab')) if (t === tab) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
        said.textContent = `The tab shown: ${tab.textContent}`;
    });
}

export default { markup, setup };
