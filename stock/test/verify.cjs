'use strict';
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const input=['engine','picks','quotes','scores'].map(n=>read(n+'.js')).join('\n');
const data=JSON.parse(read('weekly.json'));
const ctx=vm.createContext({data});
vm.runInContext(input,ctx);
assert.equal(vm.runInContext("due('2026-08-31',5)",ctx),'2027-02-28');
assert.equal(vm.runInContext("due('2026-12-29',0)",ctx),'2027-01-05');
for(const group of ['original','latest',...Object.keys(data.cohorts)]){
 ctx.group=group;
 const {panel,standings,boundaries,cut}=vm.runInContext(`
 selectPanel(data,group==='original'?picks:group==='latest'?data.recent:data.cohorts[group]);
 ({panel,standings,boundaries,cut})`,ctx);
 const all=panel.flat();
 assert.equal(panel.length,10);
 assert.equal(all.length,100);
 if(group==='original')assert.equal(new Set(all.map(t=>t.id)).size,72);
 for(const list of panel){
  assert.equal(new Set(list.map(t=>t.id)).size,10);
  list.forEach((t,i)=>{
   if(group==='original')assert(t.date>=boundaries[i]&&t.date<boundaries[i+1]);
   else {
    assert(t.source==='https://comp.fnguide.com/CompanyInfo/Consensus?cmp_cd='+t.id);
    assert(['매수(4)','강력매수(5)'].includes(t.rating));
    if(group==='latest')assert(t.date>=data.start);
   }
   assert(t.entry>t.date && t.entry<=cut && t.open>0 && t.base>0 && t.source.startsWith("https://"));
   for(const x of t.exits){
    assert(x.goal>cut?x.status==='미도래':x.day>=x.goal&&x.day<=cut);
    if(x.rate!=null)assert(Math.abs(x.rate-100*(x.close-t.open)/t.open)<1e-8);
    if(x.market!=null)assert(Math.abs(x.market-100*(x.benchmark-t.base)/t.base)<1e-8);
   }
  });
 }
 for(let j=0;j<6;j++){
  for(const equal of [true,false])for(const sort of ['rate','win']){
   const b=standings(j,equal,sort);
   const done=all.filter(t=>(!equal||t.exits[4].rate!=null)&&t.exits[j].rate!=null);
   assert.equal(b.reduce((a,t)=>a+t.n,0),done.length);
   for(const s of b){
    assert.equal(s.n+s.pending+s.missing,s.list.length);
    if(!s.n)assert.equal(s.rateRank,null);
    else assert.equal(s[sort+'Rank'],1+b.findIndex(t=>t[sort]===s[sort]));
   }
  }
 }
 if(group==='original'&&cut==='2026-12-18'){
  assert.equal(standings(4)[0].name,'KB증권');
  assert.equal(standings(3)[0].name,'하나증권');
  assert.equal(standings(3,false,'win')[0].name,'KB증권');
  assert.equal(all.filter(t=>t.exits[4].rate>0).length,5);
 }
 console.log(group,cut,'100 picks, 600 periods, 24 views passed');
}
assert(read('index.html').includes('추천주 성적표'));
