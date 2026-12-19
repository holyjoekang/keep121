'use strict';
const el=id=>document.getElementById(id);
const short=d=>d.slice(5).replace('-','.');
const won=x=>x==null?'—':x.toLocaleString('ko-KR')+'원';
const pct=(x,unit='%')=>x==null?'미도래':(x>0?'+':'')+x.toFixed(2)+unit;
const color=x=>x>0?'up':x<0?'down':'';
const number=(x,u)=>`<b class="${color(x)}">${pct(x,u)}</b>`;
let group='eu', period=4, filter='all';
const isWeekly=()=>['samsung','hana'].includes(group);
const pick=()=>group!=='eu'||filter==='all'?trades[group]:filter==='first'?firstOnly:matched;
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
function controls(){
 const weekly=isWeekly();
 document.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===(weekly?'weekly':group)));
 let title='유진투자증권 · 강력매수',desc='최근 6개월 중 확인한 10건입니다. 삼성전자 6건, SK하이닉스 3건, 대덕전자 1건입니다.',options='';
 if(group==='eu'){
  options=[['all','전체 10건'],['first','첫 추천 3건'],['matched','3개월 경과 9건']].map(([key,label])=>`<button data-filter="${key}" aria-pressed="${key===filter}">${label}</button>`).join('');
  if(filter==='first')desc='종목마다 표본에 처음 나온 추천 한 건씩만 계산합니다.';
  if(filter==='matched')desc='3개월이 지난 같은 9건으로 1주부터 3개월까지 비교합니다.';
 }else if(group==='old'){
  title='유진투자증권 · 이전 강력매수 6종목';
  desc='최근 추천은 6개월이 지나지 않아, 2월 19일~6월 17일에 나온 다른 추천으로 비교합니다.'
 }else{
  title='8월 10일 주간 추천 · 각 10종목';
  desc='같은 날 공개한 주간 추천입니다. 강력매수와 구분해 따로 계산했습니다.';
  options=['samsung','hana'].map(g=>`<button data-broker="${g}" aria-pressed="${group===g}">${names[g]} ${number(summary(trades[g],period).rate)}</button>`).join('')
 }
 el('context').innerHTML=`<h2>${title}</h2><p class="muted">${desc}</p>${options?' <div class="filters">'+options+'</div>':''}`
}
function result(list,stats){
 const s=stats[period],label=periods[period],pending=s.pending?' · 미도래 '+s.pending+'건':'';
 const title=`<h2>${isWeekly()?names[group]+' · ':''}${label} 보유 후 평균</h2>`;
 if(!s.n){
  el('result').innerHTML=title+`<h3>${s.pending?'아직 '+label+'이 지나지 않았습니다.':'가격을 확인할 수 없습니다.'}</h3><p>${pending.slice(3)}</p><button class="primary" data-group="old">이전 추천 6개월 결과 보기</button>`;
  return
 }
 const fields=[['승률',(s.wins*100/s.n).toFixed(1)+'%'],['중간값',number(s.median)],['KODEX 200',number(s.market)],['시장 대비',number(s.excess,'%p')]];
 el('result').innerHTML=title+`<div class="hero">${number(s.rate)}</div>
 <div class="muted">${list.length}건 중 ${s.n}건 집계${pending}${s.missing?' · 가격 미확인 '+s.missing+'건':''}</div>
 <div class="wl">수익 ${s.wins}건　손실 ${s.losses}건${s.n-s.wins-s.losses?'　보합 '+(s.n-s.wins-s.losses)+'건':''}</div>
 <dl>${fields.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
}
function record(t,selected=period){
 const x=t.exits[selected];
 return `<details class="record" data-id="${t.date+t.id}"><summary><span>${t.name}<small>${short(t.date)} 공개 · ${short(t.entry)} 매수</small></span>
 <span class="prices">${won(t.open)} → ${x.close?won(x.close):x.status}</span>
 <strong>${x.rate==null?x.status:number(x.rate)}</strong></summary>
 <div class="body"><p>${names[t.group]} · ${t.id}${t.rating?' · '+t.rating:''}${t.target?' · 당시 목표가 '+won(t.target):' · 주간 추천'}</p>
 <p><b>${short(t.entry)} 시가 ${won(t.open)} 매수</b>${x.rate==null?'':'<br>'+short(x.day)+' 종가 '+won(x.close)+' 매도 · 1주당 '+won(x.close-t.open)}</p>
 <div class="hold muted"><span>보유</span><span>매도일</span><span>종가(원)</span><span>수익률</span></div>
 ${t.exits.map((e,i)=>`<div class="hold ${selected===i?'chosen':''}"><span>${e.period}</span>${e.rate==null?`<span class="wait">${e.status} · ${e.goal.slice(2).replaceAll('-','.')}${e.status==='미도래'?' 이후':''}</span>`:`<span>${short(e.day)}</span><span>${e.close.toLocaleString('ko-KR')}</span>${number(e.rate)}`}</div>`).join('')}
 ${x.rate==null?'':`<p>같은 기간 KODEX 200 ${number(x.market)}<br>${won(t.base)} → ${won(x.benchmark)}</p>`}
 <div class="links"><a href="${t.source}" target="_blank" rel="noopener">추천 근거 ↗</a><a href="../#stock/${t.id}">종목 상세 ›</a></div></div></details>`
}
function render(){
 const list=pick(),stats=periods.map((_,i)=>summary(list,i));
 const opened=Array.from(el('records').querySelectorAll('.record[open]'),d=>d.dataset.id);
 controls();result(list,stats);
 const scale=Math.max(1,...stats.map(s=>Math.abs(s.rate||0)));
 el('chart').innerHTML=stats.map((s,i)=>`<button data-horizon="${i}" aria-pressed="${i===period}">
 <span>${periods[i]}</span><span class="axis" aria-hidden="true"><i class="${color(s.rate)}" style="width:${Math.abs(s.rate||0)*50/scale}%"></i></span>
 ${s.n?number(s.rate):'<b>'+(s.pending?'미도래':'미확인')+'</b>'}<small>${s.n}건</small></button>`).join('');
 const compare=(rows)=>rows.map(([label,t])=>`<div><span>${label}</span>${number(summary(t,period).rate)}</div>`).join('');
 el('compare').innerHTML=group==='eu'?`<h3>${periods[period]} · 반복 추천을 빼면?</h3>${compare([['전체 추천',trades.eu],['종목별 첫 추천',firstOnly]])}`:group==='old'?`<h3>같은 6종목의 평균 수익률</h3><div>3개월 ${number(stats[4].rate)}</div><div>6개월 ${number(stats[5].rate)}</div>`:`<h3>${periods[period]} · 주간 추천 비교</h3>${compare([['삼성증권',trades.samsung],['하나증권',trades.hana]])}`;
 el('heading').textContent=periods[period]+' 종목별 결과';
 el('records').innerHTML=list.map(t=>record(t)).join('');
 el('records').querySelectorAll('.record').forEach(d=>d.open=opened.includes(d.dataset.id))
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(!btn||!el('archive').contains(btn))return;
 const {group:g,filter:f,horizon:h,broker:b}=btn.dataset;
 let focus;
 if(g){group=g==='weekly'?'samsung':g;period=g==='old'?5:4;filter='all';focus=el('choices').querySelector('[data-group="'+g+'"]')}
 else if(f)filter=f;
 else if(h!=null)period=+h;
 else if(b)group=b;
 else return;
 render();
 if(focus&&!btn.isConnected)focus.scrollIntoView({block:'start'});
 (focus||document.querySelector(f?'[data-filter="'+f+'"]':b?'[data-broker="'+b+'"]':'[data-horizon="'+h+'"]')).focus({preventScroll:true})
});
el('csv').onclick=()=>{
 const rows=[['기준일','구분','증권사','종목','코드','추천공개일','목표가','매수일','시가','기간','기준만기','상태','매도일','종가','수익률(%)','KODEX200 시가','KODEX200 종가','시장(%)','차이(%p)','근거']];
 for(const t of pick())for(const x of t.exits)rows.push([cut,isWeekly()?'주간 추천':group==='old'?'이전 강력매수':'최근 강력매수',names[group],t.name,t.id,t.date,t.target,t.entry,t.open,x.period,x.goal,x.status,x.day,x.close,x.rate?.toFixed(6),t.base,x.benchmark,x.market?.toFixed(6),x.rate==null?'':(x.rate-x.market).toFixed(6),t.source]);
 downloadTable(rows,group+'-'+filter+'-'+cut)
};
function downloadTable(rows,filename){
 const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
 link.download='KeepStock-'+filename+'.csv';link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),5000)
};
render();
