"""KeepSignal AX 전환교육 페이지 빌드 (재실행 안전).

입력: scripts/signal_ax/lessons.json (KeepLab AI 프롬프트 실습실 23개), program.json (도입 과정·과정·원칙)
출력:
  signal/ax/data.json            페이지 데이터 (signal/ax/ax.js 가 렌더)
  signal/ax/index.html           페이지 셸
  signal/ax/decks/proposal.json  초기 제안 10장 슬라이드 (Keep121 제안 슬라이드 엔진 assets/js/wyd-slides.js)
  signal/ax/proposal.html        슬라이드 셸
  signal/index.html              메뉴 'AX 전환교육' + 홈 소개 블록 (<!-- AX_HOME --> 마커)
Run: python3 scripts/signal_ax/build.py
"""
import html, json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SIG = ROOT / 'signal'
AX = SIG / 'ax'
V = '20261211-ax'
DECK_V = '20261210-deck8'  # 공용 슬라이드 엔진 버전 (scripts/build_cases_decks.py)
e = html.escape

lab = json.loads((HERE / 'lessons.json').read_text(encoding='utf-8'))
prog = json.loads((HERE / 'program.json').read_text(encoding='utf-8'))
assert len(lab['lessons']) == 23 and all(r[0] in lab['categories'] and r[2] in lab['destinations'] for r in lab['lessons'])
AX.mkdir(exist_ok=True)
(AX / 'decks').mkdir(exist_ok=True)
(AX / 'data.json').write_text(json.dumps({"updated": "2026-12-11", "program": prog, "lab": lab}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

# ---------- 페이지 셸 ----------
ICONS = {
    'grid': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    'search': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    'globe': '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    'research': '<path d="m12 6-9-2v14l9 2 9-2V4l-9 2v14"/>',
    'image': '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m5 18 4-4 3 2 4-6 5 7"/>',
    'video': '<rect x="3" y="6" width="12" height="13" rx="2"/><path d="m15 10 6-3v11l-6-3"/>',
    'canvas': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18m-11 4-3 2.5 3 2.5m4-5 3 2.5-3 2.5"/>',
    'claude': '<path d="M5 3h10l4 4v14H5z M14 3v5h5M8 12h8m-8 4h6"/>',
    'notebook': '<rect x="6" y="3" width="14" height="18" rx="2"/><path d="M3 7h5m-5 5h5m-5 5h5m4-9h5m-5 4h4"/>',
    'copy': '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
    'open': '<path d="M14 3h7v7m-1-6L10 14m0-10H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5"/>',
    'left': '<path d="m14 6-6 6 6 6"/>', 'right': '<path d="m10 6 6 6-6 6"/>',
    'close': '<path d="m6 6 12 12M18 6 6 18"/>', 'expand': '<path d="M5 9V4h5m4 0h5v5m0 5v5h-5m-4 0H5v-5"/>',
}
sprite = ('<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" style="position:absolute;overflow:hidden"><defs>'
          + ''.join(f'<symbol id="i-{k}" viewBox="0 0 24 24">{v}</symbol>' for k, v in ICONS.items()) + '</defs></svg>')
ico = lambda n: f'<svg class="ico" aria-hidden="true"><use href="#i-{n}"></use></svg>'
BRAND = ('<a class="brand keep-ci" href="/signal/" aria-label="KeepSignal 홈" data-tone="dark"><svg class="keep-ci-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="/assets/brand/keep-family.svg#Signal-mark"/></svg>'
         '<svg class="keep-ci-word" viewBox="-3 3 260 54" style="--ci-ratio:4.814814814814815" aria-hidden="true" focusable="false"><use href="/assets/brand/keep-family.svg#Signal-word"/></svg><small>AX</small></a>')
NAV = ('<a href="../">KeepSignal 홈</a><a href="#process">도입 과정</a><a href="proposal.html">제안 슬라이드</a><a href="#programs">교육 과정</a>'
       '<a href="#lab">프롬프트 실습실</a><a href="#apply">현업 적용</a><a href="../agents/">AI 영업팀</a><a href="#contact">도입 문의</a>')
desc = prog['homeLead']
flow = ''.join(f'<li><b>{s["no"]}</b>{e(s["stage"])}</li>' for s in prog['process'])
slide_list = ''.join(f'<li>{e(t)}</li>' for t in ['표지 · 제안 개요', '왜 지금 AX인가', '현업의 4가지 병목', '프롬프트 실습실', '교육 과정 구성',
                                                    '도입 4단계', '운영 원칙 · 8주 일정', '투자 규모 (가정)', '기대 효과 · 측정', '다음 단계'])
page = f'''<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AX 전환교육 · AI 프롬프트 실습실 | KeepSignal</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="https://keep121.co.kr/signal/ax/">
<meta property="og:title" content="KeepSignal AX 전환교육 · 제안부터 현업 적용까지"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="https://keep121.co.kr/signal/ax/"><meta property="og:type" content="website"><meta property="og:image" content="https://keep121.co.kr/assets/pics/og-image.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#14213d"><link rel="stylesheet" href="/assets/css/keep-family-ci.css"><link rel="stylesheet" href="ax.css?v={V}">
<link rel="stylesheet" href="/signal/learn/nav.css">
</head><body id="top">
{sprite}
<a class="skip" href="#content">본문으로</a>
<header class="site-header"><div class="wrap header-inner">{BRAND}<button class="menu-toggle" type="button" aria-controls="site-nav" aria-expanded="false">메뉴 ☰</button><nav class="nav" id="site-nav" aria-label="주 메뉴">{NAV}</nav></div></header>
<nav class="ks-school" aria-label="교육·실습"><div><a href="/signal/learn/">전체 과정</a><a href="/signal/book/">워크북</a><a href="/signal/sales-lab/">16시간 실습</a><a href="/signal/learn/board/">강의 자료</a><a href="/signal/ax/" aria-current="page">AX 교육</a></div></nav>
<main id="content" tabindex="-1">
<section class="hero" aria-labelledby="heroTitle"><div class="wrap hero-inner"><div>
<span class="kicker">{e(lab["kicker"])}</span><h1 id="heroTitle">{e(lab["heroTitle"])}<em>제안부터 현업 적용까지</em></h1>
<p>해외영업·물류·창업 팀이 AI를 실제 업무에 쓰도록, 초기 제안부터 교육, 현업 적용·정착까지 함께 진행합니다. 영업 현장의 질문을 23개 실습 프롬프트로 바로 풀어 봅니다.</p>
<ol class="ax-flow" aria-label="도입 4단계">{flow}</ol>
<div class="hero-actions"><a class="btn amber" href="proposal.html">10장 제안 슬라이드 →</a><a class="btn ghost" href="#lab">프롬프트 실습실</a><span class="edition" id="axEdition"></span></div></div>
<div class="deck"><div class="plate one"></div><div class="plate two"></div><section class="sheet" aria-label="추천 실습 미리보기"><div class="sheet-head"><span class="tiny">FIELD NOTES / 실습 미리보기</span><span class="bars" aria-hidden="true"></span></div><div class="sheet-main" id="sample" aria-live="polite"></div><div class="sheet-foot"><button type="button" class="sample-copy" id="sampleCopy">{ico("copy")}프롬프트 복사</button><div class="pager"><button type="button" id="prev" aria-label="이전 추천 실습">{ico("left")}</button><button type="button" id="next" aria-label="다음 추천 실습">{ico("right")}</button></div></div></section></div>
</div></section>
<p id="axLoading" class="wrap small" role="status">내용을 불러오는 중입니다…</p>
<section class="section" id="process"><div class="wrap"><span class="kicker">01 / ADOPTION PROCESS</span><h2>AX 도입은 네 단계로 진행합니다</h2><p class="section-lead">교육 한 번으로 끝나지 않도록, 제안 → 진단 → 실습 → 현업 적용까지 단계마다 산출물을 남깁니다.</p><div class="ax-process" id="axProcess"></div>
<div class="ax-proposal" id="proposal"><div><span class="tag">STEP 01 · 초기 제안</span><h3>10장 제안 슬라이드</h3><p class="small">첫 미팅에서 함께 보는 제안서 초안입니다. 대상 팀에 맞춰 문구·범위·일정을 바꿔 드립니다.</p><ol>{slide_list}</ol></div><div class="btns"><a class="btn primary" href="proposal.html">제안 슬라이드 보기 →</a><a class="btn" href="proposal.html">PDF로 저장해 공유하기</a></div></div></div></section>
<section class="section" id="programs"><div class="wrap"><span class="kicker">02 / TRAINING PROGRAMS</span><h2>팀 상황에 맞는 교육 과정</h2><p class="section-lead">입문 워크숍으로 시작하거나, 실무 집중 과정과 4주 적용 코칭을 묶어 진행합니다.</p><div class="ax-plans" id="axPrograms"></div><p class="notice" id="axPriceNote"></p></div></section>
<section class="section lab" id="lab" aria-labelledby="libTitle"><div class="wrap"><div class="section-head"><div><span class="kicker">03 / AI PROMPT LAB</span><h2 id="libTitle">AI 프롬프트 실습실</h2><p class="section-lead" style="margin:0">교육에서 쓰는 실습 프롬프트입니다. 주제를 고르고 복사해 AI 도구에 붙여넣으세요.</p><p><a href="../book/">『AI 플러스 해외영업』 장별 실습 29개 보기 →</a></p><p><a href="/signal/sales-lab/">해외영업 실습실 · 2일 16시간 과정 →</a></p></div><div class="lab-tools"><button type="button" class="link-btn" id="guideBtn">이용 안내</button><label class="search">{ico("search")}<span class="sr">제목, 도구, 키워드 검색</span><input id="q" type="search" placeholder="제목, 도구, 키워드 검색" autocomplete="off"></label></div></div>
<div class="filters" id="filters" role="group" aria-label="카테고리 선택"></div><div class="countline" id="count" role="status"></div><div class="grid" id="cards"></div><div class="empty" id="empty" hidden><p>조건에 맞는 실습이 없습니다.</p><button type="button" class="btn" id="reset">검색·필터 초기화</button></div></div></section>
<section class="section tips" id="tips"><div class="wrap"><span class="kicker">TIP</span><h2>결과를 다듬는 세 가지 질문</h2><div class="tip-grid" id="axTips"></div></div></section>
<section class="section" id="apply"><div class="wrap"><span class="kicker">04 / APPLY &amp; SETTLE</span><h2>현업 적용은 이 원칙으로 진행합니다</h2><p class="section-lead">교육 뒤 4주 동안 매주 한 업무씩 실제로 바꾸고, 결과물과 소요 시간을 기록해 사내 가이드로 남깁니다.</p><div class="ax-rules" id="axRules"></div></div></section>
<section class="section" id="contact"><div class="wrap"><div class="ax-cta"><div><h3>우리 팀에 맞는 AX 전환교육을 제안받으세요</h3><p>팀 규모·직무·사용 도구를 알려주시면 10장 제안서를 맞춤으로 보내드립니다. 메일 앱을 열며 직접 발송합니다.</p></div><a class="btn" data-contact href="mailto:joekang@naver.com">도입 문의 메일 →</a></div></div></section>
</main>
<footer><div class="wrap"><strong>KeepSignal · AX 전환교육 · A Keep121 service</strong><p>실습 프롬프트의 고객·수치는 교육용 가상 예시입니다. AI 결과는 원문과 기준일로 확인하세요. 교육 성과·매출을 보장하지 않습니다.</p><a href="../">KeepSignal</a> · <a href="../../related.html">Keep Family</a> · <a href="mailto:joekang@naver.com">문의</a> · © 2026 Keep121</div></footer>
<dialog id="modal" class="dialog" aria-labelledby="dialogTitle"><div class="modal-inner"><div class="modal-head"><div class="kicker" id="dialogLabel"></div><button type="button" id="close" class="close" aria-label="닫기">{ico("close")}</button></div><div id="dialogBody"></div><div role="status" aria-live="polite" id="modalStatus"></div></div></dialog><div id="toast" role="status" class="toast"></div>
<noscript><p class="wrap">이 페이지는 JavaScript로 내용을 표시합니다.</p></noscript>
<script src="ax.js?v={V}"></script>
</body></html>
'''
(AX / 'index.html').write_text(page, encoding='utf-8')

# ---------- 초기 제안 10장 슬라이드 ----------
sys.path.insert(0, str(ROOT / 'scripts'))
from build_cases_decks import UI  # noqa: E402  (공용 엔진 UI 라벨)

PH = ["datacenter", "workspace", "consulting", "method", "pilot", "logistics", "radar", "hero", "port", "factory", "electronics", "retail"]
IMG = {k: f"/signal/assets/photos/{k}.webp" for k in PH}
USRC = "사진: Unsplash (Unsplash License) · 실제 고객 현장 사진 아님"
MENU = {"brand": ["KeepSignal AX", "/signal/ax/"], "links": [["Signal 홈", "/signal/"], ["AX 전환교육", "/signal/ax/"],
                                                              ["실습실", "/signal/ax/#lab"], ["도입 문의", "/signal/ax/#contact"]]}
BRANDS = [["KeepSignal AX", "AX 전환교육 · 제안 → 교육 → 적용"], ["Keep121", "해외영업·물류 실무 기반"]]
P = prog['programs']
amt = lambda s: int(re.sub(r'\D', '', s))
slides = [
    {"type": "cover", "img": "workspace", "src": USRC, "k": "AX Proposal · 2026.12 · 초안", "brands": BRANDS,
     "title": "AI를 아는 팀에서<br><em>AI로 일하는 팀</em>으로.",
     "sub": "해외영업·물류·창업 팀을 위한 KeepSignal AX 전환교육 · 초기 제안 → 업무 진단 → 실습 교육 → 4주 현업 적용",
     "meta": [["제안 대상", "수출 중소기업 영업·물류팀 (예시)"], ["수신 조직 (가설)", "대표 · 영업/SCM 리더 · 인사교육"], ["제안 형태", "워크숍 → 실무 과정 → 4주 코칭"]]},
    {"type": "glance", "img": "datacenter", "src": USRC, "k": "Why Now", "title": "도구는 이미 있습니다.<br><em>업무 방식이 아직 그대로입니다.</em>",
     "lead": "ChatGPT·Gemini·Claude·NotebookLM은 누구나 열 수 있지만, 현업에서는 검색 한두 번에 머무는 경우가 많습니다. AX 전환교육은 우리 팀의 반복 업무를 골라 AI 작업 방식으로 바꾸는 데 집중합니다.",
     "stats": [["7", "개 주제", "웹검색 · 리서치 · 이미지 · 영상 · Canvas · Claude · NotebookLM"], ["23", "개 실습", "영업·물류·창업 현장 프롬프트"],
               ["4", "단계", "제안 · 진단 · 교육 · 적용"], ["4", "주", "교육 후 현업 적용 코칭"]],
     "days": [["1주", "초기 제안 · 30분 미팅"], ["2~3주", "업무 진단 · 과제 선정"], ["4주", "실습 교육 (반나절~2일)"], ["5~8주", "현업 적용 · 정착"]],
     "note": "수치는 이 교육 프로그램의 구성이며 성과 지표가 아닙니다. 일정은 팀 상황에 맞춰 조정합니다."},
    {"type": "problems", "k": "Team Pain (가설)", "title": "현업에서 AI가 <em>멈추는 네 지점.</em>",
     "items": [["consulting", "“무엇을 시켜야 할지 모르겠어요”", "도구는 열었지만 <b>업무를 프롬프트로 바꾸는 방법</b>을 배운 적이 없습니다."],
               ["method", "출처 없는 답을 그대로 사용", "수치·날짜를 확인하지 않아 <b>사실과 가설이 섞인 자료</b>가 고객에게 나갑니다."],
               ["logistics", "개인마다 다른 사용 방식", "잘 쓰는 사람의 방법이 <b>팀 공용 템플릿</b>으로 남지 않습니다."],
               ["port", "보안 기준이 불분명", "어떤 자료를 넣어도 되는지 몰라 <b>아예 쓰지 않거나 위험하게</b> 씁니다."]]},
    {"type": "demo", "img": "pilot", "src": USRC, "k": "Prompt Lab", "title": "교육 다음 날에도<br><em>그대로 따라 하는 실습실.</em>",
     "points": ["7개 주제 · 23개 실습 프롬프트를 <b>검색·필터</b>로 찾기", "카드 한 번에 <b>프롬프트 전문 복사</b> → 도구 바로 열기",
                "실습마다 <b>결과 확인 기준</b> 제시 (예: 재주문점 130개인지)", "가상 데이터로 실습 · <b>민감정보 입력 없이</b> 진행"],
     "note": "실습실: keep121.co.kr/signal/ax/#lab · 교육 대상 팀에 맞춰 실습 주제를 추가합니다.",
     "phones": [{"tone": "trip", "app": "KeepSignal AX · Lab", "head": "LAB 05 · 운임 민감도 계산기", "body": [
         {"t": "item", "tm": "STEP 1", "b": "주제 고르기 · Gemini Canvas", "s": "7개 주제 중 선택", "st": "ok", "lab": "✓ 완료"},
         {"t": "item", "tm": "STEP 2", "b": "프롬프트 복사 → Gemini 열기", "s": "월 1,000상자 · 상자당 3,000원", "st": "ok", "lab": "✓ 완료"},
         {"t": "ring", "v": "30", "b": "만원 · 운임 300원 인상 시 차이", "s": "결과 확인 기준과 대조"},
         {"t": "alert", "b": "✓ 확인 기준 통과", "s": "계산 결과를 팀 템플릿으로 저장"},
         {"t": "btns", "items": ["다음 실습", "팀 템플릿"]}]}]},
    {"type": "eco", "k": "Program", "title": "세 가지 과정, <em>필요한 만큼만 묶습니다.</em>",
     "nodes": [{"c": "trip", "img": "workspace", "who": P[0]["who"], "h": f'{P[0]["name"]} · {P[0]["period"]}', "p": " · ".join(P[0]["items"]), "f": ["입문", "실습", "템플릿"]},
               {"c": "guide", "img": "consulting", "who": P[1]["who"], "h": f'{P[1]["name"]} · {P[1]["period"]}', "p": " · ".join(P[1]["items"]), "f": ["진단", "직무별", "실제 자료"]},
               {"c": "ent", "img": "method", "who": P[2]["who"], "h": f'{P[2]["name"]} · {P[2]["period"]}', "p": " · ".join(P[2]["items"]), "f": ["코칭", "전후 기록", "사내 가이드"]}],
     "base": [["tag", "프롬프트 실습실", "교육 뒤에도 23개 실습을 다시 따라 하는 공개 페이지"],
              ["tr", "KeepSignal 연계", "해외 영업기회 피드·AI 영업팀 결과를 실습 자료로 활용"]], "src": USRC},
    {"type": "scenario", "k": "Adoption · 4단계", "title": "제안에서 정착까지 <em>단계마다 산출물.</em>",
     "steps": [{"img": im, "when": s["period"], "h": f'{s["no"]} {s["stage"]}', "p": s["desc"], "apps": [[tone, s["output"]]]}
               for s, im, tone in zip(prog['process'], ["consulting", "method", "workspace", "logistics"], ["trip", "guide", "trip", "ent"])]},
    {"type": "rules", "k": "Principles · 8주", "title": "안전하게 시작하고, <em>기록으로 확인합니다.</em>",
     "items": [[r[0], r[1]] for r in prog['rules']],
     "road": [["1주", "초기 제안", "30분 미팅 · 10장 제안서 · 범위 합의", False],
              ["2~3주", "업무 진단", "사전 설문 · 과제 우선순위 · 도구 정책 확인", False],
              ["4주", "실습 교육", "직무별 실습 · 팀 공용 템플릿", False],
              ["5~8주", "현업 적용", "주 1회 코칭 · 전후 시간 기록", False],
              ["8주 말", "정착 리뷰", "적용 리포트 · 사내 가이드 · 확대 판단", True]],
     "imgs": ["workspace", "consulting", "method", "pilot"]},
    {"type": "budget", "k": "Investment (가정)", "title": "1개 팀 기준, <em>투자 규모를 먼저 보여드립니다.</em>",
     "lead": "입문 워크숍만으로 시작하고, 효과를 확인한 뒤 실무 과정과 코칭을 더할 수 있습니다.",
     "rows": [[f'{p["name"]} ({p["period"]})', amt(p["price"]), p["who"]] for p in P],
     "totNote": "전체 패키지 (가정)", "heads": ["항목", "금액(만원)", "산출 근거"], "totLabel": "합계 (3개 과정)", "fundsH": "도입 조합",
     "funds": [["1단계 입문", "반나절", "입문 워크숍으로 팀 반응과 우선 과제 확인"], ["2단계 실무", "2일", "직무별 실습과 팀 공용 템플릿"], ["3단계 정착", "4주", "주 1회 적용 코칭 · 적용 리포트"]],
     "unit": [[f'{amt(P[0]["price"])}만원~', "입문 워크숍만 진행 시 (가정)"], [f'{sum(amt(p["price"]) for p in P):,}만원~', "3개 과정 전체 (가정)"]],
     "note": prog['priceNote'] + " 정부·기관 교육 지원사업 활용 가능 여부는 개별 공고에서 확인합니다."},
    {"type": "benefit", "k": "Value", "title": "누구에게 <em>무엇이 좋아지나.</em>",
     "who": [["consulting", "영업 · BD 담당자", ["고객 조사·브리프 작성 시간 단축", "출처 붙은 비교표로 첫 미팅 준비", "후속 메일·제안 초안 작성", "해외 신호 읽는 습관"]],
             ["logistics", "물류 · SCM 담당자", ["운임·재고 계산기를 직접 제작", "거점 후보 비교 리서치", "교육용 절차 일러스트 제작", "견적 전 확인 질문 정리"]],
             ["workspace", "팀 리더", ["팀 공용 프롬프트 템플릿", "업무별 전후 시간 기록", "사내 AI 사용 가이드", "확대 여부를 데이터로 판단"]],
             ["pilot", "대표 · 인사교육", ["작게 시작해 효과 확인 후 확대", "보안·정책 기준 명확화", "교육이 현업 결과로 연결", "다음 교육 주제 근거"]]],
     "kpi": [["", "적용 업무 수", "4주 동안 실제로 바꾼 업무 개수"], ["", "소요 시간", "업무별 전후 시간 자기 기록"],
             ["", "템플릿", "팀 공용 프롬프트 작성·재사용 수"], ["", "만족도", "교육·코칭 간이 설문"]],
     "note": "효과는 적용 기간에 측정할 가설이며 현재 성과나 계약 실적이 아닙니다. 목표 수치는 첫 미팅에서 함께 정합니다."},
    {"type": "close", "img": "hero", "src": USRC, "k": "Next Step", "title": "우리 팀의 첫 AX 과제를 <em>함께 정해 보세요.</em>",
     "ask": ["30분 미팅: 팀 구성·반복 업무·사용 도구 확인", "업무 진단 설문 발송 및 AX 과제 후보 5개 정리",
             "교육 과정·일정·성공 기준 합의", "프롬프트 실습실로 사전 체험 (keep121.co.kr/signal/ax)"],
     "close": "AI를 배우는 데서 끝나지 않고,<br><em>내일의 업무가 바뀌도록.</em>",
     "contact": "제안 초안 · KeepSignal AX 전환교육 (keep121.co.kr/signal/ax) · 문의 joekang@naver.com · 금액·일정은 협의로 확정"},
]
assert len(slides) == 10
deck = {"updated": "2026-12-11", "footer": "KeepSignal AX 전환교육 제안(초안) · 제안 → 교육 → 적용 · 금액은 출시 가설",
        "img": IMG, "menu": MENU, "ui": {**UI["ko"], "back": "AX 전환교육으로"}, "slides": slides,
        "refs": ["KeepSignal AX 전환교육 — keep121.co.kr/signal/ax/", "AI 프롬프트 실습실 23개 실습 — keep121.co.kr/signal/ax/#lab",
                 "사진: Unsplash License · 실제 교육 현장 사진 아님"]}
(AX / 'decks' / 'proposal.json').write_text(json.dumps(deck, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
ptitle, pdesc = "AX 전환교육 제안 · KeepSignal", "해외영업·물류·창업 팀을 위한 KeepSignal AX 전환교육 10장 제안 슬라이드 초안: 제안 → 진단 → 실습 교육 → 4주 현업 적용."
(AX / 'proposal.html').write_text(f'''<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(ptitle)}</title>
  <meta name="description" content="{e(pdesc)}">
  <meta property="og:title" content="{e(ptitle)}"><meta property="og:description" content="{e(pdesc)}"><meta property="og:url" content="https://keep121.co.kr/signal/ax/proposal.html">
  <meta name="theme-color" content="#23306B">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="/assets/css/wyd-slides.css?v={DECK_V}">
  <style>html:not(.m) .flow{{grid-template-columns:repeat(4,1fr)}}.m .dk-top nav{{flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}}.m .dk-top nav a{{padding:6px 6px;white-space:nowrap}}</style>
</head>
<body>
<!-- 본문은 decks/proposal.json → /assets/js/wyd-slides.js 가 그린다. 원본 생성: scripts/signal_ax/build.py -->
<div class="deck"><div class="stage" data-deck data-base="/" data-src="/signal/ax/decks/proposal.json?v={V}"></div></div>
<div class="ui"><button data-prev aria-label="이전">←</button><span class="cnt">1 / 1</span><button data-next aria-label="다음">→</button><div class="bar"><i></i></div><button data-print>PDF 저장</button><a data-back href="/signal/ax/#process">AX 전환교육으로</a></div>
<script src="/assets/js/wyd-slides.js?v={DECK_V}"></script>
</body>
</html>
''', encoding='utf-8')

# ---------- /signal/ 홈: 메뉴 + 소개 블록 ----------
home_p = SIG / 'index.html'
home = home_p.read_text(encoding='utf-8')
link = '<a href="ax/">AX 전환교육</a>'
if link not in home:
    home = home.replace('<a href="agents/">AI 영업팀</a>', '<a href="agents/">AI 영업팀</a>' + link, 1)
    # 모바일 컴팩트 메뉴 8개 유지: '이용 가이드'는 히어로 버튼(4단계 이용 가이드)으로 계속 연결
    home = home.replace('<nav class="nav" id="site-nav" aria-label="주 메뉴"><a href="#how">이용 가이드</a>', '<nav class="nav" id="site-nav" aria-label="주 메뉴">', 1)
assert link in home
steps = ''.join(f'<li><b>{s["no"]}</b><strong>{e(s["stage"])}</strong><span>{e(s["output"])}</span></li>' for s in prog['process'])
cats = ''.join(f'<span>{e(c[0])}</span>' for c in lab['categories'].values())
block = (f'<!-- AX_HOME --><section id="ax" class="section"><div class="wrap"><span class="kicker light">AX TRANSFORMATION · TRAINING</span>'
         f'<h2>{e(prog["homeTitle"])}</h2><p class="section-lead">{e(prog["homeLead"])}</p>'
         f'<div class="ax-home"><ol class="ax-home-steps">{steps}</ol><div class="ax-home-lab"><h3>AI 프롬프트 실습실</h3><p class="small">{len(lab["categories"])}개 주제 · {len(lab["lessons"])}개 실습 · 복사해서 바로 따라 하기</p><div class="ax-home-cats">{cats}</div>'
         f'<div class="ax-home-btns"><a class="btn primary" href="ax/">AX 전환교육 보기 →</a><a class="btn" href="ax/proposal.html">10장 제안 슬라이드</a><a class="btn" href="ax/#lab">실습실 바로가기</a></div></div></div></div></section><!-- /AX_HOME -->')
home = re.sub(r'<!-- AX_HOME -->.*?<!-- /AX_HOME -->', '', home, flags=re.S)
anchor = '<!-- /AGENTS_HOME -->'
assert anchor in home
home = home.replace(anchor, anchor + block, 1)
css = ('<style id="ax-home-style">.ax-home{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:22px;align-items:start;border:1px solid var(--line);border-left:4px solid #f2a541;border-radius:14px;background:#fff;padding:22px}'
       '.ax-home-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.ax-home-steps li{min-width:0;background:var(--bg);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:2px}'
       '.ax-home-steps b{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--navy);color:#fff;font-size:12px}.ax-home-steps strong{font-size:16px;margin-top:6px}.ax-home-steps span{font-size:13px;color:var(--muted)}'
       '.ax-home-lab h3{margin:0 0 2px;font-size:18px}.ax-home-cats{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.ax-home-cats span{font-size:13px;padding:4px 9px;border-radius:5px;background:#fff1d9;color:#714709}'
       '.ax-home-btns{display:flex;flex-wrap:wrap;gap:8px}.ax-home-btns .btn{min-height:44px}@media(max-width:820px){.ax-home{grid-template-columns:1fr}.ax-home-steps{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>')
home = re.sub(r'<style id="ax-home-style">.*?</style>', '', home, flags=re.S)
home = home.replace('</head>', css + '</head>', 1)
home_p.write_text(home, encoding='utf-8')
print('built signal/ax/ (index, data, proposal deck) and updated signal/index.html')
