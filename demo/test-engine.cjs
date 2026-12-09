const {test} = require('node:test');
const assert = require('node:assert/strict');
const {Session, binomial, mean, draw, rng, validate, WORLDS} = require('./engine.js');
const base = {onboarding:false,style:'egg',reward:'items',horizon:5,rounds1:2,rounds2:1,priorCount:6,park1:'good',park2:'bad',manualEnabled:false,manualText:'',manualPriorText:'',seed:'test-seed'};
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-9, `${a} ≈ ${b}`);

test('worlds are 1 + Binomial(9, p): good .8, neutral .5, bad .2 by default',()=>{
  const c=validate(base);
  assert.deepEqual(WORLDS.map(w=>c.worlds[w].p),[.8,.5,.2]);
  for(const w of WORLDS){
    const d=c.worlds[w].distribution;
    assert.deepEqual(d.map(x=>x.value),[1,2,3,4,5,6,7,8,9,10]);
    close(d.reduce((s,x)=>s+x.probability,0),1);
    close(c.worlds[w].mean,1+9*c.worlds[w].p);
  }
  // P(X = 10) under the good world is .8^9.
  close(c.worlds.good.distribution[9].probability,Math.pow(.8,9));
  // Degenerate worlds are allowed: p = 0 always gives the smallest value.
  assert.deepEqual(binomial(4,0,2).map(x=>x.probability),[1,0,0,0,0]);
  close(mean(binomial(3,.5,0)),1.5);
});
test('the binomial parameters and world p values can be changed',()=>{
  const c=validate({...base,binomN:4,binomMin:0,pGood:.9,pNeutral:.6,pBad:.1});
  assert.deepEqual(c.worlds.good.distribution.map(x=>x.value),[0,1,2,3,4]);
  close(c.worlds.neutral.mean,2.4);assert.equal(c.maxValue,4);
  for(const bad of [{pGood:1.2},{pBad:-.1},{pNeutral:'x'},{binomN:0},{binomN:31},{binomMin:-1},{park1:'great'},{park2:''},{rounds1:0},{rounds2:31},{rounds1:1.5}]) assert.throws(()=>validate({...base,...bad}));
});
test('the studio can jump to the end: the last round with its first egg open, one Keep finishes the game',()=>{
  const s=new Session({...base,rounds1:2,rounds2:2});
  assert.equal(s.jumpTo('end'),true);assert.equal(s.phase,'game');assert.equal(s.round,3);assert.equal(s.park(),1);assert.equal(s.revealed,true);
  assert.deepEqual(s.collected.map(x=>[x.round,x.park,x.value,x.jumped]),[0,1,2].map(r=>[r+1,r<2?1:2,s.sequences[r][0],true]));
  const before=s.total();assert.equal(s.choose('keep'),true);assert.equal(s.phase,'complete');assert.equal(s.total(),before+s.sequences[3][0]);
  assert.equal(s.events.filter(e=>e.event==='decision').length,1);
});
test('the parks’ background is scenery unless set to one plain colour, and every event records it',()=>{
  assert.equal(validate(base).background,'scenery');assert.equal(validate({...base,background:'plain'}).background,'plain');
  assert.throws(()=>validate({...base,background:'stripes'}));
  const s=new Session({...base,background:'plain'});assert.ok(s.events.every(e=>e.background==='plain'));
});
test('a session plays park 1 then park 2, each drawn from its own world (all nine conditions)',()=>{
  for(const park1 of WORLDS)for(const park2 of WORLDS){
    const s=new Session({...base,park1,park2,rounds1:5,rounds2:5});
    assert.equal(s.config.condition,`${park1}-${park2}`);assert.equal(s.config.rounds,10);assert.equal(s.sequences.length,10);
    assert.deepEqual(s.config.parks.map(p=>[p.world,p.rounds,p.firstRound]),[[park1,5,0],[park2,5,5]]);
    assert.ok(s.sequences.flat().every(v=>v>=1&&v<=10));
  }
  // With the same seed, park 1's eggs don't depend on park 2's world, and vice versa.
  const gb=new Session({...base,park1:'good',park2:'bad'}), gn=new Session({...base,park1:'good',park2:'neutral'}), nb=new Session({...base,park1:'neutral',park2:'bad'});
  assert.deepEqual(gb.sequences.slice(0,2),gn.sequences.slice(0,2));assert.deepEqual(gb.sequences.slice(2),nb.sequences.slice(2));
  // Same random stream, higher p: never a smaller egg at the same position.
  const good=new Session({...base,park1:'good'}).sequences.slice(0,2).flat(), bad=new Session({...base,park1:'bad'}).sequences.slice(0,2).flat();
  assert.ok(good.every((v,i)=>v>=bad[i]));
});
test('large samples match each world',()=>{
  const c=validate(base), r=rng('big');
  for(const w of WORLDS){const n=20000;let sum=0;for(let i=0;i<n;i++)sum+=draw(c.worlds[w].distribution,r);assert.ok(Math.abs(sum/n-c.worlds[w].mean)<.06,`${w}: ${sum/n}`);}
});
test('practice eggs and the pretend round come from park 1’s world',()=>{
  const n=30, good=new Session({...base,park1:'good',priorCount:n}), bad=new Session({...base,park1:'bad',priorCount:n});
  const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
  assert.ok(avg(good.prior)>avg(bad.prior)+3);
  assert.equal(good.practice.length,3);assert.ok(avg(good.practice)>=avg(bad.practice));
  // Park 2's world never changes the practice.
  assert.deepEqual(new Session({...base,park2:'good'}).prior,new Session({...base,park2:'bad'}).prior);
  assert.deepEqual(new Session({...base,park2:'good'}).practice,new Session({...base,park2:'bad'}).practice);
  // And the practice never changes the game's eggs.
  assert.deepEqual(new Session({...base,priorCount:0}).sequences,new Session({...base,priorCount:25,reward:'points',style:'chest'}).sequences);
  assert.deepEqual(new Session(base).sequences,new Session(base).sequences);
  assert.notDeepEqual(new Session(base).sequences,new Session({...base,seed:'other'}).sequences);
});
test('manual sequences repeat one row or use a different row each round (across both parks)',()=>{
  const a=new Session({...base,manualEnabled:true,manualText:'0,2,4,6,999'});
  assert.deepEqual(a.sequences,Array.from({length:3},()=>[0,2,4,6,999]));
  a.sequences[0][0]=8;assert.equal(a.sequences[1][0],0);
  const b=new Session({...base,horizon:2,rounds1:1,rounds2:1,manualEnabled:true,manualText:'1,2\n3,4'});
  assert.deepEqual(b.sequences,[[1,2],[3,4]]);
  assert.throws(()=>validate({...base,manualEnabled:true,manualText:'1,2'}));
  assert.throws(()=>validate({...base,manualEnabled:true,manualText:'1,2,3,4,5\n1,2,3,4,5'}));
  assert.throws(()=>validate({...base,manualPriorText:'1,2'}));
});
test('practice eggs never contribute to points and lead to the gate into park 1',()=>{
  const s=new Session({...base,priorCount:2,manualPriorText:'8,10'});
  assert.equal(s.reveal(),false);s.start();assert.equal(s.phase,'prior');
  assert.equal(s.nextPrior(),false);s.reveal();assert.equal(s.value(),8);
  assert.equal(s.choose('keep'),false);s.nextPrior();s.reveal();assert.equal(s.value(),10);s.nextPrior();
  assert.equal(s.phase,'gate');assert.equal(s.reveal(),false);assert.equal(s.choose('keep'),false);assert.equal(s.beginRound(),false);
  assert.equal(s.beginGame(),true);
  assert.equal(s.phase,'game');assert.equal(s.round,0);assert.equal(s.index,0);assert.equal(s.total(),0);assert.equal(s.collected.length,0);
  assert.equal(s.beginGame(),false);
});
test('with no practice at all, the game starts straight away',()=>{
  const s=new Session({...base,priorCount:0});s.start();assert.equal(s.phase,'game');
});
test('after park 1’s last round comes the trip to park 2; events say which park and world',()=>{
  const s=new Session({...base,priorCount:0,horizon:2,rounds1:2,rounds2:2,manualEnabled:true,manualText:'2,8\n4,6\n1,9\n3,5'});
  s.start();
  const play=action=>{s.reveal();s.choose(action);};
  play('keep');assert.equal(s.phase,'roundEnd');assert.equal(s.park(),0);assert.equal(s.roundInPark(),0);
  s.beginRound();assert.equal(s.phase,'game');assert.equal(s.round,1);
  play('pass');play('forced_keep');assert.equal(s.phase,'roundEnd');
  assert.equal(s.beginRound(),true);assert.equal(s.phase,'travel');assert.equal(s.reveal(),false);
  assert.equal(s.beginRound(),true);assert.equal(s.phase,'game');assert.equal(s.round,2);assert.equal(s.park(),1);assert.equal(s.roundInPark(),0);
  play('keep');s.beginRound();assert.equal(s.round,3);assert.equal(s.roundInPark(),1);play('keep');
  assert.equal(s.phase,'complete');assert.equal(s.total(),2+6+1+3);
  assert.deepEqual(s.collected.map(x=>[x.park,x.world,x.roundInPark,x.value]),[[1,'good',1,2],[1,'good',2,6],[2,'bad',1,1],[2,'bad',2,3]]);
  const decisions=s.events.filter(e=>e.event==='decision');
  assert.deepEqual(decisions.map(e=>[e.round,e.park,e.world,e.roundInPark]),[[1,1,'good',1],[2,1,'good',2],[2,1,'good',2],[3,2,'bad',1],[4,2,'bad',2]]);
  assert.equal(s.events.filter(e=>e.event==='park_started').length,2);
  assert.deepEqual(s.events.find(e=>e.event==='travel_view'),{...s.events.find(e=>e.event==='travel_view'),from:'good',to:'bad'});
  const data=s.export();assert.equal(data.schemaVersion,3);assert.equal(data.design.condition,'good-bad');assert.deepEqual(data.design.parks.map(p=>p.world),['good','bad']);
});
test('a single park (park 2 with zero rounds) ends without a trip',()=>{
  const s=new Session({...base,priorCount:0,horizon:1,rounds1:2,rounds2:0});
  s.start();s.reveal();s.choose('forced_keep');assert.equal(s.beginRound(),true);assert.equal(s.phase,'game');
  s.reveal();s.choose('forced_keep');assert.equal(s.phase,'complete');
  assert.equal(new Session({...base,rounds2:0}).jumpTo('travel'),false);
});
test('passing loses a prize, keeping ends a round, and only chosen prizes accumulate',()=>{
  const s=new Session({...base,priorCount:0,horizon:3,rounds1:2,rounds2:0,manualEnabled:true,manualText:'2,8,10\n4,6,10'});
  s.start();assert.equal(s.phase,'game');assert.equal(s.beginRound(),false);assert.equal(s.choose('keep'),false);
  s.reveal();assert.equal(s.reveal(),false);assert.equal(s.choose('forced_keep'),false);s.choose('pass');
  assert.equal(s.index,1);assert.equal(s.collected.length,0);s.reveal();s.choose('keep');
  assert.equal(s.phase,'roundEnd');assert.equal(s.total(),8);assert.equal(s.reveal(),false);assert.equal(s.choose('keep'),false);
  s.beginRound();s.reveal();s.choose('keep');assert.equal(s.phase,'complete');assert.equal(s.total(),12);
  assert.equal(s.beginRound(),false);assert.equal(s.collected.length,2);
  const data=s.export();assert.deepEqual(data.fullWorldSequences,[[2,8,10],[4,6,10]]);
  assert.equal(data.events.filter(e=>e.event==='reveal').length,3);
  assert.equal(data.events.filter(e=>e.event==='decision').length,3);
});
test('final prize is forced, including a one-egg horizon',()=>{
  const s=new Session({...base,priorCount:0,horizon:1,rounds1:1,rounds2:0,manualEnabled:true,manualText:'0'});
  s.start();s.reveal();
  assert.equal(s.choose('pass'),false);assert.equal(s.choose('keep'),false);assert.equal(s.choose('forced_keep'),true);
  assert.equal(s.phase,'complete');assert.equal(s.total(),0);assert.equal(s.collected.length,1);
  const decision=s.events.find(e=>e.event==='decision');assert.equal(decision.forced,true);assert.ok(decision.reactionMs>=0);
});
test('all bounded settings are validated',()=>{
  for (const config of [{horizon:0},{rounds1:31},{priorCount:-1},{horizon:2.5},{seed:''},{style:'x'},{reward:'x'}]) assert.throws(()=>validate({...base,...config}));
  // Keep & Pass buttons: symbols by default, or words/hands; the choice is stamped on every event.
  assert.equal(validate(base).buttons,'symbols');assert.throws(()=>validate({...base,buttons:'pictures'}));
  const s=new Session({...base,buttons:'hands'});assert.equal(s.events[0].buttons,'hands');
  // Park looks follow the order (meadow, then blossom) unless swapped.
  assert.deepEqual(validate(base).parks.map(p=>p.look),['meadow','blossom']);
  assert.deepEqual(validate({...base,parkSwap:true}).parks.map(p=>p.look),['blossom','meadow']);
});

