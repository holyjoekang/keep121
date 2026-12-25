# Investing.com 추천주 추적

[KeepStock 인베스팅 추천주](https://keep121.co.kr/stock/investing/) · ProPicks AI 한국 시장 대장주 기사에서 확인한 종목만 추적한다. 공개 표본으로 전체 유료 전략의 성과를 추정하지 않는다. 국내 증권사 성적표와 분리한다.

## 공개 종목 등록

- 월별 기사를 원문에서 검토한 뒤 picks.json에 published(한국 기준 기사 공개일), article(kr.investing.com/news/stock-market-news/article- 뒤의 번호), total(전략 전체 종목 수), stocks(코드 6자리, 종목명, 공개 근거를 짧게 요약한 설명)를 추가한다. 최초 표본은 [10월](https://kr.investing.com/news/stock-market-news/article-2117141) 3건, [11월](https://kr.investing.com/news/stock-market-news/article-2155301) 3건, [12월](https://kr.investing.com/news/stock-market-news/article-2202308) 4건이다. 12월은 본문에서 편입이 확인되는 코미코를 포함한다.
- 기사 태그의 종목 전체를 가져오지 않는다. 비교 대상, 편출, 구독 전용, 추정 종목은 제외한다. 한 달 내 같은 코드는 처음 확인된 공개일을 유지하고 다른 달의 재등장은 별도 건으로 보존한다. 기존 행을 지우거나 수익률에 맞춰 표본을 바꾸지 않는다.
- 시세 수집기는 새 종목을 추론하지 않는다. 공개 목록 변경은 별도 검토하고 다음 시세 갱신 때 반영한다.

## 계산과 운영

- 일요일 07시(한국 시간) KeepStock weekly에서 update.py를 실행한다. 기존 증권사 메뉴와 같은 네이버페이 증권 일봉과 KODEX 200(069500) 거래일을 사용한다. 통합 시세와 과거 가격 조정에 따라 정규장 종가와 다를 수 있다. 수수료, 세금, 현금 배당을 별도 반영하지 않는다.
- 공개 다음 거래일 시가부터 1·2·3·4주와 3·6개월 뒤 첫 거래일 종가까지 계산한다. 누적은 기준일과 6개월 중 먼저 도래한 평가일까지다. 개별 수익률과 같은 기간의 KODEX 200 수익률을 각각 산술평균하며 승률은 양수인 건의 비율이다. 미도래와 결측은 제외한다.
- weekly.json은 공개 근거 및 종목별 quotes(평가일 배열, 종목 가격 배열, ETF 가격 배열)와 latest(누적 평가일 및 두 종가)를 보관한다. 첫 가격은 시가다. 완료된 6개월 기록은 고정한다. 시세 오류나 기존 자료 유실 시 게시하지 않는다.
- 저장소에서 Python 3.11 이상으로 `python3 stock/investing/verify.py`를 실행한다. 일요일 갱신은 `python3 stock/investing/update.py && python3 stock/investing/verify.py --published`로 검증한다. 월별·전체 전환, 일곱 기간, 상세와 기사 링크, CSV, 글자 확대, 모바일 메뉴와 복귀를 확인한다.

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-25 11:47 | KeepStock · Investing.com 공개 추천주 추적과 주간 수익률 비교 (#338) | index.html, investing.css, investing.js 외 4개 | [480b6592](https://github.com/holyjoekang/keep121/commit/480b6592029021a10391f771f3ea6cf75aded368) |
<!-- keep121-menu-log:end -->
