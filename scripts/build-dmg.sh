#!/bin/bash
# Builds "release/Zip Cut.dmg" for Macs with Apple silicon.
# Ad-hoc signed: there is no Apple Developer ID, so a downloaded copy has to be allowed
# once in System Settings. Needs Node 22, pnpm and Apple's command line tools.
# First time: apps/desktop/scripts/build-ffmpeg.sh <empty folder>
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd -P)"
DESK="$ROOT/apps/desktop"
export CSC_IDENTITY_AUTO_DISCOVERY=false MACOSX_DEPLOYMENT_TARGET=13.0
[ -x "$DESK/resources/bin/darwin-arm64/ffmpeg" ] || { echo "Run apps/desktop/scripts/build-ffmpeg.sh first" >&2; exit 1; }

cd "$ROOT"
[ "${1:-}" = "--packaged" ] || NODE_OPTIONS=--max-old-space-size=4096 npx -y pnpm@11.7.0 --filter @openreel/desktop build
cd "$DESK"
rm -rf release/mac-arm64
npx electron-builder --mac dir --arm64 --publish never

APP="$DESK/release/mac-arm64/Zip Cut.app"
# Sign the helper programs, then the app around them.
find "$APP/Contents/Resources" -type f -perm +111 -print0 | while IFS= read -r -d '' f; do
  if file -b "$f" | grep -q 'Mach-O'; then codesign --force --options runtime --timestamp=none --sign - "$f"; fi
done
codesign --force --deep --options runtime --timestamp=none --entitlements build/entitlements.mac.plist --sign - "$APP"
codesign --verify --deep --strict "$APP"

WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
mkdir "$WORK/dmg"
ditto "$APP" "$WORK/dmg/Zip Cut.app"
ln -s /Applications "$WORK/dmg/Applications"
mkdir -p "$ROOT/release"
# macOS guesses the size too small for this app, so leave room. Empty space is squeezed out.
SIZE=$(( $(du -sm "$WORK/dmg" | cut -f1) + 80 ))
hdiutil create -quiet -megabytes "$SIZE" -volname "Zip Cut" -srcfolder "$WORK/dmg" -fs APFS -format ULMO -ov "$ROOT/release/Zip Cut.dmg"
hdiutil verify -quiet "$ROOT/release/Zip Cut.dmg"
rm -rf "$DESK/release/mac-arm64"   # a second copy with the same ID confuses macOS permissions
ls -la "$ROOT/release"; shasum -a 256 "$ROOT/release/Zip Cut.dmg"
