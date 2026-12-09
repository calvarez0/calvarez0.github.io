const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
// The first egg has no button: the child taps the egg itself.
const tapEgg=page=>page.locator('#object:not(.locked):not(:disabled):not(.await-round)').click({force:true,timeout:20000});
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
    // The row of eggs is the default way of showing the eggs left.
    assert.equal(await page.locator('[name=tracker]:checked').inputValue(),'row');assert.equal(await page.locator('#progress .egg-carton').count(),0);
    await page.locator('#journey-enabled').uncheck();await page.locator('[name=tracker][value=row]').check();await page.locator('[name=reward][value=items]').check();await page.locator('#voice-enabled').uncheck();
    await page.locator('#onboarding-enabled').uncheck();await page.locator('#horizon').fill('5');await page.locator('#rounds-1').fill('2');await page.locator('#rounds-2').fill('0');
    await page.locator('#prior-count').fill('2');await page.locator('#manual-settings').evaluate(e=>e.open=true);
    await page.locator('#manual-enabled').check();await page.locator('#manual-values').fill('1,2,3,4,5');await page.locator('#manual-prior').fill('3,2');
    await page.locator('#reset-game').click();
    const states=()=>page.locator('#progress .sequence-token').evaluateAll(xs=>xs.map(x=>x.dataset.state));
    assert.equal(await page.locator('#progress .sequence-token').count(),5);
    await page.locator('#primary-action').click();assert.deepEqual(await states(),['current-closed','remaining']);
    await tapEgg(page);await page.locator('.prize').waitFor();assert.deepEqual(await states(),['current-open','remaining']);
    // The arrow button passes the example: the next egg comes up and opens by itself; after the last one, the gate.
    await page.locator('#open-action:not(:disabled):not(.locked)').click();
    await page.waitForFunction(()=>document.querySelector('#progress .sequence-token:last-child')?.dataset.state==='current-open'&&document.querySelector('#reveal-area .prize:not(.counting-prize)'));assert.deepEqual(await states(),['passed','current-open']);
    await page.locator('#open-action:not(:disabled):not(.locked)').click();
    await page.waitForFunction(()=>document.body.dataset.phase==='game',null,{timeout:30000});assert.equal(await page.locator('#play-action').count(),0);
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='Egg 1 of 5');
    assert.equal(await page.locator('#progress .is-closed').count(),5);
    await tapEgg(page);await page.locator('#pass-action').click();await page.locator('#keep-action:not(:disabled)').waitFor();
    assert.deepEqual(await states(),['passed','current-open','remaining','remaining','remaining']);
    assert.equal((await page.locator('#progress').textContent()).trim(),'');
    assert.doesNotMatch(await page.locator('#scene-caption').textContent(),/(Egg|Chest) \d+ of \d+/);
    await page.locator('#studio-toggle').click();
    await page.screenshot({path:path.join(__dirname,'preview-egg-sequence.png'),fullPage:true});
    await page.locator('#studio-toggle').click();await page.locator('[name=style][value=chest]').check();
    assert.equal(await page.locator('#progress .sequence-list').getAttribute('data-style'),'chest');
    assert.deepEqual(await states(),['passed','current-open','remaining','remaining','remaining']);
    await page.locator('#studio-toggle').click();await page.screenshot({path:path.join(__dirname,'preview-chest-sequence.png'),fullPage:true});
    await page.locator('#keep-action').click();assert.deepEqual(await states(),['passed','kept','unreached','unreached','unreached']);
    await page.waitForFunction(()=>/ 1 of 5$/.test(document.querySelector('#game-title').textContent));assert.deepEqual(await states(),['current-closed','remaining','remaining','remaining','remaining']);
    await page.locator('#studio-toggle').click();await page.locator('[name=reward][value=points]').check();await tapEgg(page);
    await page.locator('.counting-prize').waitFor();assert.deepEqual(await states(),['current-open','remaining','remaining','remaining','remaining']);
    // Every icon remains within the visible counter, including the maximum horizon.
    await page.locator('#horizon').fill('30');await page.locator('#manual-values').fill(Array(30).fill(1).join(','));
    await page.locator('#prior-count').fill('0');await page.locator('#manual-prior').fill('');await page.locator('#reset-game').click();
    assert.equal(await page.locator('#progress .sequence-token').count(),30);
    assert.equal(await page.evaluate(()=>{
      const box=document.getElementById('progress').getBoundingClientRect();
      return document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.sequence-token')].every(x=>{const r=x.getBoundingClientRect();return r.left>=box.left&&r.right<=box.right&&r.top>=box.top&&r.bottom<=box.bottom;});
    }),true);
    await page.locator('#horizon').fill('1');await page.locator('#manual-values').fill('1');await page.locator('#rounds-1').fill('1');await page.locator('#rounds-2').fill('0');await page.locator('#reset-game').click();
    await page.locator('#primary-action').click();await tapEgg(page);
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='What a lovely adventure!');
    assert.deepEqual(await states(),['kept']);assert.equal(await page.locator('#progress .is-open').count(),1);
    // The egg carton (studio: Eggs left in the round): one cup per egg, full cups are the eggs still to come. The first egg has no button and has
    // already been taken out; each pass takes one more; on the last egg the carton is empty. After a keep, the lid closes.
    await page.locator('[name=tracker][value=carton]').check();
    await page.locator('#horizon').fill('5');await page.locator('#manual-values').fill('1,2,3,4,5');await page.locator('#rounds-1').fill('2');await page.locator('#reset-game').click();
    const inNest=()=>page.locator('#progress .cup.has-egg').count();
    assert.equal(await page.locator('#progress .egg-carton .cup').count(),5);assert.equal(await inNest(),5);
    await page.locator('#primary-action').click();await page.waitForFunction(()=>/^(Egg|Chest) 1 of 5$/.test(document.querySelector('#game-title').textContent));
    assert.equal(await inNest(),4);assert.equal(await page.locator('#actions button').count(),0);assert.equal(await page.locator('#progress .sequence-token').count(),0);
    await tapEgg(page);
    for(const left of [3,2,1,0]){
      await page.locator('#pass-action:not(:disabled)').click();await page.waitForFunction(n=>document.querySelectorAll('#progress .cup.has-egg').length===n,left);
      assert.equal(await page.locator('#progress .egg-carton.is-empty').count(),left?0:1);
      if(left)await page.locator('#keep-action:not(:disabled)').waitFor();
    }
    // The last egg is kept by itself, and the next round starts by itself.
    await page.waitForFunction(()=>/^(Egg|Chest) 1 of 5$/.test(document.querySelector('#game-title').textContent)&&document.body.dataset.phase==='game',null,{timeout:20000});assert.equal(await inNest(),4);
    await tapEgg(page);await page.locator('#keep-action:not(:disabled)').click();
    assert.equal(await page.locator('#progress .egg-carton.is-closed .ct-lid .ct-lock').count(),1);assert.equal(await inNest(),4);assert.equal(await page.locator('#progress .egg-carton.is-empty').count(),0);
    // The original row is one switch away, live.
    await page.locator('[name=tracker][value=row]').check();assert.equal(await page.locator('#progress .sequence-token').count(),5);assert.equal(await page.locator('#progress .egg-carton').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS: literal egg/chest sequence, prior/game transitions, pass/keep, live style switch, count-up opening state, round reset, single final prize and 30-icon mobile wrapping; the egg carton (eggs left, empty on the last egg, the lid closing after a keep) and its live switch back to the row.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
