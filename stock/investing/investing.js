'use strict';
const el=id=>document.getElementById(id);
const pct=(x,unit='%')=>x==null?'—':(x>0?'+':'')+x.toFixed(2)+unit;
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

const week=el('week'), term=el('term');
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dateText=s=>s.replaceAll('-','.');
const amount=n=>(n/1e8).toLocaleString('ko-KR',{maximumFractionDigits:1})+'억 달러';
const holding=s=>`https://stockanalysis.com/etf/${encodeURIComponent(s.toLowerCase())}/holdings/`;
const link=(url,title)=>`<a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(title)} ↗</a>`;
const companies={
 'Nomura Holdings, Inc.':'노무라', 'Cohen & Steers, Inc. (New York)':'코헨앤스티어스',
 'Cambria Investment Management LP':'캠브리아', 'Franklin Templeton, Inc.':'프랭클린템플턴',
 'Dawn Global Topco Ltd.':'던 글로벌', 'Empirical Finance LLC':'엠피리컬 파이낸스',
 'The Bank of New York Mellon Corp.':'BNY 멜론', 'AJM Ventures LLC':'AJM 벤처스',
 'WisdomTree, Inc.':'위즈덤트리', 'Allspring Group Holdings LLC':'올스프링'
};
const namesKo={
 IBN:'ICICI 은행',COP:'코노코필립스',ADT:'ADT',MSFT:'마이크로소프트',APH:'암페놀',
 RPD:'래피드7',AMZN:'아마존',EPD:'엔터프라이즈 프로덕츠',AAPL:'애플',AMRX:'앰닐 파마슈티컬스',
 EMEQ:'신흥국 주식',CSEN:'에너지 전환',FYLD:'미국 외 주주환원',PVAL:'미국 대형 가치주',
 VOLT:'전력 인프라',RNIN:'미국 중소형주',BKDV:'가치주',EIPX:'에너지 인프라',
 AIVL:'AI 활용 미국 가치주',ASCE:'미국 중소형주'
};
let data,view='both';
function selection(){
 const group=data.history[+week.value], i=+term.value, t=group.track;
 const rate=(s,past)=>i<4?past[i]:t?.returns[s]?.[i-4]??null;
 const rows=group.top.map((g,index)=>{
   const f=g.funds[0],s=g.stock;
   return {g,f,s,rank:index+1,stock:rate(s.symbol,s.past),etf:rate(f.symbol,f.nav)};
 });
 return {group,rows,spy:rate('SPY',group.spy),start:i<4?group.starts[i]:t?.entry,
   end:i<4?group.date:t?.dates[i-4],past:i<4,label:term.selectedOptions[0].text};
}

function card({g,f,s,rank,stock,etf},spy){
 const fundUrl=`https://www.tradingview.com/symbols/${f.exchange}-${f.symbol}/`;
 const name=companies[g.issuer]||g.issuer;
 const asset=(kind,p,value)=>`<span class="asset ${kind}">
   <span><strong>${safe(p.symbol)}</strong><small>${safe(namesKo[p.symbol]||p.name)}</small></span>
   <span class="vsMarket">${number(value)}${value!=null&&spy!=null?`<small>SPY 대비 ${pct(value-spy,'%p')}</small>`:''}</span></span>`;
 const funds=g.funds.map(x=>`<div class="fund"><span>${safe(x.symbol)}</span><span>${amount(x.aum)}</span>${number(x.nav[0])}</div>`).join('');
 return `<details class="pair"><summary>
  <span class="company"><span class="rank">${rank}</span><span>${safe(name)}<small>${safe(f.brand)} · ${g.funds.length}개</small></span>${number(g.score)}</span>
  ${asset('stock',s,stock)}${asset('etf',f,etf)}
 </summary>
 <div class="body">
   <section><h3>${safe(s.symbol)} · ${safe(s.name)}</h3>
    <p>${safe(s.heldBy)} 보유 비중 <strong>${s.weight.toFixed(2)}%</strong> · 전체 보유 목록 ${s.position}위<br>보유 내역 ${dateText(s.disclosed)} 기준</p>
    ${s.heldBy!==f.symbol?`<p>대표 ETF에서 조건을 충족하는 미국 상장 주식을 찾지 못해 같은 회사의 ${safe(s.heldBy)}에서 선정했습니다.</p>`:''}
    <div class="links">${link(holding(s.heldBy),s.heldBy+' 보유 내역')}${link('https://www.investing.com/search/?q='+encodeURIComponent(s.symbol),'Investing.com 검색')}</div>
   </section>
   <section><h3>${safe(f.symbol)} · ${safe(f.name)}</h3>
    <p>순자산 ${amount(f.aum)} · 1년 NAV 총수익률 ${number(f.nav[0])}</p>
    <div class="links">${link(fundUrl,'ETF 실적')}${link(holding(f.symbol),'보유 종목')}</div>
   </section>
   <section class="calc"><h3>${safe(g.issuer)}</h3>
   <p>${g.funds.length}개 상품 · 합산 순자산 ${amount(g.assets)} · 가중평균 ${number(g.score)}</p>
   <div class="fund"><span>ETF</span><span>순자산</span><span>1년 수익률</span></div>${funds}</section>
 </div></details>`;
}

