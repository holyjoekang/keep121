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
VER = '20261208-design'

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
P.write_text(h, encoding='utf-8')
print('ok', len(h))
