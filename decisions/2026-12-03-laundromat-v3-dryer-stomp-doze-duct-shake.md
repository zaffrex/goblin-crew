---
schema: 1
id: 2a0a6beb-0795-49fd-ac7e-133ef407d2d6
title: 빨래방 v3 R1 전 건조기 쿵은 규칙 dryer_stomp_doze로 덕트 흔들림을 둥지 밑까지 보내고 자는 까치를 T3처럼 rattle한 뒤 양말 개그를 잇는다(ⓑ)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: laundromat-v3-duct-shake
scope: [content/screens/laundromat.json, docs/design/screens/laundromat-v3.md, docs/design/screens/laundromat-v3-story.md]
related: [a1bb218d-a9ca-4e06-b620-51d1b6bbcdd8, 0d74c83f-dc3c-4979-bfa9-bd0ba63ff173, 5be7be0e-f23f-4829-aae3-c3f6865d20ed]
revisit_when: Mia 묶음 2에서 건조기 쿵이 "길다·답답하다"로 나오거나 R2 "예상함"이 2회 이상(뻔함 신호)일 때. 그때 ⓐ(덕트를 둥지 앞에서 멈추고 까치 흔들기 뺌) → 빼기 순으로 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - pr: zaffrex/goblin-crew#1253
---
## 결정
- 빨래방 v3 R1 전(`magpie.awake: false`) ズッシー × `dryer_3` stomp는 폴백이 아니라 규칙 `dryer_stomp_doze`(`do` 없음, `chain` 없음, `magpie_stomp` 바로 뒤)가 받는다.
- show: `common.stomp` + `stomp_text` → `dryer_3.duct_shake`(#1253 덕트 4칸 220ms) → `rattle magpie`(T3과 같은 코드 흔들기, 자는 까치 + 문 옷걸이가 같이 떨리고 안 놓음) → `dryer_3.burst` → `dryer_3.sock_head` → 양말 줄(`dryer_stomp` / `_again`).
- R2 뒤 건조기 쿵은 `dryer_3` 폴백(양말만) 그대로. R1 뒤·R2 전은 K1 `hanger_shake_dryer`.
- 새 손그림 0칸, 새 시트 칸 0칸.

## 이유
- PM 선호(#1181): 1-1형 플레이(R1 전 양말을 보고 건조기를 장난감으로 넣어 둠)를 덮으려고 R1 전에 "건조기 쿵이 덕트를 타고 천장까지 간다"를 그림으로 한 번 심는다.
- Kai 조건: 덕트가 흔들리는데 자는 까치가 무반응이면 T3(덕트 흔들림 → 더 꽉 묾)과 어긋나 거꾸로 배운다. `rattle magpie`가 T3 그림 그대로라 맞는다.
- 앞 절반(쿵 → 덕트 → 둥지 밑)이 K1과 같고 끝만 갈려서, 같은 쿵이 상태에 따라 "꽉 물어서 안 떨어짐" / "걸쳐진 옷걸이가 떨어짐"으로 갈리는 걸 보인다.
- 덕트·까치를 문 벌컥 앞에 둬서 양말 개그 끝(머리 위 양말 + 줄)은 안 흐린다.
- 폴백은 상태를 못 가려서(R2 뒤엔 까치가 둥지에 없음) 상태 조건이 있는 규칙으로 둔다.

## 당시 상황과 제약
- 묶음 1(#1243) 두 회차 다 R2 앞에서 막힘. K1·K2·K4 확정(결정 a1bb218d). 덕트 흔들림 시트는 #1253.
- ⓐ/ⓑ 둘 다 0칸이라 칸 수로는 안 갈리고 박자로 골랐다.
- 쿵 → 문 벌컥 사이가 약 0.7초 늘어난다(덕트 220ms + fx 500ms). H5 검사(burst + sock_head 900ms)는 그대로이고, 덕트·까치는 원인 칸이라 농담 셈 밖으로 본다.
- 양말 줄 셈은 규칙별(`variantKey`)이라 R2 뒤 폴백에서 첫 줄이 한 번 더 나올 수 있다.

## 검토했지만 택하지 않은 안
- ⓐ 덕트 흔들림을 둥지 앞(x 약 292)에서 멈춤: 안전하지만 "건조기는 덕트 중간까지만"으로 읽혀 목적이 반만 남는다(PM).
- ⓑ를 양말 뒤에 둠(양말 → 덕트 → 까치 → 줄): 양말 개그 끝과 줄 사이에 0.7초가 끼어 끝이 흐려진다.
- 폴백 하나에 넣기: R2 뒤 선반 까치까지 흔들려 그림이 틀린다.
- 빼기: 1-1형을 그대로 남긴다.