function render(){
 const {group,rows,spy,past,start,end,label}=selection();
 el('scope').textContent=`${group.issuers}개사 · ETF ${group.count}개 비교. 주식은 공개 보유 내역을 바탕으로 KeepStock이 고른 후보이며 운용사의 매수 의견이 아닙니다.`;
 const metric=(title,values)=>{
   const valid=values.filter(Number.isFinite);
   const avg=valid.length?valid.reduce((a,b)=>a+b,0)/valid.length:null;
   return `<div>${title}${valid.length && valid.length<values.length?' ('+valid.length+'개)':''}${number(avg)}</div>`;
 };
 el('metrics').innerHTML=metric('주식 평균',rows.map(r=>r.stock))+metric('ETF 평균',rows.map(r=>r.etf))+metric('SPY',[spy]);
 el('note').textContent=past
   ? `${label} · 주식과 SPY는 수정종가, ETF는 분배금을 재투자한 NAV 기준입니다. 펀드사 순위는 1년 기준으로 고정됩니다.`
   : end?`${dateText(start)} ~ ${dateText(end)} · 선정 후 수정종가 기준입니다.`
   : '아직 해당 기간의 성과가 없습니다. 선정 기준일 다음 미국 거래일 종가부터 주간 갱신 때 계산합니다.';
 el('board').dataset.view=view;
 el('board').innerHTML=`<div class="columns"><span>펀드사 · 1년 수익률</span><span class="stock">주식 10선 · ${label}</span><span class="etf">ETF 10선 · ${label}</span></div>`+rows.map(row=>card(row,spy)).join('');
 document.querySelectorAll('.switches button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
}

function download(){
 const {group,rows,label,start,end,spy}=selection();
 const out=[['선정 기준일','순위','펀드사','회사 1년(%)','기간','주식','종목명','주식 수익률(%)','보유 ETF','비중(%)','보유 내역 기준일','대표 ETF','ETF명','ETF 수익률(%)','주식 평가 시작','주식 평가 종료','보유 내역','SPY(%)','주식 초과(%p)','ETF 초과(%p)']];
 for(const {rank,g,f,s,stock,etf} of rows) out.push([group.date,rank,g.issuer,g.score,label,s.symbol,s.name,stock,s.heldBy,s.weight,s.disclosed,f.symbol,f.name,etf,start,end,holding(s.heldBy),spy,stock==null||spy==null?null:+(stock-spy).toFixed(5),etf==null||spy==null?null:+(etf-spy).toFixed(5)]);
 const quote=v=>'"'+(typeof v==='string'?v.replace(/^[=+\-@\t\r]/,"'$&"):String(v??'')).replaceAll('"','""')+'"';
 const csv=out.map(row=>row.map(quote).join(',')).join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
 a.download='KeepStock-Top10-'+group.date+'.csv';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

weeklyData('investing/weekly.json',d=>d.history?.[0]?.top?.length===10&&d.date).then(file=>{
 data=file;
 week.replaceChildren(...data.history.map((g,i)=>new Option(dateText(g.date),i)));
 week.disabled=false;
 week.onchange=term.onchange=render;
 el('csv').onclick=download;
 document.querySelectorAll('.switches button').forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});
 render();
 el('fundResults').hidden=false;
}).catch(()=>{el('scope').textContent='순위 자료를 불러올 수 없습니다. 잠시 후 새로고침해 주세요.'});
