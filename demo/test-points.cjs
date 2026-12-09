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
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await page.locator('#journey-enabled').uncheck();await page.locator('[name=tracker][value=row]').check();await page.locator('[name=reward][value=items]').check();await page.locator('#voice-enabled').uncheck();
    await page.locator('#onboarding-enabled').uncheck();await page.locator('[name=reward][value=points]').check();
    await page.locator('#manual-settings').evaluate(e=>e.open=true);await page.locator('#manual-enabled').check();
    async function configure(values,prior=''){
      await page.locator('#horizon').fill(String(values.split(',').length));await page.locator('#rounds-1').fill('1');await page.locator('#rounds-2').fill('0');
      await page.locator('#manual-values').fill(values);await page.locator('#prior-count').fill(prior?String(prior.split(',').length):'0');
      await page.locator('#manual-prior').fill(prior);await page.locator('#reset-game').click();
    }
    async function begin(){await page.locator('#primary-action').click();}
    async function data(){const pending=page.waitForEvent('download');await page.locator('#export-json').click();return JSON.parse(await fs.readFile(await(await pending).path(),'utf8'));}
    await page.evaluate(()=>{
      window.countObservations=[];
      new MutationObserver(()=>{
        const prize=document.querySelector('.counting-prize');if(!prize)return;
        const count=Number(prize.dataset.count),stars=prize.querySelectorAll('.count-star').length;
        const last=window.countObservations.at(-1);
        if(!last||last.count!==count)window.countObservations.push({count,stars,number:Number(prize.querySelector('.point-prize').textContent),hasChoice:!!document.querySelector('#keep-action,#pass-action'),score:document.querySelector('#score').textContent});
      }).observe(document.getElementById('reveal-area'),{subtree:true,childList:true,attributes:true,characterData:true});
    });
    async function checkCount(target,ready){
      await page.locator(ready).waitFor();
      const observations=await page.evaluate(()=>window.countObservations);
      assert.deepEqual(observations.map(x=>x.count),Array.from({length:target+1},(_,i)=>i));
      assert.ok(observations.every(x=>x.count===x.stars&&x.count===x.number&&!x.hasChoice));
      assert.equal(await page.locator('.points-stars .count-star').count(),target);
      await page.evaluate(()=>window.countObservations=[]);
    }
    await configure('1,5,10','3');await page.locator('#primary-action').click();await tapEgg(page);
    await checkCount(3,'.prize:not(.counting-prize) .points-stars');assert.equal(await page.locator('#score span').textContent(),'0');
    // The example moves on by itself, to the gate into the game.
    await page.locator('#open-action:not(:disabled):not(.locked)').click();
    await page.waitForFunction(()=>document.body.dataset.phase==='game',null,{timeout:30000});assert.equal(await page.locator('#play-action').count(),0);await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='Egg 1 of 3');await tapEgg(page);
    await checkCount(1,'#keep-action');await page.locator('#pass-action').click();await checkCount(5,'#keep-action:not(:disabled)');
    await page.locator('#pass-action').click();
    await page.waitForFunction(()=>document.querySelector('.counting-prize')?.dataset.count==='6');
    assert.equal(await page.locator('#score span').textContent(),'0');
    await page.locator('#studio-toggle').click();
    await page.screenshot({path:path.join(__dirname,'preview-points-count.png'),fullPage:true});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await checkCount(10,'.prize:not(.counting-prize) .points-stars');
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='What a lovely adventure!');
    await page.locator('#studio-toggle').click();
    const completed=await data();assert.equal(completed.total,10);
    assert.equal(completed.events.filter(x=>x.event==='points_count_complete').length,4);
    const events=completed.events;
    for(let i=0;i<events.length;i++)if(events[i].event==='reveal')assert.equal(events[i-1].event,'points_count_complete');
    assert.deepEqual(events.filter(x=>x.event==='decision').map(x=>x.action),['pass','pass','forced_keep']);
    // Reset cancels a partial count and no stale callback replaces the welcome screen.
    await configure('10,1');await begin();await tapEgg(page);
    await page.waitForFunction(()=>Number(document.querySelector('.counting-prize')?.dataset.count)>=2);
    await page.locator('#reset-game').click();await page.waitForTimeout(700);
    assert.equal(await page.locator('#game-title').textContent(),'Little eggs. Big surprises.');
    assert.equal(await page.locator('#score span').textContent(),'0');
    // Changing presentation in the middle of a count reveals the same value once.
    await begin();await tapEgg(page);
    await page.waitForFunction(()=>Number(document.querySelector('.counting-prize')?.dataset.count)>=2);
    await page.evaluate(()=>document.querySelector('[name=reward][value=items]').click());
    await page.locator('#keep-action').waitFor();assert.match(await page.locator('.treasure-ring').getAttribute('aria-label'),/10 points/);
    const interrupted=await data();assert.equal(interrupted.events.filter(x=>x.event==='reveal').length,1);
    assert.equal(interrupted.events.filter(x=>x.event==='points_count_interrupted').length,1);
    assert.equal(interrupted.events.filter(x=>x.event==='points_count_complete').length,0);
    // Zero stays at zero, with no phantom star, and is still automatically kept.
    await page.locator('[name=reward][value=points]').check();await configure('0');
    await page.evaluate(()=>window.countObservations=[]);await begin();await tapEgg(page);
    await checkCount(0,'.prize:not(.counting-prize) .points-stars');
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='What a lovely adventure!');
    assert.equal((await data()).total,0);
    // Custom values retain exactly one star per point in a compact scrolling field.
    await configure('999,0');await page.evaluate(()=>window.countObservations=[]);await begin();await tapEgg(page);
    await checkCount(999,'#keep-action');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.deepEqual(errors,[]);
    console.log('PASS: every count matches its stars (0, 1, 3, 5, 10, 999); no early choices; prior/game timing, forced keep, reset cancellation, mode interruption and mobile layout.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
