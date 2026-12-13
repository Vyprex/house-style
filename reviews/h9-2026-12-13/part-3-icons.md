# H9 part 3 — the icons (2026-12-13)

**Built:** 28 meanings in `kit/web/tools/icons.mjs` (`names`) and `INTERFACE.md`'s table, read from
Manhwara's § Next and `sorted.md` A2, its `web/src/kit/icons.tsx` and where each is used, and Agora's
§ Next and `ui/ui-parts.js`; `icons.js` written from lucide-static 1.56.0 (`npm pack`, in temp: made
again by the command in the tool's head). Each candidate looked at side by side at 32, 18 and 14.

**Chosen here, not named by the two projects (the owner may change any):**
- a picture `file-image`: `image` is the wide cards' view switch. *Weighed:* `images` (muddled at 14);
  giving `image` to pictures and the view another (an agreed look changed).
- comments `message-circle`: `message-square` is the kit's messages.
- the whole screen `maximize` / `minimize`, a pane `maximize-2` / `minimize-2` (Agora's): two meanings.
- the reader's strip `gallery-vertical`; how far one is `percent` (Manhwara's panel: *Strip*,
  *Progress*). *Weighed:* `milestone` (a signpost), `gauge` (speed), `circle-percent` (a discount).
- slower `less` (`minus`, the part tick's shape, a sign in a box there); faster is `add`.

**Left out:** Manhwara's smile, the spoiler's eye and the votes, until its comments are built (its own
word); the icons of § Next's list whose screens no project shows yet.

**For the projects' H9 briefs.** Manhwara: `own` in `icons.tsx` goes but for `smile` and the votes'
`up` / `down` (*Download next* is `do-next`, the spoiler `hide-password` until then); its four
stand-ins change (the page cache, *Unread from here*, sent with login, a downloaded chapter);
`maskOf` and `.mask-icon` go to `maskIcons`, but for its filled star (below). Agora: the seven in
`ui-parts.js`; and it shows kit groups' icons for other meanings (`ui/shell.js`, `ui/screens/settings.js`):
`patterns` → `overview`, `lists` at accounts → `account`, `moving-around` at Animations → `animations`,
`content` at Copy → `copy`, `view-cards` at an attached image → `picture`. Its `messages` at Sessions,
`controls` at Automations have no meaning in the table yet: asked of it in the brief.

## Icons with no element of their own (A1): built

`maskIcons('done', 'download')` (`icons.js`, once as the app starts) and `data-mask="done"` on the part;
its `::before` is drawn in `kit.css` at 20, 18 in a small icon button, 14 in a round one, 15 and 14
before a grey and a small line's words (`.hk-secondary` / `.hk-note` carrying it). Looked at 12-13 in
headless Chrome, Midnight only, beside the same parts with an svg: sizes, colour and line heights equal.
The stylesheet is made at the first call: made as the module loaded, it threw under Node (caught by
the catalogue suite).

**Done since (12-13):** the stage's third place (each of the five beside its svg twin), the catalogue's
`use` line, the rule and *Changes* H9, the configurator suite's two checks *icon as a mask*. A
pseudo-element has no box to ask for, so the twins are compared by their pixels: 1 of 255 apart at
most, from the mask's edge. `mask-position`, `mask-size` and `mask-repeat` changed no pixel (the
icon's svg has a shape and no size, so it fills the box) and are taken out; no fault for them.

A filled mask (Manhwara's rating star, 13) is not built: the kit's star is an outline
(`.hk-stat-lead`); it goes with part 2's *a rating in a grey line*, the owner's to see.
