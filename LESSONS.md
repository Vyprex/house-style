# Lessons

**Last collected:** 2026-11-05 12:19:00

What the projects have taught that might belong in the house style, and what was decided about
each. Candidates come from a collection (`COLLECT.md`), which reads the projects' commits and
`STATUS.md § Done` since the date and time above; the owner may also add one by hand under *Open*. Every
candidate ends up under *Decided*: lifted (and where to), or rejected (and why), so a later
collection does not propose it again.

A lesson is lifted only when all three hold:

1. It is about **how the work is done** — the documents, the Rounds, specs, testing, the
   interface process — not about the project's domain or technology.
2. It would have helped **a project of a different kind**. One that holds only for one kind
   (Android apps, desktop tools) goes into a block for that kind, like
   `templates/DEVELOPMENT.android.md`.
3. It can be stated **without naming the project** it came from.

---

## The check

`WRITE_SPEC.md` and `BOOTSTRAP.md` both run this before anything else:

1. Read **Last collected** above.
2. For every folder in `C:\Coding\Projects`, count its commits since that date and time, to
   the second (`git -C <folder> log --oneline --since="<date> <time>"`); a folder that is no
   git repository is counted as such.
3. If every count is zero and every folder is a repository, say nothing and continue.
4. Otherwise stop and tell the owner, in one short list, how many commits each project has
   since the last collection, and ask: **collect first** (a separate session in
   `C:\Coding\house-style` with `COLLECT.md`, then come back) **or continue without it**.
   Continue only on the owner's answer.

---

## Open

- **2026-11-30 — What only a Claude hook held went first under another tool.** The Gemini trial
  (`reviews/gemini-trial-2026-11-30/result.md`, 34 of 40) followed the written rules well. Where
  points went, a Claude Code hook or trap had held the rule: Manhwara's repeat ran inside `agy`
  (`DEVELOPMENT.md`'s trap names Claude Code only), and a session grew to 188k with no
  `context.mjs` to say rule 11's 150k. The rules hold under both tools only where git's hooks hold
  them, or where a written rule names no tool: hence the `agy` adapter before the carry.

- **2026-11-28 — A tool proof failed for two days, and nothing ran it.** *Faults edited since
  the last commit* (`faults.mjs --proof`) had failed since 110401a (11-26): to load the last
  commit's faults, `editedOf` pointed every `from './…'` home, a fault's own text too (*the theme
  picker drawn as another part*, `import themes from './themes.js'`), so that fault read as edited
  at every change to faults.mjs, one fault rerun for nothing at each gate. Found building
  `--changed <rev>`; now only the file's own import lines are rewritten, and a planted fault in
  `tests/faults-tool-faults.sh` holds it. The second of its kind (11-23: a proof's lists of suites
  stale for a day): the pre-commit runs one tool proof, and the others hang on the fault list too.
  Kept (the owner left it to the session, 11-28): the pre-commit runs *faults edited since the
  last commit* beside *a change's faults* in the same call, on a commit touching what a suite is
  made of; `tests/house-hooks.sh` plants this very fault for it to refuse.

- **2026-11-28 — A recommendation is tried against how the work runs before it is made.** Asked
  whether the commits are done well, the session first recommended a branch per Round, the
  common advice for a team; told to think again, it measured the transcripts and found the
  branch's gains (a Round reverted or bisected whole) never used, and a Round parked for weeks
  that a branch fits badly. The owner: the session often does not go the best way unasked (the
  house interface began only when they asked about one). Kept: a proposal about how the work is
  done is checked against the record (transcripts, history, the documents) before it is made,
  and what it costs is weighed against what the record shows it would be used for.

- **2026-11-28 — A check's next step, taken when its fault stopped the first, left the page.**
  The menu link's Back gate ran 17, caught 15, missed 0; its 2 new faults did not run: *menu: a
  link item…* pressed Back after the link, and with the link not taking the address (the planted
  fault), Back had no entry of the page's own and left it, so the suite's next read threw and it
  never printed its count. Its clean pass could not show this. Now Back only once the address
  went. Kept: a step a check takes after the thing it checks (a Back, a close, an undo) is taken
  only when that thing happened, so a fault in it fails the check instead of ending the suite.

- **2026-11-28 — A press made while what is above it still folds lands where its target was.**
  The gate for the menu link's Back stopped at the configurator's clean pass (16 faults, 0 ran);
  run alone it failed *nav: a heading folds its group…*: Lists still open, as Controls, pressed
  just before, folded and slid Lists up under the second press. The previous gate's log had shown
  the same check failing beside faults it had nothing to do with (*also failed: nav: …*), unread
  as a sign. Now `eased()` between the two. Kept: a check pressing twice where the first moves
  the page waits for it to rest; an *also failed* that recurs across unrelated faults is a flaky
  check, looked into. The gate's first clean pass failed *tabs: About shows its pane alone…*
  instead (About pressed, Options still shown): one sighting, cause not yet seen.

- **2026-11-28 — A command given to the owner for `!` was written for PowerShell, and bash ran
  it.** To end 11 `tail` processes left by earlier sessions' Monitors (the classifier refusing the
  session), the session gave `! powershell -c "… | % { Stop-Process -Id $_.ProcessId }"`: the
  `!` prompt runs Git Bash, which put its own `$_` (*unsetenv*) into the double quotes before
  PowerShell saw them, and all 11 failed. Kept: a command handed to the owner for `!` is written
  for bash, without a `$` inside double quotes (`powershell -c 'Stop-Process -Name tail'`).

- **2026-11-28 — A time written fixed is seen only at a scaled level.** The gate missed *a parts
  group off its time* (`.kc-group`'s `var(--motion)` made `240ms`): its check read the fold under
  Off and with Unfolds off, which both force `0s !important` however the time is written, and at
  Normal 240 ms is right as well. Only Fast or Slow tells a time of its own from `--motion`; the
  sub-rows' check, reading every level, had caught the same fault. Kept: a check that a part moves
  in the house's time reads it at a scaled level too, not only at Normal and at Off.

- **2026-11-28 — A handover called a gate cut short that was still running.** § Now said the
  kit.html gate's log had *no count last: cut short*; the next session found its `faults.mjs` alive
  (started 07:06, 4 of 90 done) and watched it to its end, 90 ran, 90 caught, 0 missed. A log
  without its closing line is a run in progress until no process runs it. Kept: before a log is
  called cut short, `Win32_Process` is asked for a `faults.mjs` still naming it.

- **2026-11-27 — A check that acts by a synthetic click passes what a pointer breaks.** Find a
  part's check picked a row by ↓ Enter, which clicks the link from script; a real pointer click
  on the same row went nowhere (the link went to the part, then the popup's close took
  `history.back()` to the part before). Missed by the gate as *a part found leaves the popup
  open*; found only once the check pressed a row with the pointer. Where a part is picked both
  ways, a check presses it both ways. And a step of a check that needs the step before it to have
  held (a row only there with the popup closed, a Back only after a move) goes inside an `if` on
  that, or the fault throws before the check and *did not run*: two re-runs went on this.

- **2026-11-27 — The fault-run hook's send-backs counted: 104 of 129 false, not 20.** Every
  send-back in this device's transcripts (11-21 to 11-27) was replayed on the transcript as it
  stood: 25 true, 104 false. § Now had counted 20, each judged as it came. The false ones came
  from five places, each seen in the replay: the run's header (*the last whole run: … 1155
  caught; 1 not as they should be*) read as its end, the closing told by its last words alone;
  a log read again after its figures were said, the words counted only after the last read;
  the turn's last text not yet in the transcript when Stop ran (17; each sent back again once
  that text is taken out); emphasis (`**8 faults**`, `about **10 minutes**`) and thousands
  commas; and figures in forms the patterns lacked (*about 20–25 minutes*, *about a minute*,
  *19 were caught*, a gate with *no faults to plant*). The hook now reads a closing line only
  as the tool prints it, wants that run's own figures anywhere in the turn, takes the last text
  from Stop's `last_assistant_message`, and drops those marks; replayed, it sends back the 25
  true ones and one false: a kept record of an old run (`kit/measure/fault-run-h2.txt`) read
  for its format, which no text tells from a live run's end. A sixth, found by the send-back of
  the turn that fixed it: old events printed by a command (`…</summary><event>19 caught; …`),
  read as a Monitor's. A Monitor's event comes only in the turn's opening; of the tool results
  in the transcripts holding `<event>`, none was one. Output now gives a closing only at a
  line's start. Kept: a hook's false alarms are
  counted from the transcripts, where each one sits whole, before the hook is weighed.

- **2026-11-27 — A share of the stats is not a cost, and one rule out shows only itself.** A Tab
  on a 500-item list gave `:has()` 79% of the selector time, nearly all one rule's; taken out,
  its neighbour of the same shape took the same share and the time did not move. The family out
  together, timed without the stats (`--no-stats`): 15 ms a Tab to 9, the CPU slowed 4×, about
  1.5 ms at full speed. A cost is said from the page's own time, the stats only pointing; and a
  rule taken out is taken out with the rules that would stand in for it. Also the shell slip a
  fourth time: the measure's edits were first written as a Python script in a heredoc (it failed
  to parse, nothing written); the Edits followed. And the commit, refused by pre-commit (§ Now
  over budget), was made again with `-F .git/COMMIT_EDITMSG`: a refused commit never writes it,
  so it carried the commit before's message and gate, and was pushed so; amended and
  force-pushed on the owner's word. A commit made again is given its message again, never the
  file.

- **2026-11-27 — A gate's watch ended on its header.** `draw()`'s gate, started by
  `faults-detached.mjs`, was watched by a loop ending on `as they should be|not as they should`;
  the header's line on the last whole run (*1 not as they should be*) matched it in the first
  seconds, and the watch said END over a run just begun. Re-armed on the process alone (its pid,
  from the starter's line). Proposed: the starter prints the line its file ends on, or a watch
  waits on the pid it gives, never on words the header can hold.

- **2026-11-27 — What § Now said a fault did was not measured.** It said the sub-rows bar's
  `hidden` *flips each close and open*; measured, on the stage it never did (every box holds 12
  rows and scrolls, so the bar shows closed and open alike): only a box that fits its rows turns
  it, so `has-cost.mjs` was given `--short`. And the measure found a second cause the reading had
  not: the same value written again on every open. A cause read from code is measured before it
  is said as fact.

- **2026-11-27 — A fault planted on a line that never runs, and the shell slip a third time.**
  *switch moved leaves its row faint* broke hk-switch's `if (row !== this.row)` branch, which no
  check could reach: moving an element calls its `disconnectedCallback` before its
  `connectedCallback`, and the disconnect had already read the row it left and cleared
  `this.row`. The branch is gone and the fault with it; the check of the move catches the
  disconnect's fault instead. Before a fault is written, it is asked how the line it breaks is
  reached; a line nothing reaches is removed, not given a check. And a test block was moved by
  a `node -e` script in the shell, the slip of the two entries below; one Edit cut and one Edit
  paste were at hand.
- **2026-11-27 — A check passed by the hover, and a gate started over faults gone stale.** The
  `aria-checked` fix's gate missed *picked row untinted*: `pick: a picked row is marked` asked only
  that row 2's ground differ from row 5's, and the pointer, still on row 2 after its click, gave it
  the hover's. A check of a look compares with the look itself (now `var(--accent-soft)`), never
  with a neighbour's. And the first gate was started before `--planted`: eight faint-row faults
  still named the `:has()` text the change removed, so it was stopped (13 faults, 0 run).
  `faults.mjs --planted` goes before every gate of a change that rewrites a kit line. The two
  faults it then found stale were fixed by a `node -e` replacement in the shell, the same slip
  as the entry below; the editor tools were at hand.
- **2026-11-27 — Four edits made by a script typed into the shell, not the editor tools.** For
  the status menu's count (2bdb3bb) four files were changed by a Python heredoc, each
  replacement asserted once: it stopped at a first failure, but it was no file, and it wrote the
  CRLF files back with LF (git stores LF either way, so no diff showed it). The rule
  (`CLAUDE.md`, *How the work is done here*) was not hard to keep; a run of small replacements
  across files looked like a script's job. Kept: the editor tools for every edit, however many;
  the ranked bar's change the next hour was made so. The owner told of it the same turn.

- **2026-11-27 — A watch that waited for the good ending alone, and a fault named at a check
  that saw it by timing.** *Stage shown before fitted* (`fitStage();` gone, the ResizeObserver
  fitting alone) was caught by check 15 in one gate and missed in two. Read, not guessed: check
  15 takes every frame of a stage kept as *before*, so it judges only a page loaded anew, where
  the observer mostly fits before paint; check 16 looks at the kept stage each frame, and a draw
  (an import, no frame of its own) always lands between two looks, the observer only after the
  next. Pointed at check 16: 1 ran, 1 caught, 0 missed. Its first run did not plant it: the clean
  pass threw at check 15's new wait on places.html, `d.documentElement.dataset` read while the
  page loading had no root yet (`until` retries a false, not a throw; both new waits now read
  `documentElement?.`). The Monitor over it waited only for the closing count, so the run ended
  at 07:18 and the watch sat silent until it expired 15 minutes on. Kept: a watch on a run ends
  on its process gone and on an error line too, not on the good line alone. The gate's next watch,
  so widened, ended at once: *as they should be* matched the header's last whole run (*1 not as
  they should be*); the closing line is matched by its own end, `(n s, n at once)`.

- **2026-11-26 — Faults whose path went with the code.** Back's recipe left nothing framed from
  the checks' page, and the 26 faults *X framed from the checks' page* (an id out of app.js's
  recipe list) lost their meaning: stage.html imports the recipe itself, so the part would still
  be drawn, only the Markup panel throwing. Seen by reading what each would now do, not by a
  run; the list was derived on the owner's word and the faults went. Kept: when a path is
  removed, the faults that sent a part down it are read for what they now plant. That read
  missed one whose path stayed: the gate (37 ran, 36 caught, 1 missed) found *page before
  dropped at once* unseen, as check 15's presses were all drawn in place now and the page loaded
  anew is reached from a built part only by back's stage gone to places.html; check 15 presses
  one part from there, after its own (started there instead, it lost *stage shown before
  fitted*, which its first press from badge catches). So the read takes in the paths left too:
  which check still reaches each. Also: the
  edits spanning 38 and 30 lines went by script files that stop at a count that differs, as
  CLAUDE.md allows, none by `sed -i`; a stray `cat >` waiting on input hung a command 2
  minutes; and a Monitor armed beside a background command's own notice was a second watch,
  stopped at once (the 11-26 entry below).

- **2026-11-26 — A part leaving the checks' page took a fault's only check with it.** Tabs'
  recipe left back alone framed from the checks' page. Check 14 (*a part's first frames*) said
  it pressed three parts framed there; the facts and Settings had long had recipes, so tabs was
  its one, and *framed part seen uncut* would have gone missed from tabs' commit on, the gate
  finding it only because the fixture changed too. It presses back now. Kept: a part given a
  recipe is looked for in the checks that press parts (14, 15, 16), their comments read against
  `isBuilt` parts without a recipe, not trusted. Also: the turn that started the gate said
  *about 45–50 minutes* and was sent back; the hook's `TIME` takes one figure, not a range (a
  true send-back, not a fourteenth false one). And a 48-fault gate outlived its 30-minute Monitor,
  re-armed from the line it had reached: a run over 30 minutes is watched in two.

