# kit.html reworked — the survey and the plan

**The Round** (STATUS § Now; the owner, 11-27): *"I do not like the way the html is organized, be
it the tabs, names, topbar, the options in general, be it the way they are integrated, the names,
the compatability, etc. Just a rework to improve its usablity, organization and just generally make
it better"*, those only examples. This file is step 1: every fault found, then one plan (rule 10).
Nothing is built before the owner's word; the looks are drawn next as variants side by side.

**What was read and used.** `kit/kit.html`, `kit/configurator/` (`app.js`, `stage.html`,
`common.js`, the recipes' shape), `web/options.js`'s catalogue (53 parts: 47 built, 5 agreed, 1
waiting; 88 options), the configurator's suite and its 76 planted faults. Used in headless Chrome
(`checks/browser.mjs`, the extension not connected) at 1400 × 900 and 1000 × 800: Themes, A list
of things, The top bar, A button with words, Settings, Motion. No page error on any.

**What it touches.** The configurator alone (`kit.html`, `kit/configurator/`), which no project
copies (`copy-kit.sh` copies `web/` alone), so no `H<n>` and no carry; only a few words of
`web/options.js` (the catalogue's names and groups, which a project reads) go into H7.

## The faults

### The top bar

1. **It says the wrong version.** *web · draft of H2* on a kit tagged H6 with H7 open; nothing
   says which change the page shows or what is new since the last.
2. **A choice of one.** *Form: Desktop · Android*, Android greyed until `kit/android/` exists:
   a control that can never be used, a third of the bar.
3. **It takes two lines below about 1180.** At 1000 the bar is 145 high (73 at 1400), the name,
   Theme, Animations and Form wrapping, so every sticky column under it starts lower.

### The list of parts on the left

4. **53 links, no way to find one.** No search; at 900 high about 22 show, the patterns a long
   scroll down. A part is found by knowing its group.
5. **What is not built stands among what is.** *A picker*, *Presets*, *The tile* and the three
   screens are links in faint words with *agreed* or *waiting* beside: the process's words, and a
   page that only says it is not built.
6. **The tag *options* says nothing useful.** On 16 of 47: whether a part has options is the
   kit's bookkeeping; the owner looking for a part does not choose by it.
7. **The names read unevenly.** *A switch*, *The badge*, *Tags*, *Progress and the ranked bar*,
   *Back, Forward and a reload*, *A setting and its reset arrow* (on two lines): articles, plurals
   and descriptions mixed, so the column is hard to scan.
8. **The groups do not sort.** *The parts every app has* holds 17 unlike things (the list, the
   message, the badge, the facts, tags, the key editor, the theme picker); *The bars and moving
   around* mixes the top bar with Back; *Screens* holds one built screen and four not built.

### A part's page

9. **The heading's line repeats the left.** *Options* or *Built* beside the title says what the
   link's tag said; *INTERFACE.md › Which control for what, 7* points at a file's section and is
   not a link.
10. **The stage's line is width jargon.** *752 px wide · as in a 1400 window · the full width*,
    *As at 1100*, *As at 1400*, *Full width*, *Open as a window*: five pieces for one setting,
    the width. The handle that sets it is a bare 4 × 40 bar between the stage and the side, read
    as a scrollbar.
11. **Two scrollbars side by side.** The side's own and the page's stand together at the window's
    right edge.
12. **The side is one long column.** Options, *Its parts*, *Content*, *Fixed*, *Using it* and
    *Loading the kit* in one 320-wide box: on the list 8,497 px of it (38 options in 9 groups), so
    *Content* and *Fixed* are about 8,000 px down and never found. *Loading the kit* is the same
    text on every page.
13. **Every option a sentence long.** Each control has a line under it, up to 263 characters;
    the controls, which are what is used, are far apart.
14. **The same kind of option looks different part to part.** Pills or a menu is chosen by
    counting characters (`values × longest ≤ 30`), not by what fits.
15. **Stage content is counted as options.** The six *On the stage only* (the bell's count,
    *Cover above*, *In the library* …) are the sample's content, not a project's choice, yet stand
    among the options, count in *N changed* and go back with *Reset all*.
16. **What is not built stands among the controls,** greyed, under *Not built yet* at the end of
    a long column.
17. **The markup is hidden.** Under a closed *Markup* under the stage, past its foot on a tall
    part, behind a comment line.

### Options that do not go together (the owner's *compatibility*)

18. **A link with an option ruled out shows nothing and says nothing.** `pickedOf` puts an option
    its `needs` rules out back to its default silently: `kit.html#list?sub-rows=on` draws no
    sub-rows (`LESSONS.md` 2026-11-22, its proposal never built).
19. **A greyed option takes two lines to say why.** *Needs Layout: Cards or Cover grid* · *Set*
    under the option's own sentence; setting one sets others back, said in a line with *Undo*
    over the column, out of sight once the column is scrolled.

### A narrow window

20. **Below 1100 the options go under the stage.** At 1000 they start under the stage and run
    1,400 to 8,500 px down, so a pick and what it does are never in sight together.

## The plan (recommended)

One frame, three columns, each doing one thing, and the configurator built of the kit's own
parts wherever one does the job (it is the kit's first user).

1. **The top bar, one line at every width down to 900.** The name and the version read from the
   catalogue (*H6 · H7 in progress*, a link to INTERFACE.md's *Changes*); the kit's search field
   drawn as a button, *Find a part*, Ctrl K, opening the kit's search popup over the parts (the
   global search's own part); Theme and Animations as two menus. *Form* goes until the Android
   form exists (faults 1–3).
2. **The parts on the left: built ones alone, in plain groups.** Groups by what a part is for:
   *The look*; *Controls*; *Menus, panels and dialogs*; *Lists*; *Messages and states*; *Content*
   (facts, figures, tags, long text, badge, art); *Settings*; *Moving around and the bars*;
   *Patterns*. Names as nouns without articles, each on one line (*Switch*, *Pills*, *Setting
   row*, *Back and reload*). No tags; a part with options marked by nothing, as every part may
   have them. What is not built goes into one closed group at the foot, *Not built yet*, and its
   page says what builds it (faults 4–8). The names and groups change in `options.js`, whose ids
   stay, so every link keeps working.
3. **A part's page: the stage, then its tabs.** The heading alone (no state word, no file
   breadcrumb; INTERFACE.md's section a link in *About*). Over the stage one line: the width as
   a menu (*Full width*, *As in a 1100 window*, *As in a 1400 window*, *Custom* when dragged)
   with the px figure in it, *Open in a window* as an icon button with its tooltip, and the
   stage's own content (the six *On the stage only*) as small controls there, apart from the
   options and never counted. The handle drawn as the kit's grip, with a tooltip (faults 9, 10,
   15).
4. **The right column: tabs, each short.** *Options · Its parts · About · Markup*, the kit's
   pills joined. *Options*: the controls close together, each option's sentence a muted line cut
   at one line, whole in its tooltip (the kit's rule for text cut short); *N changed · Reset all
   · Copy link* stays in sight over them; options not built in a closed *Not built yet* at the
   end. *About*: content, fixed, using it. *Markup*: the code, with Copy. *Loading the kit*
   leaves the parts for a page of its own at the top of the left column, *Using the kit* (faults
   11–13, 16, 17). One scrollbar per column, the page's own gone: the page no longer scrolls, its
   columns do.
5. **One rule for an option's control,** measured, not counted: a switch for on or off; pills
   where every value fits side by side in the column, measured as the kit's pills do; else a menu
   (fault 14).
6. **Options that do not go together.** A link naming an option its `needs` rules out opens
   with the kit's notice bar over the options: *Rows that open is off: it needs Tick boxes off*,
   with *Set* doing that. A greyed option says what it needs in one line with *Set* beside it, its
   sentence then in the tooltip; what a pick set back says so in the message, the kit's toast
   with Undo, where it is seen whatever the column's scroll (faults 18, 19).
7. **Narrow windows.** Under 1100 the left column folds into a menu button at the bar's start
   (the parts and the search stay), so the stage and the right column stay side by side down to
   900; under 900 the right column comes over the stage as the kit's panel from a button, the
   stage still behind it (fault 20).

**What it rests on.** Faults 12 and 20 are the largest: the options are the page's purpose and
are where they cannot be seen with their effect; tabs and a fixed frame answer both. Using the
kit's own parts (search popup, pills, notice, message, panel) shows them in use and costs no new
code of the configurator's own.

**The cost.** `app.js` mostly rewritten and `kit.html`'s frame styles; the configurator's suite
reads 30 `kc-` names in 148 places, its checks of the frame rewritten; its 76 planted faults
re-pointed, the gate about 76 minutes one at a time. The stage, the recipes and every part of the
kit unchanged, so no other suite moves.

**Weighed and not recommended.**
- *Mend in place* (the version, Form, names, groups, the side's sections in tabs): an hour's
  work, faults 1–8 and 12 answered, but the frame, the width line, the stage content among the
  options and the narrow window stay (10, 11, 15, 18–20).
- *One long page a part* (the stage, then the options under it, then the rest, as a design
  system's docs): simplest to read, but a pick is made out of sight of the stage on any part with
  more than a few options, the one thing the configurator is for.

## For the owner

1. The plan above, or one of the two weighed?
2. The groups and the names in 2: as written, or others you prefer?
3. *Compatibility*: read here as which options go together (faults 18–19). If you meant the
   browsers it works in, or something else, say which.
4. Then the looks: two or three variants of the page drawn side by side (the frame, the tabs, the
   width line) for your pick, before any of it is built.

**The owner's answer** (2026-11-27, to the report of all four): *"sounds good"*. Taken as the plan
recommended, the groups and names as written and *compatibility* as read, each still open to
change when the variants are seen. Next: the variants, then the build.

## The variants

`taste.html` here, opened from the disk: the new page drawn whole, three ways, switched at its
foot or by the keys 1, 2, 3. Everything the plan settles is the same in all three and works as it
will: Find a part (Ctrl K), the parts in their groups with *Not built yet* closed, the width menu
and the grip, the stage's own content apart, the four tabs, *Reset all* with the message's Undo,
a greyed option's *Set*, and the notice for a link that asked for *Rows that open* (fault 18).
Three parts are drawn (List, Button, Switch), their options the catalogue's; the stage is a rough
drawing, not the recipe.

**Settled by measure while drawing, not put to the owner** (headless Chrome, 1400, 1100, 1000):
- *The parts fold under 1200, not 1100.* Folding at 1100 left the stage 428 px in a 1100 window
  (248 parts, 360 side): a list's columns cut. Folded under 1200 it is 696 (B 660), and 680–728
  at 1400.
- *An option's sentence runs under its name and its control*, the row's whole width: beside a
  menu it was cut at about 25 characters, under both it shows about 50.
- The bar is 56 high at 1000 and up, one line; the page never scrolls, each column does; one
  *Find a part* in sight at every width.

**What is taste, the three ways:**
- **A · Lines** — one ground, hairlines between the columns; *Find a part* in the bar after the
  name; each option a row with its sentence a grey line; the tabs joined pills.
- **B · Panels** — the parts and the side on raised panels (`--surface-low`, 18 corners) inset
  12 from the window; *Find a part* over the parts; options as A. The panels cost the stage 48 px
  at every width.
- **C · Well** — the stage on a dotted well; *Find a part* wide in the bar's middle; options
  compact, the name alone, its sentence in its tooltip; the tabs pills apart. The List's 20 drawn
  options run 1,432 px against A's 1,883 (−24%).

**Recommended: A**, the kit's own frame (hairlines, one ground) and the stage's full room, every
option's sentence in sight. C if the options are to be scanned rather than read. The three
differences (the frame, where *Find a part* stands, the sentence shown or in a tooltip) mix
freely: a pick can take one from each.

**The owner's pick** (2026-11-27): *"Go with C, but with A's way of doing the tabs on the right
(Options, its parts, etc) and with a different background (not dotted) and the categories on the
left look to much like the part tabs, yk?"* So: C, its tabs A's joined pills; its well another
ground than dots; the groups' headings on the left set apart from the part links, which they read
too like (now 11 px faint capitals over 13 px muted links, both in one column). The next step
draws those three in `taste.html` (as C, the others left for comparison) and shows the owner,
before the build.

**The three drawn** (`taste.html` opens on C, now *C · The pick*; A and B kept to compare):
- *The tabs:* A's joined pills across the column's width (C's `hk-apart` gone).
- *The well's ground,* drawn three ways under *Ground* at the foot (on C only): **Plain**, one flat
  `--surface-low`, a step lighter than the page; **Sunk**, darker than the page with a shadow under
  the bar's edge; **Soft light**, Plain with a faint light behind the stage. **Recommended: Plain**:
  the kit's surfaces are flat tones, and nothing under the stage competes with the part drawn on
  it; Soft light shows mostly round the stage's edges, Sunk makes the stage the lightest thing on
  the page beside the side column.
- *The groups on the left:* the heading 14 px 600 in the text's own colour, normal case (was 11 px
  faint capitals); its parts 13 px muted, indented 12 under it along a hairline guide, the part shown
  marked on that line in the accent; *Using the kit* as a heading, *Not built yet* as one too.

Seen in headless Chrome at 1400 and 1000: no page error, the bar 56 high, the page never scrolls,
the tabs 327 wide at 1400 (307 at 1000) in one joined row, the folded parts at 1000 the same
headings. The review bar's sentence had been squeezed into a column (a fixed box at `left: 50%`
gets half the window): it now takes its content's width.

**The owner's answer** (2026-11-27): *"Go with "Plain". You can remove the other options, (Lines,
Panels, Sunk, Soft Light). But I am not quite sure about the way the categories on the left look,
maybe give me a few options and maybe option to make it collapsable (only as prototype for me to
look at). Also, how does the top search bar work? Is it centred above the main area? Centred from
full width? Forced equeal space to the next left and right element? Also think if the way it
currently works is the cleanest one"*. So `taste.html` is now C on Plain alone, and its foot puts
three things to the owner:
- **Groups**, four looks: *Guide line* (as drawn before), *Icons* (an icon before each heading, the
  parts' words under the heading's), *Divider* (the heading small and grey on a rule across the
  column, the parts in the text's colour), *Band* (the heading on a band of `--surface`, its count
  at the end). **Fold**, a switch: each heading folds its group, the shown part's group always open
  (Find a part opens it too); *Not built yet* folds in every look. **Recommended: Icons with Fold
  on**: the headings are unmistakably not parts, and folded the 53 parts stand as 9 headings, the
  one open group in sight (fault 4). Its cost: nine icons drawn here that the kit's icon set does not
  have (*Icons and signs*), taken in with the build. Without new icons, Guide line.
- **Search**, three places. *Between*, as it was: equal room to the brand and the menus (178 px each
  side at 1400), its middle at 631, neither the window's (700) nor the stage's (644), and it moves
  29 px when the theme's name changes width (Midnight Blue to Rose). *Window's centre*: the bar's
  ends take equal shares, the field at 704, still with the theme. *Over the stage*: the bar's first
  column the parts column's 248, the field starting at 272, the line the title and the stage start
  on, still with the theme. **Recommended: Over the stage**: the field stands on the frame's own
  line, as the columns under it do, and nothing in the bar moves it. Under 1200 (the parts folded)
  the three are one: the field fills the room between the brand and the menus, up to 420.

Seen in headless Chrome at 1400 and 1000: no page error, the bar 56 high, the page never scrolls,
the field's place measured in each with both theme names, folding opening and closing by hand.

**The owner's picks** (2026-11-27): *"Go with Icons with Fold on, and go with the Searchbar -
Window's centre"*. So the build takes: C, its well Plain (`--surface-low`); the tabs A's joined
pills; the groups' headings *Icons* (the nine group icons taken into the kit's set, *Icons and
signs*), folding on, the shown part's group always open; Find a part centred on the window
(`minmax(max-content, 1fr) minmax(180px, 420px) minmax(max-content, 1fr)`), filling the room between
the brand and the menus under 1200. Everything else as the plan and `taste.html` draw it.

**The owner's word at the build** (2026-11-27): *"go, but make it so that the categories are
unfolded by default"*. So folding stays (each heading folds its group, the shown part's group
always open), but every group starts open; *Not built yet* still starts folded. What is folded by
hand is kept for the viewer (the browser's storage, a convenience: lost, every group is open again).

## The build, as settled from reading the code (2026-11-27)

Read before starting: `kit/kit.html`, `kit/configurator/app.js` (whole), `taste.html` here (the
look to build: its CSS and its `nav` list are the spec), `configurator.test.mjs` 87–235 and
1316–1698 (the frame's checks), and the configurator's faults in `faults.mjs` (`grep "suite:
'configurator'"`, those on `kit.html`, `app.js`, `options.js`).

1. **The catalogue** (`web/options.js`, so it goes into H7's *Changes*): `groups` becomes the
   plan's nine, each with its `icon` (nine new icons in `web/icons.js`, drawn from taste.html's
   `g-*` paths, Lucide's), `tier` kept on each (the look; the seven part groups; Patterns), so
   `catalogue.test.mjs`'s rule that a pattern group holds patterns alone stands. Each part's
   `group` and `name` as taste.html's `nav` list; every `id` kept, so every link works. A part
   not built keeps its group in the catalogue; the left column lists it under *Not built yet*.
2. **The frame**: the names the suite reads kept where the role is the same, so it moves least:
   `#kc-nav`, `#kc-page`, `.kc-shown`/`.kc-coming`, `.kc-stage iframe`, `.kc-handle` (drawn as the
   grip), `#kc-width` (the width menu's button), `#kc-side` (the Options tab's body), `#kc-parts`
   (Its parts), `#kc-code` (Markup), `#kc-changed`, `#kc-reset-all`, `#kc-copy-link`,
   `#kc-theme`, `#kc-motion` (now an `hk-menu`, `value` as before). Gone: `.kc-side-box`'s sticky
   (the page never scrolls; each column does), `#kc-full` and `[data-window]` (items of the width
   menu), `#kc-state` and `.kc-line` (About says both, INTERFACE.md a link), `.kc-markup`'s
   details (the Markup tab), `#kc-turned`/`#kc-undo` (the kit's message with Undo),
   `.kc-has-options` and the links' `<small>`, the tiers' `h2`/`h3`, Form.
3. **The groups fold, all open at first** (the owner's word above): a heading is a button with
   `aria-expanded`, its press folds or opens its group; the shown part's group never folds (Find a
   part opening a part opens its group); *Not built yet* starts folded; the folded ones kept in
   `localStorage` `house-kit.folded`, every read and write in try/catch.
4. **The suite's checks rewritten** (the rest unchanged): 4's width labels (*Full width · N px*,
   *As in a 1100 window · N px*, *Custom · N px*); 5's *the options stay one gap under the top bar*
   becomes *the page never scrolls, each column scrolls on its own*; 6's *no option under the
   side's scrollbar*; 10 (the frame at 1000 and 1400: the bar one line 56 high, the parts folded
   into their button under 1200; Full width an item, not offered at the full width); 11 (*nav: the
   parts with options* goes; the tiers become the nine groups with their icons, all open, a fold
   kept, the shown part's group never folded; the heading's state word goes; *waiting* read in
   *Not built yet* and the page); *turned off* read from the message; *As at 1100/1400* from the
   width menu; 15 and 16 as they are, their selectors kept. New: Find a part (Ctrl K, typed,
   ↓ Enter opens the part); the tabs (the Options tab's scroll kept per part, Its parts absent
   where it places nothing); a link naming an option its needs rule out opens with the notice and
   its *Set* (fault 18).
5. **The faults**: each of the 76 whose text is gone re-pointed at the code doing that job now, or
   replaced by one of the new behaviour (the tags' two, 470 and 1481, by folding's); then the gate
   (`faults.mjs --changed`), started outside Claude Code and watched, its numbers in the commit.

## Every option gone through (2026-11-28, sixth session), before the gate

The owner: *"go through all of the Options and check if they are named correctly and make sense
the way they work, so there isn't something else like"* search's two size switches. Read: every
option of the catalogue against its recipe; and probed: for each part, 400 combinations of its
options as `pickedOf` settles them, each option switched through its values, any two values
drawing the same markup noted (the probe in the job's tmp, not kept; the suite's *every value
changes the stage* reads the defaults alone, so none of these was caught). Highlight search
matches and While loading draw the same markup by design (they act in the stage's script).

**Options that do nothing in some combinations** (the kind of Size):
1. *Menu · Sort menu*, a switch beside *Filter choices*: with a filter picked it changes nothing
   and is not greyed (the recipe reads it only for a menu that is not a filter). One question,
   what the menu is for. Recommended: one option, **What it is for**: *Choices* · *Sorts* ·
   *Filter, pick one* · *Filter, pick several* · *Filter, pick or leave out* (`facets` its id,
   `order` gone into it).
2. *List · Sorting*: over rows *A sort menu* draws what *A sort menu after the filters* does;
   over cards and covers *Click a column's name* what *A sort menu* does (no names there, it
   becomes the menu); *Sort button outlined* offered only with the second though the first draws
   the same button. Recommended: **Sorting**: *None* · *In the header row* (the column names over
   rows, a menu at the row's end over cards and covers) · *After the filters* (the menu) ·
   *A direction button alone*; *Header row: None* then needs it not in the header row, as it
   needs the search not there now.
3. *List · Grey line under the title*: only rows have it; a card always shows its grey line, a
   cover none. Recommended: needs *Layout* rows (on the page, in a box, in a layer).

**Names that read wrong or meet another's** (ids kept, so every link keeps working):
4. *Status line by the heading* beside *Status picker on each item*: two things called status.
   → **Activity line by the heading**.
5. *Bar menu and rating* beside *Bar in a column* (and the top bar). → **Menu and rating in the
   selection bar**.
6. *One row*, of covers or cards, where a row is a list's row everywhere else. → **One line, as a
   shelf**.
7. *Filters on the heading's line*: it moves the whole tools line, the search and the sort too.
   → **Tools on the heading's line**.
8. *While loading: The last rows, faint*. → **The rows shown, faint**.
9. *Menu · Search box over the choices*: the kit's word is field. → **Search field over the
   choices**.
10. *Answers · Typing one's own answer*: the line may be a status to pick. → **An answer of one's
    own**.
11. *Button · Saying how far*. → **Progress line along its foot**.
12. *Shell · The shell*, its kind named as the part. → **Bar or rail**.
13. *Search*: *Size* under the group *Shape* → group **Shape and size**; *A button that opens a
    dialog* → **Opens a dialog**.
14. *Top bar · An address in the field*. → **Wide field, for an address**.

**Small, no question:** 15. the rail's `fixed` says its places stand in the middle, which is the
option *Places in the middle* (INTERFACE.md: at its top or in the middle): that line goes.
16. *Field*: *Number with its unit* a switch, *Several lines* and *Code type* agreed beside it as
switches; built, they are one choice (Text · Number · Several lines) and a switch: noted for then.

**So it cannot come back:** the probe kept as a check in the catalogue's suite (markup alone,
seconds): every value of an option draws other markup than its others, in every sampled
combination its needs allow; the options acting in the stage's script named.

**Cost:** `options.js` (into H7's *Changes*), the list's and the menu's recipes, a few checks
(*menu-tools* in 8 places, *Sort menu* in 7), the faults on them re-pointed; the renames touch
no check but *One row*'s 4.

**The owner's word** (2026-11-28): *"go with your recommendation"*: all of 1–16 and the check, as
written above, names as given. Handed over at ~158k before building. **Next session, in order:**
the check first, seen failing on today's catalogue (it must name 1, 2 and 3); then 1–3 (the menu's
*What it is for* with `facets` its id and value `sort`, its recipe's `o.order` read from it; the
list's *Sorting* four values, *Header row: None*'s needs sets each adding `sort` not `names`, the
recipe's `sortsByMenu`/`menuInHead`, *Sort button outlined* needing *After the filters*; the grey
line's needs), then 4–15's names, the suites run (catalogue, configurator, controls), faults
re-pointed (`grep` the old names and `menu-tools`, `order` in the menu's), `faults.mjs --planted`;
then the gate (`--changed`, outside Claude Code, watched), the owner's look, the Round's commit.

## The options gone through, built (2026-11-28, seventh session)

**The check** (`catalogue.test.mjs` 11, *draws:*): each built part's recipe draws the stage's
markup in Node, the page's globals stubbed (setup never runs); 400 combinations a part as
`pickedOf` settles them, a fixed seed, each option switched through its values; any two values
drawing alike fail. About 4 s. Seen failing on the catalogue as it was, naming exactly 1, 2 and 3
(*menu: order off = on*, *list: sort names = menu*, *list: secondary off = on*). Two things it
settles that the probe had not said: it draws with `print: false` (the printed markup cuts the rows
to two, so *Faint while unavailable*, on every sixth, looked idle); and an option is switched with
the options *On the stage only* at their defaults (with no items in a layer, what a row holds
draws nothing: the sample's content, not the option's fault). *Highlight search matches* and
*While loading* are named as acting in the stage's script, and the names must be exactly what is
found.

**Built:** 1. the menu's **What it is for** (`facets`: Choices `none` · Sorts `sort` · Filter, pick
one · Filter, pick several · Filter, pick or leave out), `order` gone; 2. the list's **Sorting**
(None · In the header row `names` · After the filters `menu-tools` · A direction button alone;
`menu` gone, a link naming it falls back to the default), *Header row: None* needing it not
`names` in each of its sets, the recipe's `sortsByMenu`/`menuInHead` read so; 3. the grey line
needs rows (a card always has it, a cover none: read in the recipe); 4–15 the names as written
(13: both search options under *Shape and size*; the shell's own two references to *Opens a
dialog* follow; 15: the rail's line gone). 16 noted, nothing built. The list suite's four *one
row:* check labels kept: they are the suite's words, and renaming them would pull ten list faults
into a changed test file, which waits for the whole run.

**Checks moved:** the menu's two (*menu stage: as Choices*, *as Sorts*, `#menu?facets=sort`), the
outlined sort's needs line (*After the filters*), *Header row: None*'s tooltip (each set now names
the sort too), the head-row-none stage (`&sort=menu-tools`). **Faults:** 4 re-pointed at the
renamed checks, *Sorts drawn as one of many* re-pointed, *says missing* re-pointed; new: *Sorts
drawn as a filter*, *a card offered a grey line* (the draws check), *no head row with the sort in
it*. `--planted`: all 1493 would be planted. **Suites:** catalogue all passing, configurator 278,
controls 254, list options 205. **The gate** started detached (`--changed --at-once 1`, 90 faults,
60 new or edited, `faults-run.txt`); handed over at ~202k as it began. Next as STATUS § Now says.

**The gate ended** (2026-11-28, eighth session): 90 ran, 90 caught, 0 missed (6292 s, 1 at once,
0.8 GB free); the four suites clean before it. Next: the owner's look, then the commit.

**A kept list keeps Nord** (2026-11-28, the owner's look): the owner's browser still showed Nord
and Dracula; clearing the site's data mended it. `themeStore` keeps the owner's whole list, so the
note above (*a project's saved `nord` falls back at its carry*) was wrong: every project where a
theme was ever picked kept both, Restore adding Teal and Lime beside them. The owner's *sure* to
the recommendation: `withReplaced` (`theme.js`, the `replaced` table) puts a kept Nord or Dracula
still as shipped (name and colours) back as Teal or Lime where it stood, the choice following; a
changed one stays; a Teal already there leaves one. `INTERFACE.md`'s presets rule says so. Theme
checks 3b (5); faults *kept list read as kept*, *a changed Nord replaced*, *choice left on Nord*,
*Teal twice*, *Teal put last*: 5 ran, 5 caught, 0 missed (9 s); `--planted` all 1498. Seen in the
page: a kept list with Nord chosen opens on Teal, chosen, in Nord's place.

## A height in the window sizes (2026-11-28, after the Round)

The owner's question (11-28): *would making the height adjustable too be better?* Answered: not for
everything, only where something scrolls or flips; a height in the window sizes, not a second
grip. Built so: the width menu's windows are **As in a 1100 × 700 window** (a laptop's short one)
and **As in a 1400 × 900 window** (the reviews' height); a pick sets the stage as wide and as tall
as this page gives it in such a window (`stageRoom(frame, high)`: the column grows or shrinks with
the window, the stage's top stays), the height in the address as `h` (the window's, `#list?w=694&h=700`),
kept by the grip (*Custom · 594 px · 700 high*), dropped by *Full width*. As in such a window a
stage holding a layer is that whole room, not grown to 560 for it: what scrolls or flips there does
so here (a dialog's stage 502 high as in 1100 × 700, the dialogs still whole in it). The stage as
tall as what it holds otherwise, as before. Measured: picked in a 1400 × 1000 window, the list's
stage is 694 × 502 and 726 × 702, exactly what real 1100 × 700 and 1400 × 900 windows give.
Check *size: "As in a 1100 × 700 window"* (measured in both windows, the grip, Full width, a
dialog); faults *window height* not its room, left out, not named, not read, dropped by the grip,
kept by Full width, grown for a layer, unsaid; *stage taller than the window* and *stage shown
before fitted* re-anchored. Configurator 281 checks, catalogue passing; `--planted` all 1512.

## The menu link's Back (2026-11-28, after the Round)

Probed as *After this Round's commit* asked: on the checks' page, a menu with a link item
(`#there`) opened from its button and the item clicked with the pointer. The address stayed where
it was: the link pushed its entry, then the menu's close (`popEntry`, `history.back()` once the
chain reached it) took it away, as Find's rows had. Fixed in `layers.js`, for every `hk-menu`: a
plain click on a link item holds the link back and, once the menu's entry is taken back, goes
there (`historyStep(() => location.assign(href))`), so the history is the page, then the link's
address, and Back returns; a navigation, so `hashchange` is said as a link's would be. With a key
held, a `target` or `download`, the browser's own. Find's fix in `app.js` stays: a dialog, not a
menu. Check *menu: a link item clicked with the pointer goes there, the menu closed, and Back
returns* (last in the layers suite: it adds a menu and moves the address); faults *a menu's link
taken back by its close*, *a menu's link left to the browser*.

## The build, where it stood (2026-11-28, fifth session, handed over at ~155k)

**The five items built, uncommitted, their suites run; no gate yet.**
1. *Using the kit first:* `readAddress` takes `partOf(id) ?? usingPage`, so a bare `kit.html` and a
   part no longer in the catalogue open it. Check *Using the kit: a bare kit.html opens it*; the
   suite's `placed.take` now reads `kit.html#themes` too, the Themes page no longer the first.
2. *The shown part's group folds:* `aria-disabled` gone; folded, its heading carries
   `data-holds-shown` (drawn as the shown link, its icon in the accent; tooltip naming the part).
   `unfoldFor(part)` in `renderPart` whenever the part shown changes, a page's first draw too: the
   suite showed a link straight to `#tile` leaving *Not built yet* folded, the part out of sight.
   So a page loaded anew keeps its folds but for its own part's group.
3. *Search's Size:* `size` Smaller · Standard · Large (`small` needs `opens` off, as before);
   the four `places` entries and the recipe follow; faults 938–939 re-pointed (`search: size=…`).
4. *The kinds told apart:* a group whose `tier` differs from the one before gets `.kc-kind`, the
   rule and gap `.kc-later` has (over Controls, Patterns, Not built yet). Check *nav: the kinds set
   apart*.
5. *Nord and Dracula replaced* by **Teal `#81e4d4`** (170°) and **Lime `#b7e170`** (82°), probed
   against the theme engine for the largest smallest distance: each at least 0.119 (OKLab) from
   every other accent (Nord 0.032 from Slate, Dracula 0.015 from Deep Purple; Midnight–Slate, the
   nearest pair kept, 0.076) and 0.142 from good, warn and danger, no status swapped. `theme.js`,
   the table regenerated (`tools/theme-table.mjs`: only those two presets' rows), INTERFACE.md's
   list, controls' names and arrow walk, the Manhwara measure. New theme check 1c: *the shipped
   accents stand apart*, every pair 0.07. No Android kit in this repository: its presets follow at
   a project's carry, as a saved `nord` does.

New faults: *a bare kit.html opens the first part*, *the shown part's group unmarked*, *a folded
group left folded for its part*, *the kinds run together*, *the kinds unruled*, *Nord's accent
back*; *the shown part's group folded* gone; *a part opened anew on the tab left* re-pointed.
`--planted`: all 1490 would be planted. Suites, all passing: theme (13 cases, 1715 palettes),
catalogue 127 checks, configurator 279, controls 254. **Next:** the gate (`faults.mjs --changed`, outside Claude Code, watched; with
the two Find faults' re-run from the fourth session), then the owner's look, then this Round's
commit. Free memory was 0.5–1.1 GB: the gate runs 1 at once.

## The build, where it stood (2026-11-27, fourth session)

**The gate ended:** 73 ran, 67 caught, 5 missed, 1 did not run (5316 s, 1 at once). Each dealt
with, the check sharpened, not the code: *control moves under the pointer* (the `turned off:`
check now also presses Set under Rows that open on `#list`, the two options over it that need tick
boxes each gaining a needs line, 88 px in all); *a group without its icon* (the check found the
chevron, an `svg.hk-icon` too: `:not(.kc-chevron)`); *a refused link unsaid*, did not run (Set
clicked only where it is); *search line the list's* and *page waiting astray* (the names lost
their a, an, the in the rework, the lines kept them: `lines:` drops one before it looks a name up;
the search's fault now plants *a list*). **One fault in the code, found by sharpening *a part
found leaves the popup open*** (Enter picks by a synthetic click; the check now also clicks a row
with the pointer): a pointer click on a found row went nowhere, the link going to the part and the
popup's close then taking `history.back()` to the part before. Fixed in `app.js`: the row's click
turns the popup's history entry into the part's (`hkLayer: 0`, `replaceState`), closes it, draws
the part; with a key held, the browser's. The check reads Back returning to the part before. New
fault *a part found taken back by the popup*. Re-run by name: 7 ran, 5 caught, 0 missed, 2 did not
run (876 s), the two Find faults each step guarded since; their re-run follows. *After this Round's
commit* (the owner left it to the session, 11-28): whether an `hk-menu`'s link item (`layers.js`,
`items`) meets the same Back, probed with a pointer click; fixed in `layers.js` if it does.
**The owner's questions (11-28) and what follows them.** Answered with recommendations; the
owner: *"do the order the way you think would be best"*. So, before the owner's look and this
Round's commit, in this order, each with its checks, faults and the gate:
1. **A bare `kit.html` opens Using the kit** (not `parts[0]`, Themes: `app.js` `readAddress`).
2. **The shown part's group folds too**: no `aria-disabled` heading; folded, its heading marked
   as holding the shown part; going to another part of a folded group unfolds it.
3. **Search's size one option**: *Large* and *Smaller size*, two switches kept apart by a needs
   rule, become **Size**: Smaller (32) · Standard · Large (48) (`options.js` search, its recipe,
   `.hk-search.small` / `.hk-large` unchanged). The only such pair in the catalogue.
4. **The three kinds told apart in the parts column**: a gap or thin rule between The look, the
   seven part groups and Patterns (`groups[].tier`), no words added.
5. **Nord replaced** (the owner left the pick to the session): Nord's accent `#88c0d0` is Slate's
   `#8ab4c8` at 6° of hue. Nord goes (Slate is the generic name); in its place a hue the eight
   lack, not red (`--danger`): a teal about 165–170°, its value picked against the others in
   `kit.html` and checked by `theme-table.json`'s rows (`kit/web/theme.js`, the table, the Android
   kit's presets alike: *both kits ship*). A project's saved `nord` falls back at its carry.
   **Dracula replaced too** (the owner, 11-28: *"do the same for Purple/Dracula"*): `#bd93f9` is
   Deep Purple's `#b18af0`. Dracula goes (named after another's palette, as Nord; Deep Purple the
   generic), in its place another hue the eight lack: a yellow-green about 80° (between Amber 38°
   and Forest 130°; not orange, which reads as `--warn`), picked and checked as the teal.
After this Round, each its own item: the groups' fold given the sub-lists' animation (`picks.js`
`fold`/`unfold` lifted into a helper the list keeps using); a height in the window sizes where a
part scrolls or flips (the list, the screen patterns, dialogs, a menu opening up); the menu link's
Back (below). Kept as they are, the owner asked only: Motion's order Off · Fast · Normal · Slow
(shortest to longest, `INTERFACE.md`'s one setting).

## The build, where it stood (2026-11-27, third session)

**Step 5 done, uncommitted.** The 25 stale faults re-pointed or replaced, and three more whose text
stood but whose check the rewrite renamed (`--planted` passes a check with `: ` in it against any
`${id}: …` template, so it did not say them): *preset the window itself* (now `width: "As in a
1100 window"`), *waiting said as agreed* and *agreed said as a round* (now `waiting: the tile under
Not built yet`). The heading's state word is gone, and with it the only check of an agreed part's
words: the `waiting:` check now also opens `#picker`, which must say *Not built yet: built when a
project needs it*. Replaced: the nav's *options* mark's two by folding's (*a folded group kept for
no one*, *the shown part's group folded*); the tiers' three by the groups' (*a group without its
icon*, *Not built yet open at first*, *a folded group's links shown*); *link shown by the page's
scroll* (the page no longer scrolls) by *link left out of sight* (1400) and *folded parts opened
without their link* (1000); *full width always offered* by *full width named in the address*;
*a recipe with no options said Options* by *a part with no recipe given Markup*; *a recipe with no
options marked options* dropped. New: *the stage's edge taken from the part*; the tabs' three;
Find a part's four; the notice's three. `--planted`: all 1484 would be planted. **The gate**
(`--changed`, 73 faults, 41 new or edited) started detached, its lines in `faults-run.txt`; about
100 s a fault (the configurator's clean pass 119 s), so about 2 hours. Handed over at ~191k with
10 ended: 9 caught, **1 missed: *control moves under the pointer*** (the `turned off:` check). With
the scroll's correction gone, nothing above the Tick boxes switch changes height when it is
pressed on `#list?picks=off&sub-rows=on`, so the switch stays put and `moved === 0` holds anyway:
the check, not the code, is what to sharpen. Either a pick whose lines above the control come or
go (a needs line above it vanishing, or the notice over the options), or the check scrolled so
the side's content above changes; seen failing with the fault, passing without, before it is
trusted. **Next:** read `faults-run.txt` whole (its last line the count; move it out once read),
deal with each miss as above, re-run those faults by name, then the owner's look (`kit.html`
served, this Round's plan), then commit with the gate's numbers.

## The build, where it stood (2026-11-27, second session, handed over at ~175k)

**Steps 1–4 done, uncommitted.** `app.js` rewritten whole as settled below (and the version export
in `options.js`); `kit.html` working, seen in headless Chrome at 1400 and 1000 (no page error, the
bar 56, the page never scrolls, the notice for `#list?sub-rows=on`, Find a part, the tabs). Found
while building: the stage's 1 px edge took 2 px from the part's window (the frame drew 438 for 440):
the stage is now set to the width plus its edge. The stage's line is one height (36), so a part
drawn in place keeps its stage where it was (a 1 px growth failed check 16). Pills measured: on
the list 2 of 14 value options stay pills, the rest are menus (a menu's button at most 176, its
value cut with …). In a 1000 window *As in a 1100 window* is greyed: the stage has more room in
1100 than in 1000 now the side no longer goes under it.

**The suite** (`configurator.test.mjs`): 4, 5, 10, 11 and 12 rewritten as step 4 says; new checks
for the notice (fault 18), Find a part (Ctrl K, typed, ↓ Enter) and the tabs (About alone; a part
opened again on Options, its scroll kept). **277 ran, 277 passed**; `catalogue.test.mjs` passes.

**Next, step 5:** `faults.mjs --planted` says **25 of 1472 stale**, all the configurator's: says
unshown, put back unsaid, undo restores one, control moves under the pointer, link shown by the
page's scroll, full width always offered, markup breaks words, options unmarked, a dressed part
called a pattern, a pattern called a part, a group out of its tier, a group in no tier, a part in
no group, the side without its tiers, a lone group's heading repeated, a tier's heading a group's
size, reset all drops the width, preset forgets the side, coming page in sight, a built part
without its recipe, a recipe with no options marked options, a recipe with no options said
Options, needs line at its top, a part's id twice, a part's name twice. Each re-pointed at the code
doing that job now, or replaced by one of the new behaviour (the tags' two by folding's; new ones
for the notice, Find a part, the tabs, the width menu, the stage's edge). Then the owner's look
(`kit.html` served, the steps of this Round's plan), then the gate (`faults.mjs --changed`,
started outside Claude Code, watched), its numbers in the commit.

### The first session's handover (kept for what it settled)

Nothing committed yet; on disk, uncommitted:
- **Step 1 done.** `kit/web/tools/icons.mjs` and `icons.js` regenerated from lucide-static 1.56.0
  (only additions): eight group icons, `the-look` droplet, `controls` sliders-vertical, `layers`
  panel-right, `lists` rows-3 (not `list`: that is the view switch's rows, one icon one meaning),
  `messages` message-square, `content` file-text, `moving-around` compass, `patterns`
  panels-top-left; the Settings group draws `settings`, Not built yet `waiting`. Their rows added
  to INTERFACE.md's table. `options.js`: the nine groups, each with its `icon`; the 44 names as
  taste.html's; ids kept; within a group the parts stand in the catalogue's order, not taste.html's.
  `catalogue.test.mjs` passes.
- **Step 2 half.** `kit/kit.html` written whole for the new frame (its ids: `#kc-find`,
  `#kc-find-popup`, `#kc-found`, `#kc-parts-button`, `#kc-nav-col`, `#kc-version`, `#kc-theme`,
  `#kc-motion` now an `hk-menu`); `app.js` **not yet rewritten, so kit.html is broken until it is.**

Settled while reading the code, for the rest of step 2:
- `kit/web/tools/serve.mjs` serves `kit/` alone, so INTERFACE.md cannot be linked: the version
  (*H6 · H7 in progress*, from a new `export const version = { tagged: 'H6', open: 'H7' }` in
  options.js, set at each tag) and About's INTERFACE.md line are words with a tooltip.
- A part's page stays in `#kc-page` as `.kc-layout`: `.kc-work-col` (an `hk-scroll-area` `.kc-work`:
  h1, `.kc-stage-line`, `.kc-stage-row`) and `.kc-side-box` (`#kc-tabs`, an `hk-segmented`
  Options · Its parts · About · Markup; one `.kc-pane` each, its own scroll area, `#kc-side` the
  Options pane's), so `around()` and the coming page keep working. Its parts' tab absent where
  `partsHtml` is empty; Markup only on a built part. A new part opens on Options; the Options
  pane's scroll kept per part (a Map).
- Options as C: the name alone, `says` (and *In the markup:* its `how`) in the name's tooltip;
  a switch the setting row; pills under the name, the reset after them; a menu at the line's end.
  Pills or a menu measured after drawing: pills whose buttons overflow become the menu.
- The six *On the stage only* in `#kc-on-stage` on the stage's line, never counted nor reset,
  kept in the address (the address is the state, as `w` is).
- The width: an `hk-menu` (`full`, `1100`, `1400`, `custom`, greyed unless dragged), its button
  `#kc-width` written by apply(), not by `data-menu-value`; `roomAt` with the columns beside the
  stage, 248 (from 1200) + 360 (340 under 1200).
- Put back by a pick: the kit's `say(text, { undo })` (layers.js), `--hk-message-top` under the bar.
  A link naming a value its needs rule out: an `hk-notice warn` over the options with *Set*
  (fixOf for each condition), gone at the next pick.
- Find a part: `chooseFrom` over `.hk-row[role=option]` rows of every part (and *Using the kit*),
  filtered by the words; Ctrl K opens it (`openDialog`); a row opened closes it.
- Folding: `house-kit.folded` (JSON list) in try/catch, `['later']` when nothing is kept; the
  shown part's group heading `aria-disabled`, saying it holds the part shown. *Using the kit* a
  page of its own (`#using`), the loading list, no stage.
- Under 900 (the side as a panel) taste.html never drew: left out unless the owner asks.
