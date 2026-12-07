"""모두의 창업 페이지를 1라운드 제출 이후 상태로 갱신한다 (2026-12-08). 다시 돌려도 안전.

    python scripts/modoo_round1_wrapup.py

- data/modoo.json              제출 현황(submit) · MVP 개발 산출물(mvp) · 관련 사이트 확장(expansion),
                               지금 할 일 · 일정 · 멘토링 2회차 · 작성 단계 · 진행 로그
- content/pages/modoo.html     머리말 · 상단 안내 · 목차 · 새 섹션 3개(#submit #mvp #expansion) · 사업계획서 섹션 머리
- assets/js/modoo.js           submit · mvp · expansion 렌더러 (scripts/modoo_wrapup.js 조각)
- assets/css/style.css         scripts/modoo_wrapup.css 덧붙임
- data/site.json, modoo.html   캐시 버전 갱신
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
rd = lambda p: (ROOT / p).read_text(encoding="utf-8")  # noqa: E731
wr = lambda p, s: (ROOT / p).write_text(s, encoding="utf-8")  # noqa: E731
VER = "202612080700"
UPDATED = "2026-12-08"

# ---------------------------------------------------------------- 1) 데이터
m = json.loads(rd("data/modoo.json"))
m["updated"] = UPDATED

m["submit"] = {
    "facts": [["12/1", "사업계획서 · 활동보고서 제출"], ["8+3", "본문 8쪽 이내 · 붙임 3쪽"], ["3회", "책임멘토링 완료 (필수 2회 + 선택 1회)"], ["12/2~10", "2라운드 진출 평가"]],
    "versions": [
        {"v": "v2.0", "date": "10/29", "title": "PSST 28쪽", "text": "합격 사업계획서 구조를 분석한 PSST 작성 프롬프트로 v1.1을 다시 짜고, 멘토링 1회차에서 함께 검토."},
        {"v": "v2.1", "date": "11/12", "title": "시장 규모 · 손익", "text": "멘토 피드백대로 SOM을 3년 3%·5년 5% 기준으로 재산정하고 TAM·SAM·손익표를 사이트 데이터와 일치시킴."},
        {"v": "v3.0", "date": "11/24", "title": "고객 · 멘토링 2회차 · 하드웨어 자문", "text": "고객 인터뷰와 멘토링 2회차를 반영해 첫 고객을 교회·아카데미로 바꾸고, 참가자 설치 없는 4단계 구조와 매출 두 시나리오(목표 24억·보수 15억 원)를 넣음."},
        {"v": "v3.1", "date": "11/27", "title": "솔루션 이원화 · 시뮬레이션 검증", "text": "국내는 카톡 링크+번호 QR+갤럭시 태그 명찰, 해외는 샤오미 태그, 사물은 BLE 태그로 이원화. 단체·장소 4개 장면 시뮬레이션과 MVP v2 설계를 근거로 넣음."},
        {"v": "1R 양식", "date": "11/28", "title": "새 양식 Q1~Q4 재작성", "text": "운영기관 양식 순서(표지·과제명·Q1~Q4)에 맞춰 개조식으로 다시 쓰고, 문제→해결·대체재 비교·인솔자 흐름·로드맵 등 도식 15종을 새로 그림."},
        {"v": "최종", "date": "11/29", "title": "본문 8쪽 · 붙임 3쪽", "text": "A4·맑은 고딕 12pt·줄간격 160% 기준으로 본문 7쪽, 붙임 3쪽(MVP 화면·태그 실측·이원화·데이터 흐름·시뮬레이션·수익모델)으로 맞춤.", "done": True},
    ],
    "note": "제출본은 Word 파일 기준으로 쪽수를 확인했습니다. 본문에 들어간 숫자는 기존 사업계획서와 MVP 설명서에 있는 값만 썼고, 시뮬레이션 수치는 가정값에 따라 달라지는 방향성 지표입니다.",
}

m["now"] = [
    {"title": "2라운드 진출 평가 · 12/2~12/10", "facts": [["상태", "평가 진행 중"], ["선정", "전국 1,000명"]],
     "text": "제출한 사업계획서·활동보고서와 멘토 일지·관찰보고서로 평가합니다. 결과가 나오면 이 페이지에 바로 반영합니다."},
    {"title": "실기기 시험 · 12월", "facts": [["대상", "갤럭시 · 아이폰 · 태그 A/B"], ["근거", "MVP 반대 검토 조건"]],
     "text": "카톡 안에서 연 링크로 위치 권한이 제대로 동작하는지, 갤럭시 SmartTag3와 샤오미 태그가 현장에서 어디까지 쓸모 있는지 직접 잽니다."},
    {"title": "파일럿 준비 · 교회·아카데미", "facts": [["1순위 고객", "교회·아카데미"], ["시점", "2027년 2분기"]],
     "text": "무료 파일럿 후 구매를 약속한 아카데미와 점호 시간, 출발 보류 횟수, 미확인 상태 출발 0건을 지표로 실증합니다."},
    {"title": "위치정보 법무 검토", "facts": [["확인", "위치기반서비스사업 신고 해당 여부"], ["그 전까지", "동의한 성인 모의 점호만"]],
     "text": "14세 미만 보호자 동의 경로와 약관·위치정보 동의 분리 화면도 함께 정리합니다."},
]

for r in m["schedule"]:
    if r["when"].startswith("12/1("):
        r.update(status="done", label="제출 완료", task="창업활동보고서(증빙 포함) + 사업계획서(본문 8쪽 · 붙임 3쪽) 제출")
    elif r["when"].startswith("12/2~"):
        r.update(status="due", label="평가 진행 중", key=True)
    elif r["when"].startswith("10/20~11/30"):
        r.update(status="done", label="3회 완료")
if not any(r["when"].startswith("12월 실기기") for r in m["schedule"]):
    m["schedule"].append({"when": "12월 실기기 시험", "task": "카톡 링크 위치 권한 · 태그 A/B 실측", "note": "갤럭시 · 아이폰, 2라운드 준비", "status": "plan"})

mt = m["mentoring"][1]
mt["date"] = "11/7"
mt["result"] = "첫 고객을 여행사에서 교회·아카데미로 바꿈. 멘토 의견: 여행업은 안전에 추가 비용을 내기 어렵다. 매출은 목표·보수 두 시나리오로 제시."
m3 = m["mentoring"][2]
m3["date"] = "11/28"
m3["result"] = "1→2라운드 변경(종교단체 우선·여행사 3순위, 사물(짐) 트래킹 추가, GPS 트래커 제외, 카톡 링크+BLE 명찰 이원화)은 방향이 좋다는 평가. 과제: 텍스트를 도식화하고 PoC 협력기관(아카데미·중학교·제주관광공사)과 2027년 2분기 파일럿 일정을 증빙으로 제시, 파일럿 고객군 인터뷰 추가, 진입장벽·카피 방지·기술 차별성 정리."
for s in m["planSteps"]:
    s["status"] = "done"

m["mvp"] = {
    "docs": [
        {"k": "PRD", "title": "제품 요구사항", "icon": "i-file", "items": [
            "문제: 미확인자를 남긴 채 출발하는 사고. 인솔자 한 명이 수십 명을 손으로 셉니다.",
            "고객 순서: 교회·아카데미 → 학교 → 여행사",
            "원칙: 사람 확인(직접 점호)과 위치(참고 신호)를 나눕니다. 미확인이 1명이라도 있으면 출발을 보류합니다.",
            "참가자 앱 설치 없음. 카톡 링크와 번호 QR 명찰로 참여합니다.",
            "범위 밖: 상시 위치 추적·지도, 참가자 좌표 저장, 태그 자동 연동 주장"],
         "src": "Guide v3 설계(11/11) · MVP v2 설명서(11/26)"},
        {"k": "기능명세서", "title": "기능과 우선순위", "icon": "i-check", "items": [
            "P0 행사·명단, 회차별 직접 점호(확인·연락·예외·확인 취소 사유), 대응 기록, 종료·CSV 내보내기",
            "P0 출발 보류: 미확인·미해결이 있으면 서버가 출발 완료를 거부하고, 예외는 사유를 남깁니다.",
            "P0+ 집합 전 위치 확인: 10분 전·5분 전·집합 시각에 1회씩, 휴대폰이 등급(안/근처/밖/모름)만 보냄",
            "개인정보: 출발과 함께 등급 파기, 철회하면 즉시 삭제, 참가자 좌표는 서버에 오지 않음",
            "P1 알림톡 재알림·보호자 알림, 명단 엑셀 업로드, 오프라인 점호 · P2 단말 공식 연동(승인 조건부)"],
         "src": "데이터 계약: 점호 확인 · 대응 · 장비 배정 · 위치 관측"},
        {"k": "유저플로우", "title": "인솔자와 참가자 흐름", "icon": "i-route", "items": [
            "인솔자 6단계와 참가자 4단계를 아래 흐름도로 정리했습니다.",
            "출발 판단은 언제나 인솔자의 확인입니다. 위치가 '반경 안'이어도 확인으로 바뀌지 않습니다.",
            "참가자는 집합 10분 전 알림을 보고 한 번 눌러 보내면 끝입니다. 화면이 꺼진 동안 자동 수집은 기대하지 않습니다."],
         "src": "MVP v2 실행 절차 · 활동 기반 위치동의 시뮬레이터"},
        {"k": "와이어프레임", "title": "화면 설계", "icon": "i-phone", "items": [
            "인솔자 앱: 진행 링(확인 n/12), 미확인 우선 카드 목록, 하단 고정 '출발 보류 / 출발 완료'",
            "참가자 카톡 링크: 집합 시각, 내 상태 한 줄, '그만 보내기(기록 삭제)' 한 버튼",
            "운영 화면 5탭: 오늘 · 점호 · 위치 · 대응 · 기록",
            "Keep121 브랜드 토큰(인디고·던·패스처·코랄)으로 상용 앱 수준 시안 완성 → 사업계획서 붙임 그림"],
         "src": "MVP v3 브랜드 화면(11/28)"},
    ],
    "flows": [
        ["인솔자", ["행사 만들기 · 명단 붙여넣기", "참가자 개인 링크 카톡 발송", "집결지 지정 · 점호 시작", "이름 눌러 확인 · 연락 · 예외", "미확인 0명일 때 출발 완료", "지표와 기록 · CSV"]],
        ["참가자", ["카톡 링크 열기", "활동 기간 한정 위치 동의", "집합 10분 전 알림 → 한 번 눌러 보내기", "출발하면 자동 종료 · 파기"]],
    ],
    "image": {"src": "assets/pics/modoo/mvp-v3-screens.jpg", "alt": "Keep121 Guide MVP 화면. 왼쪽은 인솔자 앱으로 확인 4/12, 미확인 8명 출발 보류 상태와 미확인자 카드가 보이고, 오른쪽은 참가자 카톡 링크 화면으로 집합 시각과 200m 밖 상태가 보입니다.",
              "caption": "MVP v3 · 인솔자 앱(왼쪽)과 참가자 카톡 링크 화면(오른쪽). 이름은 데모용 가상 인물입니다."},
    "timeline": [
        ["11/11", "Guide v3 설계", "제품 원칙, 화면 구조, 데이터 계약, P0~P2 우선순위, 시험 지표와 안전 게이트"],
        ["11/26", "위치동의 웹앱 v1", "활동 시간에만 위치 동의. 종료 후 서버가 저장을 거부하고, 철회하면 즉시 삭제"],
        ["11/26", "v2 재설계", "심사·제품·법률·기술·운영 5개 관점 검토. 지도와 좌표 저장을 빼고 점호·출발 보류 중심으로"],
        ["11/26", "앱 설치 없이 되는가", "60대 이상 앱 설치 장벽을 반영한 시뮬레이션. 늦는 사람을 미리 아는 비율: 링크 19% · 링크+태그 명찰 38% · 참가자 앱 14% (가정값)"],
        ["11/28", "v3 브랜드 디자인", "로고와 브랜드 가이드를 적용한 상용 앱 화면. 1라운드 사업계획서 붙임 그림으로 사용"],
    ],
    "next": "남은 일: 알림톡 연동, 명단 엑셀 업로드, 오프라인 점호, 14세 미만 보호자 동의 경로, 12월 실기기·태그 실측",
}

m["expansion"] = {
    "lead": "Keep121 Guide를 중심으로 같은 브랜드 체계의 자매 서비스 7개를 열었습니다. 단체 여행 고객이 개인 여행으로, 멘토링과 정보 서비스로 다시 만나는 접점을 만드는 것이 목표입니다. 서비스마다 설계서(제품 정의·기능·화면·데이터)를 먼저 쓰고 만들었습니다.",
    "sites": [
        {"name": "Keep121 Guide", "tag": "핵심 서비스", "url": "guide/", "text": "인솔자의 직접 점호, 출발 보류, 미확인자 대응, 확인 기록. 위 MVP의 공개 체험판입니다.", "spec": "설계: Guide v3 · MVP v1~v3"},
        {"name": "KeepTrip", "tag": "개인 여행", "url": "https://holyjoekang.github.io/keeptrip/", "text": "맞춤 준비, 오늘, 도착 해설, 보이스 기록, 여행 스토리 5가지 기능의 링크형 여행 가이드(PWA). 단체 고객이 다음 여행에서 다시 쓰는 재구매 접점입니다.", "spec": "설계: 기능 5종 · 화면 시안 5종 · 맞춤 제안 일정(WYD·제주·수학여행·성지순례) 탑재"},
        {"name": "KeepMentor", "tag": "멘토링", "url": "https://keepmentor.vercel.app/about", "text": "스타트업 멘토링을 진단 → 처방 → 실험 → 점검으로 구조화하고 회차별 기록을 남깁니다. 사람이 먼저 쓰고 AI는 뒤에서 보완합니다.", "spec": "설계서(11/5): 7축 진단 · 코어 12문항 · 증거등급 E0~E4 · 화면 11개 · 데이터 시트 19개 → Supabase 전환"},
        {"name": "KeepTrend", "tag": "학습", "url": "trend/", "text": "세대별 트렌드 퀴즈로 AI·문화·경제·디지털 안전을 배우고 개인별 학습 가이드를 받습니다.", "spec": "주간 읽을거리 자동 갱신"},
        {"name": "KeepNews", "tag": "데일리 브리프", "url": "news/", "text": "지난 24시간의 국내외 핵심 뉴스를 분야별로 골라 원문과 편집 해설을 연결합니다.", "spec": "매일 오전 6시 발행 목표"},
        {"name": "KeepHome", "tag": "개인 홈", "url": "home/", "text": "서재, 여행, 취미, 가족을 담는 나만의 디지털 집을 만듭니다.", "spec": "취향 맞춤 공간 설계"},
        {"name": "KeepExpert", "tag": "전문가", "url": "expert/", "text": "경력·논문·강의·실적을 보여 주는 전문가 홈페이지. 디자인 12종과 편집 체험을 제공합니다.", "spec": "디지털 이력서 기반"},
        {"name": "KeepSignal", "tag": "B2B 기회", "url": "signal/", "text": "한국·아시아 기업의 공개 투자·거점·채용·파트너십 신호를 영업 기회 점수로 연결합니다.", "spec": "무료 공개 체험판"},
    ],
    "common": [
        ["공통 CI", "Keep121 아치 마크와 Keep 워드마크를 모든 서비스에 같은 형태로 쓰고, 서비스별 내부 기호만 바꿨습니다(12/4)."],
        ["공통 UI 점검", "메뉴·글꼴·반응형 기준을 하나로 맞추고 390·768·1440px 자동 검사를 통과해야 배포합니다(12/7)."],
        ["독립 운영", "각 서비스는 따로 운영합니다. 계정이나 데이터를 서로 합치지 않습니다."],
    ],
}

new_log = [
    {"date": "2026-12-07", "kind": "확장", "title": "관련 사이트 공통 UI 적용", "text": "Keep121 본사이트와 KeepTrip·KeepMentor에 같은 글꼴, 반응형 메뉴, 화면 폭별 자동 점검을 적용."},
    {"date": "2026-12-04", "kind": "확장", "title": "Keep Family CI 통합", "text": "아치 마크·워드마크 원본을 하나로 정리하고 서비스별 내부 기호(Trip 핀, Mentor 플러스, Guide 체크 등)를 정함."},
    {"date": "2026-12-01", "kind": "제출", "title": "사업계획서 · 활동보고서 제출", "text": "사업계획서(본문 8쪽 이내 · 붙임 3쪽)와 창업활동보고서(증빙 포함)를 플랫폼에 제출. 2라운드 진출 평가(12/2~12/10) 진행 중."},
    {"date": "2026-11-28", "kind": "멘토링", "title": "멘토링 3회차 · 사업계획 고도화", "text": "변경 방향(종교단체 우선, 사물 트래킹 추가, GPS 트래커 제외, 링크+BLE 이원화)에 긍정 평가. 해외 진출은 미루고 2027년 1분기 MVP·하드웨어 연동 시험 → 2분기 파일럿(아카데미·중학교 현장학습·제주관광공사). 도식화와 PoC 증빙 보강을 최종본에 반영."},
    {"date": "2026-11-29", "kind": "사업계획서", "title": "본문 8쪽 · 붙임 3쪽 최종본", "text": "운영기관 기준(A4, 맑은 고딕 12pt, 표 10pt, 줄간격 160%, 문항별 1,000자 이상)에 맞춰 압축하고 Word 기준으로 쪽수 확인."},
    {"date": "2026-11-28", "kind": "사업계획서", "title": "1R 새 양식으로 재작성", "text": "표지·과제명·Q1~Q4 순서로 개조식 재작성, 도식 15종 새로 제작."},
    {"date": "2026-11-28", "kind": "MVP", "title": "MVP v3 브랜드 디자인", "text": "Keep121 로고·브랜드 토큰을 적용한 상용 앱 화면으로 다시 만들고 사업계획서 붙임 그림으로 넣음."},
    {"date": "2026-11-27", "kind": "사업계획서", "title": "v3.1 솔루션 이원화 · 시뮬레이션", "text": "국내 링크+갤럭시 태그, 해외 샤오미 태그, 사물 BLE 태그로 이원화하고 4개 장면 시뮬레이션 결과를 근거로 넣음."},
    {"date": "2026-11-26", "kind": "MVP", "title": "위치동의 웹앱 MVP v1 → v2", "text": "활동 기간 한정 위치 동의 MVP를 만들고, 5개 관점 검토로 점호·출발 보류 중심, 좌표 미저장 구조로 재설계."},
    {"date": "2026-11-24", "kind": "사업계획서", "title": "v3.0 종합 재작성", "text": "고객 인터뷰, 멘토링 2회차, 하드웨어 자문 재검토를 반영. 첫 고객을 교회·아카데미로 바꾸고 참가자 설치 없는 4단계 구조를 넣음."},
    {"date": "2026-11-11", "kind": "MVP", "title": "Guide v3 MVP 설계", "text": "제품 원칙, 화면 구조, 데이터 계약, P0~P2 우선순위, 시험 지표와 안전 게이트 정리."},
    {"date": "2026-11-07", "kind": "멘토링", "title": "멘토링 2회차 · BM 구체화", "text": "첫 고객을 교회·아카데미로 좁히고, 여행업은 안전에 추가 비용을 내기 어렵다는 의견을 반영하기로 함."},
    {"date": "2026-11-05", "kind": "확장", "title": "KeepMentor 설계서", "text": "멘토링 방법론(7축 진단·증거등급·실험 카드)과 앱 기능·화면·데이터 모델을 설계."},
]
have = {(r["date"], r["title"]) for r in m["log"]}
m["log"] += [r for r in new_log if (r["date"], r["title"]) not in have]
m["log"].sort(key=lambda r: r["date"], reverse=True)
wr("data/modoo.json", json.dumps(m, ensure_ascii=False, indent=1) + "\n")
print("  data/modoo.json")

# ---------------------------------------------------------------- 2) 본문
P = "content/pages/modoo.html"
h = rd(P)
h = re.sub(r'^<aside class="notice"[^\n]*?</aside>',
           '<aside class="notice" style="margin:24px auto;padding:18px;max-width:1120px;position:relative;z-index:2"><span><b>진행 기록</b> · 모두의 창업 2기 참여 과정을 날짜순으로 남기는 페이지입니다. 현재 제품 방향은 참가자 설치 없는 직접 점호·출발 보류·확인 기록입니다. <a href="product.html">최신 제품 안내</a> · <a href="related.html">관련 사이트</a></span></aside>', h, count=1)
h = h.replace('<span class="eyebrow">모두의 창업 2기 · Round 1</span>', '<span class="eyebrow">모두의 창업 2기 · Round 1 → Round 2</span>')
h = re.sub(r"<h1>1라운드를 통과했습니다\.<br>12월 1일까지의 기록\.</h1>\s*<p>.*?</p>",
           "<h1>1라운드 제출을 마쳤습니다.<br>이제 2라운드를 준비합니다.</h1>\n        <p>Keep121은 모두의 창업 2기 1라운드에서 씨엔티테크와 책임멘토링, 창업활동자금, AI 솔루션 지원을 받았고 12월 1일 사업계획서와 창업활동보고서를 제출했습니다. 그동안 사업계획서를 v2.0에서 v3.1을 거쳐 새 양식 8쪽판까지 고쳤고, 참가자 설치 없는 점호 MVP를 PRD·기능명세·유저플로우·와이어프레임 순서로 설계해 만들었으며, 관련 사이트 7개로 서비스를 넓혔습니다.</p>", h, count=1, flags=re.S)
h = re.sub(r'<div class="page-facts">.*?</div>\s*</div>\s*</div>\s*</section>',
           '<div class="page-facts"><div><b>12/1</b><span>사업계획서 · 활동보고서 제출</span></div><div><b>v3.1</b><span>사업계획서 고도화 6단계</span></div><div><b>MVP</b><span>PRD → 화면 v3</span></div><div><b>7<small>개</small></b><span>관련 사이트 확장</span></div></div>\n    </div>\n  </div>\n</section>', h, count=1, flags=re.S)
if 'href="#submit"' not in h:
    h = h.replace('<a href="#now">지금 할 일</a>', '<a href="#submit">제출 현황</a>\n      <a href="#now">지금 할 일</a>\n      <a href="#mvp">MVP 개발</a>\n      <a href="#expansion">관련 사이트</a>', 1)
h = h.replace("<h2>지금 챙길 것.</h2>\n      <p>마감이 가까운 순서입니다.</p>", "<h2>2라운드를 위해 지금 챙길 것.</h2>\n      <p>평가 결과를 기다리는 동안 실증 준비를 이어 갑니다.</p>")

SUBMIT = """<!-- ============ SUBMIT ============ -->
<section class="dark" id="submit">
  <div class="wrap">
    <div class="head reveal">
      <span class="eyebrow">Submitted · 2026.12.01</span>
      <h2>사업계획서는 여섯 번 고쳐<br><span class="hl">12월 1일에 제출했습니다.</span></h2>
      <p>멘토링, 고객 인터뷰, 하드웨어 자문, MVP 시뮬레이션에서 나온 근거를 버전마다 하나씩 더했습니다.</p>
    </div>
    <div data-modoo="submit"></div>
  </div>
