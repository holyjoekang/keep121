'use strict';
const pensions = ['국민·직역연금','퇴직연금','개인연금','배우자 연금','주택연금 등'];
const fields = [
 ['기준 나이와 소득','모든 나이는 본인의 만 나이입니다. 이미 퇴직했다면 현재 나이를 퇴직 시점에 넣으세요.',[
 ['age','현재 나이','세',18,100],['retire','퇴직 시점','세',18,100],['salary','현재 가구 월소득 합계','만 원'],['other','퇴직 후 기타 월소득','만 원']]],
 ['지금 보유한 자산과 부채','연금으로 받을 적립금은 제외하세요. 바로 쓸 돈은 금융자산에 포함된 금액입니다.',[
 ['financial','금융자산','만 원'],['liquid','그중 바로 쓸 돈','만 원'],['property','집·보증금 등 기타 자산','만 원'],['debt','남은 부채','만 원']]],
 ['퇴직 후 한 달 지출','모든 항목은 같은 가구 기준으로 적습니다. 한 비용은 한 번만 포함하세요.',[
 ['living','식비·교통 등 생활비','만 원'],['housing','월세·관리비','만 원'],['repay','대출 원리금','만 원'],['health','의료·보험','만 원'],['family','가족 지원·돌봄','만 원'],['fun','여가·배움 등','만 원']]],
 ['퇴직 후 일과 돌봄','기타 월소득과 연금에 포함하지 않은 일만 적습니다. 주당 일할 수 있는 시간 안에서만 일 소득을 더합니다.',[
 ['hours','일·돌봄에 쓸 시간','시간/주',0,168],['care','그중 돌봄 시간','시간/주',0,168],['job','희망 근무 시간','시간/주',0,168],['wage','시간당 순수입','원',0,10000000],['stop','일을 마칠 나이 (미포함)','세',0,110]]]
];
const samplePlan = {
 age:55,retire:60,salary:480,other:30,financial:18000,liquid:8000,property:52000,debt:9000,
 living:145,housing:35,repay:25,health:35,family:40,fun:20,hours:24,care:6,job:12,wage:20000,stop:65,
 p0:145,s0:65,e0:0,p1:65,s1:60,e1:80,p2:40,s2:60,e2:75,p3:20,s3:66,e3:0,p4:0,s4:0,e4:0
};
const changes = [
 ['기본 계획',0,0,0],['돌봄 증가',10,40,0],['일 확대',0,0,6],['의료비 증가',0,20,0]
];
function calculate(p,age,extraCare=0,extraCost=0,extraWork=0) {
 const streams=pensions.map((_,i)=> age>=p['s'+i] && (!p['e'+i] || age<p['e'+i]) ? p['p'+i] : 0);
 const pension=streams.reduce((s,n)=>s+n,0);
 const capacity=Math.max(0,p.hours-p.care-extraCare);
 const hours=age<p.stop ? Math.min(capacity,Math.max(0,p.job+extraWork)) : 0;
 const pay=Math.round(hours*p.wage*52/12/10000);
 const income=pension+p.other+pay;
 const costs=p.living+p.housing+p.repay+p.health+p.family+p.fun+extraCost;
 return {net:p.property+p.financial-p.debt,streams,pension,hours,pay,income,costs,left:income-costs};
}
function bridge(p) {
 const age=p.s0;
 if(!p.p0 || !age) return null;
 let sum=0;
 for(let i=p.retire;i<age;i++) sum+=12*Math.max(0,-calculate(p,i).left);
 return {years:Math.max(0,age-p.retire),sum};
}
function errorIn(p,editing=false) {
 for(const entry of fields) for(const [key,label,,min=0,max=99999999] of entry[2]) {
  if(!Number.isInteger(p[key])||p[key]<min||p[key]>max) return [key,label+' 입력 범위를 확인하세요.'];
 }
 if(p.age>p.retire)return ['retire','퇴직 시점은 현재 나이 이상으로 입력하세요.'];
 if(p.liquid>p.financial)return ['liquid','바로 쓸 돈은 금융자산보다 클 수 없습니다.'];
 if(p.care>p.hours)return ['care','돌봄 시간은 일과 돌봄에 쓸 시간 안에서 정하세요.'];
 if(editing&&p.job&&!p.hours)return ['hours','일과 돌봄에 쓸 수 있는 주당 시간을 입력하세요.'];
 if(editing&&p.job&&!p.wage)return ['wage','일 소득을 계산하려면 시간당 순수입을 입력하세요.'];
 if(editing&&p.wage&&!p.job)return ['job','일 소득을 계산하려면 주당 희망 근무 시간을 입력하세요.'];
 if(p.job && p.wage && p.stop<=p.retire)return ['stop','일을 마칠 나이는 퇴직 시점보다 뒤여야 합니다.'];
 for(const [i,name] of pensions.entries()){
  for(const prefix of ['p','s','e']) {
   const n=p[prefix+i];
   if(!Number.isInteger(n)||n<0||n>(prefix==='p'?99999999:110))return [prefix+i,name+' 입력 범위를 확인하세요.'];
  }
  if(editing&&!p['p'+i]&&(p['s'+i]||p['e'+i]))return ['p'+i,name+' 월액을 입력하거나 받는 기간을 지워 주세요.'];
  if(p['p'+i] && !p['s'+i])return ['s'+i,name+' 시작 나이를 입력하세요.'];
  if(p['e'+i] && p['s'+i]>=p['e'+i])return ['e'+i,name+' 종료 나이는 시작 후 처음 받지 않는 나이입니다.'];
 }
}
const fmt=n=>n.toLocaleString('ko-KR');
const won=n=>Math.abs(n)<10000?fmt(n)+'만 원':(n<0?'−':'')+fmt(Math.floor(Math.abs(n)/10000))+'억'+(n%10000?' '+fmt(Math.abs(n)%10000)+'만':'')+' 원';
const balanceText=n=>n===0?'수지 균형':won(Math.abs(n))+(n<0?' 부족':' 여유');
const sign=n=>(n>0?'+':'')+fmt(n);
function numberInput(key,label,unit,min=0,max=99999999,value) {
 return `<label class="field">${label}<span><input autocomplete="off" inputmode="numeric" type="number" min="${min}" max="${max}" step="1" name="${key}" ${min?'required':''} value="${value||''}" placeholder="${min?'필수':'0'}"> ${unit}</span></label>`;
}
// Amounts in the calculation remain integer ten-thousand won. Preserve the
// original input and period for editing instead of converting a second time.
const costs=fields[2][2];
const cycles={month:12,week:52,quarter:4,year:1};
const monthly=(amount,unit)=>Math.round(amount*cycles[unit]/12);
function validBilling(b,p){
 return b&&p&&costs.every(([k])=>{
  const pair=b[k];
  return Array.isArray(pair)&&Number.isInteger(pair[0])&&pair[0]>=0&&pair[0]<=99999999&&
   ['month','week','quarter','year'].includes(pair[1])&&monthly(pair[0],pair[1])===p[k];
 });
}
function editor(useSample=false){
 const p=useSample?samplePlan:(state.plan||{});
 const billing=(!useSample&&validBilling(state.billing,p))?state.billing:{};
 function item(key,label,unit,min,max){return numberInput(key,label,unit,min,max,p[key]);}
 const expense=costs.map(([k,l])=>{
  const [value,cycle]=billing[k]||[p[k],'month'];
  return `<div class="expense">${numberInput(k,l,'만 원',0,99999999,value)}
  <label><span class="sr">${l} </span>주기<select data-cycle="${k}">${[['month','매월'],['week','매주'],['quarter','3개월마다'],['year','매년']].map(([unit,name])=>`<option value="${unit}" ${unit===cycle?'selected':''}>${name}</option>`).join('')}</select></label>
  <output data-value="${k}"></output></div>`;
 }).join('');
 function group(index){
  const [name,desc,items]=fields[index];
  return `<details><summary>${name}</summary><p>${desc}</p><div class="inputs">${items.map(a=>item(...a)).join('')}</div></details>`;
 }
 openModal('내 생활비 계산',`<form id="finance" novalidate autocomplete="off">
 <p>현재 나이와 퇴직 나이, 지출 한 가지부터 입력하세요. 가능한 범위에서 소득을 추가하세요. 빈칸은 0으로 계산합니다.</p>
 ${!state.plan?`<button type="button" data-act="fill" class="text">${useSample?'예시 지우기':'예시 금액 채우기'}</button>`:''}
 <fieldset><legend>1. 퇴직 시점과 소득</legend>
 <p>이미 퇴직했다면 두 칸에 현재 만 나이를 넣으세요. 소득은 한 가구의 세후 금액입니다.</p>
 <div class="inputs">${fields[0][2].map(a=>item(...a)).join('')}</div></fieldset>
 <fieldset><legend>2. 퇴직 후 지출</legend>
 <p>‘매년’처럼 내는 주기를 고르면 월평균으로 바꿔 드립니다. 항목별로 만 원 단위에서 반올림합니다.</p>
 ${expense}<div class="monthly-total" role="status"></div></fieldset>
 <fieldset><legend>3. 연금과 추가 정보 <small>선택</small></legend>
 <details ${useSample||p.p0?'open':''}><summary>연금별 월액과 받는 기간</summary><p>나이는 본인의 만 나이로 환산하세요. 종료는 처음 받지 않는 나이입니다. 종료가 비어 있으면 계속 받는 것으로 계산합니다.</p>
 ${pensions.map((name,i)=>`<div class="pension"><b>${name}</b>${item('p'+i,'월액','만 원')}${item('s'+i,'시작','세',0,110)}${item('e'+i,'종료','세',0,110)}</div>`).join('')}</details>
 ${group(1)}${group(3)}</fieldset>
 <p id="invalid" role="alert"></p>
 <div class="modal-foot"><button type="button" class="outline" data-act="close">취소</button><button type="submit" class="primary">계산 결과 보기</button></div></form>`,true);
 const form=$('#finance');
 form.querySelector('[data-act=fill]')?.addEventListener('click',()=>editor(!useSample));
 function readExpenses(){
  const originals={};let total=0;
  for(const [key] of costs){
   const value=Number(form.elements[key].value),freq=form.querySelector('[data-cycle="'+key+'"]').value;
   const amount=monthly(value,freq);
   originals[key]=[value,freq];
   form.querySelector('[data-value="'+key+'"]').textContent='월 '+won(amount);
   total+=amount;
  }
  form.querySelector('.monthly-total').textContent='한 달 평균 지출 '+won(total);
  return originals;
 }
 readExpenses();form.oninput=()=>{readExpenses();$('#invalid').textContent='';form.querySelectorAll('input').forEach(el=>el.setCustomValidity(''));};
 form.onsubmit=e=>{
  e.preventDefault();
  const saved=readExpenses();
  const p=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]));
  for(const [k] of costs)p[k]=monthly(...saved[k]);
  const rawInvalid=[...form.querySelectorAll('input')].find(el=>!el.validity.valid);
  const invalid=rawInvalid?[rawInvalid.name,'입력 범위 안에서 정수로 적어 주세요.']:errorIn(p,true)||(!calculate(p,p.retire).costs?['living','월평균 지출을 한 가지 이상 입력하세요.']:null);
  if(invalid){
   const [key,msg]=invalid, input=form.elements[key];
   const box=input.closest('details');if(box)box.open=true;
   $('#invalid').textContent=msg;input.setCustomValidity(msg);input.focus();input.scrollIntoView({block:'center'});input.reportValidity();return;
  }
  state.plan=p;state.billing=saved;save();selection=null;renderPlan();taskList();summary();homeLinks();
  visitView('#budget');notify('입력한 내용으로 계산했습니다.');
 };
}
function timeline(p,ages){
 const items=ages.filter(age=>age===p.retire||age===p.stop||pensions.some((_,i)=>p['p'+i]&&[p['s'+i],p['e'+i]].includes(age)));
 return `<section class="timeline"><h2>나이에 따라 달라지는 생활비</h2>
 <p class="minor">금액은 한 달 기준입니다. 나이를 누르면 아래에서 소득 내역을 볼 수 있습니다.</p>
 <div class="events">${items.map(age=>{
  const changes=[];
  if(age===p.retire)changes.push('퇴직');
  pensions.forEach((name,i)=>{
   if(!p['p'+i])return;
   if(age===p['s'+i])changes.push(name+' 시작');
   if(age===p['e'+i])changes.push(name+' 종료');
  });
  if(p.stop===age&&p.wage&&p.job)changes.push('추가 근무 종료');
  const r=calculate(p,age);
  return `<button data-event="${age}"><span>${age}세</span><span>${changes.join(' · ')||'소득 확인'}<small>월소득 ${won(r.income)}</small></span><b class="${r.left<0?'neg':'pos'}">${balanceText(r.left)}</b>${icon('right')}</button>`;
 }).join('')}</div></section>`;
}
function transition(p){
 if(!p.p0||p.s0<=p.retire)return '';
 const before=calculate(p,p.s0-1),after=calculate(p,p.s0);
 const diff=after.left-before.left;
 return `<section class="transit"><h2>국민·직역연금 수령 전후</h2>
 <div class="two-up">${[[p.s0-1,before,'받기 전'],[p.s0,after,'받기 시작']].map(([age,r,label])=>`<div><b>${age}세 · ${label}</b><span>소득 ${won(r.income)}<br>지출 ${won(r.costs)}</span><strong class="${r.left<0?'neg':'pos'}">월 ${balanceText(r.left)}</strong></div>`).join('')}</div>
 <p>${diff===0?'두 시점의 월 잔액이 같습니다.':`연금을 받기 시작할 때 월 잔액이 ${won(Math.abs(diff))} ${diff>0?'늘어납니다':'줄어듭니다'}.`} 다른 연금과 일 소득 변화도 포함했습니다.</p></section>`;
}
let selection=null;
function renderPlan(){
 const p=state.plan||samplePlan;
 const age=selection??p.retire;
 const b=bridge(p);
 $('#demo').textContent=state.plan?'직접 입력':'가상 가구 예시';
 $('#edit').innerHTML=icon('edit')+(state.plan?'금액 수정':'내 금액 입력');
 const steps=new Set([p.retire,Math.max(p.retire,65),Math.max(p.retire,75),Math.max(p.retire,85),p.wage&&p.job?p.stop:0]);
 pensions.forEach((_,i)=>{if(p['p'+i]){steps.add(p['s'+i]);steps.add(p['e'+i]);}});
 const ages=[...steps].filter(x=>x>=p.retire&&x<=110).sort((a,b)=>a-b);
 $('#numbers').innerHTML=`<div class="card finance">
 ${state.plan?'':'<div class="example-note">55세 가구의 예시입니다. 내 금액을 입력하면 결과가 바뀝니다.</div>'}
 <div class="row"><b>${p.age}세 현재 · 가구 순자산</b><strong>${won(calculate(p,age).net)}</strong></div>
 <div class="amounts">금융자산 ${won(p.financial)} ＋ 기타 자산 ${won(p.property)} − 부채 ${won(p.debt)}<br>현재 월소득 ${won(p.salary)} · 바로 쓸 돈 ${won(p.liquid)}</div>
 ${transition(p)}${timeline(p,ages)}
 <div class="agebar" id="breakdown" tabindex="-1"><b>나이별 소득 내역</b><div class="filters" role="group" aria-label="비교할 나이">${ages.map(x=>`<button data-age="${x}" aria-pressed="${age===x}">${x}세${x===p.retire?' 퇴직':''}</button>`).join('')}</div></div>
 <div id="figures" aria-live="polite"></div>
 <div class="insight">${!b?'국민·직역연금 월액과 시작 나이를 입력하면 퇴직 후 첫 수령 전까지 부족한 금액을 계산합니다.':!b.years?'퇴직 시점과 국민·직역연금 시작 사이에 공백이 없습니다. 월 잔액은 위에서 따로 확인하세요.':`국민·직역연금이 시작되기 전 <b>${b.years}년</b> 동안 부족한 생활비는 총 <b>${won(b.sum)}</b>입니다. 지금 바로 쓸 돈과 비교하면 <b>${balanceText(p.liquid-b.sum)}</b>입니다.`}</div>
 <div class="row wrapline"><button class="primary" data-act="compare">일·돌봄 변화 비교 ${icon('arrow')}</button><button class="text" data-guide="0,0">연금 확인하는 법 ${icon('right')}</button></div>
 <details><summary>계산 방법과 한계</summary><p>월소득은 해당 나이에 받는 연금, 퇴직 후 기타 소득, 일 소득을 더합니다. 일 소득은 돌봄을 제외한 가용 시간과 희망 근무 시간 중 작은 값에 시급을 곱하고 52주 ÷ 12개월로 환산해 만 원 단위로 반올림합니다. 계산에 쓴 종료 나이부터는 해당 수입을 빼며, 추가 일은 입력한 근무 종료 전까지만 반영합니다.</p><p>공백기에는 각 나이를 12개월로 보고 그해의 월 부족액만 합합니다. 여유분의 이월, 퇴직 전 추가 저축, 물가·수익률·세금 변동은 반영하지 않습니다. 지출·대출 상환액과 연금 월액은 일정하다고 가정합니다. 입력한 금액은 지급 보장액이 아닙니다. 값이 빠지면 결과가 달라집니다.</p></details></div>`;
 showAge(age);
 document.querySelectorAll('[data-event]').forEach(btn=>btn.onclick=()=>{
  showAge(+btn.dataset.event);$('#breakdown').focus({preventScroll:true});$('#breakdown').scrollIntoView();
 });
}
function showAge(age){
 selection=age;
 const p=state.plan||samplePlan, r=calculate(p,age);
 document.querySelectorAll('[data-event]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.event===age));
 document.querySelectorAll('[data-age]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.age===age));
 $('#figures').innerHTML=`<div class="metrics"><div>${age}세 월소득<strong>${won(r.income)}</strong></div><div>월 지출<strong>${won(r.costs)}</strong></div><div>월 잔액<strong class="${r.left<0?'neg':'pos'}">${balanceText(r.left)}</strong></div></div>
 <div class="streams">${pensions.concat(['일 소득','기타 소득']).map((name,i)=>`<div>${name}<b>${won([...r.streams,r.pay,p.other][i])}</b></div>`).join('')}</div>`;
}
function compare(){
 const age=selection,p=state.plan||samplePlan,r=calculate(p,age);
 openModal('일과 돌봄이 달라진다면',`<p>${state.plan?'입력한 계획':'예시 가구'} · ${age}세 기준입니다. 일과 돌봄에 쓸 수 있는 시간은 주 ${p.hours}시간, 시간당 순수입은 ${fmt(p.wage)}원입니다.</p>
 <div class="filters">${changes.map(([title],i)=>`<button data-scenario="${i}" aria-pressed="${i===1}">${title}</button>`).join('')}</div>
 ${state.care?'<button class="text" id="fromCare">분담표에서 내 돌봄 시간 가져오기</button>':''}<div class="sliders">${[['돌봄 시간',168,'시간/주'],['희망 근무',168,'시간/주'],['추가 지출',300,'만 원/월']].map(([label,max,unit],i)=>`<label>${label} <b></b> ${unit}<input type="range" min="0" max="${max}" step="1" id="slider${i}"></label>`).join('')}</div>
 <div id="diff" aria-live="polite"></div>
 <p>슬라이더는 비교용입니다. 이 창을 닫으면 원래 계획으로 돌아갑니다.</p>
 <button class="text" data-guide="2,0">돌봄 분담 가이드 보기 ${icon('right')}</button>`);
 const sliders=[...document.querySelectorAll('.sliders input')];
 function update(active){
  const [c,w,cost]=sliders.map(s=>{s.previousElementSibling.textContent=s.value;return +s.value;});
  document.querySelectorAll('[data-scenario]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.scenario===active));
  const a=calculate(p,age,c-p.care,cost,w-p.job);
  $('#diff').innerHTML=`<div class="insight">주 근무 ${r.hours}시간 → ${a.hours}시간<br>월 일 소득 ${won(r.pay)} → ${won(a.pay)}<br>월 잔액 ${balanceText(r.left)} → <b>${balanceText(a.left)}</b><br>기존 대비 월 ${sign(a.left-r.left)}만 원</div>
  <p>${c>p.hours?`돌봄에 주 ${c-p.hours}시간이 더 필요합니다. 가족과 분담하거나 외부 도움을 받을 수 있는지 확인하세요. `:''}${age>=p.stop?'선택한 나이는 근무 기간 밖이라 일 소득이 없습니다.':w>a.hours?'돌봄을 제외한 시간까지만 일 소득에 반영했습니다.':'희망 근무 시간을 모두 반영했습니다.'}</p>`;
 }
 function set(i){const [,care,cost,work]=changes[i];sliders.forEach((s,j)=>s.value=[p.care+care,p.job+work,cost][j]);update(i);}
 sliders.forEach(s=>s.oninput=()=>update(-1));
 document.querySelectorAll('[data-scenario]').forEach(b=>b.onclick=()=>set(+b.dataset.scenario));
 if(state.care)$('#fromCare').onclick=()=>{set(0);sliders[0].value=state.care.filter(a=>a[0]===1).reduce((sum,a)=>sum+a[1],0);update(-1);};
 set(1);
}
if(typeof module!=='undefined')module.exports={calculate,bridge,errorIn,samplePlan,monthly,validBilling};
