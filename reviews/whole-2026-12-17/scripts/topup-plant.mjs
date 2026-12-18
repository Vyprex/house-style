// Plants each fault in a copy of the top-up's scripts and says whether that script's test sees it.
// Usage, from the repository's root: node reviews/whole-2026-12-17/scripts/topup-plant.mjs <ab>
// A new script adds its own list under its name (topup-<name>.mjs, topup-<name>.test.mjs).
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// [what is wrong, the text as it is, the text planted]
const FAULTS = {
  ab: [
    ['a refused command counts as written', "  if (use.result?.refusal) return [];\n", ''],
    ['heredoc bodies read as commands', "const s = withoutHeredocs(command);", "const s = command;"],
    ['the word after -e read as a file', " && !takes(plain[i - 1])", ''],
    ['variables not put in', "return expandVariables(segments);", "return segments;"],
    ['a commit in any git words', "if (verb === 'commit' || verb === 'push') {", "if (verb) {"],
    ['answer sorted before sign-off', "lastSay && isShowing(lastSay) ? 'signoff' : lastSay && isAsking(lastSay) ? 'answer'", "lastSay && isAsking(lastSay) ? 'answer' : lastSay && isShowing(lastSay) ? 'signoff'"],
    ['the latest signal finds', "signals.find((s) => s.t > from", "signals.findLast((s) => s.t > from"],
    ['a looked-at test counts as run', " && !onlyLooks(use.command);", ';'],
    ['git refusals need an error flag', "if (!isGit(u) || ", "if (!isGit(u) || u.result.ok || "],
    ['the next refused commit counts as the mend', "if (!HOOK_LINE_RE.test(next.result.text)) {", "if (true) {"],
    ['wide leaves out strict', "wide: strict || (", "wide: (!strict && "],
    ['a missing part becomes 0', "b.opening[p].push(s.opening[p])", "b.opening[p].push(s.opening[p] ?? 0)"],
    ['edited files still count as searched', " && !edited.some((x) => x.index > run.last && samePath(x.path, p))", ''],
    ['start files count as searched', "!isStartFile(p) && ", ''],
    ['samples written anywhere', "if (insideRepository(folder)) throw", "if (false) throw"],
    ['the key holds no label apart', "({ n: i + 1, text: x.text, label: '' })", "({ n: i + 1, text: x.text, label: '', auto: x.auto })"],
    ['free text let through', "if (!WORD_RE.test(text)) refuse('free text', where);", ''],
    ['window A not held', "if (m.t < WINDOW_A) continue;\n      const c", "const c"],
  ],
};

const name = process.argv[2];
if (!Object.hasOwn(FAULTS, name)) throw new Error(`name one of: ${Object.keys(FAULTS).join(', ')}`);
const here = dirname(fileURLToPath(import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'topup-plant-'));
let ended = 1;
try {
  // As deep as here, so the scripts find the hooks; a .git, so the copy is a repository to them.
  const dir = join(root, 'reviews', 'whole', 'scripts');
  mkdirSync(join(root, '.git'));
  cpSync(here, dir, { recursive: true });
  cpSync(join(here, '../../../.claude/hooks'), join(root, '.claude', 'hooks'), { recursive: true });
  const file = join(dir, `topup-${name}.mjs`);
  const good = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const passes = () => spawnSync(process.execPath, ['--test', join(dir, `topup-${name}.test.mjs`)]).status === 0;
  if (!passes()) throw new Error('the unchanged copy fails its test');
  const missed = [];
  const notPlanted = [];
  for (const [what, from, to] of FAULTS[name]) {
    if (good.split(from).length !== 2) {
      notPlanted.push(what);
      continue;
    }
    writeFileSync(file, good.replace(from, () => to));
    if (passes()) missed.push(what);
  }
  const ran = FAULTS[name].length - notPlanted.length;
  console.log(`${ran} ran, ${ran - missed.length} caught, ${missed.length} missed, ${notPlanted.length} not planted`);
  for (const x of missed) console.log(`missed: ${x}`);
  for (const x of notPlanted) console.log(`not planted: ${x}`);
  ended = missed.length || notPlanted.length ? 1 : 0;
} finally {
  rmSync(root, { recursive: true, force: true });
}
process.exit(ended);
