#!/bin/bash

# Install and (re)start the LaunchAgent for audio-menu.js. It is kept running
# so nibar's speaker/mic menu opens instantly on click.

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LABEL="com.user.nibar-audio-menu"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>$LABEL</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/bin/osascript</string>
        <string>-l</string>
        <string>JavaScript</string>
        <string>$SCRIPT_DIR/audio-menu.js</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/tmp/nibar-audio-menu.log</string>
    <key>StandardErrorPath</key>
    <string>/tmp/nibar-audio-menu.log</string>
</dict>
</plist>
EOF

# Stop a helper started by hand too, or two would read the same FIFO
pkill -f "osascript -l JavaScript .*audio-menu.js" 2>/dev/null || true
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "✓ Started nibar audio menu helper ($LABEL)"
