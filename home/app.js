const menu = document.querySelector('.menu-button');
const nav = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open);
});
nav.addEventListener('click', event => {if(event.target.closest('a')) {menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}});
document.addEventListener('keydown', event => {if(event.key === 'Escape' && nav.classList.contains('open')) {menu.setAttribute('aria-expanded','false');nav.classList.remove('open');menu.focus();}});
const icons = {
 book:'<path d="M18 9C12 5 5 7 4 8v24c5-3 10-2 14 0 4-2 9-3 14 0V8c-5-2-10-2-14 1v23"/>',
 compass:'<circle cx="18" cy="18" r="14"/><path d="m23 11-3 10-8 4 3-10 8-4Z"/>',
 heart:'<path d="M18 31S3 22 3 12C3 2 16 3 18 10 21 2 33 3 33 12c0 10-15 19-15 19Z"/>',
 star:'<path d="m18 3 4 10 11 1-8 8 2 11-9-6-9 6 2-11-8-8 11-1 4-10Z"/>',
 leaf:'<path d="M6 29C-1 12 16 4 32 5c0 18-9 29-23 23M5 33 25 12M14 24v-8M19 19h8"/>',
 sun:'<circle cx="18" cy="18" r="8"/><path d="M18 1v5m0 24v5M1 18h5m24 0h5M6 6l4 4m16 16 4 4M6 30l4-4M26 10l4-4"/>'
};
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey='keephome_personal_plan_v1';
async function start() {
 const response = await fetch('content.json'); if(!response.ok) throw new Error('content unavailable');
 const data = await response.json();
 document.querySelector('#room-list').innerHTML=data.rooms.map(room=>`<article class="room-card" id="room-${room.id}"><svg viewBox="0 0 36 36" aria-hidden="true">${icons[room.icon]}</svg><span class="room-label">${room.label}</span><h3>${room.name}</h3><p>${room.text}</p></article>`).join('');
 document.querySelector('#studio-app').innerHTML=`<form class="studio-controls" id="plan-form"><label class="field"><span>나의 홈페이지 이름</span><input name="title" maxlength="32" placeholder="예: 윤재의 작은 정원" value="나의 작은 집" autocomplete="off"></label><fieldset><legend>담고 싶은 공간</legend><div class="choices">${data.rooms.map((room,i)=>`<label class="room-choice"><input type="checkbox" name="rooms" value="${room.id}" ${i<3?'checked':''}>${room.name}</label>`).join('')}</div></fieldset><label class="field"><span>새로운 방 이름</span><input name="custom" maxlength="30" placeholder="예: 나의 레시피, 음악 감상실" autocomplete="off"><small>목록에 없는 나만의 공간도 더해 보세요.</small></label><fieldset><legend>내가 좋아하는 모습</legend><div class="choices">${data.styles.map((style,i)=>`<label class="style-choice"><input type="radio" name="style" value="${style.id}" ${i===0?'checked':''}>${style.name}</label>`).join('')}</div></fieldset><label class="field"><span>함께 나누고 싶은 이야기</span><textarea name="notes" maxlength="1200" rows="3" placeholder="어떤 이야기를 담고 싶은지, 좋아하는 분위기를 알려 주세요."></textarea></label><div class="studio-buttons"><button class="button dark" type="button" id="download-plan">구성안 저장하기</button><a class="button outline" id="plan-mail" href="mailto:holyjoekang@gmail.com?subject=KeepHome%20제작%20상담">메일로 상담하기</a></div><p class="save-note" id="save-note">구성안은 이 브라우저에 저장됩니다. 실제 사이트의 디자인과 공개 범위는 제작 상담에서 함께 정합니다.</p><p class="studio-status" id="plan-status" role="status" aria-live="polite"></p></form><div class="studio-preview-wrap"><div class="preview-label"><span>YOUR HOME, YOUR WAY</span><span>구성 미리보기</span></div><div class="mini-site" id="mini-site" data-style="garden"><div class="mini-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="mini-header"><span class="mini-logo" id="preview-title">나의 작은 집</span><small>MY PERSONAL SPACE</small></div><div class="mini-hero"><p id="preview-style">GARDEN</p><h3 id="preview-heading"></h3><p class="mini-description" id="preview-description"></p></div><div class="mini-rooms" id="preview-rooms"></div></div><p class="preview-caption">선택에 따라 바뀌는 구성 예시입니다. 실제 홈페이지는 취향과 자료에 맞게 함께 디자인합니다.</p></div>`;
 const form=document.querySelector('#plan-form');
 let restored;
 try {restored=JSON.parse(localStorage.getItem(storageKey)||'null');} catch {}
 if(restored && typeof restored==='object') {
  for(const key of ['title','custom','notes']) if(typeof restored[key]==='string') form.elements[key].value=restored[key].slice(0,key==='notes'?1200:key==='title'?32:30);
  if(data.styles.some(s=>s.id===restored.style)) form.querySelector(`input[name=style][value=${restored.style}]`).checked=true;
  if(Array.isArray(restored.rooms)) form.querySelectorAll('input[name=rooms]').forEach(input=>input.checked=restored.rooms.includes(input.value));
 }
 function current() {const fd=new FormData(form);return {title:String(fd.get('title')).trim()||'나의 작은 집',custom:String(fd.get('custom')).trim(),notes:String(fd.get('notes')).trim(),style:String(fd.get('style')||'garden'),rooms:fd.getAll('rooms')};}
 function roomNames(plan) {return [...data.rooms.filter(r=>plan.rooms.includes(r.id)).map(r=>r.name),...(plan.custom?[plan.custom]:[])];}
 function brief(plan) {return ['KeepHome 개인 홈페이지 제작 상담','',`홈페이지 이름: ${plan.title}`,`담고 싶은 공간: ${roomNames(plan).join(', ')||'상담하며 정하고 싶어요'}`,`선호하는 모습: ${data.styles.find(s=>s.id===plan.style).name}`,'',`나누고 싶은 이야기:\n${plan.notes||'상담하며 이야기 나누고 싶어요.'}`,'','이메일을 보내기 전에 답변받을 연락처를 추가해 주세요.'].join('\n');}
 function update() {
  const plan=current(), style=data.styles.find(s=>s.id===plan.style);
  document.querySelector('#preview-title').textContent=plan.title;
  document.querySelector('#mini-site').dataset.style=style.id;
  document.querySelector('#preview-style').textContent=style.id.toUpperCase();
  document.querySelector('#preview-heading').textContent=style.title;
  document.querySelector('#preview-description').textContent=style.text;
  const names=roomNames(plan);
  document.querySelector('#preview-rooms').innerHTML=names.length?names.map((name,i)=>`<div class="mini-room"><span>${i%2?'MY LITTLE WORLD':'A ROOM OF MY OWN'}</span><strong>${escapeHTML(name)}</strong></div>`).join(''):'<p class="mini-description">내가 좋아하는 것부터, 천천히 채워요.</p>';
  const href=`mailto:holyjoekang@gmail.com?subject=${encodeURIComponent('KeepHome 제작 상담 · '+plan.title)}&body=${encodeURIComponent(brief(plan))}`;
  document.querySelector('#plan-mail').href=href; document.querySelector('#contact-mail').href=href;
  try {localStorage.setItem(storageKey,JSON.stringify(plan));} catch {document.querySelector('#save-note').textContent='브라우저 저장 기능을 사용할 수 없습니다. 구성안 저장하기로 파일을 내려받아 주세요.';}
 }
 form.addEventListener('input',update); form.addEventListener('change',update);
 form.addEventListener('submit',event=>event.preventDefault());
 document.querySelector('#download-plan').addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob(['\ufeff'+brief(current())],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='KeepHome-나의-공간-구성안.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);document.querySelector('#plan-status').textContent='구성안 파일을 저장했습니다. 상담 메일에 첨부하거나 내용을 붙여 넣어 주세요.';
 });
 document.querySelector('#plan-mail').addEventListener('click',()=>{document.querySelector('#plan-status').textContent='메일 앱에서 내용을 확인한 뒤 직접 보내 주세요. 앱이 열리지 않으면 구성안을 저장해 holyjoekang@gmail.com으로 보내 주세요.';});
 update();
}
start().catch(()=>{
 document.querySelector('#room-list').innerHTML='<p>서재와 글, 여행, 가족과 일상, 작업실, 취향의 정원, 인생의 이야기를 자유롭게 담을 수 있습니다.</p>';
 document.querySelector('#studio-app').innerHTML='<p class="load-error">공간 구상 도구를 불러오지 못했습니다. 새로고침하거나 <a class="text-link" href="mailto:holyjoekang@gmail.com?subject=KeepHome%20제작%20상담">메일로 원하는 공간을 알려 주세요.</a></p>';
});
const stage=document.querySelector('[data-garden]');
if (stage) import('./assets/scene.js').then(({mountScene})=>mountScene(stage)).catch(()=>{stage.querySelector('[role=status]').textContent='공간 지도로 둘러보세요. 각 공간의 링크는 계속 사용할 수 있습니다.';});
