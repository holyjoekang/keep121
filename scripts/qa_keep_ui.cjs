/** Run with a local static server, Playwright on NODE_PATH and a Chromium browser. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4173';
const latest = JSON.parse(fs.readFileSync(path.join(root, 'expert/brief/latest.json'), 'utf8'));

async function visit(page, route) {
  const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  assert(response && response.ok(), route);
}

async function layout(page, route) {
  const width = await page.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollWidth]);
  assert(width[1] <= width[0] + 2, route + ' overflow ' + width);
}

async function menus(page, route) {
  const links = await page.locator('header a[href],nav a[href]').evaluateAll(links =>
    links.map(a => ({url: a.href, label: a.getAttribute('aria-label') || a.textContent.trim()})));
  for (const link of links) {
    const dest = new URL(link.url);
    if (dest.origin !== new URL(base).origin) continue;
    assert(link.label, route + ' unnamed navigation link');
    const filename = path.join(root, decodeURIComponent(dest.pathname), dest.pathname.endsWith('/') ? 'index.html' : '');
    assert(fs.existsSync(filename), route + ' missing ' + dest.pathname);
    if (dest.hash && !dest.hash.startsWith('#/')) {
      const id = decodeURIComponent(dest.hash.slice(1));
      if (dest.pathname === new URL(page.url()).pathname) {
        assert(await page.evaluate(id => !!document.getElementById(id), id), route + dest.hash);
      } else if (dest.pathname.startsWith('/expert/')) {
        const source = fs.readFileSync(filename,'utf8') + (/^\/expert\/(index\.html)?$/.test(dest.pathname) ? fs.readFileSync(path.join(root,'expert/landing.html'),'utf8') : '');
        assert(source.includes('id="' + id + '"') || source.includes("id='" + id + "'"), dest.pathname + dest.hash);
      }
    }
  }
}


/** Regression guard: opening successfully is not enough; mobile navigation must be compact. */
async function compactMenu(page, route) {
  const toggle = page.locator('header button:is(.menu-toggle,.menu,.menu-button)[aria-controls],header button[aria-controls="menuPanel"]').first();
  if (!(await toggle.count()) || !(await toggle.isVisible())) return;
  const id = await toggle.getAttribute('aria-controls');
  const panel = page.locator('[id="' + id + '"]');
  if (!(await panel.count())) return;
  assert.equal(await toggle.getAttribute('aria-expanded'),'false',route+' initial state');
  assert(!(await panel.isVisible()),route+' menu initially hidden');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'),'true',route+' open state');
  const m = await panel.evaluate(el => {
    const r=el.getBoundingClientRect(), s=getComputedStyle(el);
    const links=[...el.querySelectorAll(':scope > a')].map(a=>{const b=a.getBoundingClientRect();return {w:b.width,h:b.height,x:b.x,display:getComputedStyle(a).display};});
    return {height:r.height,x:r.x,right:r.right,width:innerWidth,vh:innerHeight,columns:s.gridTemplateColumns,display:s.display,links};
  });
  assert(m.height<=Math.min(300,m.vh*.45)+2,route+' excessive menu height '+JSON.stringify(m));
  assert(m.x>=-1 && m.right<=m.width+1,route+' menu overflows');
  assert.equal(m.display,'grid',route+' menu must use compact grid');
  assert.equal(m.columns.trim().split(/\s+/).length,2,route+' two columns required');
  assert(m.links.length>0 && m.links.every(a=>a.display!=='none'&&a.w>=43&&a.h>=43),route+' hidden or undersized menu links');
  if(m.links.length===8 && m.vh>=600) assert(m.height<=210,route+' eight links should fit in four compact rows');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'),'false',route+' close state');
  assert(!(await panel.isVisible()),route+' menu closed');
  console.log(route+' compact menu '+Math.round(m.height)+'px / '+m.width+'px viewport');
}

