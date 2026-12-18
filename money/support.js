'use strict';
// Korean public contact routes. No matching or form submission happens off-device.
const offices=[
 {areas:[0],title:'국민연금공단',desc:'예상 연금과 노후 준비',tel:'1355',ask:'제가 받을 수 있는 연금은 언제부터 얼마인가요? 가까운 노후준비 상담 창구도 알려주세요.',url:'https://csa.nps.or.kr/',link:'내연금 알아보기'},
 {areas:[1],title:'국민건강보험공단',desc:'건강검진과 건강보험',tel:'1577-1000',ask:'올해 검진 대상인지, 가까운 검진 기관을 어디서 찾을 수 있는지 궁금합니다.',url:'https://www.nhis.or.kr/nhis/index.do',link:'건강보험공단 안내'},
 {areas:[2,5],title:'보건복지상담센터',desc:'가족 돌봄과 지역 복지',tel:'129',ask:'혼자 지내는 가족의 일상생활을 도와줄 서비스와 지역 상담 창구를 알려주세요.',url:'https://www.129.go.kr/counsel/counsel01.do',link:'전화 상담 안내'},
 {areas:[3],title:'고용노동부',desc:'중장년 일자리와 경력 설계',tel:'1350',ask:'중장년내일센터에서 재취업 상담과 교육을 받으려면 어디에 신청하나요?',url:'https://www.work24.go.kr/wk/u/a/1000/seniorCenterSvcInfo.do',link:'고용24 중장년내일센터'},
 {areas:[4],title:'LH 마이홈',desc:'집과 주거비 상담',tel:'1600-1004',ask:'현재 거주 지역에서 이용할 수 있는 주거복지 상담이나 공공임대 정보를 알고 싶습니다.',url:'https://www.myhome.go.kr/hws/portal/cont/selectSupInfoView.do',link:'마이홈 안내'},
 {areas:[5,6],title:'국민연금공단 노후준비지원센터',desc:'관계와 여가 활동',tel:'1355',ask:'가까운 곳에서 대인관계나 여가에 관한 노후준비 상담을 받을 수 있나요?',url:'https://csa.nps.or.kr/ohkb/gdnc/UHKB0301M0.do',link:'상담 분야 확인'}
];
const selectedNeeds=new Set();
function chooseNeeds(ids=[]){
 selectedNeeds.clear();
 ids.forEach(i=>selectedNeeds.add(i));
 renderHelp();
}
function renderHelp(){
 const chosen=offices.filter(o=>!selectedNeeds.size||o.areas.some(i=>selectedNeeds.has(i)));
 $('#needs').innerHTML=['전체',...areas.map(a=>a.name)].map((name,j)=>`<button data-select="${j-1}" aria-pressed="${j?selectedNeeds.has(j-1):!selectedNeeds.size}">${name}</button>`).join('');
 $('#matches').textContent='상담 안내 '+chosen.length+'건';
 $('#personalHelp').textContent=state.answers?'내 진단으로 찾기':'진단하고 찾기';
 $('#offices').innerHTML=chosen.map(o=>`<article class="card office">
 <div>${tag(areas[o.areas.find(i=>selectedNeeds.has(i))??o.areas[0]])}<h2>${o.desc}</h2><strong>${o.title}</strong></div>
 <p>“${o.ask}”</p><div class="contact"><a class="call" href="tel:${o.tel.replaceAll('-','')}" aria-label="${o.title} ${o.tel} 전화">${icon('phone')} ${o.tel}</a>
 <a class="text" href="${o.url}" target="_blank" rel="noopener noreferrer">${o.link} ${icon('external')}<span class="sr"> 새 창</span></a></div></article>`).join('');
}
const roleNames=['상의 중','나','다른 가족','이웃·지인','돌봄 서비스'];
const careTasks=['병원 동행','식사·장보기','집안일','안부 확인','서류·행정'];
const blankCare=()=>careTasks.map(()=>[0,0]);
function validCare(data){
 return Array.isArray(data)&&data.length===careTasks.length&&data.every(pair=>Array.isArray(pair)&&pair.length===2&&Number.isInteger(pair[0])&&roleNames[pair[0]]&&Number.isInteger(pair[1])&&pair[1]>=0&&pair[1]<=168);
}
function careTotal(data){
 const sum=role=>data.reduce((n,[who,h])=>n+((role===undefined||who===role)?h:0),0);
 return `주 ${sum()}시간 중 내가 ${sum(1)}시간, 함께 정할 시간이 ${sum(0)}시간입니다.`;
}
function familyPlan(){
 const data=state.care||blankCare();
 openModal('우리 가족 돌봄 분담표',`<p>도움이 필요한 분의 뜻을 먼저 들어 보세요. 한 주 동안 맡을 일과 시간을 정합니다. 이름과 건강 정보는 입력하지 마세요.</p>
 <form id="familyPlan"><div class="care-table">
 ${careTasks.map((name,i)=>`<div class="care-row"><b>${name}</b><select aria-label="${name} 담당">${roleNames.map((role,r)=>`<option value="${r}" ${data[i][0]===r?'selected':''}>${role}</option>`).join('')}</select><label><input aria-label="${name} 주당 시간" inputmode="numeric" type="number" min="0" max="168" step="1" value="${data[i][1]||''}" placeholder="0"> 시간</label></div>`).join('')}</div>
 <div class="insight" id="careTotal" aria-live="polite"></div><p class="minor">분담표는 생활비 계산과 별도로 관리합니다. ${remember?'기기에 저장하도록 설정되어 있습니다.':'새로고침하면 기록이 사라집니다.'}</p>
 <div class="modal-foot"><button type="button" class="outline" id="printCare">${icon('print')} 인쇄</button><button class="primary" type="submit">분담표 반영</button></div></form>`,true);
 const form=$('#familyPlan');
 const values=()=>[...form.querySelectorAll('.care-row')].map(row=>[+row.querySelector('select').value,+row.querySelector('input').value]);
 function recalc(){
  const data=values();
  const hours=data.filter(x=>x[0]===1).reduce((s,v)=>s+v[1],0);
  $('#careTotal').textContent=!validCare(data)?'시간은 0부터 168까지 정수로 입력하세요.':hours>168?'내가 맡은 시간은 한 주 168시간을 넘을 수 없습니다.':careTotal(data);
  return validCare(data)&&hours<=168;
 }
 form.oninput=recalc;recalc();
 $('#printCare').onclick=()=>{
  if(!form.reportValidity()||!recalc())return;
  const rows=values();
  $('#paper').innerHTML=`<h1>우리 가족 돌봄 분담표</h1><p>${dates()[0][0]} · ${careTotal(rows)}</p>
   ${careTasks.map((name,i)=>`<h2>${name} · ${roleNames[rows[i][0]]} · 주 ${rows[i][1]}시간</h2><p>대신 맡을 사람 _____________________　요일 __________</p>`).join('')}
   <h2>다음에 함께 확인할 날 _____________________</h2><p>가족이 원하는 도움과 돌보는 사람의 휴식 시간을 함께 확인하세요.</p>`;
  window.print();
 };
 form.onsubmit=e=>{
  e.preventDefault();if(!recalc())return;
  state.care=values();save();homeLinks();modal.close();notify('돌봄 분담표를 반영했습니다.');
 };
}
const tiles=[
 ['tasks','나의 할 일','오늘부터 올해까지','#1a7865','#def3e9','<rect x="8" y="11" width="33" height="31" rx="6" fill="white"/><path d="M8 21h33M17 7v8M32 7v8"/><path d="m17 30 5 5 10-10" stroke-width="3.5"/>'],
 ['budget','생활비·연금','퇴직 후 한 달 계산','#3265a1','#e8f0ff','<path d="M8 20 33 7l5 10v19H9Z" fill="#bad3f7"/><rect x="6" y="16" width="35" height="26" rx="5" fill="white"/><path d="M42 25h-9a5 5 0 0 0 0 10h9Z" fill="#c3def9"/><path d="M33 30h1"/>'],
 ['guide','생활 가이드','상황별 도움말','#9a5824','#fff0d9','<path d="M24 15Q16 8 5 11v26q9-3 19 4 9-7 19-4V11q-10-3-19 4Z" fill="white"/><path d="M24 15v26m-13-22 7 2m-7 5 7 2m12-7 7-2m-7 9 7-2"/>'],
 ['support','상담처 찾기','전화·공식 사이트','#755093','#f1e9fb','<path d="M9 25a15 15 0 0 1 30 0M39 29q2 13-14 13"/><rect fill="white" x="6" y="22" width="9" height="14" rx="4"/><rect fill="white" x="33" y="22" width="9" height="14" rx="4"/><path d="M22 42h5" stroke-width="5"/>']
];
function homeLinks(){
 $('#shortcuts').innerHTML=tiles.map(([id,name,lead,color,bg,art])=>`<a href="#${id}" style="--tone:${color};--wash:${bg}"><span class="tile-icon"><svg aria-hidden="true" viewBox="0 0 48 48" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round" fill="none">${art}</svg></span><span><b>${name}</b><span>${lead}</span></span>${icon('right')}</a>`).join('');
 $('#homeExtras').innerHTML=`<h2>가족과 함께 살펴보세요</h2><div class="two-up">
 <button class="card feature" data-act="care">${tag(areas[2])}<b>우리 가족 돌봄 분담표 ${icon('right')}</b><span>${state.care?careTotal(state.care):'병원 동행과 장보기, 누가 몇 시간씩 맡을까요?'}</span></button>
 <a href="#budget" class="card feature">${tag(areas[0])}<b>퇴직 후 생활비 ${icon('right')}</b><span>${state.plan?state.plan.retire+'세 기준 매월 '+balanceText(calculate(state.plan,state.plan.retire).left):'연금을 받기 전과 후의 월 생활비를 비교해 보세요.'}</span></a></div>`;
}
function renderView(focus=false){
 const hash=location.hash.slice(1);
 const id=({situations:'guide',guide:'guide',support:'support',budget:'budget',faq:'faq'})[hash];
 const screen=typeof id==='string'?id:null;
 $('#homeView').hidden=!!screen;
 $('#viewTop').hidden=!screen;
 document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==screen);
 const current=screen||(hash==='tasks'?'tasks':'top');
 const target=screen?$('#'+screen):$('#main');
 const label=screen?target.querySelector('h1').firstChild.textContent.trim():'50+ 생애 설계';
 $('#currentTitle').textContent=label;
 document.title='KeepMoney | '+label;
 document.querySelectorAll('#nav a,.dock a').forEach(a=>a.hash==='#'+current?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const spot=['tasks','balance','situations'].includes(hash)?$('#'+hash):target;
 if(focus){spot.setAttribute('tabindex','-1');spot.focus({preventScroll:true});}
 if(spot===target)window.scrollTo(0,0);else spot.scrollIntoView({block:'start'});
}
function visitView(to){
 if(modal.open)modal.close();
 toggle(false);
 if(location.hash!==to)history.pushState(null,'',to);
 renderView(true);
}
function bindNavigation(){
 window.addEventListener('hashchange',()=>{if(modal.open)modal.close();renderView(true);});
 document.addEventListener('click',e=>{
  const btn=e.target.closest('a,button');if(!btn)return;
  if(btn.classList.contains('skip')){
   e.preventDefault();toggle(false);
   const target=document.querySelector('.view:not([hidden])')||$('#main');
   target.setAttribute('tabindex','-1');target.focus();window.scrollTo(0,0);return;
  }
  const d=btn.dataset;
  if(d.select!==undefined){
   const i=+d.select;if(i===-1)selectedNeeds.clear();else if(selectedNeeds.has(i))selectedNeeds.delete(i);else selectedNeeds.add(i);
   renderHelp();$('[data-select="'+i+'"]').focus({preventScroll:true});
  }
  if(d.act==='care')familyPlan();
  if(d.topic!==undefined){filter=+d.topic;$('#search').value='';articles();}
  if(d.need!==undefined)chooseNeeds([+d.need]);
  if(d.act==='personalContacts'){chooseNeeds(order().slice(0,2));visitView('#support');}
  if(btn.matches('a[href^="#"]')&&!d.act&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault();visitView(btn.hash);
  }
 });
 $('#personalHelp').onclick=()=>{if(state.answers)chooseNeeds(order().slice(0,2));else startQuiz();};
 renderView();
}
