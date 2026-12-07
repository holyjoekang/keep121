"""KeepExpert landing upgrade (2026-12-07).

Applies the Keep121 main-site look (ink/indigo/dawn, rounded cards, two-tone
headings) to /expert/ and enriches it with images KeepExpert owns:
  * screen captures of its own demo and profile pages (assets/screens/*.webp)
  * the 12 AI-generated fictional portraits of the signature collection
Galleries and the screen viewer render from JSON via assets/landing-media.js.

Run:  python3 scripts/upgrade_expert_landing.py [--no-capture]
Capturing needs Node + Playwright (+ Chrome); it serves the repo locally.
"""
from pathlib import Path
import json, re, subprocess, sys, tempfile, time, os, shutil
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
EX = ROOT / 'expert'
SCREENS = EX / 'assets' / 'screens'
VER = '20261207-photos'

SHOTS = [
    # key, path, device, label, caption
    ('academic', '/expert/demos/academic/', 'desktop', '교수·연구자', '연구 아카이브형 · 서윤재 (가상 인물)'),
    ('executive', '/expert/demos/executive/', 'desktop', '임원·컨설턴트', '이그제큐티브 도시에형 · 강도현 (가상 인물)'),
    ('creative', '/expert/demos/creative/', 'desktop', '디자이너', '크리에이티브 전시형 · 백하늘 (가상 인물)'),
    ('tech', '/expert/demos/tech/', 'desktop', '개발자', '프로젝트 기록형 · 최이든 (가상 인물)'),
    ('founder-m', '/expert/demos/founder/', 'mobile', '창업가', '모바일 · 이하진 (가상 인물)'),
    ('author-m', '/expert/demos/author/', 'mobile', '작가', '모바일 · 문서하 (가상 인물)'),
    ('mjsong', '/expert/mjsong/', 'desktop', '한국어 프로필', '송명주 프로필 제작 시안'),
    ('harry', '/expert/harry/', 'desktop', '글로벌 프로필', 'Harry (BS) KANG 글로벌 프로필 시안'),
    ('bycho', '/expert/bycho/publications.html', 'desktop', '글로벌 프로필', '조부연 교수 연구·출판 화면'),
    ('brief', '/expert/brief/', 'desktop', 'Daily Brief', '개인 맞춤 Daily Brief 편집 방식'),
    ('studio', '/expert/templates.html#studio', 'desktop', '편집 체험', '템플릿 편집 스튜디오'),
    ('collection', '/expert/demos/', 'desktop', '디자인 컬렉션', '12가지 디자인 컬렉션'),
]
VIEWER = ['academic', 'executive', 'creative', 'tech']
MOBILE = ['founder-m', 'author-m']


def capture():
    SCREENS.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp())
    lst = tmp / 'shots.json'
    lst.write_text(json.dumps([{'key': k, 'path': p, 'device': d} for k, p, d, *_ in SHOTS]))
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '4199', '--bind', '127.0.0.1'], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1.2)
        env = dict(os.environ)
        env.setdefault('NODE_PATH', '/opt/node22/lib/node_modules')
        subprocess.run(['node', str(ROOT / 'scripts/expert_media/capture_showcase.cjs'), 'http://127.0.0.1:4199',
                        str(tmp), str(lst)], check=True, env=env)
    finally:
        srv.terminate()
    for k, p, d, *_ in SHOTS:
        im = Image.open(tmp / f'{k}.png').convert('RGB')
        if d == 'mobile':
            im = im.resize((390, 780), Image.LANCZOS)
        else:
            im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        im.save(SCREENS / f'{k}.webp', 'WEBP', quality=80, method=6)
    shutil.rmtree(tmp, ignore_errors=True)


def write_data():
    data = {
        'note': 'KeepExpert 자체 시안·프로필 페이지 화면 캡처. 시안 인물은 AI 생성 가상 인물입니다.',
        'screens': [{'key': k, 'src': f'assets/screens/{k}.webp', 'href': p.replace('/expert/', ''), 'device': d,
                     'label': lab, 'caption': cap} for k, p, d, lab, cap in SHOTS],
        'viewer': VIEWER, 'mobile': MOBILE,
    }
    (SCREENS / 'screens.json').write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def shot(key, alt, cls='kx-shot', eager=False):
    w, h = (390, 780) if key.endswith('-m') else (1200, 800)
    return (f'<figure class="{cls}"><img src="assets/screens/{key}.webp" width="{w}" height="{h}" '
            f'{"" if eager else "loading=\"lazy\" "}decoding="async" alt="{alt}"></figure>')


