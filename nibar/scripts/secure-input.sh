#!/bin/sh

# Prints the app holding macOS Secure Keyboard Entry as JSON, or {} when no app holds it.
# While any app holds it, skhd refuses to start and running hotkey daemons get no key events.

PATH=/opt/homebrew/bin/:$PATH

# The holder's PID lives on the registry root, so depth 1 is enough and skips walking the whole tree
PID=$(ioreg -l -w 0 -d 1 | sed -n 's/.*"kCGSSessionSecureInputPID"=\([0-9]*\).*/\1/p' | head -n 1)

if [ -z "$PID" ] || [ "$PID" = "0" ]; then
  echo "{}"
  exit 0
fi

EXE=$(ps -o comm= -p "$PID")

# Use the outermost .app bundle, so helper processes and Chrome app shims show the app the user sees
APP_PATH=$(printf '%s\n' "$EXE" | awk -F'\\.app/' 'NF > 1 { print $1 ".app"; exit }')

if [ -n "$APP_PATH" ]; then
  NAME=$(basename "$APP_PATH" .app)
elif [ -n "$EXE" ]; then
  NAME=$(basename "$EXE")
else
  NAME="exited process"
fi

jq -n -c --argjson pid "$PID" --arg name "$NAME" --arg path "$APP_PATH" \
  '{pid: $pid, name: $name, path: $path}'
