/* KeepSignal 고객 여정 렌더러: journey.json → [data-sj] (생성: scripts/build_signal_journey.py) */
(() => {
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const ext = h => /^https?:/.test(h) ? ' target="_blank" rel="noopener noreferrer"' : '';
  const a = ([t, h, cls = ''], extra = '') => `<a class="btn${cls ? ' ' + cls : ''}" href="${E(h)}"${ext(h)}${extra}>${E(t)}</a>`;
  const fig = ([src, w, h, alt, by, url]) => `<figure class="journey-photo"><img src="${E(src)}" width="${w}" height="${h}" alt="${E(alt)}" loading="lazy" decoding="async"><figcaption>참고 사진 · <a href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(by)}</a></figcaption></figure>`;
  const won = v => v.toLocaleString('ko-KR') + '만원';
  const R = {
    steps: d => `<div class="journey-steps">${d.steps.map((s, i) => `<article><span class="journey-num">${String(i + 1).padStart(2, '0')}</span><h3>${E(s.q)}</h3><p>${E(s.do)}</p><p class="journey-output"><b>받는 결과</b>${E(s.out)}</p><p><strong>효용:</strong> ${E(s.use)}</p>${a(s.cta)}</article>`).join('')}</div>`,
    sample: ({sample: s}) => `<div class="journey-sample">${fig(s.photo)}<div><span class="tag manual">${E(s.tag)}</span><h3>${E(s.title)}</h3><ol>${s.flow.map(([k, t]) => `<li><b>${E(k)}:</b> ${E(t)}</li>`).join('')}</ol><p class="small">${E(s.note)}</p></div></div>`,
    options: d => `<div class="journey-options">${d.options.map(o => `<article><span class="tag${o.tag[1] ? ' ' + o.tag[1] : ''}">${E(o.tag[0])}</span><h3>${E(o.name)}</h3><p class="journey-price">${E(o.price)}</p><p>${E(o.when)}</p><p class="journey-output"><b>결과물</b>${E(o.out)}</p>${a(o.cta)}</article>`).join('')}</div><p class="journey-nav-note">${E(d.optionsNote)}</p>`,
    project: ({project: p}) => `<span class="kicker light">${E(p.kicker)}</span><h3 class="journey-heading">${E(p.title)}</h3><p class="section-lead">${E(p.lead)}</p>
      <div class="journey-policy"><h4>${E(p.policy.title)}</h4><p>${E(p.policy.lead)}</p><div class="journey-tracks">${p.policy.tracks.map(([n, who, cap, rate, link]) => `<div><b>${E(n)}</b><span>${E(who)}</span><span>${E(cap)}</span><strong>${E(rate)}</strong><em>${E(link)}</em></div>`).join('')}</div><p class="small">출처: ${p.policy.src.map(([t, u]) => `<a href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(t)}</a>`).join(' · ')}</p></div>
      <div class="notice">${E(p.notice)}</div>
      <div class="voucher-grid">${p.plans.map(x => `<article class="plan${x.featured ? ' featured' : ''}">${fig(x.photo)}<span class="tag">${E(x.tag)}</span><h3>${E(x.title)}</h3><p class="voucher-price">${E(x.price)} <small>/ ${E(x.term)}</small></p><p><b>추천 대상:</b> ${E(x.who)}</p><p><b>고객 가치:</b> ${E(x.value)}</p><ul>${x.items.map(i => `<li>${E(i)}</li>`).join('')}</ul>${a([...x.cta, 'primary'])}</article>`).join('')}</div>
      <h3>기업별 실행 과정과 산출물</h3><div class="voucher-flow">${p.flow.map(([k, t]) => `<div class="step"><b>${E(k)}</b><p>${E(t)}</p></div>`).join('')}</div>
      <div class="panel"><h3>${E(p.cost.title)}</h3><table class="journey-cost"><thead><tr><th>상품</th><th>계약 예시</th><th>지원율 가정</th><th>고객 부담</th></tr></thead><tbody>${p.cost.rows.map(([n, v, r]) => `<tr><th>${E(n)}</th><td>${won(v)}</td><td>${r}%</td><td><b>${won(v * (100 - r) / 100)}</b></td></tr>`).join('')}</tbody></table><p class="small">${E(p.cost.note)}</p>
      ${p.more.map(([s, t, l]) => `<details><summary>${E(s)}</summary><p>${E(t)}</p>${l ? `<a href="${E(l[1])}">${E(l[0])}</a>` : ''}</details>`).join('')}
      <div class="voucher-actions">${p.actions.map(x => a(x)).join('')}</div></div>`,
    final: ({final: f}) => `<div class="journey-final"><div><h3>${E(f.title)}</h3><p>${E(f.text)}</p></div>${a(f.cta)}</div>`,
  };
  const mounts = document.querySelectorAll('[data-sj]');
  if (!mounts.length) return;
  fetch('journey.json?v=20261211-journey2', {cache: 'no-cache'}).then(r => r.json()).then(d => {
    mounts.forEach(m => { const f = R[m.dataset.sj]; if (f) m.innerHTML = f(d); });
    document.documentElement.dataset.sjReady = '1';
    const h = location.hash && document.getElementById(location.hash.slice(1));
    if (h && h.closest('#pricing')) h.scrollIntoView();
  }).catch(() => mounts.forEach(m => { m.innerHTML = '<p class="small">내용을 불러오지 못했습니다. 새로고침해 주세요.</p>'; }));
})();
