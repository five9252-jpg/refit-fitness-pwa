# 운동 반복 MP4 제작 원장

## 2026-12-18 · 자정 예약 회차 10종목 완료
- 오늘 수동 완료 0종목 확인 후 신규 10종목 제작. 하루 총 10/10, 추가 제작하지 않음.
- 덤벨 숄더 프레스 bf-124 / dumbbell-shoulder-press / 181369 bytes.
- 덤벨 프론트 레이즈 bf-130 / dumbbell-front-raise / 178155 bytes.
- 덤벨 슈러그 bf-131 / dumbbell-shrug / 172035 bytes.
- 덤벨 플라이 bf-165 / dumbbell-fly / 170368 bytes.
- 인클라인 덤벨 플라이 bf-170 / incline-dumbbell-fly / 189887 bytes.
- 푸시업 bf-171 / push-up / 250489 bytes.
- 무릎 푸시업 bf-191 / knee-push-up / 233399 bytes.
- 덤벨 킥백 bf-205 / dumbbell-kickback / 145980 bytes.
- 크런치 bf-264 / crunch / 171602 bytes.
- 리버스 크런치 bf-280 / reverse-crunch / 192986 bytes.
- 내장 image_gen 사용, 기존 캐릭터·딥틸·온전한 검은 반바지·맨발·코랄/저채도 황토 유지. 플라이 평벤치/낮은 경사와 리버스 크런치 골반 움직임 초안 보정 후 검수. 원본 10개 로컬 -sprite.png 보존, 최종 프롬프트/검수 docs/exercise-loop-prompts-20261218.md.
- 기존 FFmpeg 480×480 H.264 yuv420p / 무음 faststart / 24fps / 3.791667초 두 자세 교차 MP4. 연속 관절 애니메이션 아님.
- 목록·진행·자세보기 공통 매핑 연결, 390px 콘텐츠 검수에서 10개 모두 readyState4/오류0/loop/playsinline 확인. 스크롤에 따른 재생시간 진행과 화면 밖 일시정지, 리버스 크런치 자세보기 재생 확인. 실물 iPhone은 미검증.
- 구문 및 배치/Range 관련 테스트5개 통과. 영상/Range요청 SW 캐시 우회 유지. 운영10개 Range=bytes0-127 모두206/video/mp4/128bytes, 파일 크기 일치.
- Pages dab64e3df234a8129caecfa9c4f9cc8fbceb18e3 성공(50086308536), 운영 공개 미리보기에서10개 디코딩·상/하단 재생·자세보기 확인. exercise-loops-20261218-live.png.
- 누적 별칭 제외 22/409, 남은387. 오늘 완료10. 모든 대상 완료 전까지 예약 유지.
- 운영 미리보기: https://myfacefit.co.kr/docs/exercise-loop-review-20261218.html
## 2026-12-17 · 추가 요청 5종목
- 덤벨 컬(`bf-199`, 개인 루틴 별칭 덤벨 바이셉스 컬): `dumbbell-curl`, 134,534 bytes.
- 덤벨 고블릿 스쿼트(`bf-008`): `goblet-squat`, 258,436 bytes.
- 덤벨 런지(`bf-024`): `dumbbell-lunge`, 259,555 bytes.
- 덤벨 루마니안 데드리프트(`bf-059`): `dumbbell-rdl`, 287,935 bytes.
- 맨몸 카프 레이즈(`bf-057`): `bodyweight-calf-raise`, 185,562 bytes.
- 내장 이미지 생성 도구 사용. 공통 프롬프트는 기존 모델/배경/검은 반바지/맨발/두 정사각 패널/시작·끝 자세/코랄 주동근·저채도 황토 협력근. 컬은 회외 그립과 고정된 상완, 고블릿은 단일 수직 덤벨의 상단을 양손으로 잡은 스쿼트, 런지는 덤벨을 옆에 들고 앞으로 내딛는 자세, RDL은 약간 굽힌 무릎과 고관절 접기, 카프는 평지 양발 뒤꿈치 들기. 글자와 의상 파손 금지.
- 런지 초안의 팔 근육 색 제거 및 RDL 초안의 대퇴사두근 색 제거 후 재검수. 둔근은 온전한 반바지 표면 오버레이.
- 원본 자세 시트는 `assets/exercises/videos/pacefit-종목ID-sprite.png`에 보존. 480px H.264 무음 MP4, 각3.791667초.
- 390px 콘텐츠 검수 화면에서 5개 모두 readyState4/error없음/loop=true/playsInline=true 및 재생 시간 진행 확인. 자세 보기 카프 영상도 연결 확인. 구문/영상 Range 캐시 회귀2개 통과.
- 운영 Pages 배포 성공. 공개 미리보기에서5개 모두 readyState4, 오류없음, 재생 시간 진행 확인. 오늘 이전2종목 + 이번5종목 =7종목 완료, 누적12/409, 남은397. 실제 iPhone은 미검증.

