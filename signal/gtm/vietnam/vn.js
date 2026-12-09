/* KeepSignal Vietnam GTM: renders everything from data.json using the shared KeepSignalOps scorer. */
(function () {
  'use strict';
  const ops = window.KeepSignalOps;
  const app = document.getElementById('app');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^https:\/\//.test(u || '') ? u : '';
  const PROFILES = {
    industrial: { label: ['제조·자동화', 'Manufacturing'], q: { company: '', purpose: 'sales', focus: '동남아', product: '설비,검사,자동화,부품,소재,클린룸,포장', targetSector: '제조,반도체,전자,식품,자동차' } },
    digital: { label: ['디지털·IT', 'Digital & IT'], q: { company: '', purpose: 'sales', focus: '동남아', product: '데이터,AI,스마트,자동화,추적,시스템', targetSector: '데이터센터,산업단지,반도체,전자,제조' } },
    logistics: { label: ['물류·공급망', 'Logistics'], q: { company: '', purpose: 'sales', focus: '동남아', product: '물류,창고,운송,항만,해운,컨테이너,공급망,콜드체인', targetSector: '제조,식품,전자,자동차,항만' } }
  };
  const ZONES = { north: ['북부 (하노이·하이퐁·박닌)', 'North'], central: ['중부', 'Central'], south: ['남부 (호찌민·동나이)', 'South'] };
  const st = { lang: 'ko', profile: 'industrial', sel: null, data: null };
  const L = (ko, en) => st.lang === 'en' && en ? en : ko;
  const r2 = x => Math.round(x * 100) / 100;

  function evaluate(c) {
    const x = ops.score(c.signal, PROFILES[st.profile].q, st.data.checkedAt + 'T12:00:00+09:00');
    const business = (x.p[0] + x.p[1] + x.p[2] + x.p[4] + x.p[5]) * 90 / 85, access = x.p[3] * 10 / 15;
    return { business: r2(business), access: r2(access), earned: r2(business + access), ceiling: r2(business + access + 20), parts: x.p, hits: x.hits, eligible: x.eligible };
  }
  function ranked() {
    return st.data.accounts.map(c => ({ ...c, score: evaluate(c) })).filter(c => c.score.eligible)
      .sort((a, b) => b.score.earned - a.score.earned || b.checkedAt.localeCompare(a.checkedAt) || a.id.localeCompare(b.id))
      .map((c, i) => ({ ...c, rank: i + 1 }));
  }
  const host = u => { try { return new URL(u).hostname; } catch (e) { return ''; } };
  const logo = c => c.homepage
    ? `<span class="logo"><img src="https://www.google.com/s2/favicons?domain=${esc(host(c.homepage))}&sz=64" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode('${esc(c.short.slice(0, 2))}'))"></span>`
    : `<span class="logo" aria-hidden="true">${esc(c.short.slice(0, 2))}</span>`;
  const mapSrc = q => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${q === 'Vietnam' ? 5 : 11}&hl=${st.lang}&output=embed`;

  function hero(R) {
    const f = st.data.market.fdi, kr = f.byCountry.findIndex(x => x.highlight) + 1;
    return `<section class="hero"><div class="wrap hero-grid"><div><span class="kicker">VIETNAM GO-TO-MARKET · ADD-ON MODULE</span>
      <h1>${L('베트남, 한국 공급망이 옮겨가는 현장에서<br>먼저 만날 10곳', 'Vietnam: the ten accounts to meet first')}</h1>
      <p class="lead">${L(`공개 원문으로 확인한 베트남 기회 ${st.data.accounts.length}건을 사업성·타이밍·접점으로 비교했습니다. 반도체 후공정·기판, 식품, 항만, 신규 산단까지 기업별 근거와 첫 질문을 정리했습니다.`, `${st.data.accounts.length} Vietnam accounts verified from public sources, ranked by business fit, timing and access.`)}</p>
      <div class="hero-actions"><a class="btn primary" href="#ranking">${L('Top 10 보기', 'See Top 10')}</a><a class="btn" href="#map">${L('거점 지도', 'Site map')}</a></div>
      <p class="small">${L('자료 기준', 'As of')} ${esc(st.data.checkedAt)} · ${L('점수는 구매 확률이 아닌 조사 우선순위입니다.', 'Scores are research priority, not purchase probability.')}</p></div>
      <div class="tiles" aria-label="${L('베트남 핵심 지표', 'Key figures')}">
        <div class="tile"><b>${st.data.accounts.length} → ${Math.min(10, R.length)}</b><span>${L('공개 기회 → 우선 조사', 'Pool → priority')}</span></div>
        <div class="tile"><b>$${f.totalUsdBn}bn</b><span>${L(f.period + ' 외국인 투자 등록', 'Registered FDI, Jan–Nov 2026')}</span></div>
        <div class="tile"><b>${kr}${L('위', '')} · $${f.byCountry[kr - 1].usdBn}bn</b><span>${L('한국 신규 투자 국가 순위', 'Korea rank, new projects')}</span></div>
        <div class="tile"><b>$${f.disbursedUsdBn}bn</b><span>${L('실제 집행 · ' + f.disbursedNote, 'Disbursed, 5-year high')}</span></div>
        <p class="small" style="grid-column:1/-1;margin:0">${L('출처', 'Source')}: <a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.source)} ↗</a></p></div></div></section>`;
  }

  function market() {
    const m = st.data.market, f = m.fdi, max = Math.max(...f.byCountry.map(x => x.usdBn));
    const rows = f.byCountry.map(x => `<div class="bar-row${x.highlight ? ' hl' : ''}" tabindex="0" data-tip="${esc(L(x.name, x.name_en))} · $${x.usdBn}bn · ${(x.usdBn / f.newUsdBn * 100).toFixed(1)}%"><span>${esc(L(x.name, x.name_en))}</span><span class="track"><span class="fill" style="display:block;width:${(x.usdBn / max * 100).toFixed(1)}%"></span></span><span class="val">$${x.usdBn < 1 ? x.usdBn.toFixed(2) : x.usdBn}bn</span></div>`).join('');
    const facts = (b, t) => `<h3>${t}</h3><ul class="facts">${b.facts.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="src">${L('출처', 'Source')}: <a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.source)} ↗</a></p>`;
    return `<section id="market" class="section"><div class="wrap"><span class="kicker">01 / MARKET</span><h2>${L('왜 지금 베트남인가', 'Why Vietnam now')}</h2>
      <div class="grid2"><div class="card"><div class="chart-head"><h3>${L(f.period + ' 신규 프로젝트 등록자본 · 투자국별', 'New-project registered capital by investor, Jan–Nov 2026')}</h3><span class="small">${L('단위: 10억 달러', 'US$ bn')}</span></div>
        <div class="bars" id="fdiBars" role="img" aria-label="${L('투자국별 신규 등록자본 막대 그래프', 'Bar chart of new registered capital by investor')}">${rows}</div>
        <p class="small">${L(`신규 프로젝트 ${f.newProjects.toLocaleString()}건 · $${f.newUsdBn}bn 중 제조업 ${f.manufacturingShareNew}%, 운송·창고 ${f.logisticsShareNew}%. 증액 $${f.addedUsdBn}bn 별도.`, `${f.newProjects.toLocaleString()} new projects, $${f.newUsdBn}bn; manufacturing ${f.manufacturingShareNew}%, transport & warehousing ${f.logisticsShareNew}%.`)}</p>
        <p class="src">${L('출처', 'Source')}: <a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.source)} ↗</a></p></div>
        <div class="card">${facts(m.korea, L('박닌: 한국 투자 1위 지역', 'Bac Ninh: #1 for Korean investment'))}${facts(m.bacninh, L('최근 박닌 투자 인증', 'Recent Bac Ninh approvals'))}</div></div></div></section>`;
  }

  function card(c) {
    const s = c.signal, o = s.opportunity || {}, sc = c.score, n = c.nodes[0];
    const w = v => (v / 120 * 100).toFixed(1) + '%';
    return `<li class="acc${st.sel === c.id ? ' on' : ''}" id="acc-${esc(c.id)}"><div class="rk">${c.rank}<small>${L('순위', 'rank')}</small></div>
      <div><div class="acc-head">${logo(c)}<div><h3>${esc(st.lang === 'en' ? c.short : c.name)}</h3><span class="chip">${esc(L(c.industry, c.industry_en))}</span><span class="chip">${esc(L(n.city, n.city_en))}</span><span class="chip">${esc(ops.dateLabel(s))}</span></div></div>
      <p><strong>${esc(st.lang === 'en' ? c.evidence_en : s.title)}</strong></p>
      <dl><dt>${L('근거', 'Evidence')}</dt><dd>${esc(st.lang === 'en' ? c.evidence_en : s.evidence)}</dd>
      <dt>${L('단계', 'Stage')}</dt><dd>${esc(s.stage)}</dd>
      <dt>${L('제안', 'Proposal')}</dt><dd>${esc(st.lang === 'en' ? c.proposal_en : o.proposal)}</dd>
      <dt>${L('첫 질문', 'First ask')}</dt><dd>${esc(o.firstQuestion)}</dd>
      ${c.trade ? `<dt>${L('무역 단서', 'Trade clue')}</dt><dd>${esc(c.trade.clue)}</dd>` : ''}
      ${c.people.length ? `<dt>${L('공개 인물', 'Public names')}</dt><dd>${c.people.map(p => `${esc(p.name)} · ${esc(p.role)} <span class="small">(${esc(p.scope)})</span>`).join('<br>')}</dd>` : ''}
      <dt>${L('미확인', 'Unknown')}</dt><dd class="small">${esc((o.unknowns || []).join(' · '))}</dd></dl></div>
      <div class="score"><b>${sc.earned.toFixed(1)}<small> / 120</small></b>
        <div class="sbar" aria-hidden="true"><i class="b" style="width:${w(sc.business)}"></i><i class="a" style="width:${w(sc.access)}"></i><i class="u" style="width:${w(20)}"></i></div>
        <span class="small">${L('사업성', 'Business')} ${sc.business.toFixed(1)}/90 · ${L('접근', 'Access')} ${sc.access.toFixed(1)}/10 · ${L('인물·보너스 20점 미확정', 'people/bonus 20 pts unverified')}</span>
        <div class="links"><a class="btn" href="${esc(safe(s.url))}" target="_blank" rel="noopener noreferrer">${L('원문', 'Source')} ↗</a>
        ${safe(c.homepage) ? `<a class="btn" href="${esc(c.homepage)}" target="_blank" rel="noopener noreferrer">${L('공식 홈페이지', 'Homepage')} ↗</a>` : ''}
        <button type="button" data-map="${esc(c.id)}">${L('지도에서 보기', 'Show on map')}</button></div></div></li>`;
  }

  function ranking(R) {
    const btns = Object.entries(PROFILES).map(([k, p]) => `<button type="button" data-profile="${k}" aria-pressed="${k === st.profile}">${esc(L(p.label[0], p.label[1]))}</button>`).join('');
    return `<section id="ranking" class="section"><div class="wrap"><span class="kicker">02 / TOP 10</span><h2>${L('판매 관점별 우선 조사 Top 10', 'Top 10 by sales lens')}</h2>
      <div class="toolbar" role="group" aria-label="${L('판매 관점', 'Sales lens')}">${btns}</div>
      <div class="legend"><span><i style="background:#23306b"></i>${L('사업성 (90)', 'Business (90)')}</span><span><i style="background:#1d6f70"></i>${L('공식 접점 (10)', 'Access (10)')}</span><span><i style="background:repeating-linear-gradient(45deg,#dce3ed 0 3px,#fff 3px 6px);border:1px solid #dce3ed"></i>${L('미확정 (인물 15 + 보너스 5)', 'Unverified (people 15 + bonus 5)')}</span></div>
      <ol class="rank-list" style="margin-top:14px">${R.slice(0, 10).map(card).join('')}</ol></div></section>`;
  }

  function mapSec(R) {
    const sel = R.find(c => c.id === st.sel), q = sel ? sel.nodes[0].mapQuery : 'Vietnam';
    const groups = Object.keys(ZONES).map(z => {
      const items = R.filter(c => c.nodes[0].zone === z);
      if (!items.length) return '';
      return `<div class="zone"><h4>${esc(L(ZONES[z][0], ZONES[z][1]))} · ${items.length}${L('건', '')}</h4><ul>${items.map(c => `<li><button type="button" data-map="${esc(c.id)}" aria-pressed="${c.id === st.sel}"><span>${c.rank}. ${esc(c.short)}</span><small>${esc(L(c.nodes[0].city, c.nodes[0].city_en))}</small></button></li>`).join('')}</ul></div>`;
    }).join('');
    return `<section id="map" class="section"><div class="wrap"><span class="kicker">03 / SITES</span><h2>${L('거점 지도', 'Site map')}</h2>
      <p class="lead">${L('계정을 누르면 Google 지도에서 산업단지·도시 위치를 보여 줍니다. 위치는 공개 원문의 산단·도시 기준이며 확정 사업장 주소가 아닙니다.', 'Select an account to show its industrial park or city on Google Maps. Locations are park/city level, not registered addresses.')}</p>
      <div class="map-layout"><div class="map-frame"><iframe id="gmap" title="${esc(L('베트남 거점 지도 (Google 지도)', 'Vietnam site map (Google Maps)'))}" src="${esc(mapSrc(q))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
      <div class="zones">${groups}<p class="small">${L('지도', 'Map')}: Google · <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer">${L('Google 지도에서 열기', 'Open in Google Maps')} ↗</a> · <button type="button" data-map="">${L('전체 보기', 'All Vietnam')}</button></p></div></div></div></section>`;
  }

  function pool(R) {
    const rows = R.map(c => `<tr><td class="num">${c.rank}</td><td><strong>${esc(c.short)}</strong><br><span class="small">${esc(L(c.industry, c.industry_en))}</span></td><td>${esc(c.signal.title)}</td><td class="num">${c.score.earned.toFixed(1)}</td><td>${esc(c.signal.publishedAt || c.signal.date)}</td><td><a href="${esc(safe(c.signal.url))}" target="_blank" rel="noopener noreferrer">${esc(c.signal.source)} ↗</a></td></tr>`).join('');
    return `<section id="pool" class="section"><div class="wrap"><span class="kicker">04 / LEDGER</span><h2>${L(`전체 조사 풀 ${R.length}건 · 근거 원장`, `Research universe (${R.length}) · evidence ledger`)}</h2>
      <div class="scroll-table"><table><thead><tr><th>${L('순위', 'Rank')}</th><th>${L('계정', 'Account')}</th><th>${L('공개 사실', 'Public fact')}</th><th>${L('확보점수', 'Score')}</th><th>${L('발표일', 'Published')}</th><th>${L('원문', 'Source')}</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="small">${L('확인 시각', 'Checked')} ${esc(st.data.accounts[0].checkedAt)} · ${esc(st.data.scope)}</p></div></section>`;
  }

  function method() {
    return `<section id="method" class="section"><div class="wrap"><span class="kicker">05 / METHOD</span><h2>${L('조사와 점수 방식', 'How we research and score')}</h2>
      <div class="method"><div class="card"><h3>${L('수집', 'Collect')}</h3><p class="small">${L('베트남 정부·성 기관지, 기업 공시, 한국·베트남 경제지 원문을 읽고 기업·사업·금액·일정을 대조했습니다. 기존 KeepSignal 피드의 베트남 신호 3건을 포함합니다.', 'Government, provincial and company sources plus Korean/Vietnamese business press, read and cross-checked.')}</p></div>
      <div class="card"><h3>${L('점수', 'Score')}</h3><p class="small">${L('KeepSignal 공통 6요소(적합성·수요·시점·접근·가치·근거)를 재사용해 사업성 90점, 공식 접점 10점으로 환산합니다. 인물 15점·보너스 5점은 미확정으로 남겨 120점 만점 중 확보점수를 보여 줍니다.', 'Shared six-factor model rescaled to business 90 + access 10; people 15 and bonus 5 stay unverified out of 120.')}</p></div>
      <div class="card"><h3>${L('한계', 'Limits')}</h3><p class="small">${L('구매 접수 창구를 확인하지 못한 계정은 접근 점수를 낮췄습니다. 투자액을 계약금액으로 바꾸지 않으며, 텀시트·MOU는 확정 계약으로 보지 않습니다. 실거래 물동량 자료는 확보하지 않았습니다.', 'Unverified buying channels lower access. Investment is not contract value; term sheets and MOUs are not contracts. No shipment data.')}</p></div></div>
      <p class="notice" style="margin-top:16px">${L('이 모듈은 KeepSignal 기본 구독에 국가 단위로 더하는 부가 서비스입니다. 맞춤 범위는 ', 'This is a per-country add-on to KeepSignal. For a custom scope, ')}<a href="mailto:joekang@naver.com?subject=${encodeURIComponent('KeepSignal 베트남 GTM 모듈 문의')}">${L('문의하기', 'contact us')}</a>.</p></div></section>`;
  }

  function render() {
    const R = ranked();
    document.documentElement.lang = st.lang;
    app.className = ''; app.removeAttribute('role');
    app.innerHTML = hero(R) + market() + ranking(R) + mapSec(R) + pool(R) + method();
    document.querySelectorAll('[data-ko]').forEach(e => { e.textContent = st.lang === 'en' ? e.dataset.en : e.dataset.ko; });
    document.getElementById('language').textContent = st.lang === 'en' ? 'KO' : 'EN';
  }

  let tip;
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-profile]'), m = e.target.closest('[data-map]');
    if (p) { st.profile = p.dataset.profile; render(); document.getElementById('ranking').scrollIntoView(); }
    if (m) { st.sel = m.dataset.map || null; render(); document.getElementById('map').scrollIntoView(); }
    if (e.target.closest('.menu-toggle')) { const n = document.getElementById('site-nav'), o = n.classList.toggle('open'); e.target.closest('.menu-toggle').setAttribute('aria-expanded', o); }
    else if (e.target.closest('.nav a')) document.getElementById('site-nav').classList.remove('open');
  });
  document.getElementById('language').addEventListener('click', () => { st.lang = st.lang === 'ko' ? 'en' : 'ko'; render(); });
  const showTip = e => {
    const r = e.target.closest && e.target.closest('.bar-row');
    if (!r) { if (tip) tip.remove(); tip = null; return; }
    if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'tooltip'); }
    tip.textContent = r.dataset.tip; r.appendChild(tip);
    const fill = r.querySelector('.fill'), box = r.getBoundingClientRect(), fb = fill.getBoundingClientRect();
    tip.style.left = (fb.right - box.left) + 'px'; tip.style.top = '0px';
  };
  document.addEventListener('mouseover', showTip); document.addEventListener('focusin', showTip);

  fetch('data.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.json(); })
    .then(d => { st.data = d; render(); if (location.hash) { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); } })
    .catch(() => { app.textContent = '자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'; });
})();
