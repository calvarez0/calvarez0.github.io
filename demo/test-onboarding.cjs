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
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    async function data(){const promise=page.waitForEvent('download');await page.locator('#export-json').click();return JSON.parse(await fs.readFile(await(await promise).path(),'utf8'));}
    const title=t=>page.waitForFunction(t=>document.querySelector('#game-title').textContent===t,t);
    const buttons=()=>page.evaluate(()=>[...document.querySelectorAll('#actions button')].map(b=>({id:b.id,disabled:b.disabled})));
    async function compare(){
      // No "Help me count" or "Next" buttons: the cards are the only thing to tap, and a right answer moves on by itself.
      await page.locator('[data-answer="1"]').click();assert.equal(await page.locator('#game-message').textContent(),'');
      assert.equal(await page.locator('#reveal-area.count-along').count(),1);assert.deepEqual(await buttons(),[]);
      await page.locator('[data-answer="10"]').click();assert.deepEqual(await buttons(),[]);
      await page.locator('[data-answer="7"]').click();
    }
    // The child opens every prior example alone, right after the point comparisons and before Keep/Pass is explained.
    // The first egg has no button (the child taps it). After that there is one button: the game's Pass button (an arrow to the
    // next egg), with no Keep yet. After each reveal it passes that egg and the next one comes up and opens by itself.
    async function explore(count){
      if(!count)return;
      await page.locator('#object:not(:disabled)').waitFor();assert.deepEqual(await buttons(),[]);
      assert.equal(await page.locator('#game-title').textContent(),'Let’s practice opening eggs!');assert.equal(await page.locator('#progress .sequence-token').count(),count);
      await tapEgg(page);
      for(let i=0;i<count;i++){
        await page.waitForFunction(i=>document.querySelectorAll('#progress [data-state=passed]').length===i&&document.querySelector('#reveal-area .prize:not(.counting-prize)'),i);
        assert.deepEqual(await buttons(),[{id:'open-action',disabled:false}]);assert.equal(await page.locator('#open-action.pass-choice').count(),1);
        await page.locator('#open-action:not(.locked)').click();
      }
    }
    async function practice(examples=0){
      await compare();await explore(examples);
      // One demo: the first egg passed (2), the second kept (7) and its points in the basket; the last two stay closed. No button: it moves on by itself.
      await page.locator('.demo-choice').waitFor();
      assert.deepEqual(await page.evaluate(()=>[...['.is-gone','.is-kept','.is-locked'].map(c=>document.querySelectorAll('.demo-choice '+c).length),document.querySelector('.demo-choice .demo-basket .eb-count').textContent,document.querySelectorAll('#actions button').length]),[1,1,2,'7',0]);
      // Then the basket ("See this basket?") and the round's eggs ("Here are five eggs!"), with nothing to tap; the basket stays
      // beside the stage for the pretend round. Its first egg opens by itself: opening was practised before the demo.
      await title('See this basket?');assert.deepEqual(await buttons(),[]);
      await title('Here are the eggs!');assert.deepEqual(await buttons(),[]);assert.equal(await page.locator('#side-basket').isVisible(),true);
      assert.deepEqual(await buttons(),[]);
      assert.match(await page.locator('#tutorial-pass').getAttribute('aria-label'),/Gone for good/);assert.equal(await page.locator('#tutorial-pass .cf-symbols').count(),1);assert.equal(await page.locator('.keep-choice').isDisabled(),true);await page.locator('#tutorial-pass').click();
      // Pass: the stars float away and the next egg rolls straight in (no "stays behind" screen).
      await title('Let’s open the next one!');
      // After the pass, the next egg opens by itself.
      await page.locator('#tutorial-keep').click();
      assert.equal(await page.locator('#game-title').textContent(),'You kept a prize!');assert.deepEqual(await buttons(),[]);
      // Practice points don't count: the kept stars go into the round's basket beside the stage, not a scoreboard.
      assert.equal(await page.locator('#side-basket').isVisible(),true);assert.equal(await page.locator('#score').isVisible(),false);
      assert.equal(await page.locator('#side-basket .eb-count').textContent(),await page.locator('#reveal-area .prize').getAttribute('data-value'));
      // The very last egg has no button (it can't be passed), and it opens by itself.
      await title('The last prize is yours!');assert.deepEqual(await buttons(),[]);
    }
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await page.locator('#journey-enabled').uncheck();await page.locator('[name=tracker][value=row]').check();await page.locator('[name=reward][value=items]').check();await page.locator('#voice-enabled').uncheck();
    const before=await data();await page.locator('#studio-toggle').click();
    // Pip's hello, the story and the rewards all move on by themselves.
    assert.deepEqual(await buttons(),[]);
    // The story screen explains the goal before the rewards.
    await page.locator('.demo-story').waitFor();assert.equal(await page.locator('.demo-story .demo-board b').textContent(),'4');assert.deepEqual(await buttons(),[]);
    // "What's inside the eggs?": a ruler from 1 to 10 and three eggs (1, 5, 10) that open one at a time, each into a column
    // with one star per point; then the other columns fill in (no reward cards), and straight on to the comparison.
    await page.locator('.ri-stone.filled').first().waitFor();
    assert.deepEqual(await page.locator('.ri-stone b').allTextContents(),Array.from({length:10},(_,i)=>String(i+1)));
    assert.deepEqual(await page.locator('.ri-stone.filled').evaluateAll(e=>e.map(x=>[+x.querySelector('b').textContent,x.querySelectorAll('.ri-slot.on').length])),Array.from({length:10},(_,i)=>[i+1,i+1]));
    assert.equal(await page.locator('.ci-col,.cg-slot').count(),0);
    assert.equal(await page.locator('.reward-grid').count(),0);
    assert.deepEqual(await buttons(),[]);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.screenshot({path:path.join(__dirname,'preview-reward-guide.png'),fullPage:true});
    await page.locator('[data-answer="1"]').waitFor();
    // Five practice eggs by default: as many as a round has.
    assert.equal(await page.locator('#prior-count').inputValue(),'5');
    await practice(5);
    assert.equal(await page.locator('#score span').textContent(),'0');
    await page.screenshot({path:path.join(__dirname,'preview-practice.png'),fullPage:true});
    // No "Can we go back?", no rules screen: the practice's last prize leads to the gate into park 1, then round 1.
    await page.waitForFunction(()=>document.body.dataset.mode==='park',null,{timeout:30000});await page.waitForFunction(()=>document.body.dataset.phase==='game',null,{timeout:30000});assert.equal(await page.locator('#play-action').count(),0);
    await title('Egg 1 of 5');
    assert.equal(await page.locator('#progress .sequence-token').count(),5);
    assert.equal(await page.locator('#mute').isVisible(),true);
    await page.locator('#studio-toggle').click();const after=await data();
    assert.deepEqual(after.fullWorldSequences,before.fullWorldSequences);assert.deepEqual(after.priorValues,before.priorValues);
    assert.equal(after.total,0);assert.equal(after.events.filter(x=>x.event==='decision').length,0);
    assert.equal(after.events.filter(x=>x.event==='tutorial_reveal').length,3);
    assert.equal(after.events.filter(x=>x.event==='tutorial_complete').length,1);
    assert.equal(after.events.filter(x=>x.event==='tutorial_hint').length,1);
    assert.equal(after.events.filter(x=>x.event==='reveal'&&x.phase==='prior').length,5);
    const order=after.events.map(x=>x.event);assert.ok(order.indexOf('prior_complete')<order.indexOf('tutorial_reveal'));
    assert.ok(order.indexOf('tutorial_complete')<order.indexOf('round_started'));
    assert.ok(after.events.filter(x=>x.event.startsWith('tutorial')).every(x=>x.round===null));
    // Replaying from Reset starts the tour again; chest/points switches still work.
    await page.locator('[name=style][value=chest]').check();await page.locator('[name=reward][value=points]').check();
    await page.locator('#prior-count').fill('0');
    await page.locator('#reset-game').click();
    await page.locator('.ri-stone.filled').first().waitFor();
    assert.equal(await page.locator('.ri-stone b').first().textContent(),'1');assert.equal(await page.locator('.ri-stone').nth(9).locator('.ri-slot.on').count(),10);assert.doesNotMatch(await page.locator('.scene').textContent(),/rare|rarity|common|legendary/i);
    await page.locator('[data-answer="1"]').waitFor();await compare();
    await page.locator('.chest-object').waitFor();
    await page.locator('#tutorial-pass').waitFor();
    // The pretend round's first egg is this session's first practice draw from park 1's world (same seed, same draw).
    const {Session}=require('./engine.js'), seed=await page.locator('#seed').inputValue(), park1=(await page.locator('[name=condition]:checked').inputValue()).split('-')[0];
    const expected=new Session({horizon:5,rounds1:1,rounds2:0,priorCount:0,style:'chest',reward:'points',park1,manualEnabled:false,manualText:'',manualPriorText:'',seed}).practice[0];
    assert.equal(await page.locator('.point-prize').textContent(),String(expected));
    assert.deepEqual(errors,[]);
    console.log('PASS: the eggs opening as in the game and settling on the 1–10 stones, sequence intro and Keep/Pass explainer, hands-free transitions, one-button examples, guided practice straight into the game, gentle corrective feedback, zero score/data leakage, unchanged sampling, reset, chest/points, value comparisons without rarity claims and mobile layout.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