## 제작 기준
- 기존 캐릭터: 무표정·무모발 3D 성인 마네킹, 회색 베이지 피부, 온전한 검은 반바지, 맨발, 딥틸 배경.
- 주동근은 코랄, 협력근은 낮은 채도의 황토색으로 구분. 의상에 가려지는 근육은 의상 표면 표시.
- 현재 자산은 두 자세를 교차 전환하는 3.79초 반복 MP4. 연속 관절 애니메이션으로 표현하지 않는다.
- 완료는 생성·검수·화면 연결·운영 배포 후 집계. 같은 파일의 별칭은 별도 종목으로 세지 않는다.

## 기존 게시 5종목
바벨 백스쿼트, 컨벤셔널 데드리프트, 벤치프레스, 오버헤드 프레스, 바벨 로우.

## 2026-12-17 · 요청한 2종목
- 해머 컬(라이브러리 별칭: 덤벨 해머 컬): `hammer-curl`, 149,643 bytes.
- 덤벨 레터럴 레이즈: `lateral-raise`, 143,427 bytes.
- 내장 이미지 생성 도구로 각 2자세 시트 생성, 기존 FFmpeg 제작 스크립트로 H.264 / yuv420p / 480×480 / 무음 / faststart 변환.
- 생성 프롬프트: 기존 오버헤드 프레스 시트를 스타일 참조로 사용. 두 정사각 패널에 같은 모델·카메라·발 위치를 유지하고 시작/수축 자세를 배치. 해머 컬은 몸 옆 팔꿈치와 중립 그립, 전완·상완근 코랄/이두 옅은 황토색. 레터럴 레이즈는 팔꿈치를 약간 굽혀 어깨 높이까지 외전, 중간 삼각근 코랄/협력근 옅은 황토색. 글자·신발·로고·의상 파손 제외.
- 자세 시트 원본은 `assets/exercises/videos/pacefit-*-sprite.png`에 로컬 보존.
- 검수용 360px 콘텐츠에서 카드/상세 재생, loop=true, playsInline=true, 3.79초 길이 확인. 실제 iPhone은 미검증.
- FFmpeg 설치본에 H.264 디코더가 없어 재디코딩 검사는 불가. 브라우저에서 실제 영상 디코딩·재생 확인으로 대체.
- 배포 결과는 완료 후 아래에 기록.

- 1차 운영 배포 `173e6b40f995fd1ab2482c81b0a86ff2c630af85`: 두 MP4 공개 응답200 및 video/mp4 확인. 목록 이미지 연결 보완은 후속 커밋 배포 검수 중.
- 최종 Pages 배포 성공. 운영 해머 컬 목록·자세보기에서 duration3.791667, paused=false, loop=true 확인. 영상 주소 버전 갱신으로 이전 실패 캐시 회피. 오늘2종목 완료, 누적7/409, 남은402. 실물 iPhone 검수는 남음.


## 2026-12-18 · 사용자 수동 추가50종목 진행
사용자 명시 요청으로 기존22종목을 제외한50종목 제작 시작. 이번 회차만 일10개 제한 예외이며 예약은 변경하지 않음. 대상 docs/exercise-loop-batch-20261218-extra50.json. 현재완료0/50, 생성/검수/게시 전 항목은 누적에 합산하지 않음.

## 2026-12-18 수동 추가50 · 제작/검수 기록
- 사용자 요청: 지금 50개 시작. 기존22개 제외 추가50개, 해당 회차만 일10개 제한 예외. 예약 작업 수량/시간은 변경하지 않음.
- 대상/개별 프롬프트/MP4 SHA-256/용량: docs/exercise-loop-batch-20261218-extra50.json.
- 내장 이미지 생성 사용. 최종 두 자세 원본은 assets/exercises/videos/pacefit-<clip>-sprite.png, MP4와 포스터는 같은 폴더. 480x480, 24fps, 약3.79초, 두 자세 교차 전환, 무음 H264 faststart. 연속 관절 애니메이션이 아님.
- 생성 검수: 손/발과 기구 위치·시작/끝 자세·근육 범위·의상·프레임 여백 확인. 스텝업 덤벨 제거, 덤벨 스모 기구, 스모 근육색, 후면 레이즈 카메라, 상체 운동의 하체 색 번짐, 바이시클 좌우 단계 보정. 보정 파일 복사 경로 문제도 확인해 최종 원본을 다시 대조/복사/변환함.
- 최종50 MP4 합계10,654,114 bytes. 중복 ID/별칭 제외. 로컬50개 readyState>=2, 오류0, loop/muted/playsinline 전부 확인. 원암 로우 자세보기 확인, 관련8테스트 통과·JS구문검사 통과.
- 1~10: Pages 3a6d6ba63a8e2f149d93b2ded200f2e364d31e95 성공, 운영 재생·자세보기·Range206/128bytes 확인. 추가10 게시 완료, 누적32.
- 11~50: 최종 자산 업로드/배포 진행 중. 아직 완료 집계하지 않음. 최종 배포 결과는 다음 기록 참조.

