#!/usr/bin/env python3
"""Smart BTU tailored 10-slide proposal decks (Keep121 proposal slide engine).

Writes signal/cases/smart-btu/decks/<id>.json + signal/cases/smart-btu/<id>.html,
links them from data.json (accounts[].deck), and patches the shared slide engine
(scripts/wyd-slides.js -> assets/js/wyd-slides.js) so that
  * [data-deck data-base="/"] makes the top menu links absolute (decks live in sub folders)
  * a slide without an image gets a navy gradient instead of a broken url().
Every figure is an analysis assumption taken from the case simulator; no purchase intent is implied.
Run: python3 scripts/build_cases_decks.py   (after scripts/build_cases.py)
"""
import json, pathlib, html, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
CASE = ROOT / 'signal' / 'cases' / 'smart-btu'
VER = '20261210-deck8'

IMG = {
    "hotel": "https://smartbtu.ai/wp-content/uploads/2020/11/btu_main_con03s-4.png", "hotel@size": "contain",
    "cam": "https://globalcas1.mycafe24.com/wp-content/uploads/2020/11/btu_main_con07s-1.png", "cam@size": "contain",
    "cms": "https://globalcas1.mycafe24.com/wp-content/uploads/2020/11/imac2.png", "cms@size": "contain",
}
PHOTOS = ["btu-lobby", "btu-reception", "btu-lounge", "btu-desk", "btu-suitcase", "btu-packing", "btu-room", "btu-luggage", "btu-river",
          "btu-checkin", "btu-queue", "btu-terminal", "btu-jpterminal", "btu-jpsign", "btu-jet", "btu-conveyor", "btu-board", "btu-walk", "btu-sunset"]
IMG.update({k: f"/signal/assets/photos/{k}.webp" for k in PHOTOS})
# 더현대 서울 현장 사진 (2026-12-10 사용자 제공, EXIF 제거·리사이즈: signal/cases/assets/field/)
IMG.update({f"f-{k}": f"/signal/cases/assets/field/hyundai-{k}.webp" for k in ("hall", "desk", "btu", "measure")})
IMG.update({"f-desk@pos": "center 55%", "f-btu@pos": "center 45%", "f-measure@pos": "center 40%", "f-top": "/signal/cases/assets/field/hyundai-btu.webp", "f-top@pos": "center 22%", "f-screen": "/signal/cases/assets/field/hyundai-measure.webp", "f-screen@pos": "center 32%"})
FSRC = "현장 사진: 2026-12-10 사용자 제공 · 독립 검증 전"  # vendored by scripts/signal_media (Unsplash License)
USRC = "사진: Unsplash (Unsplash License) · 실제 고객 현장 사진 아님"
MENU = {"brand": ["KeepSignal", "/signal/"], "links": [["홈", "/signal/"], ["사례", "/signal/cases/"],
                                                      ["맞춤 제안", "/signal/cases/smart-btu/#proposal"], ["도입 문의", "/signal/#pricing"]]}
PSRC = "제품 이미지: Smart BTU 공식 사이트 (smartbtu.ai) · 외부 링크, 재사용 권한 확인 전"
REFS = ["Smart BTU 공식 제품 — smartbtu.ai", "블루스톤디엑스티 공식 — blustone.co.kr",
        "한국경제 2026-12-08 · 이데일리 2026-12-08 — 홍콩·리야드·베트남·하이데라바드 관련 기업 발표 보도",
        "ACI World 2026-12-09 — 2027년 세계 공항 여객 103억 명 전망",
        "더현대 서울 설치 정보 — 2026-12-10 사용자 제공 현장 사진, 독립 검증 전"]
BRANDS = [["CAS × Bluestone DXT", "Smart BTU · 스마트 수하물 계측"], ["KeepSignal", "글로벌 영업기회 분석 · Keep121"]]
PRICE, CMS, MRO = 2000, 120, 100  # 만원, analysis assumptions (case simulator defaults)


def budget(units, title, lead, funds, unit, tot_note):
    return {"type": "budget", "k": "Investment (가정)", "title": title, "lead": lead,
            "rows": [[f"Smart BTU 장비 {units}대 (구매 가정)", units * PRICE, f"대당 {PRICE:,}만원 분석 가정 · 렌털 실증 시 별도 협의"],
                     [f"CMS 구독 1년 ({units}대)", units * CMS, f"대당 연 {CMS}만원 가정 · 모니터링·콘텐츠·데이터"],
                     [f"유지보수 1년 ({units}대)", units * MRO, f"대당 연 {MRO}만원 가정 · 정기 점검·검교정"]],
            "totNote": tot_note, "funds": funds, "unit": unit,
            "heads": ["항목", "금액(만원)", "산출 근거"], "totLabel": "합계 (1년 차 시점)", "fundsH": "재원 조합",
            "note": "모든 금액은 KeepSignal 사례 계산기의 분석용 가정이며 실제 가격·견적이 아닙니다. 설치·운송·인증·세금은 제외했습니다. 실제 조건은 현장 조사와 공식 견적으로 확정합니다."}


