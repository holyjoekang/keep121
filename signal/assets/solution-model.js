/* Same classifier in the radar, solution page and the existing daily agents. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./signal-ops.js'));
  else root.SolutionModel=factory(root.KeepSignalOps);
})(globalThis,function(ops){
  'use strict';
  const kst=now=>new Date(Date.parse(now)+9*3600000).toISOString().slice(0,10);
  const age=(date,now)=>date?(Date.parse(kst(now))-Date.parse(date))/86400000:Infinity;
  const recent=(date,days,now)=>age(date,now)>=0&&age(date,now)<days;
  function products(s,c){
    if(s.origin==='manual'||s.verification?.method!=='official-page-read'||s.region==='한국')return [];
    if(s.solution?.category===c.id)return s.solution.products;
    const body=[s.title,s.evidence,...(s.tags||[])].join(' ').toLowerCase();
    const words=new Set(body.split(/[^a-z0-9]+/));
    return Object.entries(c.products).filter(([,keys])=>keys.some(k=>{
      k=k.toLowerCase().trim();
      return /^[a-z0-9]+$/.test(k)?words.has(k):body.includes(k);
    })).map(([name])=>name);
  }
  function collect(feed,c,now){
    const entries=new Map();
    for(const item of c.references||[])entries.set(item.id,item);
    for(const s of feed){
      const matched=products(s,c);
      if(!matched.length)continue;
      const a=s.solution||{},o=s.opportunity||{};
      const active=ops.active(s,now)&&age(s.verifiedAt.slice(0,10),now)<=30;
      const bid=s.opportunityKind==='open-call'&&s.type==='입찰·RFP';
      const kind=active?(bid?'bid':'partner'):(s.status==='closed'||(s.entryUntil||s.deadline)&&!ops.active({...s,status:'active'},now)?'closed':'watch');
      entries.set(s.id,{...a,id:s.id,projectKey:s.projectKey,company:s.company,region:s.region,
        country:a.country||s.region,sector:a.sector||'업종 확인 필요',products:matched,keywords:s.tags||[],
        date:s.publishedAt||s.eventDate||null,dateLabel:s.publishedAt?'발표':s.eventDate?'개시':'확인',
        checked:s.verifiedAt.slice(0,10),deadline:s.deadline,entryUntil:s.entryUntil,title:s.title,
        evidence:s.evidence,stage:s.stage,kind,live:active,proposal:o.proposal,firstQuestion:o.firstQuestion,
        actions:o.nextActions,unknowns:o.unknowns,constraint:a.constraint||o.unknowns?.join(' · ')||s.verification.notes,
        target:a.target||s.contact?.label,channel:s.contact?.status==='official-channel'?[s.contact.label,s.contact.url]:null,
        sources:s.sources.map(src=>[src.publisher,src.title,src.url])});
    }
    return [...entries.values()];
  }
  function summary(feed,c,now){
    const rows=collect(feed,c,now).filter(r=>r.live);
    const bids=rows.filter(s=>s.kind==='bid').sort((a,b)=>Date.parse(a.entryUntil||a.deadline)-Date.parse(b.entryUntil||b.deadline));
    return {id:c.id,name:c.name,active:rows.length,bids:bids.length,
      recent:rows.filter(s=>recent(s.date,7,now)).length,month:rows.filter(s=>recent(s.date,30,now)).length,
      next:bids.slice(0,5).map(s=>({id:s.id,market:s.country,firstStep:s.cutoffName||'제출',by:s.cutoff||s.deadline})),
      toReview:rows.filter(s=>age(s.checked,now)>=7).map(s=>s.id)};
  }
  return {products,collect,summary,recent,kst};
});
