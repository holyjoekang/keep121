'use strict';
const $=s=>document.querySelector(s);
const modal=$('dialog');
const paths={
 left:'m15 6-6 6 6 6',question:'M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 4 3c-1 1-1 1-1 2m0 3v.1',
 book:'M12 6C9 4 6 4 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 phone:'M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 3-5 2C9 19 3 12 3 6q0-3 2-3Z',
 arrow:'M4 12h16m-7-7 7 7-7 7',right:'m9 6 6 6-6 6',external:'M6 18 18 6M7 6h11v11',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
 check:'M19 12v6q0 3-3 3H6q-3 0-3-3V6q0-3 3-3h9M8 11l4 4L22 4',
 close:'M5 5l14 14M5 19 19 5',menu:'M3 6h18M3 12h18M3 18h18',
 clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',print:'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6Z',
 radar:'m12 2 10 7-4 12H6L2 9Z M12 2v10l6 9M2 9l10 3 10-3M6 21l6-9',
 sprout:'M12 22V12Q12 3 22 3q0 10-10 10M12 17Q2 17 2 8q10 0 10 9',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
 search:'M10 3a7 7 0 1 0 .01 0m5 12 6 6',
 wallet:'M19 8V4L5 6Q3 6 3 9v9q0 2 2 2h16V8H4m17 4h-6v4h6',
 heart:'M12 21C-8 8 6-1 12 7c6-8 20 1 0 14ZM4 12h5l2-3 2 6 2-3h5',
 family:'M9 3a4 4 0 1 0 .01 0M2 21v-2q0-5 7-5t7 5v2M16 4q6 2 0 7m2 4q4 1 4 6',
 home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',case:'M3 7h18v13H3ZM9 7V4h6v3M3 12q9 4 18 0m-9 0v4',
 chat:'M5 18Q2 16 2 11a10 9 0 1 1 10 9q-2 0-4-1l-5 2Z M7 11h.2m4.5 0h.2m4.5 0h.2',
 sun:'M12 7a5 5 0 1 0 .01 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1',
 edit:'M4 20l1-5L17 3l4 4L9 19ZM14 6l4 4',
};
function icon(id){return `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`;}
function tag(a){return `<span class="tag" style="color:${a.color};background:${a.pale}">${icon(a.icon)}${a.short}</span>`;}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const key='keepmoney.life.v1';
const fresh=()=>({answers:null,focus:-1,plan:null,care:null,checks:{},large:false});
let state=fresh(),remember=false;
function validAnswers(arr){return Array.isArray(arr)&&arr.length===14&&arr.some(n=>n!==3)&&arr.every(n=>[0,1,2,3].includes(n));}
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved){
  if(validCare(saved.care))state.care=saved.care;
  if(validAnswers(saved.answers))state.answers=saved.answers;
  if(Number.isInteger(saved.focus)&&areas[saved.focus])state.focus=saved.focus;
  if(saved.plan&&!errorIn(saved.plan))state.plan=Object.fromEntries(Object.keys(samplePlan).map(k=>[k,saved.plan[k]]));
  if(validBilling(saved.billing,state.plan))state.billing=saved.billing;
  if(saved.checks&&typeof saved.checks==='object')state.checks=saved.checks;
  state.large=!!saved.large;
  remember=true;
 }
}catch{}
let toastTimer;
function notify(message){
 $('#toast').textContent=message;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3400);
}
function save(){
 if(remember)try{ localStorage.setItem(key,JSON.stringify(state)); }
 catch{remember=false;notify('기기 저장에 실패했습니다. 현재 화면에서만 유지됩니다.');}
 $('#storage').innerHTML=icon('lock')+(remember?'이 기기에 저장 중 · 기록 설정':'현재 화면에서만 사용 · 기록 설정');
}
function openModal(title,html,wide=false){
 $('#dialogTitle').textContent=title;
 $('#dialogBody').innerHTML=html;
 modal.classList.toggle('wide',wide);
 if(!modal.open)modal.showModal();
 $('#dialogTitle').focus({preventScroll:true});modal.scrollTop=0;
}
function privacy(){
 openModal('기록 설정',`<p>이 페이지는 입력한 금액·답변·실천 기록을 서버로 전송하지 않습니다. 기본 설정에서는 새로고침하거나 페이지를 떠나면 기록이 사라질 수 있습니다.</p>
 <label class="opt"><input type="checkbox" id="keep" ${remember?'checked':''}>진단·금액·돌봄 분담표·실천 기록을 이 기기에 저장</label>
 <p>선택 시 이 브라우저의 로컬 저장소에 암호화 없이 보관합니다. 기기나 같은 사이트에 접근할 수 있는 사람이 볼 수 있으니 공용 기기에서는 사용하지 마세요. 해제하면 저장된 사본을 지우고 현재 화면에만 남깁니다.</p>
 <div class="modal-foot"><button class="text neg" data-act="erase">전체 기록 삭제</button><button class="primary" data-act="apply">설정 적용</button></div>`);
}
function clearSaved(){
 try{localStorage.removeItem(key);remember=false;return true;}
 catch{notify('브라우저 설정에서 사이트 데이터를 지워 주세요.');return false;}
}
const example=[2,1,2,2,1,0,1,2,1,1,2,1,0,2];
const choices=['아직이에요','준비 중','실천 중','해당 없음'];
let draft,focusArea,step;
function scores(){
 const values=state.answers||example;
 return areas.map((_,i)=>{
  const nums=values.slice(2*i,2*i+2).filter(x=>x!==3);
  return nums.length?nums.reduce((s,v)=>s+v,0)*50/nums.length:null;
 });
}
function order(){
 const s=scores();
 const ids=state.answers?[0,1,2,3,4,5,6]:[2,1,0,3,4,5,6];
 return ids.filter(i=>s[i]!==null).sort((a,b)=>{
  if(!state.answers)return 0;
  if(a===state.focus)return -1;
  if(b===state.focus)return 1;
  return s[a]-s[b];
 });
}
function radar(s){
 const points=(i,f)=>{const a=i*2*Math.PI/7;return [165+Math.sin(a)*f*96,139-Math.cos(a)*f*96];};
 const ring=f=>s.map((_,i)=>points(i,f).join(',')).join(' ');
 const axis=areas.map((a,i)=>{
  let [x,y]=points(i,1.23);
  if(i===1||i===6)y-=4;
  if(i===2||i===5)x+=i===2?16:-16;
  return `<line x1="165" y1="139" x2="${points(i,1)[0]}" y2="${points(i,1)[1]}"/><text x="${x}" y="${y+5}">${a.short}</text>`;
 }).join('');
 const values=s.map((v,i)=>points(i,v/100).join(','));
 return `<svg class="radar" viewBox="0 0 330 270" role="img" aria-label="${areas.map((a,i)=>a.name+' '+(s[i]===null?'제외':s[i]+'점')).join(', ')}">
 ${[1,.75,.5,.25].map(f=>`<polygon points="${ring(f)}"/>`).join('')}${axis}
 <polygon class="shape" points="${values.join(' ')}"/>${values.map((v,i)=>s[i]===null?'':`<circle cx="${v.split(',')[0]}" cy="${v.split(',')[1]}" r="5"/>`).join('')}</svg>`;
}
function summary(){
 const s=scores(), sorted=order(), first=state.answers?sorted[0]:2;
 const strong=s.indexOf(Math.max(...s.map(x=>x??-1)));
 $('#sample').textContent=state.answers?'내 결과':'예시';
 $('#start').innerHTML=(state.answers?'내 결과 보기':'생애 진단 시작하기')+icon('arrow');
 $('#start').dataset.act=state.answers?'report':'quiz';
 if(state.answers){
  $('#welcome').innerHTML='오늘은 <em>'+areas[first].name+'</em>부터<br>살펴볼까요?';
  $('#welcomeCopy').textContent=taskFor(first,0);
 }else{
  $('#welcome').innerHTML='앞으로의 <em>30년,</em><br>어떻게 살고 싶으세요?';
  $('#welcomeCopy').textContent='건강, 가족, 일과 돈까지 함께 살펴보세요.';
 }
 $('#duration').innerHTML=state.answers?'<button class="text" data-act="quiz">다시 진단하기</button>':icon('clock')+'약 3분 · 14문항';
 $('#summary').innerHTML=radar(s)+`<div class="highlights">
 <div><span><i></i>${state.answers&&first===state.focus?'관심 영역':s[first]===100?'꾸준히 실천':'먼저 챙기기'}</span><b>${areas[first].name}</b></div>
 ${strong!==first?`<div><span><i></i>${s[strong]>=75?'잘하고 있어요':'함께 챙기기'}</span><b>${areas[strong].name}</b></div>`:''}
 <button class="text" data-guide="${first},${topicFor(first,0)}">가이드 보기 ${icon('right')}</button></div>
 <p>${state.answers?'선택한 답변으로 계산했습니다. 제외한 영역은 중심에 표시됩니다.':'예시 결과입니다. 진단하면 내 균형표와 맞춤 실천 목록이 생깁니다.'}</p>`;
}
function startQuiz(){
 draft=state.answers?[...state.answers]:new Array(14).fill(null);
 focusArea=state.focus;step=0;quiz();
}
function quiz(){
 const a=areas[step];
 const last=step===6;
 openModal('생애 진단',`<div class="row progress"><b>${a.name}</b><span>${step+1} / 7</span></div><progress max="7" value="${step+1}"></progress>
 ${a.q.map((q,j)=>`<fieldset class="question"><legend>${q}</legend><div>${choices.map((c,i)=>`<label><input type="radio" name="q${j}" value="${i}" ${draft[step*2+j]===i?'checked':''}><span>${c}</span></label>`).join('')}</div></fieldset>`).join('')}
 ${last?`<label class="focus-label">가장 먼저 살피고 싶은 영역<select id="focus"><option value="-1">준비가 덜 된 영역부터</option>${areas.map((a,i)=>`<option value="${i}" ${focusArea===i?'selected':''}>${a.name}</option>`).join('')}</select></label>`:'<p class="minor">해당 없는 문항은 점수에서 제외합니다. 답변은 마지막에 한 번에 반영됩니다.</p>'}
 <p id="qerror" role="alert"></p>
 <div class="modal-foot"><button class="outline" data-act="back">${step?'이전':'취소'}</button><button class="primary" data-act="next">${last?'결과 보기':'다음'} ${icon('arrow')}</button></div>`);
 document.querySelectorAll('.question input').forEach(input=>input.onchange=()=>{
  draft[step*2+Number(input.name.slice(1))]=+input.value; $('#qerror').textContent='';
 });
 if(last)$('#focus').onchange=e=>focusArea=+e.target.value;
}
function next(){
 if(draft.slice(step*2,step*2+2).includes(null)){$('#qerror').textContent='두 문항에 모두 답해 주세요.';return;}
 if(step<6){step++;quiz();return;}
 if(draft.every(x=>x===3)){$('#qerror').textContent='한 문항 이상은 해당되는 답변을 골라 주세요.';return;}
 if(focusArea>=0&&draft.slice(focusArea*2,focusArea*2+2).every(x=>x===3)){$('#qerror').textContent='해당하는 문항이 있는 관심 영역을 선택해 주세요.';return;}
 state.answers=[...draft];state.focus=focusArea;
 period=0;expanded=false;save();summary();taskList();
 if(location.hash==='#support')chooseNeeds(order().slice(0,2));else renderHelp();
 report();
}
function report(){
 const s=scores(), ids=state.answers?order():order().sort((a,b)=>s[a]-s[b]);
 openModal((state.answers?'나의':'예시')+' 생애 설계 결과',`<p>${state.answers?'관심 영역을 우선하고 준비 점수가 낮은 순으로 정리했습니다.':'가상 응답으로 구성한 예시입니다. 진단을 마치면 내 실천 목록으로 바뀝니다.'}</p>
 <div class="insight"><b>${areas[ids[0]].name} · 오늘 할 일</b><br>${taskFor(ids[0],0)}</div>
 ${state.answers?'<button class="outline" data-act="personalContacts">내게 맞는 상담처 보기</button>':''}<div class="ratings">${ids.concat(s.map((n,i)=>n===null?i:-1).filter(i=>i>=0)).map(i=>`<button data-guide="${i},${topicFor(i,0)}">${areas[i].name}<progress value="${s[i]||0}" max="100"></progress><b>${s[i]===null?'제외':s[i]+'점'}</b>${icon('right')}</button>`).join('')}</div>
 <p class="minor">아직 0점, 준비 1점, 실천 2점을 합해 해당 문항 만점 대비 100점으로 환산합니다. 두 문항 모두 해당 없으면 목록에서 제외합니다. 의학적·재무적 등급은 아닙니다.</p>
 <div class="modal-foot"><button class="outline" data-act="quiz">${state.answers?'답변 수정':'진단 시작'}</button><button class="primary" data-act="goTasks">실천 목록 보기</button></div>`);
}
const periods=['오늘','이번 주','이번 달','올해'];
let period=0,expanded=false;
function dates(now=new Date()){
 const date=new Date(+now+9*3600000);
 const iso=d=>d.toISOString().slice(0,10);
 const today=iso(date);
 const monday=new Date(date);monday.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
 const sunday=new Date(monday);sunday.setUTCDate(monday.getUTCDate()+6);
 const md=d=>(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일';
 return [[today,md(date)],['W'+iso(monday),md(monday)+' ~ '+md(sunday)],[today.slice(0,7),date.getUTCFullYear()+'년 '+(date.getUTCMonth()+1)+'월'],[today.slice(0,4),date.getUTCFullYear()+'년']];
}
// Pick the less prepared topic within each area. Completion belongs to the
// actual action, so changing a diagnosis cannot check off an unrelated task.
function topicFor(i,p){
 const answers=state.answers?.slice(i*2,i*2+2);
 if(i===0&&state.plan&&bridge(state.plan)?.sum>state.plan.liquid)return 0;
 if(!answers||answers[0]===answers[1])return [[1,0,1,0],[1,1,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,1],[0,0,0,1],[0,0,1,0]][i][p];
 const index=answers[0]<answers[1]?0:1;
 return [0,4].includes(i)?1-index:index;
}
function taskFor(i,period){
 const pair=state.answers?.slice(2*i,2*i+2);
 if(state.plan && i===0 && bridge(state.plan)?.sum>state.plan.liquid){
  return ['연금 전 생활비로 쓸 수 있는 통장 잔액 확인하기','소득이 부족한 첫 달과 부족액 적기','연금 전 부족액을 줄일 지출 한 가지 비교하기','퇴직 시점과 소득 공백기 예산 다시 맞추기'][period];
 }
 if(!pair||pair[0]===pair[1])return areas[i].tasks[period];
 const index=pair[0]<pair[1]?0:1;
 return actionsByTopic[i][index][period];
}
const isDone=(p,i)=>{
 const entry=state.checks[p+'-'+i];
 return entry?.day===dates()[p][0]&&entry?.action===taskFor(i,p);
};
function updateCount(){
 const ids=order(),num=ids.filter(i=>isDone(period,i)).length;
 $('#congrats').textContent=num===ids.length?periods[period]+' 할 일을 모두 마쳤습니다.':'';
 $('#done').innerHTML=`<b>${num}</b> / ${ids.length} 완료`;
}
function taskList(){
 $('#periods').innerHTML=periods.map((p,i)=>`<button aria-pressed="${period===i}" data-period="${i}">${p}</button>`).join('');
 const ids=order();
 $('#list').innerHTML=ids.slice(0,expanded?7:3).map(i=>`<div class="task"><label><input type="checkbox" data-id="${i}" ${isDone(period,i)?'checked':''}>${tag(areas[i])}<span>${taskFor(i,period)}</span></label>
 <button data-guide="${i},${topicFor(i,period)}" aria-label="${areas[i].name} 가이드">${icon('right')}</button></div>`).join('');
 $('#range').textContent=dates()[period][1]+' 기준';
 $('#expand').hidden=ids.length<=3;
 $('#expand').innerHTML=expanded?'접기 '+icon('up'):'전체 '+ids.length+'개 보기 '+icon('down');
 $('#expand').setAttribute('aria-expanded',expanded);
 updateCount();
}
$('#list').onchange=e=>{
 const input=e.target;
 state.checks[period+'-'+input.dataset.id]=input.checked?{day:dates()[period][0],action:taskFor(+input.dataset.id,period)}:null;
 updateCount();save();
};
$('#expand').onclick=()=>{expanded=!expanded;taskList();};
let today=dates()[0][0];
function rollover(){const d=dates()[0][0];if(d!==today){today=d;taskList();}}
setInterval(rollover,30000);
document.addEventListener('visibilitychange',rollover);
let routeIndex=null;
$('#routes').innerHTML=situations.map(({title,area},i)=>`<button data-route="${i}" style="--accent:${areas[area].color};--pale:${areas[area].pale}">${icon(areas[area].icon)}${title}${icon('right')}</button>`).join('');
function situation(i){
 const s=situations[i];routeIndex=i;
 openModal(s.title,`<p>${s.lead}</p>${i===1?'<button data-act="care" class="outline">가족 돌봄 분담표 작성</button>':''}<ol class="steps">${s.steps.map(([title,body,a,j])=>`<li><b>${title}</b><p>${body}</p><button data-guide="${a},${j}" class="text">${areas[a].name} 가이드 ${icon('right')}</button></li>`).join('')}</ol><div class="modal-foot"><button class="outline" data-act="goBudget">생활비 비교</button><button class="primary" data-act="quiz">생애 진단 시작</button></div>`);
}
let filter=-1;
function articles(){
 $('#filters').innerHTML=['전체',...areas.map(a=>a.name)].map((name,i)=>`<button aria-pressed="${filter===i-1}" data-filter="${i-1}">${name}</button>`).join('');
 const query=$('#search').value.trim().replace(/\s/g,'').toLowerCase();
 const matches=areas.flatMap((a,i)=>a.guides.map((g,j)=>({a,i,g,j}))).filter(({i,g,a})=>
 (filter<0||filter===i)&&(a.name+g.flat(Infinity).join('')).replace(/\s/g,'').toLowerCase().includes(query));
 matches.sort((a,b)=>a.j-b.j);
 $('#count').textContent=matches.length+'편'+(query?' 검색됨':'');
 $('#articles').innerHTML=matches.map(({a,i,g,j})=>`<button class="article" data-guide="${i},${j}"><span class="row">${tag(a)}${icon('arrow')}</span><strong>${g[0]}</strong><span>${g[1]}</span></button>`).join('')||'<p>맞는 글이 없습니다. <button class="inline" data-act="clear">전체 가이드 보기</button></p>';
}
function guide(i,j){
 const a=areas[i],[title,lead,steps,example,refs]=a.guides[j];
 openModal(a.name+' 가이드',`<article>${routeIndex===null?'':'<button class="text" data-route="'+routeIndex+'">← 상황별 안내로 돌아가기</button>'}<h3>${title}</h3><p>${lead}</p><ol>${steps.map(t=>`<li>${t}</li>`).join('')}</ol>
 <div class="insight"><b>생활 속 예시</b><br>${example}</div>
 <div class="article-actions">${i===2?'<button data-act="care" class="outline">돌봄 분담표 작성</button>':''}<a href="#support" data-need="${i}" class="outline">${a.name} 상담처 찾기 ${icon('right')}</a></div><h4>더 알아보기</h4>${refs.map(k=>`<a class="source" href="${sources[k][1]}" target="_blank" rel="noopener noreferrer">${sources[k][0]}${icon('external')}</a>`).join('')}
 <div class="modal-foot"><button data-guide="${i},${1-j}" class="text">같은 주제의 다른 글 ${icon('right')}</button><button data-act="goBudget" class="outline">생활비 비교</button></div></article>`);
}
$('#search').oninput=articles;
function printPlan(){
 const p=state.plan,age=selection,r=p&&calculate(p,age);
 $('#paper').innerHTML=`<h1>KeepMoney · 50+ 생애 설계</h1><p>${dates()[0][0]} · ${state.answers?'내 응답 기준':'일반 실천 목록 · 진단 전'}</p>
 ${p?`<p>순자산 ${won(r.net)} · ${age}세 월소득 ${won(r.income)} / 지출 ${won(r.costs)} / ${balanceText(r.left)}</p>`:''}
 ${periods.map((t,k)=>`<h2>${t} · ${dates()[k][1]}</h2>${order().map(i=>`<div>${isDone(k,i)?'☑':'□'} ${areas[i].name}　${taskFor(i,k)}</div>`).join('')}`).join('')}
 <p>본인 입력에 따른 생활 계획 참고용입니다. 개인 정보가 있는 출력물은 안전하게 보관하세요.</p>`;
 window.print();
}
window.addEventListener('afterprint',()=>$('#paper').replaceChildren());
function fontSize(){
 document.documentElement.classList.toggle('large',state.large);
 $('#font').setAttribute('aria-pressed',state.large);
 $('#font').lastElementChild.textContent=state.large?'기본 크기':'글자 크게';
 $('#font b span').textContent=state.large?'−':'+';
 $('#font').setAttribute('aria-label',$('#font').lastElementChild.textContent);
}
const menu=$('.menu-toggle');
function toggle(open){menu.setAttribute('aria-expanded',open);}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus();}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false);});
$('#font').onclick=()=>{state.large=!state.large;fontSize();save();};
function jump(id){visitView(id);}
function refresh(){fontSize();summary();taskList();renderPlan();articles();homeLinks();chooseNeeds();save();}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(!menu.contains(e.target))toggle(false);
 if(!el)return;
 const d=el.dataset;
 if(d.act)e.preventDefault();
 if(d.route!==undefined)situation(+d.route);
 if(d.guide)guide(...d.guide.split(',').map(Number));
 if(d.period!==undefined){period=+d.period;expanded=false;taskList();$('[data-period="'+period+'"]').focus({preventScroll:true});}
 if(d.filter!==undefined){filter=+d.filter;articles();$('[data-filter="'+filter+'"]').focus({preventScroll:true});}
 if(d.age)showAge(+d.age);
 switch(d.act){
  case 'quiz': if(el.closest('#nav')&&menu.offsetWidth)menu.focus();startQuiz();break;
  case 'back':if(step===0)modal.close();else{step--;quiz();}break;
  case 'next':next();break;
  case 'report':report();break;
  case 'close':modal.close();break;
  case 'goTasks':jump('#tasks');break;
  case 'goBudget':jump('#budget');break;
  case 'edit':editor();break;
  case 'compare':compare();break;
  case 'print':printPlan();break;
  case 'privacy':privacy();break;
  case 'apply':
   if($('#keep').checked)remember=true;
   else if(!clearSaved())return;
   save();modal.close();break;
  case 'erase':openModal('전체 기록을 삭제할까요?','<p>이 브라우저에 남긴 답변, 입력 금액, 돌봄 분담표와 실천 기록을 모두 지웁니다. 되돌릴 수 없습니다.</p><div class="modal-foot"><button class="outline" data-act="close">취소</button><button class="primary" data-act="confirm">삭제하기</button></div>');break;
  case 'confirm':
   if(!clearSaved())return;
   state=fresh();selection=null;draft=null;period=0;expanded=false;filter=-1;$('#search').value='';
   modal.close();$('#dialogBody').replaceChildren();$('#paper').replaceChildren();refresh();visitView('#top');notify('기록을 삭제했습니다.');break;
  case 'clear':filter=-1;$('#search').value='';articles();break;
 }
});
modal.addEventListener('close',()=>{if(!modal.open){routeIndex=null;$('#dialogBody').replaceChildren();}});
refresh();bindNavigation();
