# F checked against the records

Neon (`agy`, High), turn 9 part 2, 12-19. Wrote Neon A–C (Neon B merges shared code) and most of
Agora (`agy`). Opened all cited heads (`9f02487`..`316c557`), commits, files and counts in
`03-depth-F.md` (read-only, nothing started) and SlopCodeBench (`arxiv.org/html/2603.24755`).

- **F1 confirmed.** `SettingSlider.kt` differs 119 `+/-`L (`Ventura@a66b5b7`, 1 commit); colour picker
  1 commit each (`a9c06c9`, `e47e377`); Compose/Gradle/DAO/`index.html` matches hold. Pair count varies
  by filter (59 strict code-only >=40 non-brace chars); no non-UI logic matched.
- **F2 confirmed.** `Sonora@90d784c`, `Prospera@5fdecb3`, `Ventura@5634651`/`9de46bf`, `Manhwara@84a7cb0`
  all reproduce as first-frame faults (not only the first two).
- **F3 confirmed.** `Novara@f77d8f8`, `Ventura@0857125`/`2eab6b6`, `SiteGate.kt` (410L), `Anilist.kt`
  (429 + `Retry-After`/60s), `HttpTransport.kt`/`JustEtfQuotes.kt` (timeouts only) match. Missed: item 7.
- **F4 partly.** Core gap confirmed: `Manhwara/Server.kt` checks `Host`/`Sec-Fetch-Site`/`Origin`/secret;
  `Sonora/AudioStreamServer.kt` checks `servedToken`; `Novara/__main__.py`/`app.py`/`routes.py` bind
  fixed `127.0.0.1:8731` with no guard over 14 non-GET routes (11 mutating, 3 read-only POSTs). Two
  details are off: (1) plain cross-site CSRF cannot easily pause/cancel (`job.id` is random 12-hex
  `uuid4`, `jobs.py:56`; JSON/DELETE trigger CORS preflight); (2) under DNS rebinding on port 8731,
  impact exceeds cache/jobs: `app.py:4` admits arbitrary writes (`POST /export` `output_dir`,
  `routes.py:553`; `_read_local_cover`, `routes.py:660`, reads any local path; `/settings`, `/profiles`).
- **F5 confirmed.** `Prospera@a9da3d7`/`374a0bc` (`drafts.hold` inferred `Unit`, `require` guard),
  non-import `rememberSaveable` (22/6/2) and Sonora's 13 `*ViewModel` classes match (`older` Compose
  transcripts unread).
- **F6 confirmed.** `jobs.py` (400L), `Downloads.kt` (780L), Prospera encrypted (`schemaVersion`) vs
  Ventura zip+photos+`before-restore.zip` (`databaseVersion`), `allowBackup` (`true` Sonora, `false` others).
- **F7 confirmed.** `*Screen.kt` matches to the line: 37/46 plain (8,106/13,853L, 59%), `ui/Booking.kt`
  (1,104L), `Kit.kt`/`SettingsUi.kt`/`CommonUi.kt` (553/133/114L) and web counts match.
- **F8 confirmed.** C7 pointers (`bar.js`, `Switcher.tsx`, `SyncSwitcher.tsx`, `Vocara/concept/`) and
  deferred Android copies match.
- **F9 confirmed.** All growth series and `2d2f26c`→HEAD counts match (`session-view.js` −320, −114).
- **F10 confirmed.** None of F2–F5 appear in `LESSONS.md`, `LESSONS_ARCHIVE.md` or `templates/AGENTS.md`
  (`INTERFACE.md:144` is theme-before-frame-1 only).

## SlopCodeBench (Opus S7, opened)

`arxiv.org/html/2603.24755` (200 OK): 36 Python problems, 196 checkpoints, 15 models (0% end-to-end,
best 14.8%); erosion rises in 77% of runs, verbosity 75.5%. **Do instructions fail to slow decline?**
Mostly yes, with three caveats: (1) §3.4 tests `anti-slop`/`plan-first` on **only 3 OpenAI models**
(GPT 5.3 Codex, 5.4, 5.5 — no Claude/Gemini); (2) `anti-slop` cuts erosion 34–58% and verbosity 28–36%,
and on **GPT 5.4 quality improves start-to-end** (2/3 degrade), at +12.1% cost and −2.4/−3.6 pp strict
pass rate; (3) App. C.4's continuation prompt says *"Focus only on adding in the new features / changes
below"*, with no linter or refactor.

## Independent sample (10 items, shared logic written differently)

1. **Local IPC:** `Vocara/control.rs` user-SID pipe (avoids F4); `Instance.kt` lock+`ATOMIC_MOVE`; Novara unguarded `:8731`.
2. **Atomic writes (missed F10):** `Vocara/store.rs` (`settings_locked`), `Instance.kt`/`WindowsSecretStore.kt`,
   `DatabaseKey.kt` (`AtomicFile`) vs `Novara/profiles.py:194,218` `write_text()`.
3. **Compose `Animations.kt` (missed F1):** `LocalAnimations` + `MOTION_MS = 300` in Sonora (93L), Prospera (16L), Ventura (40L).
4. **XML drawables (missed F1):** `ic_animation.xml` (864 B), `ic_palette.xml` (902 B) identical across Sonora/Prospera/Ventura.
5. **SQLite/Room:** 5 apps (`Prospera` v22, `Sonora` v21, `Ventura` v24, `Manhwara` `BEGIN IMMEDIATE` for `SQLITE_BUSY`, `Novara` `sqlite3`).
6. **OS secrets:** `WindowsSecretStore.kt` (DPAPI) vs `DatabaseKey.kt` (Keystore) — shared preserve-unreadable rule.
7. **Paced client (missed F3):** `Ventura/NominatimClient.kt` (106L) paces 1 req/s (`Mutex`), shares `HttpURLConnection` boilerplate, treats 429 as `Failed`.
8. **Keybindings:** `Vocara/keys.rs` vs `Manhwara/shortcuts.ts` — distinct stacks.
9. **Notices/diagnostics:** `Manhwara`/`Prospera` `Notices.kt`, `Vocara/diagnostics.rs` — unrelated; Vocara path-masking is a local lesson.
10. **EPUB/text:** `Novara/cleaning.py` vs `Sonora/PageFurniture.kt`/`EpubExtractor.kt` — distinct.

F's thesis holds: outside Compose look (plus `Animations.kt`, two drawables), overlap is operational
lessons (plus atomic writes, `SQLITE_BUSY`), not shareable code.

**Not reproduced:** 0 of 10 (F4 partly).
