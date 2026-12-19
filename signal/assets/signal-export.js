/* KeepSignal 수출 성공사례 라이브러리: signal/export-cases.json → [data-es="app"] (생성: scripts/signal_export/build.py) */
(function(){
  const root=document.querySelector('[data-es="app"]');if(!root)return;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uniq=a=>[...new Set(a)].filter(Boolean);
  let D,T={},st={type:'',q:'',ind:'전체',cty:'전체',fit:false};
  fetch('export-cases.json?v=20261219-audit127',{cache:'no-cache'}).then(r=>r.json()).then(d=>{D=d;d.types.forEach(t=>T[t.name]=t);render();}).catch(()=>{root.innerHTML='<p class="es-loading">사례 데이터를 불러오지 못했습니다. 새로고침해 주세요.</p>';});

  function render(){
    const h=D.head,cs=D.cases.filter(c=>c.selectionStatus==='verified'),countries=uniq(cs.map(c=>c.country));
    root.innerHTML=`<div class="es-head"><span class="kicker light">${esc(h.kicker)}</span><h2>${h.title}</h2><p class="section-lead">${esc(h.lead)}</p>
      <div class="es-kpi"><div><b>${cs.length}</b><span>공개 선정 사례<small>목표 ${D.target}건 · 공개 제외 ${D.target-cs.length}건 · 미검증 사례는 검색·추천 제외 · 공개 선정 수는 전수 독립검증 완료 수와 구분 · 원문쌍 재열람 ${D.cases.filter(c=>c.sourcePairAudit).length}/${D.target}건 (전체 필수조건 검증과 별도) · 납품 완료는 수금 완료와 구분 · 첫 수출은 법인 최초 수출 기준</small></span></div><div><b>${D.types.length}</b><span>성공 유형<small>유형별 플레이북</small></span></div><div><b>${countries.filter(c=>c!=='미확인').length}</b><span>국가·지역 조합<small>사례에 기재된 지역 묶음</small></span></div><div><b>7</b><span>AI Agent 적용안<small>실제 이용 기록 아닌 제안</small></span></div></div>
      <p class="es-note">성과는 계약·발주·선적·유상 도입·실현 매출을 구분합니다. 선적은 매출·수금이나 현지 실증 성공을 보장하지 않습니다. 계약액은 실현 매출이 아닙니다. 개발 및 수출의 복합 계약액은 개발비와 공급액 배분 미공개 시 순수 수출액으로 표시하지 않습니다. 공동 계약액은 개별 기업 실적과 구분합니다. 정부 기술이전·실증 지원은 실제 해외 계약 및 이행과 구분합니다. 플랫폼 판매매출은 통관 수출액과 구분합니다. 플랫폼 거래액 증가율은 법인 순매출·통관 수출액·정산 및 수금과 구분합니다. 국가별 행사 매출 증가율은 절대 매출액·법인 전체 수출실적과 구분하며, 중소·중견 규모 분류가 서로 다르면 근거와 한계를 표시합니다. 국가별 사양 최적화와 판매량 증가가 확인되어도 기업 전체 수출액을 특정 현지화 제품의 매출로 귀속하지 않습니다. 발주 확보는 실제 선적·수금 완료와 구분합니다. 주문 순위는 실현 매출과 구분합니다. 상품별 매출 순위·증가율은 법인 전체 수출액이 아닙니다. 수출탑 집계 기간과 포상일을 구분하고, 전체 수출액을 개별 국가 실적으로 보지 않습니다. 연간 실제 수출실적은 발표 연도 및 별도 계약액과 구분하고, 국가별 배분이 없으면 전체 실적을 특정 국가에 귀속하지 않습니다. 수출탑의 수상 구간은 정확한 수출액이 아니며, 판촉용 선적의 유상 여부가 불명확하면 별도로 표시합니다. 총판 계약액은 확정 개별 발주·실현 매출과 구분합니다. 전체 판매량과 목적국별 수출 물량은 구분합니다. 계약 체결은 유상 도입·현지 출시 완료와 구분합니다. 정확한 성과일 미공개 시 확인 상한일을 명시합니다. 시점이 다른 누적 서비스 수출계약은 중복 여부가 확인되기 전 합산하지 않습니다. 특정 국가의 첫 수출은 법인 최초 수출과 구분합니다. 첫 간접 수출과 첫 직접 수출계약은 구분하며, 수출 신인왕 포상일은 최초 거래일이 아닙니다. 협회 회원사소식의 언론 재게시일과 실제 수출일을 구분하며, 수량이 다른 후속 보도는 동일 계약 여부가 확인되기 전 합산하지 않습니다. 최초 상업 수출매출은 이전 임상용 제품 보급·국가별 통관 수출액·수금과 구분합니다. 샘플링 규모 첫 수출 계약은 무상 샘플·확정 재주문·실현 매출과 구분합니다. 첫 유료 컨설팅 수출과 후속 구독 매출의 발생 시점은 구분하고, 기관 발표의 입금 기록은 독립 회계·은행 증빙과 구분합니다. 첫 수출 계약과 후속 실제 수출의 국가·시점은 별도로 확인합니다. 첫 해외 공급계약은 실제 선적·유상 공급 완료와 구분합니다. 첫 해외 기술 수출계약은 기술·장비 도입 완료 및 후속 사업 전망과 구분합니다. 첫 해외 소프트웨어 라이선스 계약은 계정 활성화·유상 도입·실현 매출과 구분합니다. 날짜가 명시된 관련 기관 발표는 기업 원문 게시일이나 실제 계약일과 구분합니다. 해외 거점의 지역 매출과 한국 법인의 실제 수출액은 구분합니다. 해외 전체 매출은 개별 국가 또는 제품 매출과 구분합니다. 현지화 제품 매출은 법인 전체 수출액·국가별 통관 수출액과 구분합니다. 해외 직영법인 실현 매출과 한국 본사 통관 수출액은 구분하며 인수통합 비용도 확인합니다. 해외 전시회 현장 판매량은 한국 법인의 통관 수출액 및 수금 완료와 구분합니다. 동일 구매자와의 반복 계약은 개별 계약별로 구분하며 최종 사용자가 공개되지 않으면 추정하지 않습니다. 상품별 매출 순위와 법인 실현 수출액을 구분하고, 법인 등록 이전의 브랜드 성장률은 별도 귀속 근거 없이는 산입하지 않습니다. 후속 입점·인기 지표·순위 산정 기준이 불명확한 자료만으로 기존 실현 매출 성과일을 갱신하지 않습니다. 현지 매장 개점일과 후속 공급계약 체결일 및 재발표일을 구분합니다. 공식 기관 원문에 타사 문구가 섞이면 해당 법인의 본문만 근거로 사용하며 행사 기간 종료일은 개별 계약일이 아닙니다. 행사 중간 판매량 증가율은 최종 집계·실현 매출·통관 수출액과 구분합니다. 행사별 매출 증가율과 별도 기간 전체 수출실적은 합산하지 않으며, 포상일은 수출실적 발생일이 아닙니다. 선행 계약 납품 완료와 후속 발주를 별도로 기록하고, 입금 예정일을 실제 수금일로 보지 않습니다. 공급계약과 파트너십 계약, 기대 수출 효과를 분리하고 전시회 개최국을 실제 공급국으로 단정하지 않습니다. 원문쌍 재열람이 100건에 도달해도 모든 성과의 귀속·기업 규모·발생일 및 운영 반영의 독립 검증 완료를 의미하지 않습니다. 인증·MOU만으로는 선정하지 않습니다. 해외 기업과의 협력계약도 국내 공급이거나 해외 자회사 수주일 수 있으므로 한국 법인 수출 귀속이 확인되지 않으면 공개 선정에서 제외합니다. 성과일이 기간으로만 확인되면 기간 종료일로 정렬합니다. 원문 재접근이 실패한 최신 성과는 이전 기록으로 보존하되, 직접 재확인한 성과 기간으로 정렬합니다. 현지화 제품의 실증용 선적은 유상 판매나 실증 성공과 구분합니다. 제품별 매출과 법인 전체 수출액, 공동 계약의 개별 기업 배분액도 구분합니다. 108차 기술·인증 수출 원문 재검증: 해외 연결매출과 개별 국가·제품 실적, 인허가와 실제 출하를 구분합니다. 109차 전시회·상담회 검증: 상담액·MOU·공동 계약 총액과 개별 확정계약·현장 판매·실제 출고를 구분합니다. 110차 해외 거점 구축 검증: 현지법인 총매출과 내부거래 제거 후 연결 순매출, 한국 본사 수출매출을 합산하지 않습니다. 111차 정부지원 활용 검증: 지원 선정·상담 실적은 확정 계약·선적·실현 수출액과 구분하며, 공동 계약 총액은 개별 기업 실적이 아닙니다. 112차 디지털·서비스 수출 검증: 소프트웨어 공급계약·구축·유상 사용·실현 매출을 구분하며, 연결 해외매출을 본사 직수출이나 특정 고객의 매출로 보지 않습니다.</p><ol class="es-how">${h.how.map((x,i)=>`<li><b>${i+1}</b><div><strong>${esc(x[0])}</strong><span>${esc(x[1])}</span></div></li>`).join('')}</ol></div>
      <div class="es-block"><div class="es-bh"><h3>① 10개 성공 유형 플레이북</h3><p>유형을 누르면 성공 조건과 단계가 열리고, 아래 사례가 그 유형으로 걸러집니다.</p></div>
      <div class="es-types" role="tablist">${D.types.map(t=>`<button type="button" role="tab" data-type="${esc(t.name)}" style="--c:${t.color}" aria-selected="false"><i>${esc(t.code)}<em>${cs.filter(c=>c.type===t.name).length}/${t.count}건</em></i>${esc(t.name)}</button>`).join('')}</div>
      <div id="esPlay" class="es-play"></div></div>
      <div class="es-block"><div class="es-bh"><h3>② 우리 회사와 닮은 기업 찾기</h3><p>실제 성과 발생일 최신순으로 보여 줍니다. 업종·국가(지역 묶음)를 고르면 일치하는 사례가 표시됩니다. ‘닮은 순 정렬’은 조건이 하나라도 맞는 사례를 일치 개수 순으로 보여 줍니다.</p></div>
      <div class="es-find"><label class="es-q"><span>기업·제품·국가 검색</span><input id="esQuery" type="search" placeholder="예: 김, 베트남, 임플란트"></label>
      <label><span>업종</span><select id="esIndustry"><option>전체</option>${uniq(cs.map(c=>c.industry)).map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>
      <label><span>국가</span><select id="esCountry"><option>전체</option>${countries.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>
      <button type="button" id="esMode" aria-pressed="false">닮은 순 정렬</button><button type="button" id="esReset" class="es-reset">초기화</button></div>
      <p id="esCount" class="es-count" role="status"></p><div id="esResults" class="es-grid"></div></div>
      <div class="es-block es-split"><div><h3>③ AI가 하는 일과 경영자가 하는 일</h3><ol class="es-duty"><li><b>AI Agent</b>공식 출처·확인일을 붙여 신호를 모으고, 사실과 수요 가설을 나눠 후보·초안을 만듭니다.</li><li><b>수출책임자</b>후보의 실제 구매 계획·예산·담당 조직을 확인하고 우선순위를 정합니다.</li><li><b>대표</b>가격·투자·접촉·계약을 승인합니다. 자동 발송이나 계약 체결은 하지 않습니다.</li><li><b>기업</b>고객 상담·납품·대금 회수를 수행하고, 결과를 다시 Agent에 기록합니다.</li></ol></div>
      <div class="es-cta"><strong>우리 회사도 이 길을 갈 수 있을까요?</strong><p>제품과 목표 국가를 입력하면 지금 공개된 기회 Top 5와 닮은 성공 유형을 무료로 보여 드립니다.</p><a class="btn primary" href="#myprofile">우리 회사 무료 진단 →</a><a class="btn" href="agents/">7개 AI Agent 자세히 보기 →</a></div></div>
      <dialog id="esDlg" class="es-dlg" aria-labelledby="esDlgT"></dialog>`;
    const $=id=>document.getElementById(id);
    $('esQuery').oninput=e=>{st.q=e.target.value;list()};
    $('esIndustry').onchange=e=>{st.ind=e.target.value;list()};
    $('esCountry').onchange=e=>{st.cty=e.target.value;list()};
    $('esMode').onclick=e=>{st.fit=!st.fit;e.target.setAttribute('aria-pressed',st.fit);e.target.textContent=st.fit?'정확히 일치만':'닮은 순 정렬';list()};
    $('esReset').onclick=()=>{st={type:'',q:'',ind:'전체',cty:'전체',fit:false};$('esQuery').value='';$('esIndustry').value=$('esCountry').value='전체';$('esMode').setAttribute('aria-pressed','false');$('esMode').textContent='닮은 순 정렬';play();list()};
    root.querySelector('.es-types').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.type=st.type===b.dataset.type?'':b.dataset.type;play();list()};
    root.addEventListener('click',e=>{const b=e.target.closest('[data-case]');if(b)open(+b.dataset.case);if(e.target.closest('[data-close]'))$('esDlg').close();const f=e.target.closest('[data-filter-type]');if(f){st.type=f.dataset.filterType;play();list();$('esResults').scrollIntoView({behavior:'smooth',block:'start'})}});
    $('esDlg').addEventListener('click',e=>{if(e.target.id==='esDlg')e.target.close()});
    play();list();
  }

  function play(){
    root.querySelectorAll('.es-types button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.type===st.type)));
    const el=document.getElementById('esPlay'),t=T[st.type];
    if(!t){el.innerHTML=`<p class="es-hint">유형을 하나 고르면 <b>성공 조건 · 실행 단계 · KPI · 주의할 점 · 투입 Agent</b>가 열립니다.</p>`;return}
    el.style.setProperty('--c',t.color);
    el.innerHTML=`<div class="es-play-in"><div class="es-play-l"><span class="es-code">${esc(t.code)}</span><h4>${esc(t.name)}</h4><p>${esc(t.summary)}</p><p class="es-fit"><b>이런 기업에 맞습니다</b>${esc(t.fit)}</p>
      <div class="es-cols"><div><b>성공 조건</b><ul>${t.keys.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><b>성과 KPI</b><ul>${t.kpi.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><b>주의할 점</b><ul class="es-risk">${t.risks.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div></div>
      <div class="es-play-r"><b>실행 단계</b><ol class="es-flow">${t.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><b>90일 로드맵</b><ol class="es-90">${t.plan.map((x,i)=>`<li><em>${['0–30일','31–60일','61–90일'][i]}</em>${esc(x)}</li>`).join('')}</ol>
      <b>경영자가 결정할 것</b><ul>${t.human.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
  }

  function score(c){return Number(st.ind!=='전체'&&c.industry===st.ind)+Number(st.cty!=='전체'&&c.country===st.cty)+Number(!!st.type&&c.type===st.type)}
  function list(){
    const q=st.q.trim().toLowerCase();
    let rows=D.cases.map((c,i)=>({c,i,s:score(c)})).filter(({c})=>c.selectionStatus==='verified').filter(({c})=>!q||[c.company,c.product,c.country,c.industry,c.type,c.profile,c.fact].join(' ').toLowerCase().includes(q));
    if(st.fit)rows=rows.filter(r=>r.s>0||(st.ind==='전체'&&st.cty==='전체'&&!st.type)).sort((a,b)=>b.s-a.s);
    else rows=rows.filter(({c})=>(st.ind==='전체'||c.industry===st.ind)&&(st.cty==='전체'||c.country===st.cty)&&(!st.type||c.type===st.type));
    const max=(st.ind!=='전체')+(st.cty!=='전체')+!!st.type;
    document.getElementById('esCount').textContent=`${rows.length}개 사례${st.type?' · '+st.type:''}${st.fit?' · 닮은 순':''}`;
    document.getElementById('esResults').innerHTML=rows.length?rows.map(({c,i,s})=>{const t=T[c.type];return `<article class="es-card" style="--c:${t.color}">
      <div class="es-card-top"><span class="es-chip">${esc(c.type)}</span><span class="es-cty">${esc(c.country)}</span>${st.fit&&max?`<span class="es-match">${s}/${max} 일치</span>`:''}</div>
      <h4>${esc(c.company)}</h4><p class="es-prod">${esc(c.industry)} · ${esc(c.product)}</p><p class="es-prod es-outcome-kind"><b>성과 유형:</b> ${esc(c.outcomeKind)}</p><p class="es-prod es-source-date">발행일: ${esc(c.date)}</p><p class="es-prod es-checked-date">확인일: ${esc(c.checkedAt)}</p><p class="es-res">${esc(c.fact)}</p>
      <div class="es-card-ft"><span class="es-src${c.sourceStatus?'':' off'}">성과 발생일: ${esc(c.achievementDate)}</span><button type="button" data-case="${i}">과정·AI 적용 보기 →</button></div></article>`}).join(''):`<p class="es-empty">조건에 맞는 사례가 아직 없습니다. ${st.type&&!D.cases.some(c=>c.type===st.type&&c.selectionStatus==='verified')?'이 유형은 공개 사례를 재선별 중입니다. ':''}<button type="button" onclick="document.getElementById('esReset').click()">조건 초기화</button></p>`;
  }

  function open(i){
    const c=D.cases[i];if(!c||c.selectionStatus!=='verified')return;const t=T[c.type],dlg=document.getElementById('esDlg');
    dlg.style.setProperty('--c',t.color);
    dlg.innerHTML=`<div class="es-dh"><div><span class="es-chip">${esc(c.type)}</span> <span class="es-cty">${esc(c.country)}</span><h3 id="esDlgT">${esc(c.company)} <small>${esc(c.product)}</small></h3></div><button type="button" class="es-x" data-close aria-label="닫기">×</button></div>
      <div class="es-db">
      <section class="es-fact"><h4><span>A</span>원문으로 확인한 사실</h4>
        <dl class="es-prof"><div><dt>기업 프로필</dt><dd>${esc(c.profile||c.industry+' 기업')}</dd></div><div><dt>업종 · 대표 제품·서비스</dt><dd>${esc(c.industry)} · ${esc(c.product)}<p class="small es-product-note">개별 계약 품목은 성과 원문을 확인하세요. 대표 제품과 다를 수 있습니다.</p></dd></div><div><dt>성과 발생일</dt><dd>${esc(c.achievementDate)}</dd></div><div><dt>진출 목표</dt><dd>${esc(c.goal||'원문에 별도 기재 없음')}</dd></div><div><dt>공식 홈페이지</dt><dd>${c.website?`<a href="${esc(c.website)}" target="_blank" rel="noopener">${esc(c.website.replace(/^https?:\/\//,''))} ↗</a> · ${esc(c.websiteStatus||'확인 상태 미기재')}`:esc(c.websiteStatus||'미확인')}</dd></div></dl>
        ${c.steps.length?`<b class="es-lbl">실제 진출 과정</b><ol class="es-tl">${c.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}
        <div class="es-out"><b>공개 성과${c.outcomeKind?` · ${esc(c.outcomeKind)}`:""}</b>${esc(c.fact)}</div>${c.successFactors?`<p><b>성공 요인(분석)</b> ${esc(c.successFactors)}</p>`:""}
        <p class="es-cite">발표 원문: <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">원문 보기 ↗</a> · 발행일 정보: ${esc(c.date)}${c.checkedAt?` · 확인일 ${esc(c.checkedAt)}`:''} · ${esc(c.sourceStatus||'원문 확인 중')}</p>${c.reviewStatus?`<p class="es-cite">검증 상태: ${esc(c.reviewStatus)}</p>`:''}${(c.sourceLinks||[]).filter((s,i,all)=>s.url!==c.url&&s.url!==c.website&&s.url!==c.research?.url&&all.findIndex(a=>a.url===s.url)===i).map(s=>`<p class="es-cite"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a></p>`).join('')}${c.research?`<p class="es-cite"><b>관련 연구 (성과 직접 근거 아님)</b><br><a href="${esc(c.research.url)}" target="_blank" rel="noopener noreferrer">${esc(c.research.title)} (${esc(c.research.year)}) ↗</a><br>${esc(c.research.authors)} · ${esc(c.research.scope)}</p>`:''}</section>
      <section class="es-apply"><h4><span>B</span>지금 같은 길을 간다면: KeepSignal 적용안</h4><p class="es-note">사례 기업이 KeepSignal을 쓴 것이 아니라, 같은 목표를 지금 추진할 때의 작업 분담 제안입니다.</p>
        <ol class="es-agents">${c.plan.map(a=>`<li><a href="agents/#agent-${a.id}"><i>${a.no}</i><b>${esc(a.name)}</b></a><span>${esc(a.task)}</span><small>산출물: ${esc(a.output)}</small></li>`).join('')}</ol>
        <div class="es-cols2"><div class="es-dec"><b>대표·수출책임자 결정</b><ul>${c.decide.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="es-deliv"><b>받게 되는 산출물</b><ul><li>${esc(c.output)}</li><li>GTM 전략서 · 90일 로드맵</li><li>검증된 잠재 고객·파트너 목록</li><li>수행 기록 · 증빙 패키지</li></ul></div></div>
        <b class="es-lbl">90일 실행 로드맵</b><ol class="es-90">${t.plan.map((x,j)=>`<li><em>${['0–30일','31–60일','61–90일'][j]}</em>${esc(x)}</li>`).join('')}</ol></section></div>
      <div class="es-df"><button type="button" class="btn" data-filter-type="${esc(c.type)}" data-close>같은 유형 사례 더 보기</button><a class="btn primary" href="#myprofile" data-close>우리 회사로 무료 진단 →</a></div>`;
    dlg.showModal();dlg.scrollTop=0;
  }
})();
