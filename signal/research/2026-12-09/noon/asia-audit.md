# 2026-12-09 정오 일본·동남아 검증

- 기준: Asia/Seoul 12:06~12:08 실제 원문 조회. runId: 2026-12-09-1200-kst.
- 결과: 기존 24건 재검증 + 신규 2건 = asia-delta.json 26건. ranks 제외. 기존 ID·발표일·assessment 숫자는 보존했다. 기존 24건 모두 적어도 주 근거 본문 또는 공식 구매자 목록을 실제 열어 읽었다.
- 대상 16건 전부 확인했고, 같은 SESAMi 목록을 공유하는 8건도 함께 확인했다. 공개 목록에 기존 입찰 참조번호·마감이 남아 있으며 해당 공개 필드에서 취소·종료·마감 변경은 발견하지 않았다. 이는 내부 입찰문서나 기업 직접 확인을 의미하지 않는다.

## 중요 내용

- DNP Kuki: [공식 원문](https://www.dnp.co.jp/news/detail/20178844_1587.html)의 2028년 라인 가동과 2030회계연도 양산 개시 목표를 구분하도록 evidence를 정밀화했다. 신규 일정 변경 발표가 아니므로 원래 발표일과 점수를 유지했다.
- SATS: [목록](https://www.sats.com.sg/tenders)은 여전히 12/27, [상세](https://www.sats.com.sg/tenders/2026/12/ct2612x103-supply--delivery-and-commissioning-of-420-units-of-10)와 [PDF](https://www.sats.com.sg/content/dam/sats/corporate/docs/tenders/CT2612X103%20Tender%20Notice.pdf.downloadasset.pdf)는 12/28 14:00 SGT를 명시한다. PDF는 설명회가 없다고 표시한다. 기존 deadline 2026-12-28T15:00:00+09:00은 유지하고, 12/27 이전 확인·제출 준비 권장을 notes와 nextActions에 넣었다. 공식 공고 마감과 보수적인 업무 시점을 구분했다.
- PSA 좌석: [공식 상세](https://www.singaporepsa.com/tender_uri/term-contract-for-supply-and-delivery-of-prime-mover-and-yard-crane-operator-seats-until-27-aug-2029/)의 Open 상태·관련 실적 요건·12/18 정오 현지 마감은 유지된다.
- Toshiba 실증과 Space Data 모집은 원문에 이전 기한과 자격 안내가 유지된다. AI Picasso는 공시 PDF를 재조회했으나 별도의 종료일은 공개되지 않는다. 모집 종료 확인을 대신한 것은 아니다.
- VSIP·STARMASON·Miyoshi·Schneider·Izumi·BAY COSMETICS는 기존 사업 사실·계획과 부합한다. 개별 신규 구매 발주로 전환하지 않았다.
- SIA 공식 포털의 Ariba 등록·심사 안내 유지. 이전에 기록한 부서/지역별 경로 불확실성도 유지했다.

## 신규 2건

1. hitachi-builmirai-open-innovation-20261208 — [운영사 eiicon의 공식 회사 발표](https://prtimes.jp/main/html/rd/p/000001046.000037194.html). 공개 모집 단위는 BuilMirai Open Innovation Program이다. 일본 내 거점 법인, 작동하는 제품, 기업 실증 수행 체계가 필수. 한국 본사만으로 참여 가능하다고 주장하지 않는다. 조기 지원 12/22와 최종 2027/1/25를 구분했다. 발표가 연결하는 신청 페이지는 도구 오류이므로 읽음으로 기록하지 않았다.
2. cag-dining-chairs-2026-00807 — [구매자 공식 조달 목록](https://sesami.online/bizopps/businessOpportunities.jsp)의 신규 독립 참조번호. 개시일은 eventDate로, 발표일은 null로 저장했다. [Changi 공식 조달 안내](https://www.changiairport.com/en/corporate/partnering-us/procurement.html)의 등록 조건도 확인했다. 내부 규격·해외 참가자격·선행 설명회는 미확인이다.

## 조회 실패·보류

- Kompira 디지털트윈 PoC 12/9 후보: 회사 명의 PR TIMES 검색 결과로 발견했지만 해당 본문 URL 2회와 연결 세미나 URL 조회가 실패하여 추가하지 않았다. 검색 스니펫을 검증으로 처리하지 않음.
- Hitachi 프로그램 랜딩 페이지: 접근 오류. 운영사 발표 본문은 정상 조회했고 필수 자격·일정·연결 URL이 확인되어 공식 발표를 근거로 채택했다. 실패한 랜딩 페이지의 checkedAt은 만들지 않았다.
- SATS PDF 직접 URL 첫 조회 실패: 이후 상세 공고 내 첨부 링크 클릭으로 PDF 본문에 성공해 재검증했다.
- 추가 숫자를 맞추기 위한 후보는 넣지 않았다. 동일 프로젝트의 기사 재전재는 신규로 세지 않았다.

## 검증 출처 묶음

- Toshiba, DNP, Izumi: 각 공식 기업 발표 원문.
- BAY COSMETICS, Space Data: 발표 주체가 배포한 PR TIMES 본문.
- AI Picasso: Leader Electronics TDnet 공개 공시 PDF.
- VSIP: 베트남 산업무역부 물류 포털. STARMASON: 정부 호찌민 포털. Miyoshi: MIDA 발표.
- Schneider, SIA, PSA, SATS: 각 공식 사이트.
- 입찰 공유 목록: SESAMi 일반 목록, Mandai 전용 목록, MOHT 전용 목록을 각각 재조회. 전체 공고의 공개 필드만 재확인했고 로그인/제출/업체 연락은 하지 않았다.

소스 checkedAt은 이번 회차에 읽은 URL에만 갱신했다. 순위 계산과 사이트 발행은 총괄이 수행한다.
