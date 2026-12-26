// KeepGuide regression against the branch checkout served by the existing static QA server.
// Fictional roster only, isolated browser contexts. Service workers blocked for deterministic
// storage-write failure injection; cache migration and physical scanners are separate tests.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4173';
const origin = new URL(base).origin;
assert(['127.0.0.1','localhost'].includes(new URL(base).hostname), 'Use only local QA server');
const key = 'keep121_guide_v3';
const at = '2026-12-26T00:00:00Z';
function fixture(exclusion) {
  const person = (id, issue) => ({ id, name: 'QA ' + id, group:'', phone:'', note:'',
    tag:'check', device:'', returned:false, left:'', issue, issueAt:issue ? at : '', loc:null });
  const checked = {time:at,method:'직접 확인'};
  return { v:3, trip:{name:'QA Fictional',mode:'travel',actor:'QA',started:at}, closed:false,big:false,
    people:[person('p1',exclusion?'':'확인 필요'), person('p2',exclusion?'연락 필요':'')],
    rounds:[{id:'r1',name:'가상 점호',started:at,done:'',checks:exclusion?{p1:checked}:{p1:checked,p2:checked}}],events:[] };
}
async function saved(page) {return page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);}
async function layout(page,label) {
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2), label+' overflow');
}
async function roll(page) {
  await page.locator('.tabbar [data-tab="roll"]').click();
  await page.locator('.dock [data-act="depart"]').waitFor();
}
async function runCase(browser,width,exclusion,fail) {
  const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
  const page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try {
    await page.route('**/*',route=>new URL(route.request().url()).origin===origin ? route.continue() : route.abort());
    const before=fixture(exclusion), id=exclusion?'p2':'p1', kind=exclusion?'leave':'resolve';
    await page.addInitScript(({key,state})=>{
      if (location.origin==='null') return;
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(state));
      window.qaDenyWrites=false; window.qaWrites=0;
      const original=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v) {
        if (k===key) {window.qaWrites++;if(window.qaDenyWrites)throw new DOMException('Injected QA denial','QuotaExceededError');}
        return original.call(this,k,v);
      };
    },{key,state:before});
    const response=await page.goto(base+'/guide/',{waitUntil:'domcontentloaded'});
    assert(response && response.ok(),'branch guide entry');
    await roll(page);
    assert.match(await page.locator('.dock [data-act="depart"]').innerText(),/보류/);
    await layout(page,width+' before');
    async function submit(reason) {
      await page.locator('.tile-info[data-id="'+id+'"]').click();
      if(exclusion) await page.locator('#sheet details summary').click();
      const form=page.locator('#sheet form[data-form="'+kind+'"]');
      await form.locator('input[name="v"]').fill(reason);
      await form.locator('button:not([type]), button[type="submit"]').last().click();
      await page.locator('#sheet:not(.show)').waitFor({state:'attached'});
    }
    if(fail) {
      await page.evaluate(()=>{window.qaDenyWrites=true;});
      await submit('QA failed');
      assert.match(await page.locator('[role="alert"]').innerText(),/저장 실패/);
      assert.match(await page.locator('#toast').innerText(),exclusion?/점호 제외 미저장/:/대응 종료 미저장/);
      assert.deepEqual(await saved(page),before,'write failure cannot change persisted blockers or events');
      assert.match(await page.locator('.dock [data-act="depart"]').innerText(),exclusion?/미확인 1명.*대응 1건.*보류/:/대응 1건.*보류/);
      await page.evaluate(()=>{window.qaDenyWrites=false;});
      const writes=await page.evaluate(()=>window.qaWrites);
      await page.locator('.dock [data-act="depart"]').click();
      assert.equal(await page.locator('#sheet form[data-form="depart"]').count(),0,'cannot confirm without deliberate retry');
      assert.match(await page.locator('#sheet').innerText(),/해결되어야 확정/);
      await page.locator('#sheet .sheet-x').click();
      assert.equal(await page.evaluate(()=>window.qaWrites),writes,'blocked departure never writes');
      assert.deepEqual(await saved(page),before);
    }
    await submit(fail?'QA deliberate retry':'QA normal');
    const after=await saved(page), changed=after.people.find(p=>p.id===id);
    assert.equal(changed.issue,'');
    if(exclusion) assert.equal(changed.left,fail?'QA deliberate retry':'QA normal');
    else assert.equal(changed.issueAt,'');
    assert.equal(after.events.length,1);
    assert.equal(after.events[0].type,exclusion?'점호 제외':'대응 종료');
    assert(!after.rounds[0].done);
    // Reload before closure: only the explicitly saved change should remove the guard.
    await page.reload();await roll(page);
    assert.deepEqual(await saved(page),after);
    assert.doesNotMatch(await page.locator('.dock [data-act="depart"]').innerText(),/보류/);
    await layout(page,width+' after retry');
    await page.locator('.dock [data-act="depart"]').click();
    const depart=page.locator('#sheet form[data-form="depart"]');
    await depart.locator('input[type="checkbox"]').check();
    await depart.locator('button').click();
    assert.match(await page.locator('#toast').innerText(),/확정 완료/);
    const complete=await saved(page);assert.ok(complete.rounds[0].done);
    await page.reload();await page.getByRole('heading',{name:'다음 집결 점호'}).waitFor();
    assert.deepEqual(await saved(page),complete,'durable completion after reload');
    await layout(page,width+' after departure');
    assert.deepEqual(errors,[]);
    console.log('KeepGuide browser PASS '+width+'px '+kind+' '+(fail?'denial/retry/reload':'normal/reload'));
  } finally {await context.close();}
}
(async()=>{
  const browser=await chromium.launch(process.env.QA_CHROME?{executablePath:process.env.QA_CHROME}:{channel:'chrome'});
  try { for(const width of [390,768,1440]) for(const exclusion of [false,true]) for(const fail of [false,true]) await runCase(browser,width,exclusion,fail); }
  finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
