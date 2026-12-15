/* KeepSignal 홈 전환 레이어 — home.json + signals.json + media.json 을 읽어 [data-sh] 영역을 그린다.
   신뢰 지표·로고 · 결과물 미리보기(탭) · 역할별 활용 · 4주 파일럿/요금 요약 · 마지막 CTA · 데모 예약 · 모바일 고정 CTA.
   생성: scripts/signal_home/build.py (원본: scripts/signal_home/) */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const box=k=>document.querySelector('[data-sh="'+k+'"]');
const won=n=>'₩'+Number(n).toLocaleString('ko-KR');
const head=(k,t,l)=>'<span class="kicker light">'+esc(k)+'</span><h2>'+esc(t)+'</h2>'+(l?'<p class="section-lead">'+esc(l)+'</p>':'');
const cut=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s};
const J=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
Promise.all([J('home.json'),J('signals.json'),J('media.json'),J('commercial.json')]).then(([H,S,M,C])=>{
 if(!H.trust)return;
 const sig=(S.signals||[]).filter(s=>KeepSignalOps.active(s,new Date().toISOString()));
 const co=M.companies||{};
 const org=s=>((co[s.id]||{}).orgs||[])[0]||null;
 const day=s=>s.dateKind==='published'?(s.publishedAt||s.date||''):'';
 const when=s=>day(s)?'발표 '+day(s):'원문 확인 '+String(s.verifiedAt||'').slice(0,10);
 const logo=(s,cls)=>{const o=org(s);return o&&o.logo?'<img class="'+cls+'" src="'+esc(o.logo)+'" alt="" loading="lazy" width="40" height="40">':'<span class="'+cls+' sh-ini" aria-hidden="true">'+esc(String(s.company||'?').replace(/[()（）]/g,'').trim().slice(0,2))+'</span>'};
 const withLogo=sig.filter(s=>org(s)&&org(s).logo&&!org(s).light).sort((a,b)=>day(b).localeCompare(day(a)));
 const pubLogo=withLogo.filter(s=>day(s));
 const recent=[...sig].filter(s=>/^\d{4}-\d\d-\d\d/.test(day(s))).sort((a,b)=>day(b).localeCompare(day(a)));
 const top=(pubLogo.length>=3?pubLogo:withLogo.length>=3?withLogo:recent).slice(0,3);
 const ref=new Date((S.updatedAt||'').slice(0,10)||Date.now());
 const fresh=sig.filter(s=>{const d=new Date(day(s));return !isNaN(d)&&(ref-d)/864e5<=14&&(ref-d)>=-864e5}).length;
 const val={signals:sig.length,regions:new Set(sig.map(s=>s.region)).size,fresh};
 let b;
 /* 1. 신뢰 지표 + 추적 기업 로고 */
 if(b=box('trust')){const T=H.trust,seen=new Set(),logos=withLogo.filter(s=>{const o=org(s);if(seen.has(o.logo))return false;seen.add(o.logo);return true}).slice(0,16);
  b.innerHTML='<div class="sh-stats">'+T.stats.map(x=>'<div><b>'+esc(val[x[0]]??x[0])+'<small>'+esc(x[2])+'</small></b><span>'+esc(x[1])+'</span></div>').join('')+'</div>'
  +(logos.length?'<p class="sh-trust-label">'+esc(T.label)+'</p><div class="sh-logos" role="list">'+logos.map(s=>'<span role="listitem" title="'+esc(org(s).name)+'"><img src="'+esc(org(s).logo)+'" alt="'+esc(org(s).name)+'" loading="lazy"></span>').join('')+'</div><p class="sh-fine">'+esc(T.note)+'</p>':'')}
 /* 2. 결과물 미리보기 */
 if((b=box('preview'))&&top.length){const P=H.preview;
  const today=(S.updatedAt||'').slice(0,10);
  const weekly='<div class="sh-mail"><div class="sh-mail-h"><span>받는 사람: 해외영업팀</span><b>KeepSignal 주간 브리프 · '+esc(today)+'</b><small>이번 주 연락할 회사 '+top.length+'곳 · 수출 중소기업 프로필 기준 예시</small></div>'
   +top.map((s,i)=>'<article class="sh-item"><span class="sh-rank">'+(i+1)+'</span>'+logo(s,'sh-logo')+'<div><h4>'+esc(s.company)+' <em>'+esc(s.region)+' · '+esc(s.type)+'</em></h4><p>'+esc(cut(s.title,70))+'</p><dl><dt>왜 지금</dt><dd>'+esc(cut(s.stage||s.type,48))+' · '+esc(when(s))+'</dd><dt>다음 행동</dt><dd>'+esc(cut((s.contact&&s.contact.label)||'공식 채널 확인',48))+'</dd></dl></div></article>').join('')+'</div>';
  const s0=top[0],src=(s0.sources&&s0.sources[0])||{url:s0.url,publisher:s0.source};
  const brief='<div class="sh-brief"><div class="sh-brief-h">'+logo(s0,'sh-logo lg')+'<div><b>'+esc(s0.company)+'</b><small>'+esc(s0.region)+' · '+esc(s0.type)+' · '+esc(s0.stage||'')+'</small></div></div>'
   +'<div class="sh-cols"><section><h5>확인된 사실</h5><p>'+esc(cut(s0.evidence,190))+'</p><a href="'+esc(src.url)+'" target="_blank" rel="noopener">원문: '+esc(src.publisher||s0.source)+' ↗</a></section>'
   +'<section><h5>영업 가설</h5><p>현재 단계: '+esc(s0.stage||s0.type)+'. 이 시점에 새 공급사·파트너를 검토할 가능성이 있어, 우리 제품이 들어갈 자리를 먼저 확인합니다. 구매 공고는 별도 확인이 필요합니다.</p></section>'
   +'<section><h5>첫 검증 질문</h5><p>“해당 프로젝트의 공급사 등록·구매 절차와 일정은 어떻게 되나요?”</p></section>'
   +'<section><h5>공식 접점</h5><p>'+esc((s0.contact&&s0.contact.label)||'공식 문의 경로 확인 중')+'</p></section></div></div>';
  const draft='<div class="sh-draft"><p class="sh-draft-meta"><b>받는 곳</b> '+esc(s0.company)+' 공식 사업 문의 창구<br><b>제목</b> '+esc(cut(s0.title,40))+' 관련 공급 협력 문의</p><pre>안녕하십니까, [회사명] 해외사업팀 [이름]입니다.\n\n최근 발표하신 「'+esc(cut(s0.title,60))+'」 소식을 보고 연락드립니다.\n저희는 [주력 제품]을 [주요 고객/실적]에 공급해 왔으며, 이번 프로젝트의 [적용 분야]에 도움이 될 수 있다고 판단했습니다.\n\n공급사 등록 절차와 담당 부서를 안내해 주시면 회사 소개서와 사양서를 보내 드리겠습니다.\n\n감사합니다.</pre><p class="sh-fine">[ ] 안은 우리 회사 정보로 채웁니다. 자동 발송하지 않습니다.</p></div>';
  const pool=recent.slice(0,8);
  const pipe='<div class="sh-pipe">'+P.stages.map((st,k)=>'<div><h5>'+esc(st)+' <span>'+pool.filter((_,i)=>i%4===k).length+'</span></h5>'+pool.filter((_,i)=>i%4===k).map(s=>'<div class="sh-chip">'+logo(s,'sh-logo sm')+'<span><b>'+esc(cut(s.company,18))+'</b><small>'+esc(s.region)+'</small></span></div>').join('')+'</div>').join('')+'</div>';
  const panes={weekly,brief,draft,pipeline:pipe};
  b.innerHTML=head(P.kicker,P.title,P.lead)+'<div class="sh-preview"><div class="sh-tabs" role="tablist" aria-label="결과물 종류">'+P.tabs.map((t,i)=>'<button type="button" role="tab" id="shTab-'+t[0]+'" aria-controls="shPane-'+t[0]+'" aria-selected="'+(i===0)+'" tabindex="'+(i?-1:0)+'"><b>'+esc(t[1])+'</b><small>'+esc(t[2])+'</small></button>').join('')+'</div><div class="sh-window"><div class="sh-dots" aria-hidden="true"><i></i><i></i><i></i><span>app.keepsignal · 예시</span></div>'+P.tabs.map((t,i)=>'<div role="tabpanel" id="shPane-'+t[0]+'" aria-labelledby="shTab-'+t[0]+'"'+(i?' hidden':'')+'>'+panes[t[0]]+'</div>').join('')+'</div></div><p class="sh-fine">'+esc(P.note)+'</p>';
  const tabs=[...b.querySelectorAll('[role=tab]')];
  const sel=t=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on})};
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>sel(t));t.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;if(d){e.preventDefault();const n=tabs[(i+d+tabs.length)%tabs.length];sel(n);n.focus()}})})}
 /* 3. 역할별 활용 */
 if(b=box('personas')){const R=H.personas;
  b.innerHTML=head(R.kicker,R.title)+'<div class="sh-personas">'+R.items.map(p=>'<article><h3>'+esc(p.who)+'</h3><p class="sh-pain">“'+esc(p.pain)+'”</p><ul>'+p.gets.map(g=>'<li>'+esc(g)+'</li>').join('')+'</ul><div class="sh-pfoot"><span>추천 <b>'+esc(p.plan)+'</b></span><span>'+esc(p.kpi)+'</span></div></article>').join('')+'</div>'}
 /* 4. 4주 파일럿 + 요금 요약 */
 if(b=box('outcome')){const O=H.outcome,plans=((C.pricing||{}).plans||[]);
  b.innerHTML='<div class="sh-outcome"><div>'+head(O.kicker,O.title,O.lead)+'<div class="sh-out-grid">'+O.items.map(x=>'<div><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span><small>'+esc(x[2])+'</small></div>').join('')+'</div><div class="sh-actions"><a class="btn primary" href="#contact" data-sh-act="'+esc(O.ctaPilot[1])+'">'+esc(O.ctaPilot[0])+'</a><a class="btn" href="'+esc(O.ctaPricing[1])+'">'+esc(O.ctaPricing[0])+'</a></div></div>'
  +'<aside class="sh-plans" aria-label="'+esc(O.plansTitle)+'"><h3>'+esc(O.plansTitle)+'</h3>'+plans.map(p=>'<a href="#pricing" class="'+(p.featured?'on':'')+'"><span><b>'+esc(p.name)+'</b>'+(p.featured?'<em>추천</em>':'')+'<small>'+esc(p.for)+'</small></span><strong>'+(p.m?won(p.m)+'<small>/월</small>':'무료')+'</strong></a>').join('')+'</aside></div>'}
 /* 5. 마지막 CTA */
 if(b=box('cta')){const X=H.cta;b.innerHTML='<div class="sh-cta"><h2>'+esc(X.title)+'</h2><p>'+esc(X.lead)+'</p><div class="sh-actions"><a class="btn cm-amber" href="'+esc(X.primary[1])+'">'+esc(X.primary[0])+'</a><a class="btn cm-ghost" href="#contact" data-sh-act="'+esc(X.secondary[1])+'">'+esc(X.secondary[0])+'</a></div></div>'}
 /* 6. 데모 예약 대화상자 */
 const D=H.demo;let dlg=null,opener=null;
 const openDemo=()=>{if(!dlg){dlg=document.createElement('dialog');dlg.className='sh-demo';dlg.setAttribute('aria-labelledby','shDemoT');
   dlg.innerHTML='<form method="dialog" class="sh-x"><button aria-label="닫기">×</button></form><h2 id="shDemoT">'+esc(D.title)+'</h2><p>'+esc(D.lead)+'</p><form id="shDemoF">'+D.fields.map(f=>{const id='shd_'+f[0];if(f[3].startsWith('select:'))return '<label for="'+id+'">'+esc(f[1])+'</label><select id="'+id+'"><option value="">'+esc(f[2])+'</option>'+f[3].slice(7).split('|').map(o=>'<option>'+esc(o)+'</option>').join('')+'</select>';return '<label for="'+id+'">'+esc(f[1])+'</label><input id="'+id+'" maxlength="80" placeholder="'+esc(f[2])+'">'}).join('')+'<p class="sh-fine">'+esc(D.privacy)+'</p><button class="btn primary" type="submit">예약 요청 메일 만들기 →</button></form>';
   document.body.appendChild(dlg);
   dlg.addEventListener('close',()=>{if(opener)opener.focus()});
   dlg.querySelector('#shDemoF').addEventListener('submit',e=>{e.preventDefault();const v=k=>dlg.querySelector('#shd_'+k).value.trim();const body=['[30분 데모 예약 요청]',...D.fields.map(f=>f[1]+': '+v(f[0])),'','현재 해외영업 방식과 궁금한 점:',''].join('\n');location.href='mailto:'+D.to+'?subject='+encodeURIComponent('[KeepSignal 데모 예약] '+(v('company')||'회사명')+' · '+(v('when')||'일정 협의'))+'&body='+encodeURIComponent(body);dlg.close()})}
  dlg.showModal();const f=dlg.querySelector('input');if(f)f.focus()};
 document.addEventListener('click',e=>{const a=e.target.closest('[data-sh-act]');if(!a)return;const k=a.dataset.shAct;
  if(k==='demo'){e.preventDefault();opener=a;openDemo()}
  else if(k==='pilot'){setTimeout(()=>{const s=document.getElementById('cmPlan');if(s){[...s.options].forEach((o,i)=>{if(o.text.includes('파일럿'))s.selectedIndex=i});}},60)}});
 /* 7. 모바일 고정 CTA */
 const st=H.sticky;if(st&&!document.querySelector('.sh-sticky')){const bar=document.createElement('div');bar.className='sh-sticky';bar.innerHTML='<a class="btn" href="'+esc(st[1])+'">'+esc(st[0])+'</a><a class="btn cm-amber" href="#contact" data-sh-act="'+esc(st[3])+'">'+esc(st[2])+'</a>';document.body.appendChild(bar);
  const hero=document.querySelector('.hero');if('IntersectionObserver' in window&&hero)new IntersectionObserver(es=>bar.classList.toggle('show',!es[0].isIntersecting)).observe(hero)}
});
})();
