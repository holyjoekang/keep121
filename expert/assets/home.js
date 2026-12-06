const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
nav?.addEventListener('click', e => {
  if (e.target.closest('a')) { nav.classList.remove('open'); menu?.setAttribute('aria-expanded', 'false'); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav?.classList.contains('open')) {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.focus();
  }
});
const form = document.getElementById('briefForm');
let brief = '';
document.getElementById('previewBrief')?.addEventListener('click', () => {
  const data = new FormData(form);
  brief = ['KeepExpert 제작상담 의뢰', '이름: ' + (data.get('name') || '미입력'), '답변 이메일: ' + (data.get('email') || '미입력'), '홈페이지 이름: ' + (data.get('website') || '상담 후 결정'), '주요 목적: ' + data.get('purpose'), '선호 템플릿: ' + (data.get('template') || '상담 후 결정'), '희망 운영 방식: ' + (data.get('maintenance') || '미정'), '필요한 공간: ' + (data.getAll('room').join(', ') || '상담 후 결정'), '요청사항: ' + (data.get('request') || '미입력')].join('\n');
  document.getElementById('briefText').textContent = brief;
  document.getElementById('briefResult').hidden = false;
  document.getElementById('briefResult').focus();
});
document.getElementById('saveBrief')?.addEventListener('click', () => {
  if (!brief) return;
  const url = URL.createObjectURL(new Blob([brief], {type:'text/plain;charset=utf-8'}));
  const a = document.createElement('a'); a.href = url; a.download = 'expert-brief.txt'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
const stage = document.querySelector('[data-garden]');
if (stage) {
  import('./scene.js').then(({mountScene}) => mountScene(stage)).catch(() => {
    stage.querySelector('[role=status]').textContent = '공간 지도로 둘러보세요. 각 공간의 링크를 누르면 이동합니다.';
  });
}

const dailyGrid = document.querySelector('.daily-role-grid');
if (dailyGrid) {
  const label = document.getElementById('daily-edition-label');
  fetch(new URL('../brief/latest.json', import.meta.url), {cache:'no-store'}).then(r => {
    if (!r.ok) throw Error('edition unavailable'); return r.json();
  }).then(data => {
    if (!Array.isArray(data.profiles) || data.profiles.length !== 12) throw Error('invalid edition');
    label.textContent = data.date + ' · ' + data.edition;
    for (const p of data.profiles) {
      const card = [...dailyGrid.children].find(x => x.dataset.briefProfile === p.slug);
      if (card && typeof p.headline === 'string') card.querySelector('.daily-headline').textContent = p.headline;
    }
  }).catch(() => {label.textContent = '최신판은 브리핑에서 확인해 주세요';});
}
