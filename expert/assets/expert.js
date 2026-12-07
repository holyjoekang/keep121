const main = document.getElementById('main');
try {
  const url = new URL('../landing.html', import.meta.url);
  url.searchParams.set('v','20261207-keep121');
  const response = await fetch(url, {cache:'no-store'});
  if (!response.ok) throw new Error('Content unavailable');
  const fragment = document.createElement('template');
  fragment.innerHTML = await response.text();
  main.replaceChildren(fragment.content);
  import('./landing-media.js?v=20261207-keep121').then(m => m.mountLandingMedia(main)).catch(error => console.warn('KeepExpert media fallback', error));
  await import('./home.js?v=20261207-global-profiles');
  import('./profile-orbit.js?v=20261207').then(({mountProfileOrbit}) => mountProfileOrbit(document.querySelector('.profile-stage'))).catch(error => console.warn('KeepExpert 3D showcase fallback',error));
  const template = new URLSearchParams(location.search).get('template');
  if (template) document.getElementById('preferredTemplate').value = template.slice(0,120);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
} catch (error) {
  const status = document.getElementById('loadStatus');
  if(status) status.textContent = '서비스 소개를 불러오지 못했습니다. 위 링크로 디자인을 확인하거나 이메일로 문의해 주세요.';
  console.error('KeepExpert content loading failed', error);
}
