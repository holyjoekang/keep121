'use strict';
const el=id=>document.getElementById(id);
const short=d=>d.slice(5).replace('-','.');
const won=x=>x==null?'—':x.toLocaleString('ko-KR')+'원';
const pct=(x,unit='%')=>x==null?'미도래':(x>0?'+':'')+x.toFixed(2)+unit;
const color=x=>x>0?'up':x<0?'down':'';
const number=(x,u)=>`<b class="${color(x)}">${pct(x,u)}</b>`;
function setFont(big){
 document.documentElement.classList.toggle('big',big);
 el('font').setAttribute('aria-pressed',big);
 el('font').querySelector('span').textContent=big?'기본 글자':'글자 크게';
 el('font').querySelector('b').textContent=big?'가⁻':'가⁺'
}
try{setFont(localStorage.getItem('keepstock.large')==='true')}catch{}
el('font').onclick=()=>{
 const big=!document.documentElement.classList.contains('big');
 setFont(big);
 try{localStorage.setItem('keepstock.large',JSON.stringify(big))}catch{}
};

function downloadTable(rows,filename){
 const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
 link.download='KeepStock-'+el('cohort').value+'-'+filename+'.csv';link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),5000)
};

const modal=el('company');
let term=4,sort='rate',equal=false,results=[];
const desc=periods;
const fmt=x=>x.toFixed(1)+'%';
const showRate=x=>Math.abs(x)<.005&&x!==0?`<b class="${color(x)}">${x>0?'+':''}${x.toFixed(3)}%</b>`:number(x);
const dateLabel=d=>d?d.slice(2).replaceAll('-','.'): '—';
const buttons=id=>Array.from(el(id).querySelectorAll('button'));
const status=x=>x.status==='미도래'?'대기 중':'가격 없음';
function overview(s,total){
 if(!s.n){
  const first=results.flatMap(r=>r.list.map(t=>t.exits[term].goal)).sort()[0];
  return `<div class="empty"><b>${periods[term]} 성적을 아직 집계할 수 없습니다.</b>
  <p>${first&&first>cut?'첫 만기 예정일은 '+dateLabel(first)+'입니다. ':''}이전 추천 목록이나 더 짧은 기간을 선택해 보세요.</p>
  <button id="show3" class="primary">1주 성적 보기</button></div>`;
 }
 const message=(equal?'같은 표본 · ':'')+total+'건 중 '+s.n+'건 집계'+(s.pending?' · 대기 '+s.pending+'건':'')+(s.missing?' · 가격 미확인 '+s.missing+'건':'');
 return `<div class="figures">
 <div><span>${periods[term]} 평균 수익률</span><strong>${showRate(s.rate)}</strong></div>
 <div><span>수익이 난 추천</span><strong>${s.n}건 중 ${s.wins}건</strong></div>
 </div><div class="coverage">${message}${equal?' <button id="allRows">전체 보기</button>':''}</div>`;
}
function firmButton(s,scale){
 if(!s.n){
  const first=s.list.map(t=>t.exits[term].goal).sort()[0];
  return `<button class="schedule" data-company="${s.i}"><b>${s.name}</b><span>${first&&first>cut?dateLabel(first)+' 이후':'집계 없음'}</span><i class="arrow"></i></button>`;
 }
 const rank=s[sort+'Rank'],tie=s[sort+'Tie'];
 return `<button class="firm line" data-company="${s.i}" aria-haspopup="dialog" aria-label="${tie?'공동 ':''}${rank}위 ${s.name}, 평균 수익률 ${pct(s.rate)}, 승률 ${fmt(s.win)}, ${s.n}개 중 ${s.wins}개 수익, 종목 보기">
 <span class="place ${rank===1?'best':''}">${rank}${tie?'<small>공동</small>':''}</span>
 <span class="firmLabel">${s.name}<small>${s.n}개 중 ${s.wins}개 수익</small></span>
 <span class="axis" aria-hidden="true"><i class="${color(s.rate)}" style="width:${50*Math.abs(s.rate)/scale}%"></i></span>
 <span class="stat"><span class="smallLabel">수익률 </span>${showRate(s.rate)}</span>
 <span class="stat"><span class="smallLabel">승률 </span>${fmt(s.win)}</span>
 <i class="arrow" aria-hidden="true"></i></button>`
}
function render(){
 results=standings(term,equal,sort);
 const list=results.flatMap(s=>s.list),s=summary(list,term);
 buttons('terms').forEach((b,i)=>b.setAttribute('aria-pressed',term===i));
 buttons('order').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sort===sort));
 el('same').checked=equal;
 el('filter').hidden=term===5||!panel.flat().some(t=>t.exits[4].rate!=null);
 el('order').hidden=!s.n;
 el('overview').innerHTML=overview(s,list.length);
 el('rankTitle').textContent=s.n?periods[term]+' 순위':periods[term]+' 만기 일정';
 el('help').textContent=s.n?'증권사를 눌러 추천 종목을 보세요.':'휴장일이면 다음 거래일에 매도합니다.';
 el('explain').textContent=s.n?'승률은 수익이 난 종목의 비율입니다. 동점은 같은 순위로 표시합니다.':'보유 기간이 끝나기 전에는 순위를 매기지 않습니다.';
 const head=s.n?`<div class="line columns"><span>순위</span><span>증권사</span><span class="barCaption" aria-hidden="true">손실　│　수익</span><span class="${sort==='rate'?'active':''}">수익률</span><span class="${sort==='win'?'active':''}">승률</span></div>`:'';
 const scale=Math.max(1,...results.map(t=>Math.abs(t.rate||0)));
 el('boards').innerHTML=head+results.map(t=>firmButton(t,scale)).join('');
}
function stockInfo(t){
 const x=t.exits[term];
 const result=x.rate!=null?showRate(x.rate):status(x);
 const description=x.status==='가격 미확인'?'<p>해당 거래일의 가격이 없어 순위에서 제외했습니다.</p>':x.rate!=null?`<p>${dateLabel(t.entry)} 매수　<b>${won(t.open)}</b><br>${dateLabel(x.day)} 매도　<b>${won(x.close)}</b></p>
 <p class="gain">1주당 ${won(Math.abs(x.close-t.open))} ${x.rate>0?'수익':x.rate<0?'손실':'보합'}</p>
 <p>같은 기간 KODEX 200 ${number(x.market)}<br>${won(t.base)} → ${won(x.benchmark)}</p>`:
 `<p>매수가 ${won(t.open)} · ${dateLabel(t.entry)}<br>${periods[term]} 뒤 매도 예정일은 ${x.goal.replaceAll('-','.')} 이후입니다.</p>`;
 return `<details class="stockCard"><summary>
 <span>${t.name}<small>${dateLabel(t.date)} 추천</small></span><strong>${result}</strong><i class="arrow"></i></summary>
 <div class="stockData">
 ${description}
 <div class="hold"><span>보유</span><span>매도일</span><span>주가(원)</span><span>수익률</span></div>
 ${t.exits.map((e,i)=>`<div class="hold ${i===term?'selected':''}"><span>${e.period}</span>${e.rate==null?`<span class="later">${e.status==='미도래'?e.goal.slice(2).replaceAll('-','.')+' 이후':status(e)}</span>`:`<span>${short(e.day)}</span><span>${e.close.toLocaleString('ko-KR')}</span>${showRate(e.rate)}`}</div>`).join('')}
 <p>종목 코드 ${t.id} · 등급 ${t.rating}<br>당시 목표 주가 ${won(t.target)}</p>
 <div class="links"><a href="${t.source}" target="_blank" rel="noopener">추천 근거 ↗</a><a href="../#stock/${t.id}">종목 상세 ›</a></div>
 </div></details>`;
}
function showCompany(s){
 const [rating,url]=gradeInfo[s.i];
 el('companyTitle').textContent=s.name;
 el('companyBody').innerHTML=`<div class="statement">
 ${s.n?`<strong>${periods[term]} 평균 ${showRate(s.rate)} · 승률 ${fmt(s.win)}</strong>
 <p>수익 ${s.wins}개 · 손실 ${s.losses}개${s.n>s.wins+s.losses?' · 보합 '+(s.n-s.wins-s.losses)+'개':''}${s.pending?' · 대기 중 '+s.pending+'개':''}</p>
 <details><summary>시장과 비교하기<i class="arrow"></i></summary><p>같은 기간 KODEX 200 평균 ${number(s.market)}<br>시장 대비 ${number(s.excess,'%p')}</p></details>`:
 '<p>아직 집계된 성적이 없습니다.</p>'}
 <p>종목을 눌러 매매 가격을 보세요.</p></div>
 ${s.list.map(stockInfo).join('')}
 <a class="grade" href="${url}" target="_blank" rel="noopener">매수 등급 기준 보기 (${rating}) ↗</a>
 <button class="finish">순위로 돌아가기</button>`;
 modal.showModal();
 modal.scrollTop=0;
}
function restore(){
 const id=location.hash.match(/^#company-(\d+)$/)?.[1];
 const s=results.find(x=>String(x.i)===id);
 if(s&&!modal.open)showCompany(s);
 else if(!s&&modal.open)modal.close()
}
function dismiss(){
 if(history.state?.scoreCompany)history.back();
 else{history.replaceState(null,'',location.pathname+location.search);modal.close()}
}
el('terms').innerHTML=periods.map((t,i)=>`<button data-term="${i}">${t}</button>`).join('');
el('windows').textContent='각 구간은 '+boundaries.slice(0,-1).map(short).join(', ')+'에 시작하며 마지막 구간은 12.18에 끝납니다.';
document.addEventListener('click',e=>{
 if(!panel.length)return;
 const b=e.target.closest('button');
 if(!b)return;
 if(b.dataset.term!=null){term=Number(b.dataset.term);if(term===5)equal=false}
 else if(b.dataset.sort)sort=b.dataset.sort;
 else if(b.id==='show3')term=0;
 else if(b.id==='allRows')equal=false;
 else if(b.dataset.company!=null){
  history.pushState({scoreCompany:true},'','#company-'+b.dataset.company);
  restore();return
 }else if(b.id==='return'||b.classList.contains('finish')){dismiss();return}
 else return;
 render();
 if(!b.isConnected)buttons('terms')[term].focus({preventScroll:true})
});
el('same').onchange=()=>{
 equal=el('same').checked;
 render();buttons('terms')[term].focus({preventScroll:true});
 el('holding').scrollIntoView()
};
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;
 const r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
});
window.addEventListener('popstate',restore);
window.addEventListener('hashchange',restore);
 el('allCsv').onclick=()=>{
  if(!panel.length)return;
  const rows=[['기준일','증권사','구간','등급','종목','코드','추천일','목표가','매수일','시가','보유기간','만기','상태','매도일','종가','수익률(%)','KODEX200 시가','KODEX200 종가','시장(%)','차이(%p)','추천 근거','등급 근거']];
  panel.forEach((list,i)=>list.forEach((t,j)=>t.exits.forEach(x=>rows.push([cut,firms[i],j+1,t.rating,t.name,t.id,t.date,t.target,t.entry,t.open,x.period,x.goal,x.status,x.day,x.close,x.rate?.toFixed(6),t.base,x.benchmark,x.market?.toFixed(6),x.rate==null?'':(x.rate-x.market).toFixed(6),t.source,gradeInfo[i][1]]))));
  downloadTable(rows,'100-'+cut)
 };
 el('scoresCsv').onclick=()=>{
  if(!panel.length)return;
  const rows=[['기준일','표본','기간','증권사','최상위 등급','집계','미도래','누락','수익','손실','보합','수익률(%)','수익률 순위','승률(%)','승률 순위','KODEX200(%)','시장 대비(%p)']];
  desc.forEach((p,i)=>standings(i,equal,sort).forEach(s=>rows.push([cut,equal?'3개월 경과':'전체',p,s.name,gradeInfo[s.i][0],s.n,s.pending,s.missing,s.wins,s.losses,s.n-s.wins-s.losses,s.rate?.toFixed(6),s.rateRank,s.win?.toFixed(6),s.winRank,s.market?.toFixed(6),s.excess?.toFixed(6)])));
  downloadTable(rows,'rank-'+(equal?'same-':'100-')+cut)
 };

weeklyData('test/weekly.json',x=>x.date).then(data=>{
 const choice=el('cohort');
 const lists={latest:data.recent,original:picks,...(data.cohorts||{})};
 choice.replaceChildren(new Option('최근 추천 100건','latest'),new Option('기존 100건 · 26.06~12','original'));
 Object.keys(data.cohorts||{}).sort().reverse().forEach(d=>choice.add(new Option(dateLabel(d)+' 추천 목록',d)));
 choice.disabled=false;
 el('cutDate').textContent=data.date.replaceAll('-','.')+' 기준';
 choice.onchange=()=>{
  selectPanel(data,lists[choice.value]);
  equal=false;
  term=choice.value==='original'?4:0;
  const stale=Date.now()-Date.parse(cut)>10*86400000;
  el('scope').textContent=(stale?'갱신 지연 · ':'')+'10개사 × 10종목 · '+(choice.value==='original'?'기존 기사 표본':'기존 72종목 내 매수 의견')+' · 일요일 오전 7시 갱신';
  render();restore();
 };
 choice.onchange();
}).catch(()=>{el('scope').textContent='주간 성적표를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.';el('cutDate').textContent='자료 확인 불가'});
