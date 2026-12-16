import * as wb from './workbook.js';
const root = document.getElementById('main');
const kind = document.body.dataset.gsPage;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HUB = './', CH = id => encodeURIComponent(id) + '.html';
const FIELDS = [['company','회사 또는 브랜드','예: 우리 회사(익명 가능)','[우리 회사]'],['product','제품·서비스','예: 디지털도어락','[제품]'],['market','검토하는 시장','예: 중국','[대상 시장]'],['team','해외사업 담당 인원','예: 1인','[담당 인원]']];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};
const ctx = () => store.get('keepSignal.book.context', {});
const fill = text => { const c = ctx(); return text.replace(/\{(company|product|market|team)\}/g, (_, k) => (c[k] || '').trim() || FIELDS.find(f => f[0] === k)[3]); };
const progress = () => store.get('keepSignal.book.progress', {});
const keyOf = (ch, i, j) => `${ch}:${i}:${j}`;
const countDone = ch => { const p = progress(); return ch.exercises.reduce((n, e, i) => n + e.checks.filter((_, j) => p[keyOf(ch.id, i, j)]).length, 0); };
const countAll = ch => ch.exercises.reduce((n, e) => n + e.checks.length, 0);
const label = ch => `${ch.no}장. ${ch.title}`;

function contextForm(data) {
  const c = ctx();
  return `<section class="gs-section gs-context" aria-labelledby="gs-ctx-title"><p class="gs-eyebrow">MY CONTEXT</p><h2 id="gs-ctx-title">내 회사 정보로 실습 프롬프트 채우기</h2><p>저장한 정보는 11개 장에 함께 적용됩니다. 전부 비우면 가상 회사로 실습할 수 있습니다.</p><p><button type="button" id="import-profile" class="gs-btn ghost">KeepSignal 프로필 불러오기</button> <a href="../#myprofile">무료 진단에서 설정 →</a></p>
  <form id="gs-ctx" class="gs-ctx-grid">${FIELDS.map(([k, name, ph]) => `<label>${esc(name)}<input name="${k}" value="${esc(c[k] || '')}" placeholder="${esc(ph)}" autocomplete="off" maxlength="180"></label>`).join('')}
  <div class="gs-ctx-actions"><button type="submit" class="gs-btn">저장</button><button type="button" class="gs-btn ghost" id="gs-ctx-clear">지우기</button><span id="gs-ctx-status" role="status" aria-live="polite"></span></div></form>
  <p class="gs-note">${esc(data.privacy)}</p></section>`;
}
function bindContext() {
  const form = document.getElementById('gs-ctx'); if (!form) return;
  const status = document.getElementById('gs-ctx-status');
  document.getElementById('import-profile').onclick=()=>{
    const profile = store.get('keepSignal.v1',{})?.profile;
    if(!profile?.company){status.textContent='저장된 프로필이 없습니다. 무료 진단에서 프로필을 먼저 적용해 주세요.';return;}
    for(const [k,v] of Object.entries({company:profile.company,product:profile.product,market:profile.focus||'아시아'})) form.elements[k].value=String(v||'').slice(0,180);
    status.textContent='회사명, 제품, 시장을 불러왔습니다. 확인한 후 저장하세요.';
  };
  form.addEventListener('submit', e => { e.preventDefault(); const v = Object.fromEntries(new FormData(form)); status.textContent = store.set('keepSignal.book.context', v) ? '저장했습니다. 장별 실습에 반영됩니다.' : '이 브라우저에서는 저장할 수 없습니다.'; });
  document.getElementById('gs-ctx-clear').addEventListener('click', () => { if(!store.set('keepSignal.book.context', {})){status.textContent='저장소 접근이 제한되어 지울 수 없습니다.';return;} form.reset(); form.querySelectorAll('input').forEach(i => i.value = ''); status.textContent = '지웠습니다.'; });
}

// The five parts and all chapter destinations come from the same workbook data.
function photo(ch, lazy = true) {
  const p = ch.photo;
  return `<img src="${esc(p.src)}" alt="${esc(p.alt)}" width="720" height="440" loading="${lazy?'lazy':'eager'}">`;
}

