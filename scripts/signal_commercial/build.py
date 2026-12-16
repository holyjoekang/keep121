"""KeepSignal 상용화 재설계: /signal/ 홈 메뉴·섹션 순서·요금 구조 재구성 (재실행 안전).

콘텐츠: signal/commercial.json → signal/assets/signal-commercial.js 가 [data-cm] 영역을 렌더.
순서: 히어로 → 01 왜 KeepSignal(구매자 질문·글로벌 비교) → 02 서비스 → 03 무료 진단 → 04 사례 → GTM·AI 영업팀·AX
      → 05 요금제(+시간가치 계산) → 06 수출바우처 → 07 도입·운영원칙·FAQ → 08 도입 신청 → (서브 페이지들)
Run: python3 scripts/signal_commercial/build.py
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
P = ROOT / 'signal' / 'index.html'
V = '20261211-structure2'
s = P.read_text(encoding='utf-8')
D = json.loads((ROOT / 'signal' / 'commercial.json').read_text(encoding='utf-8'))


def sections(html):
    """main 안의 최상위 <section id=…> 블록(앞뒤 마커 포함)을 순서대로 반환."""
    out, i = [], 0
    for m in re.finditer(r'(?:<!-- (AGENTS_HOME|AX_HOME) -->)?<section id="([^"]+)"', html):
        if m.start() < i:
            continue
        depth, j = 0, m.start()
        for t in re.finditer(r'<section\b|</section>', html[m.start():]):
            depth += 1 if t.group(0) == '<section' else -1
            if depth == 0:
                j = m.start() + t.end()
                break
        if m.group(1):
            end = f'<!-- /{m.group(1)} -->'
            assert html.startswith(end, j), m.group(1)
            j += len(end)
        out.append((m.group(2), html[m.start():j]))
        i = j
    return out


main_open, main_close = s.index('<main>'), s.index('</main>')
main = s[main_open + 6:main_close]
hero_end = main.index('</section>') + len('</section>')
hero, rest = main[:hero_end], main[hero_end:]
blocks = dict(sections(rest))
order_old = [k for k, _ in sections(rest)]

# --- 히어로: 왼쪽 문구를 데이터 렌더 영역으로 ---
book = re.search(r'<a class="sx-book".*?</a>', hero, re.S)
book = book.group(0) if book else ''
hero = re.sub(r'<div class="wrap hero-grid"><div>.*?</div><div class="hero-visual">',
              f'<div class="wrap hero-grid"><div><div data-cm="hero"></div><a class="ks-quick" href="#solutions"><b>솔루션별 기회</b> 사이버보안 수출 · 해외 입찰 →</a><div class="sx-learning">{book}<a class="sx-lab" href="/signal/sales-lab/"><b>해외영업 실습실</b> 2일 · 16시간 →</a></div></div><div class="hero-visual">', hero, count=1, flags=re.S)
assert 'data-cm="hero"' in hero

# --- 기존 요소 보존: 데이터 기준 상세, 시간가치 계산기, 파일럿 메일 버튼 ---
method = ''
for k in ('how', 'adopt'):
    m = re.search(r'<details id="method".*?</details>', blocks.get(k, ''), re.S)
    if m:
        method = m.group(0)
        break
pr = blocks['pricing']
roi = re.search(r'<div class="roi">.*?<div class="roi-output" id="roiValue"[^>]*></div><p id="roiCompare" class="small"></p><p class="small">.*?</p></div>', pr, re.S).group(0)
pilot = re.search(r'<a id="pilotCta"[^>]*>.*?</a>', pr, re.S).group(0)

sec = lambda i, inner, cls='section': f'<section id="{i}" class="{cls}"><div class="wrap">{inner}</div></section>'
new = {
    'why': sec('why', '<span id="how" class="sx-anchor"></span><div data-cm="why"></div>'),
    'services': sec('services', '<div data-cm="services"></div>'),
    'pricing': sec('pricing', '<span id="subscriptions" class="sx-anchor"></span><div data-cm="pricing"></div>'
                   f'<div class="cm-roi"><div><h3 class="cm-sub" style="margin-top:0">사람이 하던 조사, 시간 가치로 비교하세요</h3><p class="section-lead">주당 줄일 수 있는 조사 시간과 시간당 인건비를 넣으면 4주 가치를 파일럿 비용(19.9만원)과 비교합니다.</p>{pilot}</div>{roi}</div>'),
    'voucher': sec('voucher', '<span id="export-voucher" class="sx-anchor"></span><div data-cm="voucher"></div>'),
    'adopt': sec('adopt', '<span id="start" class="sx-anchor"></span><div data-cm="adopt"></div>' + method),
    'contact': sec('contact', '<div data-cm="contact"></div>'),
    'overview': sec('overview', '<div data-cm="overview"></div>'),
    'about': sec('about', '<div data-cm="about"></div>'),
}
assert 'id="roiHours"' in new['pricing'] and 'id="pilotCta"' in new['pricing']

# 기존 섹션 번호 정리
ren = {'myprofile': ('02 / TRY IT FREE', '03 / FREE DIAGNOSIS'), 'cases': ('03 / EVIDENCE &amp; CASES', '04 / EVIDENCE &amp; CASES'),
       'gtm-intro': ('04 / GTM MODULE · ADD-ON', 'ADD-ON · GTM BY COUNTRY')}
for k, (a, b) in ren.items():
    blocks[k] = blocks[k].replace(a, b, 1)
blocks['myprofile'] = blocks['myprofile'].replace('<h2>우리 회사에 맞는 기회를 지금 확인하세요</h2>', '<h2>무료 진단: 우리 회사에 맞는 기회를 지금 확인하세요</h2>', 1)

home = ['overview', 'myprofile', 'why', 'cases', 'export-success', 'services', 'gtm-intro', 'ai-team', 'ax', 'pricing', 'voucher', 'about', 'adopt', 'contact']
subs = [k for k in order_old if k not in home + ['how']]
body = ''.join(new.get(k) or blocks[k] for k in home if (k in new or k in blocks)) + ''.join(blocks[k] for k in subs)
s = s[:main_open + 6] + hero + body + s[main_close:]

# --- 메뉴: 상위 8개(모바일 2열 컴팩트) + 데스크톱 드롭다운 (commercial.json nav) ---
from html import escape as e
NAV = ''
for label, href, items in D['nav']:
    NAV += f'<a class="cm-top" href="{e(href)}"' + (' aria-haspopup="true"' if items else '') + f'>{e(label)}</a>'
    if items:
        NAV += '<div class="cm-dd">' + ''.join(f'<a href="{e(h)}">{e(t)}</a>' for t, h in items) + '</div>'
assert sum(1 for _ in D['nav']) == 8
s = re.sub(r'(<nav class="nav" id="site-nav" aria-label="주 메뉴">).*?(</nav>)', lambda m: m.group(1) + NAV + m.group(2), s, count=1, flags=re.S)

# --- 글자 크기 (KeepTrend 공용 reading-type.js) ---
FONT = ('<button id="fontBtn" class="cm-font" type="button" data-reading-toggle aria-expanded="false" aria-controls="fontPanel"><b aria-hidden="true">가가</b><span>글자</span></button>')
PANEL = ('<div id="fontPanel" class="cm-font-panel" data-reading-panel role="region" aria-label="글자크기" hidden><div class="reading-panel-head"><strong>글자크기</strong>'
         '<button type="button" data-reading-close aria-label="글자크기 닫기">✕</button></div><div class="reading-options" role="group" aria-label="글자 크기 선택">'
         + ''.join(f'<button type="button" class="reading-choice" data-size="{k}" aria-pressed="{str(k == "normal").lower()}"><span class="reading-circle" aria-hidden="true">가</span><span>{t}</span></button>'
                   for k, t in [('small', '작게'), ('normal', '보통'), ('large', '크게'), ('xlarge', '아주크게'), ('max', '최대크게')])
         + '</div><span class="reading-status" data-reading-status role="status" aria-live="polite">보통</span></div>')
s = re.sub(r'<button id="fontBtn".*?</button>', '', s, count=1, flags=re.S)
s = re.sub(r'<div id="fontPanel".*?<span class="reading-status"[^>]*>[^<]*</span></div>', '', s, count=1, flags=re.S)
s = s.replace('<button class="menu-toggle" type="button"', FONT + '<button class="menu-toggle" type="button"', 1)
s = s.replace('</header>', PANEL + '</header>', 1)
rt = (ROOT / 'assets' / 'css' / 'reading-type.css').read_text(encoding='utf-8')
rules = [r.replace('html[data-reading] ', '') for r in re.findall(r'html\[data-reading\] [^{}]*(?:reading-|data-reading-panel)[^{}]*\{[^}]*\}', rt)]
ZOOM = {'small': .94, 'large': 1.08, 'xlarge': 1.16, 'max': 1.25}
(ROOT / 'signal' / 'assets' / 'signal-reading.css').write_text(
    '/* 생성: scripts/signal_commercial/build.py — KeepTrend 글자크기 패널(assets/css/reading-type.css) + Signal 배율 */\n'
    ':root{--rt-blue:#23306b}\n' + '\n'.join(rules) + '\n'
    + ''.join(f'html[data-font={k}] main,html[data-font={k}] footer{{zoom:{z}}}\n' for k, z in ZOOM.items()), encoding='utf-8')
for tag in (r'<script src="/assets/js/reading-type.js[^"]*"></script>', r'<link rel="stylesheet" href="assets/signal-reading.css\?v=[^"]*">'):
    s = re.sub(tag, '', s)
s = s.replace('</head>', f'<script src="/assets/js/reading-type.js?v={V}"></script><link rel="stylesheet" href="assets/signal-reading.css?v={V}"></head>', 1)

# --- 하위 화면(뷰): 메인에는 요약만, 주제별 상세는 #view 로 (signal-media.js 뷰 전환 확장) ---
views = {v['id']: v['sections'] for v in D['views']}
hide = ','.join(f'#{x}' for v in views.values() for x in v)
s = re.sub(r'<style id="cm-views">.*?</style>', '', s, flags=re.S)
s = s.replace('</head>', f'<style id="cm-views">html:not([data-sx-view]) main>section:is({hide}){{display:none}}</style></head>', 1)
mp = ROOT / 'signal' / 'assets' / 'signal-media.js'
mj = mp.read_text(encoding='utf-8')
V_ALL = {'solutions': ['solutions'], 'radar-all': ['industries', 'dashboard', 'news'], 'my-workspace': ['workspace'], **views}
L_ALL = {'dashboard': 'radar-all', 'news': 'radar-all', 'industries': 'radar-all', 'workspace': 'my-workspace', **D['legacy']}
mj = re.sub(r'const VIEWS = \{.*?\};', 'const VIEWS = ' + json.dumps(V_ALL, ensure_ascii=False) + ';', mj, count=1)
mj = re.sub(r'const LEGACY = \{.*?\};', 'const LEGACY = ' + json.dumps(L_ALL, ensure_ascii=False) + ';', mj, count=1)
mp.write_text(mj, encoding='utf-8')
s = re.sub(r'assets/signal-media.js\?v=[^"]*"', 'assets/signal-media.js?v=20261216-solutions1"', s)

# --- 바닥글 링크 ---
FOOT = ('<p class="cm-foot"><a href="agents/">AI 영업팀</a> · <a href="ax/">AX 전환교육</a> · <a href="/signal/sales-lab/">해외영업 실습실</a> · <a href="gtm/">국가별 GTM</a> · <a href="cases/">분석 사례</a> · '
        '<a href="#my-workspace">나의 영업관리</a> · <a href="#pricing">요금제</a> · <a href="#contact">도입 신청</a></p>')
s = re.sub(r'<p class="cm-foot">.*?</p>', '', s, flags=re.S)
s = s.replace('<footer><div class="wrap"><strong>KeepSignal · A Keep121 service</strong>', '<footer><div class="wrap"><strong>KeepSignal · A Keep121 service</strong>' + FOOT, 1)
assert 'cm-foot' in s

# --- 자산 --- (고객 여정 렌더러는 commercial 렌더러로 대체)
s = re.sub(r'<script src="assets/signal-journey.js\?v=[^"]*"[^>]*></script>', '', s)
s = re.sub(r'<link rel="stylesheet" href="assets/signal-commercial.css\?v=[^"]*">', '', s)
s = s.replace('</head>', f'<link rel="stylesheet" href="assets/signal-commercial.css?v=20261216-saleslab"></head>', 1)
s = re.sub(r'<script src="assets/signal-commercial.js\?v=[^"]*" defer></script>', '', s)
s = s.replace('</body>', f'<script src="assets/signal-commercial.js?v=20261214-book" defer></script></body>', 1)
s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="중소기업의 AI 해외영업팀 KeepSignal. 해외 기업의 투자·증설·입찰 신호를 매일 찾아 지금 연락할 고객과 제안 방법을 정리합니다. 월 9.9만원 구독, 전문가 대행, 수출바우처 결제.">', s, count=1)
P.write_text(s, encoding='utf-8')
print('restructured signal/index.html:', ' → '.join(home), '| subs:', ', '.join(subs))

# Keep the seasonal hero when regenerating commercial/home sections.
import sys
sys.path.insert(0, str(ROOT / 'scripts'))
from holiday_theme import apply_file
apply_file(P, 'signal')
