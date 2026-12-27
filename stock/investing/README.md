# KeepStock 추천

[추천 화면](https://keep121.co.kr/stock/investing/) · [ETF 10선과 보유 주식](https://keep121.co.kr/stock/investing/#funds)

## 무엇을 비교하나요?

- 시장 기준은 S&P 500 추종 SPY다. 나스닥 100(QQQ), 미국 성장주(IWF), 가치주(IWD), 재무 건전성(QUAL), 모멘텀(MTUM), 저평가(VLUE), 최소 변동성(USMV), 동일 비중(RSP), 배당 성장(VIG), 소형주(IWM) 등 2015년부터 거래된 10종을 고정 비교한다. 전 세계 ETF 전체의 우열이나 발행사의 투자 의견을 나타내지 않는다.
- [S&P 미국 펀드 성과 지속성 보고서](https://www.spglobal.com/spdji/en/documents/spiva/persistence-scorecard-year-end-2025.pdf)에서 2021년 미국 대형주 펀드 상위 절반 중 2025년까지 매년 상위 절반에 남은 비율은 약 4.5%다. 이는 동종 펀드 순위다. 시장을 이길 확률로 해석하지 않는다.
- [MSCI 모멘텀 지수 방법론](https://www.msci.com/indexes/documents/methodology/2_MSCI_Momentum_Indexes_Methodology_20260819.pdf)의 최근 한 달 제외 6개월·12개월 관찰 방식을 참고했다. 나머지 조건과 검증은 KeepStock의 독립 모형이다.
- [시세 원본](https://totalrealreturns.com/n/SPY,QQQ,IWF,IWD,QUAL,MTUM,VLUE,USMV,RSP,VIG,IWM?start=2015-01-02)의 달러 기준 분배금 재투자 자료를 이용한다. 물가·세금·원화 환산은 반영하지 않는다. 선택된 기간과 고정 상품군에 의한 편향이 있다. 과거 결과는 투자 성과를 보장하지 않는다.

## 주별 선정과 검증

1. 여섯 방식 중 복합 조건은 매주 미국 마지막 거래일 기준 직전 5년 연환산 수익률이 SPY를 넘고 1년씩 나눈 5구간 중 3회 이상 앞선 ETF를 남긴다. 월·연 단위 비교일이 휴장이면 직전 거래일을 쓴다.
2. 기준일 7개월 전부터 1개월 전까지와 13개월 전부터 1개월 전까지 SPY를 모두 이긴 상품 중 5년 정보비율(일간 초과수익률 산술평균 ÷ 모집단 표준편차 × √252)이 양수이면서 가장 높은 상품을 고른다. 동점은 티커순, 미달은 SPY다.
3. 검증 시작 직전에도 약 5년의 자료를 확보해 같은 조건을 매주 다시 계산한다. 다음 미국 거래일 종가에 교체하고 그 이후 수익을 반영한다. 시작 시점에 이미 보유 중인 자산을 기준으로 잡고 실제 변경 시에만 매도·매수 각각 0.1%를 차감한다. 5년 누적·연환산·일별 최대 하락폭, 겹치지 않는 연간 5구간과 온전한 주간 구간의 우위·열위·동률을 계산한다.
4. 동일한 시점과 비용으로 6개월 상대강도, 직전 1년 수익률, 변동성 조정 추세, 직전 1년 최저 변동성, 직전 5년 연환산 1위 방식도 비교한다. 주별로 다시 계산한 5년 중 앞 3년 연환산 1위 방식을 택한다. 앞 3년·뒤 2년·전체 5년 연환산이 각각 SPY를 넘고 5년 중 3회 이상 연간 우위일 때만 이번 주 후보를 채택한다. 미달 시 SPY를 표시하며 다른 방식으로 바꾸지 않는다. 이 분할 검사는 전체 성적을 본 뒤 추가한 사후 분석이다. 아직 보지 않은 기간에서의 성과는 따로 관찰해야 한다.
5. 실제 게시 기록은 52회 보존한다. 게시 후 다음 거래일 종가에서 그 다음 주 첫 거래일 종가까지의 비용 차감 전 수익률을 비교한다. 같은 기준일 재시도로 게시 종목을 바꾸지 않는다. 과거 5년은 당시 시세로 후보를 다시 계산한 모의 결과로, 최종 통과 판단을 포함한 실시간 추천 실적과 구별한다.

## 추천 데이터 운영

일요일 한국 시간 오전 7시 KeepStock weekly에서 `python3 stock/investing/benchmark.py`와 `python3 stock/investing/test_benchmark.py`를 실행한다. 11개 시계열, 자료 순서, 결측, 기준일, 연간 복리와 누적값 등을 확인한 뒤 검증한 benchmark.json만 갱신한다. 오류가 생겨도 기존 게시 자료를 유지하며 마지막 거래일 기준 9일을 넘기면 경고한다. ETF 보유 내역과 별도 단계에서 실행한다.

## ETF 10선과 보유 주식

[ETF와 주식 비교](https://keep121.co.kr/stock/investing/#funds)에서는 ETF와 해당 상품의 보유 주식 한 종목을 한 줄에 연결한다. 좁은 화면은 위에서 아래 순서다. 선정 기준과 100만 원 투자 예시는 첫 번째 ETF의 실제 보유 비중으로 계산한다. 주식은 구성 예시이며 매수 추천이 아니다. 선정일과 기간을 선택해 ETF만 또는 주식만 볼 수 있다. 행을 열면 두 상품의 정보와 비중 기준일, 원문을 확인할 수 있다. CSV에도 ETF, 보유 주식 순서로 SPY 대비 차이와 함께 기록한다.

## 대상과 계산

- [TradingView](https://www.tradingview.com/etf-screener/)에서 SPY·VTI·IVV와 같은 주식 분류, 비레버리지, 비인버스, 추종지수 없음, 순자산 1억 달러 이상, 당일 거래 및 1년 NAV 총수익률 확인 기준을 적용한다. 상품명에서 옵션·커버드콜·버퍼 등 일부 전략을 추가로 제외한다. 전체 펀드 시장 순위나 공식 추천이 아니다.
- 발행사와 관계없이 각 ETF의 1년 NAV 총수익률 내림차순으로 정렬한다. 동률은 종목 코드순이다. 분배금 재투자를 반영하며 전환 전 펀드 이력이 포함될 수 있다.
- [Stock Analysis](https://stockanalysis.com/etf/)가 공개한 120일 이내 보유 목록에서 미국 상장 주식 링크가 있고 비중이 양수인 종목을 비중순으로 고른다. ADR과 파트너십 지분을 포함한다. 이미 선택된 주식은 건너뛴다. 적합한 종목이 없으면 ETF 자체를 건너뛴다. ETF와 보유 종목의 출처가 일치하고 각각 10개여야 게시한다.
- 2026-12-24 기준 첫 발행분을 새 방식으로 다시 집계했다. 변경 전 1회분은 [종전 자료](https://github.com/holyjoekang/keep121/blob/2195843fa183fbd3f701b1c7144ba547a8199c1c/stock/investing/weekly.json)로 보관한다. 이후 발행분은 weekly.json의 schema 2를 사용한다.
- 선정 시점 과거 1·3·6·12개월은 ETF의 NAV 총수익률과 주식·SPY의 Stock Analysis 수정종가(조회 오류 시 Yahoo Finance)를 각각 사용한다. 기준일 다음 미국 거래일 수정종가부터 1·2·3·4주 및 3·6개월 후 첫 거래일의 수정종가까지 추적한다. 누적은 최대 6개월로 제한하고 결측은 평균에서 제외한다. 세금, 거래비용, 환율은 별도 반영하지 않는다.

## 운영

일요일 한국 시간 07시 KeepStock weekly에서 update.py가 weekly.json을 갱신한다. 최대 52회 선정 결과를 보관하고 과거 순위에서 이탈해도 기존 선택을 고정해 추적한다. 기준일 역행, 수집 오류, 검증 실패 시 직전 게시본을 유지한다. GitHub Actions에서 실패한 자료의 원인을 확인한다.

Python 3.11 이상과 curl이 필요하다. 저장소 루트에서 `python3 stock/investing/verify.py`로 점검한다. 주말 수집은 `python3 stock/investing/update.py && python3 stock/investing/verify.py`로 확인한다. 모바일과 데스크톱에서 메뉴, 기준일·기간 선택, 10개씩의 목록, 증빙 링크, CSV, 글자 확대와 복귀를 확인한다.

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-27 10:37 | KeepStock · ETF 수익률 10선과 실제 보유 주식 비교 (#347) | benchmark.css, benchmark.js, index.html 외 5개 | [019fd566](https://github.com/holyjoekang/keep121/commit/019fd5662f465a67775228a5e240ea8fb839c064) |
| 2026-12-27 10:23 | KeepStock 추천 · 미국 ETF 10종과 시장의 5년 비교 및 일요일 자동 검증 (#346) | benchmark.css, benchmark.js, benchmark.json 외 5개 | [fc6201b6](https://github.com/holyjoekang/keep121/commit/fc6201b6dee165106d58d6a444c5e00df208d1f8) |
| 2026-12-25 14:46 | KeepStock · 펀드사 TOP 10과 주식·ETF 각 10선 (#339) | index.html, investing.css, investing.js 외 4개 | [3af92bd0](https://github.com/holyjoekang/keep121/commit/3af92bd07d5dd0ad58f0a9c3e545509ff6a5500e) |
| 2026-12-25 11:47 | KeepStock · Investing.com 공개 추천주 추적과 주간 수익률 비교 (#338) | index.html, investing.css, investing.js 외 4개 | [480b6592](https://github.com/holyjoekang/keep121/commit/480b6592029021a10391f771f3ea6cf75aded368) |
<!-- keep121-menu-log:end -->
