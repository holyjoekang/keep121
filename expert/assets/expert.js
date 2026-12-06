const main = document.getElementById('main');
try {
  const url = new URL('../landing.html', import.meta.url);
  url.searchParams.set('v','20261207-profile-only-r2');
  const response = await fetch(url, {cache:'no-store'});
  if (!response.ok) throw new Error('Content unavailable');
  const fragment = document.createElement('template');
  fragment.innerHTML = await response.text();
  // The main page is a digital-profile site. Never render the retired brief promotion,
  // even if an intermediate cache still returns an older landing fragment.
  fragment.content.querySelectorAll('#daily-intelligence,.daily-intelligence').forEach(el=>el.remove());
  fragment.content.querySelectorAll('.hero a[href="brief/"],.footer-column a[href="brief/"]').forEach(el=>el.remove());
  const actions=fragment.content.querySelector('.hero .actions');
  if(actions && !actions.querySelector('a[href="templates.html#studio"]')){
    const link=document.createElement('a');link.className='button ghost';link.href='templates.html#studio';link.textContent='내 프로필로 편집 체험';actions.append(link);
  }
  main.replaceChildren(fragment.content);
  await import('./home.js?v=20261207-profile-only-r2');
  const template = new URLSearchParams(location.search).get('template');
  if (template) document.getElementById('preferredTemplate').value = template.slice(0,120);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
} catch (error) {
  const status = document.getElementById('loadStatus');
  if(status) status.textContent = '서비스 소개를 불러오지 못했습니다. 위 링크로 디자인을 확인하거나 이메일로 문의해 주세요.';
  console.error('KeepExpert content loading failed', error);
}
