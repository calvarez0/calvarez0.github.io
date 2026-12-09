// Optional checks for Pip's carrot journey: the tale after the hello, the hop scene after each round, and the finale.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
// The first egg has no button: the child taps the egg itself.
const tapEgg=page=>page.locator('#object:not(.locked):not(:disabled):not(.await-round)').click({force:true,timeout:20000});
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome',args:['--autoplay-policy=no-user-gesture-required','--disable-audio-output']});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{window.played=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.played.push(decodeURIComponent(this.src.split('/').pop()));return play.call(this);};});
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
    await page.locator('#onboarding-enabled').uncheck();await page.locator('[name=reward][value=points]').check();
    await page.locator('#horizon').fill('1');await page.locator('#rounds-1').fill('2');await page.locator('#rounds-2').fill('0');await page.locator('#prior-count').fill('0');
    await page.locator('#manual-settings').evaluate(e=>e.open=true);await page.locator('#manual-enabled').check();await page.locator('#manual-values').fill('7');
    await page.locator('#reset-game').click();await page.locator('#studio-toggle').click();
    const next=()=>page.locator('#primary-action:not(.waiting)').click({timeout:20000});
    const lit=()=>page.locator('.journey-stone.lit').count();
    const title=t=>page.waitForFunction(t=>document.querySelector('#game-title').textContent===t,t,{timeout:40000});
    // Screen 1: Pip, his carrot and the path, with his “hungry” line. No button: once the animation and the line are done, it moves on.
    assert.equal(await page.locator('#game-title').textContent(),'Hi! I’m Pip!');assert.equal(await page.locator('.journey.intro .journey-carrot').count(),1);
    await page.waitForFunction(()=>window.played.includes('hi im pip carrot.mp3'));
    assert.equal(await page.locator('#actions button').count(),0);
    await page.locator('.jr-think.shown').waitFor({timeout:8000});
    // "Can you help me get there?": a "?" speech bubble pops up beside Pip.
    await page.locator('.jr-ask.shown').waitFor({timeout:15000});
    // Screen 2: eggs give stars to the scoreboard, then the stars go onto the path and Pip hops.
    await title('Points help Pip!');assert.equal(await page.locator('#actions button').count(),0);assert.equal(await page.locator('#game-message').textContent(),'');
    await page.waitForFunction(()=>window.played.includes('i can use those points.mp3'));
    await page.waitForFunction(()=>document.querySelector('.jr-board b').textContent==='5',null,{timeout:12000});
    await page.waitForFunction(()=>document.querySelectorAll('.journey-stone.lit').length===5,null,{timeout:12000});
    assert.equal(await page.locator('.journey-stone').count(),10);
    // Then straight into round 1 (no rules screen): the kept 7 points land in the score, then Pip hops 7 stones.
    await title('Egg 1 of 1');await tapEgg(page);
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='Pip hops closer!',null,{timeout:20000});
    await page.locator('#primary-action:not(.waiting)').waitFor({timeout:20000});assert.equal(await lit(),7);
    // One stone per point the session could give (2 rounds × 10), and Pip stands on the 7th.
    assert.equal(await page.locator('.journey.trail .journey-stone').count(),20);
    await page.screenshot({path:path.join(__dirname,'preview-journey.png')});
    // Round 2 (the last): the finale starts from stone 7 and ends on stone 14.
    await next();await tapEgg(page);
    await page.waitForFunction(()=>document.querySelectorAll('.journey-stone.lit').length===14,null,{timeout:20000});
    assert.equal(await page.locator('#game-title').textContent(),'What a lovely adventure!');assert.equal(await page.locator('#score span').textContent(),'14');
    const pending=page.waitForEvent('download');await page.locator('#studio-toggle').click();await page.locator('#export-json').click();
    const data=JSON.parse(await fs.readFile(await(await pending).path(),'utf8'));
    assert.equal(data.config.journey,true);assert.equal(data.events.filter(x=>x.event==='tale_view').length,1);
    assert.deepEqual(data.events.filter(x=>x.event==='journey_scene').map(x=>[x.from,x.to,x.final]),[[0,7,false],[7,14,true]]);
    // Treasures: the value is a ring of stars around the treasure, which comes out of the open egg.
    await page.locator('[name=reward][value=items]').check();await page.locator('#journey-enabled').uncheck();await page.locator('[name=tracker][value=row]').check();await page.locator('#reset-game').click();
    if(await page.locator('#restart-confirm').isVisible())await page.locator('#restart-confirm').click();
    await next();await tapEgg(page);
    await page.locator('.treasure-ring').waitFor();assert.equal(await page.locator('.ring-star').count(),7);assert.equal(await page.locator('.treasure-prize .prize-shell').count(),1);
    // The studio can jump straight to a screen; the practice steps have their own lines.
    const jump=async target=>{if(!(await page.locator('#jump-target').isVisible()))await page.locator('#studio-toggle').click();await page.locator('#jump-target').selectOption(target);await page.locator('#jump-go').click();};
    await page.locator('#onboarding-enabled').check();
    await jump('pass');assert.equal(await page.locator('#game-title').textContent(),'Let’s try Pass!');await page.waitForFunction(()=>window.played.includes('lets try passing.mp3'));
    await jump('keep');assert.equal(await page.locator('#game-title').textContent(),'Now let’s try Keep!');await page.waitForFunction(()=>window.played.includes('now lets try keeping.mp3'));
    await jump('last');await page.waitForFunction(()=>window.played.includes('what if we keep passing.mp3'));
    // "…keep passing until the very last egg": the row steps through to the last egg, which then gets its gold keep badge.
    await page.waitForFunction(()=>document.querySelector('#progress .sequence-token:last-child')?.dataset.state==='current-closed'&&document.querySelectorAll('#progress [data-state=passed]').length>=2,null,{timeout:20000});
    await page.locator('.practice-object.must-keep').waitFor({timeout:20000});
    const data2=await (async()=>{const d=page.waitForEvent('download');await page.locator('#export-json').click();return JSON.parse(await fs.readFile(await(await d).path(),'utf8'));})();
    assert.equal(data2.events.filter(x=>x.event==='studio_jump').at(-1).target,'last');
    assert.deepEqual(errors,[]);
    console.log('PASS: Pip’s two story screens (hello + hungry, points help), moving on by themselves, with their recordings and animations, a hop per point after each round (lit stones match the score), the finale, logged journey scenes, treasure star rings, the studio’s jump-to-screen, and the practice lines (try passing, try keeping, the very last egg); no browser errors.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
