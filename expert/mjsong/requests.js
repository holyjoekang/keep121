const form=document.querySelector('#improvementForm');
if(form){
 const copy=form.querySelector('#copyImprovement'),preview=form.querySelector('.request-preview'),output=form.querySelector('#improvementPreview'),feedback=form.querySelector('#request-feedback');
 const site=form.querySelector('[name="대상_홈페이지"]').value;
 // Legacy storage namespace is intentional: retain saved records after the route migration.
 const key='keephome:request-notes:v2:'+site.replace('/expert/','/keephome/');
 const id=document.createElement('input');
 id.type='hidden';id.name='요청_ID';id.value='KH-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36));form.append(id);
 const methods=document.createElement('div');methods.className='request-extra';
 methods.innerHTML='<h4>01. 어떤 방식으로 개선할까요?</h4><div class="request-form-row"><label>요청자 구분<select name="요청자_구분"><option>홈페이지 소유자·운영자</option><option>방문자·동료의 제안</option></select></label><label>요청 방법<select name="요청_방식"><option>자유롭게 글로 요청</option><option>항목 선택</option><option>음성 입력</option><option>이미지·화면 캡처 참고</option><option>참고 URL·벤치마킹</option><option>자료·텍스트 파일</option><option>전문가 상담</option></select></label></div><label>희망 처리 방식<select name="처리_방식"><option>검토 후 결정 (기존 이메일 접수)</option><option>Self · 직접 편집 기능 (향후 지원)</option><option>AI · 자료 정리·수정 보조 (향후 지원)</option><option>Expert · 전문가의 콘텐츠·디자인 개선 상담</option><option>방문자 의견만 전달</option></select></label><p class="request-extra-note">현재는 요청과 희망 방식의 이메일 접수 단계입니다. 제작·개선 비용과 지원 범위는 요청 내용을 검토한 뒤 안내합니다. 실사이트 직접 편집·AI 자동 반영·온라인 결제는 준비 중입니다. <a href="../templates.html#studio">무료 편집 체험 ↗</a></p>';
 form.querySelector('.request-form-heading').after(methods);
 const tools=document.createElement('div');tools.className='request-extra';
 tools.innerHTML='<h4>02. 말하거나, 자료를 참고하거나</h4><label>참고 URL<input name="참고_URL" type="url" maxlength="500" placeholder="https://…"></label><label>개인 취향·방향 (선택)<textarea name="개인_선호" rows="2" maxlength="1000" placeholder="예: 학술적인 신뢰감, 차분한 색감, 동료 교수와 학생이 쉽게 찾는 구성"></textarea></label><div class="request-source-actions"><button type="button" class="request-copy" id="dictateRequest" hidden>음성으로 입력</button><button type="button" class="request-copy" id="importRequest">텍스트 자료 불러오기</button><input type="file" id="requestFile" accept=".txt,.md,.csv,text/plain,text/markdown,text/csv" hidden aria-label="텍스트 자료 선택"></div><p class="request-extra-note">음성은 지원 브라우저에서만 이용할 수 있습니다. 휴대폰 키보드의 음성 입력도 가능합니다. 텍스트 파일은 이 화면의 상세 요청으로 불러옵니다. 사진·PDF 등은 공개 가능한 참고 링크를 적거나 담당자와 별도로 전달하세요. 자료 원본이 자동 업로드되지는 않습니다.</p>';
 const detail=form.querySelector('[name="상세_요청"]');detail.closest('label').after(tools);
 const personal=document.createElement('div');personal.className='request-extra';
 personal.innerHTML='<h4>03. 나만의 개선 기록 (선택)</h4><label class="request-consent"><input type="checkbox" name="개인화_활용_희망" value="희망"><span>이번 요청의 취향·수정 이력을 향후 내 홈페이지 개인화에 활용하는 기능을 희망합니다. (향후 별도 동의·설정 필요)</span></label><p class="request-extra-note">아래 버튼으로 요청 내용을 이 브라우저에 별도 저장하거나 JSON 파일로 내보낼 수 있습니다. 로그인 기반 개인 DB 및 AI 학습은 아직 연결되지 않았습니다. 이름·이메일 필드는 저장하지 않지만, 요청 내용에 개인정보를 직접 넣지 마세요. 공용 기기에서는 저장하지 마세요.</p><div class="request-source-actions"><button type="button" class="request-copy" id="savePersonalRequest">이 브라우저에 기록 저장</button><button type="button" class="request-copy" id="exportPersonalRequests">기록 JSON 내보내기</button><button type="button" class="request-copy" id="clearPersonalRequests">저장 기록 삭제</button></div><p id="personalCount" class="request-extra-note" role="status"></p>';
 tools.after(personal);
 const $=id=>document.getElementById(id);
 const field=name=>form.elements.namedItem(name);
 function record(){
  const data=new FormData(form);
  const val=k=>String(data.get(k)||'').trim();
  return {schemaVersion:2,requestId:id.value,site,screen:val('수정할_화면'),title:val('요청_제목'),role:val('요청자_구분'),method:val('요청_방식'),service:val('처리_방식'),categories:[...form.querySelectorAll('.request-categories input:checked')].map(x=>x.value),detail:val('상세_요청'),reference:val('참고_URL'),preferences:val('개인_선호'),personalizationInterest:data.has('개인화_활용_희망')};
 }
 function brief(){
  const r=record();
  return ['홈페이지 디자인 및 개선 요청','요청 ID: '+r.requestId,'대상: '+r.site,'화면: '+r.screen,'제목: '+(r.title||'(미입력)'),'요청자: '+r.role,'요청 방법: '+r.method,'희망 처리: '+r.service,'','선택 항목:',r.categories.length?r.categories.map(v=>'• '+v).join('\n'):'(선택 없음)','', '상세 요청: '+(r.detail||'(미입력)'),'참고 URL: '+(r.reference||'(없음)'),'개인 선호: '+(r.preferences||'(없음)'),'개인화 기능 희망: '+(r.personalizationInterest?'예':'미선택'),'','주의: 이 내용은 수정안 검토용입니다. 공개 전에 소유자 확인을 받고 개인정보·출처를 확인해 주세요.'].join('\n');
 }
 function update(){
  form.querySelectorAll('.request-dropdown').forEach(d=>{
   const n=d.querySelectorAll('input:checked').length;
   d.dataset.selected=String(n>0);const label=d.querySelector('.request-selection-count');label.removeAttribute('aria-hidden');label.textContent=n?n+'개 선택':'선택';
  });
  output.textContent=brief();
 }
 function setMethod(value){field('요청_방식').value=value;update();}
 function appendText(text){const next=[detail.value,text].filter(Boolean).join('\n');detail.value=next.slice(0,detail.maxLength>0?detail.maxLength:5000);update();if(next.length>detail.value.length)feedback.textContent='상세 요청 글자 수 제한으로 일부가 잘렸습니다. 내용을 확인해 주세요.';}
 $('importRequest').addEventListener('click',()=>$('requestFile').click());
 $('requestFile').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  if(file.size>500000||!(/\.(txt|md|csv)$/i.test(file.name))){feedback.textContent='500KB 이하 TXT, MD, CSV 파일을 선택해 주세요.';e.target.value='';return;}
  try{appendText(await file.text());setMethod('자료·텍스트 파일');}catch{feedback.textContent='파일을 읽지 못했습니다. 내용을 직접 붙여넣어 주세요.';}e.target.value='';
 });
 const Speech=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
 if(Speech){
  const btn=$('dictateRequest');btn.hidden=false;let listening=false,recognition;
  btn.addEventListener('click',()=>{
   if(listening){recognition?.stop();return;}
   if(!confirm('음성을 텍스트로 변환하기 위해 브라우저의 음성인식 서비스로 음성이 전달될 수 있습니다. 시작할까요?'))return;
   try{
    recognition=new Speech();recognition.lang='ko-KR';recognition.continuous=false;recognition.interimResults=false;
    recognition.onstart=()=>{listening=true;btn.textContent='음성 입력 중지';feedback.textContent='말씀해 주세요.';};
    recognition.onresult=e=>{appendText([...e.results].map(r=>r[0].transcript).join(' '));setMethod('음성 입력');};
    recognition.onerror=()=>{feedback.textContent='음성 인식을 사용할 수 없습니다. 키보드 음성 입력 또는 직접 입력을 이용해 주세요.';};
    recognition.onend=()=>{listening=false;btn.textContent='음성으로 입력';};
    recognition.start();
   }catch{feedback.textContent='이 브라우저에서 음성 인식을 시작할 수 없습니다.';}
  });
 }
 function read(){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch{return [];}}
 function count(message=''){ $('personalCount').textContent=(message?message+' · ':'')+'이 사이트의 브라우저 저장 기록 '+read().length+'건';}
 $('savePersonalRequest').addEventListener('click',()=>{
  const r=record();if(!r.title&&!r.detail&&!r.preferences&&!r.categories.length){count('저장할 요청 내용을 입력해 주세요');return;}
  if(!confirm('현재 기기에 이 사이트의 개선 기록을 저장할까요? 공용 기기에서는 취소하세요.'))return;
  try{const history=read().filter(x=>x.requestId!==r.requestId);history.push({...r,savedAt:new Date().toISOString()});localStorage.setItem(key,JSON.stringify(history.slice(-100)));count('현재 요청을 저장했습니다');}catch{count('저장할 수 없습니다. JSON으로 내보내기를 이용하세요');}
 });
 $('exportPersonalRequests').addEventListener('click',()=>{
  const history=read();const r=record();const entries=history.filter(x=>x.requestId!==r.requestId);
  if(r.title||r.detail||r.preferences||r.categories.length)entries.push({...r,exportedAt:new Date().toISOString()});
  if(!entries.length){count('내보낼 기록이 없습니다');return;}
  const blob=new Blob([JSON.stringify({schemaVersion:2,site,entries},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='expert-improvement-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);count('JSON 다운로드를 요청했습니다');
 });
 $('clearPersonalRequests').addEventListener('click',()=>{if(!confirm('이 브라우저에 저장한 이 사이트의 기록만 모두 삭제할까요?'))return;try{localStorage.removeItem(key);count('브라우저 기록을 삭제했습니다');}catch{count('기록을 삭제할 수 없습니다');}});
 copy.hidden=false;copy.textContent='AI 검토용 요청 복사';preview.hidden=false;
 form.addEventListener('input',update);form.addEventListener('change',update);
 copy.addEventListener('click',async()=>{update();try{await navigator.clipboard.writeText(brief());feedback.textContent='AI 검토용 내용이 복사되었습니다. 붙여넣기 전 개인정보를 확인하세요. 이메일 접수는 보내기 버튼을 이용하세요.';}catch{preview.open=true;feedback.textContent='아래 미리보기 내용을 직접 선택해 복사해 주세요.';}});
 count();update();
}