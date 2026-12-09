(function (root) {
  'use strict';
  // Three worlds, each 1 + Binomial(9, p) by default: good (p = .8), neutral (p = .5) and bad (p = .2).
  // A session plays two parks in a row (the 3×3 design: the world of park 1 × the world of park 2).
  const WORLDS = ['good','neutral','bad'];
  const WORLD_NAMES = {good:'Good', neutral:'Neutral', bad:'Bad'};
  // How each park looks, in order. "Swap park looks" reverses them, to counterbalance look against order.
  const LOOKS = ['meadow','blossom'];
  // The eggs opened on "What's inside the eggs?": the lowest value, the middle and the highest, in that order (the other
  // values' columns then fill in with stars).
  const CATALOG_EGGS = [1,5,10];
  const defaults = {binomN:9, binomMin:1, pGood:.8, pNeutral:.5, pBad:.2, park1:'good', park2:'bad', rounds1:5, rounds2:5, parkSwap:false};
  function parseValues(text) {
    const parts = text.trim().split(/[,\s]+/);
    if (!text.trim() || parts.some(x => !/^\d+$/.test(x))) throw Error('Use comma-separated whole-number values.');
    const values = parts.map(Number);
    if (values.some(v => v < 0 || v > 999)) throw Error('Reward values must be whole numbers from 0 to 999.');
    return values;
  }
  // min + Binomial(n, p) as a finite distribution: one row per value, min … min+n, with exact probabilities.
  function binomial(n, p, min) {
    const rows = []; let c = 1;
    for (let k = 0; k <= n; k++) {
      if (k) c = c * (n - k + 1) / k;
      const probability = c * Math.pow(p, k) * Math.pow(1 - p, n - k);
      rows.push({value: min + k, weight: probability, probability});
    }
    return rows;
  }
  function mean(distribution) { return distribution.reduce((s,x) => s + x.value*x.probability, 0); }
  function rng(seed) {
    let h = 2166136261;
    for (let i=0; i<seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    return () => {
      h += 0x6D2B79F5;
      let t = Math.imul(h ^ h >>> 15, 1 | h);
      t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  // Inverse-CDF draw: with the same random stream, a world with a higher p never gives a smaller value at the same position.
  function draw(distribution, random) {
    const p = random(); let sum = 0;
    for (const item of distribution) { sum += item.probability; if (p < sum) return item.value; }
    return distribution[distribution.length-1].value;
  }
  function integer(value, min, max, name) {
    if (!Number.isInteger(value) || value < min || value > max) throw Error(`${name} must be a whole number from ${min} to ${max}.`);
  }
  function validate(input) {
    const config = {...defaults, ...input};
    integer(config.horizon, 1, 30, 'Eggs per round');
    integer(config.rounds1, 1, 30, 'Rounds in park 1');
    integer(config.rounds2, 0, 30, 'Rounds in park 2');
    integer(config.priorCount, 0, 30, 'Practice eggs');
    integer(config.binomN, 1, 30, 'Binomial n');
    integer(config.binomMin, 0, 99, 'Smallest value');
    for (const w of WORLDS) {
      const p = config['p'+WORLD_NAMES[w]];
      if (typeof p !== 'number' || !(p >= 0 && p <= 1)) throw Error(`p for the ${w} world must be a number from 0 to 1.`);
    }
    if (!WORLDS.includes(config.park1) || !WORLDS.includes(config.park2)) throw Error('Choose a world for each park.');
    if (!['egg','chest'].includes(config.style) || !['items','points'].includes(config.reward)) throw Error('Choose a valid reveal and reward style.');
    if (config.buttons !== undefined && !['words','symbols','hands'].includes(config.buttons)) throw Error('Choose how the Keep and Pass buttons look.');
    if (config.tracker !== undefined && !['carton','row'].includes(config.tracker)) throw Error('Choose how the eggs left in a round are shown.');
    if (config.background !== undefined && !['scenery','plain'].includes(config.background)) throw Error('Choose the parks’ background.');
    if (config.speed !== undefined) integer(config.speed, 25, 200, 'Speed (%)');
    if (!config.seed.trim() || config.seed.length > 100) throw Error('Enter a seed of 1–100 characters.');
    const worlds = Object.fromEntries(WORLDS.map(w => { const p = config['p'+WORLD_NAMES[w]], d = binomial(config.binomN, p, config.binomMin); return [w, {p, mean: mean(d), distribution: d}]; }));
    const looks = config.parkSwap ? [...LOOKS].reverse() : LOOKS;
    const parks = [config.park1, config.park2].map((world, i) => ({park: i+1, world, p: worlds[world].p, rounds: config['rounds'+(i+1)], firstRound: i ? config.rounds1 : 0, look: looks[i], distribution: worlds[world].distribution}));
    const result = {...config, buttons:config.buttons||'symbols', tracker:config.tracker||'row', background:config.background||'scenery', speed:config.speed??100, onboarding:config.onboarding!==false, journey:config.journey===true, parkSwap:config.parkSwap===true,
      rounds: config.rounds1 + config.rounds2, condition: `${config.park1}-${config.park2}`, worlds, parks, maxValue: config.binomMin + config.binomN};
    result.manualPrior = config.manualPriorText.trim() ? parseValues(config.manualPriorText) : null;
    if (result.manualPrior && result.manualPrior.length !== config.priorCount) throw Error('The exact practice-egg list must match the number of practice eggs.');
    result.manual = null;
    if (config.manualEnabled) {
      result.manual = config.manualText.trim().split(/\n/).filter(x => x.trim()).map(parseValues);
      if (result.manual.length !== 1 && result.manual.length !== result.rounds) throw Error(`Enter one manual line to repeat, or one line for each of the ${result.rounds} rounds.`);
      if (result.manual.some(x => x.length !== config.horizon)) throw Error(`Each manual round must contain exactly ${config.horizon} values.`);
    }
    return result;
  }
  const IN_PARK = ['game','roundEnd','complete'];
  class Session {
    constructor(config) {
      this.config = validate(config);
      this.initialConfig = JSON.parse(JSON.stringify(this.config));
      this.id = 'ww-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,7);
      this.createdAt = new Date().toISOString();
      const c = this.config, home = c.parks[0].distribution;
      // Everything opened before the game (the practice eggs and the three eggs of the pretend round) comes from park 1's world,
      // each from its own stream, so changing how many practice eggs there are never changes the game's eggs.
      const p = rng(config.seed + ':prior'), t = rng(config.seed + ':practice'), w = [rng(config.seed + ':world:1'), rng(config.seed + ':world:2')];
      this.prior = c.manualPrior || Array.from({length: c.priorCount}, () => draw(home, p));
      this.practice = Array.from({length: 3}, () => draw(home, t));
      this.sequences = Array.from({length: c.rounds}, (_,i) => c.manual ? [...c.manual[c.manual.length === 1 ? 0 : i]] : Array.from({length: c.horizon}, () => draw(c.parks[this.parkOf(i)].distribution, w[this.parkOf(i)])));
      this.phase = 'welcome'; this.round = 0; this.index = 0; this.priorIndex = 0; this.revealed = false;
      this.tutorialStep = 'demo';
      this.collected = []; this.events = []; this.visibleAt = null;
      this.log('session_created', {condition: c.condition});
    }
    parkOf(round) { return round < this.config.rounds1 ? 0 : 1; }
    // The park being played (0 or 1), and the round within it.
    park() { return this.parkOf(this.round); }
    roundInPark() { return this.round - this.config.parks[this.park()].firstRound; }
    log(type, details = {}) {
      const inPark = IN_PARK.includes(this.phase), park = inPark ? this.config.parks[this.park()] : null;
      this.events.push({event: type, timestamp: new Date().toISOString(), elapsedMs: Date.now()-Date.parse(this.createdAt), round:inPark?this.round+1:null, park:park?park.park:null, world:park?park.world:null, roundInPark:inPark?this.roundInPark()+1:null, style:this.config.style, reward:this.config.reward, buttons:this.config.buttons, tracker:this.config.tracker, background:this.config.background, speed:this.config.speed, ...details});
    }
    // With Pip's carrot journey on, a one-screen tale (why points matter to Pip) comes right after the hello.
    start() {
      if (this.phase !== 'welcome') return false;
      if (this.config.journey) {this.phase='tale';this.log('session_started');this.log('tale_view');return true;}
      this.log('session_started');
      this.afterIntro();
      return true;
    }
    // Studio preview shortcut: put this (fresh) session straight onto one screen. Logged as studio_jump, so jumped sessions are easy to spot.
    jumpTo(target) {
      const tutorial={compare:'compare',demo:'demo',basket:'basket',eggs:'eggs',open:'open',pass:'pass',keep:'keep',last:'lastOpen'};
      this.revealed=false;this.index=0;this.round=0;
      if(target in tutorial){this.phase='tutorial';this.tutorialStep=tutorial[target];this.priorIndex=this.prior.length;this.revealed=['pass','keep'].includes(this.tutorialStep);}
      else if(target==='prior'){if(!this.prior.length)return false;this.phase='prior';this.priorIndex=0;}
      else if(target==='gate'){this.priorIndex=this.prior.length;this.phase='gate';}
      else if(target==='game')this.beginGame();
      else if(['travel','park2'].includes(target)){
        if(!this.config.rounds2)return false;
        this.round=this.config.rounds1-1;this.phase='travel';
        if(target==='park2'){this.round++;this.phase='game';}
      }
      // The end: the game's last round with its first egg already open, so one Keep finishes the game (and plays Pip's
      // finale). Each earlier round counts as having kept its first egg (marked jumped; no decisions are logged).
      else if(target==='end'){
        const c=this.config, last=c.rounds-1;
        this.collected=Array.from({length:last},(_,r)=>{const park=c.parks[this.parkOf(r)];return {round:r+1,park:park.park,world:park.world,roundInPark:r-park.firstRound+1,position:1,value:this.sequences[r][0],forced:c.horizon===1,jumped:true};});
        this.round=last;this.phase='game';this.revealed=true;this.visibleAt=typeof performance==='object'?performance.now():Date.now();
      }
      else if(['welcome','tale','story','catalog'].includes(target))this.phase=target;
      else return false;
      this.log('studio_jump',{target});return true;
    }
    finishTale() {
      if (this.phase !== 'tale') return false;
      this.log('tale_complete');
      this.afterIntro();
      return true;
    }
    // After the hello (and the tale): the tour, else the practice eggs, else straight into the game.
    afterIntro() {
      if(this.config.onboarding){this.phase='story';this.log('story_view',{scriptedValue:4});}
      else if(this.prior.length)this.phase='prior';
      else this.beginGame();
    }
    beginCatalog() {
      if(this.phase!=='story')return false;
      this.phase='catalog';this.log('catalog_view',{values:[1,2,3,4,5,6,7,8,9,10],eggs:[...CATALOG_EGGS]});return true;
    }
    beginTutorial() {
      if(this.phase!=='catalog')return false;
      this.log('catalog_complete');
      this.phase='tutorial';this.tutorialStep='compare';this.revealed=false;this.log('tutorial_started',{practiceValues:[...this.practice],demoValues:[2,7],valueComparisons:[[1,10],[7,4]]});return true;
    }
    // The pretend round: after the Keep/Pass demo, Pip shows the basket the kept points go into and the round's eggs; then its
    // three eggs: passed, kept, and the very last one (kept automatically).
    tutorialReveals() { return {open:['pass',this.practice[0]],nextOpen:['keep',this.practice[1]],lastOpen:['lastKept',this.practice[2]]}; }
    tutorialAdvance(action='next') {
      if(this.phase!=='tutorial')return false;
      const transitions={compareCorrect:['next','compareClose'],compareCloseCorrect:['next','demo'],demo:['next','basket'],basket:['next','eggs'],eggs:['next','open'],pass:['pass','gone'],gone:['next','nextOpen'],keep:['keep','kept'],kept:['next','lastOpen']};
      // The practice ends on the last egg's kept prize; then the gate into the first park.
      if(this.tutorialStep==='lastKept'&&action==='next') {
        this.log('tutorial_complete');this.toGate();return true;
      }
      const next=transitions[this.tutorialStep];
      if(!next||next[0]!==action)return false;
      this.log('tutorial_action',{step:this.tutorialStep,action});this.tutorialStep=next[1];this.revealed=false;
      // With onboarding, children open the practice eggs on their own after learning point values and before Keep/Pass.
      if(this.tutorialStep==='demo'&&this.priorIndex<this.prior.length)this.phase='prior';
      return true;
    }
    tutorialAnswer(answer) {
      if(this.phase!=='tutorial'||!['compare','compareClose'].includes(this.tutorialStep))return false;
      const targets={compare:'10',compareClose:'7'};
      const correct=answer===targets[this.tutorialStep];
      this.log('tutorial_answer',{step:this.tutorialStep,answer,correct});
      if(correct)this.tutorialStep={compare:'compareCorrect',compareClose:'compareCloseCorrect'}[this.tutorialStep];
      return correct;
    }
    // Practice is over: the gate into park 1 marks the start of the real game. (With no practice at all, the game simply starts.)
    toGate() { this.phase='gate'; this.log('gate_view',{park:1,world:this.config.parks[0].world}); }
    beginGame() {
      if(!['welcome','tale','story','catalog','tutorial','prior','gate'].includes(this.phase))return false;
      this.round = 0; this.index = 0; this.revealed = false; this.phase = 'game'; this.log('park_started'); this.log('round_started'); return true;
    }
    // "Next round": after park 1's last round, the trip to park 2 comes first.
    beginRound() {
      if (this.phase === 'roundEnd' && this.round+1 === this.config.rounds1) {
        this.phase = 'travel'; this.log('travel_view',{from:this.config.parks[0].world,to:this.config.parks[1].world}); return true;
      }
      if (!['roundEnd','travel'].includes(this.phase)) return false;
      const newPark = this.phase === 'travel';
      this.round++; this.index = 0; this.revealed = false; this.phase = 'game';
      if (newPark) this.log('park_started');
      this.log('round_started'); return true;
    }
    value() { return this.phase==='tutorial'?this.tutorialReveals()[this.tutorialStep]?.[1]:this.phase === 'prior' ? this.prior[this.priorIndex] : this.sequences[this.round][this.index]; }
    reveal() {
      if(this.phase==='tutorial') {
        const next=this.tutorialReveals()[this.tutorialStep];
        if(!next||this.revealed)return false;
        this.log('tutorial_reveal',{step:this.tutorialStep,value:next[1],forced:this.tutorialStep==='lastOpen'});
        this.tutorialStep=next[0];this.revealed=true;return true;
      }
      if (!['game','prior'].includes(this.phase) || this.revealed) return false;
      this.revealed = true;
      this.visibleAt = typeof performance === 'object' ? performance.now() : Date.now();
      this.log('reveal', {phase: this.phase, position: this.phase === 'prior' ? this.priorIndex+1 : this.index+1, value: this.value()});
      return true;
    }
    nextPrior() {
      if (this.phase !== 'prior' || !this.revealed) return false;
      this.priorIndex++; this.revealed = false;
      if (this.priorIndex === this.prior.length) { this.log('prior_complete'); if (this.config.onboarding) this.phase = 'tutorial'; else this.toGate(); }
      return true;
    }
    choose(action) {
      if (this.phase !== 'game' || !this.revealed || !['keep','pass','forced_keep'].includes(action)) return false;
      const last = this.index === this.config.horizon-1;
      if (last && action !== 'forced_keep' || !last && action === 'forced_keep') return false;
      const reactionMs = Math.round((typeof performance === 'object' ? performance.now() : Date.now())-this.visibleAt);
      const value = this.value();
      this.log('decision', {position: this.index+1, value, action, reactionMs, forced: last});
      if (action === 'pass') { this.index++; this.revealed = false; }
      else {
        const park = this.config.parks[this.park()];
        this.collected.push({round: this.round+1, park: park.park, world: park.world, roundInPark: this.roundInPark()+1, position: this.index+1, value, forced: last});
        this.phase = this.round+1 === this.config.rounds ? 'complete' : 'roundEnd';
        this.log('round_complete', {value});
        if (this.phase === 'complete') this.log('session_complete', {total: this.total()});
      }
      return true;
    }
    total() { return this.collected.reduce((sum,x) => sum+x.value,0); }
    export() {
      const c=this.config;
      return {schemaVersion: 3, id:this.id, createdAt:this.createdAt, exportedAt:new Date().toISOString(), status:this.phase,
        design:{condition:c.condition, distribution:`${c.binomMin} + Binomial(${c.binomN}, p)`, worlds:Object.fromEntries(WORLDS.map(w=>[w,{p:c.worlds[w].p,mean:c.worlds[w].mean}])), parks:c.parks.map(({distribution,...park})=>park), practiceFrom:`park 1 (${c.parks[0].world})`},
        onboarding:{catalogValues:[1,2,3,4,5,6,7,8,9,10],catalogEggs:[...CATALOG_EGGS],practiceValues:[...this.practice],valueComparisons:[[1,10],[7,4]],tutorialStep:this.tutorialStep}, config:c, initialConfig:this.initialConfig, priorValues:this.prior, fullWorldSequences:this.sequences, collected:this.collected, total:this.total(), events:this.events};
    }
  }
  const api = {WORLDS, WORLD_NAMES, LOOKS, CATALOG_EGGS, defaults, parseValues, binomial, mean, validate, rng, draw, Session};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Wonderwood = api;
})(typeof window !== 'undefined' ? window : globalThis);
