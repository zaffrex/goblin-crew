---
schema: 1
id: 5e880786-5cee-4ad8-9b0e-834daabd8298
title: 빨래방 v2 클리어 gap_drag는 든 젖은 수건을 take하고, 수건 present에 key.back:false를 더해 장대 연출 뒤 수건이 틈 밖 한 장만 보이게 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-clear
scope: [content/screens/laundromat.json, tests/art/laundromat-timing.test.ts]
related: [83cf3942-ef82-4670-8878-0c9583a9540d, 042fb914-74fd-4b79-8f2d-40dc15f5ddcc, 3652cc6f-8376-42f6-bd64-2f68c20f4d7d]
revisit_when: Mia·진마씨가 장대로 미는 동안(장대 끝 수건 + 틈 밖 N8) 수건이 두 장으로 보인다고 하거나, 클리어 뒤에도 수건을 다시 쓰는 판(클리어 뒤 계속하기)이 생길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1090
  - issue: zaffrex/goblin-crew#1067
---
## 결정
- `laundromat` 클리어 규칙 `gap_drag`의 `do`에 `take: ["towel"]`을 더한다. 쭉이 손(`hands`)이 클리어에서 빈다.
- 수건 핫스팟 `present`를 `{ washer.towel: false, key.back: false }`로 한다. 새 플래그는 만들지 않는다(`key.back`은 같은 규칙이 켠다). 검사 `take-leaves-item`이 이걸 요구한다.
- 시점: 손 그림(`handsShown`)과 수건 물건의 보이는 플래그가 둘 다 쭉이 첫 연출(`common.stretch`) 끝에 바뀌어서, 수건이 장대 끝 → 틈 밖(`gap.towel_cover` hold → `towel_drag`)으로 한 틱에 넘어간다.
- `tests/art/laundromat-timing.test.ts`가 클리어 사례에서 장대 연출 뒤 매 틱 `carried()` null, 수건 `present` false를 고정한다.

## 이유
- `take`가 없으면 `pull_back`의 서 있기 0 칸(장대 연출 뒤 46틱)부터 대사·`roll_up`·카드 내내 젖은 수건이 장대 끝에 그려지고, 틈 앞에는 끌려온 뭉치(N9 hold)가 있어 수건이 두 장으로 보인다(#1090 Luna 우려 1).
- `take`만 넣으면 손이 빈 순간 바닥 더미(156,220)가 다시 그려져 세 장이 된다. 그래서 `present`를 같이 끈다.
- 그림 0칸, 대사·클리어 길이 그대로(5.43초).

## 당시 상황과 제약
- 결정 83cf3942가 이 줄을 "퍼즐 데이터라 Kai 몫"으로 남겼다. 그 결정의 순서·hold는 그대로다.
- 장대로 미는 동안(10~48틱)은 장대 끝 수건과 틈 밖 N8이 같이 보인다. "밀어 넣는 중"으로 읽힐 거라 보고 그대로 둔다.

## 검토했지만 택하지 않은 안
- 그대로 두기: 카드까지 두 장이 남는다.
- 새 플래그 `towel.used`: `key.back`과 늘 같이 켜져서 뜻이 겹친다.
- `washer.towel`을 켜서 끄기: 세탁기 그림(N4)이 수건 든 모습으로 바뀐다.