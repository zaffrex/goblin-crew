#!/usr/bin/env bash
# PATH shim named `claude`. Pick calls (-p --model haiku --tools "" [--system-prompt S]) go to the
# daemon socket; everything else execs the real claude. Env: PICK_SOCK, REAL_CLAUDE (default: first other `claude` on PATH).
set -u
# 진단(#1511): 래퍼가 불렸는지, 인자 모양이 맞는지 소켓 로그에 한 줄 남긴다. 앞 6개 인자만, 20자 넘는 값(프롬프트 등)은 <long>으로 가린다.
if [ -n "${PICK_SOCK:-}" ]; then
  shape=""; for a in "${@:1:6}"; do [ "${#a}" -gt 20 ] && a="<long>"; shape="$shape $a"; done
  printf '%s wrapper_call argc=%s args=%s\n' "$(date -u +%FT%TZ)" "$#" "$shape" >> "$PICK_SOCK.log" 2>/dev/null || true
fi
# 고르기 호출 판별(#1511): 플러그인은 `-p --model haiku --output-format json --tools "" --setting-sources "" --strict-mcp-config
# --no-session-persistence --effort low --system-prompt S`를 보낸다. 자리에 의존하지 않고 -p, --model haiku, --tools ""가 다 있으면 고르기로 본다.
# 데몬이 모델·도구·effort·출력 형식을 스스로 정하므로 그 플래그 값은 읽고 버린다. 모르는 플래그나 다른 출력 형식이면 exit 2.
is_pick=0
if [ -S "${PICK_SOCK:-}" ] && [ "${1:-}" = "-p" ]; then
  has_model=0; has_tools=0; sys=""; bad=""; args=("$@"); n=${#args[@]}; i=1
  while [ "$i" -lt "$n" ]; do
    a="${args[$i]}"; v="${args[$((i+1))]:-}"
    case "$a" in
      --model) [ "$v" = "haiku" ] && has_model=1; i=$((i+2));;
      --tools) [ "$v" = "" ] && has_tools=1; i=$((i+2));;
      --output-format) [ "$v" = "json" ] || bad="--output-format $v"; i=$((i+2));;
      --setting-sources|--effort) i=$((i+2));;
      --strict-mcp-config|--no-session-persistence) i=$((i+1));;
      --system-prompt) sys="$v"; i=$((i+2));;
      *) bad="$a"; i=$((i+1));;
    esac
  done
  [ "$has_model" = 1 ] && [ "$has_tools" = 1 ] && is_pick=1
fi
if [ "$is_pick" = 1 ]; then
  [ -z "$bad" ] || { echo "claude-wrapper: unsupported pick arg: $bad" >&2; exit 2; }
  exec node "$(dirname "$(readlink -f "$0")")/client.mjs" "$PICK_SOCK" "$sys"
fi
if [ -z "${REAL_CLAUDE:-}" ]; then
  me=$(readlink -f "$0"); IFS=: ; for d in $PATH; do
    [ -x "$d/claude" ] && [ "$(readlink -f "$d/claude")" != "$me" ] && REAL_CLAUDE="$d/claude" && break
  done; unset IFS
fi
[ -n "${REAL_CLAUDE:-}" ] || { echo "claude-wrapper: real claude not found" >&2; exit 127; }
exec "$REAL_CLAUDE" "$@"
