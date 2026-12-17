// Claude Code and Antigravity (agy) status line: the model and its effort, the context in use
// (red with "!" from 200k; the handover of rule 11 is told by .claude/hooks/context.mjs and
// .agents/hooks/agy.mjs, not here) and the folder. Reads the status line JSON on stdin. Also keeps
// the account ledger (record_account, below). Checked by tests/statusline.test.mjs.
//
// Compiled, where it was a Node script (statusline.js until 2026-12-17): agy kills a status line
// run at 5 s, and Node's start, 160–450 ms on a calm device, is what a stalled one stretches past
// it (STATUS.md, Done). This starts in milliseconds. It prints and keeps what the script did.
mod json;
mod sha256;

use json::{Value, or, or_null, set};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};

fn main() {
    let mut raw = Vec::new();
    let _ = std::io::stdin().read_to_end(&mut raw);
    // Input that does not parse prints what can be printed.
    let j = json::parse(&String::from_utf8_lossy(&raw)).unwrap_or(Value::Obj(Vec::new()));

    let mut out = std::io::stdout().lock();
    let _ = out.write_all(status_line(&j).as_bytes());
    let _ = out.flush();
    drop(out);

    // The ledger never costs the status line.
    let _ = record_account(&j);
}

#[allow(deprecated)] // USERPROFILE on Windows, HOME elsewhere, as Node's os.homedir()
fn home() -> PathBuf {
    std::env::home_dir().unwrap_or_default()
}

fn read_json(file: &Path) -> Option<Value> {
    json::parse(&std::fs::read_to_string(file).ok()?)
}

fn env(name: &str) -> Option<String> {
    std::env::var(name).ok().filter(|v| !v.is_empty())
}

fn status_line(j: &Value) -> String {
    // The effort level: from the input if it carries one, else from Claude Code's settings files.
    let e = j.get("effort");
    let from_effort = if e.truthy() { or(&[e.get("level"), e]) } else { e };
    let mut effort = or(&[j.get("model").get("effort"), from_effort, j.get("effort_level"), j.get("effortLevel")])
        .as_str()
        .unwrap_or("")
        .to_string();
    if effort.is_empty() && j.get("product").as_str() != Some("antigravity") {
        let w = j.get("workspace");
        let dir = or(&[w.get("project_dir"), w.get("current_dir"), j.get("cwd")]).as_str().unwrap_or("");
        let mut files = Vec::new();
        if !dir.is_empty() {
            files.push(Path::new(dir).join(".claude").join("settings.local.json"));
            files.push(Path::new(dir).join(".claude").join("settings.json"));
        }
        files.push(home().join(".claude").join("settings.json"));
        for f in files {
            // Missing or unreadable: try the next.
            let Some(s) = read_json(&f) else { continue };
            let level = s.get("effortLevel");
            if level.truthy() {
                effort = level.as_str().unwrap_or("").to_string();
                break;
            }
        }
    }

    let model = j.get("model").get("display_name").as_str().unwrap_or("");
    let has_effort = !effort.is_empty() && model.to_lowercase().ends_with(&format!("({})", effort.to_lowercase()));
    let model_part = [model, if has_effort { "" } else { &effort }]
        .into_iter()
        .filter(|s| !s.is_empty())
        .collect::<Vec<_>>()
        .join(" · ");

    let u = j.get("context_window").get("current_usage");
    let mut ctx = String::new();
    if u.truthy() {
        let used: f64 = ["input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"]
            .iter()
            .map(|k| u.get(k).as_num().filter(|n| !n.is_nan()).unwrap_or(0.0))
            .sum();
        ctx = format!("{}k context", (used / 1000.0 + 0.5).floor());
        if used >= 200000.0 {
            ctx = format!("\x1b[31m{ctx} !\x1b[0m");
        }
    }

    let folder = or(&[j.get("workspace").get("current_dir"), j.get("cwd")])
        .as_str()
        .unwrap_or("")
        .split(['\\', '/'])
        .filter(|s| !s.is_empty())
        .last()
        .unwrap_or("");

    [model_part.as_str(), &ctx, folder].into_iter().filter(|s| !s.is_empty()).collect::<Vec<_>>().join(" | ")
}

