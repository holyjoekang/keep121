/** Real-browser seasonal landing QA. Writes reviewable screenshots, never substitutes a mock canvas. */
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
  { id: 'jokes', route: '/trend/jokes/', cta: '#openingReveal' }
];
const results = { base: base.href, renderer: 'Chromium WebGL2 / SwiftShader', pages: [], failures: [] };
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

async function sceneState(scene) {
  const state = await scene.evaluate(el => window.KeepHoliday3D?.inspect?.(el));
  assert(state, 'rendered snowglobe diagnostics are available');
  return state;
}

function snowglobeModel(state) {
  assert.equal(state.design, 'snowglobe-sleigh', 'new glass snowglobe is mounted');
  assert.equal(state.ready, true);
  for (const part of ['glass', 'santa', 'rudolph']) assert.equal(state[part], true, part + ' geometry is present');
  assert(state.snowCount > 0 && state.frames > 0, 'snow particles and rendered frames exist');
  for (const key of ['snow', 'santaPosition', 'rudolphPosition']) {
    assert(Array.isArray(state[key]) && state[key].length === 3 && state[key].every(Number.isFinite), key + ' is a real 3D position');
  }
  assert(Number.isFinite(state.orbitAngle), 'orbit has a real angle');
}

async function movingSnowglobe(page, scene, canvas, service, width) {
  const capturePixels = service.id === 'signal' && width === 390;
  const pixelsBefore = capturePixels ? await canvas.screenshot({ path: path.join(output, 'signal-390-motion-a.png') }) : null;
  const before = await sceneState(scene);
  snowglobeModel(before);
  await page.waitForFunction(({ id, before }) => {
    const el = document.querySelector('[data-holiday-scene="' + id + '"]');
    const state = window.KeepHoliday3D?.inspect?.(el);
    const moved = (a, b) => a?.some((value, i) => Math.abs(value - b[i]) > .001);
    return state?.frames >= before.frames + 3 && Math.abs(state.orbitAngle - before.orbitAngle) > .015 &&
      Math.abs(state.snow[1] - before.snow[1]) > .005 && moved(state.santaPosition, before.santaPosition) && moved(state.rudolphPosition, before.rudolphPosition);
  }, { id: service.id, before }, { timeout: 8000, polling: 100 });
  const after = await sceneState(scene);
  let pixelsChanged = null;
  if (capturePixels) {
    const pixelsAfter = await canvas.screenshot({ path: path.join(output, 'signal-390-motion-b.png') });
    pixelsChanged = !pixelsBefore.equals(pixelsAfter);
    assert(pixelsChanged, 'orbit and snowfall change actual WebGL pixels');
  }
  return { framesAdvanced: after.frames - before.frames, orbitDelta: after.orbitAngle - before.orbitAngle, snowBefore: before.snow, snowAfter: after.snow, pixelsChanged };
}

async function frozenSnowglobe(page, scene, label) {
  const before = await sceneState(scene);
  await page.waitForTimeout(260);
  const after = await sceneState(scene);
  assert.equal(after.motion, 'paused', label + ' remains paused');
  for (const key of ['orbitAngle', 'snow', 'santaPosition', 'rudolphPosition']) {
    assert.deepEqual(after[key], before[key], label + ' freezes ' + key);
  }
}

async function shakeSnowglobe(scene, paused) {
  const before = await sceneState(scene);
  await scene.locator('.kh-shake').click();
  const after = await sceneState(scene);
  assert.equal(after.shakeCount, before.shakeCount + 1, 'shake control reaches the rendered snowglobe');
  if (paused) {
    assert.equal(after.motion, 'paused', 'one-shot shake respects paused motion');
    assert.notDeepEqual(after.snow, before.snow, 'one-shot shake redistributes real snow particles');
  } else {
    assert(after.shakeEnergy > 0, 'playing shake energizes the snowfall');
  }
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
  if (service.id === 'signal') {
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
    assert.equal(await page.locator('[data-holiday-scene]').count(), 1, 'revealing a joke keeps the seasonal scene');
  }
}

