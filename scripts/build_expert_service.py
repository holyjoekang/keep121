"""Build the KeepExpert service from the existing professional-site collection.

Run before the legacy keephome/ HTML is converted to redirects. Personal profile
facts are preserved; only their service branding and internal routes change.
"""
from pathlib import Path
import re
import shutil
import sys
from PIL import Image, ImageDraw, ImageFont
from sync_expert_share import sync as sync_share_metadata

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'keephome'
DEST = ROOT / 'expert'
def refresh_service_copy():
    replacements = {
        '연간 구독·전문가 지원 안내': '제작·운영 지원 안내',
        'Self · 이력 관리 구독 내 직접 편집 (예정)': 'Self · 직접 편집 기능 (향후 지원)',
        'AI · 이력 관리 연간 구독 내 기본 편집 (연 19,000원 가안)': 'AI · 자료 정리·수정 보조 (향후 지원)',
        'Expert · KeepExpert Plus 집중 개선 (1회 179,000원 가안)': 'Expert · 전문가의 콘텐츠·디자인 개선 상담',
        '연 1~2만원 구독과 1회 15~20만원 전문가 지원은 검증 가안입니다.': '제작·개선 비용과 지원 범위는 요청 내용을 검토한 뒤 안내합니다.',
        '직접 편집 권한·AI 자동 반영·구독 결제는 준비 중입니다.': '실사이트 직접 편집·AI 자동 반영·온라인 결제는 준비 중입니다.',
    }
    for path in [DEST / 'templates.html', DEST / 'mjsong' / 'requests.js']:
        if path.exists():
            text = path.read_text(encoding='utf-8')
            for before, after in replacements.items():
                text = text.replace(before, after)
            path.write_text(text, encoding='utf-8')
if '--refresh-copy' in sys.argv:
    refresh_service_copy()
    print('KeepExpert product copy aligned with production and maintenance consultation.')
    raise SystemExit(0)
if 'class="profile-stage"' not in (SOURCE / 'index.html').read_text(encoding='utf-8'):
    if (DEST / 'landing.html').exists():
        refresh_service_copy()
        sync_share_metadata()
        print('Legacy source has migrated; preserving the existing KeepExpert build.')
        raise SystemExit(0)
    raise SystemExit('Build requires the pre-migration professional collection source.')
shutil.copytree(SOURCE, DEST, dirs_exist_ok=True)
TEXT = {'.html', '.css', '.js', '.mjs', '.json', '.md', '.svg'}
for path in DEST.rglob('*'):
    if path.is_file() and path.suffix in TEXT:
        original = path.read_text(encoding='utf-8')
        text = original.replace('KeepHome', 'KeepExpert').replace('KEEPHOME', 'KEEPEXPERT').replace('keephome', 'expert')
        path.write_text(text, encoding='utf-8')

old = (DEST / 'index.html').read_text(encoding='utf-8')
stage = re.search(r'<div class="profile-stage".*?</div></div>\s*<div class="wrap hero-footer">', old, re.S).group(0)
stage = stage[:stage.rfind('</div>')]
stage = stage[:stage.find('<div class="wrap hero-footer">')]
# The matched tail closes both the stage and the old hero-inner; keep the stage.
stage = stage.rstrip()
if stage.endswith('</div></div>'):
    stage = stage[:-6]
collection = re.search(r'<section class="section collection-section".*?</section>', old, re.S).group(0)
collection = collection.replace('전문성은 다르게,<br>표현은 나답게.', '같은 전문성도,<br>나만의 인상으로.')
collection = collection.replace('12개 직업군을 위한 각각의 디자인. 완성된 온라인 프로필을 둘러보고 마음에 드는 디자인을 선택해 보세요.', '연구 아카이브부터 크리에이티브 포트폴리오까지. 12가지 서로 다른 디자인에서 나의 전문성을 가장 잘 보여줄 구성을 찾아보세요.')
form = re.search(r'<form class="form" id="briefForm".*?</form>', old, re.S).group(0)
form = form.replace('[KeepExpert] 이력 관리 및 기관 도입 상담', '[KeepExpert] 전문가 홈페이지 제작 상담')
form = form.replace('희망 운영 방식', '희망 제작 방식').replace('이력 관리 연간 구독 (19,000원 가안)', '템플릿 기반 홈페이지 제작').replace('KeepExpert Plus 전문가 지원 (179,000원 가안)', '자료 정리·브랜딩 지원 포함 제작').replace('학교·기관 단체 구독 상담', '기관·팀 전문가 소개 사이트')
form = form.replace('<option>이력서·경력 관리</option>', '<option>전문가 홈페이지·디지털 이력서</option>').replace('<option>인생 기록</option>', '<option>강의·자문 문의 연결</option>')
form = form.replace('필요한 공간', '필요한 콘텐츠').replace('나의 소개', '전문가 소개').replace('나의 일', '대표 실적').replace('서재와 글', '논문·저서·칼럼').replace('일상과 여행', '강의·자문 안내').replace('비전', '프로젝트 사례').replace('3D 공간', '문의·연락')
form = form.replace('경력 소개, 사진, 글 등 보유한 자료와 원하는 홈페이지 분위기를 알려 주세요.', '보유한 이력서·프로필과 알리고 싶은 전문 분야, 만나고 싶은 고객을 알려 주세요.')

