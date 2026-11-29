"""Apply the 2026-11 1R plan to the public site while retaining its design system."""
from pathlib import Path
from bs4 import BeautifulSoup as BS
import json, re

ROOT = Path(__file__).resolve().parents[1]
PAGES = ROOT / 'content/pages'
def read(name): return BS((PAGES / f'{name}.html').read_text(encoding='utf-8'), 'html.parser')
def put(el, html):
    el.clear()
    el.append(BS(html, 'html.parser'))
def setone(s, selector, html):
    el=s.select_one(selector)
    if el: put(el,html)
def save(name,s): (PAGES/f'{name}.html').write_text(str(s),encoding='utf-8')
def cards(items):
    return '<div class="tiles t3">'+''.join(f'<article class="tile reveal"><span class="eyebrow">{k}</span><h3>{h}</h3><p>{p}</p></article>' for k,h,p in items)+'</div>'
def table(head,rows):
    return '<div class="spec-table-wrap"><table class="spec-table"><thead><tr>'+''.join(f'<th scope="col">{h}</th>' for h in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{v}</td>' for v in row)+'</tr>' for row in rows)+'</tbody></table></div>'
def section(id,title,body,soft=False):
    return f'<section id="{id}" class="{"soft" if soft else ""}"><div class="wrap"><div class="head reveal"><h2>{title}</h2></div>{body}</div></section>'
def replace_section(s,id,title,body):
    el=s.find(id=id)
    if el: put(el,f'<div class="wrap"><div class="head reveal"><h2>{title}</h2></div>{body}</div>')
principle='출발 판단은 인솔자의 직접 확인으로 합니다. 기기 위치는 집합 전 연락 우선순위와 찾기 보조로만 사용하며, 태그가 버스 안에 있어도 사람이 탑승했다고 판단하지 않습니다.'
privacy='위치 링크는 동의한 참가자만 집합 10분 전부터 출발까지 사용합니다. 휴대폰에서 집결지까지 거리를 계산하고 서버에는 좌표 없이 거리 등급과 관측 시각만 전달하는 설계입니다. 거리 등급은 출발과 동시에 파기하며, 확인·대응 기록과 분리합니다.'
steps=[('집합 10분 전','선택형 위치 링크','동의한 참가자만 카톡으로 받은 링크를 열어 위치를 1회 확인합니다. 앱 설치나 회원가입 없이 참여합니다.'),('집합 5분 전','먼저 연락할 사람','집결지 밖 거리 등급을 참고해 먼저 연락합니다. 미수신·판정 보류는 도착이나 안전 확인으로 바꾸지 않습니다.'),('집합 시각','인솔자 직접 점호','이름을 누르거나 이름 없는 번호 QR을 스캔해 사람을 직접 확인합니다. 차량별 명단을 두 인솔자가 함께 확인합니다.'),('출발 전','미확인자는 출발 보류','미확인·미해결 인원이 있으면 출발 완료를 보류합니다. 예외 처리는 인솔자가 사유를 남깁니다.'),('대응과 재합류','담당자와 조치 기록','연락·현장 확인·재합류를 시간순으로 남깁니다. 위치 정보와 실제 사람 확인을 구분합니다.'),('행사 종료','보고서와 CSV','누가, 언제, 누구에 의해 확인됐는지 기록합니다. 보호자 알림은 직접 도착 확인 이후에만 보내는 방향으로 고도화합니다.')]
tools=[('기본','직접 점호','참가자가 해야 할 일은 없습니다. 인솔자가 명단으로 확인하며, 필요하면 이름 없는 번호 QR을 사용합니다.'),('선택','동의 기반 위치 링크','집합 전 한 번만 열어 거리 등급을 전달합니다. 링크 사용을 원하지 않아도 기본 점호에 참여할 수 있습니다.'),('선택','명찰 태그','국내 SmartTag3·해외 샤오미 태그를 보조 수단으로 검토합니다. 제조사 앱에서 참고하며 Guide 자동 연동이나 실시간 추적을 약속하지 않습니다.'),('소수 대여','LTE 트래커','휴대폰이 없는 일부 참가자에게 필요 시 시판 단말을 대여하는 구성입니다. 현장·통신 조건을 먼저 검증합니다.')]

# Homepage: retain hero scenes, photography, motion, grid, typography and section hierarchy.
s=read('index')
setone(s,'.hv-copy .eyebrow','GROUP MOVEMENT CHECK · KEEP121 GUIDE')
setone(s,'.hv-copy h1','<span class="kept" lang="en">Every one, kept</span>함께 떠난 모두를<br><em>확인하고 출발합니다.</em>')
setone(s,'.hero-lead','참가자는 설치 없이, 인솔자는 Guide 웹앱 하나로. 교회·아카데미와 학교의 단체 이동에서 점호, 출발 보류, 미확인자 대응, 확인 기록을 연결합니다.')
setone(s,'.hero-cta .btn-ghost','점호부터 확인 기록까지')
s.select_one('.hero-cta .btn-ghost')['href']='solution.html'
setone(s,'.hero-meta','<span class="tag ghost">참가자 앱 설치 0</span><span class="tag ghost">인솔자 직접 확인</span><span class="tag ghost">미확인 시 출발 보류</span>')
repls={'정차지 점호 · 다낭 5일':'아카데미 현장학습 · 화면 예시','명찰 탭 · 28초':'직접 확인 · 번호 QR','Keep121 Guide · 버스 출발 2분 40초':'Keep121 Guide · 출발 보류','미승차 1명 · 14번 박○순 님':'미확인 1명 · 참가자 14번','출발 후 3분 안에 미승차자 경보':'직접 확인 전 출발 완료 불가','Keep Tag 위치 보기':'미확인자 연락 · 담당자 지정','14번 · Keep Tag 위치':'14번 · 집합 전 참고 정보','2번 버스 옆 · 140m':'거리 등급 · 200m 밖','30초 전 위치 · 가이드 확인 대기':'관측 시각 확인 · 직접 점호 대기','확인함 · 오경보':'연락 · 재합류 후 직접 확인','Keep121 · 다낭 5일':'Keep121 · 확인 알림 예시','18:42 호텔 도착, 가이드 확인됨':'18:42 도착, 인솔자 확인됨','09:10 · 호이안 — 정차지 점호, 명찰 탭으로 26명 28초':'점호 예시 · 참가자 설치 없이 인솔자가 한 사람씩 확인합니다','미승차 경보':'출발 보류','위치 확인':'선택형 위치 링크','가족 알림':'확인 기록','미승차 1명 · 출발 2분 40초':'미확인 1명 · 출발 보류','Keep Tag 위치':'집합 전 참고 정보','집합 장소에서 240m':'거리 등급 · 200m 밖','가이드 확인됨':'인솔자 확인됨'}
html=str(s)
for a,b in repls.items(): html=html.replace(a,b)
s=BS(html,'html.parser')
# Replace coordinate map illustration with an honest distance-grade visual, keeping card dimensions.
setone(s,'.ga-map','<rect width="300" height="170" rx="10" fill="#E9EDF5"/><text x="24" y="42" font-size="17" fill="#23306B">집합 전 연락 우선순위</text><rect x="20" y="62" width="260" height="48" rx="10" fill="#FFF0D7"/><text x="36" y="93" font-size="20" fill="#865914">14번 · 200m 밖</text><text x="24" y="143" font-size="14" fill="#23306B">좌표 미전송 · 도착 확인과 별개</text>')
setone(s,'.hero-stats','<div><b>0<small>개</small></b><span>참가자가 설치할 앱</span></div><div><b>1<small>명도</small></b><span>미확인자는 출발 전 재확인</span></div><div><b>2<small>명</small></b><span>인솔자 공동 확인 · MVP 설계</span></div><div><b>1<small>기록</small></b><span>누가 · 언제 · 누구에 의해</span></div>')
setone(s,'.notice','<span><b>인솔자용 단체 이동 확인 서비스</b> · '+principle+' <a href="product.html">현재 MVP와 개발 계획 보기</a></span>')
setone(s,'.moments-head h2','인원수는 맞는데,<br><span class="hl">누가 빠졌는지 모르겠다면.</span>')
setone(s,'.moments-head p','반복 점호, 다른 차 탑승, 자유시간 복귀 지연, 설치·개인정보 거부, 남지 않는 기록. 기관과 인솔자의 다섯 가지 문제에서 시작합니다.')
setone(s,'.moments .kpis',cards([('발견','고객 3곳 · 전문가 5명','1R 과정에서 현장의 문제를 확인했습니다. 고객 인터뷰와 전문가 의견은 실증 성과와 구분합니다.'),('원칙','설치 없이 참여','어르신과 학생에게 새 앱을 요구하지 않습니다. 인솔자의 확인을 쉽게 만드는 데 집중합니다.'),('시작','26명 · 약 1시간','2026년 4월 윈난 여행, 셔틀 환승 중 한 명의 합류 확인에 걸린 시간에서 출발했습니다.')]))
replace_section(s,'products','인솔자는 웹앱 하나,<br><span class="hl">참가자는 설치 없이.</span>',cards([('핵심 MVP','Keep121 Guide','직접 점호·출발 보류·미확인자 대응·시간순 기록을 하나의 흐름으로 연결합니다.'),('선택 기능','집합 전 위치 링크','동의한 참가자만 링크를 열어 거리 등급을 보냅니다. 기본 점호는 위치 링크 없이도 가능합니다.'),('보조 구성','번호 QR · 태그 · LTE','행사와 사람에 맞춰 필요한 도구만 더합니다. 태그 위치는 사람이 탔다는 확인을 대신하지 않습니다.')])+'<div class="cta-actions mt-m"><a class="btn btn-primary" href="product.html">제품 구성과 개발 단계</a><a class="btn btn-ghost" href="keeptrip.html">KeepTrip 자매 앱</a></div>')
for x in s.select('[data-b2b-insert]'): x.decompose()
replace_section(s,'how','점호에서 출발 보류,<br><span class="hl">대응과 기록까지.</span>',cards(steps))
replace_section(s,'agency','기관이 도입하고,<br><span class="hl">인솔자가 반복해서 씁니다.</span>',cards([('첫 고객','교회 · 아카데미','같은 명단으로 여러 번 여는 현장학습과 단체 행사. 기관 연간 이용권과 비치용 명찰 세트로 반복 운영을 준비합니다.'),('다음 고객','학교','차량별 점호와 확인 기록을 중심으로 현장체험학습을 지원합니다. 연간 이용권 제안 기준은 약 360만 원입니다.'),('기본형 · 제안 가격','1인 1회 2,000원','행사 최소 4만 원. 30명 기준 6만 원이며, 태그 구매·대여와 지원 범위는 별도 협의합니다.')])+'<div class="cta-actions mt-m"><a class="btn btn-primary" href="business.html">이용 방식과 가격 보기</a></div>')
replace_section(s,'pilot','MVP에서 현장으로,<br><span class="hl">실증으로 확인합니다.</span>',cards([('제작','Guide MVP v2','11월 26일 서버 출발 보류·거리 4등급 판정·인솔자 A/B 동기화·지표 기록을 갖춘 MVP 제작. 실제 행사 검증은 별도입니다.'),('예정','2027년 2분기 파일럿','사랑글로벌아카데미 파일럿 승인. 현장 점호 시간, 미확인 대응, 설치 없는 참여와 운영 부담을 검증합니다.'),('2027년 말 목표','유료 기관 15곳','재주문 1곳 이상을 함께 확인하는 Gate 1. 목표 미달 시 다음 단계 채용과 장비 투자를 동결합니다.')])+'<div class="cta-actions mt-m"><a class="btn btn-primary" href="evidence.html">준비 현황과 로드맵</a></div>')
setone(s,'.feature-copy h2','가족에게 필요한 건,<br><span class="hl">사람이 확인한 한 줄.</span>')
setone(s,'.feature-copy p','보호자 알림은 인솔자가 도착을 직접 확인한 뒤에만 보내는 원칙입니다. 알림톡 연동은 2027년 고도화 계획이며, 화면은 사용 예시입니다.')
setone(s,'.feature-list','<li><svg class="icon"><use href="#i-check"/></svg><span>도착 사실과 확인 시각을 전달</span></li><li><svg class="icon"><use href="#i-check"/></svg><span>위치 신호와 직접 확인을 구분</span></li><li><svg class="icon"><use href="#i-check"/></svg><span>참가자와 보호자에게 설치를 요구하지 않는 방향</span></li>')
explore=[('solution.html','솔루션','점호 · 출발 보류 · 대응 · 기록','직접 확인'),('product.html','제품','참가자 도구 4단계와 MVP 범위','설치 0'),('operations.html#responsibility','운영 · 개인정보','좌표 미전송 설계와 확인 절차','동의 기반'),('usecases.html','고객 · 시장','교회·아카데미 → 학교 → 여행사','기관 중심'),('b2b.html','B2B 확장','2028 Track 실증, 2029 이후 API 계획','단계별 확장'),('business.html','비즈니스 모델','기본형 · 연간 이용권 · 태그 구매·대여','1인 2,000원'),('evidence.html','파일럿 · 로드맵','MVP 제작 현황과 2027 Q2 파일럿','현장 검증'),('keeptrip.html','KeepTrip','여행 준비와 기록을 위한 자매 앱','선택 사용')]
for el,(href,title,desc,stat) in zip(s.select('.ex'),explore):
    el['href']=href; setone(el,'.ex-body',f'<b>{title}</b><p>{desc}</p>'); setone(el,'.ex-stat',stat)
setone(s,'#origin blockquote','“그분을 마지막으로 본 사람은 누구였을까.<br>버스가 떠나기 전에 알 수 있었을까.”')
setone(s,'#origin p','2026년 4월, 26명이 함께한 중국 윈난 여행. 셔틀 환승 중 일행 한 명의 합류를 확인하는 데 약 1시간이 걸렸습니다. Keep121은 그 두 질문에서 시작했습니다.')
save('index',s)

# Subpages retain their existing hero, fonts, photos, styles and reusable card/table components.
def rebuild(name,title,lead,sections):
    old=read(name)
    hero=old.select_one('.page-hero, .v-hero')
    if hero:
        setone(hero,'h1',title)
        setone(hero,'.v-lead, .page-hero-grid > div > p',lead)
        for x in hero.select('.page-facts'): x.decompose()
        for a in hero.select('a[href^="#"]'): a['href']='#'+sections[0][0]
    else:
        hero=BS(f'<section class="page-hero has-photo" style="--bg:url(\'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1800&q=75\')"><div class="wrap"><span class="eyebrow">KEEP121</span><h1>{title}</h1><p>{lead}</p></div></section>','html.parser')
    css=''.join(str(x) for x in old.select('link[rel="stylesheet"], style'))
    wrapper='vp' if old.select_one('.vp') else ''
    body=css+f'<div class="{wrapper}">'+str(hero)+''.join(section(i,t,b,n%2==0) for n,(i,t,b) in enumerate(sections))+'</div>'
    save(name,BS(body,'html.parser'))

rebuild('solution','모두 확인한 뒤,<br><em>함께 출발합니다.</em>','인솔자가 있는 국내 기관 단체 이동을 위한 Guide. 참가자는 설치 없이 참여하고, 인솔자는 점호와 대응 기록을 연결합니다.',[
('issues','다섯 가지 현장 문제',cards([('점호','반복 호명과 다른 차 탑승','인원수뿐 아니라 누구를 확인했는지 차량별 명단에 남깁니다.'),('참여','복귀 지연과 설치 거부','집합 전 선택형 링크와 설치 없는 기본 점호를 함께 준비합니다.'),('기록','기억에만 남는 확인','확인자·시각·대응·재합류를 기록해 행사 종료 보고서로 남깁니다.')])),
('workflow','집합 전부터 종료까지',cards(steps)),
('boarding','신호와 사람 확인은 다릅니다',f'<p class="v-lead">{principle}</p>'+table(['상태','인솔자의 행동'],[['미확인·미해결','출발 완료 보류, 담당자 지정과 직접 재확인'],['기기 위치 수신','집합 전 연락 우선순위 참고'],['위치 미수신·판정 보류','미도착으로 단정하지 않고 연락·직접 점호'],['예외 처리','사유와 처리자를 기록'] ])),
('demo','현재 제작 범위와 현장 검증', '<p class="v-lead">사업계획서 기준 Guide MVP v2는 2026년 11월 26일 제작했습니다. 공개 Guide 체험 화면은 별도 배포 버전으로, 서버 연동·현장 성능과 동일함을 보장하지 않습니다.</p><div class="v-cta"><a class="btn btn-primary" href="guide/">공개 Guide 체험</a><a class="btn btn-ghost" href="company.html#contact">최신 MVP 시연 문의</a></div>')])
rebuild('product','인솔자 웹앱 하나,<br>참가자 설치는 <em>0.</em>','기본 점호부터 시작해 행사와 사람에게 필요한 보조 수단만 더합니다. 참가자 전용 앱과 신규 전용 단말은 개발하지 않습니다.',[
('lineup','핵심은 Keep121 Guide',cards([('MVP 제작','점호와 출발 보류','직접 확인·번호 QR 점호, 미확인자 대응과 예외 사유, 서버의 출발 완료 거부를 구현한 MVP입니다.'),('MVP 제작','공동 확인과 기록','인솔자 A/B 동기화, 시간순 기록, 종료 보고서·CSV와 파일럿 지표 기록을 현장에서 검증합니다.'),('2027 고도화 계획','기관 반복 운영','명단 업로드·행사 복제, 오프라인 점호 저장, 보호자 알림톡, 14세 미만 보호자 동의 경로를 고도화합니다.')])),
('check','참가자 도구 네 단계',cards(tools)),
('tag','태그는 선택형 찾기 보조 수단', '<p class="v-lead">태그는 제조사 앱을 병행하는 보조 수단입니다. Guide 자동 위치 API 연동을 전제로 하지 않습니다. 국내 SmartTag3·해외 샤오미 태그 구성은 현장 적합성을 검증하며, 구매·대여 비용은 별도 협의합니다.</p>'),
('guide','위치는 참고, 확인은 사람이',f'<p class="v-lead">{principle}</p><p>{privacy}</p><div class="cta-actions mt-m"><a class="btn btn-primary" href="company.html#contact">최신 MVP 시연 문의</a></div>'),
('roadmap','제품 확장 계획',table(['시기','범위'],[['2027','Guide 고도화와 국내 기관 파일럿'],['2028','판정 기술 고도화, Track 장비 30~50점 회수 실증'],['2029 이후','출발 보류·기기 내 판정 기능의 API 사용권 검토'],['자매 앱','KeepTrip은 여행 준비·기록용 별도 서비스이며 점호 참여의 필수 앱이 아닙니다.']]))])
rebuild('operations','확인하고,<br>보류하고,<br><em>기록합니다.</em>','국내 교회·아카데미와 학교의 단체 이동에서 같은 확인 절차를 반복합니다.',[
('hardware','설치 없는 참여와 선택형 보조 수단',cards(tools)),
('workflow','인솔자의 표준 확인 절차',cards(steps)),
('responsibility','개인정보를 줄이는 운영 설계',f'<p class="v-lead">{privacy}</p>'+table(['항목','운영 원칙'],[['거리 등급','안 · 근처 · 200m 밖 · 판정 보류. 경로·센서 오차를 고려해 보조 정보로만 사용'],['이름','인솔자 화면에만 표시하고 명찰은 이름 없는 번호 QR 사용'],['미동의','위치 기능 없이 기본 점호로 참여'],['위치 링크 실패','외부 브라우저 열기 안내, 연락과 직접 점호로 대응'],['행사 기록','좌표 없이 확인·대응·재합류를 시간순으로 보존. 도입 시 보존기간·접근권한 협의'],['출발 완료','미확인·미해결 인원은 보류, 예외는 사유 기록']])),
('pilot','실증과 운영 준비','<p class="v-lead">2027년 1분기 위치기반서비스 관련 신고와 전문 자문을 추진하는 계획입니다. 준비 전에는 동의한 성인의 모의 점호를 진행하고, 학교 도입에 앞서 보호자 동의 경로와 기관별 운영 요건을 점검합니다. 안전·구조를 보장하는 서비스가 아닌 인솔자 확인 보조 도구입니다.')])
rebuild('business','기관이 도입하고,<br>행사마다 <em>반복해서.</em>','연간 이용권과 비치용 명찰 세트로 반복 운영을 준비합니다. 아래 금액은 1R 사업계획서의 제안 기준이며 확정 계약 가격이 아닙니다.',[
('pricing','사용 방식에 맞춘 제안 가격',table(['상품','제안 기준','범위'],[['기본형 1회','1인 2,000원 · 최소 4만 원','인솔자 점호·출발 보류·확인 기록. 30명 기준 6만 원'],['학교 연간 이용권','연 약 360만 원','기관별 행사 규모·지원 범위 협의'],['교회·아카데미 연간 이용권','연 480만 원 예시','반복 행사 운영 기준으로 협의'],['명찰 태그 세트','구매·비치 또는 행사별 대여','구성·수량·배송·지원 별도 견적'],['Track · 확장 계획','자산 1점 월 2,000원 / 수하물 1건 1,000원','2028년 실증 이후 사업화 검토']])),
('economics','30명 행사 1회의 경제성',table(['항목','계획서 예시'],[['매출','60,000원'],['메시지·소모품','16,800원'],['지원 인건비 · 1시간','25,000원'],['공헌이익','18,200원 · 30.3%'],['개선 목표','지원 25분 이내, 첫해 공헌이익률 55% 목표']])+'<p class="fine">계획 가정이며 실제 실적이 아닙니다. 명단 업로드와 행사 복제로 지원 시간을 줄이고, 기관이 직접 설정하는 연간 이용권을 우선 검증합니다.</p>'),
('adoption','도입과 반복 사용',cards([('파일럿','현장 절차 검증','명단·차량·인솔자·집결 흐름을 먼저 확인하고 실제 행사에 맞게 구성합니다.'),('기관 비치','같은 세트 반복 사용','기관이 명찰 태그를 구매해 비치하거나 필요 행사에 대여합니다.'),('연간 이용권','다음 행사로 이어지는 기록','동일 기관의 반복 행사와 재주문 여부로 지속 사용 가치를 검증합니다.')])+'<div class="cta-actions mt-m"><a class="btn btn-primary" href="company.html#contact">기관 도입 상담</a></div>')])
rebuild('usecases','첫 시장은 국내<br><em>교회·아카데미.</em>','비용을 내는 기관, 사용하는 인솔자, 설치 없이 참여하는 어르신·학생을 구분합니다.',[
('segments','고객 우선순위',cards([('1순위','교회 · 아카데미','인솔자가 있고 같은 명단으로 여러 번 여는 국내 단체 행사. 사랑글로벌아카데미 2027년 2분기 파일럿이 승인된 단계입니다.'),('2순위','학교','현장체험학습과 수학여행의 차량별 확인·기록. 일산A중에 연간 이용권을 제안했으며 유료 계약 확정과 구분합니다.'),('3순위','여행사','교회 순례 상품으로 함께 검증하고 이후 시니어·테마 상품으로 넓힙니다. 갈릴리여행사는 협의·검증 대상입니다.')])),
('market','계획서의 시장 규모',table(['구분','규모 · 계획 추정','범위'],[['TAM','약 1,113억 원','국내 사람 단체 이동'],['SAM','약 328억 원','학교 201억 + 시니어·테마 90억 + 돌봄기관 37억'],['추가 검증 시장','약 370억 원','장비 렌털·수하물 등 사물 시장. 현장 확인 대상'],['산정 제외','교회 순례','별도 통계 미확보로 시장 규모 산정에서 제외']])+'<p class="fine">1R 사업계획서의 추정치입니다. 시장 점유율은 기준 연도·분모를 재검증한 뒤 제시하며, 매출 목표를 실적으로 표현하지 않습니다.</p>'),
('alternatives','현장의 기존 방법을 보완합니다',table(['기존 방식','빈틈','Keep121의 방향'],[['호명·종이 명단','차량·확인자·시각 기록 분산','공동 명단과 확인 기록'],['위치 공유','설정 부담과 위치 정보 노출','선택형 1회 링크와 거리 등급'],['태그 단독','갱신 지연, 사람 탑승 여부 미확인','제조사 앱 참고 + 인솔자 직접 점호'],['출결 앱','가입 부담, 이동 중 재집결 절차 부족','참가자 설치 없이 집결마다 확인']]))])
rebuild('evidence','준비한 것과<br><em>검증할 것을 분명하게.</em>','MVP 제작, 고객 의견, 시뮬레이션, 실제 파일럿 성과를 구분합니다.',[
('pilot','1R 준비 현황',table(['구분','진행 상황'],[['고객·전문가','고객 3곳·전문가 5명에게 문제 확인, 멘토링 2회와 피드백 7건'],['태그 실측','11월 23일 실측 1회. 갱신 지연으로 단독 실시간 추적의 한계 확인'],['Guide','11월 15일 v3 웹앱 배포, 11월 26일 MVP v2 제작'],['파일럿','사랑글로벌아카데미 2027 Q2 파일럿 승인. 행사 실측 결과는 아직 별도 검증 대상']])),
('kpi','시뮬레이션은 실측 성과가 아닙니다', '<p class="v-lead">단체 3종 × 장소 4종 × 수단 7종의 가정값 기반 방향 비교입니다. 어르신 30명·혼잡한 휴게소에서 집합 5분 전 지연 인지율은 링크 19%, 링크+태그 명찰 38%, 참가자 앱 14%로 추정했습니다. 나머지는 집합 시각 직접 점호로 확인하며, 수치는 파일럿 실측으로 교체합니다.</p>'),
('growth','단계별 로드맵',table(['시기','실행 계획','확인할 결과'],[['2027 Q1','법·개인정보 준비, 성인 모의 점호','동의·운영 절차와 MVP 검수'],['2027 Q2','아카데미 무료 파일럿','점호·대응 시간, 운영 부담, 구매 의향'],['2027 하반기','학교 시범, 교회·아카데미 소개 확산','연말 유료 기관 15곳·재주문 1곳 이상 목표'],['2028','Track 장비 30~50점 회수 실증','인계·회수 기록의 현장 가치'],['2029 이후','출발 보류·기기 내 판정 API 사용권','이전 단계 검증 후 확장']])),
('finance','성장 목표와 투자 원칙',table(['항목','목표 시나리오'],[['2027 매출','0.38억 원'],['2029 매출','7.2억 원'],['2031 매출','24억 원'],['2031 영업이익','+0.39억 원 목표'],['2R 지원금 활용 계획','2,000만 원: 개발 1,000만 · 실증·품질 500만 · 보안·개인정보 300만 · 임차·연동 200만'],['Gate 1','유료 기관 15곳 · 재주문 1곳 이상. 미달 시 다음 단계 채용·장비 투자 동결']])+'<p class="fine">목표와 자금 활용 계획이며 매출 실적·지원금 선정·투자 확정을 뜻하지 않습니다.</p>')])
rebuild('b2b','사람의 확인에서,<br><em>사물의 인계까지.</em>','국내 기관 Guide를 먼저 검증하고, 확인 절차와 기록 구조를 장비·수하물로 확장합니다.',[
('model','고객 검증에 따라 넓히는 제품',cards([('2027 · 우선','Keep121 Guide','교회·아카데미 → 학교 → 여행사. 인솔자 직접 확인과 출발 보류, 확인 기록을 검증합니다.'),('2028 · 실증 계획','Keep121 Track','장비 렌털사 30~50점의 인계·회수 실증. BLE 태그와 QR 인계 스캔으로 누가 언제 넘겨받았는지 기록합니다.'),('2029 이후 · 계획','API 사용권','출발 보류와 기기 내 판정 기능을 기관·파트너 시스템에 제공하는 방안을 검토합니다. 현재 판매 중인 통합 관제 상품으로 제시하지 않습니다.')])),
('technology','공통으로 축적할 기술',cards([('판정','불확실하면 재확인','신호가 어긋나면 확정을 보류하고 사람에게 재확인을 요청합니다.'),('개인정보','기기 내 거리 등급','원시 좌표를 서버로 보내지 않고 집합 전 우선순위 정보만 활용하는 설계입니다.'),('운영','표준 절차와 행사 기록','점호 → 출발 보류 → 대응 → 기록. 특허 출원은 변리사 검토 후 결정할 계획입니다.')])),
('partners','확장 파트너', '<p class="v-lead">여행자보험사, 데이터 로밍 업체, 가이드 무선 수신기 렌탈사를 제휴 채널 후보로 검토합니다. 국내 기관 실증 이후 교회 해외 순례·단기선교, 인바운드 단체와 장비·수하물 시장으로 확장합니다. 제휴 후보는 체결된 계약을 의미하지 않습니다.</p><a class="btn btn-primary" href="company.html#contact">사업 협력 문의</a>')])

# Refresh shared footer without changing navigation or brand shop.
site=json.loads((ROOT/'data/site.json').read_text(encoding='utf-8'))
site['footer']['tagHtml']='<span lang="en">Every one, kept.</span> 한 사람도 빠짐없이, 확인하고 출발합니다.'
site['footer']['disclaimer']='Keep121은 인솔자용 단체 이동 확인 보조 서비스이며 안전·구조를 보장하지 않습니다. 2026년 11월 1R 사업계획서 기준으로 MVP 제작·파일럿 예정·확장 계획을 구분합니다. 가격은 제안 기준, 시장·매출·시뮬레이션 수치는 추정 또는 목표이며 실제 성과가 아닙니다.'
for p in site['pages']:
    if p['id']=='b2b': p.pop('script',None)
(ROOT/'data/site.json').write_text(json.dumps(site,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

# Existing animation stays; replace its old captions so it cannot restore outdated promises.
js=ROOT/'assets/js/main.js'
t=js.read_text(encoding='utf-8')
t=re.sub(r'const CAPTIONS = \[.*?\]\.map\(s => tx\(s\)\);',"const CAPTIONS = [\n      '점호 예시 · 참가자는 설치 없이, 인솔자가 직접 확인합니다',\n      '출발 보류 예시 · 미확인 1명, 연락과 현장 확인이 먼저입니다',\n      '선택형 위치 링크 · 거리 등급은 집합 전 참고 정보입니다',\n      '보호자 알림 예시 · 직접 확인한 사실만 전달하는 2027 고도화 계획',\n    ].map(s => tx(s));",t,flags=re.S)
js.write_text(t,encoding='utf-8')

# Public metadata uses the canonical domain and current service positioning.
for p in ROOT.glob('*.html'):
    t=p.read_text(encoding='utf-8')
    if 'data-page=' not in t: continue
    t=t.replace('https://holyjoekang.github.io/keep121/','https://keep121.co.kr/')
    t=re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*',r'\g<1>Keep121은 참가자 설치 없이 점호·출발 보류·미확인자 대응·확인 기록을 연결하는 인솔자용 단체 이동 확인 서비스입니다.',t)
    if p.name=='index.html':
        t=re.sub(r'<title>.*?</title>','<title>Keep121 · 한 사람도 빠짐없이, 확인하고 출발합니다.</title>',t)
        t=re.sub(r'(<meta property="og:title" content=")[^"]*',r'\g<1>Keep121 · 한 사람도 빠짐없이, 확인하고 출발합니다.',t)
    p.write_text(t,encoding='utf-8')
print('Updated public pages, shared metadata and hero captions.')
