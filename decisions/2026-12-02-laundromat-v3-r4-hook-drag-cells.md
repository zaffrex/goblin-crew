---
schema: 1
id: b9a9270b-6b6f-450d-9e54-eee9ec141d9b
title: 빨래방 v3 R4 끌어오기 2칸은 납작 옷걸이를 보는 사람 쪽으로 뻗어 x 88~121 안에 두고, 갈고리는 고리 구멍을 지나 윗테 위로 "?"처럼 말려 문다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-art
scope: [art/scenes/laundromat.gap-hook.mjs, docs/design/screens/laundromat-v3-hook-drag-preview.mjs, docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json]
related: [82501dad-ad0c-45a2-bc9c-bf10f36bb666, ea3021a6-795c-44de-84cf-04c27d01ae72, 83cf3942-ef82-4670-8878-0c9583a9540d, b3b552df-9a5d-4b87-9b05-e8d80353ab32, 1f3f1475-3336-45ce-9cd0-aeaa6c5a1597]
revisit_when: Mia "왜" 관문 R4 줄에 "갈고리"·"고리" 낱말이 안 나오거나(막대·철사로만 적음), v3 JSON replay에서 쭉이 x 137 자리 몸이 철사를 덮을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 빨래방 v3 R4 "`gap` 끌어오기"(7-1 "틈 밑 갈고리 → 열쇠 끌려옴" 2칸, 15칸 중 12·13칸째)는 `art/scenes/laundromat.gap-hook.mjs` `gapHook(img, 'catch'|'in', { dy, glint })`로 그린다.
  - G1 걸림: 열쇠는 길바닥 자리(90,236) 그대로. 납작 옷걸이 외줄(white)이 가게 쪽(화면 아래)에서 셔터 아래 끝 밑으로 들어가 고리 구멍(106~107 × 239~240)을 지나고, 머리가 고리 윗줄 y 236까지 올라와 왼쪽으로 말려 끝이 고리 왼쪽 윗테(104, 237~238)로 내려온다("?" 모양). 목 247(lav·lint) → 두 겹 몸 18줄(white·lint, 3줄에 1px 기움) → 접힌 끝 266.
  - G2 끌려옴: 열쇠 89,248(금색 전부 가게 바닥 y ≥ 244). 갈고리는 같은 모양으로 구멍에 걸려 있고, 몸은 들려서 8줄(2줄에 1px)로 짧고 더 기운다. 끝 265.
  - 철사·외곽선·금색은 두 칸 다 x 88~121 안, 화면 아래 270 안. 셔터 판 뒤 픽셀은 외곽선까지 잘린다(N8·N9와 같음).
- anim은 4자리 [G1 250, G1 통째 3px 아래 150, G2 250, G2 + 작은 별(`sparkStar` small, 열쇠 x+20, y−2) 250] = 900ms(v2 `gap.towel_drag`·쭉이 `pull_back`과 같음). 키 이름·hold는 v3 JSON PR에서 Theo가 정한다(제안 `gap.hook_drag`, `hold: true`). 첫 당김·별은 0칸이다.
- 빌드 연결은 v3 화면 JSON 뒤다(결정 90a1246f).

## 이유
- 쭉이는 바닥 대상 `gap`에서 x 63 또는 x 137에 서고 고정 좌표 anim은 어느 쪽인지 모른다. 옷걸이를 가로로 눕히면 40px 몸이 어느 한쪽 쭉이 몸(±15)에 덮인다. 보는 사람 쪽으로 뻗으면 v2 N9 열쇠 규칙(x 88~117)과 같은 띠 안에 들어간다.
- R4 원인 낱말은 "갈고리 · 열쇠 고리"다. 첫 시안(곧은 외줄 끝을 구멍에 꽂기)은 4배에서 "고리에 꽂힌 막대"로 읽혀 갈고리가 안 보였다. 머리를 고리 윗테 위로 말아 물게 하니 갈고리 모양이 1배에서도 남는다.
- 대신 고리 금색이 덜 보인다(51px 중 34px, 67%). 이·몸·패는 다 보여서 열쇠로는 읽힌다.

## 당시 상황과 제약
- 바닥 대상이라 장대는 위로 서고 이어지지 않는다(7-2, v2 수건과 같음). 그동안 손에 든 옷걸이는 `lendHand`로 안 그려진다(결정 b3b552df). 그래서 옷걸이는 이 anim 칸에만 보인다.
- 다음 박자 `gap.lean`(결정 ea3021a6)은 G2 자리(틈 앞)에서 벽에 기댄 칸으로 바뀌어 날아간다.

## 검토했지만 택하지 않은 안
- 가로로 눕힌 몸(H3 바닥 칸 모양 그대로): 플레이어가 본 그 옷걸이로 바로 읽히지만, 쭉이 x 137이면 몸 x 122~152가 철사 절반을 덮는다.
- 곧은 외줄 끝을 구멍에 꽂기: 금색이 82% 보이지만 갈고리가 안 보인다.
- G2를 G1 칸을 아래로 옮겨 쓰기(1칸): 접힌 끝이 화면 아래(y 279)로 나가 잘리고, 들려 오는 느낌이 없다.