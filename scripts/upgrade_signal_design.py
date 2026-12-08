"""KeepSignal design upgrade (2026-12-08): Keep121 look, company logos, homepages,
related news and Unsplash photos. Media data comes from signal/media.json
(built by scripts/signal_media/sync.py in GitHub Actions); this script wires the
page to assets/signal-look.css + assets/signal-media.js. Idempotent.
Run: python3 scripts/upgrade_signal_design.py
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
P = ROOT / 'signal' / 'index.html'
VER = '20261208-radar'
BOOK = 'https://holyjoekang.github.io/joyhouse/global-sales-book.html'

h = P.read_text(encoding='utf-8')
h = re.sub(r'<link rel="stylesheet" href="assets/signal-look\.css[^"]*">', '', h)
h = re.sub(r'<script src="assets/signal-media\.js[^"]*" defer></script>', '', h)
ci = re.search(r'<link rel="stylesheet" href="/assets/css/keep-family-ci\.css[^"]*">', h).group(0)
h = h.replace(ci, ci + f'<link rel="stylesheet" href="assets/signal-look.css?v={VER}">', 1)
h = h.replace('</body>', f'<script src="assets/signal-media.js?v={VER}" defer></script></body>', 1)

IND = ('<section id="industries" class="section"><div class="wrap"><span class="kicker light">02 / INDUSTRY MAP</span>'
       '<h2>산업별로 보는 이번 주 기회</h2><p class="section-lead">공개 신호를 산업별로 묶었습니다. 카드를 누르면 아래 레이더에서 해당 산업만 볼 수 있습니다.</p>'
       '<div id="sxIndustries" class="sx-industries" aria-label="산업별 신호"></div><div id="sxIndNote" class="sx-filter-note" role="status"></div></div></section>')
NEWS = ('<section id="news" class="section"><div class="wrap"><span class="kicker light">04 / RELATED NEWS</span>'
        '<h2>기회 뒤의 관련 뉴스</h2><p class="section-lead">각 신호와 관련된 언론·기업 뉴스룸 기사를 모았습니다. 기사 링크는 원문으로 이동합니다.</p>'
        '<div id="sxNews"></div></div></section>')
if 'id="industries"' not in h:
    h = h.replace('<section id="dashboard" class="section">', IND + '<section id="dashboard" class="section">', 1)
if 'id="news"' not in h:
    h = h.replace('<section id="workspace" class="section">', NEWS + '<section id="workspace" class="section">', 1)
# radar eyebrow for consistent numbering
if '03 / OPPORTUNITY RADAR' not in h:
    h = h.replace('<section id="dashboard" class="section"><div class="wrap"><h2>', '<section id="dashboard" class="section"><div class="wrap"><span class="kicker light">03 / OPPORTUNITY RADAR</span><h2>', 1)
if 'href="#news"' not in h:
    h = h.replace('<a href="#dashboard">기회 레이더</a>', '<a href="#dashboard">기회 레이더</a><a href="#news">관련 뉴스</a>', 1)
if 'window.keepSignalOpen' not in h:
    h = h.replace('let lastTrigger=null;', 'let lastTrigger=null;window.keepSignalOpen=(id,t)=>openBrief(id,t);', 1)
# V0.5: region tabs + paging hosts, book origin links
if 'id="sxTabs"' not in h:
    h = h.replace('<div class="toolbar">', '<div id="sxTabs" class="sx-tabs" role="tablist" aria-label="지역별 기회"></div><div class="toolbar">', 1)
if 'id="sxRadarMore"' not in h:
    h = h.replace('<div id="cards" class="cards radar-grid" aria-live="polite"></div>', '<div id="cards" class="cards radar-grid" aria-live="polite"></div><div id="sxRadarMore" class="sx-radar-more"></div>', 1)
if 'global-sales-book' not in h:
    h = h.replace('<a href="../related.html">Keep Family ↗</a></nav>', f'<a href="{BOOK}" target="_blank" rel="noopener">책 소개 ↗</a><a href="../related.html">Keep Family ↗</a></nav>', 1)
    h = h.replace('<p class="small">가입 없이 공개 체험', f'<a class="sx-book" href="{BOOK}" target="_blank" rel="noopener"><b>BOOK</b> 이 서비스의 출발점 · 『AI 플러스 해외영업』 책 소개 ↗</a><p class="small">가입 없이 공개 체험', 1)
    h = h.replace('<a href="../">Keep121</a> · <a href="../related.html">Keep Family</a>', f'<a href="../">Keep121</a> · <a href="{BOOK}" target="_blank" rel="noopener">『AI 플러스 해외영업』 책 소개</a> · <a href="../related.html">Keep Family</a>', 1)
if 'id="sxRadarTitle"' not in h:
    h = h.replace('<span class="kicker light">03 / OPPORTUNITY RADAR</span><h2>Opportunity Radar</h2>',
                  '<span id="radar-all" class="sx-anchor"></span><a class="sx-radar-back" href="#">← KeepSignal 메인으로</a><span class="kicker light">03 / OPPORTUNITY RADAR</span><h2 id="sxRadarTitle">Top 5 영업기회</h2>', 1)
    h = h.replace('<a href="#dashboard">기회 레이더</a>', '<a href="#radar-all">전체 기회</a>', 1)
    h = h.replace('<a href="#dashboard">전체 기회 레이더 ↓</a>', '<a href="#radar-all">전체 기회 보기 →</a>', 1)
P.write_text(h, encoding='utf-8')
print('ok', len(h))
