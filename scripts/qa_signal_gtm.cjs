const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const base=process.env.QA_BASE_URL||'http://127.0.0.1:4186',root=path.resolve(__dirname,'..'),out=process.env.QA_OUTPUT||path.join(root,'qa-gtm');
const data=require('../signal/gtm/data.json'),model=require('../signal/gtm/model.js');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch(process.env.QA_CHROME?{executablePath:process.env.QA_CHROME}:{channel:'chrome'});
 const errors=[],page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/signal/gtm/');await page.locator('#focus').waitFor();
 for(const p of Object.keys(model.profiles)){
  await page.goto(base+'/signal/gtm/#ranking');await page.selectOption('#focus',p);
  const top=model.rank(data,p).slice(0,10);assert.equal(await page.locator('#ranking tbody tr').count(),10);
  for(const lang of ['ko','en']){
   if(await page.locator('html').getAttribute('lang')!==lang)await page.click('#language');
   for(const c of top){
    await page.locator(`#companyTabs a[href="#/company/${c.id}"]`).click();
    await page.waitForFunction(id=>!document.getElementById('company').hidden&&location.hash.includes(id),c.id);
    await page.waitForFunction(label=>document.querySelector('#company h1')?.textContent===label,lang==='en'?c.name_en:c.name);
    assert((await page.locator('#company h1').textContent()).includes(lang==='en'?c.name_en:c.name));
    for(const id of ['s-sum','s-sig','s-nodes','s-trade','s-people']){assert.equal(await page.locator('#'+id).count(),1);}
    assert.equal(await page.locator('.total-box strong').textContent(),c.score.earned.toFixed(1));
   }
  }
 }
 // Row navigation, filters, simulator, and selected-data calculations.
 await page.goto(base+'/signal/gtm/#ranking');await page.locator('#ranking tbody tr').first().click();await page.locator('#company').waitFor({state:'visible'});
 await page.click('#mapAll');const nodes=await page.locator('#mapSvg [data-point]').count();assert(nodes>2);
 await page.click('#zoomIn');await page.locator('#mapSvg [data-point]').first().click();assert(await page.locator('#mapPick p').count()>0);
 await page.selectOption('#mapFilter','research');assert.equal(await page.locator('#mapSvg [data-point]').count(),1);await page.click('#zoomReset');
 await page.locator('#s-trade summary').click();
 await page.locator('#tradeFile').setInputFiles({name:'trade.csv',mimeType:'text/csv',buffer:Buffer.from('month,direction,country,cnPort,foreignPort,valueUsd,shipments\n2025-12,export,Korea,Shanghai,Busan,100,2\n2026-01,import,Japan,Shanghai,Tokyo,200,3\n2026-02,export,Korea,Ningbo,Busan,300,4')});
 await page.locator('#tradeYear').waitFor();assert((await page.locator('#tradeResult').textContent()).includes('600'));
 await page.selectOption('#tradeYear','2026');assert((await page.locator('#tradeResult').textContent()).includes('500'));
 await page.selectOption('#tradeDirection','export');assert((await page.locator('#tradeResult').textContent()).includes('300'));
 await page.selectOption('#tradeMetric','shipments');assert((await page.locator('#tradeResult strong').textContent()).includes('4'));
 await page.locator('[data-pm="alumni"]').click();assert(await page.locator('#powerView .empty').count());
 await page.locator('[data-pm="jobs"]').click();await page.locator('[data-pm="roles"]').click();
 await page.click('#fullPower');await page.waitForFunction(()=>!!document.fullscreenElement);await page.evaluate(()=>document.exitFullscreen());
 const dl=page.waitForEvent('download');await page.click('#briefDownload');assert((await dl).suggestedFilename().endsWith('.txt'));
 await page.click('#clearTrade');assert.equal(await page.locator('#tradeYear').count(),0);
 await page.goto(base+'/signal/gtm/#pool');await page.fill('#poolSearch','NO_MATCH_123');assert((await page.locator('#poolCount').textContent()).startsWith('0 /'));await page.fill('#poolSearch','');await page.selectOption('#poolKind','watch');assert.equal(await page.locator('#poolRows tr').count(),6);
 await page.locator('summary').filter({hasText:/Original 120|원형 120/}).click();
 for(const el of await page.locator('.scenario-input').all()){const k=await el.getAttribute('data-key');await el.selectOption(['b1','b2'].includes(k)?'3':k==='b3'?'10':k==='acc'?'15':k==='bonus'?'5':k.startsWith('r')?'0':'1');}
 assert((await page.locator('#scenarioResult').textContent()).includes('120.0'));
 const layout=[];
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});await page.goto(base+'/signal/gtm/');await page.locator('#focus').waitFor();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+width);
  const toggle=page.locator('.menu-toggle');if(await toggle.isVisible()){
   await toggle.click();const nav=await page.locator('#site-nav').evaluate(e=>({height:e.getBoundingClientRect().height,columns:getComputedStyle(e).gridTemplateColumns}));assert(nav.height<=300&&nav.height<=405);assert.equal(nav.columns.split(' ').length,2);
   await page.keyboard.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert(await toggle.evaluate(e=>e===document.activeElement));
   await toggle.click();await page.locator('#site-nav a[href="#ranking"]').click();assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  }
  await page.goto(base+'/signal/gtm/');await page.screenshot({path:path.join(out,'overview-'+width+'.png'),fullPage:width===1440});
  await page.locator('#companyTabs a').nth(1).click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.screenshot({path:path.join(out,'company-'+width+'.png'),fullPage:width===1440});
  await page.goto(base+'/signal/');await page.locator('#gtm-intro').waitFor({state:'attached'});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // Export case library regression: dynamic cards, matching, source/research popup, responsive layout.
  const exports=require('../signal/export-cases.json'), verified=exports.cases.filter(c=>c.selectionStatus==='verified'), selected=verified[0];
  assert.equal(exports.cases.length,100);assert.equal(new Set(exports.cases.map(c=>c.company)).size,100);assert(exports.types.every(t=>exports.cases.filter(c=>c.type===t.name).length===10));assert(verified.length>0);assert(verified.every((c,i)=>!i||verified[i-1].achievementSort>=c.achievementSort));
  // Commercial navigation hides this section on the default home view. Open its public deep link before asserting visibility.
  await page.goto(base+'/signal/#export-success');
  await page.locator('#export-success').waitFor({state:'visible'});
  await page.locator('#esResults .es-card').first().waitFor({state:'visible'});
  assert.equal(await page.locator('#esResults .es-card').count(),verified.length);
  assert((await page.locator('.es-kpi').textContent()).includes(`공개 제외 ${exports.target-verified.length}건`));
  assert((await page.locator('#export-success .es-note').first().textContent()).includes('선적은 매출·수금'));
  assert((await page.locator('#export-success .es-note').first().textContent()).includes('기간 종료일로 정렬'));
  const pending=exports.cases.find(c=>c.selectionStatus!=='verified');if(pending){await page.fill('#esQuery',pending.company);assert.equal(await page.locator('#esResults .es-card').count(),0);await page.click('#esReset');}
  await page.fill('#esQuery',selected.company);
  assert.equal(await page.locator('#esResults .es-card').count(),1);
  await page.locator('#esResults [data-case]').first().click();
  await page.locator('#esDlg[open]').waitFor();
  assert.equal(await page.locator('#esDlg .es-agents li').count(),7);
  assert.equal(await page.locator('#esDlg a[href="'+selected.url+'"]').count(),1);
  if(selected.research)assert.equal(await page.locator('#esDlg a[href="'+selected.research.url+'"]').count(),1);
  assert(await page.locator('#esDlg').evaluate(e=>e.scrollWidth<=e.clientWidth+2),'export dialog overflow '+width);
  await page.keyboard.press('Escape');assert.equal(await page.locator('#esDlg[open]').count(),0);
  await page.click('#esReset');await page.selectOption('#esIndustry',selected.industry);await page.selectOption('#esCountry',selected.country);
  assert.equal(await page.locator('#esResults .es-card').count(),verified.filter(c=>c.industry===selected.industry&&c.country===selected.country).length);
  await page.click('#esMode');
  assert.equal(await page.locator('#esResults .es-card').count(),verified.filter(c=>c.industry===selected.industry||c.country===selected.country).length);
  const ranks=await page.locator('#esResults .es-match').allTextContents();assert(ranks.every((x,i)=>i===0||Number(ranks[i-1].split('/')[0])>=Number(x.split('/')[0])));
  await page.click('#esReset');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'export page overflow '+width);
  const menu=page.locator('.menu-toggle');if(await menu.isVisible())await menu.click();await page.locator('#site-nav a.cm-top[href="#services"]').click();await page.locator('#services a[href="#gtm-intro"]').click();
  await page.locator('#sxGtm [data-sx-gtm]').first().waitFor();assert(await page.locator('#sxGtm iframe[src*="google.com/maps"]').count()===1);assert(await page.locator('#sxGtm [data-sx-gtm]').count()>=4);
  await page.locator('#sxGtm [data-sx-gtm="CN"]').click();await page.locator('#gtm-intro a[href="gtm/"]').click();
  await page.locator('#focus').waitFor();layout.push({width,status:'passed'});
 }
 // Smart BTU keeps the initial prospects separate from grouped proposal examples.
 const btu = require('../signal/cases/smart-btu/data.json');
 const team = require('../signal/agents/agents.json').agents.map(a=>a.id);
 const generated = JSON.parse(require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'build_btu_targets.cjs')],{encoding:'utf8'}));
 assert.deepEqual(btu.targets,generated.targets);
 assert.deepEqual(btu.review,generated.review);
 await page.goto(base+'/signal/cases/smart-btu/#targets',{waitUntil:'domcontentloaded'});
 await page.locator('#tGrid [data-brief]').first().waitFor();
 assert.equal(await page.locator('#tGrid [data-brief]').count(),10);
 await page.selectOption('#tSort','rank');
 const actual = await page.locator('#tGrid [data-brief]').evaluateAll(els=>els.map(el=>el.dataset.brief));
 assert.deepEqual(actual,[...btu.targets].sort((a,b)=>a.score.rank-b.score.rank).map(t=>t.id));
 for(const t of btu.targets){
   const button=page.locator('[data-brief="'+t.id+'"]');
   await button.click();
   const modal=page.locator('#tDialog[open]');
   assert.deepEqual(await modal.locator('[data-agent]').evaluateAll(els=>els.map(el=>el.dataset.agent)),team);
   assert.equal(await modal.locator('#tAsk').textContent(),t.question);
   assert.equal(await modal.locator('[data-step]').count(),3);
   assert(await modal.evaluate(d=>d.scrollWidth<=d.clientWidth+1));
   await page.keyboard.press('Escape');
   await modal.waitFor({state:'hidden'});
 }
 // A real file:// offline load with all network requests blocked.
 const offline=await browser.newPage();const external=[];offline.on('pageerror',e=>errors.push(e.message));await offline.route(/^https?:/,r=>{external.push(r.request().url());return r.abort();});
 await offline.goto(require('node:url').pathToFileURL(path.join(root,'signal/gtm/china-top10-brief.html')).href);await offline.locator('#focus').waitFor();await offline.locator('#companyTabs a').nth(1).click();await offline.click('#language');await offline.locator('#s-people').waitFor();assert.deepEqual(external,[]);
 // Small, low-height navigation: internal scrolling, touch targets, closing and focus return.
 await page.setViewportSize({width:320,height:480});
 for(const route of ['/signal/','/signal/gtm/']){
  await page.goto(base+route);await page.locator('.menu-toggle').click();
  const m=await page.locator('#site-nav').evaluate(e=>({h:e.getBoundingClientRect().height,links:[...e.querySelectorAll(':scope > a')].map(a=>{const b=a.getBoundingClientRect();return [b.width,b.height]})}));
  assert(m.h<=216+2);assert(m.links.every(([w,h])=>w>=43&&h>=43));await page.keyboard.press('Escape');assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
 }
 // Interactive layer: charts, industry/city filters, Google map, logos and official links.
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/signal/gtm/');await page.locator('#gx-dash .gx-bar-row').first().waitFor();
 assert.equal(await page.locator('#gx-dash .gx-bar-row').count(),10);await page.click('[data-gx-view="all"]');assert.equal(await page.locator('#gx-dash .gx-bar-row').count(),data.accounts.length);
 assert.equal(await page.locator('#gx-dash .gx-card').count(),data.accounts.length);assert(await page.locator('#gx-dash iframe[src*="google.com/maps"]').count()===1);
 await page.locator('#gx-dash [data-gx-city="Shenzhen"]').click();const sz=await page.locator('#gx-dash .gx-card').count();assert(sz>0&&sz<data.accounts.length);assert((await page.locator('#gx-dash iframe').getAttribute('src')).includes('Shenzhen'));
 await page.locator('#gx-dash [data-gx-clear]').click();await page.locator('#gx-dash [data-gx-ind]').first().click();assert(await page.locator('#gx-dash .gx-card').count()<data.accounts.length);await page.locator('#gx-dash [data-gx-clear]').click();
 await page.locator('#gx-dash .gx-bar-row').first().click();await page.locator('#company .gx-brand').waitFor();assert(await page.locator('#company .gx-radar svg').count()===1);assert(await page.locator('#s-nodes .gx-cmap iframe').count()===1);
 assert.deepEqual(errors,[]);await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({accountViews:60,sections:300,profiles:3,layout,offline:'passed',csv:'passed',fullscreen:'passed',errors},null,2));console.log('PASS: 60 account/language/profile views, 300 section checks, 4 widths, CSV, fullscreen, offline, interactive charts/map/logos');
})().catch(e=>{console.error(e);process.exit(1)});
