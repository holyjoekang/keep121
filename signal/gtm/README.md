# KeepSignal 중국 GTM

운영 URL: https://keep121.co.kr/signal/gtm/

공개 중국 기회 33건을 제조·자동화, 디지털·IT, 물류·공급망의 세 관점으로 평가한다. 기본 Top 10은 제조·자동화 관점이며 전체 풀의 순위를 사용한다. 기초 데이터는 2026-12-09의 중국 원문 조사 결과다. 현재 모집단은 제조사만이 아니라 유통·디지털·연구 계정을 포함한다. 39개 제조사를 조사했다고 표시하지 않는다.

## 점수 계약

`../assets/signal-ops.js`의 기존 6요소 평가를 재사용한다. 접근을 제외한 85점 묶음을 90점으로, 접근 15점을 10점으로 선형 환산한다. 인물 15점과 보너스 5점은 null이며 **확보점수와 총점 미확정, 미확인 해소 범위**를 함께 표시한다. 범위는 통계적 신뢰구간이 아니다. 원형 B1/B2·국내/국제 타이밍 배수·B3·R1/R2를 대체 점수와 혼동하지 않는다. 원형 함수는 입력이 하나라도 null이면 null을 반환하며, 모든 계정에 대해 원형 총점은 미확정이다.

순위: 확보점수 내림차순, 확인시점 내림차순, ID 오름차순. 표시 반올림은 소수 1자리이며 계산은 반올림 전 합산 후 소수 2자리 보존. 고정 자료 기준일을 사용하므로 메인 레이더와 최신성 점수가 다를 수 있다. 판매 관점 변경은 이 페이지에만 적용된다.

## 자료와 대체 방식

- `scripts/gtm/china-source.json`: 공개 원문·확인일·단계·편집 평가 및 판정 이유를 보존하는 감사용 입력. `source-audit.md`에는 원문 열람 이력을 기록한다.
- `scripts/gtm/build.py`: 동일 순서의 계정 메타데이터, 영어 요약, 도시 중심점, 검증한 공개 인물을 결합한다. 계열 이름만으로 법인을 합치지 않는다. `verification`은 원문 재열람과 기존 감사 계승을 구분한다.
- GST 대체는 공고에 등장한 도시·사업 거점이며 전체 운영 노드 수가 아니다. 좌표는 도시 중심 근사이고 경계 지도도 아니다. 확정 사업장 주소·보세창고·물류사 계약을 추정하지 않는다.
- Panjiva 자료는 확보하지 않았다. 국가·항구·기업별 물동량을 만들지 않는다. CSV 분석은 사용자가 제공한 월별 집계만 처리하며 출처 검증을 주장하지 않는다.
- 공개 행사 실명은 직함·당일 맥락만 확인한다. 인물 접점 가산, 실제 결재선, LinkedIn 프로필, 전직자 인맥은 미확인이다. 파워맵은 역할 가설과 조사 순서이며 조직도가 아니다.

## 생성·검증

```sh
python scripts/gtm/build.py
python scripts/gtm/update_home.py
python scripts/gtm/validate.py
node --check signal/gtm/app.js
# 정적 서버 + Playwright / Chrome
QA_BASE_URL=http://127.0.0.1:4187 node scripts/qa_signal_gtm.cjs
```

생성기는 `data.json`과 `china-top10-brief.html`을 만든다. 오프라인 HTML은 JSON·공유 점수 함수·CSS·앱 코드를 포함하고 CDN·웹폰트·지도 다운로드가 필요 없다. 원문 링크 및 홈 복귀는 온라인 링크다. 데이터/앱/CSS 수정 후 생성기를 다시 실행한다.

`update_home.py`는 메인 페이지 GTM 소개와 메뉴를 멱등 삽입한다. 기존 프로필·저장목록·신호 피드·공통 UI는 보존한다. 메인 정기 조사와 이 큐레이션 스냅샷의 발행일은 별개다. 자동화 생성 또는 변경은 하지 않았다.

