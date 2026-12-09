/* KeepSignal China GTM · interactive layer (charts, Google map, logos, homepages, news).
   Decorates what app.js renders; reads data.json + ../media.json. Safe to load after app.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^https?:\/\//.test(u || '') ? u : '';
  const en = () => document.documentElement.lang === 'en';
  const t = (ko, e) => en() ? e : ko;
  const num = x => x == null ? '–' : (Math.round(x * 10) / 10).toFixed(1);
  const IND = {
    logistics: ['물류·창고', 'Logistics'], port: ['항만·해운', 'Port & shipping'], semiconductor: ['반도체', 'Semiconductor'],
    electronics: ['전자·IT 하드웨어', 'Electronics'], factory: ['제조·자동화', 'Manufacturing'], datacenter: ['클라우드·데이터센터', 'Cloud & data center'],
    biotech: ['바이오', 'Biotech'], healthcare: ['헬스케어', 'Healthcare'], retail: ['유통·소비재', 'Retail & consumer'], cosmetics: ['뷰티', 'Beauty'],
    battery: ['에너지·탄소', 'Energy & carbon'], industrialpark: ['산업단지', 'Industrial park'], robotics: ['AI·로봇', 'AI & robotics'],
    media: ['콘텐츠', 'Media'], consulting: ['컨설팅', 'Consulting'], materials: ['소재·화학', 'Materials']
  };
  const CAPS = [30, 20, 15, 15, 10, 10];
  let data = null, media = { companies: {} }, view = 'top', fInd = '', fCity = '', mapCity = '', busy = false;

  const co = id => media.companies[id] || {};
  const org = id => (co(id).orgs || [])[0] || null;
  const indKey = a => co(a.id).industry || 'other';
  const indLabel = k => IND[k] ? IND[k][en() ? 1 : 0] : t('기타', 'Other');
  const nm = a => en() ? (a.name_en || a.short) : a.short;
  const initials = s => String(s || '?').replace(/[^A-Za-z0-9가-힣一-鿿 ]/g, ' ').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  function logo(a, cls) {
    const o = org(a.id), c = 'gx-logo' + (cls ? ' ' + cls : '');
    if (o && o.logo) {
      const wide = o.lw && o.lh && o.lw / o.lh > 1.9 ? ' wide' : '';
      return `<span class="${c}${o.light ? ' light' : ''}${wide}"><img src="../${esc(o.logo)}" alt="${esc(a.short)} ${t('로고', 'logo')}" loading="lazy" decoding="async"></span>`;
    }
    return `<span class="${c} mono" aria-hidden="true">${esc(initials(a.name_en || a.short))}</span>`;
  }
  const home = a => { const o = org(a.id); return o && safe(o.homepage) ? o.homepage : ''; };
  const cityOf = a => (a.nodes[0] || null);
  const mapSrc = (q, z) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${z}&hl=${en() ? 'en' : 'ko'}&output=embed`;
  const mapLink = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  function ranked() {
    const p = ($('focus') && $('focus').value) || 'industrial';
    try { return window.ChinaGTM.rank(data, p); } catch (e) { return data.accounts.map((a, i) => ({ ...a, rank: i + 1, score: { earned: 0, business: 0, access: 0, ceiling: 0, parts: [] } })); }
  }
  const matches = a => (!fInd || indKey(a) === fInd) && (!fCity || a.nodes.some(n => n.city_en === fCity));

  /* ---------- overview dashboard ---------- */
  function chart(R) {
    const list = (view === 'top' ? R.slice(0, 10) : R).filter(matches);
    if (!list.length) return `<p class="small">${t('조건에 맞는 계정이 없습니다.', 'No accounts match.')}</p>`;
    return `<ol class="gx-bars">${list.map(a => {
      const s = a.score, b = s.business / 120 * 100, ac = s.access / 120 * 100, rest = Math.max(0, (s.ceiling - s.earned) / 120 * 100);
      return `<li><a href="#/company/${esc(a.id)}" class="gx-bar-row${a.rank <= 10 ? ' top' : ''}" title="${esc(nm(a))} · ${t('사업', 'business')} ${num(s.business)} + ${t('접근', 'access')} ${num(s.access)} = ${num(s.earned)} / 120">`
        + `<span class="gx-rank">${a.rank}</span>${logo(a, 'sm')}<span class="gx-bar-name">${esc(nm(a))}</span>`
        + `<span class="gx-track"><i class="b" style="width:${b}%"></i><i class="a" style="width:${ac}%"></i><i class="r" style="width:${rest}%"></i></span><b class="gx-val">${num(s.earned)}</b></a></li>`;
    }).join('')}</ol>`;
  }
  function industries(R) {
    const m = new Map();
    R.forEach(a => { const k = indKey(a); m.set(k, (m.get(k) || 0) + 1); });
    const rows = [...m.entries()].sort((x, y) => y[1] - x[1]), max = Math.max(...rows.map(r => r[1]));
    return `<div class="gx-inds">${rows.map(([k, n]) => `<button type="button" data-gx-ind="${esc(k)}" aria-pressed="${fInd === k}"><span>${esc(indLabel(k))}</span><span class="gx-ind-track"><i style="width:${n / max * 100}%"></i></span><b>${n}</b></button>`).join('')}</div>`;
  }
  function donut(R) {
    const review = R.filter(a => a.gate !== 'watch').length, watch = R.length - review, C = 2 * Math.PI * 38, f = review / R.length * C;
    return `<div class="gx-donut"><svg viewBox="0 0 100 100" role="img" aria-label="${t('사업 발표', 'Announcements')} ${review}, ${t('상시 경로', 'Ongoing routes')} ${watch}"><circle cx="50" cy="50" r="38" class="d0"/><circle cx="50" cy="50" r="38" class="d1" stroke-dasharray="${f} ${C - f}" transform="rotate(-90 50 50)"/><text x="50" y="48" text-anchor="middle" class="dn">${R.length}</text><text x="50" y="62" text-anchor="middle" class="dl">${t('계정', 'accounts')}</text></svg>`
      + `<ul><li><i class="k1"></i>${t('사업 발표', 'Announced projects')} <b>${review}</b></li><li><i class="k0"></i>${t('상시 참여 경로', 'Ongoing partner/supplier routes')} <b>${watch}</b></li></ul></div>`;
  }
  function cities(R) {
    const m = new Map();
    R.forEach(a => a.nodes.forEach(n => { if (!m.has(n.city_en)) m.set(n.city_en, { n, ids: new Set() }); m.get(n.city_en).ids.add(a.id); }));
    return [...m.values()].sort((x, y) => y.ids.size - x.ids.size || x.n.city_en.localeCompare(y.n.city_en));
  }
  function mapBox(R) {
    const C = cities(R), cur = C.find(c => c.n.city_en === mapCity);
    const q = cur ? cur.n.city_en + ', China' : 'China', z = cur ? 10 : 4;
    const label = cur ? (en() ? cur.n.city_en : cur.n.city) : t('중국 전체', 'All of China');
    const accts = cur ? R.filter(a => cur.ids.has(a.id)) : [];
    return `<div class="gx-map-grid"><div class="gx-cities" role="group" aria-label="${t('도시 선택', 'Choose a city')}"><button type="button" data-gx-city="" aria-pressed="${!mapCity}">${t('중국 전체', 'All China')} <b>${R.length}</b></button>`
      + C.map(c => `<button type="button" data-gx-city="${esc(c.n.city_en)}" aria-pressed="${mapCity === c.n.city_en}">${esc(en() ? c.n.city_en : c.n.city)} <b>${c.ids.size}</b></button>`).join('')
      + `<p class="small">${t('거점이 공개되지 않은 상시 참여 경로 6건은 도시 목록에 없습니다.', 'Six ongoing routes without a published site are not listed by city.')}</p></div>`
      + `<div class="gx-map"><div class="gx-frame"><iframe title="${esc(label)} · Google ${t('지도', 'Maps')}" src="${esc(mapSrc(q, z))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`
      + `<div class="gx-map-cap"><b>${esc(label)}</b> · ${t('도시 중심 근사 · 지도: Google 지도', 'City-level approximation · Map: Google Maps')} · <a href="${esc(mapLink(q))}" target="_blank" rel="noopener noreferrer">${t('Google 지도에서 열기', 'Open in Google Maps')} ↗</a></div>`
      + (accts.length ? `<div class="gx-map-accts">${accts.map(a => `<a href="#/company/${esc(a.id)}">${logo(a, 'sm')}<span>${esc(nm(a))}</span><small>#${a.rank}</small></a>`).join('')}</div>` : '')
      + `</div></div>`;
  }
  function directory(R) {
    const list = R.filter(matches);
    return `<div class="gx-dir">${list.map(a => {
      const hp = home(a), n = cityOf(a), news = (co(a.id).news || []).filter(x => safe(x.url))[0];
      return `<article class="gx-card${a.rank <= 10 ? ' top' : ''}"><div class="gx-card-head">${logo(a)}<div><h3><a href="#/company/${esc(a.id)}">${esc(nm(a))}</a></h3><small>${esc(indLabel(indKey(a)))}${n ? ' · ' + esc(en() ? n.city_en : n.city) : ''}</small></div><span class="gx-score"><b>${num(a.score.earned)}</b><small>#${a.rank}</small></span></div>`
        + `<p>${esc(en() ? a.evidence_en : a.signal.title)}</p><div class="gx-links"><a href="#/company/${esc(a.id)}">${t('브리프', 'Brief')} →</a>${hp ? `<a href="${esc(hp)}" target="_blank" rel="noopener noreferrer">${t('공식 홈페이지', 'Website')} ↗</a>` : ''}<a href="${esc(safe(a.signal.url))}" target="_blank" rel="noopener noreferrer">${t('발표 원문', 'Source')} ↗</a>${news ? `<a href="${esc(news.url)}" target="_blank" rel="noopener noreferrer">${t('관련 뉴스', 'News')} ↗</a>` : ''}</div></article>`;
    }).join('')}</div>`;
  }
  function filterNote() {
    const parts = [];
    if (fInd) parts.push(indLabel(fInd));
    if (fCity) parts.push(fCity);
    return parts.length ? `<div class="gx-filter" role="status">${t('필터', 'Filter')}: <b>${esc(parts.join(' · '))}</b> <button type="button" data-gx-clear>${t('해제', 'Clear')} ×</button></div>` : '';
  }
  function dashboard() {
    const ov = $('overview');
    if (!ov || ov.hidden || !data) return;
    const hero = ov.querySelector('section.hero');
    if (!hero) return;
    const R = ranked(), logos = R.filter(a => org(a.id) && org(a.id).logo).length, hps = R.filter(home).length, top = R.slice(0, 10);
    const avg = top.reduce((s, a) => s + a.score.earned, 0) / top.length;
    let box = $('gx-dash');
    if (!box) { hero.insertAdjacentHTML('afterend', '<section id="gx-dash" class="section wrap gx" aria-labelledby="gxTitle"></section>'); box = $('gx-dash'); }
    box.innerHTML = `<div class="kicker">INTERACTIVE VIEW</div><h2 id="gxTitle">${t('33개 계정을 한눈에: 점수 · 산업 · 지역', 'All 33 accounts at a glance: score · industry · location')}</h2>`
      + `<p class="lead">${t('막대를 누르면 기업 브리프로, 산업·도시를 누르면 차트와 기업 목록이 함께 걸러집니다.', 'Select a bar to open the brief; select an industry or city to filter the chart and directory.')}</p>`
      + `<div class="gx-kpis"><div><b>${R.length}</b><span>${t('조사 계정', 'Accounts')}</span></div><div><b>${num(avg)}</b><span>${t('Top 10 평균 확보점수', 'Top 10 average subtotal')}</span></div><div><b>${cities(R).length}</b><span>${t('공개 거점 도시', 'Cities with sites')}</span></div><div><b>${logos}</b><span>${t('로고 확인 기업', 'Verified logos')}</span></div><div><b>${hps}</b><span>${t('공식 홈페이지 연결', 'Official websites')}</span></div></div>`
      + filterNote()
      + `<div class="gx-grid"><article class="card gx-panel"><div class="gx-panel-head"><h3>${t('확보점수 비교', 'Evidence subtotal')}</h3><div class="gx-seg" role="group"><button type="button" data-gx-view="top" aria-pressed="${view === 'top'}">Top 10</button><button type="button" data-gx-view="all" aria-pressed="${view === 'all'}">${t('전체', 'All')} ${R.length}</button></div></div>`
      + `<div class="gx-legend"><span><i class="b"></i>${t('사업·시점 근거 /90', 'Business /90')}</span><span><i class="a"></i>${t('공식 접근 /10', 'Access /10')}</span><span><i class="r"></i>${t('미확인 잔여 범위', 'Unresolved range')}</span><span>${t('기준 120점', 'Scale /120')}</span></div>${chart(R)}</article>`
      + `<article class="card gx-panel"><h3>${t('산업 분포', 'Industry mix')}</h3>${industries(R)}<h3 style="margin-top:22px">${t('계정 유형', 'Account type')}</h3>${donut(R)}</article></div>`
      + `<article class="card gx-panel gx-mapcard"><h3>${t('지역 지도 · 사업 거점 도시', 'Map · cities with published sites')}</h3>${mapBox(R)}</article>`
      + `<div class="gx-dir-head"><h3>${t('기업 디렉터리 · 로고와 공식 링크', 'Company directory · logos and official links')}</h3><span class="small">${R.filter(matches).length} / ${R.length}</span></div>${directory(R)}`
      + `<p class="small">${t('로고는 각 기업의 상표로 식별 목적에만 표시합니다. 홈페이지는 자동 점검을 통과한 공식 주소만 연결합니다.', 'Logos are trademarks of their owners, shown for identification. Only websites that passed an automated check are linked.')}</p>`;
  }

  /* ---------- decorate app.js lists ---------- */
  function decorateLists() {
    if (!data) return;
    const byId = Object.fromEntries(data.accounts.map(a => [a.id, a]));
    document.querySelectorAll('.glance a.card[href^="#/company/"]:not([data-gx])').forEach(el => {
      const a = byId[el.getAttribute('href').split('/')[2]]; el.dataset.gx = '1';
      if (a) { const h = el.querySelector('.card-head > div'); if (h) { h.insertAdjacentHTML('afterbegin', logo(a, 'sm gx-inline')); } }
    });
    document.querySelectorAll('table.ranking a.name:not([data-gx])').forEach(el => {
      const a = byId[el.getAttribute('href').split('/')[2]]; el.dataset.gx = '1';
      if (a) el.insertAdjacentHTML('beforebegin', logo(a, 'xs'));
    });
    document.querySelectorAll('#companyTabs a[href^="#/company/"]:not([data-gx])').forEach(el => {
      const a = byId[el.getAttribute('href').split('/')[2]]; el.dataset.gx = '1';
      if (a && org(a.id) && org(a.id).logo) el.insertAdjacentHTML('afterbegin', logo(a, 'xxs'));
    });
  }

  /* ---------- company page ---------- */
  function radar(c) {
    const p = (c.score && c.score.parts) || [];
    if (p.length < 6) return '';
    const L = [t('고객 적합성', 'Fit'), t('수요 근거', 'Demand'), t('진입 시점', 'Timing'), t('접근 가능성', 'Access'), t('사업 가치', 'Value'), t('근거 품질', 'Evidence')];
    const cx = 150, cy = 120, R = 86, pt = (i, r) => [cx + r * Math.sin(i * Math.PI / 3), cy - r * Math.cos(i * Math.PI / 3)];
    const ring = f => L.map((_, i) => pt(i, R * f).map(v => v.toFixed(1)).join(',')).join(' ');
    const poly = p.map((v, i) => pt(i, R * Math.max(0, Math.min(1, v / CAPS[i]))).map(x => x.toFixed(1)).join(',')).join(' ');
    return `<figure class="card gx-radar"><figcaption><h3>${t('평가 요소 레이더', 'Assessment radar')}</h3><span class="small">${t('6개 요소별 배점 대비 비율 · 인물·보너스 20점은 미확인', 'Share of each component cap · people/bonus (20) unresolved')}</span><ul class="gx-parts">${L.map((l, i) => `<li><span>${esc(l)}</span><span class="gx-ind-track"><i style="width:${Math.max(0, Math.min(100, p[i] / CAPS[i] * 100))}%"></i></span><b>${p[i]}/${CAPS[i]}</b></li>`).join('')}</ul></figcaption><svg viewBox="0 0 300 250" role="img" aria-label="${L.map((l, i) => l + ' ' + p[i] + '/' + CAPS[i]).join(', ')}">`
      + [1, .66, .33].map(f => `<polygon points="${ring(f)}" class="rg"/>`).join('')
      + L.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="rg"/>`; }).join('')
      + `<polygon points="${poly}" class="rv"/>`
      + p.map((v, i) => { const [x, y] = pt(i, R * Math.max(0, Math.min(1, v / CAPS[i]))); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" class="rp"><title>${L[i]} ${v}/${CAPS[i]}</title></circle>`; }).join('')
      + L.map((l, i) => { const [x, y] = pt(i, R + 18); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" class="rl">${esc(l)} ${p[i]}/${CAPS[i]}</text>`; }).join('')
      + `</svg></figure>`;
  }
  function company() {
    const el = $('company');
    if (!el || el.hidden || !data) return;
    const id = (location.hash.match(/#\/company\/([^/]+)/) || [])[1];
    const c = ranked().find(a => a.id === id);
    if (!c || el.querySelector('.gx-brand')) return;
    const head = el.querySelector('.company-head > div');
    if (head && !head.querySelector('.gx-brand')) {
      const o = org(c.id), hp = home(c), news = (co(c.id).news || []).filter(n => safe(n.url));
      head.insertAdjacentHTML('afterbegin', `<div class="gx-brand">${logo(c, 'lg')}<div><b>${esc(o ? o.name : c.short)}</b>${o && o.about ? `<small>${esc(o.about)}</small>` : ''}</div></div>`);
      head.insertAdjacentHTML('beforeend', `<div class="gx-links gx-hero-links">${hp ? `<a class="btn primary" href="${esc(hp)}" target="_blank" rel="noopener noreferrer">${t('공식 홈페이지', 'Official website')} ↗</a>` : ''}<a class="btn" href="${esc(safe(c.signal.url))}" target="_blank" rel="noopener noreferrer">${t('발표 원문', 'Announcement')} ↗</a>${c.signal.contact && safe(c.signal.contact.url) && c.signal.contact.url !== c.signal.url ? `<a class="btn" href="${esc(c.signal.contact.url)}" target="_blank" rel="noopener noreferrer">${t('공식 접수 경로', 'Official route')} ↗</a>` : ''}</div>`);
      if (news.length) {
        const sum = $('s-sum');
        if (sum) sum.insertAdjacentHTML('beforeend', `<div class="card gx-news"><h3>${t('관련 뉴스', 'Related news')}</h3><ul>${news.slice(0, 4).map(n => `<li><a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">${esc(n.title)} ↗</a><small>${esc(n.source)} · ${esc(n.date)}</small></li>`).join('')}</ul></div>`);
      }
    }
    const facts = el.querySelector('#s-sum .facts');
    if (facts && !el.querySelector('.gx-radar')) facts.insertAdjacentHTML('afterend', radar(c));
    const nodes = $('s-nodes');
    if (nodes && !nodes.querySelector('.gx-cmap')) {
      const ns = c.nodes, first = ns[0];
      const q = first ? first.city_en + ', China' : (c.name_en || c.short);
      nodes.insertAdjacentHTML('beforeend', `<div class="card gx-cmap"><div class="gx-panel-head"><h3>${t('Google 지도로 보기', 'View on Google Maps')}</h3>${ns.length > 1 ? `<div class="gx-seg">${ns.map((n, i) => `<button type="button" data-gx-node="${esc(n.city_en)}" aria-pressed="${i === 0}">${esc(en() ? n.city_en : n.city)}</button>`).join('')}</div>` : ''}</div>`
        + `<div class="gx-frame wide"><iframe title="${esc(c.short)} · Google ${t('지도', 'Maps')}" src="${esc(mapSrc(q, first ? 10 : 4))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`
        + `<p class="small">${first ? t('도시 단위 위치입니다. 정확한 사업장 주소가 아닙니다.', 'City-level location, not a facility address.') : t('공개된 사업 거점이 없어 기업명으로 검색한 지도입니다.', 'No published site; the map searches the company name.')} · <a href="${esc(mapLink(q))}" target="_blank" rel="noopener noreferrer">${t('Google 지도에서 열기', 'Open in Google Maps')} ↗</a></p></div>`);
    }
  }

  function all() {
    if (busy) return; busy = true;
    try { dashboard(); decorateLists(); company(); } finally { busy = false; }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-gx-view],[data-gx-ind],[data-gx-city],[data-gx-clear],[data-gx-node]');
    if (!b) return;
    if (b.dataset.gxNode != null) {
      const f = b.closest('.gx-cmap'), fr = f && f.querySelector('iframe');
      if (fr) fr.src = mapSrc(b.dataset.gxNode + ', China', 10);
      f.querySelectorAll('[data-gx-node]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      return;
    }
    if (b.dataset.gxView) view = b.dataset.gxView;
    if (b.dataset.gxInd != null) fInd = fInd === b.dataset.gxInd ? '' : b.dataset.gxInd;
    if (b.dataset.gxCity != null) { mapCity = b.dataset.gxCity; fCity = b.dataset.gxCity; }
    if (b.hasAttribute('data-gx-clear')) { fInd = ''; fCity = ''; mapCity = ''; }
    const sel = b.dataset.gxView ? `[data-gx-view="${b.dataset.gxView}"]` : b.dataset.gxInd != null ? `[data-gx-ind="${b.dataset.gxInd}"]` : b.dataset.gxCity != null ? `[data-gx-city="${b.dataset.gxCity}"]` : null;
    dashboard();
    const again = sel && document.querySelector(sel); if (again) again.focus({ preventScroll: true });
  });

  Promise.all([
    fetch('data.json').then(r => r.ok ? r.json() : null).catch(() => null),
    fetch('../media.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null)
  ]).then(([d, m]) => {
    const inline = $('gtm-data');
    data = d || (inline ? JSON.parse(inline.textContent) : null);
    if (m && m.companies) media = m;
    if (!data) return;
    all();
    const mo = new MutationObserver(() => { if (!busy) requestAnimationFrame(all); });
    ['overview', 'company', 'companyTabs'].forEach(id => { const n = $(id); if (n) mo.observe(n, { childList: true, subtree: false, attributes: true, attributeFilter: ['hidden'] }); });
    window.addEventListener('hashchange', () => setTimeout(all, 0));
  });
})();
