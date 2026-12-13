/* KeepSignal Case Study — interactive 2D renderer (no WebGL). Data: cases.json / smart-btu/data.json */
(function () {
  'use strict';
  var app = document.getElementById('cx-app');
  if (!app) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } }
  function money(n) { return n < 1 ? Math.round(n * 10000).toLocaleString('ko-KR') + '만원' : won(n); }
  function won(n) { return n.toLocaleString('ko-KR', { maximumFractionDigits: 2 }) + '억원'; }
  function host(u) { try { return new URL(u).hostname.replace(/^www\d?\./, ''); } catch (_) { return u; } }
  function ext(u, t, cls) { return '<a class="' + (cls || '') + '" href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a>'; }

  function countUp(root) {
    $$('[data-count]', root).forEach(function (el) {
      var to = +el.dataset.count, pre = el.dataset.pre || '';
      if (reduce || !('IntersectionObserver' in window)) { el.textContent = pre + to.toLocaleString('ko-KR'); return; }
      el.textContent = pre + '0';
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect();
        var t0 = performance.now();
        (function f(t) { var k = Math.min(1, (t - t0) / 900); k = 1 - Math.pow(1 - k, 3); el.textContent = pre + Math.round(to * k).toLocaleString('ko-KR'); if (k < 1) requestAnimationFrame(f); })(t0);
      });
      io.observe(el);
    });
  }
  function reveal(root) {
    if (reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.cx-sec', root).forEach(function (s) { s.classList.add('rv'); io.observe(s); });
  }
  function seg(name, items, active) {
    return '<div class="cx-seg" role="tablist" data-seg="' + name + '">' + items.map(function (it, i) {
      return '<button type="button" role="tab" aria-selected="' + (i === active) + '" data-i="' + i + '">' + esc(it) + '</button>';
    }).join('') + '</div>';
  }
  function bindSeg(root, name, fn) {
    var box = $('[data-seg="' + name + '"]', root); if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', box).forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      fn(+b.dataset.i);
    });
  }

  /* ------------------------------------------------------------ index */
  function renderIndex(d) {
    var flow = d.flow.map(function (f, i) { return '<li><b>' + (i + 1) + '</b><strong>' + esc(f.k) + '</strong><span>' + esc(f.d) + '</span></li>'; }).join('');
    var cards = d.cases.map(function (c) {
      var n = c.nodes, pos = [[70, 42], [270, 42], [70, 148], [270, 148]];
      var svg = '<svg class="cx-node" viewBox="0 0 340 190" role="img" aria-label="' + esc(c.title + ' 확장 개념도: ' + n.join(', ')) + '">' +
        n.map(function (x, i) { return '<path class="ln" d="M170 95L' + pos[i][0] + ' ' + pos[i][1] + '"/>'; }).join('') +
        '<g class="core"><rect x="128" y="66" width="84" height="58" rx="12"/><text x="170" y="100">BTU</text></g>' +
        n.map(function (x, i) { return '<g class="nd" style="--d:' + i * 0.35 + 's"><circle cx="' + pos[i][0] + '" cy="' + pos[i][1] + '" r="7"/><text x="' + pos[i][0] + '" y="' + (pos[i][1] + (pos[i][1] < 95 ? -14 : 24)) + '">' + esc(x) + '</text></g>'; }).join('') + '</svg>';
      return '<article class="cx-case"><div class="cx-case-vis">' + svg + '</div><div class="cx-case-body"><p class="cx-eyebrow">' + esc(c.no + ' · ' + c.sector) + '</p><h2>' + esc(c.title) + '</h2><p>' + esc(c.summary) + '</p>' +
        '<div class="cx-chips">' + c.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
        '<div class="cx-mini">' + c.stats.map(function (s) { return '<div><b data-count="' + s.v + '">' + s.v + '</b><small>' + esc(s.u) + '</small><span>' + esc(s.l) + '</span></div>'; }).join('') + '</div>' +
        '<a class="cx-btn" href="' + esc(c.href) + '">사례 상세 보기 →</a> <span class="cx-small">업데이트 ' + esc(c.updated) + '</span></div></article>';
    }).join('');
    app.innerHTML = '<section class="cx-hero cx-hero-sm"><p class="cx-eyebrow">' + esc(d.eyebrow) + '</p><h1>' + esc(d.title) + '</h1><p class="cx-lead">' + esc(d.lead) + '</p>' +
      '<ol class="cx-flow">' + flow + '</ol></section>' +
      '<section class="cx-sec" aria-label="사례 목록">' + cards + '</section><p class="cx-note">' + esc(d.note) + '</p><p><a href="/signal/">← KeepSignal 홈</a></p>';
    countUp(app); reveal(app);
  }

  /* ------------------------------------------------------------ case */
  function sec(id, eyebrow, title, body, cls) {
    return '<section class="cx-sec ' + (cls || '') + '" id="' + id + '"><p class="cx-eyebrow">' + esc(eyebrow) + '</p><h2>' + esc(title) + '</h2>' + body + '</section>';
  }

  function mapSvg(d) {
    var W = 800, H = 330, x0 = -12, x1 = 152, y0 = 62, y1 = -8;
    function P(c) { var p = d.countries[c]; return [((p[0] - x0) / (x1 - x0)) * W, ((y0 - p[1]) / (y0 - y1)) * H]; }
    var dots = '';
    for (var gx = 10; gx < W; gx += 20) for (var gy = 10; gy < H; gy += 20) dots += 'M' + gx + ' ' + gy + 'h.01';
    var home = P('한국'), count = {};
    d.targets.forEach(function (t) { count[t.country] = (count[t.country] || 0) + 1; });
    var arcs = Object.keys(d.countries).filter(function (c) { return c !== '한국'; }).map(function (c) {
      var p = P(c), mx = (home[0] + p[0]) / 2, my = Math.min(home[1], p[1]) - 50;
      return '<path class="arc" data-c="' + esc(c) + '" d="M' + home[0] + ' ' + home[1] + 'Q' + mx + ' ' + my + ' ' + p[0] + ' ' + p[1] + '"/>';
    }).join('');
    var steps = {}; d.entry.steps.forEach(function (s, i) { steps[s.c] = i + 1; });
    var pins = Object.keys(d.countries).map(function (c) {
      var p = P(c), n = count[c] || 0, r = 9 + n * 3, ref = !n, side = d.countries[c][2];
      var st = (d.targets.filter(function (t) { return t.country === c; })[0] || {}).status;
      var lx = side === 'r' ? r + 6 : side === 'l' ? -(r + 6) : 0, ly = side ? 5 : -(r + 8), anc = side === 'r' ? 'start' : side === 'l' ? 'end' : 'middle';
      return '<g class="pin' + (ref ? ' ref' : '') + '" data-c="' + esc(c) + '" tabindex="0" role="button" aria-label="' + esc(c + (n ? ' 후보 ' + n + '곳' : ' 레퍼런스')) + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')">' +
        '<circle class="halo" r="' + (r + 8) + '"/><circle class="dot" r="' + r + '"' + (st ? ' style="fill:' + d.status[st] + '"' : '') + '/>' + (steps[c] ? '<text class="no" y="4">' + steps[c] + '</text>' : '') +
        '<text class="lb" x="' + lx + '" y="' + ly + '" text-anchor="' + anc + '">' + esc(c) + (n ? ' · ' + n : '') + '</text></g>';
    }).join('');
    return '<svg class="cx-map" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="진입 국가 지도"><path class="grid" d="' + dots + '"/>' + arcs + pins + '</svg>';
  }

  function renderCase(d) {
    var m = d.meta;
    var kpis = d.kpis.map(function (k) { return '<div class="cx-kpi"><b><span data-count="' + k.v + '" data-pre="' + esc(k.p || '') + '">' + esc((k.p || '') + k.v) + '</span><small>' + esc(k.u) + '</small></b><span>' + esc(k.l) + '</span></div>'; }).join('');
    var nav = '<nav class="cx-nav" aria-label="사례 섹션"><div class="cx-wrap-in">' + d.nav.map(function (n) { return '<a href="#' + n[0] + '" data-spy="' + n[0] + '">' + esc(n[1]) + '</a>'; }).join('') + '</div></nav>';
    var hero = '<section class="cx-hero"><p><a class="cx-back" href="/signal/cases/">← Case Study 목록</a></p><p class="cx-badge">' + esc(m.badge) + '</p><p class="cx-eyebrow">' + esc(m.eyebrow) + '</p><h1>' + esc(m.title) + '</h1><p class="cx-lead">' + esc(m.lead) + '</p><div class="cx-kpis">' + kpis + '</div></section>';

    var f = d.field;
    var field = sec('field', f.tag, f.title, '<p>' + esc(f.body) + '</p><div class="cx-orbit"><div class="cx-orbit-vis" aria-hidden="true"><svg viewBox="0 0 220 220"><circle class="o3" cx="110" cy="110" r="100"/><circle class="o2" cx="110" cy="110" r="72"/><circle class="o1" cx="110" cy="110" r="44"/><circle class="o0" cx="110" cy="110" r="20"/><text x="110" y="114">더현대</text></svg></div><div>' +
      seg('ring', f.rings.map(function (r) { return r.k; }), 0) + '<div class="cx-panel" id="ringOut" aria-live="polite"></div></div></div>' + (f.photos ? '<div class="cx-field-ph">' + f.photos.map(function (p) { return '<figure><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy"></figure>'; }).join('') + '</div><p class="cx-small">' + esc(f.photoNote || '') + '</p>' : '') + '<p class="cx-note">' + esc(f.note) + '</p>' + (f.deck ? '<a class="cx-deck cx-deck-wide" href="' + esc(f.deck.href) + '"><span class="cx-deck-k">SLIDE CASE · ' + f.deck.slides + '장</span><b>더현대 서울 현장 사례 슬라이드</b><span>' + esc(f.deck.title) + '</span><em>슬라이드로 보기 →</em></a>' : ''));

    var sb = d.signalBrief;
    function signalCards(rows) {
      return '<div class="cx-grid cx-g2">' + rows.map(function (x, i) {
        return '<article class="cx-card"><p class="cx-eyebrow">' + esc(x.country + ' · ' + x.kind) + '</p><h3>' + (i + 1) + '. ' + esc(x.name) + '</h3><p class="cx-small">사건: ' + esc(x.event) + '<br>발행: ' + esc(x.published) + '</p><p><b>공개 사실:</b> ' + esc(x.fact) + '</p><p><b>접촉 조직 가설:</b> ' + esc(x.org) + '</p><p><b>제안 가설:</b> ' + esc(x.offer) + '</p><p><b>경쟁·인증 리스크:</b> ' + esc(x.risk) + '</p><p><b>다음 행동:</b> ' + esc(x.next) + '</p><p>' + ext(x.source, '공식·공개 원문 ↗') + ' · ' + ext(x.contact, '공개 접촉 경로 ↗') + '</p></article>';
      }).join('') + '</div>';
    }
    var signalBrief = sb ? sec('signal-brief', 'SALES INTELLIGENCE · ' + esc(sb.date), '신규 등록 영업 후보 Top ' + sb.newRows.length, '<p class="cx-note">' + esc(sb.note) + '</p>' + signalCards(sb.newRows) + '<h3 class="cx-h3">기존 후보 변경 사항</h3>' + signalCards(sb.changed) + '<p class="cx-note">' + esc(sb.unchanged) + '</p><h3 class="cx-h3">추가 근거</h3><ul class="cx-src">' + sb.additionalSources.map(function (x) { return '<li>' + ext(x[1], esc(x[0])) + '</li>'; }).join('') + '</ul>') : '';

    var e = d.entry;
    var market = sec('market', 'MARKET ENTRY', '시장 진입 전략', '<p>' + esc(e.lead) + '</p><ol class="cx-steps">' + e.steps.map(function (s, i) { return '<li><button type="button" data-c="' + esc(s.c) + '"><b>' + (i + 1) + '</b><strong>' + esc(s.c) + '</strong><span>' + esc(s.k) + '</span></button></li>'; }).join('') + '</ol>' +
      '<div class="cx-mapbox">' + mapSvg(d) + '<div class="cx-legend">' + Object.keys(d.status).map(function (s) { return '<span><i style="background:' + d.status[s] + '"></i>' + esc(s) + '</span>'; }).join('') + '<span><i class="refdot"></i>보도 레퍼런스</span><span class="cx-small">원 크기 = 후보 수 · 숫자 = 진입 순서 · 한국 기점</span></div></div>' +
      '<div class="cx-refs">' + e.refs.map(function (r) { return '<div><b>' + esc(r.c) + '</b>' + esc(r.k) + '</div>'; }).join('') + '</div>' +
      e.notes.map(function (n) { return '<p class="cx-note">' + esc(n) + '</p>'; }).join(''));

    var cs = ['전체'].concat(Object.keys(d.countries).filter(function (c) { return d.targets.some(function (t) { return t.country === c; }); }));
    var targets = sec('targets', 'PIPELINE', '초기 영업 후보 10', '<p class="cx-note">' + esc(d.targetsNote) + '</p><div class="cx-filter"><span class="cx-small">국가</span>' + seg('country', cs, 0) + '<span class="cx-count" id="tCount" aria-live="polite"></span></div><div class="cx-grid" id="tGrid"></div>');

    var product = sec('product', 'PRODUCT', '제품 및 기술', seg('prod', d.products.map(function (p) { return p.name; }), 0) + '<div class="cx-prod" id="prodOut" aria-live="polite"></div><p class="cx-note">' + esc(d.productsNote).replace('Smart BTU 공식 사이트', ext('https://smartbtu.ai/', 'Smart BTU 공식 사이트')) + '</p>');

    var gtm = sec('gtm', 'GLOBAL GTM', '글로벌 시장 및 GTM', '<div class="cx-grid cx-g3">' + d.regions.map(function (r, i) { return '<article class="cx-card cx-region"><span class="cx-idx">0' + (i + 1) + '</span><h3>' + esc(r.k) + '</h3><p>' + esc(r.d) + '</p></article>'; }).join('') + '</div>' +
      '<h3 class="cx-h3">7개 적용 시장</h3><div class="cx-radial"><svg viewBox="0 0 300 300" class="cx-rad" role="group" aria-label="7개 적용 시장">' + d.markets.map(function (mk, i) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / d.markets.length, x = 150 + Math.cos(a) * 112, y = 150 + Math.sin(a) * 112;
        return '<path class="sp" d="M150 150L' + x.toFixed(1) + ' ' + y.toFixed(1) + '"/><g class="mk" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(mk.k) + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="22"/><text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '">0' + (i + 1) + '</text></g>';
      }).join('') + '<circle class="hub" cx="150" cy="150" r="40"/><text class="hubt" x="150" y="146">Smart</text><text class="hubt" x="150" y="162">BTU</text></svg><div class="cx-panel" id="mkOut" aria-live="polite"></div></div><p class="cx-note">' + esc(d.marketsNote) + '</p>');

    var proposal = sec('proposal', 'TAILORED PROPOSAL', '대표 고객별 맞춤 제안서', '<p>대표 고객을 고르면 고객 과제 가설, 제안 구성, 실증 범위, 예상 투자, 일정, KPI와 첫 연락 문구가 맞춤으로 정리됩니다.</p>' +
      (function () { var dk = d.accounts.filter(function (x) { return x.deck; }); return dk.length ? '<div class="cx-decks">' + dk.map(function (x) { return '<a class="cx-deck" href="' + esc(x.deck.href) + '"><span class="cx-deck-k">SLIDE PROPOSAL · ' + x.deck.slides + '장</span><b>' + esc(x.name) + '</b><span>' + esc(x.deck.title) + '</span><em>슬라이드 제안서 열기 →</em></a>'; }).join('') + '</div>' : ''; })() + '<div class="cx-filter"><span class="cx-small">세그먼트</span>' + seg('pseg', ['전체', '호텔', '호텔 체인', '공항'], 0) + '</div><div class="cx-acc" id="pList" role="tablist" aria-label="대표 고객"></div><article class="cx-doc" id="pDoc" aria-live="polite"></article><p class="cx-note">' + esc(d.proposalNote) + '</p>', 'cx-sec-alt');

    var sales = sec('sales', 'SALES ACTION PLAN', 'Sales Action Plan — 담당자 실행 워크스페이스', '<p class="cx-note">' + esc(d.salesNote) + '</p>' +
      '<div class="cx-prog"><div><b id="accN">0</b>/' + d.accounts.length + ' 계정 접점 확인</div><div class="cx-bar"><i id="accBar"></i></div></div><div class="cx-grid" id="accGrid"></div>' +
      '<h3 class="cx-h3">첫 30일 실행 캘린더</h3><div class="cx-prog"><div><b id="dayN">0</b>/' + d.days.length + ' 단계 완료</div><div class="cx-bar"><i id="dayBar"></i></div></div><div class="cx-cal" id="cal"></div>' +
      '<h3 class="cx-h3">CRM 단계 및 통과 조건</h3><ol class="cx-crm" id="crm">' + d.crm.map(function (c, i) { return '<li><button type="button" data-i="' + i + '"><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></button></li>'; }).join('') + '</ol><p class="cx-small" id="crmOut" aria-live="polite"></p>' +
      '<div class="cx-grid cx-g2"><article class="cx-card"><h3>첫 연락 메시지</h3><blockquote id="pitch">' + esc(d.pitch) + '</blockquote><button type="button" class="cx-btn" id="copyPitch">메시지 복사</button> <span class="cx-small" id="copyStatus" aria-live="polite"></span></article>' +
      '<article class="cx-card"><h3>미팅 체크리스트</h3><div class="cx-ticks" id="ticks">' + d.checklist.map(function (c, i) { return '<label><input type="checkbox" data-k="smartbtu-meet-' + i + '"> ' + esc(c) + '</label>'; }).join('') + '</div><p class="cx-small">' + d.checklist.join('·') + '을 확인한다.</p></article></div>' +
      '<div class="cx-weekly">' + d.weekly.map(function (w) { return '<div><b data-count="' + w.v + '">' + w.v + '</b><span>' + esc(w.k) + '</span></div>'; }).join('') + '</div><p class="cx-note">' + esc(d.weeklyNote) + '</p>');

    var L = d.lead;
    var lead = sec('lead', 'LEAD TIME', '리드타임 최적화', '<p>' + esc(L.lead) + '</p>' + seg('lead', ['최소', '최대', '최적화 목표'], 1) +
      '<div class="cx-gantt" id="gantt"></div><p class="cx-total" id="gTotal" aria-live="polite"></p><p class="cx-small">' + esc(L.legend) + ' · 최적화 목표는 ' + esc(L.opt.label) + '(가설)</p><p>' + esc(L.body) + '</p>');

    var S = d.sim;
    var sim = sec('sim', 'BUSINESS SIMULATOR', 'Business Simulator', '<p>' + esc(S.lead) + '</p><div class="cx-sim"><div class="cx-sliders">' + S.inputs.map(function (x) {
      return '<label class="cx-sl"><span>' + esc(x[1]) + '</span><input type="range" id="r-' + x[0] + '" min="' + x[3] + '" max="' + x[4] + '" step="' + x[5] + '" value="' + x[2] + '"><input class="sim-input" type="number" id="sim-' + x[0] + '" min="0" max="100000" value="' + x[2] + '" aria-label="' + esc(x[1]) + '"></label>';
    }).join('') + '<label class="cx-sw"><input type="checkbox" id="disc"> ' + S.discount.min + '대 이상 ' + S.discount.price.toLocaleString('ko-KR') + '만원 할인 가설 적용</label></div>' +
      '<div class="cx-out" aria-live="polite"><div><span>하드웨어 매출</span><b id="hw"></b><div class="cx-bar"><i id="bhw"></i></div></div><div><span>연환산 반복매출</span><b id="rr"></b><div class="cx-bar gold"><i id="brr"></i></div></div><div><span>하드웨어 매출총이익</span><b id="gp"></b><div class="cx-bar green"><i id="bgp"></i></div></div><p class="cx-small" id="simUnits"></p></div></div>' +
      '<p class="cx-note">' + esc(S.note) + '</p><p>' + esc(S.upsell) + '</p>');

    var plan = sec('plan', 'EXECUTION', '4주 실행 계획', '<ol class="cx-weeks">' + d.plan.weeks.map(function (w, i) { return '<li><b>' + (i + 1) + '주</b><span>' + esc(w) + '</span></li>'; }).join('') + '</ol><p>' + esc(d.plan.kpi) + '</p>' +
      '<article class="cx-card cx-brief"><h3>주 2회 영업 브리프</h3><p>' + esc(d.brief) + '</p></article>');
    var sources = sec('sources', 'SOURCES', '출처', '<ul class="cx-src">' + d.sources.map(function (s) { return '<li>' + ext(s[1], esc(s[0]) + ' <small>' + esc(host(s[1])) + '</small>') + '</li>'; }).join('') + '</ul><p><a href="/signal/cases/">← Case Study 목록</a></p>');

    app.innerHTML = hero + nav + field + signalBrief + market + targets + product + gtm + proposal + sales + lead + sim + plan + sources;
    wire(d);
    countUp(app); reveal(app);
  }

  function wire(d) {
    /* field rings */
    var ringOut = $('#ringOut'), orbit = $$('.cx-orbit-vis circle');
    function ring(i) { var r = d.field.rings[i]; ringOut.innerHTML = '<h3>' + esc(r.k) + '</h3><p>' + esc(r.d) + '</p>'; orbit.forEach(function (c, j) { c.classList.toggle('on', 3 - j <= i); }); }
    bindSeg(app, 'ring', ring); ring(0);

    /* targets + map */
    var tGrid = $('#tGrid'), tCount = $('#tCount'), cur = '전체';
    function targets(c) {
      cur = c; var list = d.targets.filter(function (t) { return c === '전체' || t.country === c; });
      tGrid.innerHTML = list.map(function (t) {
        return '<article class="cx-card cx-target" data-market="' + esc(t.country) + '"><p class="cx-st"><i style="background:' + d.status[t.status] + '"></i>' + esc(t.country + ' · ' + t.status) + '</p><h3>' + esc(t.name) + '</h3><p class="cx-angle">' + esc(t.angle) + '</p>' +
          '<p class="cx-small">접촉할 조직 가설: ' + esc(t.org) + '</p><p class="cx-small">다음 행동: ' + esc(t.next) + '</p>' + ext(t.url, '공식 홈페이지 → <small>' + esc(host(t.url)) + '</small>', 'cx-link') + '</article>';
      }).join('') || '<p class="cx-note">이 국가는 영업 후보가 아니라 보도 레퍼런스 지역입니다.</p>';
      tCount.textContent = list.length + '개 후보';
      $$('.cx-map .pin').forEach(function (p) { p.classList.toggle('on', p.dataset.c === c); p.classList.toggle('dim', c !== '전체' && p.dataset.c !== c); });
      $$('.cx-map .arc').forEach(function (a) { a.classList.toggle('on', a.dataset.c === c); });
      $$('.cx-steps button').forEach(function (b) { b.classList.toggle('on', b.dataset.c === c); });
      var box = $('[data-seg="country"]'); $$('button', box).forEach(function (b) { b.setAttribute('aria-selected', b.textContent === c); });
    }
    var countries = $$('[data-seg="country"] button').map(function (b) { return b.textContent; });
    bindSeg(app, 'country', function (i) { targets(countries[i]); });
    function pick(c) { targets(cur === c ? '전체' : c); }
    $$('.cx-map .pin').forEach(function (p) {
      p.addEventListener('click', function () { pick(p.dataset.c); });
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(p.dataset.c); } });
    });
    $$('.cx-steps button').forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.c); }); });
    targets('전체');

    /* products */
    var prodOut = $('#prodOut');
    function prod(i) {
      var p = d.products[i];
      prodOut.innerHTML = '<figure><img src="' + esc(p.img) + '" alt="' + esc(p.alt) + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add(\'noimg\')"><figcaption>' + esc(p.name) + '</figcaption></figure><div><h3>' + esc(p.name) + '</h3><p>' + esc(p.desc) + '</p><dl>' +
        p.specs.map(function (s) { return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl></div>';
    }
    bindSeg(app, 'prod', prod); prod(0);

    /* markets radial */
    var mkOut = $('#mkOut');
    function mk(i) { var x = d.markets[i]; mkOut.innerHTML = '<p class="cx-eyebrow">0' + (i + 1) + ' / 07</p><h3>' + esc(x.k) + '</h3><p>' + esc(x.d) + '</p>'; $$('.cx-rad .mk').forEach(function (g) { g.classList.toggle('on', +g.dataset.i === i); }); }
    $$('.cx-rad .mk').forEach(function (g) {
      g.addEventListener('click', function () { mk(+g.dataset.i); });
      g.addEventListener('mouseenter', function () { mk(+g.dataset.i); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mk(+g.dataset.i); } });
    });
    mk(0);

    /* tailored proposals */
    var pList = $('#pList'), pDoc = $('#pDoc'), pSel = 0, pFilter = '전체';
    var segs = ['전체', '호텔', '호텔 체인', '공항'];
    var SIM = {}; d.sim.inputs.forEach(function (x) { SIM[x[0]] = x[2]; });
    var phases = d.lead.phases;
    function plist() {
      var idx = d.accounts.map(function (a, i) { return i; }).filter(function (i) { return pFilter === '전체' || d.accounts[i].seg === pFilter; });
      if (idx.indexOf(pSel) < 0) pSel = idx[0];
      pList.innerHTML = idx.map(function (i) { var a = d.accounts[i]; return '<button type="button" role="tab" aria-selected="' + (i === pSel) + '" data-i="' + i + '"><small>' + esc(a.country + ' · ' + a.seg) + '</small>' + esc(a.name) + '</button>'; }).join('');
      pdoc();
    }
    function pdoc() {
      var a = d.accounts[pSel], u = a.units, hw = u * SIM.price / 10000, rr = u * (SIM.cms + SIM.mro) / 10000;
      var months = phases.reduce(function (s, p) { return s + p[1]; }, 0) + '~' + phases.reduce(function (s, p) { return s + p[2]; }, 0);
      var msg = '안녕하세요. 공항에서 사용되는 스마트 수하물 계측 솔루션 Smart BTU를 소개드립니다. ' + a.hook + '하실 수 있도록 ' + a.org + ' 담당자분과 20분 정도 적용 가능성을 논의하고 싶습니다. ' + a.mode + ' 형태로 ' + a.weeks + '주 실증 범위를 함께 정의할 수 있을까요?';
      pDoc.innerHTML = '<header><div><p class="cx-eyebrow">PROPOSAL DRAFT · ' + esc(a.country + ' · ' + a.seg) + '</p><h3>' + esc(a.name) + ' 맞춤 제안서</h3><p class="cx-small">수신 조직 가설: ' + esc(a.org) + ' · ' + ext(a.url, esc(host(a.url))) + '</p></div><div class="cx-doc-act">' + (a.deck ? '<a class="cx-btn" href="' + esc(a.deck.href) + '">10장 슬라이드 제안서</a>' : '') + '<button type="button" class="cx-btn ghost" id="pCopy">제안서 복사</button><button type="button" class="cx-btn ghost" id="pPrint">인쇄</button></div></header>' +
        '<div class="cx-doc-grid"><section><h4>1. 고객 과제 (가설)</h4><ul>' + a.pain.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></section>' +
        '<section><h4>2. 제안 구성</h4><p><b>' + esc(a.offer) + '</b></p><p>' + esc(a.mode) + '</p><p class="cx-small">' + esc(a.hook) + '</p></section>' +
        '<section><h4>3. 실증 범위·예상 투자 (가정)</h4><div class="cx-num"><div><b>' + u + '대</b><span>실증 대수</span></div><div><b>' + a.weeks + '주</b><span>실증 기간</span></div><div><b>' + money(hw) + '</b><span>장비 구매 시</span></div><div><b>' + money(rr) + '</b><span>연 CMS+유지보수</span></div></div><p class="cx-small">단가 ' + SIM.price.toLocaleString('ko-KR') + '만원·CMS ' + SIM.cms + '·유지보수 ' + SIM.mro + '만원/대·년 분석 가정. 렌털 실증 조건은 별도 협의.</p></section>' +
        '<section><h4>4. 성공 KPI</h4><ol>' + a.kpi.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ol></section>' +
        '<section class="wide"><h4>5. 일정 (본사업 전환 시 표준 ' + months + '개월)</h4><div class="cx-tl">' + phases.map(function (p) { return '<span style="flex:' + p[1] + '"><b>' + esc(p[0]) + '</b>' + p[1] + '~' + p[2] + '개월</span>'; }).join('') + '</div></section>' +
        '<section class="wide"><h4>6. 다음 단계 · 첫 연락 문구</h4><p><b>' + esc(a.next) + '</b></p><blockquote id="pMsg">' + esc(msg) + '</blockquote></section></div>' +
        '<p class="cx-small">초안 · 구매 미확인 · 공개자료와 영업 가설 기반</p>';
      $$('button', pList).forEach(function (b) { b.setAttribute('aria-selected', +b.dataset.i === pSel); });
      $('#pCopy').onclick = function () {
        var txt = pDoc.innerText; var st = this;
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { st.textContent = '복사 완료'; }, function () { st.textContent = '직접 선택해 복사하세요'; });
      };
      $('#pPrint').onclick = function () { document.body.classList.add('cx-print'); window.print(); setTimeout(function () { document.body.classList.remove('cx-print'); }, 300); };
    }
    pList.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; pSel = +b.dataset.i; pdoc(); });
    bindSeg(app, 'pseg', function (i) { pFilter = segs[i]; plist(); });
    plist();

    /* accounts + calendar with localStorage (keys kept from v1) */
    var accGrid = $('#accGrid');
    accGrid.innerHTML = d.accounts.map(function (a, i) {
      return '<article class="cx-card cx-acct"><p class="cx-st">우선 검토 ' + (i + 1) + ' · 구매 미확인</p><h3>' + esc(a.name) + '</h3><p class="cx-small">접촉 조직 가설: ' + esc(a.org) + '</p><p class="cx-small">다음 행동: ' + esc(a.next) + '</p>' +
        ext(a.url, '공식 홈페이지에서 접점 탐색 <small>' + esc(host(a.url)) + '</small>', 'cx-link') + '<div class="cx-row"><label class="cx-task"><input type="checkbox" data-task="account-' + i + '"> 접점 확인 완료</label><button type="button" class="cx-mini-btn" data-prop="' + i + '">제안서 보기</button></div></article>';
    }).join('');
    var cal = $('#cal');
    cal.innerHTML = '<div class="cx-cal-axis">' + [1, 5, 10, 15, 20, 25, 30].map(function (n) { return '<span style="left:' + ((n - 1) / 29 * 100) + '%">D' + n + '</span>'; }).join('') + '</div>' + d.days.map(function (x, i) {
      return '<div class="cx-day"><label class="cx-task"><input type="checkbox" data-task="day-' + i + '"><span><b>' + esc(x.d) + '</b> ' + esc(x.k) + '</span></label><div class="cx-track"><i style="left:' + ((x.s - 1) / 30 * 100) + '%;width:' + ((x.e - x.s + 1) / 30 * 100) + '%"></i></div><p class="cx-small">' + esc(x.t) + '</p></div>';
    }).join('');
    function tally() {
      [['account', 'acc', d.accounts.length], ['day', 'day', d.days.length]].forEach(function (g) {
        var n = $$('[data-task^="' + g[0] + '-"]:checked').length; $('#' + g[1] + 'N').textContent = n; $('#' + g[1] + 'Bar').style.width = (n / g[2] * 100) + '%';
      });
      $$('.cx-day').forEach(function (r) { r.classList.toggle('done', $('input', r).checked); });
    }
    $$('[data-task]').forEach(function (el) {
      var k = 'smartbtu-task-' + el.dataset.task; el.checked = store(k) === '1';
      el.addEventListener('change', function () { store(k, el.checked ? '1' : '0'); tally(); });
    });
    $$('#ticks input').forEach(function (el) { el.checked = store(el.dataset.k) === '1'; el.addEventListener('change', function () { store(el.dataset.k, el.checked ? '1' : '0'); }); });
    tally();
    accGrid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-prop]'); if (!b) return;
      pSel = +b.dataset.prop; pFilter = '전체'; $$('[data-seg="pseg"] button').forEach(function (x, j) { x.setAttribute('aria-selected', j === 0); }); plist();
      $('#proposal').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });

    /* CRM stepper */
    var crmOut = $('#crmOut');
    function crm(i) {
      $$('#crm button').forEach(function (b, j) { b.classList.toggle('past', j < i); b.classList.toggle('on', j === i); });
      crmOut.textContent = (i + 1) + '/' + d.crm.length + ' ' + d.crm[i][0] + ' 단계 통과 조건: ' + d.crm[i][1];
    }
    $('#crm').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) crm(+b.dataset.i); });
    crm(0);

    $('#copyPitch').onclick = function () {
      var st = $('#copyStatus');
      (navigator.clipboard ? navigator.clipboard.writeText($('#pitch').textContent) : Promise.reject()).then(function () { st.textContent = '복사 완료'; }, function () { st.textContent = '복사 권한이 없습니다. 메시지를 직접 선택해 복사하세요.'; });
    };

    /* lead time gantt */
    var gantt = $('#gantt'), gTotal = $('#gTotal'), L = d.lead;
    function lead(mode) {
      var maxT = L.phases.reduce(function (s, p) { return s + p[2]; }, 0), t = 0, html = '';
      L.phases.forEach(function (p, i) {
        var lo = p[1], hi = p[2], len = mode === 0 ? lo : hi;
        if (mode === 2) { len = hi; if (i === L.opt.phase) len = Math.max(lo - L.opt.cut, 0) || Math.max(hi - L.opt.cut, 0); }
        var minW = Math.min(lo, len), extra = len - minW;
        html += '<div class="cx-g-row"><span>' + esc(p[0]) + '<small>' + esc(p[3]) + '</small></span><div class="cx-g-track"><i class="mn" style="left:' + (t / maxT * 100) + '%;width:' + (minW / maxT * 100) + '%"></i><i class="ex" style="left:' + ((t + minW) / maxT * 100) + '%;width:' + (extra / maxT * 100) + '%"></i></div><strong>' + lo + '~' + hi + '개월</strong></div>';
        t += len;
      });
      gantt.innerHTML = html + '<div class="cx-g-axis">' + [0, 3, 6, 9, 12, 15, maxT].map(function (n) { return '<span style="left:' + (n / maxT * 100) + '%">' + n + '</span>'; }).join('') + '</div>';
      gTotal.innerHTML = '누적 <b>' + t + '개월</b> · ' + ['최소 경로', '최대 경로', '최대 경로에서 ' + L.opt.label + ' 반영(가설)'][mode];
    }
    bindSeg(app, 'lead', lead); lead(1);

    /* simulator */
    var ids = d.sim.inputs.map(function (x) { return x[0]; });
    function val(id) { return Math.max(0, Math.min(100000, Number($('#sim-' + id).value) || 0)); }
    function calc() {
      var unitsPer = val('unit'), n = val('proj') * unitsPer, price = val('price');
      var disc = $('#disc').checked && unitsPer >= d.sim.discount.min;
      if (disc) price = d.sim.discount.price;
      var hw = n * price / 10000, rr = n * (val('cms') + val('mro')) / 10000, gp = n * (price - val('cost')) / 10000, mx = Math.max(hw, rr, Math.abs(gp), 1);
      $('#hw').textContent = won(hw); $('#rr').textContent = won(rr); $('#gp').textContent = won(gp);
      $('#bhw').style.width = (hw / mx * 100) + '%'; $('#brr').style.width = (rr / mx * 100) + '%'; $('#bgp').style.width = (Math.max(gp, 0) / mx * 100) + '%';
      $('#simUnits').textContent = '연 ' + n.toLocaleString('ko-KR') + '대 공급 · 적용 단가 ' + price.toLocaleString('ko-KR') + '만원' + ($('#disc').checked && !disc ? ' (프로젝트당 ' + d.sim.discount.min + '대 미만이라 할인 미적용)' : '');
    }
    ids.forEach(function (id) {
      var r = $('#r-' + id), nb = $('#sim-' + id);
      r.addEventListener('input', function () { nb.value = r.value; calc(); });
      nb.addEventListener('input', function () { r.value = nb.value; calc(); });
    });
    $('#disc').addEventListener('change', calc); calc();

    /* scroll-spy */
    if ('IntersectionObserver' in window) {
      var links = $$('.cx-nav a'), io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (l) { var on = l.dataset.spy === e.target.id; l.classList.toggle('on', on); if (on && l.scrollIntoView && window.innerWidth < 900) l.parentNode.scrollLeft = l.offsetLeft - 16; });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('.cx-sec').forEach(function (s) { io.observe(s); });
    }
  }

  fetch(app.dataset.src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
    (app.dataset.page === 'index' ? renderIndex : renderCase)(d);
    app.removeAttribute('aria-busy');
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }).catch(function (e) {
    app.innerHTML = '<p class="cx-note">사례 데이터를 불러오지 못했습니다. 새로고침해 주세요. (' + esc(e.message) + ')</p>';
  });
})();
