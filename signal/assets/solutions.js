/* A shared solution desk. Opportunity records, saves and briefs stay in the existing radar. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), host=$('ksDesk'), model=window.SolutionModel;
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ext=(url,label)=>/^https:\/\//.test(url)?`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)} ↗</a>`:'';
const kinds={all:'전체',bid:'입찰',partner:'제휴·정책',case:'한국 수출 뉴스',watch:'재확인',closed:'참여 종료'};
const unique=xs=>[...new Set(xs.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));
const opts=(list,all)=>`<option value="">${e(all)}</option>`+list.map(k=>`<option>${e(k)}</option>`).join('');
const when=x=>!x?'미표시':x.length===10?x+' 현지 기준 · 시각 확인 필요':x.slice(0,16).replace('T',' ')+' 현지'+(x.endsWith('+09:00')?' · 한국과 동일':' / 한국 '+new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(x)));
const now=()=>new Date().toISOString();
const dates=r=>r.date?(r.dateLabel||'발표')+' '+r.date:'발표일 미표시 · 확인 '+r.checked;
const stamp=r=>Date.parse(r.entryUntil||r.deadline||'9999-01-01');
let categories,category,feed,rows=[],period=0,kind='all',limit=8,visible=[],gulf=false;
const searchText=r=>[r.company,r.title,r.country,r.evidence,r.projectKey,r.sector,r.target,...r.products,...(r.keywords||[])].join(' ').toLowerCase();
function card(r,i){
 const active=r.live,link=r.sources[0],isWatch=r.kind==='watch';
 const step=r.cutoff||r.deadline,verb=r.cutoff?r.cutoffName:'제출 마감';
 const day=step?step.slice(5,10).replace('-','.'):'';
 return `<article class="ks-item" data-ks-id="${e(r.id)}">
   <div class="ks-left"><span class="ks-label ks-${r.kind}">${kinds[r.kind]}</span>
   <strong>${e(r.country)}</strong><small>${e(r.sector)}</small>
   ${step?`<div class="ks-time">${e(isWatch?'참고일':verb)} <b>${day}</b></div>`:''}</div>
   <div class="ks-body"><div class="ks-meta">${e(r.products.join(' / '))} <span>·</span> ${e(dates(r))}</div>
   <h3>${e(r.title)}</h3><p>${e(r.evidence)}</p>
   ${r.cutoff?`<p class="ks-date">${e(verb)} · ${e(when(r.cutoff))}</p>`:''}
   ${r.deadline?`<p class="ks-date">${isWatch?'참고 마감일 · 원문 재확인':'제출 마감'} · ${e(when(r.deadline))}</p>`:''}
   <div class="ks-call"><b>${active?'첫 행동':r.kind==='case'?'적용 아이디어':'확인할 점'}</b><div>${e(active?r.actions[0]:r.kind==='case'?r.proposal:r.constraint)}</div></div>
   <details><summary>진입 조건과 제안 보기</summary><dl>
   <dt>현재 단계</dt><dd>${e(r.stage)}${r.kind==='closed'?' · 신규 참여 종료':''}</dd>
   <dt>접촉 후보</dt><dd>${e(r.target)}</dd><dt>참여 조건</dt><dd>${e(r.constraint)}</dd>
   <dt>제안 방향</dt><dd>${e(r.proposal)}</dd><dt>첫 질문</dt><dd>${e(r.firstQuestion)}</dd>
   <dt>실행 순서</dt><dd><ol>${r.actions.map(x=>`<li>${e(x)}</li>`).join('')}</ol></dd>
   <dt>미확인</dt><dd>${e(r.unknowns.join(' · '))}</dd></dl>
   <div class="ks-sources">${r.projectKey?`<span>${e(r.projectKey)}</span>`:''}<span>자료 확인 ${e(r.checked)}</span>
   ${r.sources.map(([p,t,u])=>ext(u,p+' · '+t)).join('')}${r.channel?ext(r.channel[1],r.channel[0]):''}</div>
   </details></div>
   <div class="ks-side">${active?`<button type="button" data-ks-open="${i}">기회 브리프</button>`:''}
   ${ext(link[2],isWatch?'일정 확인':r.kind==='case'?'기사 원문':'공식 원문')}
   <small>${e(r.company)}</small></div></article>`;
}
function filter(){
 const q=$('ksQuery').value.toLowerCase().trim(),p=$('ksProduct').value,m=$('ksMarket').value,s=$('ksSector').value;
 const t=now();
 const matched=rows.filter(r=>(!period||model.recent(r.date,period,t))&&(!gulf||r.region==='중동')&&(!p||r.products.includes(p))&&(!m||m===r.country)&&(!s||s===r.sector)&&(!q||searchText(r).includes(q)));
 visible=matched.filter(r=>kind==='all'||r.kind===kind);
 const rank=Object.keys(kinds);
 visible.sort((a,b)=>rank.indexOf(a.kind)-rank.indexOf(b.kind)||(a.kind==='bid'?stamp(a)-stamp(b):String(b.date||'').localeCompare(a.date||'')));
 host.querySelectorAll('[data-ks-kind]').forEach(b=>{
   const k=b.dataset.ksKind;b.setAttribute('aria-pressed',k===kind);
   b.querySelector('strong').textContent=k==='all'?matched.length:matched.filter(r=>r.kind===k).length;
 });
 host.querySelectorAll('[data-ks-period]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ksPeriod===period));
 $('ksGulf').setAttribute('aria-pressed',gulf);
 $('ksCount').textContent=`${visible.length}건 중 사업기회 ${visible.filter(r=>r.live).length}건 · 입찰은 첫 기한순, 나머지는 최신순`;
 $('ksResults').innerHTML=visible.slice(0,limit).map(card).join('')||'<p class="ks-empty">해당 조건에 맞는 자료가 없습니다. 기간이나 제품을 바꿔 보세요.</p>';
 $('ksMore').hidden=visible.length<=limit;
 $('ksMore').textContent='다음 '+Math.min(8,visible.length-limit)+'건 보기';
 $('ksCSV').disabled=!visible.length;
}
function show(){
 rows=model.collect(feed.signals,category,now());
 const active=rows.filter(r=>r.live),bids=active.filter(r=>r.kind==='bid');
 const fresh=rows.filter(r=>model.recent(r.date,7,now())).length;
 const month=rows.filter(r=>model.recent(r.date,30,now())).length;
 const label=categories.length>1?`<select aria-label="솔루션 분야" id="ksCategory">${categories.map(c=>`<option value="${e(c.id)}" ${c===category?'selected':''}>${e(c.name)}</option>`).join('')}</select>`:'';
 host.innerHTML=`<div class="ks-intro"><div><div class="ks-over">솔루션별 수출 기회 ${label}</div>
   <h2>${e(category.name)} 해외 사업기회</h2><p>${e(category.description)}</p></div>
   <div class="ks-totals"><div><b>${bids.length}</b>입찰 검토</div><div><b>${active.length-bids.length}</b>제휴·정책</div><div><b>${rows.filter(x=>x.kind==='case').length}</b>수출 뉴스</div></div></div>
   <div class="ks-tools"><div class="ks-period">${[[0,'전체 기간'],[7,'최근 7일 · '+fresh],[30,'최근 30일 · '+month]].map(([n,k])=>`<button type="button" data-ks-period="${n}">${k}</button>`).join('')}<button type="button" id="ksGulf">중동만 보기</button></div>
   <p class="ks-caption">한국 날짜 기준으로 공고·발표일 또는 입찰 개시일을 셉니다. 날짜 미표시 건은 전체 기간에만 표시합니다. 최근 30일에 7일이 포함됩니다.</p>
   <div class="ks-inputs"><label>우리 제품<select id="ksProduct">${opts(Object.keys(category.products),'전체 제품군')}</select></label>
   <label>구매 업종<select id="ksSector">${opts(unique(rows.map(r=>r.sector)),'전체 업종')}</select></label>
   <label>목표 시장<select id="ksMarket">${opts(unique(rows.map(r=>r.country)),'전체 국가·지역')}</select></label>
   <label>검색<input type="search" id="ksQuery" placeholder="기업, 제품, 공고번호"></label>
   <button id="ksClear" type="button">초기화</button></div></div>
   <div class="ks-kinds">${Object.entries(kinds).map(([k,v])=>`<button type="button" data-ks-kind="${k}">${v} <strong></strong></button>`).join('')}</div>
   <div class="ks-count"><span role="status" id="ksCount"></span><button type="button" id="ksCSV">목록 저장 CSV ↓</button></div>
   <p class="ks-note">입찰은 한국 기업의 참가 자격을 별도로 확인하세요. 제휴·정책은 후속 영업 가설입니다. 수출 뉴스와 재확인·참여 종료 건은 사업기회 합계에서 제외합니다.</p>
   <div id="ksResults"></div><button type="button" id="ksMore" hidden></button>
   <div class="ks-end"><button type="button" id="ksRadar">전체 기회에서 ${e(category.name)} 보기 →</button><a href="agents/">AI 영업팀의 역할 보기</a><span>피드 기준 ${e(feed.generatedAt.slice(0,16).replace('T',' '))} KST</span></div>`;
 filter();
}
function download(){
 const h=['구분','국가','업종','제품','기업·기관','제목','공고번호·식별자','발표·개시','첫 기한','제출 마감','단계','공개 사실','참가 조건','접촉 후보','제안','질문','실행 순서','근거','접점'];
 const lines=visible.map(r=>[kinds[r.kind],r.country,r.sector,r.products.join(' / '),r.company,r.title,r.projectKey,dates(r),r.cutoff?r.cutoffName+' '+r.cutoff:'',r.deadline,r.stage,r.evidence,r.constraint,r.target,r.proposal,r.firstQuestion,r.actions.join(' → '),r.sources.map(a=>a[2]).join(' '),r.channel?.[1]]);
 const quote=x=>'"'+String(x??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
 const url=URL.createObjectURL(new Blob(['\ufeff'+[h,...lines].map(a=>a.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.download='KeepSignal-'+category.id+'-'+model.kst(now())+'.csv';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function reset(){kind='all';period=0;limit=8;gulf=false;}
host.addEventListener('input',ev=>{if(ev.target.id==='ksQuery'){limit=8;filter();}});
host.addEventListener('change',ev=>{
 if(ev.target.id==='ksCategory'){category=categories.find(c=>c.id===ev.target.value);reset();show();return;}
 if(ev.target.id==='ksMarket')gulf=false;
 if(ev.target.matches('select')){limit=8;filter();}
});
host.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if('ksOpen' in b.dataset)return window.keepSignalOpen(visible[+b.dataset.ksOpen].id,b);
 if(b.id==='ksCSV')return download();
 if(b.id==='ksMore'){limit+=8;return filter();}
 if(b.id==='ksRadar'){
   location.hash='radar-all';
   $('solutionFilter').value=category.id;
   $('solutionFilter').dispatchEvent(new Event('change',{bubbles:true}));return;
 }
 if(b.id==='ksClear'){reset();show();$('ksProduct').focus();return;}
 if(b.id==='ksGulf'){gulf=!gulf;$('ksMarket').value='';}
 if(b.dataset.ksPeriod)period=+b.dataset.ksPeriod;
 if(b.dataset.ksKind)kind=b.dataset.ksKind;
 limit=8;filter();
});
function init(){
 feed=window.keepSolutionFeed;
 if(!categories||!feed)return;
 category=categories[0];
 window.keepSolutionMatch=(s,id)=>{const c=categories.find(c=>c.id===id);return !!c&&model.products(s,c).length>0;};
 $('solutionFilter').innerHTML='<option value="">전체 솔루션</option>'+categories.map(c=>`<option value="${e(c.id)}">${e(c.name)}</option>`).join('');
 show();
}
window.addEventListener('ks-feed',init);
fetch('solutions.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{categories=d.categories;init();}).catch(()=>{host.innerHTML='<p>분류 정보를 불러오지 못했습니다. <a href="#radar-all">전체 기회 보기</a></p>';});
window.addEventListener('hashchange',()=>{if(location.hash==='#solutions'&&category){rows=model.collect(feed.signals,category,now());filter();}});
})();
