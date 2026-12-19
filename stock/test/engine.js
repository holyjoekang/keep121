'use strict';
const cut='2026-12-18',periods=['1주','2주','3주','4주','3개월','6개월'];
function due(date,i){
 const d=new Date(date+'T00:00:00Z');
 if(i<4)d.setUTCDate(d.getUTCDate()+7*(i+1));
 else{const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+(i===4?3:6));const end=new Date(d);end.setUTCMonth(end.getUTCMonth()+1,0);d.setUTCDate(Math.min(day,end.getUTCDate()))}
 return d.toISOString().slice(0,10)
}

const names={};
function trade([name,id,date,target,source,rating],group,data,asOf=cut){
 const [dates,asset,etf]=data;
 const exits=periods.map((period,i)=>{
  const j=i+1,day=dates[j],goal=due(dates[0],i);
  const status=!day&&goal>asOf?'미도래':day&&asset[0]&&asset[j]&&etf[0]&&etf[j]?'완료':'가격 미확인';
  const rate=status==='완료'?100*(asset[j]/asset[0]-1):null;
  const market=status==='완료'?100*(etf[j]/etf[0]-1):null;
  return {period,goal,status,day,close:asset[j]||null,benchmark:etf[j]||null,rate,market}
 });
 return {name,id,date,group,rating,target,source,entry:dates[0],open:asset[0],base:etf[0],exits}
}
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
