// Run from repo root with Playwright on NODE_PATH. No external network is required.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {samplePlan:p,calculate,bridge,errorIn}=require('../money/plan');
const root=path.resolve(__dirname,'..');
const origin='http://keep.test';
async function run(){
 assert.equal(errorIn(p),undefined);
 assert.equal(calculate(p,60).left,-61);
 assert.equal(calculate(p,65).left,-20);
 assert.equal(calculate(p,66).left,0);
 assert.equal(calculate(p,75).left,-40);
 assert.equal(calculate(p,80).left,-105);
 assert.equal(calculate(p,60,10,40,0).left,-136);
 assert.deepEqual(bridge(p),{years:5,sum:3660});
 assert.equal(bridge({...p,p0:0}),null);
 assert.equal(bridge({...p,retire:65}).sum,0);
 assert.equal(errorIn({...p,liquid:19000})[0],'liquid');
 assert.equal(errorIn({...p,age:63})[0],'retire');
 assert.equal(errorIn({...p,s2:76})[0],'e2');
 assert.equal(errorIn({...p,care:36})[0],'care');
 console.log('Scenario, gap, pension boundaries and validation OK');
 const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'});
 try{
 const page=await browser.newPage();
 page.setDefaultTimeout(4000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const click=sel=>page.locator(sel).first().click();
 const read=sel=>page.locator(sel).first().innerText();
 const press=key=>page.keyboard.press(key);
 const overflow=async label=>assert.deepEqual(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].map(el=>el.scrollWidth-el.clientWidth).filter(v=>v>2)),[],label);
 await page.route('**/*',r=>{
  const url=new URL(r.request().url());
  if(url.origin!==origin)return r.abort();
  const file=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.abort();
  return r.fulfill({path:file});
 });
 await page.goto(origin+'/related.html#keepmoney');
 assert.equal(await page.locator('#keepmoney a').getAttribute('href'),'money/');
 assert.equal(await page.locator('header a[href="money/"]').count(),1);
 assert.equal(await page.locator('footer a[href="money/"]').count(),1);
 await click('#keepmoney a');
 await page.waitForSelector('#start');
 await page.waitForSelector('#articles button');
 for(const [width,height] of [[320,570],[390,844],[768,520],[1024,760],[1440,980]]){
  await page.setViewportSize({width,height});
  await overflow('home '+width);
  if(width<1101){
   const menu=page.locator('#nav');
   assert(!await menu.isVisible());
   await click('.menu-toggle');
   const r=await menu.boundingBox();
   assert(r.height<=Math.min(300,.45*height)+1);
   assert.equal(await menu.evaluate(m=>getComputedStyle(m).gridTemplateColumns.split(' ').length),2);
   assert(await menu.locator('a').evaluateAll(as=>as.every(a=>a.offsetHeight>=44&&a.offsetWidth>=44)));
   await press('Escape');assert(!await menu.isVisible());
   assert(await page.locator('.menu-toggle').evaluate(b=>document.activeElement===b));
   await click('.menu-toggle');await click('nav a[href="#guide"]');assert(!await menu.isVisible());
  }
  await click('#font');await overflow('large '+width);
  await click('#edit');await overflow('editor '+width);await press('Escape');
  await click('#start');await overflow('quiz '+width);await press('Escape');
  await click('#font');
  console.log('layout and interactions OK',width);
 }
 const periods=await page.evaluate(()=>{const datesFor=iso=>dates(new Date(iso)).map(a=>a[0]);return [datesFor('2026-12-20T14:59:59Z'),datesFor('2026-12-20T15:00:00Z'),datesFor('2026-12-31T15:00:00Z')];});
 assert.equal(periods[0][1],'W2026-12-14');assert.equal(periods[1][1],'W2026-12-21');
 assert.deepEqual(periods[2],['2027-01-01','W2026-12-28','2027-01','2027']);
 for(let i=0;i<4;i++){
  await click('[data-route="'+i+'"]');await click('.steps [data-guide]');await click('article [data-route]');assert.equal(await page.locator('.steps li').count(),3);await press('Escape');
 }
 await click('#list input');
 await page.reload();assert.match(await read('#done'),/^0/);
 await page.setViewportSize({width:390,height:844});
 await click('#start');await click('[data-act=next]');assert.match(await read('#qerror'),/모두/);
 for(let i=0;i<7;i++){
  await click('input[name=q0][value="'+(i===5?3:2)+'"]');
  await click('input[name=q1][value="'+(i===5?3:0)+'"]');
  if(i===6)await page.selectOption('#focus','2');
  await click('[data-act=next]');
 }
 assert.match(await read('.ratings button'),/가족/);
 await click('[data-act=goTasks]');
 assert.match(await read('.task'),/가족 지원/);assert.match(await read('#done'),/6/);
 for(let k=0;k<4;k++){
  await click('[data-period="'+k+'"]');
  await click('#expand');assert.equal(await page.locator('#list input').count(),6);
  assert.match(await read('#done'),/^0/);await click('#list input');assert.match(await read('#done'),/^1/);
 }
 await click('#edit');await click('[data-act=fill]');
 await page.fill('[name=liquid]','22000');await click('#finance button[type=submit]');
 assert(await page.locator('dialog').isVisible());
 await page.fill('[name=financial]','25000');await click('#finance button[type=submit]');
 assert.equal(await read('#demo'),'직접 입력');
 await click('[data-act=compare]');await overflow('comparison');
 assert.match(await read('#diff'),/136만 원 부족/);
 await click('[data-scenario="2"]');assert.match(await read('#diff'),/18시간/);await press('Escape');
 await click('[data-age="65"]');assert.match(await read('#figures'),/20만 원 부족/);
 await click('[data-age="66"]');assert.match(await read('#figures'),/수지 균형/);
 await click('#storage');await click('#keep');await click('[data-act=apply]');await page.reload();
 assert.match(await read('#sample'),/내 결과/);assert.match(await read('#done'),/^1/);assert.match(await read('#demo'),/직접/);
 await page.fill('#search','재취업');assert.equal(await page.locator('.article').count(),1);
 await click('.article');assert(await page.locator('dialog a.source').count()>0);await press('Escape');
 await page.fill('#search','');await click('[data-filter="3"]');assert.equal(await page.locator('.article').count(),2);
 await click('[data-filter="-1"]');assert.equal(await page.locator('.article').count(),14);
 await page.evaluate(()=>{window.print=()=>{};});await click('[data-act=print]');
 assert.equal(await page.locator('#paper h2').count(),4);
 await click('#storage');await click('[data-act=erase]');await click('[data-act=confirm]');
 assert.equal(await page.evaluate(()=>localStorage.getItem('keepmoney.life.v1')),null);
 assert.match(await read('#demo'),/가상/);
 assert.deepEqual(errors,[]);console.log('KST rollover, diagnosis, priority, four periods, form, comparison, search, print and storage OK');
 }finally{await browser.close();}
}
run().catch(err=>{console.error(err);process.exitCode=1;});
