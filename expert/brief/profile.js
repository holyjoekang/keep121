import {personalEdition, readEdition} from './edition.js';
import {readTrends, sourceLabel} from './trends.js?v=10';
const params=new URLSearchParams(location.search), article=document.getElementById('brief'), status=document.getElementById('status'), date=document.getElementById('date'), back=document.getElementById('profileBack');
const names=['핵심 요약','주요 동향','심층 분석','기회와 위험','오늘의 실행','향후 관찰'];
let current=null, request=0;
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function link(text,href,cls){const a=el('a',text,cls);a.href=href;return a}
function appendTrends(section, items, day) {
 const list = el('ol', undefined, 'trend-list');
 for (const [index,item] of items.entries()) {
   const row = el('li',undefined,'trend-row');
   row.id = 'trend-' + (index+1);
   const source = link(item.sourceTitle + ' ↗',item.url);
   source.target = '_blank';
   source.rel = 'noopener noreferrer';
   const meta = el('div',undefined,'trend-source');
   const published = el('time',sourceLabel(item.date,day));
   published.dateTime = item.date;
   meta.append(published,source);
   const decision = el('p',undefined,'trend-meaning');
   decision.append(el('strong','프로필에 적용'),document.createTextNode(item.implication));
   row.append(el('span',String(index+1).padStart(2,'0'),'trend-number'),el('h4',item.title),el('p',item.fact),decision,meta);
   list.append(row);
 }
 section.append(list);
}

function render(data,p,items,trendFailure){
 document.getElementById('edition-label').textContent=data.date+' · '+data.edition;
 article.replaceChildren();article.append(el('p',p.name+' · '+p.role+' / '+data.date+' · '+data.edition,'issue'),el('h2',p.headline),el('p','자료 기준 '+data.asOf,'meta'));
 const count=p.sections.map(s=>s.body).join('').length+(items||[]).reduce((n,t)=>n+t.fact.length+t.implication.length,0);article.append(el('p',(data.status==='preview'?'축약 프리뷰 · ':'정규판 목표 19분 · ')+'본문 '+count.toLocaleString('ko-KR')+'자'+(data.status==='preview'?' · 정규판 목표 19분':''),'meta'));
 const match=el('p',undefined,'match-note');match.append(el('strong','연결한 프로필 활동 '),link(p.anchor,'./'+(/^#[\w-]+$/.test(p.anchorHref)?p.anchorHref:'#daily-brief')));article.append(match);
 if(data.note)article.append(el('p',data.note,'reader-notice'));
 const toc=el('nav',undefined,'reader-toc');toc.setAttribute('aria-label','브리핑 목차');p.sections.forEach((s,i)=>toc.append(link((i+1)+'. '+((i===1&&items)?'핵심 동향 10건':names[i]||s.title),'#section-'+i)));article.append(toc);
 p.sections.forEach((s,i)=>{const section=el('section',undefined,'reader-section');section.id='section-'+i;section.append(el('h3',String(i+1).padStart(2,'0')+' / '+(i===1&&items?'오늘의 핵심 동향 10건':s.title)));
 if(i===1 && items) {
   section.append(el('p',data.date+' 오전 7시(한국시간) 기준 선별 · 항목마다 원문 날짜를 표시합니다.','trend-cutoff'));
   appendTrends(section,items,data.date);
   const background = el('details',undefined,'lead-context');
   background.append(el('summary','대표 동향의 배경'),el('p',s.body));
   section.append(background);
 } else {
   if(i===1 && trendFailure) section.append(el('p','이 날짜의 동향 목록을 불러오지 못했습니다. 최신판 또는 지난 판을 다시 선택해 주세요.','reader-notice'));
   section.append(el('p',s.body));
 }
 article.append(section)});
 const src=el('section',undefined,'reader-sources'),list=el('ul');src.append(el('h3','출처 및 참고 자료'));for(const key of p.sourceIds||[]){const s=data.sources?.[key];if(!s)continue;let u;try{u=new URL(s.url);if(!['https:','http:'].includes(u.protocol))continue}catch{continue}const li=el('li'),a=link(s.title,u.href);a.target='_blank';a.rel='noopener noreferrer';li.append(a,el('span',' · '+s.date,'meta'));list.append(li)}src.append(list);article.append(src);
 const links=el('div',undefined,'reader-links');links.append(link('전문가 프로필로 돌아가기 ↗',back.href,'button'));article.append(links);status.textContent=data.date+' '+data.edition;date.value=data.date;
}
async function load(day){const ticket=++request;status.textContent='불러오는 중';try{
 const data=await readEdition(day);if(ticket!==request)return;
 const p=personalEdition(data,document.body.dataset);if(!p)throw Error('No personal edition');
 let items=null,trendFailure=false;
 try{items=await readTrends(data.date,document.body.dataset)}catch{trendFailure=true}
 if(ticket!==request)return;
 current=data;if(day)params.set('date',day);else params.delete('date');params.delete('profile');params.delete('from');history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);render(data,p,items,trendFailure);if(/^#(?:section|trend)-\d+$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant',block:'start'})}catch(e){if(ticket!==request)return;status.textContent='이 인물의 해당 판을 불러올 수 없습니다. '+(current?'현재 판 유지':'최신판을 선택해 주세요');if(current)date.value=current.date;else article.replaceChildren(el('p','이 인물의 해당 판이 아직 없습니다. 최신판을 선택해 주세요.'))}}
date.addEventListener('change',()=>{if(date.value)load(date.value)});document.getElementById('latest').addEventListener('click',()=>load());document.getElementById('print').addEventListener('click',()=>window.print());
load(params.get('date'));
