// Accessible progressive enhancement: source links work even if JS/dialog fails.
(() => {
 const dialog=document.getElementById('harry-lightbox');
 const links=[...document.querySelectorAll('.harry-photo-open')];
 if(!dialog?.showModal||!links.length)return;
 const img=dialog.querySelector('[data-preview]'),title=dialog.querySelector('h2'),credit=dialog.querySelector('[data-credit]'),source=dialog.querySelector('[data-source]'),position=dialog.querySelector('[data-position]'),error=dialog.querySelector('[data-error-message]');
 let index=0,trigger=null;
 function render(next){
   index=(next+links.length)%links.length;
   const link=links[index];
   title.textContent=link.dataset.title;
   credit.textContent=link.dataset.credit+' / Pexels';
   source.href=link.href;
   position.textContent=(index+1)+' / '+links.length;
   img.alt=link.querySelector('img').alt;
   error.hidden=true;img.hidden=false;img.src=link.dataset.full;
 }
 img.addEventListener('error',()=>{img.hidden=true;error.hidden=false;});
 for(const [i,link] of links.entries())link.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();trigger=link;render(i);dialog.showModal();dialog.querySelector('[data-close]').focus();
 });
 dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
 dialog.querySelector('[data-prev]').addEventListener('click',()=>render(index-1));
 dialog.querySelector('[data-next]').addEventListener('click',()=>render(index+1));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();render(index+1)}else if(e.key==='ArrowLeft'){e.preventDefault();render(index-1)}});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{trigger?.focus({preventScroll:true});trigger=null;});
 for(const link of links){const thumbnail=link.querySelector('img');const fail=()=>link.classList.add('photo-failed');thumbnail.addEventListener('error',fail);if(thumbnail.complete&&!thumbnail.naturalWidth)fail();}
})();
