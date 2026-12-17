#!/usr/bin/env bash
# Plants each fault in a copy of the status line program (tools/statusline), builds it, and runs
# its checks, tests/statusline.test.mjs, on it (STATUSLINE), to see that they catch every one: a
# fault the checks pass is printed as MISSED. The unchanged copy is built and passed first, and a
# plant that does not apply or does not build stops the run, so no fault is counted caught for
# the wrong reason. About 5 s a fault (a build and the checks).
# Usage: bash tests/statusline-faults.sh. Exit status 1 when any fault is missed.
set -euo pipefail

here="$(cd "$(dirname "$0")/.." && pwd)"
crate="$here/tools/statusline"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
export CARGO_TARGET_DIR="$tmp/target"
copy="$tmp/statusline"
missed=0 ran=0

build() {
  cargo build --release --quiet --manifest-path "$copy/Cargo.toml" 2>"$tmp/build.log" \
    || { echo "$1 did not build:" >&2; cat "$tmp/build.log" >&2; exit 2; }
}
checks() { STATUSLINE="$CARGO_TARGET_DIR/release/statusline" node "$here/tests/statusline.test.mjs" >"$tmp/out.log" 2>&1; }

rm -rf "$copy"; cp -r "$crate" "$copy"; rm -rf "$copy/target"
build "the unchanged copy"
checks || { echo "the unchanged copy fails its checks:" >&2; grep '^FAIL' "$tmp/out.log" >&2; exit 2; }

plant() {   # plant <name> <file under src/> <text once in it> <replacement>
  rm -rf "$copy/src"; cp -r "$crate/src" "$copy/src"
  node - "$copy/src/$2" "$3" "$4" <<'EOF' || { echo "plant did not apply: $1" >&2; exit 2; }
const [file, text, put] = process.argv.slice(2);
const fs = require('node:fs'), was = fs.readFileSync(file, 'utf8'), times = was.split(text).length - 1;
if (times !== 1) { console.error(`its text is in ${file} ${times} times`); process.exit(1); }
fs.writeFileSync(file, was.replace(text, () => put));
EOF
  build "the plant $1"
  ran=$((ran + 1))
  if checks; then
    echo "MISSED  $1"; missed=$((missed + 1))
  else
    echo "caught  $1"
  fi
}

# The line.
plant "red only past 200k"                  main.rs 'used >= 200000.0' 'used > 200000.0'
plant "red colour dropped"                  main.rs 'ctx = format!("\x1b[31m{ctx} !\x1b[0m");' 'ctx = format!("{ctx} !");'
plant "context rounded down"                main.rs '(used / 1000.0 + 0.5).floor()' '(used / 1000.0).floor()'
plant "cache reads not counted"             main.rs ', "cache_read_input_tokens"]' ']'
plant "effort said twice"                   main.rs 'let has_effort = !effort.is_empty() &&' 'let has_effort = false &&'
plant "effort matched by case"              main.rs 'model.to_lowercase().ends_with' 'model.ends_with'
plant "effort { level } not read"           main.rs 'or(&[e.get("level"), e])' 'e'
plant "settings.local.json not read"        main.rs 'files.push(Path::new(dir).join(".claude").join("settings.local.json"));' ''
plant "user settings not read"              main.rs 'files.push(home().join(".claude").join("settings.json"));' ''
plant "settings read for agy"               main.rs ' && j.get("product").as_str() != Some("antigravity")' ''
plant "the last settings file wins"         main.rs 'break;' ''
plant "folder split on / alone"             main.rs ".split(['\\\\', '/'])" ".split('/')"
plant "input that does not parse panics"    main.rs '.unwrap_or(Value::Obj(Vec::new()))' '.unwrap()'
# The ledger.
plant "a line every run"                    main.rs 'if state.iter().any(|(k, v)| k == session && v.as_str() == Some(&sig)) {' 'if false {'
plant "sessions kept without end"           main.rs 'state.len().saturating_sub(200)' '0'
plant "a session written again not last"    main.rs 'state.retain(|(k, _)| k != session);' ''
plant "CLAUDE_CONFIG_DIR not read"          main.rs 'let dir = env("CLAUDE_CONFIG_DIR");' 'let dir: Option<String> = None;'
plant "base URL dropped"                    main.rs 'set(&mut entry, "baseUrl", Value::Str(url));' 'let _ = url;'
plant "the org's tier not read"             main.rs ', o.get("organizationRateLimitTier")' ''
plant "agy's gcp project dropped"           main.rs 'set(&mut entry, "gcpProject", s.get("gcp").get("project").clone());' ''
plant "environment keys replace the file's" main.rs 'if !matches!(entry.iter().find(|(k, _)| k == "keys"), Some((_, Value::Obj(_)))) {' 'if true {'
plant "fingerprint of 16 characters"        main.rs '[..8]' '[..16]'
plant "an unwritable ledger panics"         main.rs 'std::fs::create_dir_all(&folder).ok()?;' 'std::fs::create_dir_all(&folder).unwrap();'
plant "the time an hour on"                 main.rs 'rest / 3_600_000,' '(rest / 3_600_000 + 1) % 24,'
# JSON and SHA-256.
plant "control characters not escaped"      json.rs 'c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),' ''
plant "tab written as \\u0009"              json.rs "'\\t' => out.push_str(\"\\\\t\")," ''
plant "\\n read as n"                       json.rs "b'n' => '\\n'," "b'n' => 'n',"
plant "a surrogate pair read as its half"   json.rs 'code = 0x10000 + ((hi - 0xD800) << 10) + (lo - 0xDC00)' 'code = lo'
plant "length in bytes, not bits"           sha256.rs '((data.len() as u64) * 8)' '(data.len() as u64)'
plant "a round constant wrong"              sha256.rs '0x428a2f98' '0x428a2f99'
plant "schedule rotation wrong"             sha256.rs 'w[t - 15].rotate_right(7)' 'w[t - 15].rotate_right(8)'

echo "$ran ran, $((ran - missed)) caught, $missed missed"
[ "$missed" = 0 ]
