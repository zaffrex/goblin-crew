#!/usr/bin/env bash
# PATH shim named `claude`. Pick calls (-p --model haiku --tools "" [--system-prompt S]) go to the
# daemon socket; everything else execs the real claude. Env: PICK_SOCK, REAL_CLAUDE.
set -u
if [ "${1:-}" = "-p" ] && [ "${2:-}" = "--model" ] && [ "${3:-}" = "haiku" ] && [ "${4:-}" = "--tools" ] \
   && [ -S "${PICK_SOCK:-}" ]; then
  sys=""
  shift 5 2>/dev/null || shift $#
  while [ $# -gt 0 ]; do
    if [ "$1" = "--system-prompt" ]; then sys="${2:-}"; shift $(($# > 1 ? 2 : 1)); else
      echo "claude-wrapper: unsupported pick arg: $1" >&2; exit 2
    fi
  done
  exec node "$(dirname "$(readlink -f "$0")")/client.mjs" "$PICK_SOCK" "$sys"
fi
exec "$REAL_CLAUDE" "$@"