FAIRMONT = {
    "id": "fairmont-seoul", "account": "페어몬트 서울",
    "title": "Smart BTU 맞춤 제안 · 페어몬트 앰배서더 서울",
    "desc": "페어몬트 앰배서더 서울 로비에 Smart BTU 호텔형 셀프 수하물 계측을 8주 렌털 실증으로 제안하는 10장 슬라이드 초안.",
    "footer": "Smart BTU 맞춤 제안(초안) · 페어몬트 앰배서더 서울 · 공개자료 기반 · 구매 미확인",
    "slides": [
        {"type": "cover", "img": "btu-lobby", "src": USRC, "k": "Tailored Proposal · 2026.12 · 초안", "brands": BRANDS,
         "title": "체크아웃 전 <em>수하물 걱정</em>을<br>로비에서 끝내는 호텔.",
         "sub": "페어몬트 앰배서더 서울을 위한 Smart BTU 호텔형 셀프 수하물 계측 · 8주 렌털 실증 제안",
         "meta": [["제안 대상", "페어몬트 앰배서더 서울"], ["수신 조직 (가설)", "객실운영 · 컨시어지"], ["제안 형태", "1대 렌털 실증 → 구매 전환"]]},
        {"type": "glance", "img": "btu-river", "src": USRC, "k": "Why Now", "title": "공항에서 검증된 장비가<br><em>도심으로 나오고 있습니다.</em>",
         "lead": "인천공항에서 운영 중인 Smart BTU가 2026년 12월 여의도 더현대 서울 Tourist Desk 앞에 설치되었다는 현장 정보가 확인되었습니다. 페어몬트 앰배서더 서울은 같은 여의도 상권에 있습니다.",
         "stats": [["244", "대", "인천공항 운영 장비"], ["약 20", "%", "최근 3년 출발여객 이용률 · 회사 발표"],
                   ["103", "억 명", "2027 세계 공항 여객 · ACI 전망"], ["4", "개 언어", "호텔형 화면 안내"]],
         "days": [["2026.04", "홍콩 대형 측정 시스템 설치 (보도)"], ["2026.12.08", "리야드 추가 설치 · 베트남 협의 (보도)"],
                  ["2026.12.10", "더현대 서울 Tourist Desk 설치 (제보)"], ["2027 Q1", "페어몬트 로비 실증 (제안)"]],
         "note": "더현대 서울 설치는 사용자 제공 사진 기반이며 독립 검증 전입니다. 이용률은 회사 발표, 해외 설치는 기업 발표 보도 기준입니다."},
        {"type": "problems", "k": "Guest Pain (가설)", "title": "출국 전날 밤, <em>투숙객이 묻는 질문.</em>",
         "items": [["btu-suitcase", "“제 가방 몇 kg인가요?”", "체크아웃 직전 외국인 투숙객의 무게 문의가 <b>컨시어지·프런트</b>로 몰립니다."],
                   ["btu-reception", "저울 대여와 응대 시간", "휴대 저울 대여·회수, 반복 설명으로 <b>피크 타임 응대 시간</b>이 늘어납니다."],
                   ["btu-packing", "쇼핑 후 재포장", "더현대 등 인근 쇼핑 뒤 무게·크기 초과가 걱정돼 <b>객실에서 재포장</b>을 반복합니다."],
                   ["btu-luggage", "럭셔리 경험의 빈칸", "공항 카운터에서 초과 요금을 알게 되는 순간이 <b>호텔 경험의 마지막 기억</b>이 됩니다."]]},
        {"type": "demo", "img": "btu-lounge", "src": USRC, "k": "Guest Experience", "title": "로비에서 30초,<br><em>항공사 규정까지 확인.</em>",
         "points": ["가방을 올리면 <b>무게와 3D 크기</b>를 함께 측정", "탑승 항공사·좌석 등급을 고르면 <b>규정 초과 여부</b>를 바로 안내",
                    "한국어·영어·중국어·일본어 <b>4개 언어</b> 화면", "결과는 화면으로만 안내 · 개인정보 입력 없이 이용"],
         "note": "화면 구성은 제안용 예시이며 실제 UI·언어 조합은 제품 사양과 협의로 확정합니다.",
         "phones": [{"tone": "trip", "app": "Smart BTU · Lobby", "head": "Baggage Check · 수하물 확인", "body": [
             {"t": "item", "tm": "STEP 1", "b": "가방을 플랫폼에 올려 주세요", "s": "Place your bag on the scale", "st": "ok", "lab": "✓ 완료"},
             {"t": "item", "tm": "STEP 2", "b": "항공사 · 좌석 등급 선택", "s": "Korean Air · Economy", "st": "ok", "lab": "✓ 완료"},
             {"t": "ring", "v": "22.4", "b": "kg · 위탁 기준 23kg 이내", "s": "크기 3면 합 154cm · 기준 이내"},
             {"t": "alert", "b": "✓ 규정 이내입니다", "s": "Within the airline allowance. Have a pleasant flight."},
             {"t": "btns", "items": ["다시 측정", "컨시어지 호출"]}]}]},
        {"type": "eco", "k": "Solution", "title": "장비 1대, 대시보드 1개, <em>운영은 호텔 방식대로.</em>",
         "nodes": [{"c": "trip", "img": "hotel", "who": "투숙객 · 로비", "h": "Hotel Stand Type", "p": "최대 200kg, 27인치 화면, 3D 카메라, 4개 언어. 로비·컨시어지 옆 셀프 계측.", "f": ["무게·크기", "규정 판정", "4개 언어"]},
                   {"c": "guide", "img": "cms", "who": "객실운영 · 컨시어지", "h": "CMS Dashboard", "p": "장비 상태, 이용 건수, 시간대별 패턴을 확인하고 안내 콘텐츠를 운영합니다.", "f": ["가동 모니터링", "이용 통계", "콘텐츠"]},
                   {"c": "ent", "img": "btu-desk", "who": "구매 · 시설", "h": "운영 · 유지보수", "p": "정기 점검과 검교정, 장애 대응 기준(SLA)을 계약에 명시합니다.", "f": ["정기 점검", "검교정", "SLA"]}],
         "base": [["tag", "더현대 서울 현장 시연", "도보권 설치 장비를 먼저 보고 로비 적용성을 판단 (제보 기반)"],
                  ["tr", "브랜드 맞춤", "안내 화면·외장 래핑을 호텔 톤에 맞추는 방안 협의"]], "src": PSRC},
        {"type": "scenario", "k": "Scenario · 체크아웃 하루", "title": "투숙객 여정에 <em>자연스럽게 들어갑니다.</em>",
         "steps": [{"img": "btu-room", "when": "D-1 · 21:00", "h": "쇼핑 후 확인", "p": "인근 쇼핑 뒤 로비에서 무게·크기를 확인하고 객실에서 미리 재포장.", "apps": [["trip", "Hotel Stand"]]},
                   {"img": "hotel", "when": "D-day · 07:30", "h": "체크아웃 전 셀프 계측", "p": "컨시어지에 묻지 않고 30초 안에 항공사 규정까지 확인.", "apps": [["trip", "Hotel Stand"]]},
                   {"img": "btu-reception", "when": "D-day · 08:00", "h": "필요할 때만 응대", "p": "초과 안내를 받은 고객만 컨시어지가 포장·배송을 제안.", "apps": [["guide", "컨시어지"]]},
                   {"img": "cms", "when": "매주", "h": "운영 리포트", "p": "시간대별 이용 건수·가동률을 CMS에서 확인해 배치와 안내를 조정.", "apps": [["ent", "CMS"]]}]},
        {"type": "rules", "k": "Pilot Design · 8주", "title": "작게 시작하고, <em>데이터로 결정합니다.</em>",
         "items": [["공간 · 안전", "로비 실측으로 동선·전원·네트워크를 확인하고, 투숙객 이동을 막지 않는 위치에 1대를 둡니다."],
                   ["개인정보 최소화", "측정은 수하물 무게·크기만 다루며 이름·여권 등 개인정보를 받지 않는 운영을 기본으로 합니다."],
                   ["성공 기준 선합의", "이용 건수, 수하물 문의 감소, 투숙객 코멘트를 실증 전에 기준선과 함께 정합니다."]],
         "road": [["1주", "현장 시연 · 미팅", "더현대 시연, 30분 미팅, 담당 조직 확인", False],
                  ["2주", "로비 실측", "위치·전원·네트워크·안전 동선", False],
                  ["3~4주", "설치 · 교정", "렌털 장비 설치, 화면 언어·브랜드 설정", False],
                  ["5~8주", "실증 운영", "CMS 주간 리포트, 컨시어지 피드백", False],
                  ["8주 말", "결정 회의", "구매 전환 · 확대 · 보류 판단", True]],
         "imgs": ["btu-lobby", "btu-lounge", "btu-luggage", "btu-desk"]},
        budget(1, "1대 기준, <em>투자 규모를 먼저 보여드립니다.</em>", "실증은 렌털로 시작하고, 구매 전환 시 아래 규모를 기준으로 협의합니다.",
               [["1단계 렌털 실증", "8주", "장비 1대 렌털 조건은 별도 협의 · 성공 기준 충족 시 구매 전환"],
                ["2단계 구매 전환", "1대", "로비 상시 운영 · CMS 구독과 유지보수 계약"],
                ["3단계 확대 (선택)", "+α", "컨시어지 데스크 추가 또는 계열 호텔 확대"]],
               [["2,220만원", "구매 전환 시 1년 차 총액 (가정)"], ["220만원/년", "2년 차부터 CMS + 유지보수 (가정)"]],
               "1년 차 (구매 가정)"),
        {"type": "benefit", "k": "Value", "title": "누구에게 <em>무엇이 좋아지나.</em>",
         "who": [["btu-suitcase", "투숙객", ["출국 전 불안을 로비에서 해소", "공항 카운터의 초과 요금 놀라움 감소", "4개 언어 셀프 서비스", "쇼핑 후 재포장 시간 절약"]],
                 ["btu-reception", "컨시어지 · 프런트", ["반복 무게 문의 응대 감소", "저울 대여·회수 업무 정리", "포장·배송 등 고부가 응대에 집중", "피크 타임 대기 완화"]],
                 ["btu-lounge", "호텔 운영", ["‘출국까지 챙기는 호텔’ 경험 차별화", "시간대별 이용 데이터 확보", "브랜드 맞춤 화면 운영", "계열 호텔 확대 근거"]],
                 ["hotel", "구매 · 시설", ["렌털 실증으로 초기 부담 최소화", "SLA·검교정 기준 명확화", "단일 장비로 시작, 데이터로 확대", "공항 운영 레퍼런스 보유 장비"]]],
         "kpi": [["", "이용 건수", "CMS 일·주간 자동 집계"], ["", "문의 감소", "컨시어지 응대 기록 실증 전후 비교"],
                 ["", "고객 반응", "투숙객 코멘트·간이 설문"], ["", "가동률", "CMS 장비 상태 로그"]],
         "note": "효과는 실증에서 측정할 가설이며 현재 성과나 계약 실적이 아닙니다. 수치 목표는 첫 미팅에서 호텔과 함께 정합니다."},
        {"type": "close", "img": "btu-desk", "src": USRC, "k": "Next Step", "title": "페어몬트 앰배서더 서울께 <em>제안드립니다.</em>",
         "ask": ["더현대 서울 현장 시연 + 30분 미팅 (객실운영·컨시어지)", "로비 실측: 위치·전원·네트워크·안전 동선 확인",
                 "8주 렌털 실증 범위와 성공 기준 합의", "결정 회의 일자 확정 (구매 전환·확대·보류)"],
         "close": "체크아웃의 마지막 기억까지,<br><em>페어몬트답게.</em>",
         "contact": "제안 초안 · KeepSignal (keep121.co.kr/signal) · 공개자료 기반 · 구매 의사·계약 미확인"},
    ],
}