- **2026-11-26 — *Open* read after the gate started, a thirteenth false send-back.** The theme
  picker's session read § Now and the last commit, not *Open*, before its run: `app.js`'s recipe
  list edited by `sed -i` (a sixth time, read back by a grep's count and the suite), and the gate's
  watch armed from the 11-26 loop below, `seen=5` and its filter without *did not pass* and *no
  fault was planted*, the entry above it adds. Its first two lines past a 3-line header could have
  been a clean pass that failed, unseen, the watch never ending; they were not (*all 1479 would be
  planted*, the clean pass kept), and the watch was re-armed with both. The turn that started the
  gate, ending *28 faults, one at a time, about 25 minutes, 0 ran so far*, was sent back as if a
  run had ended. Kept: *Open* is read before a kit change, not at its gate; the hook's reading is
  the owner's to weigh, beside the twelfth. A seventh `sed -i` came minutes after this entry was
  written (§ Now's count of send-backs): a habit the entries alone do not hold.

- **2026-11-26 — A check that threw where it should fail.** The long text's stage check read
  `getComputedStyle(c)` of a column the fault *framed from the checks' page* leaves undrawn: the
  suite threw, and the gate said *did not run* (28 ran, 27 caught, 0 missed, 1 did not run, 1635
  s). The suite had passed over it clean. Guarded as the figures' check is (`c && …`) and the gate
  run again. Kept: a stage check reads every element through `?.` or `&&`, the column first, since
  a recipe's first fault takes the column away. The gate again then ended at once, its clean pass
  of configurator failed (the list's *turned off … Undo puts both back*, 2.0 GB free; 0 ran, 0
  caught, 0 missed), the suite passing over it right after; the watch's filter, from the entry
  below, matched no line of a clean pass that failed, so it stayed armed 30 minutes over nothing.
  Kept: the watch ends on *did not pass* and *no fault was planted* too.

- **2026-11-26 — The fault-run hook's twelfth false send-back; the entries kept this time.** Tags'
  commit made every edit with the editor tools and kept one watch, the Monitor ending by itself
  (no second watch, the loop of the entry below, header 3 lines). The hook sent the turn that
  started the gate back although it said *27 faults, about 25–27 minutes*: no run had ended, and
  what had (the suite's `1 run, all passed`, `--planted`, `--list`) ran no fault. The twelfth of
  the day, a suite's end or a count taken for a run's: the hook's reading of a turn is the
  owner's to weigh, beside the entry below. Also: a part given a recipe leaves the checks' page,
  so *a part drawn in place*, pressing parts still framed from it, takes another pair (tabs, more).

- **2026-11-26 — Edits by `sed -i` a fifth time, the *Open* entries read after.** The line of
  figures' commit made four edits by `sed -i`: the recipes list in `app.js`, the cards check's
  heading and a clashing name (`st`, already declared) in `configurator.test.mjs`, then the star
  check there. Each read back (a grep's count, `node --check`, the diff) and the suite passed over
  them; the entries above were read only at the gate, as the last entry warned they would be. The
  rule has not held from an entry five times in a day: a hook refusing `sed -i`, `node -e` and
  inline Python writes over a tracked file is the owner's to weigh (recommended). The same gate
  had a second watch again, a background `until` beside its Monitor, started after this entry
  was written and stopped a minute in (the gate, outside Claude Code, ran on); its stopping drew
  the fault-run hook's eleventh false send-back of the day, a watch's end taken for the run's.
  Also: the gate missed *the figures' title its own margins*, the stage's `margin: 0` on a title
  kit.css's `h1, h2, h3, h4 { margin: 0 }` already gives, so the rule did nothing; the card was
  then told to the owner as 35 apart, from the browser's default, never measured. Removed with its
  fault and the gate run again. A stage rule is looked for in kit.css before it is written.

- **2026-11-26 — Edits by the shell a third time; a second watch beside the Monitor.** A page
  waiting's commit made three edits outside the editor tools: the recipes list in `app.js` by
  `sed -i`, the check's closing lines in `configurator.test.mjs` and § Now by inline Python, each
  with an exact-once assert and read back (grep, the suite, the gate), the rule broken all the
  same, the day's two entries on it read only after. The gate's watch was a Monitor counting from
  the file's first line; a background `until … sleep` beside it, which nothing needed, was ended
  by Claude Code at low memory (1.3 GB free) while the gate, started outside it, ran on. Kept: one
  watch per run, the Monitor; LESSONS' latest *Open* entries read before the first edit. A fourth
  the same session, minutes after this entry was written: § Now's count of the hook's false
  sends-back changed by `sed -i`. The habit outlasts the entry; the owner's to weigh a hook.

- **2026-11-26 — A push chained after a commit that could be refused.** The empty list's commit,
  refused by pre-commit (§ Now over its budget), was retried with `-F .git/COMMIT_EDITMSG`, which
  held the commit before's message, so 9ba6ccf went in as *the scrollbar drawn by a recipe*. Its
  reword carried the Co-Authored-By line, which commit-msg refuses, and the `git push` after it,
  joined by `;`, pushed the wrong message anyway; reworded and force-pushed with the lease, on the
  owner's word. Kept: a push is chained with `&&` to the commit it follows, a retried commit is
  given its message again from a file of its own, and a message carries no trailer (*Commits*).

- **2026-11-26 — A check's next home taken from § Now, not from the page.** § Now had the card
  width check move to the facts; there it failed at once (420 of 750): the lists' cards keep 420
  (`.kp-lists > .kp-control`), and only a card in a `.kp-controls` grid fills a framed stage. It
  went to Back, Forward and a reload, and a fault now plants the one-column rule it reads. Also
  seen: `stage-frames.mjs` says *no stage (not built)* of a part pressed straight after one with
  no stage (the panel after the tile, the message after the presets), nothing being in sight at
  its first frame; pressed after recipes' parts, both drew in place. Its totals hold only the
  parts it saw, so a part's count can stay put while the part itself improved.

- **2026-11-26 — A Monitor over PowerShell's `*>` log sent nothing.** The suite and the gate,
  started by a scratch `.ps1` through `Start-Process`, `*>` to a log, wrote it in UTF-16
  (Windows PowerShell 5.1); the Monitor read it through `tail -f | tr -d '\000' | grep
  --line-buffered`, and `tr`, not a terminal, held every line in its buffer: 0 events in 14
  minutes, the ending seen only by an `until` loop on `== END`. Its `tail` and `tr` lived on
  after the Monitor was stopped (as 2026-11-22) and were ended by hand.
  `tools/faults-detached.mjs` already starts a gate outside Claude Code, its file ending on the
  run's count; a gate is started by it, and watched by an `until` loop on its last line.

- **2026-11-26 — A check read the first `:not([hidden])` card, and a moved check met it.** The
  card width check took `.kp-control:not([hidden])`; moved to the facts, it read a card inside a
  holder the cut had hidden, 0 wide, and failed on the fixture, not the part. The checks' page
  hides what holds a card as often as the card itself: the shown card is the one
  `checkVisibility()` finds, as check 16 already read it. Also seen: a part drawn alone shows
  what its card never could, Settings' side sticking 8 under the section's heading at the
  stage's 16 from the top (the checks' page put the screen far down); a check moved to a new
  stage is run there before it is trusted.

- **2026-11-26 — Edits by `sed -i` again, a day after the `node -e` entry.** The five recipes'
  commit made six of its edits by `sed -i` in the shell (the recipes list in `app.js`, the raised
  card in `stage.html`, two recipes, three checks of `configurator.test.mjs` moved, a fault's
  text): the harness's own note that the shell may edit was read over CLAUDE.md's *edits are made
  with the editor tools*, which overrides it. Each was read back by a grep and the suite passed
  over them; one (`s/…\n…/X/`) matched nothing and did no harm only by luck. Also seen: a fault
  whose text ends at a list's `]` goes stale when the list grows (*tick boxes framed*, found by
  `--planted`); a fault's text ends inside the list.

- **2026-11-25 — Two edits by inline `node -e` again.** The session cut § Now with a splice and
  changed `tests/whole-run.sh`'s ending with a regex replace, both in inline scripts, against
  *edits are made with the editor tools* (CLAUDE.md; the 11-14 entry). Both read right after;
  the rule held from the next edit on. Seen again where an edit spans many lines: the editor's
  Edit takes those as well.

- **2026-11-25 — A whole run started on § Now's word again, a day after the entry against it.**
  § Now read *Then H7's whole run*, and the session, after committing the stage drawn in place,
  started `--whole tag` (1351 faults, about 6 hours) without asking; the owner had it cancelled
  a minute in (0 ran, 0 caught, 0 missed): *"didn't we say … you don't just start such runs
  without asking?"* The 11-24 entry below said so, and was not read before the start: a lesson
  in this file holds only where a session looks. Kept: § Now names a whole run only as a
  question for the owner, with its hours and when the last ran; and, on the owner's *sure*, a
  hook before each command (`.claude/hooks/whole-run.mjs`) refuses a whole run unless the
  owner's latest message asks for one.

- **2026-11-25 — What a measure can say is measured, not put to the owner's look** (the owner's
  word). After the stage drawn in place had its gate, the session asked the owner to try kit.html
  between parts, with a dialog open and a pick; the owner: checking such things is not theirs,
  the session measures. Kept: behaviour a figure or a check settles — drawn in place or loaded
  anew, a frame empty, a height moved, a dialog closed, an address followed — is measured
  (`kit/measure/`, a suite's check seen to fail) and the figures reported; the owner's look stays
  for what is taste (variants in `taste.html`), which the 11-07 entry below is about.
- **2026-11-25 — A check that reads what is in sight missed a state kept in a module.** Check 16
  (a part drawn in place) found a dialog open on the part before closed by no `:modal` in the
  stage; with the close loop taken out the old stage's dialog went with its markup, and the check
  passed while `layers.js` still held the layer (the next Esc and press spent on it). The gate:
  33 ran, 32 caught, 1 missed. Kept: a check of closing looks for what the closing is for (an Esc
  not spent), not only for nothing in sight.
- **2026-11-25 — A check's frame loop in the page waited for *whole* without end, and an old
  fault read as "did not run".** Check 15 of `configurator.test.mjs` (a part's tab shows its page
  at once) watched each frame in kit.html until the page said whole, then 20 more. The old fault
  *a page with no stage never whole* keeps that from ever being said for an unbuilt part: the
  page's promise never settled, the suite ran out of time (243 s, then 249 s alone), and the gate
  said *did not run* (8 ran, 7 caught, 0 missed, 1 did not run) where *no wait ran out* should
  have failed. Kept: a loop in the page that waits on what a fault can take away ends by a count
  of its own (300 frames) and leaves the saying to the suite's `until`. The header line of the
  gate (*the last whole run: … 1155 caught*) also sent a turn back again (a fourth, see below).
  A fifth the same day: a turn that read § Now (the gate's numbers in it) and gave them to the
  owner as *8 faults ran, 8 were caught, 0 were missed* was sent back; the hook knows only *8 ran,
  8 caught, 0 missed*. Again 11-26: *13 faults ran, 13 caught, 0 missed* sent back (ff84250's
  gate); the one word between the count and *ran* is enough. Again 11-26 (the menu's gate): a
  turn that started the gate and read its header (*the last whole run: … 1155 caught*) was sent
  back as a run ended, 0 faults having finished.

- **2026-11-25 — The fault-run hook sent back two turns that had said the numbers.** First: a
  turn read `faults-run.txt` mid-run, and its header (*the last whole run: … 1155 caught, 1 did
  not run; 1 not as they should be*) matched `CLOSING` in `fault-run.mjs`, so a run still going
  counted as ended (the same header had stopped a watch at once, § Now 11-25). Second: after item
  D's gate, the turn's last words held *43 ran, 43 caught, 0 missed* and were sent back anyway;
  replayed later on the same transcript, the hook was silent, so the likeliest cause is that the
  turn's last text was not yet in the transcript when Stop ran. Proposed: `CLOSING` is anchored to
  a line's start (the header's line begins *the last whole run:*), and the hook is tested on a
  transcript whose last text came in after Stop fired. Not changed yet; the owner's to take. The
  first kind again the same day: the gate's header, come in as a Monitor event and repeated in the
  turn's text, sent back a turn whose gate had only just begun. A sixth, the same kind: the stage
  drawn in place's gate, its log's first lines read with `cat` (that header among them), sent back
  the turn that started it. Both again 11-26 (the layers' gate): a watch waiting on `as they
  should be` ended with that header, the run at its first fault, and was re-armed past the file's
  first five lines on `(all|N not) as they should be`; the turn that read the header was sent
  back. The watch's own pattern is the same fault as `CLOSING`'s: a closing line told by its last
  words alone. Both a third time 11-26 (the themes' gate): a watch ending on `as they should be$`
  stopped on the header's own line, re-armed past line 5; the turn that read the header (`cat`)
  was sent back, the run at none of its 15 faults reported. Again 11-26 (the icons' gate): its
  header read with `head` as it began, the turn sent back with 0 of its 23 faults finished; the
  watch, past line 5, was not fooled. Again 11-26 (the empty list's gate): a watch `tail -n +6 -F`
  started before the file was written read the header as new lines past its fifth, ended on it, and
  the turn was sent back with 0 of 24 faults finished; re-armed counting from the file's first
  line (`tail -n +1 -F … | awk 'NR>5 && …'`). Again 11-26 (a page waiting's gate, ended): the
  file read once done with `grep -E "caught|…"`, which printed the header among its lines; the
  turn after the commit, saying *25 ran, 25 caught, 0 missed*, was sent back. A finished file is
  read past its header too (`tail -n +6`). A ninth 11-26, a new kind (the backdrop's gate): *26
  faults … about 26 minutes* said in the turn's text before the run was started, the turn's last
  text (waiting on the watch) without them, and the turn sent back: the hook reads the last text
  alone. Kept until the owner takes the hook: the turn that starts a run says its numbers again
  in its last words. A tenth 11-26 (the facts' gate): the turn that started it ended saying *27
  faults, one at a time, about 25 minutes*, and was sent back as if a run had *ended*, the file
  still at its 5-line header; the same turn had printed `--planted`'s *all 1462 would be planted*
  and the suite's *1 run, all passed*, either of which the hook may take for a run's close.

- **2026-11-26 — The gate's watch outlived the gate** (the owner asked why it was still running).
  `tail -n +1 -F faults-run.txt | awk '… { exit }'`: awk ended on the closing line, but `tail`
  ends only when its next write finds the pipe shut, and the file, read, was deleted, so it never
  wrote again; the Monitor stayed armed, and its `tail` stayed after `TaskStop` until killed. Kept:
  a watch that ends by itself, a loop over the file with no `tail -F`, tried on a stand-in file
  first (header skipped, a miss and the closing line said, the loop ended at 7 s): `seen=5; while
  sleep 10; do n=$(wc -l < faults-run.txt 2>/dev/null) || n=$seen; if [ "$n" -gt "$seen" ]; then
  sed -n "$((seen+1)),${n}p" faults-run.txt | grep -E 'missed|not caught|did not run|not
  planted|WRONG|Error|(all|[0-9]+ not) as they should be'; seen=$n; fi; tail -n +6 faults-run.txt
  2>/dev/null | grep -qE '(all|[0-9]+ not) as they should be' && break; done`.

- **2026-11-24 — A suite the change touched, left unrun.** Item B (cf5d0e1) ran controls, layers
  and list, and its gate passed; list-options, which also points at a tick box (on a cover), was
  not run, and failed from then on: the unticked tick, no longer `display: none` but unseen in
  the box's middle, was what `elementFromPoint` found, an SVG whose `className` is no string.
  Found by item C's run, the check fixed to ask for the box holding the point. The gate does not
  find it: it asks whether faults are caught, not whether the suites pass clean. Kept: the suites
  a change touches are found by searching the tests for its classes (`grep -l` over
  `*.test.mjs`), not remembered. And the same day: three suites started at once with 1.78 GB
  free, against § Now's 2.5 GB; configurator failed twice on the notice stage, then passed alone
  (227). The free memory is read before suites are started together, not only before the gate.

- **2026-11-24 — A fault written twice wrong, for the cascade.** Item B's gate (34 ran, 33
  caught, 1 missed) missed *tick replayed when drawn*: the fault wrapped the unticked rule
  (`opacity: 0; scale: 0.6`) in `@starting-style`, so every unticked box showed its tick (other
  checks failed) while a box drawn ticked still stood at 1, its own check rightly passing. Its
  first rewrite added a `@starting-style` for the ticked state, but before the ticked rule, of
  the same specificity: in the starting style the later rule won, nothing replayed, missed again
  (1 ran, 0 caught, 1 missed). Placed after the ticked rule, it was caught (1 ran, 1 caught, 0
  missed). Kept: a fault in `@starting-style` comes after the rule it starts, as rules of the
  same weight are ordered there too; and a fault planted alone (`faults.mjs "<name>"`, about a
  minute) before the gate is run again, so a fault's own mistake costs a minute, not a gate.

- **2026-11-24 — A slide read two frames in had not moved.** The marker's check read the block
  two frames after a press, its ease slowed to 2 s, to find it between where it stood and where
  it goes; it passed until the press came with the pointer already resting, then read the block
  still at its start (`[0,0]`): the house curve starts slowly, and two frames of 2 s moved it
  under a pixel. Now it waits with `until()` for the block to have left (over 1 px), still well
  inside the 2 s. Proposed: a read of an ease in progress waits for it to have begun, never a
  count of frames; worth looking for the same in the other slowed reads.
  The same session, a `cat >` with no input before a script hung the shell for two minutes:
  a script is a file the editor writes (house-style's rule), never a heredoc after another command.

- **2026-11-24 — A watch ending on *as they should be* ended on the gate's header.** Item A's
  gate (34 faults) was watched by a loop ending on the first line holding *as they should be*,
  the watch 11-22's lesson proposed; `--changed` prints, before any fault runs, *the last whole
  run: …; 1 not as they should be*, and the watch ended there with the run going on. Seen at
  once from the log (no closing count, the process alive) and re-armed on faults.mjs's closing
  line alone (a count of endings, then *; all as they should be* or *; n not as they should
  be*, the header line left out). Proposed: `faults-detached.mjs` prints the watch to use, a
  loop on that closing line or the process's end, so no session writes its own.

- **2026-11-24 — A whole run of five hours started on § Now's word, one the night before.**
  § Now's step for H6 said *the tag and the whole run*, written as H5's was done, and the
  session, given the owner's *"looks good"* on D6, started `--whole tag` (1190 faults, about
  5 h 20 min) without asking, though H5's whole run had ended that morning and the gates had
  run every fault D3–D6 bore on. The owner stopped it (33 ran, 33 caught, 0 missed): *"we
  ain't running a full run again … we literally just did that"*; H6 was tagged on its gates.
  Kept: a whole run is put to the owner with its hours and when the last one ran, never
  started on a plan's word alone; a tag rests on its gates when a whole run ran since the
  last tag's kit, unless the owner asks for one.

- **2026-11-24 — A covers drag picked two covers of three, once, beside a plant it could not
  reach.** In D6's 31 new or moved faults (31 ran, 31 caught, 0 missed, 843 s, 1 at once at
  1.2–2 GB free), *bar field Esc leaves the field* (Esc's `stopPropagation` taken away) was
  caught with *covers: a drag along a line of covers picks the run (s1,s12)* failed before it;
  nothing presses Esc before that check, and it passed its clean pass and the other list runs
  that went past it. The drag picks by the keys' range, so a lost middle move would not show;
  two of three says the end landed on another cover, as if the covers moved under the drag.
  Not chased: seen once. Kept: if it fails again, the check waits for the covers' boxes to stand
  still (`settled` after `value = []`, asked twice) before the drag, and the second failure is
  written here.

- **2026-11-24 — A plant that made two lines disagree hung the page, and read as "did not run".**
  D3 added a line taking the facets' ✓ room away where the menu is not *several*; the old fault
  *one keeps a tick room* draws it there. Planted together, one line drew it and the next sync
  (a MutationObserver over the menu) took it away, without end: the page never loaded, and the
  gate said *did not run* (44 ran, 43 caught, 0 missed, 1 did not run). Kept: what is drawn and
  what is taken away read one count (`icons`), and each plant changes that count or one side's
  test in a way the other side agrees with, so a fault ends at its check (3 ran, 3 caught, 0
  missed). A fault that edits a line other lines answer is planted with them in mind.

- **2026-11-23 — A gate stopped in its first second, and its watch waited 30 minutes.** The
  gate for (1)–(3) ended at `--planted`: (2)'s new `.hk-sub-rows` hide line holds *second rank
  shown*'s text a second time (fixed: its text now starts at the `:is(`). The session's Monitor
  looked only for the run's closing count, so it said nothing until it expired. Kept: a watch of a
  detached run also ends on the run's process gone and on `nothing run`, and `faults.mjs --planted`
  (2 s) is run before a gate is started, not left to the gate.

- **2026-11-23 — Three decisions sat unbuilt in § Now for a day, read as done.** The walk-through's
  (1)–(3) were written *Decided* at its start (de4bdad, e2204b2), beside items that were built
  each in its own commit; the plan to build them together at the end was one clause in a growing
  paragraph, and three handovers carried *Decided* without saying *not built*. Found only when
  the walk-through ended and the commits were asked (`git log` for a commit of each). Kept: a
  decision waiting to be built is written *decided, not built yet* in § Now, and a session that
  closes a run of items asks the log for each decision's build commit before naming the next step.

- **2026-11-23 — The gate's log was held open by watchers no session still had.** After 19b's
  gate, `rm faults-run.txt` failed with *Device or resource busy*: TaskStop had ended the
  session's Monitor but left its `tail -F faults-run.txt` running, and another `tail -F` of the
  same file had run since 09:23, from an earlier session's watch. Both ended by `Stop-Process`,
  the file went. This may be what the entry below (*could not be deleted*) met too, under the
  classifier's refusals. Kept: after a watch of the log, the session looks for a `tail` still
  naming it (`Win32_Process` by command line) and ends it before deleting; proposed, the owner's
  to decide, that `faults-detached.mjs` say so when the log is busy, naming the process.

- **2026-11-23 — A plan's reading of a selector was taken on trust, and the gate showed it.**
  § Now's step for 19a said the opener rule (`> .hk-icon:last-child`) would not reach a ⌄ put
  before the words, so the facts needed a rule of their own; the session wrote one and its fault
  (*facts opener's ⌄ unsized*), and the gate missed it (18 ran, 17 caught, 1 missed):
  `:last-child` counts elements only, and the ⌄ is the button's one element. The rule was
  dropped, its comment says why, and the fault now plants the old order itself (`row-reverse`).
  Kept: a claim about what a selector reaches, in a plan or a comment, is asked of the page
  (`matches`) before a rule is written on it.

- **2026-11-23 — A check pressed a point a layer covered, and passed for the wrong reason.** 13b's
  check of a press outside a menu and the panel beneath it pressed the panel's button where the
  status menu stood over it: the press picked *Ready*, the menu closed, the panel stayed, and the
  check passed with or without the rule it was for. The gate showed it (5 ran, 4 caught, 1
  missed). The check now opens both below the button and asks `elementFromPoint` that the point
  is the button before it presses. Kept: a press at a point, made while a layer is open, is first
  checked to land on what it is aimed at.

- **2026-11-23 — The gate's log could not be deleted by the session.** After 13a's gate, the
  session's `rm faults-run.txt` (Bash, then PowerShell) was refused three times by auto mode's
  classifier as destructive, and `faults-detached.mjs` starts nothing while the file is there, so
  13d's gate waited for the owner's `! rm`. Proposed, the owner's to decide: `faults-detached.mjs`
  itself removes a log whose closing line (`… at once)`) is there and was read, or a permission
  rule for that one command in `.claude/settings.json`. The same session restored four files it
  had set aside by `cp` from the scratchpad onto tracked files, to commit 13a without 13d: the
  files were its own, made by the editor, but it is the shell writing into the tree the entry
  below would refuse; `git stash` of the other change, or the editor, was the way. (13b: a
  `git stash pop` under the system's `core.autocrlf=true` wrote `layers.js` back with CRLF, the
  others LF, and neither `checkout` nor `checkout-index -f` with autocrlf off rewrote it; harmless,
  as the commit stores LF and the faults plant single lines, but the stash is not quite neutral.)

- **2026-11-23 — A whole file rewritten through a heredoc, a fourth time against the rule.** Item
  13a's session wrote `kit/web/choosing.js` anew by `cat > … <<'EOF'` and a `mv`, then turned to
  the editor for every other file. Nothing slipped this time (no `\` or `$` in it, its endings LF
  as the others), but the entries of 11-14 (twice) and 11-21 found the same, and their words did not
  hold: the 11-20 entry says why, a rule held only in words slips. Proposed, the owner's to decide:
  a `PreToolUse` hook on Bash in house-style that refuses a command writing into the working tree
  (`> path` or `>> path` into it, `sed -i`, `tee`, a `mv` or `cp` onto a tracked file), saying
  *the editor tools*, with its faults in `tests/house-hooks-faults.sh`; the scratchpad stays free.

- **2026-11-22 — A link for the owner's look was given unopened, and showed nothing.** The
  walk-through's item 2 gave `kit.html#list?sub-rows=on&w=400`; *Rows that open* needs tick boxes
  off (`needs` in `options.js`), so the switch stood on and drew nothing, and the owner found no
  sub-rows. The 11-07 entry says to send a link set to the case; it did not say to open it first.
  So a link for the owner is opened by the session before it is sent (`checks/browser.mjs`, the
  configurator's stage being `.kc-stage iframe`), the case read there, and the link carries every
  option its `needs` asks. Proposed: the configurator, given an address whose option a `needs`
  rules out, says so on the page.

- **2026-11-22 — A part built beside its placeholder left two parts of one id.** Item 15 added
  *Upright tabs* (`tabs`, built) to `options.js` and left the agreed `{ id: 'tabs', name: 'Tabs' }`
  it replaced, 18 lines below. `partOf` finds the first, so every suite passed and its first gate
  had started; the catalogue would have listed both. Seen by the next session reading the parts'
  list for item 16; the gate was stopped 4 minutes in. Fixed: the placeholder gone, and the
  catalogue checks every part's id and name its own (*ids:*), planted twice (2 ran, 2 caught, 0
  missed). Building an agreed part replaces its entry, not adds one; the check now says so. The
  gate then missed *tab underlined*: `.hk-tab`'s `text-decoration: none` under the kit's own `a {
  text-decoration: none }` (line 102), the 11-21 entry's case again; the line and its fault went,
  three tab faults and *See all*'s re-anchored (the tab's line had become the start of See all's).
  `.hk-place` (item 1) holds the same line, its fault none; left for the owner.

- **2026-11-22 — The rail's places underlined under the pointer, and no check looked.** Item
  15's tab, a link like the rail's place, underlined under the pointer: the kit's `a:hover`
  (0,1,1) outweighs `.hk-place`'s `text-decoration: none` (0,1,0), and the place's hover rule set
  only a ground and a colour. The rail's checks read the hover's shade, never the line, so it has
  stood since item 1; the tab's check read it the first time it ran. Fixed for both in the shared
  hover rule, planted (*tab underlined under the pointer*). Proposed: every check of a link drawn
  as something else (a place, a tab, a tag, a chip that goes) reads its line under the pointer,
  as the tags' already does.

- **2026-11-22 — The watch's lesson, a third time.** Item 15's gate was again first watched by
  `tail -F`, the session having read *Open* only after starting it; the Monitor was stopped and
  its `tail.exe` ended within minutes, and a loop ending on the run's last line or its process
  gone took its place. The proposal below (the rule in `CLAUDE.md` naming the watch) stands, and
  is now three times due.

- **2026-11-22 — A fixed width in one fixture card moved another suite's check.** Item 13's
  *A long text, folded* card set its two `hk-more` to 480 wide, to fix their line counts. The card
  stands in `.kp-lists`, one grid column sized to its widest card's min-content (each card capped
  at 420), so the library beside it grew to 420 at a 440 window and the list suite's *columns: at
  420* found it in *floor*, not *squeezed*, twice. It read as the list's own change until the new
  cards were looked at for width. Fixed by letting the texts fill the card. Proposed: a card added
  to a section a suite measures takes its width from the card, never a fixed one past it, and the
  fixture's head says so beside `.kp-lists`. The gate then missed *title unbalanced*: the title
  chosen to show balance split 1.05 at its box with balance or without, so the check could not
  tell them apart; it was written against `max-width: 420`, which the card's 386 overrides. A
  sample text for a check is measured both ways, the fault's and the rule's, at the width it gets.

- **2026-11-22 — The theme table had lagged two tokens, and nothing said so.** Regenerated for
  `--score` (H5, item 13), `kit/theme-table.json` also gained `--art-dim` and `--art-fade`, which
  `paletteOf` has derived since the cards' art: `theme.test.mjs` checks only the keys a row holds,
  so a token added to `theme.js` without the table is held by nothing, on the web or (once it
  exists) on Android. Kept, as the table is meant to hold every token. Proposed: the theme suite
  checks that each row's keys are `paletteOf`'s, so a lagging table fails.

- **2026-11-22 — The lesson below was repeated the same day.** Item 13's gate was first watched
  by `tail -F faults-run.txt` again, by a session that had not read *Open* before starting a run;
  stopped within a minute, its `tail.exe` ended by hand, and the watch made a loop ending on the
  run's last line. Proposed: `CLAUDE.md`'s fault-run rule names the watch (a loop ending on *as
  they should be*), as it names `Start-Process`, so it is read where the run is started.

- **2026-11-22 — A probe that skips what it cannot read hides it.** To weigh check 10's gap, a
  scratch probe asked Chrome what each kit.css selector reaches. It took the selectors as the
  catalogue reads them, its strings removed (`[aria-checked=]`), and its `try { … } catch {
  return; }` quietly dropped every one Chrome could not parse, so no rule with an attribute value
  was ever asked. It reported a clean count all the same. The suite built from it reads kit.css
  with its strings kept and fails on any selector left unread. Proposed: a probe counts what it
  skips and says so on its report line, as a check would.

- **2026-11-22 — A Monitor stopped on Windows leaves its `tail` running.** The slider batch's
  gate, watched by `tail -F faults-run.txt | grep`, ended and the Monitor was stopped, yet
  `faults-run.txt` could not be deleted ("Device or resource busy"): its `tail.exe` lived on,
  with three more on the same file from earlier sessions, and about thirty on old scratchpad logs
  (`Get-CimInstance Win32_Process -Filter "Name='tail.exe'"`). The four on the file were ended by
  hand. Proposed: a watch that ends on its own (an `until` loop on the run's last line, which
  `faults-detached.mjs` already writes) in place of `tail -F`, and the old ones ended once, by
  the owner's word (they hold only logs).

- **2026-11-22 — `restyles.mjs` shows no filter set, and a value can differ with no figure
  moved.** Its pages open every filter unset, so the filter's chosen look and its hidden ⌄ would
  have passed whatever the batch did to them. The chip batch measured them with a scratch script
  (the fixture's two filters and the list stage's three set, transitions stopped), before and
  after: one difference, the lone chip's `justify-content` flex-start → normal, which a flex box
  lays out the same (the list-options suite's words check holds it). Proposed: `restyles.mjs`
  opens one stage with filters set, so the next batch over a state needs no scratch script.

- **2026-11-22 — A restyle moved into an option keeps its weight and its place among the part's
  own states.** The cover's tick box rules (`.hk-cover > .hk-check`, 0,2,0 and 0,3,0) stood after
  the box's own hover and ticked rules of the same weight; moved first to just after the box's base
  rule, a ticked cover box would have turned ink under the pointer, and the chip's ticked box the
  other way round. `restyles.mjs` reads no pointer, so it would have shown 0 differ. For each
  moved rule: its specificity before and after, and which of the part's own rules of equal weight
  it stood before or after; the option goes where that order holds. A colour read just after a
  tick waits for the easing (`eased()`), as hk-picks eases a box's ground.

- **2026-11-22 — A picture opened and a question asked in the same breath is a question asked
  unseen.** For the head row's search at 36 or 32 the session opened its picture and at once put
  the choice in a dialog; the owner answered *"didn't we decide that you'd show me both versions
  first"*: the dialog stood in front of the picture. Where the owner's word waits on seeing
  something, open it, say in a line what it shows and where, and end the turn there; the question
  comes in the owner's next turn, or in words they answer when they have looked.

- **2026-11-21 — A fault named a check renamed under it, and `--planted` passed it.** *a pattern
  called a part* named `patterns: the eight`; 80e8563 (H5 item 8) renamed the check *the nine*
  and left the fault, so it could only end *not caught*, yet every `--planted` since said it would
  be planted. `checkAt` (`trace.mjs`) lets a string that begins with a `${…}` match any words, and
  the catalogue suite has such strings: `checkAt` finds *zz nothing like it* there once. Fixed in
  2a's move (*the seven*). For the owner: whether `--planted` should count only a literal match of
  the check's first words where one exists (proposed), so a renamed check shows as not planted.
  Again the same day, in 2b's re-home: *search popup empty list shown* was retargeted to
  `shell stage, search, what it finds:`, a name no check has; configurator's `` `${id}: …` ``
  matched it, `--planted` passed it, and only the gate's run said *not planted* (53 ran, 52
  caught, 0 missed, 1 not planted). A second slip in a day weighs for the proposal.

- **2026-11-21 — Two lessons already here slipped again in H5 item 12.** Its first gate stopped
  at once, 0 of 29 run: *progress option dead* planted text that `recipes/button.js` no longer
  held, the line having grown the new *fill* option; `--planted` after editing a file that faults
  plant in would have said so (2026-11-19). The second, 30 ran, 29 caught, 1 missed: *button not
  its column's width* removed `.hk-button.hk-fill`'s width where a flex column stretched the button
  to 260 anyway, the detail screen's first column and the button stage's alike (2026-11-20, a check
  is measured where its rule alone holds the figure). The stage's column now starts what it holds
  (`align-items: start`) and a check there reads the width; the fault, run again, caught. Before
  writing a fault for a width, ask what else in that place already gives it.

- **2026-11-21 — A check that passes on a measure can pass on a stale one.** H5 item 11's gate
  missed `continue unmeasured at first`: the shelf's check (*one width past 144*) found 150 on
  the list, though measured again the three cards drawn needed 135. The 150 was the first
  measure, taken as the cards were written, before the row hid those past its line; any later
  one counted the drawn alone, so the width hung on which ran last, and a card coming into a
  wider line could be cut. The check read what was written, not what a measure now would give.
  Where a check reads a value a script writes, measure it again in the page as well
  (`fitContinue` called there) and compare; a miss on a line meant for a later moment is worth
  following past its own check.

- **2026-11-21 — A fault planted where nothing would show is a line with no effect, or a check
  from the wrong place.** H5 item 10's gate missed 3 of 49, none a fault the owner could see.
  Two were planted in lines another already did: `kit.css`'s new `.hk-menu > [hidden] { display:
  none }` under the kit's own `[hidden] { display: none !important }` (line 89), so it was
  deleted; and `layers.js` removing the cover's + after a pick while `kit.css` drew it only with
  no value, so two conditions said one thing and the script's alone now decides. The third was
  read from where both endings look alike: a letter pressed on *Reading* finds *Reading* again, or
  a hidden item whose `focus()` does nothing, and focus stays either way; pressed from *Dropped*
  the two differ. Before a new rule or line gets its fault, grep for what already does its work,
  and plant the fault in the head first: from where it is read, does the wrong ending look different?

- **2026-11-21 — An edit made through a script slipped where the editor would not have.** A
  session changed `faults.mjs` and `tests/faults-tool-faults.sh` by a Python heredoc, its every
  replacement asserted once, against `CLAUDE.md`'s *edits are made with the editor tools*. The
  heredoc turned a `'\\n'` in the new text into a line break inside a JavaScript string, and the
  file no longer parsed; the proof run after it showed it at once, and the editor mended it. The
  rule holds for this reason: what an edit puts in passes through no shell's or language's quoting.

- **2026-11-20 — A rule the owner gives is written down where it is given, and a rule held only
  in words slips.** The owner took a fault run's count at its start as a standing rule; no file
  held it, so a session started the gate saying only "the gate is running" (19 faults, about 20
  minutes). The rule went into `CLAUDE.md` with a rule of thumb for the time. The same day a
  whole run was started against a rule written down (the entry below): the rules that hold are
  those a hook or a tool enforces. On the owner's word they are now so held: a Stop hook
  (`.claude/hooks/fault-run.mjs`) and house-style's commit-msg ask for the numbers, and
  `faults.mjs` runs every fault only with `--whole tag|harness|major`, each checked. Replayed
  over the last 300 messages, the commit-msg check would have refused 23, every one an "all
  caught", "every fault caught" or a count with no missed.

- **2026-11-20 — A tool's advice is weighed against what the owner decided.** The gate printed
  "no whole run on this device yet: start one", and a session started one after a change that
  touched no harness, the owner having decided that day (d9203b1) that a whole run comes only for
  a tag, a harness line in no function or a Chrome or Node major. § Now's "item 4's whole run
  died" was read as a run still owed, though 82546cd had closed it with its traced faults. So
  before a long run, the session looks up the rule that sends it, not only the tool's line.

- **2026-11-20 — A check is measured where its rule is the only thing holding the figure.** The
  list in a layer's rows are 64 by a rule of their own, and its check measured a row with a
  cover, which the list's row rule already holds at 64: removing the layer's rule, the gate's
  fault was missed. Hiding the cover (`display: none`) missed it again, since `:has()` still
  finds a hidden element; only a row with no picture in it shows the layer's rule. So a check
  of a figure set in two places is measured where the one under test is alone, and the thing
  taken away to get there is removed from the page, not hidden.

- **2026-11-20 — A rule that sends a whole kind of change to the longest run is measured
  first.** The gate's rule (2026-11-15) sent every harness change to a whole run, because one
  "can leave any fault uncaught". Item 4 then changed eight lines of the alignment audit, and 831
  faults ran for hours, until the disk filled at 616. Followed from each check back to the page's
  last load, that change bears on 96 of 842 faults. Of the 17 harness commits, only those to the
  waits, Chrome or the server reach nearly every fault (`kit/measure/harness-trace.mjs`). So a
  rule that takes all of something for safety comes with the measure of what it costs. Then the
  kind of change it takes all for is narrowed to the cases where all is the answer.

- **2026-11-20 — A measured app's figures bring its own drift into the kit.** H5 measured
  Manhwara and gave each thing it found "the kit part it would join", one at a time. Its bell list
  (72 high, cover 40 × 56) and its search results (64 / 76, cover 36 × 50) were two builds of one
  kind of thing, a list of series in a layer. The concept even said so ("as the suggestions'"),
  and still kept both sets of figures and gave each its own classes (`hk-bell-*`, `hk-found-*`).
  The kit's founding rule is that a list of things is one part. The first answer to the owner's
  question (80fb2ce) repeated the mistake one level up: it proposed a "layer's rows" part beside
  the list. So before an item is built, each of its pieces is put in one of three places: a part
  used as it is, a part gaining an option or kind, or a new part named for what it is, never for
  the app's screen. A figure that differs from the existing part's for the same kind of thing is
  named, then either becomes the part's for all or gives way.

- **2026-11-20 — A distance between two boxes is read from their edges as drawn.** Item 5 of H5
  was handed over at 209 of 210: the bell's list measured 7 below the bell, not 6. Nothing was
  wrong. The top bar is 60 high with a hairline under it, so its 36 px bell stands at y 11.5;
  Chrome paints it on the pixel that rounds to, and the list lands 6 under that. The check took
  the bell's unrounded bottom, so it read 6.5 and rounded it to 7. A check of a gap now rounds
  each edge first and then subtracts. A one-pixel miss beside a half-centred box is looked at
  that way before anything is moved.

- **2026-11-19 — Faults are checked by `--planted` as they are written, not first at the gate.**
  Item 3 of H5 was handed over with 16 new faults that had never been through `--planted`. The
  next session ran the suites (a minute) and then the gate, which stopped on 3 stale faults out of
  782 and ran nothing. Two of the new texts spanned lines. The third was item 2's *search key sign
  22*: its line now stood twice in `kit.css`, because the ↵ sign had copied the key sign's whole
  rule. `--planted` takes seconds, so it runs as soon as a fault is written and again before a
  handover. A fault whose text is "in the file 2 times" first asks whether the CSS was copied.
  Here the ↵ was a key sign, so it now shares the key sign's rule, and the text is unique again.

- **2026-11-19 — A review is weighed from all its notes, not only from those given a number.**
  The chikari survey numbered its first-pass findings (K1, S6, A9…). The second pass, in depth,
  wrote its findings as prose under eight headings, and only some got a number. The weighing
  page went through the numbered ones, so the motion (pills that slide, dialogs that rise) and
  the library's extra filters dropped out without anyone deciding so. The owner asked about them
  by example. Looking again also showed a note to be wrong: the reader's pills were written down
  as fading only, because the buttons were read and not their row's `::before`, where the
  sliding marker is. So every observation gets a number or is struck as not taken, and the
  weighing counts both. And motion is read from the whole element, its pseudo-elements and
  parent included, not from the control alone.

- **2026-11-19 — A step written in § Now is checked against the standing rules before it is
  followed.** § Now said to make the chikari weighing "a page for the owner (an Artifact)". The
  session followed that line and published the page to claude.ai. Rule 4 of `templates/CLAUDE.md`
  says a page for the owner is a plain HTML file in the repository, never a page on a hosting
  service, a Claude artifact included. The harness's Artifact tool also urges publishing finished
  work. The owner caught it; the published copy was deleted, and the link was taken out of
  `STATUS.md` and the findings. So a word in § Now, or a tool's own advice, never outranks a
  numbered rule, and § Now never names a form of output that the rules forbid.

- **2026-11-18 — A check of what is done step by step until enough asks that it stopped there.**
  The top bar takes its ways to give way one at a time until it fits. Its check at 600 asked that
  the bar fits and that the ways taken come first in the order. A fault that took every way at
  every width passed that check, since every way taken also fits. The gate missed it, and it cost
  a mended check, a rerun and one more fault run. The check now also asks that the ways were
  needed: with the order cut before the last one, the bar does not fit. Testing that, a resize of
  1 px there and back fell between two frames, so the bar's ResizeObserver never saw it. The test
  calls `fitTopBar` itself instead, as an app does. So a result reached in steps is checked for
  the step before it not being enough, and a state is set through the call an app makes, not
  through a change the page might never see.

- **2026-11-18 — What follows a commit is chained to it on the heredoc's own line.** H4's tag
  was written on the line after a `git commit -F - <<'EOF' … EOF`, so it stood alone: the
  pre-commit hook refused the commit (§ Now over its 80 lines), and the tag was made and pushed
  all the same, on 021c31a rather than on the commit with its *Changes*. Moving a pushed tag
  takes a force push, the owner's to allow. A step that needs the commit goes on the heredoc's
  opening line, `git commit -q -F - <<'EOF' && git tag … && git push …`, and § Now's length is
  looked at before a commit that grows it.

- **2026-11-15 — A run of hours starts outside Claude Code.** H4's whole run, started as a
  background command at 0.7 GB free memory, was stopped by Claude Code after 97 of 695 faults:
  it reaps its background commands when the system runs short of memory while the session is
  idle, whatever their own use. The 598 left were started through WMI (`Win32_Process.Create`,
  its parent `WmiPrvSE`), which Claude Code does not track, by a runner that gives
  `faults.mjs` the names not yet run. So a whole run, or anything of hours, is started that way
  from the first, or by the owner in a terminal of their own; a run that cannot finish in the
  session's process tree costs the hours it ran.

- **2026-11-15 — A fault that swaps one token for another first checks they differ.** H4 item
  13's fault set the place picker's hover from `--hover` to `--hairline`, Manhwara's; both are
  `rgb(var(--ink) / 0.07)` in `kit.css`, so nothing changed and the gate called it missed. It cost
  one gate's report and a rerun. A fault naming another token is checked against both values in
  `:root` before it is planted; where they agree, the fault removes the rule instead.

- **2026-11-15 — A figure says what it is of, and a session reads a rule's source before
  explaining it.** § Now said *"under 2.5 GB free a fault run goes 1 at once"*, not of what. A
  session saw 46 GB free on the disk, dropped the `--at-once 1` the handover had written, ran two
  gates 4 at once with about 1 GB of free memory, and told the owner the disk had let it. The
  figure was memory (2026-11-12 below); the 4 was `atOnceOf`'s default, half the cores. It then
  corrected the disk to the disk again before the owner pointed at memory. Both gates caught
  every fault, which shows nothing about the risk. So a figure in STATUS names its unit's thing
  (memory, disk), and a step a handover wrote is not dropped on a reason not traced to its source.

- **2026-11-15 — A gate before every commit reruns what the change can break where it is; the
  rest goes to a run that holds up nothing.** Before each kit commit, `faults.mjs --changed`
  reran every fault of a suite whose test file, page or harness had changed: 269 faults for
  422270a, about 70 minutes one at a time, and nine tenths of the time over the kit's history.
  The gate the owner agreed reruns the new or edited faults, those planted in a changed file (in a
  kit file, only in the changed rule or function), and `--planted`; a suite's other faults wait
  for the whole run at each batch, and a harness change, which can leave any of them uncaught,
  says that run is due, started detached. Replayed over 96 kit commits
  (`kit/measure/fault-selection.mjs`, ways `simpleBlock` and `gate`): median 9.6 → 0.8 minutes a
  commit, 1208 → 130 in all; 399 with the whole runs the harness changes would have started.

- **2026-11-15 — A device is told by what cannot move to another.** The older device was "the
  one with `C:\Coding\Specs`" until Specs was cloned on the newer too, and a session then could
  not say where it ran. A folder, a clone or a setting can appear on any device; a device's name
  may not be written down. What stays is the device's own past: transcripts never leave it, so
  the date of its first house-style session tells the two apart for good.

- **2026-11-15 — A rule goes with what it answered.** `button.hk-cover-title { display: grid;
  align-content: start; }` was there because a button centres what it holds, inside the 2.6em
  room that `min-height` kept. c850c86 removed that room but kept the rule. Measured with the rule
  and without it, a button title, short or long, at 1400 and at 420, has the same box, words and
  clamp. The only sign was its fault, which went *missed*. A change that removes a rule's cause
  looks for the rules written in answer to it. A fault that newly goes missed is the first place
  to look.

- **2026-11-14 — What the rules measure is all they hold; the owner's eye found two things
  nothing measured.** A grey button on the amber state line passed every check while standing
  darker than the line at 1.04:1: contrast is enforced for text and outlines, not for a filled
  control's ground against the ground under it. Now checked for the state line (the same way and
  as far as a button from the page); other tinted grounds are not yet. The list's Status and
  Updated columns were 35 and 14 wider than anything they hold, from widths picked before the
  rows were written. Narrowing them moved every narrowing stage, and seven checks over fixed
  window widths failed: they had reached the *gap* stage by luck, and now rest on widths found by
  measuring (`faults.mjs` names the two widths as faults). A third session in a row edited test
  files from inline `sed` and Python before turning to the editor tools: the rule holds only when
  the first edit of a session is made with them.

- **2026-11-14 — A rule written in a comment and a lesson is still undone by the next change; the
  check that guards it is what holds.** Change (b) (the state line as wide as what it holds)
  took `width: 0` off the state line's words, though the comment above them said why it was
  there and the lesson below says it again: their length then widened the grid, past the card,
  and the library's column checks failed with it. Only the suite caught it. A text both as wide
  as its words and never widening its column needs words that may wrap: one line shown
  (`-webkit-line-clamp: 1`), `overflow-wrap: anywhere`, so its min-content is a letter. Where
  that cut is measured, it is the hidden lines (`scrollHeight`), not the width. The session
  that found it edited two test files from an inline `node -e` script, against the rule
  again: what an edit is, the editor tools do.

- **2026-11-14 — What the owner is asked to see names the options that show it, and the stage
  is the app's window.** At H3's step 5 the owner found no status picker on the list's page: it,
  the bar's menu and field, the cover's sign and the state line are all off by default, and the
  list given named them only in a column beside each part. A list to check says first, for each
  part, what to turn on. The same look found the selection bar at the list's foot, not the
  window's: `kit.html` grew its stage to what it holds, so a part fixed to a window's foot stood
  where the stage ended, below the fold. The kit was right; the catalogue showed it wrong, and
  part-by-part checks could not see that. The stage is now never taller than the window's room,
  what it holds scrolling inside it.

- **2026-11-14 — New checks in a long suite go in a block of their own, and the editor tools
  edit.** Item 8's checks, added at the top level of `list.test.mjs` (900 lines), clashed twice
  with names declared hundreds of lines above (`muted`, `paused`); wrapped in `{ … }` they share
  the suite's helpers and declare what they like. The same session edited `options.js` from an
  inline Python script, against the rule (*How the work is done here*): one escape was lost and
  the file stopped parsing, caught only by importing it. And a line of nowrap words in a grid
  widened its column past its card: a text cut short takes `width: 0` with its `flex: 1`, or
  its min-content length still counts.

- **2026-11-13 — A check reached only through an earlier one is joined to it, or it is never seen
  to fail.** The status picker's keys were three checks in a row (Enter opens on the current
  status, ↓ and Enter pick, Esc changes nothing): every fault that broke the second or third broke
  the first, and a fault run ends at the first check that fails, so the later two could not be
  seen failing on a fault of their own. They are one check now, which a late value (the menu
  valued a task after it opens) fails. A microtask was planted first and missed: queued in a
  listener of a real click it runs before the next listener, so it delayed nothing; a planted
  fault is first a fault. So too *status option dead*, planted on the pills alone, missed: the
  option also widens the column and draws the menu, so the three now ask one `pickers(o)`, the
  place to plant it. In the same work an edit made by an inline script
  wrote `\'` as `'` into `options.js` and broke it; the house rule (edits by the editor tools) is
  what would have kept it out.

- **2026-11-13 — A check comparing two states reads them with nothing easing.** The
  configurator's *bar-menu=on changes what the stage shows* compares the stage read after a row is
  picked; with the option planted dead it still differed, first under load, then alone: the bar
  sliding in and the picked row's tint were read at two points of their eases (a tint's alpha
  0.00638 against 0.00657). Seen only because the fault was planted; the passing check would have
  passed on nothing. Its act now turns every ease on the stage off first.

- **2026-11-13 — A fault caught only while a read lands inside a time is slowed until it surely
  does.** Twice a planted *eased … read at rest alone* fault slipped through a run at 4 at once
  (a menu's 120 ms at H2, 8891cfe; the pills' 240 ms here, 807d6fb): the read at rest alone, the
  fault, came after the ease had ended, so the value it read was right. Caught alone each time, so
  rerunning would have hidden it, and 8891cfe's stricter read had not ended it (once the ease is
  over, any read passes). All six such faults' checks now read inside an ease of 2 s
  (`slowed()`, `waits.mjs`; 8894b79): 48 of 48 caught at 4 at once, for about 2 s a suite.

- **2026-11-13 — A rule made for a rare case is checked to leave the usual one as it was, before
  the session calls itself sure.** To stop whole fault runs dying on a Chrome stuck ending past its
  kill, the session proposed setting aside at once a process still listed after its kill failed;
  the owner let it go ahead *if sure*, and it said it was. The first whole run said in 42 of 80
  faults that something was set aside: Chromes ending the usual way fail their second kill too, so
  the next run started before their memory was given back, and Claude Code stopped the run with
  the device short of memory. The rule now acts only at the 60 s limit, where the run used to stop.
  Before a rule for the rare case is called sure, what it does to the common case is looked at,
  and the first run's counts are read for it.

- **2026-11-13 — A prototype is the house's, built on the kit, and a change goes into it
  first.** Each project made its own: Manhwara its interface itself on invented data, on a kit
  of its own, then 32 commits moving three screens onto the house kit (`house-kit`); Prospera a
  3,300-line page apart from its Compose app, a week outside git, and behind the app since a
  change real data forced was made in the app alone (28f8199); Vocara plain pages with its own
  `kit.css`; Sonora, Ventura and Novara none, though their documents say *in the prototype
  first*. The session proposed showing a moved screen before and after in place of drawing it;
  the owner answered that every screen changes on the kit and a prototype is there so changes
  are decided before they are built. **Lifted** into `templates/SPEC.md` *Interface*,
  `templates/DEVELOPMENT.md` *Checking the concept* and `interface/INTERFACE.md`; carried with
  the plan's carry (STATUS § Now).

- **2026-11-13 — A plan's figures and facts are checked before they are given, and the whole is
  weighed, not only the next step.** Asked how to go on, the session first explained the agreed
  plan's next step alone. Asked again, it called building the kit "weeks" unmeasured (its own
  history showed four days for most of it), said one project used the web kit (the needs list in
  STATUS named three) and proposed letting a project draw its own parts, which the lesson of the
  day before had turned down. The owner corrected each; the plan changed to the kit in batches
  for every existing project, each project moving onto it when the owner chooses. Before a plan
  goes to the owner, each figure and each claim about a project is looked up, and the plan is
  checked against its purpose as well as against the plan it extends.

- **2026-11-12 — A saving is measured in what it saves, on what existed then.** Asked when to
  run which faults, a first replay counted faults, with today's 322 against every old commit, and
  said a rule saved 17 minutes a kit commit. Timed by a whole run's log and counting only the
  faults each commit had, it saves about 5 (median 9.6 → 4.4 minutes), and the rule that looked
  best by count was the one resting on a guess (finding each check's line, which failed 240
  times). Counts stand in for time only where every item costs the same; a replay of history
  uses the history's own state.

- **2026-11-12 — A commit message goes to git from a file.** In Windows PowerShell 5.1 a
  message passed in a here-string to `git commit -F -` was split at its double quotes into
  pathspecs, and nothing was committed. Written to a file in the scratchpad and given as
  `git commit -F <file>`, it went through whole, and the hook's refusals (a trailer, a subject
  over 72) were mended in the file. For `templates/DEVELOPMENT.windows.md` at the next collection.

- **2026-11-12 — A shared part is built when a project's screen needs it, not ahead of every
  project.** The kit was planned in nine rounds from every project's needs before any project
  took it, its value arriving at the last. After a week Manhwara, the project the owner works on
  next, stood paused in its own concept round; the kit's code commits had fallen from 22 a day
  to one, 138 of 279 commits were STATUS or LESSONS alone, and checks and fault runs took 17 of
  69 session hours against the model's 13. Each step had been sound on its own; the owner had
  to ask whether the whole was. The session asked first proposed before reading Manhwara's own
  state, and let a screen draw a part of its own while a kit part was missing, which would have
  undone the kit's purpose (the 2026-11-10 lesson again): rule 14 already says the closest kit
  part. So a plan for shared work names when its first user gains from it, and a part is built
  at the first screen that needs it, designed for every project, by a rule saying when a project
  asks (STATUS § Next, *Built when a project needs it*).

- **2026-11-12 — Work on the tools is weighed against the work they serve, at every step.** A plan
  to speed up the kit's checks ran a day and a half with no change to the kit: each step had its
  proof, the proofs had faults planted in them, and those took runs measured for memory and time.
  Each step was sound on its own; the owner had to ask what the work was for. Its gain, measured
  at the end: every fault from 99 to 44 minutes, every suite from 7.5 minutes to 83 s, no session
  idle on a run, against 42 hours of which checks and faults were 15. So a plan for the tools
  says how many hours of the real work it saves and what it costs, a session checks both at each
  step and stops where the next step costs more than it saves, and a check of a tool is held to
  the risk that tool carries, not to the standard of the product.

- **2026-11-12 — A long run is started where the session's own tools cannot stop it.** Claude
  Code ends the background commands it started when the system's memory runs low, and a run of
  every suite was ended so, with no result. Started instead by a command that returns at once
  (PowerShell's `Start-Process`, output to a file) and watched from the file, the same runs went
  for 26, 42 and 13 minutes and none was stopped; but the owner closed programs during the first,
  free memory going from 2.5 to 3.3 GB, so whether the ending would have reached them is not
  shown. What is sure is that such a run is not one of the session's background commands. So a
  run longer than a few minutes is started apart from the session and read from its file, as
  `tools/faults-detached.mjs` already does for a fault run.

- **2026-11-12 — A tool's way out on an error is tried with its other work in flight.** The fault
  tool's proofs each ran one thing going wrong at a time. The first long run at 4 at once met an
  ended process that took more than the 3 s it was given, which stops the run by design; the
  stopping then cleared up under the three runs still going, ended them and deleted their
  folders, and they filled the output with failures of its own making. The limit had been set
  alone, and the stop had never been taken with runs at once. So what a tool does when it gives
  up is proved while its other runs are going, and a limit is set under the load it will meet.

- **2026-11-12 — A reading made faster sees what the slow one never met.** `faults.mjs` asked what
  a run had left by starting a PowerShell, 0.7 s each time, and its proof held that a suite thrown
  with its browser open leaves nothing. Asked of one kept open, in 45 ms, the same run left 11 or
  12 processes at 4 at once and none alone: Chrome was still closing, and the 0.7 s had hidden
  it. The comment *takes its server and Chrome with it (measured)* was true only of that delay.
  So when a measurement is made faster, what it held before is measured again under load, and a
  figure is written with the wait it was taken after. It held again the same day: a proof asked
  that a suite ended with all it started leaves nothing, which was so 10 times of 10 alone and
  not once of 6 at 4 at once; and the planted fault the plan named for it (the ending doing
  nothing) would have made the tool wait for ever, which no proof can call wrong, so the tool
  was first given an end to its wait (`tests/faults-tool-faults.sh`).

- **2026-11-11 — What a plan expects to gain is measured first where the measurement is one run.**
  The speed plan put most of the suites' sleeping in two shared helpers and expected fault runs
  5 to 8 times faster. Summed by call site (`tools/suite-sleep.sh`), the helpers held 28 %, 794
  single waits in the suites 39 %, and 20 % was a wait for a frame that 19 pages do not have,
  running out unseen at 4 s each since the commit that wrote it. So the step that says where the
  time is comes before the plan's figures, and a wait that can run out says so when it does.

- **2026-11-11 — Slow work is timed before its cause is named, and the timing itself is checked.**
  The owner found the kit's progress slow. The first reading of the transcripts blamed short
  sessions and the owner's many messages, and proposed longer sessions at more tokens. It had
  counted a background run's report as a message of the owner's (both arrive as user messages),
  so 5.5 hours of sessions sitting idle on fault runs stood as the owner's time. The owner said
  it felt like the checks and faults. Counted apart (`tools/session-time.mjs`), checks and
  faults were 15 of 42 hours, more than the model's own 10.6. Timing the suites
  (`tools/suite-sleep.sh`) then found 89 % of their length in fixed waits. So a complaint about
  speed gets every stretch of the time put in one bucket, the buckets summing to the whole, and
  the owner's own sense of where it goes is a reading to test first. And a wait written as a
  time is paid on every run and every planted fault after it.

- **2026-11-10 — A plan is checked against the source before it goes to the owner.** Round 4's
  first proposal was built from STATUS's list and `options.js` alone. It put the status picker on
  one screen (it stands on three), missed Manhwara's chapter stepper and Downloads' state line,
  and asked the owner four questions, three of which the code or an earlier decision answered.
  The owner sent it back. The second pass tied each item to the file that shows it, and found a
  model, or none, for each. Before a plan is proposed, every item in it names where it is seen,
  and only what nothing settles is asked.

- **2026-11-10 — A known fault carried forward is measured again before it is fixed.** STATUS
  said for two days that the wheel's replay *fails now and then on timing, one rest at 419 or 420*,
  and set fixing it before round 4. The rest was seen before b574f60 fixed the cause; 80 runs
  now, alone and four at once, all passed. What did fail, once each, were two other checks
  reading an animation a fixed time after the act. A fault's line in STATUS carries the commit
  it was last seen on, so a later fix is known to bear on it.

- **2026-11-09 — A check reads what its fault removes without throwing.** Of the seven faults of
  the reorder suite not caught, three were the check's own: it read something the fault takes away
  (`.hk-order-said`, made by the first thing said; `off.tip`; `.hk-order-room + *`), so the suite
  threw and the fault *did not run*. A chain into what the behaviour under test creates is written
  `?.`, so the check fails where it should. (Of the other four, two named a check that could not
  see them, and two planted in code that did nothing, which went.)

- **2026-11-09 — A threshold in words is read in the code it came from.** The concept's *the rest
  making way as it passes the middle of each* was built as middle against middle, a full row of
  travel; MacroManager's `rowdrag.py` says what it meant, *only moves after half a slot*. The check,
  written from how such a list feels, caught it. And a check that a release opens no menu could not
  fail while the pointer was let go off the handle, where no click lands. So a figure carried over
  in words is read at its source, and a check's last step puts the input where the fault would act.

- **2026-11-09 — "Everywhere" names what was measured.** Batch (4)'s concept said a faint row's 60 %
  clears 4.5:1 "everywhere", from the shipped themes and one pale one; the owner agreed it so. The
  kit's other floors hold over the colour cube, where 60 % reads 3.68. Reading the guard the concept
  leaned on found a second gap: `aria-disabled` on a row would have swallowed every click inside it.
  So a concept states the set its figure was taken over, and names the code its mechanism passes through.

- **2026-11-09 — A look is seen in the state nobody built it for.** Three defects stood behind 203
  planted faults, all passing, because every check held the state its part was built in: the dark
  theme, a tooltip over the page, a shade added after the contrast floors were written. Driving the
  real build once through each theme, with a real pointer, found them in one session; one of the
  three, dark words on dark art, showed only in a picture, no figure having been asked about it.
  So a new shade or layer is read against the floors already promised, and a review's *not checked*
  list is worked through by driving the build and looking, before the next batch starts.

- **2026-11-08 — Motion is checked by what happened, not where it is at a time.** `list`'s wheel
  checks read the box a fixed time after each turn. The replay failed one run in two or three in
  sessions 21–24, then passed 61 of 61 here, while *"it glides there"* failed once in 16 under
  load, read after its glide had ended. Neither said whether the code was wrong. Logging every
  frame and turn from inside the page found two real defects the checks had passed. A turn
  Chrome would not let be stopped still started a glide, so the box and the page moved
  together. A glide's first frame was timed before its turn and stepped back by under a pixel,
  which the box's rounding hid. The checks now record each glide's steps, its end and anything
  moving the box without one, and read them once it rests. Each is seen to fail on its fault.
  A check of an animation reads a record kept in the page; a wait only gives it time.
- **2026-11-08 — A part that takes two elements is checked in both.** The kit lets a cover's
  title be a link or a button (`:where(a, button).hk-cover-title`), and its recipe writes only
  `<a>` or `<span>`. A button centres what it holds: in Manhwara's covers, the library's and the
  search page's, a one-line title starts 8 px below a two-line one beside it, the 2.6em room
  kept by `min-height`. `align-content: start` does not move it, and `display: grid` moves it but
  loses the two-line clamp. Every check of the covers passed on markup no app with no address
  writes. Where the kit names alternatives for one place, a check stands each one up.
- **2026-11-08 — A check piped into `tail` gates nothing.** `faults.mjs --planted | tail -2 &&
  git commit` committed with a stale fault (045c8c5): the pipe's status is `tail`'s, always 0.
  The fault went stale in the commit before, which ran only the one fault it added, not
  `--planted`. A check that gates a step runs with `set -o pipefail` or unpiped; and a change
  that deletes CSS runs `--planted` before its commit, since other faults may quote what went.

- **2026-11-08 — A check is given room for the wrong answer.** Of the sort's 35 new faults, six
  ended wrong, and five of them were blind checks, not missing behaviour. The stage was as wide
  as the window, so a menu opening from the wrong anchor or edge had no room. `place()` pushed
  it back off the window's edge onto the group's end, and every placement check passed. A head
  row's last track was `auto`, as wide as the button, so `justify-self: end` gone changed
  nothing there. One fault deleted the `if` before an `else` and planted a syntax error. Room
  was made where each was measured: a window 600 wider than the list, a 160 px track. Each fault
  was then caught. A check of where something stands is measured where the wrong place would
  differ: its fallback, a stretch or a fitted track gives it no room to show. A fault that
  removes a line is read for what the remaining code then does.
- **2026-11-08 — A contrast floor is measured on the ground as painted.** The floors were moved
  from the background to its five surfaces, and the session that wrote it measured only those
  tokens. The kit's hover and picked shades are white at 7% and 12% over `--surface-high` (a
  menu: #3b3b3b, #454545), lighter than `--surface-variant` (#353535), and a set chip's hover is
  the accent at 24% over its ground. On them, after the change, a danger menu item under the
  pointer reads 4.18, a picked facet under the pointer 3.63 in Midnight Blue, a set chip under
  the pointer on `--surface` 3.96. A script reading `kit.css` for what colour of words stands on
  which shade over which surface found them in a minute. A floor is measured on every ground
  where the CSS puts words, see-through shades composed over what they lie on, not on the list of
  surface tokens.
- **2026-11-08 — A check of a press sees the state at the press.** `layers`' *the click that
  closed it pressed nothing beneath* failed now and then, under load and once one at a time.
  The test pressed a switch 1400 px from the sort menu; the browser tool's `click` scrolls its
  target into view first, the scroll moved the menu's button, and the menu went as `away`
  before the press. The press then met no layer at all: the check passed when the page had
  jumped back by then, and failed when it had not. It never tested what it named, and no fault
  planted its failure. It now presses the row's ⋮ beside the menu, in the window, after
  checking the menu is still open, and expects `leave: "outside"`; the fault *outside press
  goes through* is caught. A check that names what a press does reads the state just before
  the press, and has a fault of its own.
- **2026-11-08 — A fault goes stale with the line it plants in.** Run one at a time, 5 of the
  50 `layers` faults ended wrong. Four were *not planted*, because c67648e, 8ddc869 and
  48c90c6 rewrote their lines or check. One *did not run*: with the facet's `writeOwn` gone,
  the suite threw instead of failing a check. Re-aimed, all are caught. A commit that rewrites
  a line runs `faults.mjs --planted` (nothing run, under a second). It finds a fault whose
  text has gone, or whose check is not in its suite's source; given 2263caf's four, it named
  them. Then the commit runs the faults planted in that file, not only the ones it adds.

- **2026-11-07 — An exact next step reads one way.** § Now ended its step with "After it, or
  when the owner says, … *The configurator for its one user*", meant after the kit's copy (its
  commit said so); the next session read *it* as the whole step, rebuild and review, and started
  the rebuild first. The owner kept the rebuild for that session, the configurator for the next.
  An exact next step is an ordered list of what is done next, each item named, no pronoun
  pointing back across sentences; where the order is the owner's, it says so.
- **2026-11-07 — An edit script goes in a file, not a heredoc to the Bash tool.** A Python
  replacement script passed as a quoted heredoc through the Bash tool lost a backslash: `\\'`
  arrived as `\'`, so a pattern for `item\'s` in `options.js` matched nothing (the assertion
  caught it, nothing was written), and a replacement wrote a bare `'` into a JS string. Written
  to a file with the editor tool and run from there, the same text matched. A script whose text
  holds backslashes is written to a file first (the scratchpad), as
  `templates/DEVELOPMENT.windows.md` asks of scripts anyway.
- **2026-11-07 — A search field fires `change` of its own.** In a facet menu holding a search
  field, the browser's native `change`, fired when the field loses focus after typing, bubbled to
  the app's `change` listener on the menu, which took it for a pick, wrote the facets again and
  so removed the one that had just taken focus: ↓ left focus on the body. The menu now stops
  any `change` not its own (`stopImmediatePropagation`, as the app's listener is on the same
  element); a fault plants its absence. Any kit part that holds a field and says `change`
  needs the same.

- **2026-11-07 — Planted faults kept as a list and run by a tool.** The kit's checks grew past
  what planting by hand could keep up with (14 faults, then 66), so `kit/web/test/faults.mjs`
  holds them: each names its file, a one-line text found there exactly once, its replacement,
  the suite and the check that must fail. It plants in a scratch copy, never in the working
  files, so they stay usable meanwhile and runs at once cannot meet. A clean pass of each suite
  comes first and must find nothing. Each fault ends as *caught* (the check it names failed),
  *not caught* (only others did), *missed*, *did not run* (no closing summary line: thrown or
  timed out, never counted as caught) or *not planted* (its text not found exactly once). After
  every run it ends whatever names the scratch folder, since a suite killed on Windows leaves
  its server and Chrome running. It was proved first on faults whose ending is known
  (`--proof`). A fix reruns only its own faults by name, not the list (the owner's word: the
  whole run need not be redone for a simple fix). Measured on the way: a slow suite was timed
  by section before being split, and only its costly, independent sections went to a suite of
  their own (`configurator` 89 s to 71 s plus 28 s); a filter inside a suite whose page state
  carries from section to section would not have held. Runs at once gained up to 4 here (288 s
  against about 14 minutes) and lost at 6 and 8, each with one suite thrown under the load.
  The shared rule (*A new test is seen to fail*) says to plant a fault; this says how, once
  there are many. For the next collection to weigh for *Testing practice*.
- **2026-11-07 — A part that borrows a token for its value moves when the token's meaning
  does.** The section heading went from 16 to 18 (`--type-heading`, the Downloads review's point
  4). A card's title had taken the same token because Manhwara's cards are 16 too, not because a
  card title is a section heading, so it grew with it. The `list` suite caught it: it holds
  Manhwara's 16, measured in the app, not the token. A part takes a token for what the token
  means; a figure that only happens to equal one is written as the figure. And a check holds the
  figure measured, never the token, or a change like this passes unseen.
- **2026-11-07 — What the kit does for an app is said where the app learns the kit.** The
  Downloads rebuild checked `aria-disabled` in every click handler and asked the kit to stop a
  greyed action's click, which `controls.js` had done all along, said only in its own comment.
  The agent learns the kit from the catalogue and the configurator, as the rules tell it to. A
  behaviour that spares the app work goes into the part's `use` in the catalogue, the same
  as what the app must write. For `KIT.md`'s *How a part is built*.

- **2026-11-07 — A review page asks only what analysis cannot settle.** The Downloads review
  handed the owner five points, four labelled *Look*, though each could be settled by comparing
  and measuring: a column hidden while its title had twice its floor, a heading lined up with an
  invisible box, a type step of 1.14, live words greyed like the waiting ones. The owner sent it
  back: "answer the questions you are sure about yourself". This was the second time; the first
  was the library's. Rule 10 already says it (*a choice goes to the owner only where the owner
  can reliably tell the difference*), so the rule was broken, not missing. A review's *Look*
  label is not taste: for each difference, first ask which one is objectively better (alignment
  to something visible, contrast, the type scale's steps, what a hidden thing costs). Only what
  stays even after that goes to the owner, as variants. For the next collection, and for
  `KIT.md`'s review step.
- **2026-11-05 — The house kit.** Decided in the fifth collection (see *Decided*, *The house
  kit holds the interface as code*); built in kit sessions with the owner choosing as it goes:
  (1) the web kit, desktop form, taken out of Manhwara's kit — look, parts, navigation with its
  scroll restoring, the layer stack, the screen patterns — with `kit.html` and the house checks
  gathered from Manhwara's checks (`tools/checks/` since 2026-11-06); Manhwara adopts it at once; (2) the web kit's
  Android form and the Compose kit, taken out of Sonora's and Prospera's components, compared
  side by side; Sonora adopts it first. Left to session 1: one bundled font everywhere, or each
  platform's system font. Session 1 also teaches `check-shared.sh` to compare a project's copy
  with the kit at the `H<n>` tag its manifest names; when the kits exist, `INTERFACE.md` and
  `README.md` drop "still to be built".
- **2026-11-06 — From the auto memories, retired (rule 15).** What sessions had kept in Claude
  Code's auto memory on two devices, each candidate here for the next collection; what the
  documents already held, or what was only one project's, went to its home instead.
  - **Push after every commit.** The work moves between several devices, and a commit left
    unpushed is missing on the others (the start-of-session check now reports one).
  - **A plan is a worked concept.** A plan is written out as a concept — the mechanism, the
    figures, the parts it touches — before it is built, not as a list of intentions.
  - **Confirm an ambiguous target before changing it.** Where a request could mean two files,
    screens or values, ask which before changing either.
  - **Say the better way unasked.** A session proposes the structural improvement it sees, and
    checks what the house already has (`LESSONS.md`, `COLLECT.md`) before designing anew.
    Lifted 2026-11-07 (*Decided*, *A proposal comes as one plan*).
  - **A point analysis can settle is the session's to settle** — measured, reasoned, decided
    and said; the owner is asked only what is theirs: taste, direction, facts only they know.
    Lifted 2026-11-07, the same.
  - **A question is answered, not planned.** "Is it possible", "do you understand" gets the
    findings and that understanding, then stops; planning waits for the owner's go (one
    project).
  - **A visual pick made from words is provisional** until the owner has seen it; rule 10's
    "proposed in words" covers lists, names, defaults and timings, not a look (one project).
- **2026-11-07 — A check's pass can come from the wrong thing.** The kit's suites drew a random
  port; where another server already held it, the suite's own died unseen and it tested that
  server's files: a planted fault passed (seen by forcing the port). The fault tool showed it,
  as one fault caught by hand and missed in its run. So a test's server takes a port the system
  gives and says it, or the test stops; and a fault missed once and caught once is a fault in
  the harness until shown otherwise. The same held for headless Chrome's debugging port, drawn
  at random from 600: suites run at once could drive another's browser (found in reading, not
  seen; now port 0, read back from the profile's `DevToolsActivePort`). Also: a check is judged by what it reads — the alignment
  audit reads middles, so a column shifted sideways passed it. For the next collection to weigh
  for *Testing practice*.
  - **Pin down the owner's report before diagnosing it:** which build, when, what concretely
    went wrong. A second episode after the one rejected on 2026-11-05 (*Asking the owner what
    they were doing*).
  - **Propose removing what a new feature makes redundant**, and offer the option that
    removes a whole class of problem before patching around it (one project).
- **2026-11-06 — A key file is staged by the owner, not by a session.** In the carry, Claude
  Code's auto mode refused `git add app/debug.keystore` as a sensitive source, though the owner
  had decided to commit that key and it is no secret. The session prepared everything around
  it — the key copied, the signing block, the section, a build proving both — and wrote the
  commits as a script the owner runs (`carry/commit-key.sh`), then went on with the rest. A
  candidate for `templates/DEVELOPMENT.android.md`'s section on the key and for the rules on
  what a session hands the owner.
- **2026-11-06 — A recording masked as text can carry a value encoded.** Reducing Manhwara's
  browser recordings for the repository, the masking walked every body as text and JSON, and
  so did both scans that checked it — one in the tool, one written apart from it. The browser
  had stored one answer base64-encoded (a chapter's comments, for its emoji): all three passed
  it untouched; the shared pre-commit hook caught it, `eyJ` being base64 for `{"`. Fixed by
  decoding before masking and before every scan. Two lessons for the next collection: a check
  written apart still shares the author's picture of the data, so the hook's unrelated
  patterns earn their place; and a reduction lists every encoding its input may hold (base64
  bodies, URL-encoded forms, compressed text) before trusting a mask. Also: auto mode refused
  deleting the git-ignored leftovers the owner had ordered deleted, as it refused staging the
  key above; the session finished the rest and handed the owner the one command.
- **2026-11-06 — A long read is delegated for findings, and the findings are judged.** The
  nine manifests (about 10,000 lines) were too long for one context, so a subagent per project
  read one in full and reported findings with evidence (file and line, or a command's output),
  editing nothing. Most were right; some were not the reader's to judge: Manhwara's *Non-goals*
  line that its own STATUS drops at a later build, `## Build & run` that the template fixes,
  Prospera's schema note that is a migration's reason, not history. So each was checked against
  the repository before it went in. Three readers then applied the accepted set and the diff
  was read here, which kept this context small. When auto mode refused one reader's edit, it
  stayed refused and went to the owner (relaying it would bypass the refusal). And when the
  usage limit stopped all eight mid-read, a message to each resumed it where it stood. For
  the next collection: how a long read is split, and that a delegated reader reports, while
  the session that holds the house's context decides.
- **2026-11-06 — A round is checked against its goals as they were planned, before the next.**
  Read from the plan in git, not from the trimmed STATUS, the check found what "done" had hidden:
  Prospera's product ID on one device only, with § Now saying nothing waited on the owner, and a
  rule contradicting the owner's line on recordings. For the next collection: whether a round of
  several sessions ends with this check.
- **2026-11-06 — A check on what changes is also run once over what exists.** The pre-commit
  hook searches added lines and staged files, so files older than it were never measured: three
  large files and two with base64 skin textures passed until their next update, which it would
  have refused. Found by the hook's patterns run over every file, and by planting an update of
  each in a throwaway clone. A candidate for *Testing practice* and for `COLLECT.md`'s carry.
- **2026-11-06 — Git Bash hides what a check needs to see.** `grep -c $'\r'` counted 0 in files
  that hold CRLF (`git ls-files --eol` shows it), so a script built on that count missed its
  text; its own check stopped it before it wrote anything. And an inline `set -e` did not stop a
  command after a failing `python` in the Bash tool, cause not measured; `|| exit 1` did. A
  candidate for `templates/DEVELOPMENT.windows.md`, beside its rule that a script comes from a
  file that stops at its first failure. Seen again 2026-11-07: edits written as `node - <<'EOF'`
  in the Bash tool, quoted heredoc and all, lost one backslash before a quote (`\\'` came out
  `'`), twice, breaking a JavaScript string in the file edited; a syntax check and a suite caught
  both. The same edits from a file written with the editor tool came out as written.
- **2026-11-07 — Setup steps written from a device that has everything leave out what it already
  had.** `README.md`'s *A new device*, tried on a second device: Rust was absent where the steps
  began at `rustup component add`, the launchers' folder was not on `PATH`, the launchers' text
  and the build tools were nowhere. Fixed there, and `tools/check-device.mjs` now states the setup
  as a check that can fail. Measured on the way: Git Bash's `tar` takes the `C:` of a path for a
  remote host (`--force-local`); Python's installer puts itself first on the user `PATH`, so an
  older version installed second becomes the default. Candidates for
  `templates/DEVELOPMENT.windows.md`, and, for the next collection: whether a project's setup
  section is proved the same way, on a device or folder without it.
- **2026-11-07 — The owner looks at the real thing, told what is new.** For the owner's look at a
  part of the kit, a session lists what is new in it — each option and what it does — and serves
  `kit.html` (`node kit/web/tools/serve.mjs 0`) with a link set to the case, not screenshots: the
  owner tries it themselves (their word, batch (2)'s step 5). Pictures stay the session's own way
  to look first. And *in the kit* means in its files: committed is said as committed — "not in
  the kit" for an uncommitted batch read as the work not done. For the next collection: the same
  wherever a project shows the owner a screen.
- **2026-11-07 — An expected figure is read where the rule reads it.** The plan for the list's
  narrowing promised what each width would keep, worked from the title's need as the measuring
  tool read it: the first row's title (174). The rule takes the longest title, and the longest
  was 195, so at three of the widths promised the build kept what it had before; the owner was
  told after the build, not when agreeing. A tool that measures for a plan reads what the rule
  will read (every row, here), and a figure promised to the owner says what it rests on.
- **2026-11-07 — A subagent's report comes back as text.** The Downloads rebuild's brief asked
  for `report.md` in the session's scratch folder; Claude Code refused the agent that file
  ("Subagents should return findings as text"), while its pictures and scripts were written.
  The report arrived as its final message, and I wrote it into `reviews/` myself. A brief asks
  for the report as the final message, its pictures and figures to a named folder. Its claims
  still get measured again: one of the agent's *missing options* (the grey words) was its own
  styling.

---

## Decided

- **2026-10-25 — Design the whole interface before building any screen.** From Prospera: its
  screens were each built as the smallest thing that showed their feature, every one invented
  its own way of editing, and features were rebuilt until a concept of the whole app was agreed
  in a clickable prototype and a screen kit was built from it; the Rounds after it needed no
  rebuild. **Lifted** into `templates/SPEC.md`, section *Interface*: the concept, the screen kit
  and the rules for every Round, for any project with screens.
- **2026-10-25 — A spec is distributed into the documents, not copied.** From Prospera, whose
  rule 1 gained it by hand, and the next project's start, which needed it as an override. A
  spec copied whole into § Next carries its errors along and leaves the manifest empty of the
  decisions that already hold. **Lifted** into `BOOTSTRAP.md` (step 4), the shared rule 1 in
  `templates/CLAUDE.md`, and `templates/SPEC.md`, whose sections each name their destination.
- **2026-10-25 — No real personal data, test data invented.** From Prospera's rule 4 (no real
  financial data); the next project needed the same for voice recordings. **Lifted** into the
  shared rule 4.
- **2026-10-25 — A spec is read by an agent that implements it literally.** From reviewing a
  spec before its project started: hard numbers no one had measured, a rule that broke on its
  own literal reading, features acting on the same thing with no precedence rule, and open
  points scattered through the text. **Lifted** into the writing rules of `templates/SPEC.md`
  and the review in `WRITE_SPEC.md`.
- **2026-10-25 — The shared text drifts when projects edit it.** Ventura's wind-down had lost
  its `DEVELOPMENT.md` step; Prospera and Sonora had added project sentences inside shared
  rules, so no copy could tell the shared part from the project's. **Lifted** as the structure
  itself: the shared text is word for word the template's and refers to project values instead
  of containing them, project additions live under *Project constraints*, `check-shared.sh`
  shows any difference, and a change is copied into every project when it is made
  (`COLLECT.md`, *Apply*).

The first collection read every project's whole history (2026-10-25). The projects keep being
worked on, so what would help them is carried into them as well as into the templates. Every
carry below is done: all seven projects are in sync and pushed, none skipped.

- **2026-10-25 — Measure; don't guess.** From four projects: a stale position dot fixed three
  times on guesses before a timed log found the cause; camera limits built three ways and
  removed, none checkable before the owner saw it; a four-stage plan built on readings of an
  instrument nobody had checked; a rule written because "every obvious signal here lies". The
  Android block already said a symptom is not a measurement, and it was broken anyway, so it
  belongs in the rules read every session. **Lifted** as shared rule 13. Carried into all
  projects.
- **2026-10-25 — A Round closes on the owner's word, and only then reaches § Done.** Rule 9
  had § Done gain a Round before the handover and also said the owner's word closes it. Three
  projects show the result: a run of commits that only call a Round closed (one of them undoing
  a premature close), lists of untried checks carried in § Now for weeks, a Round left open
  while forty others ran, and "built, see § Done" stubs and a built plan left in § Next.
  **Lifted** as the rewritten shared rule 9 (§ Now rewritten at the handover; on the owner's
  word § Done gains its line, the part leaves § Next, untried items wait in § Next as named
  checks or are dropped on the owner's word) and into `templates/STATUS.md`, whose *Not yet
  confirmed* field also says what a partial confirmation did not show. Carried into all
  projects; the untried lists in two projects' § Now moved to § Next, and one project's § Next
  lost its built stubs, its built plan checked against the manifest first.
- **2026-10-25 — Real data is used where it lives, never kept.** Rule 4 forbade the owner's
  recordings in tests outright, while one spec needs the owner's voice to tune against and
  another project works on the owner's own PC; the projects that met it measured real entries
  without keeping them, masked a screen dump before printing it, and kept recordings in a
  git-ignored folder. **Lifted** as the rewritten end of shared rule 4, the *Test material*
  part of `templates/SPEC.md`'s Build Order, and the dump masking in the Android block. Carried
  into all projects.
- **2026-10-25 — A failing check is never a baseline.** A lint error carried as "the one
  pre-existing error" for weeks hid four more; a self-test carried one failure. **Lifted** into
  shared rule 5, with the way to tell an old failure from a new one in *Testing practice*.
  Carried into all projects; one project's stale note on its lint error corrected.
- **2026-10-25 — An outside service's limits are checked before anything is built on it.** Path
  loading was built on a public server — client, parser, queue, rate-limit handling — then
  found to exceed its published daily quota many times over, and deleted. **Lifted** into shared
  rule 3, the Environment comment of `templates/PROJECT_MANIFEST.md`, the writing rules of
  `templates/SPEC.md` and step 3 of `WRITE_SPEC.md`. Carried into all projects (rule 3).
- **2026-10-25 — Taste is agreed in words first; the owner's time is spent last.** Default
  categories coded with a migration and no proposal were rejected, rebuilt and merged again,
  three migrations in all; constants were tuned one install per guess; owner round trips were
  spent on what a self-report or a log would have answered. **Lifted** into shared rule 10, the
  writing rules of `templates/SPEC.md` and steps 2 and 5 of `WRITE_SPEC.md`. Carried into all
  projects.
- **2026-10-25 — Commit before undoing; § Now points only at what exists.** A change was built,
  installed and reverted without a commit; the handoff told the next session to recover it from
  history, where it never was, and it was written again. Recordings that cost phone time sat in
  a session's temporary folder. **Lifted** into shared rule 11 and the *Left on disk* field of
  rule 12 and `templates/STATUS.md`. Carried into all projects.
- **2026-10-25 — The staged diff is read against the message.** A commit described document
  edits that had silently failed to apply. **Lifted** into the shared *Commits*. Carried into
  all projects.
- **2026-10-25 — The commit rules are checked by a hook, not remembered.** "No trailers. Ever."
  stood in every project, and still five commits carried a co-author trailer, injected by the
  agent's environment; fourteen had no body; 74 subjects ran over 72 characters, the last
  shared-text carry among them. **Lifted** as `templates/githooks/commit-msg`, compared by
  `check-shared.sh`, installed by `BOOTSTRAP.md` and `MIGRATE.md`, and named in the shared
  *Commits* and the *Publishing* section of `templates/DEVELOPMENT.md`. Carried into all
  projects.
- **2026-10-25 — This machine's shells have traps every project meets.** The byte-order mark
  from PowerShell, line endings, here-docs breaking on apostrophes, Git Bash rewriting paths,
  Python's console encoding, a command outliving its timed-out call and a worktree too deep to
  remove were each learned separately in two to four projects. **Lifted** as the block
  `templates/DEVELOPMENT.windows.md`, pasted by `BOOTSTRAP.md` into every project. Carried:
  each project's `DEVELOPMENT.md` gains the lines it did not already have.
- **2026-10-25 — Testing practice.** Planting the fault a test guards against was called "the
  standing rule" in one project and written down nowhere; a test harness reported every fix as
  unnecessary three times until it was null-tested itself; a decoder passed a test that built
  its input with the same two wrong field numbers. **Lifted** as *Testing practice* in
  `templates/DEVELOPMENT.md`. Carried into the five projects with tests, without the lines each
  already had.
- **2026-10-25 — Android: the emulator first, Gradle, dumps and gestures.** Two apps wrote the
  same "try it away from the phone" section; the lint `assembleDebug` runs checks fatal
  issues only; Gradle missed edits made outside the IDE; blind gestures landed in other apps; a
  reinstall emptied the fields the owner was asked to tap. **Lifted** into
  `templates/DEVELOPMENT.android.md`. Carried into the three Android apps, without the lines
  each already had.
- **2026-10-25 — A spec names the stand-in for a real target that cannot be risked.** The
  Android apps tried migrations on an emulator and on copies of the real database before the
  phone; a coming project's real target is a reset PC. **Lifted** into the Build Order of
  `templates/SPEC.md` (*Tried first on*, *Test material*), its destination table, `BOOTSTRAP.md`
  step 4 and `WRITE_SPEC.md` steps 2 and 5. New projects only: the existing ones have no spec.
- **2026-10-25 — No figure that changes with ordinary work in a standing document.** Test counts
  in a README and a manifest went stale (512 and 538 against 638), and a schema version with
  them. **Lifted** into the State line of `templates/PROJECT_MANIFEST.md`, the test story of
  `templates/README.md` and *Build and test* of `templates/DEVELOPMENT.md`. Carried: the counts
  leave the projects' State lines and READMEs, and the stale schema version is corrected.
- **2026-10-25 — § Next holds only what was asked for or found.** Two projects reasoned that an
  invented backlog is worse than an empty one; a screenshots item added to three projects was
  removed from each as unwanted; one project ruled that its build plan changes only at the
  owner's word. **Lifted** into `templates/STATUS.md`. New projects only: a template comment.
- **2026-10-25 — A section is cited by its name.** Twenty-seven cross-references by section
  number had to be rewritten when a manifest was reshaped. **Lifted** into
  `templates/PROJECT_MANIFEST.md`. New projects only: the one project that numbered its
  sections has already renamed every reference.
- **2026-10-25 — The pre-push search catches every drive, typed or not.** Found while carrying
  this collection: a command typed into a Bash tool arrives with every doubled backslash halved,
  so the documented search (`C:\\\\`) matched no drive path whenever a session ran it, and named
  only one drive besides; one project's own pattern was broken too (`C:\|`). A scan of every
  tracked file with the pattern read from a file found two paths off this machine published in
  the documents, one of them on another drive. **Lifted** into *Publishing* of
  `templates/DEVELOPMENT.md` (the backslash as `[\]`, any drive letter not after another letter,
  so a registry path is no hit) and the Windows block. Carried into all projects; both paths are
  gone from the documents but remain in those projects' git history.
- **2026-10-25 — A collection carries into the existing projects.** The projects keep being
  maintained, so a lesson carried only into new ones would miss the projects that taught it.
  **Lifted** into `COLLECT.md` (steps 4 to 6) and `README.md`.
- **2026-10-25 — Rejected.** A Round joining two things at the owner's request: what the owner
  asks for already is a Round. A replay mode built from the backlog and removed the next commit:
  rule 8 already forbade it; it was broken, not missing. Stopgap screens moved onto a new kit
  and replaced a commit later, and a behaviour copied to a second screen and removed from both:
  one case each — the first goes into the *Interface* rules if it recurs in a project adopting
  a concept. A declared order of which document wins: rule 1 already makes the manifest the
  source of truth. Committing the working documents from the start: already the style. Naming
  the commands that destroy the owner's data: already in the spec's *Never*, the Android block
  and *Build & run*. A one-line cap with commit ranges for § Done and an age limit for untried
  items: rule 9's rewrite replaces both. Large documents: read by section they cost a tenth of
  reading them whole, and nothing shows their size causing a mistake. Migrating stored formats
  on read, and the other technical decisions in the histories: about technology (criterion 1).

The second collection read the commits of 2026-10-25 to 2026-10-28 (Prospera 10, Sonora 4,
Vocara 26). A project naming a Round in § Now with nothing in flight is carried into, as in the
first collection. All projects stay in sync; MacroManager, Novara, Prospera, Sonora and Ventura
are carried and pushed; Vocara was skipped then and carried in the third collection (below).

- **2026-10-28 — A planted fault is never taken out with `git checkout`.** From Prospera's own
  *Testing practice*: undoing the planted edit by checking the file out throws away every
  uncommitted change in it. **Lifted** into the first bullet of *Testing practice* in
  `templates/DEVELOPMENT.md`. Carried into MacroManager, Novara, Sonora and Ventura; Prospera
  had it, justmymodig and skyblocktorei have no tests. Vocara, skipped then because its concept
  Round had uncommitted work, was carried in the third collection.
- **2026-10-28 — The concept is checked in a real browser, in real time.** Vocara found that
  headless Chrome's virtual time freezes transitions and animation frames, so motion measured
  0 px, and checked every screen after that over the DevTools protocol; Sonora had lost an hour
  to `--dump-dom` showing a script that failed to parse as an empty page, and found virtual time
  never waits for a server's reply. **Lifted** as *Checking the concept* in
  `templates/DEVELOPMENT.md`, for a project whose concept is a browser page. Carried into
  Sonora, beside its own headless lines; Vocara had it.
- **2026-10-28 — Android: an emulator with a PIN keeps the app's storage locked until unlocked.**
  From Prospera: an instrumented migration test failed with `SQLITE_CANTOPEN` while the tests in
  memory passed. **Lifted** into the cold-boot bullet of `templates/DEVELOPMENT.android.md`.
  Carried into Sonora and Ventura; Prospera had it.
- **2026-10-28 — Android: a unit test on the JVM does not run Android's libraries.** From Sonora:
  `BreakIterator` is ICU on the phone, the unit tests passed on the JVM's and a real book split
  wrongly; the fix fed the test ICU's real boundaries. **Lifted** into *Trying a change away
  from the phone* of `templates/DEVELOPMENT.android.md`. Carried into Prospera and Ventura;
  Sonora had it.
- **2026-10-28 — A look that is taste is chosen from variants built side by side.** From
  Vocara, which built the looks, the Mixer, Settings, the setup and a button's mark each as two
  to four variants behind a switch, removed the ones not chosen, and rebuilt none of them.
  **Lifted** into *The concept* in `templates/SPEC.md`. New projects only: Vocara works this
  way and Prospera's concept is agreed.
- **2026-10-28 — Rejected.** A URL with `?` or `&` mangled by PowerShell's `Start-Process`: one
  project so far, and the Windows block holds only what cost time in more than one — lift it
  into `templates/DEVELOPMENT.windows.md` when a second project meets it. One button naming
  the current state for any choice between two states, and nothing unfolding inside a list:
  the owner's interface taste, kept in Vocara's kit, not how the work is done (criterion 1).
  Moving what was held only in the conversation into § Now: rule 11, which worked. Keeping
  the pre-change build to reproduce against: rule 12's *Left on disk*. Rounds closed without a
  try, their checks moved to § Next: rule 9 working as rewritten. A feature built in the
  prototype and removed a commit later: what the prototype is for. A secure screen black on a
  debug build, due days worked out rather than stored, an ellipsis ending a sentence: about the
  project or its technology (criterion 1).

The third collection read the commits of 2026-10-28 after 19:55 (Prospera 4, Sonora 1, Vocara 5;
Sonora's one was the second collection's own carry). Vocara, skipped then, is carried now. All
projects stay in sync; Sonora and Vocara are carried and pushed, none skipped.

- **2026-10-28 — A check reads after it waits.** From Vocara's own traps: a check script that
  clicked, read the page and then waited reported the state from before the click, so a timer
  that worked looked stopped. **Lifted** into *Checking the concept* in
  `templates/DEVELOPMENT.md`. Carried into Sonora, beside its headless lines; Vocara had it.
- **2026-10-28 — Last collected is written to the second.** From house-style itself: the second
  collection wrote 19:55 while its last carry commit landed at 19:55:19, so the check counted
  that carry as new work. **Lifted** into step 6 of `COLLECT.md` and step 2 of *The check*. No
  project carry.
- **2026-10-28 — Rejected.** A feature agreed in the prototype, built, and removed before it was
  tried because the owner judged it did not belong in the app: the process held (rule 10); what
  changed was a judgment about the domain (criterion 1). A month total fixed to count every
  category: about the project (criterion 1). Looks built as variants behind a switch: already
  decided in the second collection, and it held again.

A review of house-style itself (2026-10-29) read every file here and the project commits it
cites, and planted every tooling fault in a scratch repository (`tests/tooling.sh`, which failed
on 21 of its 47 checks before the fixes and passes all 47 after). No project was changed then; the
fourth collection (below) carried every change marked for a project into all eight of them.

- **2026-10-29 — The hook checks every message.** Its exemption for messages git writes ran
  before every check, so a hand-written "Revert the parser change" passed with a trailer or no
  body; and `git commit -v` with only a subject passed, the diff below git's scissors line
  counting as a body. **Lifted** into `templates/githooks/commit-msg`: the trailer check runs
  first, the exemption holds only git's own forms, everything from the scissors line on is cut
  and carriage returns are dropped before any check. Carried into every project.
- **2026-10-29 — `check-shared.sh` lists every folder.** A folder with no git repository, a git
  folder with no CLAUDE.md, and a worktree (whose `.git` is a file) were left out of the output
  with exit 0. The live case, PhoneOnPC, was an abandoned folder, not a project, and is deleted.
  **Lifted** into `check-shared.sh`, and into step 2 of *The check* and of `COLLECT.md`, which
  passed over the same folders. No project carry.
- **2026-10-29 — A graduated CHANGELOG.md or docs/decisions/ row is not a difference.**
  `MIGRATE.md` lets a project keep either; a row for it in *The documents you own* showed as
  differing shared text. **Lifted** into `check-shared.sh`, `README.md` and the comment of
  `templates/CLAUDE.md`, beside the LICENSE row. No project carry.
- **2026-10-29 — The pre-push search finds any mail address, private network and home folder,
  and is compared.** It missed mail domains other than one, `10.` and `172.16`–`31.` addresses,
  `/Users/<name>` and `/home/<name>`; and nothing checked the pattern a project actually runs,
  though one project's had been broken before. **Lifted** into *Publishing* of
  `templates/DEVELOPMENT.md` (still no hit on a registry path or `172.15.`), and into
  `check-shared.sh`, which now requires the template's grep line in every `DEVELOPMENT.md` (and
  exits 2 when it cannot read that line); `README.md` names it shared, with a project's own
  extra pattern in a second grep line. Carried into every project's *Publishing*;
  Prospera's, Sonora's and Ventura's own patterns moved into a second grep line.
- **2026-10-29 — § Now names what it points at by its path, and the wind-down looks each one up.**
  Prospera's § Now pointed at a clickable prototype through seven commits (9e619cb to 756fff6)
  that was never in git or the project folder; Sonora built, installed and removed a temporary
  log without a commit (19e45c6). **Lifted** into shared rules 11 (a temporary log or probe is
  committed before it is undone too; every path § Now names exists) and 12 (step 3 looks up every
  path). Carried into every project.
- **2026-10-29 — What waits on the owner's answer is not built, except as variants.** Vocara
  built what its § Now was still asking (6973f93, 1b784fc) and a step never proposed in words
  (c749c45); and rule 10's "agreed before it is coded" contradicted the variants *The concept*
  builds before the owner chooses. **Lifted** into shared rule 10. Carried into every project.
- **2026-10-29 — A concept check does what the owner will do.** Six owner round trips in Vocara
  (7a577a9 to 5021de9, bffc947 to 6973f93, 65a57dc to cd891f6, 10a6aa6 to 23ab063, ef933d2 and
  02d7be0 to bcd319e) followed checks that read "no script error" and a still picture while the
  interaction was broken. Rule 13 already forbids reporting the easier thing; what was missing
  was the concrete check. **Lifted** into *Checking the concept* of `templates/DEVELOPMENT.md`.
  Carried into Sonora, in its headless Chrome trap, and into Vocara, as a trap of its own.
- **2026-10-29 — A Round named with nothing in flight is carried into.** `COLLECT.md` step 6
  skipped a project "with a Round in flight", and the third collection carried into Vocara
  while § Now named a Round under "In flight: nothing", as this file had recorded for the second.
  **Lifted** into step 6 of `COLLECT.md`: the test is § Now's *In flight*. No project carry.
- **2026-10-29 — house-style's own commits pass the hook.** `README.md` said its commits follow
  the style and nothing checked them. **Lifted** into `README.md`; this clone runs
  `git config core.hooksPath templates/githooks`. No project carry.
- **2026-10-29 — The hook is committed executable.** Found before the carry: the hook was stored
  as 100644 here and in all eight projects, since a copy made on this machine keeps no executable
  bit, so git on Linux and macOS skips it without a word. **Lifted**: `templates/githooks/commit-msg`
  is 100755; `check-shared.sh` requires the mode (`git ls-files -s`), `tests/tooling.sh` checks
  the template's and plants a project without it; `BOOTSTRAP.md` step 9, `MIGRATE.md` step 6 and
  `COLLECT.md` step 6 stage the hook with `git add --chmod=+x .githooks/commit-msg`, which,
  unlike `git update-index`, also takes the hook when it is not yet tracked.
  Carried, with the hook, into every project.
- **2026-10-29 — Left as it is: a quotation in Sonora's pushed history.** Sonora 650444a quotes a
  line of the owner's book in its commit message and § Now, with the reading position's page,
  against rule 4. Rewriting the history and force-pushing was weighed and rejected: every clone
  and every hash cited in these lessons would break, and "never rewrite history" stands. No
  project change.
- **2026-10-29 — Listed for later, without a change.** `README.md` says the shared part never
  drifts, but a project skipped in step 6 drifts until the next collection; step 6's "commit only
  the files this step changed" and the template-stripping steps of `BOOTSTRAP.md` and
  `MIGRATE.md` have no check that confirms them.

The fourth collection (2026-10-29) found no commits in any project since the third and no local
edit of shared text, so it proposed nothing and carried the review above: rules 10–12, the hook
(staged executable), the pre-push search line and, in Sonora and Vocara, the concept check. The
documents-table rows needed no project change, since `check-shared.sh` already passes over them.
All eight projects are in sync and pushed, none skipped.

The fifth collection read the commits of 2026-10-29 after 17:53 to 2026-11-05 (Manhwara 107, its
whole history since its start on the current style; Prospera 104; Vocara 60). No project had a
local edit of shared text. Its main subject was the owner's: the interface drifting within a
project and between projects. All nine projects are carried, in sync and pushed, none skipped;
the six with screens stand at H0 of H1. Moving Manhwara's agreed pieces out of § Now also took
out a path off this machine that § Now had named; it stays in that project's history.

- **2026-11-05 — The house interface.** From the owner, and from all six recent projects with
  screens: Prospera designed nearly every new screen from nothing (a picker for linking entries
  listed them bare, beside an entries screen that already had search and filters) and added "the
  rule the owner's other projects keep" after the fact (205a378); Manhwara fixed the same classes
  of fault screen by screen (39fa24d, 674b257, 9a18878, 02e93e9) until 32 design rules were agreed
  after ten screens (3ce6c1c, 3d39115); Sonora's look reached Prospera and Manhwara only by being
  copied. The 2026-10-28 rejection of the owner's interface taste as domain is revised: where
  that taste is kept, and how it reaches every project, is how the work is done. **Lifted** as
  `interface/INTERFACE.md` (every platform, Android, desktop; *How it changes* with numbered
  changes, H1 the first), shared rule 14, *The concept* and *Rules for every Round* of
  `templates/SPEC.md`, step 2 of `WRITE_SPEC.md`, step 6 of `BOOTSTRAP.md`, steps 2 and 6 of
  `COLLECT.md`, `README.md`, and `check-shared.sh`, which names each project's house change
  against the last (`tests/tooling.sh` plants it). Decided with it: every app has the themes as
  presets the owner keeps — edited, renamed, duplicated, deleted, added without limit, the nine
  shipped ones restorable, no separate Custom slot; pills for two to four choices compared with
  each other, a cycle button for two modes of one thing (*Hold* / *Toggle*); Lucide icons at
  stroke 1.8, one icon per meaning, chosen from a side-by-side page of five sets; numbers in
  English form. The reference kit page is *Open*. Carried: rule 14 into every project; the
  `**House interface:** up to H0` line into the manifests and a § Next entry *Bring the
  interface up to H1* into Sonora, Ventura, Prospera, Vocara, Manhwara and Novara, done as a
  Round when the owner chooses; Manhwara's next step (its design rules into the manifest) keeps
  in the manifest only what H1 does not say. MacroManager and the two mods get rule 14's text
  alone.
- **2026-11-05 — The house kit holds the interface as code.** From the owner, after H1: a
  description lets two apps build the same part two ways, and a fix the owner wants should be
  made once and reach every app. Decided: the kit holds the look, the parts, the behaviour
  (moving between screens with Back and scroll restored by every means; menus, sheets and dialogs
  as one stack whose topmost layer alone closes — Prospera's Cancel closed two), the screen
  patterns and the checks; `INTERFACE.md` keeps when to use what and why. Every project that
  takes part (its manifest has the *House interface* line; MacroManager and the mods do not)
  copies the kit word for word and never edits it; a copy, not a library or a submodule, so
  every repository builds alone. Two kits: Android as a Compose module without resources, its
  versions fixed, the icons generated as code; web as CSS and web components without a shadow
  DOM, for Preact, plain JavaScript and Tauri alike, with an Android form for prototypes, both
  forms changed together and the theme tested against one table. The checks run from
  house-style. A project asks for what the kit lacks in its § Next (`**For the house
  interface:**`), counted by `check-shared.sh`; `KIT.md` answers all projects' requests
  together, tags the change `H<n>`, and carries it with each project's build and test, a green
  project committed with a named check for the owner on the real target, a red one or one in
  flight left behind with a Round. **Lifted** into `interface/INTERFACE.md`, shared rule 14,
  `KIT.md`, `COLLECT.md` steps 2 and 6, `BOOTSTRAP.md`, `README.md`, `check-shared.sh` and
  `tests/tooling.sh`. Carried: rule 14 into every project. The kit itself is *Open*.
- **2026-11-05 — A session hands over once its context passes about 200k.** Measured from the
  session transcripts since 2026-10-29: Manhwara read 1,076M tokens from the cache in 4,080
  calls, about 264k a call, 83% of them at contexts over 200k and its five largest sessions at
  400–605k; Prospera 802M (61% over 200k, eight compactions), Vocara 612M (74%). A session's
  start costs about 55k in every project, so the documents are not the cost; every call rereads
  the whole context, and sessions ran long past where a fresh one would do. Restarting at about
  200k would have saved roughly half of Manhwara's tokens, a third of Prospera's and 40% of
  Vocara's. **Lifted** into shared rule 11 (the next natural stopping point after about 200k is a
  handover, § Now rewritten as at a wind-down). Carried into every project. The owner's status
  line now shows the context, red from 200k (user settings, `statusline.js`).
- **2026-11-05 — A screenshot only where no number can say it.** Manhwara read 243 screenshots
  into its sessions, each staying in the context to the session's end, most repeating what its
  checks had already reported as numbers. **Lifted** into *Checking the concept* of
  `templates/DEVELOPMENT.md`. Carried into Manhwara, Prospera, Sonora and Vocara.
- **2026-11-05 — house-style keeps a `STATUS.md` and a short `CLAUDE.md`.** The kit is work over
  several sessions, and house-style had no handover. **Lifted**: `STATUS.md` (§ Now names kit
  session 1 as the next step), `CLAUDE.md` (read § Now first; the rules that hold here; commits
  and the pre-push search), `README.md`. No project carry.
- **2026-11-05 — Documents are edited with the editor tools, never by a script.** Manhwara: an
  edit script failed and the commit claimed it anyway (39fa24d, repaired in 5a5484c), a `node -e`
  edit lost backticked words (512f570), a scripted CSS cut removed unrelated rules (6ad872e);
  Vocara: a one-line read and write emptied a file (d15051b), a quoted here-doc halved a
  backslash (02dac3c), an apostrophe was lost (dd59160); Prospera met the here-doc trap
  (cc924f9), and so did this collection, writing these lines. Two of these are also "read the
  staged diff against the message" broken (39fa24d, Prospera adeb31f). **Lifted** into
  `templates/DEVELOPMENT.windows.md`. Carried into every project's shells section.
- **2026-11-05 — The owner opens the new build, and judges only what can be told apart.**
  Prospera's owner looked for a change on a build that was never installed (28cf1b5, 9d6fd50) and
  tried a published page that still held the copy from before the Round (ee888ec). Vocara's owner
  could not tell processed sound files apart by ear (b9f34c1, d0781f5), and the project rebuilt
  every *Owner checks* as measured checks with a physical part for the owner (1adc5b6); the
  template's own example, "processed files sound as described", was that check. **Lifted** into
  shared rule 10 and the Build Order example of `templates/SPEC.md`. Carried into every project.
- **2026-11-05 — A reading names the script that took it.** Vocara's readings came from scripts
  kept only in a session's scratch folder (6d72ecb, e2b77f0, f3d2ff8) until 2e49505 moved them;
  rule 11 asked only for the paths § Now named. **Lifted** into shared rule 11. Carried into
  every project.
- **2026-11-05 — A Round agreed piece by piece puts each piece in § Done.** Manhwara's concept,
  one Round of about 100 commits, filled § Now to 390 lines with 36 *Done this session* items from
  three sessions, since § Done gained a line only at the Round's close. **Lifted** into shared rule
  9 and `templates/STATUS.md` (*Done this session* holds this session only; a Round agreed piece
  by piece has its heading in § Done and a line per piece). Carried into every project; Manhwara's
  agreed pieces moved from § Now into § Done.
- **2026-11-05 — The git-ignored folder holds the owner's material only.** Prospera's prototype,
  the one a 2026-10-29 lesson found was never in git, moved into its git-ignored `private/`
  folder (a8bf7b0) as the only copy besides a published page. **Lifted** into the end of shared
  rule 4. Carried into every project; Prospera's prototype is committed, the owner having said it
  holds none of their data.
- **2026-11-05 — The concept check paces its input as a person does.** Manhwara: typing and
  leaving a field in one go measured nothing (9d752ef), typing and Enter in one instant left a
  value unset (c570ba9), a drag aimed at the wrong edge read a wrong speed (512f570). **Lifted**
  into *Checking the concept* of `templates/DEVELOPMENT.md`. Carried into Sonora and Vocara beside
  their concept checks; Manhwara had it.
- **2026-11-05 — Prospera's concept check, carried wrongly on 2026-10-28.** That lesson was
  carried into Sonora and Vocara only, while Prospera still builds a browser prototype every
  Round and checked it "headlessly … no script error" (9be2db9, 3d516fe, e70a7e0). Carried now:
  *Checking the concept* into Prospera's `DEVELOPMENT.md`.
- **2026-11-05 — A fault the owner reports gets a check for its whole class.** Manhwara built
  `align.mjs` "to find every such case rather than the ones seen" (9a18878), found a second
  fault with it, and found more the same way (c026954, 9393e6b). **Lifted** into *Testing
  practice* of `templates/DEVELOPMENT.md`. Carried into the seven projects with *Testing practice*.
- **2026-11-05 — Android: unlocking the emulator, and three wireless adb traps.** From Prospera:
  `wm dismiss-keyguard` alone left the keyguard showing (0423a59), which made the block's
  cold-boot line wrong; the phone no longer trusting the PC (c236079), a fresh adb server listing
  nothing (adeb31f) and an install failing on a slow link (e41e010, 3f7a820). **Lifted** into
  `templates/DEVELOPMENT.android.md`. Carried into Sonora, Ventura and Manhwara; Prospera had them.
- **2026-11-05 — Rejected.** Asking in words after a second set of variants is turned down
  (Manhwara's reader heads, eight variants in five rounds, cb4f832 to 4b50f68): the owner
  sometimes needs more variants to know what is wanted. Loosening rule 10 for prototype details
  (96946e5, b4bf184): the rule held; 02e93e9 shows the cost of loosening it. Restating the
  owner's remark before building (762319c, b66df1c): cheap one-commit misreadings. Recording what
  was removed with its reason (fd6db00, bf7871f): already the style, and it worked. A fault that
  vanishes under a probe read off the probe's diff (374a0bc): one case, the mechanism Kotlin's. A
  repeated run keeping every failure's output (c159a88): rule 5 covers it. A result reported
  against the agreed target (Vocara f06e491): rule 13 broken, not missing. Asking the owner what
  they were doing (c5480a3): one episode. A summary score checked against its worst case
  (e2ee836, 82cde35): about audio metrics. A program started from Git Bash without Windows Error
  Reporting (7dbcec4): one project, held until a second meets it. Commit bodies wrapped two ways:
  no harm shown. Broken, not missing, and left standing: Manhwara's `downloads.mjs` distrusted for
  about 20 commits (rule 5), Vocara's manifest a commit behind its code (931795b, rule 1),
  Prospera's sixteen untried checks in § Next (rule 9, watched). Manhwara's `downloads.mjs` is
  named to the owner to fix in its next session.
- **2026-11-06 — The repositories are private; rule 4 keeps what has its own reason.** The
  owner's word: every repository is private (measured: all 14), and a project made public
  would be a new repository. Rule 4 had kept everything private out of every file because
  "all of them are published". **Lifted** into the shared rule 4 of `templates/CLAUDE.md`,
  *Commits*, *Publishing* of `templates/DEVELOPMENT.md`, the manifest's *What a source comment
  may say*, `templates/SPEC.md`, `templates/STATUS.md` and `WRITE_SPEC.md`: everything the
  project needs is committed, the owner's knowledge and material included, so nothing the work
  depends on lives on one device — and, for every file and not only private material, reduced
  to what the work uses (the owner's word: a small-sample rule would have left needed data
  local), and what the work does not need is not kept at all; a test runs on invented
  data or a reduced real sample; a public project is a cleaned copy in a new repository, never
  one switched to public. Kept, each for a reason of its own: no who, when or quotations (the
  reader needs the reason, git has the rest); nothing bound to one device, network or account
  — the pre-push search stays unchanged, by the owner's word, since such a line ties the work
  to one device; no secret's value, newly named (the owner's choice: everything else about a
  secret is committed, the value lives in the password manager); the trailer ban, its reason reworded. Carried
  into every project.
- **2026-11-06 — A hook searches every commit, and STATUS has a budget.** From house-style and
  every project: the pre-push search was a command typed by hand, skipped without a trace, and
  its whole-file reading showed old lines each time, which trained skipping its output; and
  the documents grew far too long far too fast (§ Now 828 lines here, Manhwara 220; § Done
  665 in Sonora), the template's "one line per Round" never enforced. **Lifted:** the
  pre-commit hook in `templates/githooks/`, shared word for word, searching the added lines
  only, never printing a hit, refusing a file over 1 MB and a staged `STATUS.md` over its
  budget — § Now 80 lines, a § Done entry 3, nothing struck through, a line over 100
  characters counting once per 100 begun (else an unwrapped paragraph passes, as Ventura's
  § Done is written) — a refusal, not a report, since a report is ignored and a refusal
  comes while the context is there; a project's own patterns, texts and large files in
  `.githooks/accepted`. Rule 4 gains: a download or a build committed as its recipe unless
  small or its source may vanish; a secret's value never printed into a session; access to a
  repository is access to all of it. Rule 1 gains: the plan leaves § Next once its Round is
  closed. `templates/STATUS.md` says each text's home and end; `COLLECT.md` lists the
  repositories' visibility; `templates/DEVELOPMENT.android.md` commits the debug key.
  Carried into every project, each STATUS trimmed first.
- **2026-11-06 — A recording the work reads is committed whole while the set stays small.**
  Rule 4's example, a minute of a recording and not the hour, contradicted what Vocara needed:
  its analysis reads four takes by path and timing, and a cut copy can break those readings,
  while a recording never changes, so git stores it once. **Lifted** into the shared rule 4,
  up to about 50 MB a project, reduced above that. Carried into every project.
- **2026-11-07 — A session hands over when its context stops being what the next step needs.**
  Measured with `tools/sessions.mjs` on one device's 20 sessions (1,302 calls, house-style but
  one): the cost was 19% rereading each session's opening, 42% rereading what it added (a third
  of that file reads by the shell, a quarter `Read`; tests 8%, faults and pictures 3%), 21%
  writing, 19% output. A handover replayed at the first owner message past a threshold saved
  8% at 80–150k when the next step is a new subject and cost 10–43% more at 80–100k when it
  needs the same files again (40k reread), 2–3% saved at 150–200k; with a cached read weighed
  up to a full input token the direction held and 150k beat 200k by 2–3 points. So the size
  is not the measure: what the next step does not need is. Four of the eight sessions past 200k
  ran 48–88 calls on, three without a word of a handover: a session cannot see its size. A
  guess of the session before (hand over at 80–100k; the fault runs and pictures the dead
  weight) was wrong on both counts. From Claude Code's documentation: Opus 5.5 compacts by
  itself at about 967k; `/compact` keeps a summary the session writes, checked by no one and
  outside git, and costs no less than `/clear`, after which the start-of-session check runs.
  **Lifted**, on the owner's word, into the shared rule 11 (a handover at a point where the
  session returns to the owner: grown ~50k and a new subject, or from ~150k; `/compact` not
  used), `templates/claude/hooks/context.mjs` with its entry in `templates/claude/settings.json`
  (checked in `tests/tooling.sh`, each fault planted by `tests/context-faults.sh` caught),
  `check-shared.sh`, `tools/statusline.js` (yellow, red) and `README.md`. To carry into every
  project; the older device runs `tools/sessions.mjs` on the projects' sessions.