form = form.replace('<fieldset><legend>필요한 콘텐츠</legend>', '''<label class="profile-choice">프로필 언어 구성<select name="profileEdition"><option value="한국어 프로필 (기본)">한국어 프로필 · 기본</option><option value="글로벌 프로필 (다국어 부가서비스)">글로벌 프로필 · 다국어 부가서비스</option></select><small>영어·중국어 버전은 선택형 부가서비스입니다. 번역·운영 범위는 상담 시 협의합니다.</small></label><fieldset><legend>필요한 콘텐츠</legend>''', 1)

content = '''<section class="hero" aria-labelledby="hero-title"><div class="wrap hero-inner">
<div class="hero-copy"><p class="eyebrow">YOUR EXPERTISE, CLEARLY PRESENTED</p>
<h1 id="hero-title">쌓아온 전문성을,<br><em>당신의 홈페이지로.</em></h1>
<p class="lead">이력서에 담긴 경력과 실적을 한눈에.<br>당신이 누구이며, 어떤 일을 함께할 수 있는지<br>명확하게 전하는 전문가 홈페이지를 만듭니다.</p>
<div class="actions"><a class="button" href="demos/">12가지 디자인 보기</a><a class="button ghost" href="templates.html#studio">내 프로필로 편집 체험</a></div>
<p class="micro">디지털 이력서 · 전문가 브랜딩 · 강의와 자문 소개</p></div>''' + stage + '''</div>
<div class="wrap expertise-strip"><span>RESEARCH & EDUCATION</span><span>CONSULTING & ADVISORY</span><span>CREATIVE & TECHNOLOGY</span></div></section>
<section class="section value-section" id="service"><div class="wrap"><div class="section-head"><div><p class="eyebrow">FROM RESUME TO REPUTATION</p><h2>경력의 나열에서,<br>전문성의 전달로.</h2></div><p>경력과 실적은 근거가 되고,<br>당신의 관점은 차이가 됩니다.<br>방문자가 이해하고 연락할 수 있도록 구성합니다.</p></div>
<div class="value-grid"><article><span class="value-label">PROFILE</span><h3>누구인지 명확하게</h3><p>디지털 이력서를 바탕으로 전문 분야와 경력, 연구·활동을 체계적으로 정리합니다.</p></article><article><span class="value-label">EVIDENCE</span><h3>실적으로 설득력 있게</h3><p>논문과 저서, 프로젝트와 대표 사례로 경험의 깊이를 보여줍니다.</p></article><article><span class="value-label">CONTACT</span><h3>함께할 일을 구체적으로</h3><p>강의 주제와 자문 분야, 협업 범위와 연락 방법을 알기 쉽게 소개합니다.</p></article></div></div></section>''' + collection + '''
<section class="section examples" id="showcase"><div class="wrap"><div class="section-head"><div><p class="eyebrow">PROFILE STUDIES</p><h2>한 사람의 경험을,<br>하나의 브랜드로.</h2></div><p>공개자료를 토대로 구성한 전문가 홈페이지 제작 시안입니다. 실제로 내용을 둘러보며 구성과 읽는 흐름을 확인해 보세요.</p></div>
<div class="profile-groups" aria-label="프로필 서비스 구분"><section class="profile-group" data-profile-type="korean"><div class="profile-group-head"><h3>한국어 프로필</h3><p>기본 서비스 · 한국어 홈페이지</p></div><div class="study-grid"><a class="study" href="mjsong/"><div class="study-portrait song"><img src="mjsong/portrait.jpg" width="709" height="1536" loading="lazy" alt="송명주 공개 프로필 사진"></div><div><span class="value-label">MENTORING & EDUCATION</span><h3>송명주</h3><p>창업지원과 강의, 저서까지.<br>경험을 연결하는 프로필.</p><span class="study-link">한국어 프로필 보기</span></div></a></div></section><section class="profile-group" data-profile-type="global"><div class="profile-group-head"><h3>글로벌 프로필</h3><span class="profile-addon">부가서비스</span><p>한국어 · English · 中文 지원</p></div><div class="study-grid"><a class="study" href="bycho/"><div class="study-portrait"><img src="bycho/portrait.jpg" width="236" height="315" loading="lazy" alt="조부연 교수 공개 프로필 사진"></div><div><span class="value-label">RESEARCH & PRACTICE</span><h3>조부연 교수</h3><p>연구와 교육, 현장을 잇는<br>학술 포트폴리오.</p><span class="study-link">글로벌 프로필 보기 · KO / EN / 中文</span></div></a><a class="study" href="harry/"><div class="study-portrait"><img src="harry/portrait-bs.webp?v=20261216" width="238" height="280" loading="lazy" alt="Harry (BS) KANG 제작 시안 제공 사진"></div><div><span class="value-label">GLOBAL BUSINESS &amp; INNOVATION</span><h3>Harry (BS) KANG</h3><p>공학과 다국어 역량으로<br>글로벌 창업 생태계를 연결.</p><span class="study-link">글로벌 프로필 보기 · EN / 한국어 / 中文</span></div></a></div></section></div>
<p class="fine">위 사이트는 제작 제안 시안이며, 본인 또는 소속기관의 공식·승인 사이트가 아닙니다. 자료의 출처와 확인 범위는 각 사이트에 표시했습니다.</p></div></section>
<section class="section process-section" id="process"><div class="wrap"><div class="section-head"><div><p class="eyebrow">DESIGNED AROUND YOUR EXPERTISE</p><h2>자료에서 시작해,<br>당신다운 사이트로.</h2></div><p>이미 가지고 있는 이력서와 프로필로 시작합니다. 전문성을 소개할 대상과 목적에 맞춰 함께 완성합니다.</p></div>
<div class="process-grid"><article class="process-step"><span class="step">DISCOVER</span><h3>자료와 목적 정리</h3><p>기존 이력서·논문·프로젝트 자료를 검토하고, 누구에게 어떤 전문성을 알릴지 정합니다.</p></article><article class="process-step"><span class="step">DESIGN</span><h3>콘텐츠와 디자인 구성</h3><p>핵심 경력과 대표 실적을 선별하고, 템플릿을 바탕으로 홈페이지의 흐름과 인상을 설계합니다.</p></article><article class="process-step"><span class="step">PUBLISH</span><h3>확인하고 공개</h3><p>내용과 공개 범위, 모바일 화면을 확인한 뒤 공개합니다. 이후 수정과 운영 범위는 상담에서 정합니다.</p></article></div></div></section>
<section class="network-section" id="network"><div class="wrap network-inner"><div><p class="eyebrow">개인 프로필 부가서비스</p><h2>내 연구와 프로젝트로 읽는<br>Daily Brief</h2><p>개인별 전담 에이전트가 대표 활동과 연결되는 핵심 동향 10건을 선별합니다. 내 홈페이지에서는 중요한 변화와 오늘 할 일을 두 문장으로 읽고, 상세판에서 10건의 근거를 확인하세요.</p><a class="brief-intro-link" href="brief/">Daily Brief 편집 방식 보기 <span aria-hidden="true">→</span></a><div class="global-addon-info"><h3>글로벌 프로필 · 선택형 부가서비스</h3><p>기본 한국어 프로필에 영어·중국어 버전을 추가하여 해외 연구자, 기업, 파트너에게 전문성을 소개합니다. 현재 조부연 교수와 Harry (BS) KANG 제작 시안에서 체험할 수 있으며, 번역 및 유지관리 범위와 비용은 별도로 상담합니다.</p><a href="#showcase">글로벌 프로필 시안 보기 →</a></div></div><div class="network-map"><div class="route-step"><span>프로필</span><strong>내 논문 · 프로젝트 · 다음 목표</strong></div><div class="route-step"><span>선별</span><strong>관련 소식과 원문 대조</strong></div><div class="route-step"><span>내 홈페이지</span><strong>Executive Summary → 개인 상세판</strong></div></div><p class="network-plans">향후 확장 계획 · 전문 분야 탐색, 전문가 교류, 강의·자문 및 프로젝트 협업</p></div></section>
<section class="section" id="plans"><div class="wrap"><div class="section-head"><div><p class="eyebrow">START WITH WHAT YOU NEED</p><h2>필요한 만큼,<br>함께 만듭니다.</h2></div><p>먼저 디자인을 체험하고, 필요한 제작 범위를 상담하세요. 자료 정리와 맞춤 디자인, 운영 지원에 따라 견적을 안내합니다.</p></div>
<div class="offer-grid"><article class="offer"><span class="value-label">EXPLORE</span><h3>템플릿 편집 체험</h3><p class="offer-price">무료</p><p>12가지 디자인에서 업종과 소개 문구를 바꾸고 나만의 홈페이지 구성을 미리 확인합니다.</p><ul><li>이름·전문 분야·소개 편집</li><li>직업별 구성과 디자인 선택</li><li>개인 설계 JSON 내보내기</li></ul><a class="button ghost" href="templates.html#studio">직접 체험하기</a></article><article class="offer featured"><span class="value-label">BUILD</span><h3>전문가 홈페이지 제작</h3><p class="offer-price">범위별 상담</p><p>디지털 이력서를 바탕으로 전문성을 전달하는 홈페이지를 구성합니다.</p><ul><li>프로필·경력·대표 실적 정리</li><li>템플릿 기반 또는 맞춤 디자인</li><li>강의·자문 소개와 연락 안내</li></ul><a class="button" href="#brief">제작 범위 상담하기</a></article><article class="offer"><span class="value-label">GROW</span><h3>콘텐츠와 운영 지원</h3><p class="offer-price">필요에 따라</p><p>새로운 경력과 활동을 반영하고 홈페이지의 콘텐츠와 구성을 발전시킵니다.</p><ul><li>새로운 논문·저서·활동 추가</li><li>소개 문구와 실적 구성 개선</li><li>유지관리 범위·주기 협의</li></ul><a class="button ghost" href="#brief">운영 지원 상담하기</a></article></div>
<p class="fine">편집 체험의 입력 내용은 공개 사이트에 자동 반영되지 않습니다. 로그인 기반 관리, AI 자동 수정과 온라인 결제는 준비 중입니다. 제작·운영 비용과 제공 범위는 진행 전 안내합니다.</p></div></section>
<section class="section brief-section" id="brief"><div class="wrap brief-layout"><div class="brief-intro"><p class="eyebrow">LET YOUR EXPERTISE BE SEEN</p><h2>당신의 전문성을<br>소개할 차례입니다.</h2><p>어떤 일을 해왔고, 누구와 연결되고 싶은지 알려 주세요. 기존 이력서가 있다면 그 자료에서 시작할 수 있습니다.</p><a class="text-link" href="mailto:holyjoekang@gmail.com?subject=KeepExpert%20제작상담">holyjoekang@gmail.com</a><p class="fine">상담 내용은 위 이메일로 접수됩니다.<br>회신받을 이메일을 정확하게 입력해 주세요.</p></div>''' + form + '''</div></section>
<aside class="home-link"><div class="wrap"><div><span>LOOKING FOR A MORE PERSONAL PLACE?</span><h2>삶과 취향을 담는 나만의 공간은 KeepHome.</h2><p>여행, 독서, 가족, 일상과 좋아하는 것들로 나만의 사이트를 자유롭게 꾸며보세요.</p></div><a class="button ghost" href="/home/">KeepHome 둘러보기</a></div></aside>
<footer class="site-footer"><div class="wrap"><div class="footer-top"><div><a class="brand" href="./">KeepExpert</a><p>쌓아온 전문성을, 당신의 홈페이지로.<br>EXPERTISE. EVIDENCE. CONNECTION.</p></div><div class="footer-column"><h2>EXPLORE</h2><a href="demos/">12가지 전문가 디자인</a><a href="templates.html">템플릿 편집 체험</a><a href="#network">네트워크 확장 계획</a><a href="#brief">홈페이지 제작 상담</a></div><div class="footer-column"><h2>KEEP FAMILY</h2><a href="/home/">KeepHome · 개인의 공간</a><a href="/news/">KeepNews</a><a href="/trend/">KeepTrend</a><a href="/related.html">관련 서비스</a><a href="/">Keep121</a></div></div><div class="footer-bottom"><span>© 2026 KeepExpert · A Keep121 service</span><span>전문가 홈페이지 · 디지털 이력서 · 퍼스널 브랜딩</span></div></div></footer>'''
# Decorative arrows from the reused templates are unnecessary for the landing.
content = content.replace(' <span aria-hidden="true">↗</span>', '').replace(' ↗', '').replace(' ↓', '')
(DEST / 'landing.html').write_text(content, encoding='utf-8')

