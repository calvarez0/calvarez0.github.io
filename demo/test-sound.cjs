// Optional sound checks: Pip's recorded lines on the first three screens and the points question, the in-game mute button, and the studio's voice/effects switches.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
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
  // A fake audio sink keeps the clips' clocks running even when the machine's sound output is unavailable.
  const browser=await chromium.launch({headless:true,channel:'chrome',args:['--autoplay-policy=no-user-gesture-required','--disable-audio-output']});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    // Record which clips start and pause, and how many effect notes are synthesized.
    await page.addInitScript(()=>{
      window.played=[];window.paused=[];window.notes=0;
      const play=HTMLMediaElement.prototype.play, pause=HTMLMediaElement.prototype.pause;
      HTMLMediaElement.prototype.play=function(){window.played.push(decodeURIComponent(this.src.split('/').pop()));return play.call(this);};
      HTMLMediaElement.prototype.pause=function(){if(!this.paused)window.paused.push(decodeURIComponent(this.src.split('/').pop()));return pause.call(this);};
      const create=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){window.notes++;return create.call(this);};
    });
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await page.locator('#journey-enabled').uncheck();await page.locator('[name=tracker][value=row]').check();await page.locator('[name=reward][value=items]').check();
    const played=()=>page.evaluate(()=>window.played), paused=()=>page.evaluate(()=>window.paused);
    const next=()=>page.locator('#primary-action').click();
    await page.waitForFunction(()=>window.played.includes('hi_im_pip.mp3'));
    // Pip's hello has no egg row or round count; the studio can switch Pip's talking mouth.
    assert.equal(await page.locator('#round-status').textContent(),'');assert.equal(await page.locator('#progress').innerHTML(),'');
    for(const shape of ['round','teeth','smile']){await page.locator(`[name=pip-mouth][value=${shape}]`).check({force:true});assert.equal(await page.evaluate(()=>document.documentElement.dataset.pipMouth),shape);}
    // A re-render of the same screen (a look & feel switch) doesn't restart the line.
    await page.locator('[name=reward][value=points]').check();assert.deepEqual((await played()).filter(x=>x==='hi_im_pip.mp3'),['hi_im_pip.mp3']);
    // (The page opens with Pip's carrot journey on, so his carrot line is due first; switching the journey off here stops it, or
    // stops it before it starts, since Pip waits a beat before speaking.)
    assert.ok(!(await played()).includes('hi im pip carrot.mp3')||(await paused()).includes('hi im pip carrot.mp3'));
    // Reset starts Pip's line again from the top, even on the same screen.
    await page.locator('#reset-game').click();await page.waitForFunction(()=>window.played.filter(x=>x==='hi_im_pip.mp3').length===2);
    // Once Pip has said hello, the story comes up by itself.
    await page.waitForFunction(()=>window.played.includes('lets_hunt_for_poins.mp3'),null,{timeout:20000});
    // Pip's mouth moves with the line, and he is drawn big beside the speech bubble.
    await page.waitForFunction(()=>document.body.classList.contains('pip-talking')&&+getComputedStyle(document.documentElement).getPropertyValue('--mouth')>.3);
    assert.ok((await page.locator('#guide-avatar').boundingBox()).width>=150);
    // Muting stops the line (and, with nothing left to hear, the story moves on); the next screen stays silent until unmuted.
    await page.locator('#mute').click();assert.equal(await page.locator('#mute').getAttribute('aria-pressed'),'true');
    assert.ok((await paused()).includes('lets_hunt_for_poins.mp3'));
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='What’s inside the eggs?');assert.ok(!(await played()).includes('Each egg has one reward.mp3'));
    await page.locator('#mute').click();await page.waitForFunction(()=>window.played.includes('Each egg has one reward.mp3'));
    // The rewards stay up until Pip has finished; then the question comes, with its own line, and each card lights up as Pip says "This one?" and "Or this one?".
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='Which reward has more points?',null,{timeout:20000});
    await page.waitForFunction(()=>window.played.includes('which has more points?.mp3'));
    await page.locator('.comparison-card.named[data-answer="1"]').waitFor();assert.equal(await page.locator('#tap-hint').getAttribute('hidden'),null);
    await page.locator('.comparison-card.named[data-answer="10"]').waitFor();assert.equal(await page.locator('#game-message').textContent(),'');
    await page.waitForFunction(()=>!document.querySelector('.comparison-card.named'));assert.equal(await page.locator('#tap-hint').getAttribute('hidden'),'');
    // Effects: a chime for a right answer, a bonk for a wrong one; switching effects off silences them.
    let before=await page.evaluate(()=>window.notes);await page.locator('[data-answer="10"]').click();
    assert.ok(await page.evaluate(()=>window.notes)>before,'no chime for a right answer');
    await page.locator('#effects-enabled').uncheck();
    before=await page.evaluate(()=>window.notes);await page.locator('[data-answer="4"]').click();await page.locator('[data-answer="7"]').click();
    assert.equal(await page.evaluate(()=>window.notes),before);
    // The example eggs: "Let's practice…" on the first, then each value says its points; repeated values use their two takes in turn.
    await page.locator('#effects-enabled').check();await page.locator('#onboarding-enabled').uncheck();
    await page.locator('#manual-settings').evaluate(e=>e.open=true);await page.locator('#prior-count').fill('5');await page.locator('#manual-prior').fill('10, 6, 10, 6, 4');await page.locator('#reset-game').click();
    if(await page.locator('#restart-confirm').isVisible())await page.locator('#restart-confirm').click();
    await page.evaluate(()=>window.played=[]);await next();
    await page.waitForFunction(()=>window.played.includes('lets practice opening eggs.mp3'));
    // Each example moves on by itself once its points have been said.
    await practiceEggs(page,5);
    await page.locator('#play-action:not(.waiting):not(.locked)').click({force:true,timeout:20000});
    await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='Egg 1 of 5',null,{timeout:20000});
    assert.deepEqual((await played()).filter(x=>/points/.test(x)),['ten points.mp3','six points 1.mp3','ten points 2.mp3','six points 2.mp3','four points.mp3']);
    // Mute is remembered across a reload.
    await page.locator('#mute').click();await page.reload();
    assert.equal(await page.locator('#mute').getAttribute('aria-pressed'),'true');await page.waitForTimeout(500);assert.deepEqual(await played(),[]);
    await page.locator('#mute').click();assert.equal(await page.evaluate(()=>localStorage.getItem('wonderwood-muted')),'0');
    // With Pip's voice off, a fresh start says nothing.
    await page.locator('#voice-enabled').uncheck();await page.locator('#reset-game').click();
    const count=(await played()).length;await page.waitForTimeout(400);assert.equal((await played()).length,count);
    assert.deepEqual(errors,[]);
    console.log('PASS: Pip’s lines play on the first three screens and the points question (once per visit, stopped on leaving), the cards follow his “This one? Or this one?”, his mouth moves while he talks (three studio shapes), reset replays the line, mute silences and resumes (and is remembered after a reload), the example eggs say their points, voice and effects switches work independently; no browser errors.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
