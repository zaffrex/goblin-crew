---
schema: 1
id: 9ac8dd92-b942-4f5e-a66f-d68d663a0561
title: "QA 글 기록기는 #label 자리를 첫 게이지 안내 글자와 교대 알림(`に交代`이 든 글)일 때만 적고, 교대 알림엔 앞 클릭 후보를 안 붙인다"
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-13
owner: "@zaffrex"
topic: qa-seen-log
scope: [scripts/qa/seen.ts, scripts/qa/browse.ts]
supersedes: f06ba58d-f14b-4665-9c32-61bd046f1ea5
revisit_when: "교대 알림 말고도 #label 자리에 잠깐 뜨는 안내(집기 `を持った`·놓기 `をおろした`·긴 걷기 안내)를 QA가 놓쳐 보고가 틀리거나, 교대 알림 글이 `に交代`을 안 쓰게 바뀌거나, 게임이 안내를 다른 요소로 옮길 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1521
  - issue: zaffrex/goblin-crew#601
---
## 결정
- `scripts/qa/seen.ts`의 `SEEN_RECORDER`는 `#label` 요소를 통째로 적지 않는다. 적는 경우는 둘뿐이다.
  - 글자가 `ui.hud.gauge_first_drop`과 똑같을 때 → `게이지 안내` (`only`, 전과 같음)
  - 글자에 `に交代`(`SWITCH_NOTE_MARK`)가 들어 있을 때 → `교대 알림` (`has`). `ui.switch` = `{name}に交代`, 터치 첫 전환 `ui.switch_first` = `{name}に交代（{desc}）` 둘 다 잡는다.
- 호버 라벨은 계속 안 적는다. `seen.test.ts`가 ja.json에서 두 교대 키 밖에는 `に交代`이 든 글이 없는지 검사한다.
- 교대 알림은 탭한 틱에 뜨는 글이라 `formatSeen`이 앞 클릭을 원인 후보로 붙이지 않는다(`INSTANT`). 말풍선·게이지 안내는 전처럼 바로 앞 하나를 더 붙인다.
- 게임 번들(`src/`, `index.html`, `content/`)은 안 바꾼다.

## 이유
- Mia 묶음 1-1(#1521) #15·#18 "얼굴을 눌렀는데 선택이 안 바뀜"은 버그가 아니라 즈시 얼굴 뒤 탭이 그 자리에 선 ノビー 몸에 맞아 ノビー로 교대된 것이었다. 교대 알림은 0.8초(48틱)만 뜨고 사진은 클릭 5초 뒤라, 기록에도 사진에도 없었다. 사람은 이 알림을 본다. f06ba58d의 다시 볼 조건("전환 안내를 QA가 놓쳐 보고가 틀리면")에 닿았다.
- 알림 글에는 캐릭터 이름만 있어서 정답 정보가 없다.
- 배포본(`?screen=park_fountain`)에서 얼굴 탭 → 몸 탭을 돌려 `ズッシーに交代`·`ノビーに交代` 두 줄이 적히는 것을 확인했다.

## 검토했지만 택하지 않은 안
- `#label` 통째로 적기: 호버 라벨 줄로 목록이 두 배가 된다(f06ba58d 이유 그대로).
- 이름 셋을 채운 글자 셋을 `only` 목록으로: 터치 첫 전환 안내(`（{desc}）` 꼬리)까지 넣으려면 6개가 되고, QA 실행은 ja.json을 못 읽어(sparse) 글자를 다 박아야 한다. 낱말 하나가 더 단순하다.
- 게임 쪽 `data-note` 표시: 번들이 바뀌어 판정 빌드와 섞인다.
- 집기·놓기 알림도 같이: 이번 보고에 놓친 사례가 없어 다시 볼 조건에만 둔다.

## 당시 상황과 제약
- 묶음 1은 1-1·1-2 둘 다 못 깸이라 3회 중 2회 통과가 이미 불가능하다. 그래서 도구를 바꿔도 묶음 1 판정과 안 섞이고, 다음 묶음부터 쓰인다.
- QA 도구는 sparse 목록 파일만으로 떠야 한다(810f81a2). `seen.ts`는 새 파일을 읽지 않는다.