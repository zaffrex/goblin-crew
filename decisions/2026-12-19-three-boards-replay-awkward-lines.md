---
schema: 1
id: 0a78bd4d-116c-40fa-b40d-96b6f8470b8c
title: 세 판 이어 하기 1의 어색한 4줄을 고치고, magpie_squeak은 `あれ？カササギさん、\nもう起きてます…`, 진입 E3은 `…踏んでた。`로 줄인다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-19
owner: "@zaffrex"
topic: laundromat-text
scope: [content/text/ja.json, docs/design/screens/laundromat-v3.md, docs/design/ja-text.md]
supersedes: e927611c-a12d-44e0-b9c7-50fe6edbbf77
related: [ebed71b0-90a1-4a3e-8315-5d018e80f2d9, a0cedad7-ef73-4111-8609-2ae3a3f55616, 6c40f89c-7a49-4fa2-b764-f09488286319]
revisit_when: 이어 하기 `다시`나 진마씨 플레이에서 바꾼 줄이 또 어색하다고 적히거나, 진입이 다른 PR로 600틱에 다시 닿을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1780
---
## 결정
#1780 세 판 이어 하기 1(빌드 `9ed432b`) Mia "어색한 대사" 4줄을 한 대사 PR로 고친다. 규칙·플래그·그림 칸·정답 길 변화 0. 팀 기록 `docs/decisions/2026-12-20-three-boards-replay-awkward-lines.md`, 설계 `laundromat-v3.md` 21절.
- `magpie_nest.bump` = `うわっ！\n先客ありー！！`, `.jjuk` = `いてっ！プピ、\nここ先客おるで！！`, 새 `.ppik` = `ひいっ！ノビー先輩、\n先客がいます！！` (전 `使用中でーす！！`/`使用中やでー！！`)
- `park_fountain.duck_splash` = `…アヒルの仕返し。\nまあ、いいか。` (9 / 7자). 이 키는 **줄마다 10자 이하, 권장 9자 이하**다(Luna 글자 수 예산, PR #1814 리뷰: M1에서 11자부터 빵 봉지·오리를 덮는다). 2절 일반 규칙(목표 12·한계 14자)은 안 바뀐다.
- `laundromat.enter` = `ひいっ！ズッシー先輩、\nリモコン踏んでます！`
- `laundromat.enter_remote` = `…踏んでた。\nぺしゃんこ。` (진입 614 → 590틱, 600 안. "넘으면 E3부터")
- `laundromat.magpie_squeak` = `あれ？カササギさん、\nもう起きてます…` (e927611c의 이 줄을 바꿈)
- `다시` 회차(빌드 `51f5159`) 덧붙임: `laundromat.shutter_stomp` = `…シャッター、上がらない。\n顔から転んで、痛い。`, `laundromat.hanger_flatten` = `…踏んだら、\nハンガーもぺしゃんこ。`(H5 차이 0), `laundromat.gap_stomp`·`key_stomp` 둘째 줄 = `カギが跳ねただけ。`
- e927611c의 나머지 7줄과 `現金なやつや` 둠은 그대로 이어받는다.
- 판정 전 머지 멈춤(a0cedad7)이라 드래프트, #1780 판정 뒤 머지.

## 이유
팀 규칙은 Mia·진마씨가 어색하다고 짚은 줄을 먼저 고치는 것이다. 네 줄 다 "누가·무엇이"가 비어 있었다. 리모컨은 안 그리고(0칸) 매달린 둘은 겹쳐 쓰러지므로 말 안에 사람 이름을 넣어 가른다.

## 검토했지만 택하지 않은 안
- Mia 예를 그대로: `bump` 예는 날아간 쪽 말인데 화자는 매달린 쪽이고, `enter` 예는 プピ가 밟은 것으로 이야기가 바뀐다.
- E3 대신 `enter`의 `ひいっ！`을 빼서 10초 맞추기: 이야기 글 2-1이 E3부터 줄이라고 정했다.