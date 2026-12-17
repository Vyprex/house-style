#!/usr/bin/env bash
# Plants each fault below in kit/web/test/faults.mjs, in runs.mjs, which runs a suite for it, or in
# trace.mjs, which follows a harness change to the checks it bears on, in a
# copy of kit/ and checks/, and runs the copy's own proof on it (--proof <what>), to see that the
# proof finds every one: a fault its proof does not call WRONG is printed as MISSED. faults.mjs
# works on the kit/ and checks/ it stands in, so the working files are never changed.
# The proofs run on the unchanged copy first: one WRONG there is no fault's doing, and nothing is
# planted. Stops at a text that is not in its file exactly once, so a fault is never counted
# caught on an unchanged copy. A run that has not ended in ten minutes is ended and its fault
# MISSED; what it had started is left running.
# Usage: bash tests/faults-tool-faults.sh [<words of a fault's name> ...]: each argument picks the
# faults whose name holds it, none every fault. Exit status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
tool="kit/web/test/faults.mjs"
runs="kit/web/test/runs.mjs"
only=("$@")
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -r "$here/kit" "$here/checks" "$tmp/"

faults=()   # five a fault: its name, the proof that must find it, its file, a text once in that file, what goes with it
fault() {
  [ "${#only[@]}" = 0 ] && { faults+=("$@"); return; }
  for o in "${only[@]}"; do case "$1" in *"$o"*) faults+=("$@"); return ;; esac; done
}

goes='a suite that goes on after its check failed'
kept='a clean pass over the same files is kept'
other='a clean pass over other files is run again'
failed='a clean pass that fails is not kept'
bears="a change's faults"
harness="a harness change's faults"
trace="kit/web/test/trace.mjs"
git="a change's files, as git says"
edited='faults edited since the last commit'
chrome='a pass under another Chrome is not kept'
throws='a job that throws ends the sharing, after the jobs going'
slow='what a run left is waited for as long as the slowest measured'
ending='what its kill cannot end is set aside at the limit'
due='a whole run only when due'
low='under low memory one run at a time, said'
emptied="a run's temp is emptied after it"
words='a check found by its words'
ran='the run record, as git says'
gated="a change's faults from the run record"
record="kit/web/test/ran.mjs"