NARITA = {
    "id": "narita-kansai", "account": "나리타·간사이",
    "title": "Smart BTU 맞춤 제안 · 나리타국제공항 · 간사이공항",
    "desc": "나리타국제공항과 간사이공항에 Smart BTU 3D 카메라형 체크인 전 사전 계측을 KOTRA 연계 터미널 실증으로 제안하는 10장 슬라이드 초안.",
    "footer": "Smart BTU 맞춤 제안(초안) · Narita International Airport · Kansai Airports · 공개자료 기반 · 구매 미확인",
    "slides": [
        {"type": "cover", "img": "btu-jpterminal", "src": USRC, "k": "Tailored Proposal · 2026.12 · 초안", "brands": BRANDS,
         "title": "체크인 카운터 앞의 <em>재포장</em>을<br>줄이는 일본의 관문.",
         "sub": "나리타국제공항 · 간사이공항을 위한 Smart BTU 3D 카메라형 사전 수하물 계측 · KOTRA 연계 터미널 실증 제안",
         "meta": [["제안 대상", "Narita International Airport · Kansai Airports"], ["수신 조직 (가설)", "여객운영 · 조달"], ["제안 형태", "터미널별 실증 4대 → 본사업"]]},
        {"type": "glance", "img": "btu-jet", "src": USRC, "k": "Why Now", "title": "인천에서 검증하고<br><em>아시아·중동으로 넓어지는 장비.</em>",
         "lead": "Smart BTU는 인천공항에서 244대가 운영되고 있고, 최근 3년 출발여객 이용률은 약 20%로 발표되었습니다. 홍콩·리야드 설치와 하이데라바드 PoC가 이어지고 있습니다.",
         "stats": [["244", "대", "인천공항 운영 장비"], ["약 20", "%", "최근 3년 출발여객 이용률 · 회사 발표"],
                   ["103", "억 명", "2027 세계 공항 여객 · ACI 전망"], ["200", "kg", "3D 카메라형 최대 계측"]],
         "days": [["2026.04", "홍콩 대형 측정 시스템 설치 (보도)"], ["2026.12.08", "리야드 추가 설치 (보도)"],
                  ["2026.12.08", "하이데라바드 PoC 완료 (보도)"], ["2027", "KOTRA 연계 일본 공항 실증 (제안)"]],
         "note": "해외 설치·PoC는 2026년 12월 8일 기업 발표 보도 기준이며, 일본 공항과의 협의·구매 의사는 확인되지 않았습니다."},
        {"type": "problems", "k": "Operational Pain (가설)", "title": "카운터 앞에서 <em>시간이 새는 지점.</em>",
         "items": [["btu-checkin", "카운터 재포장", "초과 수하물을 카운터에서 알게 되면 <b>재포장·재계량</b>으로 줄이 멈춥니다."],
                   ["btu-queue", "대기시간 변동", "피크 시간대 한두 건의 재포장이 <b>전체 체크인 대기시간</b>을 늘립니다."],
                   ["btu-board", "다국어 안내 부담", "인바운드 여객의 규정 문의가 <b>지상직 직원</b>의 반복 설명으로 이어집니다."],
                   ["btu-conveyor", "규격 · 조달 절차", "공항 장비는 <b>인증·보안·현지 유지보수</b> 조건을 먼저 통과해야 합니다."]]},
        {"type": "demo", "img": "btu-terminal", "src": USRC, "k": "Passenger Flow", "title": "카운터 전에 한 번,<br><em>규정 초과를 미리.</em>",
         "points": ["체크인 구역 진입 전 <b>무게와 3D 부피</b>를 동시에 측정", "항공사·운임 규정에 따라 <b>초과 여부와 조치</b>를 안내",
                    "일본어·영어·중국어·한국어 등 <b>다국어 화면</b> (구성 협의)", "측정 데이터는 CMS로 모아 <b>혼잡 시간대 분석</b>"],
         "note": "화면은 제안용 예시입니다. 항공사 규정 연동 범위와 언어 구성은 공항·항공사 협의로 정합니다.",
         "phones": [{"tone": "guide", "app": "Smart BTU · Terminal 1", "head": "手荷物チェック · Bag Check", "body": [
             {"t": "item", "tm": "STEP 1", "b": "手荷物を置いてください", "s": "Place your bag on the platform", "st": "ok", "lab": "✓"},
             {"t": "item", "tm": "STEP 2", "b": "航空会社を選択", "s": "Select your airline", "st": "ok", "lab": "✓"},
             {"t": "ring", "v": "24.8", "b": "kg · 23kg 초과", "s": "3D 부피 측정 완료"},
             {"t": "alert", "red": True, "b": "⚠ 重量超過 · Overweight", "s": "1.8kg 초과 · 재포장 구역 또는 카운터 안내"},
             {"t": "btns", "items": ["再測定", "案内を見る"]}]}]},
        {"type": "eco", "k": "Solution", "title": "측정 장비, 운영 대시보드, <em>현지 서비스 체계.</em>",
         "nodes": [{"c": "trip", "img": "cam", "who": "여객 · 체크인 구역", "h": "3D Camera Volume Type", "p": "최대 200kg, 43인치 화면, 바닥 매립형 계량부. 체크인 구역 진입 전 사전 계측.", "f": ["무게·3D 부피", "규정 판정", "다국어"]},
                   {"c": "guide", "img": "cms", "who": "여객운영", "h": "CMS Dashboard", "p": "장비 가동, 시간대별 이용, 초과 비율을 보고 안내 콘텐츠를 운영합니다.", "f": ["가동 모니터링", "혼잡 분석", "콘텐츠"]},
                   {"c": "ent", "img": "btu-walk", "who": "조달 · 시설", "h": "현지 검교정 · MRO", "p": "일본 내 검교정·유지보수 파트너와 SLA를 갖춰 공항 운영 기준을 맞춥니다.", "f": ["현지 파트너", "검교정", "SLA"]}],
         "base": [["tag", "KOTRA 연계", "KOTRA 소개로 공항 운영사 여객·조달 조직과 첫 접점 (제안)"],
                  ["tr", "일문 패키지", "일문 제품 자료·인증 문서·레퍼런스 자료를 한 묶음으로 준비"]], "src": PSRC},
        {"type": "segments", "k": "Two Airports", "title": "두 공항, <em>다른 출발점.</em>",
         "items": [{"c": "cn", "img": "btu-jpsign", "tag": "Narita International Airport", "stats": [["후보", "영업 상태"], ["여객 운영", "조직 가설"]],
                    "h": "국제선 체크인 전 사전 계측", "pain": ["국제선 체크인 카운터 앞 <b>재포장·초과 수하물</b> 지연", "출국 여객 다국어 규정 안내",
                                                   "터미널별 설치 위치·동선 검토 필요"], "fix": "→ 체크인 구역 진입부 2대 실증 + CMS 혼잡 분석"},
                   {"c": "edu", "img": "btu-terminal", "tag": "Kansai Airports", "stats": [["후보", "영업 상태"], ["운영 · 조달", "조직 가설"]],
                    "h": "터미널 실증", "pain": ["운영사 조달 절차와 <b>규격·인증</b> 확인", "인바운드 관광객 출국 수하물 안내",
                                         "현지 유지보수 체계 요구"], "fix": "→ 터미널 2대 실증 + 현지 MRO 파트너 지정"}],
         "note": "두 공항 모두 공식 홈페이지 외 담당자·입찰 정보는 확인되지 않았습니다. 실증 대수는 제안 가정입니다."},
        {"type": "rules", "k": "Pilot Design · 16주", "title": "인증을 건너뛰지 않고, <em>시간은 줄입니다.</em>",
         "items": [["규격 · 인증 우선", "공항 전기·전파·계량 관련 현지 인증과 보안 요건을 실증 전에 확인하며 생략하지 않습니다."],
                   ["검증된 패키지", "완제품 패키지와 인천공항 운영 자료로 반복 PoC를 줄이고, 표준 CMS를 병행 준비합니다."],
                   ["성공 기준 선합의", "체크인 재포장 건수, 카운터 대기시간, 장비 가동률을 기준선과 함께 정합니다."]],
         "road": [["1~2주", "KOTRA 소개", "여객운영·조달 조직 접점, 조달 일정·규격 확인", False],
                  ["3~6주", "요구 사양 정리", "설치 위치·인증·보안·항공사 규정 범위", False],
                  ["7~10주", "설치 · 교정", "터미널별 2대, 일문 화면, 현지 파트너", False],
                  ["11~16주", "실증 운영", "CMS 주간 리포트, 운영 부서 피드백", False],
                  ["16주 말", "결과 보고", "본사업 사양·대수·조달 일정 제안", True]],
         "imgs": ["btu-checkin", "btu-jpterminal", "btu-conveyor", "btu-jet"]},
        budget(4, "실증 4대 기준, <em>투자 규모 (가정).</em>", "나리타 2대 + 간사이 2대 실증을 가정한 규모입니다. 본사업은 실증 결과로 대수를 정합니다.",
               [["1단계 실증", "4대", "터미널별 2대 · 렌털 또는 실증 조건 협의"],
                ["2단계 본사업", "대수 협의", "실증 데이터 기반 사양·대수, 공항 조달 절차 진행"],
                ["50대 이상 (가설)", "1,800만원", "대규모 공급 시 대당 할인 가설 · 확정 아님"]],
               [["8,880만원", "4대 구매 가정 1년 차 총액"], ["880만원/년", "2년 차부터 CMS + 유지보수 (가정)"]],
               "1년 차 (4대 구매 가정)"),
        {"type": "benefit", "k": "Value", "title": "누구에게 <em>무엇이 좋아지나.</em>",
         "who": [["btu-walk", "출국 여객", ["카운터 전에 초과 여부 확인", "재포장 스트레스 감소", "다국어 셀프 안내", "초과 요금 예측 가능"]],
                 ["btu-checkin", "항공사 · 지상조업", ["카운터 재계량·재포장 감소", "규정 안내 반복 업무 감소", "피크 시간 처리량 안정", "고객 불만 감소"]],
                 ["btu-board", "공항 운영", ["체크인 대기시간 관리 지표", "시간대별 혼잡 데이터", "여객 경험 개선 사례", "단계적 확대 근거"]],
                 ["cam", "조달 · 시설", ["인천공항 운영 레퍼런스", "현지 MRO·SLA 체계", "실증 후 사양 확정", "표준 CMS 운영"]]],
         "kpi": [["", "재포장 건수", "카운터 기록 실증 전후 비교"], ["", "대기시간", "피크 시간대 측정"],
                 ["", "이용률", "CMS 자동 집계"], ["", "가동률", "CMS 장비 상태 로그"]],
         "note": "효과는 실증에서 측정할 가설이며 현재 일본 공항 성과나 계약 실적이 아닙니다. 인천공항 이용률은 회사 발표 기준입니다."},
        {"type": "close", "img": "btu-sunset", "src": USRC, "k": "Next Step", "title": "나리타 · 간사이 공항께 <em>제안드립니다.</em>",
         "ask": ["KOTRA 소개로 여객운영·조달 조직 첫 미팅", "조달 일정·규격·인증 요건 확인", "터미널별 2대 실증 범위와 성공 기준 합의",
                 "현지 검교정·유지보수 파트너 확정"],
         "close": "카운터에 닿기 전에,<br><em>수하물은 이미 준비되도록.</em>",
         "contact": "제안 초안 · KeepSignal (keep121.co.kr/signal) · 공개자료 기반 · 구매 의사·계약 미확인"},
    ],
}


