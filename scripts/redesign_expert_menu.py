"""KeepExpert home + menu redesign (2026-12-08).

Home (/expert/): hero → 경력의 나열에서, 전문성의 전달로 → 12가지 디자인 띠(상세 메뉴 연결)
→ 실제 사례 → (기존 유지) 제작 과정 · 부가서비스 · 제작 범위 · 상담.
New menu pages, rendered from fragments by assets/expert-page.js:
  /expert/network.html  전문가 네트워크 (확장 계획)
  /expert/about.html    회사 소개
Menu separates current services from the planned expansion; footer de-duplicated.
Idempotent: run on the PR 72 landing; re-running only refreshes shells/nav/CSS.
"""
from pathlib import Path
import json, re

ROOT = Path(__file__).resolve().parents[1]
EX = ROOT / 'expert'
PART = EX / 'partials'
VER = '20261208-menu'
MARK = 'data-kx-v3'

ARCH = ('<svg class="keep-ci-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="/assets/brand/keep-family.svg#Expert-mark"/></svg>'
        '<svg class="keep-ci-word" viewBox="-3 3 276 54" style="--ci-ratio:5.111111111111111" aria-hidden="true" focusable="false"><use href="/assets/brand/keep-family.svg#Expert-word"/></svg>')

# (key, href on home, href elsewhere, label, group)
NAV = [
    ('service', '#service', '/expert/#service', '서비스 소개', 'now'),
    ('designs', 'demos/', '/expert/demos/', '디자인 컬렉션', 'now'),
    ('cases', '#showcase', '/expert/#showcase', '실제 사례', 'now'),
    ('addon', '#network', '/expert/#network', '부가서비스', 'now'),
    ('network', 'network.html', '/expert/network.html', '전문가 네트워크', 'next'),
    ('about', 'about.html', '/expert/about.html', '회사 소개', 'company'),
]


def nav(active, home):
    out = []
    for key, h_home, h_other, label, group in NAV:
        href = h_home if home else h_other
        cur = ' aria-current="page"' if key == active else ''
        tag = '<small class="kx-soon">예정</small>' if group == 'next' else ''
        cls = f' class="kx-nav-{group}"' if group != 'now' else ''
        out.append(f'<a href="{href}"{cls}{cur}>{label}{tag}</a>')
    cta = '#brief' if home else '/expert/#brief'
    return f'<nav class="nav" id="site-nav" aria-label="주 메뉴">{"".join(out)}<a class="nav-cta" href="{cta}">제작 상담</a></nav>'


def footer():
    col = lambda title, links: f'<div class="footer-column"><h2>{title}</h2>' + ''.join(f'<a href="{h}">{t}</a>' for h, t in links) + '</div>'
    return ('<footer class="site-footer"><div class="wrap"><div class="footer-top kx-footer-top"><div>'
            f'<a class="brand keep-ci" href="/expert/" aria-label="KeepExpert 홈" data-tone="dark">{ARCH}</a>'
            '<p>쌓아온 전문성을, 당신의 홈페이지로.<br>EXPERTISE. EVIDENCE. CONNECTION.</p></div>'
            + col('현재 서비스', [('/expert/demos/', '12가지 디자인 컬렉션'), ('/expert/templates.html', '템플릿 편집 체험'),
                              ('/expert/#showcase', '실제 사례'), ('/expert/brief/', 'Daily Brief 부가서비스'), ('/expert/#brief', '홈페이지 제작 상담')])
            + col('확장 계획', [('/expert/network.html', '전문가 네트워크 (예정)')])
            + col('회사', [('/expert/about.html', '회사 소개'), ('/company.html', 'Keep121 회사 정보'), ('mailto:holyjoekang@gmail.com?subject=KeepExpert', '이메일 문의')])
            + col('KEEP FAMILY', [('/home/', 'KeepHome · 개인의 공간'), ('/keepnews/', 'KeepNews'), ('/keeptrend/', 'KeepTrend'), ('/related.html', '관련 서비스'), ('/', 'Keep121')])
            + '</div><div class="footer-bottom"><span>© 2026 KeepExpert · A Keep121 service</span><span>전문가 홈페이지 · 디지털 이력서 · 퍼스널 브랜딩</span></div></div></footer>')


