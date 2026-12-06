(()=>{'use strict';
const root='/expert/', fixed=document.body.dataset.profile;
const allowed=['academic','mentor','executive','founder','author','educator','creative','tech','health','professional','next-chapter','portfolio'];
if(!allowed.includes(fixed))return;
const params=new URLSearchParams(location.search), article=document.getElementById('brief'), status=document.getElementById('status'), date=document.getElementById('date'), back=document.getElementById('profileBack');
const names=['핵심 요약','주요 동향','심층 분석','기회와 위험','오늘의 실행','향후 관찰'];
let current=null, request=0;
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function link(text,href,cls){const a=el('a',text,cls);a.href=href;return a}
function render(data,p){
 document.getElementById('edition-label').textContent=data.date+' · '+data.edition;
 article.replaceChildren();article.append(el('p',p.role+' / '+data.date+' · '+data.edition,'issue'),el('h2',p.headline),el('p','자료 기준 '+data.asOf,'meta'));
 const count=p.sections.map(s=>s.body).join('').length;article.append(el('p',(data.status==='preview'?'축약 프리뷰 · ':'정규판 목표 19분 · ')+'본문 '+count.toLocaleString('ko-KR')+'자'+(data.status==='preview'?' · 정규판 목표 19분':''),'meta'));
 if(data.note)article.append(el('p',data.note,'reader-notice'));
 const toc=el('nav',undefined,'reader-toc');toc.setAttribute('aria-label','브리핑 목차');p.sections.forEach((s,i)=>toc.append(link((i+1)+'. '+(names[i]||s.title),'#section-'+i)));article.append(toc);
 p.sections.forEach((s,i)=>{const section=el('section',undefined,'reader-section');section.id='section-'+i;section.append(el('h3',String(i+1).padStart(2,'0')+' / '+s.title),el('p',s.body));article.append(section)});
 const src=el('section',undefined,'reader-sources'),list=el('ul');src.append(el('h3','출처 및 참고 자료'));for(const key of p.sourceIds||[]){const s=data.sources?.[key];if(!s)continue;let u;try{u=new URL(s.url);if(!['https:','http:'].includes(u.protocol))continue}catch{continue}const li=el('li'),a=link(s.title,u.href);a.target='_blank';a.rel='noopener noreferrer';li.append(a,el('span',' · '+s.date,'meta'));list.append(li)}src.append(list);article.append(src);
 const links=el('div',undefined,'reader-links');links.append(link('전문가 프로필로 돌아가기 ↗',back.href,'button'));article.append(links);status.textContent=data.date+' '+data.edition;date.value=data.date;
}
async function load(day){const ticket=++request;status.textContent='불러오는 중';try{if(day&&!/^\d{4}-\d{2}-\d{2}$/.test(day))throw Error('invalid date');const path=day?'archive/'+day+'.json':'latest.json';const response=await fetch(root+'brief/'+path,{cache:'no-store'});if(!response.ok)throw Error('not found');const data=await response.json();if(ticket!==request)return;const p=data.profiles?.find(x=>x.slug===fixed);if(!p||!Array.isArray(p.sections)||p.sections.length!==6)throw Error('invalid edition');current=data;if(day)params.set('date',day);else params.delete('date');params.delete('profile');params.delete('from');history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);render(data,p);if(location.hash.startsWith('#section-'))document.getElementById(location.hash.slice(1))?.scrollIntoView()}catch(e){if(ticket!==request)return;status.textContent='해당 날짜의 브리핑이 없습니다. '+(current?'현재 판 유지':'최신판을 선택해 주세요');if(current)date.value=current.date;else article.replaceChildren(el('p','해당 날짜의 판이 아직 없습니다. 최신판을 선택해 주세요.'))}}
date.addEventListener('change',()=>{if(date.value)load(date.value)});document.getElementById('latest').addEventListener('click',()=>load());document.getElementById('print').addEventListener('click',()=>window.print());
load(params.get('date'));
})();