L = lambda h, t: f'<a href="{h}" style="color:inherit;text-decoration:underline;text-underline-offset:4px">{t}</a>'
HYUNDAI = {
    "id": "thehyundai-seoul", "field": True,
    "title": "Smart BTU 현장 사례 · 더현대 서울 — 공항 밖 영업 접점 확대",
    "desc": "더현대 서울 Tourist Desk 앞 Smart BTU 설치 제보를 바탕으로 관광객·호텔·체인·유통으로 영업 접점을 넓히는 10장 슬라이드 사례.",
    "footer": "Smart BTU 현장 사례 · 더현대 서울 · 사용자 제공 현장 정보(독립 검증 전) · 공개자료 기반",
    "slides": [
        {"type": "cover", "img": "f-hall", "src": FSRC, "k": "Field Reference · 2026.12.10 · 제보 사진 기반", "brands": BRANDS,
         "title": "공항 밖에서 시작되는<br><em>수하물 확인 서비스.</em>",
         "sub": "더현대 서울 1층 Tourist Desk 앞 Smart BTU 설치 사례로 본 관광객·호텔·유통 영업 접점 확대 전략",
         "meta": [["현장", "여의도 더현대 서울 1층 Tourist Desk"], ["정보 출처", "2026-12-10 사용자 제공 현장 사진"], ["검증 상태", "설치 성과·이용률 미확인"]]},
        {"type": "glance", "img": "f-measure", "src": FSRC, "k": "Field Reference", "title": "공항에서 쓰던 장비가<br><em>쇼핑 동선 위에 섰습니다.</em>",
         "lead": "2026년 12월 10일 여의도 더현대 서울 1층 Tourist Desk 앞에 CAS Smart BTU가 설치되었다는 사용자 제공 현장 정보입니다. 인천공항 운영 장비가 공항 밖 관광객 접점으로 나온 첫 국내 사례로 봅니다.",
         "stats": [["244", "대", "인천공항 운영 장비"], ["약 20", "%", "최근 3년 출발여객 이용률 · 회사 발표"],
                   ["1", "층", "더현대 서울 Tourist Desk 앞 (제보)"], ["4", "개 링", "관광객·호텔·체인·유통 확장"]],
         "days": [["2026.04", "홍콩 대형 측정 시스템 설치 (보도)"], ["2026.12.08", "리야드 추가 설치 · 베트남 협의 (보도)"],
                  ["2026.12.10", "더현대 서울 Tourist Desk 설치 (제보)"], ["2027 Q1", "인접 호텔 실증 (제안)"]],
         "note": "현장 사진은 사용자 제공 자료이며 독립 검증 전입니다. 설치 성과나 이용률은 아직 확인되지 않았습니다."},
        {"type": "problems", "k": "What We Saw", "title": "사진으로 확인된 <em>네 가지 구성.</em>",
         "lead": "2026년 12월 10일 사용자 제공 현장 사진에서 확인한 구성입니다. 화면은 한국어·English·中文·日本語 선택과 무게·크기(3면 합) 결과를 보여 줍니다.",
         "items": [["f-btu", "터치스크린", "‘스마트 수하물 저울’ 안내와 측정 결과를 보여 주는 <b>세로형 터치스크린</b>."],
                   ["f-measure", "계량 플랫폼", "가방을 올려 <b>무게</b>를 재는 바닥 플랫폼과 손잡이 가드."],
                   ["f-top", "상부 측정 구조", "CAS 로고가 있는 상부 암에서 가방의 <b>크기</b>를 측정."],
                   ["f-screen", "수하물 측정 화면", "예: 백팩 <b>3.0kg · 94cm</b>, ‘수하물 적합여부 확인하기’ 버튼."]]},
        {"type": "eco", "k": "Touchpoint Map", "title": "쇼핑 → 측정 → 호텔, <em>새 영업 동선.</em>",
         "nodes": [{"c": "trip", "img": "btu-packing", "who": "관광객", "h": "쇼핑 후 확인", "p": "쇼핑 후 공항 출발 전 수하물 무게와 크기를 확인하는 서비스.", "f": ["무게·크기", "규정 안내", "다국어"]},
                   {"c": "guide", "img": "f-desk", "who": "더현대 서울 · Tourist Desk", "h": "현장 시연 거점", "p": "도보권 호텔 담당자에게 실제 장비를 보여 주는 국내 영업 출발점.", "f": ["현장 시연", "레퍼런스", "사진 권한 확인"]},
                   {"c": "ent", "img": "btu-lobby", "who": "호텔 · 체인 · 유통", "h": "확장 대상", "p": "인접 호텔, 호텔 체인, 백화점·면세점·관광안내소·보관·배송 사업자.", "f": ["인접 호텔", "체인", "유통·관광"]}],
         "base": [["tag", "현장", "Tourist Desk 안에 수하물 보관·배송 안내판 (사진상) → 보관·배송 사업자와 연계 여지"], ["tr", "주의", "후보는 구매 의사나 계약이 확인된 고객이 아님"]], "src": PSRC},
        {"type": "benefit", "k": "Expansion Rings", "title": "현장 한 곳에서 <em>네 개의 링으로.</em>",
         "who": [["btu-suitcase", "① 관광객 편의", ["쇼핑 후 공항 출발 전 확인", "무게·크기 동시 측정", "다국어 셀프 안내", "재포장 시간 절약"]],
                 ["btu-reception", "② 호텔 확장", ["페어몬트 앰배서더 서울", "콘래드 서울", "컨시어지·객실 운영·구매", "현장 방문 및 실증 제안"]],
                 ["btu-desk", "③ 체인 확대", ["롯데호텔·L7·롯데시티호텔", "신라스테이", "앰배서더 호텔 그룹", "외국인 이용률·문의량 확인"]],
                 ["btu-river", "④ 유통·관광 확장", ["백화점·면세점", "복합쇼핑몰·관광안내소", "수하물 보관·배송 사업자", "신규 탐색 대상"]]],
         "kpi": [["", "이용 건수", "현장 운영사 협조 시 확인"], ["", "설치 공간", "동선·전원·네트워크"], ["", "문의량", "호텔 수하물 문의 빈도"], ["", "유지보수", "점검·검교정 조건"]],
         "note": "확인 항목은 영업 검증 질문이며 현재 성과가 아닙니다. 체인 후보는 외국인 이용률, 수하물 문의량, 설치 공간, 전원과 유지보수 조건을 확인합니다."},
        {"type": "cases", "k": "Priority Accounts", "title": "도보권 호텔부터, <em>체인으로.</em>",
         "items": [["btu-lobby", "인접 우선", "페어몬트 앰배서더 서울", "객실운영·컨시어지 (가설)", "더현대 현장 시연 → 30분 미팅 · " + L("/signal/cases/smart-btu/fairmont-seoul.html", "10장 제안서")],
                   ["btu-reception", "인접 우선", "콘래드 서울", "프런트·구매 (가설)", "수하물 문의 빈도 확인 → 로비 실측 · " + L("https://www.hilton.com/", "hilton.com")],
                   ["btu-lounge", "체인", "롯데호텔·L7·롯데시티", "본사 운영·구매 (가설)", "외국인 다빈도 2개 지점 선정 → 체인 제안 · " + L("https://www.lottehotel.com/", "lottehotel.com")],
                   ["btu-room", "체인", "신라스테이", "본사 운영 (가설)", "명동·공항 인접 지점 후보 확인 · " + L("https://www.shillastay.com/", "shillastay.com")],
                   ["btu-desk", "체인", "앰배서더 호텔 그룹", "본사 운영·구매 (가설)", "호텔별 운영사와 구매 권한 확인 · " + L("https://www.ambatel.com/", "ambatel.com")]],
         "gap": {"b": "주의", "t": "후보는 구매 의사나 계약이 확인된 고객이 아닙니다. 공식 홈페이지는 접촉 경로 탐색 출발점이며 실제 담당자 정보는 확인되지 않았습니다."}},
        {"type": "scenario", "k": "Tourist Journey", "title": "쇼핑에서 출국까지, <em>세 번의 확인 지점.</em>",
         "steps": [{"img": "f-hall", "when": "D-1 · 오후", "h": "여의도 쇼핑", "p": "더현대 서울에서 쇼핑 후 Tourist Desk 앞에서 무게·크기 확인.", "apps": [["trip", "Smart BTU"]]},
                   {"img": "btu-room", "when": "D-1 · 밤", "h": "호텔 재포장", "p": "초과가 걱정되면 객실에서 미리 재포장. 호텔 로비 장비로 재확인 (제안).", "apps": [["guide", "Hotel Stand"]]},
                   {"img": "btu-lobby", "when": "D-day · 아침", "h": "체크아웃 전 확인", "p": "로비에서 30초 확인 후 출발. 필요할 때만 컨시어지 응대.", "apps": [["guide", "Hotel Stand"]]},
                   {"img": "btu-checkin", "when": "D-day · 공항", "h": "체크인", "p": "공항 Smart BTU 또는 카운터에서 최종 확인. 재포장 없이 통과.", "apps": [["ent", "공항"]]}]},
        {"type": "rules", "k": "First 30 Days", "title": "현장을 근거로 <em>30일 안에 첫 미팅.</em>",
         "items": [["사진 공개 권한", "더현대 현장 사진의 공개·제안서 사용 권한을 먼저 확인합니다."],
                   ["시연 가능 시간", "Tourist Desk 운영 시간과 방문 시연 가능 시간을 확인합니다."],
                   ["성과 미검증 명시", "이용률·성과가 확인되기 전까지 모든 자료에 '제보 기반·미검증'을 표기합니다."]],
         "road": [["D1–2", "영업 준비", "견적·인증·설치조건, 사진 권한", False], ["D3–5", "접점 발굴", "호텔 운영·구매 담당 연결", False],
                  ["D6–10", "미팅·시연", "15~30분 현장 시연", False], ["D11–15", "현장 조사", "위치·안전 동선 실측", False],
                  ["D16–20", "제안·견적", "렌털·CMS·유지보수 옵션", False], ["D21–30", "후속 및 전환", "실증 합의·결정일", True]]},
        {"type": "story", "k": "Links", "title": "관련 자료와 <em>바로 가기.</em>",
         "lead": "사례 상세, 고객별 제안서, 제품과 보도 출처로 이동합니다.",
         "beats": [["사례", L("/signal/cases/smart-btu/#field", "Smart BTU 사례 · 더현대 현장 섹션")],
                   ["제안서", L("/signal/cases/smart-btu/fairmont-seoul.html", "페어몬트 서울 10장 제안서") + " · " + L("/signal/cases/smart-btu/narita-kansai.html", "나리타·간사이 제안서")],
                   ["제품", L("https://smartbtu.ai/", "Smart BTU 공식") + " · " + L("https://blustone.co.kr/", "블루스톤디엑스티")],
                   ["보도", L("https://www.hankyung.com/article/202612074059O", "한국경제 12.08") + " · " + L("https://www2.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=02027046645676552", "이데일리 12.08")],
                   ["현장", L("https://www.thehyundai.com/", "더현대 (현대백화점)") + " · 현장 정보는 사용자 제보"]],
         "imgs": ["f-measure", "f-desk", "f-btu", "f-hall", "btu-lobby", "btu-checkin"]},
        {"type": "close", "img": "f-hall", "src": FSRC, "k": "Next Step", "title": "더현대 현장을 <em>첫 영업 무대로.</em>",
         "ask": ["현장 사진 공개 권한과 시연 가능 시간 확인", "페어몬트·콘래드 담당 조직과 30분 미팅", "체인 2곳 외국인 다빈도 지점 후보 선정", "30일 실행 캘린더 착수 · 결과로 실증 결정"],
         "close": "공항 밖 첫 접점을,<br><em>호텔과 유통으로.</em>",
         "contact": "KeepSignal 사례 · keep121.co.kr/signal/cases/smart-btu · 제보 기반 · 구매 의사·계약 미확인"},
    ],
}

