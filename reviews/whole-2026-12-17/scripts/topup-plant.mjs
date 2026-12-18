// Plants each fault in a copy of the top-up's scripts and says whether that script's test sees it.
// Usage, from the repository's root: node reviews/whole-2026-12-17/scripts/topup-plant.mjs <ab|git|claude|agy|compare|runners|history>
// A new script adds its own list under its name (topup-<name>.mjs, topup-<name>.test.mjs).
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// [what is wrong, the text as it is, the text planted]
const FAULTS = {
  history: [
    ["changed total accepted","b[key] !== expected","false"],
    ["different commit accepted","m.hash.startsWith(p.commit.split('@')[1]) && ",""],
    ["shorter pointer list accepted","length !== old.missCommitPointers.length","length < old.missCommitPointers.length"],
    ["summary retained","id === 'da1072e'","false"],
    ["tags counted twice","&& possiblePrior ? 'tag'","&& false ? 'tag'"],
    ["equal outcomes merged","source ? 'earlier'","source || possiblePrior ? 'earlier'"],
    ["missing original discarded","originals.has(expected + '.' + signature) ? expected : null","expected ?? null"],
    ["zero counted as run","if (!run.ran)","if (false)"],
    ["repeat pointer lost","seen.set(signature,ref);",""],
    ["wrong seconds","minutes*60","minutes"],
    ["hours treated as seconds","tail ? seconds","/\\d+ h\\b/.test(text) ? 3600 : tail ? seconds"],
    ["split record skipped","id === '2ab5e3e'","false"],
    ["suite runtime omitted","suiteTimes.push","[].push"],
    ["faults counted as bugs","return 'weakCheck';","return 'productCandidate';"],
    ["unknown becomes a check","[...hints][0] ?? 'unclear'","[...hints][0] ?? 'weakCheck'"],
    ["adoption counts as opportunity","commits.slice(i+1)","commits.slice(i)"],
    ["sync counted","!/^(?:sync|copy|carry|update)","!/^(?:copy|carry|update)"],
    ["merge counted","c.parents.length < 2","true"],
    ["wrong consumer revision","blobs.get(h)?.includes(marker)","true"],
    ["sample too broad","next.slice(0,3)","next"],
    ["future review leaks into baseline","project === 'house-style' ? revision : 'HEAD'","'HEAD'"],
  ],
  runners: [
    ["old calls count","e.t < WINDOW_B || ",""],
    ["guard counts as run"," && e.refusal === null",""],
    ["missing result counts"," || !ran.has(e.id)",""],
    ["manual counted as automatic","? 'manual'","? 'reachable'"],
    ["prose lost","docs.includes(name)","false"],
    ["sibling looks pinned","type:'live'","type:'pinned'"],
    ["a copy looks live","type:'pinned'","type:'live'"],
    ["nested scripts skipped","follow(next);","continue;"],
    ["dead imports followed","clean(tree[file])","tree[file]"],
    ["all folders discovered","file.startsWith(prefix) && ",""],
    ["dynamic call lost","r.unresolved.push(here(m));\n        // Agora","void m;\n        // Agora"],
    ["instrumentation folded into unit tests","name === 'testDebugUnitTest' && set === 'test'","name === 'testDebugUnitTest'"],
    ["build skips JVM tests","['build','check','test']","['check','test']"],
    ["check skips JVM tests","['build','check','test']","['build','test']"],
    ["direct test skips JVM tests","['build','check','test']","['build','check']"],
    ["excluded modules included","jvm.has(src[1])","true"],
    ["non-JVM plugin treated as JVM","if (plugin.test(config))","if (config)"],
    ["wrong JVM source set","jvm.has(src[1]) && set === 'test'","jvm.has(src[1])"],
    ["module scope ignored","(module && src[1] !== module)","false"],
    ["module build takes unrelated reports","if (aggregateBuild &&","if (roots['gradle.build'] &&"],
    ["excluded task counted"," && !['-x','--exclude-task'].includes(args[i-1])",""],
    ["direct test request lost","filter(a => gradle.test(a))","filter(a => a !== 'test' && gradle.test(a))"],
    ["no shared tests","&& shared.test(config)","&& false"],
    ["pytest outside testpaths","dirs.some(dir => p.startsWith(dir))));\n  }\n  for (const m of dev","true));\n  }\n  for (const m of dev"],
    ["all crates count","p.endsWith('.rs') && dirs.some(dir => p.startsWith(dir))","p.endsWith('.rs')"],
    ["unsafe relative pointer","s === '..' || ",""],
  ],
  ab: [
    ['a refused command counts as written', "  if (use.result?.refusal) return [];\n", ''],
    ['heredoc bodies read as commands', "const s = withoutHeredocs(command);", "const s = command;"],
    ['the word after -e read as a file', " && !takes(plain[i - 1])", ''],
    ['variables not put in', "return expandVariables(segments);", "return segments;"],
    ['blocks in braces not opened', "(ch === '{' && /\\s/.test(s[i + 1] || ''))", 'false'],
    ['every brace ends a command', "(ch === '{' && /\\s/.test(s[i + 1] || ''))", "ch === '{'"],
    ['a commit in any git words', "if (verb === 'commit' || verb === 'push') {", "if (verb) {"],
    ['answer sorted before sign-off', "lastSay && isShowing(lastSay) ? 'signoff' : lastSay && isAsking(lastSay) ? 'answer'", "lastSay && isAsking(lastSay) ? 'answer' : lastSay && isShowing(lastSay) ? 'signoff'"],
    ['the latest signal finds', "open.find((s) => s.who", "open.findLast((s) => s.who"],
    ['wide words hide a check', "open.find((s) => s.who !== 'ownerWide') ?? ", ''],
    ['wide words told as the rubric\'s', "who: m.strict ? 'owner' : 'ownerWide'", "who: 'owner'"],
    ['bare negations are faults', "didn'?t|do(?:es)?\\s+not|did\\s+not)\\s+(?:\\w+ly\\s+)?(?:work|", "didn'?t|do(?:es)?\\s+not|did\\s+not)(?:\\s+(?:\\w+ly\\s+)?)(?:\\w+|"],
    ['no problem is a problem', "(?<!\\b(?:no|not\\s+an?|without(?:\\s+any)?)\\s+(?:(?:more|other|further|big|real)\\s+)?)", ''],
    ['a started command has ended', "hasRun(use) && !use.result.pending;", "hasRun(use);"],
    ['a started test passed', "isCheck(u) && hasEnded(u) && ", "isCheck(u) && hasRun(u) && "],
    ['a started gate has missed', "u.tool === 'shell' && hasEnded(u)) {", "u.tool === 'shell' && hasRun(u)) {"],
    ['any pending value accepted', "(e.pending === undefined || (e.pending === true && e.refusal === null))", "true"],
    ['a failed push counts', "use.result.ok && !HOOK_LINE_RE", "!HOOK_LINE_RE"],
    ['a piped push\'s failure unseen', " && !GIT_FAILED_RE.test(use.result.text)", ''],
    ['a push behind a refused commit counts', " && !HOOK_LINE_RE.test(use.result.text) && !GIT", " && !GIT"],
    ['an invalid call is not counted', "if (e.refusal === 'invalid') b.invalid++;", "if (e.refusal === 'invalid') b.denied++;"],
    ['a bracket stays on the last word', "ch === ')' && !inner) {", "ch === ')' && !started) {"],
    ['an inner bracket ends the command', "if (ch === '(') inner++;", ''],
    ['-Pattern\'s word read as the file', "? /^-pattern$/i :", "? /^-none$/i :"],
    ['PowerShell tests unseen', "\\btests[\\\\/]\\S+", "\\btests\\/\\S+"],
    ['Rust tests unseen', "|\\bcargo\\s+test\\b", ''],
    ['installing pytest is a test', "(?<!\\binstall\\b[^\\n;|&]*)", ''],
    ["a filter's item read as a program", " || name.startsWith('$_')", ''],
    ['a looked-at test counts as run', " && !onlyLooks(use.command);", ';'],
    ['git refusals need an error flag', "if (!isGit(u) || ", "if (!isGit(u) || u.result.ok || "],
    ['the next refused commit counts as the mend', "if (gitWentThrough(next)) {", "if (true) {"],
    ['wide leaves out strict', "wide: strict || (", "wide: (!strict && "],
    ['a missing part becomes 0', "b.opening[p].push(s.opening[p])", "b.opening[p].push(s.opening[p] ?? 0)"],
    ['edited files still count as searched', " && !edited.some((x) => x.index > run.last && samePath(x.path, p))", ''],
    ['start files count as searched', "!isStartFile(p) && ", ''],
    ['samples written anywhere', "if (insideRepository(folder)) throw", "if (false) throw"],
    ['the key holds no label apart', "({ n: i + 1, text: x.text, label: '' })", "({ n: i + 1, text: x.text, label: '', auto: x.auto })"],
    ['free text let through', "if (!WORD_RE.test(text)) refuse('free text', where);", ''],
    ['window A not held', "if (m.t < WINDOW_A) continue;\n      const c", "const c"],
    ['a failed edit counts as written', "use.path && use.result?.ok !== false ?", "use.path ?"],
    ['the CLI denied, the owner blamed', "if (e.refusal === 'denied') b.denied++;", "if (e.refusal === 'denied') b.declined++;"],
  ],
  git: [
    ['a wrapped line begins an item', "else if (open) open.text += ` ${line.trim()}`;", ''],
    ['an old item answers for many', "    if (at !== -1) left.splice(at, 1);\n    return at === -1;\n  });\n}", "    return at === -1;\n  });\n}"],
    ['the widest kind names the unit', "const NARROWEST = ['screen', 'round', 'stage', 'part'];", "const NARROWEST = ['part', 'stage', 'round', 'screen'];"],
    ['a merge has roles', "if (commit.parents.length > 1) return [];", ''],
    ['a plan agreed confirms', " && !PLAN_RE.test(subject)", ''],
    ['no look asked is a word', " && !NO_LOOK_RE.test(i.text)) || (touches", ") || (touches"],
    ['feedback in a code subject', "touchesStatus && (tellsFeedback(subject)", "(tellsFeedback(subject)"],
    ['rework after the word', "if (c.roles.includes('confirmed')) phase.set(c.unit, 'confirmed');\n    else if", "if"],
    ['a call takes any repository in its time', "call.repos.length ? call.repos.includes(project) : ", ''],
    ['the author time left out', "[c.at, c.ct].some(", "[c.ct].some("],
    ['several sessions, the first taken', "if (found.length !== 1) c.join", "if (!found.length) c.join"],
    ['a session of another project is near', "if (s.project !== c.project) return [];", ''],
    ['signals from before the last commit', "last.get(s) ?? -Infinity", "-Infinity"],
    ['wide words contradict a message', "observed === 'ownerWide' ? 'stated' : 'conflict'", "'conflict'"],
    ['wide words are not the owner\'s', "stated.includes(observed === 'ownerWide' ? 'owner' : observed)", "stated.includes(observed)"],
    ['caught by a check is a finding', "\\b(?:found|finds|showed|shows|fails?|failed)\\b|", "\\b(?:found|finds|showed|shows|fails?|failed)\\b|\\bcaught by\\b|"],
    ['an outcome in the showing itself', "const later = list.slice(first + 1);", "const later = list.slice(first);"],
    ['both in one commit is the owner\'s no', "has('corrected') && has('confirmed') ? 'ambiguous'", "false ? 'ambiguous'"],
    ['the kit copy is a screen', "!KIT_RE.test(path) && ", ''],
    ['moved motion is new', " && !gone.has(l)", ''],
    ['reading own-parts is running it', "const at = words.findIndex((w) => /^(?:.*\\/)?node(?:\\.exe)?$/.test(normPath(w)));", "const at = 0;"],
    ['rule 14 before it was there', "c.ct > reached && ", ''],
    ['a count of none is a finding', ".replace(NONE_RE, ' ')", ''],
    ['a review to come found it', "withoutAhead(message.replace(/\\s+/g, ' '))", "message.replace(/\\s+/g, ' ')"],
    ['browser review steps are a finding', "\\bbrowser\\s+review\\b(?!\\s+(?:at|steps|url)\\b)", "\\bbrowser\\s+review\\b"],
    ['feedback to come is received', "FEEDBACK_RE.test(withoutAhead(text))", "FEEDBACK_RE.test(text)"],
    ['the next step tells feedback', "/^(?:round|done this session|in flight)/", "/^(?:round|done this session|in flight|exact next step|waiting on the owner)/"],
    ['a field label within § Done', "return inNow ? line", "return true ? line"],
    ['a closing commit is of the next round', "const closed = closes ?", "const closed = false ?"],
    ['the § Done item names no unit', "unitClosed(c, before, after) ?? nameOf", "nameOf"],
    ['a unit in passing is the item\'s', "unitsIn(title ?? text)", "unitsIn(text)"],
    ['rework after a deferral', "phase.set(c.unit, 'deferred');", ";"],
    ['shown anew is not open', "phase.get(c.unit) !== 'confirmed') phase.set", "!phase.has(c.unit)) phase.set"],
    ['hashes past the outcome', "later.slice(0, ended ? later.indexOf(ended) + 1 : undefined)", "later"],
    ['an unmatched episode holds its unit', "hashes: [shortHash(list[confirmedAt])]", "hashes: list.map(shortHash)"],
    ['commits with no role not listed', "    counted.push(", "    if (c.roles.length) counted.push("],
    ['unjoined commits not in rule 14\'s rows', "      rule14.rows.push(", "      if (c.session !== null) rule14.rows.push("],
    ['window A not held for commits', "if (c.ct < WINDOW_A || c.parents.length > 1) continue;", "if (c.parents.length > 1) continue;"],
    ['the output not checked', "return assertClean({", "return ((x) => x)({"],
  ],
  claude: [
    ['an agent\'s queued words are the owner\'s', "a.origin?.kind === 'human' && !a.isMeta", "a.commandMode === 'prompt'"],
    ['every origin is the owner', "o.origin ? o.origin.kind === 'human' : ", "o.origin ? true : "],
    ['words without an origin dropped', ": !isSystemNoise(text) && !SHELL_ECHO_RE.test(text.trim()))", ": false)"],
    ['shell echoes are words', " && !SHELL_ECHO_RE.test(text.trim())", ''],
    ['the harness\'s notes are words', "o.type === 'user' && !o.isMeta && ", "o.type === 'user' && "],
    ['a summary is words', " && !o.isCompactSummary", ''],
    ['side chains read', " || o.isSidechain) continue;", ") continue;"],
    ['the paste\'s tags kept', ".replace(/<\\/?pasted_content\\b[^>]*>/g, '')", ''],
    ['queued words told as typed', "textOf(a.prompt), 'queued')", "textOf(a.prompt), 'typed')"],
    ['left in the file\'s order', "return events.sort((a, b) => a.t - b.t);", "return events;"],
    ['a command\'s outcome is a second one', "const slash = COMMAND_RE.exec(textOf(o.content));", "const slash = o.commandRun ? [0, o.commandRun.command] : COMMAND_RE.exec(textOf(o.content));"],
    ['a command quoted by the owner is run', "const slash = o.origin ? null : COMMAND_RE", "const slash = COMMAND_RE"],
    ['every hook is the guard', "isGuardText(text) ? 'guard' : 'otherHook'", "'guard'"],
    ['a hook\'s line quoted is a refusal', "const HOOK_RE = /^PreToolUse", "const HOOK_RE = /PreToolUse"],
    ['a refusal without an error', "const refusal = ok ? null : refusalOf(", "const refusal = refusalOf("],
    ['the CLI\'s denial is no refusal', "is blocked/.test(text)) return 'denied';", "is blocked/.test(text)) return null;"],
    ['a blocked command counts as run', "? 'denied' : 'invalid';", "? null : 'invalid';"],
    ['a wrong input is a denial', "? 'denied' : 'invalid';", "? 'denied' : 'denied';"],
    ['a missed edit is a denial', "if (tool === 'shell' && text", "if (text"],
    ['a background start has ended', "(name === 'Monitor' || isText(more?.backgroundTaskId))", "name === 'Monitor'"],
    ['a watch has ended', "(name === 'Monitor' || isText(more?.backgroundTaskId))", "isText(more?.backgroundTaskId)"],
    ['a refused watch is pending', "const pending = ok && ", "const pending = "],
    ['a side chain\'s opening read', "if (o.isSidechain || o.message", "if (o.message"],
    ['the CLI\'s own message ends the opening', " || o.message?.model === '<synthetic>') continue;", ") continue;"],
    ['a prompt in one string is nothing', "isText(prompt) ? [prompt] : prompt;", "prompt;"],
    ['the hook\'s heading kept', "text: refusal ? text.replace(HOOK_RE, '') : text", "text"],
    ['Monitor is no shell', "Monitor: 'shell', ", ''],
    ['a declined question answered', "if (name !== 'AskUserQuestion' || !ok) return;", "if (name !== 'AskUserQuestion') return;\n    if (!ok) ownerSays(t, text, 'question');"],
    ['the notes to an answer lost', ", ...Object.values(more?.annotations ?? {}).map((n) => n?.notes)]", "]"],
    ['the first usage holds', "if (calls.has(id)) Object.assign(calls.get(id), size);", "if (calls.has(id)) ;"],
    ['cache reads left out', " + (u.cache_read_input_tokens || 0)", ''],
    ['the CLI\'s own message is the model\'s', "if (model === '<synthetic>') return;", ''],
    ['a tool use twice', " || tools.has(x.id)) continue;", ") continue;"],
    ['the line below the limit warns', ": past \\d+k/; // context.mjs", "/; // context.mjs"],
    ['the hook\'s own record warns too', "(a.type === 'hook_success' && a.hookEvent === 'UserPromptSubmit')", "a.type === 'hook_success'"],
    ['a late listing is the opening\'s', "if (o.type === 'assistant') break;", ''],
    ['nothing recorded is 0', "OPENING_PARTS.map((p) => [p, null])", "OPENING_PARTS.map((p) => [p, 0])"],
    ['deferred tools count as given', ".filter((t) => !t.defer_loading)", ''],
    ['half the schemas told as all', "else opening.toolSchemas = null;", ''],
    ['the last request\'s shape', "shape ??= o.shape;", "shape = o.shape;"],
    ['copies read twice', "if (o.uuid && seen.has(o.uuid))", "if (false)"],
    ['a script\'s session is the owner\'s', "[...entries].every((e) => e.startsWith('sdk'))", "false"],
    ['old sessions kept', "else if (events.at(-1).t < SINCE) leftOut.beforeWindow++;", ''],
    ['other projects read', "group !== 'house' || ", ''],
    ['samples always drawn', "if (samples) {", "if (true) {"],
    ['a mistyped option let through', "else throw new Error(`not an option", "else if (false) throw new Error(`not an option"],
  ],
  agy: [
    ['Specs left out of house projects', "if (/(?:^|[\\\\/])Coding[\\\\/]Specs$/i.test(s)) return { project: 'Specs', group: 'house' };", ''],
    ['unknown USER_INPUT source counted as owner', "if (src && src !== 'USER_EXPLICIT' && src !== 'USER_QUEUED') continue;", ''],
    ['unlabelled system noise counted as owner', "if (!src && isSystemNoise(raw)) continue;", ''],
    ['queued words told as typed', "via: src === 'USER_QUEUED' ? 'queued' : 'typed'", "via: 'typed'"],
    ['events left out of time order', "return events.sort((a, b) => a.t - b.t);", "return events;"],
    ['slash commands from history dropped', "for (const s of slashes) events.push(s);", ''],
    ['slash command keeps leading slash', ".replace(/^\\//, '').toLowerCase()", ".toLowerCase()"],
    ['cache reads left out of context', " + (o.cache_read_tokens || 0)", ''],
    ['tool results paired LIFO instead of FIFO', "const use = pending.shift();", "const use = pending.pop();"],
    ['orphan result not counted', "bump(dropped, 'resultsWithoutUse');", ''],
    ['every hook refusal is the guard', "isGuardText(text) ? 'guard' : 'otherHook'", "'guard'"],
    ['hook heading kept in refusal text', "const text = refusal ? rawText.replace(HOOK_RE, '') : rawText;", "const text = rawText;"],
    ['refusal classified even on ok result', "const refusal = ok ? null : (refusalOf(rawText) ?? (o.status === 'INVALID' ? 'invalid' : null));", "const refusal = refusalOf(rawText) ?? (o.status === 'INVALID' ? 'invalid' : null);"],
    ['RUNNING command not marked pending', "const isPending = ok && o.status === 'RUNNING';", "const isPending = false;"],
    ['INVALID status not classified as invalid', " ?? (o.status === 'INVALID' ? 'invalid' : null)", ''],
    ['non-empty error hides content git refusal', "return `${err}\\n${content}`;", "return err;"],
    ['prefix-matching content duplicated after error', "if (c.startsWith(e)) return content.trimStart();", ''],
    ['mixed step_index call numbering collides', "const id = `c${++callSeq}`;", "const id = o.step_index !== undefined ? `c${o.step_index}` : `c${++callSeq}`;"],
    ['multiline ask_question continuation lost', "else if (inAnswer && line.trim()) {", "else if (false) {"],
    ['user decline not classified', "return 'declined';", "return null;"],
    ['CLI permission denial not classified', "return 'denied';", "return null;"],
    ['run_command non-zero exit_code ignored', "if (exitCode !== null && exitCode !== 0) ok = false;", ''],
    ['run_command exit code in text ignored', "const m = EXIT_RE.exec(content);", "const m = null;"],
    ['run_command without CommandLine stays shell', "isText(args.CommandLine) ? { tool: 'shell', command: args.CommandLine } : { tool: 'other' }", "{ tool: 'shell', command: '' }"],
    ['truncated_fields content ignored', "const truncated = Array.isArray(o.truncated_fields) && o.truncated_fields.includes('content');", "const truncated = false;"],
    ['ask_question answers lost', "if (use.name === 'ask_question' && ok) {", "if (false) {"],
    ['declined ask_question emits owner words', "if (use.name === 'ask_question' && ok) {", "if (use.name === 'ask_question') {"],
    ['below-limit context line warns', ": past \\d+k/; // context.mjs", "/; // context.mjs"],
    ['non-SDK system message warns', "o.source === 'SYSTEM_SDK' && isText(o.content)", "isText(o.content)"],
    ['compact log chosen over full log', "const logPath = existsSync(fullPath) ? fullPath : existsSync(compactPath) ? compactPath : null;", "const logPath = existsSync(compactPath) ? compactPath : existsSync(fullPath) ? fullPath : null;"],
    ['missing opening parts become 0', "OPENING_PARTS.map((p) => [p, null])", "OPENING_PARTS.map((p) => [p, 0])"],
    ['subagent sessions included', "if (meta && (meta.parentId || meta.nestingDepth > 0)) {", "if (false) {"],
    ['old sessions kept', "else if (events.at(-1).t < SINCE) leftOut.beforeWindow++;", ''],
    ['other projects read', "if (group !== 'house') continue;", ''],
    ['samples always drawn', "if (samples) {", "if (true) {"],
    ['mistyped CLI option let through', "else throw new Error(`not an option", "else if (false) throw new Error(`not an option"],
  ],
  compare: [
    ['wrong contract accepted for claude', "if (claude.contract !== CONTRACT) throw", "if (false) throw"],
    ['wrong contract accepted for agy', "if (agy.contract !== CONTRACT) throw", "if (false) throw"],
    ['non-claude report accepted as claude', "if (claude.cli !== 'claude') throw", "if (false) throw"],
    ['non-agy or codex report accepted as agy', "if (agy.cli !== 'agy') throw", "if (false) throw"],
    ['mismatched windows accepted', "if (claude.windows?.a !== agy.windows?.a || claude.windows?.b !== agy.windows?.b) {", "if (false) {"],
    ['head mismatch ignored', "mismatches.push({ project, claude: c, agy: a });", ''],
    ['claude window does not beat agy interval', "if (cJoin === 'window' && aJoin === 'interval') return { cli: 'claude', join: 'window', windowOverInterval: true };", ''],
    ['agy window does not beat claude interval', "if (aJoin === 'window' && cJoin === 'interval') return { cli: 'agy', join: 'window', windowOverInterval: true };", ''],
    ['same-rank both-CLI join picks claude instead of ambiguous', "return { cli: 'both', join: 'ambiguous', windowOverInterval: false };", "return { cli: 'claude', join: cJoin, windowOverInterval: false };"],
    ['ambiguous non-match downgraded to unmatched', "const join = (cJoin === 'ambiguous' || aJoin === 'ambiguous') ? 'ambiguous' : 'unmatched';", "const join = 'unmatched';"],
    ['mergeRows sorts by hash breaking chronological order', "for (const { claude: c, agy: a } of byKey.values()) {\n    const base = c ?? a;\n    const resolved = resolveCliJoin(c?.join ?? 'unmatched', a?.join ?? 'unmatched');\n    let kind = 'unjoined';", "for (const key of [...byKey.keys()].sort(sortText)) {\n    const { claude: c, agy: a } = byKey.get(key);\n    const base = c ?? a;\n    const resolved = resolveCliJoin(c?.join ?? 'unmatched', a?.join ?? 'unmatched');\n    let kind = 'unjoined';"],
    ['mergeRows double-counts commits instead of merging by hash', "if (byKey.has(k)) byKey.get(k).agy = r;\n    else byKey.set(k, { claude: null, agy: r });", "byKey.set(`${k}|agy`, { claude: null, agy: r });"],
    ['ambiguous both-CLI commit keeps observed finder', "finder = { result: stated ? 'stated' : 'unclear', stated, observed: null };", "finder = f;"],
    ['showingDefectWide omits defectWideOnly', "const showingWide = showingStrict + (s.showingNext?.defectWideOnly || 0);", "const showingWide = showingStrict;"],
    ['diffMetrics flips sign', "round1(a.share - b.share)", "round1(b.share - a.share)"],
    ['unmatched stratum leaked into matched', "if (hasC && hasA) {", "if (hasC || hasA) {"],
    ['unmatched strata not sorted Agora agy-only first', "const rank = (x) => (x.project === 'Agora' && x.cli === 'agy' ? 0 : x.cli === 'agy' ? 1 : 2);", "const rank = () => 0;"],
    ['zero-session stratum kept in comparison', "if (!hasC && !hasA) continue;", "if (false) continue;"],
    ['episodes double-counted instead of deduplicated', "const allKeys = [...new Set([...cMap.keys(), ...aMap.keys()])].sort(sortText);", "const allKeys = [...cMap.keys(), ...aMap.keys()].sort(sortText);"],
    ['episode mismatch not detected', "&& ae.outcome === ce.outcome", "&& true"],
    ['mixed-CLI episode attributed to one CLI', "const cli = clis.size === 2 ? 'mixed'", "const cli = false ? 'mixed'"],
    ['lone ambiguous showing labelled mixed', "const cli = clis.size === 2 ? 'mixed'\n      : hasBoth ? 'ambiguous'", "const cli = clis.size === 2 || hasBoth ? 'mixed'\n      : false ? 'ambiguous'"],
    ['ambiguous shownBy left as both', "firstShown.cli === 'both' ? 'ambiguous' : firstShown.cli", "firstShown.cli"],
    ['episode uses unit rows instead of span hashes', "const spanRows = (e.hashes ?? []).map((h) => rowByHash.get(`${e.project}|${h}`)).filter(Boolean);", "const spanRows = mergedRows.filter((r) => r.project === e.project && r.unit === e.unit);"],
    ['commit denominators use pre-merge git counts', "const cJoined = commitsByCliStratum.claude.get(key) ?? 0;", "const cJoined = claude.a?.git?.[key]?.commits ?? 0;"],
    ['agy commit denominators use pre-merge git counts', "const aJoined = commitsByCliStratum.agy.get(key) ?? 0;", "const aJoined = agy.a?.git?.[key]?.commits ?? 0;"],
    ['mergeCommits double-counts overlapping commits', "if (byKey.has(k)) byKey.get(k).agy = c;\n    else byKey.set(k, { claude: null, agy: c });", "byKey.set(`${k}|agy`, { claude: null, agy: c });"],
    ['ownerWide counted in strict ownerObserved', "const ob = r.finder.observed === 'owner';", "const ob = r.finder.observed === 'owner' || r.finder.observed === 'ownerWide';"],
    ['ownerWide omitted from ownerObservedWide', "const obWide = ob || r.finder.observed === 'ownerWide';", "const obWide = ob;"],
    ['b.invalid not forwarded in compare', "invalid: b.invalid ?? 0,", "invalid: 0,"],
    ['rule14 ambiguous overlap counts as positive run', "const run = resolved.cli === 'claude' ? Boolean(c?.run)\n        : resolved.cli === 'agy' ? Boolean(a?.run) : false;", "const run = resolved.cli === 'claude' ? Boolean(c?.run)\n        : resolved.cli === 'agy' ? Boolean(a?.run) : resolved.cli === 'both' ? Boolean(c?.run || a?.run) : false;"],
    ['rule14 ambiguous overlap counted as joined', "const joined = resolved.cli === 'claude' || resolved.cli === 'agy';", "const joined = resolved.cli !== 'none';"],
    ['rule14 unknown evidence counted as neither', "else if (runUnknown) {\n        out.unknownEvidence++;\n        p.unknown++;\n      } else out.neither++;", "else out.neither++;"],
    ['rule14 byHash double-counts opportunities', "if (byKey.has(k)) byKey.get(k).agy = r;\n      else byKey.set(k, { claude: null, agy: r });", "byKey.set(`${k}|agy`, { claude: null, agy: r });"],
    ['rule14 perCliOnly adds opportunities across CLIs', "opportunities: cOpp,", "opportunities: cOpp + aOpp,"],
    ['rule14 perCliOnly ignores repo count mismatch', "matchesRepoCounts: cOpp === aOpp && cListed === aListed,", "matchesRepoCounts: true,"],
    ['stillness adds opportunities across CLIs', "const opp = cStill.opportunities ?? 0;", "const opp = (cStill.opportunities ?? 0) + (aStill.opportunities ?? 0);"],
    ['stillness ignores mismatch', "&& (cStill.motionAdded ?? 0) === (aStill.motionAdded ?? 0)", "&& true"],
    ['rule11 warnedRate divides by past150k instead of sessions', "warnedRate: wilson(r11.warned ?? 0, r11.sessions ?? 0),", "warnedRate: wilson(r11.warned ?? 0, r11.past150k ?? 0),"],
    ['assertClean bypassed on output', "return assertClean({", "return ((x) => x)({"],
    ['mistyped CLI option let through', "else throw new Error(`not an option", "else if (false) throw new Error(`not an option"],
  ],
};

