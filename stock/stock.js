'use strict';
const $=id=>document.getElementById(id),api=location.hostname==='keep121.co.kr'||location.hostname==='www.keep121.co.kr'?'https://keepstock.sereneolive33.chatgpt.site/api/quotes':'/api/quotes';
const defaults=['005930','003490','180640','376930'],major=['KOSPI','KOSDAQ','DJI'];
const titles={KOSPI:'코스피',KOSDAQ:'코스닥',DJI:'미국 다우','005930':'삼성전자','003490':'대한항공','180640':'한진칼','376930':'노을'};
const bank=`000660 SK하이닉스
005380 현대차
035420 NAVER
035720 카카오
000270 기아
105560 KB금융
068270 셀트리온
051910 LG화학
373220 LG에너지솔루션
005935 삼성전자우
207940 삼성바이오로직스
006400 삼성SDI
028260 삼성물산
000810 삼성화재
032830 삼성생명
009150 삼성전기
018260 삼성에스디에스
010140 삼성중공업
016360 삼성증권
066570 LG전자
003550 LG
034220 LG디스플레이
017670 SK텔레콤
034730 SK
096770 SK이노베이션
030200 KT
033780 KT&G
005490 POSCO홀딩스
086790 하나금융지주
055550 신한지주
316140 우리금융지주
024110 기업은행
012330 현대모비스
086280 현대글로비스
000120 CJ대한통운
002320 한진
011200 HMM
015760 한국전력
034020 두산에너빌리티
000150 두산
012450 한화에어로스페이스
042660 한화오션
329180 HD현대중공업
267260 HD현대일렉트릭
064350 현대로템
047810 한국항공우주
247540 에코프로비엠
086520 에코프로
196170 알테오젠
000100 유한양행
035900 JYP Ent.
352820 하이브
259960 크래프톤
069500 KODEX 200
102110 TIGER 200
360750 TIGER 미국S&P500
133690 TIGER 미국나스닥100`.split('\n').map(s=>({id:s.slice(0,6),name:s.slice(7)})).concat(defaults.map(id=>({id,name:titles[id]})));
function read(k,f){try{return JSON.parse(localStorage.getItem('keepstock.'+k))??f}catch{return f}}
function write(k,v){try{localStorage.setItem('keepstock.'+k,JSON.stringify(v))}catch{$('storage').textContent='브라우저 저장이 꺼져 있어 변경한 내용은 이 화면에서만 유지됩니다.'}}
const valid=id=>/^[0-9][0-9A-Z]{5}$/.test(id)&&id!=='020560';
let list=read('list',defaults.map(id=>({id,name:titles[id]}))).filter(x=>valid(x.id));
let cache=read('quotes',{}),busy=false,toastTimer,searchTimer;
const series={"180640":[219500,226500,246000,241500,252500,275500,269000,274000,267000,223500,213500,194600,205500,197800,182800,178400,172500,170700,170200,173000],"376930":[1766,1764,1785,1762,1868,1868,1826,1777,1824,1770,1764,1847,1853,1935,1781,1845,1840,1785,1766,1764],"KOSPI":[4708.54,5006.03,4697.51,4711.21,4915.68,5221.17,5284.58,5348.86,5518.27,5241.55,5223.94,5328.41,5260.88,5351.09,5064.32,5131.24,5010.04,5039.69,5153.66,5150.48],"KOSDAQ":[635.45,665.88,650.64,655.71,708.99,736.55,731.72,732.2,756.13,711.39,707.27,729.53,724.63,733.78,707.88,734.17,740.52,732.52,743.46,746.92],"DJI":[48147.33,49595.31,50018.7,50182.95,50774.94,50823.73,50935.33,51257.32,51156.87,50760.79,50420.61,50738.8,50735.17,49148.59,48993.88,48499.55,47713.51,47916.42,48973.79,49574.63],"005930":[177500,189400,170700,171300,179100,191700,193200,195500,201000,188800,185500,187000,182400,186900,175900,175500,171700,174000,179000,178100],"003490":[30300,31150,31650,29700,30150,31300,31200,30950,31150,30650,31900,31400,31000,31800,31300,32900,30500,30600,29650,29500]};
for(const [id,h] of Object.entries(series)){
 if(!cache[id]||cache[id].date<'2026-12-18')cache[id]={price:h.at(-1),diff:+(h.at(-1)-h.at(-2)).toFixed(2),history:h,date:'2026-12-18',closed:true,source:'저장 시세'};
}
function el(t,c='',v=''){const a=document.createElement(t);a.className=c;a.textContent=v;return a}
function btn(label,fn,cls=''){const b=el('button',cls,label);b.onclick=fn;return b}
function tell(message){clearTimeout(toastTimer);$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').textContent='',2400)}
const fmt=(n,d=0)=>n.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d});
const stamp=d=>d.slice(5,10).replace('-','.');
function change(q,d=0){
 const a=q.diff,dir=a>0?'up':a<0?'down':'same',ratio=100*a/(q.price-a);
 const diff=el('span','change '+dir);
 diff.append(el('span','sym',a>0?'▲':a<0?'▼':''),a?fmt(Math.abs(a),d):'보합');
 diff.setAttribute('aria-label',a?(a>0?'상승 ':'하락 ')+fmt(Math.abs(a),d):'보합');
 return [diff,el('span','rate '+dir,(a>0?'+':'')+fmt(ratio,2)+'%')]
}
function chart(q,id){
 const h=q.history||[],div=el('div','chart '+(q.diff>0?'up':q.diff<0?'down':'same'));
 if(h.length<2||!h.every(Number.isFinite))return div;
 const lo=Math.min(...h),hi=Math.max(...h),pts=h.map((x,i)=>[i*150/(h.length-1),hi===lo?25:47-44*(x-lo)/(hi-lo)].join(',')).join(' ');
 div.setAttribute('aria-hidden','true');
 div.innerHTML='<svg width="100%" height="100%" viewBox="0 0 150 50" preserveAspectRatio="none" overflow="visible"><defs><linearGradient id="g'+id+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".23"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs><polygon points="0,53 '+pts+' 150,53" fill="url(#g'+id+')"/><polyline points="'+pts+'" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
 return div
}
function flag(us){
 const f=el('span','flag');f.style.lineHeight='0';f.setAttribute('aria-hidden','true');
 f.innerHTML='<svg viewBox="0 0 36 24" width="100%"><path fill="white" d="M0 0H36V24H0Z"/>'+(us?'<path stroke="#d14450" stroke-width="2" d="M0 1h36M0 4.7h36M0 8.4h36M0 12h36M0 15.7h36M0 19.4h36M0 23h36"/><path fill="#25428b" d="M0 0h16v13H0Z"/><path stroke="#fff" stroke-dasharray="1.5 1.9" d="M2 3h13M2 6h13M2 9h13"/>':'<g transform="rotate(33.69 18 12)"><circle cx="18" cy="12" r="6" fill="#134992"/><path fill="#cc2e4c" d="M12 12a6 6 0 1 1 12 0a3 3 0 0 0-6 0 3 3 0 0 1-6 0"/><path stroke="#151515" d="M4 9v6M5.8 9v6M7.6 9v6M28.4 9v2.5m0 1v2.5M30.2 9v2.5m0 1v2.5M32 9v2.5m0 1v2.5"/></g><g transform="rotate(-33.69 18 12)" stroke="#151515"><path d="M4 9v6M5.8 9v2.5m0 1v2.5M7.6 9v6M28.4 9v2.5m0 1v2.5M30.2 9v6M32 9v2.5m0 1v2.5"/></g>')+'</svg>';return f
}
function mark(x){
 const m=el('span','logo',x.name[0]);m.setAttribute('aria-hidden','true');
 const art={'005930':'<rect width="48" height="48" fill="#1949b8"/><text x="24" y="27" fill="white" text-anchor="middle" font-family="Arial,sans-serif" font-size="8" font-weight="900" letter-spacing="-.35">SAMSUNG</text>',
 '003490':'<g transform="rotate(-20 24 24)"><path d="M7 24a17 17 0 0 1 34 0q-9-14-17 0T7 24" fill="#ef3942"/><path d="M41 24a17 17 0 0 1-34 0q9 14 17 0t17 0" fill="#1555a5"/></g>',
 '180640':'<path fill="#0058a5" d="M10 11h8v10h12v-10h8v26h-8V27H18v10h-8z"/><path fill="#e84446" d="M21 11h6v8h-6z"/>',
 '376930':'<circle cx="24" cy="24" r="16" fill="#ff703f"/><path d="M15 31v-8a9 9 0 1 1 18 0v8" stroke="white" fill="none" stroke-linecap="round" stroke-width="4.5"/>'};
 if(art[x.id])m.innerHTML='<svg viewBox="0 0 48 48">'+art[x.id]+'</svg>';return m
}
function render(){
 const focusCode=document.activeElement?.dataset?.stock;
 const dates=[...major,...list.map(x=>x.id)].map(id=>cache[id]?.date).filter(Boolean).sort();
 const date=dates.at(-1),mixed=dates[0]!==date;
 const qs=[...major,...list.map(x=>x.id)].map(id=>cache[id]).filter(Boolean);
 const sources=[...new Set(qs.map(q=>q.source))];
 $('asof').textContent=date?(mixed?'시장별 기준일 표시':date.replaceAll('-','.')+(qs.every(q=>q.closed)?' 장 마감':' 기준')):'시세 확인 중';
 $('sources').textContent=sources.join(' · ');
 $('indices').replaceChildren(...major.map(id=>{
 const q=cache[id],card=el('div','index'),m=el('div','market'),t=el('span','',titles[id]);
 if(mixed)t.append(el('small','small',stamp(q.date)));
 m.append(flag(id==='DJI'),t);
 const delta=el('div','delta'),[a,b]=change(q,2);b.className=a.className;delta.append(a,b);
 card.append(m,el('div','value',fmt(q.price,2)),delta,chart(q,id));return card
 }));
 $('list').replaceChildren(...list.map(x=>{
 const row=el('button','row'),who=el('div','identity'),name=el('span','',x.name),q=cache[x.id];
 name.append(el('small','small',x.id+(mixed&&q?' · '+stamp(q.date):'')));who.append(mark(x),name);
 row.dataset.stock=x.id;
 row.setAttribute('aria-label',x.name+' 상세 보기'+(q?', '+fmt(q.price)+'원, '+(q.diff>0?'상승 ':q.diff<0?'하락 ':'보합 ')+fmt(Math.abs(q.diff))+'원':''));
 row.onclick=()=>showStock(x.id);
 const plot=el('div','plot');row.append(who,plot);
 if(q){plot.append(chart(q,x.id));row.append(el('span','price',fmt(q.price)),...change(q))}
 else row.append(el('span','none',busy?'조회 중':'시세 확인 불가'));
 const cue=el('span','cue','›');cue.setAttribute('aria-hidden','true');row.append(cue);
 return row
 }));
 if(focusCode)document.querySelector('[data-stock="'+focusCode+'"]')?.focus({preventScroll:true});
 if(!list.length)$('list').append(el('div','empty','위의 ‘종목 추가’를 눌러 주세요.'));
 $('edit').disabled=!list.length
}
async function ask(url){
 const res=await fetch(api+url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
 if(!res.ok)throw Error('offline');return res.json()
}
let sequence=0;
async function update(manual=false){
 const seq=++sequence;
 busy=true;$('refresh').disabled=true;$('refresh').querySelector('span').textContent='조회 중';
 render();
 const ids=[...major,...list.map(x=>x.id)],fails=[];
 await Promise.all(ids.map(async id=>{
 try{
 const q=await ask('?code='+id);
 if(seq!==sequence)return;
 if(q?.id!==id||!(q.price>0)||!Number.isFinite(q.diff)||!/^\d{4}-\d\d-\d\d$/.test(q.date)||q.date<(cache[id]?.date||''))throw Error('quote');
 if(q.history?.length<2&&cache[id]?.history?.length){
 const h=cache[id].history.slice();if(q.date===cache[id].date)h.pop();q.history=[...h,q.price].slice(-20)
 }
 cache[id]=q;
 }catch{fails.push(id)}
 }));
 if(seq!==sequence)return;
 busy=false;$('refresh').disabled=false;$('refresh').querySelector('span').textContent='새로고침';
 write('quotes',Object.fromEntries(ids.filter(i=>cache[i]).map(i=>[i,cache[i]])));
 render();
 $('warning').textContent=fails.length?(fails.length===ids.length?'새 시세를 받지 못해 저장된 시세를 표시합니다.':'일부 시세를 갱신하지 못했습니다. 기준일을 확인해 주세요.'):'';
 document.dispatchEvent(new CustomEvent('quotesdone',{detail:{fails,manual}}));
 if(manual)tell(fails.length?'시세를 모두 갱신하지 못했습니다.':'시세를 확인했습니다.')
}
const modal=$('popup'),panel=$('panel');
function openPanel(title){$('heading').textContent=title;panel.replaceChildren();if(!modal.open)modal.showModal()}
$('close').onclick=()=>modal.close();
modal.onclose=()=>{clearTimeout(searchTimer);panel.replaceChildren()};
function save(){write('list',list);modal.close();update()}
function add(x){
 if(list.some(t=>t.id===x.id))return;
 list.push(x);save();tell(x.name+' 추가 완료')
}
function addMenu(){
 openPanel('종목 추가');
 const input=el('input'),results=el('div'),hint=el('div','hint');
 input.type='search';input.placeholder='종목명 또는 6자리 코드';input.setAttribute('aria-label',input.placeholder);input.maxLength=32;
 results.id='results';hint.setAttribute('role','status');
 panel.append(input,hint,results);input.focus();
 const norm=s=>s.replaceAll(' ','').toUpperCase().replace('네이버','NAVER').replace('에스케이','SK').replace('엘지','LG').replace('포스코','POSCO');
 function draw(items){
 results.replaceChildren(...items.map(x=>{
 const opt=el('div','opt'),name=el('span','',x.name),exists=list.some(i=>i.id===x.id);
 name.append(el('small','small',x.id));
 const b=btn(exists?'추가됨':'추가',()=>add(x),exists?'':'primary');b.disabled=exists;b.setAttribute('aria-label',x.name+' '+b.textContent);opt.append(name,b);return opt
 }))
 }
 function query(){
 clearTimeout(searchTimer);const raw=input.value.trim(),q=norm(raw);
 const match=bank.filter(x=>norm(x.name).includes(q)||x.id.includes(q));
 draw(match);results.scrollTop=0;hint.textContent=raw?(match.length?'검색 결과':'종목을 찾고 있습니다.'):'목록에서 바로 추가할 수 있습니다.';
 if(!raw||input.composing)return;
 searchTimer=setTimeout(async()=>{
 let online=true,more=[];
 try{more=await ask('?q='+encodeURIComponent(raw))}catch{online=false}
 if(valid(q)&&!match.length&&!more.length){
 try{const r=await ask('?code='+q);if(r?.name&&r?.id===q){cache[q]=r;more=[{id:q,name:r.name}]}}catch{}
 }
 if(!input.isConnected||input.value.trim()!==raw)return;
 const all=[...match];for(const x of more)if(valid(x.id)&&typeof x.name==='string'&&!all.some(i=>i.id===x.id))all.push(x);
 if(all.length!==match.length)draw(all);
 hint.textContent=all.length?'검색 결과':(online?'찾는 종목이 없습니다. 이름이나 6자리 코드를 확인하세요.':'검색 연결이 어렵습니다. 잠시 후 다시 시도해 주세요.')
 },350)
 }
 input.oninput=query;input.oncompositionstart=()=>input.composing=true;input.oncompositionend=()=>{input.composing=false;query()};query()
}
function editMenu(){
 openPanel('관심종목 편집');
 for(const x of list){
 const row=el('div','opt'),name=el('span','',x.name);name.append(el('small','small',x.id));
 const b=btn('삭제',()=>{
 openPanel('목록에서 뺄까요?');const back=btn('취소',editMenu),yes=btn('삭제',()=>{list=list.filter(i=>i.id!==x.id);save();tell(x.name+' 삭제 완료')},'danger');
 const buttons=el('div','actions');buttons.append(back,yes);panel.append(el('div','hint',x.name+' ('+x.id+')'),buttons);back.focus()
 },'danger');b.setAttribute('aria-label',x.name+' 삭제');row.append(name,b);panel.append(row)
 }
 $('close').focus()
}
function font(v){document.documentElement.classList.toggle('big',v);$('font').setAttribute('aria-pressed',String(v));$('font').querySelector('span').textContent=v?'기본 글자':'글자 크게';$('font').querySelector('b').textContent=v?'가⁻':'가⁺'}
$('font').onclick=()=>{let v=!document.documentElement.classList.contains('big');font(v);write('large',v)};
$('add').onclick=addMenu;$('edit').onclick=editMenu;$('refresh').onclick=()=>update(true);
font(!!read('large',false));update();
setInterval(()=>{if(!busy&&!document.hidden)update()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy)update()});
window.addEventListener('online',()=>update());