test('onboarding shows all ten values before practice and does not consume game samples',()=>{
  const s=new Session({...base,onboarding:true});
  const prior=[...s.prior],practiceValues=[...s.practice],world=JSON.stringify(s.sequences);
  s.start();assert.equal(s.phase,'story');assert.equal(s.beginTutorial(),false);assert.equal(s.reveal(),false);
  assert.equal(s.beginCatalog(),true);assert.equal(s.phase,'catalog');assert.equal(s.beginRound(),false);assert.equal(s.reveal(),false);
  assert.deepEqual(s.events.find(x=>x.event==='catalog_view').values,[1,2,3,4,5,6,7,8,9,10]);
  s.beginTutorial();assert.equal(s.events.filter(x=>x.event==='catalog_complete').length,1);
  assert.deepEqual(s.events.find(x=>x.event==='tutorial_started').practiceValues,practiceValues);
  assert.equal(s.phase,'tutorial');assert.equal(s.choose('keep'),false);
  assert.equal(s.tutorialStep,'compare');assert.equal(s.tutorialAnswer('1'),false);
  assert.equal(s.tutorialAnswer('10'),true);s.tutorialAdvance();assert.equal(s.tutorialAnswer('7'),true);s.tutorialAdvance();
  // The practice eggs come right after the point comparisons, before Keep/Pass.
  assert.equal(s.phase,'prior');assert.equal(s.priorIndex,0);while(s.phase==='prior'){assert.equal(s.reveal(),true);s.nextPrior();}assert.equal(s.priorIndex,s.prior.length);
  assert.equal(s.phase,'tutorial');assert.equal(s.tutorialStep,'demo');assert.equal(s.tutorialAdvance('keep'),false);assert.equal(s.reveal(),false);
  // After the demo, Pip shows the basket and the round's eggs; then the pretend round's three eggs are the session's practice draws.
  s.tutorialAdvance();assert.equal(s.tutorialStep,'basket');assert.equal(s.reveal(),false);
  s.tutorialAdvance();assert.equal(s.tutorialStep,'eggs');assert.equal(s.tutorialAdvance('keep'),false);
  s.tutorialAdvance();assert.equal(s.tutorialStep,'open');assert.equal(s.value(),practiceValues[0]);s.reveal();
  assert.equal(s.tutorialStep,'pass');assert.equal(s.reveal(),false);s.tutorialAdvance('pass');
  s.tutorialAdvance();assert.equal(s.value(),practiceValues[1]);s.reveal();assert.equal(s.tutorialStep,'keep');s.tutorialAdvance('keep');
  s.tutorialAdvance();assert.equal(s.value(),practiceValues[2]);s.tutorialAdvance();s.reveal();assert.equal(s.tutorialStep,'lastKept');
  assert.equal(s.tutorialAnswer('no'),false);assert.equal(s.tutorialAdvance('keep'),false);
  assert.deepEqual(s.events.filter(x=>x.event==='tutorial_reveal').map(x=>x.value),practiceValues);
  assert.equal(s.total(),0);assert.equal(s.collected.length,0);
  assert.equal(s.events.filter(x=>x.event==='decision').length,0);
  assert.ok(s.events.filter(x=>x.event.startsWith('tutorial')).every(x=>x.round===null&&x.park===null));
  assert.equal(s.events.filter(x=>x.event==='prior_complete').length,1);
  // The practice's last kept prize leads to the gate, then round 1; the practice can't be restarted from the game.
  s.tutorialAdvance();assert.equal(s.phase,'gate');s.beginGame();assert.equal(s.phase,'game');assert.equal(s.round,0);assert.equal(s.beginTutorial(),false);
  assert.equal(s.events.filter(x=>x.event==='tutorial_complete').length,1);
  assert.deepEqual(s.prior,prior);assert.equal(JSON.stringify(s.sequences),world);
  assert.deepEqual(s.sequences,new Session({...base,onboarding:false}).sequences);
});