def patch_landing():
    p = EX / 'landing.html'
    s = p.read_text(encoding='utf-8')
    if (EX / 'partials').exists():
        print('pages already split (restructure_expert_pages.py); landing left as is'); return
    if 'data-kx="1"' in s:
        print('landing already upgraded'); return
    # 1. portrait ribbon right after the hero
    ribbon = ('<section class="kx-ribbon" data-kx="1" aria-labelledby="kx-ribbon-title"><div class="wrap kx-ribbon-head">'
              '<p class="eyebrow">12 PROFESSIONS · 12 DESIGNS</p><h2 id="kx-ribbon-title">연구실에서 무대까지, <span class="kx-hl">'
              '모든 전문가의 홈페이지.</span></h2></div><div class="kx-ribbon-track" data-ribbon></div>'
              '<p class="wrap fine">인물 사진은 모두 AI로 생성한 가상 인물입니다.</p></section>')
    s = s.replace('<section class="section value-section" id="service">', ribbon + '<section class="section value-section" id="service">', 1)
    # 2. screens on value cards
    for label, key, alt in [('PROFILE', 'academic', '서윤재 가상 교수 홈페이지 첫 화면'),
                            ('EVIDENCE', 'executive', '강도현 가상 임원 홈페이지의 경력 지표 화면'),
                            ('CONTACT', 'creative', '백하늘 가상 디자이너 홈페이지 첫 화면')]:
        s = s.replace(f'<article><span class="value-label">{label}</span>',
                      f'<article class="kx-card">{shot(key, alt)}<span class="value-label">{label}</span>', 1)
    # 3. live screen viewer section after value section
    viewer = ('<section class="section kx-screens" id="screens"><div class="wrap"><div class="section-head"><div>'
              '<p class="eyebrow">SEE IT ON SCREEN</p><h2>데스크톱에서도,<br>모바일에서도.</h2></div>'
              '<p>실제로 제작된 시안 화면입니다. 직업을 바꿔 가며 첫인상과 정보 구성을 비교해 보세요.</p></div>'
              '<div class="kx-stage" data-screens><div class="kx-tabs" role="tablist" aria-label="시안 화면 선택"></div>'
              '<div class="kx-devices"><figure class="kx-laptop"><div class="kx-bar"><i></i><i></i><i></i><span>keep121.co.kr/expert</span></div>'
              '<a class="kx-laptop-screen" href="demos/academic/"><img src="assets/screens/academic.webp" width="1200" height="750" alt="서윤재 가상 교수 홈페이지 데스크톱 화면"></a>'
              '<figcaption>연구 아카이브형 · 서윤재 (가상 인물)</figcaption></figure>'
              '<div class="kx-phones"></div></div></div></div></section>')
    s = s.replace('<section class="section collection-section" id="sample-gallery">', viewer + '<section class="section collection-section" id="sample-gallery">', 1)
    # 4. gallery renders all 12 designs from profiles.json (static six stay as fallback)
    s = s.replace('<div class="home-template-grid">', '<div class="home-template-grid" data-gallery>', 1)
    # 5. profile studies: add screen of each site
    for href, key, alt in [('mjsong/', 'mjsong', '송명주 프로필 시안 첫 화면'), ('bycho/', 'bycho', '조부연 교수 프로필 시안 연구·출판 화면'),
                           ('harry/', 'harry', 'Harry (BS) KANG 글로벌 프로필 시안 첫 화면')]:
        s = re.sub(rf'(<a class="study" href="{re.escape(href)}">)', rf'\1{shot(key, alt, "kx-study-shot")}', s, count=1)
    # 6. process steps with images
    for step, key, alt in [('DISCOVER', 'collection', '12가지 디자인 컬렉션 화면'), ('DESIGN', 'studio', '템플릿 편집 스튜디오 화면'),
                           ('PUBLISH', 'founder-m', '모바일에서 확인하는 가상 창업가 홈페이지')]:
        s = s.replace(f'<article class="process-step"><span class="step">{step}</span>',
                      f'<article class="process-step kx-card">{shot(key, alt, "kx-shot" + (" kx-shot-m" if key.endswith("-m") else ""))}<span class="step">{step}</span>', 1)
    # 7. Daily Brief screen
    s = s.replace('<div class="network-map">', shot('brief', 'Daily Brief 편집 방식 소개 화면', 'kx-brief-shot') + '<div class="network-map">', 1)
    # 8. two-tone section headings like keep121.co.kr
    s = re.sub(r'(<div class="section-head"><div><p class="eyebrow">[^<]*</p><h2>)([^<]*)<br>([^<]*)</h2>',
               r'\1\2<br><span class="kx-hl">\3</span></h2>', s)
    s = s.replace('<em>당신의 홈페이지로.</em>', '<em>당신의 홈페이지로<i class="kx-dot">.</i></em>', 1)
    p.write_text(s, encoding='utf-8')


NETWORK = [
    ('connect-research', '공동연구 · 산학협력', 'RESEARCH × INDUSTRY',
     '교수·연구자, 창업가, 의료 전문가가 서로의 연구와 현장 경험을 프로필로 확인하고 공동 과제를 시작합니다.',
     '서윤재 교수, 이하진 대표, 오연우 연구자 가상 인물이 점선으로 연결된 네트워크 이미지'),
    ('connect-advisory', '자문 · 프로젝트 팀', 'ADVISORY × PROJECT',
     '임원, 기술 전문가, 회계 전문가가 경력과 대표 실적을 근거로 자문을 주고받고 프로젝트 팀을 꾸립니다.',
     '강도현 임원, 최이든 엔지니어, 윤지호 회계 전문가 가상 인물이 연결된 네트워크 이미지'),
    ('connect-mentoring', '강연 · 멘토링', 'MENTOR × NEXT GENERATION',
     '인생 2막 전문가와 멘토, 코치가 다음 세대를 만나 강연과 멘토링으로 경험을 나눕니다.',
     '김온석 전 임원, 한유림 멘토, 정다현 코치, 임하람 학생 가상 인물이 연결된 네트워크 이미지'),
]


