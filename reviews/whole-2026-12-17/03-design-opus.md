# Three ways to get personal apps built and kept working

Written 18 December 2026 from `brief.md` and public web sources only. No design is chosen here. Labels like [S5] point to the source table at the end.

## Where the brief hints at an answer

I treated these as ideas to test, not as requirements.

| Place in the brief | What it hints at | What I did with it |
|---|---|---|
| "What the owner wants", third paragraph: one menu fix should reach every app | A shared set of controls that the owner's tools build and own | The *result* is a requirement. Owning the set is not. Only design 2 does that. |
| "What has gone wrong", bullet 1: three heights in one row passed the checks | Checking the screen as drawn, not just the code | The evidence supports this, so all three designs do it, in different amounts. |
| Bullet 2: 344 of 3,638 changes kept projects in step | Centralise everything | That is 9.5% of changes, and some are counted more than once. It limits what centralising can save (see design 2). |
| Bullet 3: 1,309 changes touched only progress notes | Write fewer notes | That is 36% of changes. Their value is unknown, so each design cuts them and watches what happens. |
| Last bullet, and the end of "What the owner pays today" | Compare several AI tools, or route work between them | Left open. No design depends on it. |

## What the research says

**Checking screens**
- AI models looking at screenshots miss a lot. In a November 2026 test, the best general model scored 0.37 out of 1 for finding faults. The strongest one on text layout still missed 28% of those faults [S1]. A larger benchmark found text overflow and overlap detection close to random [S2].
- A tool using the measured positions of controls was right about 76% of the time on Android display bugs. A general model given only screenshots did far worse [S3]. They were different systems, so this does not prove that measuring was the cause.
- Three mismatched heights is a measuring problem. It can be caught with arithmetic.

**Reviewing work**
- A fresh session reviews better than the session that did the work, but both are weak: 28.6% against 24.6% on a combined accuracy score [S4].
- A second company's model added variety but did not beat a good fresh session on code [S5].
- In one example, a build with a planner and separate tester cost $200 and 6 hours, against $9 and 20 minutes without. The result was better, but small layout faults remained. The authors later found the tester unnecessary for work the model already does reliably [S6].

**Ageing projects**
- When AI tools keep extending their own code, its structure got worse in 77% of runs. Better instructions gave a cleaner start but did not slow the decline [S7].
- In a second benchmark, most models avoided breaking working features in fewer than a quarter of tasks [S8].
- Having less code to own is therefore a real advantage.

**Instructions and tools**
- Instruction files raised cost by over 20% with little or no gain in success. Short, specific rules were followed [S9].
- A tool can get worse without notice. Claude Code did, through three separate changes between 4 March and 20 April 2026 [S10].

**Sharing controls**
- The best direct measurement found a form took 2 hours with a ready-made control set and 4.2 without. It covered eight people, and everyone did the slow version first [S11].
- I found no good measurement of one person sharing controls across many AI-built apps. Accounts of this are anecdotes, often promotional [S12].

## Facts that bind all three designs

- **Android installs are changing.** Google's checks on who made an app widen worldwide from January 2027, over several months. Private apps can still be installed by cable (ADB), through a free account covering up to 50 devices, or through a one-time setup with a one-day wait [S13]. The exact date for the owner's country was not stated.
- **Limits are shared.** Chat and coding draw on the same five-hour and weekly allowances on both Claude Pro and ChatGPT Plus [S14].
- **Subscription rules matter for the session manager.** Anthropic lets a person sign in to its unmodified tool with their own plan. It does not let other products route requests through that plan [S15].
- **Moving between PCs works the same way throughout.** Code lives in private version control and unfinished work is pushed at every stop. Personal data, secrets and device settings stay outside it, with a blank example file listing what each PC needs.

---

## Design 1: Stock parts, one app at a time

*The very small one. Nothing is built to support it.*

**The idea:** let Google, Microsoft and the browser makers maintain the controls, and stop keeping seven projects moving at once.

There are four rules, on one page:

1. **Use the platform's own controls.** Custom buttons, menus and dialogs are banned unless the owner asks for one by name. Each app has one short settings file for colours, spacing and text sizes.
2. **One app is open.** The others are parked. A parked app is touched only if it breaks, has a security problem, or the owner opens it.
3. **Pictures and measurements come first.** Before the owner sees a changed screen, the tool opens it with realistic data in light and dark, at normal and large text. It lists the height and position of every control in each changed row and checks that related figures agree. A fresh session then looks at the pictures.
4. **One "next step" line per app.** It is replaced, not added to, and saved with the work itself. Version history holds the rest.

### Day to day

The owner says what they want in the open app. They get a few pictures and an app to try, and answer "right" or say what is wrong. When they are content, they name the next app. On the other PC, they open the project and read one line.

The 4.5-hour check no longer delays a first look. It runs overnight, one job at a time, and what it catches is written down.

