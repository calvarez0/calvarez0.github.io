// Regression checks for immediate presentation switches and Reset using visible settings.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
// The first egg has no button: the child taps the egg itself.
const tapEgg=page=>page.locator('#object:not(.locked):not(:disabled):not(.await-round)').click({force:true,timeout:20000});
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try {
    const page=await browser.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const select=(name,value)=>page.locator(`[name=${name}][value=${value}]`).check();
    async function exported(kind='json') {
      const pending=page.waitForEvent('download');await page.locator('#export-'+kind).click();
      const text=await fs.readFile(await(await pending).path(),'utf8');
      return kind==='json'?JSON.parse(text):text;
    }
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await page.locator('#journey-enabled').uncheck();await page.locator('[name=tracker][value=row]').check();await page.locator('[name=reward][value=items]').check();await page.locator('#voice-enabled').uncheck();
    await page.locator('#onboarding-enabled').uncheck();
    await select('style','chest');assert.equal(await page.locator('.chest-object').count(),1);
    await select('reward','points');assert.match(await page.locator('#score').getAttribute('aria-label'),/points collected/);
    await page.locator('#horizon').fill('2');await page.locator('#rounds-1').fill('2');await page.locator('#rounds-2').fill('0');await page.locator('#prior-count').fill('0');
    await page.locator('#manual-settings').evaluate(e=>e.open=true);
    await page.locator('#manual-enabled').check();await page.locator('#manual-values').fill('3,9');
    await page.locator('#reset-game').click();
    assert.equal(await page.locator('#restart-dialog').isVisible(),false);
    assert.equal(await page.locator('.chest-object').count(),1);
    // No rules screen: the welcome leads straight into round 1.
    await page.locator('#primary-action').click();assert.equal(await page.locator('#game-title').textContent(),'Chest 1 of 2');
    // Switch within the same JS task so the old opening callback is definitely pending.
    await page.evaluate(()=>{document.querySelector('#object').click();document.querySelector('[name=style][value=egg]').click();});
    await page.locator('#keep-action').waitFor();assert.equal(await page.locator('.point-prize').textContent(),'3');
    await page.locator('#keep-action').click();await page.waitForFunction(()=>document.querySelector('#score span').textContent==='3');
    await select('reward','items');assert.equal(await page.locator('#score span').textContent(),'3');
    assert.equal(await page.locator('#game-title').textContent(),'It’s yours!');
    // The next round comes by itself (switching the look mid-way doesn't stop it).
    await page.waitForFunction(()=>/^(Egg|Chest) 1 of 2$/.test(document.querySelector('#game-title').textContent),null,{timeout:20000});await tapEgg(page);await page.locator('#keep-action').click();
    // Speed (studio): applies at once to every animation and timer, and is logged and exported.
    await page.locator('#speed').fill('80');assert.equal(await page.locator('#speed-out').textContent(),'80%');
    assert.equal(await page.evaluate(()=>window.WonderwoodPace.factor),1.25);assert.equal(await page.evaluate(()=>document.body.animate([],{duration:400}).effect.getTiming().duration),500);
    // Park background (studio): plain colour instead of the scenery, at once and logged; green in Sunny Meadow.
    assert.equal(await page.locator('.scenery').isVisible(),true);
    await page.locator('[name=background][value=plain]').check();
    assert.equal(await page.locator('.scenery').isVisible(),false);
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#game-card')).backgroundColor==='rgb(213, 236, 194)',null,{timeout:5000});
    const data=await exported();
    assert.equal(data.config.background,'plain');assert.equal(data.initialConfig.background,'scenery');assert.deepEqual(data.events.filter(x=>x.event==='background_changed').map(x=>[x.previous,x.background]),[['scenery','plain']]);
    assert.equal(data.config.speed,80);assert.equal(data.initialConfig.speed,95);assert.deepEqual(data.events.filter(x=>x.event==='speed_changed').map(x=>x.speed),[80]);
    assert.equal(data.total,6);assert.equal(data.collected.length,2);
    assert.equal(data.initialConfig.style,'chest');assert.equal(data.initialConfig.reward,'points');
    assert.equal(data.config.style,'egg');assert.equal(data.config.reward,'items');
    assert.deepEqual(data.events.filter(x=>x.event==='decision').map(x=>[x.style,x.reward]),[['egg','points'],['egg','items']]);
    assert.equal(data.events.filter(x=>x.event==='reveal').length,2);
    assert.equal(data.events.filter(x=>x.event==='presentation_changed').length,2);
    const csv=await exported('csv');assert.match(csv,/"egg","points"/);assert.match(csv,/"egg","items"/);
    await page.locator('#manual-values').fill('1');await page.locator('#reset-game').click();
    assert.match(await page.locator('#settings-error').textContent(),/exactly 2/);
    assert.equal(await page.locator('#score span').textContent(),'6');
    // Presentation switches during a forced keep must not create duplicate awards.
    await page.locator('#horizon').fill('1');await page.locator('#rounds-1').fill('1');await page.locator('#rounds-2').fill('0');await page.locator('#manual-values').fill('9');
    await page.locator('#reset-game').click();await page.locator('#primary-action').click();
    await tapEgg(page);await page.locator('.treasure-ring').waitFor();
    await page.evaluate(()=>{document.querySelector('[name=style][value=chest]').click();document.querySelector('[name=reward][value=points]').click();});
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='What a lovely adventure!');
    const final=await exported();assert.equal(final.total,9);assert.equal(final.collected.length,1);
    assert.equal(final.events.filter(x=>x.event==='decision').length,1);
    assert.deepEqual(errors,[]);
    console.log('PASS: immediate chest/points switches, reset uses visible settings, animation switches preserve progress, historical export modes, invalid reset preserves data, forced keeps award once.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
