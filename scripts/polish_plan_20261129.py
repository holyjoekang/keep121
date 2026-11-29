"""Finish the 1R website update, preserving the shared dynamic renderer."""
from pathlib import Path
from bs4 import BeautifulSoup as BS
import json

ROOT = Path(__file__).resolve().parents[1]
PAGES = ROOT / 'content/pages'

def put(node, html):
    node.clear()
    node.append(BS(html, 'html.parser'))

p = PAGES / 'index.html'
s = BS(p.read_text(encoding='utf-8'), 'html.parser')
# Avoid squeezing three cards into one column of a nested grid.
outer = s.select_one('#problem .kpis')
if outer and outer.select_one('.tiles'):
    outer['class'] = ['mt-m']
radar = s.select_one('.radar-card')
if radar:
    put(radar, '<div style="padding:24px;color:white"><b>차량별 직접 확인</b><p style="margin:18px 0">1호차 · 인솔자 A / B</p><p>번호 12 · 확인됨</p><p>번호 13 · 확인됨</p><p>번호 14 · 확인 대기</p><small>화면 예시 · 위치와 별개</small></div>')
moments = s.select('.moment')
put(moments[1].select_one('.moment-time'), '14:50 · 현장학습 자유시간')
put(moments[1].select_one('p'), '집합 시각은 다가오는데 아직 돌아오지 않은 참가자. 선택형 링크를 참고해 먼저 연락하고, 현장에서는 직접 확인합니다.')
put(moments[2].select_one('.moment-time'), '16:00 · 행사를 마친 뒤')
put(moments[2].select_one('h3'), '확인한 과정이 남아야 합니다')
put(moments[2].select_one('p'), '누가, 언제, 누구에 의해 확인됐는지. 인솔자의 기억에만 남던 과정을 기관의 행사 기록으로 연결합니다.')
put(moments[2].select_one('.moment-ui'), '<b>행사 종료 보고서</b><span>확인 · 대응 · 재합류 기록</span>')
p.write_text(str(s), encoding='utf-8')

p = PAGES / 'product.html'
s = BS(p.read_text(encoding='utf-8'), 'html.parser')
if not s.find(id='development'):
    block = BS('''<section id="development"><div class="wrap"><div class="head reveal"><span class="eyebrow">Development &amp; Difference</span><h2>개발 방안 · 준비 정도 · 차별화</h2></div><div class="tiles t3"><article class="tile reveal"><h3>웹앱 직접 개발, 시판 기기 활용</h3><p>대표가 AI 개발 도구로 Guide 웹앱을 직접 개발합니다. 2R 지원금으로 2M/M 규모의 외주 고도화를 계획하고, CTO 합류 목표와 연계해 검수 체계를 갖춥니다.</p></article><article class="tile reveal"><h3>MVP 제작에서 현장 검증으로</h3><p>Guide v3 배포와 MVP v2 제작, 멘토링 2회, 고객·전문가 피드백 7건, 태그 실측과 단체 시뮬레이션을 진행했습니다. 2027년 2분기 아카데미 파일럿으로 검증합니다.</p></article><article class="tile reveal"><h3>직접 확인과 동의 기반 기록</h3><p>인솔자가 있는 1:N 단체에 집중합니다. 참가자 설치 없이 점호하고, 신호가 어긋나면 재확인하며, 좌표를 서버로 보내지 않는 거리 등급 판정과 확인 기록을 결합합니다.</p></article></div><p class="fine">MVP 제작 현황은 2026년 11월 사업계획서 기준입니다. 현장 성능은 파일럿 검증 대상이며, 특허 출원은 변리사 검토 후 결정합니다.</p></div></section>''', 'html.parser')
    s.find(id='roadmap').insert_before(block)
p.write_text(str(s), encoding='utf-8')

p = PAGES / 'company.html'
s = BS(p.read_text(encoding='utf-8'), 'html.parser')
for notice in s.select('.notice'):
    if '시장 경계' in notice.get_text():
        put(notice, '<span><b>고객 확장 순서</b> · 국내 교회·아카데미를 시작으로 학교, 교회 해외 순례·단기선교와 여행사 상품으로 확장합니다. 점호와 출발 보류, 확인 기록을 중심으로 현장 검증을 진행합니다.</span>')
p.write_text(str(s), encoding='utf-8')

for paragraph in s.select('#brand p'):
    if '72세' in paragraph.get_text():
        put(paragraph, '시작은 2026년 4월, 26명이 함께한 중국 윈난 여행이었습니다. 셔틀 환승 중 일행 한 명의 합류를 확인하는 데 약 1시간이 걸렸습니다. 마지막으로 본 사람과 출발 전 확인 절차에 대한 질문에서 Keep121을 착안했습니다.')
for paragraph in s.select('.ad-contrib p'):
    if '기관·공공 시장(2027 하반기~)' in paragraph.get_text():
        put(paragraph, '국내 기관 Guide 실증 이후 인바운드 단체 방문객으로 확장할 때, 지자체·관광기관의 인솔·확인 시나리오 검토에 반영합니다.')
p.write_text(str(s), encoding='utf-8')

js=ROOT/'assets/js/main.js'
text=js.read_text(encoding='utf-8').replace('dotsG.appendChild(c);', 'if (dotsG) dotsG.appendChild(c);')
js.write_text(text,encoding='utf-8')

for p in PAGES.glob('*.html'):
    if p.stem not in ['index','solution','product','operations','business','usecases','b2b','evidence','company']:
        continue
    s = BS(p.read_text(encoding='utf-8'), 'html.parser')
    for a in s.select('a'):
        for icon in a.select('svg:has(use[href="#i-arrow"])'):
            icon.decompose()
        for t in a.find_all(string=True):
            if '↓' in t:
                t.replace_with(t.replace('↓','').strip())
    for a in s.select('a[href="guide/"]'):
        put(a, '공개 Guide 체험')
    p.write_text(str(s), encoding='utf-8')

p=ROOT/'data/site.json'
d=json.loads(p.read_text(encoding='utf-8'))
for group in [*d['menu'], *d['footer']['columns']]:
    for item in group.get('items',group.get('links',[])):
        if item['href']=='guide/': item['label']='Guide 공개 체험'
p.write_text(json.dumps(d, ensure_ascii=False, indent=2)+'\n',encoding='utf-8')
print('Polished layout, domestic use cases, development evidence, and demo labels.')
