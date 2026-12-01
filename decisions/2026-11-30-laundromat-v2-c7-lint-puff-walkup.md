---
schema: 1
id: 348c1393-bad0-4bd1-9913-3dc28a3e291e
title: 빨래방 v2 C7은 낀 동전의 이유를 보풀로 바꾸고, プピ가 세탁기 옆까지 걸어가 바람(sound.puff)으로 보풀을 날려 동전을 넣는다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: laundromat-design
scope: [docs/design/screens/laundromat-v2.md, content/screens/laundromat.json, content/text/ja.json, art/scenes/laundromat*.mjs]
supersedes: 3ddae7d2-c9f0-4560-9b41-bc7c12852ce7
related: [191be682-eb9d-47af-b3fd-870f8630fcfa, cc464616-0b15-4041-b0a8-aa2e8c5768a6, 2a6853af-8d8f-43d6-80c9-e4601fc48ba4]
revisit_when: Mia 재확인에서 새 ⑥ "왜 들어갔나"를 또 설명 못 하면(그때 PM이 C7 빼기를 추천), 보풀을 못 봤다는 보고가 나오면(크기·색만 고침), "왜 이번엔 걸어갔지"가 이상하다로 나오면(T8도 걷게)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
  - pr: zaffrex/goblin-crew#1155
---
## 결정
- 결정 3ddae7d2의 사슬은 한 곳만 빼고 그대로 이어받는다: プピッ으로 까치를 깨우면 수건이 같이 떨어짐(`magpie.gone` + `towel.down`) → 묵직이 쿵으로 자판기 동전(`weight.shake_down`) → 쭉이가 수건과 동전을 세탁기에 넣음 → (바뀜) → 탈수 전에 문이 열려 흠뻑 젖은 수건(`towel.soaked`) → 묵직이 쿵 = 짜기(`weight.wring`, 한 단만) → 쭉이가 덮어 끌어옴. 10클릭, 깊이 6, 쭉이 6/10, C5 경고 받아들임.
- **바뀌는 곳(⑥)**: 낀 동전은 투입 홈의 **회색 보풀**에 걸려 멈춘다(그림 N5'). プピ × 세탁기(`coin.stuck`)는 **세탁기 오른쪽 옆(발 x 236)까지 걸어가** 고무 닭을 꽉 쥐고, 부리에서 바람(`wind`)이 나가 **보풀이 날아가고**(N13) 동전이 들어간다. 성질 줄은 `sound.rattle` → **`sound.puff`**. 플래그·`solution`·셈은 그대로.
- 걷기는 핫스팟 변형의 UI 필드(가칭 `walkUp: ["squeak"]`, 동사 목록, 빈 배열 오류)로 `washer` `coin.stuck` 변형 한 줄에만 켠다. 퍼즐 판정은 안 읽는다. 최종 이름·모양은 Theo 코어 PR.
- T8(`washer_hum` → `washer_puff_empty`)은 원거리 그대로, 통 떨림을 빼고 바람만 픽 + `ひゃっ…\n風が出ただけです`. ⑥ 결과 줄은 `washer_rattle_go` → `washer_puff_go` `ひゃっ、ホコリが飛んだ！\n…100円、入りました！`(결정 191be682의 이 한 줄을 대체).
- 바람 `wind`는 `sound.puff`를 쓰는 규칙(⑥, T8, `towel_puff`·`_wet`·`_soaked`)에만 붙인다. 까치·동전·셔터 `squeak`에는 안 붙인다.
- 새 그림 2칸(N5' 보풀 띠 약 22×3 동전 오른쪽 아래, N13 날림 4자리 위로 휘는 호), 화면 15칸.
- 설계 원본: `docs/design/screens/laundromat-v2.md` 16-13절.

## 이유
- Mia가 ⑥ 뒤 "왜 들어갔나"를 네 번 연속 설명 못 했다. 소리로 통을 떨어 낀 동전을 뺀다는 물리는 화면에도 생활 상식에도 없었다(Mia는 "밀었다"로 메움). 홈에 낀 먼지는 불어서 뺀다는 상식이 있고, 원인(보풀 띠)과 결과(보풀이 날아감)가 그림으로 한 자리에 있어 글을 더 세게 하지 않아도 된다.
- 고무 닭을 공기 펌프로 쓰는 게 공통 표가 꼽은 "능력의 엉뚱한 사용"이라 기준 앞 반쪽(예상 못 함)도 남는다.
- 걸어가야 부리와 동전 사이 약 52px, 사이에 아무도 없음(PM 조건 ①). 원거리면 126px에 ノビー가 끼어 원인과 결과가 따로 논다(Luna·Theo 측정).
- 진마씨 L3 답 B(`#goblin-ceo` 2026-12-01, PR #1155 결정 기록).

## 검토했지만 택하지 않은 안
- 안 2(C7 빼기): "왜"가 필요 없지만 뻔함 쪽이고 プピ 정답 길 몫이 첫 행동 하나로 줄어 C4(a) 경고(6/9). 새 C7이 또 실패하면 이 안.
- 바람 줄만 120px로 늘이기: "레이저"로 읽히고 ノビー가 사이에 남는다.
- 세탁기 왼쪽 옆·문 앞에 서기: 1.8초 가로지름 / 문을 가려 ⑥ 결과가 안 보임.
- `walkUp: true`: 이 상태에서 `look`까지 걸어가 또 하나의 예고가 된다.
- T8도 걷게: 누른 사람이 0명이라 얻는 게 작고, 멀리서 불어야 `風が出ただけです`가 참말이다.