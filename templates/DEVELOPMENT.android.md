<!--
  OPTIONAL BLOCK for DEVELOPMENT.md — Android apps only. Not a project file: paste the sections
  that apply into the project's DEVELOPMENT.md (under "The machine" and before "Traps that have
  cost time"), replace <package> and <device>, delete what the project does not need, and do not
  copy this comment. Sections marked (Room) only apply when the app uses Room.
-->

### Rows for "The machine"

| | |
|---|---|
| Build JDK | `JAVA_HOME` → the JBR inside the Android Studio install (`<studio>\jbr`); Studio sets it itself, a shell does not |
| adb | `%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe` (not on `PATH`) |
| The phone | a physical phone, connected over **wireless adb** |
| Emulator | an AVD, for anything that needs no walk or no real hardware |

**Finding `<studio>` costs ten minutes if you guess.** The install need not be under `Program
Files` and nothing on `PATH` points at it. Ask the registry rather than searching the disk:

```powershell
Get-ChildItem HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*,
              HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\* |
  ForEach-Object { Get-ItemProperty $_.PSPath } |
  Where-Object { $_.DisplayName -eq "Android Studio" } | Select-Object DisplayIcon
```

`DisplayIcon` is `<studio>\bin\studio.exe`, so `JAVA_HOME` is its grandparent plus `\jbr`. Set it in
the same PowerShell command as the build: `$env:JAVA_HOME = '<studio>\jbr'; .\gradlew.bat ...`.
`local.properties` (git-ignored) carries `sdk.dir`; a fresh checkout needs one, and Android Studio
writes it on first open.

## The rule that costs the user's data

> **Never run `connectedAndroidTest` against the user's phone, and never uninstall the app.**

The Gradle task uninstalls the app afterwards, which erases everything the app holds. Instrumented
tests are driven by hand instead:

```
adb install -r app\build\outputs\apk\debug\app-debug.apk
adb install -r app\build\outputs\apk\androidTest\debug\app-debug-androidTest.apk
adb shell am instrument -w -e class <Class> \
    <package>.test/androidx.test.runner.AndroidJUnitRunner
```

`adb install -r` replaces the app in place and keeps its data. A debug build signed with a different
key refuses to install over it; uninstalling to get around that is exactly what must not happen.

## The debug key is committed

Android installs an update only when it is signed with the key of the app already installed.
Android Studio signs a debug build with a key of its own device (`~/.android/debug.keystore`),
made the first time it builds, so a build from any other device would refuse to install over
the app on the phone. The key that signed the app on the phone is therefore committed as
`app/debug.keystore`, and the debug build signs with it on every device:

```kotlin
android {
    signingConfigs {
        getByName("debug") {
            storeFile = file("debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }
}
```

It is no secret: its passwords are Android's own defaults, it signs debug builds alone, and
installing over the app with it takes the phone in hand. A release key, if the app ever has
one, is a secret (rule 4). Before committing the key, confirm against the phone that it is the
one: `apksigner verify --print-certs` on the APK `adb pull`s off the phone (its path from
`adb shell pm path <package>`) shows the same SHA-256 as `keytool -list -v` on the key. Whether
a build carries it: `.\gradlew.bat :app:signingReport --no-configuration-cache` names the store
(a reused configuration cache fails the task).

## Wireless adb drops constantly

**The connection dies whenever the phone locks**, and it looks like a network fault. The port changes
each time:

```
adb devices -l
adb mdns services
adb connect <ip:port>
```

The phone is often attached under its **mdns name** (`adb-<serial>-<suffix>._adb-tls-connect._tcp`,
as `adb devices` prints it). That works as a `-s` target and often survives when `ip:port` does not.

- **When the phone is attached under its mdns name, use that name and do not touch the server.**
  `adb kill-server` throws the attachment away, and the phone does **not** start advertising again on
  its own — it stays gone until somebody toggles Wireless debugging on the phone.
- **`device offline` in the middle of an install is the phone locking.** `adb devices` shows nothing,
  `adb mdns services` still lists the old `ip:port`, and `ping` fails because the radio is dozing.
  `adb connect <that ip:port>` brings it straight back. No `kill-server`, no scan.