function mapView(data) {
  const total = data.chapters.reduce((n,c)=>n+c.exercises.length,0);
  const checked = data.chapters.reduce((n,c)=>n+countDone(c),0);
  const all = data.chapters.reduce((n,c)=>n+countAll(c),0);
  return `<section class="gs-section route" id="map" aria-labelledby="map-title">
    <div class="route-head"><div><p class="gs-eyebrow">WORKBOOK MAP</p><h2 id="map-title">해외영업 전체 구성도</h2></div>
    <div class="meter"><label for="progress">실습 체크 ${checked} / ${all}</label><progress id="progress" value="${checked}" max="${all}"></progress></div></div>
    <p>단계별로 실습을 골라 보세요. <a href="#gs-toc">${data.chapters.length}장 · 실습 ${total}개 보기</a></p>
    <div class="steps" role="group" aria-label="워크북 단계 선택">${data.parts.map((part,i)=>{
      const list=data.chapters.filter(c=>c.part===part.id);
      return `<button data-part="${part.id}" aria-pressed="false" aria-controls="part-view"><b>0${i+1}</b><strong>${esc(part.step)}</strong><small>${list.map(c=>c.no).join(' · ')}장</small></button>`;
    }).join('')}</div>
    <div id="part-view"><div class="choices" role="group" aria-label="단계별 장 선택"></div><div id="lesson" aria-live="polite"></div></div>
  </section>`;
}

function bindMap(data) {
  const map = document.getElementById('map'), choose = map.querySelector('.choices');
  function show(ch) {
    const p=ch.practice, group=data.chapters.filter(x=>x.part===ch.part);
    for (const btn of map.querySelectorAll('[data-part]')) btn.setAttribute('aria-pressed',btn.dataset.part===ch.part);
    if(choose.dataset.group!==ch.part) {
      choose.dataset.group=ch.part;
      choose.innerHTML=group.map(c=>`<button data-lesson="${c.id}" aria-controls="lesson">${c.no}장 · ${esc(c.practice.topic)}</button>`).join('');
    }
    for (const btn of choose.querySelectorAll('button')) btn.setAttribute('aria-pressed',btn.dataset.lesson===ch.id);
    const action=p.href.startsWith('#')?CH(ch.id)+p.href:p.href;
    map.querySelector('#lesson').innerHTML=`<figure>${photo(ch,false)}<figcaption>CH. ${String(ch.no).padStart(2,'0')} &nbsp; ${esc(ch.title)}</figcaption></figure>
    <div class="plan"><h3>${esc(p.question)}</h3><p>${esc(p.task)}</p>
    <div class="jump">${ch.exercises.map((e,i)=>`<a href="${CH(ch.id)}#lab-${i+1}"><span>${i+1}. ${esc(e.title)}</span><small>${e.minutes}분 →</small></a>`).join('')}</div>
    <div class="gs-actions"><a class="gs-btn" href="${CH(ch.id)}">${ch.no}장 읽기</a><a class="gs-btn ghost" href="${esc(action)}">${esc(p.action)} →</a></div></div>`;
  }
  map.addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return;
    const ch=data.chapters.find(x=>b.dataset.lesson===x.id||b.dataset.part===x.part);
    if(ch){show(ch);history.replaceState(null,'','?chapter='+ch.id+'#map');}
  });
  const initial = new URLSearchParams(location.search).get('chapter');
  show(data.chapters.find(x=>x.id===initial)||data.chapters[0]);
}

