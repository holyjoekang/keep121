#!/usr/bin/env python3
"""Build the interactive KeepSignal Case Study pages (2D only, no WebGL).

Writes:
  signal/cases/cases.json            case directory data
  signal/cases/smart-btu/data.json   Smart BTU case data (all facts + disclaimers)
  signal/cases/index.html            JS shell (renders cases.json)
  signal/cases/smart-btu/index.html  JS shell (renders data.json)
Rendering lives in signal/cases/assets/cases.js + cases.css.
Run: python3 scripts/build_cases.py
"""
import json, pathlib, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'signal' / 'cases'
VER = '20261210-cases5'

# ---------------------------------------------------------------- directory
CASES = {
    "title": "Case Study",
    "eyebrow": "KEEP SIGNAL / GLOBAL BUSINESS DEVELOPMENT",
    "lead": "실제 기업의 제품과 공개자료를 바탕으로 글로벌 시장에서 영업기회를 찾고, 고객별 제안과 실행계획으로 연결하는 사례입니다.",
    "flow": [
        {"k": "신호", "d": "공개 보도·입찰·투자 신호 수집"},
        {"k": "시장", "d": "국가·업종별 진입 순서 설계"},
        {"k": "후보", "d": "계정별 접점·조직 가설"},
        {"k": "제안서", "d": "대표 고객별 맞춤 제안"},
        {"k": "실행", "d": "30일 캘린더·CRM·리드타임"},
    ],
    "cases": [{
        "id": "smart-btu", "no": "CASE 01", "href": "/signal/cases/smart-btu/",
        "sector": "스마트 계측 / 여행 인프라",
        "title": "CAS × Bluestone DXT — Smart BTU",
        "summary": "공항에서 검증된 수하물 계측 솔루션의 해외 공항·호텔·인접 산업 진입 전략, 영업 후보와 4주 실행계획.",
        "tags": ["글로벌 GTM", "주 2회 브리프", "공개자료 기반", "맞춤 제안서"],
        "nodes": ["공항", "호텔", "수하물·물류", "백화점·면세점"],
        "stats": [{"v": 7, "u": "개국", "l": "진입·후보 국가"}, {"v": 10, "u": "곳", "l": "초기 영업 후보"},
                  {"v": 10, "u": "건", "l": "맞춤 제안서"}, {"v": 7, "u": "개", "l": "적용 시장"}],
        "updated": "2026-12-10",
    }],
    "note": "공개자료 기반 분석이며 계약 고객 사례 또는 확정 구매 수요를 의미하지 않습니다. 개념도는 실제 제품 사진이 아닙니다.",
}

# ---------------------------------------------------------------- Smart BTU
COUNTRIES = {  # lon, lat for the 2D map
    "일본": [139.7, 35.7], "한국": [126.9, 37.5, "l"], "사우디": [46.7, 24.7], "베트남": [105.8, 21.0, "l"],
    "인도": [78.5, 17.4], "싱가포르": [103.8, 1.35], "네덜란드": [4.9, 52.3], "홍콩": [114.2, 22.3, "r"],
}
STATUS = {"후보": "#6b7fa8", "확장 가설": "#7a5cc7", "협의 보도": "#d9822b", "PoC 보도": "#1f8a70"}

TARGETS = [
    ["일본", "후보", "Narita International Airport", "국제선 체크인 전 사전 계측", "공항 여객 운영", "https://www.narita-airport.jp/"],
    ["일본", "후보", "Kansai Airports", "터미널 실증", "공항 운영·조달", "https://www.kansai-airports.co.jp/"],
    ["일본", "후보", "APA Hotels", "호텔형 렌털 PoC", "본사 운영·구매", "https://www.apahotel.com/"],
    ["한국", "후보", "롯데호텔앤리조트", "외국인 다빈도 지점 2곳 실증", "본사 운영·구매", "https://www.lottehotel.com/"],
    ["한국", "후보", "공항철도", "도심 사전 계측", "여객 서비스", "https://www.arex.or.kr/"],
    ["사우디", "확장 가설", "Airports Holding", "리야드 레퍼런스 타 공항 확산", "공항 운영·조달", "https://www.airports.sa/"],
    ["베트남", "협의 보도", "ACV", "신공항 구축 협의 확인", "신공항 프로젝트·조달", "https://www.vietnamairport.vn/"],
    ["인도", "PoC 보도", "GMR Airports", "하이데라바드 PoC 후속 검증", "공항 운영·디지털", "https://www.gmrairports.com/"],
    ["싱가포르", "후보", "Changi Airport Group", "무인 위탁 연동 실증", "혁신·여객 서비스", "https://www.changiairport.com/"],
    ["네덜란드", "후보", "Schiphol Group", "유럽 인증 및 실증", "혁신·조달", "https://www.schiphol.nl/"],
]

