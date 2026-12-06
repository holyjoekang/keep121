const templates=[
['교수·연구자','ACADEMIC','연구와 교육을 잇다','연구 분야,논문·저서,교육,학술 활동,연구 교류','동료 연구자·학생·산학 파트너','academic','#e5ebdf','#344e3a'],
['창업지원·멘토','MENTOR','사람과 가능성을 잇다','경력,멘토링,창업 사례,강의,서재','창업자·기관·교육생','warm','#f0e4d5','#69503b'],
['기업 임원·컨설턴트','EXECUTIVE','경험으로 새로운 가치를 만들다','경력,전문 분야,프로젝트,인사이트,협업 문의','기업 고객·동료·파트너','classic','#e8e4da','#4b4839'],
['창업가·대표','FOUNDER','문제에서 기회를 발견하다','비전,제품·서비스,팀·성과,미디어,파트너십','고객·투자자·인재','modern','#dcecf0','#244f60'],
['작가·저자','AUTHOR','문장으로 세상과 만나다','소개,저서,글 모음,독서 노트,강연','독자·출판사·언론','classic','#eee6d7','#64503b'],
['강사·코치','EDUCATOR','배움을 일상의 변화로','프로필,강의 주제,교육 사례,자료,강의 문의','교육기관·수강생','warm','#f6e4dc','#895c48'],
['디자이너·크리에이터','CREATIVE','생각을 시각적 경험으로','포트폴리오,작업 철학,프로젝트,전시,협업','클라이언트·창작 동료','modern','#e6e9f5','#4b4c71'],
['개발자·기술전문가','TECH','기술로 문제를 해결하다','기술 스택,프로젝트,오픈소스,기술 글,연락','채용 담당자·개발자·고객','modern','#dce7ea','#294654'],
['의료·보건 전문가','HEALTH','전문성과 신뢰로 소통하다','전문 분야,경력,학술 활동,공개 교육자료,공식 문의','동료 전문가·일반 방문자','academic','#e5eee9','#385d51'],
['법률·회계·전문직','PROFESSIONAL','정확한 판단, 신뢰의 연결','전문 분야,자격·경력,칼럼,공개 사례,문의','의뢰인·협업 전문가','classic','#e8e5df','#49463d'],
['은퇴·인생 2막','NEXT CHAPTER','새로운 삶의 이야기를 열다','인생 여정,경험과 배움,취미,사회활동,다음 계획','친구·가족·협업 파트너','warm','#f1e5d9','#775541'],
['학생·취업준비생','PORTFOLIO','배움과 도전을 기록하다','소개,학습,프로젝트,활동,이력·연락','채용 담당자·멘토·동료','modern','#e0edf0','#366675']
];
const expertDemos=[{"slug":"academic","name":"서윤재","role":"공급망 혁신 및 지속가능경영 교수"},{"slug":"mentor","name":"한유림","role":"스타트업 성장 전략 멘토"},{"slug":"executive","name":"강도현","role":"글로벌 사업전략 및 디지털전환 자문"},{"slug":"founder","name":"이하진","role":"친환경 순환물류 스타트업 CEO"},{"slug":"author","name":"문서하","role":"인문 에세이 작가 · 독서문화 기획자"},{"slug":"educator","name":"정다현","role":"AI 실무교육 및 리더십 코치"},{"slug":"creative","name":"백하늘","role":"브랜드 경험 및 디지털 디자인 디렉터"},{"slug":"tech","name":"최이든","role":"AI 플랫폼 아키텍트 · 소프트웨어 엔지니어"},{"slug":"health","name":"오연우","role":"예방의학·공중보건 연구 전문가"},{"slug":"professional","name":"윤지호","role":"기업 재무·회계 및 내부통제 자문 전문가"},{"slug":"next-chapter","name":"김온석","role":"전직 산업기술 임원 · 지역사회 멘토"},{"slug":"portfolio","name":"임하람","role":"데이터 분석·서비스 기획 인재"}];
const $=id=>document.getElementById(id);
const select=$('profession'),grid=$('templateGrid');
const styleNames={academic:'정갈한 학술형',classic:'차분한 클래식형',modern:'간결한 모던형',warm:'따뜻한 라이프형'};
templates.forEach((t,i)=>{
 const opt=document.createElement('option');opt.value=i;opt.textContent=t[0];select.append(opt);
 const b=document.createElement('button');b.type='button';b.className='template-card';b.setAttribute('aria-pressed','false');
 const mini=document.createElement('span');mini.className='mini';mini.style.setProperty('--mini-bg',t[6]);mini.style.setProperty('--mini-fg',t[7]);
 const label=document.createElement('small');label.textContent=t[1];const title=document.createElement('strong');title.textContent=t[2];const portrait=document.createElement('img');portrait.className='mini-portrait';portrait.src='demos/'+expertDemos[i].slug+'/portrait.svg';portrait.alt=expertDemos[i].name+' AI 생성 가상 전문가';portrait.loading='lazy';portrait.decoding='async';const caption=document.createElement('span');caption.className='mini-caption';caption.append(label,title);mini.append(portrait,caption);
 const meta=document.createElement('span');meta.className='meta';const name=document.createElement('b');name.textContent=t[0];const desc=document.createElement('span');desc.textContent=t[3].split(',').slice(0,3).join(' · ');meta.append(name,desc);b.append(mini,meta);
 const tile=document.createElement('article');tile.className='template-tile';
 const demo=document.createElement('a');demo.className='template-demo-link';demo.href='demos/'+expertDemos[i].slug+'/';demo.setAttribute('aria-label',expertDemos[i].name+' 가상 전문가 디지털 이력서 보기');demo.append(document.createTextNode('이력서 사례 보기 ↗'));const sample=document.createElement('span');sample.textContent=expertDemos[i].name+' · 가상';demo.append(sample);tile.append(b,demo);grid.append(tile);
 b.addEventListener('click',()=>{choose(i);$('studio').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
});
function choose(i){const t=templates[i];select.value=i;$('style').value=t[5];$('headline').value=t[2];$('intro').value='나의 경험과 전문성을 기록하고, 새로운 연결을 만들어 가는 공간입니다.';$('audience').value=t[4];$('sections').value=t[3];[...grid.querySelectorAll('.template-card')].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));render();}
function current(){const t=templates[Number(select.value)];return {schemaVersion:1,profession:t[0],style:styleNames[$('style').value],displayName:$('displayName').value.trim(),headline:$('headline').value.trim(),intro:$('intro').value.trim(),audience:$('audience').value.trim(),interests:$('interests').value.trim(),sections:$('sections').value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,12),visibility:$('visibility').value};}
function render(){const d=current();$('preview').dataset.style=$('style').value;$('pvProfession').textContent=d.profession+(d.displayName?' / '+d.displayName:'');$('pvHeadline').textContent=d.headline||'당신의 이야기가 시작됩니다';$('pvIntro').textContent=d.intro||'소개 글을 입력하세요.';$('pvAudience').textContent=[d.audience&&'방문자: '+d.audience,d.interests&&'관심 분야: '+d.interests].filter(Boolean).join(' · ');$('pvSections').replaceChildren(...d.sections.map(x=>{const el=document.createElement('span');el.textContent=x;return el;}));$('viewDemo').href='demos/'+expertDemos[Number(select.value)].slug+'/';$('consult').href='./?template='+encodeURIComponent(d.profession+' / '+d.style)+'#brief';$('studioStatus').textContent='';}
select.addEventListener('change',()=>choose(Number(select.value)));
document.querySelector('.studio-controls').addEventListener('input',e=>{if(e.target!==select)render();});
document.querySelector('.studio-controls').addEventListener('change',e=>{if(e.target!==select)render();});
$('saveDraft').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(current(),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='keephome-personal-design.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('studioStatus').textContent='개인 설계 JSON 파일을 저장하도록 요청했습니다. 서버에는 전송하지 않았습니다.';});
const requested=new URLSearchParams(location.search).get('demo');
const selected=expertDemos.findIndex(d=>d.slug===requested);
choose(selected>=0?selected:0);