def cut(s, start_pat):
    """Remove one top-level <section ...> (with nested sections) beginning at start_pat."""
    i = s.find(start_pat)
    if i < 0:
        return s, ''
    depth = 0
    for t in re.finditer(r'<(/?)section\b', s[i:]):
        depth += -1 if t.group(1) else 1
        if depth == 0:
            j = i + t.end() + 1
            return s[:i] + s[j:], s[i:j]
    raise ValueError(start_pat)


def collection():
    return ('<section class="section collection-section kx-collection" id="sample-gallery"><div class="wrap"><div class="section-head"><div>'
            '<p class="eyebrow">THE SIGNATURE COLLECTION</p><h2>같은 전문성도,<br><span class="kx-hl">나만의 인상으로.</span></h2></div>'
            '<p><b>연구실에서 무대까지, 모든 전문가의 홈페이지.</b><br>교수·연구자부터 창업가, 작가, 개발자, 인생 2막까지 12가지 직업별 디자인을 준비했습니다. 얼굴을 눌러 각 디자인을 열어 보세요.</p></div></div>'
            '<div class="kx-ribbon-track" data-ribbon aria-label="12가지 직업별 디자인"></div>'
            '<div class="wrap"><p class="fine">인물 사진은 모두 AI로 생성한 가상 인물이며, 경력과 실적은 가상 설정입니다.</p>'
            '<div class="actions"><a class="button" href="demos/">12가지 디자인 자세히 보기</a><a class="button ghost" href="templates.html#studio">내 프로필로 편집 체험</a></div></div></section>')


def patch_home():
    p = EX / 'landing.html'
    s = p.read_text(encoding='utf-8')
    if MARK in s:
        s = re.sub(r'<footer class="site-footer">.*?</footer>', footer(), s, count=1, flags=re.S)
        p.write_text(s, encoding='utf-8'); return
    s, _ = cut(s, '<section class="kx-ribbon"')
    s, connect = cut(s, '<section class="section kx-network" id="connect">')
    s, _ = cut(s, '<section class="section kx-screens" id="screens">')
    s, _ = cut(s, '<section class="section collection-section" id="sample-gallery">')
    s = s.replace('<section class="section examples" id="showcase">', collection() + f'<section class="section examples" id="showcase" {MARK}>', 1)
    # 실제 사례: clear wording, explicit links
    s = re.sub(r'(<section class="section examples" id="showcase"[^>]*><div class="wrap"><div class="section-head"><div>)<p class="eyebrow">[^<]*</p><h2>.*?</h2></div><p>.*?</p>',
               r'\1<p class="eyebrow">REAL CASES · 실제 사례</p><h2>실제 전문가의 경험을,<br><span class="kx-hl">하나의 브랜드로.</span></h2></div>'
               r'<p>실제 인물의 공개자료로 만든 전문가 홈페이지 사례입니다. 사이트를 직접 열어 구성과 읽는 흐름을 확인해 보세요.</p>', s, count=1, flags=re.S)
    s = s.replace('<a class="study" href=', '<a class="study kx-real" href=')
    s = re.sub(r'(<span class="study-link">)([^<]*)(</span>)', lambda m: m.group(1) + m.group(2).replace('보기', '사이트 바로가기') + ' →' + m.group(3), s)
    s = s.replace('<span class="value-label">MENTORING', '<span class="kx-badge">실제 사례</span><span class="value-label">MENTORING')
    s = s.replace('<span class="value-label">RESEARCH &amp; PRACTICE', '<span class="kx-badge">실제 사례</span><span class="value-label">RESEARCH &amp; PRACTICE')
    s = s.replace('<span class="value-label">RESEARCH & PRACTICE', '<span class="kx-badge">실제 사례</span><span class="value-label">RESEARCH & PRACTICE')
    s = s.replace('<span class="value-label">GLOBAL BUSINESS', '<span class="kx-badge">실제 사례</span><span class="value-label">GLOBAL BUSINESS')
    # 부가서비스 section: point the expansion line to the new menu page
    s = s.replace('<p class="network-plans">향후 확장 계획 · 전문 분야 탐색, 전문가 교류, 강의·자문 및 프로젝트 협업</p>',
                  '<p class="network-plans">향후 확장 계획 · 전문 분야 탐색, 전문가 교류, 강의·자문 및 프로젝트 협업 <a href="network.html">전문가 네트워크 계획 보기 →</a></p>', 1)
    s = re.sub(r'<footer class="site-footer">.*?</footer>', footer(), s, count=1, flags=re.S)
    p.write_text(s, encoding='utf-8')
    PART.mkdir(exist_ok=True)
    (PART / 'connect-source.htm').write_text(connect, encoding='utf-8')


