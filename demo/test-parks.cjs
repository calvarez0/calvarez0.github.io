// The 3×3 design in the browser: practice (Practice Garden, plush eggs, no scoreboard) → gate → park 1 → trip → park 2,
// practice eggs from park 1's world, the studio's world cards and condition grid, exports, and phone layout.
// Install Playwright externally, then run with NODE_PATH pointing to it.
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
const {Session}=require('./engine.js');
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:860},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
    const body=k=>page.evaluate(k=>document.body.dataset[k],k);
    const title=t=>page.waitForFunction(t=>document.querySelector('#game-title').textContent===t,t,{timeout:15000});
    const cssVar=name=>page.evaluate(n=>getComputedStyle(document.body).getPropertyValue(n).trim(),name);
    // Studio defaults: 1 + Binomial(9, p) with p = .8/.5/.2, good → bad, five rounds in each park.
    assert.deepEqual(await Promise.all(['#binom-min','#binom-n','#p-good','#p-neutral','#p-bad','#rounds-1','#rounds-2'].map(s=>page.locator(s).inputValue())),['1','9','0.8','0.5','0.2','5','5']);
    assert.equal(await page.locator('[name=condition]:checked').inputValue(),'good-bad');
    assert.equal(await page.locator('#chart-good .bar').count(),10);
    assert.match(await page.locator('#mean-good').textContent(),/Mean 8\.20/);assert.match(await page.locator('#mean-bad').textContent(),/Mean 2\.80/);
    // The slider and the number box stay in step, and the chart follows.
    await page.locator('[data-for=p-neutral]').fill('0.3');
    assert.equal(await page.locator('#p-neutral').inputValue(),'0.3');assert.match(await page.locator('#mean-neutral').textContent(),/Mean 3\.70/);
    await page.locator('#p-neutral').fill('0.5');
    // Neutral → good, two short parks, two practice eggs, no tour.
    await page.locator('[name=condition][value=neutral-good]').check({force:true});
    assert.match(await page.locator('#condition-note').textContent(),/^Neutral → Good/);
    await page.locator('#voice-enabled').uncheck();await page.locator('#onboarding-enabled').uncheck();await page.locator('#journey-enabled').uncheck();await page.locator('[name=tracker][value=row]').check();
    await page.locator('#horizon').fill('2');await page.locator('#rounds-1').fill('2');await page.locator('#rounds-2').fill('1');await page.locator('#prior-count').fill('2');
    await page.locator('#reset-game').click();
    // Practice: the Practice Garden, plush eggs, the Practice badge, no scoreboard.
    await page.locator('#primary-action').click();
    assert.equal(await body('mode'),'practice');assert.equal(await body('scene'),'practice');
    assert.equal(await page.locator('#score').isVisible(),false);
    assert.match(await page.locator('#round-status').textContent(),/Practice/);
    assert.equal(await cssVar('--egg-edge'),'#6aa6dc');
    const seed=await page.locator('#seed').inputValue();
    const expected=new Session({horizon:2,rounds1:2,rounds2:1,priorCount:2,park1:'neutral',park2:'good',style:'egg',reward:'points',manualEnabled:false,manualText:'',manualPriorText:'',seed});
    const shown=[];
    // The practice eggs' button is the game's Pass button (an arrow to the next egg), with no Keep beside it.
    await practiceEggs(page,2,async()=>{shown.push(Number(await page.locator('.prize .point-prize').textContent()));assert.equal(await page.locator('#open-action.pass-choice.next-choice').count(),1);assert.equal(await page.locator('.keep-choice').count(),0);});
    assert.deepEqual(shown,expected.prior);
    // The gate: practice done, then park 1 (Sunny Meadow) opens and the scoreboard arrives.
    await page.waitForFunction(()=>document.body.dataset.mode==='park',null,{timeout:30000});
    assert.equal(await body('mode'),'park');assert.equal(await body('scene'),'meadow');
    assert.equal(await page.locator('#score').isVisible(),true);assert.equal(await page.locator('#score span').textContent(),'0');
    assert.equal(await cssVar('--egg-edge'),'#e09b4f');
    // No Play button: we walk in through the open gate by ourselves.
    await title('Egg 1 of 2');assert.equal(await page.locator('#play-action').count(),0);
    assert.match(await page.locator('#round-status').textContent(),/^Round 1 of 2 · Park 1/);
    // Rounds are baskets: one per round in this park, this round's glowing.
    assert.equal(await page.locator('#round-status .mb-basket').count(),2);assert.equal(await page.locator('#round-status .mb-basket.is-now').count(),1);
    // The row of eggs: the gold arrow sits under the current egg, and a finish flag marks the last egg.
    const under=()=>page.evaluate(()=>{const m=document.querySelector('.seq-marker').getBoundingClientRect(),t=document.querySelector('.sequence-token.is-current').getBoundingClientRect();return Math.abs(m.left+m.width/2-(t.left+t.width/2))<2&&m.top>=t.bottom-6;});
    assert.ok(await under());assert.equal(await page.locator('.sequence-token.is-last .seq-flag').count(),1);
    // No words on the child's screen: the title is for screen readers (and the studio) only.
    assert.equal(await page.locator('#game-title').evaluate(e=>e.getBoundingClientRect().width<=1),true);assert.equal(await page.locator('#child-sees').textContent(),'Egg 1 of 2');
    // Park 1: keep the first egg twice. There is no "Next round" or "Next park": each comes by itself.
    for(let r=0;r<2;r++){
      await title('Egg 1 of 2');
      await tapEgg(page);await page.locator('#keep-action').click();
      await title('It’s yours!');assert.equal(await page.locator('#actions button').count(),0);
      // Keeping the first egg locks the one still ahead; this round's basket (beside the stage and in the badge) is now full.
      assert.equal(await page.locator('.sequence-token.is-unreached .seq-lock').count(),1);
      assert.equal(await page.locator('#round-status .mb-basket.is-done').count(),r+1);
      assert.equal(await page.locator('#side-basket .eb-count').textContent(),await page.locator('#reveal-area .prize').getAttribute('data-value'));
    }
    // The trip: Pip hops to Blossom Grove, which opens, and we walk in by ourselves (no Play): park 2's first round.
    await title('A new park!');
    assert.equal(await body('scene'),'blossom');assert.equal(await cssVar('--egg-edge'),'#d0607f');
    await title('Egg 1 of 2');assert.equal(await page.locator('#play-action').count(),0);
    assert.match(await page.locator('#round-status').textContent(),/^Round 1 of 1 · Park 2/);
    await tapEgg(page);await page.locator('#keep-action').click();
    await page.waitForFunction(()=>/All done/.test(document.querySelector('#actions').textContent));
    // Exports say which park and world every decision came from.
    const jsonDownload=page.waitForEvent('download');await page.locator('#export-json').click();
    const json=JSON.parse(await fs.readFile(await(await jsonDownload).path(),'utf8'));
    assert.equal(json.schemaVersion,3);assert.equal(json.design.condition,'neutral-good');assert.equal(json.design.distribution,'1 + Binomial(9, p)');
    assert.deepEqual(json.design.parks.map(p=>[p.world,p.p,p.rounds,p.look]),[['neutral',.5,2,'meadow'],['good',.8,1,'blossom']]);
    assert.deepEqual(json.collected.map(x=>[x.park,x.world,x.roundInPark]),[[1,'neutral',1],[1,'neutral',2],[2,'good',1]]);
    assert.deepEqual(json.priorValues,expected.prior);assert.deepEqual(json.fullWorldSequences,expected.sequences);
    assert.deepEqual(json.events.filter(e=>['gate_view','travel_view','park_started'].includes(e.event)).map(e=>e.event),['gate_view','park_started','travel_view','park_started']);
    const csvDownload=page.waitForEvent('download');await page.locator('#export-csv').click();
    const csv=(await fs.readFile(await(await csvDownload).path(),'utf8')).split('\r\n');
    assert.match(csv[0],/,condition,style,.*,park,world,p,roundInPark,/);
    assert.match(csv.at(-1),/"neutral-good".*"2","good","0.8","1"/);
    // Swapping the looks: park 1 is Blossom Grove.
    await page.locator('#park-swap').check();await page.locator('#rounds-2').fill('0');
    await page.locator('#jump-target').selectOption('gate');await page.locator('#jump-go').click();
    await page.waitForFunction(()=>document.body.dataset.mode==='park',null,{timeout:30000});assert.equal(await body('scene'),'blossom');
    // Invalid world settings are reported, not applied.
    await page.locator('#p-bad').fill('1.5');await page.locator('#reset-game').click();
    assert.match(await page.locator('#settings-error').textContent(),/bad world/);
    await page.locator('#p-bad').fill('0.2');
    // Phones: the gate and the trip fit without sideways scrolling.
    const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    phone.on('pageerror',e=>errors.push(e.message));
    await phone.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
    for(const target of ['gate','travel']){
      await phone.locator('#jump-target').selectOption(target);await phone.locator('#jump-go').click();
      await phone.waitForFunction(t=>document.body.dataset.scene===(t==='gate'?'meadow':'blossom'),target,{timeout:15000});
      assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),0,target);
    }
    await phone.screenshot({path:path.join(__dirname,'preview-travel-mobile.png')});
    await phone.close();
    // With motion on, the celebrations stay smooth: at least 30 frames a second through the gate's confetti and the round card.
    const live=await browser.newPage({viewport:{width:1280,height:820}});live.on('pageerror',e=>errors.push(e.message));
    await live.goto(pathToFileURL(path.join(__dirname,'index.html')).href);await live.locator('#voice-enabled').uncheck();
    await live.locator('#jump-target').selectOption('gate');await live.locator('#jump-go').click();
    await live.waitForFunction(()=>document.body.dataset.mode==='park',null,{timeout:15000});
    const fps=await live.evaluate(()=>new Promise(done=>{let n=0;const t0=performance.now();(function f(t){n++;if(t-t0<1000)requestAnimationFrame(f);else done(n);})(t0);}));
    assert.ok(fps>=30,'frames per second during the celebration: '+fps);
    assert.equal(await live.locator('canvas').count(),0,'no confetti');
    // "What's inside the eggs?": nothing opens while Pip talks; then the eggs open one at a time as in the game (the coin counts
    // the stars in the pile), and each opened prize settles onto its numbered stone.
    await live.locator('#jump-target').selectOption('catalog');await live.locator('#jump-go').click();
    await live.locator('.ri-stone.shown').first().waitFor({timeout:15000});assert.equal(await live.locator('.ri-stone.filled').count(),0);
    for(const [k,n] of [1,5,10].entries()){
      await live.waitForFunction(n=>{const p=document.querySelector('.ri-stage .points-prize');return p&&p.dataset.count===String(n)&&p.querySelectorAll('.points-stars .count-star').length===n;},n,{timeout:25000});
      await live.waitForFunction(([n,k])=>document.querySelectorAll('.ri-stone')[n-1].classList.contains('filled')&&document.querySelectorAll('.ri-stone.filled').length===k+1,[n,k],{timeout:15000});
    }
    // Pass: the passed egg's stars sink down into their shell; they never rise (rising is what kept stars do).
    await live.locator('#jump-target').selectOption('game');await live.locator('#jump-go').click();
    await tapEgg(live);await live.locator('#pass-action:not(:disabled):not(.locked)').click({timeout:20000});
    const ghost=await live.waitForSelector('.fx-ghost-star'), y=()=>ghost.evaluate(e=>{const r=e.getBoundingClientRect();return r.top+r.height/2;});
    const start=await y();await live.waitForTimeout(520);assert.ok(await y()>start+10,'passed stars go down');
    await live.close();
    await page.locator('#jump-target').selectOption('gate');await page.locator('#jump-go').click();await page.waitForFunction(()=>document.body.dataset.mode==='park',null,{timeout:30000});
    await page.screenshot({path:path.join(__dirname,'preview-gate.png')});
    assert.deepEqual(errors,[]);
    console.log('PASS: Practice Garden (plush eggs, badge, no scoreboard), practice eggs drawn from park 1’s world, the gate into park 1, the trip to park 2, park looks and egg colours, the studio’s worlds and 3×3 condition grid, exports with park/world/condition, swapped looks, invalid p, phone layout.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
