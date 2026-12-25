# 추천주 성적표

[KeepStock에서 열기](https://keep121.co.kr/stock/test/) · 증권사 추천을 정해진 날짜에 사고팔았다고 가정해 가격 변화를 확인하는 로그인 없는 화면입니다.

## 매주 일요일 오전 7시 갱신

- [주간 작업](https://github.com/holyjoekang/keep121/actions/workflows/keepstock-weekly.yml)은 기존 100건의 만기 성적과 새 추천 목록을 함께 갱신합니다. 첫 화면은 최근 추천이며 기존 100건은 추천 목록에서 다시 고를 수 있습니다. 별도 계좌나 로그인은 필요 없습니다.
- 기존 100건은 picks.js의 2026-06-19~12-18 공개 기사 표본입니다. 10개 구간마다 중복 없이 최초 한 종목을 선택했습니다. quotes.js의 등급표와 구간을 참조합니다. 기존 월일 단위 정적 시세는 새 집계에 사용하지 않습니다.
- 최근 추천은 기존 표본의 72종목에 대해 FnGuide 기업별 컨센서스의 증권사별 추정일·목표가·현재 의견 4 또는 5를 주간 수집합니다. 같은 증권사·종목·추정일은 처음 관측한 값을 유지합니다. 각 회사별 최근 6개월 동안 관측한 의견 중 매수일이 지난 서로 다른 10종목을 추정일 내림차순, 코드 내림차순으로 선택합니다. 총 10개사 100건입니다. 출처 표는 갱신되며 전체 보고서나 시장 전수조사가 아닙니다.
- weekly.json에 연도 포함 날짜와 새 표본, 8개월간의 주별 표본, 원래의 100건과 각 표본의 매매일·가격을 기록합니다. 과거 주를 선택하면 그때 골랐던 종목들의 현재까지 만기 성적을 보여줍니다. 최초 표본은 계속 보관합니다.
- 네이버 일봉의 KODEX 200(069500) 거래일을 사용합니다. 추천 다음 거래일 시가에 매수하고 1~4주 및 3·6개월 후 첫 거래일 종가로 평가합니다. 가격 미확인과 대기 중인 추천은 분모에서 제외합니다. 6개월 완료 후 가격은 고정합니다. 거래 중단 및 데이터 제공처 변경 시 기록을 점검합니다.
- 저장소 루트에서 Python 3.11 이상과 curl로 `python3 stock/test/update.py`를 실행하고 `node stock/test/verify.cjs`로 목록별 100건, 600개 기간 및 24개 정렬 조합을 확인합니다. 기관별 고유 추천이 10개 미만이거나 매수 시가가 없으면 갱신을 중단합니다. 브라우저에서 목록 전환, 정렬, 증권사 및 종목 펼치기, CSV와 복귀, [미국 ETF](../etf/README.md) 이동을 확인합니다.

## 관련 메뉴

[인베스팅 추천주](../investing/)에서는 Investing.com이 공개한 국내 ProPicks AI 편입주를 따로 추적합니다. 증권사 순위에는 합산하지 않습니다. 모바일에서는 상단 메뉴를 열거나 성적표 바로 아래 링크로 이동합니다.

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-25 11:47 | KeepStock · Investing.com 공개 추천주 추적과 주간 수익률 비교 (#338) | index.html, tabs.css, tabs.js | [480b6592](https://github.com/holyjoekang/keep121/commit/480b6592029021a10391f771f3ea6cf75aded368) |
| 2026-12-20 17:52 | KeepStock · 미국 ETF 수익률 TOP 10 및 국내 추천주 일요일 07시 갱신 (#323) | engine.js, index.html, ranking.css 외 6개 | [4451c0eb](https://github.com/holyjoekang/keep121/commit/4451c0eb625cfe9aff915de4222069d9d5583096) |
| 2026-12-19 18:06 | KeepStock · 10개사 추천주 성적표 큰 글씨와 간편 조회 (#318) | engine.js, index.html, ranking.css 외 2개 | [f3ffdfc4](https://github.com/holyjoekang/keep121/commit/f3ffdfc44113a64aa40631bbe1b632013fcd41fd) |
| 2026-12-19 17:47 | KeepStock · 국내 10개 증권사 100건 추천 순위와 승률 (#317) | engine.js, index.html, picks.js 외 6개 | [fae0d3d5](https://github.com/holyjoekang/keep121/commit/fae0d3d594ef9ff4b05c3b35c829dccb98e2f9a5) |
| 2026-12-19 17:29 | KeepStock · 종목 추천 테스트 및 보유 기간별 성과 비교 (#315) | engine.js, index.html, ledger.js 외 4개 | [97b06233](https://github.com/holyjoekang/keep121/commit/97b062333e45b8f7639598342676b8f929cd5a92) |
<!-- keep121-menu-log:end -->
