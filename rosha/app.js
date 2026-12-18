import {paint} from './ink.js';
import {setupGame} from './game.js?v=1';
const endpoint='https://vdzcaatkqszqmrlcowwl.supabase.co/functions/v1/rosha';
const $=s=>document.querySelector(s), main=$('#main');
const menu=$('.menu-toggle');
function closeMenu(){menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
});
document.addEventListener('click',e=>{
  if(!menu.contains(e.target))closeMenu();
  const id=e.target.closest('a')?.getAttribute('href');
  if(['#about','#privacy'].includes(id)){
    e.preventDefault();stopVoice();$(id).open=true;$(id+' summary').focus();$(id).scrollIntoView();
  }
});
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const num=n=>String(n).padStart(2,'0');
const cards=Array.from({length:10},()=>({first:'',detail:'',angle:0,point:null}));
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
let step=0,editing=false,voice=null,seconds=0,running=false,dirty=false,request=null;
const key=()=>step<10?'first':'detail';
const current=()=>cards[step%10];
const clearGame=setupGame({render,esc,markDirty:()=>{dirty=true}});
$('#start').onclick=()=>{dirty=true;showCard()};
function clock(){return num(Math.floor(seconds/60))+':'+num(seconds%60)}
setInterval(()=>{if(running && !document.hidden && $('time')){seconds++;$('time').textContent=clock()}},1000);
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
window.addEventListener('pagehide',()=>{stopVoice();request?.abort();if(dirty){clearData();main.replaceChildren()}});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
function clearData(){
  clearGame();
  dirty=running=editing=false;
  for(const c of cards){c.first=c.detail='';c.point=null}
}
function reset(){
  stopVoice();
  if(!confirm('이 탭의 답변과 결과를 모두 지울까요? 직접 저장한 파일과 이미 전송한 내용은 지워지지 않습니다.'))return;
  request?.abort();clearData();main.replaceChildren();location.reload();
}
function render(html){
  stopVoice();request?.abort();request=null;running=false;
  main.innerHTML=html;
  const title=$('h1');title.tabIndex=-1;title.focus({preventScroll:true});window.scrollTo(0,0);
  $('#clear').onclick=reset;
}
const erase='<button class="quiet" id="clear">기록 지우기</button>';
function pause(){
  render(`<section class="narrow"><h1>잠시 쉬어 가세요.</h1><p>현재 ${step<10?'첫인상':'다시 보기'} ${step%10+1}번째 그림 · ${clock()}</p>
    <p>이 탭에서만 이어갈 수 있어요. 새로고침하거나 창을 닫으면 기록을 잃게 됩니다.</p>
    <div class="row controls"><button id="resume" class="primary">이어서 기록하기</button>${erase}</div></section>`);
  $('#resume').onclick=showCard;
}
function stopVoice(){
  const active=voice;voice=null;
  if(active){active.abort();if($('#mic'))endVoice('음성 입력을 멈췄습니다. 변환된 글을 확인하세요.')}
}
function endVoice(msg){
  voice=null;$('#mic').setAttribute('aria-pressed','false');$('#mic span').textContent='말로 입력';
  $('#answer').readOnly=false;$('#live').textContent=msg;
  for(const b of document.querySelectorAll('#next,#prev'))b.disabled=false;
}
function dictate(){
  if(voice){voice.stop();return}
  if(!confirm('한국어 음성 인식을 시작할까요? 브라우저 제공업체가 음성을 서버로 보낼 수 있습니다. 원치 않으면 취소하고 글로 입력하세요.'))return;
  try{
    const sr=voice=new Speech(), area=$('#answer'), prefix=area.value.trim();
    sr.lang='ko-KR';sr.continuous=true;sr.interimResults=true;
    area.readOnly=true;
    for(const b of document.querySelectorAll('#next,#prev'))b.disabled=true;
    $('#mic').setAttribute('aria-pressed','true');$('#mic span').textContent='입력 마치기';
    $('#live').textContent='듣고 있어요. 마치면 입력 마치기를 눌러 주세요.';
    sr.onresult=e=>{
      if(sr!==voice)return;
      const transcript=[prefix,...Array.from(e.results,r=>r[0].transcript.trim())].filter(Boolean).join(' ');
      area.value=transcript.slice(0,2000);
      area.dispatchEvent(new Event('input'));area.scrollTop=area.scrollHeight;
      if(transcript.length>=2000){stopVoice();$('#live').textContent='2,000자까지 기록했습니다. 내용을 확인해 주세요.'}
    };
    sr.onerror=()=>{if(sr===voice)endVoice('음성을 인식하지 못했어요. 마이크 권한을 확인하거나 직접 입력하세요.')};
    sr.onend=()=>{if(sr===voice)endVoice('입력이 끝났습니다. 변환된 글을 확인하고 수정하세요.')};
    sr.start();
  }catch{endVoice('마이크를 사용할 수 없습니다. 직접 입력해 주세요.')}
}
function showCard(){
  const card=current(), detail=step>=10, index=step%10;
  render(`<div class="session">
    <div class="row"><div class="kicker">${detail?'2단계 · 다시 보기':'1단계 · 첫인상'} &nbsp; ${num(index+1)} / 10</div>
    <time>${clock()}</time><div><button class="quiet" id="pause">잠시 쉬기</button>${erase}</div></div>
    <progress value="${step+1}" max="20" aria-label="전체 진행"></progress></div>
    <section class="work"><div>
    <figure class="art"><canvas role="img" aria-label="${index+1}번째 창작 잉크 그림"></canvas><span class="pin" hidden></span></figure>
    <div class="row controls"><button id="turn" class="quiet">↻ 90° 회전</button>
    ${detail?'<button class="quiet" id="unpin">위치 지우기</button>':''}<span id="angle" class="small"></span></div></div>
    <div><h1>${detail?'어디가 그렇게 보였나요?':'무엇이 떠오르나요?'}</h1>
    ${detail?`<blockquote>첫인상 · ${esc(card.first)}</blockquote>
    <p class="hint">어느 부분이 왜 그렇게 보였는지, 어떤 느낌이 들었는지 들려주세요. 그림을 눌러 위치를 표시해도 좋아요.</p>`:
    '<p class="hint">한 가지 이상 떠오른다면 모두 이야기해 주세요. 잘 모르겠다는 답도 괜찮아요.</p>'}
    <button id="mic" aria-pressed="false" ${Speech?'':'hidden'}><svg width="20" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 1 0 14 0M12 17v5M8 22h8"/></svg><span>말로 입력</span></button>
    <textarea id="answer" aria-label="${detail?'추가 설명':'첫인상'}" maxlength="2000" autocomplete="off" spellcheck="false" placeholder="여기에 직접 적거나 음성으로 입력하세요."></textarea>
    <div class="row"><span id="live" role="status">${Speech?'말한 내용은 글로 바꾼 뒤 수정할 수 있어요.':'음성 인식이 지원되지 않아 글로만 입력할 수 있어요.'}</span><small id="count"></small></div>
    <div class="row controls"><button id="prev" ${step===0&&!editing?'hidden':''}>${editing?'수정 취소':'이전'}</button>
    <button id="next" class="primary">${editing?'수정 완료':step===19?'전체 응답 확인':step===9?'다시 보기 시작':'다음 그림'} →</button></div>
    <p class="small">이 탭을 닫으면 기록이 사라집니다. 개인정보는 적지 마세요.</p></div></section>`);
  running=true;
  const area=$('#answer'),canvas=$('canvas'),pin=$('.pin');
  area.value=card[key()];
  area.oninput=()=>{card[key()]=area.value;$('#count').textContent=area.value.length+'/2000'};
  area.oninput();
  paint(canvas,index);
  function transform(){
    canvas.style.transform='rotate('+card.angle+'deg)';
    $('#angle').textContent=card.angle+'°';
    pin.hidden=!detail||!card.point;
    if(!pin.hidden){pin.style.left=card.point[0]+'%';pin.style.top=card.point[1]+'%'}
    if(detail)$('#unpin').hidden=!card.point;
  }
  transform();
  $('#turn').onclick=()=>{
    card.angle=(card.angle+90)%360;
    if(card.point)card.point=[100-card.point[1],card.point[0]];
    transform();
  };
  if(detail){
    canvas.style.cursor='crosshair';
    canvas.onclick=e=>{
      const rect=canvas.getBoundingClientRect();
      card.point=[(e.clientX-rect.left)/rect.width*100,(e.clientY-rect.top)/rect.height*100].map(Math.round);transform();
    };
    $('#unpin').onclick=()=>{card.point=null;transform()};
  }
  $('#pause').onclick=pause;
  $('#mic').onclick=dictate;
  $('#prev').onclick=()=>{
    if(editing){Object.assign(card,editing);review();return}
    if(step>0){step--;showCard()}
  };
  $('#next').onclick=()=>{
    if(!area.value.trim()){area.focus();$('#live').textContent='떠오른 내용을 입력해 주세요.';return}
    if(editing||step===19){review();return}
    step++;showCard();
  };
}
function entries(edit){
  return '<div class="sheet">'+cards.map((c,i)=>`<article>
    <h3>그림 ${num(i+1)} · ${c.angle}°${c.point?' · 표시 위치 '+c.point[0]+'%, '+c.point[1]+'%':''}</h3>
    <p><b>첫인상</b> ${esc(c.first)}</p><p><b>다시 보기</b> ${esc(c.detail)}</p>
    ${edit?`<button data-edit="${i}">첫인상 수정</button> <button data-edit="${i+10}">설명 수정</button>`:''}</article>`).join('')+'</div>';
}
function review(){
  editing=false;
  render(`<section class="narrow"><div class="kicker">응답 확인 · 10장 · ${clock()}</div><h1>내가 남긴 스무 가지 답변</h1>
    <p>잘못 인식된 말이나 개인정보를 고쳐 주세요. 위치 표시와 회전 정보는 이 기기에서만 확인할 수 있어요.</p>
    <a href="#finish">결과 선택으로 이동 ↓</a>${entries(true)}
    <div id="finish"><h2>기기에서 바로 보기</h2>
    <p>전송 없이 내가 쓴 표현과 그림별 기록을 모아 봅니다.</p>
    <button id="local" class="primary">내 마음 노트 보기</button></div>
    <div class="panel"><h2>Astra와 함께 돌아보기 · 시범 운영</h2>
    <p>AI가 여러 그림에서 함께 살펴볼 표현을 짝지어 고릅니다. 주제별 질문과 함께 읽어 보세요.</p>
    <p id="status" role="status">연결 상태 확인 중…</p>
    <div id="pilot" hidden>
    <label>시범 참여 코드<input type="password" id="code" maxlength="128" autocomplete="off" placeholder="운영자가 제공한 코드"></label>
    <p class="small">그림 번호와 답변 글 20개가 자기성찰 노트를 만들기 위해 Supabase를 통해 OpenAI로 전송됩니다. 원음은 보내지 않습니다. OpenAI는 오용 감시용 기록을 최대 30일 보관할 수 있습니다. 동의하지 않아도 기기에서 노트를 볼 수 있습니다.</p>
    <label><input id="agree" type="checkbox"> 성인이며 위 답변의 외부 전송 및 AI 처리에 동의합니다.</label>
    <button id="send" class="primary" disabled>전체 응답 전송 · AI로 돌아보기</button></div>
    <button id="retry" hidden>연결 다시 확인</button></div>${erase}</section>`);
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{
    step=Number(b.dataset.edit);editing={...current()};showCard()
  });
  $('#local').onclick=()=>results();
  $('#retry').onclick=check;
  $('#agree').onchange=()=>{$('#send').disabled=!$('#agree').checked};
  $('#send').onclick=send;
  check();
}
function beginRequest(ms){
  const own=request=new AbortController();
  setTimeout(()=>own.abort(),ms);
  return own;
}
const options={credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'};
async function check(){
  const own=beginRequest(7000),status=$('#status');
  $('#retry').hidden=true;
  try{
    const res=await fetch(endpoint,{...options,signal:own.signal});
    if(!res.ok)throw Error();
    const {ready}=await res.json();
    if(own!==request)return;
    status.textContent=ready?'참여 코드가 있는 분만 이용할 수 있어요.':'AI 연결 준비 중입니다. 지금은 기기에서 노트를 확인하세요.';
    $('#pilot').hidden=!ready;$('#retry').hidden=!!ready;
  }catch{if(own===request){status.textContent='서버에 연결하지 못했습니다. 답변은 전송되지 않았습니다.';$('#retry').hidden=false}}
}
async function send(){
  const sendButton=$('#send'),status=$('#status'),code=$('#code').value.trim();
  if(!$('#agree').checked||sendButton.disabled)return;
  if(!/^[a-zA-Z0-9_-]{20,128}$/.test(code)){status.textContent='시범 참여 코드를 확인하세요.';return}
  const own=beginRequest(65000);
  sendButton.disabled=$('#agree').disabled=true;$('#code').value='';
  status.textContent='Astra가 표현을 고르고 있어요. 최대 1분 정도 걸립니다.';
  try{
    const response=await fetch(endpoint,{...options,method:'POST',signal:own.signal,
      headers:{'Content-Type':'application/json','x-rosha-code':code},
      body:JSON.stringify({consent:'rosha-v1',cards:cards.map(({first,detail})=>({first,detail}))})});
    if(own!==request)return;
    if(response.status===403){status.textContent='시범 참여 코드를 확인하세요.';return}
    if(!response.ok)throw Error();
    const {insights}=await response.json();
    if(own!==request)return;
    if(!Array.isArray(insights)||!insights.length||!insights.every(valid))throw Error();
    results(insights);
  }catch{if(own===request)status.textContent='AI 결과를 받지 못했어요. 답변은 전송됐을 수 있습니다. 기기에서 계속 보거나 다시 시도하세요.'}
  finally{if(own===request){$('#agree').checked=$('#agree').disabled=false;sendButton.disabled=true}}
}
const questions={
  '색과 빛':'색이나 밝기가 달랐다면 같은 장면이 떠올랐을까요?',
  '형태와 여백':'윤곽과 빈 곳 중 어느 쪽에 먼저 시선이 갔나요?',
  '거리와 위치':'그림 속 대상의 자리가 바뀌면 무엇이 달라질까요?',
  '움직임':'이 장면에서 잠시 뒤에는 어떤 일이 일어날까요?',
  '관계와 장면':'각각의 대상은 서로 어떤 관계로 느껴졌나요?',
  '떠오른 기억':'그 기억에서 지금도 선명하게 남은 부분은 무엇인가요?',
  '직접 표현한 느낌':'그림을 처음 봤을 때와 지금, 느낌이 어떻게 달라졌나요?',
  '달라진 첫인상':'두 번째로 보면서 무엇을 새로 발견했나요?',
  '다시 볼 부분':'다시 본다면 어떤 말을 한마디 더 붙이고 싶나요?'
};
function valid({theme,first,second,phrase,contrast}){
  const exact=(id,text)=>Number.isInteger(id)&&cards[id-1]&&typeof text==='string'&&text.trim()&&
    [cards[id-1].first,cards[id-1].detail].some(x=>x.includes(text));
  return Object.hasOwn(questions,theme)&&exact(first,phrase)&&(second===0||exact(second,contrast));
}
function localNote(){
  const words=new Map();
  cards.forEach((c,i)=>{
    for(const word of (c.first+' '+c.detail).match(/[가-힣a-zA-Z]{2,}/g)||[]){
      if(/^(같아요|같은|있어요|있습니다|보여요|입니다|그림|조금|느낌|느낌이|보입니다|그리고|것처럼|마치|그냥|모양이|있고|나는|왠지)$/.test(word))continue;
      if(!words.has(word))words.set(word,new Set());
      words.get(word).add(i+1);
    }
  });
  const repeated=[...words].filter(([,ids])=>ids.size>1).sort((a,b)=>b[1].size-a[1].size).slice(0,4);
  const chosen=cards.findIndex(c=>c.point);
  const i=chosen<0?0:chosen;
  return `<h2>${chosen<0?'처음 만난 그림':'직접 표시한 그림'} · ${num(i+1)}</h2>
  <p>“${esc(cards[i].first)}”</p><p>“${esc(cards[i].detail)}”</p>
  <div class="note">처음 떠오른 장면에 두 번째로 본 어떤 단서가 더해졌나요?</div>
  ${repeated.length?'<h2>여러 그림에서 쓴 말</h2>'+repeated.map(([w,ids])=>'<p>“'+esc(w)+'” · 그림 '+[...ids].join(', ')+'</p>').join('')+'<p>같은 말을 쓴 장면에서 느낌도 비슷했나요?</p>':''}`;
}
function results(insights){
  const summary=insights?insights.map(x=>`<h2>${esc(x.theme)}</h2>
    <p>그림 ${num(x.first)} · “${esc(x.phrase)}”</p>
    ${x.second?`<p>그림 ${num(x.second)} · “${esc(x.contrast)}”</p>`:''}
    <div class="note">${questions[x.theme]}</div>`).join(''):localNote();
  render(`<section class="narrow"><div class="kicker">${insights?'ASTRA · AI가 고른 표현':'기기에서 정리한 기록 · AI 분석 없음'}</div>
    <h1>나의 마음 노트</h1><p>그림 10장 · 응답 20개 · ${clock()}</p>
    <p>직접 남긴 표현과 돌아볼 질문입니다. 심리 상태나 성격을 판정하는 자료로 사용할 수 없습니다.</p>
    <div class="panel">${summary}</div>
    <div class="row controls"><button id="edit">응답 다시 보기</button><button class="primary" id="save">노트 저장 ↓</button>${erase}</div>
    <p class="small">저장한 텍스트 파일에는 전체 응답이 들어갑니다. 공용 기기에서는 저장에 유의하세요.</p>
    ${entries(false)}</section>`);
  $('#edit').onclick=review;
  $('#save').onclick=()=>{
    const copy=main.cloneNode(true);
    copy.querySelectorAll('button,.controls,.small').forEach(el=>el.remove());
    const text=[...copy.querySelectorAll('h1,h2,h3,p,.note,.kicker')].map(el=>el.textContent).join('\n');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='KeepRosha.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
}
