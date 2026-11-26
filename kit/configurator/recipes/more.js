// A long text, folded, as its card on the checks' page drew it: a series' description, 420 at
// most as the card's column. The long one cut at three lines, More under it; the short one, four
// lines, whole and no button, so More never hides a line or two. No options on the stage: the words
// are the app's; controls.js measures each and adds More / Less.

/** The part's markup; nothing differs for the markup shown to copy. */
function markup() {
    return `<div class="app-more">
<hk-more><p>A lantern keeper on the edge of the drowned archive finds that the lights she tends each night answer to someone. The archive was sealed three hundred years ago, when the northern sea rose over its lower halls, and its keepers were told never to read what the water had not taken. She reads. Every page she turns lights a lamp in a hall no one has walked since, and every lamp shows her a little more of the night the sea came in, of the keeper before her, and of the bargain that keeper made to hold the water back. Now the water is rising again, the lamps are going out faster than she can light them, and the only person who seems to know why is a scholar from the south who arrived the same week the first lamp lit itself and who has never once been seen to cast a shadow.</p></hk-more>
<hk-more><p>A lantern keeper finds that the lights she tends each night answer to someone. The archive was sealed three hundred years ago, when the sea rose over its lower halls, and its keepers were told never to read what the water had not taken.</p></hk-more>
</div>`;
}

export default { markup };
