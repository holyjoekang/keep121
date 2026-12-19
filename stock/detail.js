'use strict';
// Dated history for the initial four symbols when a connection is unavailable.
const backupBars={"180640":[["2026-11-12",199800,209500,185900,203000,1144837],["2026-11-13",200000,219000,197600,203500,693781],["2026-11-16",200500,218500,199100,215500,444305],["2026-11-17",218000,221500,204500,215500,282706],["2026-11-18",210500,229000,209000,222500,310036],["2026-11-19",222000,232500,212000,216000,256973],["2026-11-20",217500,246000,217500,236000,571616],["2026-11-23",235500,240000,217000,219500,364094],["2026-11-24",214500,234000,214500,226500,229761],["2026-11-25",227500,249000,221500,246000,404428],["2026-11-26",241500,253000,233500,241500,303270],["2026-11-27",242000,260000,239000,252500,284793],["2026-11-30",252500,279500,251500,275500,304637],["2026-12-01",275500,277000,252500,269000,345026],["2026-12-02",270500,291000,268000,274000,310628],["2026-12-03",276000,277500,255000,267000,325826],["2026-12-04",263500,267500,213000,223500,741583],["2026-12-07",222500,223500,209000,213500,266934],["2026-12-08",211500,213000,188800,194600,454437],["2026-12-09",204000,213000,191200,205500,352439],["2026-12-10",199000,205000,196200,197800,706528],["2026-12-11",196000,197800,179500,182800,357077],["2026-12-14",180900,185200,176200,178400,240399],["2026-12-15",176100,178600,167700,172500,200409],["2026-12-16",169500,180500,169100,170700,215728],["2026-12-17",172800,175000,169000,170200,99263],["2026-12-18",170300,176000,167700,173000,183685]],"376930":[["2026-11-12",2600,2720,2075,2145,4604389],["2026-11-13",2230,2255,1912,1930,1017730],["2026-11-16",1927,1961,1725,1726,463249],["2026-11-17",1726,2130,1660,1893,2634564],["2026-11-18",1958,2015,1811,1901,1157533],["2026-11-19",1901,2275,1901,1956,1355358],["2026-11-20",1902,1944,1827,1830,225080],["2026-11-23",1750,1823,1704,1766,145192],["2026-11-24",1769,1838,1733,1764,158646],["2026-11-25",1802,2050,1780,1785,636282],["2026-11-26",1787,1840,1736,1762,227869],["2026-11-27",1763,1895,1763,1868,219418],["2026-11-30",1922,1932,1850,1868,150301],["2026-12-01",1890,1897,1822,1826,193708],["2026-12-02",1847,1853,1764,1777,166447],["2026-12-03",1777,1854,1767,1824,158340],["2026-12-04",1802,1853,1766,1770,150725],["2026-12-07",1771,1797,1759,1764,67070],["2026-12-08",1767,1848,1725,1847,102074],["2026-12-09",1865,1916,1817,1853,93972],["2026-12-10",1899,2030,1858,1935,195578],["2026-12-11",1929,1929,1781,1781,141370],["2026-12-14",1769,1856,1760,1845,114063],["2026-12-15",1845,1862,1803,1840,51815],["2026-12-16",1842,1842,1736,1785,58406],["2026-12-17",1786,1818,1748,1766,68744],["2026-12-18",1766,1798,1763,1764,20588]],"005930":[["2026-11-12",208500,214000,206000,208000,19721557],["2026-11-13",214000,216000,205000,206000,12829515],["2026-11-16",206500,208000,195000,196800,16163286],["2026-11-17",191400,195900,190100,190300,16773338],["2026-11-18",196900,199950,188800,194700,17692254],["2026-11-19",196000,196900,189800,196900,12836690],["2026-11-20",188100,189300,181400,183100,17713847],["2026-11-23",177600,179600,171500,177500,19587800],["2026-11-24",193200,193700,187500,189400,17079045],["2026-11-25",178500,179900,170000,170700,22046619],["2026-11-26",172900,176700,170700,171300,13966982],["2026-11-27",171200,179900,169000,179100,14441255],["2026-11-30",182500,191700,181200,191700,24506445],["2026-12-01",194100,198700,189200,193200,17916945],["2026-12-02",197300,202500,193100,195500,16838236],["2026-12-03",195500,202000,194500,201000,14065306],["2026-12-04",207500,210500,188400,188800,26210588],["2026-12-07",193000,193700,183100,185500,15903784],["2026-12-08",180500,187000,180300,187000,12428867],["2026-12-09",182800,184200,181200,182400,11748076],["2026-12-10",190000,191700,184100,186900,25155133],["2026-12-11",178300,179300,175900,175900,15840719],["2026-12-14",179700,180300,174800,175500,15354220],["2026-12-15",174500,176400,169400,171700,20942419],["2026-12-16",167500,175100,166700,174000,16392468],["2026-12-17",180700,181000,176200,179000,17556721],["2026-12-18",179000,180900,175900,178100,23275458]],"003490":[["2026-11-12",31250,31950,30950,31650,2998039],["2026-11-13",31100,31900,30350,31550,2003022],["2026-11-16",31500,32000,31150,31700,1800697],["2026-11-17",31900,32300,31500,31950,2363199],["2026-11-18",31950,32200,30700,31300,2038379],["2026-11-19",31850,32950,31650,32450,3035550],["2026-11-20",32100,32400,31250,31400,2094564],["2026-11-23",30700,31150,29950,30300,1928209],["2026-11-24",30850,31500,30450,31150,2032858],["2026-11-25",30800,31750,30450,31650,1324965],["2026-11-26",31200,31350,29100,29700,3163350],["2026-11-27",29400,30300,29150,30150,1739553],["2026-11-30",30350,31450,30100,31300,2354656],["2026-12-01",31350,32100,30600,31200,1642790],["2026-12-02",31100,31400,30600,30950,1516607],["2026-12-03",30900,31400,30550,31150,1426459],["2026-12-04",31250,31950,30625,30650,1572391],["2026-12-07",31150,32400,31000,31900,2486426],["2026-12-08",32000,32150,30825,31400,1668660],["2026-12-09",31350,31600,30850,31000,1075190],["2026-12-10",31350,31850,30950,31800,2236355],["2026-12-11",31000,32200,31000,31300,2589502],["2026-12-14",32900,33900,32600,32900,5486839],["2026-12-15",32950,32950,30050,30500,3718167],["2026-12-16",30350,31250,30200,30600,2112728],["2026-12-17",30500,30800,29550,29650,2139636],["2026-12-18",29900,29950,29300,29500,2197118]]};
let current='',span=1,mode='line',limit=5,scrollYBefore=0,selectedDate='',dataRows=[],visible=[],source='',loading=false,detailSeq=0,unavailable=false;
const dailyStore=new Map(),stockById=id=>list.find(x=>x.id===id)||bank.find(x=>x.id===id);
function showStock(id){
 scrollYBefore=window.scrollY;
 history.pushState({keepStock:true},'','#stock/'+id);route()
}
function goBack(){
 if(history.state?.keepStock)history.back();
 else{history.replaceState(null,'',location.pathname+location.search);route()}
}
function route(){
 const id=location.hash.match(/^#stock\/([0-9A-Z]{6})$/)?.[1],last=current;
 current=id&&valid(id)?id:'';
 $('home').hidden=!!current;$('back').hidden=!current;$('detail').hidden=!current;
 document.querySelector('.brand').hidden=!!current;
 if(!current){
 document.title='KeepStock | 내 관심종목';render();
 if(last){window.scrollTo(0,scrollYBefore);document.querySelector('[data-stock="'+last+'"]')?.focus({preventScroll:true})}
 return
 }
 span=1;mode='line';limit=5;selectedDate='';unavailable=false;
 $('news').href='https://m.stock.naver.com/domestic/stock/'+current+'/total';
 window.scrollTo(0,0);$('back').focus({preventScroll:true});
 loadDetails()
 if(!busy&&!list.some(x=>x.id===current))standalone(current).then(paint)
}
$('back').onclick=goBack;
window.addEventListener('popstate',route);
window.addEventListener('hashchange',()=>{if(location.hash!==(current?'#stock/'+current:'')&&(current||location.hash.startsWith('#stock/')))route()});
document.addEventListener('keydown',e=>{if(current&&e.key==='Escape')goBack()});
const money=p=>p>0?fmt(p)+'원':'—',vol=v=>Number.isFinite(v)?fmt(v)+'주':'—';
const dateLabel=d=>d.replaceAll('-','.');
function snapshot(id){
 const saved=dailyStore.get(id)||read('series.'+id,null);
 if(saved?.id===id&&Array.isArray(saved.data)&&saved.data.length)return saved;
 return {id,source:'Stock Analysis',data:(backupBars[id]||[]).map(([date,open,high,low,close,volume])=>({date,open,high,low,close,volume}))}
}
async function loadDetails(){
 const id=current,seq=++detailSeq;
 if(!id)return;
 loading=true;paint();
 try{
 const response=await ask('?code='+id+'&series=1');
 if(response?.id!==id||!Array.isArray(response.data)||!response.data.length||response.data.some(b=>!/^\d{4}-\d\d-\d\d$/.test(b.date)||!(b.close>0)))throw Error();
 if(seq!==detailSeq||current!==id)return;
 if(response.data.at(-1).date<snapshot(id).data.at(-1)?.date)throw Error();
 dailyStore.set(id,response);write('series.'+id,response);unavailable=false
 }catch{if(seq===detailSeq)unavailable=true}
 finally{if(seq===detailSeq&&current===id){loading=false;paint()}}
}
let failedCodes=[];
document.addEventListener('quotesdone',async e=>{
 failedCodes=e.detail.fails;if(!current)return;
 if(!list.some(x=>x.id===current)){await standalone(current)}
 if(current){paint();if(!loading&&(e.detail.manual||!dailyStore.has(current)||dailyStore.get(current).data.at(-1)?.date!==cache[current]?.date))loadDetails()}
});
async function standalone(id){
 try{const q=await ask('?code='+id);if(q?.id===id&&q.price>0){cache[id]=q;failedCodes=failedCodes.filter(x=>x!==id)}}
 catch{failedCodes.push(id)}
}
function paint(){
 if(!current)return;
 const q=cache[current],ref=stockById(current),x={id:current,name:ref?.name||q?.name||current};
 const s=snapshot(current);source=s.source;dataRows=s.data.slice();
 if(q&&dataRows.length&&new Date(q.date)-new Date(dataRows.at(-1).date)>10*86400000)dataRows=[];
 const old=dataRows.at(-1),today=old?.date===q?.date?old:null;
 const market=el('div'),heading=el('h1','',x.name);heading.id='stockTitle';market.append(heading,el('span','small',[current,q?.exchange].filter(Boolean).join(' · ')));
 $('stockID').replaceChildren(mark(x),market);document.title=x.name+' | KeepStock';
 const quoted=$('quoted');quoted.replaceChildren();
 if(q){
 const delta=el('div','delta');delta.append(...change(q));
 quoted.append(el('strong','lastPrice',money(q.price)),delta);
 const status=[dateLabel(q.date),q.time,q.closed?'장 마감':'기준'].filter(Boolean).join(' ');
 market.append(el('span','small',status));
 const live={date:q.date,open:q.open||today?.open,high:q.high||today?.high,low:q.low||today?.low,close:q.price,volume:q.volume??today?.volume,diff:q.diff};
 if(today)dataRows.pop();
 if(!old||old.date<=q.date)dataRows.push(live);
 const facts=[['전일 종가',money(q.price-q.diff)],['시가',money(live.open)],['고가',money(live.high),'up'],['저가',money(live.low),'down'],['거래량',vol(live.volume)],['거래대금',q.turnover&&q.turnover!=='-'?String(q.turnover).replace(/원$/,'')+'원':'—']];
 $('stats').replaceChildren(...facts.map(([label,value,cls])=>{const item=el('div');item.append(el('dt','',label),el('dd',cls||'',value));return item}))
 }else{quoted.textContent=busy?'조회 중':'시세 확인 불가';$('stats').replaceChildren(el('div','hint','현재 시세를 불러오지 못했습니다.'))}
 $('detailNote').textContent=failedCodes.includes(current)?'새 시세를 받지 못했습니다. 표시된 기준일을 확인하세요.':'';
 $('sources').textContent=[...new Set([q?.source,dataRows.length>1?source:''].filter(Boolean))].join(' · ');
 drawChart();renderTable();
}
function subset(){
 if(span===5)return dataRows.slice(-5);
 if(!dataRows.length)return [];
 const d=new Date(dataRows.at(-1).date+'T00:00:00Z'),n=d.getUTCDate();
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-span);
 const end=new Date(d);end.setUTCMonth(end.getUTCMonth()+1,0);d.setUTCDate(Math.min(n,end.getUTCDate()));
 return dataRows.filter(x=>x.date>=d.toISOString().slice(0,10))
}
function barsOK(b){return b.open>0&&b.high>=Math.max(b.open,b.close)&&b.low>0&&b.low<=Math.min(b.open,b.close)}
function drawChart(){
 visible=subset();
 const count=visible.length,c=$('canvas'),enough=count>=2;
 for(const b of $('period').children)b.setAttribute('aria-pressed',String(+b.dataset.span===span));
 const canCandle=enough&&visible.some(barsOK);
 if(!canCandle)mode='line';
 for(const b of $('kind').children){b.setAttribute('aria-pressed',String(b.dataset.mode===mode));b.disabled=b.dataset.mode==='candle'&&!canCandle}
 $('chartNote').textContent=loading?'일별 시세를 확인하고 있습니다.':!enough?'일별 시세를 불러오지 못했습니다. 새로고침을 눌러 주세요.':(unavailable?'저장된 일별 시세입니다. ':'')+((span===5?count<5:count<span*16)?'조회 가능한 '+count+'거래일을 표시합니다. ':'')+'차트를 누르면 날짜별 시세가 보입니다.';
 for(const id of ['cursor','axis','canvas','timeline','dayInfo'])$(id).replaceChildren();
 $('plotArea').hidden=!enough;
 if(!enough)return;
 const candle=mode==='candle';
 const hi=Math.max(...visible.map(b=>candle&&barsOK(b)?b.high:b.close)),lo=Math.min(...visible.map(b=>candle&&barsOK(b)?b.low:b.close));
 const tick=Math.max(1,10**Math.floor(Math.log10(Math.max(1,(hi-lo)/4))));
 const step=Math.max(1,Math.ceil((hi-lo)*1.12/(4*tick)))*tick;
 const bottom=Math.max(0,Math.floor(((hi+lo)/2-2*step)/tick)*tick),top=Math.max(bottom+4*step,Math.ceil(hi/tick)*tick);
 const up=visible.at(-1).close>=visible[0].close,stroke=up?'var(--up)':'var(--down)';
 const w=Math.max(180,Math.round(c.getBoundingClientRect().width)),h=Math.max(140,Math.round(c.getBoundingClientRect().height));
 const x=i=>candle?w*(i+.5)/count:4+(w-8)*i/(count-1),y=v=>(top-v)/(top-bottom)*h;
 const line=visible.map((b,i)=>x(i)+','+y(b.close)).join(' ');
 let svg='<svg width="100%" height="100%" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="'+stroke+'" stop-opacity=".28"/><stop offset="1" stop-color="'+stroke+'" stop-opacity=".01"/></linearGradient></defs>';
 for(let i=0;i<5;i++){
 const a=el('span','',fmt(Math.round(top-i*(top-bottom)/4)));a.style.top=i*25+'%';$('axis').append(a);
 svg+='<path d="M0 '+i*h/4+'h'+w+'" stroke="#374250" stroke-dasharray="4 4"/>'
 }
 if(candle){
 const size=Math.max(1,Math.min(23,w/count*.68));
 visible.forEach((b,i)=>{
 const ok=barsOK(b),open=ok?b.open:b.close,clr=!ok||b.close===open?'#bac6d4':b.close>open?'var(--up)':'var(--down)';
 if(ok)svg+='<path stroke="'+clr+'" d="M'+x(i)+' '+y(b.low)+'V'+y(b.high)+'"/>';
 svg+='<rect fill="'+clr+'" x="'+(x(i)-size/2)+'" y="'+Math.min(y(open),y(b.close))+'" width="'+size+'" height="'+Math.max(1.5,Math.abs(y(open)-y(b.close)))+'"/>'
 })
 }else svg+='<polygon points="4,'+h+' '+line+' '+(w-4)+','+h+'" fill="url(#wash)"/><polyline points="'+line+'" fill="none" stroke="'+stroke+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>';
 c.innerHTML=svg+'<line id="guide" y1="0" y2="100%" stroke="#ffd07f" stroke-dasharray="4 3"/><circle id="dot" r="4.5" stroke="#101419" stroke-width="2" fill="#ffc25b"/></svg>';
 for(const i of [0,Math.floor((count-1)/2),count-1])$('timeline').append(el('span','',span===12?dateLabel(visible[i].date).slice(2,7):stamp(visible[i].date)));
 c.setAttribute('aria-valuemax',count);
 function highlight(i,remember){
 i=Math.max(0,Math.min(count-1,i));const b=visible[i];
 if(remember)selectedDate=b.date;
 $('dot').setAttribute('cx',x(i));$('dot').setAttribute('cy',y(b.close));$('guide').setAttribute('x1',x(i));$('guide').setAttribute('x2',x(i));
 const selected=dateLabel(b.date);
 c.setAttribute('aria-valuenow',i+1);c.setAttribute('aria-valuetext',selected+' '+money(b.close));
 $('cursor').replaceChildren(el('span','',selected),el('strong','',money(b.close)));
 $('dayInfo').replaceChildren(...[['시가',money(b.open)],['고가',money(b.high)],['저가',money(b.low)],['거래량',vol(b.volume)]].map(([k,v])=>{const a=el('span','',k+' ');a.append(el('b','',v));return a}))
 }
 const pick=e=>{const r=c.getBoundingClientRect();const ratio=(e.clientX-r.left)/r.width;highlight(candle?Math.floor(ratio*count):Math.round(ratio*(count-1)),true)};
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pick(e)};
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))pick(e)};
 c.onkeydown=e=>{const i=+c.getAttribute('aria-valuenow')-1;const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:count-1}[e.key];if(next!==undefined){e.preventDefault();highlight(next,true)}};
 const pos=visible.findIndex(b=>b.date===selectedDate);highlight(pos<0?count-1:pos,false)
}
function renderTable(){
 const rows=dataRows.slice(-limit).reverse();
 $('prices').replaceChildren(...rows.map((b,i)=>{
 const prev=dataRows[dataRows.length-2-i]?.close;
 const diff=b.diff??(prev?b.close-prev:null),t=el('tr');
 const cell=el('td','',dateLabel(b.date).slice(2));
 if(i===0&&cache[current]?.closed===false&&cache[current].date===b.date)cell.append(el('small','small','장중'));
 t.append(cell,el('td','',fmt(b.close)));
 if(diff===null){t.append(el('td','','—'),el('td','','—'))}
 else{const [a,r]=change({price:b.close,diff});t.append(el('td',a.className,a.textContent),el('td',r.className.split(' ')[1],r.textContent))}
 t.append(el('td','',b.volume!=null?fmt(b.volume):'—'));return t
 }));
 $('more').hidden=dataRows.length<=5;
 $('more').textContent=limit>=dataRows.length?'접기':'더 보기';
 document.querySelector('.history').hidden=dataRows.length<2
}
$('more').onclick=()=>{const fold=limit>=dataRows.length;limit=fold?5:limit+10;renderTable();if(fold)document.querySelector('.history').scrollIntoView()};
for(const b of $('period').children)b.onclick=()=>{span=+b.dataset.span;selectedDate='';drawChart()};
for(const b of $('kind').children)b.onclick=()=>{mode=b.dataset.mode;drawChart()};
new ResizeObserver(()=>{if(current&&visible.length>1)drawChart()}).observe($('canvas'));
route();
