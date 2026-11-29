"""Refresh company copy and label dated proposal materials without changing their history."""
from pathlib import Path
from bs4 import BeautifulSoup as BS
import json,re
R=Path(__file__).resolve().parents[1]
def put(e,h):
    if e:
        e.clear(); e.append(BS(h,'html.parser'))
p=R/'content/pages/company.html'
t=p.read_text(encoding='utf-8')
changes={
'여행사와 학교·유치원·돌봄기관의 인터뷰 및 실증 협력 문의를 받습니다.':'국내 교회·아카데미를 시작으로 학교와 여행사의 파일럿·도입 문의를 받습니다.',
'인솔자가 책임지는 아시아의 모든 단체 이동에서':'인솔자가 책임지는 모든 단체 이동에서',
'여행사·가이드·가족이 같은 사실':'기관·인솔자·가족이 같은 사실',
'기본값은 좌표가 아니라 확인 상태다. 가이드 동선은 저장하지 않고, 투어가 끝나면 파기한다.':'위치 링크의 좌표는 서버로 보내지 않는 설계다. 거리 등급은 출발과 동시에 파기하고, 확인 기록과 분리한다.',
'그 경험으로 여행사가 실제로 결제하는 서비스를 만듭니다.':'그 경험으로 기관과 인솔자가 반복해서 사용하는 확인 서비스를 만듭니다.',
'합류 예정':'2027년 6월 합류 목표 · 미확정',
'Android 네이티브(BLE·NFC·Foreground Service), 서버·IoT 플랫폼 API 연동, <b>보안·로그 설계</b>를 총괄합니다. 펌웨어는 ODM 단계에서 외주·계약직으로 해결합니다.':'Guide 웹앱 설계·개발과 외주 검수, <b>보안·로그 설계</b>를 맡을 계획입니다. 태그·트래커는 시판 제품을 조합하며 참가자 앱과 전용 단말을 새로 개발하지 않습니다.',
'Keep Tag 양산, KC·전파인증, 수리·교체 공급망':'시판 태그·트래커 선정, 국내외 사용 조건과 수리·교체 검토',
'하드웨어 · ODM · 인증':'시판 하드웨어 · 공급망',
'개인위치정보사업 신고·동의 설계':'위치기반서비스 관련 신고·동의 설계',
'지자체·관광공사 대상 기관·공공 시장(2027 하반기~) 진입 시나리오와 제주 실증 후보지 검토에 반영합니다.':'국내 기관 Guide 실증 이후 검토할 공공·관광 확장 시나리오로 관리합니다.',
}
for a,b in changes.items(): t=t.replace(a,b)
s=BS(t,'html.parser')
put(s.select_one('#org .wrap'),'''<div class="head reveal"><span class="eyebrow">Team Plan</span><h2>현장 검증과 함께,<br><span class="hl">핵심 역량을 갖춥니다.</span></h2></div><div class="tiles t3"><article class="tile reveal"><h3>대표 · 사업개발</h3><p>삼성SDS 30년의 홈IoT 해외 공급·중국 IT 사업개발·물류 경험을 바탕으로 고객 발굴, 가격, 계약, 파트너를 맡습니다.</p></article><article class="tile reveal"><h3>CTO · 합류 목표</h3><p>삼성SDS 출신 개발 PM의 2027년 6월 합류를 목표로 협의합니다. 합류는 미확정이며 설계·개발·외주 검수를 맡을 계획입니다.</p></article><article class="tile reveal"><h3>현장·전문 자문</h3><p>PM은 태그·MVP 시나리오와 현장 시험을, 관광·공공·사업화·법률·여행업 자문은 검증과 운영 준비를 지원합니다.</p></article></div><p class="fine mt-m">핵심 인력 확보와 고객 검증 단계에 맞춰 채용·장비 투자를 진행합니다. 특허 출원은 변리사 검토 후 결정할 계획입니다.</p>''')
put(s.select_one('#vision .fine'),'첫 고객은 인솔자가 있고 같은 명단으로 행사를 반복하는 국내 교회·아카데미입니다. 학교, 교회 순례와 여행사 상품으로 순차 확장합니다.')
put(s.select_one('#contact h2'),'우리 기관의 단체 이동,<br>함께 확인하는 방식부터.')
put(s.select_one('#contact p'),'교회·아카데미 현장학습과 단체 행사, 학교 체험학습, 교회 순례에 맞춘 파일럿과 도입을 협의합니다. 기관 종류, 행사 일정, 인원과 차량 수를 알려 주세요.')
for x in s.select('[data-b2b-insert]'): x.decompose()
for x in s.select('#contact .contact-list > div'):
    text=x.get_text()
    if 'Enterprise' in text: put(x,'지자체 · 관광기관 — 국내 기관 실증 이후 확장 검토')
    if '(Track)' in text: put(x,'렌털 · 물류 · 수하물 — 2028년 이후 인계·회수 실증 계획')
    if '학부모 알림' in text: put(x,'학교 · 교육기관 — 차량별 점호와 확인 기록, 보호자 알림 고도화 계획')