def page_hero(crumb, eyebrow, h1, lead, badge=''):
    return (f'<section class="kx-page-hero"><div class="wrap"><nav class="kx-crumb" aria-label="현재 위치"><a href="/expert/">KeepExpert</a>'
            f'<span aria-hidden="true">/</span><span aria-current="page">{crumb}</span></nav>{badge}<p class="eyebrow">{eyebrow}</p>'
            f'<h1>{h1}</h1><p class="lead">{lead}</p></div></section>')


ROADMAP = [
    ('지금', 'NOW · 운영 중', '전문가 홈페이지', ['디지털 이력서 기반 전문가 홈페이지 제작', '12가지 직업별 디자인과 편집 체험', '부가서비스: 개인 맞춤 Daily Brief · 글로벌 프로필'], 'now'),
    ('다음', 'NEXT · 준비 중', '전문 분야 탐색 · 전문가 교류', ['분야·주제로 전문가 프로필 찾기', '프로필을 근거로 한 전문가 간 교류'], 'next'),
    ('이후', 'LATER · 구상', '강의 · 자문 · 프로젝트 협업', ['강의·자문 요청과 프로젝트 협업 연결', '공동연구·산학협력, 멘토링 시나리오'], 'later'),
]


def network_page():
    src = (PART / 'connect-source.htm').read_text(encoding='utf-8')
    grid = re.search(r'<figure class="kx-map".*?</figure>', src, re.S).group(0)
    road = ''.join(f'<li class="kx-road-{k}"><span class="kx-road-when">{w}</span><small>{en}</small><h3>{t}</h3><ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul></li>'
                   for w, en, t, items, k in ROADMAP)
    body = (page_hero('전문가 네트워크', 'PROFESSIONAL NETWORK · 확장 계획', '한 사람의 홈페이지가,<br><span class="kx-hl">전문가 네트워크의 시작으로.</span>',
                      'KeepExpert는 현재 전문가 홈페이지 제작 서비스를 운영하고 있습니다. 이 페이지는 그 다음 단계로 준비 중인 전문가 네트워크 구상을 소개합니다.',
                      '<span class="kx-plan kx-plan-hero">확장 계획 · 아직 제공하지 않는 기능입니다</span>')
            + '<section class="section kx-roadmap" id="roadmap"><div class="wrap"><div class="section-head"><div><p class="eyebrow">ROADMAP</p>'
              '<h2>현재 서비스에서,<br><span class="kx-hl">단계적으로 넓힙니다.</span></h2></div><p>신뢰할 수 있는 프로필이 쌓이면, 그 프로필을 근거로 전문가가 서로를 찾고 함께 일할 수 있도록 확장합니다. 일정은 확정되지 않았습니다.</p></div>'
              f'<ol class="kx-road">{road}</ol></div></section>'
            + '<section class="section kx-network" id="connect"><div class="wrap"><div class="section-head"><div><p class="eyebrow">SCENARIOS</p>'
              '<h2>이런 연결을<br><span class="kx-hl">준비하고 있습니다.</span></h2></div><p>아래는 확장 단계에서 지원하려는 협업 시나리오입니다. 지도와 인물은 AI 생성 가상 인물로 구성한 예시입니다.</p></div>'
            + grid + '<div class="kx-connect-grid" data-connect></div><div class="kx-moments" data-moments aria-label="전문가들이 만나는 순간"></div>'
              '<p class="fine">네트워크 지도의 인물은 AI로 생성한 가상 인물입니다. 현장 사진은 Unsplash 라이선스 사진이며 사진가는 각 사진에 표기했습니다.</p></div></section>'
            + cta('지금은 전문가 홈페이지로 시작하세요.', '네트워크 기능이 열리면 먼저 만든 프로필이 그대로 연결의 출발점이 됩니다.')
            + footer())
    (PART / 'network.htm').write_text(body, encoding='utf-8')


