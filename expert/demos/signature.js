document.querySelectorAll('[data-filter-group]').forEach(group=>{const controls=[...group.querySelectorAll('button[data-filter]')];const target=document.getElementById(group.dataset.filterGroup);if(!target)return;const cards=[...target.querySelectorAll('[data-category]')];const count=group.querySelector('[data-count]');controls.forEach(btn=>btn.addEventListener('click',()=>{const key=btn.dataset.filter;controls.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));let shown=0;cards.forEach(card=>{const match=key==='all'||card.dataset.category.split('|').includes(key);card.hidden=!match;if(match)shown++;});if(count)count.textContent=shown+'개 표시';}));});document.querySelectorAll('.context-visual img').forEach(img=>{function fallback(){if(!img.isConnected)return;const box=document.createElement('div');box.className='image-unavailable';box.textContent='참고 이미지는 아래 출처에서 확인할 수 있습니다.';img.replaceWith(box);}img.addEventListener('error',fallback,{once:true});if(img.complete&&img.naturalWidth===0)fallback();});
// KeepExpert Daily Brief: direct, role-specific entry from every expert profile.
(()=>{
  const roles={academic:'교수·연구자',mentor:'창업지원·멘토',executive:'기업 임원·컨설턴트',founder:'창업가·대표',author:'작가·저자',educator:'강사·코치',creative:'디자이너·크리에이터',tech:'개발자·기술전문가',health:'의료·보건 전문가',professional:'법률·회계 전문직','next-chapter':'은퇴·인생 2막',portfolio:'학생·취업준비생'};
  const slug=location.pathname.split('/').filter(p=>p&&p!=='index.html').pop();
  const isProfile=Object.hasOwn(roles,slug);
  const briefURL=key=>'/expert/brief/?profile='+encodeURIComponent(key);
  const nav=document.querySelector('.mast nav');
  const link=(label,href,cls)=>{const a=document.createElement('a');a.textContent=label;a.href=href;if(cls)a.className=cls;a.dataset.dailyBrief='true';return a};
  if(isProfile){
    const href=briefURL(slug);
    if(nav&&!nav.querySelector('[data-daily-brief]'))nav.append(link('Daily Brief',href));
    const actions=document.querySelector('.hero-copy .actions');
    if(actions&&!actions.querySelector('[data-daily-brief]')){
      const cta=link('오늘의 Daily Brief ↗',href,'button');
      cta.setAttribute('aria-label',roles[slug]+' 오늘의 Daily Brief 읽기');
      actions.prepend(cta);
    }
    const hero=document.querySelector('.hero-copy');
    if(hero&&!hero.querySelector('.daily-brief-entry')){
      const panel=document.createElement('aside');panel.className='daily-brief-entry';
      panel.style.cssText='margin-top:16px;padding:12px 14px;border-left:3px solid var(--accent);background:var(--wash);color:#25352f;border-radius:0 8px 8px 0;font-size:14px;line-height:1.65';
      const title=link(roles[slug]+' 전용 브리핑 →',href);
      title.style.cssText='font-weight:800;color:inherit;text-decoration:underline;display:block';
      const p=document.createElement('p');p.textContent='매일 오전 7시 · 19분 읽기 목표 · 핵심 동향, 분석, 기회와 오늘의 실행';p.style.margin='4px 0 0';
      panel.append(title,p);hero.append(panel);
    }
  }else if(slug==='demos'){
    if(nav&&!nav.querySelector('[data-daily-brief]'))nav.append(link('Daily Brief','/expert/brief/'));
    document.querySelectorAll('.gallery-tile').forEach(tile=>{
      const key=tile.querySelector('[data-slug]')?.dataset.slug,actions=tile.querySelector('.actions');
      if(!Object.hasOwn(roles,key)||!actions||actions.querySelector('[data-daily-brief]'))return;
      const a=link('오늘의 브리핑',briefURL(key),'button outline');a.style.gridColumn='1 / -1';actions.append(a);
    });
  }
})();
