# 일본·동남아 자정 회차 감사 — 2026-12-12-0000-kst

- 기존 35건 재검증, 신규 0건. 전체 레코드에서 ranks를 제외했다. 원본은 current.json의 전일 정오 발행본이다.
- 최초 실행 도구 지연 및 런타임 재시작 후 실제 원문 재열람은 12/12 07:54~07:58 KST에 수행했다. 00:00·01:41·02:16으로 확인 시각을 소급하지 않았다.
- 상위 5위 union 14건, 임박 공고, 같은 공유 목록의 기존 공고 및 순환 대상 포함. 오래된 Proterial·DNP·Passlogy·AI Picasso·STARMASON 5건을 순환 검토했다.
- ID·date·dateKind·publishedAt·eventDate·deadline·status 보존. 점수는 접점 오분류 2건의 access만 정정했다. 나머지 수치 불변 및 ID·출처 중복 검사 통과.

## 실질 변경

1. [CAG 구매자별 공식 목록](https://sesami.online/cag/rfqTenderListing.jsp?hubID=CAG)을 새로 대조했다. 2026/00787·00808·00803에 CHANGED가 표시된다. [전체 목록](https://sesami.online/bizopps/businessOpportunities.jsp)에는 표기가 없어 앞선 검토에서 잡지 못했던 제한이다. 동일한 마감은 유지되며 내부 수정 내용과 수정 발생 시각은 확인하지 못했다. 각 레코드에 최신 문서 대조 행동과 unknown을 추가했다. 수정이 이번 회차에 발생했다고 단정하지 않았다.
2. [STARMASON 정부 보도](https://tphcm.chinhphu.vn/dong-tho-du-an-trung-tam-du-lieu-quy-mo-sieu-lon-101261203172201341.htm)는 착공·규모·계획을 알리는 원문이다. 실제 구매·제휴 접수 경로가 아니므로 official-source-only, access 6→4.
3. [AI Picasso 모회사 공시](https://fs2.magicalir.net/tdnet/2026/6867/20261124585176.pdf)는 실제 PoC 모집을 명시하지만 표시 연락처는 경영관리·IR 문의다. 공식 회사 사이트 두 URL은 본문 0줄로 접점 검증에 실패했다. 모집 사실·open-call은 보존하고 contact를 official-source-only, access 9→4로 정정했다. 실패 홈페이지를 성공 출처로 추가하지 않았다.
4. [Bay Cosmetics 문의폼](https://baycosme.com/contact/)은 제작 품목·수량을 받는 OEM·ODM 상담이다. '공급사 문의' 라벨을 제작 상담으로 정정했다. [Passlogy 문의 안내](https://www.passlogy.com/form/corp_inquiry)가 연결한 [4Login 제품 문의폼](https://www.4login.jp/contacts/)을 읽어 접점 URL과 라벨을 구체화했다. 두 건의 점수는 유지했다.
5. [DNP 공급사 안내](https://www.dnp.co.jp/corporate/procurement/)는 신규 상재·서비스 제안을 명시하므로 기존 official-channel을 유지했다. 특정 쿠키 공장 패키지 발주 확인은 아니다.
6. 독립 교차검토의 추가 제안을 반영해 Toshiba stage를 '물류현장 실증 참여기업 모집'으로 구체화했다. 무료 실증 참여를 구매 입찰로 오인하지 않도록 한 표현 정정이며 모집·마감·점수는 동일하다. Bay 제작 상담 라벨 정정은 이미 반영됐다.

## 마감·자격 대조

- SATS [X103 상세](https://www.sats.com.sg/tenders/2026/12/ct2612x103-supply--delivery-and-commissioning-of-420-units-of-10)·[PDF](https://www.sats.com.sg/content/dam/sats/corporate/docs/tenders/CT2612X103%20Tender%20Notice.pdf.downloadasset.pdf)는 12/28 14:00 SGT, [W104 상세](https://www.sats.com.sg/tenders/2026/12/ct2612w104-supply-and-replacement-of-travel-rails-and-busbars)·[PDF](https://www.sats.com.sg/content/dam/sats/corporate/docs/tender/CT2612W104%20-%20Tender%20Notice.pdf.downloadasset.pdf)는 2027/1/15 12:00 SGT로 동일했다. [목록](https://www.sats.com.sg/tenders)의 각각 12/27·1/14 불일치도 그대로다. 실제 deadline을 앞당기지 않았고 조기 준비 메모를 보존했다. W104 12/21 정오 참가·Ariba 등록, 12/22 10시 필수 현장방문 조건도 동일하다. 두 PDF 모두 이번에 실제 읽었다.
- BMM 0658은 12/14 12:00 현지시간, ACTRIS 096은 12/16 15:00, MOHT4066은 12/16 17:00, PSA 2건은 12/18 정오로 공개 마감이 유지됐다. 해외기업 자격·규격서·현재 접수 승인은 미확인이다.
- Mandai glider·보안·Hornbill 공개 마감은 유지됐다. 보안의 기존 CHANGED 표시는 여전하다.
- SusHi Tech는 일본어 공식 원문에서 12/18 17시 JST와 영어·현장 피치·부스 조건을 재확인했다. 이전 실패 영어 URL은 이번에 재시도하지 않고 이전 checkedAt을 보존했다.
- Hitachi 프로그램 상세에서 일본 거점 법인·MVP·PoC·빌딩IoT 조건과 12/22 조기·1/25 최종 마감이 유지됐다.
- Miyoshi의 생산 계획·source-only, Schneider의 WMS 계획 구분, VSIP의 투자·입주 상담 분류를 보존했다. 개소·1단계 가동을 신규 설비 발주로 바꾸지 않았다.

## 신규 탐색과 제외

- CAG00817 조류 통제, 00816 CAD 도면, HomeTeamNS0048 보안진단·0047 Copilot, SimplyGo18 CCTV, Mandai 가상쇼 제작 등을 실제 공개 목록에서 발견했다. 세부 규격·자격 문서는 확보하지 못해 신규 추천으로 추가하지 않았다. Mandai 원예 02195/02196은 같은 작업의 품질·가격 제출이므로 두 기회로 세지 않았다.
- [Singapore Art Museum 조달 본문](https://www.singaporeartmuseum.sg/en/about)과 [12/11 정정 PDF](https://www.singaporeartmuseum.sg/en/-/media/2CEF219F036545D5880E7B33375C2183.ashx#page=1)를 읽었다. SAM/ITT/2026/0005는 1/6 16시로 연장됐으나 12/8 필수 설명회 참석자만 제출 가능하다. 새로 진입할 수 있는 기회로 추천하지 않았다. 같은 본문의 0007도 설명회·NDA 선수조건이 이미 지나 제외했다.
- 일본 12/11 발표·PoC·공동창업 검색 결과는 지난 행사·종료 모집·일반 채용 또는 재전재 중심이었다. 수량을 맞추지 않았다.
- CAG 구매자별 목록의 Posted on과 Start Date는 다른 날짜일 수 있다(00816은 게시12/10·개시12/11,00807/00803은 게시12/8·개시12/9). 기존 eventDate는 개시일이며 발표일로 재해석하지 않았다.

## 접근 실패·한계

[AI Picasso 홈페이지](https://aipicasso.co.jp/)와 검색 발견 쿼리 URL https://aipicasso.co.jp/?rel=aiai.tools 는 두 번 모두 본문 0줄이었다. 홈페이지 접점 검증 실패 1개 사이트/2 URL, 기존 공시 PDF는 성공. 검색 스니펫을 접점 검증으로 사용하지 않았다. 기타 이번 대상의 본문·목록·PDF 읽기는 성공했다. SIA 약6개월, VSIP6일, AI Picasso PDF2일 등 캐시의 연령과 실제 재열람 시각은 구분하며 실시간 서버 상태를 보증하지 않는다. 미열람 보조 출처의 checkedAt은 유지했다.

앱 코드·발행·외부 연락은 하지 않았다.

## 기존 기회에 실제 읽은 URL

- https://www.global.toshiba/jp/news/digitalsolution/2026/12/news-20261204-01.html
- https://www.dnp.co.jp/news/detail/20178844_1587.html
- https://www.proterial.com/press/2026/n1202.html
- https://www.passlogy.com/info/20261120
- https://prtimes.jp/main/html/rd/p/000000048.000143494.html
- https://prtimes.jp/main/html/rd/p/000000281.000080352.html
- https://sushitech-startup.metro.tokyo.lg.jp/recruiting-pitch/
- https://fs2.magicalir.net/tdnet/2026/6867/20261124585176.pdf
- https://www.logistics.gov.vn/viet-nam-singapore-thong-nhat-dua-cac-khu-cong-nghiep-vsip-hien-dien-tai-toan-bo-34-tinh-thanh-pho/
- https://tphcm.chinhphu.vn/dong-tho-du-an-trung-tam-du-lieu-quy-mo-sieu-lon-101261203172201341.htm
- https://www.mida.gov.my/media-release/miyoshi-oil-fat-co-ltd-launches-first-overseas-manufacturing-facility-in-johor-strengthening-malaysia-japan-oleochemical-partnership/
- https://www.se.com/sg/en/about-us/newsroom/news/press-releases/Schneider-Electric-upgrades-Tuas-distribution-hub-with-smart-automation-to-strengthen-global-operations-6aaa5089d4baeee81908e0ae/
- https://www.sats.com.sg/tenders/2026/12/ct2612x103-supply--delivery-and-commissioning-of-420-units-of-10
- https://www.singaporeair.com/it_IT/it/about-us/supplier-portal/
- https://www.singaporepsa.com/tender_uri/term-contract-for-supply-and-delivery-of-prime-mover-and-yard-crane-operator-seats-until-27-aug-2029/
- https://www.singaporepsa.com/tender_uri/term-contract-for-servicing-maintenance-and-repair-of-electric-vehicles/
- https://sesami.online/bizopps/businessOpportunities.jsp
- https://sesami.online/psk/MOHTBusinessOpportunities.jsp
- https://sesami.online/mandai/businessOpportunities.jsp
- https://prtimes.jp/main/html/rd/p/000001046.000037194.html
- https://www.sats.com.sg/tenders/2026/12/ct2612w104-supply-and-replacement-of-travel-rails-and-busbars
- https://www.sats.com.sg/tenders
- https://www.sats.com.sg/content/dam/sats/corporate/docs/tenders/CT2612X103%20Tender%20Notice.pdf.downloadasset.pdf
- https://www.sats.com.sg/content/dam/sats/corporate/docs/tender/CT2612W104%20-%20Tender%20Notice.pdf.downloadasset.pdf
- https://eiicon.net/about/hitachi-builmirai/
- https://www.dnp.co.jp/corporate/procurement/
- https://baycosme.com/contact
- https://baycosme.com/contact/
- https://www.passlogy.com/form/corp_inquiry
- https://www.4login.jp/contacts/
- https://sesami.online/cag/rfqTenderListing.jsp?hubID=CAG
