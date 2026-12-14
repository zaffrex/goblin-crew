---
schema: 1
id: 7c26fc75-ab7f-4af2-a523-ba70f420297e
title: 쭉이 든 물건 안 맞음 첫 줄은 줄마다 9자 이하로 `おっと、サオの先、\n満席や。おろさな`로 쓰고, 고장 건조기 폴백 ① 삭제는 그대로다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: held-item-fallback
scope: [content/text/ja.json, content/characters.json, content/screens/laundromat.json]
supersedes: 426e72e9-d634-4410-bfd5-e6274a401cb1
related: [4c6e0105-1f9b-43ce-9d34-7695e458775c]
revisit_when: Mia나 진마씨가 `満席` 줄을 어색하다고 하면 비유 없는 `おっと、サオの先が\nいっぱい。おろさな`(9/9)로 바꾼다. Luna가 Mia 실행 15·20 자리(プピ가 3·4번 세탁기 앞)에서 다시 재서 덮임이 main보다 늘면 줄을 더 줄인다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1356
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1181
---
## 결정
결정 426e72e9의 내용은 첫 줄 글자만 빼고 그대로 이어받는다(`おろさな`를 첫 줄에, `_again` = `あーあ、\nまだ満席やん`, 빨래방 `fallbacks.dryer_3.item`과 `laundromat.hands_full*` 삭제, 엔진 폴백 ②로 모음).
- `char.jjuk.hands_full` = `おっと、サオの先、\n満席や。おろさな` (9 / 8자). 전에는 `おっとっと、サオの先、`(11자)였다.
- 이 키는 **줄마다 9자 이하, 2줄**이다(옛 줄 `おっとっと、サオが` 폭, Luna 글자 수 예산).
- ノビー 감탄사에 `おっと`(`おっとっと`의 짧은 판, 줄 폭이 빠듯할 때)를 더한다. `docs/design/ja-text.md` 3절 "아플 때·놀랄 때" 칸이고, 성격 칸은 안 바꾼다(작가 L0).

## 이유
- Luna가 `cover.ts`로 main+#1354 빌드와 +#1356 빌드를 같이 쟀다(#1356 리뷰 코멘트). 첫 줄이 9자에서 11자로 늘자 휴대폰(M1) 100엔 × 바닥 옷걸이에서 말풍선이 ノビー 왼쪽으로 뒤집혔다. 그래서 ズッシー를 다 덮고, 틈 30%·옷걸이 34%를 덮었다. R3 바로 앞이라 거기가 보여야 한다.
- 같은 빌드에서 이 키만 9/7자로 바꾸자 네 사례가 다 main과 같았다.
- 줄인 판에도 리액션(감탄사) → 허세 농담(`満席`) → `おろす` 순서(작가 규칙 3)를 남긴다.

## 검토했지만 택하지 않은 안
- `サオの先、満席や。\nおろさなあかん`(Luna 폭 확인용 문장): 칸은 제일 많이 남지만 감탄사가 빠져서 리액션 없이 바로 설명으로 시작한다.
- `おっとっと、満席や\nサオの先、おろさな`(9/9): `おっとっと`는 남지만 무엇이 満席인지 말하기 전에 満席부터 나와 한 박자 헷갈린다.