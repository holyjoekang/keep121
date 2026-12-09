/* KeepSignal · three.js views
   1) #sx3dMap      structure map: opportunity targets (left) → KeepSignal engine (middle) → our customers (right)
   2) #sx3dExplore  opportunity explorer by customer type: time / country / industry layouts
   Data: signals.json (ranks[profile].score per signal). Falls back to a static note without WebGL. */
let THREE = null; // loaded on demand so a failed load or missing WebGL2 falls back to 2D

const $ = id => document.getElementById(id);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IND = {
  consulting: '컨설팅·전략', logistics: '물류·창고', datacenter: '데이터센터·클라우드', battery: '에너지·배터리', factory: '제조·자동화',
  robotics: 'AI·로봇', biotech: '바이오', port: '항만·해운', electronics: '전자·디스플레이', healthcare: '헬스케어',
  semiconductor: '반도체', retail: '유통·리테일', cosmetics: '뷰티', media: '콘텐츠', materials: '소재·화학', industrialpark: '산업단지'
};
const TYPES = [
  ['export', '수출 중소기업', '신규 해외 바이어·판로'], ['it', 'B2B 솔루션 스타트업', 'PoC·첫 레퍼런스'],
  ['partner', '중국·아시아 진출 기업', '현지 파트너·공동 제안'], ['strategy', '사업개발 컨설팅', '고객사별 시장 기회'],
  ['institution', '창업지원기관', '입주기업 판로·실증'], ['logistics', '물류 영업', '신규 거점 물류 제안'], ['buy', '구매·SCM', '공급사·조달 후보']
];
const REG = {
  '한국': { c: '#4A5BB0', ll: [36.4, 127.9] }, '중국': { c: '#E4572E', ll: [31.5, 113.5] }, '일본': { c: '#F2A541', ll: [36.2, 138.3] },
  '동남아': { c: '#17A398', ll: [6, 106] }, '아시아': { c: '#8E7CC3', ll: [24, 92] }, '기타': { c: '#8A93A8', ll: [22, 60] }
};
const REG_ORDER = ['한국', '중국', '일본', '동남아', '아시아', '기타'];
const INK = 0x14213d, NIGHT = 0x0e1226, GLOW = 0xb4bef0, DAWN = 0xf2a541;

let feed = [], profile = 'export';
const score = (s, p = profile) => (s.ranks && s.ranks[p] && s.ranks[p].score) || 0;
const regOf = s => REG[s.region] ? s.region : '기타';
const short = n => String(n || '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
const open = (id, el) => { if (window.keepSignalOpen) window.keepSignalOpen(id, el); };

function webgl2() { // three.js r17x needs WebGL 2; release the probe context right away
  try {
    const c = document.createElement('canvas'), gl = window.WebGL2RenderingContext && c.getContext('webgl2');
    if (!gl) return false;
    const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    return true;
  } catch (e) { return false; }
}

/* shared stage: renderer + resize + visibility-driven loop + HTML label overlay */
function stage(host, { fov = 40, bg = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'sx3d-canvas'; canvas.setAttribute('aria-hidden', 'true');
  const labels = document.createElement('div'); labels.className = 'sx3d-labels'; labels.setAttribute('aria-hidden', 'true');
  host.append(canvas, labels);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: !bg, powerPreference: 'low-power' });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); S.visible = false; S.lost && S.lost(); });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(); if (bg) scene.background = new THREE.Color(bg);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  const S = { host, canvas, labels, renderer, scene, camera, w: 1, h: 1, visible: true, tick: null, tags: [], running: false };
  const resize = () => {
    const r = host.getBoundingClientRect(); S.w = Math.max(1, r.width); S.h = Math.max(1, r.height);
    renderer.setSize(S.w, S.h, false); camera.aspect = S.w / S.h; camera.updateProjectionMatrix(); S.onResize && S.onResize(); S.render();
  };
  const v = new THREE.Vector3();
  S.place = () => {
    for (const t of S.tags) {
      if (!t.obj) continue;
      t.obj.getWorldPosition(v); v.project(camera);
      const vis = v.z < 1 && (t.show ? t.show() : true);
      t.el.style.transform = `translate(${((v.x + 1) / 2 * S.w).toFixed(1)}px,${((1 - v.y) / 2 * S.h).toFixed(1)}px)`;
      t.el.style.opacity = vis ? (t.op ? t.op() : 1) : 0;
    }
  };
  S.tag = (obj, html, cls, opt = {}) => { const el = document.createElement('div'); el.className = 'sx3d-tag ' + (cls || ''); el.innerHTML = html; labels.append(el); const t = { obj, el, ...opt }; S.tags.push(t); return t; };
  S.render = () => { renderer.render(scene, camera); S.place(); };
  let last = 0;
  const loop = now => {
    if (!S.visible || document.hidden) { S.running = false; return; }
    requestAnimationFrame(loop);
    if (now - last < 31) return; // ~30 fps is plenty for these scenes and keeps PCs cool
    const dt = Math.min(0.05, (now - last) / 1000 || 0.033); last = now;
    try { S.tick && S.tick(dt, now / 1000); S.render(); } catch (e) { S.visible = false; S.lost && S.lost(e); }
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.visible) S.start(); });
  S.start = () => { if (S.running || REDUCED) { S.render(); return; } S.running = true; last = performance.now(); requestAnimationFrame(loop); };
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(es => { S.visible = es[0].isIntersecting; if (S.visible) S.start(); }, { rootMargin: '80px' }).observe(host);
  resize();
  return S;
}