# The run's ending.
fault "the run not ended at its check"       "$goes"   "$runs" 'clearTimeout(timer); ending = end();' ''
fault "a suite not ended at all"             "$goes"   "$runs" 'function endTree(child) {' 'function endTree(child) { return Promise.resolve();'
# The runs shared out, and what they left cleared up.
fault "jobs given out after a throw"         "$throws" "$runs" 'while (!threw && next < jobs.length)' 'while (next < jobs.length)'
fault "a throw passed on under the jobs going" "$throws" "$runs" 'catch (e) { threw ??= { e }; }' 'catch (e) { threw ??= { e }; throw e; }'
fault "what a run left given 3 s to go"      "$slow"   "$runs" 'export const clearLimit = ' 'export const clearLimit = 3000; const was = '
fault "a run's temp kept"                    "$emptied" "$runs" '    emptyTemp(temp);' ''
fault "one past its kill stops the run"      "$ending" "$runs" "const live = now.filter(pid => !answered.get(pid)?.failed);" 'const live = now;'
fault "one past its kill set aside at once"  "$ending" "$runs" 'if (Date.now() - began > limit) {' 'if (Date.now() - began > limit || now.some(pid => answered.get(pid)?.failed)) {'
fault "one past its kill forgotten"          "$ending" "$runs" 'ending = copy.ending ??= new Map()' 'ending = new Map()'
fault "one past its kill set aside unlisted" "$ending" "$runs" 'const left = listed.filter(pid => !ending.has(pid));' 'const left = listed;'
# How many at once, by the free memory.
fault "free memory not read"                 "$low"    "$runs" 'low = free < lowMemory;' 'low = false;'
fault "the line for low memory lower"        "$low"    "$runs" 'export const lowMemory = 2.5 * 1024 ** 3;' 'export const lowMemory = 2 * 1024 ** 3;'
fault "a number given overruled by memory"   "$low"    "$runs" 'const n = at >= 0 ? Number(args[at + 1]) : low ? 1 :' 'const n = low ? 1 : at >= 0 ? Number(args[at + 1]) :'
fault "one at a time unsaid"                 "$low"    "$runs" 'if (low) say(' 'if (false) say('
fault "a number given under low memory unsaid" "$low"  "$runs" 'say(at < 0 ? `1 at once: ${gb}` : `${n} at once, as given: ${gb}`)' 'at < 0 && say(`1 at once: ${gb}`)'
# The clean passes kept.
fault "no pass kept"                         "$kept"   "$runs" 'again ? undefined : read()[suite]' 'undefined'
fault "a kept pass read under other content" "$other"  "$runs" '.update(readFileSync(e));' ';'
fault "a failed pass kept"                   "$failed" "$runs" 'if (r.finished && !r.failed.length) {' 'if (r.finished) {'
# The faults a change bears on.
fault "the file a fault is planted in not counted" "$bears" "$tool" 'if (!changed.has(f.file)) return false;' 'return false;'
fault "a kit fault rerun for any line of its file" "$bears" "$tool" 'return [...lines].some(l => l >= from && l <= to);' 'return true;'
fault "a kit fault's own line not counted"    "$bears"  "$tool" 'const [from, to] = blockOf(text, f.file, at, f.text.length);' 'const [from, to] = [0, 0];'
fault "a CSS rule taken as the whole file"    "$bears"  "$tool" 'return [lineAt(start), lineAt(end < 0 ? text.length : end)];' 'return [1, lineAt(text.length)];'
fault "a CSS rule begun on the rule before"   "$bears"  "$tool" 'while (start < at && /\s/.test(text[start])) start++;' ''
fault "an edited fault not rerun"             "$bears"  "$tool" 'edited.includes(f) || ' ''
fault "a suite's faults all rerun for its file" "$bears" "$tool" 'return list.filter(f => edited.includes(f) || near(f));' 'return list.filter(f => edited.includes(f) || near(f) || [...madeOf(f.suite, top)].some(x => changed.has(x)));'
fault "a harness change not found"            "$bears"  "$tool" "const harness = files.filter(f => [...made.values()].some(m => m.has(f)) && !f.endsWith('.test.mjs') && !rightBy.has(f) && !ownPage(f));" 'const harness = [];'
fault "a suite's own page taken as a harness" "$bears"  "$tool" ' && !ownPage(f));' ');'
fault "a page two suites load taken as one's own" "$bears" "$tool" '.filter(m => m.has(f)).length === 1;' '.some(m => m.has(f));'
fault "a test file taken as a harness"        "$bears"  "$tool" "!f.endsWith('.test.mjs') && !rightBy" '!rightBy'
fault "the checks' page taken as a harness"   "$bears"  "$tool" "new Set(['kit/web/test/fixture.html', " "new Set(["
fault "the columns' order taken as a harness" "$bears"  "$tool" ", 'kit/web/test/order.mjs'" ''
fault "a file of no suite taken as a harness" "$bears"  "$tool" '[...made.values()].some(m => m.has(f)) && ' ''
fault "a changed test file's checks not followed" "$bears" "$tool" 'if (!files.includes(file)) continue;' 'continue;'
fault "a changed test file reruns its suite whole" "$bears" "$tool" 'if (!at.length || at.some(a => {' 'if (true || at.some(a => {'
fault "a test file's comment read as a change" "$bears" "$tool" '.filter(l => plainLines[l - 1]?.trim());' ';'
fault "a changed check's own lines not read"  "$bears"  "$tool" '|| words.spans.some(' '|| false && words.spans.some('
fault "a changed test file's checks reach to the load" "$bears" "$tool" 'const words = reach(test, a, how, loaders);' "const words = reach(test, a, 'sinceLoad', loaders);"
fault "a changed test file's reach to the load by default" "$bears" "$tool" "wasOf = () => null, how = 'statement') {" "wasOf = () => null, how = 'sinceLoad') {"
fault "the reach to the load, asked for, not taken" "$bears" "$tool" 'const words = reach(test, a, how, loaders);' "const words = reach(test, a, 'statement', loaders);"
fault "what a check reaches given no place"   "$bears"  "$trace" 'return Object.assign(words, { spans });' 'return Object.assign(words, { spans: [] });'
fault "a block's function known everywhere"   "$bears"  "$trace" 'u.scope = u.parent || u.method ? null :' 'u.scope = true ? null :'
fault "a changed value followed by its name"  "$bears"  "$trace" 'if (!c.value) out.set(' 'if (true) out.set('
fault "an import line's every name changed"   "$bears"  "$tool"  'bound = was === null ? undefined : rebound(was, test.text);' 'bound = undefined;'
fault "a name bound anew not followed"        "$bears"  "$trace" 'if (bound) { names.add(w); seeds.push(' 'if (false) { names.add(w); seeds.push('
fault "a name bound anew read as the same"    "$bears"  "$trace" 'filter(k => a.get(k) !== b.get(k))' 'filter(k => a.has(k) !== b.has(k))'
fault "a file read as it is now, not as it was" "$git"  "$tool"  "['-C', top, 'show', \`\${base}:\${file}\`]" "['-C', top, 'show', \`HEAD:\${file}\`]"
# What a harness change reruns (trace.mjs).
fault "harness lines in no function unsaid"   "$harness" "$tool" 'none.push(...r.none.map(l => `${f}:${l}`));' ''
fault "every fault over a harness rerun"      "$harness" "$tool" 'if (!names.size || !over.includes(f.suite)) return false;' 'return over.includes(f.suite);'
fault "what rests on a change not followed"   "$harness" "$trace" 'for (const u of all) if (!out.has(u.as) && [...u.words].some(w => out.has(w))) { out.add(u.as); grew = true; }' ''
fault "a function within one known by its name" "$harness" "$trace" 'while (!v.leaves) v = v.parent; u.as = v.name;' 'u.as = v.name;'
fault "the command line's lines read as run"  "$harness" "$trace" 'const own = file.statements.filter(' 'const own = [].filter('
fault "a template's lines read as blank"      "$harness" "$trace" '!plainLines[l - 1].trim()' '!c.trim()'
# Where --planted finds a fault's check (checkAt over scriptsOf).
fault "a \${…} taking the whole check"         "$words"  "$trace" 'if (m === check.length ? word :' 'if (m === check.length ? true :'
fault "punctuation after a \${…} a name"       "$words"  "$trace" 'from(i, 0, !begun)' 'from(i, 0, true)'
fault "a \${…} ending inside a word"           "$words"  "$trace" '!(letter(text[after]) && letter(check[m - 1])) && ' ''
fault "a suite's helpers not read for checks" "$words"  "$tool"  '[...madeOf(suite, top)].filter(f => /\.m?js$/.test(f))' '[inTests(suite), shared]'
fault "an edited fault not found"             "$edited" "$tool" 'return list.filter(f => was.get(f.name) !== JSON.stringify(f));' 'return list.filter(f => !was.has(f.name));'
fault "every fault taken as edited"           "$edited" "$tool" 'const was = new Map(' 'const was = new Map([]) ?? new Map('
fault "Chrome left out of a pass's key"       "$chrome" "$runs" '.update(`\0${chrome}`)' ''
fault "a suite's shared file not followed"   "$bears"  "$tool" 'files.add(h);' ';'
fault "a shared file's own files not followed" "$bears" "$tool" 'for (const f of files) {' 'for (const f of [...files]) {'
fault "untracked files left out"             "$git"    "$tool" ", ...git('ls-files', '--others', '--exclude-standard', '-z')" ''
# The change taken from the commit it starts from (--changed <rev>), not the last.
fault "the change's commits left out"        "$git"    "$tool" "'-z', base)" "'-z', 'HEAD')"
fault "a committed line not counted"         "$git"    "$tool" "'--no-ext-diff', base, '--'" "'--no-ext-diff', 'HEAD', '--'"
fault "faults.mjs read as last committed"    "$git"    "$tool" '`${base}:kit/web/test/faults.mjs`' '`HEAD:kit/web/test/faults.mjs`'
fault "no start taken as HEAD"               "$git"    "$tool" 'if (rev === undefined) return { refused: ' "if (rev === undefined) rev = 'HEAD'; if (false) return { refused: "
fault "a start on another line taken"        "$git"    "$tool" "if (git('merge-base', '--is-ancestor', hash, 'HEAD').status !== 0)" 'if (false)'
fault "a flag taken as the start"            "$due"    "$tool" "!args[at].startsWith('--')" 'true'
fault "a fault's own text pointed home"      "$edited" "$tool" "/^(import [^'\n]* from )'\.\/([\w.-]+)'/gm" "/(from )'\.\/([\w.-]+)'/g"
# The run record (ran.mjs): the tree a run ran on, what is written, what a commit may hold, where a fault starts.
fault "record: the tree read as HEAD has it"   "$ran"   "$record" "git(top, ['add', '-A', '--', 'kit', 'checks'], { env });" ';'
fault "record: the tree of every file"         "$ran"   "$record" "['ls-tree', treeish, '--', 'kit', 'checks']" "['ls-tree', treeish]"
fault "record: a fault not caught written"     "$ran"   "$record" ".filter(([, v]) => v === 'caught')" '.filter(() => true)'
fault "record: an entry on other files let through" "$ran" "$record" "const off = fresh(now, recordAt(top, 'HEAD')).filter(n => now[n][0] !== tree);" 'const off = [];'
fault "record: an entry kept from before refused" "$ran" "$record" "fresh(now, recordAt(top, 'HEAD'))" 'Object.keys(now)'
fault "record: a start before the commit given" "$ran"  "$record" '`${base}..HEAD`' "'HEAD'"
fault "record: not read by the gate"           "$gated" "$tool"   'const starts = noRecord ? new Map() : startsSince(repo, from.hash)' 'const starts = new Map()'
fault "record: --no-record not heeded"         "$gated" "$tool"   'noRecord ? new Map() :' 'false ? new Map() :'
fault "record: a later start's change not weighed" "$gated" "$tool" 'const g = await gateFrom(base, list);' "const g = base === from.hash ? await gateFrom(base, list) : { touched: [], unrun: [], edited: [], through: [], checked: [], harness: { files: [], suites: [], none: [] } };"
# A whole run only when one is due.
fault "whole run: a whole run with no reason given"     "$due"    "$tool" '    if (why === undefined) return `' "    if (why === undefined) return '' && \`"
fault "whole run: a tag with nothing since"             "$due"    "$tool" "return sinceTag > 0 ? '' :" "return sinceTag >= 0 ? '' :"
fault "whole run: a harness with no line in no function" "$due"   "$tool" "return harnessNone > 0 ? '' :" "return harnessNone >= 0 ? '' :"
fault "whole run: a major not moved"                    "$due"    "$tool" "return majorMoved ? '' :" "return true ? '' :"
fault "whole run: any reason taken"                     "$due"    "$tool" 'return `--whole takes tag' "return '' && \`--whole takes tag"
fault "whole run: nothing named runs every fault"       "$due"    "$tool" 'if (!args.length && !byChange && !proving && !onlyPlanted) {' 'if (false) {'
fault "whole run: --whole taken with a fault named"     "$due"    "$tool" 'if (wholeWhy !== undefined && (args.length ||' 'if (wholeWhy !== undefined && (false ||'