title = 'KeepExpert | 디지털 이력서 기반 전문가 홈페이지'
desc = '경력·논문·저서·대표 실적을 당신의 전문가 홈페이지로. 12가지 디자인과 편집 체험, 맞춤 제작 상담을 만나보세요.'
head = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><meta name="description" content="{desc}"><meta name="theme-color" content="#142538"><link rel="canonical" href="https://keep121.co.kr/expert/"><meta property="og:type" content="website"><meta property="og:site_name" content="KeepExpert"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="https://keep121.co.kr/expert/"><meta property="og:image" content="https://keep121.co.kr/expert/assets/share-expert-20261206.jpg"><meta property="og:image:secure_url" content="https://keep121.co.kr/expert/assets/share-expert-20261206.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="KeepExpert, 쌓아온 전문성을 당신의 홈페이지로"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="https://keep121.co.kr/expert/assets/share-expert-20261206.jpg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700;800&family=Noto+Serif+KR:wght@500;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="design.css"><link rel="stylesheet" href="home-premium.css"><link rel="stylesheet" href="expert.css"><script type="module" src="assets/expert.js"></script></head>'''
header = '''<body><a class="skip" href="#main">본문 바로가기</a><header class="site-header"><div class="wrap header-inner"><a class="brand" href="./" aria-label="KeepExpert 홈"><span class="expert-mark" aria-hidden="true">K<span>E</span></span><span>KeepExpert<small>EXPERTISE, MADE VISIBLE</small></span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">메뉴</button><nav class="nav" id="site-nav" aria-label="주 메뉴"><a href="#service">KeepExpert</a><a href="demos/">디자인 컬렉션</a><a href="#showcase">제작 시안</a><a href="#network">앞으로의 연결</a><a class="nav-cta" href="#brief">홈페이지 제작 상담</a></nav></div></header>'''
(DEST / 'index.html').write_text(head + header + '<main id="main"><div class="wrap load-state"><h1>쌓아온 전문성을, 당신의 홈페이지로.</h1><p>디지털 이력서를 기반으로 만드는 KeepExpert 전문가 홈페이지.</p><p><a href="demos/">디자인 컬렉션</a> · <a href="templates.html">편집 체험</a> · <a href="mailto:holyjoekang@gmail.com?subject=KeepExpert">제작 상담</a></p><p id="loadStatus" role="status">사이트를 불러오고 있습니다.</p></div></main><noscript><p class="wrap">전체 서비스 소개를 보려면 JavaScript를 켜 주세요. 위 링크로 디자인과 편집 안내를 볼 수 있습니다.</p></noscript></body></html>', encoding='utf-8')
(DEST / 'assets' / 'expert.js').write_text('''const main = document.getElementById('main');
try {
  const response = await fetch(new URL('../landing.html', import.meta.url));
  if (!response.ok) throw new Error('Content unavailable');
  main.innerHTML = await response.text();
  await import('./home.js');
  import('./profile-orbit.js?v=20261207').then(({mountProfileOrbit}) => mountProfileOrbit(document.querySelector('.profile-stage'))).catch(error => console.warn('KeepExpert 3D showcase fallback',error));
  const template = new URLSearchParams(location.search).get('template');
  if (template) document.getElementById('preferredTemplate').value = template.slice(0,120);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
} catch (error) {
  const status = document.getElementById('loadStatus');
  if(status) status.textContent = '서비스 소개를 불러오지 못했습니다. 위 링크로 디자인을 확인하거나 이메일로 문의해 주세요.';
  console.error('KeepExpert content loading failed', error);
}
''', encoding='utf-8')

