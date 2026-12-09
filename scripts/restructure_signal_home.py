"""KeepSignal home restructure (2026-12-09, V0.7).

Main page = concise story:  hero → 01 how it works → 02 results (Top 5 per customer type)
→ 03 real cases → 04 GTM country modules (add-on) → 05 pilot & pricing.
Tool views move to hash sub-pages rendered by assets/signal-media.js:
  #radar-all     → industry map + full opportunity radar + related news
  #my-workspace  → watchlist and manual signal workspace
Idempotent. Run after scripts/upgrade_signal_design.py and scripts/gtm/update_home.py.
Run: python3 scripts/restructure_signal_home.py
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
P = ROOT / 'signal' / 'index.html'
VER = '20261209-gtm-module'
BOOK = 'https://holyjoekang.github.io/joyhouse/global-sales-book.html'

h = P.read_text(encoding='utf-8')


def section(html, sid):
    m = re.search(r'<section id="%s"[^>]*>.*?</section>' % re.escape(sid), html, re.S)
    assert m, sid
    return m.group(0)


# 1. results block shows a Top 5 per customer type
h = h.replace('top=(matched.length?matched:ranked).slice(0,3);', 'top=(matched.length?matched:ranked).slice(0,5);', 1)

# 2. hero: concise promise, live stats, two clear paths
hero = re.search(r'<section class="hero">.*?</section>', h, re.S).group(0)
new_hero = re.sub(r'<p>한국·중국·아시아의 기업 공개 신호를.*?</p>',
                  '<p>한국·중국·아시아 기업의 공개 발표를 매일 두 번 확인해, <strong>우리 회사가 지금 제안할 곳과 제안 내용</strong>을 근거와 함께 정리합니다.</p>', hero, count=1, flags=re.S)
new_hero = re.sub(r'<div class="hero-actions">.*?</div>',
                  '<div class="hero-actions"><a class="btn" href="#myprofile">내 업종 결과 보기 →</a><a class="btn secondary" href="#cases">실제 사례 보기</a></div>', new_hero, count=1, flags=re.S)
new_hero = re.sub(r'<div class="hero-visual">.*?</div></div></section>',
                  '<div class="hero-visual"><div id="sxStats" class="sx-stats" aria-label="현재 피드 현황"></div></div></div></section>', new_hero, count=1, flags=re.S)
h = h.replace(hero, new_hero, 1)

# 3. how it works (absorbs the old method section as a detail)
if 'id="how"' not in h:
    old = section(h, 'method')
    workflow = re.search(r'<div class="workflow">.*</div>(?=</div></section>)', old, re.S).group(0)
    HOW = ('<section id="how" class="section"><div class="wrap"><span class="kicker light">01 / HOW IT WORKS</span>'
           '<h2>공개 발표 한 건이 제안 한 장이 되기까지</h2>'
           '<p class="section-lead">사람이 하던 해외 영업 리서치를 네 단계로 나눠, 매일 같은 기준으로 반복합니다.</p>'
           '<ol class="sx-how">'
           '<li><span class="sx-step">1</span><b>수집</b><p>기업 뉴스룸·정부·공시·입찰 원문을 하루 2회(00시·12시 KST) 확인하고 날짜와 출처를 검증합니다.</p></li>'
           '<li><span class="sx-step">2</span><b>평가</b><p>고객 적합성·수요·시점·접근성·가치·근거 6개 기준 100점으로 우리 회사 기준 우선순위를 매깁니다.</p></li>'
           '<li><span class="sx-step">3</span><b>제안</b><p>왜 이 회사인지, 왜 지금인지, 무엇을 제안할지, 첫 질문은 무엇인지 브리프 한 장으로 정리합니다.</p></li>'
           '<li><span class="sx-step">4</span><b>실행</b><p>공식 접점과 7일 실행 계획을 제시합니다. 연락은 이용자가 직접 하며 자동 발송하지 않습니다.</p></li>'
           '</ol>'
           '<details id="method" class="sx-method"><summary>점수 기준과 품질 원칙 자세히</summary>' + workflow + '</details>'
           '</div></section>')
    h = h.replace(old, '', 1)
    h = h.replace('<section id="gtm-intro"', HOW + '<section id="gtm-intro"', 1)

# 4. real cases (rendered from cases.json + signals.json + media.json)
if 'id="cases"' not in h:
    CASES = ('<section id="cases" class="section"><div class="wrap"><span class="kicker light">03 / REAL CASES</span>'
             '<h2>실제 공개 발표로 본 제안 사례</h2>'
             '<p class="section-lead">실제 기업 발표에서 KeepSignal이 만든 판단과 제안 예시입니다. 고객사 계약 사례가 아니며, 수요는 검증 전 가설입니다.</p>'
             '<div id="sxCases" class="sx-cases"></div></div></section>')
    h = h.replace('<section id="gtm-intro"', CASES + '<section id="gtm-intro"', 1)

# 5. order: main story first, then sub-page sections
names = ['how', 'myprofile', 'cases', 'gtm-intro', 'pricing', 'industries', 'dashboard', 'news', 'workspace']
blocks = {n: section(h, n) for n in names}
for n in names:
    h = h.replace(blocks[n], '', 1)
hero_end = h.index('</section>', h.index('<section class="hero">')) + len('</section>')
sub = {'industries', 'dashboard', 'news', 'workspace'}
ordered = ''.join(re.sub(r'class="section(?: sx-sub)?"', 'class="section sx-sub"', blocks[n], count=1) if n in sub else blocks[n] for n in names)
h = h[:hero_end] + ordered + h[hero_end:]

# 6. section labels
rep = [
    ('<span class="kicker light">01 / YOUR BUSINESS CONTEXT</span><h2>내 고객 유형으로 기회 시뮬레이션</h2>',
     '<span class="kicker light">02 / RESULTS</span><h2>고객 유형을 고르면 바로 나오는 Top 5</h2>'),
    ('유형을 누르면 가상 회사의 목표와 추천 기회 최대 3건이 즉시 바뀝니다. 내 회사에 맞게 수정할 수도 있습니다.',
     '결과물은 우리 회사 기준 Top 5 기회와 기회별 제안 브리프입니다. 유형을 누르면 즉시 바뀌고, 회사·상품·목표를 직접 입력할 수도 있습니다.'),
    ('<span class="kicker light">CHINA GO-TO-MARKET</span>', '<span class="kicker light">04 / CHINA GTM</span>'),
    ('<span class="kicker light">02 / INDUSTRY MAP</span>', '<span class="kicker light">INDUSTRY MAP</span>'),
    ('<span class="kicker light">03 / OPPORTUNITY RADAR</span>', '<span class="kicker light">OPPORTUNITY RADAR</span>'),
    ('<span class="kicker light">04 / RELATED NEWS</span>', '<span class="kicker light">RELATED NEWS</span>'),
]
for a, b in rep:
    h = h.replace(a, b, 1)
if '05 / PILOT' not in h:
    h = h.replace('<section id="pricing" class="section"><div class="wrap"><h2>', '<section id="pricing" class="section"><div class="wrap"><span class="kicker light">05 / PILOT &amp; PRICING</span><h2>', 1)
if 'id="my-workspace"' not in h:
    h = h.replace('<section id="workspace" class="section sx-sub"><div class="wrap"><h2>',
                  '<section id="workspace" class="section sx-sub"><div class="wrap"><span id="my-workspace" class="sx-anchor"></span><a class="sx-view-back" href="#">← KeepSignal 메인으로</a><span class="kicker light">WORKSPACE</span><h2>', 1)
h = h.replace('<a class="sx-radar-back" href="#">', '<a class="sx-radar-back sx-view-back" href="#">', 1) if 'sx-radar-back sx-view-back' not in h else h

# 6b. GTM becomes a per-country add-on module (content rendered by signal-media.js from gtm-modules.json)
GTM = ('<section id="gtm-intro" class="section"><div class="wrap"><span class="kicker light">04 / GTM MODULE · ADD-ON</span>'
       '<h2>국가별 GTM 모듈: 진출할 나라만 더하세요</h2>'
       '<p class="section-lead">기본 KeepSignal 구독 위에 국가 단위로 추가하는 부가 서비스입니다. 국가마다 타깃 기업 우선순위, 원문 근거, 접촉 순서를 담은 진입 브리프를 만들며, 국가별로 요금이 추가됩니다.</p>'
       '<div id="sxGtm" class="sx-gtm" aria-live="polite"></div></div></section>')
h = re.sub(r'<section id="gtm-intro" class="section">.*?</section>', lambda m: GTM, h, count=1, flags=re.S)
PLAN = ('<article class="plan sx-addon"><span class="tag manual">부가 서비스</span><h3>GTM 국가 모듈</h3><p class="price">국가당 추가<small> · 범위 협의</small></p>'
        '<ul><li>국가별 타깃 Top 10·근거 원장</li><li>접촉 순서·첫 질문</li></ul><a class="btn" href="#gtm-intro">국가 선택하기</a></article>')
if 'sx-addon' not in h:
    i = h.index('</div><p class="small">Free 외 요금제는')
    h = h[:i] + PLAN + h[i:]

# 7. menu: story order + tools
NAV = ('<nav class="nav" id="site-nav" aria-label="주 메뉴"><a href="#how">서비스 방식</a><a href="#myprofile">결과 미리보기</a>'
       '<a href="#cases">실제 사례</a><a href="#gtm-intro">GTM 모듈</a><a href="#radar-all">전체 기회</a><a href="#my-workspace">워크스페이스</a>'
       '<a href="#pricing">요금제</a><a href="../related.html">Keep Family ↗</a></nav>')
h = re.sub(r'<nav class="nav" id="site-nav" aria-label="주 메뉴">.*?</nav>', NAV, h, count=1, flags=re.S)

# 8. asset versions
h = re.sub(r'signal-look\.css\?v=[^"]+', 'signal-look.css?v=' + VER, h)
h = re.sub(r'signal-media\.js\?v=[^"]+', 'signal-media.js?v=' + VER, h)
IB = '<span class="kicker light">INDUSTRY MAP</span>'
if 'sx-view-back" href="#">← KeepSignal 메인으로</a>' + IB not in h:
    h = h.replace(IB, '<a class="sx-view-back" href="#">← KeepSignal 메인으로</a>' + IB, 1)
assert BOOK in h
P.write_text(h, encoding='utf-8')
print('ok', [m.group(1) for m in re.finditer(r'<section (?:id="([^"]+)"|class="hero")', h)])

# --- V0.7 CSS (idempotent block) ---
CSS = P.parent / 'assets' / 'signal-look.css'
MARK = '/* V0.7 structure */'
css = CSS.read_text(encoding='utf-8')
css = css.split('\n' + MARK)[0]
css = css.replace('html.sx-radar-full main>section:not(#dashboard){display:none}', '')
css += '\n' + MARK + '\n' + '''main>section.sx-sub{display:none}
html[data-sx-view] main>section.sx-in-view{display:block}
html[data-sx-view] main>section:not(.sx-in-view){display:none}
html[data-sx-view] main>section.sx-in-view:first-of-type,html[data-sx-view] #industries{padding-top:28px}
html[data-sx-view] footer .sx-credits{display:none}
.sx-view-back{display:table;margin:0 0 14px;font-weight:700;font-size:14px}
html:not([data-sx-view]) .sx-view-back{display:none}
html[data-sx-view="radar-all"] #dashboard .sx-radar-back{display:none}
.sx-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 14px}
.sx-stats div{background:#ffffff10;border:1px solid #ffffff26;border-radius:14px;padding:12px 12px 10px}
.sx-stats b{display:block;color:#fff;font-size:26px;line-height:1.15;font-weight:800;letter-spacing:-.5px}
.sx-stats span{display:block;color:#c3cbe4;font-size:12.5px;line-height:1.4;margin-top:4px}
.sx-stats p{grid-column:1/-1;margin:0!important;font-size:12px!important;color:#aab4d4!important}
.sx-how{list-style:none;margin:0 0 16px;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;counter-reset:none}
.sx-how li{position:relative;background:#fff;border:1px solid var(--sx-line);border-radius:var(--sx-r);padding:18px 18px 16px;box-shadow:var(--sx-shadow)}
.sx-how li:not(:last-child)::after{content:"→";position:absolute;right:-12px;top:22px;width:12px;text-align:center;color:var(--sx-sky);font-weight:800}
.sx-step{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:var(--sx-indigo);color:#fff;font-weight:800;font-size:14px;margin-right:8px}
.sx-how b{font-size:18px;color:var(--sx-ink)}
.sx-how p{margin:10px 0 0;color:var(--sx-muted);font-size:14px;line-height:1.6}
.sx-method{border:1px solid var(--sx-line);border-radius:14px;background:#fff;padding:0 16px}
.sx-method summary{cursor:pointer;padding:13px 0;font-weight:700;color:var(--sx-indigo)}
.sx-method[open]{padding-bottom:16px}
.sx-cases{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.sx-case{display:flex;flex-direction:column;background:#fff;border:1px solid var(--sx-line);border-radius:var(--sx-r);overflow:hidden;box-shadow:var(--sx-shadow);min-width:0}
.sx-case-media{position:relative;height:120px;background:linear-gradient(135deg,var(--sx-indigo),var(--sx-sky)) center/cover;display:flex;align-items:flex-end;justify-content:space-between;gap:8px;padding:12px}
.sx-case-media::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,18,38,.05),rgba(14,18,38,.65))}
.sx-case-media>*{position:relative}
.sx-case-media .sx-ind-label{color:#fff;font-weight:700;font-size:13px;background:rgba(14,18,38,.55);padding:4px 9px;border-radius:999px}
.sx-case-body{padding:16px 18px 18px;display:flex;flex-direction:column;flex:1}
.sx-case-body h3{margin:0 0 10px;font-size:19px;letter-spacing:-.3px}
.sx-case-flow{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:9px;flex:1}
.sx-case-flow li{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;font-size:14px;line-height:1.55;color:var(--sx-ink);overflow-wrap:anywhere}
.sx-case-flow li b{font-size:12px;color:var(--sx-sky);font-family:"IBM Plex Mono",ui-monospace,monospace;padding-top:2px}
.sx-case-flow small{display:block;color:var(--sx-muted);font-size:12.5px;margin-top:2px}
.sx-case-actions{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;font-size:14px;font-weight:700}
.sx-cases-more{grid-column:1/-1;margin:4px 0 0;text-align:right}
.sx-gtm-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:18px;align-items:start}
.sx-gtm-h{margin:0 0 10px;font-size:16px}
.sx-gtm-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.sx-gtm-row{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:12px;align-items:center;background:#fff;border:1px solid var(--sx-line);border-radius:14px;padding:11px 14px}
.sx-gtm-row:hover,.sx-gtm-row:focus-visible{border-color:var(--sx-sky)}
.sx-gtm-row.on{border:2px solid var(--sx-indigo);padding:10px 13px;box-shadow:var(--sx-shadow)}
.sx-gtm-rank{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:var(--sx-soft);color:var(--sx-indigo);font-weight:800}
.sx-gtm-row.done .sx-gtm-rank{background:#087d69;color:#fff}
.sx-gtm-txt b{display:block;font-size:16px}
.sx-gtm-txt small,.sx-gtm-meta small{display:block;color:var(--sx-muted);font-size:12.5px;line-height:1.45}
.sx-gtm-meta{text-align:right;white-space:nowrap}
.sx-gtm-st{display:inline-block;font-style:normal;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;background:#eef2fa;color:var(--sx-indigo)}
.sx-gtm-st.done{background:#e7f3ef;color:#086f5b}
.sx-gtm-st.next{background:#fff1d9;color:#855000}
.sx-gtm-mapbox{background:#fff;border:1px solid var(--sx-line);border-radius:var(--sx-r);overflow:hidden;box-shadow:var(--sx-shadow)}
.sx-gtm-map{aspect-ratio:4/3;background:var(--sx-soft)}
.sx-gtm-map iframe{display:block;width:100%;height:100%;border:0}
.sx-gtm-cap{padding:10px 16px 0;font-size:13px;color:var(--sx-muted)}
.sx-gtm-cap b{color:var(--sx-ink)}
.sx-gtm-inc{display:flex;flex-wrap:wrap;gap:6px;padding:10px 16px 0;align-items:center}
.sx-gtm-inc span{font-size:12px;font-weight:700;color:var(--sx-sky);margin-right:4px}
.sx-gtm-inc em{font-style:normal;font-size:12.5px;background:var(--sx-soft);padding:4px 9px;border-radius:6px;color:var(--sx-indigo)}
.sx-gtm-act{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:14px 16px 16px}
.sx-gtm-act small{color:var(--sx-muted);font-size:13px}
#gtm-intro>.wrap>.small{margin-top:12px}
.plan.sx-addon{border:1px dashed var(--sx-sky);background:#fbfcff}
@media(max-width:1020px){.sx-gtm-grid{grid-template-columns:1fr}.sx-gtm-mapbox{order:-1}}
@media(max-width:640px){.sx-gtm-row{grid-template-columns:30px minmax(0,1fr);gap:10px}.sx-gtm-meta{grid-column:2;text-align:left;white-space:normal;display:flex;gap:8px;align-items:center}.sx-gtm-rank{width:30px;height:30px}.sx-gtm-map{aspect-ratio:16/11}}
@media(max-width:1020px){.sx-how{grid-template-columns:repeat(2,minmax(0,1fr))}.sx-how li:nth-child(2)::after{content:none}.sx-cases{grid-template-columns:1fr 1fr}}
@media(max-width:820px){.hero-visual:has(.sx-stats){display:block;padding:12px;border-radius:14px}.hero-visual .sx-live{display:none}.sx-stats{margin:0}.sx-stats b{font-size:21px}.sx-stats span{font-size:11.5px}.sx-stats div{padding:9px}}
@media(max-width:640px){.sx-how,.sx-cases{grid-template-columns:1fr}.sx-how li::after{content:none!important}.sx-how li{padding:14px}.sx-case-media{height:96px}.sx-cases-more{text-align:left}}
'''
CSS.write_text(css, encoding='utf-8')
print('css ok')