CSV는 UTF-8, 따옴표 없는 7열 집계 형식이다. 브라우저 메모리에서 계정별 관리하며 전송·localStorage 저장하지 않는다. 값은 비음수, 건수는 정수, 월·방향·국가·항구쌍 중복은 거부한다. 오류 시 기존 데이터 보존, 파일 최대2MB /10,000행. 기간·방향·지표 필터와 월별 막대·항구쌍 표 제공. 사용자가 올린 자료는 공개 오프라인 다운로드에 포함되지 않는다.

## 참고 프롬프트와 차이

인도·SDS·39개 제조사 전제는 KeepSignal 중국 33개 계정으로 바꿨다. 120점 배점 구조와 기업별 5섹션, Top 10 탭, 근거 원장, 언어 전환, 지도 조작, 파워맵 전체화면, 단일 오프라인 HTML을 유지했다. 중국 국가 경계 대신 경계 주장이 없는 좌표 개략도, 실제 거래 미확보 시 빈 무역 상태, iframe 대신 접근 가능한 직접 렌더링 파워맵을 사용한다. 원형 확정 점수, 실거래 세계지도·Sankey, 전직자 웜패스는 필요한 자료가 없어 생성하지 않았다.

## 인터랙티브 레이어 (2026-12-09)

`gtm-visual.js`·`gtm-visual.css`는 `app.js`가 그린 화면을 꾸미는 온라인 전용 레이어입니다. `data.json`과 `../media.json`을 읽습니다.
- 개요: 확보점수 비교 막대(Top 10/전체 33), 산업 분포, 계정 유형 도넛, 도시 선택형 Google 지도(공개 임베드, API 키 없음), 로고·공식 홈페이지·원문·뉴스가 있는 기업 디렉터리. 산업·도시를 고르면 차트와 디렉터리가 함께 걸러집니다.
- 기업 페이지: 로고·회사 소개, 공식 홈페이지·원문·접수 경로 버튼, 6요소 평가 레이더, 관련 뉴스, 거점 도시 Google 지도.
- 로고·홈페이지는 `scripts/gtm/add_media_sources.py`로 `scripts/signal_media/sources.json`에 등록하고, `signal-media.yml` 워크플로가 검증해 `media.json`에 씁니다. 확인되지 않은 기업은 이니셜 배지로 표시합니다.
- 연결: `python scripts/gtm/add_visual.py` (build.py 이후, 재실행 안전). 오프라인 브리프에는 포함하지 않습니다.

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-28 08:57 | KeepSignal 12/28 자정 회차 · 신규 8건 중 유효 7건, 보류 1건, 기존 2건 마감 (#350) | vietnam/data.json | [c8792b02](https://github.com/holyjoekang/keep121/commit/c8792b02abea8462215bb56d8df855a6eb131383) |
| 2026-12-27 09:25 | KeepSignal 12/27 자정 회차 · 한중일 5건, 스마트팜 기한 정정과 기보류 2건 마감 (#345) | vietnam/data.json | [1422220e](https://github.com/holyjoekang/keep121/commit/1422220e198cd90686fd5d15449551a94ca5f5bf) |
| 2026-12-26 12:19 | KeepSignal 12/26 정오 · 4YFN·수출바우처·JETRO 4건 추가 및 55건 갱신 (#343) | vietnam/data.json | [b069373e](https://github.com/holyjoekang/keep121/commit/b069373e31cdea0ae2594a5b6f8db9cbf72cec9b) |
| 2026-12-23 17:37 | KeepSignal 12월 23일 정오 싱가포르 신규 3건, 연장 2건과 기한 경과 반영 (#332) | vietnam/data.json | [8ebf170f](https://github.com/holyjoekang/keep121/commit/8ebf170fd01f6c13de4554bebcb4f10c07d7361f) |
| 2026-12-21 06:37 | KeepSignal 12월 21일 자정 회차 신규 14건, 기존 209건 재검증 및 기한 반영 (#325) | vietnam/data.json | [28b5de58](https://github.com/holyjoekang/keep121/commit/28b5de58c06b887b1c5fdab684b00aa43b9d3529) |
<!-- keep121-menu-log:end -->