css = '''/* KeepExpert: a distinct professional identity, shared collection foundations. */
:root{--paper:#f6f8fa;--ink:#172b3c;--green:#244d72;--night:#142538;--gold:#e6c48b;--muted:#5c6d7b}body{background:var(--paper)}.wrap{width:min(1240px,calc(100% - 64px))}.site-header{background:#142538f5}.expert-mark{display:flex;align-items:baseline;justify-content:center;width:42px;height:42px;border:1px solid #e6c48b66;font:700 23px/40px Georgia,serif;color:#e6c48b}.expert-mark span{font-size:16px;margin-left:-2px}.brand small{font-size:10px;letter-spacing:.1em}.header-inner{gap:20px}.site-header .nav{gap:20px;font-size:14px}.hero{background:radial-gradient(ellipse at 86% 28%,#294965 0,#192f45 44%,#142538 78%)}.hero-inner{padding:78px 0 68px;min-height:650px;grid-template-columns:1.08fr .92fr;gap:58px}.hero-copy h1{font-family:var(--sans);font-weight:700;line-height:1.4;font-size:clamp(36px,4.1vw,60px);letter-spacing:-.065em}.hero .lead{font-size:18px;line-height:1.9;max-width:none;color:#d7e0e8}.hero .micro{font-size:14px;color:#b8cbd9}.profile-stage{transform:rotate(1deg);background:#e8edf2;border-color:#bdcbd7;box-shadow:0 24px 80px #07172580}.profile-stage-top,.stage-bottom{color:#435c70;font-size:11px}.stage-bottom a{color:#234e73}.hero-example small{font-size:12px}.expertise-strip{display:flex;justify-content:space-between;gap:20px;border-top:1px solid #ffffff26;padding:24px 0;font-size:11px;letter-spacing:.13em;color:#aebdca}.section{padding:92px 0}.section-head{align-items:start;gap:32px}.section-head h2{font-family:var(--sans);font-weight:700;font-size:clamp(30px,3.3vw,46px);line-height:1.4}.section-head>p{font-size:16px;line-height:1.8;max-width:440px}.eyebrow{font-size:12px;letter-spacing:.12em;color:#396182}.value-section{background:#fff}.value-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px;margin-top:42px}.value-grid article{border-top:2px solid #a8bacb;padding:26px 0 0}.value-label{font-size:12px;font-weight:700;letter-spacing:.13em;color:#5c768b}.value-grid h3{margin-top:14px;font-size:24px}.value-grid p{font-size:16px;color:#526775;line-height:1.9}.collection-section{background:#eaf0f5}.home-template-grid{gap:22px}.home-template{border-color:#ced8e0;border-radius:4px}.home-template-preview{min-height:220px;padding:20px}.home-template-preview small{font-size:10px}.home-template-preview span{font-size:13px}.home-template-copy small{font-size:13px}.home-template-copy b{font-size:16px}.home-template-copy a{font-size:14px;color:#244d72}.home-template-preview h3{font-size:31px}.button{border-radius:3px;background:#244d72;border-color:#244d72;font-size:15px}.button:hover{background:#173b5a}.button.ghost{color:#244d72}.study-grid{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:35px}.study{display:grid;grid-template-columns:.65fr 1fr;align-items:center;gap:30px;background:#fff;border:1px solid #d8e0e6;padding:26px;min-width:0}.study-portrait{overflow:hidden;height:230px;background:#e7edf1}.study-portrait img{height:100%;width:100%;object-fit:cover;object-position:center top}.study-portrait.song img{object-position:center 24%}.study h3{font-size:26px;margin-top:10px}.study p{font-size:15px;color:#526775;line-height:1.8}.study-link{display:inline-block;margin-top:25px;padding-bottom:5px;border-bottom:1px solid #8099ac;font-size:14px;font-weight:600}.study:hover{border-color:#7996ac}.fine{font-size:13px;line-height:1.8;color:#61727e}.process-section{background:#fff}.process-grid{gap:24px}.process-step{border-color:#d8e0e6}.process-step .step{font-size:12px;color:#5b7690}.process-step h3{font-size:22px}.process-step p{font-size:16px;line-height:1.8}.network-section{background:#142538;color:#fff;padding:90px 0}.network-inner{display:grid;grid-template-columns:1.2fr .8fr;align-items:center;gap:60px}.planned{display:inline-block;color:#e6c48b;border:1px solid #e6c48b65;padding:6px 12px;font-size:13px;margin-bottom:24px}.network-section h2{font-family:var(--sans);font-size:clamp(30px,3.2vw,44px);font-weight:700;line-height:1.4}.network-section p{font-size:17px;color:#c2d0db;line-height:1.9}.network-section .fine{font-size:13px;color:#a8bac9;max-width:550px}.network-map{padding:36px 25px;background:#21394f;border:1px solid #486074;box-shadow:15px 15px 0 #0d2031}.network-core{text-align:center;font:700 39px Georgia,serif;color:#e6c48b;padding:20px 0 40px}.network-core small{display:block;font:10px var(--sans);letter-spacing:.12em;margin-top:12px;color:#b7c9d8}.network-links{display:grid;grid-template-columns:1fr 1fr;gap:12px}.network-links span{border:1px solid #67819680;padding:15px 4px;text-align:center;color:#d1dfe9;font-size:14px}.offer-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}.offer{display:flex;flex-direction:column;background:#fff;border:1px solid #d5dfe7;padding:30px}.offer.featured{border:2px solid #244d72}.offer h3{margin-top:12px;font-size:22px}.offer-price{font-size:27px;font-weight:700;margin:24px 0 0;letter-spacing:-.04em}.offer p:not(.offer-price){font-size:15px;color:#596d7b;min-height:88px;line-height:1.8}.offer ul{padding-left:20px;font-size:14px;line-height:2.1;color:#415a6e;margin:23px 0 28px}.offer .button{margin-top:auto}.brief-section{background:#eaf0f5}.brief-intro h2{font-family:var(--sans);font-size:clamp(30px,3vw,44px);font-weight:700}.brief-intro>p{font-size:16px;color:#4e6577}.form{border-color:#c9d7e1;background:#fff}.form input,.form textarea,.form select{background:#f8fafb;border-color:#b8c9d6;font-size:16px}.form label,.choices .check{font-size:14px}.form .button{background:#244d72;border-color:#244d72}.form .preview-button{color:#244d72}.home-link{background:#fff;border-top:1px solid #d6dfe6;padding:50px 0}.home-link .wrap{display:flex;align-items:center;justify-content:space-between;gap:30px}.home-link span{font-size:11px;letter-spacing:.09em;color:#617a8d}.home-link h2{font:600 22px/1.6 var(--sans);margin-top:10px}.home-link p{font-size:15px;color:#5a6f7e}.home-link .button{flex-shrink:0}.site-footer{background:#142538}.load-state{padding:80px 0;min-height:500px}.load-state h1{font-size:38px}.footer-column a{font-size:14px}.footer-bottom{font-size:12px}
@media(max-width:1100px){.header-inner{gap:16px}.site-header .nav{gap:13px;font-size:13px}.hero-inner{gap:26px}.hero-copy h1{font-size:clamp(34px,4.2vw,52px)}.study{gap:18px;padding:20px}.study-portrait{height:210px}.offer{padding:22px}.offer h3{font-size:20px}}
@media(max-width:900px){.wrap{width:min(100% - 40px,1240px)}.site-header .nav{display:none}.site-header .nav.open{display:flex}.menu-toggle{display:block;margin-left:auto;background:transparent;color:#fff;border:1px solid #ffffff55;padding:7px 12px}.hero-inner{grid-template-columns:1fr;padding:52px 0 38px;gap:40px}.hero-copy h1{font-size:clamp(36px,6.5vw,57px)}.hero .lead{font-size:17px}.profile-stage{max-width:620px;justify-self:center;width:100%;transform:none}.section{padding:65px 0}.value-grid{gap:22px}.value-grid h3{font-size:21px}.study-grid{gap:16px}.study{grid-template-columns:1fr;padding:22px}.study-portrait{height:230px}.study-portrait img{object-fit:contain}.network-inner{grid-template-columns:1fr;gap:35px}.network-map{max-width:520px;width:100%;justify-self:center}.offer-grid{grid-template-columns:1fr}.offer{padding:28px}.offer p:not(.offer-price){min-height:0}.offer .button{align-self:start}.home-link .wrap{align-items:flex-start;flex-direction:column}.expertise-strip{font-size:10px;gap:12px}.home-template-preview{min-height:190px}}
@media(max-width:600px){.wrap{width:calc(100% - 36px)}.header-inner{height:72px}.brand{font-size:25px}.brand small{font-size:8px}.expert-mark{width:36px;height:36px;line-height:34px}.hero-inner{padding-top:38px}.hero-copy h1{font-size:clamp(30px,7.4vw,42px)}.hero .lead{font-size:16px}.hero .micro{font-size:13px}.hero .actions{align-items:stretch;gap:10px}.hero .button{font-size:14px;padding:11px 15px;min-height:46px}.expertise-strip{flex-wrap:wrap;justify-content:flex-start;font-size:9px;letter-spacing:.06em}.section-head{display:block}.section-head>p{margin-top:20px}.section-head h2{font-size:31px}.value-grid{grid-template-columns:1fr;gap:28px}.value-grid h3{font-size:23px}.home-template-grid{grid-template-columns:1fr;gap:18px}.home-template-preview{grid-template-columns:1fr 42%;padding:20px;min-height:190px}.home-template-preview img{grid-row:auto;aspect-ratio:3/4;max-height:180px}.home-template-preview[data-style=author]{grid-template-columns:42% 1fr}.home-template-preview[data-style=author] img{grid-row:1;grid-column:1}.home-template-preview[data-style=author]>div{grid-row:1;grid-column:2}.home-template-preview h3{font-size:29px}.home-template-preview span{display:block;font-size:13px}.home-template-preview small{font-size:11px}.home-template-copy{padding:18px}.home-template-copy small{font-size:13px}.home-template-copy b{font-size:16px}.home-template-copy a{font-size:14px}.study-grid{grid-template-columns:1fr}.study{grid-template-columns:110px 1fr;gap:20px;padding:20px}.study-portrait{height:170px}.study-portrait img{object-fit:cover}.study h3{font-size:23px}.study .value-label{font-size:9px}.study p{font-size:14px}.study-link{margin-top:15px;font-size:13px}.network-section{padding:60px 0}.network-section h2{font-size:30px}.network-section p{font-size:16px}.network-map{padding:22px 18px;box-shadow:8px 8px 0 #0d2031}.network-core{font-size:34px}.network-links span{font-size:13px}.home-link h2{font-size:20px}.profile-stage-top{font-size:9px}.stage-bottom{font-size:11px}.hero-example small{font-size:11px}.hero-example .example-type{font-size:9px}.fine{font-size:13px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
'''
css += '''
/* Three proposals share the available desktop width without a trailing empty cell. */
@media(min-width:901px){.study-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.study{grid-template-columns:1fr;gap:14px;padding:18px}.study-portrait{height:200px}.study-portrait img{object-fit:contain}.study h3{overflow-wrap:anywhere}}
.study[href="harry/"] .study-portrait img{object-fit:contain;object-position:center}
'''
css += '''
/* KeepExpert profile edition groups: Korean standard / multilingual optional service. */
.profile-groups{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:24px;margin-top:30px;align-items:start}
.profile-group{min-width:0}.profile-group-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin-bottom:10px}.profile-group-head h3{font-size:20px;margin:0;line-height:1.4}.profile-group-head p{flex-basis:100%;margin:0;font-size:14px;line-height:1.6;color:#526775}.profile-group .study-grid{margin-top:0;grid-template-columns:minmax(0,1fr);gap:14px}.profile-group[data-profile-type="global"] .study-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.profile-group .study{height:100%;display:flex;flex-direction:column;align-items:stretch;padding:16px;gap:12px}.profile-group .study-portrait{height:clamp(160px,17vw,215px)}.profile-group .study-portrait img{object-fit:contain}.profile-group .study h3{font-size:clamp(21px,2vw,26px);line-height:1.25;overflow-wrap:anywhere}.profile-group .study-link{margin-top:12px}.profile-addon{display:inline-block;border:1px solid #a8b6c6;border-radius:4px;padding:2px 7px;color:#23306b;font-size:12px;font-weight:700}.global-addon-info{padding:16px 0 0;border-top:1px solid #ffffff38;margin-top:16px}.global-addon-info h3{font-size:20px;color:inherit;margin:0 0 6px}.global-addon-info p{margin:0 0 9px}.global-addon-info a{color:inherit;text-decoration:underline}.profile-choice{margin:12px 0}.profile-choice small{display:block;color:#526775;line-height:1.5;margin-top:4px}
@media(max-width:900px){.profile-groups{grid-template-columns:1fr;gap:24px}.profile-group[data-profile-type="korean"] .study{display:grid;grid-template-columns:110px minmax(0,1fr);align-items:center}.profile-group[data-profile-type="korean"] .study-portrait{height:160px}}
@media(max-width:600px){.profile-group[data-profile-type="global"] .study-grid{grid-template-columns:1fr}.profile-group .study,.profile-group[data-profile-type="korean"] .study{display:grid;grid-template-columns:95px minmax(0,1fr);align-items:center;padding:12px;gap:12px}.profile-group .study-portrait,.profile-group[data-profile-type="korean"] .study-portrait{height:132px}.profile-group .study h3{font-size:21px}.profile-group .study-link{font-size:13px}}
'''
(DEST / 'expert.css').write_text(css, encoding='utf-8')