/* drag-to-rotate on a group (no page-scroll hijack; zoom by buttons or ctrl/⌘+wheel) */
function rotator(S, group, { yaw = 0, pitch = 0.25, minP = -0.2, maxP = 0.9, auto = 0 } = {}) {
  const st = { yaw, pitch, tYaw: yaw, tPitch: pitch, drag: null, auto: REDUCED ? 0 : auto, idle: 0 };
  S.canvas.addEventListener('pointerdown', e => { st.drag = [e.clientX, e.clientY, st.tYaw, st.tPitch]; st.moved = false; S.canvas.setPointerCapture(e.pointerId); S.canvas.classList.add('grab'); });
  S.canvas.addEventListener('pointermove', e => {
    if (!st.drag) return;
    const dx = e.clientX - st.drag[0], dy = e.clientY - st.drag[1]; if (Math.abs(dx) + Math.abs(dy) > 4) st.moved = true;
    st.tYaw = st.drag[2] + dx * 0.008; st.tPitch = Math.max(minP, Math.min(maxP, st.drag[3] + dy * 0.006)); st.idle = 0;
    if (REDUCED) { st.yaw = st.tYaw; st.pitch = st.tPitch; group.rotation.set(st.pitch, st.yaw, 0); S.render(); }
  });
  const end = () => { st.drag = null; S.canvas.classList.remove('grab'); };
  S.canvas.addEventListener('pointerup', end); S.canvas.addEventListener('pointercancel', end);
  st.step = dt => {
    st.idle += dt; if (!st.drag && st.auto && st.idle > 2.5) st.tYaw += st.auto * dt;
    st.yaw += (st.tYaw - st.yaw) * Math.min(1, dt * 6); st.pitch += (st.tPitch - st.pitch) * Math.min(1, dt * 6);
    group.rotation.set(st.pitch, st.yaw, 0);
  };
  group.rotation.set(pitch, yaw, 0);
  return st;
}

