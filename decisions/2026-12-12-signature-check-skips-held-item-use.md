---
schema: 1
id: 95203a3b-6a31-449e-8648-fc94b2063131
title: 든 물건 쓰기(규칙 verb item, 폴백 item) show는 특기 시그니처 fx 검사에서 뺀다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: ability-signature-fx
scope: [src/core/fx.test.ts, src/core/fx.ts, content/screens/*.json]
revisit_when: 든 채로도 능력이 나가는 동사가 생기거나(ADR-1031 4절 개정), 든 물건 쓰기에 소리 글자를 붙이자는 설계가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
---
## 결정
- 특기 시그니처 검사(`missingSignatures`, ability-feedback 2·5절 "특기 연출 바로 다음은 시그니처 fx")는 든 물건 쓰기 show를 보지 않는다. 대상: 규칙 `verb: "item"`의 `show`, 폴백 `fallbacks.<대상>.item` 반응.
- 든 물건 쓰기 show에 장대 연출(`common.stretch`·`reach_wobble`)이 있어도 `ビヨーン`을 붙이지 않는다.
- 구현: `src/core/fx.test.ts` `isItemShow`. 첫 적용은 화면 2 `park_fountain` v2의 `crumbs_drop_rim`·`crumbs_wet_fountain`·`crumbs_wet_jacket`·`crumbs_pigeons`(PR #1499 `f2801ff`).

## 이유
- ADR-1031 4절 입력 표: 든 채로 쭉이 × 대상 = 든 물건 쓰기, 장대 능력은 안 나간다. 시그니처는 "특기를 실제로 쓰면" 붙는 피드백이라 대상이 아니다.
- 글자가 없어야 능력 쓰기와 물건 쓰기가 화면에서 갈려 보인다(Kai, #1499 답 3).

## 당시 상황과 제약
- v2 화면 2에서 든 부스러기 쓰기 규칙 4개가 장대 anim을 써서 검사에 걸렸다. Theo가 질문했고 Kai가 동의했다.

## 검토했지만 택하지 않은 안
- 든 물건 쓰기에도 `stretch_text`를 넣기: 장대가 안 나가는 행동에 "늘어난다" 글자가 떠서 거짓 피드백이 된다.
- 규칙마다 예외 목록에 적기: 다음 화면마다 목록이 늘고, 기준(동사)이 이미 데이터에 있다.