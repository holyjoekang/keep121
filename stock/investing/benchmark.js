'use strict';
(() => {
 const host=el('benchmark');
 const labels={SPY:'S&P 500',QQQ:'나스닥 100',IWF:'미국 대형 성장주',IWD:'미국 대형 가치주',
   QUAL:'수익성·재무 건전성',MTUM:'상승 추세',VLUE:'업종별 저평가주',USMV:'최소 변동성',
   RSP:'S&P 500 동일 비중',VIG:'배당 성장주',IWM:'미국 소형주'};
 const rules={combined:['복합 조건','5년 성적과 최근 흐름을 함께 평가'],
   six:['6개월 상대강도','최근 한 달을 뺀 6개월 시장 대비 1위'],
   year:['직전 1년 수익률 1위','지난 1년간 가장 많이 오른 ETF'],
   momentum:['변동성 조정 추세','한 달을 뺀 6·12개월 초과수익 합계를 직전 1년 변동성으로 나눈 1위'],
   defensive:['낮은 변동성','직전 1년 일별 수익률의 변동성이 가장 작은 ETF'],
   long:['5년 수익률','직전 5년 연환산 수익률 1위']};
 const excess=(x,y)=>number(x-y,'%p');
 const name=s=>safe(s)+' · '+safe(labels[s]);
 const section=(title,content)=>`<details class="method compare"><summary>${title}</summary>${content}</details>`;
 function chart(d) {
   const values=d.trend.flatMap(row=>row.slice(1));
   const lo=Math.floor(Math.min(...values)/10)*10, hi=Math.max(10,Math.ceil(Math.max(...values)/10)*10);
   const x=i=>5+i*490/(d.trend.length-1), y=v=>8+(hi-v)*136/(hi-lo);
   const line=(index,color)=>`<polyline points="${d.trend.map((r,i)=>x(i).toFixed(1)+','+y(r[index]).toFixed(2)).join(' ')}"
     fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" vector-effect="non-scaling-stroke"/>
     <circle cx="495" cy="${y(d.trend.at(-1)[index])}" r="4.4" fill="${color}"/>`;
   return `<figure class="equity">
     <figcaption>5년 누적 수익률 <small>매월 같은 날짜 기준</small></figcaption>
     <svg viewBox="0 0 500 154" role="img" aria-label="5년간 후보 선정 규칙 ${pct(d.rules[d.rule].total)}, SPY ${pct(d.market.total)}">
     ${[lo,hi,0].map(v=>`<path d="M5 ${y(v)} H495" stroke="#445165" stroke-dasharray="${v===0?'0':'4 5'}"/>`).join('')}
     ${line(2,'#89c6ff')}${line(1,'#ffc25b')}</svg>
     <div class="axis"><span>${d.start.slice(0,7).replace('-','.')}</span><span>${d.date.slice(0,7).replace('-','.')}</span></div>
     <div class="key"><span>선정 방식 <b>${pct(d.rules[d.rule].total)}</b></span><span>SPY <b>${pct(d.market.total)}</b></span></div>
   </figure>`;
 }
 function strategy(d) {
   const order=Object.entries(d.rules).sort((a,b)=>b[1].cagr-a[1].cagr);
   const list=order.map(([k,r])=>`<div class="ruleRow ${k===d.rule?'focusRule':''}">
    <div><strong>${rules[k][0]}${k===d.rule?' · 선정 방식':''}</strong><small>${rules[k][1]} · 이번 주 ${safe(r.signal)}</small><small>앞 3년 ${pct(r.training)} / 뒤 2년 ${pct(r.check)}</small></div>
    <span><small>연환산</small>${number(r.cagr)}</span><span><small>시장 대비</small>${excess(r.cagr,d.market.cagr)}</span>
    <span><small>최대 하락폭</small>${pct(r.mdd)}</span><span><small>연간 우위</small>${r.wins} / 5회</span>
    <span><small>교체 횟수</small>${r.switches}회</span></div>`).join('');
   const annual=d.market.years.map((v,i)=>`<div class="yearRow"><span>${dateText(d.dates[i])} ~ ${dateText(d.dates[i+1])}</span><span>${pct(d.rules[d.rule].years[i])}</span><span>${pct(v)}</span><span>${excess(d.rules[d.rule].years[i],v)}</span></div>`).join('');
   return section('6가지 선정 방식 비교 · 연환산 순',`<p>각 방식으로 매주 한 종목을 골라 같은 시점에 교체했습니다. 수익률과 하락폭을 함께 살펴보세요.</p>${list}`)+
    section('1년씩 나눠 본 후보 선정 성적',`<div class="yearRow"><span>비교 기간</span><span>선정 방식</span><span>SPY</span><span>차이</span></div>${annual}`);
 }
 function leaderboard(d) {
   return `<div class="benchHead"><h2>이번 주 ETF 10종 비교</h2>
    <label>정렬 <select id="sortBench"><option value="signal">이번 주 기준</option><option value="year">1년 수익률순</option><option value="cagr">5년 수익률순</option><option value="mdd">하락폭 작은 순</option><option value="six">6개월 우위순</option></select></label></div>
    <p class="muted">이번 주 후보를 먼저 표시하고 나머지는 5년 연환산 순으로 보여줍니다. 종목을 펼치면 최근 흐름과 투자 내역을 볼 수 있습니다.</p>
    <div class="benchList"><div class="benchRow benchLabels"><span>ETF · 투자 대상</span><span>5년 연환산</span><span>SPY 대비</span><span>연간 우위</span><span>최대 하락폭</span></div>
    <div id="benchRows"></div></div>`;
 }
 function fundRows(d,sort) {
   const rows=[...d.funds];
   if(sort==='signal')rows.sort((a,b)=>Number(b.symbol===d.signal)-Number(a.symbol===d.signal)||b.cagr-a.cagr);
   else rows.sort((a,b)=>b[sort]-a[sort]);
   el('benchRows').innerHTML=rows.map(f=>{
    const why=(f.symbol===d.signal?'이번 주 후보 · ':'')+rules[d.rule][0]+' 기준으로 비교';
    return `<details class="fundItem"><summary class="benchRow">
     <span><strong>${safe(f.symbol)}</strong> ${d.signal===f.symbol?`<em>${f.symbol===d.pick?'추천':'후보'}</em>`:''}<small>${safe(labels[f.symbol])}</small></span>
     <span><small>5년 연환산</small>${number(f.cagr)}</span>
     <span><small>SPY 대비</small>${excess(f.cagr,d.market.cagr)}</span>
     <span><small>연간 우위</small>${f.wins} / 5회</span>
     <span><small>최대 하락폭</small>${pct(f.mdd)}</span></summary>
     <div class="fundWhy"><strong>${why}</strong>
      <p>직전 1년 수익률 ${number(f.year)} · 1년 변동성 ${f.vol.toFixed(2)}%</p>
      <p>최근 한 달 제외 · SPY 대비 6개월 ${number(f.six,'%p')} / 12개월 ${number(f.twelve,'%p')} · 정보비율 ${f.ir.toFixed(2)}</p>
      <div class="links">${link('https://totalrealreturns.com/n/'+encodeURIComponent(f.symbol),f.symbol+' 수익률')}${link(holding(f.symbol),'보유 종목')}</div>
     </div></details>`;
   }).join('');
 }
 function history(d) {
   const log=d.history.map(r=>`<div class="yearRow"><span>${dateText(r.date)} · ${safe(r.pick)}${r.entry?`<small>${dateText(r.entry)} ~ ${dateText(r.exit)}</small>`:''}</span><span>${pct(r.result)}</span><span>${pct(r.market)}</span><span>${r.exit?excess(r.result,r.market):'대기'}</span></div>`).join('');
   return section('발표 후 실제 시세로 추적한 1주 성적',`<p>게시한 종목은 그대로 두고 다음 미국 거래일 종가부터 그 다음 주 첫 거래일 종가까지 비교합니다. 거래비용을 빼기 전 수익률입니다. 아직 한 주가 지나지 않았다면 대기로 표시합니다.</p>
    <div class="yearRow"><span>기준일 · 종목</span><span>추천</span><span>SPY</span><span>차이</span></div>${log}`);
 }
 function show(d) {
   const r=d.rules[d.rule], m=d.market, f=d.funds.find(x=>x.symbol===d.signal);
   const stale=Date.now()-Date.parse(d.date+'T21:00:00Z')>9*86400000;
   el('benchDate').textContent=dateText(d.date)+' 미국 장 마감 기준 · 매주 일요일 오전 7시 갱신';
   const reason=!d.passed?'앞 3년 1위 방식이 검증 조건을 모두 충족하지 못해 시장 기준을 유지합니다.':
    !f?'이번 주 복합 조건을 모두 통과한 ETF가 없어 시장 기준을 유지합니다.':
    (d.rule==='year'?`직전 1년 수익률 ${pct(f.year)}로 ETF 10종 중 1위입니다. 같은 기간 SPY보다 ${Math.abs(f.year-m.years[4]).toFixed(2)}%p ${f.year>=m.years[4]?'높았습니다.':'낮았습니다.'}`:
     `${rules[d.rule][1]} 기준으로 선정했습니다. 5년간 연환산 수익률은 ${pct(f.cagr)}입니다.`);
   const lead=[...d.funds].sort((a,b)=>b.cagr-a.cagr)[0];
   host.innerHTML=`${stale?'<p class="tag" role="alert">갱신이 지연되어 지난 결과를 표시합니다. 기준일을 확인하세요.</p>':''}
    <div class="pickPanel">
     <div><div class="tag">${stale?'지난 추천':'이번 주 추천'}${d.pick==='SPY'?' · 시장 기준 유지':''}</div>
     <h2>${name(d.pick)}</h2><p>${reason}</p>
     <small>선정 방식 · ${rules[d.rule][0]} ${d.passed?'':'(검증 미달)'}</small>
     <a href="#how">선정 기준과 유의사항 ↓</a></div>
     <div class="best"><small>ETF 10종 중 5년 연환산 1위</small><strong>${name(lead.symbol)}</strong>
     <div>${number(lead.cagr)} <span>SPY 대비 ${excess(lead.cagr,m.cagr)}</span></div>
     <small>최대 하락폭 ${pct(lead.mdd)} · 시장 우위 ${lead.wins}/5년</small></div>
    </div>
    <div class="benchHead"><h2>매주 ${rules[d.rule][0]} 방식으로 골랐다면?</h2><small>${dateText(d.start)} ~ ${dateText(d.date)} · 모의 검증</small></div>
    <div class="periods">
      <span>앞 3년 · 6개 방식 중 1위 <b>${pct(r.training)}</b> / SPY ${pct(m.training)}</span>
      <span>뒤 2년 · 같은 방식 유지 <b>${pct(r.check)}</b> / SPY ${pct(m.check)}</span>
    </div>
    <div class="proof"><div>
     <div class="proofRow"><span>5년 성적</span><b>선정 방식</b><b>시장 SPY</b></div>
     <div class="proofRow"><span>연환산 수익률</span><strong>${pct(r.cagr)}</strong><strong>${pct(m.cagr)}</strong></div>
     <div class="proofRow"><span>최대 하락폭</span><span>${pct(r.mdd)}</span><span>${pct(m.mdd)}</span></div>
     <p>시장 대비 연 ${excess(r.cagr,m.cagr)} · 5년 중 <b>${r.wins}년</b> 우위</p>
     <small>${d.weeks}주 중 ${r.weekWins}주 우위 · ${r.weekLosses}주 열위 · ${d.weeks-r.weekWins-r.weekLosses}주 동률</small>
    </div>${chart(d)}</div>
    <p class="muted">앞 3년 수익률로 방식을 고른 뒤, 다음 2년에도 시장을 이겼는지 확인했습니다. 수익률은 연환산 기준입니다. 매주 신호 다음 거래일 종가에 교체했습니다. 매수·매도 비용 각 0.1% 반영 · 달러 기준 · 과거 성과는 미래 수익을 보장하지 않습니다.</p>
    ${strategy(d)}${history(d)}${leaderboard(d)}`;
   fundRows(d,'signal');
   el('sortBench').onchange=e=>fundRows(d,e.target.value);
 }
 weeklyData('investing/benchmark.json',d=>d.funds?.length===10&&d.trend?.length===61&&d.rules?.[d.rule]&&d.date)
  .then(show).catch(()=>{host.textContent='5년 비교 자료를 불러올 수 없습니다. 아래 ETF와 보유 주식 자료는 따로 확인할 수 있습니다.';});
})();
