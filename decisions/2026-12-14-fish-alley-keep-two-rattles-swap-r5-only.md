---
schema: 1
id: 3e151320-b464-41c3-b942-0e42cc1501ec
title: 스테이지 6 fish_alley는 rattle 두 번(R4 냉동고·R5 배수관)을 그대로 두고, 지겨움이 나오면 R4가 아니라 R5만 바람(puff)으로 바꾼다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: fish-alley-design
scope: [docs/design/screens/fish_alley.md, content/screens/fish_alley.json]
related: [dec9f96f-8085-4b28-8d85-9c1ece67a577, eadfaf00-9646-41a1-b64c-e4fd81ef79fe]
revisit_when: 종이 시험 2나 Mia 회차에서 R5 앞뒤로 "또"·"지겹다"가 나올 때, 또는 R4가 스테이지 5를 거친 테스터에게도 추론되지 않을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1586
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 6 `fish_alley` 초안 2는 `sound.rattle` 두 번(R4 냉동고에 낀 언 청바지 빼기, R5 배수관에 낀 빨래망 빼기)을 그대로 둔다.
- 끼었을 때 이름은 스테이지 5 우체통 `靴下をはさんだポスト`와 같은 꼴로 둔다: `足をはさんだ冷凍庫`, `ネットをはさんだ管`(각 9자). 앞 판에서 울려서 뺀 것과 잇는 다리이고, 정답 동사는 이름에 안 넣는다.
- R5 연출에는 바람 줄을 띄우지 않는다(떨림 + `squeak_text`만).
- "또 울리기"가 지겹다는 관찰이 나오면 **R5만** 바꾼다: 빨래망이 관 입구 바깥 볼트에 살짝 걸려 펄럭이고(`のってる`), プピ 바람(`sound.puff`)이 날려 쇠살에 떨어뜨린다. R4는 바꾸지 않는다.

## 이유
- 스테이지 5 설계(`shop_tree.md` 초안 3)가 우체통에 `rattle`을 두 번 쓰기로 정해져, 5 → 6에서 같은 법칙이 네 번 이어진다.
- R4는 B'-1(냉동고에서 다리만 삐죽 → 혼자 선 청바지) 웃음 자리다. 5를 거친 플레이어에게는 R4가 "앞 판에서 배운 걸로 추론"(ADR-1031 C5 뒤 반쪽)이 되어, 종이 시험 1에서 10클릭 헤맨 곳이 풀릴 것으로 본다.
- 지겨움을 받을 쪽은 덜 아까운 R5다. 바람은 도랑을 건너고 쿵은 못 건넌다(T3)는 대비도 산다. 단 "바람은 도랑을 건넌다"는 **긴 가로 바람 prop-fx 칸(2칸, Luna)이 있어야 그림으로 참**이다. 지금 가로 `wind`(24×12px)로는 관까지 안 닿는다. R5를 바꿀 때 그림 셈에 넣는다.
- 종이 시험 1 테스터가 `rattle`을 "바람"으로 읽어서, R5에서 바람 줄을 빼 둘을 섞지 않는다.

## 검토했지만 택하지 않은 안
- 초안 1 Q3 후보(R4를 "얼음 판에 붙음 → ズッシー 쿵으로 떼기"로 바꿈): B'-1 웃음 자리를 잃고 표 밖 성질이 1개 늘어서 버렸다.
- 지금 바로 R5를 `puff`로 바꿈: 관 그림이 바뀌고 C7 물건 수를 지키려면 관 반응을 따로 남겨야 한다. "또"는 아직 관찰이 아니라 걱정이라 종이 시험 2를 먼저 본다.
- R5를 `weight.shake_down`(ズッシー 쿵)으로: T3 "쿵은 도랑 건너까지 안 간다"와 어긋난다.