async function checkPage(browser, service, width, fallback = false) {
  const suffix = service.id + '-' + width + (fallback ? '-fallback' : '');
  const context = await browser.newContext({ viewport: { width, height: width === 320 ? 640 : 900 }, reducedMotion: 'no-preference', serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    // Service content remains real local data. External font/photo/maps requests are not QA dependencies.
    if (url.origin === base.origin || !['http:', 'https:'].includes(url.protocol)) return route.continue();
    return route.abort();
  });
  if (fallback) await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return /^webgl|experimental-webgl/.test(type) ? null : getContext.call(this, type, ...args);
    };
  });
  try {
    const response = await page.goto(new URL(service.route, base).href, { waitUntil: 'domcontentloaded' });
    assert(response && response.ok(), service.route + ' loads');
    const hero = page.locator('[data-holiday-hero="' + service.id + '"]');
    const scene = hero.locator('[data-holiday-scene="' + service.id + '"]');
    assert.equal(await hero.count(), 1, 'one seasonal hero');
    assert.equal(await scene.count(), 1, 'one seasonal scene');
    await scene.waitFor();
    await page.waitForFunction(({ id, state }) => document.querySelector('[data-holiday-scene="' + id + '"]')?.dataset.holidayReady === state, { id: service.id, state: fallback ? 'fallback' : 'true' });
    const cta = hero.locator(service.cta);
    await cta.waitFor();
    const heroBox = await visibleBounds(hero, page, 'hero');
    await visibleBounds(hero.locator('h1'), page, 'headline');
    const ctaBox = await visibleBounds(cta, page, 'service CTA');
    assert(ctaBox.height >= 43, 'service CTA remains a 44px touch target');
    if (service.destination) assert.equal(await cta.getAttribute('href'), service.destination);
    await layout(page, suffix);

    let canvasBox = null, animation = null, snowglobe = null, fallbackImage = null;
    if (fallback) {
      assert(await scene.locator('.kh-fallback').isVisible(), 'static Christmas fallback is visible');
      fallbackImage = await scene.locator('.kh-fallback').evaluate(async el => {
        const background = getComputedStyle(el).backgroundImage;
        const match = background.match(/url\((?:"([^"]+)"|'([^']+)'|([^)]*))\)/);
        const src = match && (match[1] || match[2] || match[3]);
        if (!src) return null;
        const image = new Image();
        image.src = src;
        await image.decode();
        return { src, width: image.naturalWidth, height: image.naturalHeight };
      });
      assert(fallbackImage && fallbackImage.width > 0 && fallbackImage.height > 0, 'fallback illustration loads and decodes');
      assert(new URL(fallbackImage.src).pathname.endsWith('/holiday-snowglobe.svg'), 'fallback uses the Santa and Rudolph snowglobe illustration');
      assert.equal(await scene.locator('canvas').count(), 0, 'failed WebGL canvas removed');
      assert.equal(await scene.locator('.kh-controls').count(), 0, 'unavailable WebGL controls removed');
    } else {
      const canvas = scene.locator('canvas');
      canvasBox = await visibleBounds(canvas, page, 'real WebGL canvas');
      assert(canvasBox.width > 80 && canvasBox.height > 90, '3D scene has a useful visible size');
      assert(await canvas.evaluate(el => el.width > 0 && el.height > 0), 'WebGL backing buffer allocated');
      assert(!(await scene.locator('.kh-fallback').isVisible()), 'static fallback is hidden only after 3D succeeds');
      await scene.scrollIntoViewIfNeeded();
      const motion = scene.locator('.kh-motion');
      const light = scene.locator('.kh-light');
      const shake = scene.locator('.kh-shake');
      const sceneBox = await visibleBounds(scene, page, 'snowglobe');
      for (const control of [motion, light, shake]) {
        const box = await visibleBounds(control, page, 'snowglobe control');
        assert(box.width >= 43 && box.height >= 43, 'snowglobe control remains a 44px touch target');
        assert(box.x >= sceneBox.x - 1 && box.x + box.width <= sceneBox.x + sceneBox.width + 1 && box.y >= sceneBox.y - 1 && box.y + box.height <= sceneBox.y + sceneBox.height + 1, 'three snowglobe controls fit inside their scene');
        assert(await control.getAttribute('aria-label'), 'snowglobe control has an accessible label');
      }
      await page.waitForFunction(id => document.querySelector('[data-holiday-scene="' + id + '"]')?.dataset.holidayMotion === 'playing', service.id);
      assert.equal(await motion.getAttribute('aria-pressed'), 'false');
      animation = await movingSnowglobe(page, scene, canvas, service, width);
      await motion.click();
      assert.equal(await motion.getAttribute('aria-pressed'), 'true');
      assert.equal(await scene.getAttribute('data-holiday-motion'), 'paused');
      await frozenSnowglobe(page, scene, 'pause button');
      await shakeSnowglobe(scene, true);
      await frozenSnowglobe(page, scene, 'one-shot shake');
      await motion.click();
      assert.equal(await motion.getAttribute('aria-pressed'), 'false');
      assert.equal(await scene.getAttribute('data-holiday-motion'), 'playing');
      await shakeSnowglobe(scene, false);
      await light.click();
      assert.equal(await scene.getAttribute('data-holiday-light'), '1');
      assert.match(await light.getAttribute('aria-label'), /현재/);
      await canvas.focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await motion.getAttribute('aria-pressed'), 'true', 'keyboard rotation pauses automatic motion');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.waitForFunction(id => document.querySelector('[data-holiday-scene="' + id + '"] .kh-motion')?.disabled, service.id);
      assert.equal(await scene.getAttribute('data-holiday-motion'), 'paused');
      assert.equal(await motion.getAttribute('aria-pressed'), 'true');
      assert(await light.isEnabled(), 'lighting remains available with reduced motion');
      assert(await shake.isEnabled(), 'one-shot shake remains available with reduced motion');
      if (service.id === 'signal' && width === 390) await shakeSnowglobe(scene, true);
      await frozenSnowglobe(page, scene, 'reduced-motion preference');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.waitForFunction(id => !document.querySelector('[data-holiday-scene="' + id + '"] .kh-motion')?.disabled, service.id);
      // Return the scene to its first view and lighting for comparable screenshots.
      await canvas.focus();
      await page.keyboard.press('Home');
      await light.click();
      await light.click();
      snowglobe = await sceneState(scene);
      snowglobeModel(snowglobe);
      assert.equal(snowglobe.motion, 'paused', 'review screenshots keep the characters still');
      assert(Math.abs(snowglobe.orbitAngle) < .00001, 'Home restores Santa and Rudolph to the front presentation');
    }

    const menu = await compactMenu(page, width);
    if (service.id === 'expert') await page.locator('.profile-orbit[data-orbit-ready="true"]').waitFor();
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(output, suffix + '-page.png'), animations: 'disabled' });
    await hero.screenshot({ path: path.join(output, suffix + '-hero.png'), animations: 'disabled' });
    await preserveService(page, service);
    await layout(page, suffix + ' after service action');
    assert.deepEqual(errors, [], 'no JavaScript runtime errors');
    results.pages.push({ service: service.id, route: service.route, width, mode: fallback ? 'webgl-unavailable' : 'webgl2', hero: heroBox, canvas: canvasBox, cta: ctaBox, menu, animation, snowglobe, fallbackImage, status: 'passed' });
    console.log('PASS ' + suffix + ': real snowglobe/fallback, orbit, snowfall, shake, CTA, layout, controls, motion preference, service action');
  } catch (error) {
    results.failures.push({ service: service.id, width, mode: fallback ? 'fallback' : 'webgl2', error: error.stack || String(error), pageErrors: errors });
    console.error('FAIL ' + suffix + ': ' + error.message);
    await page.screenshot({ path: path.join(output, suffix + '-failure.png'), animations: 'disabled' }).catch(() => {});
  } finally {
    saveResults();
    await context.close();
  }
}

async function run() {
  const browser = await chromium.launch({
    ...(process.env.QA_CHROME ? { executablePath: process.env.QA_CHROME } : { channel: 'chrome' }),
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--enable-unsafe-swiftshader']
  });
  try {
    for (const width of [390, 768, 1440]) {
      for (const service of services) await checkPage(browser, service, width);
    }
    for (const service of services.filter(s => ['signal', 'expert', 'news'].includes(s.id))) await checkPage(browser, service, 320);
    for (const service of services) await checkPage(browser, service, 390, true);
  } finally {
    await browser.close();
    saveResults();
  }
  assert.equal(results.failures.length, 0, results.failures.length + ' holiday QA failures; inspect results.json and screenshots');
  console.log('PASS: ' + results.pages.length + ' real-browser Christmas landing scenarios. Screenshots: ' + output);
}

run().catch(error => {
  if (!results.failures.length) results.failures.push({ error: error.stack || String(error) });
  saveResults();
  console.error(error);
  process.exitCode = 1;
});
