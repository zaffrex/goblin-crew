---
schema: 1
id: a58e9802-3c23-41f5-bef2-2813d404727c
title: ADR-1031 입력 표(누가·손·누른 곳)와 든 물건 그림 규칙(장대 끝 carry, ≤20×20, 정답 밖 반응은 공용)을 입력·엔진·그림 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr-1031-item-chain
scope: [src/core/interact.ts, src/core/sceneArt.ts, src/engine/**, art/scene-build.mjs, art/sprites/**, art/scenes/**, public/sprites/**, docs/design/screens/**]
related: [614886db-75d6-47f5-b09e-0daadd8f41a6, 042fb914-74fd-4b79-8f2d-40dc15f5ddcc, c7e4b9b9-fc14-42f3-b641-1a0672d43c95, 53feb211-31a1-4265-8438-1a3a3d5ef900, 771d45fe-c393-4e2e-8932-75834935b8ad]
revisit_when: ADR-1031 4·5절이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - pr: zaffrex/goblin-crew#1037
  - pr: zaffrex/goblin-crew#1042
---
## 결정
**정식 = `docs/adr/1031-item-chain-puzzle-body.md` 4절 표·5절. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **입력(4절 표)**: 빈손 쭉이 × 들 물건 = 집기 / 빈손 쭉이 × 장치 = 장대 능력 / 쭉이 아닌 사람 × (화면에 놓인) 들 물건 = 그 사람 능력이 그 물건에 / 든 채로 쭉이 × 아무 대상 = 든 물건 쓰기(장대 안 나감) / 든 채로 쭉이가 골라진 상태에서 쭉이 얼굴 = 내려놓기(`free` 자리만, 아니면 캐릭터 폴백) / 든 채로 쭉이 × 바닥 = 든 채로 걷기. 다른 사람이 골라진 채 쭉이 얼굴 = 쭉이 고르기. 쭉이가 든 채로 다른 사람을 골라도 손은 그대로다. 그 사람은 위 표의 "쭉이가 아닌 사람" 줄대로 움직인다.
- 쭉이가 **든** 물건에 남이 능력을 쓰는 경우는 ADR 뒤 결정 771d45fe(폴백 `on_held`, 규칙 안 봄)가 정한다.
- **내려놓은 위치는 퍼즐 상태가 아니다.** 엔진이 쭉이가 선 `free` 자리 x에 그리고 핫스팟 상자를 옮긴다. "어디에 두기"가 퍼즐이면 내려놓기가 아니라 쓰기 규칙으로 쓴다.
- **든 물건은 쭉이 장대 끝 `carry` 점에 얹는다**(몸 칸 0, 손 포즈 그림 없음). `tip`과 다른 키다. 엔진은 `carry` 점에 물건 그림의 **아래 가운데**를 맞춘다(그리는 기준점).
- **장대 끝에 다는 그림은 ≤20×20.** 칸 위 끝이 발에서 64px라 큰 물건은 높은 대상(y 200 위)과 겹친다. 넘는 물건만 작은 그림 1칸을 따로 그린다. (빌드 실패: `art/scene-build.mjs` `CARRY_MAX`)
- **정답 길이 아닌 "쭉이 아닌 사람 × 들 물건" 반응은 공용으로 막는다**(기존 `common.stomp`·`common.squeeze_chicken` + 공용 흔들기 + 대사). 정답 길에 든 것만 그린다. 든 채로 쭉이 × 틀린 대상은 `common.reach_wobble` + 대사(0칸).
- 성질 차이는 화면 속 물건과 장대 끝 그림 모두 효과 시트 + 호버 라벨 낱말로 같이 보인다(C3).

## 이유
- #89 M2-나에서 놓친 고침에 "막대 끝 20×20"이 있었다(진마씨 12/4 제안 1, `#goblin-ceo` 2026-12-04). 그림·설계 파일을 고칠 때 이 줄이 안 떴다. #1290 방법 A.
- `carry` 점 세부는 결정 614886db, 걷기 라벨은 c7e4b9b9에 있다. 이 기록은 그 위의 ADR 규칙이다.

## 당시 상황과 제약
#89 12/6 판정 숫자가 안 섞이게 **12/7 00:00 KST 뒤에 머지**한다. 5절 칸 수 추정·실측 표는 비용 숫자라 옮기지 않았다(규칙이 아님).