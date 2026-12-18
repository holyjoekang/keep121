const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.QA_BASE_URL||'http://127.0.0.1:4173';
(async()=>{
  const browser=await chromium.launch(process.env.QA_CHROME?{executablePath:process.env.QA_CHROME}:{channel:'chrome'});
  try{
    const page=await browser.newPage(), errors=[], posts=[];
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',d=>d.accept());
    await page.route('**/*',r=>{
      const u=new URL(r.request().url());
      if(u.origin===base)return r.continue();
      if(u.pathname!=='/functions/v1/rosha')return r.abort();
      const post=r.request().method()==='POST';
      if(post)posts.push(r.request().postDataJSON());
      return r.fulfill({headers:{'access-control-allow-origin':base,'access-control-allow-headers':'content-type,x-rosha-code'},
        json:post?{insights:[{theme:'움직임',first:1,phrase:'기억',second:2,contrast:'기억'}]}:{ready:true}});
    });
    await page.addInitScript(()=>{
      window.SpeechRecognition=class{
        start(){this.onresult({results:[[{transcript:"기억 속의 새"}]]})}
        stop(){this.onend()}
        abort(){}
      };
    });
    const layout=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:width===320?520:900});
      await page.goto(base+'/related.html',{waitUntil:'domcontentloaded'});
      await page.waitForSelector('#keeprosha a');
      assert.equal(await page.locator('a[href="rosha/"]').count(),3);
      await layout();
      await page.click('#keeprosha a');
      await page.waitForSelector('#start');
      await layout();
      if(width<1100){
        assert(!await page.isVisible('#links'));
        await page.click('.menu-toggle');
        assert(await page.locator('#links').evaluate(el=>el.offsetHeight<=Math.min(300,innerHeight*.45)+1 &&
          getComputedStyle(el).gridTemplateColumns.split(' ').length===2 &&
          [...el.children].every(a=>a.offsetHeight>=44)));
        await page.keyboard.press('Escape');
        assert(!await page.isVisible('#links'));
        await page.click('.menu-toggle');
        await page.click('a[href="#privacy"]');
        assert(!await page.isVisible('#links'));
        assert(await page.locator('#privacy').evaluate(el=>el.open));
      }else assert(await page.isVisible('#links'));
      await page.click('#start');await layout();
      await page.click('#next');assert(await page.isVisible('#answer'));
      await page.click('#mic');await page.click('#mic');
      assert.equal(await page.inputValue('#answer'),'기억 속의 새');
      await page.click('#pause');await page.click('#resume');
      assert.equal(await page.inputValue('#answer'),'기억 속의 새');
      if(width!==390){await page.click('#clear');await page.waitForSelector('#start');continue}
      for(let i=0;i<20;i++){
        if(i===10){
          await page.click('canvas');await page.click('#turn');assert(await page.isVisible('.pin'));
        }
        await page.fill('#answer','기억 '+i+' <b>테스트</b>');await page.click('#next');
      }
      assert.equal(await page.locator('.sheet article').count(),10);
      await page.click('[data-edit="0"]');await page.fill('#answer','수정');await page.click('#prev');
      assert((await page.innerText('.sheet')).includes('기억 0 <b>테스트</b>'));
      await layout();await page.click('#local');await layout();
      assert.equal(posts.length,0);
      const file=page.waitForEvent('download');await page.click('#save');assert.equal((await file).suggestedFilename(),'KeepRosha.txt');
      await page.click('#edit');await page.fill('#code','example_code_test_only');
      assert(await page.isDisabled('#send'));await page.check('#agree');await page.click('#send');
      await page.waitForSelector('#save');
      assert.equal(posts.length,1);assert.equal(posts[0].cards.length,10);
      assert.deepEqual(Object.keys(posts[0].cards[0]),['first','detail']);
      assert((await page.innerText('main')).includes('움직임'));
      await page.click('#clear');await page.waitForSelector('#start');
      assert(!(await page.innerText('main')).includes('기억 0'));
    }
    assert.deepEqual(errors,[]);console.log('KeepRosha QA passed (mock voice and AI)');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