If a tool seems worse than usual, the owner has another tool repeat the same small job and compares.

### What it costs

- **Money:** €51 a month at first. If one paid tool proves enough, €22–23.
- **Setup:** one page of rules, then replacing custom controls in each app when its turn comes.
- **Owner's time:** choosing which app is open, and looking at pictures.

### What it gives up

- **Identical looks on Windows and Android.** Each follows its own platform.
- **Part of the "fix once" wish.** Screens built on web technology use a browser component that updates itself on Windows and on Android phones [S16], so improvements to stock web controls can arrive with no work. Native Android screens still need a small library update per app. A change to the owner's own colours or spacing must be made in each app.
- **Progress on several apps at once.** Some paid allowance may go unused.
- **Unusual controls,** even where they would be nicer.

### What would show it wrong

- More than 2 of the first 10 handovers have a fault visible on opening.
- The owner asks for the same control change in two or more apps three times within eight weeks.
- Parked apps need rescuing more than once a month.
- The owner keeps wanting a second app open, or keeps asking for exceptions to stock controls.

---

## Design 2: One house

*The owner's tools build and own the shared part.*

**The idea:** put all the apps in one project with one set of controls. There are no versions to keep in step, because every app always uses the current one.

- **One interface, built with web technology,** used inside both Windows and Android apps. The set starts from stock browser controls and adds only what several apps need.
- **The working parts stay as they are.** Live audio stays in Rust, Android background work in Kotlin or Java, and existing Python where it works. Only the screens move.
- **A gallery app** shows every control in every state: light, dark, long text, large text, keyboard focus.
- **One rule for shared changes:** whoever changes a control rebuilds every app and fixes whatever broke in the same piece of work.

The main alternative base is Compose Multiplatform, which suits Kotlin. It is listed as stable on Android and desktop, but its Windows screen-reader support relied on a Java add-on that is off by default [S17]. That page is two years old, so the choice should be tested on one real screen first.

### Day to day

The owner says "menus should respond to arrow keys". The menu is fixed once. Every app is rebuilt, measured and photographed, and the owner sees only the screens that changed. One command installs the new builds on the PC and, when connected, the phone.

Ordinary requests touch one app and run only that app's quick checks. Full rebuilds run overnight, one at a time to protect memory. The stored pictures also show when a new model has started making things worse.

There is one place to pick up work on either PC, and one short list of next steps.

### What it costs

- **Money:** €51 a month. An optional month of Claude Max in place of Pro would bring that month to about €138, using a third-party report of €109 including VAT [S18].
- **Moving in:** this is the real cost, and it is unknown. Teams report that checking a moved interface against the old one takes most of the human effort. One overran its four-to-six-week plan [S19].
- **A rough limit on the payback:** if changes cost about the same effort, removing *all* syncing frees at most 9.5% of capacity. Each week of full capacity spent moving in would take about 10.6 weeks to earn back. A month would take about ten. This leaves out the value of consistency, which may be the better reason to do it.
- **Owner's time:** heavy early on, as every screen needs approving again.

### What it gives up

- **New features** while the move is under way.
- **Isolation.** One bad shared change can affect every app. Apps stay separately installed, so the last good copy keeps working.
- **Some native Android feel.**
- **Easy background work on Android.** Reading aloud and recording walks need their own native code. One ready-made add-on has a single owner, and the type of background work it uses is limited to six hours in total [S20].

### What would show it wrong

Move one modest app first, then stop and look:

- It uses more than three weeks of full capacity.
- The owner, comparing old and new side by side, prefers the old one.
- A menu improvement still needs edits inside individual apps.
- In the following two months, shared changes break an app the owner was not working on more than twice.
- Reading aloud, walk recording or live audio becomes less reliable.

---

## Design 3: Borrow first, own only the difference

*Other projects' maintainers own most of the software.*

**The idea:** the cheapest app to maintain is one somebody else maintains. For each need, try an existing app first. Build only what is missing, as a setting, an add-on, a small companion or, as a last resort, a short list of changes to their code.

These are starting points, not tested matches:

| Need | Candidate | Main doubt |
|---|---|---|
| Comics | Mihon on Android, Suwayomi on desktop [S21] | Two apps with two looks |
| Web novels to EPUB | lightnovel-crawler [S21] | Whether it covers the owner's sites |
| Books aloud | Readest, on Android and Windows [S21] | Read-aloud quality not checked |
| Finances | Actual Budget [S21] | Automatic bank links need a server reachable over HTTPS, which clashes with having no backend |
| Walks | OpenTracks [S21] | Its old GitHub home is archived and work has moved elsewhere. Showing all past walks on one map not checked |
| App volumes and microphone | EarTrumpet for volumes [S21]; Formant or a noise-removal plugin for the microphone [S22] | Two tools instead of one, and the microphone options were seen only in search results |
| AI usage | Several free Windows trackers [S22] | They track usage. Managing sessions may still need building |