function bindTeam() {
  const block=document.getElementById('signal-team');
  if(!block)return;
  const cells=block.querySelectorAll('button');
  function pick(i) {
    cells.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    const a=roles[i];
    block.querySelector('.team-copy').innerHTML=`<strong>${esc(a[1])}</strong><p>${esc(a[2])}</p><a href="${a[3]}">${esc(a[4])} →</a>`;
  }
  cells.forEach((b,i)=>b.onclick=()=>pick(i));
  pick(0);
}
const roles=[
  ['수출진단','어느 시장을 먼저 볼까?','제품과 업종에 맞는 기회가 많은 지역을 찾습니다. 실제로 공급할 수 있는 지역과 조건은 담당자가 정합니다.','../#myprofile','무료 진단'],
  ['글로벌 신호','지금 무엇이 달라졌나?','기업의 증설, 모집, 입찰 발표를 모읍니다. 1장의 검증 질문을 써서 날짜와 출처를 대조하세요.','../#radar-all','전체 기회'],
  ['매칭','우리 제품과 어떤 관계인가?','영업기회를 적합성, 수요, 시점, 접근성, 가치, 근거로 비교합니다. 점수는 검토 순서에 활용합니다.','ch06.html#field','실제 발표로 기회 검증'],
  ['GTM','어디서 어떻게 시작할까?','현지 진입 경로와 기회를 국가별로 비교합니다. 4장의 시장 조사표에 유력 지역과 보류 이유를 함께 적어 보세요.','../gtm/','국가별 전략'],
  ['바이어','어느 창구를 확인할까?','기업의 공식 접촉 경로를 살핍니다. 구매 접수처가 맞는지 확인하고 파트너의 입장에서 첫 질문을 준비합니다.','ch05.html#gs-practice','파트너 확인 질문'],
  ['영업','누가 언제 다음 행동을 할까?','첫 질문과 제안 초안을 준비합니다. 발송 전에 담당자가 원문과 조건을 검토하고 다음 연락 날짜를 결정합니다.','ch10.html#gs-practice','주간 브리핑 작성'],
  ['바우처','어떤 증빙을 남길까?','공고와 수행 기록을 대조해 필요한 증빙을 정리합니다. 지원 자격과 정산 조건은 해당 공고에서 확인하세요.','../agents/#voucher','증빙 항목 확인']
];
function teamView() {
  return `<section class="gs-section" id="signal-team"><p class="gs-eyebrow">KEEPSIGNAL</p><h2>KeepSignal의 AI 영업팀은 어떻게 일할까요?</h2>
  <p>서비스에서는 일곱 가지 역할이 해외영업을 돕습니다. 역할을 눌러 AI가 준비할 자료와 내가 결정할 일을 확인하세요.</p>
  <div class="team-pick" role="group" aria-label="영업팀 역할">${roles.map(r=>`<button aria-controls="role-output">${r[0]}</button>`).join('')}</div><div class="team-copy" id="role-output" aria-live="polite"></div>
  <details class="book-roles"><summary>책 속 사례 보기 · 중국 대리상 사업을 위한 여덟 가지 역할</summary>`;
}