p.write_text(str(s),encoding='utf-8')

# Keep historical proposals identifiable, including deep-linked presentations.
notice='<aside class="notice" style="margin:24px auto;padding:18px;max-width:1120px;position:relative;z-index:2"><span><b>이전 제안 자료</b> · 이 페이지는 작성 당시 검토안을 보존한 자료입니다. 현재 사업 방향은 참가자 설치 없는 직접 점호·출발 보류·확인 기록입니다. 과거 가격·단말·자동 추적·일정은 현재 제공 조건이 아닙니다. <a href="product.html">최신 제품 안내</a> · <a href="business.html">현재 제안 가격</a></span></aside>'
for name in ['proposals','modoo','modoo-m1']:
    p=R/'content/pages'/f'{name}.html';t=p.read_text(encoding='utf-8')
    if '이전 제안 자료' not in t: p.write_text(notice+t,encoding='utf-8')
for name in ['galilee','ilsandong','jeju2027','saga2027','saga-legacy','saga-visiontrip','wyd2027','ilsandong-3d','jeju2027-3d','saga2027-3d','wyd2027-3d']:
    p=R/f'{name}.html';t=p.read_text(encoding='utf-8')
    if '이전 제안 자료' not in t: p.write_text(re.sub(r'(<body[^>]*>)',lambda m:m[1]+notice,t,count=1),encoding='utf-8')

# Preserve old anchor URLs after consolidation of content.
aliases={'solution':{'roll':'workflow','free':'workflow','handover':'workflow','family':'workflow','record':'workflow','products':'workflow','location-mvp-2026':'boarding'},'product':{'mvp':'lineup','launch':'roadmap','location-sources-2026':'tag'},'operations':{'privacy':'responsibility','risk':'responsibility','location-operations-2026':'responsibility'},'evidence':{'weeks':'growth','risk':'growth','location-roadmap-2026':'growth'}}
for name,ids in aliases.items():
    p=R/'content/pages'/f'{name}.html';s=BS(p.read_text(encoding='utf-8'),'html.parser')
    for old,new in ids.items():
        if not s.find(id=old):
            anchor=s.new_tag('span',id=old);s.find(id=new).insert(0,anchor)
    p.write_text(str(s),encoding='utf-8')

# Retain the operations illustration but align its labels with the QR-first design.
p=R/'content/pages/operations.html';t=p.read_text(encoding='utf-8').replace('>NFC<','>QR<').replace('>GPS<','>LINK<').replace('태그 감지와 인솔자 확인이 연결되는 앱 개념도','번호 QR과 선택형 링크를 사용하는 인솔자 확인 개념도');p.write_text(t,encoding='utf-8')
print('Company updated; historical proposals labeled; anchor compatibility retained.')
