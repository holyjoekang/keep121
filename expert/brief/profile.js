import {personalEdition, readEdition} from './edition.js';
import {readTrends, sourceLabel} from './trends.js?v=10';
const params=new URLSearchParams(location.search), article=document.getElementById('brief'), status=document.getElementById('status'), date=document.getElementById('date'), back=document.getElementById('profileBack');
const english=document.documentElement.lang==='en';
const t=(ko,en)=>english?en:ko;
const editionName=data=>english?((data.status==='preview')?'Preview':'Daily edition'):data.edition;
const names=english?['Executive summary','Key developments','Analysis','Opportunities and risks','Action for today','Watchlist']:['핵심 요약','주요 동향','심층 분석','기회와 위험','오늘의 실행','향후 관찰'];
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
   const published = el('time',english ? ((Date.parse(day)-Date.parse(item.date))/86400000<=1?'Recent':(Date.parse(day)-Date.parse(item.date))/86400000<=6?'Past week':'Background')+' · '+item.date : sourceLabel(item.date,day));
   published.dateTime = item.date;
   meta.append(published,source);
   const decision = el('p',undefined,'trend-meaning');
   decision.append(el('strong',t('프로필에 적용','What it means for you')),document.createTextNode(item.implication));
   row.append(el('span',String(index+1).padStart(2,'0'),'trend-number'),el('h4',item.title),el('p',item.fact),decision,meta);
   list.append(row);
 }
 section.append(list);
}

function render(data,p,items,trendFailure){
 data={...data,status:p.status||data.status};
 document.getElementById('edition-label').textContent=data.date+' · '+editionName(data);
 article.replaceChildren();article.append(el('p',p.name+' · '+p.role+' / '+data.date+' · '+editionName(data),'issue'),el('h2',p.headline),el('p',t('자료 기준 ','As of ')+data.asOf,'meta'));
 const count=p.sections.map(s=>s.body).join('').length+(items||[]).reduce((n,t)=>n+t.fact.length+t.implication.length,0);article.append(el('p',english?(data.status==='preview'?'Short preview · full edition target: 19 min':'Full edition target: 19 min'):(data.status==='preview'?'축약 프리뷰 · ':'정규판 목표 19분 · ')+'본문 '+count.toLocaleString('ko-KR')+'자'+(data.status==='preview'?' · 정규판 목표 19분':''),'meta'));
 const match=el('p',undefined,'match-note');match.append(el('strong',t('연결한 프로필 활동 ','Related profile focus: ')),link(p.anchor,'./'+(/^#[\w-]+$/.test(p.anchorHref)?p.anchorHref:'#daily-brief')));article.append(match);
 if(data.note&&!english)article.append(el('p',data.note,'reader-notice'));if(english)article.append(el('p','Independent editorial suggestions; not an official SCCEI statement. Older background is dated.','reader-notice'));
 const toc=el('nav',undefined,'reader-toc');toc.setAttribute('aria-label',t('브리핑 목차','Brief contents'));p.sections.forEach((s,i)=>toc.append(link((i+1)+'. '+((i===1&&items)?t('핵심 동향 10건','10 key developments'):names[i]||s.title),'#section-'+i)));article.append(toc);
 p.sections.forEach((s,i)=>{const section=el('section',undefined,'reader-section');section.id='section-'+i;section.append(el('h3',String(i+1).padStart(2,'0')+' / '+(i===1&&items?t('오늘의 핵심 동향 10건','Today’s 10 key developments'):s.title)));
 if(i===1 && items) {
   section.append(el('p',data.date+t(' 오전 7시(한국시간) 기준 선별 · 항목마다 원문 날짜를 표시합니다.',' · 07:00 KST editorial cutoff; each source date is shown.'),'trend-cutoff'));
   appendTrends(section,items,data.date);
   const background = el('details',undefined,'lead-context');
   background.append(el('summary',t('대표 동향의 배경','Context and background')),el('p',s.body));
   section.append(background);
 } else {
   if(i===1 && trendFailure) section.append(el('p',t('이 날짜의 동향 목록을 불러오지 못했습니다. 최신판 또는 지난 판을 다시 선택해 주세요.','Unable to load the trends for this date. Select the latest or another date.'),'reader-notice'));
   section.append(el('p',s.body));
 }
 article.append(section)});
 const src=el('section',undefined,'reader-sources'),list=el('ul');src.append(el('h3',t('출처 및 참고 자료','Sources and references')));for(const key of p.sourceIds||[]){const s=data.sources?.[key];if(!s)continue;let u;try{u=new URL(s.url);if(!['https:','http:'].includes(u.protocol))continue}catch{continue}const li=el('li'),a=link(s.title,u.href);a.target='_blank';a.rel='noopener noreferrer';li.append(a,el('span',' · '+s.date,'meta'));list.append(li)}src.append(list);article.append(src);
 const links=el('div',undefined,'reader-links');links.append(link(t('전문가 프로필로 돌아가기 ↗','Back to professional profile ↗'),back.href,'button'));article.append(links);status.textContent=data.date+' '+editionName(data);date.value=data.date;
}
async function load(day){const ticket=++request;status.textContent=t('불러오는 중','Loading');try{
 const data=await readEdition(day);if(ticket!==request)return;
 const p=personalEdition(data,document.body.dataset);if(!p)throw Error('No personal edition');
 let items=null,trendFailure=false;
 try{items=await readTrends(data.date,document.body.dataset)}catch{trendFailure=true}
 if(ticket!==request)return;
 current=data;if(day)params.set('date',day);else params.delete('date');params.delete('profile');params.delete('from');history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);render(data,p,items,trendFailure);if(/^#(?:section|trend)-\d+$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant',block:'start'})}catch(e){if(ticket!==request)return;status.textContent=t('이 인물의 해당 판을 불러올 수 없습니다. '+(current?'현재 판 유지':'최신판을 선택해 주세요'),'This edition is unavailable. '+(current?'Keeping the current edition.':'Select Latest.'));if(current)date.value=current.date;else article.replaceChildren(el('p',t('이 인물의 해당 판이 아직 없습니다. 최신판을 선택해 주세요.','No edition exists for this person on that date. Select Latest.')))}}
date.addEventListener('change',()=>{if(date.value)load(date.value)});document.getElementById('latest').addEventListener('click',()=>load());document.getElementById('print').addEventListener('click',()=>window.print());
load(params.get('date'));
