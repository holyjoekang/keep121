import {paint} from './ink.js';
import {gallery} from './cases.js';

const $ = selector => document.querySelector(selector);
const pad = n => String(n).padStart(2,'0');
const decks = [[0,2,5,6,9],[1,3,4,7,8]];
const cues = {
  '장면':['이야기꾼','멈춰 있는 잉크에서 한 편의 이야기를 발견했어요. 그다음 장면에는 누가 등장할까요?'],
  '색감':['빛 수집가','색이 만나는 자리에 눈길이 갔군요. 오늘 하루에 한 가지 색을 칠한다면 어떤 색일까요?'],
  '모양':['윤곽 탐정','잉크의 테두리에서 익숙한 모양을 찾아냈어요. 그림을 뒤집어도 같은 모습일까요?'],
  '질감':['감각 탐험가','번지고 뭉친 자리에 시선이 머물렀어요. 그 부분을 손끝으로 만진다면 어떤 느낌일까요?'],
  '여백':['틈새 여행자','잉크 사이의 빈 곳을 발견했어요. 그 틈으로 살짝 들여다보면 무엇이 보일까요?']
};
const moods = {
  '편안해요':['잔잔한 호수','편안함','오늘 잠깐이라도 어깨에 힘이 풀린 순간이 있었나요? 그때의 소리를 떠올려 보세요.'],
  '설레요':['톡톡 튀는 별빛','설렘','작은 기대가 반짝이는 날이에요. 내일이 기다려지는 이유 하나를 달력에 적어 볼까요?'],
  '궁금해요':['문틈으로 든 햇살','호기심','한 번 더 들여다보고 싶은 마음이네요. 오늘 궁금했던 것 하나를 골라 5분만 파고들어 보세요.'],
  '쓸쓸해요':['달빛 아래 벤치','쓸쓸함','누군가와 나누고 싶은 장면이 있었나요? 벤치 옆자리에 초대하고 싶은 사람을 떠올려 보세요.'],
  '긴장돼요':['비 오기 전 하늘','긴장감','조금 긴장됐다고 골랐어요. 잠깐 화면에서 눈을 떼고 주변에서 가장 편한 색을 찾아볼까요?'],
  '잘 모르겠어요':['안개 낀 정원','아직 모를 느낌','지금 마음에 꼭 이름을 붙일 필요는 없어요. 가장 오래 보고 싶었던 한 장만 떠올려도 좋아요.']
};

function sprite(color='#9e8aff',face=0) {
  const mouth=['M41 60q9 13 19 0Z','M42 62q9 7 17 0','M46 60q5-5 10 0q0 8-5 8t-5-8Z'];
  return `<svg aria-hidden="true" viewBox="0 0 100 96" class="sprite">
    <g fill="${color}" stroke="#232243" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M26 76q-8 10 4 11l9-1m34-9q9 11-3 11l-10-2"/>
    <path d="M15 48Q18 33 35 23Q47 16 51 5Q54 0 63 14Q71 23 69 31Q85 35 86 52Q99 47 96 56Q94 64 85 65Q82 83 51 83Q20 84 15 66Q4 68 3 56Q3 51 15 56Z"/>
    <path d="M30 34q3-4 9-6" stroke="white" stroke-width="5"/>
    <path d="M34 48v6m31-6v6" stroke-width="5"/><path d="${mouth[face]}" fill="#232243"/>
    <path stroke="#ff949f" d="M24 59h5m42 0h5" stroke-width="5"/></g></svg>`;
}
function examples(id) {
  return gallery[id].views.map(([name,title,story],i)=>`
    <article><div>${sprite(['#a796ff','#ffc86c','#82dfc9'][i],i)}<b>${name}</b></div>
    <h3>${title}</h3><p>${story}</p></article>`).join('');
}

// Ties remain visible. A blank cue contributes no evidence.
function winners(rounds,key) {
  const counts=new Map();
  for (const row of rounds) {
    if(row[key]) counts.set(row[key],(counts.get(row[key])||0)+1);
  }
  const max=Math.max(...counts.values());
  return [...counts.keys()].filter(k=>counts.get(k)===max);
}
function reading(rows) {
  const feelings=winners(rows,'mood');
  const focus=winners(rows,'cue');
  const one=feelings.length===1;
  const name=one ? moods[feelings[0]][0] : '다채로운 오로라';
  const labels=feelings.map(f=>moods[f][1]).join(' · ');
  const count=rows.filter(r=>r.mood===feelings[0]).length;
  const description=one ? `다섯 장 중 ${count}장에서 ‘${feelings[0]}’를 골랐어요.` :
    `${labels}. 가장 자주 고른 느낌이 여러 가지예요. 한 가지로 정하지 않고 함께 담았어요.`;
  const task=one ? moods[feelings[0]][2] : '첫 장과 마지막 장을 비교해 볼까요? 지금 나에게 더 가까운 느낌은 어느 쪽인가요?';
  let title='자유로운 관찰자', question='어떤 단서도 고르지 않았어요. 지금 가장 기억에 남는 색이나 모양이 있나요?';
  if(focus.length===1) [title,question]=cues[focus[0]];
  if(focus.length>1) {
    title='만화경 탐험가';
    question=`${focus.join(' · ')}에 골고루 눈길이 갔어요. 다시 본다면 어디부터 살펴보고 싶나요?`;
  }
  return {name,description,task,title,question,focus,feelings};
}

