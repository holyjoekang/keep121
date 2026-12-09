import {personalEdition, readEdition} from './edition.js?v=harry-bs2';
import {readTrends, sourceLabel, updateLabel} from './trends.js?v=rolling10';
const params=new URLSearchParams(location.search), article=document.getElementById('brief'), status=document.getElementById('status'), date=document.getElementById('date'), back=document.getElementById('profileBack');
import {locale,t,harry,profilePath,translationNotice} from './localization.js?v=2';
const english=locale==='en';
const editionName=data=>harry()?data.status==='preview'?t('프리뷰','Preview','预览'):t('정규판','Daily edition','每日简报'):data.edition;
const names=t(['핵심 요약','주요 동향','심층 분석','기회와 위험','오늘의 실행','향후 관찰'],['Executive summary','Key developments','Analysis','Opportunities and risks','Action for today','Watchlist'],['执行摘要','主要动态','分析','机会与风险','今日行动','后续观察']);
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
   const updated = el('time',updateLabel(item.updatedAt),'trend-updated');
   if(item.updatedAt) updated.dateTime = item.updatedAt;
   meta.append(updated,published,source);
   const decision = el('p',undefined,'trend-meaning');
   decision.append(el('strong',t('프로필에 적용','What it means for you','对你的启示')),document.createTextNode(item.implication));
   row.append(el('span',String(index+1).padStart(2,'0'),'trend-number'),el('h4',item.title),el('p',item.fact),decision,meta);
   list.append(row);
 }
 section.append(list);
}

function render(data,p,items,trendFailure){
 data={...data,date:p.issueDate||data.date,asOf:p.asOf||data.asOf,targetMinutes:p.targetMinutes||data.targetMinutes,status:p.status||data.status};
 document.getElementById('edition-label').textContent=data.date+' · '+editionName(data);
 article.replaceChildren();article.append(el('p',p.name+' · '+p.role+' / '+data.date+' · '+editionName(data),'issue'),el('h2',p.headline),el('p',t('자료 기준 ','As of ','截至 ')+data.asOf,'meta'));
 const count=p.sections.map(s=>s.body).join('').length+(items||[]).reduce((n,t)=>n+t.fact.length+t.implication.length,0);
 const minutes=Number.isInteger(data.targetMinutes)&&data.targetMinutes>0?data.targetMinutes:10;
 const duration=t('정규판 목표 '+minutes+'분','Full edition target: '+minutes+' min','完整版目标'+minutes+'分钟');
 article.append(el('p',(data.status==='preview'?t('축약 프리뷰 · ','Short preview · ','简短预览 · '):'')+duration+(locale==='ko'?' · 본문 '+count.toLocaleString('ko-KR')+'자':''),'meta'));
 const match=el('p',undefined,'match-note');match.append(el('strong',t('연결한 프로필 활동 ','Related profile focus: ','相关专业领域：')),link(p.anchor,profilePath()+(/^#[\w-]+$/.test(p.anchorHref)?p.anchorHref:'#daily-brief')));article.append(match);
 if(data.note&&!harry())article.append(el('p',data.note,'reader-notice'));if(harry())article.append(el('p',t('독립적인 편집 제안이며 센터 공식 입장이 아닙니다. 과거 배경은 날짜를 표시합니다.','Independent editorial suggestions; not an official SCCEI statement. Older background is dated.','独立编辑建议，并非 SCCEI 官方立场。历史背景均标注日期。'),'reader-notice'));if(p.translationMissing)article.append(el('p',translationNotice(),'reader-notice'));
 const toc=el('nav',undefined,'reader-toc');toc.setAttribute('aria-label',t('브리핑 목차','Brief contents','简报目录'));p.sections.forEach((s,i)=>toc.append(link((i+1)+'. '+((i===1&&items)?t('핵심 동향 10건','10 key developments','十大动态'):names[i]||s.title),'#section-'+i)));article.append(toc);
 p.sections.forEach((s,i)=>{const section=el('section',undefined,'reader-section');section.id='section-'+i;section.append(el('h3',String(i+1).padStart(2,'0')+' / '+(i===1&&items?t('최신 핵심 동향 10건','Latest 10 key developments','最新十大动态'):s.title)));
 if(i===1 && items) {
   section.append(el('p',data.date+t(' 개인 발행판 · 뉴스별 업데이트 날짜와 원문 날짜를 표시합니다.',' · Personal edition; update and source dates are shown separately.',' · 个人简报；分别标注更新日期与原文日期。'),'trend-cutoff'));
   appendTrends(section,items,data.date);
   const background = el('details',undefined,'lead-context');
   background.append(el('summary',t('대표 동향의 배경','Context and background','背景与脉络')),el('p',s.body));
   section.append(background);
 } else {
   if(i===1 && trendFailure) section.append(el('p',t('이 날짜의 동향 목록을 불러오지 못했습니다. 최신판 또는 지난 판을 다시 선택해 주세요.','Unable to load the trends for this date. Select the latest or another date.','无法加载该日动态，请选择最新一期或其他日期。'),'reader-notice'));
   section.append(el('p',s.body));
 }
 article.append(section)});
 const src=el('section',undefined,'reader-sources'),list=el('ul');src.append(el('h3',t('출처 및 참고 자료','Sources and references','来源与参考资料')));for(const key of p.sourceIds||[]){const s=data.sources?.[key];if(!s)continue;let u;try{u=new URL(s.url);if(!['https:','http:'].includes(u.protocol))continue}catch{continue}const li=el('li'),a=link(items?.find(item=>item.url===s.url)?.sourceTitle||s.title,u.href);a.target='_blank';a.rel='noopener noreferrer';li.append(a,el('span',' · '+s.date,'meta'));list.append(li)}src.append(list);article.append(src);
 const links=el('div',undefined,'reader-links');links.append(link(t('전문가 프로필로 돌아가기 ↗','Back to professional profile ↗','返回专业个人主页 ↗'),back.href,'button'));article.append(links);status.textContent=data.date+' '+editionName(data);date.value=data.date;
}
async function load(day){const ticket=++request;status.textContent=t('불러오는 중','Loading','加载中');try{
 const data=await readEdition(day);if(ticket!==request)return;
 const p=personalEdition(data,document.body.dataset);if(!p)throw Error('No personal edition');
 let items=null,trendFailure=false;
 try{items=await readTrends(p.issueDate||data.date,document.body.dataset)}catch{trendFailure=true}
 if(ticket!==request)return;
 current=data;if(day)params.set('date',day);else params.delete('date');params.delete('profile');params.delete('from');history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);render(data,p,items,trendFailure);if(/^#(?:section|trend)-\d+$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant',block:'start'})}catch(e){if(ticket!==request)return;status.textContent=t('이 인물의 해당 판을 불러올 수 없습니다. '+(current?'현재 판 유지':'최신판을 선택해 주세요'),'This edition is unavailable. '+(current?'Keeping the current edition.':'Select Latest.'),'该期简报不可用。'+(current?'保留当前一期。':'请选择最新一期。'));if(current)date.value=current.date;else article.replaceChildren(el('p',t('이 인물의 해당 판이 아직 없습니다. 최신판을 선택해 주세요.','No edition exists for this person on that date. Select Latest.','该日期无此人的简报，请选择最新一期。')))}}
date.addEventListener('change',()=>{if(date.value)load(date.value)});document.getElementById('latest').addEventListener('click',()=>load());document.getElementById('print').addEventListener('click',()=>window.print());
load(params.get('date'));
