const root = document.querySelector('#rooms');
const stage = root.querySelector('.rooms-stage');
const rooms = [
  {name:'집주인 소개', category:'ABOUT & PROFILE', href:'#about', description:'사람과 창업, 그리고 인생의 다음 장. 공개된 경력과 활동을 통해 송명주를 소개합니다.', x:-4.1,z:-3.2},
  {name:'창업 성장실', category:'STARTUP & GROWTH', href:'#startup', description:'창업 생태계의 현장에서 쌓아온 경험. 창업가의 성장을 돕고 가능성을 연결해 온 공개 활동을 만납니다.', x:0,z:-3.2},
  {name:'강의실', category:'LECTURES & SECOND ACT', href:'#lectures', description:'경험을 나누고 새로운 출발을 준비하는 시간. 4050 인생설계와 퇴직 준비에 관한 공개 교육과정을 소개합니다.', x:4.1,z:-3.2},
  {name:'나의 서재', category:'BOOKS & WRITING', href:'#library', description:'생각을 쌓고 경험을 나누는 서재. 저서와 창업, 인생설계에 관한 글이 머무는 공간입니다.', x:-4.1,z:1.4},
  {name:'일상의 방', category:'LIFE & MOMENTS', href:'#life', description:'일과 삶 사이, 오래 간직하고 싶은 순간들. 직접 고른 사진과 일상의 기록으로 채워갈 공간입니다.', x:0,z:1.4},
  {name:'미래의 방', category:'VISION & NEXT CHAPTER', href:'#vision', description:'축적된 경험에서 다음 가능성으로. 앞으로의 목표와 나누고 싶은 이야기를 본인의 목소리로 채워갑니다.', x:4.1,z:1.4},
  {name:'My AI', category:'KNOWLEDGE & CONNECTION', href:'#myai', description:'기록이 새로운 대화로 이어지는 가능성. 승인된 자료를 바탕으로 한 개인 AI 도우미의 확장 구상입니다. 현재는 미연동 상태입니다.', x:0,z:5.4}
];
let selected = 1;
let updateScene = () => {};
const links = [...root.querySelectorAll('[data-room]')];
const pinButtons = [];
function selectRoom(index) {
  selected = index;
  const room = rooms[index], number = String(index + 1).padStart(2, '0');
  root.querySelector('#room-name').textContent = room.name;
  root.querySelector('#room-category').textContent = room.category;
  root.querySelector('#room-description').textContent = room.description;
  root.querySelector('#room-number').textContent = number;
  root.querySelector('#room-count').textContent = number + ' / 07';
  const enter = root.querySelector('#room-enter');
  enter.href = room.href;
  enter.firstElementChild.textContent = room.name + ' 둘러보기';
  links.forEach((link, i) => i === index ? link.setAttribute('aria-current','true') : link.removeAttribute('aria-current'));
  pinButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  updateScene(index);
}
// Real anchor links remain usable with JavaScript or WebGL unavailable.
links.forEach((link, index) => {
  link.addEventListener('pointerenter', () => selectRoom(index));
  link.addEventListener('focus', () => selectRoom(index));
});
selectRoom(selected);

