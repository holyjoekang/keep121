/** Real-browser seasonal landing QA. Writes reviewable screenshots, checks local photos, service actions and KST boundaries. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { chromium } = require('playwright');

const base = new URL(process.env.QA_BASE_URL || 'http://127.0.0.1:4173');
const output = process.env.QA_OUTPUT || path.join(os.tmpdir(), 'keep-holiday-qa');
const services = [
  { id: 'signal', route: '/signal/', cta: '[data-cm="hero"] a[href="#myprofile"]', destination: '#myprofile' },
  { id: 'expert', route: '/expert/', cta: '.hero-copy a[href="templates.html#studio"]', destination: 'templates.html#studio' },
  { id: 'home', route: '/home/', cta: '.hero-copy a[href="#studio"]', destination: '#studio' },
  { id: 'news', route: '/news/', cta: '.kh-news-link[href="#good-news"]', destination: '#good-news' },
  { id: 'trend', route: '/trend/', cta: '#dailyStart' },
  { id: 'stock', route: '/stock/', cta: '[data-stock]' },
  { id: 'money', route: '/money/', cta: '#start' },
  { id: 'jokes', route: '/trend/jokes/', cta: '#openingReveal' }
];
const results = { base: base.href, renderer: 'Chromium WebP', pages: [], failures: [] };
fs.mkdirSync(output, { recursive: true });
const saveResults = () => fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(results, null, 2) + '\n');

async function layout(page, label) {
  const bounds = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
  assert(bounds.scroll <= bounds.width + 2, label + ' horizontal overflow: ' + JSON.stringify(bounds));
}

async function visibleBounds(locator, page, label) {
  assert(await locator.isVisible(), label + ' is not visible');
  const box = await locator.boundingBox();
  const width = page.viewportSize().width;
  assert(box && box.width > 0 && box.height > 0, label + ' has no area');
  assert(box.x >= -1 && box.x + box.width <= width + 2, label + ' outside viewport: ' + JSON.stringify(box));
  return box;
}

async function compactMenu(page, width) {
  const toggle = page.locator('header button:is(.menu-toggle,.menu,.menu-button)[aria-controls]').first();
  if (!(await toggle.count()) || !(await toggle.isVisible())) return null;
  await page.evaluate(() => scrollTo(0, 0));
  const panel = page.locator('[id="' + await toggle.getAttribute('aria-controls') + '"]');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false', 'menu starts closed');
  await toggle.click();
  assert(await panel.isVisible(), 'menu opens');
  const metrics = await panel.evaluate(el => ({
    height: el.getBoundingClientRect().height,
    x: el.getBoundingClientRect().x,
    right: el.getBoundingClientRect().right,
    columns: getComputedStyle(el).gridTemplateColumns,
    links: [...el.querySelectorAll(':scope > a')].map(a => ({ width: a.offsetWidth, height: a.offsetHeight }))
  }));
  assert(metrics.height <= Math.min(300, page.viewportSize().height * .45) + 2, 'menu is too tall');
  assert(metrics.x >= -1 && metrics.right <= width + 1, 'menu outside viewport');
  assert.equal(metrics.columns.trim().split(/\s+/).length, 2, 'menu keeps two columns');
  assert(metrics.links.length > 0 && metrics.links.every(a => a.width >= 43 && a.height >= 43), 'menu touch targets');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false', 'menu closes');
  assert(!(await panel.isVisible()), 'menu is hidden after close');
  return metrics;
}

async function preserveService(page, service) {
  if (service.id === 'stock') {
    await page.locator('[data-stock]').first().click();
    await page.locator('#detail').waitFor();
    assert(!await page.locator('.kh-scene').isVisible());
    await page.locator('#back').click();
    await page.locator('#home').waitFor();
  } else if (service.id === 'money') {
    await page.locator('#start').click();
    await page.locator('#dialogBody').waitFor();
    await page.keyboard.press('Escape');
  } else if (service.id === 'signal') {
    await page.locator('#sxStats b').first().waitFor();
    assert.equal(await page.locator('[data-cm="hero"] .hero-actions a').count(), 2);
    await page.locator(service.cta).click();
    assert(await page.locator('#myprofile').isVisible());
  } else if (service.id === 'expert') {
    const orbit = page.locator('.profile-orbit[data-orbit-ready="true"]');
    await orbit.waitFor();
    assert.equal(await orbit.locator('.orbit-card').count(), 12);
    const before = await orbit.getAttribute('data-active');
    await orbit.locator('.orbit-nav').last().click();
    assert.notEqual(await orbit.getAttribute('data-active'), before, 'profile navigation still changes the selected expert');
    assert.equal(await orbit.locator('.orbit-card[tabindex="0"]').count(), 1);
  } else if (service.id === 'home') {
    await page.locator('#plan-form').waitFor({ state: 'attached' });
    assert.equal(await page.locator('.kh-room-links a').count(), 5);
    for (const href of await page.locator('.kh-room-links a').evaluateAll(links => links.map(a => a.getAttribute('href')))) {
      assert(await page.locator(href).count(), 'space destination exists: ' + href);
    }
    await page.locator(service.cta).click();
    assert(await page.locator('#plan-form').isVisible());
  } else if (service.id === 'news') {
    await page.locator(service.cta).click();
    assert.equal(new URL(page.url()).hash, '#good-news');
    assert(await page.locator('#good-news').isVisible());
  } else if (service.id === 'trend') {
    await page.locator(service.cta).click();
    await page.locator('#quiz').waitFor({ state: 'visible' });
    assert(!(await page.locator('#home').isVisible()), 'quiz replaces the home view');
  } else if (service.id === 'jokes') {
    await page.waitForFunction(() => document.querySelector('#openingQuestion')?.textContent !== '오늘은 어떤 개그가 나올까요?');
    await page.locator(service.cta).click();
    assert(await page.locator('#openingAnswer').isVisible());
    assert(await page.locator('#openingArt img').isVisible(), 'original funny uncle art is preserved');
    assert.equal(await page.locator('[data-sunrise-slot]').count(), 1, 'revealing a joke keeps the seasonal scene');
  }
}


async function checkPage(browser, service, width) {
  const label = service.id + '-' + width;
  const page = await browser.newPage({ viewport: { width, height: width === 320 ? 640 : 900 },
    serviceWorkers:'block', reducedMotion:width === 320 ? 'reduce' : 'no-preference' });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === base.origin || !['http:', 'https:'].includes(url.protocol)) return route.continue();
    return route.abort();
  });
  try {
    await page.clock.setFixedTime(new Date('2026-12-31T14:59:59Z'));
    const response = await page.goto(new URL(service.route,base).href, {waitUntil:'domcontentloaded'});
    assert(response.ok(), service.route);
    const hero = page.locator('[data-holiday-hero="'+service.id+'"]');
    const photo = hero.locator('figure.kh-scene img');
    const cta = page.locator(service.cta).first();
    await photo.waitFor();
    assert.match(await hero.getAttribute('data-edition'), /^GOODBYE/);
    assert.equal(await page.locator('.kh-scene').count(),1);
    await photo.evaluate(img => img.decode());
    assert(await photo.evaluate(img => img.naturalWidth >= 640 && img.alt && getComputedStyle(img).objectFit === 'cover'));
    assert.equal(await photo.evaluate(img=>getComputedStyle(img).animationName !== 'none'),width!==320);
    assert.equal(await hero.locator('figcaption a[href^="https://commons.wikimedia.org/"]').count(),1);
    const box = await visibleBounds(photo,page,'sunrise');
    await visibleBounds(hero,page,'hero');
    await visibleBounds(page.locator('h1:visible').first(),page,'headline');
    await cta.waitFor();
    const target = await visibleBounds(cta,page,'service CTA');
    assert(target.height >= 43,'CTA height '+target.height);
    if(service.destination) assert.equal(await cta.getAttribute('href'),service.destination);
    await layout(page,label);
    const menu = await compactMenu(page,width);
    await page.screenshot({path:path.join(output,label+'.png'),animations:'disabled'});
    await hero.screenshot({path:path.join(output,label+'-hero.png'),animations:'disabled'});
    for (const [date,edition] of [['2026-12-31T15:00:00Z','HAPPY NEW YEAR 2027'],['2027-01-15T15:00:00Z',''],['2026-12-20T00:00:00+09:00','GOODBYE 2026 · WELCOME 2027']]) {
      await page.clock.setFixedTime(new Date(date));
      await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
      assert.equal(await hero.getAttribute('data-edition'),edition);
      assert.equal(await photo.count(),edition?1:0);
      assert.equal(await hero.locator('.kh-kicker').isVisible(),!!edition);
      if (service.id === 'home') {
        const colors = await hero.evaluate(el => {
          const bg = getComputedStyle(el);
          return [bg.backgroundImage, bg.backgroundColor, getComputedStyle(el.querySelector('h1')).color];
        });
        assert.equal(colors[2],'rgb(252, 246, 231)');
        assert(edition ? colors[0].includes('rgb(23, 35, 65)') : colors[1] === 'rgb(23, 60, 53)', 'Home maintains a dark background for light text');
      }
      await layout(page,label+' season change');
    }
    await preserveService(page, service);
    await layout(page,label+' after action');
    assert.deepEqual(errors,[]);
    results.pages.push({label,box,menu,status:'passed'});
    console.log('PASS',label);
  } catch(error) {
    results.failures.push({label,error:String(error.stack),errors});
    console.error('FAIL',label,error.message);
    await page.screenshot({path:path.join(output,label+'-failure.png'),animations:'disabled'}).catch(()=>{});
  } finally {
    saveResults();
    await page.close();
  }
}

(async()=>{
  const browser = await chromium.launch(process.env.QA_CHROME ? {executablePath:process.env.QA_CHROME} : {channel:'chrome'});
  try {
    for(const width of [390,768,1440,320]) {
      for(let i=0;i<services.length;i+=2) await Promise.all(services.slice(i,i+2).map(s=>checkPage(browser,s,width)));
    }
  } finally { await browser.close(); }
  assert.equal(results.failures.length,0, 'Inspect results.json for sunrise failures');
})().catch(e=>{console.error(e);process.exitCode=1});
