document.documentElement.classList.add('js');
const menu=document.querySelector('.menu'),nav=document.querySelector('#navigation');
menu.hidden=false;
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
nav.addEventListener('click',event=>{if(event.target.closest('a')){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');menu.focus();}});
const mobileMenu=matchMedia('(max-width:1023px)');
function closeMenu(){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}
document.addEventListener('click',event=>{if(!event.target.closest('.site-header'))closeMenu();});
mobileMenu.addEventListener('change',closeMenu);
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.body.classList.add('motion-ready');
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.08});
 document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
}
const form=document.querySelector('.filters');
if(form){
 const search=document.querySelector('#search'),year=document.querySelector('#year'),topic=document.querySelector('#topic'),records=[...document.querySelectorAll('.records>.record')],count=document.querySelector('.result-count'),empty=document.querySelector('.empty');
 const initial=new URLSearchParams(location.search).get('topic');
 if(initial&&[...topic.options].some(option=>option.value===initial))topic.value=initial;
 function filter(){const query=search.value.trim().toLocaleLowerCase();let shown=0;records.forEach(record=>{const visible=(!year.value||record.dataset.year===year.value)&&(!topic.value||record.dataset.topic===topic.value)&&(!query||record.textContent.toLocaleLowerCase().includes(query));record.hidden=!visible;if(visible)shown++;});count.textContent=`전체 ${records.length}건 중 ${shown}건`;empty.hidden=shown>0;}
 form.hidden=false;form.addEventListener('submit',event=>event.preventDefault());form.addEventListener('input',filter);form.addEventListener('change',filter);form.addEventListener('reset',()=>requestAnimationFrame(filter));filter();
}
