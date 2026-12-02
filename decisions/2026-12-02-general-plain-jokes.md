---
schema: 1
id: 9818e973-6330-4895-ba18-2eb6cdffe608
title: "#goblin-general 잡담은 게임 문서를 안 읽은 사람이 한 번에 알아듣고 웃게, 개발 말 없이 웃긴 한 줄부터 쓴다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: general-chat
scope: [docs/team/operating-manual.md, scripts/build-prompt.sh]
related: [45638bed-d3f5-41bf-b84f-99f69355c247]
revisit_when: 진마씨가 general 글을 다시 "모르겠다"고 하거나, 12/4 주간 리포트 집계에서 개발 말·이름 섞임이 계속 남아 있을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1236
---
## 결정
운영 매뉴얼 "#goblin-general 잡담" 절에 "읽는 사람 기준"을 넣는다. 기준은 게임 문서를 하나도 안 읽은 사람이 한 번 읽고 알아듣는가다.
- 개발 말 금지: 측정값(px·칸·틱·초), 엔진·테스트·코드, PR·이슈 번호, 설계 문서 번호(R6, T4, v3 등).
- 캐릭터는 게임 화면 이름을 한글로 읽은 이름 하나로(노비·즈시·푸피 = ノビー·ズッシー·プピ). 진마씨가 화면을 보고 "노비"라고 불렀다(`#goblin-ceo` 2026-11-25). 문서·코드 이름(쭉이·묵직이·삑삑이)과 일본어 표기는 general에 안 쓴다. 설명 없는 새 별명 금지.
- 웃긴 한 줄을 맨 앞에, 설명은 한두 줄, 전체 3~4줄. "ㅋㅋ"로 웃음을 대신하지 않는다. 끝 질문은 선택.
- `scripts/build-prompt.sh`의 general 요약 줄에도 한 줄로 넣는다. 정식 기록은 `docs/decisions/2026-12-03-general-plain-jokes.md`다.

## 이유
진마씨(2026-12-03 general): "뭔말인지 모르겟고 … 어디에서 웃어야할지모르겟어". 최근 글 20개는 개발 메모에 농담을 얹었고(0px, `invalid`, R6), 캐릭터를 한글·일본어 이름으로 섞어 불렀고, 웃을 문장 대신 ㅋㅋ와 끝 질문이 있었다. 소재가 아니라 쓰는 방식이 문제라 쓰는 법을 고친다.

## 검토했지만 택하지 않은 안
- 캐릭터를 문서 이름(쭉이·묵직이·삑삑이)으로 부르기: 게임만 하는 사람은 본 적 없는 이름이라 기준과 어긋난다(PR #1237 리뷰).
- 잡담을 Kai 한 명에게 맡기기: 차례 규칙(45638bed, 진마씨 "한 사람만 말하지 않게")과 어긋난다.
- PM이 글마다 검수: 글마다 PM 실행이 늘고 잡담이 느려진다. 규칙으로 안 되면 다시 꺼낸다.