### 수동 추가50 최종 게시 완료
- 50/50 완료. Pages 6c707456fc9f037d3a7c89cb7aa59e49e4dc17ae, 실행50213945642 success. 추가50 완료 + 기존22 = 별칭 제외72/409, 잔여337. 오늘 총60(예약10 + 사용자 별도 요청50), 예약은 하루10 그대로.
- 운영 공개 검수 화면50개 모두 readyState4/오류0, 390px 콘텐츠, 자동 무음 loop/playsinline, 스크롤 노출 영상 시간 진행과 원암 로우 자세보기 재생 확인. MP4 50개 전부 HTTP206 video/mp4·bytes0-127 응답 검증. docs/exercise-loop-extra50-range-check.json. 서비스워커 영상/Range우회 유지, 관련8테스트/구문검사 통과.
- 공개 확인: https://myfacefit.co.kr/docs/exercise-loop-review-20261218-extra50.html
- 화면 증거 exercise-loops-extra50-live.png. 원본/MP4/포스터는 assets/exercises/videos, 개별 프롬프트·해시는 batch JSON, 공통 프롬프트는 docs/exercise-loop-prompts-20261218-extra50.md.
- 실물 iPhone 재생은 직접 시험하지 않음. 두 자세 교차 전환 영상이며 연속 관절 애니메이션이 아님.

- 검증 기록 추가 커밋 1bacd30b14bf989d5c4f5213172d35a08917718d (자산/동작 코드는 검증 완료된6c70745와 동일).
- 검증 기록 추가 커밋 Pages 실행50214382700도 success 확인.

- 2026-12-18 사용자 수동 추가20 진행. 기존72종목 제외, 별도 요청으로 오늘만 추가20(예약10 유지). 대상 docs/exercise-loop-batch-20261218-extra20.json. 생성/검수/게시 전이므로 추가완료0/20, 누적72 유지.

## 2026-12-18 두 번째 수동 추가20 · 검수/배포 진행
- 기존72와 중복 없는20종목, 대상 docs/exercise-loop-batch-20261218-extra20.json. 원본/포스터/MP4는 assets/exercises/videos. 프롬프트 docs/exercise-loop-prompts-20261218-extra20.md.
- 내장 이미지 생성, 두 자세 교차 전환480px/24fps/약3.79초 H264 무음 MP4. 20개 총4,707,259bytes. 기구·양팔동작·두자세·근육 위치/색상 보정 후 검수.
- 로컬20개 디코딩 오류0/readyState>=2,390px콘텐츠,loop/muted/playsinline·자세보기 확인, 기존 영상 포함11테스트와구문검사 통과. SW 영상/Range우회 유지.
- 운영 업로드 진행 중. 아직 추가완료0/20으로 집계, 누적72 유지. 사용자 별도20 요청만 한도예외, 예약10 유지.

### 두 번째 수동 추가20 최종 게시 완료
- 20/20 제작·검수·게시 완료. Pages 4ab5134c15e196f3dd18f2286f171cb38c762969 / 실행50246803345 success.
- 별칭 제외 누적92/409, 잔여317. 오늘 총80(예약10+추가50+추가20), 사용자 명시 요청 예외. 정기 예약은 일10 그대로.
- 운영20개 readyState4·오류0,390px콘텐츠,loop/muted/playsinline 전부 확인. 노출 영상 시간 진행과 마지막 덤벨 인클라인 로우 자세보기 재생 확인. 전20 MP4 HTTP206/video/mp4 응답 정상, docs/exercise-loop-extra20-range-check.json. 관련11테스트 및구문검사 통과. 실물 iPhone 검수는 남음.
- 공개 https://myfacefit.co.kr/docs/exercise-loop-review-20261218-extra20.html / 증거 exercise-loops-extra20-live.png.
- 원본·MP4·포스터 assets/exercises/videos. 종목/프롬프트/해시/용량 docs/exercise-loop-batch-20261218-extra20.json, 공통 기준과 보정 docs/exercise-loop-prompts-20261218-extra20.md. 두 자세 교차전환이며 연속 관절 애니메이션이 아님.
- 최종 검증 기록/프롬프트 공개 추가 커밋 9f73d724a757b46d26dde57bd79718c352696315, Pages 실행50247284105 success. 자산·동작 코드는 검증 완료4ab5134와 동일.
## 2026-12-19 자정 예약 · 제작/검수 진행
- 오늘 수동 완료0, 중복 없는 다음10종목 선정. docs/exercise-loop-batch-20261219.json.
- 내장 이미지 생성 및 스플릿스쿼트 바 위치/케이블 어브덕션 근육 좌우 보정 후 480px24fps/무음faststart 두 자세 교차MP4 제작. 로컬 파일/매핑 관련12테스트 통과. 게시 전이므로 오늘완료0/10, 누적92 유지.


