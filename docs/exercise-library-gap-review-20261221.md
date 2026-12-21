# 운동 목록 보완 검토 · 2026-12-21

## 결론
현재 원본 목록 409종목은 하체118/팔65/등60/복근40/어깨39/가슴37/기타24/유산소14/역도12다. 중량·기구 변형은 풍부하지만 밴드, 초보자 동작 학습, 가동성, 균형 운동의 명시적인 항목이 부족하다. 이번 요청의 신규 영상50은 기존 목록을 채운 것이며 아래 후보를 신규 운동으로 추가한 것은 아니다. 영상 완성도와 목록 항목 수는 별도로 관리한다.

## 우선 추가 후보

| 우선 | 후보 | 추가 이유 / 기존 항목과의 차이 | 확인 출처 |
|---|---|---|---|
| 1 | 팔로프 프레스 | 회전을 만드는 케이블 트위스트와 달리 회전에 저항하며 앞으로 미는 코어 동작 | [ISSA](https://www.issaonline.com/blogs/training-tips/pallof-press), [EliteFTS 직접 시범](https://elitefts.com/blogs/training/elitefts-anti-rotational-drills-pallof-press) |
| 1 | 밴드 사이드 워크 | 고관절 벌림을 옆걸음으로 연습, 기존 스탠딩/라잉 어브덕션과 과제가 다름 | [NASM 직접 시범](https://www.youtube.com/watch?v=M5uxEQH5BUM) |
| 1 | 월 슬라이드(어깨) | 벽을 따라 팔을 올리는 준비운동. 스쿼트형 wall slide와 명칭 구분 필요 | [Locala 물리치료 안내](https://www.locala.org.uk/fileadmin/Services/MSK/Shoulder/Exercise_Handout_-_Wall_Slide.pdf) |
| 1 | 의자 앉았다 일어나기 | 박스 스쿼트보다 일상적인 초보자 시작 과제, 손 지지 여부를 옵션으로 | [NHS Strength exercises](https://www.nhs.uk/live-well/exercise/strength-exercises/) |
| 1 | 막대 힙 힌지 | 무게를 들기 전에 머리/등/골반 접촉으로 힌지를 연습 | [Physical Therapy First 직접 시범](https://www.youtube.com/watch?v=9Qwob4CWalw) |
| 2 | 앞꿈치 들기(토 레이즈) | 기존 카프 레이즈의 뒤꿈치 들기와 다른 발목 앞쪽 동작 | [NHS inform](https://www.nhsinform.scot/healthy-living/preventing-falls/keeping-well/strength-and-balance-exercises) |
| 2 | 발목 무릎-벽 가동성 | 발바닥을 붙이고 무릎을 벽 쪽으로 이동하는 가동범위 연습 | [NHS OPAL](https://www.opalreturntowork.nhs.uk/exercises/knee-to-wall-stretch/) |
| 2 | 한발 균형 서기 | 원레그 데드리프트보다 단순한 정적 균형 항목, 시간 기록 필요 | [NHS Balance exercises](https://www.nhs.uk/live-well/exercise/balance-exercises/) |

위 우선순위는 자료의 순위가 아니라 PACEFIT 목록 구성과 OT/PT 현장 사용에 대한 제품 판단이다. 출처는 동작 확인용이며 타사의 영상·이미지를 복사하지 않는다. 치료 효과를 보장하거나 모든 회원에게 동일한 처방을 하지 않는다.

## 새 항목보다 먼저 정리할 부분

- 버드독/데드버그는 이미 있으므로 재추가하지 않는다.
- 체스트 프레스/체스트 프레스 머신, 해머 컬/덤벨 해머 컬, 덤벨 컬/덤벨 바이셉스 컬은 공유 영상 별칭이며 제작 수를 부풀리지 않는다.
- 스컬 크러셔·라잉 트라이셉 익스텐션, 암 컬 머신·바이셉 컬 머신, 백 익스텐션·하이퍼 익스텐션은 기구/각도 차이를 확인하기 전 단순히 별개 영상으로 늘리지 않는다. 기존 기록 ID는 삭제하지 않는다.
- 요가/수영/킥복싱은 단일 동작보다 활동 이름이다. 두 자세만으로 전체 동작을 설명했다고 표시하지 않는다.
- 플랭크·균형서기 같은 정적 운동은 반복 횟수 대신 유지시간을 기록하는 UX를 우선 확인한다.

## 제작 방식
기존 152개와 중복되지 않는50개의 ID/영상 slug를 선정. 기존 캐릭터/의상/배경/근육표시를 유지한 내장 imagegen 두 자세 시트 → 기존 교차 전환 MP4. 기존409 목록과 데이터 모델은 변경하지 않으며, 영상·검수·게시 완료만 원장에 집계한다.
