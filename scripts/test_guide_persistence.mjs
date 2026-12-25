// Run: node scripts/test_guide_persistence.mjs
// Execute actual v3 functions with browser storage and UI effects stubbed.
// Browser layout, hardware scanning and deployed service worker are separate QA.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../guide/v3-app.js',import.meta.url),'utf8');
const hook="globalThis.__guide = { init: (state,config)=>{s=state;C=config;tab='roll';sheet=null;err='';}, state:()=>s, check, pending, open, confirmDeparture, byTag, load, error:()=>err, set render(fn){render=fn}, set toast(fn){toast=fn} };})();";
const code=source.replace(/\}\)\(\);\s*$/,hook);
assert.notEqual(code,source);
let persisted=null, denied=false, scan='', messages=[], vibrations=[], writes=0;
const sandbox={
  document:{getElementById:id=>id==='scanmsg'?{set textContent(v){scan=v}}:{},body:{insertAdjacentHTML(){}},addEventListener(){}},
  navigator:{vibrate:value=>vibrations.push(value)},
  localStorage:{setItem(_key,value){writes++;if(denied)throw Error('simulated failed write');persisted=value},getItem(){return persisted}},
  addEventListener(){},setInterval(){},fetch:()=>new Promise(()=>{})
};
runInNewContext(code,sandbox);
const g=sandbox.__guide;
g.render=()=>{};g.toast=(message,undo)=>messages.push([message,undo]);
const s={v:3,trip:{mode:'travel',actor:'fixture'},closed:false,
 people:[{id:'p1',name:'A',device:'tag1'},{id:'p2',name:'B',device:'tag2'}],
 rounds:[{name:'출발',started:new Date().toISOString(),done:'',checks:{}}],events:[]};
g.init(s,{modes:{travel:{complete:'확정'}}});
assert.equal(g.confirmDeparture(),false);
denied=true;
const oldWrites=writes;
g.byTag('missing');assert.match(scan,/등록되지 않은 태그/);assert.equal(writes,oldWrites);
s.people[0].left='fixture';g.byTag('tag1');assert.match(scan,/확인 대상이 아닙니다/);assert.equal(writes,oldWrites);s.people[0].left='';
s.rounds[0].done='fixture';g.byTag('tag1');assert.match(scan,/진행 중인 점호가 없습니다/);assert.equal(writes,oldWrites);s.rounds[0].done='';
s.closed=true;g.byTag('tag1');assert.match(scan,/진행 중인 점호가 없습니다/);assert.equal(writes,oldWrites);s.closed=false;
vibrations.length=0; // Unknown tag deliberately vibrates as a failure cue.
assert.equal(g.check(s.people[0],'direct'),false);
assert.equal(g.pending().length,2);
assert.equal(s.events.length,0);
assert.equal(persisted,null);
assert.match(messages.at(-1)[0],/미저장/);
assert.equal(vibrations.length,0);
g.byTag('tag1');assert.match(scan,/미저장/);
denied=false;
assert.equal(g.check(s.people[0],'direct'),true);
assert.ok(JSON.parse(persisted).rounds[0].checks.p1);
const afterCheck=writes;
g.byTag('tag1');assert.match(scan,/중복 무시/);assert.equal(writes,afterCheck);
assert.equal(g.confirmDeparture(),false);
const undo=messages.at(-1)[1];
denied=true;undo();assert.equal(g.pending().length,1);
denied=false;g.byTag('tag2');assert.match(scan,/남은 0/);assert.equal(g.pending().length,0);
// An unresolved issue still blocks closure.
s.people[0].issue='fixture';assert.equal(g.confirmDeparture(),false);s.people[0].issue='';
const before=persisted;
denied=true;
assert.equal(g.confirmDeparture(),false);
assert.ok(g.open());assert.equal(persisted,before);assert.match(messages.at(-1)[0],/미저장/);
assert.match(g.error(),/저장 실패/);
denied=false;
assert.equal(g.confirmDeparture(),true);assert.ok(JSON.parse(persisted).rounds[0].done);
assert.equal(g.open(),null);assert.match(messages.at(-1)[0],/확정 완료/);assert.equal(g.error(),'');
assert.equal(g.load(),true);assert.ok(g.state().rounds[0].done);
const afterClose=writes;g.byTag('tag2');assert.match(scan,/진행 중인 점호가 없습니다/);assert.equal(writes,afterClose);
console.log('KeepGuide persistence regression checks passed (mock storage/UI)');