# Preserve the browser's existing saved request history after a URL migration.
requests = DEST / 'mjsong' / 'requests.js'
request_text = requests.read_text(encoding='utf-8').replace("const key='expert:request-notes:v2:'+site;", "// Legacy storage namespace is intentional: retain saved records after the route migration.\n const key='keephome:request-notes:v2:'+site.replace('/expert/','/keephome/');")
requests.write_text(request_text, encoding='utf-8')

# Canonical metadata for the preserved pages, and editor branding.
for path in DEST.rglob('*.html'):
    if path.name == 'landing.html':
        continue
    text = path.read_text(encoding='utf-8')
    if 'rel="canonical"' not in text:
        rel = path.relative_to(DEST).as_posix()
        route = rel[:-10] if rel.endswith('index.html') else rel
        text = text.replace('</head>', f'<link rel="canonical" href="https://keep121.co.kr/expert/{route}"></head>')
    text = text.replace('>KH<', '>KE<')
    path.write_text(text, encoding='utf-8')
editor = DEST / 'assets' / 'templates.js'
editor.write_text(editor.read_text(encoding='utf-8').replace(":'KH'", ":'KE'"), encoding='utf-8')

# A new typography-led social card, generated from primitives rather than editing
# the previous KeepHome-branded raster image.
img = Image.new('RGB', (1200,630), '#142538')
draw = ImageDraw.Draw(img)
fontdir = Path('C:/Windows/Fonts')
def font(size, bold=False):
    return ImageFont.truetype(str(fontdir / ('malgunbd.ttf' if bold else 'malgun.ttf')), size)
draw.rectangle((52,48,1148,582), outline='#54718a', width=2)
draw.rectangle((52,48,64,582), fill='#e6c48b')
draw.text((96,86), 'KeepExpert', font=font(55,True), fill='#e6c48b')
draw.text((96,215), '쌓아온 전문성을,', font=font(64,True), fill='#ffffff')
draw.text((96,306), '당신의 홈페이지로.', font=font(64,True), fill='#e6c48b')
draw.line((100,426,1097,426), fill='#54718a', width=2)
draw.text((100,459), '디지털 이력서 · 전문가 브랜딩 · 새로운 연결', font=font(28), fill='#cad7e1')
draw.text((100,518), 'keep121.co.kr/expert/', font=font(23), fill='#9bb1c3')
img.save(DEST / 'assets' / 'share-expert-20261206.jpg', quality=94, optimize=True)
(DEST / 'assets' / 'share-20261206.jpg').unlink(missing_ok=True)
refresh_service_copy()
sync_share_metadata()
print(f'KeepExpert built at {DEST}; 12 templates and personal profile records preserved.')
