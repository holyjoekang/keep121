/* Run against a static server. PLAYWRIGHT_EXECUTABLE may select installed Chrome locally. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const ops=require('../signal/assets/signal-ops.js');
const base=process.env.QA_BASE_URL||'http://127.0.0.1:4173';
const feed=JSON.parse(fs.readFileSync(path.join(__dirname,'../signal/signals.json'),'utf8'));
const out=path.resolve(process.env.QA_OUTPUT||'qa-signal');fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE}:{})});
 const results=[];
 for(const width of [390,768,1440,320]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/signal/',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelectorAll('#cards .card').length>0);
  assert.equal(await page.locator('#mTotal').textContent(),String(feed.signals.filter(x=>ops.active(x,new Date().toISOString())).length));
  assert(await page.locator('#feedStatus').textContent().then(x=>x.includes('00:00 / 12:00 KST')));
  await page.waitForFunction(()=>document.querySelectorAll('#cards .card.sx-page').length>0);
  assert.equal(await page.locator('#cards .card:visible').count(),0,'main keeps full radar in its dedicated view');
  assert.equal(await page.locator('#simResults .sim-item:visible').count(),5,'main shows customer top five');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);assert(!overflow,width+' horizontal overflow');
  const toggle=page.locator('header button:is(.menu-toggle,.menu,.menu-button)[aria-controls],header button[aria-controls="menuPanel"]').first();
  if(await toggle.isVisible()){
   assert.equal(await toggle.getAttribute('aria-expanded'),'false');await toggle.click();
   assert.equal(await toggle.getAttribute('aria-expanded'),'true');
   const panel=page.locator('#'+await toggle.getAttribute('aria-controls'));
   const box=await panel.boundingBox();assert(box.height<=300&&box.height<=900*.45+2);
   await page.keyboard.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  }
  await page.locator('[data-preset="logistics"]').click();const first=await page.locator('#cards .score b').allTextContents();
  await page.locator('[data-preset="it"]').click();assert.notDeepEqual(await page.locator('#cards .score b').allTextContents(),first);
  for(const key of ['export','it','partner','strategy','institution','logistics','buy']){
   await page.locator('[data-preset="'+key+'"]').click();
   const expected=[...feed.signals].filter(x=>ops.active(x,new Date().toISOString())).sort((a,b)=>(a.ranks?.[key]?.rank||999)-(b.ranks?.[key]?.rank||999))[0];
   if(expected.ranks)assert.equal(await page.locator('#cards [data-view]').first().getAttribute('data-view'),expected.id,key+' browser/publisher ranking');
  }
  await page.locator('#simResults [data-preview]').first().click();
  assert(await page.locator('#briefDialog').isVisible());
  if(feed.schemaVersion===2){assert(await page.locator('.ops-evidence').isVisible());assert((await page.locator('#detail').textContent()).includes('공개 사실'));}
  await page.keyboard.press('Escape');assert(!(await page.locator('#briefDialog').isVisible()));
  await page.goto(base+'/signal/#radar-all',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.documentElement.classList.contains('sx-radar-full'));
  assert.equal(await page.locator('#cards .card:visible').count(),12);
  await page.locator('[data-sx-radar-more]').click();assert.equal(await page.locator('#cards .card:visible').count(),Math.min(feed.signals.length,36));
  await page.locator('#search').fill(feed.signals[feed.signals.length-1].company);
  assert(await page.locator('#cards .card:visible').count()>0);
  await page.locator('#search').fill('');await page.locator('#regionFilter').selectOption('중국');
  assert(await page.locator('#cards .card:visible').count()>0);
  await page.locator('#regionFilter').selectOption('');
  await page.locator('#cards .card:visible [data-save]').first().click();await page.reload({waitUntil:'networkidle'});
  assert.equal(await page.locator('#mSaved').textContent(),'1');
  await page.screenshot({path:path.join(out,'signal-'+width+'.png'),fullPage:width===1440});
  assert.deepEqual(errors,[]);results.push({width,result:'passed'});await page.close();
 }
 const q={company:'test',product:'물류',targetSector:'제조',focus:'중국',purpose:'sales'};
 const sample={...feed.signals[0],deadline:'2020-01-01',status:'active'};assert.equal(ops.score(sample,q,new Date().toISOString()).total,0);
 assert(!ops.active({...sample,status:'on-hold'},new Date().toISOString()));
 const ongoing={...feed.signals[0],deadline:null,opportunityKind:'ongoing-program',assessment:{demand:20,timing:15,access:15,value:10,evidence:10}};
 const s=ops.score(ongoing,q,new Date().toISOString());assert(s.p[1]<=8&&s.p[2]<=6);
 await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({count:feed.signals.length,results,ranking:'passed',expiry:'passed',ongoingCaps:'passed'},null,2));console.log(JSON.stringify(results));
})().catch(e=>{console.error(e);process.exit(1)});
