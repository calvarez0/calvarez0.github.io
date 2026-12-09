// Optional UI checks: install Playwright externally, then run this with NODE_PATH pointing to it.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
// The first egg has no button: the child taps the egg itself.
const tapEgg=page=>page.locator('#object:not(.locked):not(:disabled):not(.await-round)').click({force:true,timeout:20000});
// Practice eggs: a tap on the egg opens the first; then, once each egg is open and Pip has said its points, the arrow button
// (the game's Pass button) passes it and the next egg comes up and opens by itself. The tap after the last egg moves on.
async function practiceEggs(page,n,onEach=async()=>{}){
  const ready='#open-action:not(:disabled):not(.locked):not(.spent):not(.waiting)';
  await tapEgg(page);
  for(let i=0;i<n;i++){
    await page.waitForFunction(i=>document.querySelectorAll('#progress [data-state=passed]').length===i&&document.querySelector('#reveal-area .prize:not(.counting-prize)'),i,{timeout:20000});
    await onEach(i);
    await page.locator(ready).click({timeout:20000});
  }
}
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:1050}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',dialog=>dialog.accept());
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await page.locator('#journey-enabled').uncheck();await page.locator('[name=tracker][value=row]').check();await page.locator('[name=reward][value=items]').check();await page.locator('#voice-enabled').uncheck();
    await page.locator('#onboarding-enabled').uncheck();
    await page.screenshot({path:path.join(__dirname,'preview-desktop.png'),fullPage:true,animations:'disabled'});
    await page.locator('#horizon').fill('3');await page.locator('#rounds-1').fill('2');await page.locator('#rounds-2').fill('0');await page.locator('#prior-count').fill('2');
    await page.locator('#manual-settings').evaluate(e=>e.open=true);
    await page.locator('#manual-enabled').check();await page.locator('#manual-values').fill('2,8,10\n4,6,10');await page.locator('#manual-prior').fill('8,10');
    await page.locator('[type=submit]').click();
    await page.locator('#primary-action').click();
    // The examples move on by themselves; the last one leads to the gate into park 1, and Play starts round 1.
    await practiceEggs(page,2);
    await page.waitForFunction(()=>document.body.dataset.phase==='game',null,{timeout:30000});assert.equal(await page.locator('#play-action').count(),0);
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='Egg 1 of 3');
    await tapEgg(page);
    // After a pass, the old (now disabled) buttons stay while its stars float away; wait for the next egg's Keep.
    await page.locator('#pass-action').click();await page.locator('#keep-action:not(:disabled)').waitFor();
    assert.match(await page.locator('.treasure-ring').getAttribute('aria-label'),/8 points/);assert.equal(await page.locator('.ring-star').count(),8);
    await page.screenshot({path:path.join(__dirname,'preview-reveal.png'),fullPage:true,animations:'disabled'});
    await page.locator('#keep-action').click();await page.waitForFunction(()=>document.querySelector('#score span').textContent==='8');
    // No "Next round": once the kept stars are in the basket, the next round starts by itself.
    assert.equal(await page.locator('#side-basket .eb-count').textContent(),'8');assert.equal(await page.locator('#actions button').count(),0);
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='Egg 1 of 3',null,{timeout:20000});await tapEgg(page);await page.locator('#pass-action').click();await page.locator('#pass-action').click();
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='What a lovely adventure!');
    await page.waitForFunction(()=>document.querySelector('#score span').textContent==='18');
    const jsonDownload=page.waitForEvent('download');await page.locator('#export-json').click();
    const json=JSON.parse(await fs.readFile(await(await jsonDownload).path(),'utf8'));
    assert.equal(json.total,18);assert.equal(json.collected.length,2);
    assert.deepEqual(json.events.filter(x=>x.event==='decision').map(x=>x.action),['pass','keep','pass','pass','forced_keep']);
    assert.equal(json.events.filter(x=>x.event==='reveal'&&x.phase==='prior').length,2);
    const csvDownload=page.waitForEvent('download');await page.locator('#export-csv').click();
    const csv=await fs.readFile(await(await csvDownload).path(),'utf8');assert.equal(csv.split('\r\n').length,6);assert.match(csv,/forced_keep/);
    await page.locator('[name=style][value=chest]').check();await page.locator('[name=reward][value=points]').check();
    await page.locator('#horizon').fill('1');await page.locator('#rounds-1').fill('1');await page.locator('#rounds-2').fill('0');await page.locator('#prior-count').fill('0');
    await page.locator('#manual-values').fill('10');await page.locator('#manual-prior').fill('');
    await page.locator('[type=submit]').click();await page.locator('#restart-confirm').click();
    await page.locator('#studio-toggle').click();assert.equal(await page.locator('#research-panel').isVisible(),false);
    await page.locator('#primary-action').click();
    await page.screenshot({path:path.join(__dirname,'preview-chest.png'),fullPage:true,animations:'disabled'});
    await tapEgg(page);await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='What a lovely adventure!');
    await page.waitForFunction(()=>/10/.test(document.querySelector('#score').textContent));
    await page.setViewportSize({width:390,height:844});
    await page.screenshot({path:path.join(__dirname,'preview-mobile.png'),fullPage:true,animations:'disabled'});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.locator('#studio-toggle').click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    // Invalid manual inputs must not replace the completed session.
    await page.locator('#manual-values').fill('2,3');await page.locator('[type=submit]').click();
    assert.match(await page.locator('#settings-error').textContent(),/exactly 1/);
    await page.waitForFunction(()=>/10/.test(document.querySelector('#score').textContent));
    assert.deepEqual(errors,[]);
    console.log('PASS: prior exposure, egg reveal, pass/keep, forced final keep, repeated rounds, JSON/CSV exports, chest/points, child view, mobile layout, invalid settings; no browser errors.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