[ "${#faults[@]}" -gt 0 ] || { echo "no fault called so: ${only[*]}" >&2; exit 2; }

prove() {   # prove <what> ...: the copy's proof of those, its output in $out and its exit status in $code
  # 30 min: the gate's proof lists the gate five times, 335 s alone at 0.8 GB free (12-16), and
  # 600 s killed it under the run record's proof at 1.0 GB.
  code=0
  out="$(timeout 1800 node "$tmp/$tool" --proof "$@" 2>&1)" || code=$?
}

proofs=()
for ((i = 1; i < ${#faults[@]}; i += 5)); do
  seen=no
  for p in "${proofs[@]}"; do if [ "$p" = "${faults[i]}" ]; then seen=yes; fi; done
  if [ "$seen" = no ]; then proofs+=("${faults[i]}"); fi
done
prove "${proofs[@]}"
if [ "$code" != 0 ]; then
  echo "the proof does not pass on the unchanged copy, so nothing was planted:" >&2
  printf '%s\n' "$out" >&2
  exit 2
fi
echo "unchanged: every proof as it should be (${#proofs[@]})"

missed=0
for ((i = 0; i < ${#faults[@]}; i += 5)); do
  name="${faults[i]}" proof="${faults[i + 1]}" file="${faults[i + 2]}"
  # Each file as the repository has it, then the one fault: the fault before this one is gone.
  cp "$here/$tool" "$tmp/$tool"
  cp "$here/$runs" "$tmp/$runs"
  cp "$here/$trace" "$tmp/$trace"
  node - "$here/$file" "$tmp/$file" "${faults[i + 3]}" "${faults[i + 4]}" <<'EOF' || { echo "plant did not apply: $name" >&2; exit 2; }
const [from, to, text, put] = process.argv.slice(2);
const fs = require('node:fs'), was = fs.readFileSync(from, 'utf8'), times = was.split(text).length - 1;
if (times !== 1) { console.error(`its text is in ${from} ${times} times`); process.exit(1); }
fs.writeFileSync(to, was.replace(text, () => put));
EOF
  prove "$proof"
  wrong="$(printf '%s\n' "$out" | grep '^WRONG ' || true)"
  case "$wrong" in
    *" $proof"*) echo "caught  $name" ;;
    *)
      if [ "$code" = 124 ]; then echo "MISSED  $name: the run did not end in ten minutes"; else echo "MISSED  $name"; fi
      printf '%s\n' "$out" | sed 's/^/      said: /'
      missed=$((missed + 1)) ;;
  esac
done

n=$(( ${#faults[@]} / 5 )); echo "$n ran, $((n - missed)) caught, $missed missed"
[ "$missed" = 0 ]