</section>

"""
MVP = """<!-- ============ MVP ============ -->
<section id="mvp">
  <div class="wrap">
    <div class="head reveal">
      <span class="eyebrow">MVP · PRD → Spec → Flow → Wireframe</span>
      <h2>요구사항부터 화면까지,<br><span class="hl">순서대로 설계하고 만들었습니다.</span></h2>
      <p>Keep121 Guide MVP는 제품 요구사항(PRD), 기능명세서, 유저플로우, 와이어프레임 순서로 문서를 먼저 쓰고, 여러 관점의 검토를 거쳐 세 번 고쳤습니다.</p>
    </div>
    <div data-modoo="mvp"></div>
  </div>
</section>

<!-- ============ EXPANSION ============ -->
<section class="soft" id="expansion">
  <div class="wrap">
    <div class="head reveal">
      <span class="eyebrow">Keep Family · Related Sites</span>
      <h2>관련 사이트로<br><span class="hl">서비스를 넓혔습니다.</span></h2>
      <p data-modoo="expansionLead"></p>
    </div>
    <div data-modoo="expansion"></div>
  </div>
</section>

"""
if 'id="submit"' not in h:
    h = h.replace("<!-- ============ NOW ============ -->", SUBMIT + "<!-- ============ NOW ============ -->", 1)
if 'id="mvp"' not in h:
    h = h.replace("<!-- ============ SCHEDULE ============ -->", MVP + "<!-- ============ SCHEDULE ============ -->", 1)
h = h.replace('<span class="eyebrow">Business Plan · 11.30 작성 · 12.1 13:00 제출</span>', '<span class="eyebrow">Business Plan · 12.1 제출 완료</span>')
h = h.replace('<h2>11월 말까지 사업계획서와<br><span class="hl">활동보고서를 씁니다.</span></h2>', '<h2>사업계획서와 활동보고서를<br><span class="hl">12월 1일 제출했습니다.</span></h2>')
wr(P, h)
print(f"  {P}")

# ---------------------------------------------------------------- 3) 렌더러
J = "assets/js/modoo.js"
js = rd(J)
if "submit:" not in js:
    js = js.replace("    log: m =>", rd("scripts/modoo_wrapup.js").rstrip("\n") + "\n    log: m =>", 1)
js = js.replace("r.kind === '사업계획서' ? 'plan' : 'meas'", "r.kind === '사업계획서' ? 'plan' : r.kind === 'MVP' || r.kind === '확장' ? 'goal' : 'meas'")
wr(J, js)
print(f"  {J}")

# ---------------------------------------------------------------- 4) 스타일 · 캐시 버전
C = "assets/css/style.css"
css = rd(C)
if "/* 모두의 창업 1라운드 마무리 */" not in css:
    wr(C, css.rstrip("\n") + "\n" + rd("scripts/modoo_wrapup.css"))
    print(f"  {C}")
s = rd("data/site.json")
s = re.sub(r'assets/js/modoo\.js\?v=\d+', f"assets/js/modoo.js?v={VER}", s)
wr("data/site.json", s)
page = rd("modoo.html")
page = re.sub(r'assets/css/style\.css\?v=\d+', f"assets/css/style.css?v={VER}", page)
page = re.sub(r'assets/js/render\.js\?v=\d+', f"assets/js/render.js?v={VER}", page)
wr("modoo.html", page)
print("  data/site.json · modoo.html (캐시 버전)")