- **2026-11-07 — A proposal comes as one plan, and the better way is said unasked.** A session
  laid out options for the owner to choose between where the research was its own to do, and
  recommended a guess without saying it was one; the house interface came only when the owner
  asked about it. Lifts two of the auto memories' candidates under *Open* (*Say the better way
  unasked*, *A point analysis can settle is the session's to settle*). **Lifted**, on the
  owner's word, into the shared rule 10 (one recommended plan for "go" or change, what it rests
  on, the alternatives weighed; a better way said unasked; work of a new kind starts with how it
  is best done elsewhere) and `COLLECT.md` step 4 (what the house lacks, looked up). To carry
  into every project.
- **2026-11-21 — A plan's wording went past the owner's goal, and the work followed the wording.**
  The kit was begun to share parts, icons, rules and motion, each project keeping its own layout;
  `INTERFACE.md` said *"not alike, the same"* and *a screen fills a kit screen pattern*, and H5
  built patterns from Manhwara's screens alone (item 12 checked against no other project). The
  owner saw it only on asking how patterns work. **Lifted**, on the owner's word, into
  `INTERFACE.md`: its opening and *The house kit* 4 (a pattern the kit's only where several
  projects share it or the owner wants it alike, else the project's own), *Working* and *How it
  changes* 1 and 2 (a pattern only where two projects' screens, drawn side by side, already stand
  the same way; before a batch builds, the owner told in plain words what it binds the projects
  to). The patterns built from Manhwara's alone leave the kit for its H5 carry (`STATUS.md`).
- **2026-11-21 — The rule "under 2.5 GB free, a fault run goes 1 at once" slipped, held only in
  words.** It lived in `STATUS.md` § Now. The gate for item 20 step 6 was started with 1.2 GB
  free and no `--at-once`, so it ran 4 at once, `faults.mjs`'s default (half the logical cores),
  and ended well (9 ran, 8 caught, 0 missed, 1 did not run, a suite throwing) by luck. **Built**,
  on the owner's word (2026-11-23), into the tools: `atOnceOf` in `kit/web/test/runs.mjs`, which
  `faults.mjs`, `all.mjs` and `tools/clear-times.mjs` share, reads the free memory and, with no
  `--at-once`, goes 1 at once under 2.5 GB, saying so on its first line; a number given is kept
  and said as under it. Its proof (*under low memory one run at a time, said*) and five faults in
  `tests/faults-tool-faults.sh`. The rule left § Now.
- **2026-11-21 — Controls' stepper timing fails a clean pass under low memory even 1 at once.**
  § Now had it failing once 4 at once. The gate for H5 item 10, 1 at once with 0.78 GB free (1.9
  GB in Windows' memory compression), stopped at controls' clean pass: *5000 rows open … quickly*
  took 272 ms to open, its limit 250 (110 measured at 0.9 GB free); the rows off screen were not
  laid out, as they should not be. Controls alone straight after, 3 runs one after another: 3 of 3
  passed, 172 checks each, 22–24 s. The limit catches no planted fault (*stepper rows all laid
  out* opens in 195 ms and is caught by the `auto` reads), only a gross slowness. **Kept** at 250,
  on the owner's word (2026-11-23, *"I'll trust you about it"*): one failure at an extreme of
  memory, and since item 8a a run under 2.5 GB goes 1 at once by itself; a higher limit, tuned to
  that moment, would let a real slowing from 110 to 300 ms pass unheard. So a clean pass of
  controls that fails on that line alone, at low memory, is run again alone before anything is
  read into it; the check's comment says so.
- **2026-11-22 — The gate ran 101 faults where 46 bore on the change.** Item 17's `--changed`
  chose 101 faults; the owner found ~100 minutes too long ("only run the relevant ones"). The run
  was stopped 10 faults in (10 ran, 10 caught, 0 missed) and replaced by 46 named ones (the 34 new,
  the catalogue's state checks, the configurator's *parts:* checks, the controls suite's wait).
  Proposed then: in a data statement, `touchedBy` and `harnessIn` take the changed entry, not the
  whole statement. **Not built**, on the owner's word (2026-11-23, *"if that's the right thing to
  do, go for it"*), after the change was replayed (item 17's parent with its diff, the same 101):
  34 new; **0** from `options.js`'s `parts`, where `blockOf` already takes the entry (its outermost
  braces); **47** through `parts-css.mjs`'s `roots`, a map read whole (`placed.mjs` finds every
  part on a stage by `querySelectorAll(Object.values(roots))`, and `restyles` matches each element
  against every root), so an added root can move any check over it, and those 47 are reached in
  fact, not by the statement's length; **14** planted in the changed `fixture.html`, and 6 in
  changed test files, every one of a changed test-folder file by design. The 35 dropped by hand
  were a judgment no rule can make safely. So a session may still trim a long `--changed` list,
  reading it first, and names in the commit what it left out and why. Not built either, weighed:
  `fixture.html`'s faults by the section a changed line is in (about 14 of item 17's).
- **2026-11-23 — A tool proof's list of suites went stale for a day, and nothing ran it.** The
  proof *a change's faults* names by hand which suites load the stages' shared file and the
  checks' page; 71fb836 and 26489dc (11-22) made both lists wrong, and `--proof` runs only after
  a change to the tools, so item 8a's run found it (13 tool proofs: 12 proved, 1 not proved).
  **Built**, on the owner's word (2026-11-23, *"I'll trust you about it"*): `.githooks/pre-commit`
  runs `faults.mjs --proof "a change's faults"` for a commit touching `kit/web/test/` or
  `checks/browser.mjs`, so a suite that comes to load a shared file says so in its own commit.
  It takes about 8 s, not the 2 s first guessed (mostly the copy). Weighed: leaving it to the
  whole run (found a tag late), a proof that works out its own lists (proves nothing), all 13
  tool proofs per commit (longer, and only this one hangs on what a suite loads).