/* ================= 1) structure map ================= */
function structureMap(host, onFail) {
  const S = stage(host, { fov: 38 }); S.lost = onFail;
  const { scene, camera } = S;
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(4, 6, 8); scene.add(key);
  const root = new THREE.Group(); scene.add(root);

  // left: opportunity targets grouped by industry (real feed counts)
  const counts = {}; feed.forEach(s => { counts[s.industry] = (counts[s.industry] || 0) + 1; });
  const inds = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const top = inds.slice(0, 7), rest = inds.slice(7).reduce((n, x) => n + x[1], 0);
  const left = top.map(([k, n]) => ({ k, n, label: IND[k] || k }));
  if (rest) left.push({ k: 'other', n: rest, label: '기타 산업' });
  const palette = [0x4a5bb0, 0x17a398, 0xe4572e, 0xf2a541, 0x8e7cc3, 0x2d9cdb, 0xc06c84, 0x8a93a8];
  // right: customer types; affinity = top industries by mean profile score
  const affinity = {};
  TYPES.forEach(([p]) => {
    const m = {}; feed.forEach(s => { const k = counts[s.industry] && left.find(l => l.k === s.industry) ? s.industry : 'other'; (m[k] = m[k] || []).push(score(s, p)); });
    affinity[p] = Object.entries(m).map(([k, a]) => [k, a.reduce((x, y) => x + y, 0) / a.length]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  });

  const nodes = { left: [], right: [] }, curves = [], particles = [];
  const core = new THREE.Group(); root.add(core);
  const coreMat = new THREE.MeshStandardMaterial({ color: 0x23306b, emissive: 0x23306b, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.2 });
  const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), coreMat); core.add(coreMesh);
  const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.08, 1), new THREE.MeshBasicMaterial({ color: GLOW, wireframe: true, transparent: true, opacity: 0.35 })); core.add(wire);
  const rings = ['수집', '평가', '제안', '실행'].map((name, i) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.45 + i * 0.32, 0.025, 8, 96), new THREE.MeshBasicMaterial({ color: i % 2 ? DAWN : GLOW, transparent: true, opacity: 0.8 }));
    r.rotation.x = Math.PI / 2 + (i - 1.5) * 0.22; r.rotation.y = i * 0.5; core.add(r);
    const a = new THREE.Object3D(); a.position.set(1.45 + i * 0.32, 0, 0); r.add(a);
    S.tag(a, `<b>${i + 1}</b> ${name}`, 'step');
    return r;
  });
  S.tag(core, '<strong>KeepSignal</strong><small>AI 해외사업팀 엔진</small>', 'core');

  const sphere = new THREE.SphereGeometry(1, 28, 20);
  const maxN = Math.max(...left.map(l => l.n));
  left.forEach((l, i) => {
    const g = new THREE.Group(), col = palette[i % palette.length];
    const r = 0.22 + 0.38 * Math.sqrt(l.n / maxN);
    const m = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, emissive: col, emissiveIntensity: 0.15 }));
    m.scale.setScalar(r); g.add(m);
    const dots = new THREE.Group(); // each dot = one company signal
    for (let j = 0; j < l.n; j++) {
      const d = new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7 }));
      const a = j * 2.4, rr = r + 0.16 + 0.05 * (j % 4);
      d.position.set(Math.cos(a) * rr, Math.sin(a * 1.3) * rr * 0.6, Math.sin(a) * rr); d.scale.setScalar(0.04); dots.add(d);
    }
    g.add(dots); root.add(g);
    const node = { ...l, g, m, dots, col, r, base: new THREE.Vector3() };
    node.tag = S.tag(g, `${esc(l.label)} <small>${l.n}</small>`, 'left');
    m.userData = { kind: 'left', node }; nodes.left.push(node);
  });
  TYPES.forEach(([p, label, sub], i) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0x4a5bb0, emissiveIntensity: 0.15 }));
    m.rotation.set(0.5, 0.6, 0); g.add(m);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x23306b })); edge.rotation.copy(m.rotation); g.add(edge);
    root.add(g);
    const node = { p, label, sub, g, m, edge, base: new THREE.Vector3() };
    node.tag = S.tag(g, `${esc(label)}<small>${esc(sub)}</small>`, 'right');
    m.userData = { kind: 'right', node }; nodes.right.push(node);
  });

  const lineMat = c => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.28 });
  const pGeo = new THREE.SphereGeometry(0.055, 10, 8);
  function link(a, b, col, side, owner) {
    const curve = new THREE.QuadraticBezierCurve3(a.clone(), a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0, 1.2)), b.clone());
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), lineMat(col)); root.add(line);
    const c = { curve, line, side, owner, col }; curves.push(c);
    for (let i = 0; i < 3; i++) {
      const pm = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: side === 'in' ? col : DAWN, transparent: true, opacity: 0.95 }));
      root.add(pm); particles.push({ m: pm, c, t: (i / 3 + Math.random() * 0.1) % 1, sp: 0.16 + Math.random() * 0.08 });
    }
    return c;
  }
  let vertical = false;
  function layout() {
    vertical = S.w / S.h < 0.95;
    const n = left.length, mR = nodes.right.length;
    const grid = (i, cnt, y0, dir) => { const per = Math.ceil(cnt / 2), row = Math.floor(i / per), col = i % per, inRow = row ? cnt - per : per; return [(inRow > 1 ? col / (inRow - 1) - 0.5 : 0) * 6.4, y0 + dir * row * 1.7]; };
    nodes.left.forEach((nd, i) => {
      const f = n > 1 ? i / (n - 1) - 0.5 : 0;
      if (vertical) { const [x, y] = grid(i, n, 6.4, -1); nd.base.set(x, y, 0); } else nd.base.set(-6.2 + Math.abs(f) * 1.2, -f * 7.2, 0);
      nd.g.position.copy(nd.base);
    });
    nodes.right.forEach((nd, i) => {
      const f = mR > 1 ? i / (mR - 1) - 0.5 : 0;
      if (vertical) { const [x, y] = grid(i, mR, -6.4, 1); nd.base.set(x, y, 0); } else nd.base.set(6.2 - Math.abs(f) * 1.2, -f * 7.2, 0);
      nd.g.position.copy(nd.base);
    });
    curves.splice(0).forEach(c => { root.remove(c.line); c.line.geometry.dispose(); });
    particles.splice(0).forEach(p => root.remove(p.m));
    const o = new THREE.Vector3();
    nodes.left.forEach(nd => link(nd.base, o, nd.col, 'in', nd));
    nodes.right.forEach(nd => link(o, nd.base, 0x23306b, 'out', nd));
    camera.position.set(0, 0, vertical ? 21 : 14); camera.lookAt(0, 0, 0);
  }
  S.onResize = layout;
  layout();

  // interaction
  const rot = rotator(S, root, { pitch: 0.05, minP: -0.35, maxP: 0.35, auto: 0 });
  rot.tYaw = rot.yaw = -0.12;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let hot = null, pinned = null;
  const pick = e => {
    const r = S.canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects([...nodes.left.map(n => n.m), ...nodes.right.map(n => n.m)], false)[0];
    return hit ? hit.object.userData.node : null;
  };
  const info = host.parentElement.querySelector('.sx3d-info');
  function focus(nd) {
    const active = new Set();
    if (nd && nd.p) { active.add(nd); affinity[nd.p].forEach(k => { const l = nodes.left.find(x => x.k === k); if (l) active.add(l); }); }
    if (nd && nd.k) {
      active.add(nd);
      nodes.right.forEach(r => { if (affinity[r.p].includes(nd.k)) active.add(r); });
    }
    curves.forEach(c => { c.line.material.opacity = !nd ? 0.28 : active.has(c.owner) ? 0.85 : 0.06; });
    particles.forEach(p => { p.m.visible = !nd || active.has(p.c.owner); });
    [...nodes.left, ...nodes.right].forEach(x => { x.tag.el.classList.toggle('dim', !!nd && !active.has(x)); x.tag.el.classList.toggle('on', x === nd); });
    if (!info) return;
    if (!nd) { info.innerHTML = info.dataset.default; return; }
    if (nd.p) {
      const names = affinity[nd.p].map(k => (left.find(l => l.k === k) || {}).label || '기타').join(' · ');
      const best = [...feed].sort((a, b) => score(b, nd.p) - score(a, nd.p)).slice(0, 3);
      info.innerHTML = `<b>${esc(nd.label)}</b><span>잘 맞는 기회 산업: ${esc(names)}</span><ol>${best.map(s => `<li><button type="button" data-sx-open="${esc(s.id)}">${esc(short(s.company))} <small>${score(s, nd.p)}점</small></button></li>`).join('')}</ol><button type="button" class="sx3d-go" data-sx3d-type="${nd.p}">이 유형으로 기회 탐색기 열기 →</button>`;
    } else {
      const list = feed.filter(s => (nd.k === 'other' ? !left.slice(0, -1).some(l => l.k === s.industry) : s.industry === nd.k)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
      info.innerHTML = `<b>${esc(nd.label)} · 공개 기회 ${nd.n}건</b><span>최근 공개 발표</span><ol>${list.map(s => `<li><button type="button" data-sx-open="${esc(s.id)}">${esc(short(s.company))} <small>${esc(s.date)}</small></button></li>`).join('')}</ol>`;
    }
  }
  S.canvas.addEventListener('pointermove', e => { if (rot.drag) return; const n = pick(e); S.canvas.style.cursor = n ? 'pointer' : 'grab'; if (n !== hot) { hot = n; if (!pinned) focus(n); if (REDUCED) S.render(); } });
  S.canvas.addEventListener('pointerleave', () => { hot = null; if (!pinned) focus(null); });
  S.canvas.addEventListener('click', e => { if (rot.moved) return; const n = pick(e); pinned = n && n !== pinned ? n : null; focus(pinned); if (REDUCED) S.render(); });
  host.parentElement.addEventListener('click', e => { const b = e.target.closest('[data-sx3d-node]'); if (!b) return; const [side, id] = b.dataset.sx3dNode.split(':'); const n = side === 'r' ? nodes.right.find(x => x.p === id) : nodes.left.find(x => x.k === id); pinned = n; focus(n); if (REDUCED) S.render(); });

  S.tick = (dt, t) => {
    rot.step(dt);
    core.rotation.y += dt * 0.25; wire.rotation.x -= dt * 0.15;
    rings.forEach((r, i) => { r.rotation.z += dt * (0.25 + i * 0.08) * (i % 2 ? -1 : 1); });
    nodes.left.forEach((nd, i) => { nd.dots.rotation.y += dt * 0.3; nd.g.position.y = nd.base.y + Math.sin(t * 0.8 + i) * 0.06; });
    nodes.right.forEach((nd, i) => { nd.m.rotation.y += dt * 0.5; nd.edge.rotation.y = nd.m.rotation.y; nd.g.position.y = nd.base.y + Math.sin(t * 0.7 + i * 1.3) * 0.05; });
    particles.forEach(p => { p.t = (p.t + dt * p.sp) % 1; p.m.position.copy(p.c.curve.getPoint(p.t)); });
  };
  particles.forEach(p => p.m.position.copy(p.c.curve.getPoint(p.t)));
  if (info) info.dataset.default = info.innerHTML;
  const chips = host.parentElement.querySelector('.sx3d-chips');
  if (chips) chips.innerHTML = nodes.left.map(n => `<button type="button" data-sx3d-node="l:${esc(n.k)}">${esc(n.label)} ${n.n}</button>`).join('')
    + nodes.right.map(n => `<button type="button" class="r" data-sx3d-node="r:${esc(n.p)}">${esc(n.label)}</button>`).join('');
  S.start();
  return { focus };
}

