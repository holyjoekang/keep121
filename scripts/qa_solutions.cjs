const assert=require('node:assert/strict');
module.exports=async function checkSolutions(page,width){
 const entry=page.locator('.hero a.ks-quick[href="#solutions"]');
 await entry.click();
 await page.locator('#solutions #ksCount').waitFor({state:'visible'});
 assert.equal(await page.locator('#solutions').isVisible(),true);
 const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'solutions overflow at '+width);
 await fit();
 if(width===390){
   await page.setViewportSize({width:320,height:750});
   await fit();
   await page.setViewportSize({width,height:900});
 }
 await page.locator('[data-ks-period="7"]').click();
 assert.equal(await page.locator('[data-ks-period="7"]').getAttribute('aria-pressed'),'true');
 await page.locator('[data-ks-period="30"]').click();
 await page.locator('#ksGulf').click();
 await page.locator('#ksProduct').selectOption({label:'단말·네트워크'});
 await page.locator('#ksClear').click();
 await page.locator('[data-ks-kind="case"]').click();
 assert.equal(await page.locator('#ksResults [data-ks-open]').count(),0);
 await page.locator('#ksClear').click();
 if(await page.locator('[data-ks-open]').count()){
   await page.locator('#ksResults summary').first().click();await fit();
   await page.locator('[data-ks-open]').first().click();
   assert(await page.locator('#briefDialog').isVisible());
   await page.keyboard.press('Escape');
 }
 await page.locator('#ksRadar').click();
 await page.waitForFunction(()=>document.documentElement.classList.contains('sx-radar-full'));
 assert.equal(await page.locator('#solutionFilter').inputValue(),'cybersecurity');
 await page.locator('#industries .sx-view-back').click();
 await page.waitForFunction(()=>!document.documentElement.dataset.sxView);
 assert.equal(await page.locator('#solutionFilter').inputValue(),'');
 console.log('Solution radar filters, brief, return and layout passed at '+width);
};
