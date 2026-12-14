import * as THREE from '../../assets/vendor/three.module.min.js';

const wrapIndex = (i,n) => ((i % n) + n) % n;
function element(tag, cls, value) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (value != null) node.textContent = value;
  return node;
}

export async function mountProfileOrbit(stage) {
  if (!stage || stage.dataset.orbitReady) return;
  const response = await fetch(new URL('../demos/profiles.json', import.meta.url));
  if (!response.ok) throw new Error('Profile collection unavailable');
  const profiles = (await response.json()).filter(p => /^[a-z0-9-]+$/.test(p.slug) && p.name && p.role && p.portrait);
  if (profiles.length < 3) throw new Error('Incomplete profile collection');
  const stylesheet = element('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('./profile-orbit.css?v=20261214', import.meta.url).href;
  await new Promise((resolve,reject) => {
    stylesheet.onload=resolve; stylesheet.onerror=reject;
    document.head.append(stylesheet);
  });
  const n=profiles.length;
  const head=element('div','orbit-head');
  head.append(element('strong','', '직업별 디자인'),element('span','orbit-label','12가지 디자인'));
  const viewport=element('div','orbit-viewport');
  const cards=profiles.map(p => {
    const card=element('a','orbit-card');
    card.href='demos/'+p.slug+'/';
    card.dataset.slug=p.slug;
    card.style.setProperty('--orbit-accent',p.theme?.[0] || '#23306b');
    card.setAttribute('aria-label',p.name+' · '+p.category+' 홈페이지 보기 (가상 전문가)');
    const photo=element('img','orbit-photo');
    photo.src=new URL('../demos/'+p.slug+'/'+p.portrait.path,import.meta.url).href;
    photo.alt='AI 생성 가상 인물 '+p.name;
    photo.width=240; photo.height=300; photo.decoding='async';
    photo.fetchPriority=p===profiles[0]?'high':'low';
    const copy=element('div','orbit-copy');
    copy.append(element('span','orbit-category',p.category),element('strong','orbit-name',p.name),element('span','orbit-role',p.role));
    const career=element('div','orbit-career');
    career.append(element('span','orbit-caption','핵심 경력'),element('strong','',p.career?.[0]?.[1] || p.org || p.role));
    copy.append(career);
    const metrics=element('div','orbit-metrics');
    for (const [value,label] of (p.metrics || []).slice(0,2)) {
      const metric=element('div','orbit-metric');
      metric.append(element('b','',value),element('span','',label));
      metrics.append(metric);
    }
    copy.append(metrics,element('span','orbit-link','프로필 보기 ↗'));
    card.append(photo,copy);
    viewport.append(card);
    return card;
  });
  // Keep the static portrait visible until the first carousel image is ready.
  await cards[0].querySelector('img').decode();
  const controls=element('div','orbit-controls');
  const previous=element('button','orbit-nav','‹');
  const next=element('button','orbit-nav','›');
  const play=element('button','orbit-play');
  for(const b of [previous,next,play]) b.type='button';
  previous.setAttribute('aria-label','이전 전문가'); next.setAttribute('aria-label','다음 전문가');
  const counter=element('span','orbit-counter');
  counter.setAttribute('aria-live','off');
  const status=element('span','orbit-sr');
  status.setAttribute('role','status');
  const footer=element('div','orbit-footer');
  const all=element('a','','전체 디자인 보기 →'); all.href='demos/';
  footer.append(element('span','','AI 생성 가상 인물 · 예시 경력'),all);
  controls.append(previous,counter,next,play);
  stage.classList.add('profile-orbit');
  stage.setAttribute('role','region');
  stage.setAttribute('aria-label','전문가 샘플 3D 회전 쇼케이스');
  stage.replaceChildren(head,viewport,controls,footer,status);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const camera=new THREE.PerspectiveCamera(40,1,.1,100);
  camera.position.set(0,0,12); camera.lookAt(0,0,0); camera.updateMatrixWorld();
  const ring=new THREE.Group();
  const objects=cards.map((_,i)=>{
    const node=new THREE.Object3D();
    const angle=i*2*Math.PI/n;
    node.position.set(4.9*Math.sin(angle),0,4.9*Math.cos(angle));
    ring.add(node); return node;
  });
  const pos=new THREE.Vector3();
  let current=0,target=0,from=0,started=0,raf=0,timer=0,auto=!motion.matches,visible=true,hover=false,focused=false;
  const active=()=>wrapIndex(target,n);
  function render() {
    ring.rotation.y=-current*2*Math.PI/n;
    ring.updateMatrixWorld(true);
    const w=viewport.clientWidth;
    if(!w)return;
    const frontDistance=12-4.9;
    objects.forEach((node,i)=>{
      node.getWorldPosition(pos);
      const depth=12-pos.z;
      const scale=frontDistance/depth;
      const angle=(i-current)*2*Math.PI/n;
      const near=Math.cos(angle);
      // Project actual Three.js orbit positions onto the HTML surface.
      pos.project(camera);
      const x=pos.x*w*.36;
      const card=cards[i];
      const front=i===active();
      card.style.transform='translate(-50%,-50%) translateX('+x.toFixed(2)+'px) scale('+scale.toFixed(3)+') rotateY('+(-Math.sin(angle)*26).toFixed(2)+'deg)';
      card.style.zIndex=String(Math.round((near+1)*100));
      card.style.opacity=near<.56?'0':front?'1':String(Math.max(.38,near*.72));
      card.style.visibility=near<.56?'hidden':'visible';
      card.style.pointerEvents=front?'auto':'none';
    });
  }
  function sync(announce=false) {
    const i=active();
    cards.forEach((card,j)=>{
      card.tabIndex=i===j?0:-1;
      if(i===j) card.removeAttribute('aria-hidden'); else card.setAttribute('aria-hidden','true');
    });
    stage.dataset.active=profiles[i].slug;
    counter.textContent=String(i+1).padStart(2,'0')+' / '+n;
    play.textContent=auto?'일시정지':'자동재생';
    play.setAttribute('aria-label',auto?'자동 회전 일시정지':'자동 회전 시작');
    play.setAttribute('aria-pressed',String(auto));
    if(announce)status.textContent=profiles[i].name+' · '+profiles[i].category;
  }
  function stopTimer(){clearTimeout(timer);timer=0;}
  function schedule(){
    stopTimer();
    if(auto&&!motion.matches&&visible&&!document.hidden&&!hover&&!focused)
      timer=setTimeout(()=>go(1,false),2500);
  }
  function frame(now){
    raf=0;
    const t=Math.min(1,(now-started)/600);
    current=from+(target-from)*(1-Math.pow(1-t,3));
    render();
    if(t<1 && visible && !document.hidden)raf=requestAnimationFrame(frame);
    else {current=target;render();schedule();}
  }
  function go(delta,manual){
    stopTimer();cancelAnimationFrame(raf);raf=0;
    if(manual)auto=false;
    from=current; target+=delta;
    sync(manual);
    if(motion.matches||!visible||document.hidden){current=target;render();schedule();return;}
    started=performance.now();raf=requestAnimationFrame(frame);
  }
  previous.addEventListener('click',()=>go(-1,true));
  next.addEventListener('click',()=>go(1,true));
  play.addEventListener('click',()=>{
    auto=!auto&&!motion.matches;
    sync();schedule();
  });
  stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;stopTimer();}});
  stage.addEventListener('pointerleave',()=>{hover=false;schedule();});
  viewport.addEventListener('focusin',()=>{focused=true;stopTimer();});
  viewport.addEventListener('focusout',()=>{focused=false;schedule();});
  stage.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      const wasCard=viewport.contains(document.activeElement);
      go(e.key==='ArrowLeft'?-1:1,true);
      if(wasCard)cards[active()].focus({preventScroll:true});
    }
  });
  let touch=null;
  viewport.addEventListener('touchstart',e=>{touch=e.touches[0];},{passive:true});
  viewport.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)go(dx<0?1:-1,true);
    touch=null;
  },{passive:true});
  function suspend(){
    stopTimer();cancelAnimationFrame(raf);raf=0;
    current=target;render();
  }
  motion.addEventListener('change',()=>{
    if(motion.matches){auto=false;suspend();}
    play.disabled=motion.matches;sync();schedule();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else schedule();});
  new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(!visible)suspend();else schedule();
  }).observe(stage);
  new ResizeObserver(render).observe(viewport);
  play.disabled=motion.matches;
  sync();render();schedule();
  stage.dataset.orbitReady='true';
}

