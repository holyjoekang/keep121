'use strict';
(function(){
const $=id=>document.getElementById(id);
const photoIds={ai:36169772,digital:28785252,culture:6281030,money:7567556,world:9796748,life:5693378,slang:4350223,travel:21695524,food:15481459,science:32213405};
const photo=(id,w)=>'https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w='+w;
const panels=[['fontBtn','fontPanel'],['menuBtn','menuPanel']];function close(){for(const [b,p] of panels){$(p).hidden=true;$(b).setAttribute('aria-expanded','false')}}for(const [b,p] of panels)$(b).addEventListener('click',()=>{const open=$(p).hidden;close();$(p).hidden=!open;$(b).setAttribute('aria-expanded',String(open))});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
$('todayLabel').textContent=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',weekday:'short'}).format(new Date());
function fallback(img){if(img.dataset.fallback&&!img.dataset.failed){img.dataset.failed='1';img.src=img.dataset.fallback}else if(img.classList.contains('topic-photo')){img.remove();return}}
document.querySelectorAll('img[data-fallback]').forEach(img=>{img.addEventListener('error',()=>fallback(img));if(img.complete&&!img.naturalWidth)fallback(img)});
function enhance(){for(const b of document.querySelectorAll('#topics [data-topic]')){if(b.dataset.photoAdded)continue;const id=photoIds[b.dataset.topic];if(!id)continue;b.dataset.photoAdded='1';const img=document.createElement('img');img.className='topic-photo';img.alt='';img.width=240;img.height=160;img.loading='lazy';img.decoding='async';img.addEventListener('load',()=>b.classList.add('has-photo'));img.addEventListener('error',()=>{img.remove();b.classList.remove('has-photo')});img.src=photo(id,300);b.prepend(img)}}enhance();new MutationObserver(enhance).observe($('topics'),{childList:true,subtree:true});
fetch('images/photo-credits.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(rows=>{const out=$('photoCredits');for(const x of rows){const a=document.createElement('a');a.textContent=x.photographer+' · Pexels';a.href=x.source;a.target='_blank';a.rel='noopener noreferrer';out.append(a)}}).catch(()=>{});
})();