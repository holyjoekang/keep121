/* KeepSignal AX 전환교육 — data.json(scripts/signal_ax/build.py 생성)을 읽어 도입 과정·과정·실습실을 그린다 */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>'<svg class="ico" aria-hidden="true"><use href="#i-'+n+'"></use></svg>';
const serial=n=>String(n).padStart(2,'0');
const tg=document.querySelector('.menu-toggle'),nav=$('site-nav');
if(tg&&nav){tg.onclick=()=>{const o=nav.classList.toggle('open');tg.setAttribute('aria-expanded',String(o))};nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');tg.setAttribute('aria-expanded','false')}})}
fetch('data.json',{cache:'no-cache'}).then(r=>r.json()).then(init).catch(()=>{$('axLoading').textContent='내용을 불러오지 못했습니다. 새로고침해 주세요.'});

function init(D){
  $('axLoading').hidden=true;
  const P=D.program,L=D.lab,lessons=L.lessons.map(r=>({cat:r[0],title:r[1],tool:r[2],prompt:r[3],hint:r[4]})),cats=L.categories;
  $('axEdition').textContent=Object.keys(cats).length+'개 주제 · '+lessons.length+'개 실습';
  // 01 도입 과정
  $('axProcess').innerHTML=P.process.map(s=>'<article class="ax-step"><div class="ax-step-top"><span class="ax-no">'+esc(s.no)+'</span><span class="ax-period">'+esc(s.period)+'</span></div><span class="ax-stage">'+esc(s.stage)+'</span><h3>'+esc(s.title)+'</h3><p>'+esc(s.desc)+'</p><ul>'+s.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul><div class="ax-out"><b>산출물</b>'+esc(s.output)+'</div>'+(s.link?'<a class="btn'+(s.no==='01'?' primary':'')+'" href="'+esc(s.link[1])+'">'+esc(s.link[0])+' →</a>':'')+'</article>').join('');
  // 02 과정·요금
  $('axPrograms').innerHTML=P.programs.map(p=>'<article class="ax-plan'+(p.featured?' featured':'')+'"><span class="tag">'+esc(p.period)+'</span><h3>'+esc(p.name)+'</h3><p class="small">'+esc(p.who)+'</p><p class="ax-price">'+esc(p.price)+' <small>/ 출시 가설</small></p><ul>'+p.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul></article>').join('');
  $('axPriceNote').textContent=P.priceNote;
  $('axRules').innerHTML=P.rules.map(r=>'<div><strong>'+esc(r[0])+'</strong><p>'+esc(r[1])+'</p></div>').join('');
  document.querySelectorAll('[data-contact]').forEach(a=>a.href=P.contact);
  // 팁
  $('axTips').innerHTML=L.tips.map(t=>'<div><strong>'+esc(t[0])+'</strong><p>'+esc(t[1])+'</p></div>').join('');
  // 히어로 미리보기
  const featured=L.featured;let slide=0,opened=null,timer;const selected=new Set();
  function renderSample(){const l=lessons[featured[slide]],[label,glyph]=cats[l.cat];$('sample').innerHTML='<div class="plate-label">'+icon(glyph)+esc(label)+' &nbsp;/&nbsp; '+serial(slide+1)+' · '+serial(featured.length)+'</div><h2>'+esc(l.title)+'</h2><p class="excerpt">'+esc(l.prompt)+'</p>'}
  $('prev').onclick=()=>{slide=(slide-1+featured.length)%featured.length;renderSample()};
  $('next').onclick=()=>{slide=(slide+1)%featured.length;renderSample()};
  $('sampleCopy').onclick=()=>copyLesson(featured[slide]);
  // 실습실
  const chip=(id,label,glyph)=>'<button type="button" class="chip" data-cat="'+id+'" aria-pressed="false">'+icon(glyph)+esc(label)+'</button>';
  $('filters').innerHTML=chip('all','전체','grid')+Object.entries(cats).map(([id,[label,glyph]])=>chip(id,label,glyph)).join('');
  function renderLibrary(){
    const q=$('q').value.normalize('NFKC').toLocaleLowerCase('ko').trim().split(/\s+/).filter(Boolean);
    const m=lessons.map((l,id)=>({l,id})).filter(({l})=>{const h=[cats[l.cat][0],l.title,l.tool,l.prompt,l.hint].join(' ').normalize('NFKC').toLocaleLowerCase('ko');return(!selected.size||selected.has(l.cat))&&q.every(w=>h.includes(w))});
    $('filters').querySelectorAll('button').forEach(b=>{const c=b.dataset.cat;b.setAttribute('aria-pressed',String(c==='all'?!selected.size:selected.has(c)))});
    $('count').innerHTML='실습 <strong>'+m.length+'</strong>개';
    $('cards').innerHTML=m.map(({l,id})=>{const[label,glyph,tint,tone]=cats[l.cat];return '<article class="lab-card"><div class="card-body"><div class="badge-line"><span class="badge" style="--tint:'+tint+';--tone:'+tone+'">'+icon(glyph)+esc(label)+'</span><span class="serial">LAB / '+serial(id+1)+'</span></div><h3>'+esc(l.title)+'</h3><p>'+esc(l.prompt)+'</p></div><div class="card-actions"><button type="button" data-open="'+id+'" aria-label="'+esc(l.title)+' 전문 보기">'+icon('expand')+'전문 보기</button><button type="button" class="copy-btn" data-copy="'+id+'" aria-label="'+esc(l.title)+' 프롬프트 복사">'+icon('copy')+'복사</button></div></article>'}).join('');
    $('empty').hidden=m.length!==0;
  }
  $('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-cat]');if(!b)return;const k=b.dataset.cat;if(k==='all')selected.clear();else if(selected.has(k))selected.delete(k);else selected.add(k);renderLibrary()});
  $('q').addEventListener('input',renderLibrary);
  $('reset').onclick=()=>{selected.clear();$('q').value='';renderLibrary();$('q').focus()};
  $('cards').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.open!==undefined)openLesson(+b.dataset.open);if(b.dataset.copy!==undefined)copyLesson(+b.dataset.copy)});
  const toolLink=n=>{const[label,url]=L.destinations[n];return '<a class="text-action" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' 열기 '+icon('open')+'</a>'};
  function showDialog(label,body){$('dialogLabel').textContent=label;$('dialogBody').innerHTML=body;$('modalStatus').replaceChildren();if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0}
  function openLesson(id){opened=id;const l=lessons[id];showDialog('LAB / '+serial(id+1)+' · '+cats[l.cat][0],'<h2 id="dialogTitle">'+esc(l.title)+'</h2><div class="prompt-full">'+esc(l.prompt)+'</div><p class="hint">'+esc(l.hint)+'</p><div class="modal-foot"><button type="button" id="detailCopy" class="btn primary">'+icon('copy')+'프롬프트 복사</button>'+toolLink(l.tool)+'</div>');$('detailCopy').onclick=()=>copyLesson(id)}
  $('guideBtn').onclick=()=>{opened=null;showDialog('QUICK GUIDE','<h2 id="dialogTitle">실습은 이렇게 진행하세요</h2><ol class="guide-steps"><li><strong>내가 할 일을 고르세요.</strong><p>카테고리는 여러 개 선택할 수 있습니다. 검색어를 더해 원하는 사례를 찾으세요.</p></li><li><strong>카드의 프롬프트를 복사하세요.</strong><p>전문 보기에서 준비물과 결과를 확인할 기준도 볼 수 있습니다.</p></li><li><strong>AI 도구에 붙여넣고 실행하세요.</strong><p>카드에 적힌 도구를 열고 입력창에 붙여넣으세요. 자료가 필요한 실습은 먼저 자료를 첨부하세요.</p></li></ol><div class="tool-line">'+['ChatGPT','Gemini','Claude','NotebookLM'].map(toolLink).join('')+'</div>')};
  $('close').onclick=()=>$('modal').close();
  $('modal').addEventListener('click',e=>{if(e.target!==$('modal'))return;const b=$('modal').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('modal').close()});
  function notify(){clearTimeout(timer);const s=$('modal').open?$('modalStatus'):$('toast');s.textContent='프롬프트 전문을 복사했습니다.';timer=setTimeout(()=>{s.textContent=''},2400)}
  async function copyLesson(id){
    const text=lessons[id].prompt;
    try{if(!navigator.clipboard?.writeText)throw Error('no clipboard');await navigator.clipboard.writeText(text);notify();return}catch{
      const f=document.createElement('textarea'),prev=document.activeElement;f.value=text;f.className='sr';($('modal').open?$('modalStatus'):document.body).append(f);f.select();let ok=false;try{ok=document.execCommand('copy')}catch{}f.remove();prev?.focus({preventScroll:true});if(ok){notify();return}
      if(!$('modal').open||opened!==id)openLesson(id);f.className='copy-area';f.readOnly=true;f.setAttribute('aria-label','직접 복사할 프롬프트 전문');$('modalStatus').textContent='아래에서 선택된 전문을 직접 복사하세요.';$('modalStatus').append(f);f.focus();f.select()}
  }
  renderSample();renderLibrary();
}
})();