/* ================= 2) opportunity explorer ================= */
function explorer(host, panel, onFail) {
  const S = stage(host, { fov: 42 }); S.lost = onFail;
  const { scene, camera } = S;
  scene.add(new THREE.AmbientLight(0xffffff, 0.8));
  const dl = new THREE.DirectionalLight(0xffffff, 1.0); dl.position.set(5, 9, 7); scene.add(dl);
  const world = new THREE.Group(); scene.add(world);
  const guides = { time: new THREE.Group(), globe: new THREE.Group(), industry: new THREE.Group() };
  Object.values(guides).forEach(g => world.add(g));

  // ordinal time axis: announcements cluster in recent weeks, so space distinct dates evenly
  const days = [...new Set(feed.map(s => s.date))].sort();
  const dayX = d => days.length > 1 ? -5.6 + days.indexOf(d) / (days.length - 1) * 12 : 0;
  const geo = new THREE.SphereGeometry(1, 18, 14);
  const items = feed.map(s => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: REG[regOf(s)].c, roughness: 0.35, emissive: REG[regOf(s)].c, emissiveIntensity: 0.12, transparent: true, opacity: 1 }));
    m.userData.s = s; world.add(m);
    const stem = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)]), new THREE.LineBasicMaterial({ color: REG[regOf(s)].c, transparent: true, opacity: 0.35 }));
    world.add(stem);
    return { s, m, stem, from: new THREE.Vector3(), to: new THREE.Vector3(), base: new THREE.Vector3(), baseTo: new THREE.Vector3(), baseFrom: new THREE.Vector3(), sFrom: 0.1, sTo: 0.1 };
  });
  let mode = 'time', minScore = 0, anim = 1;
  const tagsFor = { time: [], globe: [], industry: [] };
  const guideTag = (m, obj, html, cls) => { const t = S.tag(obj, html, cls, { show: () => mode === m && anim > 0.6 }); tagsFor[m].push(t); return t; };

  // time guides: floor grid, month ticks, region lanes
  (() => {
    const g = guides.time, laneZ = r => (REG_ORDER.indexOf(r) - 2.5) * 1.15;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(13.1, 7.6), new THREE.MeshBasicMaterial({ color: 0xeef2fa, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0.25, -0.01, 0); g.add(floor);
    const lm = new THREE.LineBasicMaterial({ color: 0xc7d0e2 });
    REG_ORDER.forEach(r => {
      const z = laneZ(r); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-6.3, 0, z), new THREE.Vector3(6.8, 0, z)]), lm));
      const a = new THREE.Object3D(); a.position.set(-6.6, 0, z); g.add(a); guideTag('time', a, `<i style="background:${REG[r].c}"></i>${r}`, 'axis left-al');
    });
    const ticks = Math.min(7, days.length);
    for (let i = 0; i < ticks; i++) {
      const d = days[Math.round(i / Math.max(1, ticks - 1) * (days.length - 1))], x = dayX(d);
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0, -3.6), new THREE.Vector3(x, 0, 3.6)]), lm));
      const a = new THREE.Object3D(); a.position.set(x, 0, 4.1); g.add(a); guideTag('time', a, `${+d.slice(5, 7)}/${+d.slice(8, 10)}`, 'axis');
    }
    const y = new THREE.Object3D(); y.position.set(-6.3, 5.4, -3.6); g.add(y); guideTag('time', y, '↑ 적합도 점수', 'axis');
  })();
  // globe guides: lat/long wire sphere + region anchors
  const R = 3.3;
  const llv = (lat, lon, r) => { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); };
  (() => {
    const g = guides.globe;
    g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.995, 48, 32), new THREE.MeshBasicMaterial({ color: 0xeef2fa, transparent: true, opacity: 0.94 })));
    const lm = new THREE.LineBasicMaterial({ color: 0xc7d0e2, transparent: true, opacity: 0.8 });
    for (let lat = -60; lat <= 60; lat += 30) { const pts = []; for (let lon = 0; lon <= 360; lon += 6) pts.push(llv(lat, lon, R)); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm)); }
    for (let lon = 0; lon < 360; lon += 30) { const pts = []; for (let lat = -90; lat <= 90; lat += 6) pts.push(llv(lat, lon, R)); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm)); }
    REG_ORDER.forEach(r => { const a = new THREE.Object3D(); a.position.copy(llv(REG[r].ll[0], REG[r].ll[1], R * 1.02)); g.add(a); guideTag('globe', a, `<i style="background:${REG[r].c}"></i>${r}`, 'axis'); });
  })();
  // industry guides: cluster rings on the floor
  const indKeys = [...new Set(feed.map(s => s.industry))].sort((a, b) => feed.filter(s => s.industry === b).length - feed.filter(s => s.industry === a).length);
  const clusterPos = k => { const i = indKeys.indexOf(k), n = indKeys.length, a = i / n * Math.PI * 2; const rr = i % 2 ? 4.6 : 3.4; return new THREE.Vector3(Math.cos(a) * rr * 1.25, 0, Math.sin(a) * rr); };
  (() => {
    const g = guides.industry;
    indKeys.forEach(k => {
      const c = clusterPos(k);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.6, 40), new THREE.MeshBasicMaterial({ color: 0x9aa6c4, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }));
      ring.rotation.x = -Math.PI / 2; ring.position.copy(c); g.add(ring);
      const a = new THREE.Object3D(); a.position.set(c.x, -0.05, c.z + 0.9); g.add(a);
      guideTag('industry', a, `${esc(IND[k] || k)} <small>${feed.filter(s => s.industry === k).length}</small>`, 'axis');
    });
  })();

  function targets() {
    const byInd = {};
    const sorted = [...items].sort((a, b) => score(b.s) - score(a.s));
    sorted.forEach(it => {
      const s = it.s, sc = score(s), r = regOf(s);
      it.sTo = mode === 'globe' ? 0.035 + sc / 100 * 0.09 : 0.06 + sc / 100 * 0.16;
      if (mode === 'time') {
        const x = dayX(s.date) + ((s.id.charCodeAt(3) * 5) % 7 - 3) * 0.05, z = (REG_ORDER.indexOf(r) - 2.5) * 1.15 + ((s.id.charCodeAt(1) * 7 + s.id.length) % 7 - 3) * 0.1;
        it.to.set(x, 0.15 + sc / 100 * 5, z); it.baseTo.set(x, 0, z);
      } else if (mode === 'globe') {
        const j = (s.id.charCodeAt(2) * 13 + s.id.length * 17) % 100 / 100, k2 = (s.id.charCodeAt(4) * 7 + s.id.length * 3) % 100 / 100;
        const lat = REG[r].ll[0] + (j - 0.5) * 9, lon = REG[r].ll[1] + (k2 - 0.5) * 12;
        it.to.copy(llv(lat, lon, R + 0.15 + sc / 100 * 1.6)); it.baseTo.copy(llv(lat, lon, R));
      } else {
        const c = clusterPos(s.industry), n = (byInd[s.industry] = (byInd[s.industry] || 0) + 1) - 1;
        const a = n * 2.399, rr = 0.15 + Math.sqrt(n) * 0.28;
        it.to.set(c.x + Math.cos(a) * rr, 0.15 + sc / 100 * 2.6, c.z + Math.sin(a) * rr); it.baseTo.set(c.x + Math.cos(a) * rr, 0, c.z + Math.sin(a) * rr);
      }
    });
  }
  const cam = { time: [0.6, 7, 12.8], globe: [0, 0, 10.5], industry: [0, 9, 12.5] };
  const camTo = new THREE.Vector3(), camFrom = new THREE.Vector3();
  const fit = () => S.w / S.h < 1 ? 1.55 : S.w / S.h < 1.4 ? 1.25 : 1;
  S.onResize = () => { if (anim >= 1) { camTo.fromArray(cam[mode]).multiplyScalar(fit()); camera.position.copy(camTo); camera.lookAt(mode === 'time' ? 0.6 : 0, mode === 'globe' ? 0 : 1.4, 0); } };
  let rot;
  function setMode(m, instant) {
    mode = m;
    items.forEach(it => { it.from.copy(it.m.position); it.baseFrom.copy(it.base); it.sFrom = it.m.scale.x; });
    targets();
    camFrom.copy(camera.position); camTo.fromArray(cam[m]).multiplyScalar(fit());
    Object.entries(guides).forEach(([k, g]) => { g.visible = k === m; });
    if (rot) { if (m === 'globe') { rot.tYaw = 2.72; rot.tPitch = 0.5; rot.auto = 0; } else { if (Math.abs(rot.tYaw) > 1.5) rot.tYaw = 0; rot.tPitch = 0.05; rot.auto = REDUCED ? 0 : 0.06; } if (REDUCED || instant) { rot.yaw = rot.tYaw; rot.pitch = rot.tPitch; world.rotation.set(rot.pitch, rot.yaw, 0); } }
    anim = instant || REDUCED ? 1 : 0;
    if (anim === 1) apply(1);
    S.start(); if (REDUCED) S.render();
    panel.querySelectorAll('[data-sx3d-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sx3dMode === m)));
  }
  const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  function apply(k) {
    const e = ease(k);
    items.forEach(it => {
      it.m.position.lerpVectors(it.from, it.to, e); it.base.lerpVectors(it.baseFrom, it.baseTo, e);
      it.m.scale.setScalar(it.sFrom + (it.sTo - it.sFrom) * e);
      const p = it.stem.geometry.attributes.position; p.setXYZ(0, it.base.x, it.base.y, it.base.z); p.setXYZ(1, it.m.position.x, it.m.position.y, it.m.position.z); p.needsUpdate = true;
    });
    camera.position.lerpVectors(camFrom, camTo, e); camera.lookAt(mode === 'time' ? 0.6 : 0, mode === 'globe' ? 0 : 1.4, 0);
  }
  function style() {
    items.forEach(it => {
      const on = score(it.s) >= minScore;
      it.m.material.opacity = on ? 1 : 0.12; it.stem.material.opacity = on ? 0.35 : 0.04; it.m.visible = true;
      it.m.material.emissiveIntensity = score(it.s) >= 70 ? 0.45 : 0.12;
    });
  }
  // tooltip + picking
  const tip = document.createElement('div'); tip.className = 'sx3d-tip'; tip.hidden = true; host.append(tip);
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const pick = e => {
    const r = S.canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(items.filter(it => score(it.s) >= minScore).map(it => it.m), false)[0];
    return hit ? hit.object.userData.s : null;
  };
  let hover = null;
  S.canvas.addEventListener('pointermove', e => {
    if (rot.drag) { tip.hidden = true; return; }
    const s = pick(e); S.canvas.style.cursor = s ? 'pointer' : 'grab';
    if (!s) { tip.hidden = true; if (hover) { hover.m.scale.setScalar(hover.sTo); hover = null; if (REDUCED) S.render(); } return; }
    const it = items.find(x => x.s === s); if (hover && hover !== it) hover.m.scale.setScalar(hover.sTo); hover = it; it.m.scale.setScalar(it.sTo * 1.5);
    const r = host.getBoundingClientRect();
    tip.innerHTML = `<b>${esc(short(s.company))}</b><span>${esc(s.title)}</span><small>${esc(s.date)} · ${esc(s.region)} · ${esc(IND[s.industry] || s.industry)}</small><em>${score(s)}점 · 클릭해 브리프 보기</em>`;
    tip.hidden = false;
    const x = Math.min(r.width - 250, Math.max(8, e.clientX - r.left + 14)), y = Math.min(r.height - 120, Math.max(8, e.clientY - r.top + 14));
    tip.style.transform = `translate(${x}px,${y}px)`;
    if (REDUCED) S.render();
  });
  S.canvas.addEventListener('pointerleave', () => { tip.hidden = true; });
  S.canvas.addEventListener('click', e => { if (rot.moved) return; const s = pick(e); if (s) open(s.id, S.canvas); });

  rot = rotator(S, world, { pitch: 0.05, minP: -0.3, maxP: 0.6, auto: 0.06 });
  S.tick = dt => {
    rot.step(dt);
    if (anim < 1) { anim = Math.min(1, anim + dt / 0.95); apply(anim); }
  };
  // side panel
  function panelList() {
    const label = (TYPES.find(t => t[0] === profile) || [])[1] || '';
    const top = [...feed].sort((a, b) => score(b) - score(a)).slice(0, 5);
    const byReg = REG_ORDER.map(r => [r, feed.filter(s => regOf(s) === r && score(s) >= 70).length]).filter(x => x[1]);
    panel.querySelector('.sx3d-top').innerHTML = `<h4>${esc(label)} 기준 Top 5</h4><ol>${top.map(s => `<li><button type="button" data-sx-open="${esc(s.id)}"><i style="background:${REG[regOf(s)].c}"></i><span>${esc(short(s.company))}<small>${esc(s.region)} · ${esc(s.date)}</small></span><b>${score(s)}</b></button></li>`).join('')}</ol>`
      + `<p class="small">70점 이상 우선 검토 ${feed.filter(s => score(s) >= 70).length}건${byReg.length ? ' · ' + byReg.map(x => `${x[0]} ${x[1]}`).join(' · ') : ''}</p>`;
    panel.querySelectorAll('[data-sx3d-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sx3dType === profile)));
  }
  function setProfile(p) {
    if (!TYPES.some(t => t[0] === p)) return;
    profile = p; panelList(); style(); setMode(mode, false);
  }
  panel.addEventListener('click', e => {
    const m = e.target.closest('[data-sx3d-mode]'); if (m) setMode(m.dataset.sx3dMode);
    const t = e.target.closest('[data-sx3d-type]'); if (t) setProfile(t.dataset.sx3dType);
    const f = e.target.closest('[data-sx3d-min]'); if (f) { minScore = +f.dataset.sx3dMin; panel.querySelectorAll('[data-sx3d-min]').forEach(b => b.setAttribute('aria-pressed', String(b === f))); style(); if (REDUCED) S.render(); }
    const z = e.target.closest('[data-sx3d-zoom]'); if (z) { const k = +z.dataset.sx3dZoom; cam.time = cam.time.map(v => v * k); cam.globe = cam.globe.map(v => v * k); cam.industry = cam.industry.map(v => v * k); camFrom.copy(camera.position); camTo.fromArray(cam[mode]).multiplyScalar(fit()); anim = REDUCED ? 1 : 0.5; if (REDUCED) apply(1); S.start(); }
  });
  panelList(); style(); setMode('time', true);
  S.start();
  return { setProfile };
}

/* ================= boot ================= */
/* 2D fallbacks (no WebGL 2, failed load, lost context) */
function flatMap(host) {
  host.classList.add('flat'); host.innerHTML = '';
  const counts = {}; feed.forEach(s => { counts[s.industry] = (counts[s.industry] || 0) + 1; });
  const inds = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  host.innerHTML = `<div class="sx3d-flat"><ul>${inds.map(([k, n]) => `<li>${esc(IND[k] || k)} <b>${n}</b></li>`).join('')}</ul>`
    + `<ol class="mid">${['수집', '평가', '제안', '실행'].map((x, i) => `<li><b>${i + 1}</b> ${x}</li>`).join('')}<li class="core">KeepSignal</li></ol>`
    + `<ul class="r">${TYPES.map(t => `<li>${esc(t[1])}<small>${esc(t[2])}</small></li>`).join('')}</ul></div>`;
  const info = host.parentElement.querySelector('.sx3d-info'); if (info) info.hidden = true;
}
function flatExplorer(host, box) {
  host.classList.add('flat');
  const draw = () => {
    const top = [...feed].sort((a, b) => score(b) - score(a)).slice(0, 10), label = (TYPES.find(t => t[0] === profile) || [])[1] || '';
    host.innerHTML = `<div class="sx3d-bars"><h4>${esc(label)} 기준 적합도 Top 10</h4>${top.map(s => `<button type="button" data-sx-open="${esc(s.id)}"><span>${esc(short(s.company))}<small>${esc(s.region)} · ${esc(IND[s.industry] || s.industry)} · ${esc(s.date)}</small></span><i style="width:${score(s)}%;background:${REG[regOf(s)].c}"></i><b>${score(s)}</b></button>`).join('')}</div>`;
    box.querySelectorAll('[data-sx3d-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sx3dType === profile)));
    const t5 = box.querySelector('.sx3d-top'); if (t5) t5.innerHTML = '';
  };
  box.querySelectorAll('[data-sx3d-mode],[data-sx3d-min],[data-sx3d-zoom]').forEach(b => { b.closest('.sx3d-group').hidden = true; });
  box.addEventListener('click', e => { const t = e.target.closest('[data-sx3d-type]'); if (t) { profile = t.dataset.sx3dType; draw(); } });
  draw();
  return { setProfile: p => { if (TYPES.some(t => t[0] === p)) { profile = p; draw(); } } };
}

async function boot() {
  const mapHost = $('sx3dMap'), expHost = $('sx3dExplore');
  if (!mapHost && !expHost) return;
  let data = {};
  try { data = await (await fetch('signals.json', { cache: 'no-cache' })).json(); } catch (e) { return; }
  const ops = window.KeepSignalOps;
  feed = (data.signals || []).filter(s => !ops || !ops.active || ops.active(s));
  if (!feed.length) return;
  const pressed = document.querySelector('.preset-row button[aria-pressed="true"]');
  if (pressed && TYPES.some(t => t[0] === pressed.dataset.preset)) profile = pressed.dataset.preset;
  const box = expHost && expHost.closest('.sx3d-explorer');
  if (box) {
    box.querySelector('.sx3d-controls').innerHTML = `<div class="sx3d-group" role="group" aria-label="고객 유형"><span>고객 유형</span>${TYPES.map(([k, l]) => `<button type="button" data-sx3d-type="${k}" aria-pressed="${k === profile}">${esc(l)}</button>`).join('')}</div>`
      + `<div class="sx3d-group" role="group" aria-label="보기"><span>보기</span><button type="button" data-sx3d-mode="time" aria-pressed="true">시간</button><button type="button" data-sx3d-mode="globe" aria-pressed="false">국가</button><button type="button" data-sx3d-mode="industry" aria-pressed="false">업종</button></div>`
      + `<div class="sx3d-group" role="group" aria-label="점수 필터"><span>점수</span><button type="button" data-sx3d-min="0" aria-pressed="true">전체</button><button type="button" data-sx3d-min="50" aria-pressed="false">50+</button><button type="button" data-sx3d-min="70" aria-pressed="false">70+</button><button type="button" data-sx3d-zoom="0.85" aria-label="확대">＋</button><button type="button" data-sx3d-zoom="1.18" aria-label="축소">－</button></div>`;
    box.querySelector('.sx3d-legend').innerHTML = REG_ORDER.filter(r => feed.some(s => regOf(s) === r)).map(r => `<span><i style="background:${REG[r].c}"></i>${r}</span>`).join('') + '<span>● 클수록·높을수록 적합</span>';
  }
  let ok = webgl2() && !/[?&]flat3d\b/.test(location.search);
  if (ok) { try { THREE = await import('../../home/assets/vendor/three.module.min.js'); } catch (e) { ok = false; } }
  document.documentElement.classList.add(ok ? 'sx3d-on' : 'sx3d-off');
  let ex = null;
  const fail = (host, fn) => e => { if (e) console.warn('KeepSignal 3D fallback:', e && e.message || e); host.querySelectorAll('canvas,.sx3d-labels,.sx3d-tip').forEach(n => n.remove()); return fn(); };
  if (mapHost) {
    const fb = fail(mapHost, () => flatMap(mapHost));
    if (!ok) fb(); else { try { structureMap(mapHost, fb); } catch (e) { fb(e); } }
  }
  if (expHost) {
    const fb = fail(expHost, () => (ex = flatExplorer(expHost, box)));
    if (!ok) fb(); else { try { ex = explorer(expHost, box, fb); } catch (e) { fb(e); } }
  }
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-preset]'); if (p && ex) ex.setProfile(p.dataset.preset);
    const go = e.target.closest('.sx3d-go'); if (go && ex) { ex.setProfile(go.dataset.sx3dType); const sec = $('explore'); if (sec) sec.scrollIntoView({ behavior: REDUCED ? 'instant' : 'smooth', block: 'start' }); }
  });
}
boot();
