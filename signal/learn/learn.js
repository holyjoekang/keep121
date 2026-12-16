'use strict';
(() => {
  const all = selector => Array.from(document.querySelectorAll(selector));
  const one = selector => document.querySelector(selector);
  const units = all('.unit'), items=all('.period'), filters=all('#days button');
  let selected;
  function choose(day) {
    selected=day;
    for(const b of filters)b.setAttribute('aria-pressed', String(b.dataset.day===day));
    for(const u of units)u.hidden=u.dataset.day!==day;
  }
  function refresh() {
    let done=[];
    try{
      const saved=JSON.parse(localStorage.getItem('ks.saleslab.v1')||'{}');
      done=Array.isArray(saved?.done)?saved.done:[];
    }catch{one('#storageNote').textContent='이 브라우저에서 진도를 읽을 수 없습니다.'}
    const left=items.filter(a=>!done.includes(a.dataset.key));
    const completed=items.length-left.length;
    one('#completed').textContent=completed+' / 16교시';
    one('#done').value=completed;
    const next=left[0];
    one('#start').href=next?next.href:'../sales-lab/#/notes';
    one('#start').textContent=!next?'실습 노트 검토하기 →':completed?'이어서 실습하기 →':'1교시 시작하기 →';
    for (const a of items) {
      const finished=done.includes(a.dataset.key);
      a.classList.toggle('finished',finished);
      a.querySelector('b').textContent=finished?'완료 · 다시 보기 →':'실습 열기 →';
    }
    for(const u of units)u.querySelector('.count').textContent=u.querySelectorAll('.finished').length+' / 2';
    if(!selected)choose((next||items[0]).closest('.unit').dataset.day);
    one('#days').hidden=false;
  }
  filters.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.day)));
  addEventListener('pageshow',refresh);
  addEventListener('storage',e=>{if(!e.key||e.key==='ks.saleslab.v1')refresh()});
  refresh();
})();
