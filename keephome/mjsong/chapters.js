const viewport = document.querySelector('.chapter-viewport');
const chapters = [...viewport.querySelectorAll(':scope > .chapter')];
const desktop = matchMedia('(min-width: 1024px) and (min-height: 620px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const rail = document.querySelector('.chapter-rail');
const pagination = document.querySelector('.chapter-pagination');
const nextButton = document.querySelector('.chapter-next');
const modeButton = document.querySelector('.scroll-mode');
const announcement = document.querySelector('.chapter-announcement');
let active = 0, paging = true, observer, scrollFrame = 0, gestureLocked = false;
let quietTimer = 0, transitionTimer = 0, transitioning = false, lastWheel = 0;
const railLinks = chapters.map((chapter,index) => {
  const link = document.createElement('a');
  link.href = '#' + chapter.id;
  link.setAttribute('aria-label', String(index+1).padStart(2,'0') + ' ' + chapter.dataset.label);
  const label = document.createElement('span');
  label.textContent = chapter.dataset.label;
  link.append(label);rail.append(link);
  return link;
});
chapters.forEach(chapter => {
  const items = [...chapter.querySelectorAll('.eyebrow,h1,h2,.hero-role,.hero-description,.hero-links,.hero-proposal,.card,.timeline article,.rooms-gallery,.rooms-directory,.closing-email,.rooms-editorial figure')];
  items.forEach((item,index) => {
    // Avoid nested transforms on complete cards and the interactive 3D canvas.
    if(item.parentElement.closest('.card,.timeline'))return;
    item.classList.add('reveal-item');
    item.style.setProperty('--reveal-order',String(Math.min(index,5)));
  });
});
function scrollTop(){return desktop.matches ? viewport.scrollTop : window.scrollY;}
function chapterTop(chapter){
  const base = desktop.matches ? viewport.getBoundingClientRect().top : 0;
  return chapter.getBoundingClientRect().top - base + scrollTop();
}
function viewportHeight(){return desktop.matches ? viewport.clientHeight : window.innerHeight;}
function setActive(index){
  if(index<0 || index>=chapters.length)return;
  const changed = active!==index;
  active=index;
  document.body.dataset.chapterTone=chapters[index].dataset.tone;
  document.body.dataset.chapter=chapters[index].id;
  railLinks.forEach((link,i)=>i===index?link.setAttribute('aria-current','page'):link.removeAttribute('aria-current'));
  document.querySelectorAll('.chapter-header .nav a').forEach(link=>{
    if(link.hash === '#' + chapters[index].id)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  document.querySelector('.chapter-current').textContent=String(index+1).padStart(2,'0');
  document.querySelector('.chapter-progress i').style.transform='scaleX('+((index+1)/chapters.length)+')';
  nextButton.disabled=index===chapters.length-1;
  nextButton.setAttribute('aria-label',index===chapters.length-1?'마지막 화면':'다음 화면: '+chapters[index+1].dataset.label);
  if(changed)announcement.textContent=(index+1)+' / '+chapters.length+' · '+chapters[index].dataset.label;
}
function updateActive(){
  scrollFrame=0;
  const top=scrollTop(), line=top+viewportHeight()*.38;
  let index=0;
  chapters.forEach((chapter,i)=>{if(chapterTop(chapter)<=line)index=i;});
  setActive(index);
}
function queueUpdate(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateActive);}
function unlock(){
  if(!transitioning && performance.now()-lastWheel>=180)gestureLocked=false;
}
function moveTo(index,{historyEntry=false,focus=false}={}){
  index=Math.max(0,Math.min(chapters.length-1,index));
  const chapter=chapters[index];
  gestureLocked=true;transitioning=true;
  clearTimeout(transitionTimer);
  (desktop.matches?viewport:window).scrollTo({top:chapterTop(chapter),behavior:reduced.matches?'instant':'smooth'});
  if(historyEntry && location.hash!=='#'+chapter.id)history.pushState(null,'','#'+chapter.id);
  chapter.classList.add('is-visible');
  transitionTimer=setTimeout(()=>{
    transitioning=false;unlock();updateActive();
    if(location.hash!=='#'+chapter.id)history.replaceState(null,'','#'+chapter.id);
    if(focus){
      const heading=chapter.querySelector('h1,h2');
      heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});
    }
  },reduced.matches?50:900);
}
function hashIndex(){const hash=location.hash==='#myai'?'#requests':location.hash;return chapters.findIndex(chapter=>'#'+chapter.id===hash);}
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  const index=chapters.findIndex(chapter=>'#'+chapter.id===link.hash);
  if(index<0)return;
  event.preventDefault();moveTo(index,{historyEntry:true,focus:true});
});
nextButton.addEventListener('click',()=>moveTo(active+1,{historyEntry:true,focus:true}));
modeButton.addEventListener('click',()=>{
  paging=!paging;gestureLocked=false;transitioning=false;clearTimeout(transitionTimer);
  modeButton.setAttribute('aria-pressed',String(paging));modeButton.textContent=paging?'한 화면씩':'자유 스크롤';
  modeButton.title=paging?'자유 스크롤로 변경':'한 화면씩 이동으로 변경';
});
function nestedScrollerCanMove(target,dy){
  for(let node=target instanceof Element?target:null;node&&node!==viewport;node=node.parentElement){
    if(node.scrollHeight<=node.clientHeight+2)continue;
    const overflow=getComputedStyle(node).overflowY;
    if(!['auto','scroll'].includes(overflow))continue;
    if(dy>0?node.scrollTop+node.clientHeight<node.scrollHeight-2:node.scrollTop>2)return true;
  }
  return false;
}
viewport.addEventListener('wheel',event=>{
  if(!desktop.matches || !paging || event.ctrlKey || event.metaKey || Math.abs(event.deltaX)>Math.abs(event.deltaY) || !event.deltaY)return;
  if(event.target.closest('input,select,textarea,[contenteditable=true]') || nestedScrollerCanMove(event.target,event.deltaY))return;
  lastWheel=performance.now();clearTimeout(quietTimer);quietTimer=setTimeout(unlock,190);
  if(gestureLocked){event.preventDefault();return;}
  const top=scrollTop(),height=viewportHeight(),direction=Math.sign(event.deltaY);
  let index=0;
  chapters.forEach((chapter,i)=>{if(chapterTop(chapter)<=top+8)index=i;});
  const start=chapterTop(chapters[index]),end=start+chapters[index].offsetHeight;
  // Long content remains naturally scrollable, including at zoomed text sizes.
  if(direction>0 && top+height<end-3)return;
  if(direction<0 && top>start+3)return;
  event.preventDefault();
  const target=index+direction;
  if(target>=0 && target<chapters.length)moveTo(target);
},{passive:false});
document.addEventListener('keydown',event=>{
  if(event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return;
  if(event.target.closest('input,textarea,select,[contenteditable=true],dialog,[role=dialog]'))return;
  if(!desktop.matches || !paging)return;
  const forward=['PageDown','ArrowDown'],back=['PageUp','ArrowUp'];
  if(forward.includes(event.key)||back.includes(event.key)){
    event.preventDefault();
    if(transitioning)return;
    // Arrow keys can still read the overflow of a tall chapter.
    const dy=forward.includes(event.key)?1:-1,top=scrollTop(),start=chapterTop(chapters[active]);
    const end=start+chapters[active].offsetHeight,step=event.key.startsWith('Page')?viewportHeight()*.8:80;
    if(dy>0&&top+viewportHeight()<end-4){viewport.scrollBy({top:Math.min(step,end-viewportHeight()-top),behavior:reduced.matches?'instant':'smooth'});return;}
    if(dy<0&&top>start+4){viewport.scrollBy({top:-Math.min(step,top-start),behavior:reduced.matches?'instant':'smooth'});return;}
    moveTo(active+dy,{historyEntry:true,focus:true});
  }else if(event.key==='Home'||event.key==='End'){
    event.preventDefault();moveTo(event.key==='Home'?0:chapters.length-1,{historyEntry:true,focus:true});
  }
});
function configure(){
  observer?.disconnect();
  observer=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('is-visible',entry.isIntersecting);
  },{root:desktop.matches?viewport:null,threshold:0,rootMargin:'-8% 0px -8% 0px'});
  chapters.forEach(chapter=>observer.observe(chapter));
  modeButton.hidden=!desktop.matches;
  queueUpdate();
}
document.documentElement.classList.add('chapters-enhanced');
rail.hidden=false;pagination.hidden=false;
document.querySelector('.chapter-total').textContent=String(chapters.length).padStart(2,'0');
viewport.addEventListener('scroll',queueUpdate,{passive:true});window.addEventListener('scroll',queueUpdate,{passive:true});
desktop.addEventListener('change',()=>{
  const index=active;
  configure();
  (desktop.matches?viewport:window).scrollTo({top:chapterTop(chapters[index]),behavior:'instant'});
});
window.addEventListener('resize',queueUpdate,{passive:true});
window.addEventListener('popstate',()=>{const index=hashIndex();if(index>=0)moveTo(index);});
window.addEventListener('hashchange',()=>{const index=hashIndex();if(index>=0)moveTo(index);});
// A gentle pointer response belongs only to the portrait and never runs on touch devices.
const portrait=document.querySelector('.hero-portrait');
portrait.addEventListener('pointermove',event=>{
  if(!finePointer.matches || reduced.matches)return;
  const bounds=portrait.getBoundingClientRect();
  portrait.style.setProperty('--tilt-y',((event.clientX-bounds.left)/bounds.width-.5)*5+'deg');
  portrait.style.setProperty('--tilt-x',-((event.clientY-bounds.top)/bounds.height-.5)*4+'deg');
});
portrait.addEventListener('pointerleave',()=>{
  portrait.style.setProperty('--tilt-x','0deg');portrait.style.setProperty('--tilt-y','0deg');
});
configure();setActive(0);chapters[0].classList.add('is-visible');
const initial=hashIndex();
if(initial>=0)requestAnimationFrame(()=>moveTo(initial));