ENGINE_PATCHES = [  # applied in order to the pristine engine scripts/wyd-slides.base.js
    # budget labels come from data when given (translated decks)
    ("<th>항목</th><th>금액(만원)</th><th>산출 근거</th>", "${(s.heads || ['항목', '금액(만원)', '산출 근거']).map(h => `<th>${E(h)}</th>`).join('')}"),
    ("<th>합계 (1년 차 시범)</th>", "<th>${E(s.totLabel || '합계 (1년 차 시범)')}</th>"),
    ("<h3 class=\"bh\">재원 조합</h3>", "<h3 class=\"bh\">${E(s.fundsH || '재원 조합')}</h3>"),
    # a slide without an image gets a navy gradient
    ("const bg = k => `style=\"background-image:url('${img(k)}')",
     "const bg = k => !k ? 'style=\"background-image:linear-gradient(135deg,#1B2550,#3B4F9E)\"' : `style=\"background-image:url('${img(k)}')"),
    # [data-base] makes the default menu absolute; [data-langs] picks the language (?lang=) and its JSON + menu
    ("top.innerHTML = `<a class=\"dk-brand\" href=\"index.html\"",
     "const B = stage.dataset.base || '';\n"
     "  const LANGS = stage.dataset.langs ? JSON.parse(stage.dataset.langs) : null;\n"
     "  const qLang = new URLSearchParams(location.search).get('lang');\n"
     "  const LANG = LANGS ? (LANGS[qLang] ? qLang : Object.keys(LANGS)[0]) : null;\n"
     "  if (LANG) document.documentElement.lang = LANG;\n"
     "  top.innerHTML = `<a class=\"dk-brand\" href=\"${B}index.html\""),
    ("<a href=\"index.html\">홈</a><a href=\"proposals.html\">맞춤 제안</a><a href=\"company.html#contact\">문의</a>",
     "<a href=\"${B}index.html\">홈</a><a href=\"${B}proposals.html\">맞춤 제안</a><a href=\"${B}company.html#contact\">문의</a>"),
    # KeepSignal-style menu + language toggle, drawn before the JSON loads (no Keep121 flash)
    ("  document.body.prepend(top);\n",
     "  const menuHTML = m => `<a class=\"dk-brand\" href=\"${E(m.brand[1])}\" aria-label=\"${E(m.brand[0])}\"><svg aria-hidden=\"true\"><use href=\"/assets/brand/keep-family.svg#Signal-mark\"/></svg><b>${E(m.brand[0])}</b></a><nav aria-label=\"menu\">${m.links.map(([t, h]) => `<a href=\"${E(h)}\">${E(t)}</a>`).join('')}</nav>`;\n"
     "  const langHTML = () => LANGS ? `<span class=\"dk-lang\" role=\"group\" aria-label=\"Language\">${Object.entries(LANGS).map(([k, v]) => `<a href=\"?lang=${k}\" data-l=\"${k}\"${k === LANG ? ' aria-current=\"true\"' : ''}>${E(v[0])}</a>`).join('')}</span>` : '';\n"
     "  const setMenu = m => { top.innerHTML = menuHTML(m) + langHTML(); };\n"
     "  if (LANGS && LANGS[LANG][2]) setMenu(LANGS[LANG][2]); else if (stage.dataset.menu) try { setMenu(JSON.parse(stage.dataset.menu)); } catch (_) {}\n"
     "  top.addEventListener('click', e => { const a = e.target.closest('.dk-lang a'); if (a) { e.preventDefault(); location.href = '?lang=' + a.dataset.l + location.hash; } });\n"
     "  document.body.prepend(top);\n"),
    ("fetch(stage.dataset.src || 'data/wyd2027.json'",
     "fetch((LANGS && LANGS[LANG][1]) || stage.dataset.src || 'data/wyd2027.json'"),
    ("    I = d.img;\n",
     "    I = d.img;\n"
     "    if (d.menu) setMenu(d.menu);\n"
     "    if (d.ui) { const p = document.querySelector('[data-print]'), bk = document.querySelector('.ui [data-back]'); if (p) p.textContent = d.ui.print; if (bk) bk.textContent = d.ui.back; }\n"),
]


