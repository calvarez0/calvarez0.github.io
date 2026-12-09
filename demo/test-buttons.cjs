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
// In the game, every screen shows exactly two action buttons in the same two places; unavailable choices are disabled, never removed.
// The one exception is a round's first egg, which has none (it's tapped).
// Before the game (intro, tutorial, examples), a screen with only one thing to do shows one button, centred in the same row.
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try {
    for(const [width,height,reward,look] of [[1440,900,'items','words'],[390,844,'points','hands'],[1100,560,'items','symbols'],[390,844,'items','words']]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await page.locator('#journey-enabled').uncheck();await page.locator('[name=reward][value=items]').check();await page.locator('#voice-enabled').uncheck();
      await page.locator(`[name=reward][value=${reward}]`).check();await page.locator(`[name=buttons][value=${look}]`).check();await page.locator('[name=tracker][value=row]').check();
      await page.locator('#horizon').fill('3');await page.locator('#rounds-1').fill('2');await page.locator('#rounds-2').fill('0');await page.locator('#prior-count').fill('2');
      await page.locator('#manual-settings').evaluate(e=>e.open=true);await page.locator('#manual-enabled').check();
      await page.locator('#manual-values').fill('2,8,10\n4,6,10');await page.locator('#manual-prior').fill('8,10');
      await page.locator('#reset-game').click();await page.locator('#studio-toggle').click();
      // Record every state the action bar passes through, including the transient opening/counting states.
      await page.evaluate(()=>{
        window.actionStates=[];
        const snap=()=>window.actionStates.push({title:document.querySelector('#game-title').textContent,game:/^Round \d/.test(document.querySelector('#round-status').textContent)&&!document.querySelector('#play-action'),over:Math.max((g=>g.scrollHeight-g.clientHeight)(document.querySelector('#game-scroll')),Math.max(...['.scene-copy','.reveal-area','.scene-caption'].map(q=>document.querySelector(q).getBoundingClientRect().bottom))-document.querySelector('#scene').getBoundingClientRect().bottom-1),buttons:[...document.querySelectorAll('#actions button')].map(b=>{const r=b.getBoundingClientRect();return {text:b.textContent,disabled:b.disabled,spent:b.classList.contains('spent'),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),clipped:b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1};})});
        snap();new MutationObserver(snap).observe(document.querySelector('#actions'),{childList:true,attributes:true,subtree:true,characterData:true});
        // A new screen may leave the (empty) action bar untouched, so a new title counts as a state too.
        new MutationObserver(snap).observe(document.querySelector('#game-title'),{childList:true,characterData:true,subtree:true});
      });
      const click=async id=>{await page.locator(id).click();};
      // Pip's hello, the story, the rewards, right answers, the demo and the examples all move on by themselves:
      // the only taps before the game are the answers, Open and the practice Pass/Keep.
      assert.equal(await page.locator('#actions button').count(),0);
      await page.locator('[data-answer="1"]').click();await page.locator('[data-answer="10"]').click();
      await page.locator('[data-answer="7"]').click();
      await practiceEggs(page,2);
      // The pretend round: its eggs open by themselves (opening was practised before); pass, then keep. The very last egg opens
      // and is kept by itself.
      await click('#tutorial-pass');
      await click('#tutorial-keep');
      await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='The last prize is yours!');
      await page.waitForFunction(()=>document.body.dataset.phase==='game',null,{timeout:30000});assert.equal(await page.locator('#play-action').count(),0);
      await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='Egg 1 of 3');
      // No "Next round": after the round's last egg is kept, the next round starts by itself.
      for(let round=0;round<2;round++){
        await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='Egg 1 of 3'&&document.querySelector('#object:not(:disabled)'));
        await tapEgg(page);await click('#pass-action');await click('#pass-action');
        if(round===0)await page.waitForFunction(()=>document.querySelector('#game-title').textContent==='It’s yours!');
        else await page.waitForFunction(()=>/All done/.test(document.querySelector('#actions').textContent));
      }
      const states=await page.evaluate(()=>window.actionStates);
      const [left,right]=states.find(s=>s.game&&s.buttons.length===2).buttons, middle=(left.x+right.x+right.w)/2;
      for(const state of states) {
        const label=`${width}px "${state.title}": ${state.buttons.map(b=>b.text).join(' | ')}`;
        assert.ok(state.over<=0,label+' game scene is cut off by '+state.over);
        // While a Pass plays out, the chosen button is drawn pressed in: not a layout state.
        if(state.buttons.some(b=>b.spent))continue;
        // The open gate, a round's first egg (before it's opened) and a round's end have no buttons at all.
        if(state.game)assert.equal(state.buttons.length,!state.buttons.length&&/^(Egg 1 of|It’s yours!|Time to play!)/.test(state.title)?0:2,label);
        if(state.buttons.length===2) {
          for(const [i,slot] of [left,right].entries())assert.deepEqual([state.buttons[i].x,state.buttons[i].y,state.buttons[i].w,state.buttons[i].h],[slot.x,slot.y,slot.w,slot.h],label);
        } else if(state.buttons.length) {
          assert.equal(state.buttons.length,1,label);const b=state.buttons[0];
          assert.deepEqual([b.y,b.w,b.h],[left.y,left.w,left.h],label);assert.ok(Math.abs(b.x+b.w/2-middle)<=1,label+' is not centred');
        }
        assert.ok(state.buttons.every(b=>!b.clipped),label);
      }
      assert.ok(states.some(s=>!s.game&&s.buttons.length===1)&&states.some(s=>!s.game&&s.buttons.length===2));
      // While an egg opens and its points are counted, Keep and Pass are simply disabled (no "Counting points…" label).
      assert.ok(states.some(s=>s.game&&s.buttons.length===2&&s.buttons.every(b=>b.disabled)));
      assert.ok(states.every(s=>s.buttons.every(b=>!/Counting/.test(b.text))));
      assert.ok(states.some(s=>s.game&&/^Egg 1 of/.test(s.title)&&!s.buttons.length));
      assert.ok(states.length>25,String(states.length));
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log('PASS: every action bar state (catalog, practice, examples, game, counting, round end, complete) keeps two fixed, unclipped buttons in the game and one centred button (or none, on screens that move on by themselves) before it, and a fully visible, non-scrolling scene on desktop, phone and short screens.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