### Day to day

For a new wish, the tool brings back two or three existing apps with their last update, permissions, where data goes and what is missing. The owner uses one for a week. Then they keep it, ask for a small addition, or say "build it".

Most maintenance becomes accepting updates. Before an update goes in, data is backed up. If the owner has changed that app's code, each change is kept as a plain description plus the code, so it can be redone on the new version. Current apps stay in use until a replacement has passed its week.

### What it costs

- **Money:** up to €51 a month, perhaps less as building shrinks. The candidates' code is free. Optional services may not be, and I could not confirm the bank-link price.
- **Setup:** a week's trial per app, plus moving data across.
- **Owner's time:** more trying and deciding, less reporting of faults.
- **Upkeep of changed copies:** one company says AI cut this from weeks to days, but that is one case from a company selling AI [S23].

### What it gives up

- **A consistent interface.** This is the design's biggest failure against the brief. Borrowed apps will look and behave differently, and a better menu in one does nothing for another.
- **Control.** Maintainers can change direction, move or stop.
- **Some privacy certainty.** Each app needs checking for what it sends out.
- **Work already done** on apps that get replaced, and some of the pleasure of having things exactly right.

### What would show it wrong

- Fewer than three of the seven needs survive a week with a borrowed app.
- The owner's fault reports become mostly "this doesn't match my other apps".
- Any kept app needs more than three changes to its own code, or redoing them takes longer than the feature did.
- Two updates in three months break something the owner relies on.
- An app sends personal data somewhere that cannot be switched off.

---

## Side by side

| | 1. Stock parts | 2. One house | 3. Borrow first |
|---|---|---|---|
| Who maintains the controls | Platform makers | The owner's tools | Each app's maintainers |
| Right at first sight | Checks on every changed screen | Strongest checks, after the move | Mature apps, but imperfect fit |
| One fix reaches every app | Partly | Yes | No |
| Same look everywhere | Within each platform | Yes | No |
| Work before any benefit | Almost none | Large | A week per app |
| Monthly cost | €51, perhaps €22–23 | €51, perhaps one month near €138 | Up to €51 |
| Biggest risk | Too plain, too slow | The move never pays back | The apps never feel like the owner's |

**What would help decide:**

1. How many of the last 20 first looks needed a second? Every design needs this as its starting point.
2. How many of the 344 syncing changes concerned the interface? Few would weaken the case for design 2.
3. Which apps does the owner actually open each week?

The older PC's records could help with the first two. All the numeric limits above are my own proposals, not findings.

## Sources

**Strength** means how far a source supports the point made here. **Read** shows how much I saw: *page* means a tool read the page and reported back, sometimes only in part; *excerpt* means search results only.