def patch_engine():
    s = (ROOT / 'scripts' / 'wyd-slides.base.js').read_text()
    for a, b in ENGINE_PATCHES:
        assert s.count(a) == 1, a
        s = s.replace(a, b)
    (ROOT / 'scripts' / 'wyd-slides.js').write_text(s)
    (ROOT / 'assets' / 'js' / 'wyd-slides.js').write_text(s)


# ---------------- languages ----------------
I18N = ROOT / 'scripts' / 'cases_i18n'
LANG_NAMES = {"ko": "한국어", "en": "English", "ja": "日本語"}
DECK_LANGS = {"thehyundai-seoul": ["ko", "en"], "fairmont-seoul": ["ko", "en"], "narita-kansai": ["ko", "ja"]}
MENUS = {"ko": MENU,
         "en": {"brand": ["KeepSignal", "/signal/"], "links": [["Home", "/signal/"], ["Cases", "/signal/cases/"],
                                                             ["Proposals", "/signal/cases/smart-btu/#proposal"], ["Contact", "/signal/#pricing"]]},
         "ja": {"brand": ["KeepSignal", "/signal/"], "links": [["ホーム", "/signal/"], ["事例", "/signal/cases/"],
                                                             ["ご提案", "/signal/cases/smart-btu/#proposal"], ["お問い合わせ", "/signal/#pricing"]]}}
