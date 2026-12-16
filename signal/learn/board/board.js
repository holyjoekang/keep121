'use strict';
(()=>{
  const $=s=>document.querySelector(s), q=$('#query'), kind=$('#kind'), col=$('#col'), shelf=$('#shelf');
  const columns=Array.from(document.querySelectorAll('.column'));
  const norm=s=>s.toLowerCase().normalize('NFC').replace(/[\s._-]+/g,'');
  const tabs=[$('#originalLink'),$('#catalogLink'),$('#downloadsLink')];
  let needle='', source='', originCard=null;
  function arrows(){
    $('#prev').disabled=shelf.scrollLeft<2;
    $('#next').disabled=shelf.scrollLeft+shelf.clientWidth>=shelf.scrollWidth-2;
  }
  function filter(reset=true){
    let n=0,total=0;
    const term=norm(q.value);
    for (const [index,c] of columns.entries()){
      const matches=!col.value||Number(col.value)===index+1;
      let count=0;
      for(const card of c.querySelectorAll('.item')){
        card.hidden= !matches || !!kind.value && kind.value!==card.dataset.kind ||
         !norm(c.querySelector('h2').textContent+' '+card.textContent).includes(term);
        if(!card.hidden){count++;total++}
      }
      c.hidden=!count;
      if(count)n++;
    }
    $('#result').textContent=n+'개 열 · '+total+'개 안내 카드';
    $('#empty').hidden=!!n;
    shelf.hidden=!n;
    if(reset){shelf.scrollLeft=0;shelf.scrollTop=0}
    arrows();
  }
  function view(){
    const pos=location.hash.match(/^#section-([1-9]|1\d|20)$/);
    const lookup=!!pos||location.hash==='#catalog';
    const download=location.hash==='#downloads';
    $('#downloads').hidden=!download;
    $('#original').hidden=lookup||download;$('#catalog').hidden=!lookup;
    tabs.forEach((a,i)=>{if(i===(download?2:Number(lookup)))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    if(pos){col.value=pos[1];kind.value=q.value='';filter()}
    else if(lookup){
      filter(false);
      if(originCard&&!originCard.closest('article').hidden){originCard.focus({preventScroll:true});originCard.scrollIntoView({block:'nearest',inline:'nearest'});originCard=null;return}
    }
    $('#notice').hidden=lookup||!needle;
    if(location.hash)document.querySelector('.modes').scrollIntoView({block:'start'});
  }
  $('#reset').onclick=()=>{q.value=kind.value=col.value='';filter();q.focus();history.replaceState(null,'','#catalog')};
  [q,kind,col].forEach(el=>el.addEventListener(el===q?'input':'change',()=>{filter();history.replaceState(null,'','#catalog')}));
  $('#prev').onclick=()=>slide(-1);$('#next').onclick=()=>slide(1);
  function slide(n){const c=columns.find(x=>!x.hidden);if(c)shelf.scrollBy({left:n*(c.offsetWidth+18),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
  shelf.addEventListener('scroll',arrows,{passive:true});
  addEventListener('resize',arrows);
  shelf.addEventListener('click',e=>{
    const a=e.target.closest('a.source');
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();originCard=a;
    const section=a.closest('section');
    source=section.querySelector('h2').textContent;
    needle=a.closest('article').querySelector('h3').textContent;
    const bySection=a.closest('article').dataset.kind==='참여'||needle.startsWith('강사용 압축 파일');
    $('#where').textContent=source+' 열';
    $('#keyword').textContent=needle;
    $('#copy').hidden=bySection;
    $('#notice p').textContent=bySection?'아래 원본 보드에서 해당 열을 확인하세요.':'패들렛 검색창에 자료명을 붙여넣고 해당 카드를 여세요.';
    $('#copy').textContent='자료명 복사';
    location.hash='original';
  });
  $('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(needle);$('#copy').textContent='복사 완료'}
    catch{const r=document.createRange();r.selectNodeContents($('#keyword'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);$('#copy').textContent='선택한 자료명 복사'}
  };
  tabs[0].addEventListener('click',()=>{needle='';$('#notice').hidden=true});
  tabs[1].addEventListener('click',()=>{originCard=null});
  addEventListener('hashchange',view);view();
})();
