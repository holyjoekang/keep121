// KeepExpert menu pages (network, about): load the page fragment, then shared behaviour.
const main = document.getElementById('main');
const page = document.documentElement.dataset.page;
try {
  const url = new URL(`../partials/${page}.htm`, import.meta.url);
  url.searchParams.set('v', '20261208-menu');
  const response = await fetch(url, {cache: 'no-store'});
  if (!response.ok) throw new Error('Content unavailable');
  const fragment = document.createElement('template');
  fragment.innerHTML = await response.text();
  main.replaceChildren(fragment.content);
  import('./landing-media.js?v=20261208-menu').then(m => m.mountLandingMedia(main)).catch(error => console.warn('KeepExpert media fallback', error));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
} catch (error) {
  const status = document.getElementById('loadStatus');
  if (status) status.textContent = '페이지를 불러오지 못했습니다. 위 링크로 이동하거나 이메일로 문의해 주세요.';
  console.error('KeepExpert page loading failed', error);
}
await import('./home.js?v=20261208-menu');