UI = {"ko": {"print": "PDF 저장", "back": "사례로 돌아가기"}, "en": {"print": "Save PDF", "back": "Back to the case"},
      "ja": {"print": "PDF保存", "back": "事例に戻る"}}
CODES = {'tag', 'tr', 'trip', 'guide', 'ent', 'cn', 'edu', 'ok', 'now', 'nx', 'no', 'g', 'r', 'y',
         'item', 'alert', 'btns', 'lang', 'me', 'you', 'mic', 'ring', 'map', 'sos', 'txt'}  # CSS class tokens in slide data
KEEP = re.compile(r'^(https?://|/|[\d\s.,~:%\-–+/·×]*$)')


def translate(deck, lang):
    """Swap every Korean string for its scripts/cases_i18n/*.<lang>.json entry; fail on anything missing."""
    tr = {}
    for f in sorted(I18N.glob(f'*.{lang}.json')):
        tr.update(json.loads(f.read_text()))
    missing = []

    def walk(x, key=None):
        if isinstance(x, str):
            if key in ('img', 'type', 'c', 'tone', 'st') or x in IMG or x in CODES or KEEP.match(x):
                return x
            if x in tr:
                return tr[x]
            missing.append(x)
            return x
        if isinstance(x, list):
            y = [walk(v, key) for v in x]
            if lang == 'en' and len(y) == 3 and y[0] == '103' and y[1] == 'bn':
                y[0] = '10.3'  # 103억 명 → 10.3 bn
            return y
        if isinstance(x, dict):
            return {k: (v if k in ('img', 'menu', 'ui') else walk(v, k)) for k, v in x.items()}
        return x
    out = walk(deck)
    assert not missing, (lang, missing[:5])
    out['menu'], out['ui'] = MENUS[lang], UI[lang]
    return out


