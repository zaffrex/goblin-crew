---
schema: 1
id: 3ddae7d2-c9f0-4560-9b41-bc7c12852ce7
title: 빨래방 v2 C3은 빼고, 수건은 까치와 같이 떨어지며 ズッシー 쿵은 흠뻑 젖은 수건을 한 단 짜는 데(weight.wring) 쓴다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-design
scope: [docs/design/screens/laundromat-v2.md, docs/design/ability-property-table.md, content/screens/laundromat.json, content/text/ja.json]
supersedes: 498efd4d-7252-460c-b273-eb51b0fdee0e
related: [d902eb01-f9b5-43fd-9279-d7a380d66aae, 8125ed4a-8ec3-435a-975d-605db4fb477b, 87e298d6-7538-490b-8995-97abf8c9b2a1]
revisit_when: 묶음 3 결과를 분류할 때, 또는 짜기(8번)를 Mia가 "#8 설명"으로 말하지 못하고 다 밟아 보다 맞혔을 때, 또는 다음 화면 설계에서 weight.wring 두 번째 사용(C5)을 정할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
  - issue: zaffrex/goblin-crew#1031
---
## 결정
- 빨래방 v2 다시 짜기의 전제(문 밖 열쇠를 가게 안에서 되찾기)와 메커닉 방향(역회전 건조기 대신 젖은 수건 물건 사슬)은 결정 498efd4d 그대로 둔다. 바꾸는 것은 사슬 문장이다.
- 새 사슬: プピッ으로 까치를 깨우면 깔고 있던 수건이 **같이 떨어진다**(`magpie.gone` + `towel.down`) → 묵직이 쿵으로 자판기 동전(`weight.shake_down` 1번) → 쭉이가 수건과 동전을 세탁기에 넣음 → 낀 동전을 プピッ으로 울림(`sound.rattle`) → 탈수 전에 문이 열려 **흠뻑 젖은 수건**(`towel.soaked`, `びしょぬれタオル`, 쭉이가 못 듦) → **묵직이 쿵 = 짜기**(`weight.wring`) → `ぬれた` → 쭉이가 덮어 끌어옴. 10클릭, 깊이 6, 쭉이 6/10.
- 특기 성질 공통 표 `weight.wring`은 **한 단만** 짠다(`びしょぬれ` → `ぬれた`). `ぬれた` 천을 또 밟으면 더 안 나오고 마르지 않는다. 짠 수건을 또 밟아 생기는 막다른 상태를 표 줄 뜻으로 막는다.
- C5(같은 줄 두 번)는 경고를 받아들인다(ADR-1031 C5는 경고 단계).
- 설계 원본은 `docs/design/screens/laundromat-v2.md` 16절.

## 이유
- 묶음 1·2 여섯 번 중 2-1을 뺀 다섯 번이 C3(덕트 위 수건 → ズッシー 쿵) 근처에서 막혔다. ズッシー × 덕트 위 수건은 2-1 한 번뿐이었다. C3은 이 판이 노린 아하("빨래를 한다")가 아니라 우연히 생긴 벽이었다.
- 까치 깨우기(①)는 여섯 번 모두 찾았고, 움직인 물건은 다 봤다. ①에서 수건이 바로 바닥 더미가 되면 덕트 부품으로 읽힐 시간이 없다(Luna).
- 어려움을 노린 자리(빨래 → 꼬리)로 옮기고, "가벼움 → 너무 무거움 → 딱 좋음" 세 단계로 "예상 못 했는데 알고 나면 당연한"을 만든다. 문이 탈수 전에 벌컥 열리는 기존 연출이 흠뻑의 이유가 된다.
- 밟아서는 마르지 않는다는 게 생활 상식이라, 막다른 상태 막기를 화면 예외가 아니라 표 줄 뜻으로 둘 수 있다. 이 줄은 아직 어느 화면에도 안 나왔다.

## 당시 상황과 제약
- 진마씨 답 C(`#goblin-ceo` 2026-11-30): C3을 설계부터 다시 → 그림 → 묶음 3 → 요청. PM 조건: 바꾸는 건 C3 한 고리, ADR-1031 셈 지킴, 단서 사슬 표, 뺄 순서 새로 기록.
- 그림: 새 1칸(흠뻑 수건 밑 물웅덩이), N1 늘어짐 1칸 지움, 화면 합 13칸 그대로(Luna, #1093).

## 검토했지만 택하지 않은 안
- A 매달린 수건(덕트 꺾인 자리에 걸어 ズッシー 쿵): 고리 모양 그대로라 C5가 남지만, 여섯 번 중 다섯 번이 안 한 행동을 자리만 옮겨 정답에 둔다. 자리·길 데이터 4곳을 다시 잡아야 한다(Luna).
- 자판기 동전을 プピッ(`sound.rattle`)으로 바꿔 C5를 살리기: 여섯 번 모두 통한 고리(ズッシー × 자판기)를 건드린다.
- `weight.wring`을 "한 단 덜 젖음"으로만 적기: `ぬれた` → 마름이 남아 같은 막다른 상태가 생긴다.