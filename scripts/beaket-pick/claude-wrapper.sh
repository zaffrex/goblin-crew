#!/usr/bin/env bash
# PATH shim named `claude`. Pick calls (-p --model haiku --tools "") go to the
# daemon socket; everything else execs the real claude. Env: PICK_SOCK, REAL_CLAUDE.
set -u
if [ "${1:-}" = "-p" ] && [ "${2:-}" = "--model" ] && [ "${3:-}" = "haiku" ] && [ "${4:-}" = "--tools" ] \
   && [ -S "${PICK_SOCK:-}" ]; then
  sys=""
  for ((i=1;i<=$#;i++)); do [ "${!i}" = "--system-prompt" ] && { j=$((i+1)); sys="${!j}"; }; done
  exec node "$(dirname "$0")/client.mjs" "$PICK_SOCK" "$sys"
fi
exec "$REAL_CLAUDE" "$@"