## 2026-12-19 자정 예약 · 완료 10종목
- 완료: 저처 스쿼트 / 점프 스쿼트 / 런지 / 중량 스텝업 / 스미스머신 스플릿 스쿼트 / 케이블 힙 어브덕션 / 바벨 프론트 랙 런지 / 바벨 스플릿 스쿼트 / 맨몸 오버헤드 스쿼트 / 노르딕 햄스트링 컬. 오늘 수동 0 + 예약 10 = 10/10. 별칭 제외 누적 102/409, 남은 307.
- 기존 캐릭터·청록 배경·검은 반바지·주동근/협력근 표시 유지. 두 자세 교차전환 480px 무음 반복 MP4이며 연속 관절 애니메이션이 아님. 스플릿 스쿼트 바 위치와 케이블 어브덕션 움직이는 다리 표시를 보정 후 검수.
- 운동 목록·진행·자세 보기 공통 렌더러 연결. 로컬 진행/목록 영상 readyState4, 운영 10개 readyState4/오류0/loop·muted·playsinline, 390px 콘텐츠, 첫/마지막 자세 보기 재생 확인. 전체 10개 HTTP Range206/128bytes 확인. SW Range/영상 캐시 우회 유지. 관련 12테스트 통과. FFmpeg는 이 설치본에서 디코더 미지원이므로 실제 디코딩은 브라우저로 확인.
- Pages a9e55c8ef77ee6891eed732d9e2a8079c958b2bf / 50324664642 성공. 공개 검수 docs/exercise-loop-review-20261219.html, batch/prompts/range-check 문서 및 exercise-loops-20261219-live.png 증거. 실물 iPhone 검수는 남음. 다음 예약은 미제작 종목만 계속 진행.

## 2026-12-20 사용자 수동 추가50 · 제작 중
기존102개와 중복되지 않는50종목 선정, docs/exercise-loop-batch-20261220-extra50.json. 두 자세 원본 생성 및 기구·시작/끝·근육 표시 보정 중. 제작·재생검수·게시 전이므로 완료0/50, 누적102 유지. 사용자 명시 요청분만 별도50, 정기 하루10 예약은 변경하지 않음.

- 50종목 원본·기구·패드/페달접촉·근육표시/자세 보정 후 480px24fps 약3.79초 MP4와 포스터 생성. MP4 합계11,635,633bytes. 로컬50개ready>=2/오류0/loop·muted·playsinline, 첫/마지막 자세보기·개인 체스트프레스 목록/진행 확인. 관련총73테스트 통과. cc30272a0ee83f846202f49db7c06fcac2b05cdf 배포 제출, 운영 확인 전이므로 누적102 유지.

### 2026-12-20 수동 추가50 · 최종 게시 완료
- 50/50 제작·보정·재생검수·게시 완료. Pages cc30272a0ee83f846202f49db7c06fcac2b05cdf / 50607175567 success. 별칭 제외 누적152/409, 잔여257. 오늘 사용자 명시 추가50, 정기 예약 일10은 유지하며 같은 날 수동 완료량에 포함.
- 운영50개 ready>=2·오류0·loop/muted/playsinline·3.79초, 390px 가로넘침없음, 첫/마지막 자세보기 ready4/재생 확인. 50개 모두 Range206/video/mp4/128bytes 정상. SW Range/영상 우회 유지. 관련73개 테스트 통과.
- 원본PNG는 로컬 assets/exercises/videos/pacefit-<clip>-sprite.png, 웹 MP4/포스터는 같은 경로. 최종 프롬프트 docs/exercise-loop-prompts-20261220-extra50.md. manifest에 원본·MP4 SHA256와 용량, Range결과 docs/exercise-loop-extra50-range-check-20261220.json. 두 자세 교차 전환이며 연속 관절 애니메이션이 아님. 실물 iPhone 미검증.
- 공개 검수 https://myfacefit.co.kr/docs/exercise-loop-review-20261220-extra50.html / 증거 exercise-loops-extra50-20261220-live.png. 초기에 유사 동작이던 케이블 익스텐션은 중복 집계하지 않고 별도 오버헤드 동작으로 교체했음.
