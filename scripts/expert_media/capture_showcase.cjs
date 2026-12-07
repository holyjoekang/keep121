// Captures KeepExpert's own demo/profile pages as screen images for the landing.
// Usage: node capture_showcase.cjs <baseUrl> <outDir> <shots.json>
const {chromium} = require('playwright');
const fs = require('fs');
(async () => {
  const [base, out, list] = process.argv.slice(2);
  const shots = JSON.parse(fs.readFileSync(list, 'utf8'));
  const exe = ['/usr/bin/google-chrome'].find(p => fs.existsSync(p));
  const browser = await chromium.launch(exe ? {executablePath: exe} : {});
  for (const s of shots) {
    const mobile = s.device === 'mobile';
    const page = await browser.newPage({viewport: mobile ? {width: 390, height: 780} : {width: 1366, height: 854}, deviceScaleFactor: mobile ? 2 : 1});
    await page.goto(base + s.path, {waitUntil: 'networkidle'});
    await page.waitForTimeout(1200);
    if (s.scroll) await page.evaluate(y => scrollTo(0, y), s.scroll), await page.waitForTimeout(600);
    await page.addStyleTag({content: '*{animation-play-state:paused!important;transition:none!important}'});
    await page.screenshot({path: `${out}/${s.key}.png`});
    console.log('captured', s.key);
    await page.close();
  }
  await browser.close();
})();
