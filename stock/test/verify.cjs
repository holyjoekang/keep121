'use strict';
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const input=['engine','picks','quotes','scores'].map(name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')).join('\n');
const {panel,standings,boundaries,cut}=vm.runInNewContext(input+'\n;({panel,standings,boundaries,cut})');
const assert=require('node:assert/strict');
const all=panel.flat();
assert.equal(all.length,100);
assert.equal(new Set(all.map(t=>t.id)).size,72);
for(const list of panel){
 assert.equal(new Set(list.map(t=>t.id)).size,10);
 list.forEach((t,i)=>{
 assert(t.date>=boundaries[i]&&t.date<boundaries[i+1]);
 assert(t.entry>t.date&&t.open>0&&t.base>0&&t.source.startsWith("https://"));
 for(const x of t.exits){
 assert(x.goal>cut?x.status==='미도래':x.status==='완료'&&x.day>=x.goal&&x.day<=cut);
 if(x.rate!=null)assert(Math.abs(x.rate-100*(x.close-t.open)/t.open)<1e-8);
 }
 })
}
for(let j=0;j<6;j++){
 for(const equal of [true,false])for(const sort of ['rate','win']){
 let b=standings(j,equal,sort);
 assert.equal(b.reduce((a,t)=>a+t.n,0),equal?(j===5?0:50):[100,98,90,90,50,0][j]);
 for(const s of b){
 assert.equal(s.missing,0);
 if(!s.n)assert.equal(s.rateRank,null);else assert.equal(s[sort+'Rank'],1+b.findIndex(t=>t[sort]===s[sort]))
 }
 }
}
console.log("100 picks and 600 periods, 24 ranking views passed")
assert.equal(standings(4)[0].name,'KB증권');
assert.equal(standings(3)[0].name,'하나증권');
assert.equal(standings(3,false,'win')[0].name,'KB증권');
assert.equal(standings(2).filter(s=>s.winRank===1).length,2);
assert.equal(standings(4).filter(s=>s.rate>0).length,1);

const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
assert(!/유진|주간 추천|archive|id="modes"/.test(html));
assert.equal(panel.length,10);
assert(html.includes('추천주 성적표'));
assert.equal(panel.flat().filter(t=>t.exits[4].rate>0).length,5);
assert.equal(panel.flat().filter(t=>t.exits[4].rate<0).length,45);
