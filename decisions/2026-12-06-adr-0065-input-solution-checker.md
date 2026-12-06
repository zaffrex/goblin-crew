---
schema: 1
id: 7daf6b65-7db4-47da-933c-44b920c8742a
title: ADR-0065 연출 중 입력(걷기만 건너뛰기·큐 없음), solution 자동 플레이, step 하나로 도는 검사 도구와 실패/경고 표를 장면·검사 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0065-puzzle-data-model
scope: [src/core/scene.ts, src/main.ts, src/core/puzzle/bfs.ts, src/core/puzzle/check.ts, src/core/puzzle/validate.ts, tests/playthrough/**, content/screens/**, docs/design/ui-interaction.md]
related: [0b1c0b8a-7743-4189-997b-28e0ad1ca8ac, 0d995a4a-8660-4e30-8782-167ccc114f3a, ab081f61-64aa-47cd-ac5f-77c31bc09a38, 69cfa33c-745e-4771-a0d5-349b123b0d3b, 62749acf-4155-4a09-bd80-a8c05f7abd13, e98f6115-5bdf-4479-9d2e-28de6784c4f2]
revisit_when: ADR-0065 6·7·8절이 개정되거나, 연출 중 입력을 줄 세우고(큐) 싶어지거나, 한 화면 도달 상태가 10만을 넘을 때. 노드·리셋 간선은 ADR-0096, BFS 간선 동사는 결정 0b1c0b8a가 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - pr: zaffrex/goblin-crew#87
  - issue: zaffrex/goblin-crew#68
  - issue: zaffrex/goblin-crew#67
---
## 결정
**정식 = `docs/adr/0065-puzzle-data-model.md` 6·7·8절(6절 2026-11-15 #68 개정 포함). 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다. 8절의 노드·리셋 간선·피해 간선 재호출은 **ADR-0096이 대체**했고, 간선에서 시도하는 동사는 **결정 0b1c0b8a**(누르기로 낼 수 있는 동사만)가 바꿨다. 그 두 줄은 여기 옮기지 않는다.

- **`step`은 즉시 끝나고 상태도 즉시 바뀐다.** 엔진은 이벤트를 시간에 맞춰 재생만 한다.
- **걷기(`walk`) 재생 중 탭은 걷기만 끝 위치로 건너뛰고, 새 행동은 받지 않는다.** 남은 이벤트는 그대로 재생(반응이 새 행동에 밀려 사라지지 않게, ADR-0018 F2). 구현 `scene.ts` `sceneTap`.
- **반응(`anim`·`say`) 재생 중 입력은 대사 넘기기로만** 쓴다. 반응이 끝나야 다음 행동.
- **같은 `floor` 안 바닥 걷기는 퍼즐 행동이 아니다.** 엔진 좌표만 바뀌고 `step`을 부르지 않는다. `floor`가 아닌 자리에서 바닥을 누르면 `move floor`.
- **큐(입력 미리 쌓기)는 두지 않는다.** 연출 중 입력은 버린다.
- **`solution`**은 화면 JSON 안 `Action` 배열. 자동 플레이(`tests/playthrough/`)는 `initialState`부터 `step`하며 확인한다: 모든 행동 `source`가 `rule` 또는 `move`, 게이지가 0이 되지 않음, 마지막 행동에서 `clear`. M6 길이는 `solution` 길이와 BFS 최단으로 센다.
- **검사 도구는 `step`만으로 그래프를 만든다. 다른 퍼즐 해석 코드를 두지 않는다**(`bfs.ts`). `invalid`·같은 키 간선은 버리고, `blocked`는 늘 버려지며, `release`는 간선이다.
- **실패**: 스키마·ID 문법·참조 무결성·자리/핫스팟 ID 중복·`stay`·캐릭터 ID/`self` ID 금지·`hintAbility`는 능력 동사·대사 14자×2줄(`validate.ts` `LINE_MAX`)·`hold`의 `releaseTo`는 `free` / 정원 초과(경로 출력) / 정답 도달 / S3 막다른 상태(경로, `via reset`) / M1·M2 필수 능력(능력 하나씩 빼고 다시 봄) / M3·M4 / `solution` 재생.
- **경고**: M5 동사 비율, M6 경로 길이, S2 `hold` 자리 ≤2, R1(지금 값은 ADR-0422, 기록 62749acf), 도달 상태 10만 초과.
- 화면 순서는 `content/screens/order.json`의 ID 배열.

## 이유
- 진마씨 12/4 제안 1, #1290 방법 A. 입력 줄은 `scene.ts`·`main.ts`를 고칠 때, 판정 표는 검사 파일·화면 JSON을 고칠 때 안 보이면 놓친다.
- 걷기 뒤 반응이 새 입력에 밀려 사라지는 문제가 #68에서 실제로 나와 원래 문장을 고쳤다.

## 당시 상황과 제약
ADR 8절 I2 줄의 ID 매니페스트(`content/ids.json`)는 12/7 현재 파일이 없다(검사 미구현). 그래서 이 기록의 실패 목록에 넣지 않았다. 사슬 숫자(C1~C9)와 노드 5만 경고는 ADR-1031(기록 e2a52a6c·0d995a4a)이 이 표 위에 더했다.