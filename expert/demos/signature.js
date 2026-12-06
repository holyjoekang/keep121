document.querySelectorAll('[data-filter-group]').forEach(group=>{const controls=[...group.querySelectorAll('button[data-filter]')];const target=document.getElementById(group.dataset.filterGroup);if(!target)return;const cards=[...target.querySelectorAll('[data-category]')];const count=group.querySelector('[data-count]');controls.forEach(btn=>btn.addEventListener('click',()=>{const key=btn.dataset.filter;controls.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));let shown=0;cards.forEach(card=>{const match=key==='all'||card.dataset.category.split('|').includes(key);card.hidden=!match;if(match)shown++;});if(count)count.textContent=shown+'개 표시';}));});document.querySelectorAll('.context-visual img').forEach(img=>{function fallback(){if(!img.isConnected)return;const box=document.createElement('div');box.className='image-unavailable';box.textContent='참고 이미지는 아래 출처에서 확인할 수 있습니다.';img.replaceWith(box);}img.addEventListener('error',fallback,{once:true});if(img.complete&&img.naturalWidth===0)fallback();});
// KeepExpert Daily Brief: profile navigation, one compact live edition card and gallery links.
(()=>{
 const roles={academic:'교수·연구자',mentor:'창업지원·멘토',executive:'기업 임원·컨설턴트',founder:'창업가·대표',author:'작가·저자',educator:'강사·코치',creative:'디자이너·크리에이터',tech:'개발자·기술전문가',health:'의료·보건 전문가',professional:'법률·회계 전문직','next-chapter':'은퇴·인생 2막',portfolio:'학생·취업준비생'};
 const slug=location.pathname.split('/').filter(p=>p&&p!=='index.html').pop();
 const has=key=>Object.prototype.hasOwnProperty.call(roles,key);
 const url=key=>'/expert/brief/?profile='+encodeURIComponent(key);
 const nav=document.querySelector('.mast nav');
 const make=(label,href,cls)=>{const a=document.createElement('a');a.textContent=label;a.href=href;if(cls)a.className=cls;a.dataset.dailyBrief='true';return a};
 if(has(slug)){
  const href=url(slug),hero=document.querySelector('.hero-copy');
  if(nav&&!nav.querySelector('[data-daily-brief]'))nav.append(make('Daily Brief',href,'brief-nav-link'));
  if(hero&&!hero.querySelector('.daily-brief-entry')){
   const panel=document.createElement('aside');panel.className='daily-brief-entry';panel.setAttribute('aria-label',roles[slug]+' 전용 데일리 브리핑');
   const meta=document.createElement('span');meta.className='daily-brief-meta';meta.textContent='DAILY BRIEF · 매일 07:00 KST';
   const headline=document.createElement('p');headline.className='daily-brief-headline';headline.textContent=roles[slug]+'의 오늘의 핵심 동향과 실행';
   const a=make('오늘의 브리핑 읽기 ↗',href,'daily-brief-link');panel.append(meta,headline,a);hero.append(panel);
   fetch('/expert/brief/latest.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('no edition');return r.json()}).then(d=>{const p=d.profiles?.find(x=>x.slug===slug);if(p&&typeof p.headline==='string'){headline.textContent=p.headline;meta.textContent=d.date+' · '+d.edition+' · DAILY BRIEF'}}).catch(()=>{});
  }
 }else if(slug==='demos'){
  if(nav&&!nav.querySelector('[data-daily-brief]'))nav.append(make('Daily Brief','/expert/brief/','brief-nav-link'));
  document.querySelectorAll('.gallery-tile').forEach(tile=>{const key=tile.querySelector('[data-slug]')?.dataset.slug,actions=tile.querySelector('.actions');if(!has(key)||!actions||actions.querySelector('[data-daily-brief]'))return;const a=make('오늘의 브리핑 ↗',url(key),'button outline gallery-brief-link');actions.append(a)});
 }
})();
