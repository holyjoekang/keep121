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

const labels = ['누적', ...periods];
const month = el('month');
const day = s => s.replaceAll('-', '.');
const won = p => p == null ? '—' : p.toLocaleString('ko-KR')+'원';
const safe = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const article = id => 'https://kr.investing.com/news/stock-market-news/article-'+id;
let records = [], selected = [], term = 0;

function prepare(r) {
  if (!/^[0-9A-Z]{6}$/.test(r.code) || !/^\d+$/.test(r.article)) throw Error('Invalid reference');
  const t = trade([r.name, r.code, r.published, null, article(r.article)], null, r.quotes, cut);
  const [last, price, market] = r.latest;
  t.exits.unshift({period: '누적', day: last, close: price, benchmark: market, status: '완료',
    rate: (price/t.open-1)*100, market: (market/t.base-1)*100});
  return {...t, note:r.note, total:r.total};
}

function item(t) {
  const x = t.exits[term];
  const rate = x.rate == null ? x.status : number(x.rate);
  const detail = t.exits.map((h,i) => `<div class="point ${i===term?'chosen':''}">
    <span>${h.period}</span><span>${day(h.day || h.goal)}${h.day?'':' 이후'}</span>
    <span>${won(h.close)}</span><span>${h.rate==null?h.status:number(h.rate)}</span>
  </div>`).join('');
  return `<details class="pick">
    <summary>
      <span><strong>${safe(t.name)}</strong><small>${t.id} · ${day(t.date)} 공개</small></span>
      <span class="prices">${won(t.open)} → ${won(x.close)}</span>
      <span class="return">${rate}</span>
      <span class="excess">${number(x.rate==null?null:x.rate-x.market,'%p')}</span>
    </summary>
    <div class="expanded">
      <p>${safe(t.note)}</p>
      <p>${day(t.entry)} 시가 <b>${won(t.open)}</b> · KODEX 200 ${won(t.base)}</p>
      <div class="point"><span>기간</span><span>평가일</span><span>종가</span><span>수익률</span></div>
      ${detail}
      <div class="out"><a href="${t.source}" target="_blank" rel="noopener noreferrer">추천 기사 ↗</a>
      <a href="../#stock/${t.id}">종목 상세 →</a></div>
    </div></details>`;
}

function render() {
  selected = records.filter(t=>t.date.startsWith(month.value));
  selected.sort((a,b)=>(b.exits[term].rate ?? -Infinity)-(a.exits[term].rate ?? -Infinity));
  const s = summary(selected,term);
  const first = selected[0];
  const scope = month.value ? `${first.total}종목 중 ${selected.length}종목 추적` :
    `공개 추천 ${selected.length}건 · 중복 제외 ${new Set(selected.map(t=>t.id)).size}종목`;
  el('stamp').textContent = `${scope} · ${day(cut)} 종가`;
  [...el('periods').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===term)));
  const stats = [
    [labels[term]+' 평균 수익률',number(s.rate)],
    ['승률',s.n?`${(100*s.wins/s.n).toFixed(1)}%`:'—'],
    ['KODEX 200',number(s.market)],
    ['시장 대비',number(s.excess,'%p')]
  ];
  const pending = s.pending ? ` · 대기 ${s.pending}건` : '';
  const missing = s.missing ? ` · 시세 미확인 ${s.missing}건` : '';
  el('summary').innerHTML = stats.map(([k,v])=>`<div>${k}<strong>${v}</strong></div>`).join('') +
    `<p>${s.n?'평가 '+s.n+'건 중 '+s.wins+'건 상승':'아직 평가할 수 없습니다'}${pending}${missing} · 공개 다음 거래일 시가 기준</p>`;
  el('caption').textContent = `종목별 ${labels[term]} 수익률`;
  el('records').innerHTML = `<div class="columns"><span>종목명 · 공개일</span><span>시작가 → 평가 종가</span><span>수익률</span><span>시장 대비</span></div>` + selected.map(item).join('');
  const sources = new Map(selected.map(t=>[t.source,t.date]));
  el('sources').innerHTML = 'Investing.com 원문 ' + [...sources].sort((a,b)=>b[1].localeCompare(a[1]))
    .map(([url,date])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${day(date)} ↗</a>`).join(' · ');
}

function download() {
  const rows = [['종목','코드','기사 공개일','시작일','시가','보유 기간','평가일','종가','수익률(%)','KODEX 200(%)','시장 대비(%p)','상태','기사']];
  const fmt = n => n==null?'':n.toFixed(4);
  for (const t of selected) for (const x of t.exits) {
    rows.push([t.name,t.id,t.date,t.entry,t.open,x.period,x.day,x.close,fmt(x.rate),fmt(x.market),
      fmt(x.rate==null?null:x.rate-x.market),x.status,t.source]);
  }
  const csv = rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  link.download = 'KeepStock-Investing-'+(month.value||'all')+'-'+cut+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),2000);
}

weeklyData('investing/weekly.json', d=>d.rows?.length && d.date).then(data=>{
  cut = data.date;
  records = data.rows.map(prepare);
  const months = [...new Set(records.map(t=>t.date.slice(0,7)))].sort().reverse();
  month.replaceChildren(...months.map(m=>new Option(m.replace('-','년 ')+'월',m)),new Option('전체 기간',''));
  month.disabled = false;
  month.onchange = render;
  labels.forEach((label,i)=>{
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = ()=>{term=i;render()};
    el('periods').append(button);
  });
  el('csv').onclick = download;
  render();
  el('tracking').hidden = false;
}).catch(()=>{
  el('stamp').textContent = '추천 기록을 불러올 수 없습니다. 잠시 후 새로고침해 주세요.';
});