# Sales Action Plan accounts + tailored proposal per representative customer.
# Every number is an analysis hypothesis (단가 2,000만원, CMS 120, 유지보수 100 만원/대·년).
ACCOUNTS = [
    {"name": "페어몬트 서울", "seg": "호텔", "country": "한국", "org": "객실운영·컨시어지",
     "next": "더현대 현장 시연 → 30분 미팅", "url": "https://www.fairmont.com/",
     "pain": ["체크아웃 직전 외국인 투숙객의 수하물 무게 문의", "로비·컨시어지 응대 시간 부담", "쇼핑 후 출국 고객 편의 차별화"],
     "offer": "Hotel Stand Type", "units": 1, "mode": "렌털 실증 → 구매 전환",
     "hook": "도보권 더현대 서울 Tourist Desk 설치 장비를 직접 보고 로비 적용성을 판단",
     "kpi": ["일 이용 건수", "수하물 관련 문의 감소", "투숙객 만족 코멘트"], "weeks": 8},
    {"name": "콘래드 서울", "seg": "호텔", "country": "한국", "org": "프런트·구매",
     "next": "수하물 문의 빈도 확인 → 로비 실측", "url": "https://www.hilton.com/",
     "pain": ["프런트 수하물 문의·저울 대여 응대", "글로벌 체인 기준의 서비스 일관성", "설치 공간·전원 제약"],
     "offer": "Hotel Stand Type", "units": 1, "mode": "로비 실측 후 렌털 실증",
     "hook": "여의도 인접 더현대 사례와 로비 동선 실측 결과를 함께 제시",
     "kpi": ["프런트 응대 시간", "일 이용 건수", "장비 가동률"], "weeks": 8},
    {"name": "롯데호텔·L7", "seg": "호텔 체인", "country": "한국", "org": "본사 운영·구매",
     "next": "외국인 다빈도 2개 지점 선정 → 체인 제안", "url": "https://www.lottehotel.com/",
     "pain": ["지점별로 다른 수하물 응대 방식", "외국인 비중 높은 지점의 체크아웃 혼잡", "체인 단위 구매 기준 필요"],
     "offer": "Hotel Stand Type + CMS Dashboard", "units": 2, "mode": "2개 지점 실증 → 체인 표준화",
     "hook": "2개 지점 데이터로 체인 확대 여부를 판단하는 단계형 제안",
     "kpi": ["지점별 이용률", "체크아웃 대기시간", "체인 확대 대상 지점 수"], "weeks": 12},
    {"name": "신라스테이", "seg": "호텔 체인", "country": "한국", "org": "본사 운영",
     "next": "명동·공항 인접 지점 후보 확인", "url": "https://www.shillastay.com/",
     "pain": ["명동·공항 인접 지점의 출국 전 수하물 확인 수요", "프런트 인력 효율", "소형 로비 공간"],
     "offer": "Hotel Stand Type", "units": 2, "mode": "입지형 2개 지점 렌털",
     "hook": "출국 동선 지점 우선 실증으로 비용 부담을 낮춤",
     "kpi": ["지점별 이용률", "프런트 응대 감소", "설치 비용 회수 기간"], "weeks": 10},
    {"name": "앰배서더 그룹", "seg": "호텔 체인", "country": "한국", "org": "본사 운영·구매",
     "next": "호텔별 운영사와 구매 권한 확인", "url": "https://www.ambatel.com/",
     "pain": ["호텔별 운영 주체와 구매 권한이 다름", "브랜드 다양성에 맞는 설치 형태", "도입 의사결정 경로 불명확"],
     "offer": "Hotel Stand Type", "units": 1, "mode": "구매 권한 확인 후 단일 호텔 실증",
     "hook": "운영사별 의사결정 경로를 먼저 정리하고 단일 지점으로 시작",
     "kpi": ["의사결정 경로 확인", "일 이용 건수", "추가 지점 의향"], "weeks": 10},
    {"name": "나리타·간사이", "seg": "공항", "country": "일본", "org": "여객운영·조달",
     "next": "KOTRA 소개 → 조달 일정·규격 확인", "url": "https://www.narita-airport.jp/",
     "pain": ["국제선 체크인 카운터 재포장·초과 수하물 지연", "규격·인증 및 조달 절차", "일문 안내와 운영 지원"],
     "offer": "3D Camera Volume Type + CMS Dashboard", "units": 4, "mode": "KOTRA 연계 터미널 실증",
     "hook": "인천공항 244대 운영 레퍼런스와 일문 패키지로 실증 제안",
     "kpi": ["체크인 재포장 건수", "카운터 대기시간", "장비 가동률"], "weeks": 16},
    {"name": "APA·도요코인", "seg": "호텔 체인", "country": "일본", "org": "체인 운영·구매",
     "next": "일문 호텔형 패키지 → 지점 실증", "url": "https://www.apahotel.com/",
     "pain": ["인바운드 관광객의 출국 전 수하물 확인", "소형 로비·무인 운영 지향", "체인 단위 표준 장비"],
     "offer": "Hotel Stand Type", "units": 2, "mode": "일문 패키지 지점 렌털",
     "hook": "4개 언어 지원 호텔형 패키지로 무인 셀프 서비스 실증",
     "kpi": ["지점별 이용률", "직원 응대 감소", "체인 확대 의향"], "weeks": 12},
    {"name": "Airports Holding", "seg": "공항", "country": "사우디", "org": "공항 운영·조달",
     "next": "리야드 설치 성과 자료 → 타 공항 소개", "url": "https://www.airports.sa/",
     "pain": ["여객 증가에 따른 체크인 혼잡", "공항 간 표준 장비 확산", "현지 유지보수 체계"],
     "offer": "3D Camera Volume Type + CMS Dashboard", "units": 4, "mode": "리야드 레퍼런스 기반 타 공항 확산",
     "hook": "리야드 추가 설치(기업 발표 보도) 성과를 타 공항 운영 조직에 소개",
     "kpi": ["공항별 이용률", "체크인 처리 시간", "현지 MRO 대응 시간"], "weeks": 16},
    {"name": "ACV", "seg": "공항", "country": "베트남", "org": "신공항 프로젝트·조달",
     "next": "패키지 발주 일정 및 SI 파트너 확인", "url": "https://www.vietnamairport.vn/",
     "pain": ["신공항 설계 단계의 수하물 장비 사양 확정", "SI·설계사와의 패키지 구성", "발주 일정 불확실"],
     "offer": "3D Camera Volume Type + CMS Dashboard", "units": 4, "mode": "SI·설계사 공동 사양 제안",
     "hook": "신공항 구축 협의(기업 발표 보도)를 설계 사양 반영 단계로 연결",
     "kpi": ["설계 사양 반영 여부", "SI 파트너 확정", "발주 일정 확인"], "weeks": 16},
    {"name": "GMR Airports", "seg": "공항", "country": "인도", "org": "운영·디지털",
     "next": "PoC 결과와 본사업 승인 조건 확인", "url": "https://www.gmrairports.com/",
     "pain": ["하이데라바드 PoC 이후 본사업 승인 기준", "디지털 여객 경험 지표", "현지 서비스 파트너"],
     "offer": "3D Camera Volume Type + CMS Dashboard", "units": 4, "mode": "PoC 결과 기반 본사업 전환",
     "hook": "PoC 완료(기업 발표 보도) 결과를 승인 조건별로 정리해 전환 제안",
     "kpi": ["PoC KPI 달성률", "승인 조건 충족", "확대 대수"], "weeks": 14},
]

