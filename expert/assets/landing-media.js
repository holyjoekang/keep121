// KeepExpert landing media: portrait ribbon, 12-design gallery, screen viewer.
const base = new URL('../', import.meta.url);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const json = path => fetch(new URL(path, base)).then(r => { if (!r.ok) throw new Error(path); return r.json(); });

function ribbon(root, people) {
  const el = root.querySelector('[data-ribbon]');
  if (!el) return;
  const card = (p, hidden) => `<a class="kx-face" href="demos/${esc(p.slug)}/" style="--ink:${esc(p.theme[0])};--paper:${esc(p.theme[1])};--accent:${esc(p.theme[2])}"${hidden ? ' aria-hidden="true" tabindex="-1"' : ''}>
    <img src="demos/${esc(p.slug)}/portrait.svg" width="300" height="375" loading="lazy" decoding="async" alt="${hidden ? '' : esc(p.name) + ' AI 생성 가상 인물'}">
    <span><small>${esc(p.category)}</small><b>${esc(p.name)}</b></span></a>`;
  el.innerHTML = `<div class="kx-ribbon-row">${people.map(p => card(p)).join('')}${people.map(p => card(p, true)).join('')}</div>`;
}

function gallery(root, people) {
  const el = root.querySelector('[data-gallery]');
  if (!el) return;
  el.innerHTML = people.map(p => `<article class="home-template kx-tile" style="--tile-ink:${esc(p.theme[0])};--tile-paper:${esc(p.theme[1])};--tile-accent:${esc(p.theme[2])}">
    <a class="home-template-preview" href="demos/${esc(p.slug)}/" data-style="${esc(p.layout || p.slug)}">
      <div><small>${esc(p.tag || '')}</small><h3>${esc(p.name)}</h3><span>${esc(p.headline)}</span></div>
      <img src="demos/${esc(p.slug)}/portrait.svg" alt="${esc(p.name)} AI 생성 가상 인물" width="512" height="512" loading="lazy" decoding="async"></a>
    <div class="home-template-copy"><small>${esc(p.category)}</small><b>${esc(p.role)}</b><a href="demos/${esc(p.slug)}/">홈페이지 보기</a></div></article>`).join('');
}

function screens(root, data) {
  const el = root.querySelector('[data-screens]');
  if (!el) return;
  const byKey = Object.fromEntries(data.screens.map(s => [s.key, s]));
  const tabs = el.querySelector('.kx-tabs');
  const link = el.querySelector('.kx-laptop-screen');
  const img = link.querySelector('img');
  const cap = el.querySelector('.kx-laptop figcaption');
  tabs.innerHTML = data.viewer.map((k, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-key="${esc(k)}">${esc(byKey[k].label)}</button>`).join('');
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button[data-key]');
    if (!b) return;
    const s = byKey[b.dataset.key];
    tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    img.src = s.src; img.alt = s.caption + ' 데스크톱 화면'; link.href = s.href; cap.textContent = s.caption;
  });
  el.querySelector('.kx-phones').innerHTML = data.mobile.map(k => byKey[k]).map(s => `<a class="kx-phone" href="${esc(s.href)}"><img src="${esc(s.src)}" width="390" height="780" loading="lazy" decoding="async" alt="${esc(s.caption)} 화면"><span>${esc(s.label)}</span></a>`).join('');
}

function networkTags(root, people, net) {
  const el = root.querySelector('[data-network-map] .kx-map-tags');
  if (!el) return;
  el.innerHTML = people.filter(p => net.map[p.slug]).map(p => {
    const [x, y] = net.map[p.slug];
    return `<span style="left:${x}%;top:${(y + 8.2).toFixed(2)}%;--accent:${esc(p.theme[2])}">${esc(p.category)}</span>`;
  }).join('');
}

const photoUrl = (ph, cdn, w, h) => `${cdn}${ph.id}?auto=format&fit=crop&w=${w}${h ? '&h=' + h : ''}&q=72`;
const credit = ph => `<a href="https://unsplash.com/${ph.page ? 'photos/' + esc(ph.page) : '@' + esc(ph.user)}" target="_blank" rel="noopener">Photo · @${esc(ph.user)} / Unsplash</a>`;

function photos(root, data) {
  const hero = root.querySelector('.hero, .kx-page-hero');
  if (hero && data.hero) hero.style.setProperty('--kx-hero-photo', `url("${photoUrl(data.hero, data.cdn, 1800)}")`);
  const grid = root.querySelector('[data-connect]');
  if (grid) grid.innerHTML = data.connect.map(c => `<article class="kx-connect-card"><figure><img src="${photoUrl(c, data.cdn, 900, 570)}" width="900" height="570" loading="lazy" decoding="async" alt="${esc(c.alt)}"><figcaption>${credit(c)}</figcaption></figure>
    <div><span class="value-label">${esc(c.en)}</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div></article>`).join('');
  const strip = root.querySelector('[data-moments]');
  if (strip) strip.innerHTML = data.moments.map(m => `<figure class="kx-moment"><img src="${photoUrl(m, data.cdn, 640, 800)}" width="640" height="800" loading="lazy" decoding="async" alt="${esc(m.alt)}"><span>${esc(m.label)}</span><figcaption>${credit(m)}</figcaption></figure>`).join('');
}

export async function mountLandingMedia(root = document) {
  const [people, data, net, ph] = await Promise.all([json('demos/profiles.json'), json('assets/screens/screens.json'), json('assets/network/network.json'), json('assets/network/photos.json')]);
  ribbon(root, people); gallery(root, people); screens(root, data); networkTags(root, people, net); photos(root, ph);
}
