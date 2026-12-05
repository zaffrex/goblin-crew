#!/usr/bin/env bash
# #1292 (#89, 진마씨 12/4 제안 3): 새 파일을 Write 하기 *전에* 그 경로의 결정을 띄운다.
# 플러그인 훅은 PostToolUse뿐이라 새 파일은 쓰고 난 뒤에야 뜬다. 플러그인 코드는 안 고치고,
# 같은 `hook post-tool-use` 경로 검사를 PreToolUse에서 불러 출력의 이벤트 이름만 바꾼다.
#
# 안전:
#  - 12/7 00:00 KST 전에는 아무것도 안 한다(NOW 비교, #89 실험 조건). TEST용 PROMPT_NOW_EPOCH.
#  - QA 실행(AGENT_ROLE=qa)에서는 아무것도 안 한다.
#  - 플러그인이 꺼진 실행에는 이 훅이 아예 안 붙는다(agent.yml이 BEAKET_ENABLED일 때만 --settings를 준다).
#  - 새 파일 Write에서만 동작. 읽기만 하고(결정 폴더) 네트워크·저장소 밖 쓰기 없음(상태는 플러그인 자기 폴더 .git/beaket).
#  - 어떤 실패도 exit 0 + 출력 없음. 10초(settings의 timeout) 넘으면 훅만 끊긴다.
set -u
[ "${AGENT_ROLE:-}" = "qa" ] && exit 0
now="${PROMPT_NOW_EPOCH:-$(date +%s)}"
[ "$now" -ge "$(TZ=Asia/Seoul date -d '2026-12-07 00:00' +%s)" ] || exit 0
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
plugin="$root/.github/beaket/plugin/beaket.mjs"
[ -f "$plugin" ] || exit 0
input="$(cat)"
file="$(printf '%s' "$input" | jq -r 'select(.tool_name=="Write") | .tool_input.file_path // empty' 2>/dev/null)" || exit 0
[ -n "$file" ] || exit 0
case "$file" in /*) ;; *) file="$root/$file" ;; esac
[ -e "$file" ] && exit 0
out="$(printf '%s' "$input" | timeout 8 node "$plugin" hook post-tool-use 2>/dev/null)" || exit 0
[ -n "$out" ] || exit 0
printf '%s' "$out" | jq -c '.hookSpecificOutput.hookEventName="PreToolUse"' 2>/dev/null || true
exit 0