def page(d):
    e = html.escape
    langs = {l: [LANG_NAMES[l], f"/signal/cases/smart-btu/decks/{d['id']}" + ('' if l == 'ko' else '.' + l) + f'.json?v={VER}', MENUS[l]] for l in DECK_LANGS[d['id']]}
    return f'''<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(d["title"])}</title>
  <meta name="description" content="{e(d["desc"])}">
  <meta property="og:title" content="{e(d["title"])}">
  <meta property="og:description" content="{e(d["desc"])}">
  <meta property="og:url" content="https://keep121.co.kr/signal/cases/smart-btu/{d["id"]}.html">
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#23306B">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="/assets/css/wyd-slides.css?v={VER}">
  <style>
    html:not(.m) .flow{{grid-template-columns:repeat(4,1fr)}}
    .im[style*="linear-gradient"]{{flex:none!important;height:96px!important;min-height:0!important;position:relative}}
    .im[style*="linear-gradient"]::after{{content:"";position:absolute;right:18px;bottom:16px;width:56px;height:56px;border:3px solid rgba(242,165,65,.7);border-radius:14px;transform:rotate(-8deg)}}
    .ph[style*="linear-gradient"]{{display:none}}
    .dk-lang{{display:flex;gap:2px;margin-left:6px;padding-left:8px;border-left:1px solid rgba(255,255,255,.2)}}
    .dk-lang a{{padding:6px 10px;border-radius:9px;opacity:.75;font-weight:700}}
    .dk-lang a[aria-current]{{background:#F2A541;color:#14213D!important;opacity:1}}
    .m .dk-top{{gap:4px}}.m .dk-top nav{{flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}}.m .dk-top nav a{{padding:6px 6px;white-space:nowrap}}
    @media(max-width:899px){{.dk-lang{{margin-left:2px;padding-left:4px}}.dk-lang a{{font-size:0;padding:6px 7px}}.dk-lang a::after{{content:attr(data-l);font-size:12px;text-transform:uppercase}}}}
    html:not(.m) .g4 .im[style*="linear-gradient"],html:not(.m) .ben .im[style*="linear-gradient"]{{flex:1!important;height:auto!important}}
    .card:has(.im[style*="linear-gradient"]) .tx{{flex:1}}
    .card:has(.im[style*="linear-gradient"]) .tx h3{{font-size:28px!important}}
    .card:has(.im[style*="linear-gradient"]) .tx p{{font-size:21px!important;line-height:1.6!important}}
    .step:has(.im[style*="linear-gradient"]) .tx p{{font-size:19px!important;line-height:1.6!important}}
  </style>
</head>
<body>
<!-- 본문은 decks/{d["id"]}.json → /assets/js/wyd-slides.js 가 그린다. 원본 생성: scripts/build_cases_decks.py -->
<div class="deck"><div class="stage" data-deck data-base="/" data-langs='{html.escape(json.dumps(langs, ensure_ascii=False), quote=True)}' data-src="/signal/cases/smart-btu/decks/{d["id"]}.json?v={VER}"></div></div>
<div class="ui"><button data-prev aria-label="이전">←</button><span class="cnt">1 / 1</span><button data-next aria-label="다음">→</button><div class="bar"><i></i></div><button data-print>PDF 저장</button><a data-back href="/signal/cases/smart-btu/{'#field' if d.get('field') else '#proposal'}">사례로 돌아가기</a></div>
<script src="/assets/js/wyd-slides.js?v={VER}"></script>
</body>
</html>
'''


def main():
    patch_engine()
    (CASE / 'decks').mkdir(exist_ok=True)
    data_p = CASE / 'data.json'
    data = json.loads(data_p.read_text())
    for d in (FAIRMONT, NARITA, HYUNDAI):
        assert len(d['slides']) == 10, d['id']
        deck = {"updated": "2026-12-10", "footer": d['footer'], "img": IMG, "menu": MENU, "ui": UI["ko"], "slides": d['slides'], "refs": REFS}
        (CASE / 'decks' / f"{d['id']}.json").write_text(json.dumps(deck, ensure_ascii=False, indent=1) + '\n')
        for lang in DECK_LANGS[d['id']][1:]:
            (CASE / 'decks' / f"{d['id']}.{lang}.json").write_text(json.dumps(translate(deck, lang), ensure_ascii=False, indent=1) + '\n')
        (CASE / f"{d['id']}.html").write_text(page(d))
        link = {"href": f"/signal/cases/smart-btu/{d['id']}.html", "title": d['title'], "slides": 10}
        if d.get('field'):
            data['field']['deck'] = link
        else:
            next(a for a in data['accounts'] if a['name'] == d['account'])['deck'] = link
    data_p.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
    print('decks', VER)


if __name__ == '__main__':
    main()
