'use strict';
// The frozen 2026 series uses MM-DD dates and won. Zero means no observation.
const calendar={},prices={};
for(const line of ledger.split('\n')){
 const [day,second,...rest]=line.split(' ');
 if(second.includes('-'))calendar[day]=[second,...rest].map(d=>d==='-'?null:'2026-'+d);
 else prices[day+second]=rest.map(Number);
}
const names={eu:'유진투자증권',old:'유진투자증권',samsung:'삼성증권',hana:'하나증권'};
function trade([name,id,date,target,source,rating],group,data,asOf=cut){
 const key=date.slice(5);
 const [dates,asset,etf]=data||[calendar[key],prices[key+id],prices[key+'069500']];
 const exits=periods.map((period,i)=>{
  const j=i+1,day=dates[j],goal=due(dates[0],i);
  const status=!day&&goal>asOf?'미도래':day&&asset[0]&&asset[j]&&etf[0]&&etf[j]?'완료':'가격 미확인';
  const rate=status==='완료'?100*(asset[j]/asset[0]-1):null;
  const market=status==='완료'?100*(etf[j]/etf[0]-1):null;
  return {period,goal,status,day,close:asset[j]||null,benchmark:etf[j]||null,rate,market}
 });
 return {name,id,date,group,rating,target,source,entry:dates[0],open:asset[0],base:etf[0],exits}
}
const trades=Object.fromEntries(Object.entries(samples).map(([g,list])=>[g,list.map(x=>trade(x,g))]));
function summary(list,i){
 const exits=list.map(t=>t.exits[i]), done=exits.filter(x=>x.status==='완료');
 const n=done.length, pending=exits.filter(x=>x.status==='미도래').length;
 const wins=done.filter(x=>x.rate>0).length, losses=done.filter(x=>x.rate<0).length;
 const sorted=done.map(x=>x.rate).sort((a,b)=>a-b);
 const avg=k=>n?done.reduce((a,b)=>a+b[k],0)/n:null;
 const rate=avg('rate'), market=avg('market');
 const median=n?(sorted[Math.floor(n/2)]+sorted[Math.floor((n-1)/2)])/2:null;
 return {n,wins,losses,rate,market,median,pending,missing:list.length-n-pending,excess:n?rate-market:null}
}
const firstOnly=trades.eu.filter((t,i,list)=>list.findIndex(x=>x.id===t.id)===i);
const matched=trades.eu.filter(t=>t.exits[4].rate!==null);