export function setupGame({render,esc,markDirty}) {
  let page=2, deck=0, rows=[];
  paint($('.front canvas'),0);
  $('#mascot').innerHTML=sprite();
  function showCases(offset) {
    page=(page+offset+gallery.length)%gallery.length;
    $('#page').textContent=pad(page+1)+' / 10';
    $('#gallery').innerHTML=`<canvas role="img" aria-label="${gallery[page].alt}"></canvas>${examples(page)}`;
    paint($('#gallery canvas'),page);
  }
  showCases(0);
  $('#back-case').onclick=()=>showCases(-1);
  $('#next-case').onclick=()=>showCases(1);
  $('#play').onclick=()=>begin(0);
  function begin(index) {
    if(location.hash==='#cases')history.replaceState(null,'',location.pathname+location.search);
    markDirty();
    deck=index;
    rows=decks[deck].map(id=>({id,mode:'pick',choice:null,text:'',mood:'',cue:'',angle:0}));
    round(0);
  }
  function impression(row) {
    if(row.mode==='write') return row.text.trim();
    if(row.choice===null) return '';
    return gallery[row.id].views[row.choice]?.[1] || '아직 안 보여요';
  }
  const exit='<button class="quiet" id="clear">기록 지우고 나가기</button>';
  function round(i) {
    const r=rows[i], card=gallery[r.id];
    const selectedCue=r.cue;
    const modeCues={pick:r.mode==='pick'?selectedCue:card.views[r.choice]?.[3]||'',write:r.mode==='write'?selectedCue:''};
    const fields=(key,options)=>options.map(label=>
      `<button data-${key}="${label}" aria-pressed="${r[key]===label}">${label}</button>`).join('');
    render(`<section class="game">
      <div class="row round-head"><strong>ROUND &nbsp; ${pad(i+1)} / 05</strong>
        <div class="track" aria-hidden="true">${rows.map((_,j)=>`<i class="${j<i?'done':j===i?'now':''}"></i>`).join('')}</div>${exit}</div>
      <div class="board">
        <div class="picture">
          <div class="plate"><canvas role="img" aria-label="${card.alt}"></canvas></div>
          <button class="quiet" id="rotate">↻ 90° 회전</button>
        </div>
        <div class="moves">
          <h1>무엇이 보이나요?</h1>
          <div class="switch"><button data-mode="pick">객관식 · 고르기</button><button data-mode="write">주관식 · 직접 쓰기</button></div>
          <div id="pick" class="picks">${[...card.views.map(v=>v[1]),'아직 안 보여요'].map((label,j)=>
            `<button data-choice="${j}" aria-pressed="${r.choice===j}"><span>${'ABCD'[j]}</span>${label}</button>`).join('')}</div>
          <div id="write" hidden><textarea aria-label="떠오른 장면" maxlength="160" autocomplete="off" spellcheck="false" placeholder="어떤 장면이 떠오르나요?"></textarea>
            <p class="fine">160자까지 · 개인정보는 빼 주세요. 글은 이 탭에만 남아요.</p></div>
          <h2>무엇에 눈길이 갔나요? <small>선택 사항</small></h2>
          <div class="chips cue">${fields('cue',Object.keys(cues))}</div>
          <p class="fine" id="hint"></p>
          <h2>지금 내 기분은?</h2>
          <div class="chips feelings">${fields('mood',Object.keys(moods))}</div>
          <div class="row advance"><button id="previous" ${i?'':'hidden'}>← 이전</button>
            <button id="forward" class="play">${i===4?'마음 카드 열기':'다음 카드'} →</button></div>
          <p role="status" class="fine" id="guide"></p>
        </div>
      </div>
      <details class="peek"><summary>다른 사람들은 뭘 봤을까요? <small>가상 사례 3개</small></summary>
        <div class="views">${examples(r.id)}</div></details>
    </section>`);
    const canvas=$('.picture canvas');
    paint(canvas,r.id);
    function rotate(by) {
      r.angle=(r.angle+by)%360;
      canvas.style.transform='rotate('+r.angle+'deg)';
    }
    rotate(0);
    $('#rotate').onclick=()=>rotate(90);
    const area=$('#write textarea');
    area.value=r.text;
    area.oninput=()=>{r.text=area.value;sync()};
    function sync() {
      const writing=r.mode==='write';
      $('#pick').hidden=writing;
      $('#write').hidden=!writing;
      for(const key of ['mode','choice','cue','mood']) {
        document.querySelectorAll('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(r[key])===b.dataset[key]));
      }
      const match=writing ? null : card.views[r.choice];
      $('#hint').textContent=match ? `${match[0]} 씨도 같은 장면을 봤어요! 추천 단서 ‘${match[3]}’는 바꾸거나 해제할 수 있어요.` :
        '직접 고른 단서로 나만의 별명이 생겨요.';
      $('#forward').disabled=!impression(r)||!r.mood;
      $('#guide').textContent=!impression(r)?(writing?'떠오른 장면을 한 줄 적어 주세요.':'보이는 장면을 하나 골라 주세요.'):
        !r.mood?'지금 느낌을 하나 골라 주세요.':'';
    }
    document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
      if(r.mode===b.dataset.mode)return;
      modeCues[r.mode]=r.cue;
      r.mode=b.dataset.mode;
      r.cue=modeCues[r.mode];
      sync();
      if(r.mode==='write')area.focus();
    });
    document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
      r.choice=Number(b.dataset.choice);
      r.cue=card.views[r.choice]?.[3]||'';
      sync();
    });
    for(const key of ['cue','mood']) {
      document.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>{
        r[key]=key==='cue'&&r[key]===b.dataset[key]?'':b.dataset[key];
        sync();
      });
    }
    $('#previous').onclick=()=>round(i-1);
    $('#forward').onclick=()=>i===4?finish():round(i+1);
    sync();
  }

  function finish() {
    const result=reading(rows);
    const hero=rows.find(r=>result.feelings.includes(r.mood) && result.focus.includes(r.cue)) ||
      rows.find(r=>result.feelings.includes(r.mood));
    const highlight=hero.mode==='pick' && gallery[hero.id].views[hero.choice];
    render(`<section class="game reward">
      <div class="row round-head"><strong>✦ &nbsp; 5장 모두 모았어요!</strong>${exit}</div>
      <div class="board">
        <div class="trophy"><div class="badge">✦ 오늘의 마음 카드 ✦</div>
          <canvas role="img" aria-label="${gallery[hero.id].alt}"></canvas>
          <h1>${result.name}</h1><b>${result.title}</b></div>
        <div class="reading">
          <h2>오늘 내 마음은?</h2><p>${result.description}</p>
          <p class="moment">그림 ${pad(hero.id+1)} · ${hero.mood}<br><strong>“${esc(impression(hero))}”</strong></p>
          ${highlight?`<p><b>같은 장면을 본 ${highlight[0]} 씨</b> · 가상 사례<br>“${highlight[2]}”</p>`:''}
          <h2>나의 시선 · ${result.title}</h2><p>${result.question}</p>
          <h2>오늘의 작은 미션</h2><p>${result.task}</p>
          <p class="fine">직접 고른 느낌과 단서를 모은 놀이 결과예요. 글의 의미를 분석하거나 심리 상태를 진단하지 않아요.</p>
          <div class="row advance"><button id="review">답변 돌아보기 ↓</button><button class="play" id="again">다른 5장으로 한 판 더 →</button></div>
        </div>
      </div>
      <div class="record" tabindex="-1"><h2>내가 모은 다섯 장</h2>
        ${rows.map((r,i)=>`<article><canvas aria-hidden="true"></canvas>
          <div><b>${i+1}번째 · ${r.mood}${r.cue?' · '+r.cue:''}</b>
            <p>${esc(impression(r))}</p></div><button data-return="${i}" aria-label="${i+1}번째 답변 수정">수정</button></article>`).join('')}
      </div></section>`);
    function draw(canvas,row) {
      paint(canvas,row.id);
      canvas.style.transform='rotate('+row.angle+'deg)';
    }
    draw($('.trophy canvas'),hero);
    document.querySelectorAll('.record canvas').forEach((c,i)=>draw(c,rows[i]));
    $('#review').onclick=()=>{$('.record').focus();$('.record').scrollIntoView()};
    document.querySelectorAll('[data-return]').forEach(b=>b.onclick=()=>round(Number(b.dataset.return)));
    $('#again').onclick=()=>{
      if(confirm('이번 판 기록을 지우고 다른 다섯 장으로 시작할까요?'))begin(1-deck);
    };
  }
  return ()=>{rows=[]};
}