async function run() {
  const browser = await chromium.launch(process.env.QA_CHROME ? {executablePath:process.env.QA_CHROME} : {channel:'chrome'});
  try {
    const page = await browser.newPage();
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      // Deterministic fixture only for thumbnail layout/interaction; source photos are remote.
      if (url.hostname === 'images.pexels.com') return route.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240"><rect width="360" height="240" fill="#45627e"/></svg>'});
      if (url.origin !== new URL(base).origin) return route.abort();
      if (!process.env.QA_FROM_DISK) return route.continue();
      const file = path.join(root, decodeURIComponent(url.pathname), url.pathname.endsWith('/') ? 'index.html' : '');
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({status:404,body:'Not found'});
      const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml'};
      return route.fulfill({path:file,contentType:types[path.extname(file)] || 'application/octet-stream'});
    });
    const shared = ['/expert/', '/expert/brief/', '/expert/demos/', '/expert/templates.html', '/home/', '/signal/'];
    const family = ['/news/', '/trend/', '/guide/'];
    const changed = process.argv.slice(2).filter(f => /\.html$/.test(f) && !/^(content\/|brand\/)|\/landing\.html$/.test(f)).map(f => '/' + f.replace(/index\.html$/, ''));
    for (const width of [390,768,1440]) {
      await page.setViewportSize({width,height:900});
      for (const route of new Set([...shared, ...family, ...changed, '/signal/learn/', '/signal/learn/board/', '/signal/sales-lab/'])) {
        await visit(page,route);
        if (route === '/expert/') {
          await page.locator('#network a[href="brief/"]').waitFor();
          const orbit = page.locator('.profile-orbit[data-orbit-ready="true"]');
          await orbit.waitFor();
          assert.equal(await orbit.locator('.orbit-card').count(),12);
          assert.equal(await orbit.locator('.orbit-card[tabindex="0"]').count(),1);
          await orbit.locator('.orbit-nav').last().click();
          const active=await orbit.getAttribute('data-active');
          assert.equal(active,'mentor');
          assert.equal(await orbit.locator('.orbit-card[tabindex="0"]').getAttribute('href'),'demos/mentor/');
          await orbit.locator('.orbit-nav').first().click();
          assert.equal(await orbit.getAttribute('data-active'),'academic');
          assert.equal(await orbit.locator('.orbit-play').getAttribute('aria-pressed'),'false');
          const heroCard=orbit.locator('.orbit-card[tabindex="0"]');
          await page.waitForFunction(()=>document.querySelector('.orbit-card[tabindex="0"] img')?.naturalWidth>0);
          const orbitBox=await orbit.boundingBox();
          assert(orbitBox.x>=0 && orbitBox.x+orbitBox.width<=width+1);
          assert(await heroCard.locator('.orbit-career strong').textContent());
          await page.emulateMedia({reducedMotion:'reduce'});
          await page.waitForFunction(()=>document.querySelector('.orbit-play')?.disabled);
          await orbit.locator('.orbit-nav').last().click();
          assert.equal(await orbit.getAttribute('data-active'),'mentor');
          await page.emulateMedia({reducedMotion:'no-preference'});
          await page.waitForFunction(()=>!document.querySelector('.orbit-play')?.disabled);
          if(width===1440){
            await orbit.locator('.orbit-play').click();
            await page.mouse.move(0,0);
            await page.waitForFunction(()=>document.querySelector('.profile-orbit')?.dataset.active==='executive',{},{timeout:8000});
            await orbit.locator('.orbit-play').click();
          }
          console.log(width+'px: 12 Three.js profiles, manual rotation, image, career, motion preference passed');

          assert.deepEqual(await page.locator('#showcase .study').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),['mjsong/','bycho/','harry/']);
          assert.deepEqual(await page.locator('[data-profile-type="global"] .study').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),['bycho/','harry/']);
          assert.equal(await page.locator('[name="profileEdition"]').inputValue(),'한국어 프로필 (기본)');
          const toggle = page.locator('.menu-toggle');
          if (await toggle.isVisible()) {
            await toggle.click();
            assert.equal(await toggle.getAttribute('aria-expanded'),'true');
            await page.keyboard.press('Escape');
            assert.equal(await toggle.getAttribute('aria-expanded'),'false');
          }
        }
        if (route === '/signal/') {
          await page.locator('#cards [data-view]').first().waitFor({state:'attached'});
          await page.waitForFunction(() => document.querySelector('#cards .card[data-sx]') && document.querySelector('#sxStats b') && document.querySelector('#sxCases .sx-case'));
          assert(!(await page.locator('#dashboard').isVisible()), 'Signal main hides full radar');
          await page.waitForFunction(() => document.querySelector('#pricing .cm-plans article') && document.querySelector('#contact #cmForm') && document.documentElement.dataset.cmReady === '1');
          await require('./qa_solutions.cjs')(page,width);
          assert.equal(await page.locator('#why .cm-qa article').count(),5,'Signal buyer questions');
          assert.equal(await page.locator('#why .cm-table tbody tr').count(),6,'Signal global comparison');
          assert.equal(await page.locator('#services .cm-layers article').count(),3,'Signal service layers');
          assert.equal(await page.locator('#pricing .cm-plans article').count(),4,'Signal subscription plans');
          assert.equal(await page.locator('#voucher .cm-vouch article').count(),3,'Signal voucher examples');
          assert.equal(await page.locator('#site-nav > a').count(),8,'Signal compact menu');
          assert.equal(await page.locator('#overview .cm-chapter').count(),6,'Signal home chapters');
          assert(await page.locator('#overview').isVisible() && !(await page.locator('#pricing').isVisible()) && !(await page.locator('#about').isVisible()),'Signal short home');
          await page.evaluate(() => { location.hash = 'pricing'; });
          await page.waitForFunction(() => document.documentElement.dataset.sxView === 'pricing');
          assert(await page.locator('#pricing .cm-viewbar').isVisible() && await page.locator('#voucher .cm-next a.cm-go[href="#about"]').isVisible(),'Signal topic view links to next topic');
          await page.locator('#pricing [data-bill="y"]').click();
          assert((await page.locator('#pricing .cm-plans .cm-amt').nth(2).textContent()).includes('2,990,000'),'Signal annual billing');
          await page.locator('#pricing [data-bill="m"]').click();
          await page.locator('#roiHours').fill('3');
          await page.locator('#roiCost').fill('30000');
          assert((await page.locator('#roiValue').textContent()).includes('360,000'));
          await page.locator('#roiHours').fill('0');
          assert.equal(await page.locator('#roiValue').textContent(),'0원');
          await page.evaluate(() => { location.hash = 'about'; });
          await page.waitForFunction(() => document.documentElement.dataset.sxView === 'about');
          assert(await page.locator('#about-expertise').isVisible() && await page.locator('#family .cm-fam-grid a').count() >= 7,'Signal company intro and Keep Family');
          await page.locator('#fontBtn').click();
          await page.locator('#fontPanel [data-size="large"]').click();
          assert.equal(await page.evaluate(() => document.documentElement.dataset.font),'large','Signal reading size');
          await page.locator('#fontPanel [data-size="normal"]').click();
          await page.keyboard.press('Escape');
          await page.evaluate(() => { location.hash = 'myprofile'; });
          await page.waitForFunction(() => !document.documentElement.dataset.sxView);
          for (const sel of ['#why .cm-qa','#why','#pricing .cm-plans','#voucher','#contact']) {
            const dims=await page.locator(sel).evaluate(el=>[el.clientWidth,el.scrollWidth]);
            assert(dims[1]<=dims[0]+2,'Signal commercial overflow '+sel+' '+dims);
          }
          for (const id of ['overview','why','services','how','myprofile','pricing','cases','gtm-intro','voucher','about','about-expertise','family','contact','export-voucher','subscriptions']) {
            assert.equal(await page.locator('#'+id).count(),1,'Signal unique route '+id);
          }

          assert((await page.locator('#cards .card:visible').count()) <= 5, 'Signal main radar shows Top 5');
          for (const entry of ['.hero a.sx-learn', '#site-nav > a.cm-top[href="/signal/learn/"]','footer a[href="/signal/learn/"]']) {
            const hub = page.locator(entry);
            assert.equal(await hub.getAttribute('href'), '/signal/learn/', 'Course hub '+entry);
            if(entry.startsWith('.hero'))assert(await hub.isVisible());
          }
          for(const target of ['/signal/book/', '/signal/sales-lab/', '/signal/learn/board/', 'ax/']) {
            assert.equal(await page.locator('#site-nav > a[href="/signal/learn/"] + .cm-dd a[href="'+target+'"]').count(),1,'Course menu '+target);
          }
          for(const target of ['/signal/book/','/signal/sales-lab/'])assert.equal(await page.locator('footer a[href="'+target+'"]').count(),1);
          assert.equal(await page.locator('.cm-origin a[href="/signal/book/"]').count(),1);
          const menu = page.locator('.menu-toggle');
          if (await menu.isVisible()) {
            await menu.click();
            assert.equal(await menu.getAttribute('aria-expanded'),'true');
            await page.keyboard.press('Escape');
            assert.equal(await menu.getAttribute('aria-expanded'),'false');
            await menu.click();
            await page.locator('#site-nav a.cm-top[href="#myprofile"]').click();
            assert.equal(await menu.getAttribute('aria-expanded'),'false');
          }
          for (const [key,label] of Object.entries({export:'수출 중소기업',it:'B2B 솔루션 스타트업',partner:'중국·아시아 진출 기업',strategy:'사업개발 컨설팅',institution:'창업지원기관'})) {
            await page.locator('[data-preset="'+key+'"]').click();
            assert((await page.locator('#simTitle').textContent()).includes(label));
            const count = await page.locator('#simResults [data-preview]').count();
            assert(count >= 1 && count <= 5, 'Signal immediate recommendations '+key);
            assert(decodeURIComponent(await page.locator('#pilotCta').getAttribute('href')).includes(label));
            await page.locator('#simResults [data-preview]').first().click();
            const preview = page.locator('#briefDialog');
            assert(await preview.isVisible());
            assert((await preview.textContent()).includes('구체적 제안 산출물'));
            assert((await preview.textContent()).includes('7일 실행 플랜'));
            await preview.locator('#closeBrief').click();
            assert(!(await preview.isVisible()));
          }
          await page.locator('#customProfile').click();
          assert(await page.locator('#profileConfig').evaluate(el => el.open));
          await page.locator('#company').fill('QA 테스트 회사');
          await page.locator('#profile button.primary').click();
          assert((await page.locator('#activeProfile').textContent()).includes('QA 테스트 회사'));
          assert(!(await page.locator('#profileConfig').evaluate(el => el.open)));
          await page.locator('[data-preset="logistics"]').click();
          const logistics = await page.locator('#cards .score b').allTextContents();
          await page.locator('[data-preset="it"]').click();
          assert((await page.locator('#activeProfile').textContent()).includes('솔루션 영업'));
          assert.notDeepEqual(await page.locator('#cards .score b').allTextContents(),logistics);
          await page.locator('[data-preset="buy"]').click();
          assert((await page.locator('#activeProfile').textContent()).includes('공급사·조달'));
          await page.evaluate(() => { location.hash = 'radar-all'; });
          await page.waitForFunction(() => document.documentElement.classList.contains('sx-radar-full'));
          assert(await page.locator('#sxTabs [data-sx-tab]').count() >= 2, 'Signal region tabs');
          while (await page.locator('[data-sx-radar-more]').count()) await page.locator('[data-sx-radar-more]').click();
          const last = page.locator('#cards [data-view]').last();
          await last.click();
          const dialog = page.locator('#briefDialog');
          assert(await dialog.isVisible());
          assert(await dialog.evaluate(el => el.open && el.matches(':modal')));
          const bounds = await dialog.boundingBox();
          assert(bounds.x >= -1 && bounds.y >= -1 && bounds.x + bounds.width <= width + 1);
          assert(bounds.y < 450, 'brief must appear in the current viewport');
          assert((await dialog.textContent()).includes('구매·SCM'));
          assert((await dialog.textContent()).includes('공급사 후보'));
          assert(await dialog.locator('a[href*="linkedin.com"]').count() >= 1);
          assert(await dialog.locator('a[href*="google.com/search"]').count() >= 2);
          const dw = await dialog.evaluate(el => [el.clientWidth,el.scrollWidth]);
          assert(dw[1] <= dw[0] + 2, 'brief horizontal overflow ' + dw);
          await page.keyboard.press('Escape');
          assert(!(await dialog.isVisible()));
          assert(await last.evaluate(el => document.activeElement === el), 'restore brief trigger focus');
          await page.locator('#industries .sx-view-back').click();
          await page.waitForFunction(() => !document.documentElement.classList.contains('sx-radar-full'));
          assert(await page.locator('#overview').isVisible() && await page.locator('#myprofile').isVisible() && !(await page.locator('#dashboard').isVisible()), 'Signal main story view');
          assert.equal(await page.locator('#sxCases .sx-case').count(), 3, 'Signal real cases');
          await page.evaluate(() => { location.hash = 'cases'; });
          await page.waitForFunction(() => document.documentElement.dataset.sxView === 'cases');
          await page.locator('#sxCases [data-sx-open]').first().click();
          assert(await dialog.isVisible(), 'Signal case opens brief');
          await dialog.locator('#closeBrief').click();
          // Export library: test the actual JSON, search, recommendation and detail at every shared width.
          await page.evaluate(() => { location.hash = 'export-success'; });
          await page.locator('#export-success #esQuery').waitFor({state:'visible'});
          const exportData=JSON.parse(fs.readFileSync(path.join(root,'signal/export-cases.json'),'utf8'));
          const cards=page.locator('#esResults .es-card');
          const query=page.locator('#esQuery');
          assert.equal(exportData.cases.length,100,'export library target');
          const companyKey=name=>name.normalize('NFKC').toLowerCase().replace(/주식회사|농업회사법인|유한회사|\(주\)|\(유\)/g,'').replace(/[\s\p{P}]/gu,'');
          assert.equal(companyKey('섬진강의 봄'),companyKey('섬진강의봄'),'export normalized duplicate regression');
          assert.equal(new Set(exportData.cases.map(c=>companyKey(c.company))).size,100,'export unique normalized companies');
          const visibleCases=exportData.cases.filter(c=>c.selectionStatus==='verified');
          assert(exportData.types.every(t=>t.count===10),'export ten per type');
          assert(visibleCases.length>0,'export verified subset');
          assert.equal(await cards.count(),visibleCases.length,'only verified cases rendered');
          assert.deepEqual(await cards.locator('.es-outcome-kind').allTextContents(),visibleCases.map(c=>'성과 유형: '+c.outcomeKind),'export outcome kinds visible before opening detail');
          assert.deepEqual(await cards.locator('.es-source-date').allTextContents(),visibleCases.map(c=>'발행일: '+c.date),'export publication dates separately visible');
          assert.deepEqual(await cards.locator('.es-checked-date').allTextContents(),visibleCases.map(c=>'확인일: '+c.checkedAt),'export verification dates separately visible');
          assert.deepEqual(await cards.locator('.es-card-ft .es-src').allTextContents(),visibleCases.map(c=>'성과 발생일: '+c.achievementDate),'export achievement dates visible separately');
          assert.deepEqual(await cards.locator('h4').allTextContents(),visibleCases.map(c=>c.company),'export default newest outcome first');
          assert(visibleCases.every((c,i)=>!i||visibleCases[i-1].achievementSort>=c.achievementSort),'export outcome date order');
          const pendingCases=exportData.cases.filter(c=>c.selectionStatus==='pending');
          for(const pending of pendingCases){await query.fill(pending.company);assert(!(await cards.locator('h4').allTextContents()).includes(pending.company),'pending company excluded: '+pending.company);}
          await page.locator('#esReset').click();
          assert((await page.locator('#export-success .es-kpi').textContent()).includes('실제 이용 기록 아닌 제안'),'Agent plans are not historical execution');
          assert.equal(await page.locator('#export-success [data-type]').count(),10,'export ten playbooks');
          assert.deepEqual(await page.locator('#export-success [data-type] em').allTextContents(),exportData.types.map(t=>`${visibleCases.filter(c=>c.type===t.name).length}/10건`),'export type verified counters');
          const sample=visibleCases[0];
          await query.fill(sample.company);
          assert.equal(await cards.count(),1,'export company search');
          const trigger=cards.first().locator('[data-case]');
          await trigger.click();
          const caseDialog=page.locator('#esDlg');
          assert(await caseDialog.isVisible(),'export detail visible');
          assert((await caseDialog.locator('#esDlgT').textContent()).includes(sample.company));
          assert.equal(await caseDialog.locator('.es-agents li').count(),7,'export seven agent roles');
          assert((await caseDialog.locator('.es-product-note').textContent()).includes('개별 계약 품목은 성과 원문을 확인하세요'),'profile product distinct from contract item');
          assert.equal(await caseDialog.locator('.es-fact .es-cite a').first().getAttribute('href'),sample.url);
          const evidenceLinks=await caseDialog.locator('.es-fact a[href]').evaluateAll(links=>links.map(el=>el.getAttribute('href')));
          assert.equal(evidenceLinks.filter(h=>h===sample.url).length,1,'primary source link rendered once');
          for(const href of new Set((sample.sourceLinks||[]).map(s=>s.url))) assert(evidenceLinks.includes(href),'supplemental evidence remains accessible '+href);
          const caseBounds=await caseDialog.boundingBox();
          assert(caseBounds.x>=-1 && caseBounds.x+caseBounds.width<=width+1,'export detail viewport');
          const caseDims=await caseDialog.evaluate(el=>[el.clientWidth,el.scrollWidth]);
          assert(caseDims[1]<=caseDims[0]+2,'export detail horizontal overflow '+caseDims);
          await page.keyboard.press('Escape');
          assert(!(await caseDialog.isVisible()),'export detail Escape closes');
          await query.fill('QA_NO_MATCH_20261213');
          assert.equal(await cards.count(),0,'export no match');
          await page.locator('#esReset').click();
          assert((await page.locator('#export-success .es-kpi').textContent()).includes('미검증 사례는 검색·추천 제외'),'pending visibility notice');
          assert((await page.locator('#export-success .es-kpi').textContent()).includes('공개 선정 수는 전수 독립검증 완료 수와 구분'),'selection versus independent audit notice');
          const pairCount=exportData.cases.filter(c=>c.sourcePairAudit).length;
          assert(exportData.cases.every(c=>Boolean(c.sourcePairAudit)===(c.selectionStatus==='verified')),'source-pair audit gate');
          const mijin=exportData.cases.find(c=>c.company==='미진화장품'&&c.selectionStatus==='verified'&&c.sourcePairAudit?.note.startsWith('118차'));
          if(mijin){assert.equal(mijin.country,'러시아');assert.equal(mijin.achievementSort,'2025-10-18');assert.equal(mijin.date,'2025-10-19');assert(mijin.fact.includes('51,000달러')&&mijin.fact.includes('선정 성과에서 제외'));await query.fill('미진화장품');assert.equal(await cards.count(),1,'restored Mijin searchable');await page.locator('#esReset').click();}
          assert((await page.locator('#export-success .es-note').first().textContent()).includes('원문쌍 재열람이 100건에 도달해도'),'pair count is not final verification');
          const restoredMojeon=exportData.cases.find(c=>c.company==='모전기공'&&c.selectionStatus==='verified');
          if(restoredMojeon){assert(restoredMojeon.sourcePairAudit?.website===restoredMojeon.website&&restoredMojeon.sourcePairAudit?.source===restoredMojeon.url,'restored exhibition source pair'); assert.equal(restoredMojeon.achievementSort,'2025-04-30'); assert.equal(restoredMojeon.date,'2025-05-02'); await query.fill('모전기공'); assert.equal(await cards.count(),1,'restored Mojeon searchable'); await page.locator('#esReset').click();}
          const restoredInsam=exportData.cases.find(c=>c.company==='금산인삼주'&&c.selectionStatus==='verified'); if(restoredInsam){assert(restoredInsam.sourcePairAudit?.website===restoredInsam.website&&restoredInsam.sourcePairAudit?.source===restoredInsam.url,'restored government case source pair'); assert.equal(restoredInsam.achievementSort,'2025-11-21'); assert(restoredInsam.fact.includes('합산하지 않음'));}
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('원문 재접근이 실패한 최신 성과는 이전 기록으로 보존하되, 직접 재확인한 성과 기간으로 정렬합니다.'),'accessible evidence period notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('현지화 제품의 실증용 선적은 유상 판매나 실증 성공과 구분합니다. 제품별 매출과 법인 전체 수출액, 공동 계약의 개별 기업 배분액도 구분합니다.'),'localization shipment, sales and consortium attribution');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('108차 기술·인증 수출 원문 재검증: 해외 연결매출과 개별 국가·제품 실적, 인허가와 실제 출하를 구분합니다.'),'technical export attribution notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('109차 전시회·상담회 검증: 상담액·MOU·공동 계약 총액과 개별 확정계약·현장 판매·실제 출고를 구분합니다.'),'exhibition outcome attribution notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('110차 해외 거점 구축 검증: 현지법인 총매출과 내부거래 제거 후 연결 순매출, 한국 본사 수출매출을 합산하지 않습니다.'),'overseas hub revenue attribution notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('111차 정부지원 활용 검증: 지원 선정·상담 실적은 확정 계약·선적·실현 수출액과 구분하며, 공동 계약 총액은 개별 기업 실적이 아닙니다.'),'government support outcome attribution notice');
          for(const c of exportData.cases.filter(c=>c.type==='정부지원 활용'&&c.selectionStatus==='pending')){assert(c.selectionReason.includes('공개 제외')&&!c.sourcePairAudit,'government support pending audit provenance');}
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('112차 디지털·서비스 수출 검증: 소프트웨어 공급계약·구축·유상 사용·실현 매출을 구분하며, 연결 해외매출을 본사 직수출이나 특정 고객의 매출로 보지 않습니다.'),'digital service stage attribution notice');
          for(const c of exportData.cases.filter(c=>c.type==='디지털·서비스 수출'&&c.selectionStatus==='pending')){assert(c.selectionReason.includes('공개 제외')&&!c.sourcePairAudit,'digital service pending evidence');}
          const manna=exportData.cases.find(c=>c.company==='맛나푸드'); if(manna){assert(manna.replacedCompany==='로킷헬스케어' && manna.selectionStatus==='verified' && manna.type==='현지 파트너 발굴' && manna.sourcePairAudit,'verified partner replacement provenance');}
          for(const c of exportData.cases.filter(c=>c.type==='전시회·상담회'&&c.selectionStatus==='pending')){assert(c.selectionReason.includes('공개 제외')&&!c.sourcePairAudit,'exhibition pending audit provenance');}
          const coreline=exportData.cases.find(c=>c.company==='코어라인소프트');
          if(coreline?.sourcePairAudit){assert.equal(coreline.achievementSort,'2026-09-30'); assert(coreline.fact.includes('소급하지 않음'));}
          const dymRestored=exportData.cases.find(c=>c.company==='동양메탈공업' && c.selectionStatus==='verified' && c.sourcePairAudit);
          if(dymRestored){await query.fill('동양메탈공업'); assert.equal(await cards.count(),1,'restored consortium case searchable'); await page.locator('#esReset').click();}
          const dym=exportData.cases.find(c=>c.company==='동양메탈공업' && c.selectionStatus==='pending');
          if(dym){assert(dym.selectionReason.includes('공개 제외') && !dym.sourcePairAudit,'localization pending audit rationale'); await query.fill('동양메탈공업'); assert.equal(await cards.count(),0,'pending localization search exclusion'); await page.locator('#esReset').click();}
          const sui=exportData.cases.find(c=>c.company==='수이스포츠(수이골프)' && c.selectionStatus==='pending');
          if(sui){assert(sui.selectionReason.includes('공개 제외'),'seller pending homepage rationale');}
          const dongkuk=exportData.cases.find(c=>c.company==='동국씨엠'&&c.selectionStatus==='verified');
          if(dongkuk){assert(dongkuk.type==='제품 현지화'&&dongkuk.replacedCompany==='비나우(퓌)'&&dongkuk.profile.includes('중견기업 해당'));assert.equal(dongkuk.achievementSort,'2026-06-30');assert(dongkuk.fact.includes('8억6209만 달러')&&dongkuk.fact.includes('귀속하지 않으며'));await query.fill('동국씨엠');assert((await cards.locator('h4').allTextContents()).includes('동국씨엠'),'new adaptation case searchable');await page.locator('#esReset').click();await query.fill('비나우');assert(!(await cards.locator('h4').allTextContents()).includes('비나우(퓌)'),'retired localization case excluded');await page.locator('#esReset').click();assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('국가별 사양 최적화와 판매량 증가가 확인되어도 기업 전체 수출액을 특정 현지화 제품의 매출로 귀속하지 않습니다.'),'localized sales attribution notice');}
          const anua=exportData.cases.find(c=>c.company==='더파운더즈(아누아)' && c.selectionStatus==='verified');
          if(anua){assert(anua.sourcePairAudit && anua.replacedCompany==='수이스포츠(수이골프)' && anua.type==='글로벌 전자상거래','same type seller replacement provenance'); assert.equal(anua.achievementSort,'2026-11-30'); await query.fill('더파운더즈'); assert.equal(await cards.count(),1,'replacement ecommerce case searchable'); await page.locator('#esReset').click(); await query.fill('수이스포츠'); assert(!(await cards.locator('h4').allTextContents()).includes('수이스포츠(수이골프)'),'retired seller excluded'); await page.locator('#esReset').click();}
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('국가별 행사 매출 증가율은 절대 매출액·법인 전체 수출실적과 구분하며, 중소·중견 규모 분류가 서로 다르면 근거와 한계를 표시합니다.'),'campaign and size classification evidence notice');
          const melaka=exportData.cases.find(c=>c.company==='멜라카' && c.selectionStatus==='verified');
          if(melaka){assert(melaka.sourcePairAudit && melaka.replacedCompany==='바이오바이오' && melaka.type==='전시회·상담회','same type exhibition replacement'); assert.equal(melaka.achievementSort,'2026-12-14'); assert(melaka.achievementDate.includes('상한일')&&melaka.fact.includes('합산하지 않음')); await query.fill('멜라카'); assert.equal(await cards.count(),1,'new exhibition case searchable'); await page.locator('#esReset').click(); await query.fill('바이오바이오'); assert(!(await cards.locator('h4').allTextContents()).includes('바이오바이오'),'retired case excluded'); await page.locator('#esReset').click();}
          const jncoceu=exportData.cases.find(c=>c.company==='제이앤코슈'&&c.selectionStatus==='verified'&&c.replacedCompany==='랩오투원');
          if(jncoceu){assert(jncoceu.sourcePairAudit&&jncoceu.type==='전시회·상담회');assert.equal(jncoceu.achievementSort,'2026-07-03');assert.equal(jncoceu.date,'2026-07-07');assert(jncoceu.fact.includes('57,000달러'));await query.fill('제이앤코슈');assert((await cards.locator('h4').allTextContents()).includes('제이앤코슈'),'restored J&Coceu searchable');await page.locator('#esReset').click();await query.fill('랩오투원');assert(!(await cards.locator('h4').allTextContents()).includes('랩오투원'),'retired LAB021 excluded');await page.locator('#esReset').click();}
          const mijinLatest=exportData.cases.find(c=>c.company==='미진화장품'&&c.sourcePairAudit?.note.startsWith('125차'));
          if(mijinLatest){assert.equal(mijinLatest.achievementSort,'2026-07-03');assert.equal(mijinLatest.date,'2026-07-07');assert(mijinLatest.fact.includes('200만 달러')&&mijinLatest.fact.includes('순수 수출액')&&mijinLatest.fact.includes('합산하지 않음'));await query.fill('미진화장품');assert((await cards.locator('h4').allTextContents()).includes('미진화장품'),'updated Mijin searchable');await page.locator('#esReset').click();assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('개발 및 수출의 복합 계약액은 개발비와 공급액 배분 미공개 시 순수 수출액으로 표시하지 않습니다.'),'mixed contract notice');}
          const lab021Hold=exportData.cases.find(c=>c.company==='랩오투원'&&c.selectionStatus==='pending');
          if(lab021Hold){assert(!lab021Hold.sourcePairAudit&&lab021Hold.selectionReason.includes('공개 제외')&&lab021Hold.sourceLinks.some(s=>s.url.includes('new.abb.com/news/detail/122553/')),'LAB021 counterparty export attribution hold');await query.fill('랩오투원');assert.equal(await cards.count(),0,'held LAB021 excluded from search');await page.locator('#esReset').click();assert(!(await cards.locator('h4').allTextContents()).includes('랩오투원'),'held LAB021 excluded from default results');}
          assert((await page.locator('#export-success .es-note').first().textContent()).includes('해외 기업과의 협력계약도 국내 공급이거나 해외 자회사 수주일 수 있으므로 한국 법인 수출 귀속이 확인되지 않으면 공개 선정에서 제외합니다.'),'domestic supply versus subsidiary export attribution notice');
          const lab021=exportData.cases.find(c=>c.company==='랩오투원' && c.selectionStatus==='verified');
          if(lab021){assert(lab021.sourcePairAudit && lab021.replacedCompany==='제이앤코슈' && lab021.type==='전시회·상담회','same type LAB021 replacement'); assert.equal(lab021.achievementSort,'2025-01-07'); assert.equal(lab021.date,'2025-01-09'); assert(lab021.fact.includes('320,000달러')&&lab021.fact.includes('합산하지 않음')); await query.fill('랩오투원'); assert.equal(await cards.count(),1,'LAB021 searchable'); await page.locator('#esReset').click(); await query.fill('제이앤코슈'); assert(!(await cards.locator('h4').allTextContents()).includes('제이앤코슈'),'retired J&Coceu excluded'); await page.locator('#esReset').click(); assert((await page.locator('#export-success .es-note').first().textContent()).includes('공급계약과 파트너십 계약, 기대 수출 효과를 분리하고 전시회 개최국을 실제 공급국으로 단정하지 않습니다.'),'contract and country distinction notice');}
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('시점이 다른 누적 서비스 수출계약은 중복 여부가 확인되기 전 합산하지 않습니다.'),'cumulative service contract notice');
          const laserssel=exportData.cases.find(c=>c.company==='레이저쎌' && c.selectionStatus==='verified');
          if(laserssel){assert(laserssel.sourcePairAudit && laserssel.replacedCompany==='서남','B2B replacement source-pair provenance');}
          const rokit=exportData.cases.find(c=>c.company==='로킷헬스케어' && c.selectionStatus==='pending');
          if(rokit){assert(rokit.selectionReason.includes('본문'),'pending source-body reason');}
          assert((await page.locator('#export-success .es-kpi').textContent()).includes(`원문쌍 재열람 ${pairCount}/${exportData.target}건 (전체 필수조건 검증과 별도)`),'source-pair audit count versus full verification');
          assert((await page.locator('#export-success .es-kpi').textContent()).includes('납품 완료는 수금 완료와 구분'),'delivery versus payment notice');
          assert((await page.locator('#export-success .es-kpi').textContent()).includes('첫 수출은 법인 최초 수출 기준'),'first export legal entity scope notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('해외 전시회 현장 판매량은 한국 법인의 통관 수출액 및 수금 완료와 구분합니다.'),'exhibition on-site sales versus customs export and collection notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('동일 구매자와의 반복 계약은 개별 계약별로 구분하며 최종 사용자가 공개되지 않으면 추정하지 않습니다.'),'repeat contracts and undisclosed end user attribution');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('상품별 매출 순위와 법인 실현 수출액을 구분하고, 법인 등록 이전의 브랜드 성장률은 별도 귀속 근거 없이는 산입하지 않습니다.'),'product rank and legal entity attribution');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('현지 매장 개점일과 후속 공급계약 체결일 및 재발표일을 구분합니다.'),'store opening versus contract and republication');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('후속 입점·인기 지표·순위 산정 기준이 불명확한 자료만으로 기존 실현 매출 성과일을 갱신하지 않습니다.'),'later platform evidence must not redate verified revenue');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('공식 기관 원문에 타사 문구가 섞이면 해당 법인의 본문만 근거로 사용하며 행사 기간 종료일은 개별 계약일이 아닙니다.'),'mixed company text and event period attribution');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('인증·MOU만으로는 선정하지 않습니다.'),'MOU and certification alone not eligible');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('공동 계약액은 개별 기업 실적과 구분합니다.'),'consortium amount attribution notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('정부 기술이전·실증 지원은 실제 해외 계약 및 이행과 구분합니다.'),'government technology transfer versus commercial outcome notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('플랫폼 판매매출은 통관 수출액과 구분합니다.'),'platform sales versus customs export value notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('발주 확보는 실제 선적·수금 완료와 구분합니다.'),'purchase order versus shipment and collection notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('주문 순위는 실현 매출과 구분합니다.'),'order ranking versus realized revenue notice');
           assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('상품별 매출 순위·증가율은 법인 전체 수출액이 아닙니다.'),'product sales metrics versus company export value notice');
           assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('수출탑 집계 기간과 포상일을 구분하고, 전체 수출액을 개별 국가 실적으로 보지 않습니다.'),'export award period and country attribution notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('총판 계약액은 확정 개별 발주·실현 매출과 구분합니다.'),'distribution contract versus order and realized revenue notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('전체 판매량과 목적국별 수출 물량은 구분합니다.'),'domestic plus export sales volume versus destination shipment notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('계약 체결은 유상 도입·현지 출시 완료와 구분합니다. 정확한 성과일 미공개 시 확인 상한일을 명시합니다.'),'contract completion versus paid deployment and date uncertainty notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('특정 국가의 첫 수출은 법인 최초 수출과 구분합니다.'),'destination first export is not company first export');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('해외 거점의 지역 매출과 한국 법인의 실제 수출액은 구분합니다.'),'regional revenue versus Korean company export amount');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('현지화 제품 매출은 법인 전체 수출액·국가별 통관 수출액과 구분합니다.'),'localized product revenue attribution notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('해외 직영법인 실현 매출과 한국 본사 통관 수출액은 구분하며 인수통합 비용도 확인합니다.'),'direct hub revenue and integration costs notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('해외 전체 매출은 개별 국가 또는 제품 매출과 구분합니다.'),'aggregate overseas revenue attribution notice');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('첫 수출 계약과 후속 실제 수출의 국가·시점은 별도로 확인합니다.'),'first export contract versus later shipment attribution');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('첫 해외 공급계약은 실제 선적·유상 공급 완료와 구분합니다.'),'first supply contract versus delivery');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('첫 해외 기술 수출계약은 기술·장비 도입 완료 및 후속 사업 전망과 구분합니다.'),'first technology export versus deployment and future project');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('첫 해외 소프트웨어 라이선스 계약은 계정 활성화·유상 도입·실현 매출과 구분합니다.'),'first software license contract versus activation and realized revenue');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('날짜가 명시된 관련 기관 발표는 기업 원문 게시일이나 실제 계약일과 구분합니다.'),'dated related source versus actual contract and company publication');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('최초 상업 수출매출은 이전 임상용 제품 보급·국가별 통관 수출액·수금과 구분합니다.'),'first commercial export revenue versus clinical supply and collections');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('샘플링 규모 첫 수출 계약은 무상 샘플·확정 재주문·실현 매출과 구분합니다.'),'sample scale export versus repeat orders and revenue');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('첫 유료 컨설팅 수출과 후속 구독 매출의 발생 시점은 구분하고, 기관 발표의 입금 기록은 독립 회계·은행 증빙과 구분합니다.'),'first paid service export versus recurring revenue and independent collection proof');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('첫 간접 수출과 첫 직접 수출계약은 구분하며, 수출 신인왕 포상일은 최초 거래일이 아닙니다.'),'indirect/direct first export and award date distinction');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('협회 회원사소식의 언론 재게시일과 실제 수출일을 구분하며, 수량이 다른 후속 보도는 동일 계약 여부가 확인되기 전 합산하지 않습니다.'),'secondary quantity report and republication distinction');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('행사 중간 판매량 증가율은 최종 집계·실현 매출·통관 수출액과 구분합니다.'),'interim sales volume versus final revenue');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('행사별 매출 증가율과 별도 기간 전체 수출실적은 합산하지 않으며, 포상일은 수출실적 발생일이 아닙니다.'),'campaign revenue versus separate export period');
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('선행 계약 납품 완료와 후속 발주를 별도로 기록하고, 입금 예정일을 실제 수금일로 보지 않습니다.'),'delivery vs reorder vs scheduled collections');
          for(const held of exportData.cases.filter(c=>c.selectionStatus==='pending')){await query.fill(held.company);assert(!(await cards.locator('h4').allTextContents()).includes(held.company),'pending company excluded from search: '+held.company);await page.locator('#esReset').click();}
          const sunam=visibleCases.find(c=>c.company==='서남');
          if(sunam){await query.fill(sunam.company);assert((await cards.locator('h4').allTextContents()).includes(sunam.company),'SuNAM searchable');await page.locator('#esReset').click();}
          const uniuni=visibleCases.find(c=>c.company==='유니유니');
          if(uniuni){await query.fill(uniuni.company);assert((await cards.locator('h4').allTextContents()).includes(uniuni.company),'UNIUNI searchable');await page.locator('#esReset').click();}
          assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('수출탑의 수상 구간은 정확한 수출액이 아니며, 판촉용 선적의 유상 여부가 불명확하면 별도로 표시합니다.'),'award threshold and promotional shipment note');
          const honest=visibleCases.find(c=>c.company==='허니스트');
          if(honest){assert(honest.sourcePairAudit && honest.replacedCompany==='담꽃' && honest.type==='정부지원 활용','same-type Honest replacement');assert.equal(honest.achievementSort,'2025-12-31');assert.equal(honest.date,'2026-12-17');assert(honest.fact.includes('368만 달러')&&honest.fact.includes('합산하지 않음'));await query.fill('허니스트');assert.equal(await cards.count(),1,'Honest searchable');await page.locator('#esReset').click();await query.fill('담꽃');assert(!(await cards.locator('h4').allTextContents()).includes('담꽃'),'retired Damccot excluded');await page.locator('#esReset').click();assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('연간 실제 수출실적은 발표 연도 및 별도 계약액과 구분하고, 국가별 배분이 없으면 전체 실적을 특정 국가에 귀속하지 않습니다.'),'annual exports attribution notice');}
          const sinjimoru=visibleCases.find(c=>c.company==='신지모루');
          if(sinjimoru){assert(sinjimoru.replacedCompany==='트루쿡' && sinjimoru.sourcePairAudit && sinjimoru.type==='글로벌 전자상거래');assert.equal(sinjimoru.achievementSort,'2026-10-31');assert(sinjimoru.fact.includes('2.8배')&&sinjimoru.fact.includes('법인 순매출'));await query.fill('신지모루');assert((await cards.locator('h4').allTextContents()).includes('신지모루'),'Sinjimoru searchable');await page.locator('#esReset').click();await query.fill('트루쿡');assert(!(await cards.locator('h4').allTextContents()).includes('트루쿡'),'retired Truecook excluded');await page.locator('#esReset').click();assert((await page.locator('#export-success .es-head > .es-note').textContent()).includes('플랫폼 거래액 증가율은 법인 순매출·통관 수출액·정산 및 수금과 구분합니다.'),'GMV distinction notice');}
          const innohas=visibleCases.find(c=>c.company==='이노하스');
          if(innohas){assert.equal(innohas.achievementSort,'2026-09-30','Innohas export period');await query.fill(innohas.company);assert((await cards.locator('h4').allTextContents()).includes(innohas.company),'Innohas searchable');await page.locator('#esReset').click();}
          const tabs=page.locator('#export-success [data-type]');
          assert.equal(await tabs.count(),10,'all export type filters');
          for(let i=0;i<await tabs.count();i++){
            const tab=tabs.nth(i), type=await tab.getAttribute('data-type');
            await tab.click();
            assert.equal(await cards.count(),visibleCases.filter(c=>c.type===type).length,'export type filter '+type);
            await page.locator('#esReset').click();
          }
          await page.locator('#esIndustry').selectOption(sample.industry);
          await page.locator('#esCountry').selectOption(sample.country);
          assert.equal(await cards.count(),visibleCases.filter(c=>c.industry===sample.industry && c.country===sample.country).length,'export exact profile matches');
          await page.locator('#esMode').click();
          const expected=visibleCases.map(c=>({name:c.company,score:Number(c.industry===sample.industry)+Number(c.country===sample.country)})).filter(c=>c.score>0).sort((a,b)=>b.score-a.score);
          assert.deepEqual(await cards.locator('h4').allTextContents(),expected.map(c=>c.name),'export profile ranking order');
          await page.locator('#esReset').click();
          assert.equal(await cards.count(),visibleCases.length,'export reset');
          await layout(page,'/signal/#export-success');
          console.log(width+'px: export search, type, recommendation, detail and layout passed');
          await page.evaluate(() => { location.hash = 'my-workspace'; });
          await page.waitForFunction(() => document.documentElement.dataset.sxView === 'my-workspace');
          assert(await page.locator('#workspace').isVisible() && !(await page.locator('#overview').isVisible()), 'Signal workspace view');
          await page.locator('[data-preset="strategy"]').evaluate(el => el.click());
          await page.evaluate(() => { location.hash = 'radar-all'; });
          await page.waitForFunction(() => document.documentElement.classList.contains('sx-radar-full'));
          await page.locator('#cards [data-view]').first().click();
          assert((await dialog.textContent()).includes('시장조사'));
          await dialog.locator('#closeBrief').click();
          assert(!(await dialog.isVisible()));
          await page.locator('[data-preset="logistics"]').evaluate(el => el.click());
          await page.reload();
          await page.locator('#cards [data-view]').first().waitFor({state:'attached'});
          assert((await page.locator('#activeProfile').textContent()).includes('한빛 글로벌로지스'));
          console.log(width + 'px: Signal persona, menu, brief modal, contact search and persistence passed');
        }
        if (route.startsWith('/signal/book/') || route.startsWith('/signal/learn/') || ['/signal/sales-lab/','/signal/ax/'].includes(route)) {
          assert.equal(await page.locator('.ks-school a').count(),5,route+' learning links');
          assert.equal(await page.locator('.ks-school a[aria-current="page"]').count(),1);
          const bounds=await page.locator('.ks-school a').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().width));
          assert(bounds.every(v=>v>=43),route+' learning links touch size');
        }
        if (route === '/signal/learn/') {
          assert.equal(await page.locator('.unit').count(),8);
          assert.equal(await page.locator('.period').count(),16);
          await page.locator('#days [data-day="2"]').click();
          assert.equal(await page.locator('.unit:visible').count(),4);
          await page.locator('.unit[data-module="5"] summary').click();
          const target=page.locator('.period[data-key="5-0"]');
          assert.equal(await target.getAttribute('href'),'../sales-lab/#/lesson/5/1');
          await target.click();
          await page.locator('#panel[open]').waitFor();
          assert((await page.locator('#panel').textContent()).includes('실효 단가 비교'));
          await page.locator('#panel [data-action="done"]').click();
          await visit(page,route);
          assert.equal(await page.locator('#done').getAttribute('value'),'1');
          await page.evaluate(()=>localStorage.removeItem('ks.saleslab.v1'));
          await page.locator('#days [data-day="1"]').click();
          await page.waitForFunction(()=>document.querySelector('.poster img')?.naturalWidth>0);
        }
        if (route === '/signal/learn/board/') {
          assert.equal(await page.locator('iframe,object,embed').count(),0);
          const offsite=await page.locator('main a[href]').evaluateAll(links=>links.filter(a=>a.origin!==location.origin).map(a=>a.hostname));
          assert(offsite.every(site=>site==='code.visualstudio.com'),'course resources must be served directly');
          assert.equal(await page.locator('.column').count(),20);
          assert.equal(await page.locator('.item').count(),139);
          assert.equal(await page.locator('.item[data-kind="수강생 예시"]').count(),32);
          assert.equal(await page.locator('.column [data-file]').count(),52);
          assert.equal(await page.locator('#section-11 .item[data-kind="MD"]').count(),3);
          assert.equal(await page.locator('.download-row [data-file]').count(),52);
          assert.equal(await page.locator('.item template').evaluateAll(ts=>ts.filter(t=>!t.content.textContent.trim()).length),0);
          await page.locator('#promptLink').click();
          await page.locator('#promptLink[aria-current="page"]').waitFor({timeout:5000});
          assert.equal(await page.locator('.item:visible').count(),44);
          await page.locator('#query').fill('지휘하는 순서를 표로');
          const visible=page.locator('.item:visible');
          assert.equal(await visible.count(),1);
          await visible.locator('.inspect').click();
          await page.locator('#reader[open]').waitFor();
          assert((await page.locator('#paper').textContent()).includes('실행로그.md'));
          await page.keyboard.press('Escape');
          await page.locator('#reader[open]').waitFor({state:'detached'});
          await page.locator('#reset').click();
          await page.locator('#kind').selectOption({label:'XLSX'});
          assert.equal(await visible.count(),7);
          await page.locator('#col').selectOption('7');
          assert.equal(await visible.count(),2);
          await page.locator('#query').fill('근거표');
          await page.locator('#card-7-9 .inspect').click();
          assert((await page.locator('#paper').textContent()).includes('▣'));
          await page.locator('#closeReader').click();
          await page.locator('#reset').click();
          await page.locator('.groups [data-group="two"]').click();
          assert.equal(await page.locator('.column:visible').count(),5);
          await page.locator('#reset').click();
          await layout(page,route+' catalog');
          await page.locator('#downloadsLink').click();
          await page.locator('#downloads').waitFor();
          if(width===1440){
            const [download]=await Promise.all([
              page.waitForEvent('download',{timeout:60000}),
              page.locator('[data-file="all"]').click()
            ]);
            const file=await download.path();
            require('node:child_process').execFileSync('python3',['-c',[
              'import sys,zipfile,hashlib,io',
              'z=zipfile.ZipFile(sys.argv[1])',
              'assert len(set(z.namelist()))==21 and z.testzip() is None',
              'slides=z.read("영업Agent강의안.zip")',
              'assert hashlib.sha256(slides).hexdigest()=="6f7b143505908ed63b8c87e58adabd2e85260085e8b963c1f99dededafe0e7e3"',
              'assert len([n for n in zipfile.ZipFile(io.BytesIO(slides)).namelist() if n.endswith(".pdf")])==14',
              'assert sum(n.endswith(".html") for n in z.namelist())==7'
            ].join('\n'),file]);
            await download.delete();
          }
          await layout(page,route+' downloads');
          await page.locator('#catalogLink').click();
          await page.locator('#shelf').waitFor();
          assert.equal(await page.locator('.column:visible').count(),20);
        }
        if (route === '/signal/ax/') {
          assert(await page.locator('#lab a[href="/signal/sales-lab/"]').isVisible());
        }
        if (route === '/signal/sales-lab/') {
          assert.equal(await page.locator('h1').textContent(), 'AI 플러스 해외영업');
          assert.equal(await page.locator('#view .cover').count(), 4);
          assert(await page.locator('#view .cardOpen[data-id="1"]').isVisible());
          await page.locator('#tabs [data-id="2"]').click();
          assert(await page.locator('#view .cardOpen[data-id="5"]').isVisible());
          assert.equal(await page.locator('#view .cover').count(), 4);
          assert.equal(await page.locator('header .keep-ci').getAttribute('href'), '/signal/');
          assert(await page.locator('footer a[href$="/signal/book/"]').isVisible());
          await page.evaluate(() => { location.hash = '/schedule'; });
          await page.locator('#view .row').first().waitFor();
          assert.equal(await page.locator('#view .row').count(), 16);
          await page.evaluate(() => { location.hash = '/board'; });
          await page.locator('#view .cover').first().waitFor();
        }
        if (route.startsWith('/signal/book/')) {
          await page.locator('main[data-ready=true]').waitFor();
          assert.equal(await page.locator('h1').count(),1);
          assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://keep121.co.kr'+route);
          for (const href of await page.locator('main a[href]').evaluateAll(links => links.map(el=>el.href))) {
            const dest=new URL(href);
            if (dest.origin!==new URL(base).origin) continue;
            const target=path.join(root,decodeURIComponent(dest.pathname),dest.pathname.endsWith('/')?'index.html':'');
            assert(fs.existsSync(target), route+' missing workbook destination '+dest.pathname);
          }
          if (route === '/signal/book/') {
            assert(await page.locator('.cover .gs-actions a[href="/signal/sales-lab/"]').isVisible());
            assert.equal(await page.locator('.gs-card').count(),11);
            assert.equal(await page.locator('.steps button').count(),5);
            assert.equal(await page.locator('.team-pick button').count(),7);
            await page.locator('[data-part="build"]').click();
            assert.equal(await page.locator('#lesson .jump a').count(),3);
            await page.locator('[data-lesson=ch08]').click();
            assert.equal(await page.locator('#lesson .gs-btn').first().getAttribute('href'),'ch08.html');
            await page.waitForFunction(()=>document.querySelector('.cover img')?.naturalWidth>0);
          } else if (route.endsWith('/intro.html')) {
            assert.equal(await page.locator('.wb-toc li').count(),11);
          } else {
            const chapter=path.basename(route,'.html');
            const book=JSON.parse(fs.readFileSync(path.join(root,'signal/book/content/global-sales-book.json'),'utf8'));
            const count=book.chapters.find(c=>c.id===chapter).exercises.length;
            assert.equal(await page.locator('.wb-lab').count(),count);
            assert.equal(await page.locator('.wb-outs').count(),count);
            await page.waitForFunction(()=>document.querySelector('.bridge img')?.naturalWidth>0);
            if (chapter==='ch06') await page.locator('#field .fact').waitFor();
          }
        }
        if (shared.includes(route) || family.includes(route) || route.startsWith('/signal/book/')) {
          const logo = page.locator('header .keep-ci').first();
          await logo.waitFor({state:'visible'});
          assert((await logo.locator('svg').first().boundingBox()).width >= 24);
        }
        await layout(page,route);
        if (width !== 1440) await compactMenu(page,route);
        if (width === 1440) await menus(page,route);
      }
      for (const p of [...latest.profiles,...latest.showcases]) {
        const demo = latest.profiles.includes(p);
        const route = '/expert/' + (demo ? 'demos/' : '') + p.slug + '/';
        await visit(page,route);
        const card = page.locator('#daily-brief');
        await page.waitForFunction(action => document.querySelector('[data-action]')?.textContent.includes(action),p.summary.action);
        assert.equal(await card.getAttribute('data-person'),p.profileId);
        assert((await page.locator(p.anchorHref).textContent()).includes(p.anchor), route + ' activity match');
        assert.equal(await card.locator('[data-signal]').textContent(),p.summary.signal);
        await layout(page,route);
        if (width !== 1440) await compactMenu(page,route);
        if(p.language==='en') {
          assert.equal(await page.locator('html').getAttribute('lang'),'en');
          const image=page.locator('.harry-photo img');
          await image.waitFor();
          assert(await image.evaluate(i=>i.complete && i.naturalWidth>0));
          const menu=page.locator('.menu-toggle');
          if(await menu.isVisible()){await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');}
        }
        if (demo) {
          const portrait = await page.locator('.hero-layout .portrait img').boundingBox();
          assert(portrait.height <= portrait.width * 1.55,route + ' portrait ratio');
          if (width === 1440) {
            const copy = await page.locator('.hero-copy').boundingBox();
            const summary = await card.boundingBox();
            assert(summary.x >= copy.x + copy.width - 1 && summary.y < copy.y + copy.height, route + ' summary column');
          }
        }
        if (width === 1440) await menus(page,route);
        assert.equal(await card.locator('h2').textContent(),(p.language === 'en' ? 'Daily Brief for ' + p.name : p.name + '님을 위한 Daily Brief'));
        const index = card.locator('.daily-index');
        await index.locator('summary').click();
        assert.equal(await index.locator('li a').count(),10);
        const last = index.locator('li a').last();
        const tenthTitle = await last.textContent();
        const issueDay = p.issueDate || latest.date;
        assert.equal(new URL(await last.getAttribute('href'), page.url()).searchParams.get('date'), issueDay, route + ' personal card issue date');
        await last.click();
        await page.waitForFunction(name => document.querySelector('.issue')?.textContent.includes(name),p.name);
        assert.equal(await page.locator('h1').textContent(),(p.language === 'en' ? 'Daily Brief for ' + p.name : p.name + '님을 위한 Daily Brief'));
        assert.equal(await page.locator('.trend-row').count(),10);
        assert.equal(await page.locator('.trend-source a[href^="https://"]').count(),10);
        assert.equal(await page.locator('#trend-10 h4').textContent(),tenthTitle);
        assert(new URL(page.url()).hash === '#trend-10');
        assert.equal(new URL(page.url()).searchParams.get('date'), issueDay, route + ' reader issue date');
        if(latest.rolling && latest.updatedProfiles.includes(p.profileId)) {
          const dates = await page.locator('.trend-updated').evaluateAll(nodes=>nodes.map(n=>n.dateTime));
          assert.equal(dates.length,10,route + ' update labels');
          assert.equal(dates[0],issueDay,route + ' newest update');
          assert.deepEqual(dates,[...dates].sort().reverse(),route + ' update ordering');
        }
        await page.waitForFunction(() => { const r=document.getElementById('trend-10').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; });
        assert.equal(await page.locator('.match-note a').textContent(),p.anchor);
        assert.equal(await page.locator('#profileBack').getAttribute('href'),'./#daily-brief');
        await layout(page,route+'brief.html');
      }
      await visit(page,'/expert/bycho/');
      assert.equal(await page.locator('html').getAttribute('lang'),'ko');
      for(const lang of ['en','zh']){
        await page.locator('.global-language a[data-lang="'+lang+'"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'),lang);
        assert.equal(await page.locator('.global-language [aria-current="page"]').getAttribute('data-lang'),lang);
        assert.equal(await page.locator('#publications a[href="publications.html"]').count(),1);
        await layout(page,'Professor Cho '+lang+' profile');
        if (width !== 1440) await compactMenu(page,'Professor Cho '+lang);
        await page.locator('.global-language a[data-lang="ko"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'),'ko');
      }
      const harry=latest.showcases.find(p=>p.profileId==='harry-kang');
      await visit(page,'/expert/harry/');
      assert.equal(await page.locator('html').getAttribute('lang'),'en');
      assert.equal(await page.locator('h1').textContent(),harry.name);
      const activityKeys=['swimming','bass','theatre','boardgames'];
      const activityLabels={en:['Competitive swimming','Bass guitar & live performances','Theatre','Board games & international exchange'],ko:['수영 선수','밴드 · 베이스 기타','연극 활동','보드게임과 국제 교류'],zh:['竞技游泳','贝斯演奏与现场演出','戏剧活动','桌游与国际交流']};
      async function checkActivities(lang){
        assert.deepEqual(await page.locator('#interests [data-activity]').evaluateAll(nodes=>nodes.map(n=>n.dataset.activity)),activityKeys);
        assert.deepEqual(await page.locator('#interests [data-activity] h3').allTextContents(),activityLabels[lang]);
        assert.equal(await page.locator('nav a[href="#interests"]').count(),1);
        await layout(page,'Harry '+lang+' personal activities');
        const photos=page.locator('.harry-photo-open');
        assert.equal(await photos.count(),17);
        assert.equal(new Set(await photos.evaluateAll(nodes=>nodes.map(a=>a.href))).size,17);
        const first=photos.first();
        await first.scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>document.querySelector('.harry-photo-open img')?.naturalWidth>0);
        await first.click();
        const lightbox=page.locator('#harry-lightbox');
        assert(await lightbox.isVisible());
        assert.equal(await lightbox.locator('[data-position]').textContent(),'1 / 17');
        assert.equal(await lightbox.locator('[data-source]').getAttribute('href'),await first.getAttribute('href'));
        await lightbox.locator('[data-next]').click();
        assert.equal(await lightbox.locator('[data-position]').textContent(),'2 / 17');
        await page.keyboard.press('ArrowLeft');
        assert.equal(await lightbox.locator('[data-position]').textContent(),'1 / 17');
        await layout(page,'Harry '+lang+' photo lightbox');
        await page.keyboard.press('Escape');
        assert(!(await lightbox.isVisible()));
        assert(await first.evaluate(e=>document.activeElement===e));
      }
      await checkActivities('en');
      for(const lang of ['ko','zh']){
        await page.locator('.harry-language a[data-lang="'+lang+'"]').click();
        assert.equal(await page.locator('html').getAttribute('lang'),lang);
        assert.equal(await page.locator('.harry-language [aria-current="page"]').getAttribute('data-lang'),lang);
        const translated=harry.translations[lang];
        await page.waitForFunction(s=>document.querySelector('[data-signal]')?.textContent===s,translated.summary.signal);
        assert.equal(await page.locator('#expertise h2').textContent(),translated.anchor);
        await layout(page,'Harry '+lang+' profile');
        if (width !== 1440) await compactMenu(page,'Harry '+lang);
        await checkActivities(lang);
        await page.locator('.daily-index summary').click();
        assert.equal(await page.locator('.daily-index li a').count(),10);
        const title=await page.locator('.daily-index li a').last().textContent();
        await page.locator('.daily-index li a').last().click();
        await page.waitForFunction(h=>document.querySelector('#brief h2')?.textContent===h,translated.headline);
        assert.equal(await page.locator('html').getAttribute('lang'),lang);
        assert.equal(await page.locator('.trend-row').count(),10);
        assert.equal(await page.locator('#trend-10 h4').textContent(),title);
        assert.equal(await page.locator('.trend-source a[href^="https://"]').count(),10);
        await layout(page,'Harry '+lang+' brief');
        await page.locator('.harry-language a[data-lang="en"]').click();
        await page.waitForFunction(h=>document.querySelector('#brief h2')?.textContent===h,harry.headline);
        assert.equal(await page.locator('html').getAttribute('lang'),'en');
        assert(new URL(page.url()).hash==='#trend-10');
        assert.equal(new URL(page.url()).searchParams.get('date'),harry.issueDate || latest.date);
        await page.locator('#profileBack').click();
        assert.equal(await page.locator('html').getAttribute('lang'),'en');
      }
      console.log(width + 'px: all 15 personal summary/reader pairs and Harry EN/KO/ZH switches passed');
    }
    for (const viewport of [{width:320,height:600},{width:390,height:400}]) {
      await page.setViewportSize(viewport);
      for (const route of ['/expert/harry/','/expert/harry/ko.html','/expert/harry/zh.html']) {
        await visit(page,route);
        await compactMenu(page,route);
      }
    }
    await visit(page,'/expert/brief/?profile=academic&from=bycho&date='+latest.date);
    await page.waitForURL('**/bycho/brief.html?date=*');
    await page.waitForFunction(() => document.querySelector('.issue')?.textContent.includes('조부연'));
    await page.locator('#date').fill('2000-01-01');
    await page.locator('#date').dispatchEvent('change');
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('현재 판 유지'));
    assert((await page.locator('.issue').textContent()).includes('조부연'));
    await page.locator('#latest').click();
    await page.waitForURL('**/bycho/brief.html');
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode=1; });