- **Gradle will not use the mdns name.** `installDebug` fails with `No connected devices!` against a
  phone `adb devices` lists as `device`. Set `ANDROID_SERIAL` to the `ip:port` form, or skip Gradle
  and run `adb -s <device> install -r ...`, which is all the task does.
- **An adb server started fresh lists nothing, though the phone is still listening.** `adb devices`
  and `adb mdns services` both come back empty, and it looks like Wireless debugging is off. The
  last `ip:port` is in `%TEMP%\adb.log` (`connection terminated` lines); `adb connect` to it attaches
  at once. Try that before asking anyone to touch the phone.
- **An install that fails with an empty reason after minutes is a slow link.** Time a 2 MB push
  first: a good link does several MB/s, a weak one tens of KB/s, where a debug APK of tens of MB
  cannot arrive. Pings of hundreds of milliseconds say the same. The phone moved nearer the router,
  or onto another access point (its address changes, `adb mdns services` shows the new one), fixes it.
- **`failed to connect` at once, with the port open, is the phone no longer trusting this PC.** The
  adb server log (`%TEMP%\adb.log`) shows `Post-handshake SSL_peek failed
  [SSLV3_ALERT_CERTIFICATE_UNKNOWN]`. No toggle or port fixes it: the phone has to be paired again —
  Wireless debugging → Pair device with pairing code, then `adb pair <ip:port> <code>` with the
  pairing port it shows (not the connect port), then `adb connect` to the connect port.
- **Know when to stop.** `ping` answers, `adb mdns services` advertises a port with no address in
  front of it, `connect` times out and a scan of 30000–50000 comes back empty: Wireless debugging is
  off on the phone. Nothing on this side fixes that; ask for the toggle rather than scanning again.
- **After a toggle the phone has a new random port**, and the mdns advert may lag. The port is a plain
  TCP listener, so it can be found (about 15 s for the range):

```python
import socket, concurrent.futures as cf
HOST = "<phone-ip>"
def probe(p):
    s = socket.socket(); s.settimeout(0.35)
    try: s.connect((HOST, p)); return p
    except Exception: return None
    finally: s.close()
with cf.ThreadPoolExecutor(max_workers=800) as ex:
    print(sorted(p for p in ex.map(probe, range(30000, 50000)) if p))
```

Afterwards `adb devices` may list the phone twice — as `ip:port` and under its mdns name — so every
later command needs `-s <device>`.

## Looking at the phone instead of guessing

A reported symptom is a description, not a measurement.

- `adb -s <device> exec-out screencap -p > shot.png` takes a lossless screenshot. **Take it from Git
  Bash**: PowerShell's redirection and `Set-Content` both fail or corrupt the PNG. The image is shown
  scaled, so coordinates read off it are multiplied by the scale it reports.
- `adb -s <device> shell uiautomator dump /sdcard/ui.xml`, then read it with
  `exec-out cat /sdcard/ui.xml`, finds a control by its text. Tap the middle of what the dump says,
  never a remembered coordinate. **A dump taken while the screen is off is the lock screen's**, not the
  app's — wake the phone first (`input keyevent 224`). **A dump holds everything on screen, typed
  fields included**; only password fields come out masked. Replace the text before printing it
  (`sed -E 's/text="[^"]+"/text=<filled>/'`) wherever the screen can show the user's own data.
- **A gesture sent blind lands in whatever is in front.** Between gestures check
  `dumpsys activity activities | grep topResumedActivity` and look at a screenshot; when two
  gestures in a row change nothing, stop and ask the user to do it by hand.
- `adb -s <device> logcat -d -s <tag>` for what the app printed. To check a launch for crashes, grep
  `FATAL`, **not** `AndroidRuntime`: `monkey`, the launcher used from the shell, prints its own
  `AndroidRuntime` lines on every run, and they look like a crash. `pidof <package>` a few seconds
  after launching says whether the process survived.
- **Run device-side pipelines through Git Bash, not PowerShell**: PowerShell mangles the quoting of a
  `grep -E` pattern before `adb shell` sees it, and the resulting `syntax error` looks like a phone
  problem. In Git Bash, `export MSYS_NO_PATHCONV=1` first, or `/sdcard/...` is rewritten to a Windows
  path.