def patch_network():
    p = EX / 'landing.html'
    s = p.read_text(encoding='utf-8')
    if (EX / 'partials').exists():
        return
    if 'id="connect"' in s:
        print('network section present'); return
    cards = ''.join(
        f'<article class="kx-connect-card"><figure><img src="assets/network/{k}.webp" width="1200" height="760" loading="lazy" decoding="async" alt="{alt}"></figure>'
        f'<div><span class="value-label">{en}</span><h3>{title}</h3><p>{desc}</p></div></article>'
        for k, title, en, desc, alt in NETWORK)
    sec = ('<section class="section kx-network" id="connect"><div class="wrap"><div class="section-head"><div>'
           '<p class="eyebrow">PROFESSIONAL NETWORK</p><h2>한 사람의 홈페이지가,<br>전문가 네트워크의 시작으로.</h2></div>'
           '<p>신뢰할 수 있는 프로필은 연결의 출발점입니다. KeepExpert는 전문가 홈페이지를 바탕으로 '
           '분야를 넘어 협업하는 전문가 네트워크를 준비하고 있습니다. <span class="kx-plan">확장 계획</span></p></div>'
           '<figure class="kx-map" data-network-map><img src="assets/network/network-map.webp" width="1600" height="900" loading="lazy" decoding="async" '
           'alt="Keep121 로고를 중심으로 12개 직업의 가상 전문가가 서로 연결된 네트워크 지도"><div class="kx-map-tags" aria-hidden="true"></div>'
           '<figcaption>12개 직업 · 12명의 가상 전문가 · 서로를 잇는 협업 경로</figcaption></figure>'
           f'<div class="kx-connect-grid">{cards}</div>'
           '<p class="fine">인물은 모두 AI로 생성한 가상 인물이며, 네트워크 이미지는 KeepExpert가 직접 합성했습니다. 전문가 교류·매칭 기능은 확장 계획 단계입니다.</p>'
           '</div></section>')
    marker = '<section class="section value-section" id="service">'
    assert marker in s
    s = s.replace(marker, sec + marker, 1)
    p.write_text(s, encoding='utf-8')


PHOTOS = json.loads(r'''{
 "license": "Unsplash License (https://unsplash.com/license) · 무료 상업적 이용 가능, 사진 출처 표기",
 "cdn": "https://images.unsplash.com/",
 "hero": {
  "id": "photo-1675716921224-e087a0cca69a",
  "page": "yTsy3PYFPtc",
  "user": "m_accelerator",
  "alt": "행사장에서 서서 대화하는 사람들"
 },
 "connect": [
  {
   "id": "photo-1731458769726-cef60c792665",
   "page": "WEKYnsgn0x8",
   "user": "felixv143",
   "alt": "도시가 보이는 회의실에서 함께 자료를 보는 사람들",
   "en": "RESEARCH × INDUSTRY",
   "title": "공동연구 · 산학협력",
   "text": "교수·연구자, 창업가, 의료 전문가가 서로의 연구와 현장 경험을 프로필로 확인하고 공동 과제를 시작합니다."
  },
  {
   "id": "photo-1758691737543-09a1b2b715fa",
   "page": "5V6KbvRcnV8",
   "user": "silverkblack",
   "alt": "현대적인 사무실에서 회의하는 사람들",
   "en": "ADVISORY × PROJECT",
   "title": "자문 · 프로젝트 팀",
   "text": "임원, 기술 전문가, 회계 전문가가 경력과 대표 실적을 근거로 자문을 주고받고 프로젝트 팀을 꾸립니다."
  },
  {
   "id": "photo-1573497620053-ea5300f94f21",
   "page": "eF7HN40WbAQ",
   "user": "wocintechchat",
   "alt": "마주 앉아 이야기를 나누는 두 사람",
   "en": "MENTOR × NEXT GENERATION",
   "title": "강연 · 멘토링",
   "text": "인생 2막 전문가와 멘토, 코치가 다음 세대를 만나 강연과 멘토링으로 경험을 나눕니다."
  }
 ],
 "moments": [
  {
   "id": "photo-1563461661026-49631dd5d68e",
   "page": "5H0p6JPUHbI",
   "user": "productschool",
   "alt": "네트워킹 행사에 모여 대화하는 사람들",
   "label": "네트워킹"
  },
  {
   "id": "photo-1561489396-888724a1543d",
   "page": "nwLTVwb7DbU",
   "user": "evangelineshaw",
   "alt": "무대 위 패널 토론을 듣는 청중",
   "label": "패널 토론"
  },
  {
   "id": "photo-1521791136064-7986c2920216",
   "page": "n95VMLxqM2I",
   "user": "cytonn_photography",
   "alt": "악수하는 두 사람",
   "label": "파트너십"
  },
  {
   "id": "photo-1524178232363-1fb2b075b655",
   "page": null,
   "user": "heyquilia",
   "alt": "강의실에서 강연을 듣는 사람들",
   "label": "강연"
  },
  {
   "id": "photo-1628655501329-ae0b7cbface5",
   "page": "KH-nptRWtBo",
   "user": "davidveksler",
   "alt": "창가에서 대화하는 두 직장인",
   "label": "1:1 자문"
  },
  {
   "id": "photo-1601513042740-3f9041642307",
   "page": "GikFFmfSEYU",
   "user": "chandraxx",
   "alt": "테이블에 둘러앉아 회의하는 사람들",
   "label": "공동 프로젝트"
  },
  {
   "id": "photo-1561346745-5db62ae43861",
   "page": "JyJwO0K5fWM",
   "user": "next_academy",
   "alt": "노트북 화면을 함께 보며 코칭하는 사람들",
   "label": "멘토링"
  }
 ]
}''')