test('onboarding can lead through the gate to a one-egg game without practice eggs',()=>{
  const s=new Session({...base,onboarding:true,priorCount:0,horizon:1,rounds1:1,rounds2:0});
  s.phase='tutorial';s.tutorialStep='lastKept';s.tutorialAdvance();assert.equal(s.phase,'gate');s.beginGame();
  s.reveal();assert.equal(s.choose('forced_keep'),true);assert.equal(s.phase,'complete');
});
test('Pip’s carrot journey adds a one-screen tale after the hello, then continues as before',()=>{
  const s=new Session({...base,priorCount:0,journey:true});
  assert.equal(s.start(),true);assert.equal(s.phase,'tale');assert.equal(s.beginTutorial(),false);
  assert.equal(s.finishTale(),true);assert.equal(s.phase,'game');assert.equal(s.finishTale(),false);
  assert.deepEqual(s.events.map(e=>e.event),['session_created','session_started','tale_view','tale_complete','park_started','round_started']);
  const off=new Session({...base,priorCount:0});off.start();assert.equal(off.phase,'game');
});
test('the studio can jump a fresh session straight to any screen',()=>{
  const s=new Session({...base,onboarding:true});
  assert.equal(s.jumpTo('basket'),true);assert.equal(s.tutorialStep,'basket');assert.equal(s.revealed,false);
  assert.equal(s.jumpTo('eggs'),true);assert.equal(s.tutorialStep,'eggs');
  assert.equal(s.jumpTo('pass'),true);assert.equal(s.phase,'tutorial');assert.equal(s.tutorialStep,'pass');assert.equal(s.revealed,true);
  assert.equal(s.tutorialAdvance('pass'),true);assert.equal(s.tutorialStep,'gone');
  assert.equal(s.jumpTo('prior'),true);assert.equal(s.phase,'prior');assert.equal(s.priorIndex,0);
  assert.equal(s.jumpTo('game'),true);assert.equal(s.phase,'game');assert.equal(s.round,0);assert.equal(s.index,0);
  assert.equal(s.jumpTo('gate'),true);assert.equal(s.phase,'gate');
  assert.equal(s.jumpTo('travel'),true);assert.equal(s.phase,'travel');assert.equal(s.round,1);
  assert.equal(s.jumpTo('park2'),true);assert.equal(s.phase,'game');assert.equal(s.round,2);assert.equal(s.park(),1);
  assert.equal(s.jumpTo('nowhere'),false);assert.equal(s.jumpTo('recall'),false);assert.equal(s.jumpTo('instructions'),false);
  assert.equal(s.events.filter(e=>e.event==='studio_jump').length,8);
});
