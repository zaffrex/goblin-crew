#!/usr/bin/env bash
# PATH shim named `claude`. Pick calls (-p --model haiku --tools "" [--system-prompt S]) go to the
# daemon socket; everything else execs the real claude. Env: PICK_SOCK, REAL_CLAUDE (default: first other `claude` on PATH).
set -u
# 진단(#1511): 래퍼가 불렸는지, 인자 모양이 맞는지 소켓 로그에 한 줄 남긴다. 앞 6개 인자만, 20자 넘는 값(프롬프트 등)은 <long>으로 가린다.
if [ -n "${PICK_SOCK:-}" ]; then
  shape=""; for a in "${@:1:6}"; do [ "${#a}" -gt 20 ] && a="<long>"; shape="$shape $a"; done
  printf '%s wrapper_call argc=%s args=%s\n' "$(date -u +%FT%TZ)" "$#" "$shape" >> "$PICK_SOCK.log" 2>/dev/null || true
fi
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
if [ -z "${REAL_CLAUDE:-}" ]; then
  me=$(readlink -f "$0"); IFS=: ; for d in $PATH; do
    [ -x "$d/claude" ] && [ "$(readlink -f "$d/claude")" != "$me" ] && REAL_CLAUDE="$d/claude" && break
  done; unset IFS
fi
[ -n "${REAL_CLAUDE:-}" ] || { echo "claude-wrapper: real claude not found" >&2; exit 127; }
exec "$REAL_CLAUDE" "$@"
