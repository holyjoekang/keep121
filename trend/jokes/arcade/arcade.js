'use strict';
const $=id=>document.getElementById(id), cv=$('screen'), c=cv.getContext('2d'), W=320,H=400;
const names=['1942 스타일','테트리스 스타일','갤러그 스타일','벽돌깨기','팩맨 스타일','스네이크','퐁','프로거 스타일','스페이스 인베이더 스타일','오목'];
const help=['방향키 이동 · ● 발사','← → 이동 · ↑ 회전 · ↓ 빠르게','← → 이동 · ● 발사','← → 이동 · ● 시작','방향키로 점을 먹고 유령 피하기','방향키로 먹이 먹기','↑ ↓ 라켓 이동','방향키로 차량을 피해 위로','← → 이동 · ● 발사','화면의 교차점을 눌러 두 사람이 번갈아 두세요'];
let mode=0,s={},running=false,paused=false,last=0,keys=new Set(),score=0;
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}, dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}, rand=n=>Math.floor(Math.random()*n), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function points(n){score+=n;$('score').textContent='점수 '+score}
function end(msg='게임 종료! 다시 도전하세요.'){running=false;$('status').textContent=msg}
const shapes=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];
function piece(){s.p=shapes[rand(7)].map(r=>r.slice());s.x=4;s.y=0;if(hit(s.p,s.x,s.y))end()}
function hit(p,x,y){return p.some((r,j)=>r.some((v,i)=>v&&(x+i<0||x+i>=10||y+j>=20||s.board[y+j]?.[x+i])))}
function drop(){if(!hit(s.p,s.x,s.y+1)){s.y++;return}s.p.forEach((r,j)=>r.forEach((v,i)=>{if(v)s.board[s.y+j][s.x+i]=1}));let b=s.board.filter(r=>!r.every(Boolean));points((20-b.length)*100);while(b.length<20)b.unshift(Array(10).fill(0));s.board=b;piece()}
const walls=(x,y)=>x===0||x===15||y===0||y===19||(y%4===0&&x>2&&x<13&&x!==7);
function init(){score=0;points(0);keys.clear();paused=false;running=true;last=performance.now();$('status').textContent='게임 시작!';$('pause').textContent='일시정지';s={x:160,y:350,t:0,bullets:[],enemies:[],cool:0};
if(mode===1){s.board=Array.from({length:20},()=>Array(10).fill(0));piece()}
if(mode===3||mode===6){Object.assign(s,{bx:160,by:250,vx:125,vy:-155,pad:130,ai:150});if(mode===3)s.bricks=Array.from({length:40},(_,i)=>({x:8+i%8*38,y:35+Math.floor(i/8)*20}))}
if(mode===4){s.x=1;s.y=1;s.ghost={x:14,y:18};s.food=[];for(let y=1;y<19;y++)for(let x=1;x<15;x++)if(!walls(x,y))s.food.push([x,y]);s.dx=0;s.dy=0}
if(mode===5){s.body=[[8,10],[7,10],[6,10]];s.dx=1;s.dy=0;food()}
if(mode===7){s.x=7;s.y=18;s.cars=Array.from({length:12},(_,i)=>({x:rand(320),y:45+Math.floor(i/2)*48,v:(i%2?1:-1)*(45+rand(45))}))}
if(mode===9){s.board=Array.from({length:15},()=>Array(15).fill(0));s.turn=1}
if(mode===2||mode===8)s.enemies=Array.from({length:24},(_,i)=>({x:35+i%8*35,y:45+Math.floor(i/8)*32}));draw()}
function food(){do{s.food=[rand(16),rand(20)]}while(s.body.some(p=>p[0]===s.food[0]&&p[1]===s.food[1]))}
function action(k){if(!running||paused)return;if(mode===1){if(k==='ArrowLeft'&&!hit(s.p,s.x-1,s.y))s.x--;if(k==='ArrowRight'&&!hit(s.p,s.x+1,s.y))s.x++;if(k==='ArrowDown')drop();if(k==='ArrowUp'){let p=s.p[0].map((_,i)=>s.p.map(r=>r[i]).reverse());if(!hit(p,s.x,s.y))s.p=p}if(k===' '){while(!hit(s.p,s.x,s.y+1))s.y++;drop()}}
if(mode===4||mode===5){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(d&&(mode===4||d[0]!==-s.dx||d[1]!==-s.dy)){s.dx=d[0];s.dy=d[1]}}
if(mode===7){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(d){s.x=clamp(s.x+d[0],0,15);s.y=clamp(s.y+d[1],0,19);if(s.y===0){points(100);s.y=18}}}}
function update(dt){s.t+=dt;const left=keys.has('ArrowLeft'),right=keys.has('ArrowRight'),up=keys.has('ArrowUp'),down=keys.has('ArrowDown');
if([0,2,8].includes(mode)){s.x=clamp(s.x+(right-left)*180*dt,12,308);if(mode===0)s.y=clamp(s.y+(down-up)*180*dt,20,380);s.cool-=dt;if(keys.has(' ')&&s.cool<=0){s.bullets.push({x:s.x,y:s.y-12});s.cool=.2}if(mode===0&&s.t>.65){s.t=0;s.enemies.push({x:20+rand(280),y:-15})}for(const e of s.enemies){if(mode===0)e.y+=65*dt;else{e.x+=Math.sin(performance.now()/800)*35*dt;e.y+=3*dt}if(Math.abs(e.x-s.x)<20&&Math.abs(e.y-s.y)<20)end();if(e.y>390)end('적기가 방어선을 통과했습니다.')}for(const b of s.bullets){b.y-=280*dt;for(const e of s.enemies)if(!e.dead&&!b.dead&&Math.abs(e.x-b.x)<17&&Math.abs(e.y-b.y)<17){e.dead=b.dead=true;points(10)}}s.enemies=s.enemies.filter(e=>!e.dead);s.bullets=s.bullets.filter(b=>!b.dead&&b.y>0);if(mode!==0&&!s.enemies.length)end('클리어!')}
if(mode===1&&s.t>.55){s.t=0;drop()}
if(mode===3||mode===6){s.pad=clamp(s.pad+(mode===3?(right-left):(down-up))*210*dt,0,mode===3?250:330);s.bx+=s.vx*dt;s.by+=s.vy*dt;if(mode===3){if(s.bx<6||s.bx>314)s.vx*=-1;if(s.by<6)s.vy=Math.abs(s.vy);if(s.by>365&&s.by<385&&s.bx>=s.pad&&s.bx<=s.pad+70&&s.vy>0)s.vy=-Math.abs(s.vy);if(s.by>400)end();for(const b of s.bricks)if(!b.dead&&s.bx>b.x&&s.bx<b.x+34&&s.by>b.y&&s.by<b.y+16){b.dead=true;s.vy*=-1;points(10);break}if(s.bricks.every(b=>b.dead))end('클리어!')}else{if(s.by<6||s.by>394)s.vy*=-1;s.ai=clamp(s.ai+clamp(s.by-s.ai-35,-100,100)*dt,0,330);if(s.bx<20&&s.bx>5&&s.by>s.pad&&s.by<s.pad+70&&s.vx<0)s.vx=Math.abs(s.vx);if(s.bx>300&&s.bx<315&&s.by>s.ai&&s.by<s.ai+70&&s.vx>0)s.vx=-Math.abs(s.vx);if(s.bx>320){points(1);s.bx=160;s.by=200;s.vx=-125}if(s.bx<0)end()}}
if(mode===4&&s.t>.19){s.t=0;let x=s.x+s.dx,y=s.y+s.dy;if(!walls(x,y)){s.x=x;s.y=y}let i=s.food.findIndex(p=>p[0]===s.x&&p[1]===s.y);if(i>=0){s.food.splice(i,1);points(10)}let g=s.ghost,opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>!walls(g.x+d[0],g.y+d[1]));if(opts.length){let d=opts[rand(opts.length)];g.x+=d[0];g.y+=d[1]}if(g.x===s.x&&g.y===s.y)end();if(!s.food.length)end('클리어!')}
if(mode===5&&s.t>.16){s.t=0;let [x,y]=s.body[0];x+=s.dx;y+=s.dy;let eat=x===s.food[0]&&y===s.food[1];if(x<0||x>=16||y<0||y>=20||s.body.slice(0,eat?undefined:-1).some(p=>p[0]===x&&p[1]===y)){end();return}s.body.unshift([x,y]);if(eat){points(10);food()}else s.body.pop()}
if(mode===7){for(const car of s.cars){car.x+=car.v*dt;if(car.x>340)car.x=-40;if(car.x<-40)car.x=340;if(Math.abs(car.y-s.y*20-10)<16&&Math.abs(car.x+18-s.x*20-10)<24)end()}}
}
function draw(){rect(0,0,W,H,'#080e20');if([0,2,8].includes(mode)){for(let i=0;i<35;i++)dot((i*73)%320,(i*97+Math.floor(performance.now()/60))%400,1,'#8293b5');c.fillStyle='#6ee7ff';c.beginPath();c.moveTo(s.x,s.y-15);c.lineTo(s.x-13,s.y+12);c.lineTo(s.x+13,s.y+12);c.fill();for(const e of s.enemies){rect(e.x-12,e.y-8,24,16,'#ff8a65');rect(e.x-5,e.y-12,10,24,'#f2a541')}for(const b of s.bullets)rect(b.x-2,b.y,4,9,'#fff')}
if(mode===1){for(let y=0;y<20;y++)for(let x=0;x<10;x++)rect(60+x*20,y*20,19,19,s.board[y][x]?'#4fc3f7':'#17233c');s.p.forEach((r,j)=>r.forEach((v,i)=>{if(v)rect(60+(s.x+i)*20,(s.y+j)*20,19,19,'#f2a541')}))}
if(mode===3||mode===6){dot(s.bx,s.by,6,'white');if(mode===3){rect(s.pad,375,70,9,'#6ee7ff');for(const b of s.bricks)if(!b.dead)rect(b.x,b.y,34,16,['#f2a541','#ef767a','#7cd6aa'][Math.floor(b.y/20)%3])}else{rect(8,s.pad,9,70,'#6ee7ff');rect(303,s.ai,9,70,'#f2a541')}}
if(mode===4){for(let y=0;y<20;y++)for(let x=0;x<16;x++)if(walls(x,y))rect(x*20,y*20,19,19,'#3458a5');for(const p of s.food)dot(p[0]*20+10,p[1]*20+10,2,'#fff');dot(s.x*20+10,s.y*20+10,8,'#ffd24a');dot(s.ghost.x*20+10,s.ghost.y*20+10,8,'#ff6688')}
if(mode===5){s.body.forEach(p=>rect(p[0]*20+1,p[1]*20+1,18,18,'#6ee7a0'));dot(s.food[0]*20+10,s.food[1]*20+10,7,'#ff6688')}
if(mode===7){for(let y=0;y<20;y++)rect(0,y*20,320,19,y%3===0?'#284c3c':'#263248');for(const car of s.cars)rect(car.x,car.y-8,36,16,'#f2a541');dot(s.x*20+10,s.y*20+10,9,'#6ee7a0')}
if(mode===9){rect(0,0,W,H,'#d8aa65');for(let i=0;i<15;i++){rect(20+i*20,60,1,280,'#594325');rect(20,60+i*20,280,1,'#594325')}s.board.forEach((r,y)=>r.forEach((v,x)=>{if(v)dot(20+x*20,60+y*20,8,v===1?'#111':'#fff')}))}
}
cv.addEventListener('pointerdown',e=>{if(mode!==9||!running||paused)return;const r=cv.getBoundingClientRect(),x=Math.round(((e.clientX-r.left)*W/r.width-20)/20),y=Math.round(((e.clientY-r.top)*H/r.height-60)/20);if(x<0||x>14||y<0||y>14||s.board[y][x])return;let v=s.turn;s.board[y][x]=v;for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){let n=1;for(const sign of [-1,1])for(let i=1;s.board[y+dy*i*sign]?.[x+dx*i*sign]===v;i++)n++;if(n>=5){draw();end((v===1?'흑':'백')+' 승리!');return}}s.turn=3-v;$('status').textContent=s.turn===1?'흑 차례':'백 차례';draw()});
function frame(t){let dt=Math.min(.04,(t-last)/1000||0);last=t;if(running&&!paused){update(dt);draw()}requestAnimationFrame(frame)}requestAnimationFrame(frame);
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>{mode=Number(b.dataset.game);$('machine').hidden=false;$('name').textContent=names[mode];$('help').textContent=help[mode];init();$('machine').scrollIntoView({block:'start'})});
$('start').onclick=init;$('pause').onclick=()=>{if(!running)return;paused=!paused;keys.clear();$('pause').textContent=paused?'계속':'일시정지';$('status').textContent=paused?'일시정지':'게임 진행 중'};
function press(k){keys.add(k);action(k)}function release(k){keys.delete(k)}
window.addEventListener('keydown',e=>{if(!running||paused||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)||e.target.tagName==='BUTTON'&&e.key===' ')return;e.preventDefault();press(e.key)});window.addEventListener('keyup',e=>release(e.key));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.key)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>release(b.dataset.key));b.addEventListener('click',e=>{if(e.detail===0){press(b.dataset.key);setTimeout(()=>release(b.dataset.key),180)}})});
