#!/usr/bin/env bash
# Commits and pushes the debug key in Prospera, Sonora and Ventura — app/debug.keystore (copied
# from the older device's ~/.android/debug.keystore, which signed every app on the phone), the
# signing block in app/build.gradle.kts and DEVELOPMENT.md's "The debug key is committed" — and
# the same in Manhwara, whose Android module is android/.
# Run by the owner: a session may not stage the key itself. Stops at the first failure.
# Usage: bash carry/commit-key.sh
set -euo pipefail
projects="$(cd "$(dirname "$0")/../.." && pwd)/Projects"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

for p in Prospera Sonora Ventura; do
  extra=""
  case "$p" in
    Prospera) what="the ledger" ;;
    Sonora) what="the library"
            extra=" Its trap that the debug APK is signed with one device's key goes." ;;
    Ventura) what="the trips" ;;
  esac
  cat > "$work/msg" <<EOF
Add the debug key the app on the phone is signed with

Android installs an update only when it is signed with the key of the app already installed, and
Android Studio signs a debug build with a key of its own device, made the first time it builds.
A build from any device but the one that first built the app therefore refused to install over
it, and uninstalling to get round that takes ${what} with it.

The key that signed the app on the phone is committed as app/debug.keystore, and
app/build.gradle.kts signs the debug build with it on every device through a signingConfigs
block. It is no secret: its passwords are Android's own defaults and it signs debug builds alone.
DEVELOPMENT.md says so in "The debug key is committed", with how to check which key a build
carries.${extra}

signingReport (run without the configuration cache, which fails it) names app/debug.keystore for
the debug variant; assembleDebug builds an APK whose certificate apksigner gives as the key's
SHA-256, the one keytool lists for it and the one the app on the phone was signed with.
EOF
  cd "$projects/$p"
  git add app/debug.keystore app/build.gradle.kts DEVELOPMENT.md
  git commit -q -F "$work/msg"
  git push -q
  echo "$p: $(git log --oneline -1)"
done

cat > "$work/msg" <<'EOF'
Add the debug key every device's Android build signs with

Android installs an update only when it is signed with the key of the app already installed, and
Android Studio signs a debug build with a key of its own device, made the first time it builds.
Once the Android app is on the phone, a build from any other device would refuse to install over
it, and uninstalling to get round that takes the library, the queue and the settings with it.

One key is committed as android/debug.keystore before the first install, the one the owner's
other apps on the phone are signed with, and android/build.gradle.kts signs the debug build with
it on every device through a signingConfigs block. It is no secret: its passwords are Android's
own defaults and it signs debug builds alone. DEVELOPMENT.md says so in "The debug key is
committed", with how to check which key a build carries.

signingReport (run without the configuration cache, which fails it) names android/debug.keystore
for the debug variant; :android:assembleDebug builds an APK whose certificate apksigner gives as
the key's SHA-256, the one keytool lists for it.
EOF
cd "$projects/Manhwara"
git add android/debug.keystore android/build.gradle.kts DEVELOPMENT.md
git commit -q -F "$work/msg"
git push -q
echo "Manhwara: $(git log --oneline -1)"
