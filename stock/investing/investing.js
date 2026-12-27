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
const namesKo={
 ARKG:'유전체 혁신 기술',TEM:'템퍼스 AI',UMI:'에너지 운송·저장',ET:'에너지 트랜스퍼',
 WEEI:'에너지 인컴',XOM:'엑슨모빌',CPAI:'정량 분석 주식',COUR:'코세라',
 GARY:'성장주',MA:'마스터카드',FDTX:'혁신 기술',PANW:'팔로알토 네트웍스',
 TCAI:'AI 인프라',VRT:'버티브',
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
   const f=g.etf,s=g.stock;
   return {f,s,rank:index+1,stock:rate(s.symbol,s.past),etf:rate(f.symbol,f.nav)};
 });
 return {group,rows,spy:rate('SPY',group.spy),start:i<4?group.starts[i]:t?.entry,
   end:i<4?group.date:t?.dates[i-4],past:i<4,label:term.selectedOptions[0].text};
}

function card({f,s,rank,stock,etf},spy){
 const fundUrl=`https://www.tradingview.com/symbols/${f.exchange}-${f.symbol}/`;
 const asset=(kind,p,value)=>`<span class="asset ${kind}">
   <span class="instrument"><span class="assetLabel">${kind==='etf'?'ETF':'보유 주식'}</span>
     <strong>${safe(p.symbol)}</strong>
     <small>${safe(namesKo[p.symbol]||p.name)}</small></span>
   <span class="vsMarket">${number(value)}${value!=null&&spy!=null?`<small>시장 대비 ${pct(value-spy,'%p')}</small>`:''}</span></span>`;
 return `<details class="pair"><summary>
   <span class="rank">${rank}위</span>
   ${asset('etf',f,etf)}
   <span class="relation"><span>${safe(f.symbol)} 내 비중</span><b>${s.weight.toFixed(2)}%</b></span>
   ${asset('stock',s,stock)}
 </summary>
 <div class="body">
   <section><h3>ETF · ${safe(f.name)}</h3>
    <p>선정일 기준 1년 수익률 ${number(f.nav[0])}<br>순자산 ${amount(f.aum)}</p>
    <div class="links">${link(fundUrl,'ETF 실적')}${link(holding(f.symbol),'보유 종목 전체 보기')}</div>
   </section>
   <section><h3>보유 주식 · ${safe(s.name)}</h3>
    <p>${dateText(s.disclosed)} 공개 자료에서 ${safe(f.symbol)}의 ${s.weight.toFixed(2)}%를 차지했습니다. 전체 보유 목록에서 ${s.position}위입니다.</p>
    <div class="links">${link('https://stockanalysis.com/stocks/'+encodeURIComponent(s.symbol.toLowerCase())+'/',s.symbol+' 주식 정보')}</div>
   </section>
 </div></details>`;
}

function render(){
 const {group,rows,spy,past,start,end,label}=selection();
 el('scope').textContent=`미국 상장 주식형 ETF ${group.count.toLocaleString('ko-KR')}개를 비교했습니다. 위의 5년 검증과 별도로 매주 새로 고릅니다.`;
 const first=rows[0], weight=first.s.weight;
 el('weightHint').textContent=`예를 들어 ${first.f.symbol}에 100만 원을 투자하면 약 ${Math.round(weight*10000).toLocaleString('ko-KR')}원이 ${namesKo[first.s.symbol]||first.s.name}에 투자된 셈입니다. 보유 주식은 ETF 구성을 보여 주는 예시이며 개별 매수 추천은 아닙니다.`;
 const metric=(title,values)=>{
   const valid=values.filter(Number.isFinite);
   const avg=valid.length?valid.reduce((a,b)=>a+b,0)/valid.length:null;
   return `<div>${title}${valid.length && valid.length<values.length?' ('+valid.length+'개)':''}${number(avg)}</div>`;
 };
 el('metrics').innerHTML=metric('ETF 평균',rows.map(r=>r.etf))+metric('주식 평균',rows.map(r=>r.stock))+metric('시장 SPY',[spy]);
 el('note').textContent=past
   ? `${label} · 순서는 선정일의 ETF 1년 수익률 기준입니다. 시장과의 차이는 S&P 500을 따라가는 SPY와 비교했습니다.`
   : end?`${dateText(start)} ~ ${dateText(end)} · 선정 후 수정종가 기준입니다.`
   : '아직 해당 기간의 성과가 없습니다. 선정 기준일 다음 미국 거래일 종가부터 주간 갱신 때 계산합니다.';
 el('board').dataset.view=view;
 el('board').innerHTML=`<div class="columns"><span>순위</span><span class="etf">ETF · ${label}</span><span class="relation">보유 비중</span><span class="stock">보유 주식 · ${label}</span></div>`+rows.map(row=>card(row,spy)).join('');
 document.querySelectorAll('.switches button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
}

function download(){
 const {group,rows,label,start,end,spy}=selection();
 const out=[['선정 기준일','ETF 1년 순위','기간','ETF','ETF명','ETF 수익률(%)','ETF 초과(%p)','보유 주식','주식명','보유 비중(%)','주식 수익률(%)','주식 초과(%p)','보유 내역 기준일','SPY(%)','시작일','종료일','보유 내역']];
 const difference=x=>x==null||spy==null?null:+(x-spy).toFixed(5);
 for(const {rank,f,s,stock,etf} of rows) out.push([group.date,rank,label,f.symbol,f.name,etf,difference(etf),s.symbol,s.name,s.weight,stock,difference(stock),s.disclosed,spy,start,end,holding(f.symbol)]);
 const quote=v=>'"'+(typeof v==='string'?v.replace(/^[=+\-@\t\r]/,"'$&"):String(v??'')).replaceAll('"','""')+'"';
 const csv=out.map(row=>row.map(quote).join(',')).join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
 a.download='KeepStock-Top10-'+group.date+'.csv';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

weeklyData('investing/weekly.json',d=>d.schema===2&&d.history?.[0]?.top?.length===10&&d.history.every(g=>g.top.length===10&&g.top.every(p=>p.etf?.symbol===p.stock?.heldBy))&&d.date).then(file=>{
 data=file;
 week.replaceChildren(...data.history.map((g,i)=>new Option(dateText(g.date),i)));
 week.disabled=false;
 week.onchange=term.onchange=render;
 el('csv').onclick=download;
 document.querySelectorAll('.switches button').forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});
 render();
 el('fundResults').hidden=false;
}).catch(()=>{el('scope').textContent='순위 자료를 불러올 수 없습니다. 잠시 후 새로고침해 주세요.'});
