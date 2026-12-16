'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), M=COURSE.modules;
const paths={bookmark:'M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-4-6 4Z',download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6.5v6l4 2',layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',search:'M17.8 10.4a7.4 7.4 0 1 1-14.8 0 7.4 7.4 0 0 1 14.8 0M16 16l5 5',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',md:'M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1v5h5M8 12h7m-7 4h5',xlsx:'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM4 8h16M4 14h16M10 8v13',zip:'M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM12 8v3m0 3v2',copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 1',close:'M5 5l14 14M5 19 19 5',prompt:'M10 3q0 7-7 8 7 1 7 9 1-8 8-9-7-1-8-8ZM19 2v6m-3-3h6m-3 11v6m-3-3h6',check:'m4 12 5 5L20 6',note:'M20 13v6q0 2-2 2H5q-2 0-2-2V6q0-2 2-2h7M9 15l1-4 9-9 3 3-9 9Z'};
function ic(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
$$('[data-ic]').forEach(e=>e.innerHTML=ic(e.dataset.ic));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={saved:[],done:[],notes:{},layout:'grid'},day=1,view='board',active=1,lesson=0,timer,storage=true;
try{Object.assign(state,JSON.parse(localStorage.getItem('ks.saleslab.v1')||'{}'))}catch(e){storage=false}
const panel=$('#panel'),viewbox=$('#view'),input=$('#q'),book='https://keep121.co.kr/signal/book/',pad=n=>String(n).padStart(2,'0');
const days=['시장 분석과 기회 발굴','제안과 협상 전략'],hues=[['#086e68','#d8f1eb'],['#275fbe','#e0ecff'],['#7149b3','#ebe5fb'],['#b45317','#ffead8']];
const tone=i=>'style="--tone:'+hues[(i-1)%4][0]+';--pale:'+hues[(i-1)%4][1]+'"';
function toast(t){const n=$('#toast');(panel.open?panel:document.body).appendChild(n);n.textContent=t;clearTimeout(timer);timer=setTimeout(()=>{n.textContent='';document.body.appendChild(n)},2200)}
function persist(){try{localStorage.setItem('ks.saleslab.v1',JSON.stringify(state));storage=true}catch{storage=false;toast('저장할 수 없습니다. 실습 노트를 내려받아 보관하세요.')} }
const isDone=(m,k)=>state.done.includes(m.id+'-'+k),finished=m=>isDone(m,0)&&isDone(m,1), isSaved=m=>state.saved.includes(m.id);
const study=m=>'M'+pad(m.id)+'.md',xls='KeepSignal_SalesLab.xlsx',md='KeepSignal_SalesLab.md',zip='KeepSignal_SalesLab.zip';
function files(m){let docs=[[study(m),m.fileLabel,'실습 가이드']];if(m.id===1)docs.push(['CLAUDE.md','해외영업팀 공통 지침','업무 규칙']);else if(m.id===7)docs.unshift(['SKILL.md','주간 보고 Skill','업무 절차']);else docs.unshift([xls,m.sheet+' 실습표','통합 실습장 · '+m.sheet+' 시트']);if(m.id===4)docs.push(['진행상황.md','진행상황 기록 양식','인수인계']);return docs}
const libraryFiles=[[xls,'해외영업 통합 실습장','계산식과 입력 양식 6종'],[md,'16시간 강의 교안','사례·프롬프트·예시 답안'],['CLAUDE.md','해외영업팀 공통 지침','작업 원칙과 상황별 대응'],['SKILL.md','주간 보고 Skill','영업 기회 검토 절차'],['진행상황.md','진행상황 기록 양식','다음 실습 인수인계'],[zip,'전체 실습 자료','교안과 실습 파일 13개']];
function file([f,title,sub]){const ext=f.split('.').pop();return '<div class="resbox"><a class="resource" href="files/'+encodeURIComponent(f)+'" download="'+f+'" aria-label="'+esc(title)+' 다운로드"><span class="fileico '+ext+'">'+ic(ext)+'</span><span><strong>'+esc(title)+'</strong><small class="fine">'+ext.toUpperCase()+' · '+esc(sub)+'</small></span>'+ic('download')+'</a></div>'}
function saveButton(m){return '<button data-action="pin" data-id="'+m.id+'" class="savebtn '+(isSaved(m)?'on':'')+'" aria-pressed="'+isSaved(m)+'" aria-label="'+m.topic+' 북마크" title="모듈 북마크">'+ic('bookmark')+'</button>'}
function column(m){
const id=m.id,f=files(m),c=m.chapters.join('·'),l=m.lessons[0],end=finished(m);
return `<section class="column" ${tone(id)}>
<div class="sectionHead"><span class="mod">M${id}</span><h2>${m.topic}</h2><span class="duration">${ic('clock')}2시간</span></div>
<article class="card"><button class="cardOpen" data-action="open" data-id="${id}"><img class="cover" src="../assets/photos/${m.img}.webp" alt=""><span class="cardmain"><strong class="cardtitle">${m.title}</strong><span class="desc">${m.summary}</span><span class="cardfoot">${ic('book')}교재 ${c}장<span class="start">${end?'✓ 완료':isDone(m,0)||isDone(m,1)?'이어서 실습':'강의 보기'}</span></span></span></button>${saveButton(m)}</article>
${file(f[0])}
<div class="paper prompt"><div class="byline"><button data-action="open" data-id="${id}" data-k="0"><span>${ic('prompt')} 실습 프롬프트</span></button><button data-id="${id}" data-k="0" data-action="copy" title="사례와 첫 프롬프트 복사" aria-label="${m.topic} 첫 프롬프트 복사" class="round">${ic('copy')}</button></div><p>${l.prompt}</p><button class="sub" data-action="open" data-id="${id}" data-k="0">프롬프트 2개 보기</button></div>
${f.slice(1).map(file).join('')}</section>`
}
function blank(msg){return '<div class="paper blank"><h3>'+msg+'</h3><p>'+(input.value?'다른 단어를 검색하거나 검색어를 지워 보세요.':'강의 사진의 북마크 아이콘을 누르면 이곳에 모입니다.')+'</p><button class="btn" data-action="reset">'+(input.value?'검색어 지우기':'강의 보드로 돌아가기')+'</button></div>'}
const byId=n=>M.find(m=>m.id===Number(n)), has=(v,t)=>JSON.stringify(v).toLowerCase().includes(t);
function textbook(n){let [t,ex]=COURSE.book[n-1];return `<details><summary>${n}장. ${t}</summary><p>${ex.join(' / ')}</p><a href="${book}ch${pad(n)}.html" target="_blank" rel="noopener">워크북에서 ${n}장 읽기</a></details>`}
function notes(m,k){let key=m.id+'-'+k;return '<textarea id="note-'+key+'" data-key="'+key+'" aria-label="'+m.topic+' '+m.lessons[k].hour+'교시 노트" placeholder="내가 확인한 근거, 결정할 일과 다음 행동을 기록하세요.">'+esc(state.notes[key])+'</textarea>'}
function render(){
let q=input.value.trim().toLowerCase(),grid=view==='board'||view==='saved';
$('#total').textContent=state.saved.length?' '+state.saved.length:'';
$('.saved').classList.toggle('on',view==='saved');$$('#site-nav a').forEach(a=>{a.classList.toggle('on',a.hash==='#/'+view);if(a.hash==='#/'+view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
$('.hero').hidden=view!=='board';$('.layout').hidden=!grid;$$('.layout button').forEach(b=>{b.classList.toggle('on',b.dataset.action===state.layout);b.setAttribute('aria-pressed',b.dataset.action===state.layout)});
const tabs={board:'',schedule:'전체 시간표',saved:'북마크',notes:'실습 노트',files:'자료실'};
$('#tabs').innerHTML=view==='board'?days.map((v,i)=>`<button data-action="day" data-id="${i+1}" class="${day===i+1?'on':''}" aria-pressed="${day===i+1}"><strong>DAY ${i+1}</strong>${v}</button>`).join(''):'<h2>'+tabs[view]+'</h2>';
input.placeholder=view==='notes'?'노트 및 강의 검색':'강의 및 자료 검색';
let filtered=M.filter(m=>has([m,files(m),m.chapters.map(n=>COURSE.book[n-1]),'m'+m.id,view==='notes'?[state.notes[m.id+'-0'],state.notes[m.id+'-1']]:[]],q));
if(grid){
let show=filtered.filter(m=>view==='saved'?isSaved(m):q||m.day===day);
viewbox.innerHTML=show.length?(q&&view==='board'?'<p class="fine" style="margin-bottom:16px">전체 과정에서 '+show.length+'개 모듈을 찾았습니다.</p>':'')+'<div class="board '+(state.layout==='list'?'listmode':'')+'">'+show.map(column).join('')+'</div>':blank(q?'일치하는 강의가 없습니다.':'북마크한 강의가 없습니다.');
}else if(view==='schedule'){
viewbox.innerHTML='<div class="stack">'+days.map((d,i)=>{let rows=filtered.filter(m=>m.day===i+1).map(m=>m.lessons.map((l,k)=>`<button class="row" data-action="open" data-id="${m.id}" data-k="${k}" ${tone(m.id)}><span class="mod">M${m.id}</span><span class="hour">${l.hour}교시</span><span class="flex"><b>${l.title}</b><span class="fine">${m.topic}</span></span><span class="result">${l.output}</span><span class="fine">${isDone(m,k)?'완료':'60분'}</span></button>`).join('')).join('');return rows?'<section class="paper"><div class="fheader"><h2>'+(i+1)+'일차 · '+d+'</h2><span class="fine">하루 8교시 · 각 60분</span></div>'+rows+'</section>':''}).join('')+'</div>';if(!filtered.length)viewbox.innerHTML=blank('해당 강의를 찾을 수 없습니다.');
}else if(view==='files'){
let lf=libraryFiles.filter(f=>has(f,q)||f[0]===xls&&has(['회신규칙','파트너평가','사업기회','실효단가','제안비교','실행계획'],q)),ch=COURSE.book.map((v,i)=>has(v,q)?textbook(i+1):'').join('');
viewbox.innerHTML=lf.length+filtered.length+ch.length?`<div class="stack">${lf.length?'<div class="filegrid">'+lf.map(file).join('')+'</div>':''}${filtered.length?'<h2 style="font-size:1.2rem">모듈별 실습 가이드</h2><div class="filegrid">'+filtered.map(m=>file([study(m),m.fileLabel,m.day+'일차 · M'+m.id])).join('')+'</div>':''}${ch?'<section class="paper"><div class="fheader"><h2>AI 플러스 해외영업 워크북</h2><a target="_blank" rel="noopener" class="sub" href="'+book+'">원문 보기</a></div>'+ch+'</section>':''}</div>`:blank('해당 자료를 찾을 수 없습니다.');
}else{
viewbox.innerHTML=`<div class="fheader"><div><b>${state.done.length} / 16교시 완료</b><p class="fine">${storage?'이 브라우저에만 자동 저장됩니다.':'이 기기에서 저장할 수 없습니다. 다운로드로 보관하세요.'} 실명과 계약 정보는 입력하지 마세요.</p></div><button class="btn primary" data-action="export">${ic('download')} 노트 받기</button></div><div class="notegrid">${filtered.map(m=>m.lessons.map((l,k)=>`<section class="paper"><button data-action="open" data-id="${m.id}" data-k="${k}"><span class="fine">${m.day}일차 · ${l.hour}교시 ${isDone(m,k)?' · 완료':''}</span><b>${l.title}</b></button>${notes(m,k)}</section>`).join('')).join('')||blank('해당 노트를 찾을 수 없습니다.')}</div>`
}
}
function route(){
  const dest=location.hash.replace(/^#\/?/,'');
  const match=dest.match(/^lesson\/([1-8])\/([12])$/);
  view=['board','files','notes','saved','schedule'].includes(dest)?dest:'board';
  if(panel.open)panel.close();
  input.value='';
  if(match)day=byId(match[1]).day;
  render();window.scrollTo(0,0);
  if(match)openLesson(Number(match[1]),Number(match[2])-1);
}
function dialog(title,body,foot=''){document.body.appendChild($('#toast'));panel.innerHTML='<div class="dialogbar"><h2 id="paneltitle">'+title+'</h2><button aria-label="닫기" class="round" data-action="close">'+ic('close')+'</button></div><div class="dialogcontent">'+body+'</div>'+(foot?'<div class="dialogfoot">'+foot+'</div>':'');if(!panel.open)panel.showModal();$('.dialogcontent').scrollTop=0}
function openLesson(id,k){
const m=byId(id);active=m.id;lesson=k==null?(isDone(m,0)&&!isDone(m,1)?1:0):Number(k);
if(location.hash.startsWith('#/lesson/'))history.replaceState(null,'','#/lesson/'+m.id+'/'+(lesson+1));
let l=m.lessons[lesson],done=isDone(m,lesson);
dialog(m.title,`<div class="topline"><span>${m.day}일차 · M${m.id} · ${m.topic}</span><span class="fine">총 120분</span></div>
<h3>실습 사례</h3><p>${m.scenario}</p>
<div class="tabs2">${m.lessons.map((a,i)=>`<button data-action="lesson" data-k="${i}" class="${lesson===i?'on':''}" aria-pressed="${lesson===i}">${a.hour}교시 · ${a.title}${isDone(m,i)?' ✓':''}</button>`).join('')}</div>
<div class="fine">사례 설명 10분 · 직접 실습 35분 · 검토 15분</div><p>${l.task}</p>
<div class="promptbox"><div class="topline">실습 프롬프트<button data-action="copy" data-id="${m.id}" data-k="${lesson}">${ic('copy')} 사례와 함께 복사</button></div><p>${l.prompt}</p></div>
<h3>제출물</h3><p>${l.output}</p><details><summary>예시 답안 확인</summary><p>${l.example}</p></details>
<details><summary>검토 기준</summary><p>${m.check}</p></details>
${m.id===7?'<details><summary>교재의 AI 영업팀 8개 역할</summary>'+COURSE.roles.map(a=>'<p><b>'+a[0]+'</b><br>'+a[1]+'<br>사람이 할 일 · '+a[2]+'</p>').join('')+'</details>':''}
<label for="note-${m.id}-${lesson}">내 실습 노트</label>${notes(m,lesson)}<small class="fine">이 브라우저에만 저장됩니다. 익명으로 기록하세요.</small>
<h3>실습 자료</h3>${files(m).map(file).join('')}
<h3>함께 볼 강의 자료</h3><a class="sub" href="../learn/board/#downloads">강의안·실습 파일 21개 ↓</a> &nbsp; <a class="sub" href="../learn/board/#section-${[6,7,8,10,9,9,13,17][m.id-1]}">관련 패들렛 강의 자료 보기 →</a>
<h3>교재로 더 읽기</h3>${m.chapters.map(textbook).join('')}`,
`<button class="btn" data-action="done" aria-pressed="${done}">${ic('check')}${done?'완료 취소':'실습 완료'}</button><button class="btn primary" data-action="next">${lesson===0?'다음 교시':id==8?'실습 노트 보기':id==4?'2일차 시작':'다음 모듈'}</button>`)
}
function exportNotes(){
let t='# AI 플러스 해외영업 실습 노트\n\n'+M.map(m=>'## '+m.day+'일차 M'+m.id+' '+m.topic+'\n\n'+m.lessons.map((l,k)=>'### '+l.hour+'교시 '+l.title+(isDone(m,k)?' [완료]':'')+'\n\n'+l.output+'\n\n'+(state.notes[m.id+'-'+k]||'기록 없음')).join('\n\n')).join('\n\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/markdown;charset=utf-8'}));a.download='KeepSignal_실습노트.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function copy(m,k){let text='[교육용 사례]\n'+m.scenario+'\n\n[실습 요청]\n'+m.lessons[k].prompt+'\n\n자료가 없으면 필요한 입력을 먼저 요청하고 추정하지 마. 외부 연락은 하지 마.';try{await navigator.clipboard.writeText(text);toast('사례와 프롬프트를 복사했습니다.')}catch{let a=document.createElement('textarea');a.value=text;(panel.open?panel:document.body).append(a);a.select();if(document.execCommand('copy')){a.remove();toast('복사했습니다.')}else toast('선택된 문장을 복사해 주세요.')}}
document.addEventListener('input',e=>{if(e.target===input)render();else if(e.target.dataset.key){state.notes[e.target.dataset.key]=e.target.value;persist()}});
document.addEventListener('click',e=>{
let b=e.target.closest('[data-action]');if(!b)return;
const {action:a,id,k}=b.dataset;
if(a==='day'){day=Number(id);input.value='';render()}
if(a==='grid'||a==='list'){state.layout=a;persist();render()}
if(a==='open')openLesson(id,k);
if(a==='saved')location.hash=view==='saved'?'/board':'/saved';
if(a==='pin'){const m=byId(id);if(isSaved(m))state.saved=state.saved.filter(n=>n!==m.id);else state.saved.push(m.id);persist();render();toast(isSaved(m)?'이 모듈을 북마크에 저장했습니다.':'북마크를 해제했습니다.')}
if(a==='close')panel.close();
if(a==='reset'){if(input.value){input.value='';render()}else location.hash='/board'}
if(a==='lesson')openLesson(active,k);
if(a==='copy')copy(byId(id),+k);
if(a==='done'){const key=active+'-'+lesson;if(state.done.includes(key))state.done=state.done.filter(s=>s!==key);else state.done.push(key);persist();let done=state.done.includes(key);b.innerHTML=ic('check')+(done?'완료 취소':'실습 완료');b.setAttribute('aria-pressed',done);let cur=$('.tabs2 .on');cur.textContent=cur.textContent.replace(' ✓','')+(done?' ✓':'');toast(done?'실습을 완료했습니다.':'완료 표시를 취소했습니다.')}
if(a==='next'){if(lesson===0)openLesson(active,1);else if(active===8){panel.close();location.hash='/notes'}else{day=byId(active+1).day;openLesson(active+1,0)}}
if(a==='export')exportNotes();
if(a==='about')dialog('수업 안내 및 출처',`<h3>2일 동안 무엇을 만드나요?</h3><p>첫날 중국 대리상 메일 세 통을 분석하고 영업 기회를 고릅니다. 둘째 날에는 가격을 협상하고 한 장 제안서를 만든 뒤, 같은 절차를 다른 고객에게 적용해 90일 계획을 발표합니다.</p><h3>실습 준비</h3><p>전체 자료를 내려받아 압축을 풀고 Excel과 사용하는 AI 도구를 준비하세요. 실습은 교시마다 설명 10분, 실습 35분, 검토 15분입니다. 각 교시의 프롬프트는 직접 복사해 실행합니다. 노트는 이 브라우저에만 저장되며, 실습 노트 메뉴에서 파일로 받을 수 있습니다.</p><h3>자료 구성</h3><p>강신조의 『AI 플러스 해외영업』과 2026년 12월 16일 영업 Agent 강의 기록, 수업 게시판의 자료 구성을 바탕으로 새로 작성했습니다. 거래금액, 점수, 고객 별칭은 교육용 예시입니다.</p><div class="links"><a href="${book}" target="_blank" rel="noopener">KeepSignal 교재</a><a href="https://padlet.com/fc2team/agent-_261216-17-s026elzrhmq0lt2psyn2" target="_blank" rel="noopener">참고 강의 게시판</a></div><h3>사진</h3><p>상단 화물선은 AI로 제작한 이미지입니다. 모듈 사진은 KeepSignal 워크북에 사용된 Unsplash 사진입니다.</p><div class="links">${[['airfocus','v89zhr0iBFY'],['felixv143','WEKYnsgn0x8'],['solaticace','5HF_v4W4s6g'],['lukechesser','JKUTrJ4vK00'],['adeolueletu','E7RLgUjjazc'],['cytonn_photography','n95VMLxqM2I'],['simonkadula','8gr6bObQLOI'],['davidvives','zLcV9nXr2y0']].map(([a,b])=>'<a href="https://unsplash.com/photos/'+b+'" rel="noopener" target="_blank">'+a+'</a>').join('')}</div>`)
});
panel.addEventListener('close',()=>{
  if(panel.open)return;
  if(location.hash.startsWith('#/lesson/'))history.replaceState(null,'','#/board');
  document.body.appendChild($('#toast'));panel.innerHTML='';render()
});
panel.addEventListener('click',e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}});
addEventListener('hashchange',route);route();

const menuButton=$('.menu-toggle'), menuPanel=$('#site-nav');
function closeMenu(restore){
  if(menuButton.getAttribute('aria-expanded')!=='true')return;
  menuButton.setAttribute('aria-expanded','false');
  if(restore)menuButton.focus({preventScroll:true});
}
menuButton.addEventListener('click',()=>{
  if(menuButton.getAttribute('aria-expanded')==='true')closeMenu(true);
  else menuButton.setAttribute('aria-expanded','true');
});
menuPanel.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu(true)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu(true)});
document.addEventListener('click',e=>{if(!menuButton.contains(e.target)&&!menuPanel.contains(e.target))closeMenu(false)});
document.addEventListener('focusin',e=>{if(!menuButton.contains(e.target)&&!menuPanel.contains(e.target))closeMenu(false)});
addEventListener('resize',()=>{if(innerWidth>1000)closeMenu(false)});
