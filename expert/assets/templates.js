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
const signatureStyles=["Research Archive","Mentor Studio","Executive Dossier","Founder Launchpad","Literary Journal","Learning Atelier","Creative Exhibition","Engineer Handbook","Evidence & Impact","Advisory Report","Life & Legacy","Future Talent"];
const signatureThemes=[["#173e37","#e9eee5","#b58d50"],["#714b37","#f5e9d9","#ba8051"],["#273f52","#e8edf0","#ad8655"],["#075b59","#e0f0e9","#e6a63f"],["#574236","#f1e7d7","#aa6e48"],["#683b32","#f9e7de","#be785b"],["#35365f","#ece9fa","#a791dc"],["#162e44","#e4edf3","#3eaaa3"],["#26564e","#e4f0e9","#84a98d"],["#373b42","#efede7","#ad945b"],["#694e34","#f2e7d5","#a17c46"],["#244d68","#e2eff5","#51a4af"]];
const $=id=>document.getElementById(id);
const select=$('profession'),grid=$('templateGrid');
const styleNames={signature:'직업별 시그니처',academic:'정갈한 학술형',classic:'차분한 클래식형',modern:'간결한 모던형',warm:'따뜻한 라이프형'};
templates.forEach((t,i)=>{
 const opt=document.createElement('option');opt.value=i;opt.textContent=t[0];select.append(opt);
 const b=document.createElement('button');b.type='button';b.className='template-card';b.setAttribute('aria-pressed','false');
 const mini=document.createElement('span');mini.className='mini';mini.dataset.layout=expertDemos[i].slug;mini.style.setProperty('--mini-bg',signatureThemes[i][1]);mini.style.setProperty('--mini-fg',signatureThemes[i][0]);mini.style.setProperty('--mini-accent',signatureThemes[i][2]);
 const label=document.createElement('small');label.textContent=signatureStyles[i].toUpperCase();const title=document.createElement('strong');title.textContent=expertDemos[i].name;const portrait=document.createElement('img');portrait.className='mini-portrait';portrait.src='demos/'+expertDemos[i].slug+'/portrait.svg';portrait.alt=expertDemos[i].name+' AI 생성 가상 전문가';portrait.loading='lazy';portrait.decoding='async';const caption=document.createElement('span');caption.className='mini-caption';caption.append(label,title);mini.append(portrait,caption);
 const meta=document.createElement('span');meta.className='meta';const name=document.createElement('b');name.textContent=t[0];const desc=document.createElement('span');desc.textContent=signatureStyles[i]+' · '+t[3].split(',').slice(0,2).join(' · ');meta.append(name,desc);b.append(mini,meta);
 const tile=document.createElement('article');tile.className='template-tile';
 const demo=document.createElement('a');demo.className='template-demo-link';demo.href='demos/'+expertDemos[i].slug+'/';demo.setAttribute('aria-label',expertDemos[i].name+' 가상 전문가 디지털 이력서 보기');demo.append(document.createTextNode('이력서 사례 보기 ↗'));const sample=document.createElement('span');sample.textContent=expertDemos[i].name+' · 가상';demo.append(sample);tile.append(b,demo);grid.append(tile);
 b.addEventListener('click',()=>{choose(i);select.focus({preventScroll:true});$('editProfile').scrollIntoView();});
});
// Sample text and images appear only in an untouched preview. They are never exported as credentials.
const examples=[
 ['공급망 혁신과 순환경제를 연구하며 현장 사례를 수업에 활용합니다.','지속가능 공급망 연구실 운영','산학 공동연구, 공급망 전략 특강'],
 ['초기 창업팀이 고객을 만나 사업 가설을 검증하도록 돕습니다.','재도전 창업 프로그램 설계','B2B 고객 개발 멘토링'],
 ['국내 제조 기업의 해외 진출과 물류 혁신을 지원합니다.','글로벌 사업 전략 수립 및 경영진 워크숍','아시아 시장 진출 자문'],
 ['다회용 포장재의 회수 과정을 설계하고 기업의 물류비 절감을 돕습니다.','포장재 회수 서비스 기획','회수 물류 실증 파트너십'],
 ['삶의 전환기를 글로 기록하고 독자와 함께 글쓰기 모임을 운영합니다.','에세이 집필과 독서문화 프로그램 기획','작가와의 대화, 원고 청탁'],
 ['기업의 업무 환경에 맞춰 생성형 AI 실습 과정을 만듭니다.','직무별 AI 교육과 리더십 과정 운영','기업 교육, 팀장 코칭'],
 ['브랜드의 개성을 모바일과 오프라인 공간에 일관되게 담아냅니다.','브랜드 및 디지털 경험 프로젝트 총괄','브랜드 디자인, 제품 화면 개선'],
 ['데이터 플랫폼을 설계하고 AI 서비스를 안정적으로 운영하는 방법을 연구합니다.','AI 서비스 아키텍처 설계','기술 검토, 개발자 워크숍'],
 ['지역별 건강 격차를 연구하고 시민의 눈높이로 보건 정책을 설명합니다.','지역 보건 정책 평가 연구','공동연구, 시민 건강교육'],
 ['성장 기업의 재무 구조와 내부통제 체계 구축을 지원합니다.','중견기업 관리회계 체계 설계','재무 전략 자문, 실무 교육'],
 ['산업 현장에서 쌓은 경험을 바탕으로 청년의 진로 탐색을 돕습니다.','지역사회 청년 진로 상담','청년 멘토링, 산업 현장 특강'],
 ['사용자의 불편을 데이터로 찾고 서비스 개선안을 제안합니다.','사용자 피드백과 서비스 지표 분석','분석 프로젝트, 인턴십']
];
const fields=['displayName','headline','intro','achievement','offer','audience','interests','sections'];
const touched=new Set();
let photoURL='';
function choose(i){
 const t=templates[i];
 select.value=String(i);
 for(const [key,value] of Object.entries({headline:t[2],audience:t[4],sections:t[3]})){
   if(!touched.has(key)) $(key).value=value;
 }
 ['intro','achievement','offer'].forEach((key,n)=>$(key).placeholder='예) '+examples[i][n]);
 [...grid.querySelectorAll('.template-card')].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 render();
}
function current(){
 const i=Number(select.value), t=templates[i];
 const data={schemaVersion:1,profession:t[0],templateSlug:expertDemos[i].slug,signatureDesign:signatureStyles[i],
    style:$('style').value==='signature'?signatureStyles[i]:styleNames[$('style').value],visibility:$('visibility').value};
 for(const name of fields) data[name]=$(name).value.trim();
 data.sections=data.sections.split(',').map(x=>x.trim()).filter(Boolean);
 return data;
}
function render(){
 const d=current(),i=Number(select.value),pv=$('preview'),demo=expertDemos[i];
 const sample=!photoURL&&!touched.size;
 pv.dataset.style=$('style').value;
 pv.dataset.layout=demo.slug;
 ['ink','paper','accent'].forEach((key,n)=>pv.style.setProperty('--signature-'+key,signatureThemes[i][n]));
 $('previewDesign').textContent=d.style+(sample?' · 가상 예시':' · 미리보기');
 $('pvInitial').hidden=Boolean(sample||photoURL);
 $('pvInitial').textContent=Array.from(d.displayName).slice(0,2).join('')||'KE';
 $('pvPhoto').hidden=!sample&&!photoURL;
 if(sample||photoURL){
   const src=photoURL||'demos/'+demo.slug+'/portrait.svg';
   if($('pvPhoto').getAttribute('src')!==src) $('pvPhoto').src=src;
 }else $('pvPhoto').removeAttribute('src');
 $('pvProfession').textContent=(sample?demo.name:d.displayName||'표시 이름')+' · '+d.profession;
 $('pvHeadline').textContent=d.headline||'한 줄 소개를 입력하세요';
 $('pvIntro').textContent=sample?examples[i][0]:d.intro;
 $('pvAudience').textContent=[d.audience,d.interests].filter(Boolean).join(' · ');
 for(const [key,text] of [['pvAchievement',sample?examples[i][1]:d.achievement],['pvOffer',sample?examples[i][2]:d.offer]]){
   $(key).textContent=text;
   $(key).parentElement.hidden=!text;
 }
 $('pvSections').replaceChildren(...d.sections.map((x,k)=>{
   const el=document.createElement('span'),num=document.createElement('small'),title=document.createElement('b');
   num.textContent=String(k+1).padStart(2,'0');
   title.textContent=x;
   el.append(num,title);
   return el;
 }));
 $('viewDemo').href='demos/'+demo.slug+'/';
 $('consult').href='./?template='+encodeURIComponent(d.profession+' / '+d.style)+'#brief';
 $('studioStatus').textContent='';
}
select.addEventListener('change',()=>choose(Number(select.value)));
$('editProfile').addEventListener('input',e=>{
 if(fields.includes(e.target.id)) touched.add(e.target.id);
 if(e.target!==select && e.target.type!=='file') render();
 $('loadStatus').textContent='';
});
function setPhoto(url){
 if(photoURL) URL.revokeObjectURL(photoURL);
 photoURL=url;
 $('photo').value='';
 $('removePhoto').hidden=!url;
 $('photoStatus').textContent=url?'사진은 이 기기에서 표시하고 인쇄에 포함합니다.':'';
 render();
}
$('photo').addEventListener('change', async e=>{
 const file=e.target.files[0];
 if(!file) return;
 const invalid='5MB 이내의 JPG, PNG 또는 WebP 사진을 선택해 주세요.';
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){
   e.target.value='';
   $('photoStatus').textContent=invalid;return;
 }
 const url=URL.createObjectURL(file),test=new Image();
 test.src=url;
 try{
   await test.decode();
   if(e.target.files[0]===file) setPhoto(url);
   else URL.revokeObjectURL(url);
 }catch{URL.revokeObjectURL(url);$('photoStatus').textContent=invalid;}
});
$('printDraft').addEventListener('click',()=>window.print());
$('removePhoto').addEventListener('click',()=>setPhoto(''));
$('saveDraft').addEventListener('click',()=>{
 const blob=new Blob([JSON.stringify(current(),null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');
 a.href=url;
 a.download='expert-personal-design.json';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('studioStatus').textContent='초안 다운로드를 요청했습니다. 가상 인물의 사진과 예시 실적은 저장되지 않습니다.';
});
$('loadDraft').addEventListener('click',()=>$('draftFile').click());
$('draftFile').addEventListener('change',async e=>{
 const file=e.target.files[0];
 if(!file) return;
 e.target.value='';
 try{
   if(file.size>65536) throw Error();
   const d=JSON.parse(await file.text());
   const i=expertDemos.findIndex(p=>p.slug===d.templateSlug);
   const key=d.style===signatureStyles[i]?'signature':Object.keys(styleNames).find(k=>styleNames[k]===d.style);
   if(i<0||!key||d.schemaVersion!==1||!Array.isArray(d.sections)||d.sections.some(x=>typeof x!=='string')
     ||![...$('visibility').options].some(option=>option.value===d.visibility)) throw Error();
   d.sections=d.sections.join(',');
   d.achievement??='';
   d.offer??='';
   if(fields.some(k=>typeof d[k]!=='string'||d[k].length>$(k).maxLength)) throw Error();
   if((touched.size||photoURL)&&!confirm('현재 편집 중인 내용과 사진을 지우고 저장한 초안을 열까요?')) return;
   touched.clear();
   fields.forEach(k=>{ $(k).value=d[k];if(d[k]) touched.add(k); });
   for(const [k,value] of Object.entries({headline:templates[i][2],audience:templates[i][4],sections:templates[i][3]})){
      if(d[k]===value)touched.delete(k);else touched.add(k);
   }
   $('style').value=key;
   $('visibility').value=d.visibility;
   setPhoto('');
   choose(i);
   $('loadStatus').textContent='저장한 초안을 불러왔습니다.';
 }catch{
   $('loadStatus').textContent='파일을 열 수 없습니다. 이 스튜디오에서 저장한 JSON 파일을 선택해 주세요.';
 }
});
const requested=new URLSearchParams(location.search).get('demo');
choose(Math.max(0,expertDemos.findIndex(d=>d.slug===requested)));
