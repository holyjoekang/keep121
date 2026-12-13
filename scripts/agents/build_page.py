#!/usr/bin/env python3
"""AI 글로벌 영업팀 소개 페이지(/signal/agents/) 생성 + /signal/ 홈 메뉴·소개 블록 반영 (멱등)."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SIG = ROOT / 'signal'
meta = json.loads((SIG / 'agents' / 'agents.json').read_text(encoding='utf-8'))
V = '20261211-agents'

gtm = (SIG / 'gtm' / 'index.html').read_text(encoding='utf-8')
brand = re.search(r'<a class="brand".*?</a>', gtm, re.S).group(0).replace('<small>GTM</small>', '<small>AI TEAM</small>')
nav = ('<a href="../">KeepSignal 홈</a><a href="#today">오늘의 브리핑</a><a href="#agents">7개 Agent</a>'
       '<a href="#products">Start · Growth</a><a href="#voucher">수출바우처</a><a href="../#radar-all">전체 기회</a>'
       '<a href="../gtm/">국가별 GTM</a><a href="../../related.html">Keep Family ↗</a>')
desc = '7개 AI Agent가 매일 공개 신호 수집·매칭·GTM·바이어·영업·수출바우처 증빙을 점검합니다. 사실과 수요 가설을 분리하고 자동 연락은 하지 않습니다.'
page = f'''<!doctype html>
<html lang="ko" class="keep-product"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI 글로벌 영업팀 · 7개 Agent | KeepSignal</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://keep121.co.kr/signal/agents/">
<meta property="og:title" content="KeepSignal AI 글로벌 영업팀 · 7개 Agent"><meta property="og:description" content="{desc}"><meta property="og:url" content="https://keep121.co.kr/signal/agents/"><meta property="og:type" content="website"><meta property="og:image" content="https://keep121.co.kr/assets/pics/og-image.png"><meta property="og:image:type" content="image/png"><meta property="og:image:alt" content="Keep121 서비스"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#23306b"><link rel="stylesheet" href="/assets/css/keep-family-ci.css"><link rel="stylesheet" href="../gtm/gtm.css"><link rel="stylesheet" href="agents.css?v={V}">
</head><body>
<a class="skip" href="#content">본문으로</a>
<header class="site-header"><div class="wrap header-inner">
{brand}
<button class="menu-toggle" aria-expanded="false" aria-controls="site-nav" type="button">메뉴 ☰</button>
<nav id="site-nav" class="nav" aria-label="주 메뉴">{nav}</nav>
</div></header>
<main id="content" tabindex="-1">
<section class="hero ag-hero" id="today"><div class="wrap hero-grid"><div><span class="kicker">KEEPSIGNAL · {meta["tagline"].upper()}</span><h1 id="agTitle">{meta["title"]}</h1><p class="lead" id="agLead"></p><div class="ag-pipe" id="agPipe"></div><div class="hero-actions"><a class="btn" href="#agents">7개 Agent 오늘 결과 →</a><a class="btn" href="../#myprofile">우리 회사 무료 체험</a></div></div><div class="ag-today" id="agToday" aria-live="polite"></div></div></section>
<p id="agLoading" class="wrap small" role="status">Agent 정보를 불러오는 중입니다…</p>
<section class="section" id="agents"><div class="wrap"><span class="kicker">7 AGENTS · DAILY 06:10 KST</span><h2>매일 아침 자동으로 일하는 7개 Agent</h2><p class="lead">각 Agent는 검증된 공개 기회 피드와 공식 포털을 읽고, 아래 결과를 매일 갱신합니다. 고객 유형 버튼으로 진단과 매칭 결과를 바꿔 볼 수 있습니다.</p><div class="ag-grid" id="agAgents"></div><p><a href="../book/ch10.html#gs-practice">워크북 10장 · 우리 팀의 주간 브리핑 만들기 →</a></p></div></section>
<section class="section" id="products"><div class="wrap"><span class="kicker">PROJECT · START / GROWTH</span><h2>Agent 결과를 사람이 함께 실행하는 두 가지 상품</h2><p class="lead">Agent의 일일 결과를 바탕으로 전문가가 진단·전략·바이어 발굴·영업 실행을 함께 수행합니다.</p><div class="ag-products" id="agProducts"></div><p class="notice warn" id="agNote"></p></div></section>
<section class="section" id="voucher"><div class="wrap"><span class="kicker">EXPORT VOUCHER 2027</span><h2>수출바우처 이원화 대응</h2><p class="lead">2027년 수출바우처는 수출기반바우처(내수·초보기업)와 수출성장패키지(성장 잠재 기업)로 나뉩니다. 바우처 Agent가 공고를 매일 확인하고, 수행 기록과 산출물·증빙을 정리합니다. 세부 조건은 개별 공고에서 재확인하세요.</p><div class="grid2"><div class="card"><h3>운영 원칙</h3><ul id="agPrinciples"></ul></div><div class="card"><h3>최근 실행 기록</h3><div class="ag-history" id="agHistory"></div><p class="small" style="margin-top:10px">GitHub Actions가 매일 06:10 KST에 실행하고 결과를 이 페이지에 반영합니다. 실행이 실패하면 직전 결과를 유지합니다.</p></div></div></div></section>
</main>
<footer class="wrap"><strong>KeepSignal · A Keep121 service</strong><p>공개정보 기반의 조사 우선순위입니다. 점수는 구매·수주 확률이 아니며, 바우처 선정·정산과 수출 성과를 보장하지 않습니다.</p><a href="../">KeepSignal로 돌아가기</a></footer>
<noscript><p class="wrap">이 페이지는 JavaScript로 매일 갱신된 결과를 표시합니다.</p></noscript>
<script src="agents.js?v={V}"></script>
</body></html>
'''
(SIG / 'agents' / 'index.html').write_text(page, encoding='utf-8')

# /signal/ 홈: 메뉴 링크 + 국가별 진출 뒤 소개 블록 (마커로 멱등 처리)
home_p = SIG / 'index.html'
home = home_p.read_text(encoding='utf-8')
link = '<a href="agents/">AI 영업팀</a>'
if link not in home:
    home = home.replace('<a href="#gtm-intro">국가별 진출</a>', '<a href="#gtm-intro">국가별 진출</a>' + link, 1)
# 모바일 컴팩트 메뉴 8개 기준 유지: Keep Family 링크는 푸터에 남기고 메뉴에서는 AI 영업팀으로 교체
home = home.replace('<a href="../related.html">Keep Family ↗</a></nav>', '</nav>', 1)
names = ''.join(f'<span>{a["no"]}. {a["name"]}</span>' for a in meta['agents'])
block = (f'<!-- AGENTS_HOME --><section id="ai-team" class="section"><div class="wrap"><span class="kicker light">AI GLOBAL SALES TEAM</span>'
         f'<h2>매일 아침 일하는 AI 글로벌 영업팀</h2><p class="section-lead">7개 Agent가 공개 신호 수집부터 수출바우처 증빙까지 매일 06:10에 점검합니다. 자동 연락 없이, 사람이 실행할 수 있도록 준비합니다.</p>'
         f'<div class="ag-home"><div><p>{meta["lead"].replace("이 페이지에", "AI 영업팀 페이지에")}</p><div class="ag-home-agents">{names}</div><a class="btn" href="agents/#products">Start · Growth 상품 보기</a></div>'
         f'<div class="ag-home-today" id="agHomeToday"><h3>오늘의 브리핑</h3><p class="small">불러오는 중…</p><a class="btn primary" href="agents/">7개 Agent 결과 보기 →</a></div></div></div></section><!-- /AGENTS_HOME -->')
home = re.sub(r'<!-- AGENTS_HOME -->.*?<!-- /AGENTS_HOME -->', '', home, flags=re.S)
home = home.replace('<section id="pricing" class="section">', block + '<section id="pricing" class="section">', 1)
css = f'<link rel="stylesheet" href="agents/agents.css?v={V}">'
home = re.sub(r'<link rel="stylesheet" href="agents/agents.css\?v=[^"]*">', '', home)
home = home.replace('</head>', css + '</head>', 1)
js = f'<script src="agents/home-teaser.js?v={V}" defer></script>'
home = re.sub(r'<script src="agents/home-teaser.js\?v=[^"]*" defer></script>', '', home)
home = home.replace('</body>', js + '</body>', 1)
home_p.write_text(home, encoding='utf-8')
print('built signal/agents/index.html and updated signal/index.html')
