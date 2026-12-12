# 결정 찾아보기 셈 (#1167, #89)

`agent.yml`의 `Count decision lookups` step이 실행마다 숫자만 남긴다(artifact `lookup-<role>-<run_id>`, 30일).
`before_first_edit`는 Edit·Write·MultiEdit·NotebookEdit 기준이다. Bash로 고친 파일은 안 잡힌다.

모으기:

```
for r in $(gh run list -w agent.yml -L 100 --json databaseId -q '.[].databaseId'); do
  gh run download "$r" -p 'lookup-*' -D /tmp/lookups/$r 2>/dev/null
done
jq -s . /tmp/lookups/*/*/lookup.json
```

## 놓친 결정 재생 (#1357, #89 M2-다)

```
node scripts/metrics/replay-misses.ts before        # 당시: 사례마다 PR 머지 직전 main
node scripts/metrics/replay-misses.ts origin/main   # 지금 main (또는 아무 ref)
node scripts/metrics/replay-misses.ts origin/main --tool edit   # 고침 뒤 셈: 고친 내용을 Edit/Write로 보낸다
node scripts/metrics/replay-misses.ts origin/main --tool edit --as-of case   # 후보는 사례 🔁 시각 앞에 생긴 결정만(#1501, 판정 기준)
```

사례는 `replay-cases.json` 한 파일이다. 새 "예"는 `origin: "added"`로 한 줄 더한다(원래 4건과 따로 센다). 훅 순위=훅이 그 파일에 처음 띄운 목록에서 몇 번째(≤3이 점수, #1359), A=훅 출력에 있음(참고), B=`check_paths` 순위(참고), C=검사로 막힘(`blockedByCheck`에 손으로).
셈(진마씨 Ⓑ 12/8): 입력이 같아도 놓침 하나를 한 건으로 따로 센다. 기대가 여럿이면 다 떠야 잡음이고, `match: "any"`(K3)만 하나로 잡는다. 기록 [docs/decisions/2026-12-06-89-extension-replay-metric.md](../../docs/decisions/2026-12-06-89-extension-replay-metric.md) "고침 12/8".
`--tool edit`(진마씨 12/9): 고르기는 고칠 때만 불려서 고침 뒤엔 이걸로 센다. 사례마다 🔁 받은 커밋 diff를 Edit `old_string`(앞뒤 줄 + `-` 줄)·`new_string`(앞뒤 줄 + `+` 줄)으로 나눠 보내고, 새 파일이면 Write `content`로 보낸다. `--input`을 안 주면 diff 입력이다. 그 파일 diff가 비면 빈 Edit이 가고, 고침 쪽은 고르지 않고 지금 순서로 보여 준다.
`--as-of case`(진마씨 12/12): 사례마다 🔁 시각(`reviewedAt`, 없으면 `reviewedCommit` 커밋 시각) 뒤에 생긴 기록을 지우고 돌린다. 기록이 생긴 시각 = 파일이 처음 들어온 커밋 시각, 제목이 `ADR-NNNN`인 옮겨 적기는 ADR 파일 시각. 기대 결정도 따로 봐주지 않고, 빠지면 `기록 없음(당시)`. 얕은 클론이면 시각을 못 읽어 그 실행의 모든 사례를 안 자른다(`git rev-parse --is-shallow-repository`, 표에 `당시 시각 모름(안 자름)`).
결정 상태는 ref의 트리를 origin 없는 임시 저장소에 풀어 읽는다. 실제 실행은 checkout + origin/main 결정을 합치는 점이 다르다.

## Beaket 고르기 셈 (#1520, #89 1주 시작점)

```
node scripts/metrics/picks.ts [--json] [--since <ISO>]   # 기본 since = 12/12 13:47 KST(#1500 머지)
```

`agent.yml` 실행의 artifact `beaket-events-<role>-<run_id>`(30일)를 받아 `picked`·`pick-failed`(reason별)를 실행별로 세고, 첫 `picked`의 `at`(KST 포함)과 "고르기 안 돎"·"1주" 구간 합을 낸다. 첫 성공 전이면 `아직 0`이다. 구간은 이벤트 `at` 기준 [시작, 끝)이다.
팀 실행 판정: 팀 정기·이벤트 실행도 전부 `gh workflow run`이라 run의 `event`는 늘 `workflow_dispatch`다. 그래서 `triggering_actor`가 `github-actions[bot]`인 실행만 팀 실행으로 세고, 사람 계정이 누른 수동 재현·QA는 뺀다.
