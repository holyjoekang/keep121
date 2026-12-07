"""KeepExpert: split the long landing into menu pages (2026-12-07).

/expert/               home: hero (3D collection) + value + explore cards
/expert/showcase.html  제작 사례: screen viewer + profile studies
/expert/network.html   전문가 네트워크: network map, photos, Daily Brief
/expert/start.html     제작 안내: process, plans, consultation form
Page bodies are fragments (landing.html, partials/*.htm) loaded by assets/expert.js.
Idempotent: re-splits from the sections present in landing.html + partials.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
EX = ROOT / 'expert'
PART = EX / 'partials'
VER = '20261207-pages'

PAGES = {
    'showcase': ('제작 사례', 'SHOWCASE', '실제 화면으로 보는<br><span class="kx-hl">전문가 홈페이지.</span>',
                 '데스크톱과 모바일 시안 화면, 그리고 공개자료로 만든 실제 인물 프로필 시안을 확인하세요.',
                 ['screens', 'showcase']),
    'network': ('전문가 네트워크', 'PROFESSIONAL NETWORK', '프로필에서 시작하는<br><span class="kx-hl">전문가 연결.</span>',
                '전문가 홈페이지를 바탕으로 한 협업 네트워크 구상과 개인 맞춤 Daily Brief, 글로벌 프로필을 소개합니다.',
                ['connect', 'network']),
    'start': ('제작 안내', 'HOW TO START', '자료에서 시작해<br><span class="kx-hl">상담까지.</span>',
              '제작 과정과 범위를 확인하고 상담을 요청하세요. 기존 이력서가 있다면 그 자료에서 시작합니다.',
              ['process', 'plans', 'brief']),
}
NAV = [('home', '/expert/', '서비스 소개'), ('demos', '/expert/demos/', '디자인 컬렉션'),
       ('showcase', '/expert/showcase.html', '제작 사례'), ('network', '/expert/network.html', '전문가 네트워크')]
MOVED = {'screens': 'showcase.html', 'showcase': 'showcase.html', 'sample-gallery': 'demos/', 'connect': 'network.html',
         'network': 'network.html', 'process': 'start.html', 'plans': 'start.html', 'brief': 'start.html'}

EXPLORE = [
    ('/expert/demos/', 'assets/screens/collection.webp', '12가지 디자인 컬렉션 화면', 'DESIGNS', '디자인 컬렉션',
     '교수부터 창업가, 학생까지 12가지 직업별 디자인을 둘러보세요.'),
    ('/expert/showcase.html', 'assets/screens/mjsong.webp', '송명주 프로필 시안 화면', 'SHOWCASE', '제작 사례',
     '데스크톱·모바일 화면과 한국어·글로벌 프로필 시안을 확인하세요.'),
    ('/expert/network.html', 'assets/network/network-map.webp', '가상 전문가들이 연결된 네트워크 지도', 'NETWORK', '전문가 네트워크',
     '프로필로 시작하는 협업 구상과 개인 맞춤 Daily Brief를 소개합니다.'),
    ('/expert/start.html', 'assets/screens/studio.webp', '템플릿 편집 스튜디오 화면', 'START', '제작 안내·상담',
     '제작 과정과 범위를 확인하고 바로 상담을 요청하세요.'),
]


def sections(html):
    """Top-level <section id=...> blocks keyed by id (nested profile-group sections kept inside)."""
    out, pos = {}, 0
    for m in re.finditer(r'<section class="[^"]*" id="([\w-]+)"', html):
        start = m.start()
        depth, i = 0, start
        for t in re.finditer(r'<(/?)section\b', html[start:]):
            depth += -1 if t.group(1) else 1
            if depth == 0:
                end = start + t.end() + 1
                break
        out[m.group(1)] = html[start:end]
    return out


def tail(html):
    i = html.find('<aside class="home-link">')
    return html[i:] if i >= 0 else ''


def page_hero(title, eyebrow, h1, lead):
    return (f'<section class="kx-page-hero"><div class="wrap"><nav class="kx-crumb" aria-label="현재 위치"><a href="/expert/">KeepExpert</a>'
            f'<span aria-hidden="true">/</span><span aria-current="page">{title}</span></nav><p class="eyebrow">{eyebrow}</p>'
            f'<h1>{h1}</h1><p class="lead">{lead}</p></div></section>')


def cta_band():
    return ('<section class="kx-cta"><div class="wrap"><div><p class="eyebrow">LET YOUR EXPERTISE BE SEEN</p>'
            '<h2>이제 당신의 전문성을 소개할 차례입니다.</h2></div><div class="actions"><a class="button" href="/expert/start.html#brief">제작 상담 요청</a>'
            '<a class="button ghost" href="/expert/templates.html#studio">편집 체험</a></div></div></section>')


def explore():
    cards = ''.join(
        f'<a class="kx-explore-card" href="{href}"><figure><img src="{img}" width="1200" height="750" loading="lazy" decoding="async" alt="{alt}"></figure>'
        f'<div><span class="value-label">{en}</span><h3>{title}</h3><p>{desc}</p><span class="study-link">자세히 보기 →</span></div></a>'
        for href, img, alt, en, title, desc in EXPLORE)
    return ('<section class="section kx-explore" id="explore"><div class="wrap"><div class="section-head"><div><p class="eyebrow">EXPLORE KEEPEXPERT</p>'
            '<h2>필요한 내용만,<br><span class="kx-hl">메뉴별로 살펴보세요.</span></h2></div><p>디자인, 제작 사례, 전문가 네트워크, 제작 안내를 각 페이지에 정리했습니다.</p></div>'
            f'<div class="kx-explore-grid">{cards}</div></div></section>')


def build():
    PART.mkdir(exist_ok=True)
    land = (EX / 'landing.html').read_text(encoding='utf-8')
    pool = sections(land)
    for f in PART.glob('*.htm'):
        pool.update(sections(f.read_text(encoding='utf-8')))
    foot = tail(land) or tail((PART / 'start.htm').read_text(encoding='utf-8'))
    foot = foot.replace('<a href="#brief">홈페이지 제작 상담</a>', '<a href="/expert/start.html#brief">홈페이지 제작 상담</a>')
    foot = re.sub(r'<a href="(demos/|templates\.html|brief/)"', r'<a href="/expert/\1"', foot)
    hero = re.search(r'<section class="hero".*?</section>', land, re.S).group(0)
    hero = re.sub(r'href="(demos/|templates\.html)', r'href="/expert/\1', hero)
    home = hero + pool['service'] + explore() + cta_band() + foot
    (EX / 'landing.html').write_text(home, encoding='utf-8')
    for key, (title, eyebrow, h1, lead, ids) in PAGES.items():
        body = page_hero(title, eyebrow, h1, lead) + ''.join(pool[i] for i in ids)
        body = re.sub(r'(src|href)="(?!/|https?:|mailto:|#)([^"]+)"', r'\1="/expert/\2"', body)
        body = body.replace('href="/expert/#brief"', 'href="#brief"')
        if key != 'start':
            body += cta_band()
        (PART / f'{key}.htm').write_text(body + foot, encoding='utf-8')
    shells()
    script_and_links()


def nav_html(active):
    links = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if k == active else ""}>{t}</a>' for k, h, t in NAV)
    return f'<nav class="nav" id="site-nav" aria-label="주 메뉴">{links}<a class="nav-cta" href="/expert/start.html">제작 상담</a></nav>'


def shells():
    idx = EX / 'index.html'
    s = idx.read_text(encoding='utf-8')
    s = re.sub(r'<nav class="nav" id="site-nav".*?</nav>', nav_html('home'), s, count=1, flags=re.S)
    s = re.sub(r'(keep121-look\.css|assets/expert\.js)\?v=[\w-]+', rf'\1?v={VER}', s)
    s = s.replace('href="design.css"', 'href="/expert/design.css"').replace('href="home-premium.css"', 'href="/expert/home-premium.css"')
    s = re.sub(r'href="expert\.css', 'href="/expert/expert.css', s)
    s = s.replace('href="keep121-look.css', 'href="/expert/keep121-look.css').replace('src="assets/expert.js', 'src="/expert/assets/expert.js')
    idx.write_text(s, encoding='utf-8')
    for key, (title, *_rest) in PAGES.items():
        p = s.replace('<html lang="ko" class="keep-product">', f'<html lang="ko" class="keep-product" data-page="{key}">', 1)
        p = re.sub(r'<nav class="nav" id="site-nav".*?</nav>', nav_html(key), p, count=1, flags=re.S)
        p = re.sub(r'<title>[^<]*</title>', f'<title>{title} | KeepExpert</title>', p, count=1)
        p = re.sub(r'<main id="main">.*?</main>', f'<main id="main"><div class="wrap load-state"><h1>{title}</h1>'
                   '<p><a href="/expert/">KeepExpert 홈</a> · <a href="/expert/demos/">디자인 컬렉션</a> · <a href="mailto:holyjoekang@gmail.com?subject=KeepExpert">제작 상담</a></p>'
                   '<p id="loadStatus" role="status">페이지를 불러오고 있습니다.</p></div></main>', p, count=1, flags=re.S)
        (EX / f'{key}.html').write_text(p, encoding='utf-8')


def script_and_links():
    j = EX / 'assets' / 'expert.js'
    t = j.read_text(encoding='utf-8')
    if 'dataset.page' not in t:
        t = t.replace("const main = document.getElementById('main');\ntry {\n  const url = new URL('../landing.html', import.meta.url);",
                      "const main = document.getElementById('main');\n"
                      "const page = document.documentElement.dataset.page || 'home';\n"
                      f"const moved = {MOVED!r};\n"
                      "const hashId = location.hash.slice(1);\n"
                      "if (page === 'home' && moved[hashId]) location.replace(moved[hashId] + (moved[hashId].endsWith('/') ? '' : location.search + location.hash));\n"
                      "if (page === 'home' && !hashId && new URLSearchParams(location.search).get('template')) location.replace('start.html' + location.search + '#brief');\n"
                      "try {\n  const url = new URL(page === 'home' ? '../landing.html' : `../partials/${page}.htm`, import.meta.url);", 1)
        t = t.replace("  const template = new URLSearchParams(location.search).get('template');\n  if (template) document.getElementById('preferredTemplate').value",
                      "  const template = new URLSearchParams(location.search).get('template');\n  if (template && document.getElementById('preferredTemplate')) document.getElementById('preferredTemplate').value", 1)
        t = t.replace("  import('./profile-orbit.js", "  if (document.querySelector('.profile-stage')) import('./profile-orbit.js", 1)
    t = re.sub(r"url\.searchParams\.set\('v','[\w-]+'\)", f"url.searchParams.set('v','{VER}')", t)
    t = re.sub(r'landing-media\.js\?v=[\w-]+', f'landing-media.js?v={VER}', t)
    j.write_text(t, encoding='utf-8')
    fixes = {
        EX / 'assets' / 'templates.js': [("'./?template='", "'./start.html?template='")],
        EX / 'demos' / 'index.html': [('href="../#plans"', 'href="../start.html#plans"')],
        EX / 'mjsong' / 'index.html': [('href="../#brief"', 'href="../start.html#brief"')],
        EX / 'bycho' / 'en.html': [('href="/expert/#showcase"', 'href="/expert/showcase.html#showcase"')],
        EX / 'bycho' / 'zh.html': [('href="/expert/#showcase"', 'href="/expert/showcase.html#showcase"')],
        EX / 'brief' / 'index.html': [('href="/expert/#network"', 'href="/expert/network.html#network"')],
    }
    for path, reps in fixes.items():
        s = path.read_text(encoding='utf-8')
        for a, b in reps:
            s = s.replace(a, b)
        path.write_text(s, encoding='utf-8')
    css = EX / 'keep121-look.css'
    c = css.read_text(encoding='utf-8')
    marker = '/* pages (2026-12-07) */'
    c = c.split(marker)[0] + marker + PAGE_CSS
    css.write_text(c, encoding='utf-8')


PAGE_CSS = r"""
.kx-page-hero{background:linear-gradient(90deg,rgba(14,18,38,.97),rgba(14,18,38,.88) 55%,rgba(27,35,71,.75)),var(--kx-hero-photo,none) center/cover no-repeat,#0E1226;color:#fff;padding:64px 0 56px}
.kx-page-hero h1{color:#fff;font-size:clamp(30px,4vw,50px);line-height:1.3;letter-spacing:-.04em;margin:10px 0 16px}
html.keep-product .kx-page-hero .kx-hl{color:var(--kx-glow)}
html.keep-product .kx-page-hero .eyebrow{color:var(--kx-glow)}
.kx-page-hero .lead{color:#d6dcef;max-width:640px;font-size:clamp(15px,1.4vw,18px);line-height:1.85;margin:0}
.kx-crumb{display:flex;gap:8px;font-size:13px;color:#9ba6c1;margin-bottom:18px}.kx-crumb a{color:#d6dcef}
html.keep-product .nav a[aria-current=page]{color:#fff;box-shadow:inset 0 -2px 0 var(--kx-dawn)}
.kx-explore{background:var(--kx-soft)}
.kx-explore-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.kx-explore-card{display:flex;flex-direction:column;background:#fff;border:1px solid var(--kx-line);border-radius:var(--kx-r);overflow:hidden;box-shadow:var(--kx-shadow);color:var(--kx-ink);text-decoration:none;transition:transform .25s,box-shadow .25s}
.kx-explore-card:hover,.kx-explore-card:focus-visible{transform:translateY(-3px);box-shadow:0 18px 48px rgba(20,26,46,.12)}
.kx-explore-card figure{margin:0;aspect-ratio:16/10;overflow:hidden;border-bottom:1px solid var(--kx-line);background:#e6e9f4}
.kx-explore-card img{width:100%;height:100%;object-fit:cover;object-position:top}
.kx-explore-card>div{padding:16px 20px 22px;display:grid;gap:6px}
.kx-explore-card h3{font-size:20px;margin:2px 0}.kx-explore-card p{color:var(--kx-muted);font-size:14.5px;line-height:1.7;margin:0}
.kx-explore-card .study-link{margin-top:8px;color:var(--kx-indigo);font-weight:700;font-size:14px;border:0}
.kx-cta{background:linear-gradient(120deg,#1B2347,#23306B);color:#fff;padding:56px 0}
.kx-cta .wrap{display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap}
.kx-cta h2{color:#fff;font-size:clamp(22px,2.6vw,32px);margin-top:8px}.kx-cta .eyebrow{color:var(--kx-dawn)}
.kx-cta .actions{display:flex;gap:10px;flex-wrap:wrap}
html.keep-product .kx-cta .button{background:#fff;color:var(--kx-indigo);border-color:#fff}
html.keep-product .kx-cta .button.ghost{background:transparent;color:#fff;border-color:#9ba6c1}
@media(max-width:1100px){.kx-explore-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.kx-explore-grid{grid-template-columns:1fr}.kx-page-hero{padding:44px 0 40px}.kx-explore-card figure{aspect-ratio:16/8}}
"""

if __name__ == '__main__':
    build()
    print('KeepExpert pages:', ', '.join(['/expert/'] + [f'/expert/{k}.html' for k in PAGES]))
