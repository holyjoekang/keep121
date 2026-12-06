import * as THREE from './vendor/three.module.min.js';
import {makeGarden, stops} from './garden-model.js';

export function mountScene(stage) {
  const host = stage.querySelector('.scene-canvas');
  const renderer = new THREE.WebGLRenderer({alpha:true, antialias:true, powerPreference:'low-power'});
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-12,12,9,-9,.1,100);
  const positions=[],colors=[];
  const color = new THREE.Color();
  for (const face of makeGarden()) {
    color.set(face.color);
    for(let i=1;i<face.points.length-1;i++) {
      positions.push(...face.points[0],...face.points[i],...face.points[i+1]);
      for(let j=0;j<3;j++) colors.push(color.r,color.g,color.b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  scene.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','3D 정원: 좌우 방향키 또는 마우스 드래그로 시점을 바꿀 수 있습니다.');
  canvas.setAttribute('role','group'); canvas.tabIndex=0;
  const pins=[...stage.querySelectorAll('[data-stop]')];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let azimuth=.57,tilt=.57,auto=!motion.matches,visible=true,raf=0,last=0,drag=null,dead=false,direction=1;
  const autoButton=stage.querySelector('[data-auto]');
  const status=stage.querySelector('[role=status]');
  const projected=new THREE.Vector3();
  function syncAuto() { autoButton.setAttribute('aria-pressed',String(auto)); autoButton.textContent=auto?'회전 멈추기':'자동 회전'; }
  function render() {
    const w=host.clientWidth,h=host.clientHeight,aspect=w/h;
    const half=Math.max(10.6,8.1*aspect);
    camera.left=-half;camera.right=half;camera.top=half/aspect;camera.bottom=-half/aspect;
    camera.position.set(Math.sin(azimuth)*23,23*Math.tan(tilt),Math.cos(azimuth)*23);
    camera.lookAt(0,.6,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    renderer.render(scene,camera);
    for(const pin of pins) {
      const stop=stops.find(s=>s.id===pin.dataset.stop);
      projected.set(stop.x,stop.pinHeight+.25,stop.z).project(camera);
      pin.style.left=((projected.x+1)*50)+'%';pin.style.top=((1-projected.y)*50)+'%';
    }
  }
  function frame(now) {
    raf=0;
    if(dead||!visible||document.hidden)return;
    if(auto&&!motion.matches&&!drag) {
      azimuth+=Math.min((now-last)/1000,.06)*.035*direction;
      if(azimuth>1.02)direction=-1;
      if(azimuth<.12)direction=1;
      render();
    }
    last=now;
    if(auto&&!motion.matches)raf=requestAnimationFrame(frame);
  }
  function run() { if(!raf&&!dead&&visible&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame);} }
  function stop() {cancelAnimationFrame(raf);raf=0;}
  function manual() {auto=false;syncAuto();stop();}
  function resize() {
    if(!host.clientWidth||!host.clientHeight)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6,Math.sqrt(1500000/(host.clientWidth*host.clientHeight))));
    renderer.setSize(host.clientWidth,host.clientHeight,false);render();
  }
  const events=new AbortController(),opts={signal:events.signal};
  autoButton.addEventListener('click',()=>{auto=!auto;syncAuto();auto?run():stop();status.textContent=auto?'3D 정원이 천천히 회전합니다.':'회전을 멈췄습니다.';},opts);
  stage.querySelector('[data-reset]').addEventListener('click',()=>{manual();azimuth=.57;tilt=.57;render();status.textContent='처음 시점으로 돌아왔습니다.';},opts);
  for(const button of stage.querySelectorAll('[data-turn]'))button.addEventListener('click',()=>{manual();azimuth+=Number(button.dataset.turn)*.2;render();},opts);
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();manual();
    azimuth+=(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0);
    tilt=Math.max(.3,Math.min(.9,tilt+(e.key==='ArrowUp'?.08:e.key==='ArrowDown'?-.08:0)));render();
  },opts);
  canvas.addEventListener('pointerdown',e=>{manual();drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);},opts);
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return;
    azimuth+=(e.clientX-drag.x)*.005;
    if(e.pointerType!=='touch')tilt=Math.max(.3,Math.min(.9,tilt+(e.clientY-drag.y)*.003));
    drag={x:e.clientX,y:e.clientY};render();
  },opts);
  canvas.addEventListener('pointerup',()=>drag=null,opts);canvas.addEventListener('pointercancel',()=>drag=null,opts);
  motion.addEventListener('change',()=>{if(motion.matches)manual();},opts);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():run(),opts);
  const resizeObserver=new ResizeObserver(resize),intersection=new IntersectionObserver(([e])=>{visible=e.isIntersecting;visible?run():stop();});
  function cleanup() {
    if(dead)return;dead=true;stop();events.abort();resizeObserver.disconnect();intersection.disconnect();
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});renderer.dispose();canvas.remove();
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cleanup();stage.dataset.ready='false';stage.querySelector('.scene-controls').hidden=true;for(const p of pins){p.style.removeProperty('left');p.style.removeProperty('top');}status.textContent='공간 지도로 전환했습니다. 링크는 계속 사용할 수 있습니다.';},opts);
  window.addEventListener('pagehide',e=>{if(!e.persisted)cleanup();},opts);
  host.append(canvas);resize();stage.dataset.ready='true';stage.querySelector('.scene-controls').hidden=false;
  resizeObserver.observe(host);intersection.observe(stage);syncAuto();run();status.textContent='3D 정원을 불러왔습니다. 공간 이름을 누르면 이동합니다.';
}