DATA = {
    "ver": VER,
    "meta": {"badge": "공개자료 기반 실전 사례 · 2026-12-10 · 계약 고객 사례 아님",
             "eyebrow": "CAS × Bluestone DXT", "title": "Smart BTU 글로벌 GTM",
             "lead": "스마트 수하물 무게·크기 측정, 항공사 규정 판정 및 여객 안내를 공항·호텔·수하물 서비스로 확산하는 영업기회 분석."},
    "kpis": [{"v": 244, "d": 0, "u": "대", "l": "인천공항 운영 장비"},
             {"v": 20, "d": 0, "u": "%", "p": "약 ", "l": "최근 3년 출발여객 이용률 · 회사 발표"},
             {"v": 103, "d": 0, "u": "억 명", "l": "2027년 세계 공항 여객 ACI 전망"}],
    "nav": [["field", "더현대 사례"], ["market", "시장 지도"], ["targets", "영업 후보"], ["product", "제품"],
            ["gtm", "GTM"], ["proposal", "맞춤 제안서"], ["sales", "영업 실행"], ["lead", "리드타임"],
            ["sim", "수익 계산기"], ["plan", "4주 계획"], ["sources", "출처"]],
    "field": {"tag": "FIELD REFERENCE · 2026-12-10 · 제보 사진 기반",
              "title": "더현대 서울 — 공항 밖 영업 접점 확대 사례",
              "body": "2026년 12월 10일 여의도 더현대 서울 1층 Tourist Desk 앞에 CAS Smart BTU를 설치했다는 사용자 제공 현장 정보. 사진에서 터치스크린, 계량 플랫폼, 상부 측정 구조 및 수하물 측정 화면을 확인할 수 있다. 설치 성과나 이용률은 아직 확인되지 않았다.",
              "rings": [
                  {"k": "관광객 편의", "d": "쇼핑 후 공항 출발 전 수하물 무게와 크기를 확인하는 서비스."},
                  {"k": "호텔 확장", "d": "페어몬트 앰배서더 서울·콘래드 서울을 인접 우선 제안 후보로 선정. 컨시어지·객실 운영·구매 조직에 현장 방문 및 실증을 제안한다."},
                  {"k": "체인 확대", "d": "롯데호텔·L7·롯데시티호텔·신라스테이·앰배서더 호텔 그룹을 후보로 검토. 외국인 이용률, 수하물 문의량, 설치 공간, 전원과 유지보수 조건을 확인한다."},
                  {"k": "유통·관광 확장", "d": "백화점·면세점·복합쇼핑몰·관광안내소·수하물 보관 및 배송 사업자를 신규 탐색 대상으로 추가한다."}],
              "note": "후보는 구매 의사나 계약이 확인된 고객이 아니다. 현장 사진은 사용자 제공 자료이며 독립 검증 전이다.",
              "photos": [{"src": "/signal/cases/assets/field/hyundai-measure.webp", "alt": "더현대 서울 Tourist Desk 앞 Smart BTU가 백팩을 3.0kg, 94cm로 측정한 화면"},
                         {"src": "/signal/cases/assets/field/hyundai-btu.webp", "alt": "CAS 로고 상부 측정 암과 스마트 수하물 저울 화면이 있는 Smart BTU"},
                         {"src": "/signal/cases/assets/field/hyundai-desk.webp", "alt": "Tourist Desk 입구 옆에 설치된 Smart BTU와 안내판"},
                         {"src": "/signal/cases/assets/field/hyundai-hall.webp", "alt": "더현대 서울 1층 매장 홀과 Tourist Desk 방향 안내"}],
              "photoNote": "현장 사진: 2026-12-10 사용자 제공 · 독립 검증 전"},
    "entry": {"lead": "일본 KOTRA 연계 공항·호텔, 한국 호텔 렌털 실증, 사우디 기존 공급 확대, 베트남 신규공항 협의, 인도 PoC 전환 순으로 검토한다.",
              "steps": [{"c": "일본", "k": "KOTRA 연계 공항·호텔"}, {"c": "한국", "k": "호텔 렌털 실증"},
                        {"c": "사우디", "k": "기존 공급 확대"}, {"c": "베트남", "k": "신규공항 협의"},
                        {"c": "인도", "k": "PoC 전환"}],
              "refs": [{"c": "홍콩", "k": "2026년 4월 대형 측정 시스템 설치"}, {"c": "사우디", "k": "리야드 추가 설치"},
                       {"c": "인도", "k": "하이데라바드 PoC 완료"}],
              "notes": ["홍콩 2026년 4월 대형 측정 시스템 설치, 리야드 추가 설치, 하이데라바드 PoC 완료는 기업 발표 보도 기준이다. 호텔 실제 설치 지점과 지분관계는 미확인이다.",
                        "인접 시장: 도심공항터미널, 철도, 수하물 보관·배송, 크루즈, 면세점, 물류 DWS. 경쟁 및 OEM 파트너 후보: SITA, Amadeus, Vanderlande, BEUMER. 규격·인증·보안·현지 유지보수 검증 필요."],
              "partners": ["SITA", "Amadeus", "Vanderlande", "BEUMER"]},
    "countries": COUNTRIES, "status": STATUS,
    "targets": [dict(zip(["country", "status", "name", "angle", "org", "url"], t)) | {"next": "담당 조직 및 조달 일정 확인"} for t in TARGETS],
    "targetsNote": "공식 홈페이지는 접촉 경로 탐색 출발점이며 실제 담당자나 입찰은 미확인. 협의·PoC는 12월 8일 회사 발표 보도에 근거하며 별도 구매 확약이 아니다.",
    "products": [
        {"name": "Hotel Stand Type", "img": "https://smartbtu.ai/wp-content/uploads/2020/11/btu_main_con03s-4.png",
         "alt": "Smart BTU 공식 호텔형 제품 이미지", "desc": "공식 사양: 최대 200kg, 27인치 화면, 3D 카메라, 4개 언어.",
         "specs": [["최대 하중", "200kg"], ["화면", "27인치"], ["측정", "3D 카메라"], ["언어", "4개"]]},
        {"name": "3D Camera Volume Type", "img": "https://globalcas1.mycafe24.com/wp-content/uploads/2020/11/btu_main_con07s-1.png",
         "alt": "공식 3D 카메라형 제품 이미지", "desc": "최대 200kg, 43인치 화면, 바닥 매립형 계량부.",
         "specs": [["최대 하중", "200kg"], ["화면", "43인치"], ["계량부", "바닥 매립형"]]},
        {"name": "CMS Dashboard", "img": "https://globalcas1.mycafe24.com/wp-content/uploads/2020/11/imac2.png",
         "alt": "공식 CMS 대시보드 이미지", "desc": "장비 모니터링, 콘텐츠 운영 및 데이터 분석.",
         "specs": [["모니터링", "장비 상태"], ["운영", "콘텐츠"], ["분석", "이용 데이터"]]}],
    "productsNote": "제품 이미지 원본 및 사양: Smart BTU 공식 사이트. 외부 이미지 링크이며 로컬 저장·재사용 권한 확인 전이다.",
    "regions": [
        {"k": "일본·한국", "d": "호텔·공항 동시 공략, KOTRA와 체인 본사 연계. 더현대 현장 시연을 국내 영업 출발점으로 활용.", "c": ["일본", "한국"]},
        {"k": "사우디·인도·베트남", "d": "리야드 확산, 인도 PoC 전환, 베트남 신규 공항 발주 확인. 공항 운영사·SI·설계사 공동 제안.", "c": ["사우디", "인도", "베트남"]},
        {"k": "홍콩·싱가포르·유럽", "d": "전시회·기존 레퍼런스 및 OEM 파트너를 활용. 현지 인증·서비스 역량 확인.", "c": ["홍콩", "싱가포르", "네덜란드"]}],
    "markets": [
        {"k": "공항", "d": "체크인 전 사전 계측과 항공사 규정 판정. 인천공항 운영 레퍼런스가 출발점."},
        {"k": "호텔", "d": "체크아웃 전 셀프 계측. 렌털 실증 후 체인 확대."},
        {"k": "백화점·면세점", "d": "쇼핑 후 출국 전 수하물 확인. 더현대 서울 현장 사례(미검증)."},
        {"k": "도심터미널·철도", "d": "도심공항터미널·공항철도의 사전 계측 동선."},
        {"k": "수하물 보관·배송", "d": "보관·배송 접수 시 무게·크기 자동 측정."},
        {"k": "크루즈", "d": "승선 수하물 계측. 인접 시장으로 탐색 단계."},
        {"k": "물류 DWS", "d": "무게·부피 측정(DWS) 기술의 물류 적용. 탐색 단계."}],
    "marketsNote": "항공사 직접 제안(B2A), 중소형 공항 PPP 컨소시엄, 광고·결제 연계 ROI, 국산화·ESG 및 전시회 레퍼런스, RTLS·대형수하물·안전 솔루션 크로스셀을 병행 검토한다. 구매 의사와 데이터 권한, 개인정보, 정산·인증 조건은 별도 검증한다.",
    "accounts": ACCOUNTS,
    "proposalNote": "맞춤 제안서는 공개자료와 영업 가설로 만든 초안이다. 고객의 과제·대수·비용·일정은 미팅과 현장 조사로 검증 전이며, 단가·CMS·유지보수 금액은 분석용 가정이다. 구매 의사나 계약을 의미하지 않는다.",
    "salesNote": "아래는 제안 후보와 실행 목표이며 확정 수주·담당자 정보가 아니다. 체크 상태는 이 브라우저에만 저장된다.",
    "days": [
        {"d": "D1–2", "k": "영업 준비", "t": "제품별 견적·인증·설치조건·영문/일문 소개서 확보. 더현대 사진 공개 권한 및 방문 시연 가능 시간 확인.", "s": 1, "e": 2},
        {"d": "D3–5", "k": "접점 발굴", "t": "호텔 대표번호/공식 문의에서 운영·구매 담당 연결 요청. LinkedIn 공개 직책 확인. 10개 계정 접촉 목표.", "s": 3, "e": 5},
        {"d": "D6–10", "k": "미팅·시연", "t": "15~30분 현장 시연 제안. 수하물 문의량, 고객 동선, 공간, 전원, 네트워크, 예산권자 질문.", "s": 6, "e": 10},
        {"d": "D11–15", "k": "현장 조사", "t": "장비 위치와 안전 동선 실측. 고객 IT·시설·구매 부서와 요구사항 및 설치 조건 합의.", "s": 11, "e": 15},
        {"d": "D16–20", "k": "제안·견적", "t": "판매·렌털·CMS·유지보수 옵션, 예상 비용, SLA, 검교정 및 납기 명시. 구매 프로세스 확인.", "s": 16, "e": 20},
        {"d": "D21–30", "k": "후속 및 전환", "t": "실증 필요성 합의, 성공 KPI와 기간 설정, 승인권자 미팅, 다음 결정일 기록. 미응답은 3회 후 보류.", "s": 21, "e": 30}],
    "crm": [["발굴", "근거 URL"], ["접촉", "담당 조직 확인"], ["미팅", "문제·예산·권한"], ["현장", "요구조건 합의"],
            ["제안", "견적·결정일"], ["계약", "서면 발주"], ["납품", "검수·SLA"]],
    "pitch": "안녕하세요. 공항에서 사용되는 스마트 수하물 계측 솔루션 Smart BTU를 소개드립니다. 최근 더현대 서울 관광안내 데스크 앞 설치 사례를 바탕으로 호텔 고객의 출국 전 수하물 확인 편의를 높이는 방안을 제안드리고 싶습니다. 고객서비스 또는 운영·구매 담당자와 20분 정도 현장 시연 및 적용 가능성을 논의할 수 있을까요?",
    "checklist": ["외국인 체크아웃 비중", "수하물 문의 건수", "현재 저울 사용 방식", "설치 공간", "예산권자", "구매 일정",
                  "유지보수 요구", "개인정보 및 IT 보안", "실증 성공 기준"],
    "weekly": [{"k": "신규 후보", "v": 10}, {"k": "유효 접점", "v": 5}, {"k": "미팅", "v": 2}, {"k": "현장 시연", "v": 1}],
    "weeklyNote": "주간 목표 가설: 신규 후보 10개, 유효 접점 5개, 미팅 2건, 현장 시연 1건. 실적은 CRM에서 별도 집계하며 자동 연락하지 않는다.",
    "lead": {"lead": "표준 10~17개월: 수주 5~9개월 + 인도 5~8개월. 순차 진행 가정.",
             "phases": [["제안·협의", 2, 4, "수주"], ["설계·PoC", 2, 3, "수주"], ["계약·발주", 1, 2, "수주"],
                        ["생산·조달", 2, 3, "인도"], ["SW 연동", 1, 2, "인도"], ["설치·교정", 2, 3, "인도"]],
             "opt": {"phase": 0, "cut": 2, "label": "제안 기간 2개월 단축 목표"},
             "legend": "남색 최소 / 금색 추가 기간",
             "body": "완제품 패키지와 기존 검증 자료로 반복 PoC를 줄이고, 표준 CMS와 생산을 병행하며, 현지 검교정·유지보수 파트너를 확보한다. 제안 기간 2개월 단축은 목표 가설이며 현지 인증을 생략하지 않는다."},
    "sim": {"lead": "대당 2,000만원은 분석용 가정. 50대 이상 1,800만원 할인 가설도 비교 가능.",
            "inputs": [["proj", "연간 프로젝트", 5, 0, 30, 1], ["unit", "프로젝트당 대수", 50, 0, 300, 1],
                       ["price", "단가(만원)", 2000, 0, 5000, 50], ["cost", "원가(만원)", 1400, 0, 5000, 50],
                       ["cms", "연 CMS(만원/대)", 120, 0, 1000, 10], ["mro", "연 유지보수(만원/대)", 100, 0, 1000, 10]],
            "discount": {"min": 50, "price": 1800},
            "note": "실제 가격·원가·마진이 아닌 가정. 반복매출은 신규 공급분 12개월 유료 유지 기준이며 당해 인식 매출과 다르다. SW·MRO 원가, 세금·영업비용 제외.",
            "upsell": "수익 확대: 터미널 일괄 공급 + CMS 구독 + MRO 정기계약 + RTLS·대형수하물 크로스셀. 80% SW 마진 및 1.5배 객단가는 검증 목표로만 관리한다."},
    "plan": {"weeks": ["레퍼런스 영문·일문 자료, 호텔 제품 및 가격 검증, 후보별 조달 담당 조직 확인.",
                       "KOTRA·공항 운영사·호텔 본사 접촉 계획 수립, PoC KPI 합의 제안.",
                       "호텔 소형 장비와 공항 통합 솔루션의 현장 실증 조건 확인.",
                       "후보별 상담·PoC·보류 상태 평가 및 다음 영업 단계 결정."],
             "kpi": "검증 KPI: 이용률, 체크인 재포장·대기시간, 직원 응대 감소, 장비 가동률, 설치 비용 및 반복 구매 의향."},
    "brief": "월·목 오전 한국시간 신규 입찰·공항 투자·호텔 개장·파트너 신호 조사. 원문과 사건일, 구매조직, 제안, 리스크, 다음 행동을 검증 후 갱신한다. 첫 판은 초기 후보이며 신규 확정 입찰은 확인되지 않았다.",
    "sources": [["Smart BTU 공식 제품", "https://smartbtu.ai/"], ["블루스톤디엑스티 공식", "https://blustone.co.kr/"],
                ["2026-12-08 한국경제", "https://www.hankyung.com/article/202612074059O"],
                ["2026-12-08 이데일리", "https://www2.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=02027046645676552"],
                ["2026-12-09 ACI 전망", "https://aci.aero/2026/12/09/travellers-keep-flying-through-turbulent-2026-with-a-record-2027-ahead-aci-world-forecasts/"]],
}