| | Source and date | Strength | Read |
|---|---|---|---|
| S1 | [ScreenProof](https://arxiv.org/abs/2611.10234), 6 Nov 2026 | Medium: 2,765 screenshots, but a preprint whose authors tested their own tool, with many planted faults | Page, partly |
| S2 | [UI-Lens](https://openaccess.thecvf.com/content/CVPR2026/html/Xiang_UI-Lens_Assessing_General_MLLMs_Potential_to_Automate_UI_Display_Quality_CVPR_2026_paper.html), CVPR 2026 | Medium to strong: peer reviewed, 4,759 pages, 10 models; mainly Chinese screens | Excerpt; page refused |
| S3 | [Setting-related display bugs](https://arxiv.org/html/2607.04120), 5 Jul 2026 | Medium: 98 bugs reported, 67 confirmed by developers; preprint, 29 apps. The screenshot-only figure (24 of 273) is less certain | Page, partly |
| S4 | [Cross-Context Review](https://arxiv.org/html/2603.12123v1), 12 Mar 2026 | Weak to medium: one author, 30 items, planted errors | Page |
| S5 | [When Does a Second Model Help?](https://arxiv.org/abs/2610.01471), 6 Oct 2026 | Weak to medium: same author and items as S4 | Page, partly |
| S6 | [Anthropic: harness design](https://www.anthropic.com/engineering/harness-design-long-running-apps), 24 Mar 2026 | Medium: detailed and frank, but a vendor's own few examples | Page |
| S7 | [SlopCodeBench](https://arxiv.org/html/2603.24755), version of 7 May 2026 | Medium: 36 problems, 15 models; Python only, preprint | Page |
| S8 | [SWE-CI](https://arxiv.org/html/2603.03823), version of 1 Apr 2026 | Medium: 100 tasks, 20 models; preprint. The two Claude Opus models did better, above half | Page |
| S9 | [Evaluating AGENTS.md](https://arxiv.org/html/2602.11988), Feb 2026, revised 29 Sep 2026 | Medium to strong: 438 tasks, four tool pairs; Python only, older models | Page |
| S10 | [Anthropic postmortem](https://www.anthropic.com/engineering/april-23-postmortem), 23 Apr 2026 | Strong for what happened: the vendor admitting fault | Page |
| S11 | [Sparkbox: design system value](https://sparkbox.com/foundry/design_system_roi_impact_of_design_systems_business_value_carbon_design_system), undated | Weak: eight developers, one form, no random order | Page |
| S12 | [Four apps from one project](https://dev.to/jofflin/shipping-4-apps-solo-from-one-turborepo-340e), 20 Jul, probably 2026; [90 apps](https://dev.to/mashi_mashi_3092153ef1ab5/what-i-learned-shipping-90-mobile-apps-with-ai-coding-agents-13lk), 2 Aug, probably 2026 | Weak: no measurements, both promotional | Page |
| S13 | [Android verification FAQ](https://developer.android.com/developer-verification/guides/faq), latest entry 30 Nov 2026; [Help Net Security](https://www.helpnetsecurity.com/2026/11/20/android-developer-verification-power-users/), 20 Nov 2026 | Strong on the routes. Medium on timing: [another report](https://www.androidcentral.com/apps-software/google-play-store/androids-sideloading-freedom-is-about-to-get-a-lot-more-complicated-worldwide) gives 1 Mar 2027 for full enforcement | Page; third link excerpt |
| S14 | [OpenAI shared limits](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits), Dec 2026; [Claude plan limits](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan), date not recorded | Strong on the rules; neither gives amounts | Page |
| S15 | [Claude Code legal page](https://code.claude.com/docs/en/legal-and-compliance), undated | Strong: official. It does not name scripted use | Page |
| S16 | [WebView2 distribution](https://learn.microsoft.com/en-gb/microsoft-edge/webview2/concepts/distribution), undated; [Android WebView](https://developer.chrome.com/docs/webview), updated 18 Dec 2024 | Strong that the component updates itself. That controls improve as a result is my inference | Excerpt; page |
| S17 | [Supported platforms](https://kotlinlang.org/docs/multiplatform/supported-platforms.html), 10 Sep 2025; [desktop accessibility](https://kotlinlang.org/docs/multiplatform/compose-desktop-accessibility.html), 3 Dec 2024 | Medium: official but old | Page |
| S18 | [MACCUS price record](https://maccus.fr/en/claude-subscription-plans/), prices seen 28 Sep 2026 | Weak to medium: third party, with one conflicting line | Excerpt |
| S19 | [Meltwater](https://underthehood.meltwater.com/blog/2026/08/26/how-ai-assisted-our-legacy-cleanup/), 26 Aug 2026; [LaunchDarkly](https://launchdarkly.com/blog/building-a-software-factory-on-our-scariest-code/), Aug 2026; [GFT account](https://pl.linkedin.com/in/adam-tomaszewski-scrum-master), undated | Weak: company and personal accounts of larger systems | Excerpt |
| S20 | [Background service add-on 0.5.3](https://docs.rs/crate/tauri-plugin-background-service/0.5.3), 19 May 2026; a newer 1.0.1 exists | Medium: its own documentation, not the newest version | Page |
| S21 | [Mihon](https://github.com/mihonapp/mihon), 25 Oct; [Suwayomi](https://github.com/Suwayomi/Suwayomi-Server), 21 Nov; [lightnovel-crawler](https://github.com/lncrawl/lightnovel-crawler), 3 Aug; [Readest](https://github.com/readest/readest), 26 Nov; [Actual](https://github.com/actualbudget/actual), 1 Dec, and its [bank guide](https://actualbudget.org/docs/advanced/bank-sync/enable-banking); [OpenTracks](https://github.com/OpenTracksApp/OpenTracks), archived 24 Aug 2025; [EarTrumpet](https://github.com/File-New-Project/EarTrumpet), now updated through the Microsoft Store | Strong that they exist. Weak that they fit: none was tried. Dates are latest releases, with the year mostly not shown | Page |
| S22 | [Formant](https://alternativeto.net/software/formant/about/); [noise-removal plugin](https://www.github.com/werman/noise-suppression-for-voice); [Win-CodexBar](https://github.com/nesszer/Win-CodexBar); [Tally](https://github.com/EcomCJ/Tally); all undated | Weak: upkeep and quality not checked | Excerpt |
| S23 | [Cohere on changed copies](https://cohere.com/blog/automating-fork-maintenance-with-ai-agents), 25 Jun 2026 | Weak: one vendor case, no failure rate | Page |

### What I could not settle

- What each subscription buys in everyday app work. The companies publish no amounts.
- How Google's plan compares. I found mostly forum posts and third-party guides.
- How long design 2's move would take at this scale.
- Whether any borrowed app suits the owner. Only using it will tell.
