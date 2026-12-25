# 펀드사 TOP 10

[KeepStock에서 열기](https://keep121.co.kr/stock/investing/) · 주식과 ETF 각 10개를 발행사 순위로 묶어서 보거나 따로 본다. 기준일과 수익률 기간을 선택한 뒤 종목 행을 펼치면 편입 비중과 발행사별 산출 내역이 나온다. CSV에는 양쪽을 모두 담는다. 종전 국내 ProPicks 표본은 Git 이력에 보존하며 별도 증권사 성적표는 유지한다.

## 대상과 계산

- [TradingView](https://www.tradingview.com/etf-screener/)에서 SPY·VTI·IVV와 같은 주식 분류, 비레버리지, 비인버스, 추종지수 없음, 순자산 1억 달러 이상, 당일 거래 및 1년 NAV 총수익률 확인 기준을 적용한다. 상품명에서 옵션·커버드콜·버퍼 등 일부 전략을 추가로 제외한다. 전체 펀드 시장 순위나 공식 추천이 아니다.
- ETF 3개 이상인 발행사(issuer) 단위로 현재 순자산을 가중치로 적용해 최근 1년 NAV 총수익률을 평균한다. 분배금 재투자를 반영하며 전환 전 펀드 이력이 포함될 수 있다. 발행사 이름과 상품 브랜드를 구분한다. 각 회사에서 같은 기간 가장 높은 NAV 총수익률을 올린 ETF 하나를 선정한다.
- [Stock Analysis](https://stockanalysis.com/etf/)가 공개한 상위 보유 목록에서 120일 이내 자료만 사용한다. 미국 상장 주식 링크가 있고 비중이 양수인 종목을 큰 비중 순으로 고른다. ADR과 파트너십 지분을 포함한다. 중복은 후순위 회사에서 건너뛴다. 후보가 없으면 같은 회사의 차순위 ETF로 넘어가며 실제 보유 ETF를 명시한다. 회사별 한 종목이 확보되지 않으면 게시하지 않는다.
- 선정 시점 과거 1·3·6·12개월은 ETF의 NAV 총수익률과 주식·SPY의 Yahoo Finance 수정종가를 각각 사용한다. 기준일 다음 미국 거래일 수정종가부터 1·2·3·4주 및 3·6개월 후 첫 거래일의 수정종가까지 추적한다. 누적은 최대 6개월로 제한하고 결측은 평균에서 제외한다. 세금, 거래비용, 환율은 별도 반영하지 않는다.

## 운영

일요일 한국 시간 07시 KeepStock weekly에서 update.py가 weekly.json을 갱신한다. 최대 52회 원본 순위를 보관하고 과거 순위에서 이탈해도 기존 선택을 고정해 추적한다. 기준일 역행, 수집 오류, 검증 실패 시 직전 게시본을 유지한다. GitHub Actions에서 실패한 자료의 원인을 확인한다.

Python 3.11 이상과 curl이 필요하다. 저장소 루트에서 `python3 stock/investing/verify.py`로 점검한다. 주말 수집은 `python3 stock/investing/update.py && python3 stock/investing/verify.py`로 확인한다. 모바일과 데스크톱에서 메뉴, 기준일·기간 선택, 10개씩의 목록, 증빙 링크, CSV, 글자 확대와 복귀를 확인한다.

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-25 14:46 | KeepStock · 펀드사 TOP 10과 주식·ETF 각 10선 (#339) | index.html, investing.css, investing.js 외 4개 | [3af92bd0](https://github.com/holyjoekang/keep121/commit/3af92bd07d5dd0ad58f0a9c3e545509ff6a5500e) |
| 2026-12-25 11:47 | KeepStock · Investing.com 공개 추천주 추적과 주간 수익률 비교 (#338) | index.html, investing.css, investing.js 외 4개 | [480b6592](https://github.com/holyjoekang/keep121/commit/480b6592029021a10391f771f3ea6cf75aded368) |
<!-- keep121-menu-log:end -->