// The account ledger: which account and which key each session ran on, for the model router
// (C:\Coding\Specs\SPEC model router.md), as neither tool's transcripts say all of it: agy's
// name no account, Claude Code's name only the account's id (`session-owner`), and neither the
// key. One line in ~/.model-router/accounts.jsonl when a session's account or key changes, kept
// on this device and in no repository. A key is kept only as the first 8 hex characters of its
// SHA-256, never itself.
fn record_account(j: &Value) -> Option<()> {
    let session = or(&[j.get("conversation_id"), j.get("session_id")]).as_str().filter(|s| !s.is_empty())?;
    let antigravity = j.get("product").as_str() == Some("antigravity");
    let fp = |v: &str| Value::Str(sha256::hex(v.as_bytes())[..8].to_string());
    let home = home();

    let mut entry = vec![
        ("tool".to_string(), Value::Str(if antigravity { "antigravity" } else { "claude-code" }.into())),
        ("session".to_string(), Value::Str(session.into())),
    ];
    if antigravity {
        let account = vec![
            ("email".to_string(), or_null(j.get("email"))),
            ("plan".to_string(), or_null(j.get("plan_tier"))),
        ];
        set(&mut entry, "account", Value::Obj(account));
        let s = read_json(&home.join(".gemini").join("antigravity-cli").join("settings.json")).unwrap_or(Value::Null);
        if s.get("modelProvider").truthy() {
            set(&mut entry, "provider", s.get("modelProvider").clone());
        }
        if s.get("gcp").get("project").truthy() {
            set(&mut entry, "gcpProject", s.get("gcp").get("project").clone());
        }
    } else {
        let dir = env("CLAUDE_CONFIG_DIR");
        let file = match &dir {
            Some(d) => Path::new(d).join(".claude.json"),
            None => home.join(".claude.json"),
        };
        let d = read_json(&file).unwrap_or(Value::Null);
        let o = d.get("oauthAccount");
        let account = vec![
            ("id".to_string(), or_null(o.get("accountUuid"))),
            ("org".to_string(), or_null(o.get("organizationUuid"))),
            ("email".to_string(), or_null(o.get("emailAddress"))),
            ("plan".to_string(), or_null(o.get("organizationType"))),
            ("tier".to_string(), or_null(or(&[o.get("userRateLimitTier"), o.get("organizationRateLimitTier")]))),
        ];
        set(&mut entry, "account", Value::Obj(account));
        if let Some(dir) = dir {
            set(&mut entry, "configDir", Value::Str(dir));
        }
        let key = d.get("primaryApiKey");
        if key.truthy() {
            // A key that is no string: statusline.js threw here and wrote nothing.
            set(&mut entry, "keys", Value::Obj(vec![("primaryApiKey".into(), fp(key.as_str()?))]));
        }
        if let Some(url) = env("ANTHROPIC_BASE_URL") {
            set(&mut entry, "baseUrl", Value::Str(url));
        }
    }
    for name in ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "CLAUDE_CODE_OAUTH_TOKEN", "GEMINI_API_KEY", "GOOGLE_API_KEY"] {
        if let Some(v) = env(name) {
            if !matches!(entry.iter().find(|(k, _)| k == "keys"), Some((_, Value::Obj(_)))) {
                set(&mut entry, "keys", Value::Obj(Vec::new()));
            }
            if let Some((_, Value::Obj(keys))) = entry.iter_mut().find(|(k, _)| k == "keys") {
                set(keys, name, fp(&v));
            }
        }
    }

    // Written only when it differs from the session's last line: the status line runs many times a turn.
    let folder = home.join(".model-router");
    let state_file = folder.join("accounts-last.json");
    let sig = json::stringify(&Value::Obj(entry.clone()));
    let mut state = match read_json(&state_file) {
        Some(Value::Obj(pairs)) => pairs,
        _ => Vec::new(),
    };
    if state.iter().any(|(k, v)| k == session && v.as_str() == Some(&sig)) {
        return Some(());
    }
    std::fs::create_dir_all(&folder).ok()?;
    let mut line = vec![("time".to_string(), Value::Str(now_iso()))];
    line.extend(entry);
    let mut ledger = std::fs::OpenOptions::new().create(true).append(true).open(folder.join("accounts.jsonl")).ok()?;
    ledger.write_all(format!("{}\n", json::stringify(&Value::Obj(line))).as_bytes()).ok()?;
    state.retain(|(k, _)| k != session);
    state.push((session.to_string(), Value::Str(sig)));
    let keep = state.len().saturating_sub(200);
    std::fs::write(&state_file, json::stringify(&Value::Obj(state.split_off(keep)))).ok()
}

/// The time now as JavaScript's toISOString writes it: 2026-12-17T09:30:00.000Z.
fn now_iso() -> String {
    let ms = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_millis()) as i64;
    let (days, rest) = (ms.div_euclid(86_400_000), ms.rem_euclid(86_400_000));
    // Days since 1970-01-01 to a civil date (Howard Hinnant's days_from_civil, inverted).
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z.rem_euclid(146_097);
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let day = doy - (153 * mp + 2) / 5 + 1;
    let month = if mp < 10 { mp + 3 } else { mp - 9 };
    let year = yoe + era * 400 + i64::from(month <= 2);
    format!(
        "{year:04}-{month:02}-{day:02}T{:02}:{:02}:{:02}.{:03}Z",
        rest / 3_600_000,
        rest / 60_000 % 60,
        rest / 1000 % 60,
        rest % 1000
    )
}