def patch_photos():
    """Unsplash-licensed professional-network photos (hotlinked like keep121.co.kr) rendered from photos.json."""
    (EX / 'assets' / 'network' / 'photos.json').write_text(json.dumps(PHOTOS, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    for old in ['connect-research', 'connect-advisory', 'connect-mentoring']:
        (EX / 'assets' / 'network' / f'{old}.webp').unlink(missing_ok=True)
    if (EX / 'partials').exists():
        return
    p = EX / 'landing.html'
    s = p.read_text(encoding='utf-8')
    if 'data-connect' in s:
        print('photos present'); return
    s = re.sub(r'<div class="kx-connect-grid">.*?</article></div>',
               '<div class="kx-connect-grid" data-connect></div><div class="kx-moments" data-moments aria-label="전문가들이 만나는 순간"></div>', s, count=1, flags=re.S)
    s = s.replace('<p class="fine">인물은 모두 AI로 생성한 가상 인물이며, 네트워크 이미지는 KeepExpert가 직접 합성했습니다. 전문가 교류·매칭 기능은 확장 계획 단계입니다.</p>',
                  '<p class="fine">네트워크 지도의 인물은 AI로 생성한 가상 인물입니다. 현장 사진은 Unsplash 라이선스 사진이며 사진가는 각 사진에 표기했습니다. 전문가 교류·매칭 기능은 확장 계획 단계입니다.</p>', 1)
    p.write_text(s, encoding='utf-8')


def patch_shell():
    p = EX / 'index.html'
    s = p.read_text(encoding='utf-8')
    if 'keep121-look.css' not in s:
        s = s.replace('<link rel="stylesheet" href="/expert/brief/personal.css?v=1">',
                      f'<link rel="stylesheet" href="/expert/brief/personal.css?v=1"><link rel="stylesheet" href="keep121-look.css?v={VER}">', 1)
    s = re.sub(r'assets/expert\.js\?v=[\w-]+', f'assets/expert.js?v={VER}', s)
    s = re.sub(r'keep121-look\.css\?v=[\w-]+', f'keep121-look.css?v={VER}', s)
    s = s.replace('<meta name="theme-color" content="#142538">', '<meta name="theme-color" content="#0E1226">')
    p.write_text(s, encoding='utf-8')
    j = EX / 'assets' / 'expert.js'
    t = j.read_text(encoding='utf-8')
    t = re.sub(r"url\.searchParams\.set\('v','[\w-]+'\)", f"url.searchParams.set('v','{VER}')", t)
    if 'landing-media.js' not in t:
        t = t.replace("  await import('./home.js",
                      f"  import('./landing-media.js?v={VER}').then(m => m.mountLandingMedia(main)).catch(error => console.warn('KeepExpert media fallback', error));\n  await import('./home.js", 1)
    t = re.sub(r'landing-media\.js\?v=[\w-]+', f'landing-media.js?v={VER}', t)
    j.write_text(t, encoding='utf-8')


JS = r"""// KeepExpert landing media: portrait ribbon, 12-design gallery, screen viewer.
const base = new URL('../', import.meta.url);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const json = path => fetch(new URL(path, base)).then(r => { if (!r.ok) throw new Error(path); return r.json(); });

function ribbon(root, people) {
  const el = root.querySelector('[data-ribbon]');
  if (!el) return;
  const card = (p, hidden) => `<a class="kx-face" href="demos/${esc(p.slug)}/" style="--ink:${esc(p.theme[0])};--paper:${esc(p.theme[1])};--accent:${esc(p.theme[2])}"${hidden ? ' aria-hidden="true" tabindex="-1"' : ''}>
    <img src="demos/${esc(p.slug)}/portrait.svg" width="300" height="375" loading="lazy" decoding="async" alt="${hidden ? '' : esc(p.name) + ' AI 생성 가상 인물'}">
    <span><small>${esc(p.category)}</small><b>${esc(p.name)}</b></span></a>`;
  el.innerHTML = `<div class="kx-ribbon-row">${people.map(p => card(p)).join('')}${people.map(p => card(p, true)).join('')}</div>`;
}

function gallery(root, people) {
  const el = root.querySelector('[data-gallery]');
  if (!el) return;
  el.innerHTML = people.map(p => `<article class="home-template kx-tile" style="--tile-ink:${esc(p.theme[0])};--tile-paper:${esc(p.theme[1])};--tile-accent:${esc(p.theme[2])}">
    <a class="home-template-preview" href="demos/${esc(p.slug)}/" data-style="${esc(p.layout || p.slug)}">
      <div><small>${esc(p.tag || '')}</small><h3>${esc(p.name)}</h3><span>${esc(p.headline)}</span></div>
      <img src="demos/${esc(p.slug)}/portrait.svg" alt="${esc(p.name)} AI 생성 가상 인물" width="512" height="512" loading="lazy" decoding="async"></a>
    <div class="home-template-copy"><small>${esc(p.category)}</small><b>${esc(p.role)}</b><a href="demos/${esc(p.slug)}/">홈페이지 보기</a></div></article>`).join('');
}

function screens(root, data) {
  const el = root.querySelector('[data-screens]');
  if (!el) return;
  const byKey = Object.fromEntries(data.screens.map(s => [s.key, s]));
  const tabs = el.querySelector('.kx-tabs');
  const link = el.querySelector('.kx-laptop-screen');
  const img = link.querySelector('img');
  const cap = el.querySelector('.kx-laptop figcaption');
  tabs.innerHTML = data.viewer.map((k, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-key="${esc(k)}">${esc(byKey[k].label)}</button>`).join('');
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button[data-key]');
    if (!b) return;
    const s = byKey[b.dataset.key];
    tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    img.src = s.src; img.alt = s.caption + ' 데스크톱 화면'; link.href = s.href; cap.textContent = s.caption;
  });
  el.querySelector('.kx-phones').innerHTML = data.mobile.map(k => byKey[k]).map(s => `<a class="kx-phone" href="${esc(s.href)}"><img src="${esc(s.src)}" width="390" height="780" loading="lazy" decoding="async" alt="${esc(s.caption)} 화면"><span>${esc(s.label)}</span></a>`).join('');
}

function networkTags(root, people, net) {
  const el = root.querySelector('[data-network-map] .kx-map-tags');
  if (!el) return;
  el.innerHTML = people.filter(p => net.map[p.slug]).map(p => {
    const [x, y] = net.map[p.slug];
    return `<span style="left:${x}%;top:${(y + 8.2).toFixed(2)}%;--accent:${esc(p.theme[2])}">${esc(p.category)}</span>`;
  }).join('');
}

const photoUrl = (ph, cdn, w, h) => `${cdn}${ph.id}?auto=format&fit=crop&w=${w}${h ? '&h=' + h : ''}&q=72`;
const credit = ph => `<a href="https://unsplash.com/${ph.page ? 'photos/' + esc(ph.page) : '@' + esc(ph.user)}" target="_blank" rel="noopener">Photo · @${esc(ph.user)} / Unsplash</a>`;

function photos(root, data) {
  const hero = root.querySelector('.hero, .kx-page-hero');
  if (hero && data.hero) hero.style.setProperty('--kx-hero-photo', `url("${photoUrl(data.hero, data.cdn, 1800)}")`);
  const grid = root.querySelector('[data-connect]');
  if (grid) grid.innerHTML = data.connect.map(c => `<article class="kx-connect-card"><figure><img src="${photoUrl(c, data.cdn, 900, 570)}" width="900" height="570" loading="lazy" decoding="async" alt="${esc(c.alt)}"><figcaption>${credit(c)}</figcaption></figure>
    <div><span class="value-label">${esc(c.en)}</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div></article>`).join('');
  const strip = root.querySelector('[data-moments]');
  if (strip) strip.innerHTML = data.moments.map(m => `<figure class="kx-moment"><img src="${photoUrl(m, data.cdn, 640, 800)}" width="640" height="800" loading="lazy" decoding="async" alt="${esc(m.alt)}"><span>${esc(m.label)}</span><figcaption>${credit(m)}</figcaption></figure>`).join('');
}

export async function mountLandingMedia(root = document) {
  const [people, data, net, ph] = await Promise.all([json('demos/profiles.json'), json('assets/screens/screens.json'), json('assets/network/network.json'), json('assets/network/photos.json')]);
  ribbon(root, people); gallery(root, people); screens(root, data); networkTags(root, people, net); photos(root, ph);
}
"""

CSS = r"""/* KeepExpert × Keep121 look (2026-12-07): ink/indigo/dawn tokens, rounded cards, screen imagery. */
html.keep-product{--kx-ink:#141A2E;--kx-night:#0E1226;--kx-indigo:#23306B;--kx-sky:#4A5BB0;--kx-glow:#B4BEF0;--kx-dawn:#F2A541;--kx-line:#D8DEEA;--kx-soft:#F4F6FA;--kx-muted:#5E667D;--kx-r:22px;--kx-shadow:0 1px 2px rgba(20,26,46,.04),0 12px 40px rgba(20,26,46,.07)}
html.keep-product body{background:#fff;color:var(--kx-ink)}
html.keep-product .site-header{background:rgba(14,18,38,.94);backdrop-filter:saturate(1.4) blur(10px);border-bottom:1px solid rgba(255,255,255,.08)}
html.keep-product .site-header .nav-cta{background:#fff;color:var(--kx-indigo);border-color:#fff;border-radius:12px;font-weight:700}
/* hero */
html.keep-product .hero{background:linear-gradient(90deg,rgba(14,18,38,.96),rgba(14,18,38,.86) 48%,rgba(27,35,71,.72)),var(--kx-hero-photo,none) center/cover no-repeat,radial-gradient(ellipse at 78% 18%,#2d3c8c 0,#1B2347 36%,var(--kx-night) 72%);background-color:var(--kx-night);color:#fff}
@media(max-width:800px){html.keep-product .hero{background:linear-gradient(180deg,rgba(14,18,38,.9),rgba(14,18,38,.97)),var(--kx-hero-photo,none) center/cover no-repeat;background-color:var(--kx-night)}}
html.keep-product .hero .eyebrow,html.keep-product .eyebrow{font-family:"IBM Plex Mono",ui-monospace,Menlo,monospace;font-weight:700;letter-spacing:.16em;display:inline-flex;align-items:center;gap:10px}
html.keep-product .eyebrow:before{content:"";width:22px;height:1.5px;background:currentColor;opacity:.8}
html.keep-product .hero .eyebrow{color:var(--kx-glow)}
html.keep-product .hero h1{color:#fff}
html.keep-product .hero h1 em{color:var(--kx-glow);font-style:normal}
html.keep-product .kx-dot{color:var(--kx-dawn);font-style:normal}
html.keep-product .hero .lead{color:#d6dcef}
html.keep-product .hero .micro{color:#9ba6c1}
html.keep-product .button{background:var(--kx-indigo);border-color:var(--kx-indigo);color:#fff;border-radius:12px;font-weight:700;box-shadow:0 10px 24px rgba(35,48,107,.22)}
html.keep-product .button:hover{background:#1B2347}
html.keep-product .button.ghost{background:transparent;color:var(--kx-indigo);border:1.5px solid var(--kx-line);box-shadow:none}
html.keep-product .hero .button{background:#fff;color:var(--kx-indigo);border-color:#fff;border-radius:12px}
html.keep-product .hero .button.ghost{background:transparent;color:#fff;border-color:#9ba6c1}
html.keep-product .hero .button.ghost:hover{background:#ffffff1a}
html.keep-product .profile-orbit{background:radial-gradient(ellipse at 50% 40%,#34449a 0,#1B2347 62%,#141A2E 100%);border-color:#b4bef040;border-radius:var(--kx-r)}
html.keep-product .expertise-strip span{color:#9ba6c1}
/* headings & sections */
html.keep-product .section h2,html.keep-product .kx-ribbon h2{color:var(--kx-ink);letter-spacing:-.035em}
html.keep-product .kx-hl{color:var(--kx-indigo)}
html.keep-product .network-section .kx-hl,html.keep-product .network-section h2{color:#fff}
html.keep-product .eyebrow{color:var(--kx-indigo)}
html.keep-product .network-section .eyebrow{color:var(--kx-glow)}
html.keep-product .collection-section,html.keep-product .examples{background:var(--kx-soft)}
html.keep-product .value-label,html.keep-product .step{color:var(--kx-sky);font-family:"IBM Plex Mono",ui-monospace,monospace;letter-spacing:.14em}
/* cards */
html.keep-product .kx-card,html.keep-product .offer,html.keep-product .study,html.keep-product .home-template{background:#fff;border:1px solid var(--kx-line);border-radius:var(--kx-r);box-shadow:var(--kx-shadow);overflow:hidden}
html.keep-product .value-grid .kx-card,html.keep-product .process-grid .kx-card{padding:0 22px 24px;border-top:1px solid var(--kx-line)}
html.keep-product .kx-card:hover,html.keep-product .study:hover,html.keep-product .home-template:hover{transform:translateY(-3px);box-shadow:0 18px 48px rgba(20,26,46,.12)}
html.keep-product .kx-card,html.keep-product .study,html.keep-product .home-template{transition:transform .25s,box-shadow .25s}
html.keep-product .offer.featured{border:2px solid var(--kx-indigo)}
html.keep-product .offer.featured .button{background:var(--kx-indigo)}
.kx-shot{margin:0 -22px 20px;aspect-ratio:16/10;overflow:hidden;background:#e9ecf5;border-bottom:1px solid var(--kx-line)}
.kx-shot img{width:100%;height:100%;object-fit:cover;object-position:top center;display:block}
.kx-shot-m{background:linear-gradient(135deg,#e6e9f4,#f4f6fa);display:grid;place-items:end center;padding-top:18px}
.kx-shot-m img{width:44%;height:auto;aspect-ratio:390/600;object-fit:cover;border-radius:16px 16px 0 0;border:5px solid var(--kx-ink,#141A2E);border-bottom:0}
.kx-study-shot{margin:0;aspect-ratio:16/9;overflow:hidden;border-bottom:1px solid var(--kx-line)}
.kx-study-shot img{width:100%;height:100%;object-fit:cover;object-position:top}
html.keep-product .profile-groups .profile-group .study{display:flex;flex-direction:column;align-items:stretch;padding:0;gap:0;grid-template-columns:none}
html.keep-product .profile-groups .study .kx-study-shot{width:100%;flex:none}
html.keep-product .profile-groups .profile-group .study .study-portrait{position:relative;margin:-38px 0 0 18px;width:76px;height:76px;border-radius:50%;overflow:hidden;border:3px solid #fff;box-shadow:var(--kx-shadow);z-index:1;flex:none}
html.keep-product .study .study-portrait img{width:100%;height:100%;object-fit:cover;object-position:center 20%}
html.keep-product .study>div:last-child{padding:12px 20px 22px}
/* ribbon */
.kx-ribbon{background:var(--kx-night,#0E1226);color:#fff;padding:56px 0 28px;overflow:hidden}
.kx-ribbon-head{margin-bottom:26px}
html.keep-product .kx-ribbon h2{color:#fff;font-size:clamp(24px,3vw,36px);margin-top:8px}
html.keep-product .kx-ribbon .kx-hl{color:var(--kx-glow)}
html.keep-product .kx-ribbon .eyebrow{color:var(--kx-dawn)}
.kx-ribbon .fine{color:#8a91a8;margin-top:16px;font-size:12px}
.kx-ribbon-track{overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.kx-ribbon-row{display:flex;gap:14px;width:max-content;animation:kx-slide 70s linear infinite}
.kx-ribbon-track:hover .kx-ribbon-row,.kx-ribbon-track:focus-within .kx-ribbon-row{animation-play-state:paused}
@keyframes kx-slide{to{transform:translateX(calc(-50% - 7px))}}
@media(prefers-reduced-motion:reduce){.kx-ribbon-row{animation:none}.kx-ribbon-track{overflow-x:auto}}
.kx-face{position:relative;display:block;width:172px;aspect-ratio:4/5;border-radius:18px;overflow:hidden;background:var(--paper);flex:none;color:#fff;text-decoration:none}
.kx-face img{width:100%;height:100%;object-fit:cover;object-position:center 22%;transition:transform .4s}
.kx-face:hover img{transform:scale(1.05)}
.kx-face span{position:absolute;inset:auto 0 0;padding:28px 12px 11px;background:linear-gradient(transparent,color-mix(in srgb,var(--ink) 92%,transparent));display:grid;gap:1px}
.kx-face small{font-size:11px;opacity:.85}.kx-face b{font-size:16px}
.kx-face:focus-visible{outline:3px solid var(--kx-dawn,#F2A541);outline-offset:2px}
/* screen viewer */
.kx-screens{background:linear-gradient(180deg,#fff 0,var(--kx-soft,#F4F6FA) 100%)}
.kx-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:22px}
.kx-tabs button{min-height:44px;padding:0 18px;border-radius:999px;border:1.5px solid var(--kx-line);background:#fff;color:var(--kx-ink);font-weight:700;font-size:14px}
.kx-tabs button[aria-selected=true]{background:var(--kx-indigo);border-color:var(--kx-indigo);color:#fff}
.kx-devices{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:28px;align-items:center}
.kx-laptop{margin:0;background:#fff;border:1px solid var(--kx-line);border-radius:var(--kx-r);box-shadow:0 30px 80px rgba(14,18,38,.16);overflow:hidden;min-width:0}
.kx-bar{display:flex;align-items:center;gap:6px;padding:10px 14px;background:#eef1f7;border-bottom:1px solid var(--kx-line)}
.kx-bar i{width:10px;height:10px;border-radius:50%;background:#cdd3e1}.kx-bar i:first-child{background:#F2A541}
.kx-bar span{margin-left:10px;font:600 12px/1 ui-monospace,monospace;color:var(--kx-muted);background:#fff;padding:6px 12px;border-radius:999px}
.kx-laptop-screen{display:block;aspect-ratio:16/10;overflow:hidden}
.kx-laptop-screen img{width:100%;height:100%;object-fit:cover;object-position:top}
.kx-laptop figcaption{padding:12px 16px;font-size:13px;color:var(--kx-muted);border-top:1px solid var(--kx-line)}
.kx-phones{display:flex;gap:16px}
.kx-phone{display:grid;gap:8px;justify-items:center;text-decoration:none;color:var(--kx-ink);font-weight:700;font-size:13px}
.kx-phone img{width:170px;height:auto;aspect-ratio:390/780;object-fit:cover;object-position:top;border-radius:26px;border:7px solid var(--kx-ink);box-shadow:0 24px 50px rgba(14,18,38,.22);background:#fff}
.kx-phone:nth-child(2){transform:translateY(28px)}
/* daily brief */
html.keep-product .network-section{background:radial-gradient(ellipse at 15% 0,#2d3c8c 0,#1B2347 40%,var(--kx-night) 80%)}
.kx-brief-shot{margin:0 0 18px;border-radius:18px;overflow:hidden;border:1px solid #ffffff26;box-shadow:0 24px 60px rgba(0,0,0,.35);aspect-ratio:16/10}
.kx-brief-shot img{width:100%;height:100%;object-fit:cover;object-position:top}
html.keep-product .network-map{border-radius:18px;background:#ffffff0f;border-color:#ffffff26}
/* form */
html.keep-product .brief-section{background:var(--kx-soft)}
html.keep-product .form{border-radius:var(--kx-r);border:1px solid var(--kx-line);box-shadow:var(--kx-shadow)}
html.keep-product .form input,html.keep-product .form select,html.keep-product .form textarea{border-radius:12px}
html.keep-product .site-footer{background:var(--kx-night)}
/* professional network */
.kx-network{background:#fff}
.kx-plan{display:inline-block;margin-left:6px;padding:2px 10px;border-radius:999px;background:#FFF4E2;color:#8a5a12;font-size:12px;font-weight:700;vertical-align:middle}
.kx-map{position:relative;margin:8px 0 26px;border-radius:var(--kx-r);overflow:hidden;box-shadow:0 30px 80px rgba(14,18,38,.25);background:#0E1226}
.kx-map img{width:100%;height:auto;display:block}
.kx-map-tags span{position:absolute;transform:translateX(-50%);white-space:nowrap;padding:3px 10px;border-radius:999px;background:rgba(14,18,38,.82);border:1px solid color-mix(in srgb,var(--accent) 70%,transparent);color:#fff;font-size:12px;font-weight:700}
.kx-map figcaption{position:absolute;left:20px;top:16px;color:#B4BEF0;font:600 12px/1.4 ui-monospace,monospace;letter-spacing:.06em}
.kx-connect-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.kx-connect-card{background:#fff;border:1px solid var(--kx-line);border-radius:var(--kx-r);overflow:hidden;box-shadow:var(--kx-shadow);transition:transform .25s,box-shadow .25s}
.kx-connect-card:hover{transform:translateY(-3px);box-shadow:0 18px 48px rgba(20,26,46,.12)}
.kx-connect-card figure{position:relative;margin:0;aspect-ratio:900/570;overflow:hidden;border-bottom:1px solid var(--kx-line);background:#e6e9f4}
.kx-connect-card figcaption,.kx-moment figcaption{position:absolute;right:8px;bottom:8px;font-size:10.5px;line-height:1}
.kx-connect-card figcaption a,.kx-moment figcaption a{color:#fff;background:rgba(14,18,38,.6);padding:4px 7px;border-radius:999px;text-decoration:none}
.kx-moments{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px;margin-top:20px}
.kx-moment{position:relative;margin:0;aspect-ratio:4/5;border-radius:18px;overflow:hidden;background:#e6e9f4}
.kx-moment img{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.kx-moment:hover img{transform:scale(1.05)}
.kx-moment span{position:absolute;left:10px;top:10px;background:#fff;color:var(--kx-indigo);font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px}
.kx-moment figcaption{opacity:0;transition:opacity .2s}.kx-moment:hover figcaption,.kx-moment:focus-within figcaption{opacity:1}
.kx-connect-card img{width:100%;height:100%;object-fit:cover;display:block}
.kx-connect-card>div{padding:18px 22px 24px}
.kx-connect-card h3{margin:8px 0 8px;font-size:20px}
.kx-connect-card p{color:var(--kx-muted);font-size:15px;line-height:1.75;margin:0}
@media(max-width:1100px){.kx-map-tags span{font-size:11px;padding:2px 8px}}
@media(max-width:1100px){.kx-moments{grid-template-columns:repeat(4,minmax(0,1fr))}.kx-moment:nth-child(n+5){display:none}}
@media(max-width:600px){.kx-moments{grid-template-columns:repeat(2,minmax(0,1fr))}.kx-moment:nth-child(n+5){display:none}.kx-moment figcaption{opacity:1}}
@media(max-width:900px){.kx-connect-grid{grid-template-columns:1fr}.kx-map-tags,.kx-map figcaption{display:none}}
@media(max-width:900px){.kx-devices{grid-template-columns:1fr}.kx-phones{justify-content:center}.kx-phone:nth-child(2){transform:none}}
@media(max-width:600px){.kx-face{width:132px}.kx-phone img{width:138px}.kx-ribbon{padding-top:40px}.kx-bar span{display:none}}
"""


def write_assets():
    (EX / 'assets' / 'landing-media.js').write_text(JS, encoding='utf-8')
    (EX / 'keep121-look.css').write_text(CSS, encoding='utf-8')


if __name__ == '__main__':
    if '--no-capture' not in sys.argv:
        capture()
    write_data()
    write_assets()
    patch_landing()
    patch_network()
    patch_photos()
    patch_shell()
    print('KeepExpert landing upgraded:', VER)
    if (EX / 'partials').exists():  # pages were split later: re-apply that layer
        import restructure_expert_pages
        restructure_expert_pages.build()