// Only public records can travel from a brief into this lab. Never read manual entries.
function fieldView() {
  return `<section class="gs-section" id="field"><p class="gs-eyebrow">KEEPSIGNAL · 현장 실습</p>
    <h2>기업 발표 한 건으로 첫 질문 만들기</h2>
    <p>아래 목록은 KeepSignal의 공개 자료입니다. 발표 내용과 영업 가설을 나눠 읽고, 고객에게 확인할 질문을 준비하세요.</p>
    <div class="field-box"><label for="record">공개 기회 선택</label>
    <select id="record" disabled><option>공개 자료를 불러오는 중입니다.</option></select>
    <p id="field-note" class="gs-note" role="status"></p><div id="evidence"></div>
    <a href="../#radar-all">전체 영업기회로 돌아가기 →</a></div>
  </section>`;
}
async function bindField(){
  const select=document.getElementById('record'), box=document.getElementById('evidence'), note=document.getElementById('field-note');
  if (!select) return;
  try{
    const res=await fetch('../signals.json',{cache:'no-cache'});
    if(!res.ok)throw Error();
    const feed=await res.json(), now=new Date().toISOString(), ops=window.KeepSignalOps;
    const saved=store.get('keepSignal.v1',{})?.saved;
    const starred=s=>Array.isArray(saved)&&saved.includes(s.id);
    const list=feed.signals.filter(s=>s.origin!=='manual'&&s.status==='active'&&ops.active(s,now)&&/^https?:\/\//i.test(s.url))
      .sort((a,b)=>Number(starred(b))-Number(starred(a))||String(b.verifiedAt).localeCompare(String(a.verifiedAt)));
    if(!list.length)throw Error();
    const id=new URLSearchParams(location.search).get('signal');
    const selected=list.find(s=>s.id===id);
    select.replaceChildren(new Option('실습할 기업을 선택하세요',''));
    for(const s of list)select.add(new Option((starred(s)?'★ ':'')+s.company+' · '+s.title,s.id));
    select.disabled=false;
    function show(s) {
      box.replaceChildren();
      if(!s) return;
      const o=s.opportunity||{}, contact=s.contact?.status==='official-channel'?'공식 창구 확인 · 접수 조건은 원문 참고':'구매 접수처 미확인';
      const prompt=[
        '아래 공개 자료를 바탕으로 해외영업 담당자의 첫 미팅을 준비해 주세요.',
        fill('제안 제품: {product}'),
        '기업: '+s.company+' / '+s.region,ops.dateLabel(s)+' · '+s.title,
        '출처: '+s.source+' '+s.url,'발표 요약: '+s.evidence,
        '확인된 사실 / 우리 제품에 대한 수요 가설 / 반대 근거 / 고객에게 할 첫 질문 / 7일 안에 할 일로 구분하세요.',
        '구매 의사나 담당자 이름은 추정하지 말고 근거가 없는 내용은 미확인으로 표시하세요. 외부로 발송하지 마세요.'
      ].join('\n');
      box.innerHTML=`<div class="fact"><p class="gs-eyebrow">${esc(s.region)} · ${esc(ops.dateLabel(s))} · ${esc(ops.stateLabel(s,now))}</p>
        <h3>${esc(s.company)} · ${esc(s.title)}</h3><dl>
        <dt>발표에서 확인한 사실</dt><dd>${esc(s.evidence)} <a target="_blank" rel="noopener noreferrer" href="${esc(s.url)}">${esc(s.source)} 원문 ↗</a></dd>
        <dt>영업 가설</dt><dd>${esc(o.needHypothesis||'수요를 확인할 추가 근거가 필요합니다.')}</dd>
        <dt>첫 질문 예시</dt><dd>${esc(o.firstQuestion||'외부 제안은 어느 부서에서 어떤 절차로 검토하시나요?')}</dd>
        <dt>접촉 경로</dt><dd>${esc(contact)}</dd></dl>
        <details open><summary>이 발표로 실습할 프롬프트</summary><pre class="wb-pre" tabindex="0">${esc(prompt)}</pre></details>
        <button type="button" class="gs-btn">실습 프롬프트 복사</button> <span role="status" class="gs-note"></span></div>`;
      box.querySelector('button').onclick=async()=>{
        const status=box.querySelector('[role=status]');
        try{await navigator.clipboard.writeText(prompt);status.textContent='복사했습니다. 외부 도구에 입력하기 전 제품명을 확인하세요.'}
        catch{box.querySelector('details').open=true;window.getSelection().selectAllChildren(box.querySelector('pre'));status.textContent='선택한 문장을 직접 복사해 주세요.'}
      };
    }
    const hint='자료 기준 '+(feed.updatedAt||'미표시')+' · ★ 저장한 공개 기회 우선 · 발송 전 담당자 검토';
    note.textContent=hint;
    if(id&&!selected)note.textContent='선택한 기회가 종료되었거나 자료에 없습니다. 다른 기업을 선택하세요.';
    else {select.value=(selected||list[0]).id;show(selected||list[0]);}
    select.onchange=()=>{note.textContent=hint;show(list.find(s=>s.id===select.value));
      history.replaceState(null,'',location.pathname+(select.value?'?signal='+encodeURIComponent(select.value):'')+'#field')};
    if(location.hash==='#field')document.getElementById('field').scrollIntoView();
  }catch{
    select.hidden=true;select.labels[0].hidden=true;
    note.textContent='지금은 공개 기회를 불러올 수 없습니다. 아래 가상 회사 실습은 그대로 이용할 수 있습니다.';
  }
}

function hub(data, workbook) {
  document.title = `${data.title} · 해외영업 실무 워크북 | KeepSignal`;
  const chapterCard = ch => { const d = countDone(ch), a = countAll(ch); return `<li><a class="gs-card" href="${CH(ch.id)}"><div class="card-photo">${photo(ch)}</div><span class="gs-card-no">${String(ch.no).padStart(2,'0')}</span><strong>${esc(ch.title)}</strong><span>${esc(ch.oneLine)}</span><small>실습 ${ch.exercises.length}개${d ? ` · 확인 ${d}/${a}` : ''}</small></a></li>`; };
  root.innerHTML = `<header class="gs-hero cover">
  <img src="sales-desk.webp" alt="항만이 내려다보이는 사무실에서 자료를 검토하는 젊은 해외영업 담당자. 실습용으로 연출한 장면" fetchpriority="high" width="1672" height="941">
  <div class="gs-wrap"><div class="cover-copy"><p class="gs-eyebrow">KEEPSIGNAL &nbsp; / &nbsp; 해외영업 실무 워크북</p>
  <h1>${esc(data.title)}</h1>
  <p class="gs-sub">중국 대리상 세 곳에서 같은 날 도착한 메일. <br>가격과 영업권, 인센티브가 왜 함께 꼬였을까요?</p>
  <p class="byline">강신조 지음 &nbsp; · &nbsp; 출간 준비 중 &nbsp; · &nbsp; 11장 29개 실습</p>
  <div class="gs-actions"><a class="gs-btn light" href="#map">전체 구성도 보기 ↓</a><a class="gs-btn line" href="ch01.html">1장부터 읽기 →</a><a class="gs-btn light" href="/signal/sales-lab/">해외영업 실습실 · 16시간 →</a></div>
  <nav class="cover-nav" aria-label="빠른 이동"><a href="intro.html">집필 배경과 목차</a><a href="#gs-ctx-title">내 회사 설정</a><a href="ch06.html#field">실제 기회로 실습</a></nav></div></div></header>
  <div class="gs-wrap">${mapView(data)}
  <section class="gs-section gs-thesis"><p class="gs-eyebrow">30년의 현장 경험 &nbsp; / &nbsp; 강신조</p><blockquote>${esc(data.thesis)}</blockquote><p>${esc(data.lead)}</p></section>
  <section class="gs-section"><p class="gs-eyebrow">PROLOGUE</p><h2>${esc(data.prologue.title)}</h2><p class="gs-big">${esc(data.prologue.text)}</p></section>
  <section class="gs-section" aria-labelledby="gs-toc"><p class="gs-eyebrow">CONTENTS</p><h2 id="gs-toc">장별 요약과 실습</h2>
  ${data.parts.map(p => `<div class="gs-part"><div class="gs-part-head"><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p></div><ol class="gs-cards">${data.chapters.filter(c => c.part === p.id).map(chapterCard).join('')}</ol></div>`).join('')}</section>
  ${wb.hub(data,workbook)}${teamView()}<ol class="gs-agents">${data.agents.map(([n, d, h]) => `<li><strong>${esc(n)}</strong><span>${esc(d)}</span><small>사람의 몫: ${esc(h)}</small></li>`).join('')}</ol></details></section>
  <section class="gs-section gs-tinted"><p class="gs-eyebrow">PROMPT FRAME</p><h2>모든 실습 프롬프트의 공통 골격</h2><dl class="gs-frame">${data.promptFrame.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
  ${contextForm(data)}
  <section class="gs-section"><p class="gs-eyebrow">EPILOGUE</p><h2>${esc(data.epilogue.title)}</h2><p class="gs-big">${esc(data.epilogue.text)}</p><p>${esc(data.appendix)}</p><p class="gs-note">${esc(data.source)}</p>
  <div class="gs-actions"><a class="gs-btn" href="../#contact">강의·사내 워크숍·상담 문의</a><a class="gs-btn ghost" href="../cases/">실전 제안 사례 보기</a></div></section></div>`;
  bindContext(); bindMap(data); bindTeam();
}

function chapter(data, id, workbook) {
  const list = data.chapters, i = Math.max(0, list.findIndex(c => c.id === id)), ch = list[i];
  const w = workbook?.chapters?.[ch.id];
  const part = data.parts.find(p => p.id === ch.part), prev = list[i - 1], next = list[i + 1];
  document.title = `${label(ch)} · ${data.title} | KeepSignal`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', ch.oneLine);
  const p = progress(), c = ctx(), empty = !FIELDS.some(([k]) => (c[k] || '').trim());
  root.innerHTML = `<header class="gs-hero gs-hero-ch"><div class="gs-wrap"><nav class="gs-crumb" aria-label="현재 위치"><a href="../">KeepSignal</a> / <a href="${HUB}">${esc(data.title)}</a> / <a href="intro.html">책 소개</a> / <span aria-current="page">${ch.no}장</span></nav>
  <p class="gs-eyebrow">${esc(part.name)} · CHAPTER ${ch.no}</p><h1>${esc(ch.title)}</h1><p class="gs-lead">${esc(ch.oneLine)}</p><div class="gs-actions"><a class="gs-btn light" href="#gs-practice">실습 ${ch.exercises.length}개로 이동</a><a class="gs-btn line" href="./?chapter=${ch.id}#map">전체 구성도</a></div></div></header>
  <div class="gs-wrap"><nav class="gs-chips" aria-label="장 이동">${list.map(x => `<a aria-label="${esc(label(x))}" href="${CH(x.id)}"${x.id === ch.id ? ' aria-current="page"' : ''}>${x.no}</a>`).join('')}</nav>
  <div class="bridge"><div>${photo(ch,false)}<a class="credit" href="https://unsplash.com/photos/${esc(ch.photo.page)}" rel="noopener noreferrer" target="_blank">© ${esc(ch.photo.credit)} / Unsplash</a></div><div>
  <p class="gs-eyebrow">KEEPSIGNAL &nbsp; / &nbsp; ${esc(ch.practice.topic)}</p><h2>${esc(ch.practice.question)}</h2><p>${esc(ch.practice.task)}</p>
  <a class="gs-btn" href="${esc(ch.practice.href)}">${esc(ch.practice.action)} →</a></div></div>
  ${ch.no===6?fieldView():''}
  <section class="gs-section gs-summary wb-reading"><div><p class="gs-eyebrow">STORY</p><h2>이 장의 이야기</h2>${ch.cast ? `<p class="gs-cast"><b>등장인물</b> ${ch.cast.map(n => { const c = (data.cast || []).find(x => x[0] === n); return `<span title="${esc(c ? c[1] : '')}">${esc(n)}</span>`; }).join('')}</p>` : ''}${ch.summary.map(s => `<p${/^[“"]/.test(s) ? ' class="gs-say"' : ''}>${esc(s)}</p>`).join('')}${ch.art?`<details class="art-toggle"><summary>원고 도해 · ${esc(ch.art.caption)}</summary><figure class="gs-art"><img src="${esc(ch.art.src)}" alt="${esc(ch.art.alt)}" width="800" height="400" loading="lazy"></figure></details>`:''}${data.storyNote ? `<p class="gs-note">${esc(data.storyNote)}</p>` : ''}</div><aside><p class="gs-eyebrow">KEY LESSONS</p><h2>가져갈 것</h2><ul class="gs-lessons">${ch.lessons.map(s => `<li>${esc(s)}</li>`).join('')}</ul></aside></section>
  ${wb.visuals(w)}${wb.calculator(ch)}
  <section class="gs-section" aria-labelledby="gs-practice"><p class="gs-eyebrow">PRACTICE</p><h2 id="gs-practice">실습 ${ch.exercises.length}개</h2>
  ${workbook ? `<p class="gs-note">${esc(workbook.disclaimer)}</p>` : ''}
  ${empty ? `<p class="gs-note">프롬프트의 <code>[우리 회사]</code> 같은 빈칸을 미리 채우려면 <a href="${HUB}#gs-ctx-title">내 회사 정보</a>를 먼저 입력하세요.</p>` : ''}
  ${ch.exercises.map((e, n) => `<article id="lab-${n+1}" class="gs-ex" aria-labelledby="ex-${n}"><header><span class="gs-ex-no">실습 ${n + 1}</span><h3 id="ex-${n}">${esc(e.title)}</h3><span class="gs-time">약 ${e.minutes}분</span></header><p><b>목표</b> ${esc(e.goal)}</p>
  <p><b>산출물</b> ${esc(e.output)}</p>${w?.labs?.[n] ? wb.lab(w,e,n,ch,fill,empty) : `<div class="gs-prompt"><div class="gs-prompt-bar"><span>프롬프트 · ChatGPT나 Claude에 붙여 넣기</span><button type="button" class="gs-btn small" data-copy="${n}">복사</button></div><pre tabindex="0" id="prompt-${n}">${esc(fill(e.prompt))}</pre></div>
  <p class="gs-copy-status" id="copy-${n}" role="status" aria-live="polite"></p>`}
  <fieldset class="gs-checks"><legend>스스로 확인하기</legend>${e.checks.map((s, j) => { const k = keyOf(ch.id, n, j); return `<label><input type="checkbox" data-key="${esc(k)}"${p[k] ? ' checked' : ''}> ${esc(s)}</label>`; }).join('')}</fieldset></article>`).join('')}
  ${wb.project(w,ch,fill)}<p class="gs-note">${esc(data.privacy)}</p></section>
  <nav class="gs-pager" aria-label="이전·다음 장">${prev ? `<a href="${CH(prev.id)}">← ${esc(label(prev))}</a>` : `<a href="${HUB}">← 책 소개와 목차</a>`}${next ? `<a href="${CH(next.id)}">${esc(label(next))} →</a>` : `<a href="${HUB}">책 소개와 목차 →</a>`}</nav></div>`;
  wb.bind(w,ch,root); bindField();
  root.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const n = b.dataset.copy, s = document.getElementById('copy-' + n);
    try { await navigator.clipboard.writeText(document.getElementById('prompt-' + n).textContent); s.textContent = '프롬프트를 복사했습니다.'; }
    catch { s.textContent = '자동 복사를 쓸 수 없습니다. 프롬프트를 직접 선택해 복사해 주세요.'; }
  }));
  root.querySelectorAll('input[data-key]').forEach(box => box.addEventListener('change', () => { const all = progress(); if (box.checked) all[box.dataset.key] = 1; else delete all[box.dataset.key]; store.set('keepSignal.book.progress', all); }));
}

const nav=document.getElementById('site-nav'), menu=document.querySelector('.menu-toggle');
function closeMenu(focus=false) {
  menu.setAttribute('aria-expanded','false');
  if(focus) menu.focus();
}
menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu.getAttribute('aria-expanded')==='true')closeMenu(true)});
document.addEventListener('click',ev=>{if(!menu.contains(ev.target))closeMenu()});
document.addEventListener('focusin',ev=>{if(!nav.contains(ev.target)&&ev.target!==menu)closeMenu()});
const bigger=document.getElementById('fontBtn'), panel=document.getElementById('fontPanel');
bigger.onclick=()=>{
  panel.hidden=!panel.hidden;bigger.setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden)panel.querySelector('[aria-pressed=true]')?.focus();
};
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()});
try {
  const res = await fetch('content/global-sales-book.json', {cache: 'no-cache'});
  if (!res.ok) throw new Error('load');
  const data = await res.json();
  if (!Array.isArray(data.chapters) || !data.chapters.length) throw new Error('empty');
  const workbook = await wb.loadWorkbook();
  if(!workbook?.chapters) throw new Error("workbook");
  if (kind === 'intro') wb.intro(data, root); else if (kind === 'chapter') chapter(data, document.body.dataset.chapter, workbook); else hub(data, workbook);
  root.dataset.ready='true';
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
} catch {
  root.insertAdjacentHTML('afterbegin','<div class="gs-wrap gs-loading">실습이 열리지 않았습니다. <button type="button" class="gs-btn" id="gs-retry">다시 시도</button></div>');
  document.getElementById('gs-retry').addEventListener('click', () => location.reload());
}