async function initGallery() {
  const THREE = await import('../assets/vendor/three.module.min.js');
  const host = root.querySelector('.rooms-canvas');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  host.append(renderer.domElement);
  const canvas = renderer.domElement;
  scene.add(new THREE.HemisphereLight(0xf2f8ff,0x7d9295,2.7));
  const sun = new THREE.DirectionalLight(0xfff2d7,4.2);
  sun.position.set(-6,18,9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:45});
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xc2e4ff,1.7);
  fill.position.set(8,5,-8);
  scene.add(fill);
  const mat = (color,extra={}) => new THREE.MeshStandardMaterial({color,roughness:.65,...extra});
  const ivory = mat(0xedece3), white = mat(0xf6f7f2), wood = mat(0xb7a184);
  const navy = mat(0x263f4d), teal = mat(0x326d70), brass = mat(0xc3a574,{metalness:.65,roughness:.35});
  const leaf = mat(0x45675b), darkLeaf = mat(0x294e49);
  const glass = mat(0xb1d5d8,{transparent:true,opacity:.2,roughness:.2,metalness:.15,depthWrite:false});
  const glow = mat(0xe0ce9e,{emissive:0xe0ce9e,emissiveIntensity:.6});
  const unitBox = new THREE.BoxGeometry(1,1,1);
  const group = new THREE.Group();
  scene.add(group);
  function box(parent,x,y,z,w,h,d,material) {
    const mesh = new THREE.Mesh(unitBox,material);
    mesh.position.set(x,y,z); mesh.scale.set(w,h,d);
    mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  function cylinder(parent,x,y,z,r,h,material,segments=32) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),material);
    mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  function plant(parent,x,z,scale=1) {
    const pot = cylinder(parent,x,.29*scale,z,.22*scale,.5*scale,ivory);
    cylinder(parent,x,.79*scale,z,.035*scale,.65*scale,wood,8);
    for(let i=0;i<5;i++){
      const a=i*2.4;
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(.27*scale,10,8),i%2?leaf:darkLeaf);
      mesh.scale.set(1,1.55,.7);mesh.position.set(x+Math.cos(a)*.15*scale,(1.04+i*.06)*scale,z+Math.sin(a)*.15*scale);
      mesh.castShadow=true;parent.add(mesh);
    }
    return pot;
  }
  function table(parent,x,z,w=1.6,d=.8) {
    box(parent,x,.82,z,w,.1,d,wood);
    for(const dx of [-w*.38,w*.38])for(const dz of [-d*.32,d*.32])box(parent,x+dx,.4,z+dz,.045,.8,.045,brass);
  }
  function chair(parent,x,z,rotation=0) {
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;parent.add(g);
    box(g,0,.43,0,.52,.13,.48,navy);box(g,0,.73,-.22,.52,.55,.08,navy);
    for(const a of [-.18,.18])for(const b of [-.16,.16])box(g,a,.2,b,.035,.4,.035,brass);
  }
  // A purpose-built exhibition model, not a reconstruction of the real institution.
  box(group,0,-.48,.7,14.2,.5,13.7,navy);
  box(group,0,-.19,.7,14.35,.08,13.85,brass);
  box(group,0,-.06,.7,14.15,.2,13.65,ivory);
  const floorLine = mat(0xc9cfca);
  for(let x=-6.7;x<=6.7;x+=1.1)box(group,x,.045,.7,.012,.008,13.4,floorLine);
  for(let z=-5.8;z<=7.3;z+=1.1)box(group,0,.045,z,13.9,.008,.012,floorLine);
  // Thin gold details, glass partitions and luminous plinths suggest a professional gallery.
  const hits=[], roomGroups=[], plinths=[];
  rooms.forEach((room,i)=>{
    const g=new THREE.Group();g.position.set(room.x,0,room.z);group.add(g);roomGroups.push(g);
    const floorMat=mat(i===selected?0x90b5ae:0xd8ded5);
    const floor=box(g,0,.1,0,3.65,.14,3.55,floorMat);
    floor.userData.room=i;hits.push(floor);plinths.push(floor);
    box(g,0,.185,1.69,3.42,.025,.035,brass);
    box(g,-1.72,.8,0,.035,1.3,3.3,glass);
    box(g,-1.72,1.47,0,.045,.035,3.3,brass);
    for(const z of [-1.65,1.65])box(g,-1.72,.8,z,.035,1.35,.035,brass);
    if(i<3) {
      box(g,0,1.3,-1.7,3.65,2.25,.15,white);
      box(g,0,2.45,-1.66,3.7,.08,.2,brass);
      box(g,0,2.33,-1.55,3.35,.035,.035,glow);
    }
    plant(g,1.34,-1.15,.77);
  });
  const textureLoader=new THREE.TextureLoader();
  function displayImage(parent,src,width,height,x,y,z) {
    box(parent,x,y,z-.045,width+.13,height+.13,.1,navy);
    const surface=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({color:0xb6cbd0}));
    surface.position.set(x,y,z+.015);parent.add(surface);
    textureLoader.load(src,texture=>{
      texture.colorSpace=THREE.SRGBColorSpace;
      texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      surface.material.map=texture;surface.material.color.set(0xffffff);surface.material.needsUpdate=true;requestRender();
    },undefined,()=>{ /* The numbered gallery and source links remain available. */ });
  }
  displayImage(roomGroups[1],'assets/center-banner-a.jpg',3.14,1.346,0,1.55,-1.6);
  displayImage(roomGroups[2],'assets/center-banner-b.jpg',3.14,1.33,0,1.55,-1.6);
  // Profile: a composed desk, display and visitor seat.
  table(roomGroups[0],0,.15,2.2,.85);chair(roomGroups[0],0,-.55);chair(roomGroups[0],.8,1.05,Math.PI);
  box(roomGroups[0],-.1,1.16,.1,.75,.43,.06,navy);
  box(roomGroups[0],-.1,.94,.14,.05,.17,.05,brass);
  box(roomGroups[0],.8,.91,.12,.3,.06,.42,ivory);
  // Quiet typographic panel, without an invented institutional mark.
  const labelCanvas=document.createElement('canvas');labelCanvas.width=768;labelCanvas.height=300;
  const labelContext=labelCanvas.getContext('2d');
  labelContext.fillStyle='#203b4b';labelContext.fillRect(0,0,768,300);
  labelContext.fillStyle='#d8c39c';labelContext.font='24px sans-serif';labelContext.fillText('EXPERIENCE / CONNECTION / GROWTH',42,72);
  labelContext.fillStyle='#f3f0e8';labelContext.font='54px Georgia';labelContext.fillText('SONG MYUNGJOO',42,164);
  labelContext.fillStyle='#afc4cb';labelContext.font='22px sans-serif';labelContext.fillText('A PERSONAL GALLERY',42,225);
  const labelTexture=new THREE.CanvasTexture(labelCanvas);labelTexture.colorSpace=THREE.SRGBColorSpace;
  const labelMesh=new THREE.Mesh(new THREE.PlaneGeometry(3.1,1.21),new THREE.MeshBasicMaterial({map:labelTexture}));
  labelMesh.position.set(0,1.64,-1.6);roomGroups[0].add(labelMesh);
  // Startup: a shared meeting table. Lectures: a compact auditorium.
  table(roomGroups[1],0,.5,2,.9);
  for(const x of [-.65,.65]){chair(roomGroups[1],x,-.15);chair(roomGroups[1],x,1.22,Math.PI);}
  for(const x of [-.85,.1,.95])for(const z of [.2,1.1])chair(roomGroups[2],x,z);
  // Library: timber shelving with individual volumes.
  box(roomGroups[3],0,1.17,-1.35,2.9,2.05,.5,navy);
  for(let row=0;row<3;row++){
    box(roomGroups[3],0,.5+row*.61,-1.04,2.8,.045,.52,wood);
    for(let j=0;j<12;j++){
      const bookMat=[ivory,teal,wood,brass][(row+j)%4];
      box(roomGroups[3],-1.23+j*.215,.72+row*.61,-1.05,.14,.31+(j%3)*.06,.32,bookMat);
    }
  }
  table(roomGroups[3],.2,.7,1.5,.7);chair(roomGroups[3],.2,1.35,Math.PI);
  // Life: an intimate lounge with a low table.
  box(roomGroups[4],0,.43,-.6,2.2,.4,.85,ivory);box(roomGroups[4],0,.82,-.96,2.2,.65,.18,teal);
  box(roomGroups[4],-1.03,.68,-.6,.2,.4,.8,teal);box(roomGroups[4],1.03,.68,-.6,.2,.4,.8,teal);
  cylinder(roomGroups[4],0,.36,.7,.6,.1,wood);cylinder(roomGroups[4],0,.2,.7,.13,.3,brass);
  plant(roomGroups[4],-1.2,.95,.85);
  // Vision: ascending architectural forms and a presentation desk.
  for(let i=0;i<4;i++)box(roomGroups[5],-.95+i*.57,.35+i*.16,-.55,.4,.5+i*.32,.55,i===3?brass:teal);
  table(roomGroups[5],0,.9,2,.65);
  // AI: a restrained knowledge sculpture, clearly a future concept.
  cylinder(roomGroups[6],0,.23,0,1.17,.28,navy);
  cylinder(roomGroups[6],0,.4,0,1.06,.04,brass);
  const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.55,1),new THREE.MeshStandardMaterial({color:0x85b6b5,metalness:.45,roughness:.25,flatShading:true}));
  orb.position.set(0,1.18,0);orb.castShadow=true;roomGroups[6].add(orb);
  const orbit=new THREE.Mesh(new THREE.TorusGeometry(.88,.018,8,72),brass);
  orbit.position.set(0,1.18,0);orbit.rotation.x=1.1;orbit.rotation.z=.35;roomGroups[6].add(orbit);
  // Entry steps and landscaping frame the model.
  box(group,0,-.22,7.75,4.1,.24,.6,ivory);
  for(const x of [-5.9,5.9]){plant(group,x,5.9,1.35);box(group,x,.22,4.6,1.4,.33,.55,wood);}
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(150,150),new THREE.ShadowMaterial({color:0x142e3d,opacity:.17}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.75;ground.receiveShadow=true;scene.add(ground);
  const pins=root.querySelector('.rooms-pins');
  rooms.forEach((room,index)=>{
    const button=document.createElement('button');button.type='button';button.className='room-pin';
    button.setAttribute('aria-label',room.name+' 공간 선택');
    button.setAttribute('aria-pressed',String(index===selected));
    const number=document.createElement('span');number.textContent=String(index+1).padStart(2,'0');
    const name=document.createElement('b');name.textContent=room.name;
    button.append(number,name);button.addEventListener('click',()=>selectRoom(index));pins.append(button);pinButtons.push(button);
  });
  let angle=.31,targetAngle=.31,width=0,height=0,frame=0,visible=false,drag=null;
  const target=new THREE.Vector3(0,.25,.6),projected=new THREE.Vector3();
  function resize(){
    width=host.clientWidth;height=host.clientHeight;
    renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();requestRender();
  }
  function draw(){
    frame=0;
    if(!visible || document.hidden)return;
    angle=reduced.matches?targetAngle:THREE.MathUtils.lerp(angle,targetAngle,.16);
    // Fit the full architectural model at narrow and wide aspect ratios.
    const radius=camera.aspect<1?33:24;
    camera.position.set(Math.sin(angle)*radius,camera.aspect<1?23:20,Math.cos(angle)*radius);
    camera.lookAt(target);camera.updateMatrixWorld();
    renderer.render(scene,camera);
    rooms.forEach((room,i)=>{
      projected.set(room.x,.45,room.z+1.62).project(camera);
      pinButtons[i].style.left=((projected.x*.5+.5)*width)+'px';
      pinButtons[i].style.top=((-projected.y*.5+.5)*height)+'px';
    });
    if(Math.abs(angle-targetAngle)>.001)requestRender();
  }
  function requestRender(){if(!frame && visible && !document.hidden)frame=requestAnimationFrame(draw);}
  updateScene=index=>{
    plinths.forEach((floor,i)=>{floor.material.color.set(i===index?0x80aca3:0xd8ded5);floor.material.emissive.set(i===index?0x123a35:0x000000);floor.material.emissiveIntensity=.12;});
    stage.dataset.selected=String(index+1);requestRender();
  };
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)requestRender();},{rootMargin:'100px'});
  intersection.observe(stage);
  document.addEventListener('visibilitychange',requestRender);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    drag={x:event.clientX,y:event.clientY,angle:targetAngle,id:event.pointerId};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(!drag || event.pointerId!==drag.id)return;
    targetAngle=THREE.MathUtils.clamp(drag.angle+(event.clientX-drag.x)*.004,-.55,.85);requestRender();
  });
  canvas.addEventListener('pointerup',event=>{
    if(!drag)return;
    if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<7){
      const rect=canvas.getBoundingClientRect();
      pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
      raycaster.setFromCamera(pointer,camera);
      const hit=raycaster.intersectObjects(hits)[0];if(hit)selectRoom(hit.object.userData.room);
    }
    drag=null;
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  root.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{
    targetAngle=button.dataset.view==='reset'?.31:THREE.MathUtils.clamp(targetAngle+(button.dataset.view==='left'?-.25:.25),-.55,.85);requestRender();
  }));
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();stage.dataset.ready='false';pins.hidden=true;host.hidden=true;
    root.querySelector('.rooms-controls').hidden=true;
    root.querySelector('#rooms-help').textContent='아래 공간 목록에서 바로 이동할 수 있습니다.';
  });
  stage.dataset.ready='true';root.querySelector('.rooms-controls').hidden=false;
  root.querySelector('#rooms-help').textContent='번호를 선택해 공간을 탐색하세요. 좌우로 드래그하면 시점이 바뀝니다.';
  updateScene(selected);resize();
}
const lazyLoad=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return;
  lazyLoad.disconnect();
  initGallery().catch(()=>{
    stage.dataset.ready='false';root.querySelector('.rooms-canvas').hidden=true;
    root.querySelector('.rooms-pins').hidden=true;
    root.querySelector('.rooms-controls').hidden=true;
    root.querySelector('#rooms-help').textContent='아래 공간 목록에서 바로 이동할 수 있습니다.';
  });
},{rootMargin:'300px'});
lazyLoad.observe(stage);
