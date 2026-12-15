/* Regression tests for publication safety and deterministic customer rankings. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),ops=require('../signal/assets/signal-ops.js');
const data=JSON.parse(fs.readFileSync(path.join(root,'signal/signals.json'),'utf8'));
const now=data.generatedAt,q={company:'검증 회사',product:'물류, AI',targetSector:'제조, 반도체',focus:'중국',purpose:'sales'};
assert(data.signals.length>0);
const sample=data.signals.find(s=>s.status==='active');
for(const status of ['expired','closed','withdrawn','superseded','on-hold','unknown'])assert.equal(ops.active({...sample,status},now),false,status);
assert.equal(ops.score({...sample,deadline:'2020-01-01'},q,now).total,0);
assert.equal(ops.active({...sample,deadline:'2026-12-10T14:00:00+08:00'},'2026-12-10T15:00:01+09:00'),false);
const capped=ops.score({...sample,opportunityKind:'ongoing-program',contact:{status:'unverified'},assessment:{demand:20,timing:15,access:15,value:10,evidence:10}},q,now);
assert(capped.p[1]<=8&&capped.p[2]<=6&&capped.p[3]<=4);
const html=fs.readFileSync(path.join(root,'signal/index.html'),'utf8');
const profiles=require('node:vm').runInNewContext('const presets='+html.match(/const presets=([\s\S]*?)const personaNames=/)[1]+';JSON.parse(JSON.stringify(presets))');
const recomputed=ops.rank(data.signals,profiles,{},now);
for(const s of data.signals)for(const key of Object.keys(s.ranks||{})){
 assert.equal(s.ranks[key].score,recomputed[key][s.id].score,s.id+' '+key+' score');
 assert.equal(s.ranks[key].rank,recomputed[key][s.id].rank,s.id+' '+key+' rank');
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'keepsignal-regression-'));
for(const file of ['scripts/signal_ops.py','scripts/rank_signal.cjs','signal/index.html','signal/assets/signal-ops.js','signal/signals.json']){
 const dest=path.join(tmp,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,file),dest);
}
const python=process.platform==='win32'?'python':'python3';
const at=new Date(Date.parse(now)+60000).toISOString();
function execute(id,items){const input=path.join(tmp,id+'.json');fs.writeFileSync(input,JSON.stringify(items));return cp.spawnSync(python,[path.join(tmp,'scripts/signal_ops.py'),'--input',input,'--run-id',id,'--at',at],{encoding:'utf8'});}
const changed={...sample,title:sample.title+' [회귀검사]'};
let r=execute('regression-a',[changed]);assert.equal(r.status,0,r.stderr);
let d=JSON.parse(fs.readFileSync(path.join(tmp,'signal/signals.json'),'utf8'));assert.equal(d.signals.length,data.signals.length,'delta must not delete existing opportunities');
r=execute('regression-b',[{...changed,status:'closed'}]);assert.equal(r.status,0,r.stderr);
r=cp.spawnSync(python,[path.join(tmp,'scripts/signal_ops.py'),'--check'],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
const before=fs.readFileSync(path.join(tmp,'signal/signals.json'),'utf8');
r=execute('regression-a',[changed]);assert.equal(r.status,0,r.stderr);assert.equal(fs.readFileSync(path.join(tmp,'signal/signals.json'),'utf8'),before,'old completed run must not roll back feed');
r=execute('regression-a',[{...changed,title:'different'}]);assert.notEqual(r.status,0,'conflicting run ID must fail');
r=execute('regression-bad-date',[{...sample,date:'2026-00-99'}]);assert.notEqual(r.status,0,'invalid date must fail');
r=execute('regression-bad-state',[{...sample,status:'expired'}]);assert.notEqual(r.status,0,'unknown state must fail');
console.log(JSON.stringify({passed:true,count:data.signals.length,checks:['scores and all 7 rankings','expiry with timezone','closed states','ongoing score caps','delta retention','closed publication','past-run idempotence','run conflict','invalid date','invalid status']}));

require('./test_solutions.cjs');
