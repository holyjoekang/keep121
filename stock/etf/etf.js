'use strict';
const el=id=>document.getElementById(id);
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

const buttons=[...el('terms').children];
const day=s=>s.replaceAll('-','.');
const count=n=>n.toLocaleString('ko-KR');
const scopes=[...el('scope').children];
let snapshots=[], term=0, list='top';
try{if(localStorage.getItem('keepstock.etfScope')==='plain')list='plain'}catch{}
function render(){
 if(!snapshots.length)return;
 const w=el('week').selectedIndex, current=snapshots[w], p=current.periods[term];
 const rows=p[list];
 const previous=snapshots[w+1]?.periods[term]?.[list];
 const total=list==='plain'?p.plainCount:p.count;
 scopes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.list===list));
 const title=buttons[term].textContent;
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===term));
 const stale=w===0 && Date.now()-Date.parse(current.date)>10*86400000;
 el('info').textContent=(stale?'갱신 지연 · ':'')+day(p.start)+' ~ '+day(current.date)+' · 미국 종가 기준';
 el('coverage').textContent='목록 '+count(current.universe)+'개 중 기준일 종가가 있는 '+count(current.priced)+'개를 확인했습니다. 이 중 '+title+' 전 종가까지 확인한 '+count(p.count)+'개 중 레버리지 제외 조건을 충족한 상품은 '+count(p.plainCount)+'개입니다. 분류 미확인 '+count(p.unclassified)+'개는 포함 화면에서만 집계합니다.';
 el('title').textContent=title+' 수익률 순위';
 el('count').textContent=count(total)+'개 ETF 비교';
 const first=rows[0];
 el('compare').innerHTML=['1위 '+first.symbol,'나스닥 종합','S&P 500'].map((name,i)=>
   '<div><span>'+name+'</span>'+number([first.pct,...p.indices][i])+'</div>').join('');
 const max=Math.max(1,...rows.map(x=>Math.abs(x.pct)));
 el('leaders').replaceChildren(...rows.map((x,i)=>{
   const li=document.createElement('li');
   const rank=previous?.findIndex(y=>x.symbol===y.symbol);
   const move=!previous?'':rank<0?'신규':rank===i?'유지':rank>i?'▲ '+(rank-i):'▼ '+(i-rank);
   const tag=[x.leveraged===null?'분류 미확인':x.leveraged?'레버리지':'',x.inverse?'인버스':''].filter(Boolean).join(' · ');
   li.innerHTML='<details><summary><span class="rank">'+(i+1)+'</span><span class="ticker"><strong></strong> <small>'+tag+'</small></span>'+
    '<span class="fund"></span><span class="result">'+number(x.pct)+'<span class="track"><i style="width:'+Math.abs(x.pct)/max*100+'%"></i></span></span><span class="move">'+move+'</span></summary>'+
    '<div class="facts"><span class="fullname" lang="en"></span><span>종가 $'+x.start+' → $'+x.end+'</span><span>나스닥 대비 '+number(x.pct-p.indices[0],'%p')+'</span><span>S&amp;P 500 대비 '+number(x.pct-p.indices[1],'%p')+'</span><a target="_blank" rel="noopener" href="https://finance.yahoo.com/quote/'+encodeURIComponent(x.symbol)+'/history/">일별 시세 ↗</a></div></details>';
   li.querySelector('strong').textContent=x.symbol;
   li.querySelector('.fund').textContent=x.summary;
   li.querySelector('.fullname').textContent=x.name;
   return li;
 }));
 el('etfResults').hidden=false;
}
buttons.forEach((b,i)=>b.onclick=()=>{term=i;render()});
scopes.forEach(b=>b.onclick=()=>{
 list=b.dataset.list;
 try{localStorage.setItem('keepstock.etfScope',list)}catch{}
 render();
});
el('week').onchange=render;
weeklyData('etf/history.json',x=>x[0].periods.every(p=>p.plain?.length===10)?x[0].date:null).then(data=>{
 snapshots=data;
 snapshots.forEach((s,i)=>el('week').add(new Option(day(s.date),i)));
 el('week').selectedIndex=0;
 render();
}).catch(()=>{el('info').textContent='주간 순위를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.'});