def cta(title, text):
    return (f'<section class="kx-cta"><div class="wrap"><div><p class="eyebrow">START NOW</p><h2>{title}</h2><p>{text}</p></div>'
            '<div class="actions"><a class="button" href="/expert/#brief">제작 상담 요청</a><a class="button ghost" href="/expert/demos/">디자인 컬렉션 보기</a></div></div></section>')


def about_page():
    facts = [('30년', '삼성그룹'), ('25년+', '해외사업'), ('기술사', '국가기술자격')]
    family = [('/home/', 'KeepHome', '삶과 취향을 담는 개인 공간'), ('/keepnews/', 'KeepNews', '좋은 소식을 고르는 뉴스'),
              ('/keeptrend/', 'KeepTrend', '세대를 잇는 트렌드 읽기'), ('/', 'Keep121', '단체 이동 확인 서비스')]
    body = (page_hero('회사 소개', 'ABOUT US', 'KeepExpert는<br><span class="kx-hl">Keep121이 만드는 서비스입니다.</span>',
                      '쌓아온 전문성을 한 사람의 홈페이지로 정리하고, 그 신뢰를 바탕으로 사람과 기회를 잇습니다.')
            + '<section class="section kx-about" id="mission"><div class="wrap kx-about-grid"><div><p class="eyebrow">WHAT WE DO</p>'
              '<h2>경력의 나열에서,<br><span class="kx-hl">전문성의 전달로.</span></h2></div><div class="kx-about-text">'
              '<p>KeepExpert는 디지털 이력서를 바탕으로 전문가 홈페이지를 만듭니다. 경력과 실적은 근거가 되고, 그 사람의 관점은 차이가 됩니다. 방문자가 이해하고 연락할 수 있도록 구성합니다.</p>'
              '<ul class="kx-about-list"><li><b>현재 서비스</b> 전문가 홈페이지 제작 · 12가지 디자인 · 편집 체험</li><li><b>부가서비스</b> 개인 맞춤 Daily Brief · 글로벌 프로필(영어·중국어)</li>'
              '<li><b>확장 계획</b> <a href="/expert/network.html">전문가 네트워크</a> (준비 중)</li></ul></div></div></section>'
            + '<section class="section kx-company" id="company"><div class="wrap"><div class="section-head"><div><p class="eyebrow">KEEP121</p>'
              '<h2>Every one, kept.<br><span class="kx-hl">한 사람도 빠짐없이.</span></h2></div><p>운영사 Keep121은 단체 이동에서 한 사람도 빠짐없이 확인하는 서비스로 출발했습니다. 사람을 끝까지 챙긴다는 같은 생각으로 개인과 전문가를 위한 Keep 패밀리 서비스를 함께 만들고 있습니다.</p></div>'
              '<div class="kx-founder"><div><span class="value-label">FOUNDER</span><h3>강신조 <small>대표 · 사업개발</small></h3>'
              '<p>해외 현장에서 고객을 만나고 기술을 제안해 온 30년의 경험으로, 사람들이 반복해서 쓰는 서비스를 만듭니다.</p></div><ul class="kx-facts">'
            + ''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in facts)
            + '</ul></div><div class="kx-family">'
            + ''.join(f'<a href="{h}"><b>{n}</b><span>{d}</span></a>' for h, n, d in family)
            + '</div><p class="fine"><a class="text-link" href="/company.html">Keep121 회사 정보 자세히 보기 →</a></p></div></section>'
            + '<section class="section kx-contact" id="contact"><div class="wrap kx-about-grid"><div><p class="eyebrow">CONTACT</p><h2>문의</h2></div>'
              '<div class="kx-about-text"><p>전문가 홈페이지 제작과 제휴 문의는 이메일 또는 상담 신청서로 보내 주세요.</p>'
              '<p><a class="text-link" href="mailto:holyjoekang@gmail.com?subject=KeepExpert">holyjoekang@gmail.com</a></p>'
              '<div class="actions"><a class="button" href="/expert/#brief">제작 상담 신청서</a></div></div></div></section>'
            + footer())
    (PART / 'about.htm').write_text(body, encoding='utf-8')


