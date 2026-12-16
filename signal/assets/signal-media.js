/* KeepSignal media layer (2026-12-08): renders company logos, official homepages, related news,
   industry photos and Unsplash credits from media.json + signals.json on top of the radar UI. */
(function () {
  'use strict';
  const IND = {
    logistics: ['물류·창고', 'Logistics'], port: ['항만·해운', 'Port & Shipping'], semiconductor: ['반도체', 'Semiconductor'],
    electronics: ['전자·디스플레이', 'Electronics'], factory: ['제조·자동화', 'Manufacturing'], datacenter: ['데이터센터', 'Data center'],
    biotech: ['바이오', 'Biotech'], healthcare: ['헬스케어', 'Healthcare'], retail: ['유통·리테일', 'Retail'], cosmetics: ['뷰티', 'Beauty'],
    battery: ['배터리·에너지', 'Energy'], industrialpark: ['산업단지', 'Industrial park'], robotics: ['로봇·AI', 'Robotics & AI'],
    media: ['콘텐츠', 'Media'], consulting: ['컨설팅', 'Consulting'], materials: ['소재·화학', 'Materials']
  };
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = v => { if (!v) return ''; try { const u = new URL(v, location.href); return ['https:', 'http:'].includes(u.protocol) ? u.href : ''; } catch (e) { return ''; } };
  let M = { photos: {}, companies: {} }, feed = [], ind = '', current = '', newsAll = 6, ready = false, radarLimit = 12, META = {}, CASES = [], GTMD = {};
  const TOP = 5, PAGE = 12, FULL = 'radar-all', TABS = ['', '한국', '중국', '일본', '동남아', '아시아', '중동', '아프리카', '유럽', '미주', '오세아니아', '기타'];
  const co = id => M.companies[id] || null;
  const sig = id => feed.find(s => s.id === id);
  const photo = key => M.photos[key] || M.photos[{ materials: 'factory', battery: 'factory', healthcare: 'biotech' }[key]] || null;
  const bg = key => { const p = photo(key); return p ? `background-image:url('${esc(p.src)}')` : ''; };
  const credit = p => p ? `<a href="https://unsplash.com/photos/${esc(p.page)}?utm_source=keepsignal&utm_medium=referral" target="_blank" rel="noopener">Photo · @${esc(p.user)} / Unsplash</a>` : '';
  const short = n => String(n || '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
  function initials(name) {
    const n = short(name) || name || '?';
    const latin = n.match(/[A-Za-z][A-Za-z0-9&]*/g);
    if (latin && /^[A-Za-z]/.test(n)) return latin.slice(0, 2).map(w => w[0]).join('').toUpperCase();
    return n.replace(/\s+/g, '').slice(0, 2);
  }
  function logo(o, extra) {
    if (!o) return '';
    const cls = 'sx-logo' + (extra ? ' ' + extra : '');
    if (o.logo) {
      const wide = o.lw && o.lh && o.lw / o.lh > 1.9 ? ' wide' : '';
      return `<span class="${cls}${o.light ? ' light' : ''}${wide}"><img src="${esc(o.logo)}" alt="${esc(short(o.name))} 로고" loading="lazy" decoding="async"></span>`;
    }
    return `<span class="${cls} mono" aria-hidden="true">${esc(initials(o.name))}</span>`;
  }
  const mainOrg = id => { const c = co(id); return c && c.orgs && c.orgs[0] ? c.orgs[0] : (sig(id) ? { name: sig(id).company } : null); };

  /* hero */
  function hero() {
    const h = document.querySelector('.hero'), p = photo('hero');
    if (!h) return;
    if (p) {
      h.style.setProperty('--sx-hero', `url('${new URL(p.src, location.href).href}')`);
      if (!h.querySelector('.sx-credit')) h.insertAdjacentHTML('beforeend', `<span class="sx-credit">${credit(p)}</span>`);
    }
    const v = document.querySelector('.hero-visual');
    if (!v || !feed.length) return;
    const latest = [...feed].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
    let box = v.querySelector('.sx-live');
    if (!box) { v.insertAdjacentHTML('beforeend', '<div class="sx-live"></div>'); box = v.querySelector('.sx-live'); v.classList.add('sx-has-live'); }
    box.innerHTML = '<h3>LATEST SIGNALS</h3><ul>' + latest.map(s => `<li><button type="button" data-sx-open="${esc(s.id)}">${logo(mainOrg(s.id))}<div><b>${esc(short(s.company))}</b><span>${esc(window.KeepSignalOps?KeepSignalOps.dateLabel(s):s.date)} · ${esc(s.title)}</span></div></button></li>`).join('') + '</ul>';
  }

  function stats() {
    const box = $('sxStats');
    if (!box || !feed.length) return;
    const hours = (META.schedule && META.schedule.hours) || [0, 12];
    box.innerHTML = `<div><b>${feed.length}</b><span>지금 검증된 공개 기회</span></div><div><b>${hours.length}회</b><span>하루 조사 (${hours.map(x => String(x).padStart(2, '0') + '시').join('·')} KST)</span></div>${GTMD.countries ? `<div><b>${GTMD.countries.filter(c => c.status === 'done').length}개국</b><span>GTM 모듈 완료 · ${GTMD.countries.filter(c => c.status !== 'done').length}개국 예정</span></div>` : ''}<p>자료 기준 ${esc(META.updatedAt || '')} · 점수는 구매 확률이 아닌 조사 우선순위입니다.</p>`;
  }

  /* GTM country modules (add-on) with Google public map */
  const mapSrc = c => `https://maps.google.com/maps?q=${encodeURIComponent(c.map || c.name)}&z=${+c.zoom || 4}&hl=ko&output=embed`;
  const gtmCount = c => (c.regions && c.regions.length) ? feed.filter(s => c.regions.includes(s.region)).length
    : feed.filter(s => { const t = [s.company, s.title, s.evidence, (s.tags || []).join(' ')].join(' '); return (c.keywords || []).some(k => t.includes(k)); }).length;
  let gtmSel = '';
  function gtm() {
    const host = $('sxGtm'), C = GTMD.countries || [];
    if (!host || !C.length) return;
    if (!gtmSel) gtmSel = C[0].code;
    const cur = C.find(c => c.code === gtmSel) || C[0];
    const st = { done: '완료', next: '다음 우선순위', plan: '검토 예정' };
    const rows = C.map(c => `<li><button type="button" class="sx-gtm-row ${c.status}${c.code === cur.code ? ' on' : ''}" data-sx-gtm="${esc(c.code)}" aria-pressed="${c.code === cur.code}">`
      + `<span class="sx-gtm-rank">${c.status === 'done' ? '✓' : esc(c.priority)}</span><span class="sx-gtm-txt"><b>${esc(c.name)}</b><small>${esc(c.summary)}</small></span>`
      + `<span class="sx-gtm-meta"><i class="sx-gtm-st ${c.status}">${st[c.status] || ''}</i><small>공개 신호 ${gtmCount(c)}건</small></span></button></li>`).join('');
    const act = cur.status === 'done' && cur.link
      ? `<a class="btn primary" href="${esc(cur.link)}">${esc(cur.name)} GTM 브리프 보기 →</a>`
      : `<a class="btn primary" href="mailto:joekang@naver.com?subject=${encodeURIComponent('KeepSignal GTM 모듈 추가 문의: ' + cur.name)}">${esc(cur.name)} 모듈 추가 문의 →</a>`;
    host.innerHTML = `<div class="sx-gtm-grid"><div><h3 class="sx-gtm-h">대상 국가와 진행 현황</h3><ol class="sx-gtm-list">${rows}</ol></div>`
      + `<div class="sx-gtm-mapbox"><div class="sx-gtm-map"><iframe title="${esc(cur.name)} 지도 (Google 지도)" src="${esc(mapSrc(cur))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`
      + `<div class="sx-gtm-cap"><b>${esc(cur.name)}</b> · ${st[cur.status] || ''} · 지도: Google 지도 · <a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(cur.map || cur.name)}" target="_blank" rel="noopener noreferrer">Google 지도에서 열기 ↗</a></div>`
      + `<div class="sx-gtm-inc"><span>모듈 구성</span>${(GTMD.includes || []).map(x => `<em>${esc(x)}</em>`).join('')}</div>`
      + `<div class="sx-gtm-act">${act}<small>${esc(GTMD.pricing || '')}</small></div></div></div>`
      + `<p class="small">${esc(GTMD.note || '')} 자료 기준 ${esc(GTMD.updatedAt || '')}.</p>`;
  }

  /* real cases */
  function cases() {
    const host = $('sxCases');
    if (!host || !feed.length) return;
    const used = new Set(), picked = [];
    (CASES || []).forEach(c => { const s = sig(c.id); if (s && !used.has(s.id)) { used.add(s.id); picked.push({ s, label: c.label }); } });
    for (const s of feed) { if (picked.length >= 3) break; const o = mainOrg(s.id); if (!used.has(s.id) && o && o.logo && s.opportunity) { used.add(s.id); picked.push({ s, label: s.region }); } }
    host.innerHTML = picked.slice(0, 3).map(({ s, label }) => {
      const c = co(s.id) || {}, o = mainOrg(s.id), op = s.opportunity || {}, k = IND[c.industry] ? c.industry : '';
      const hp = o && safe(o.homepage), nw = (c.news || [])[0];
      return `<article class="sx-case"><div class="sx-case-media" style="${k ? bg(k) : ''}">${logo(o)}<span class="sx-ind-label">${esc(label)}</span></div><div class="sx-case-body">`
        + `<h3>${esc(short(s.company))}</h3><ol class="sx-case-flow">`
        + `<li><b>신호</b><span>${esc(s.title)} <small>${esc(window.KeepSignalOps ? KeepSignalOps.dateLabel(s) : s.date)} · <a href="${esc(safe(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.source)} 원문 ↗</a></small></span></li>`
        + (op.needHypothesis ? `<li><b>판단</b><span>${esc(op.needHypothesis)}</span></li>` : '')
        + (op.proposal ? `<li><b>제안</b><span>${esc(op.proposal)}</span></li>` : '')
        + (op.firstQuestion ? `<li><b>첫 질문</b><span>${esc(op.firstQuestion)}</span></li>` : '')
        + `</ol><div class="sx-case-actions"><button type="button" class="primary" data-sx-open="${esc(s.id)}">브리프 전체 보기</button>${hp ? `<a href="${esc(hp)}" target="_blank" rel="noopener noreferrer">공식 홈페이지 ↗</a>` : ''}${nw && safe(nw.url) ? `<a href="${esc(safe(nw.url))}" target="_blank" rel="noopener noreferrer">관련 뉴스 ↗</a>` : ''}</div></div></article>`;
    }).join('') + `<p class="sx-cases-more"><a class="sx-full-link" href="#radar-all">검증 기회 ${feed.length}건 전체 보기 →</a></p>`;
  }

  /* industry tiles */
  function industries() {
    const host = $('sxIndustries');
    if (!host || !feed.length) return;
    const groups = {};
    feed.forEach(s => { const c = co(s.id); const k = c && c.industry; if (k && IND[k]) (groups[k] = groups[k] || []).push(s); });
    const keys = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length).slice(0, 8);
    host.innerHTML = keys.map(k => `<button type="button" class="sx-ind" data-sx-ind="${k}" aria-pressed="${ind === k}" style="${bg(k)}"><small>${esc(IND[k][1])}</small><strong>${esc(IND[k][0])}</strong><span class="sx-n">공개 신호 ${groups[k].length}건</span><span class="sx-logos">${groups[k].slice(0, 4).map(s => logo(mainOrg(s.id))).join('')}</span></button>`).join('');
    const note = $('sxIndNote');
    if (note) note.innerHTML = ind ? `<span><b>${esc(IND[ind][0])}</b> 산업 신호만 표시 중</span><button type="button" data-sx-ind="">전체 보기</button>` : '';
  }

  /* opportunity cards */
  function decorateCards() {
    const cards = document.querySelectorAll('#cards .card');
    let hidden = 0;
    cards.forEach(card => {
      const b = card.querySelector('[data-view]');
      if (!b) return;
      const id = b.dataset.view, c = co(id), s = sig(id);
      if (!card.dataset.sx) {
        card.dataset.sx = '1';
        const o = mainOrg(id) || { name: card.querySelector('h3') ? card.querySelector('h3').textContent : '' };
        const k = c && IND[c.industry] ? c.industry : '';
        if(s?.solution) card.classList.add('ks-solution-card');
        const first = card.firstElementChild;
        if (first) first.classList.add('sx-main');
        card.insertAdjacentHTML('afterbegin', `<div class="sx-media" style="${k ? bg(k) : ''}">${k ? `<span class="sx-ind-label">${esc(IND[k][0])}</span>` : s?.solution ? `<span class="sx-ind-label">${esc(s.solution.country)}</span>` : ''}${logo(o)}</div>`);
        if (c) {
          const links = c.orgs.filter(x => safe(x.homepage)).map(x => `<a href="${esc(safe(x.homepage))}" target="_blank" rel="noopener noreferrer">${esc(short(x.name))} 홈페이지 ↗</a>`);
          if (c.news && c.news.length) links.push(`<span class="sx-news-n">관련 뉴스 ${c.news.length}건 · 브리프에서 보기</span>`);
          const act = card.querySelector('.actions');
          if (links.length && act) act.insertAdjacentHTML('beforebegin', `<div class="sx-links">${links.join('')}</div>`);
        }
        card.dataset.ind = k;
        const main = card.querySelector('.sx-main'), opp = card.querySelector('.opportunity'), ctx = card.querySelector('.card-context');
        const ev = main && [...main.querySelectorAll(':scope > p')].find(p => !p.classList.contains('card-context'));
        if (ev) ev.classList.add('sx-clamp');
        if (opp) {
          const det = document.createElement('details');
          det.className = 'sx-detail';
          det.innerHTML = '<summary>세부 내용 더 보기 <span>왜 우리 회사 · 왜 지금 · 제안 · 첫 행동</span></summary>';
          opp.replaceWith(det);
          if (ctx) det.appendChild(ctx);
          det.appendChild(opp);
        }
      }
      const hide = ind && card.dataset.ind !== ind;
      card.classList.toggle('sx-hide', !!hide);
      if (hide) hidden++;
    });
    const full = isFull(), limit = full ? radarLimit : TOP;
    let shown = 0;
    cards.forEach(card => {
      if (card.classList.contains('sx-hide')) { card.classList.remove('sx-page'); return; }
      shown++;
      card.classList.toggle('sx-page', shown > limit);
    });
    const more = $('sxRadarMore');
    if (more) more.innerHTML = !full
      ? (shown > TOP ? `<a class="sx-full-link" href="#${FULL}">전체 기회 ${shown}건 보기 →</a><span>기회점수 상위 ${TOP}건 표시 중 · 지역별 탭과 검색은 전체 보기에서</span>` : '')
      : (shown > radarLimit ? `<button type="button" data-sx-radar-more>기회 ${shown - radarLimit}건 더 보기</button><span>${radarLimit}건 / ${shown}건 표시</span>` : `<span>${shown}건 모두 표시</span>`);
    tabs();
    const note = $('sxIndNote');
    if (note && ind) note.innerHTML = `<span><b>${esc(IND[ind][0])}</b> 산업 신호 ${cards.length - hidden}건 표시 중</span><button type="button" data-sx-ind="">전체 보기</button>`;
  }

  /* hash sub-pages: main story vs tool views */
  const VIEWS = {"solutions":["solutions"],"radar-all":["industries","dashboard","news"],"my-workspace":["workspace"],"why":["why"],"services":["services","ai-team","gtm-intro","ax"],"cases":["cases","export-success"],"pricing":["pricing","voucher"],"about":["about"],"start":["adopt","contact"]};
  const LEGACY = {"dashboard":"radar-all","news":"radar-all","industries":"radar-all","workspace":"my-workspace","how":"why","method":"start","ai-team":"services","gtm-intro":"services","ax":"services","voucher":"pricing","export-voucher":"pricing","subscriptions":"pricing","pilotCta":"pricing","about-expertise":"about","about-impact":"about","family":"about","adopt":"start","contact":"start","export-success":"cases"};
  const hashId = () => decodeURIComponent(location.hash.slice(1));
  const viewOf = () => VIEWS[hashId()] ? hashId() : (LEGACY[hashId()] || '');
  const isFull = () => viewOf() === FULL;
  function applyMode(scroll) {
    const view = viewOf(), full = view === FULL, root = document.documentElement, was = root.classList.contains('sx-radar-full'), wasView = root.dataset.sxView || '';
    root.classList.toggle('sx-radar-full', full);
    if (view) root.dataset.sxView = view; else delete root.dataset.sxView;
    document.querySelectorAll('main>section').forEach(sec => sec.classList.toggle('sx-in-view', !!view && VIEWS[view].includes(sec.id)));
    const h = $('sxRadarTitle');
    if (h) h.textContent = '전체 영업기회';
    if (was && !full) {
      ind = ''; radarLimit = PAGE;
      ['search', 'solutionFilter', 'regionFilter', 'typeFilter'].forEach(id => { const el = $(id); if (el) el.value = ''; });
      const rf = $('regionFilter'); if (rf) rf.dispatchEvent(new Event('change', { bubbles: true }));
      industries();
    }
    decorateCards();
    if (!scroll && !view) return;
    const tgt = hashId() && !VIEWS[hashId()] ? document.getElementById(hashId()) : null;
    if (view && !tgt) scrollTo({ top: 0, behavior: 'instant' });
    else if (tgt) tgt.scrollIntoView({ block: 'start', behavior: 'instant' });
    else if (wasView) { const d = $('how'); if (d) scrollTo({ top: 0, behavior: 'instant' }); }
  }
  window.addEventListener('hashchange', () => applyMode(true));

  function tabs() {
    const bar = $('sxTabs'), rf = $('regionFilter');
    if (!bar || !rf) return;
    const counts = {};
    feed.forEach(s => { counts[s.region] = (counts[s.region] || 0) + 1; });
    bar.innerHTML = TABS.filter(t => !t || counts[t]).map(t => `<button type="button" role="tab" data-sx-tab="${esc(t)}" aria-selected="${rf.value === t}">${t || '전체'} <small>${t ? counts[t] : feed.length}</small></button>`).join('');
  }

  function decorateSim() {
    document.querySelectorAll('#simResults .sim-item').forEach(item => {
      if (item.dataset.sx) return;
      const b = item.querySelector('[data-preview]'), h = item.querySelector('h4');
      if (!b || !h) return;
      item.dataset.sx = '1';
      const wrap = document.createElement('div');
      wrap.className = 'sx-org';
      wrap.innerHTML = logo(mainOrg(b.dataset.preview));
      h.replaceWith(wrap); wrap.appendChild(h);
    });
  }

  /* brief dialog */
  function decorateBrief() {
    const d = $('detail');
    if (!d || !current || d.querySelector('.sx-brief-head')) return;
    const c = co(current), s = sig(current);
    if (!c && !s) return;
    const k = c && IND[c.industry] ? c.industry : '', p = photo(k);
    const orgs = c ? c.orgs : [{ name: s.company }];
    d.insertAdjacentHTML('afterbegin', `<div class="sx-brief-head" style="${k ? bg(k) : ''}">${p ? `<span class="sx-ph">${credit(p)}</span>` : ''}<div class="sx-orgs">${orgs.map(o => `<div class="sx-org-card">${logo(o)}<div><b>${esc(o.name)}</b>${o.about ? `<span>${esc(o.about)}</span>` : ''}${safe(o.homepage) ? `<a href="${esc(safe(o.homepage))}" target="_blank" rel="noopener noreferrer">공식 홈페이지 ↗</a>` : '<span>공식 홈페이지 미확인</span>'}</div></div>`).join('')}</div></div>`);
    if (c && c.news && c.news.length) {
      const html = '<h4>관련 뉴스</h4><ul class="sx-brief-news">' + c.news.map(n => `<li><a href="${esc(safe(n.url))}" target="_blank" rel="noopener noreferrer"><small>${esc(n.source)} · ${esc(n.date)}</small>${esc(n.title)} ↗</a></li>`).join('') + '</ul><p class="small">언론·기업 뉴스룸 공개 기사입니다. 사실관계는 원문에서 확인하세요.</p>';
      const anchor = [...d.querySelectorAll('a')].find(a => a.textContent.indexOf('원문 확인') === 0);
      (anchor || d.lastElementChild).insertAdjacentHTML('afterend', html);
    }
  }

  /* related news section */
  function news() {
    const host = $('sxNews');
    if (!host || !feed.length) return;
    const items = [];
    Object.entries(M.companies).forEach(([id, c]) => (c.news || []).forEach(n => { if (sig(id) && safe(n.url)) items.push({ ...n, id, c }); }));
    items.sort((a, b) => b.date.localeCompare(a.date));
    const seen = new Set(), firsts = [], rest = [];
    items.forEach(n => (seen.has(n.id) ? rest : (seen.add(n.id), firsts)).push(n));
    items.splice(0, items.length, ...firsts, ...rest);
    const shown = items.slice(0, newsAll);
    host.innerHTML = '<div class="sx-news-grid">' + shown.map(n => {
      const s = sig(n.id), o = mainOrg(n.id), k = IND[n.c.industry] ? n.c.industry : '';
      return `<a class="sx-news-card" href="${esc(safe(n.url))}" target="_blank" rel="noopener noreferrer"><div class="sx-thumb" style="${k ? bg(k) : ''}">${logo(o)}</div><div class="sx-body"><span class="sx-meta">${esc(n.source)} · ${esc(n.date)}</span><b>${esc(n.title)}</b><span class="sx-co">${esc(short(s.company))} · ${esc(s.title)}</span></div></a>`;
    }).join('') + '</div>' + (items.length > newsAll ? `<div class="sx-more"><button type="button" data-sx-more>관련 뉴스 ${items.length - newsAll}건 더 보기</button></div>` : '');
  }

  /* photo bands and credits */
  function bands() {
    [['method', 'method'], ['pricing', 'pilot'], ['workspace', 'workspace']].forEach(([sec, key]) => {
      const s = $(sec), p = photo(key);
      if (!s || !p || s.querySelector('.sx-photo-band')) return;
      const lead = s.querySelector('.section-lead');
      if (lead) lead.insertAdjacentHTML('afterend', `<div class="sx-photo-band" role="img" aria-label="${esc(p.alt || '')}" style="${bg(key)}"><span class="sx-ph">${credit(p)}</span></div>`);
    });
    const f = document.querySelector('footer .wrap'), users = [...new Map(Object.values(M.photos).map(p => [p.user, p])).values()];
    if (f && users.length && !f.querySelector('.sx-credits'))
      f.insertAdjacentHTML('beforeend', `<p class="sx-credits">사진: Unsplash 라이선스 — ${users.map(p => `<a href="https://unsplash.com/@${esc(p.user)}?utm_source=keepsignal&utm_medium=referral" target="_blank" rel="noopener">@${esc(p.user)}</a>`).join(', ')}. 기업 로고와 상표는 각 회사의 자산이며 기업 식별 목적으로만 표시합니다.</p>`);
  }

  function all() { hero(); stats(); cases(); gtm(); industries(); decorateSim(); decorateCards(); news(); bands(); }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-view],[data-preview],[data-sx-open],[data-sx-ind],[data-sx-more],[data-sx-tab],[data-sx-radar-more],[data-sx-radar-less],[data-sx-gtm]');
    if (!t) return;
    if (t.dataset.view || t.dataset.preview) { current = t.dataset.view || t.dataset.preview; return; }
    if (t.hasAttribute('data-sx-tab')) { const rf = $('regionFilter'); rf.value = t.dataset.sxTab; radarLimit = PAGE; rf.dispatchEvent(new Event('change', { bubbles: true })); return; }
    if (t.hasAttribute('data-sx-gtm')) { gtmSel = t.dataset.sxGtm; gtm(); const b = document.querySelector(`[data-sx-gtm="${CSS.escape(gtmSel)}"]`); if (b) b.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-sx-radar-more')) { radarLimit += PAGE * 2; decorateCards(); return; }
    
    if (t.dataset.sxOpen) { current = t.dataset.sxOpen; if (window.keepSignalOpen) window.keepSignalOpen(current, t); return; }
    if (t.hasAttribute('data-sx-more')) { newsAll = 999; news(); return; }
    if (t.hasAttribute('data-sx-ind')) {
      ind = ind === t.dataset.sxInd ? '' : t.dataset.sxInd; radarLimit = PAGE;
      industries(); decorateCards();
      if (ind) { if (!isFull()) { location.hash = FULL; return; } const d = $('dashboard'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
  }, true);

  ['search', 'solutionFilter', 'regionFilter', 'typeFilter', 'sort'].forEach(id => { const el = $(id); if (el) el.addEventListener(id === 'search' ? 'input' : 'change', () => { radarLimit = PAGE; }, true); });
  $('solutionFilter').addEventListener('change', () => { ind = ''; industries(); decorateCards(); });
  const onlySaved = $('onlySaved'); if (onlySaved) onlySaved.addEventListener('click', () => { radarLimit = PAGE; }, true);

  const obs = new MutationObserver(() => {
    if (!ready) return; decorateSim(); decorateCards(); decorateBrief(); });
  ['cards', 'simResults', 'detail'].forEach(id => { const el = $(id); if (el) obs.observe(el, { childList: true }); });

  Promise.all([
    fetch('media.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
    fetch('signals.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
    fetch('cases.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({})),
    fetch('gtm-modules.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))
  ]).then(([m, s, cs, g]) => {
    META = s || {}; CASES = (cs && cs.cases) || []; GTMD = g || {};
    M = { photos: (m && m.photos) || {}, companies: (m && m.companies) || {} };
    feed = Array.isArray(s && s.signals) ? s.signals.filter(x=>!window.KeepSignalOps||KeepSignalOps.active(x,new Date().toISOString())) : [];
    feed.forEach(x=>{if(!M.companies[x.id])M.companies[x.id]={industry:x.industry||'consulting',orgs:[{name:x.company}],news:[]};});
    feed.filter(x=>x.solution&&x.publishedAt&&x.opportunityKind==='announced-project').forEach(x=>{
      const org=M.companies[x.id];
      if(!org.news?.length)org.news=[{title:x.title,source:x.source,date:x.publishedAt,url:x.url}];
    });
    ready = true;
    all();
    applyMode(isFull());
    decorateBrief();
  });
})();

