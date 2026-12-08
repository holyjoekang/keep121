"""회사소개(company) 재개편: 창업 원칙(내가 필요한 서비스는 남도 필요하다), Keep Family 전체, 벤치마크 사례.

content/pages/company.html 본문, company.html head, data/site.json 메뉴·바닥글을 고친다.
다시 실행해도 같은 결과가 나오도록 표식(<!-- CO:... -->) 사이를 교체한다.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BODY = ROOT / 'content/pages/company.html'
HEAD = ROOT / 'company.html'
SITE = ROOT / 'data/site.json'
RELATED = ROOT / 'content/pages/related.html'

DESC = ('Keep121은 “내가 필요했던 서비스는 남도 필요하다”는 생각에서 출발했습니다. '
        '단체 이동 확인 서비스 Keep121 Guide와 KeepTrip·KeepMentor·KeepExpert 등 Keep Family 서비스, 창업자와 팀을 소개합니다.')


def ci_marks():
    """관련 사이트 카드의 서비스 CI 마크를 그대로 가져온다 (브랜드 원본 일치)."""
    html = RELATED.read_text(encoding='utf-8')
    marks = {}
    for name, svg in re.findall(r'<article class="related-card" id="(keep\w+)">.*?(<svg class="related-ci".*?</svg>)<h3>', html, re.S):
        marks[name] = svg.replace('class="related-ci"', 'class="co-ci"').replace('width="54" height="54"', 'width="40" height="40"')
    return marks


GUIDE_MARK = '<svg class="co-ci" viewBox="0 0 48 48" aria-hidden="true" focusable="false" width="40" height="40"><use href="#logo"></use></svg>'

# (id, 이름, 분야, 나의 필요, 남의 필요, 상태, 링크, 링크 글, 외부 여부)
FAMILY = [
    ('guide', 'Keep121 Guide', '핵심 서비스 · 단체 이동 확인',
     '2026년 4월 26명의 윈난 여행. 셔틀 환승 때 한 사람의 합류를 확인하는 데 약 1시간이 걸렸습니다.',
     '학교·교회·여행사의 인솔자 누구나 출발 전 “모두 왔는가”를 확인해야 합니다.',
     'MVP v3 · 공개 체험', 'guide/', 'Guide 체험', False),
    ('keeptrip', 'KeepTrip', '개인 여행',
     '여행을 준비하고 다니면서 일정, 장소 해설, 사진과 메모가 여러 앱에 흩어졌습니다.',
     '단체 여행을 마친 사람도 다음 여행은 혼자 또는 가족과 떠납니다.',
     '링크형 여행 가이드(PWA)', 'https://holyjoekang.github.io/keeptrip/', '사이트 바로가기', True),
    ('keepmentor', 'KeepMentor', '멘토링 · 성장',
     '스타트업 멘토링을 하면서, 정해진 방법론 없이 그때그때 조언하고 기록도 남지 않는 방식에 문제의식을 느꼈습니다.',
     '멘토와 스타트업, 지원기관 모두 진단부터 실행 점검까지 같은 방법으로 진행하고, 지난 회차의 결정을 기록으로 확인하고 싶어 합니다.',
     '회차별 기록 운영 중', 'https://keepmentor.vercel.app/', '사이트 바로가기', True),
    ('keepexpert', 'KeepExpert', '전문가 홈페이지',
     '30년의 경력과 실적은 이력서 한 장으로 다 전하기 어려웠습니다.',
     '교수·기술사·컨설턴트처럼 경력이 긴 전문가일수록 자기 전문성을 보여 줄 홈페이지가 필요합니다.',
     '디자인 12종 · 실제 사례', 'expert/', '사이트 바로가기', False),
    ('keephome', 'KeepHome', '개인 디지털 집',
     '서재와 여행, 취미와 가족을 한곳에 담고 싶어 개인 홈페이지 Joyhouse를 직접 만들어 쓰고 있습니다.',
     '누구나 SNS 피드가 아닌, 오래 머물 나만의 공간을 원합니다.',
     'Joyhouse 운영 중', 'home/', '사이트 바로가기', False),
    ('keepnews', 'KeepNews', '데일리 브리프',
     '매일 아침 국내외 핵심 뉴스를 원문과 함께 짧은 시간에 읽고 싶었습니다.',
     '바쁜 직장인과 사업가는 하루 5분으로 세상의 흐름을 잡고 싶어 합니다.',
     '매일 오전 6시 발행 목표', 'news/', '사이트 바로가기', False),
    ('keeptrend', 'KeepTrend', '세대별 트렌드 학습',
     'AI와 디지털 변화를 세대가 함께 배우고 이야기할 방법이 필요했습니다.',
     '부모와 자녀, 시니어와 청년이 같은 트렌드를 각자의 눈높이로 익히고 싶어 합니다.',
     '주간 퀴즈 자동 갱신', 'trend/', '사이트 바로가기', False),
    ('keepsignal', 'KeepSignal', 'B2B 영업기회',
     '해외사업개발을 하며 “지금 연락해야 할 회사”를 찾는 데 늘 많은 시간을 썼습니다.',
     'B2B 영업과 사업개발 담당자는 공개된 투자·채용·거점 신호를 빠르게 보고 싶어 합니다.',
     '무료 공개 체험판', 'signal/', '사이트 바로가기', False),
]

# (이름, 연도, 창업자에게 필요했던 것, 결과, Keep이 배우는 점, 출처 URL)
CASES = [
    ('Airbnb', '2007 · 샌프란시스코',
     '오른 월세를 낼 돈이 필요했던 두 룸메이트가 디자인 콘퍼런스로 호텔이 찬 주간에 거실의 에어매트리스 세 개를 빌려줬습니다.',
     '2020년 12월 나스닥 상장', '직접 겪은 문제를 가장 작은 방식으로 먼저 시험한다.',
     'https://www.penguin.co.uk/discover/articles/the-air-bnb-story'),
    ('Dropbox', '2007 · 보스턴',
     '드루 휴스턴은 USB 드라이브를 또 두고 버스에 탄 날, 그 자리에서 파일 동기화 코드를 쓰기 시작했습니다.',
     '2018년 3월 나스닥 상장', '반복되는 나의 불편은 많은 사람의 불편이다.',
     'https://fortune.com/2017/06/14/founder-dropbox-got-idea-chinatown-bus/'),
    ('Basecamp', '2004 · 시카고',
     '웹디자인 회사 37signals가 고객 프로젝트를 관리하려고 자기 팀용 도구를 만들었고, 고객이 그 도구를 쓰고 싶다고 했습니다.',
     '약 1년 만에 디자인 사업보다 큰 매출', '내부에서 먼저 쓰며 다듬은 도구는 바로 팔 수 있다.',
     'https://basecamp.com/about'),
    ('Slack', '2009~2013 · 밴쿠버',
     '게임 회사 Tiny Speck이 게임 Glitch를 만들며 팀 대화용으로 쓰던 사내 메신저가 게임 종료 뒤 제품이 되었습니다.',
     '2021년 세일즈포스에 인수', '본업의 부산물이 더 큰 시장을 열 수 있다.',
     'https://techcrunch.com/2019/05/30/the-slack-origin-story'),
    ('당근', '2015 · 판교',
     '카카오 사내 게시판의 활발한 직원 간 중고거래를 보고, 판교 직장인용 “판교장터”를 약 2주 만에 만들었습니다.',
     '지역 기반 서비스로 성장, 해외는 Karrot', '가까운 공동체의 필요에서 시작해 넓힌다.',
     'https://biz.sbs.co.kr/amp/article/20000081751'),
]


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def hero():
    return '''<!-- CO:HERO -->
<section class="page-hero has-photo" style="--bg:url('https://images.unsplash.com/photo-1775120246271-cd4b6a3ef428?auto=format&amp;fit=crop&amp;w=1800&amp;q=75')">
<div class="wrap">
<nav aria-label="현재 위치" class="crumb"><a href="index.html">홈</a><span aria-hidden="true">/</span><b>회사소개</b></nav>
<div class="page-hero-grid">
<div>
<span class="eyebrow">Company · Keep Family</span>
<h1>내가 필요했던 서비스는,<br/>다른 사람에게도 필요합니다.</h1>
<p>Keep121은 창업자가 현장에서 직접 겪은 불편에서 출발했습니다. 먼저 내 일에 써 보고, 같은 불편을 가진 사람에게 엽니다. 단체 이동 확인 서비스 Keep121 Guide와 여행·멘토링·전문가·뉴스로 이어진 Keep Family 서비스를 소개합니다.</p>
</div>
<div class="page-facts"><div><b>8<small>개</small></b><span>Keep Family 서비스</span></div><div><b>30<small>년</small></b><span>삼성그룹</span></div><div><b>기술사</b><span>국가기술자격</span></div><div><b>2<small>기</small></b><span>모두의창업 1차 선정</span></div></div>
</div>
</div>
</section>
<nav aria-label="이 페이지의 내용" class="subnav" id="subnav">
<div class="wrap">
<span class="subnav-k">이 페이지</span>
<a href="#origin">출발점</a>
<a href="#family">Keep Family</a>
<a href="#benchmark">성공 사례</a>
<a href="#vision">비전 · 가치</a>
<a href="#brand">브랜드</a>
<a href="#team">창업자 · 자문</a>
<a href="#org">팀 구성 계획</a>
<a href="#contact">문의</a>
</div>
</nav>
<!-- /CO:HERO -->'''


def origin():
    steps = [
        ('01', '내가 겪는다', '현장에서 직접 부딪힌 불편을 적습니다. 상상한 고객이 아니라, 오늘 내가 불편했던 일에서 시작합니다.'),
        ('02', '내가 먼저 쓴다', '가장 작은 형태로 만들어 내 일에 먼저 씁니다. 쓰다가 귀찮은 기능은 빼고, 빠진 것은 채웁니다.'),
        ('03', '남에게 연다', '같은 불편을 가진 사람에게 공개 체험으로 엽니다. 실제로 다시 쓰는지 확인하고 넓힙니다.'),
    ]
    tiles = '\n'.join(
        f'<div class="tile reveal{" d" + str(i) if i else ""}"><span class="n">{n}</span><h3>{t}</h3><p>{p}</p></div>'
        for i, (n, t, p) in enumerate(steps))
    return f'''<!-- CO:ORIGIN -->
<section class="soft" id="origin">
<div class="wrap">
<div class="co-origin">
<div class="head reveal">
<span class="eyebrow">Origin · 창업 원칙</span>
<h2>“내게 필요한 것은,<br/><span class="hl">남에게도 필요하다.”</span></h2>
<p>Keep121의 모든 서비스는 같은 질문에서 시작합니다. 내가 지금 불편한 것은 무엇인가, 그리고 같은 불편을 겪는 사람은 누구인가.</p>
</div>
<figure class="co-story reveal d1">
<span class="k">첫 번째 이야기 · 2026년 4월 윈난</span>
<p>26명이 함께한 중국 윈난 여행에서 셔틀 환승 중 일행 한 명의 합류를 확인하는 데 약 1시간이 걸렸습니다. “마지막으로 본 사람은 누구인가, 출발 전에 무엇을 확인했어야 했나.” 이 질문이 Keep121 Guide가 되었습니다.</p>
<figcaption>인솔자라면 누구나 겪는 그 한 시간을 줄이는 것, 그것이 첫 번째 서비스였습니다.</figcaption>
</figure>
</div>
<h3 class="sub-title reveal">우리가 서비스를 만드는 방식</h3>
<div class="tiles t3">
{tiles}
</div>
<p class="fine mt-m reveal">이 방식은 Y Combinator 공동창업자 폴 그레이엄이 에세이 「How to Get Startup Ideas」(2012)에서 말한 원칙과 같습니다. 가장 좋은 창업 아이디어는 창업자 자신이 원하는 것이고, 직접 만들 수 있으며, 아직 그 가치를 아는 사람이 적은 것이라는 내용입니다. <a href="https://paulgraham.com/startupideas.html" target="_blank" rel="noopener noreferrer">원문 보기 ↗</a></p>
</div>
</section>
<!-- /CO:ORIGIN -->'''


def family():
    marks = ci_marks()
    cards = []
    for i, (key, name, field, mine, theirs, status, url, label, ext) in enumerate(FAMILY):
        mark = GUIDE_MARK if key == 'guide' else marks[key]
        target = ' target="_blank" rel="noopener noreferrer"' if ext else ''
        arrow = ' <span aria-hidden="true">↗</span>' if ext else ' <span aria-hidden="true">→</span>'
        cards.append(f'''<article class="co-svc reveal{" d" + str(i % 4) if i % 4 else ""}" id="fam-{key}">
<div class="co-svc-top">{mark}<div><h3>{esc(name)}</h3><span>{esc(field)}</span></div></div>
<dl>
<div><dt>나의 필요</dt><dd>{esc(mine)}</dd></div>
<div><dt>남의 필요</dt><dd>{esc(theirs)}</dd></div>
</dl>
<div class="co-svc-foot"><em>{esc(status)}</em><a href="{url}"{target}>{esc(label)}{arrow}</a></div>
</article>''')
    return '''<!-- CO:FAMILY -->
<section id="family">
<div class="wrap">
<div class="head reveal">
<span class="eyebrow">Keep Family · 8 services</span>
<h2>한 사람의 필요에서,<br/><span class="hl">여덟 개의 서비스로.</span></h2>
<p>단체 이동 확인에서 시작해 여행, 멘토링, 전문가 홈페이지, 개인 홈, 뉴스, 트렌드, B2B 영업기회로 넓혔습니다. 모두 창업자가 먼저 필요해서 만들고 직접 쓰는 서비스입니다.</p>
</div>
<div class="co-family">
''' + '\n'.join(cards) + '''
</div>
<p class="fine mt-m">각 서비스는 독립적으로 운영되는 자매 서비스이며, 계정과 데이터를 통합하지 않습니다. 서비스별 상세는 <a href="related.html">관련 사이트 전체</a>에서 볼 수 있습니다.</p>
</div>
</section>
<!-- /CO:FAMILY -->'''


def benchmark():
    cards = []
    for i, (name, when, need, result, lesson, src) in enumerate(CASES):
        cards.append(f'''<article class="co-case reveal{" d" + str(i % 3) if i % 3 else ""}">
<div class="co-case-head"><h3>{esc(name)}</h3><span>{esc(when)}</span></div>
<p>{esc(need)}</p>
<div class="co-case-result"><span class="k">결과</span><b>{esc(result)}</b></div>
<div class="co-case-lesson"><span class="k">Keep121이 배우는 점</span><p>{esc(lesson)}</p></div>
<a class="co-src" href="{src}" target="_blank" rel="noopener noreferrer">출처 보기 <span aria-hidden="true">↗</span></a>
</article>''')
    cards.append('''<article class="co-case co-case-keep reveal d2">
<div class="co-case-head"><h3>Keep121</h3><span>2026 · Keep Family</span></div>
<p>윈난 여행에서 겪은 한 시간의 확인 공백을 Keep121 Guide로 만들고, 같은 방식으로 창업자 자신의 여행·멘토링·경력·정보 필요를 일곱 개의 자매 서비스로 열었습니다.</p>
<div class="co-case-result"><span class="k">현재</span><b>MVP v3 · 공개 체험 · 모두의창업 1차 선정</b></div>
<div class="co-case-lesson"><span class="k">다음 목표</span><p>교회·아카데미·학교 현장 파일럿으로 “남도 다시 쓰는가”를 실측한다.</p></div>
<a class="co-src" href="modoo.html">모두의 창업 진행 기록 <span aria-hidden="true">→</span></a>
</article>''')
    return '''<!-- CO:BENCHMARK -->
<section class="soft" id="benchmark">
<div class="wrap">
<div class="head reveal">
<span class="eyebrow">Benchmark · 같은 길을 먼저 간 회사</span>
<h2>창업자의 불편에서 시작해<br/><span class="hl">세계가 쓰는 서비스가 된 사례.</span></h2>
<p>잘 알려진 서비스 가운데 상당수가 창업자 자신의 문제에서 출발했습니다. Keep121이 참고하는 다섯 사례와, 같은 길을 걷기 시작한 Keep121입니다.</p>
</div>
<div class="co-cases">
''' + '\n'.join(cards) + '''
</div>
<p class="fine mt-m">사례의 사실관계는 각 회사 공식 소개와 언론 보도를 기준으로 요약했습니다. Keep121의 계획과 목표는 이들 회사의 성과와 무관합니다.</p>
</div>
</section>
<!-- /CO:BENCHMARK -->'''


CSS_LINK = '<link rel="stylesheet" href="assets/css/company.css?v=20261208">'


def replace_block(html, tag, block, fallback_pattern=None):
    marked = re.compile(rf'<!-- CO:{tag} -->.*?<!-- /CO:{tag} -->', re.S)
    if marked.search(html):
        return marked.sub(lambda _: block, html, count=1)
    if fallback_pattern:
        new, n = re.subn(fallback_pattern, lambda _: block, html, count=1, flags=re.S)
        assert n == 1, tag
        return new
    return None


def build_body():
    html = BODY.read_text(encoding='utf-8')
    # 1) 히어로 + 서브내비
    html = replace_block(html, 'HERO', hero(),
                         r'<!-- =+ PAGE HEADER =+ -->.*?</nav>\s*(?=<!-- =+ VISION)')
    # 2) 출발점·Keep Family·벤치마크: VISION 앞에 둔다
    extra = origin() + '\n' + family() + '\n' + benchmark()
    if '<!-- CO:ORIGIN -->' in html:
        for tag, block in (('ORIGIN', origin()), ('FAMILY', family()), ('BENCHMARK', benchmark())):
            html = replace_block(html, tag, block)
    else:
        html = html.replace('<!-- ============ VISION ============ -->', extra + '\n<!-- ============ VISION ============ -->', 1)
    # 3) 순서상 VISION은 이제 흰 배경, 윈난 이야기는 출발점 절로 옮겼으므로 브랜드 절은 짧게 연결
    html = html.replace('<section class="soft" id="vision">', '<section id="vision">', 1)
    html = html.replace('<section id="brand">', '<section class="soft" id="brand">', 1)
    html = html.replace('<section class="soft" id="team">', '<section id="team">', 1)
    html = html.replace('<section id="org">', '<section class="soft" id="org">', 1)
    html = re.sub(r'<p style="margin-top:22px">시작은 2026년 4월.*?</p>',
                  '<p style="margin-top:22px">이 문과 점은 Keep Family의 모든 서비스 로고에 같은 모양으로 들어갑니다. 서비스마다 안쪽 기호만 바뀝니다. 여행은 위치 핀, 멘토링은 더하기, 트렌드는 오르는 화살표입니다. 사람을 끝까지 챙긴다는 같은 약속을 지키기 위해서입니다.</p>',
                  html, count=1, flags=re.S)
    # 4) 문의 문구: Keep Family 전체 문의를 포함
    html = html.replace('<span class="eyebrow">Contact · 파일럿 · 맞춤 제안</span>',
                        '<span class="eyebrow">Contact · 파일럿 · 맞춤 제안 · Keep Family</span>', 1)
    html = html.replace('<div><svg class="icon"><use href="#i-users"></use></svg>기술 · 사업 파트너 — 개발 · 센서 · 통신 · 투자</div>',
                        '<div><svg class="icon"><use href="#i-users"></use></svg>기술 · 사업 파트너 — 개발 · 센서 · 통신 · 투자</div>\n'
                        '<div><svg class="icon"><use href="#i-link"></use></svg>Keep Family 서비스 — 여행 · 멘토링 · 전문가 홈페이지 제휴</div>', 1) \
        if 'Keep Family 서비스 — 여행' not in html else html
    BODY.write_text(html, encoding='utf-8')


def build_head():
    html = HEAD.read_text(encoding='utf-8')
    html = re.sub(r'<title>.*?</title>', '<title>회사소개 · Keep121</title>', html, count=1)
    html = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + DESC, html, count=1)
    html = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + DESC, html, count=1)
    html = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\1회사소개 · Keep121', html, count=1)
    if 'assets/css/company.css' not in html:
        html = html.replace('<link rel="stylesheet" href="assets/css/b2b-inserts.css?v=202611120209">',
                            '<link rel="stylesheet" href="assets/css/b2b-inserts.css?v=202611120209">\n  ' + CSS_LINK, 1)
    assert 'assets/css/company.css' in html
    HEAD.write_text(html, encoding='utf-8')


def build_site():
    site = json.loads(SITE.read_text(encoding='utf-8'))
    items = [
        {'href': 'company.html#origin', 'label': '창업 이야기'},
        {'href': 'company.html#family', 'label': 'Keep Family'},
        {'href': 'company.html#benchmark', 'label': '성공 사례'},
        {'href': 'company.html#vision', 'label': '비전'},
        {'href': 'company.html#team', 'label': '팀'},
        {'href': 'brand-shop.html', 'label': '브랜드 샵'},
        {'href': 'company.html#contact', 'label': '파일럿 문의'},
    ]
    for m in site['menu']:
        if m.get('en') == 'Company':
            m['items'] = items
    for col in site['footer']['columns']:
        if col['title'] == 'Company':
            mail = [l for l in col['links'] if l['href'].startswith('mailto:')]
            col['links'] = [{'href': 'company.html#origin', 'label': '창업 이야기'},
                            {'href': 'company.html#family', 'label': 'Keep Family'}] + \
                           [l for l in items[3:]] + mail
    SITE.write_text(json.dumps(site, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    build_body()
    build_head()
    build_site()
    print('company intro revamped')
