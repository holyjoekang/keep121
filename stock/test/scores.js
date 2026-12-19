'use strict';
// Keep the period-specific denominator and the per-firm exposure explicit.
const keyOf=d=>d.slice(5).replace('-','');
const fullDate=d=>'2026-'+d.slice(0,2)+'-'+d.slice(2);
const panel= firms.map((name,i)=>{
 const group='firm'+i;
 names[group]=name;
 return picks[i].map(row=>{
  const k=keyOf(row[2]), [days,etf]=matchedQuotes[k];
  const stock=stockQuotes[k+'-'+row[1]];
  return trade(row,group,[days.map(fullDate),stock,etf])
 })
});
function standings(horizon,equal=false,sort='rate'){
 const set=panel.map((rows,i)=>{
  const list=equal?rows.filter(t=>t.exits[4].status==='완료'):rows;
  const s=summary(list,horizon);
  return {...s,i,name:firms[i],list,win:s.n?s.wins/s.n*100:null}
 });
 for(const item of set){
  for(const k of ['rate','win']){
   item[k+'Rank']=item.n?1+set.filter(x=>x.n&&x[k]>item[k]).length:null;
   item[k+'Tie']=!!item.n&&set.some(x=>x!==item&&x.n&&x[k]===item[k])
  }
 }
 return set.sort((a,b)=>b[sort]==null?(a.n?-1:0):a[sort]==null?1:b[sort]-a[sort]||a.name.localeCompare(b.name,'ko'))
}
