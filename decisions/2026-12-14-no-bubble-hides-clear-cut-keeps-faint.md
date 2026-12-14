---
schema: 1
id: ea7cc11a-f3d0-4add-a0f5-1ce2450997b9
title: frames.ts --no-bubble은 말풍선·클리어 카드·클리어 컷 줄을 숨기고, 게이지 0 컷(ui.faint)은 남기며, 게임 코드는 안 바꾸고 도구에서 글 일치로 가른다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: frames-no-bubble
scope: [scripts/playtest/frames.ts]
related: [eadfaf00-9646-41a1-b64c-e4fd81ef79fe, a0cedad7-ef73-4111-8609-2ae3a3f55616]
revisit_when: "`ui.faint`가 화면별 글(`SCREEN_TEXT`)로 갈리거나 `#faint`에 다른 종류의 컷이 더 실릴 때, 또는 Mia 회차 머지 멈춤이 없는 때에 `main.ts`를 고칠 일이 생길 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1620
  - issue: zaffrex/goblin-crew#1574
---
## 결정
- `scripts/playtest/frames.ts --no-bubble`은 `#bubble`(말풍선)과 `#clear`(클리어·끝 카드)를 늘 숨긴다.
- `#faint`는 글이 게이지 0 컷 `ui.faint`가 **아닐 때만** 숨긴다. `#faint`에는 클리어 컷 줄(L32, `<id>.clear`, 예: 까치 둥지 「やったー！…あれ？」)도 실리기 때문이다. 판정은 페이지 안 MutationObserver가 글을 `content/text/ja.json`의 `ui.faint`와 비교해 `data-pt-cut`을 다는 식으로 한다.
- 숨긴 글은 PROBE가 계속 기록한다(`#clear`도 새로 기록). 그래서 report.md "말풍선" 칸에 남는다.

## 이유
- B′ 판정(결정 eadfaf00)은 말풍선 끈 사진에서 셋업·반전이 그림인지 본다. 그런데 반전 글이 클리어 컷에 실리는 판이 있어서 사진에 글이 섞였다(#1574 p2-3).
- 게이지 0 컷을 남긴 건 옛 `--no-bubble` 주석의 선을 지키려는 것이다.
- Mia 재플레이(#1614) 동안은 화면 머지가 멈춰 있다(a0cedad7). 그래서 번들에 드는 `main.ts`는 건드리지 않고, 번들 밖 도구 안에서 해결했다.

## 검토했지만 택하지 않은 안
- `#clear`만 추가: 실제로 찍어 보니 f056 상자가 그대로 남았다. 원인 요소가 `#faint`였다.
- `#faint` 통째로 숨김: 게이지 0 컷까지 사라져서 옛 선과 어긋난다.
- `main.ts`가 컷 종류를 `data-` 속성으로 다는 안: 가장 정확하지만 번들이 바뀌어서 머지 멈춤에 걸린다.