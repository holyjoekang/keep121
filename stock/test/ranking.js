'use strict';
(()=>{
 let term=4,sort='rate',equal=false;
 const desc=['1주','2주','3주','4주','3개월','6개월'];
 const buttons=(id)=>[...el(id).querySelectorAll('button')];
 const rankName=(s,k)=>s.n?((s[k+'Tie']?'공동 ':'')+s[k+'Rank']+'위'):'—';
 const fmt=x=>x.toFixed(1)+'%';
 const showRate=x=>x!==null&&x!==0&&Math.abs(x)<.005?`<b class="${color(x)}">${x>0?'+':''}${x.toFixed(3)}%</b>`:number(x);
 function top(data,k){
  const first=data.filter(x=>x[k+'Rank']===1);
  const b=first[0],rate=k==='rate';
  return `<div class="leader"><span>${rate?'평균 수익률':'승률'} ${rankName(b,k)}</span><strong>${first.map(t=>t.name).join(' · ')}</strong><div>${rate?showRate(b.rate):fmt(b.win)}</div><small>${rate?b.n+'건 평균':b.n+'건 중 '+b.wins+'건 수익'}</small></div>`
 }
 function detail(s){
  const [rating,link]=gradeInfo[s.i];
  const tally=s.n?`<p>${s.wins}건 수익 · ${s.losses}건 손실${s.wins+s.losses<s.n?' · '+(s.n-s.wins-s.losses)+'건 보합':''} · ${s.pending}건 미도래</p>
  <p>같은 기간 KODEX 200 ${number(s.market)}　시장 대비 ${number(s.excess,'%p')}</p>`:'<p>전 종목이 아직 보유 기간을 채우지 못했습니다.</p>';
  return `<div class="firmDetail"><div class="firmInfo"><h3>${s.name} · ${desc[term]}</h3>
  ${tally}<a href="${link}" target="_blank" rel="noopener">최상위 등급 ${rating} · 등급표 보기 ↗</a>
  <p class="muted">종목을 누르면 매매일과 가격, 추천 근거가 열립니다.</p></div>
  ${s.list.map(t=>record(t,term)).join('')}</div>`;
 }
 function firm(s,scale){
  const next=s.list.map(t=>t.exits[term].goal).sort()[0];
  const body=s.n?`<span class="place">${s[sort+'Rank']}</span><span class="firmName">${s.name}<small>${gradeInfo[s.i][0]} · ${s.n}건</small></span>
  <span class="axis" aria-hidden="true"><i class="${color(s.rate)}" style="width:${50*Math.abs(s.rate)/scale}%"></i></span>
  <span class="value">${showRate(s.rate)}<small>${rankName(s,'rate')}</small></span>
  <span class="value">${fmt(s.win)}<small>${rankName(s,'win')}</small></span>
  <span class="tally">${s.wins} / ${s.n}</span>`:`<span class="firmName">${s.name}</span><small>${next.replaceAll('-','.')} 이후</small>`;
  return `<details class="firm" data-firm="${s.i}"><summary class="${s.n?'scoreline':'waiting'}" aria-label="${s.name} ${s.n?('수익률 '+pct(s.rate)+' '+rankName(s,'rate')+', 승률 '+fmt(s.win)+' '+rankName(s,'win')+', '+s.n+'건 중 '+s.wins+'건 수익'):'미도래'} 종목 보기">${body}</summary></details>`;
 }
 function renderScores(){
  const data=standings(term,equal,sort), n=data.reduce((a,s)=>a+s.n,0);
  const total=data.reduce((a,s)=>a+s.list.length,0);
  const active=el('boards').querySelector('.firm[open]')?.dataset.firm;
  buttons('terms').forEach((b,i)=>b.setAttribute('aria-pressed',term===i));
  buttons('order').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.sort===sort);b.disabled=!n});
  el('same').disabled=term===5;
  el('same').checked=equal;
  el('leaders').innerHTML=n?top(data,'rate')+top(data,'win'):`<div class="noRanks"><h3>아직 6개월이 지난 추천이 없습니다.</h3><p>첫 매수일은 2026년 6월 22일입니다. 첫 6개월 만기는 12월 22일이며 이번 집계는 12월 18일에 마감했습니다.</p><button id="three">3개월 순위 보기</button></div>`;
  el('scoreTitle').textContent=desc[term]+(n?' 순위':' 만기 일정');
  el('coverage').textContent=n?total+'건 중 '+n+'건 집계 · 증권사를 눌러 종목 보기':'회사별 첫 만기 예정일입니다. 휴장일은 다음 거래일로 넘깁니다.';
  const scale=Math.max(1,...data.map(s=>Math.abs(s.rate||0)));
  const head=n?`<div class="scoreline boardHead"><span>순위</span><span>증권사</span><span class="axisLabel">평균 수익률</span><span>수익률</span><span>승률</span><span class="tally">수익 / 집계</span><span></span></div>`:'';
  el('boards').innerHTML=head+data.map(s=>firm(s,scale)).join('');
  const cards=[...el('boards').querySelectorAll('.firm')];
  for(const c of cards){
   const dataRow=data.find(s=>s.i===Number(c.dataset.firm));
   c.ontoggle=()=>{
    if(c.open&&!c.querySelector('.firmDetail'))c.insertAdjacentHTML('beforeend',detail(dataRow))
   };
   if(active===c.dataset.firm)c.open=true
  }
  el('note').textContent=n?'동률은 공동 순위입니다. 승률은 집계한 종목 중 수익이 난 비율입니다.':'미도래 건은 순위와 평균에 넣지 않습니다.';
 }
 el('terms').innerHTML=desc.map((d,i)=>`<button data-term="${i}">${d}</button>`).join('');
 el('windows').textContent='각 구간 시작일은 '+boundaries.slice(0,-1).map(short).join(', ')+'입니다. 마지막 날은 12.18입니다.';
 el('ranking').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.term!=null){term=Number(b.dataset.term);if(term===5)equal=false}
  else if(b.dataset.sort)sort=b.dataset.sort;
  else if(b.id==='three')term=4;
  else return;
  renderScores();
  if(b.id==='three')buttons('terms')[term].focus()
 });
 el('same').onchange=()=>{equal=el('same').checked;renderScores()};
 function mode(){
  const id=location.hash==='#archive'?'archive':'ranking';
  for(const b of buttons('modes')){
   const target=b.getAttribute('aria-controls');
   el(target).hidden=target!==id;
   b.setAttribute('aria-pressed',target===id)
  }
 }
 for(const b of buttons('modes'))b.onclick=()=>{history.replaceState(null,'',location.pathname+location.search+(b.getAttribute('aria-controls')==='archive'?'#archive':''));mode()};
 window.addEventListener('hashchange',mode);
 el('allCsv').onclick=()=>{
  const rows=[['기준일','증권사','구간','등급','종목','코드','추천일','목표가','매수일','시가','보유기간','만기','상태','매도일','종가','수익률(%)','KODEX200 시가','KODEX200 종가','시장(%)','차이(%p)','추천 근거','등급 근거']];
  panel.forEach((list,i)=>list.forEach((t,j)=>t.exits.forEach(x=>rows.push([cut,firms[i],j+1,t.rating,t.name,t.id,t.date,t.target,t.entry,t.open,x.period,x.goal,x.status,x.day,x.close,x.rate?.toFixed(6),t.base,x.benchmark,x.market?.toFixed(6),x.rate==null?'':(x.rate-x.market).toFixed(6),t.source,gradeInfo[i][1]]))));
  downloadTable(rows,'100-'+cut)
 };
 el('scoresCsv').onclick=()=>{
  const rows=[['기준일','표본','기간','증권사','최상위 등급','집계','미도래','누락','수익','손실','보합','수익률(%)','수익률 순위','승률(%)','승률 순위','KODEX200(%)','시장 대비(%p)']];
  desc.forEach((p,i)=>standings(i,equal,sort).forEach(s=>rows.push([cut,equal?'3개월 경과':'전체',p,s.name,gradeInfo[s.i][0],s.n,s.pending,s.missing,s.wins,s.losses,s.n-s.wins-s.losses,s.rate?.toFixed(6),s.rateRank,s.win?.toFixed(6),s.winRank,s.market?.toFixed(6),s.excess?.toFixed(6)])));
  downloadTable(rows,'rank-'+(equal?'50-':'100-')+cut)
 };
 renderScores();mode();
})();
