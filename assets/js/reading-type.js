/* Shared Keep Family reading preferences; runs before paint, binds after DOM ready. */
(function(){
'use strict';
const key='keepnews_font_size',sizes=['small','normal','large','xlarge','max'],labels=['작게','보통','크게','아주크게','최대크게'],px=[16,18,20,22,24];
const valid=v=>sizes.includes(v)?v:'normal';
let initial='normal';try{initial=valid(localStorage.getItem(key))}catch{}
document.documentElement.dataset.font=initial;
function apply(value,persist){const v=valid(value);document.documentElement.dataset.font=v;let stored=true;
if(persist){try{localStorage.setItem(key,v)}catch{stored=false}}
document.querySelectorAll('[data-reading-panel] [data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===v)));
document.querySelectorAll('[data-reading-status]').forEach(el=>{el.textContent=labels[sizes.indexOf(v)]+' · '+px[sizes.indexOf(v)]+'px · '+(stored?'이 브라우저에 저장':'현재 방문에만 적용')});
}
function close(panel,focus){if(!panel||panel.hidden)return;panel.hidden=true;const trigger=document.querySelector('[data-reading-toggle][aria-controls="'+panel.id+'"]');if(trigger){trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus()}}
function init(){apply(document.documentElement.dataset.font,false);
for(const panel of document.querySelectorAll('[data-reading-panel]')){
panel.addEventListener('click',e=>{const b=e.target.closest('[data-size]');if(b&&panel.contains(b)){apply(b.dataset.size,true);return}if(e.target.closest('[data-reading-close]'))close(panel,true)});
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(panel,true);return}const b=e.target.closest('[data-size]');if(!b)return;const i=sizes.indexOf(b.dataset.size);let j=i;if(e.key==='ArrowRight')j=Math.min(4,i+1);else if(e.key==='ArrowLeft')j=Math.max(0,i-1);else if(e.key==='Home')j=0;else if(e.key==='End')j=4;else return;e.preventDefault();apply(sizes[j],true);panel.querySelector('[data-size="'+sizes[j]+'"]').focus()});
}
document.addEventListener('click',e=>{if(e.target.closest('[data-reading-toggle]')||e.target.closest('[data-reading-panel]'))return;document.querySelectorAll('[data-reading-panel]:not([hidden])').forEach(p=>close(p,false))});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('[data-reading-panel]:not([hidden])').forEach(p=>close(p,true))},true);
window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue,false)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();