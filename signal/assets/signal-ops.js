/* Shared, deterministic opportunity scoring: browser and publisher use the same code. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KeepSignalOps=api;})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const version='2026-12-09.1', maxima=[30,20,15,15,10,10];
  const names=['고객 적합성','수요 근거','진입 시점','접근 가능성','사업 가치','근거 품질·최신성'];
  const norm=x=>String(x||'').trim().toLowerCase();
  const terms=x=>[...new Set(norm(x).split(/[,;·/]+/).flatMap(x=>[x.trim(),...x.trim().split(/\s+/)]).filter(x=>x.length>=2))];
  const day=x=>String(x||'').slice(0,10);
  const age=(a,b)=>Math.max(0,Math.floor((Date.parse(day(a))-Date.parse(day(b)))/86400000));
  const regionMatch=(focus,region)=>!focus||focus===region||(focus==='아시아'&&!['아프리카','유럽','미주','오세아니아','기타'].includes(region))||(region==='아시아'&&['한국','중국','일본','동남아','중국·동남아'].includes(focus))||(focus==='중국·동남아'&&['중국','동남아'].includes(region));
  function active(s,now){return (s.status==='active'||s.origin==='manual')&&(!s.entryUntil||Date.parse(s.entryUntil)>=Date.parse(now))&&(!s.deadline||Date.parse(s.deadline.length===10?s.deadline+'T23:59:59+09:00':s.deadline)>=Date.parse(now));}
  function score(s,q,now){
    const corpus=norm([s.title,s.evidence,s.type,...(s.tags||[])].join(' '));
    const hits=terms(q.product).filter(x=>corpus.includes(x)),sectors=terms(q.targetSector).filter(x=>corpus.includes(x));
    const own=!!q.company&&!q.company.includes('(가상)')&&norm(q.company)===norm(s.company);
    const verifiedAge=age(now,s.verifiedAt||s.date),publishedAge=age(now,s.publishedAt||s.date);
    const fit=Math.min(16,hits.length*5)+Math.min(8,sectors.length*3)+(regionMatch(q.focus,s.region)?6:0);
    const a=s.assessment||{},caps=[20,15,15,10,10],keys=['demand','timing','access','value','evidence'];
    const base=keys.map((k,i)=>Math.max(0,Math.min(caps[i],Number(a[k])||0)));
    if(s.opportunityKind==='ongoing-program'){base[0]=Math.min(8,base[0]);base[1]=Math.min(6,base[1]);}
    if(s.contact?.status!=='official-channel')base[2]=Math.min(4,base[2]);
    if(verifiedAge>7)base[4]=Math.min(base[4],7);
    if(verifiedAge>30){base[1]=Math.min(base[1],3);base[4]=Math.min(base[4],3);}
    const p=[fit,...base],eligible=active(s,now),penalty=own&&q.purpose==='sales'?25:0;
    const total=eligible?Math.max(0,p.reduce((a,b)=>a+b,0)-penalty):0;
    const strong=eligible&&!own&&regionMatch(q.focus,s.region)&&(hits.length>0||sectors.length>=2)&&verifiedAge<=30;
    return {total,p,hits,sectors,age:publishedAge,verifiedAge,own,strong,eligible,penalty,version};
  }
  function compare(a,b,q,now){const x=score(a,q,now),y=score(b,q,now);return Number(y.strong)-Number(x.strong)||y.total-x.total||String(b.verifiedAt||b.date).localeCompare(String(a.verifiedAt||a.date))||a.id.localeCompare(b.id);}
  function dateLabel(s){return s.dateKind==='verified'?'발표일 미표시 · 확인 '+day(s.verifiedAt||s.date):'발표 '+(s.publishedAt||s.date);}
  function stateLabel(s,now){if(!active(s,now))return s.status==='on-hold'?'보류':'마감·종료';if(age(now,s.verifiedAt||s.date)>30)return '재확인 필요';return s.opportunityKind==='ongoing-program'?'상시 등록·제휴':s.opportunityKind==='open-call'?'공식 모집':'사업 발표 · 수요 가설';}
  function rank(signals,profiles,previous,now){const result={};for(const [key,q] of Object.entries(profiles)){const list=signals.filter(s=>active(s,now)).sort((a,b)=>compare(a,b,q,now));result[key]=Object.fromEntries(list.map((s,i)=>{const old=previous?.[key]?.[s.id],x=score(s,q,now),delta=old?old.rank-i-1:null;return [s.id,{rank:i+1,score:x.total,previousRank:old?.rank??null,previousScore:old?.score??null,delta,change:!old?'new':delta>0?'up':delta<0?'down':'stable',reason:!old?'이번 평가 기준으로 최초 등록':delta===0?'순위 유지':x.total!==old.score?'평가 근거·확인 시점 변경':'다른 기회의 신규 등록·상태·점수 변화'}];}));}return result;}
  return {version,maxima,names,score,compare,rank,active,dateLabel,stateLabel,regionMatch};
});
