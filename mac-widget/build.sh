#!/bin/bash
# build.sh: builds and installs the GHS Schedule Mac widget.
#
#   ./build.sh YOUR_TEAM_ID
#
# YOUR_TEAM_ID is the 10-character Team ID of the Apple account you're signed into
# in Xcode (Xcode > Settings > Accounts > your account > Team). A free Apple ID works.
# Needs: Xcode, Homebrew, XcodeGen (brew install xcodegen), Node (brew install node).
set -euo pipefail
cd "$(dirname "$0")"

TEAM_ID="${1:-${TEAM_ID:-}}"
if [[ -z "$TEAM_ID" ]]; then
  echo "Usage: ./build.sh YOUR_TEAM_ID   (find it in Xcode > Settings > Accounts)"; exit 1
fi
export TEAM_ID
# Bundle IDs must be unique per Apple account, so derive them from the Team ID.
export BUNDLE_PREFIX="com.ghs.$(echo "$TEAM_ID" | tr '[:upper:]' '[:lower:]')"

for tool in xcodegen node xcodebuild; do
  command -v "$tool" >/dev/null || { echo "Missing $tool. Install it first (see README)."; exit 1; }
done

echo "1/4  Building the school-year schedule from planner/src ..."
node gen-schedule.js

echo "2/4  Generating the Xcode project ..."
xcodegen generate --quiet

echo "3/4  Compiling (first run can take a minute) ..."
xcodebuild -project GHSSchedule.xcodeproj -scheme GHSSchedule -configuration Release \
  -derivedDataPath build -allowProvisioningUpdates build 2>&1 | grep -E "error:|BUILD (SUCCEEDED|FAILED)" || true
APP="build/Build/Products/Release/GHS Schedule.app"
[[ -d "$APP" ]] || { echo "Build failed. Open GHSSchedule.xcodeproj in Xcode to see why."; exit 1; }

echo "4/4  Installing to ~/Applications and starting it ..."
pkill -x "GHS Schedule" 2>/dev/null || true
mkdir -p "$HOME/Applications"
rm -rf "$HOME/Applications/GHS Schedule.app"
cp -R "$APP" "$HOME/Applications/"
open "$HOME/Applications/GHS Schedule.app"
pkill -f GHSWidget.appex 2>/dev/null || true   # make macOS load the fresh widget

echo
echo "Done. Right-click your desktop > Edit Widgets > search \"GHS Schedule\"."