HEADER = ('<header class="cx-top"><div class="cx-wrap"><a href="/signal/"><svg aria-hidden="true"><use href="/assets/brand/keep-family.svg#Signal-mark"/></svg>'
          'KeepSignal · 메인으로 돌아가기</a></div></header>')


def shell(title, desc, canon, page, src, noscript):
    e = html.escape
    return f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{canon}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{canon}">
<link rel="stylesheet" href="/assets/css/keep-family-ci.css"><link rel="stylesheet" href="/signal/cases/assets/cases.css?v={VER}"></head>
<body class="cx">{HEADER}<main id="cx-app" class="cx-wrap" data-page="{page}" data-src="{src}?v={VER}" aria-busy="true">
<noscript><h1>{e(title)}</h1><p>{e(noscript)}</p></noscript></main>
<script src="/signal/cases/assets/cases.js?v={VER}" defer></script></body></html>
'''


def main():
    (OUT / 'smart-btu').mkdir(parents=True, exist_ok=True)
    (OUT / 'cases.json').write_text(json.dumps(CASES, ensure_ascii=False, indent=1) + '\n')
    (OUT / 'smart-btu' / 'data.json').write_text(json.dumps(DATA, ensure_ascii=False, indent=1) + '\n')
    (OUT / 'index.html').write_text(shell('Case Study | KeepSignal', '실제 기업과 제품을 바탕으로 한 글로벌 GTM 전략 및 영업기회 분석 사례',
                                          'https://keep121.co.kr/signal/cases/', 'index', '/signal/cases/cases.json', CASES['lead'] + ' ' + CASES['note']))
    (OUT / 'smart-btu' / 'index.html').write_text(shell('Smart BTU 글로벌 GTM | KeepSignal Case Study', DATA['meta']['lead'],
                                                        'https://keep121.co.kr/signal/cases/smart-btu/', 'case', '/signal/cases/smart-btu/data.json',
                                                        DATA['meta']['lead'] + ' ' + DATA['meta']['badge']))
    print('built', VER)
    import build_cases_decks  # 10-slide tailored decks + data.json links
    build_cases_decks.main()


if __name__ == '__main__':
    main()
