# 미국 ETF 수익률 TOP 10

[미국 ETF](https://keep121.co.kr/stock/etf/)에서 1주·1개월·3개월·6개월 동안 달러 기준 가격 상승률이 가장 높은 미국 상장 ETF 10개씩을 확인합니다. 나스닥 종합과 S&P 500은 같은 기간을 사용하며 순위에 넣지 않습니다.

- 나스닥 Trader의 nasdaqtraded.txt 중 ETF=Y, Nasdaq Traded=Y, Test Issue=N인 영문 심볼을 사용하고 이름으로 ETN을 제외합니다. Yahoo Finance의 달러 종가가 양쪽 거래일에 있는 상품만 비교합니다. 레버리지 포함은 전체 순위이며 제외는 해당 기간 전체 후보 중 분류가 확인된 비레버리지 ETF를 다시 정렬한 10개입니다. 전 세계 모든 투자자산의 성과를 측정하지 않습니다.
- [TradingView ETF 분류](https://www.tradingview.com/etf-screener/)의 leveraged_flag, leverage_ratio와 종목명, 운용사 자료를 함께 참조합니다. 양방향 배수형과 레버리지 전략을 제외하며 단순 인버스와 비레버리지 옵션 전략은 유지합니다. [XX](https://www.roundhillinvestments.com/etf/xx/), [WeeklyPay](https://www.roundhillinvestments.com/etf/armw/) 등 상품명에 배수가 없는 사례를 별도로 확인합니다. 분류 미확인은 전체 순위에만 포함하고 분류 확인율이 95%보다 낮으면 갱신하지 않습니다.
- products.py의 NOTES에 직접 확인한 투자 대상을 적습니다. 새 진입 종목은 상품명·기초지수·전략을 이용해 요약하며 고유명사나 분류가 어려운 전략명은 영문이 남을 수 있습니다. 영문 상품명은 각 행을 펼치면 볼 수 있습니다. 티커 변경 및 운용 목표 변경 시 설명도 점검합니다.
- 두 목록과 투자 설명은 매주 같은 기준일에 저장합니다. 이전 순위와 비교할 때 선택한 분류를 유지하고 이 기기의 마지막 선택을 기억합니다.
- 두 지수가 함께 거래된 주간 마지막 날에서 7일 또는 달력 1·3·6개월을 빼고 휴장일은 직전 공통 거래일로 조정합니다. (마지막 종가 ÷ 시작 종가 − 1) × 100으로 산출합니다. 분배금 재투자와 환율, 세금, 수수료는 반영하지 않습니다. 동률은 코드 오름차순으로 자릅니다.
- 일별 가격이 1.75배 이상으로 뛰면 분할 이력을 추가 조회합니다. 병합 배율과 가격 변화가 일치할 때 과거 가격을 같은 단위로 환산하며 미해결 대형 병합은 발행을 중단합니다. 공급처의 누락·지연·정정 가능성이 있습니다.
- 저장소 루트에서 Python 3.11 이상과 curl로 `python3 stock/etf/update.py`를 실행합니다. 지수 날짜 불일치, 불완전한 응답, 기준일 시세 확보율 95% 미만이면 이전 파일을 유지합니다. history.json은 기준일별로 한 번씩 최근 52건을 보관합니다. 과거 상장 목록을 현재 목록으로 소급 생성하지 않습니다.
- `python3 stock/check_weekly.py`로 비교일, 순위, 단가, 두 지수, 중복을 확인합니다. 화면에서 날짜 변경과 두 분류별 4개 기간 선택 및 설명, 종목 펼치기, 글자 확대, 관심종목·추천주 성적표로 돌아가기를 확인합니다.
- [주간 작업](https://github.com/holyjoekang/keep121/actions/workflows/keepstock-weekly.yml)은 한국 시간 일요일 07시에 시작하도록 예약합니다. 실제 반영은 대기 및 수집 시간만큼 늦어질 수 있습니다. GitHub Actions에서 수동으로도 실행할 수 있습니다.

## 관련 메뉴

[펀드사 TOP 10](../investing/)에서 미국 상장 주식형 ETF 발행사 상위 10곳의 주식과 ETF를 각각 10개씩 확인합니다. 모바일에서는 상단 메뉴를 누르면 열립니다.

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-27 10:23 | KeepStock 추천 · 미국 ETF 10종과 시장의 5년 비교 및 일요일 자동 검증 (#346) | index.html | [fc6201b6](https://github.com/holyjoekang/keep121/commit/fc6201b6dee165106d58d6a444c5e00df208d1f8) |
| 2026-12-25 14:46 | KeepStock · 펀드사 TOP 10과 주식·ETF 각 10선 (#339) | index.html | [3af92bd0](https://github.com/holyjoekang/keep121/commit/3af92bd07d5dd0ad58f0a9c3e545509ff6a5500e) |
| 2026-12-25 11:47 | KeepStock · Investing.com 공개 추천주 추적과 주간 수익률 비교 (#338) | index.html | [480b6592](https://github.com/holyjoekang/keep121/commit/480b6592029021a10391f771f3ea6cf75aded368) |
| 2026-12-20 18:15 | KeepStock · 미국 ETF 레버리지 포함·제외 순위와 투자 대상 한 줄 설명 (#324) | etf.css, etf.js, history.json 외 3개 | [767528c4](https://github.com/holyjoekang/keep121/commit/767528c4ad7d6069e512285e55d38d4b4ae39d7b) |
| 2026-12-20 17:52 | KeepStock · 미국 ETF 수익률 TOP 10 및 국내 추천주 일요일 07시 갱신 (#323) | etf.css, etf.js, history.json 외 2개 | [4451c0eb](https://github.com/holyjoekang/keep121/commit/4451c0eb625cfe9aff915de4222069d9d5583096) |
<!-- keep121-menu-log:end -->
