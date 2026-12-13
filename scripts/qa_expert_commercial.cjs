// Serve the repository root on port 4173. All FormSubmit traffic is mocked.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = new URL(process.env.QA_BASE_URL || 'http://127.0.0.1:4173');
const endpoint = 'https://formsubmit.co/holyjoekang@gmail.com';

async function checkLayout(page, width, height) {
  await page.locator('.profile-orbit[data-orbit-ready="true"]').waitFor();
  const images = page.locator('main img');
  assert(await images.count() >= 12);
  await images.evaluateAll(els => Promise.all(els.map(img => {
    img.loading = 'eager';
    return img.decode();
  })));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const menu = page.locator('#site-nav');
  if (width === 1440) return assert(await menu.isVisible());
  const toggle = page.locator('header .menu-toggle');
  assert(await menu.isHidden());
  await toggle.click();
  const box = await menu.boundingBox();
  assert(box && box.x >= -1 && box.x + box.width <= width + 1);
  assert(box.height <= Math.min(300, height * 0.45) + 1);
  assert.equal(await menu.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), 2);
  assert(await menu.locator('a').evaluateAll(links => links.every(link => link.offsetHeight >= 44)));
  await page.keyboard.press('Escape');
  assert(await menu.isHidden());
  assert(await toggle.evaluate(el => document.activeElement === el));
}

async function checkQuote(page, posts, width) {
  const form = page.locator('#briefForm');
  const field = name => form.locator(`[name="${name}"]`);
  assert.equal(await form.getAttribute('action'), endpoint);
  assert.match(await page.locator('#brief').innerText(), /FormSubmit/i);
  for (const [key, label] of [['team','기관·팀 제작'], ['update','운영·수정'], ['personal','개인 제작']]) {
    await page.locator(`#plans a[data-plan="${key}"]`).click();
    await page.waitForURL('**/#brief');
    assert.equal(await field('maintenance').inputValue(), label);
    assert.equal(await field('teamSize').isEnabled(), key === 'team');
    assert.equal(await field('teamSize').evaluate(el => el.required), key === 'team');
    assert.equal(await field('website').evaluate(el => el.required), key === 'update');
    if (key === 'team') await field('teamSize').fill('23');
    if (key === 'update') await field('website').fill('example.test');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
  if (width !== 390) return;
  const email = 'keep-qa@example.test';
  const request = '<b>상담 테스트</b>';
  for (const name of ['name', 'email', 'request', 'consent']) {
    assert(await field(name).evaluate(el => el.required), name);
  }
  await field('name').fill('홍길동');
  await field('email').fill(email);
  await field('request').fill(request);
  assert(!await field('subscription').isChecked());
  await form.locator('#options summary').click();
  await field('subscription').check();
  assert(!await field('consent').isChecked());
  assert(!await form.evaluate(f => f.checkValidity()));
  await field('consent').check();
  assert(await form.evaluate(f => f.checkValidity()));
  await page.locator('#previewBrief').click();
  const preview = page.locator('#briefResult');
  assert(await preview.isVisible());
  const text = await preview.locator('#briefText').innerText();
  assert(text.includes(request) && text.includes(email) && text.includes('Daily Brief'));
  assert(await preview.locator('#saveBrief').isVisible());
  assert.equal(posts.length, 0);
  assert(!decodeURIComponent(page.url()).includes(email));
  assert(!await page.evaluate(s => JSON.stringify([localStorage, sessionStorage]).includes(s), email));
  await field('request').fill('수정한 상담 내용');
  assert(await preview.isHidden());
  const sent = page.waitForResponse(endpoint);
  await form.locator('button[type=submit]').click();
  assert.equal((await sent).status(), 204);
  assert.equal(posts.length, 1);
  const data = new URLSearchParams(posts[0]);
  assert.equal(data.get('maintenance'), '개인 제작');
  assert.equal(data.get('request'), '수정한 상담 내용');
  assert.equal(data.get('email'), email);
  assert(data.has('subscription') && data.has('consent') && !data.has('teamSize'));
  const template = '교수·연구자 / Research Archive';
  await page.goto(new URL('/expert/?template=' + encodeURIComponent(template) + '#brief', base).href);
  assert.equal(await field('template').inputValue(), template);
}

async function checkStudio(page) {
  await page.goto(new URL('/expert/',base).href);
  for (const slug of ['educator','executive','academic','portfolio']) {
    await page.locator('[data-use="'+slug+'"]').click();
    assert.equal(await page.locator('.example:visible').count(),1);
    assert(await page.locator('#use-'+slug).isVisible());
  }
  await page.locator('#use-portfolio .primary').click();
  await page.locator('#profession option').first().waitFor({state:'attached'});
  assert.equal(await page.locator('#preview').getAttribute('data-layout'),'portfolio');
  await page.locator('#displayName').fill('편집검증');
  await page.locator('#achievement').fill('비공개실적');
  await page.locator('#offer').fill('고객사교육');
  const choices = page.locator('#profession option');
  assert.equal(await choices.count(),12);
  for (let i=0; i<12; i++) {
    await page.locator('#profession').selectOption(String(i));
    const text = await page.locator('#preview').innerText();
    for (const value of ['편집검증','비공개실적','고객사교육']) assert(text.includes(value));
    const url = new URL(await page.locator('#consult').evaluate(el=>el.href));
    assert.deepEqual([...url.searchParams.keys()],['template']);
    assert(!/편집검증|비공개실적|고객사교육/.test(decodeURIComponent(url.href)));
  }
  await page.emulateMedia({media:'print'});
  assert(await page.locator('#preview').isVisible());
  assert(await page.locator('#editProfile').isHidden());
  assert(await page.locator('.studio-actions').isHidden());
  await page.emulateMedia({media:'screen'});
  const file = page.waitForEvent('download');
  await page.locator('#saveDraft').click();
  const path = await (await file).path();
  const saved = JSON.parse(require('node:fs').readFileSync(path,'utf8'));
  assert.equal(saved.achievement,'비공개실적');
  assert(!('photo' in saved));
  await page.reload();
  await page.locator('#draftFile').setInputFiles(path);
  await page.waitForFunction(()=>document.getElementById('displayName').value==='편집검증');
  const template = await page.locator('#consult').evaluate(el=>new URL(el.href).searchParams.get('template'));
  await page.locator('#consult').click();
  await page.waitForFunction(value=>document.getElementById('preferredTemplate')?.value===value,template);
  assert.equal(await page.locator('#briefForm [name=name]').inputValue(),'');
}

async function run() {
  const browser = await chromium.launch(process.env.QA_CHROME ? {executablePath: process.env.QA_CHROME} : {channel:'chrome'});
  try {
    for (const width of [320, 390, 768, 1440]) {
      const height = width === 320 ? 540 : 900;
      const page = await browser.newPage({viewport:{width, height}, reducedMotion:'reduce', serviceWorkers:'block'});
      page.setDefaultTimeout(8000);
      const posts = [];
      await page.context().route('**/*', route => {
        const req = route.request(), url = new URL(req.url());
        if (url.hostname === 'formsubmit.co') {
          if (req.method() === 'POST') posts.push(req.postData());
          return route.fulfill({status:204});
        }
        return url.origin === base.origin && req.method() === 'GET' ? route.continue() : route.abort();
      });
      await page.goto(new URL('/expert/', base).href);
      await checkLayout(page, width, height);
      await checkQuote(page, posts, width);
      if (width===390 || width===1440) await checkStudio(page);
      await page.close();
      console.log('KeepExpert commercial QA passed at ' + width + 'px, simulated POSTs: ' + posts.length);
    }
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
