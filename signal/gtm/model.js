/* Same pure scoring functions in the browser, offline brief and validation. */
(function(root,factory){const api=factory(typeof module==='object'?require('../assets/signal-ops.js'):root.KeepSignalOps);if(typeof module==='object')module.exports=api;else root.ChinaGTM=api;})(globalThis,function(ops){
 'use strict';
 const profiles={
  industrial:{company:'',purpose:'sales',focus:'중국',product:'물류,창고,공급망,검사,자동화,설비,소재,부품',targetSector:'제조,반도체,전자,신소재,가전'},
  digital:{company:'',purpose:'sales',focus:'중국',product:'데이터,클라우드,AI,소프트웨어,시스템,디지털,파트너',targetSector:'제조,데이터센터,클라우드,IT,연구'},
  logistics:{company:'',purpose:'sales',focus:'중국',product:'물류,창고,운송,재고,배송,공급망,추적',targetSector:'제조,유통,소재,가전,자동차'}
 };
 const rounded=x=>Math.round(x*100)/100;
 function evaluate(c,profile,at){
  const x=ops.score(c.signal,profiles[profile]||profiles.industrial,at+'T12:00:00+09:00');
  const business=(x.p[0]+x.p[1]+x.p[2]+x.p[4]+x.p[5])*90/85;
  const access=x.p[3]*10/15,signal=business+access;
  const earned=signal+(c.acc??0)+(c.bonus??0), ceiling=signal+(c.acc??15)+(c.bonus??5);
  return {business:rounded(business),access:rounded(access),signal:rounded(signal),earned:rounded(earned),ceiling:rounded(ceiling),
   final:c.acc===null||c.bonus===null?null:rounded(earned),parts:x.p,hits:x.hits,sectors:x.sectors,eligible:x.eligible,
   coverage:(6+(c.acc===null?0:1)+(c.bonus===null?0:1))/8};
 }
 function rank(data,profile){
  // Account duplicates are explicit; do not merge subsidiaries based on similar names.
  const merged=new Map();for(const c of data.accounts){const k=c.accountKey||c.id;const v={...c,score:evaluate(c,profile,data.checkedAt)};const prev=merged.get(k);if(!prev||v.score.earned>prev.score.earned)merged.set(k,v);}
  return [...merged.values()].filter(c=>c.score.eligible).sort((a,b)=>b.score.earned-a.score.earned||b.checkedAt.localeCompare(a.checkedAt)||a.id.localeCompare(b.id)).map((c,i)=>({...c,rank:i+1}));
 }
 function original(x){
  const values=[x.b1,x.b2,x.b3,...x.td,...x.tf,...x.r,x.acc,x.bonus];
  if(values.some(v=>v===null||v===undefined))return null;
  if(![1,2,3].includes(x.b1)||![1,2,3].includes(x.b2)||x.b3<0||x.b3>10||[...x.td,...x.tf,...x.r].some(v=>v<0||v>1)||x.acc<0||x.acc>15||x.bonus<0||x.bonus>5)throw Error('Invalid original model input');
  const timing=a=>1+.6*a[0]+.2*a[1]+.2*a[2];
  const D=x.b1/3*timing(x.td),F=x.b2/3*timing(x.tf),business=90*(.5*D+.5*F)/2;
  const base=(business+x.b3)*(1-.6*x.r[0]-.4*x.r[1]);
  return {D,F,business,base,final:base+x.acc+x.bonus};
 }
 function parseCSV(text){
  // Restricted, documented unquoted CSV: avoids silently splitting quoted port names.
  const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);const header='month,direction,country,cnPort,foreignPort,valueUsd,shipments';
  if(lines.shift()!==header)throw Error('header');if(lines.length>10000)throw Error('limit');
  const seen=new Set();return lines.filter(x=>x.trim()).map((line,i)=>{
   const a=line.split(',');if(a.length!==7||a.some(x=>x.includes('"')||x.length>120))throw Error('row '+(i+2));
   const [month,direction,country,cnPort,foreignPort,valueUsd,shipments]=a;
   if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)||!['export','import'].includes(direction)||!country.trim()||!cnPort.trim()||!foreignPort.trim()||!/^\d+(\.\d+)?$/.test(valueUsd)||!/^\d+$/.test(shipments))throw Error('row '+(i+2));
   const v=Number(valueUsd),n=Number(shipments);if(!Number.isFinite(v)||!Number.isSafeInteger(n)||v>1e15)throw Error('range');
   const key=a.slice(0,5).join('|');if(seen.has(key))throw Error('duplicate '+(i+2));seen.add(key);
   return {month,direction,country,cnPort,foreignPort,valueUsd:v,shipments:n};
  });
 }
 return {profiles,evaluate,rank,original,parseCSV,rounded};
});