def shells():
    idx = EX / 'index.html'
    s = idx.read_text(encoding='utf-8')
    s = re.sub(r'<nav class="nav" id="site-nav".*?</nav>', nav('service', True), s, count=1, flags=re.S)
    s = re.sub(r'(keep121-look\.css|assets/expert\.js)\?v=[\w-]+', rf'\1?v={VER}', s)
    idx.write_text(s, encoding='utf-8')
    t = (EX / 'assets/expert.js').read_text(encoding='utf-8')
    t = re.sub(r"url\.searchParams\.set\('v','[\w-]+'\)", f"url.searchParams.set('v','{VER}')", t)
    t = re.sub(r'landing-media\.js\?v=[\w-]+', f'landing-media.js?v={VER}', t)
    (EX / 'assets/expert.js').write_text(t, encoding='utf-8')
    titles = {'network': ('전문가 네트워크 · 확장 계획', 'KeepExpert의 다음 단계, 전문가 네트워크 구상'),
              'about': ('회사 소개', 'KeepExpert와 운영사 Keep121')}
    for key, (title, _) in titles.items():
        p = s.replace('<html lang="ko" class="keep-product">', f'<html lang="ko" class="keep-product" data-page="{key}">', 1)
        p = re.sub(r'<nav class="nav" id="site-nav".*?</nav>', nav(key, False), p, count=1, flags=re.S)
        p = re.sub(r'<title>[^<]*</title>', f'<title>{title} | KeepExpert</title>', p, count=1)
        p = re.sub(r'href="(design\.css|home-premium\.css|expert\.css[^"]*|keep121-look\.css[^"]*)"', r'href="/expert/\1"', p)
        p = re.sub(r'<script type="module" src="assets/expert\.js\?v=[\w-]+"></script>',
                   f'<script type="module" src="/expert/assets/expert-page.js?v={VER}"></script>', p)
        p = re.sub(r'<main id="main">.*?</main>', f'<main id="main"><div class="wrap load-state"><h1>{title}</h1>'
                   '<p><a href="/expert/">KeepExpert 홈</a> · <a href="/expert/demos/">디자인 컬렉션</a> · <a href="mailto:holyjoekang@gmail.com?subject=KeepExpert">제작 상담</a></p>'
                   '<p id="loadStatus" role="status">페이지를 불러오고 있습니다.</p></div></main>', p, count=1, flags=re.S)
        (EX / f'{key}.html').write_text(p, encoding='utf-8')
    (EX / 'assets/expert-page.js').write_text(PAGE_JS.replace('__VER__', VER), encoding='utf-8')
    m = json.loads((EX / 'share-metadata.json').read_text(encoding='utf-8'))
    m['network.html'] = {'title': '전문가 네트워크 · 확장 계획 | KeepExpert', 'description': '전문가 홈페이지에서 시작해 전문 분야 탐색, 전문가 교류, 강의·자문·프로젝트 협업으로 넓혀 갈 KeepExpert의 확장 계획입니다.',
                         'lang': 'ko', 'image': 'assets/share-icon-v2.png', 'alt': 'KeepExpert', 'type': 'website', 'width': 400, 'height': 400}
    m['about.html'] = {'title': '회사 소개 | KeepExpert', 'description': 'KeepExpert는 Keep121이 만드는 전문가 홈페이지 서비스입니다. 서비스 소개, 운영사와 대표, 문의 방법을 안내합니다.',
                       'lang': 'ko', 'image': 'assets/share-icon-v2.png', 'alt': 'KeepExpert', 'type': 'website', 'width': 400, 'height': 400}
    (EX / 'share-metadata.json').write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


