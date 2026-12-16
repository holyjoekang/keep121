'use strict';
(()=>{
  const $=s=>document.querySelector(s), q=$('#query'), kind=$('#kind'), col=$('#col'), shelf=$('#shelf');
  const columns=Array.from(document.querySelectorAll('.column'));
  const norm=s=>s.toLowerCase().normalize('NFC').replace(/[\s._-]+/g,'');
  const tabs=[$('#catalogLink'),$('#promptLink'),$('#downloadsLink')],groupButtons=[...document.querySelectorAll('.groups button')];
  const contents=card=>card.querySelector('template').content.textContent;
  const cache=new Map([...shelf.querySelectorAll('.item')].map(c=>[c,norm(c.closest('.column').querySelector('h2').textContent+' '+c.querySelector('h3').textContent+' '+c.querySelector('p').textContent+' '+contents(c))]));
  let group='all';
  function arrows(){
    $('#prev').disabled=shelf.scrollLeft<2;
    $('#next').disabled=shelf.scrollLeft+shelf.clientWidth>=shelf.scrollWidth-2;
  }
  function filter(){
    const term=norm(q.value);
    let n=0,total=0;
    for(const [index,c] of columns.entries()){
      const matches=(!col.value||Number(col.value)===index+1)&&(group==='all'||group===c.dataset.group);
      let count=0;
      for(const card of c.querySelectorAll('.item')){
        card.hidden=!matches||(!!kind.value&&kind.value!==card.dataset.kind)||!cache.get(card).includes(term);
        if(!card.hidden)count++;
      }
      c.hidden=!count;
      c.querySelector('.coltop span').textContent=count;
      if(count){n++;total+=count}
    }
    $('#result').textContent=n+'개 주제 · '+total+'개 카드';
    $('#empty').hidden=!!n;
    shelf.hidden=!n;
    shelf.scrollLeft=0;shelf.scrollTop=0;
    groupButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.group===group)));
    const current=!$('#downloads').hidden?2:kind.value==='프롬프트'?1:0;
    tabs.forEach((t,i)=>{if(i===current)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')});
    arrows();
  }
  function reset(){group='all';col.value=kind.value=q.value=''}
  function view(){
    const pos=location.hash.match(/^#section-([1-9]|1\d|20)$/);
    const dl=location.hash==='#downloads';
    $('#downloads').hidden=!dl;$('#catalog').hidden=dl;
    reset();
    if(pos)col.value=pos[1];
    if(location.hash==='#prompts')kind.value='프롬프트';
    filter();
    if(location.hash)document.querySelector('.modes').scrollIntoView({block:'start'});
  }
  function change(){
    filter();
    history.replaceState(null,'',kind.value==='프롬프트'?'#prompts':'#catalog');
  }
  $('#reset').onclick=()=>{reset();change();q.focus()};
  groupButtons.forEach(b=>{b.onclick=()=>{group=b.dataset.group;col.value='';change()}});
  [q,kind,col].forEach(el=>el.addEventListener(el===q?'input':'change',()=>{if(el===col)group='all';change()}));
  tabs.forEach(t=>t.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();
    if(t.hash!==location.hash)history.pushState(null,'',t.hash);
    view();
  }));
  $('#prev').onclick=()=>slide(-1);$('#next').onclick=()=>slide(1);
  function slide(n){const c=columns.find(x=>!x.hidden);if(c)shelf.scrollBy({left:n*(c.offsetWidth+18),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
  const dialog=$('#reader'),paper=$('#paper'),save=$('#saveBody'),copy=$('#copyBody');
  let active,returnTo;
  function showDetail(button){
    const card=document.getElementById('card-'+button.dataset.card);
    if(!card)return;
    active=card;returnTo=button;
    $('#readerFrom').textContent=card.closest('.column').querySelector('h2').textContent+'  ·  '+card.dataset.kind;
    $('#readerTitle').textContent=card.querySelector('h3').textContent;
    $('#readStatus').textContent='';
    paper.replaceChildren(card.querySelector('template').content.cloneNode(true));
    const file=card.querySelector('[data-file]');
    if(file){save.dataset.file=file.dataset.file;save.hidden=false;save.textContent=card.dataset.kind+' 받기 ↓';save.disabled=file.disabled}
    else {delete save.dataset.file;save.hidden=true}
    copy.textContent=card.dataset.kind==='프롬프트'?'프롬프트 복사':'본문 복사';
    $('#readHint').textContent=file?(card.dataset.kind==='ZIP'?'압축 파일 목록':card.dataset.kind==='MD'?'문서 본문':'내용 미리보기 · 일부 발췌'):'';
    dialog.showModal();paper.scrollTop=0;paper.focus({preventScroll:true});
  }
  async function copyText(card,button){
    const s=contents(card);
    try{await navigator.clipboard.writeText(s)}
    catch{
      if(!dialog.open)showDetail(card.querySelector('.inspect'));
      const r=document.createRange();r.selectNodeContents(paper);
      const sel=getSelection();sel.removeAllRanges();sel.addRange(r);
      $('#readStatus').textContent='선택된 본문을 복사하세요.';return;
    }
    const before=button.textContent;button.textContent='복사 완료';
    setTimeout(()=>{if(button.textContent==='복사 완료')button.textContent=before},1700);
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button');if(!btn)return;
    if(btn.matches('.inspect'))showDetail(btn);
    if(btn.matches('.copy'))copyText(btn.closest('.item'),btn);
  });
  copy.onclick=()=>copyText(active,copy);
  $('#closeReader').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{returnTo?.focus({preventScroll:true})});
  shelf.addEventListener('scroll',arrows,{passive:true});
  addEventListener('resize',arrows);
  addEventListener('hashchange',view);view();
})();