const name = process.argv[2];
if (!Object.hasOwn(FAULTS, name)) throw new Error(`name one of: ${Object.keys(FAULTS).join(', ')}`);
const AT_ONCE = 4; // light tests, each in a copy of its own
const here = dirname(fileURLToPath(import.meta.url));
const roots = [];

/** A copy of the scripts: `passes(text)` puts the text in the script's place and runs its test. */
function makeCopy() {
  const root = mkdtempSync(join(tmpdir(), 'topup-plant-'));
  roots.push(root);
  // As deep as here, so the scripts find the hooks; a .git, so the copy is a repository to them.
  const dir = join(root, 'reviews', 'whole', 'scripts');
  mkdirSync(join(root, '.git'));
  cpSync(here, dir, { recursive: true });
  cpSync(join(here, '../../../.claude/hooks'), join(root, '.claude', 'hooks'), { recursive: true });
  return (text) => new Promise((done, fail) => {
    writeFileSync(join(dir, `topup-${name}.mjs`), text);
    spawn(process.execPath, ['--test', join(dir, `topup-${name}.test.mjs`)], { stdio: 'ignore' })
      .on('error', fail).on('close', (code) => done(code === 0));
  });
}

let ended = 1;
try {
  const good = readFileSync(join(here, `topup-${name}.mjs`), 'utf8').replace(/\r\n/g, '\n');
  const missed = [];
  const notPlanted = [];
  const waiting = [];
  for (const fault of FAULTS[name]) (good.split(fault[1]).length === 2 ? waiting : notPlanted).push(fault);
  const ran = waiting.length;
  const copies = Array.from({ length: AT_ONCE }, makeCopy);
  // Every copy unchanged first, all at once, so a test failing under that load is no catch.
  if ((await Promise.all(copies.map((passes) => passes(good)))).includes(false)) throw new Error('the unchanged copy fails its test');
  await Promise.all(copies.map(async (passes) => {
    for (let fault = waiting.shift(); fault; fault = waiting.shift()) {
      const [what, from, to] = fault;
      if (await passes(good.replace(from, () => to))) missed.push(what);
    }
  }));
  console.log(`${ran} ran, ${ran - missed.length} caught, ${missed.length} missed, ${notPlanted.length} not planted`);
  for (const x of missed) console.log(`missed: ${x}`);
  for (const [x] of notPlanted) console.log(`not planted: ${x}`);
  ended = missed.length || notPlanted.length ? 1 : 0;
} finally {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
}
process.exit(ended);
