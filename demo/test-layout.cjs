const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await page.locator('#journey-enabled').uncheck();await page.locator('[name=tracker][value=row]').check();await page.locator('[name=reward][value=items]').check();await page.locator('#voice-enabled').uncheck();
    async function fits(){
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const geometry=await page.evaluate(()=>({height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,vh:innerHeight,vw:innerWidth,y:scrollY,x:scrollX}));
      assert.ok(geometry.height<=geometry.vh+1,JSON.stringify(geometry));assert.ok(geometry.width<=geometry.vw+1,JSON.stringify(geometry));assert.equal(geometry.y,0);assert.equal(geometry.x,0);
      // (Screens that move on by themselves have no button.)
      const button=await (await page.$('#actions button'))?.boundingBox();
      if(button)assert.ok(button.y>=0&&button.y+button.height<=geometry.vh);
      // The game panel never scrolls: its scene content is scaled to fit instead.
      const game=await page.locator('#game-scroll').evaluate(e=>({over:e.scrollHeight-e.clientHeight,clip:document.querySelector('.scene-caption').getBoundingClientRect().bottom-document.querySelector('#scene').getBoundingClientRect().bottom,hidden:!e.clientHeight}));
      if(!game.hidden){assert.ok(game.over<=0,JSON.stringify(game));assert.ok(game.clip<=1,JSON.stringify(game));}
    }
    await fits();await page.screenshot({path:path.join(__dirname,'preview-fullscreen-desktop.png')});
    const originalGame=await page.locator('#game-card').boundingBox();
    await page.locator('#studio-scroll').evaluate(e=>e.scrollTop=e.scrollHeight);
    assert.ok(await page.locator('#studio-scroll').evaluate(e=>e.scrollTop)>0);
    assert.equal(await page.locator('#game-scroll').evaluate(e=>e.scrollTop),0);await fits();
    await page.locator('#studio-toggle').click();assert.equal(await page.locator('#research-panel').isVisible(),false);
    assert.ok((await page.locator('#game-card').boundingBox()).width>originalGame.width);await fits();
    // The game fills the window edge to edge; the studio switch inside the game reopens the studio.
    assert.deepEqual(Object.values(await page.locator('#game-card').boundingBox()),[0,0,1440,900]);
    assert.equal(await page.locator('#studio-toggle').getAttribute('aria-expanded'),'false');await page.locator('#studio-toggle').click();
    assert.equal(await page.locator('#research-panel').isVisible(),true);assert.equal(await page.locator('#studio-toggle').getAttribute('aria-expanded'),'true');await fits();
    await page.locator('#studio-toggle').click();
    await page.locator('#studio-toggle').click();assert.equal(await page.locator('#research-panel').isVisible(),true);
    await page.locator('#studio-scroll').evaluate(e=>e.scrollTop=0);
    const section=page.locator('.settings-section').first();await section.locator('summary').click();assert.equal(await section.getAttribute('open'),null);await section.locator('summary').click();
    await page.locator('#studio-toggle').click();assert.equal(await page.locator('#research-panel').isVisible(),false);await fits();
    // Pip's hello and the story move on by themselves; switch to a phone before the rewards come up.
    await page.setViewportSize({width:390,height:844});
    await page.locator('.ri-stone.filled').first().waitFor();
    assert.equal(await page.locator('.ri-stone').count(),10);assert.equal(await page.locator('.ri-slot').count(),55);assert.equal(await page.locator('.ri-slot.on').count(),55);
    // The rewards screen (all ten columns of stars over the 1–10 stones) fits the phone without the game scrolling.
    await fits();
    await page.locator('#game-scroll').evaluate(e=>e.scrollTop=e.scrollHeight);
    assert.equal(await page.locator('#game-scroll').evaluate(e=>e.scrollTop),0);
    await fits();await page.screenshot({path:path.join(__dirname,'preview-fullscreen-mobile.png')});
    await page.locator('[data-answer]').first().waitFor();assert.equal(await page.locator('#game-scroll').evaluate(e=>e.scrollTop),0);await fits();
    await page.locator('#studio-toggle').click();assert.equal(await page.locator('#research-panel').isVisible(),true);await fits();
    await page.locator('#studio-scroll').evaluate(e=>e.scrollTop=e.scrollHeight);await fits();
    await page.locator('#studio-toggle').click();await fits();
    await page.locator('#studio-toggle').click();assert.equal(await page.locator('#research-panel').isVisible(),true);await fits();
    await page.locator('#studio-toggle').click();await fits();await page.screenshot({path:path.join(__dirname,'preview-collapsed-mobile.png')});
    await page.setViewportSize({width:844,height:390});await fits();
    await page.evaluate(()=>window.scrollTo(100,100));await fits();
    assert.deepEqual(errors,[]);
    console.log('PASS: viewport locked on desktop/mobile/landscape, studio scrolls on its own, game never scrolls (content fits), pinned actions, full-window game with an in-game studio switch and settings, 1–10 stones fit.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