PAGE_JS = r"""// KeepExpert menu pages (network, about): load the page fragment, then shared behaviour.
const main = document.getElementById('main');
const page = document.documentElement.dataset.page;
try {
  const url = new URL(`../partials/${page}.htm`, import.meta.url);
  url.searchParams.set('v', '__VER__');
  const response = await fetch(url, {cache: 'no-store'});
  if (!response.ok) throw new Error('Content unavailable');
  const fragment = document.createElement('template');
  fragment.innerHTML = await response.text();
  main.replaceChildren(fragment.content);
  import('./landing-media.js?v=__VER__').then(m => m.mountLandingMedia(main)).catch(error => console.warn('KeepExpert media fallback', error));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
} catch (error) {
  const status = document.getElementById('loadStatus');
  if (status) status.textContent = '페이지를 불러오지 못했습니다. 위 링크로 이동하거나 이메일로 문의해 주세요.';
  console.error('KeepExpert page loading failed', error);
}
await import('./home.js?v=__VER__');
"""

CSS = r"""
/* menu redesign (2026-12-08) */
html.keep-product .site-header .nav{gap:18px}
html.keep-product .nav a[aria-current=page]{color:#fff;box-shadow:inset 0 -2px 0 var(--kx-dawn)}
html.keep-product .nav .kx-nav-next{position:relative;margin-left:10px}
html.keep-product .nav .kx-nav-next:before{content:"";position:absolute;left:-14px;top:50%;width:1px;height:16px;background:#ffffff40;transform:translateY(-50%)}
.kx-soon{display:inline-block;margin-left:5px;padding:1px 6px;border-radius:99px;background:#F2A541;color:#141A2E;font-size:10.5px;font-weight:800;line-height:1.5;vertical-align:2px}
@media(max-width:900px){html.keep-product .nav .kx-nav-next{margin-left:0}html.keep-product .nav .kx-nav-next:before{display:none}}
.kx-collection{overflow:hidden}
.kx-collection .section-head p b{color:var(--kx-ink)}
.kx-collection .kx-ribbon-track{margin:6px 0 18px}
.kx-collection .kx-face span{background:linear-gradient(transparent,color-mix(in srgb,var(--ink) 92%,transparent))}
.kx-collection .actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.kx-badge{display:inline-block;margin-bottom:6px;padding:3px 10px;border-radius:99px;background:#E6E9F4;color:var(--kx-indigo);font-size:12px;font-weight:800}
.network-plans a{color:var(--kx-dawn);font-weight:700;margin-left:6px}
.kx-page-hero{background:radial-gradient(ellipse at 80% 10%,#2d3c8c 0,#1B2347 40%,#0E1226 80%);color:#fff;padding:64px 0 56px}
html.keep-product .kx-page-hero h1{font-family:var(--keep-ui-font);font-weight:800;color:#fff;font-size:clamp(30px,4vw,50px);line-height:1.3;letter-spacing:-.04em;margin:10px 0 16px}
html.keep-product .kx-page-hero .kx-hl{color:var(--kx-glow)}
html.keep-product .kx-page-hero .eyebrow{color:var(--kx-glow)}
.kx-page-hero .lead{color:#d6dcef;max-width:660px;font-size:clamp(15px,1.4vw,18px);line-height:1.85;margin:0}
.kx-crumb{display:flex;gap:8px;font-size:13px;color:#9ba6c1;margin-bottom:18px}.kx-crumb a{color:#d6dcef}
.kx-plan-hero{display:table;margin:0 0 14px}
.kx-road{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;counter-reset:r}
.kx-road>li{position:relative;background:#fff;border:1px solid var(--kx-line);border-radius:var(--kx-r);padding:24px 22px 22px;box-shadow:var(--kx-shadow)}
.kx-road>li:not(:last-child):after{content:"→";position:absolute;right:-16px;top:40px;color:var(--kx-sky);font-weight:800;z-index:1}
.kx-road-when{display:inline-block;font-size:13px;font-weight:800;padding:3px 12px;border-radius:99px;background:#E6E9F4;color:var(--kx-indigo)}
.kx-road-now .kx-road-when{background:var(--kx-indigo);color:#fff}.kx-road-next .kx-road-when{background:#FFF4E2;color:#8a5a12}
.kx-road small{display:block;margin-top:10px;font:700 11px/1.4 ui-monospace,monospace;letter-spacing:.12em;color:var(--kx-sky)}
.kx-road h3{margin:6px 0 10px;font-size:20px}.kx-road ul{margin:0;padding-left:18px;color:var(--kx-muted);font-size:14.5px;line-height:1.8}
.kx-road-now{border:2px solid var(--kx-indigo)!important}
.kx-cta{background:linear-gradient(120deg,#1B2347,#23306B);color:#fff;padding:56px 0}
.kx-cta .wrap{display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap}
html.keep-product .kx-cta h2{color:#fff;font-size:clamp(22px,2.6vw,32px);margin:8px 0}.kx-cta p{color:#d6dcef;margin:0}
html.keep-product .kx-cta .eyebrow{color:var(--kx-dawn)}
.kx-cta .actions{display:flex;gap:10px;flex-wrap:wrap}
html.keep-product .kx-cta .button{background:#fff;color:var(--kx-indigo);border-color:#fff}
html.keep-product .kx-cta .button.ghost{background:transparent;color:#fff;border-color:#9ba6c1}
.kx-about-grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:40px;align-items:start}
.kx-about-text p{color:var(--kx-muted);font-size:16px;line-height:1.9;margin:0 0 14px}
.kx-about-list{list-style:none;margin:18px 0 0;padding:0;display:grid;gap:10px}
.kx-about-list li{background:var(--kx-soft);border-radius:14px;padding:12px 16px;color:var(--kx-ink)}.kx-about-list b{display:inline-block;min-width:92px;color:var(--kx-indigo)}
.kx-about-list a{color:var(--kx-indigo);font-weight:700;text-decoration:underline}
.kx-company{background:var(--kx-soft)}
.kx-founder{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:24px;align-items:center;background:#fff;border:1px solid var(--kx-line);border-radius:var(--kx-r);padding:26px;box-shadow:var(--kx-shadow)}
.kx-founder h3{font-size:24px;margin:6px 0 10px}.kx-founder h3 small{font-size:14px;color:var(--kx-muted);font-weight:600;margin-left:6px}
.kx-founder p{color:var(--kx-muted);line-height:1.85;margin:0}
.kx-facts{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.kx-facts li{background:var(--kx-soft);border-radius:14px;padding:14px;text-align:center}.kx-facts b{display:block;font-size:22px;color:var(--kx-indigo)}.kx-facts span{font-size:13px;color:var(--kx-muted)}
.kx-family{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:20px 0 6px}
.kx-family a{display:grid;gap:4px;background:#fff;border:1px solid var(--kx-line);border-radius:16px;padding:16px;color:var(--kx-ink);text-decoration:none}
.kx-family a:hover{border-color:var(--kx-indigo)}.kx-family span{color:var(--kx-muted);font-size:13.5px}
html.keep-product .kx-footer-top{grid-template-columns:1.3fr repeat(4,minmax(0,1fr))}
@media(max-width:1000px){.kx-road{grid-template-columns:1fr}.kx-road>li:not(:last-child):after{content:"↓";right:auto;left:30px;top:auto;bottom:-22px}.kx-family{grid-template-columns:repeat(2,minmax(0,1fr))}html.keep-product .kx-footer-top{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.kx-about-grid,.kx-founder{grid-template-columns:1fr;gap:18px}.kx-page-hero{padding:44px 0 40px}}
@media(max-width:420px){.kx-family{grid-template-columns:1fr}.kx-facts b{font-size:18px}html.keep-product .kx-footer-top{grid-template-columns:1fr}}
"""


def styles():
    p = EX / 'keep121-look.css'
    c = p.read_text(encoding='utf-8')
    marker = '\n/* menu redesign (2026-12-08) */'
    c = c.split(marker)[0] + CSS
    p.write_text(c, encoding='utf-8')


if __name__ == '__main__':
    patch_home()
    network_page()
    about_page()
    shells()
    styles()
    import subprocess, sys
    subprocess.run([sys.executable, str(ROOT / 'scripts/sync_expert_share.py')], check=True)
    print('KeepExpert menu redesign applied:', VER)
