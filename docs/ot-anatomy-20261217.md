# OT 신체 부위·아이콘 개선

- 반복 상체 그림의 원인: 희망 운동 사진 맵에 두 종목만 있고 그 외 전부 body-area.png로 대체되어 있었다. 기존 운동 라이브러리의 종목별 이미지와 연결하고 사진 없는 종목은 명시적인 부위 텍스트로 표시한다. 없는 종목의 자세 이미지를 만들어낸 것처럼 표시하지 않는다.
- 경험 3개는 근육 새싹이의 처음/연습/익숙함 포즈, 일정 4개는 1/2/3 체크 달력과 미정 이미지로 교체했다.
- 전신 앞·뒤 그림에 강화 희망(초록)과 불편 부위(주황)를 각각 선택한다. 부위 이름 체크도 제공하며 좌우·병명·운동 가능 판정은 하지 않는다. 건강 동의 전 비활성, 해제 시 즉시 삭제.
- 강화 부위는 기존 goal의 `강화 희망 부위: 가슴, 등` 형식, 불편 부위는 기존 동의 보호 health_note의 `불편한 부위: 어깨` 형식으로 저장한다. 새 DB 열·권한·보관기간 변경 없음. 정해진 접두어와 알려진 부위만 그림에 표시하며 자유 문장을 추정 해석하지 않는다. 과거 문진에 없는 강화 부위를 임의로 채우지 않는다.
- 트레이너 접수 상세: 경험/횟수/시간/희망 운동 요약, 목표, 신체 표시, 접힌 추가 답변 순서. 기존 상담 메모·회원 본인 승인 연결 유지.

## 생성 자산

Built-in image generation으로 제작하고 프로젝트 자산으로 복사했다.

- `assets/ot/anatomy-front-back.png`: pale sage-gray full-body faceless mannequin, front/back, neutral A pose, matte anatomical muscles, intact charcoal shorts, bare feet, pale mint background, no labels/highlights. AI 그림은 선택 위치를 돕는 참고도이며 임상 해부도나 진단 도구가 아니다.
- `assets/ot/experience-sprouts.png`: reference sprout mascot, three equal cells, light dumbbell / curl / flex, same green body and charcoal shorts, no text.
- `assets/ot/schedule-icons.png`: four equal cells, forest-green 3D calendars with one/two/three check badges and undecided question mark, no text.

## 검증

관련 자동 검사26개 통과. 로컬 샘플에서 그림/부위 이름 선택 동기화, 단계 이동 보존, 동의 해제 시 부위 삭제, 최종 요약 표시, 새 경험 아이콘·운동별 사진·트레이너 접힌 요약 확인. 실제 회원 문진 제출/변경 없음. 실물 iPhone 터치 검수는 남는다.

운영 배포: 3a92533a3fa01977e4f8a94ad6de1683948c592a / GitHub Pages success. 실제 운영 기존 접수의 새 요약/어깨 표시/기본 접힌 답변 확인, 새 OT 그림2개 로딩·스프라이트7개·잘못된 상체 fallback0 확인. 관련 코드와 이미지 HTTP200. 운영 회원 자료 변경 없음.

## 후속 정리 · 원형 마커 제거
전신 위 원과 부위 글자를 제거하고, 그림에 맞춘 투명 영역 중 선택한 곳에만 붉은 반투명 면을 표시한다. 강화/불편 그림 모두 동일한 조용한 표현을 사용하며 제목으로 구분한다. 부위 이름 체크는 상체8/하체6의 기본 접힌 그룹으로 구분하고 선택 개수를 표시한다. 그림 직접 선택과 체크가 동기화되며 건강 동의 해제 시 체크·붉은 면·개수 모두 초기화됨을 로컬 샘플에서 확인했다. 자동27개 통과. 부위 윤곽은 선택을 돕는 근사 영역이며 의학적 경계나 좌우 측정을 뜻하지 않는다.

후속 운영 배포: 8f1da7f72ae665ff074aa45d2aefb9f69ee752f4 / Pages success. 운영 OT DOM: 원0, 미선택 붉은면0, 그룹4개 전부 기본접힘, 전신 그림 로딩 정상. 실회원 답변 변경 없음.

## 접수 상세 이미지 요약
목표 새싹이 배너, 경험/일정 생성 이미지와 시간 입체 아이콘, 희망 운동 썸네일 카드를 적용. 사진이 준비되지 않은 희망 운동은 운동 검색 일러스트로 표시하며 잘못된 운동 사진을 대입하지 않는다. 연락처와 회원 연결/상담 메모/첫 계획 관리 기본 접힘. 상담 추가 답변도 접힘 유지. 기존 선택 부위/권한/회원 승인 연결은 변경 없음. 자동28개 통과, 샘플 UI 이미지 배치 검수.

