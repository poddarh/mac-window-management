#!/bin/sh

# Brings forward the window whose secure field turned on Secure Keyboard Entry.
# Usage: focus-secure-input.sh <holder pid> [<holder .app path>]

PATH=/opt/homebrew/bin/:$PATH

PID=$1
APP_PATH=$2

case "$PID" in
  ''|*[!0-9]*) exit 1 ;;
esac

# yabai lists windows front to back across all spaces, so the holder's first window is the one it
# last brought forward: where its secure field was focused. For Chrome that window's active tab is
# the one with the field, since switching tabs would have released Secure Keyboard Entry.
WIN=$(yabai -m query --windows 2>/dev/null | jq -r --argjson pid "$PID" \
  'first(.[] | select(.pid == $pid and (."is-minimized" | not))) | .id' 2>/dev/null)

case "$WIN" in
  ''|*[!0-9]*) ;;
  *) yabai -m window --focus "$WIN" 2>/dev/null && exit 0 ;;
esac

# Without a window yabai can focus, activating the app still brings up its frontmost window
[ -n "$APP_PATH" ] && open "$APP_PATH"