- **Granting a permission from the shell to test the granted path is fine, but revoke it after**
  (`pm grant` / `pm revoke`), so the next person to open the app sees the real permission prompt.
- **Reinstalling restarts the app and empties every field.** Before asking the user to tap
  something, say which fields to fill in again.

## Trying a change away from the phone

The phone holds the only copy of the user's data, so anything that can be tried elsewhere is
tried elsewhere first.

- **A first check on the emulator is cheap and safe.** `installDebug` or `adb install -r` to
  `emulator-5554` touches none of the user's data. Start it with `emulator -avd <name>` from the
  SDK's `emulator` folder and wait for `getprop sys.boot_completed` to print 1. With the phone on
  wireless adb as well, every command names `-s emulator-5554`: one without a serial can reach the
  phone.
- **A schema migration runs on the emulator before the phone.** Build the last released commit in
  a worktree, install it on the emulator and open it, then `adb install -r` the new build over it
  and open it again.
- **A cold-booted emulator sits on its own lock screen**, and an app launched then never gets the
  focus: the dump comes back empty and a screenshot is black. Wake and unlock it first
  (`input keyevent 224`, then a swipe up — `input swipe 540 2000 540 500 300` — then the PIN with
  `input text <pin>` and `input keyevent 66`; `wm dismiss-keyguard` alone can leave the keyguard
  showing), and read `dumpsys window` for `isKeyguardShowing=false` before going on;
  `svc power stayon true` keeps it awake. Started
  with `-no-snapshot-save`, the next boot loses everything installed since. With a PIN set, the
  app's own storage stays locked until that first unlock: an instrumented test that opens a file
  fails with `SQLITE_CANTOPEN` while the tests in memory pass.
- **A unit test runs on the JVM, whose libraries are not Android's.** `java.text` on the phone is
  ICU (`BreakIterator`, collation, date formats), and its answers differ from the JVM's: a sentence
  splitter passed every unit test and split a real book wrongly on the phone. Where a result depends
  on such a library, the test pins the device's answer rather than the JVM's.

## Gradle

- **Gradle can miss a file change made from outside the IDE**: a task reports UP-TO-DATE with
  edited sources on disk. `--rerun-tasks` settles it either way.
- **`assembleDebug` runs only `lintVitalDebug`, which checks fatal issues alone**: a real
  `MissingPermission` error can sit in the tree unseen. Run `.\gradlew.bat lintDebug` after adding
  any call a runtime permission guards; its errors are fixed, not carried (rule 5).
- **The Kotlin language server reads `R` from a build's `R.jar`**: in a clone this device has
  never built, every use of `R` is *Unresolved reference 'R'* (and what hangs on it), though the
  code is right. `.\gradlew.bat :app:processDebugResources` writes it in under a minute; any
  debug build does too. The server's other errors were real ones.

## The database (Room)

Room runs SQLite in **WAL mode**, so the main file is only what was there at the last checkpoint —
recent writes sit in the `-wal` file beside it. A copy pulled from a running app shows an older
world, and the difference does not look like staleness.

```
adb -s <device> shell am force-stop <package>
adb -s <device> exec-out run-as <package> cat databases/<name>.db > copy.db
```

- **Stop the app first** (closing the database checkpoints it), or pull `-wal` and `-shm` beside it.
  A force-stop only checkpoints an app that was running; a `-wal` newer than the `.db` means the copy
  is not the truth.
- **Pull binary-safe.** Use `exec-out` (not `shell`), and pull with the Bash tool.
- **Opening the copy destroys the WAL history** (`sqlite3` checkpoints it and deletes it), so pull and
  parse the `-wal` first if the question is what wrote a row.
- **There is no `sqlite3` on the phone.** `run-as ... sqlite3` fails with *No such file or directory*,
  which reads like a permissions problem. To change a row, pull all three files, edit a copy,
  `pragma wal_checkpoint(TRUNCATE)`, push it through `/data/local/tmp`, `run-as ... cp` it into place
  and **delete the old `-wal` and `-shm`** — left beside the new file they are replayed against a
  database that no longer exists. Check every table's row count before and after.
- **Every migration is run against a copy of the user's real database** before it reaches the phone.
