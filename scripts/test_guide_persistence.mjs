// Run: node scripts/test_guide_persistence.mjs
// Execute actual v3 functions with browser storage and UI effects stubbed.
// Browser layout, hardware scanning and deployed service worker are separate QA.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../guide/v3-app.js',import.meta.url),'utf8');
const hook="globalThis.__guide = { init: (state,config)=>{s=state;C=config;tab='roll';sheet=null;err='';}, state:()=>s, selectSheet:id=>{sheet={kind:'person',id};}, check, pending, issues, open, confirmDeparture, byTag, load, error:()=>err, set render(fn){render=fn}, set toast(fn){toast=fn} };})();";
const code=source.replace(/\}\)\(\);\s*$/,hook);
assert.notEqual(code,source);
let persisted=null, denied=false, scan='', messages=[], vibrations=[], writes=0;
const handlers={};
const sandbox={
  document:{getElementById:id=>id==='scanmsg'?{set textContent(v){scan=v}}:{},body:{insertAdjacentHTML(){}},addEventListener(type,fn){handlers[type]=fn}},
  FormData:class {constructor(form){this.form=form;} get(key){return this.form.values[key];}},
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

// Exercise the actual person form submit handler, not a reimplementation.
// Start fresh fixtures and persist their blockers via real confirmation writes.
const submit=(kind,id,value)=>{
  g.selectSheet(id);
  handlers.submit({preventDefault(){},target:{dataset:{form:kind},values:{v:value}}});
};
const fixture=(issueOnSecond=false)=>({v:3,trip:{mode:'travel',actor:'fixture'},closed:false,
 people:[{id:'p1',name:'A',device:'tag1',issue:issueOnSecond?'':'확인 필요',issueAt:issueOnSecond?'':'fixture-time',left:''},
 {id:'p2',name:'B',device:'tag2',issue:issueOnSecond?'연락 필요':'',issueAt:issueOnSecond?'fixture-time':'',left:''}],
 rounds:[{name:'출발',started:new Date().toISOString(),done:'',checks:{}}],events:[]});
const config={modes:{travel:{complete:'확정'}}};
let f=fixture();g.init(f,config);
assert.equal(g.check(f.people[0],'direct'),true);assert.equal(g.check(f.people[1],'direct'),true);
assert.equal(g.confirmDeparture(),false);
const savedIssue=persisted, issueEventCount=f.events.length;
denied=true;submit('resolve','p1','fixture resolved');
assert.equal(f.people[0].issue,'확인 필요');assert.equal(f.people[0].issueAt,'fixture-time');
assert.equal(f.events.length,issueEventCount);assert.equal(persisted,savedIssue);assert.match(messages.at(-1)[0],/대응 종료 미저장/);
assert.match(g.error(),/저장 실패/);assert.equal(g.issues().length,1);
denied=false;const beforeBlockedResolve=writes;
assert.equal(g.confirmDeparture(),false);assert.equal(writes,beforeBlockedResolve);assert.equal(persisted,savedIssue);
submit('resolve','p1','fixture resolved retry');
assert.equal(g.issues().length,0);assert.equal(JSON.parse(persisted).people[0].issue,'');
assert.equal(g.confirmDeparture(),true);assert.equal(g.load(),true);assert.equal(g.state().people[0].issue,'');
assert.ok(g.state().rounds[0].done);
// Failed exclusion must not silently remove either a pending person or their existing issue.
f=fixture(true);g.init(f,config);
assert.equal(g.check(f.people[0],'direct'),true);
const savedExclude=persisted, excludeEventCount=f.events.length;
assert.equal(g.pending().length,1);assert.equal(g.issues().length,1);
denied=true;submit('leave','p2','fixture left');
assert.equal(f.people[1].left,'');assert.equal(f.people[1].issue,'연락 필요');
assert.equal(f.people[1].issueAt,'fixture-time');assert.equal(f.events.length,excludeEventCount);
assert.equal(g.pending().length,1);assert.equal(g.issues().length,1);
assert.equal(persisted,savedExclude);assert.match(messages.at(-1)[0],/점호 제외 미저장/);assert.match(g.error(),/저장 실패/);
denied=false;const beforeBlockedLeave=writes;
assert.equal(g.confirmDeparture(),false);assert.equal(writes,beforeBlockedLeave);assert.equal(persisted,savedExclude);
submit('leave','p2','fixture left retry');
assert.equal(g.pending().length,0);assert.equal(g.issues().length,0);
assert.equal(JSON.parse(persisted).people[1].left,'fixture left retry');
assert.equal(g.confirmDeparture(),true);assert.equal(g.load(),true);
assert.equal(g.state().people[1].left,'fixture left retry');assert.ok(g.state().rounds[0].done);
console.log('KeepGuide persistence regression checks passed (mock storage/UI)');
