/* All art and sound are generated locally. No network requests or dependencies. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const E = window.Wonderwood;
  let session, busy = false, generation = 0, audio, pendingConfig, counting=null, pointing=null, scoreFlight=0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const {egg:eggArt, chest:chestArt, pip, hand, journey, journeyControls}=window.WonderwoodArt;
  const P=window.WonderwoodParks, FX=window.WonderwoodFX;
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
  $('guide-avatar').innerHTML=pip;$('tap-hint').querySelector('.tap-hand').innerHTML=hand;
  $('game-card').insertAdjacentHTML('afterbegin',P.scenery());
  $('scene').insertAdjacentHTML('beforeend',`<div id="side-basket" class="side-basket" aria-hidden="true" hidden>${P.easterBasket()}</div>`);
  const {treasure, star:starArt} = window.WonderwoodRewards;
  function readConfig() {
    const [park1,park2]=document.querySelector('[name=condition]:checked').value.split('-');
    // An empty box is invalid, not zero (an empty p would otherwise silently mean p = 0).
    const num=id=>$(id).value.trim()===''?NaN:Number($(id).value);
    return {onboarding:$('onboarding-enabled').checked,journey:$('journey-enabled').checked,style:document.querySelector('[name=style]:checked').value,reward:document.querySelector('[name=reward]:checked').value,buttons:document.querySelector('[name=buttons]:checked').value,tracker:document.querySelector('[name=tracker]:checked').value,background:document.querySelector('[name=background]:checked').value,horizon:Number($('horizon').value),rounds1:num('rounds-1'),rounds2:num('rounds-2'),priorCount:Number($('prior-count').value),binomN:num('binom-n'),binomMin:num('binom-min'),pGood:num('p-good'),pNeutral:num('p-neutral'),pBad:num('p-bad'),park1,park2,parkSwap:$('park-swap').checked,manualEnabled:$('manual-enabled').checked,manualText:$('manual-values').value,manualPriorText:$('manual-prior').value,seed:$('seed').value,speed:Number($('speed').value)};
  }
  // The studio's three world cards (a bar per value), the condition summary, and which park looks like what.
  function updateCharts() {
    const c=readConfig(), name=w=>E.WORLD_NAMES[w], means={};
    const binomOk=Number.isInteger(c.binomN)&&c.binomN>=1&&c.binomN<=30&&Number.isInteger(c.binomMin)&&c.binomMin>=0&&c.binomMin<=99;
    for (const w of E.WORLDS) {
      const p=c['p'+name(w)];
      document.querySelector(`[data-for=p-${w}]`).value=p;
      if(!binomOk||!(p>=0&&p<=1)){$('chart-'+w).replaceChildren();$('mean-'+w).textContent=binomOk?'p must be from 0 to 1.':'n must be 1–30 and the smallest value 0–99.';continue;}
      const d=E.binomial(c.binomN,p,c.binomMin), max=Math.max(...d.map(x=>x.probability));
      $('chart-'+w).innerHTML=d.map(x=>`<div class="bar" style="height:${max?x.probability/max*100:0}%" title="${x.value}: ${(x.probability*100).toFixed(1)}%"><span>${x.value}</span></div>`).join('');
      means[w]=E.mean(d);
      $('mean-'+w).textContent=`Mean ${means[w].toFixed(2)} · values ${c.binomMin}–${c.binomMin+c.binomN}`;
    }
    const looks=c.parkSwap?[...E.LOOKS].reverse():E.LOOKS;
    $('park-1-look').textContent=P.NAMES[looks[0]];$('park-2-look').textContent=`${P.NAMES[looks[1]]} · 0 = one park`;
    const park=(k,w,r)=>`park ${k} (${P.NAMES[looks[k-1]]}): ${name(w)} world${means[w]===undefined?'':`, mean ${means[w].toFixed(1)}`}, ${r} ${r===1?'round':'rounds'}`;
    $('condition-note').textContent=`${name(c.park1)} → ${name(c.park2)}. First ${park(1,c.park1,c.rounds1)}; ${c.rounds2?`then ${park(2,c.park2,c.rounds2)}`:'park 2 is skipped'}. Practice eggs come from the ${name(c.park1).toLowerCase()} world.`+
      ($('manual-enabled').checked?' Manual world values are active, so the worlds are not sampled in the game.':$('manual-prior').value.trim()?' Exact practice-egg values replace the sampled ones.':'')+' Children never see these settings.';
  }
  // Little synthesized sound effects: a two-note chime for a right answer, a soft bonk for a wrong one,
  // a coin "pling" that rises with each point landing in the score, and a fanfare for keeping.
  function tone(hz,t,{dur=.3,vol=.06,type='sine',to=0}={}) {
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.type=type;osc.frequency.setValueAtTime(hz,t);if(to)osc.frequency.exponentialRampToValueAtTime(to,t+dur*.6);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+.01);gain.gain.exponentialRampToValueAtTime(.0005,t+dur);
    osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+dur+.02);
  }
  const bell=(hz,t,vol=.07,dur=.5)=>{tone(hz,t,{vol,dur});tone(hz*2,t,{vol:vol*.35,dur:dur*.6});tone(hz*3,t,{vol:vol*.12,dur:dur*.35,type:'triangle'});};
  const SOUNDS={
    correct:t=>{bell(1046.5,t);bell(1568,t+.12,.08,.7);},
    wrong:t=>{tone(330,t,{type:'triangle',vol:.07,dur:.16});tone(247,t+.13,{type:'triangle',vol:.07,dur:.32,to:220});},
    coin:(t,n)=>{const r=Math.pow(2,Math.min(n,14)/24);tone(988*r,t,{type:'triangle',vol:.06,dur:.09});tone(1319*r,t+.07,{type:'triangle',vol:.06,dur:.3});tone(2638*r,t+.07,{vol:.015,dur:.2});},
    tick:(t,n)=>tone(520+Math.min(n,20)*30,t,{type:'triangle',vol:.035,dur:.08}),
    reveal:t=>[784,988,1175,1568].forEach((hz,i)=>bell(hz,t+i*.06,.035,.4)),
    rumble:t=>{tone(150,t,{type:'triangle',vol:.09,dur:.3,to:110});tone(135,t+.28,{type:'triangle',vol:.08,dur:.38,to:90});},
    keep:t=>{[523.25,659.25,783.99].forEach((hz,i)=>bell(hz,t+i*.1,.06,.35));bell(1046.5,t+.3,.08,.9);bell(1318.5,t+.3,.04,.9);},
    start:t=>tone(440,t,{vol:.05,dur:.14,to:660}),
    // The next egg rolling in: a soft rising swoosh.
    roll:t=>{tone(220,t,{type:'sine',vol:.035,dur:.42,to:440});tone(330,t+.08,{type:'triangle',vol:.012,dur:.34,to:660});},
    land:t=>{tone(180,t,{type:'sine',vol:.06,dur:.12,to:120});tone(1046.5,t+.02,{type:'triangle',vol:.02,dur:.12});},
    // Pass: a soft, airy "bye-bye" (falling, not sad) with little pops as the stars float away.
    pass:t=>{tone(880,t,{type:'sine',vol:.045,dur:.5,to:440});tone(660,t+.12,{type:'triangle',vol:.02,dur:.45,to:330});[0,1,2,3].forEach(i=>tone(1400-i*90,t+.35+i*.11,{type:'sine',vol:.025,dur:.07}));},
    // An egg ahead locking after a keep: a small, friendly click.
    lock:(t,n)=>{tone(1250-n*40,t,{type:'square',vol:.012,dur:.04});tone(620-n*20,t+.03,{type:'triangle',vol:.03,dur:.09});},
    // A park gate: the wooden doors creak open, then birds sing.
    creak:t=>{tone(118,t,{type:'sawtooth',vol:.018,dur:.55,to:170});tone(150,t+.22,{type:'sawtooth',vol:.012,dur:.45,to:98});},
    chirp:t=>[0,.15,.34,.46].forEach((d,i)=>{tone(2500+i*180,t+d,{vol:.022,dur:.08,to:3500});tone(3300-i*100,t+d+.05,{vol:.016,dur:.07,to:2500});}),
    // Pip hopping along the path between the parks.
    hop:t=>tone(320,t,{vol:.035,dur:.15,to:540}),
    // The egg carton's lid closing after a keep: a soft cardboard thud.
    lid:t=>{tone(140,t,{type:'triangle',vol:.06,dur:.18,to:90});tone(900,t,{type:'square',vol:.006,dur:.03});},
  };
  function playSound(kind, count=0) {
    if(muted||!$('effects-enabled').checked||!SOUNDS[kind])return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      SOUNDS[kind](audio.currentTime+.01,count);
    } catch { /* Sound is optional; gameplay continues if unavailable. */ }
  }
  // Pip's voice: the first three screens and the "which has more points?" question each have a recorded line, played on arrival (once per visit, not on re-renders) and stopped on leaving.
  // The example eggs: "Let's practice opening Easter eggs…" on the first one, and each revealed value says its points.
  // A value with two takes uses them in turn (first 10 → "ten points", second 10 → "ten points 2", and round again). 5 has no recording.
  const POINT_TAKES={1:['p1'],2:['p2c','p2'],3:['p3'],4:['p4'],6:['p6a','p6b'],7:['p7'],8:['p8'],9:['p9'],10:['p10a','p10b']};
  // Tutorial steps with a line of their own.
  const STEP_VOICE={demo:'demo',basket:'basket',nextOpen:'opennext',pass:'trypass',keep:'trykeep',lastOpen:'lastone'};
  // Recordings named after what Pip says.
  const said=line=>'sound/'+encodeURIComponent(line)+'.mp3';
  const VOICE={trypass:'sound/lets%20try%20passing.mp3',trykeep:'sound/now%20lets%20try%20keeping.mp3',lastone:'sound/what%20if%20we%20keep%20passing.mp3',demo:'sound/The%20eggs%20come%20one%20after%20another%20in%20a%20line.mp3',keepgoing:'sound/lets%20keep%20going.mp3',practice:'sound/lets%20practice%20opening%20eggs.mp3',p2:'sound/two%20points.mp3',p4:'sound/four%20points.mp3',p6a:'sound/six%20points%201.mp3',p6b:'sound/six%20points%202.mp3',p10a:'sound/ten%20points.mp3',p10b:'sound/ten%20points%202.mp3',
    hello:'sound/hi%20im%20pip%20carrot.mp3',tale:'sound/i%20can%20use%20those%20points.mp3',welcome:'sound/hi_im_pip.mp3',story:'sound/lets_hunt_for_poins.mp3',catalog:'sound/Each%20egg%20has%20one%20reward.mp3',compare:'sound/which%20has%20more%20points%3F.mp3',
    basket:said('See this basket? We\'re going to fill it with points! Every time you choose to keep an egg, the points inside that egg go into our basket. Then we move on to the next basket!'),
    fiveeggs:said('Here are five eggs! You can keep one of them. Let\'s open them one by one.'),opennext:said('Let\'s open the next egg'),
    askchoice:said('Do you want to keep this egg or open the next one?'),skiplast:said('Lets skip that one, last egg coming up'),lastkeep:said('this is our last egg so we have to keep it'),
    round1:said('lets begin round 1'),round2:said('Round 2'),round3:said('Round 3'),round4:said('Round 4'),round5last:said('round 5 this is the last'),
    more2:said('There are more eggs in this park! Let\'s continue and fill up basket number two!'),morenext:said('There are more eggs in this park! Let\'s continue and fill up the next basket!'),
    keepfirst:said('Alright! Let\'s add those points to our basket and move on to the next one!'),passfirst:said('Alright! Let\'s leave this egg behind and see what\'s inside the next one!'),
    anotherpark:said('lets go to another park'),nextpark:said('We\'re at our next park! Let\'s collect some more points!'),carrot:said('We made it to my carrot! Thank you for helping me!'),
    p1:said('Oh no, only one point!'),p2c:said('Two points!'),p3:said('Three points! Not bad.'),p7:said('Seven points! Not bad!'),p8:said('Great! You got eight points!'),p9:said('9 points!'),
    seenext:said('Let’s open the next egg and see what’s inside!'),
    wrong:said('Not quite! Try again.'),right1:said('That’s right! This reward has 10 points. It has more points than the other one!'),right2:said('You got it! This reward has 7 points, which is more than the other one!'),
    atleast1:said('All eggs have at least one point.'),five:said('But they can also have five points.'),ten:said('And even up to ten points.'),between:said('And anything inbetween!'),
    greatjob:said('Great job! Now you know how to play! There are lots of eggs waiting for us to discover. Remember, our goal is to collect as many points as we can. Are you ready? Let’s head to our first park!')};
  // How wide Pip's mouth opens through each line: loudness every 40 ms (0 = closed, 9 = wide), measured from the recordings with ffmpeg.
  // A clip without one gets a generic chatter.
  const LIPS={
    trypass:'0049840011267861057563075587689930665566100000000000000499878601217862112100000007997302975441078484001011188721000000000000001978610110597366203989860777756689640100172125310039941018535861097630294336410000000',
    trykeep:'04876554564003775001012586761032479801977745510463211010000000000079749610003999964663119764205977200587762100000000003710986401774433430028610320686662105984089730005887988898897304887652000000000000',
    lastone:'005979878101960022294100449889600132112369528965952474026569543323965488768766772000035433768886774434100000000000000145888632452019862127871011920429740058421211000000000998798588421247866896753014732102853220037321100000000',
    demo:'00497006973320004796788643698877740377612159987778750321000000398889886437741000000000000000898613320664352117971100117775300096420047311100010000000000006988885006987119675311111342000002991297323698510161022986029400100000098203067521000000000000000000094116400298676684000000001798386201961067649887874101007721100100000000000196741154002229860394411000000147999784120795334998860105941000000000003634403388885116950975003787888877988776210047510377752100001000000000024200222198765101298772077667742000000',
    keepgoing:'00298501139622498852111112477400059636740096710687732988551898521100000000000000',
    practice:'0089750010258620089200089606879730069500288741110000000000000000497200100429952895676862354117968661086510000000000',
    p2:'000356776677788779898432111000000017998998600024209765001088677621000000000000',
    p4:'0269864210963345752110000000798268521000059988201596335610000000000000',
    p6a:'00295724762100000003560010099468522965459511000000000001940110059864651000000000000',
    p6b:'0389975557831000010000000001951200009976585200000000000',
    p10a:'013579467707764421000046990586100011096666501597645840000000000000035833000098898789944641000000000000',
    p10b:'014899500099987789555320000104761103973355000112644345401587643630000000000000000',
    hello:'00398677521100000006988302884001000000000000028999732232297888777647978734423300000000699887888853598587411987410018517400686773012164899721001100000000000189899758615762785201532126200000000',
    tale:'0001987962048731397400172222451000016999861173359776204941388868767840118574106710012197202921243059868305971017741100000000000000000000576187888999407733100144675100194103620039677821257445631010000000',
    welcome:'0029988621100000000398870389510010000000',
    story:'0279530002127842120793019866641000000000000000039851377421784244365985000021977620029641006521100010000000000499517856632344100048831597751039622787687567870169884209725950296421000000000',
    catalog:'00998603320895234438588843666997667896568532344341196684226987400073206876764598866664000598620112876664014841000000000000000',
    compare:'0479811321698579788838998215998872001067310000000000000000013882117965431000000000058878777773495011551100000000',
    basket:'001148763774233675540126872110000000000004788646777548610001777754132487520004677766410000000000000000000008764787314777776677405577775205720044777227654332234620000000477205777763047776200176677537643454446646202468777777377777742765650106420010000000000024687777775000002666555787876777666367377677776402003266643012531',
    fiveeggs:'0007877777763000077777776330577632000100010000000068864877446774035677777642541000000000000000587760017774277777777764234677777657777755764311',
    opennext:'04787600577507778777661310764320011',
    askchoice:'0567878767664275005477520587014677766430000007777777620785076787676021155431',
    skiplast:'0047760001114773007652044332234200000000000036787730076777665300358778777776002',
    lastkeep:'0066874277477777777777774103057776410230000000117877668775234676322376054777138520021',
    round1:'00587760030586468743210100000000000000555877620000100067633433677777777665677753111',
    round2:'00368877777863006578775421',round3:'0057887777776300268877531',round4:'00578877777541007877432201',
    round5last:'0047877776642128775421110001000000000000017873476118766667677741116777777777786306632045764310023',
    more2:'0167877777888877666400577765665477777751205676667642034100000000000777501247775148777653210000577420017767774001137777221772067677685004476677521',
    morenext:'03777777788887777610577765554487767732105776667631033100000000006887202077752487765322100068750007767750007666677602124377654012530011',
    anotherpark:'007876012477746678777758612486565200042',
    keepfirst:'0067787876665001100000000377761040576643677741005776410377766407777601267721120455444567876777663866767513106632',
    passfirst:'00088787777666775202200000000008773002777775468712057765458757775423232300058862111776477106776106656644767777503116776421',
    nextpark:'0477777776877777623100477677520240000000007765002357676000177777877402575311',
    carrot:'0058888888887767758752037767774004577776776411220000000000000007777754488626776687760676666665541',
    p1:'0177888989998988889999875532000079988999988888888971457875421003310000000000',
    p2c:'02589995049888875200000000000',
    p3:'00027798886049887686310111130000057788750089765785323100000',
    p7:'000222397748998548987778731011130000007888764039865677432000000',
    p8:'03679986777402330000000789966987100068965350059876784000001000000',
    p9:'0588998888887854589777786101211100000000',
    seenext:'008987026985088888988983421185447764100489862222376778860398962298656873302000000',
    wrong:'069997752064288975432443200000000055878888689743311000000',
    right1:'068878524789888887622300000000008986352888889888785987100055298888841874320002110000000000697998648999999887035866753208888998771888864200000000',
    right2:'25799775299888788530220000000006898735488888777877688710111288768886147521000000000397698678889978887788897877788875321000000',
    atleast1:'00999898744875567751134898596288986313457789888872328741000232000000',
    five:'00985897499721998852388656567875221107988999740037874200001211000000',
    ten:'0599740899969888500389300043389999975587542000111100000',
    between:'0078876500048888996399789988794438997542100000000',
    greatjob:'01799878640469876788752121000000079988888999878899987887248967788621000000000000029888899989898630239868877555367998638762588887204958721279753421000000000007989888867400000000000998887559888767840860385479887103058648999888878884318876412873487257875421000000000000058877789979887100000000000898641288874288865502225988722237974220013000000'
  };
  const voices=Object.fromEntries(Object.entries(VOICE).map(([key,src])=>{const clip=new Audio(src);clip.preload='auto';return [key,clip];}));
  // Mute is remembered in this browser, across resets and reloads.
  const MUTE_KEY='wonderwood-muted';
  let muted=(()=>{try{return localStorage.getItem(MUTE_KEY)==='1';}catch{return false;}})(), voiceKey=null, voiceBlocked=false;
  // After the first example's points, Pip adds "Let's keep going and see what's inside the other eggs!", and after the
  // points of each later one but the last, "Let's open the next egg and see what's inside!".
  function priorVoice() {
    const i=session.priorIndex, v=session.prior[i];
    if(!session.revealed)return i===0?'practice':null;
    const takes=POINT_TAKES[v], said=takes?takes[session.prior.slice(0,i).filter(x=>x===v).length%takes.length]:null;
    return [said,i===0?'keepgoing':i<session.prior.length-1?'seenext':null].filter(Boolean).join('+');
  }
  // A line can be several recordings in a row (keys joined by "+"); each starts when the one before ends.
  // Pip waits a beat before he speaks, so a screen (or a reveal's sparkle) can land first, and there is always about a second
  // of quiet between one recording and the next (VOICE_GAP), whether they belong to one line or to two screens.
  const VOICE_GAP=1000;
  let voiceLine=null, voiceQueue=[], voiceTimer=0, voiceEndedAt=-Infinity;
  function narrate(line, delay=450) {
    if(line===voiceLine)return;
    if(voiceKey)voices[voiceKey].pause();
    clearTimeout(voiceTimer);
    voiceLine=line;voiceBlocked=false;
    const keys=line?line.split('+'):[];
    voiceKey=keys.shift()||null;voiceQueue=keys;
    if(voiceKey){const key=voiceKey;voices[key].currentTime=0;voiceTimer=setTimeout(()=>{if(voiceKey===key)speak();},Math.max(delay,voiceEndedAt+VOICE_GAP-performance.now()));}
  }
  Object.values(voices).forEach(clip=>clip.addEventListener('ended',()=>{
    if(voices[voiceKey]!==clip)return;
    voiceEndedAt=performance.now();
    if(!voiceQueue.length)return;
    const line=voiceLine;
    voiceTimer=setTimeout(()=>{if(voiceLine!==line)return;voiceKey=voiceQueue.shift();voices[voiceKey].currentTime=0;speak();},VOICE_GAP);
  }));
  // A line said in the middle of a screen (not on arrival); it is said again even if it was the last thing he said.
  function say(line) {voiceLine=null;narrate(line);}
  // What Pip says on the screen being shown. In the parks he speaks only between choices: each round's card ("Let's begin
  // round 1!", "Round 2!", …), the first egg of the game ("Do you want to keep this egg or open the next one?"), the child's
  // first pass and first keep in the game ("Alright! Let's leave this egg behind…" / "Alright! Let's add those points to our
  // basket…"), and the end of a round ("Let's skip that one, last egg coming up!", then "This is our last egg, so we have to
  // keep it.").
  function lineFor() {
    const s=session, c=s.config, p=s.phase, step=s.tutorialStep;
    if(p==='welcome')return c.journey?'hello':c.onboarding?'welcome':null;
    if(p==='tale'||p==='story'||p==='catalog')return p;
    if(p==='prior')return priorVoice();
    // Practice is over: "Great job! Now you know how to play! …Let's head to our first park!"
    if(p==='gate')return c.onboarding?'greatjob':null;
    if(p==='tutorial'){
      if(['compare','compareClose'].includes(step))return 'compare';
      if(step==='compareCorrect')return 'right1';
      if(step==='compareCloseCorrect')return 'right2';
      // "Here are five eggs!" only when there are five.
      if(step==='eggs')return Math.max(3,c.horizon)===5?'fiveeggs':null;
      return STEP_VOICE[step]||null;
    }
    const decisions=s.events.filter(e=>e.event==='decision'), first=action=>{const own=decisions.filter(d=>d.action===action);return own.length===1&&decisions.at(-1)===own[0];};
    // (Not after the game's very last keep: there is no next one.)
    if(p==='complete')return null;
    if(p==='roundEnd')return first('keep')?'keepfirst':null;
    if(p!=='game')return null;
    const last=s.index===c.horizon-1;
    if(!s.revealed)return roundIntro&&s.index===0?roundLine():first('pass')?'passfirst':last&&s.index>0?'skiplast':null;
    return last?'lastkeep':s.round===0&&s.index===0?'askchoice':null;
  }
  // Resolves once Pip has finished what he is saying, so the next line never cuts him off.
  const quiet=()=>new Promise(ok=>afterVoice(0,()=>true,ok));
  // A round's card: "Let's begin round 1!", "Round 2!" to "Round 4!" and, in a park of five rounds, "Round 5, this is the last one!".
  function roundLine() {
    const k=session.roundInPark()+1, rounds=session.config.parks[session.park()].rounds;
    return k===1?'round1':k<5?'round'+k:k===5&&rounds===5?'round5last':null;
  }
  // Runs go() once `ms` have passed and Pip has finished talking (at most 15 s on the voice, in case the sound stalls),
  // unless alive() has turned false by then.
  function afterVoice(ms, alive, go) {
    const t0=performance.now(), check=setInterval(()=>{
      if(!alive()){clearInterval(check);return;}
      const since=performance.now()-t0;
      if(since>=window.WonderwoodPace.ms(ms)&&(voiceSettled()||since>15000)){clearInterval(check);go();}
    },100);
  }
  // Whether Pip has finished what he is saying (or isn't going to say it: muted, voice off, or blocked by the browser).
  function voiceSettled() {
    const clip=voiceKey&&voices[voiceKey];
    return !clip||muted||!$('voice-enabled').checked||voiceBlocked||(clip.ended&&!voiceQueue.length);
  }
  // Screens that need nothing from the child move on by themselves: once their animation has played (call the returned
  // function), Pip has finished his line, the screen has been up for at least `min` ms, and a short `hold` has passed.
  // (Never more than 12 s on the voice, in case the sound stalls.) On the very first screen, if the browser has blocked
  // Pip's voice because nobody has tapped the page yet, the screen keeps playing silently (no button) until the first tap
  // anywhere, then starts again with sound.
  let screen=0;
  // A little slower everywhere: every pause before moving on is a quarter longer than it used to be.
  const PACE=1.25;
  function autoNext(go,{hold=800,min=0,firstTap=false}={}) {
    hold*=PACE;min*=PACE;
    const mine=screen, t0=performance.now();let since=null,asked=false;
    const check=setInterval(()=>{
      if(mine!==screen){clearInterval(check);return;}
      if(firstTap&&voiceBlocked&&!muted&&$('voice-enabled').checked){asked=true;return;}
      if(asked){clearInterval(check);render(true);return;}
      if(since===null)return;
      const now=performance.now();
      if((voiceSettled()||now-since>12000)&&now-t0>=min){clearInterval(check);setTimeout(()=>{if(mine===screen)go();},hold);}
    },150);
    return ()=>{if(since===null)since=performance.now();};
  }
  // Nothing can be pressed until Pip has finished talking and the screen's animation is through, so children watch and
  // listen first. Until then the buttons, the egg/chest and the answer cards are locked (buttons faded, taps ignored) and the
  // pointing hand waits too; then the buttons pop in. A screen can add its own animation time with holdFor(ms), e.g. while
  // kept stars fly to the score. (The check runs after the current task, so a screen can call holdFor right after rendering.)
  let gateOpen=true, gateUntil=0, pendingPoint=null;
  const gateReady=()=>voiceSettled()&&performance.now()>=gateUntil&&!$('actions').querySelector('.waiting');
  function holdFor(ms) {gateUntil=Math.max(gateUntil,performance.now()+ms);}
  const lockables=()=>[...$('actions').querySelectorAll('button:not(:disabled)'),$('object'),...$('reveal-area').querySelectorAll('[data-answer]')].filter(e=>e&&!e.disabled);
  function gate() {
    const mine=screen;
    const open=()=>{
      gateOpen=true;
      document.querySelectorAll('.locked').forEach(e=>{e.classList.remove('locked');if(e.closest('#actions'))e.classList.add('unlocked');});
      if(pendingPoint){const p=pendingPoint;pendingPoint=null;if(p.target.isConnected)pointAt(p.target,p.from);}
    };
    queueMicrotask(()=>{
      if(mine!==screen)return;
      if(gateReady()){open();return;}
      lockables().forEach(e=>e.classList.add('locked'));
      const check=setInterval(()=>{
        if(mine!==screen){clearInterval(check);return;}
        if(gateReady()){clearInterval(check);open();}
        else lockables().forEach(e=>e.classList.add('locked'));
      },120);
    });
  }
  // Taps (and Enter/Space) on anything locked do nothing.
  document.addEventListener('click',event=>{if(event.target.closest?.('.locked')){event.preventDefault();event.stopImmediatePropagation();}},true);
  function speak() {
    const clip=voiceKey&&voices[voiceKey], key=voiceKey;
    if(!clip||clip.ended||muted||!$('voice-enabled').checked)return;
    voiceBlocked=false;
    clip.play().then(()=>session.log('voice_played',{clip:key,phase:session.phase}),()=>{if(key===voiceKey)voiceBlocked=true;});
  }
  // Pip's mouth follows the line he is saying; it closes when he stops, is muted, or the line ends.
  let mouth=0;
  (function lipSync() {
    const clip=voiceKey&&voices[voiceKey], talking=!!clip&&!clip.paused&&!clip.ended;
    let open=0;
    if(talking) {
      const lips=LIPS[voiceKey], frame=Math.floor(clip.currentTime*25);
      open=lips?(+lips[frame]||0)/9:.35+.35*Math.sin(clip.currentTime*22);
    }
    mouth+=(open-mouth)*.45;
    document.documentElement.style.setProperty('--mouth',mouth.toFixed(2));
    document.body.classList.toggle('pip-talking',talking);
    requestAnimationFrame(lipSync);
  })();
  // How far into a line Pip is, so the screen can follow along: null when that line isn't playing, Infinity once it has finished.
  function voiceTime(key) {
    const clip=voices[key];
    return key!==voiceKey?null:clip.ended?Infinity:clip.paused?null:clip.currentTime;
  }
  // Browsers allow sound only after the first tap or key press, so a blocked line starts then.
  ['pointerdown','keydown'].forEach(type=>document.addEventListener(type,()=>{if(voiceBlocked)speak();},true));
  // A park's own celebration: its petals (Blossom Grove) or leaves and little flowers (Sunny Meadow) drift slowly down.
  function burst() {P.drift($('game-card'),document.body.dataset.scene==='blossom'?'blossom':'meadow');}
  function starsMarkup(value) {
    return `<div class="points-stars ${value>10?'many-stars':''}" role="img" aria-label="${value} stars">${`<span class="count-star" aria-hidden="true">${starArt}</span>`.repeat(value)}</div>`;
  }
  // A glossy gold coin holding the number; long numbers shrink to fit.
  function coinMarkup(value, hidden=false) {
    return `<div class="coin-big"><div class="point-prize ${value>99?'long':''}" ${hidden?'aria-hidden="true"':''}>${value}</div></div>`;
  }
  // Points: the opened egg/chest with its stars piled above it (one per point), and the number on a small coin below.
  function pointsMarkup(value, extra='', counting=false) {
    return `<div class="prize points-prize ${extra}" data-value="${value}" ${counting?'data-count="0"':''}>${starsMarkup(value)}<div class="prize-shell">${window.WonderwoodSequence.icon(session.config.style,true)}</div><div class="value-tag points-tag"><span class="tag-coin point-prize" ${counting?'aria-hidden="true"':''}>${value}</span><span class="points-word">${value===1?'point':'points'}</span></div></div>`;
  }
  // Show a prize, but when the same points prize is already on screen (the pile that was just counted), keep it as it is
  // instead of rebuilding it, so nothing pops in again or jumps. wrap: inside the practice display; after: extra markup to add.
  function showPrize(value, {wrap=false, after=''}={}) {
    const area=$('reveal-area'), live=area.querySelector(':scope>.points-prize,:scope>.practice-display>.points-prize');
    if(live&&session.config.reward==='points'&&+live.dataset.value===value&&(live.parentElement!==area)===wrap) {
      live.classList.remove('counting-prize');live.removeAttribute('data-count');live.querySelector('.point-prize').removeAttribute('aria-hidden');
      [...area.children].forEach(e=>{if(e!==live&&e!==live.parentElement)e.remove();});
      if(after)area.insertAdjacentHTML('beforeend',after);
      return;
    }
    const html=prizeMarkup(value);
    area.innerHTML=(wrap?`<div class="practice-display">${html}</div>`:html)+after;
  }
  // Treasures: the treasure with its points as a ring of stars around it (one per point, up to 20; bigger custom values add
  // a number), above the open egg/chest it came from. Right after a reveal it rises out of the shell and the stars follow.
  let freshReveal=false;
  function treasureMarkup(value, extra='') {
    const t=treasure(value), emerge=freshReveal&&!reduced.matches;freshReveal=false;
    // Spread evenly around the treasure but never straight below it, where the shell sits.
    const span=Math.min(280,360*(value-1)/value);
    const ring=value<=20?Array.from({length:value},(_,k)=>`<span class="ring-star" style="--a:${(value===1?0:-span/2+span*k/(value-1)).toFixed(1)}deg;--k:${k}">${starArt}</span>`).join(''):'';
    return `<div class="prize treasure-prize ${emerge?'emerge':''} ${extra}" data-value="${value}"><div class="treasure-ring ${value>12?'tight':''}" role="img" aria-label="${t.name}, ${value} ${value===1?'point':'points'}"><div class="prize-icon">${t.svg}</div>${ring}</div><div class="prize-shell">${window.WonderwoodSequence.icon(session.config.style,true)}</div><div class="prize-name">${t.name}</div>${value>20?`<div class="value-tag"><span class="tag-coin">${value}</span> points</div>`:''}</div>`;
  }
  // How long a treasure's entrance takes (0 when it is already in place), so choices wait until every star is out.
  function emergeTime() {
    const prize=$('reveal-area').querySelector('.treasure-prize.emerge');
    return prize?750+Math.min(+prize.dataset.value,20)*130+500:0;
  }
  function prizeMarkup(value, extra='') {
    return session.config.reward==='items'?treasureMarkup(value,extra):pointsMarkup(value,extra);
  }
  function objectArt(c) {return c.style==='chest'?chestArt:eggArt;}
  function objectMarkup(interactive) {
    const chest=session.config.style==='chest';
    return `<span class="spark one" aria-hidden="true">✦</span><span class="spark two" aria-hidden="true">✧</span><span class="spark three" aria-hidden="true">✦</span><button id="object" class="object-button idle ${chest?'chest-object':''}" ${interactive?'':'disabled'} aria-label="Open this ${chest?'chest':'egg'}">${chest?chestArt:eggArt}</button>`;
  }
  function action(label, handler, style='primary', id='primary-action') {
    const b=document.createElement('button'); b.className='button '+style;b.textContent=label;b.id=id;b.addEventListener('click',handler);$('actions').append(b);return b;
  }
  // In the game, actions sit in two fixed slots: a choice that isn't available yet stays visible but disabled, so nothing shifts.
  // Before the game (intro, tutorial, examples), placeholders are dropped and a lone button sits centred.
  function inactive(label='←  Back', style='secondary') {
    const b=document.createElement('button'); b.className='button placeholder '+style;b.textContent=label;b.disabled=true;$('actions').append(b);return b;
  }
  // Keep (gold) and Pass (green) always look the same: the choice on top, what it costs underneath. Placeholders get no id.
  // With the studio's "Keep & Pass buttons" set to Symbols (the default) or Hands, the words give way to a picture (see choiceFace in art.js).
  function choice(kind, handler, {label, style, id, disabled=false}={}) {
    const noun=session.config.style==='egg'?'egg':'chest', sub=kind==='keep'?'Round ends here':`Gone for good · next ${noun}`;
    const b=action('',handler,style||'',id??(disabled?'':kind+'-action'));
    b.classList.add('choice',kind+'-choice');b.disabled=disabled;
    const face=window.WonderwoodArt.choiceFace(kind,session.config.buttons,session.config.style);
    if(face){b.innerHTML=face;b.classList.add('picture-choice');b.setAttribute('aria-label',`${kind==='keep'?'Keep it':'Pass'}: ${sub}`);}
    else b.innerHTML=`<span class="choice-main">${label||(kind==='keep'?'✓  Keep it':'Pass  →')}</span><span class="choice-sub">${sub}</span>`;
    return b;
  }
  // The green "next egg" button: exactly the game's Pass button (an arrow hopping on to the next egg), used wherever the
  // child brings up an egg: the practice eggs, the pretend round and each round's first egg. There is no Keep beside it until
  // there's something to keep. In "words" mode it says "Next egg".
  function nextButton(handler) {
    const b=choice('pass',handler,{id:'open-action'});b.classList.add('next-choice');
    const noun=session.config.style==='egg'?'egg':'chest';
    b.setAttribute('aria-label',`Next ${noun}`);
    if(session.config.buttons==='words')b.innerHTML=`<span class="choice-main">Next ${noun}  →</span>`;
    return b;
  }
  // While an egg opens and its points are counted, nothing can be pressed: the buttons it will have are shown, disabled.
  // The examples have the one "next egg" button; the game and the pretend round have Keep and Pass (none on the very last egg).
  function waitingButtons() {
    const s=session;
    $('actions').replaceChildren();
    if(s.phase==='prior')nextButton(()=>{}).disabled=true;
    else if(s.phase==='game'||!['lastOpen','lastKept'].includes(s.tutorialStep)){choice('keep',()=>{},{disabled:true});choice('pass',()=>{},{disabled:true});}
  }
  // The scoreboard sits in the scene's top-right corner, like the one in the tutorial demos. It always counts points, in both presentations.
  function updateScore() {
    const value=String(session.total()), shown=$('score').querySelector('span');
    const changed=shown&&shown.textContent!==value;
    scoreFlight++;
    $('score').innerHTML = `<i aria-hidden="true">${starArt}</i><span>${value}</span>`;
    $('score').setAttribute('aria-label',`${value} points collected`);
    if(changed&&!reduced.matches)$('score').animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:320,easing:'cubic-bezier(.2,1.6,.4,1)'});
  }
  // Children see no words: titles are read to screen readers only, and the studio shows them to the researcher.
  function setCopy(title, message, caption, hint, question='') {
    $('child-sees').textContent=title||'—';
    $('game-title').textContent=title;$('game-message').textContent=message;$('game-question').textContent=question;$('game-question').hidden=!question;$('scene-caption').textContent=caption;$('action-hint').textContent=hint;
  }
  // The scene never scrolls: when its content is taller than the space it has, the content is scaled down to fit.
  const fitted=['.scene-copy','.reveal-area','.scene-caption'].map(s=>$('scene').querySelector(s));
  function fitScene() {
    const scene=$('scene');
    fitted.forEach(e=>e.style.zoom='');
    if(!scene.clientHeight)return;
    let zoom=1;
    for(let i=0;i<4;i++) {
      const need=Math.max(...fitted.map(e=>e.getBoundingClientRect().bottom))-scene.getBoundingClientRect().top;
      if(need<=scene.clientHeight+.5)break;
      zoom*=scene.clientHeight/need*(i?.99:1);fitted.forEach(e=>e.style.zoom=zoom);
    }
    placePointer();
  }
  // An animated hand that taps where Pip wants the child to try next. It points up from below an object, or down onto a button.
  // The pointed-at button bobs and glows in time with the tapping hand.
  // now: point even while it's locked (Pip naming the buttons as he talks).
  function pointAt(target, from='below', now=false) {
    // A button or the egg/chest that is still locked (Pip is talking) gets the hand once it unlocks.
    if(target&&!now&&!gateOpen&&(target.id==='object'||target.closest('#actions'))){pendingPoint={target,from};return;}
    document.querySelectorAll('.hinted').forEach(e=>e.classList.remove('hinted'));
    if(target?.classList.contains('button'))target.classList.add('hinted');
    pointing=target?{target,from}:null;
    $('tap-hint').hidden=!target;
    if(target){$('tap-hint').dataset.from=from;placePointer();}
  }
  // Runs each [seconds, action] cue as Pip's line `key` reaches it (on the clock when he isn't going to say it); stops when the
  // screen changes.
  function pointAlong(key,cues) {
    const at=whenVoice(key);
    for(const [t,run] of cues)at(t).then(run);
  }
  // How far into his line `key` Pip is, as at(seconds): a promise that resolves once he gets there (on the clock from when he
  // would have started, when he isn't going to say it). Never resolves once the screen has changed.
  function whenVoice(key) {
    const mine=screen;let since=null;
    const now=()=>{
      const v=voiceTime(key);
      if(v===Infinity||v>0)return v;
      return voiceSettled()?((since??=performance.now()),(performance.now()-since)/1000):-1;
    };
    return t=>new Promise(ok=>(function tick(){if(mine!==screen)return;if(now()>=t)ok();else requestAnimationFrame(tick);})());
  }
  function placePointer() {
    if(!pointing)return;
    if(!pointing.target.isConnected){pointAt(null);return;}
    const card=$('game-card').getBoundingClientRect(), r=pointing.target.getBoundingClientRect();
    $('tap-hint').style.left=`${r.left+r.width*(pointing.from==='below'?.6:.5)-card.left}px`;
    $('tap-hint').style.top=`${(pointing.from==='below'?r.top+r.height*.6:r.top+r.height*.4)-card.top}px`;
  }
  new ResizeObserver(placePointer).observe($('game-card'));
  // If nothing is tapped for 3 seconds, the hand points at the one thing to do next: a lone button, or a closed egg/chest.
  // It never points at Keep or Pass, or at an answer, so it can't steer a choice. Each appearance is logged.
  // On a practice egg with more to come, Pip waits a little longer and says "Let's open the next egg" as the hand appears
  // (once per egg).
  let idleTarget=null, idleSince=Date.now(), idleHint=false, nudged=null;
  const nudgeEgg=()=>session.phase==='prior'&&session.revealed&&session.priorIndex<session.prior.length-1;
  function idleCandidate() {
    if(busy||$('reveal-area').querySelector('[data-answer]'))return null;
    const buttons=[...$('actions').querySelectorAll('button')].filter(b=>!b.disabled&&!b.classList.contains('waiting')&&!b.classList.contains('locked'));
    if(buttons.some(b=>b.classList.contains('choice')&&!b.classList.contains('next-choice')))return null;
    if(buttons.length===1)return {target:buttons[0],from:'above'};
    const object=$('object');
    return object&&!object.disabled&&!object.classList.contains('locked')&&!buttons.length?{target:object,from:'below'}:null;
  }
  setInterval(()=>{
    const next=idleCandidate();
    if(next?.target!==idleTarget){idleTarget=next?.target||null;idleSince=Date.now();if(idleHint){idleHint=false;pointAt(null);}return;}
    const nudge=nudgeEgg()&&nudged!==next?.target;
    if(next&&!pointing&&Date.now()-idleSince>=(nudge?4500:3000)){
      idleHint=true;pointAt(next.target,next.from);session.log('idle_hint',{phase:session.phase,target:next.target.id||'object'});
      if(nudge){nudged=next.target;say('opennext');}
    }
  },250);
  const interacted=()=>{idleSince=Date.now();if(idleHint){idleHint=false;pointAt(null);}};
  ['pointerdown','keydown'].forEach(type=>document.addEventListener(type,interacted,true));
  // Prizes are overlaid on the stage, so changes inside one (like a points count) never change the height.
  new MutationObserver(records=>{if(records.some(r=>!(r.target.parentElement||r.target).closest('.prize,.side-basket')))fitScene();}).observe($('scene'),{childList:true,subtree:true,characterData:true,attributeFilter:['hidden']});
  new ResizeObserver(fitScene).observe($('scene'));
  if(document.fonts)document.fonts.ready.then(fitScene);
  function renderSequence(opened=false) {
    const s=session,c=s.config;
    let options;
    // Pip's hello (onboarding) shows no egg row or round count: the game's rounds come later.
    if(s.phase==='welcome'&&!c.onboarding)options={total:c.horizon,index:-1};
    else if(['game','prior','roundEnd','complete'].includes(s.phase))options={total:s.phase==='prior'?s.prior.length:c.horizon,index:s.phase==='prior'?s.priorIndex:s.index,opened:s.revealed||opened,ended:['roundEnd','complete'].includes(s.phase)};
    else if(s.phase==='tutorial') {
      // Practice uses a line as long as the real game's (at least three), so the last practice object is the real last one.
      const total=Math.max(3,c.horizon);
      const states={demo:[-1,false],eggs:[-1,false],open:[0,false],pass:[0,true],gone:[1,false],nextOpen:[1,false],keep:[1,true],kept:[1,true,true],lastOpen:[total-1,false],lastKept:[total-1,true,true]};
      const state=states[s.tutorialStep];
      if(state)options={total,index:state[0],opened:state[1]||opened,ended:!!state[2]};
    }
    if(options)window.WonderwoodSequence.render($('progress'),{style:c.style,tracker:c.tracker,...options});
  }
  // Which place is on screen. Everything before the game is in the Practice Garden (the gate starts there and opens onto
  // park 1); with no practice at all (no tour and no practice eggs) the hello is already in park 1.
  const inPark=p=>['game','roundEnd','complete'].includes(p);
  function placeFor(p) {
    const s=session,c=s.config;
    if(inPark(p))return c.parks[s.park()].look;
    if(p==='travel')return c.parks[0].look;
    return c.onboarding||s.prior.length?'practice':c.parks[0].look;
  }
  // The badge at the top: "Practice" during the tour and practice, then the park's tree with a dot per round in that park.
  function statusBadge() {
    const s=session,c=s.config,p=s.phase;
    if(inPark(p)){const k=s.park(),park=c.parks[k];return P.badge(park.look,{round:s.roundInPark(),rounds:park.rounds,done:p!=='game',park:k+1});}
    if(p==='travel'){const park=c.parks[0];return P.badge(park.look,{round:park.rounds-1,rounds:park.rounds,done:true,park:1});}
    return placeFor(p)==='practice'&&!['welcome','tale'].includes(p)?P.badge('practice',{style:c.style}):'';
  }
  // The badge only pops in when it changes to another kind (practice → park); a new round's dot just fills in.
  function showBadge(html) {
    const el=$('round-status'), kind=(html.match(/mode-badge (is-\w+(?: look-\w+)?)/)||[])[1]||'';
    if(el.dataset.html===html)return;
    const same=el.dataset.kind===kind;
    el.innerHTML=html;el.dataset.html=html;el.dataset.kind=kind;
    if(same)el.firstElementChild?.classList.add('settled');
  }
  // The moment a park opens: the whole game becomes that park, its badge appears, and (the first time) the scoreboard drops in.
  function enterPark(k) {
    const park=session.config.parks[k];
    document.body.dataset.scene=park.look;document.body.dataset.mode='park';
    showBadge(P.badge(park.look,{round:0,rounds:park.rounds,park:k+1}));
    if(document.body.classList.contains('hide-score')){
      document.body.classList.remove('hide-score');
      $('score').classList.remove('score-enter');void $('score').offsetWidth;$('score').classList.add('score-enter');
    }
    burst();
  }
  // Once a park's gate has opened (and Pip has finished talking), we walk in through it by ourselves (the camera flies
  // through the open gate) and the round starts (go). Call the returned function when the gate is open.
  function walkIn(go,gate) {
    return autoNext(async()=>{const g=gate();if(!g?.isConnected)return;playSound('start');await P.zoomThrough(g);if(g.isConnected&&go()){roundIntro=true;render(true);}},{hold:300});
  }
  function render(focus=false) {
    const c=session.config, p=session.phase, noun=c.style==='egg'?'egg':'chest', plural=noun==='egg'?'eggs':'chests', Noun=noun==='egg'?'Egg':'Chest', points=c.reward==='points';
    screen++;gateOpen=false;gateUntil=0;pendingPoint=null;
    const leaving=takeLeaving();
    narrate(lineFor(),p==='prior'&&session.revealed?1100:450);pointAt(null);
    $('reveal-area').classList.remove('count-along');
    $('guide-avatar').getAnimations().forEach(a=>a.cancel());$('guide-avatar').style.transform='';$('guide-avatar').querySelector('.pip')?.classList.remove('pip-wave');
    const guided=['story','catalog','tutorial'].includes(p);
    // Pip stays beside his speech bubble through the example eggs too, once he has been introduced.
    $('scene').classList.toggle('onboarding-scene',guided||p==='tale'||(p==='welcome'&&c.journey)||(['prior','gate'].includes(p)&&(c.onboarding||c.journey)));
    $('actions').replaceChildren();$('particles').replaceChildren();
    // Where we are: the Practice Garden until the gate opens, then each park in turn. No scoreboard in practice: nothing there counts.
    const place=placeFor(p);
    $('game-card').querySelectorAll('.travel-world,.round-card,.round-dim').forEach(e=>e.remove());
    document.body.dataset.phase=p;document.body.dataset.scene=place;document.body.dataset.mode=place==='practice'?'practice':'park';
    document.body.classList.toggle('hide-score',place==='practice');
    if(place==='practice')$('score').classList.remove('score-enter');
    showBadge(statusBadge());
    $('progress').replaceChildren();$('progress').classList.remove('object-track');
    $('progress').removeAttribute('aria-label');$('progress').removeAttribute('role');
    updateScore();
    const basket=basketFor();sideBasket(...(basket||[]));
    if (guided) {
      onboarding.render();
    } else if (p==='tale') {
      // Pip's second line: points from the eggs are what get him to his carrot (animated to match the recording).
      setCopy('Points help Pip!','','','');
      $('reveal-area').innerHTML=journey(10,{intro:true});
      storyScreen(window.WonderwoodArt.introPoints,'tale',autoNext(()=>{session.finishTale();playSound('start');render(true);}));
    } else if (p==='welcome') {
      const start=()=>{session.start();playSound('start');render(true);};
      if(c.journey) {
        // Pip's first line: hello, he's hungry, and he needs help to reach his carrot (animated to match the recording).
        setCopy('Hi! I’m Pip!','','','');
        $('reveal-area').innerHTML=journey(10,{intro:true});
        storyScreen(window.WonderwoodArt.introHello,'hello',autoNext(start,{firstTap:true}));
      } else if(c.onboarding) {
        setCopy('Hi! I’m Pip!','','','');
        $('reveal-area').innerHTML=`<div class="welcome-stage"><div class="pip-big pip-wave">${pip}</div><div class="welcome-object ${c.style==='chest'?'chest-object':''}">${objectArt(c)}</div></div>`;
        autoNext(start,{min:1500,firstTap:true})();
      } else {
        setCopy(c.style==='egg'?'Little eggs. Big surprises.':'A chest full of possibilities.','','','');
        $('reveal-area').innerHTML=objectMarkup(false);
        action('Let’s explore  →',start);
      }
    } else if (p==='game'||p==='prior') {
      const prior=p==='prior', n=prior?session.priorIndex+1:session.index+1, last=!prior&&n===c.horizon;
      if (!session.revealed) {
        setCopy(prior?`Let’s practice opening ${plural}!`:`${Noun} ${n} of ${c.horizon}`,'','','');
        $('reveal-area').innerHTML=prior?`<div class="practice-object">${objectMarkup(true)}</div>`:objectMarkup(true);$('object').addEventListener('click',openObject);
        // The first egg has no button: the child taps the egg itself ("Just click on the egg to open it!", and on the first
        // example the hand shows where). Later eggs open by themselves after a pass, so their buttons wait, disabled.
        if(prior&&session.priorIndex===0)pointAt($('object'));
        if(n>1)waitingButtons();
      } else {
        const v=session.value();
        setCopy(prior?`${v} ${v===1?'point':'points'}!`:last?'The last prize is yours!':`You found ${v} ${v===1?'point':'points'}!`,'','','');
        showPrize(v);
        // A treasure that is still rising out of its shell holds the choices back until all its stars are out.
        const settle=emergeTime();
        if(settle){
          const token=generation;
          for(let k=0;k<Math.min(v,20);k++)setTimeout(()=>{if(token===generation)playSound('tick',k+1);},750+k*130+300);
          setTimeout(()=>{if(token!==generation)return;$('actions').querySelectorAll('.waiting').forEach(b=>{b.classList.remove('waiting');b.classList.add('appearing');});},settle);
          queueMicrotask(()=>$('actions').querySelectorAll('button:not(.placeholder)').forEach(b=>b.classList.add('waiting')));
        }
        if (prior) {
          // The same button as Pass in the game: once Pip has said the points (and, after the first one, "Let's keep going…"),
          // it takes this egg away (its stars sink back into the shell) and brings up the next one, which opens by itself.
          // After the last practice egg it leads on to the Keep/Pass demo (or the gate).
          nextButton(()=>{if(!busy&&session.phase==='prior'&&session.revealed)passAway({before:()=>session.nextPrior(),next:()=>{if(session.phase==='prior')openAfterArrival();}});});
        }
        else if (last) {
          if(c.buttons==='words'){const b=action('Keeping it…',()=>{},'gold'); b.disabled=true;}
          else choice('keep',()=>{},{disabled:true}).classList.add('keeping');
          choice('pass',()=>{},{disabled:true});
          // Once Pip has said "This is our last egg, so we have to keep it", it is kept.
          const token=generation;
          afterVoice(reduced.matches?350:1200+settle,()=>token===generation&&session.phase==='game'&&session.revealed,()=>choose('forced_keep'));
        } else {
          const keep=choice('keep',()=>choose('keep'),{label:points?`✓  Keep ${v} ${v===1?'point':'points'}`:undefined}), pass=choice('pass',()=>choose('pass'));
          // "Do you want to keep this egg (0.55) or open the next one? (1.75)": the hand points at Keep, then at Pass, then goes.
          if(lineFor()==='askchoice')pointAlong('askchoice',[[.55,()=>pointAt(keep,'above',true)],[1.75,()=>pointAt(pass,'above',true)],[3.3,()=>pointAt(null)]]);
        }
      }
    } else if (p==='gate') {
      // Practice is over. The practice medal pops onto the first park's gate, the doors swing open, the whole game turns into
      // the park, and the scoreboard drops in. Then we walk in through the gate by ourselves and round 1 starts.
      const look=c.parks[0].look;
      setCopy('Practice done!','','','');
      $('reveal-area').innerHTML=P.gateScene(look,c.style);
      const go=walkIn(()=>session.beginGame(),()=>$('reveal-area').querySelector('.park-gate'));
      // "Great job! (0) Now you know how to play! (1.3) There are lots of eggs waiting for us to discover. (3.2) Remember, our
      // goal is to collect as many points as we can. (6.3–10.2) Are you ready? (10.7) Let's head to our first park! (11.7)"
      const moments={badge:2.9,eggs:3.25,points:7.2,ready:10.7,open:11.7}, line=whenVoice('greatjob');
      P.playGate($('reveal-area').querySelector('.gate-scene'),{sfx:playSound,onOpen:()=>{enterPark(0);setCopy('Time to play!','','','');},ready:go,at:lineFor()==='greatjob'?name=>line(moments[name]):null});
    } else if (p==='travel') {
      // Park 1 is done: Pip hops down the path to the second park, whose gate opens onto its own eggs ("We're at our next park!
      // Let's collect some more points!"). Then we walk in through the open gate by ourselves and the round starts.
      const [from,to]=c.parks.map(x=>x.look);
      setCopy('Off to a new park!','','','');
      $('reveal-area').replaceChildren();
      $('game-card').insertAdjacentHTML('beforeend',P.travelScene(from,to,c.style));
      const world=$('game-card').querySelector('.travel-world');
      const go=walkIn(()=>session.beginRound(),()=>world.querySelector('.tw-gate.to'));
      P.playTravel(world,{sfx:playSound,onArrive:()=>{enterPark(1);setCopy('A new park!','','','');narrate('nextpark');},ready:go});
    } else if (p==='roundEnd') {
      // Nothing to tap: once the kept points are in the basket (and Pip has hopped along his path), the next round or the trip
      // to the next park starts by itself (roundOver).
      if(c.journey&&journeyShown===session.round)journeyStill();
      else {setCopy('It’s yours!','','','');showPrize(session.collected.at(-1).value);}
    } else if (p==='complete') {
      if(c.journey){
        const won=session.collected.at(-1);
        if(journeyShown===session.round||!won)journeyStill();
        else {setCopy('What a lovely adventure!','','','');showPrize(won.value);}
      } else {
        setCopy('What a lovely adventure!','','','');
        $('reveal-area').innerHTML=`<div class="prize complete-prize">${points?coinMarkup(session.total()):`<div class="finish-icon">${starArt}</div>`}<div class="prize-name points-label">${points?`${session.total()===1?'point':'points'} in all`:`${session.collected.length} little treasures`}</div></div>`;
      }
      const b=action('All done!  ✓',()=>{},'gold');b.disabled=true;
    }
    if(!['game','roundEnd','complete'].includes(p))$('actions').querySelectorAll('.placeholder').forEach(b=>b.remove());
    else if($('actions').children.length===1)$('actions').prepend(inactive());
    renderSequence();
    if(focus) { const first=$('actions').querySelector('button:not(:disabled)');if(first) first.focus({preventScroll:true}); }
    arrival=eggArrives(leaving);holdFor(arrival);shownSession=session;
    if(roundIntro){roundIntro=false;if(p==='game'&&!session.revealed&&session.index===0)holdFor(showRoundCard());}
    gate();
  }
  // Moving on to the next egg/chest (examples, practice, game): instead of a hard cut, the opened one slides away to the left
  // as the line moves on, its stars lifting off first, while the next one comes down from the row at the top (never from the
  // right, where the round's basket stands), lands with a squash and a puff, and settles; the row then pops its new current
  // egg. Nothing can be pressed until it has landed.
  let shownSession=null, arrival=0, rollIn=false, roundIntro=false;
  // A new round: the park's baskets come up big in the middle (this round's empty one bounces), then shrink into the badge,
  // and the round's first egg rolls in. The row of eggs at the top fills up again at the same time. Returns how long it takes.
  function showRoundCard() {
    const c=session.config, k=session.park(), park=c.parks[k], object=$('object');
    if(reduced.matches||!object)return 0;
    // Laid over the whole game (the dim reaches every edge), and removed by the next render if the screen changes.
    $('game-card').insertAdjacentHTML('beforeend',P.roundCard(park.look,park.rounds,session.roundInPark()));
    const card=$('game-card').querySelector('.round-card'), dim=$('game-card').querySelector('.round-dim');
    object.classList.add('await-round');
    $('progress').querySelectorAll('.sequence-token,.cup.has-egg .cup-egg').forEach((t,i)=>t.animate([{opacity:0,transform:'translateY(-18px) scale(.6)'},{opacity:1,transform:'none'}],{duration:420,delay:300+i*90,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'backwards'}));
    const mine=screen;
    P.playRoundCard(card,dim,$('round-status').querySelector('.mode-badge'),playSound).then(()=>{
      if(mine!==screen||!object.isConnected)return;
      object.classList.remove('await-round');rollIn=true;eggArrives(null);
    });
    return 3600+900;
  }
  function takeLeaving() {
    const s=session, area=$('reveal-area');
    const nextObject=(['prior','game'].includes(s.phase)&&!s.revealed)||(s.phase==='tutorial'&&['open','nextOpen','lastOpen'].includes(s.tutorialStep));
    if(reduced.matches||!nextObject||s!==shownSession||!area.querySelector('.prize')||area.querySelector('.comparison-grid'))return null;
    // The old scene keeps its exact layout: same flex settings, laid over the whole stage.
    const box=document.createElement('div'), cs=getComputedStyle(area);box.className='leaving';box.setAttribute('aria-hidden','true');
    for(const k of ['display','flexDirection','alignItems','justifyContent','padding','gap'])box.style[k]=cs[k];
    box.append(...area.childNodes);
    return box;
  }
  function eggArrives(box) {
    const area=$('reveal-area'), object=$('object'), forced=rollIn;rollIn=false;
    if((!box&&!forced)||!object||reduced.matches)return 0;
    if(box)area.append(box);else box=document.createElement('div');
    const w=area.clientWidth, host=$('game-card'), art=window.WonderwoodArt, delay=160, dur=780;
    box.querySelectorAll('.points-stars,.treasure-ring,.value-tag,.passed-label,.practice-kept').forEach(e=>e.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-26px) scale(.9)'}],{duration:240,easing:'ease-in',fill:'forwards'}));
    const out=box.animate([{transform:'none',opacity:1},{transform:`translateX(${-w*.6}px) rotate(-12deg) scale(.8)`,opacity:0}],{duration:560,delay:90,easing:'cubic-bezier(.55,0,.8,.35)',fill:'forwards'});
    out.onfinish=out.oncancel=()=>box.remove();
    // Drops in from above (turning a little as it falls), lands squashed, bounces once and wobbles to rest.
    const d=Math.max(area.clientHeight*.8,240);
    object.animate([
      {transform:`translateY(${-d}px) rotate(-14deg) scale(.6)`,opacity:0,offset:0,easing:'cubic-bezier(.5,0,.9,.6)'},
      {opacity:1,offset:.2},
      {transform:'translateY(0) rotate(4deg) scale(1.1,.86)',offset:.56,easing:'cubic-bezier(.2,.8,.4,1)'},
      {transform:'translateY(-26px) rotate(-2deg) scale(.96,1.05)',offset:.76,easing:'cubic-bezier(.6,0,.8,.5)'},
      {transform:'translateY(0) scale(1.04,.95)',offset:.9},
      {transform:'none'}],{duration:dur,delay,fill:'backwards'});
    area.querySelectorAll('.spark').forEach((e,k)=>e.animate([{opacity:0},{opacity:0,offset:.7},{opacity:1}],{duration:delay+dur+200+k*90,fill:'backwards'}));
    playSound('roll');
    const token=screen;
    setTimeout(()=>{
      if(token!==screen||!object.isConnected)return;
      const r=object.getBoundingClientRect(), c=host.getBoundingClientRect(), x=r.left+r.width/2-c.left, y=r.bottom-r.height*.12-c.top;
      art.puff(host,x,y,r.width*.9);
      for(const side of [-1,1])for(let k=0;k<3;k++)art.sparkle(host,x+side*r.width*.25,y,{size:10+Math.random()*6,dx:side*(30+k*22),dy:-8-Math.random()*14,dur:480,delay:k*40});
      playSound('land');
    },delay+dur*.56);
    $('progress').querySelector('.is-current')?.animate([{transform:'scale(1)'},{transform:'scale(1.22)'},{transform:'scale(.95)'},{transform:'scale(1)'}],{duration:480,delay:delay+dur*.6,easing:'ease-out'});
    return delay+dur;
  }
  function openObject() {
    if(busy||session.revealed||!['game','prior','tutorial'].includes(session.phase)) return;
    busy=true;const token=generation;pointAt(null);
    // The buttons wait, disabled and without words, until the last star has landed.
    waitingButtons();$('object').disabled=true;$('object').classList.remove('idle');$('object').classList.add('opening');
    setTimeout(()=>{
      if(token!==generation)return;
      $('object').classList.remove('opening');$('object').classList.add('opened');
      renderSequence(true);
      setTimeout(()=>{
        if(token!==generation)return;
        if(session.config.reward==='points')countPoints(token);
        else finishReveal(token);
      },reduced.matches?0:350);
    },reduced.matches?0:580);
  }
  function finishReveal(token) {
    if(token!==generation)return;
    counting=null;freshReveal=true;session.reveal();busy=false;render(true);playSound('reveal');freshReveal=false;
  }
  function countPoints(token) {
    const target=session.value();
    counting={target,current:0,startedAt:performance.now()};
    session.log('points_count_started',{phase:session.phase,position:session.phase==='game'?session.index+1:session.phase==='prior'?session.priorIndex+1:null,tutorialStep:session.phase==='tutorial'?session.tutorialStep:null,targetValue:target});
    setCopy('How many points are inside?','','','');
    const markup=pointsMarkup(0,'counting-prize',true);
    $('reveal-area').innerHTML=session.phase==='tutorial'?`<div class="practice-display">${markup}</div>`:markup;
    let landed=0;
    const display=$('reveal-area').querySelector('.counting-prize'),coin=display.querySelector('.tag-coin'),number=display.querySelector('.point-prize'),stars=display.querySelector('.points-stars'),shell=display.querySelector('.prize-shell');
    const interval=target<=20?230:Math.max(4,Math.floor(4000/target));
    function tick() {
      if(token!==generation)return;
      if(counting.current<target) {
        counting.current++;
        number.textContent=counting.current;number.classList.toggle('long',counting.current>99);
        display.querySelector('.points-word').textContent=counting.current===1?'point':'points';
        // The row stays centred on the stars shown so far; slide the earlier stars over instead of letting them jump.
        // (Only for small piles: measuring hundreds of stars on every step would slow a big count down.)
        const before=counting.current<=30?[...stars.children].map(e=>[e,e.getBoundingClientRect()]):[];
        const star=document.createElement('span');star.className='count-star arriving';star.innerHTML=starArt;star.setAttribute('aria-hidden','true');stars.append(star);
        stars.classList.toggle('many-stars',counting.current>10);
        if(!reduced.matches)for(const [e,r] of before){const now=e.getBoundingClientRect(),dx=r.left-now.left,dy=r.top-now.top;if(dx||dy)e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:150,easing:'ease-out'});}
        if(!reduced.matches&&target<=30)landed=performance.now()+popOut(shell,star);
        stars.setAttribute('aria-label',`${counting.current} stars`);
        stars.scrollTop=stars.scrollHeight;
        display.dataset.count=display.dataset.value=counting.current;
        if(!reduced.matches)coin.animate([{transform:'scale(1.1)'},{transform:'scale(1)'}],{duration:160,easing:'ease-out'});
        if(target<=20||counting.current%Math.ceil(target/20)===0)playSound('tick',counting.current);
      }
      if(counting.current===target) {
        setTimeout(()=>{
          if(token!==generation)return;
          session.log('points_count_complete',{value:target,durationMs:Math.round(performance.now()-counting.startedAt)});
          finishReveal(token);
        },Math.max(target===0?400:280,landed-performance.now()+120));
      } else setTimeout(tick,interval);
    }
    setTimeout(tick,120);
  }
  // Kept points trickle into the scoreboard: each star leaves the prize in turn (or, for treasures and the final total, from its coin),
  // and the board counts up one step as each lands, as in the tutorial demo. Purely visual: the score is already recorded, and any re-render snaps the board to the true total.
  // Each counted star bursts out of the open egg/chest with a glow and a spin, arcs up trailing sparkles, and drops into the pile
  // with a squash and a little sparkle burst. The pile re-centres as stars arrive, so each star steers to where its place is
  // on every frame rather than where it was at launch. Returns the flight time.
  function popOut(shell, star) {
    const art=window.WonderwoodArt, host=$('game-card'), dur=680, at=el=>{const c=host.getBoundingClientRect(),r=el.getBoundingClientRect();return [r.left+r.width/2-c.left,r.top+r.height/2-c.top];};
    const [x0,mid]=at(shell), y0=mid-shell.offsetHeight*.08, [tx,ty]=at(star);
    const spin=(Math.random()<.5?-1:1)*(220+Math.random()*140), cx=(x0+tx)/2+(Math.random()-.5)*80, cy=Math.min(y0,ty)-150-Math.random()*50;
    const flyer=document.createElement('span');flyer.className='fly-star pop-star';flyer.innerHTML=starArt;host.append(flyer);
    star.classList.add('incoming');
    art.puff(host,x0,y0,110);art.trail(flyer,host,dur-60,18);
    const t0=performance.now();
    (function step(now) {
      if(!flyer.isConnected)return;
      if(!star.isConnected){flyer.remove();return;}
      const p=Math.min(1,(now-t0)/dur), q=1-p, [x1,y1]=at(star);
      const x=q*q*x0+2*q*p*cx+p*p*x1, y=q*q*y0+2*q*p*cy+p*p*y1;
      const scale=p<.45?.15+1.2*(p/.45):1.35-.35*((p-.45)/.55), turn=spin*Math.max(0,1-p/.45)**2;
      flyer.style.transform=`translate(${x}px,${y}px) scale(${scale}) rotate(${turn}deg)`;
      if(p<1){requestAnimationFrame(step);return;}
      flyer.remove();star.classList.remove('incoming');
      star.animate([{transform:'scale(1.25,.75)'},{transform:'scale(.92,1.1)'},{transform:'scale(1)'}],{duration:320,easing:'ease-out'});
      art.burstAt(host,x1,y1,13,6);
    })(t0);
    if(!shell.getAnimations().length)shell.animate([{transform:'scale(1)'},{transform:'scale(1.08,.9)'},{transform:'scale(.97,1.04)'},{transform:'scale(1)'}],{duration:260});
    return dur;
  }
  // The two story screens play their animation in time with Pip's line; ready() runs after the first play-through.
  function storyScreen(play, key, ready) {
    play($('reveal-area').querySelector('.journey'),{voice:()=>voiceTime(key),sfx:playSound,style:session.config.style,ready});
  }
  // Pip's carrot journey between rounds (studio switch): once the kept points are in the basket, the scene cuts to the meadow
  // path. One star per point kept flies from the scoreboard onto the next stone, lighting it, and Pip hops onto it, starting
  // from where the earlier rounds took him. The score itself doesn't change. At the end of the first park, the second park's
  // gate appears on the path just ahead of him, its colours spread over the land beyond, and he hops in through it before the
  // trip there; at the very end he bounds the rest of the way to his carrot. Logged as journey_scene.
  let journeyShown=-1;
  // One stone per point a round can give at most (min + n: 10 with the default worlds), across both parks.
  const pathSteps=()=>session.config.rounds*session.config.maxValue;
  // Once the second park has been reached, the path goes through its gate right after the points kept in the first park.
  // nextPark: the end of the first park, where the gate is about to appear.
  function pathMap(nextPark=false) {
    const c=session.config, looks=c.parks.map(x=>x.look);
    if(!c.rounds2||!(nextPark||session.park()===1))return journey(pathSteps());
    const split=session.collected.filter(x=>x.park===1).reduce((sum,x)=>sum+x.value,0);
    return journey(pathSteps(),{split,looks,gate:P.mapGate(looks[1]),pending:nextPark});
  }
  function journeyCopy() {
    setCopy(session.phase==='complete'?'Pip got his carrot!':'Pip hops closer!','','','');
  }
  function journeyStill() {
    journeyCopy();
    $('reveal-area').innerHTML=pathMap();
    const trip=journeyControls($('reveal-area').querySelector('.journey'));
    if(session.phase==='complete'){trip.set(trip.steps);trip.light(session.total());}else trip.set(session.total());
  }
  async function journeyScene(nextPark) {
    const round=session.round, phase=session.phase, won=session.collected.at(-1), to=session.total(), from=to-won.value;
    journeyShown=round;session.log('journey_scene',{from,to,steps:pathSteps(),final:phase==='complete',nextPark});
    journeyCopy();sideBasket(null);
    $('reveal-area').innerHTML=pathMap(nextPark);
    const root=$('reveal-area').querySelector('.journey'), trip=journeyControls(root), start=Math.max(from,to-30);
    trip.set(start);
    if(reduced.matches){trip.set(phase==='complete'?trip.steps:to);trip.light(to);root.classList.add('next-park');if(nextPark)narrate('anotherpark');if(phase==='complete')narrate('carrot');return;}
    await wait(600);
    const card=$('game-card'), icon=$('score').querySelector('i');
    const toStone=step=>new Promise(done=>{
      const c=card.getBoundingClientRect(), b=icon.getBoundingClientRect(), t=trip.screen(step);
      const x0=b.left+b.width/2-c.left, y0=b.top+b.height/2-c.top, x1=t.x-c.left, y1=t.y-c.top;
      const star=document.createElement('span');star.className='fly-star';star.innerHTML=starArt;card.append(star);
      $('score').animate([{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:220,easing:'ease-out'});
      window.WonderwoodArt.trail(star,card,520,14);
      const flight=star.animate([{transform:`translate(${x0}px,${y0}px) scale(.7)`},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)-70}px) scale(1.3)`,offset:.45},{transform:`translate(${x1}px,${y1}px) scale(.8)`}],{duration:580,easing:'cubic-bezier(.4,0,.6,1)'});
      flight.onfinish=flight.oncancel=()=>{star.remove();done();};
    });
    // Stars leave the board one after another; each stone lights when its star lands, and Pip hops on in order.
    const landed=Array.from({length:to-start},(_,i)=>wait(i*420).then(()=>root.isConnected&&toStone(start+i+1)).then(()=>{if(root.isConnected){trip.light(Math.max(trip.at,start+i+1));playSound('coin',i+1);}}));
    for(let k=start;k<to&&root.isConnected;k++){await landed[k-start];await trip.hop();}
    if(!root.isConnected)return;
    await wait(300);
    if(nextPark)await intoNextPark(root,trip);
    else if(phase==='complete')await toCarrot(root,trip);
  }
  // The end of the first park: the second park's gate pops up on the path just ahead of Pip and its colours spread over the
  // land beyond it. "Let's go to another park!": Pip hops in under the arch and goes through.
  async function intoNextPark(root,trip) {
    const host=$('game-card'), gate=root.querySelector('.journey-gate');
    root.classList.add('next-park');playSound('creak');
    await wait(450);if(!root.isConnected)return;
    const [x,y]=window.WonderwoodArt.centre(gate,host);window.WonderwoodArt.burstAt(host,x,y,16,10);playSound('chirp');
    await quiet();if(!root.isConnected)return;
    narrate('anotherpark');
    await wait(900);if(!root.isConnected)return;
    playSound('hop');await trip.hop({to:trip.at+.5,lit:false,dur:520});
    await wait(250);if(!root.isConnected)return;
    playSound('roll');trip.body.animate([{transform:'none'},{transform:'scale(.7)'}],{duration:600,easing:'ease-in',fill:'forwards'});
    await trip.who.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});
  }
  // The very end: Pip bounds the rest of the way along the path to his carrot in a few big leaps (at most four; the stones he
  // passes stay unlit: they aren't points), with the camera following him, and the view settles with the carrot fully in
  // sight. The carrot bounces and sparkles, and he waves. "We made it to my carrot! Thank you for helping me!"
  async function toCarrot(root,trip) {
    const leaps=Math.min(4,Math.ceil((trip.steps-trip.at)/(12*(+root.dataset.per||1))));
    for(let k=leaps;k>0&&root.isConnected;k--){playSound('hop');await trip.hop({to:trip.at+(trip.steps-trip.at)/k,lit:false,dur:720,follow:true});}
    await trip.settle();
    if(!root.isConnected)return;
    await wait(250);
    const host=$('game-card'), carrot=root.querySelector('.journey-carrot'), [x,y]=window.WonderwoodArt.centre(carrot,host);
    carrot.animate([{transform:'scale(1)'},{transform:'scale(1.25,.85)'},{transform:'scale(.92,1.12)'},{transform:'scale(1)'}],{duration:700,easing:'ease-out'});
    window.WonderwoodArt.burstAt(host,x,y,22,12);FX.twinkle(host,x,y,120,160,{count:10});playSound('reveal');burst();
    trip.who.querySelector('.pip').classList.add('pip-wave');
    await quiet();if(root.isConnected)narrate('carrot');
  }
  // After a keep the game goes on by itself: Pip's path (when it's on), then, once Pip has said what comes next, the next
  // round ("There are more eggs in this park! Let's continue and fill up basket number two!" or "…the next basket!") or the
  // trip to the next park ("Let's go to another park!"). After the last round the game simply ends.
  async function roundOver(delay) {
    const token=generation, round=session.round, phase=session.phase, c=session.config;
    const alive=()=>token===generation&&session.round===round&&session.phase===phase;
    await wait(delay);if(!alive())return;
    const nextPark=phase==='roundEnd'&&c.rounds2>0&&round+1===c.rounds1;
    if(c.journey&&journeyShown!==round){await journeyScene(nextPark);if(!alive())return;}
    if(phase==='complete')return;
    if(!nextPark||!c.journey){await quiet();if(!alive())return;narrate(nextPark?'anotherpark':session.roundInPark()===0?'more2':'morenext');}
    afterVoice(900,alive,()=>{if(session.beginRound()){roundIntro=session.phase==='game';render(true);}});
  }
  // This round's basket stands at the right of the stage whenever eggs are opened for real choices: in the pretend round
  // after the Keep/Pass demo and in every round in the parks. Passed eggs roll away to the left, never into it; kept points
  // land in it. A new key brings in a fresh, empty basket (it hops in); value fills it at once (a screen shown again).
  // parked: in its place but not shown yet (the basket's introduction flies there).
  let basketKey=null;
  function basketFor() {
    const s=session, step=s.tutorialStep;
    if(s.phase==='tutorial')return step==='basket'?['t1',0,true]:['eggs','open','pass','gone','nextOpen','keep','kept'].includes(step)?['t1']:['lastOpen','lastKept'].includes(step)?['t2']:null;
    if(s.phase==='game')return ['g'+s.round];
    if(['roundEnd','complete'].includes(s.phase)&&journeyShown!==s.round)return ['g'+s.round,s.collected.at(-1).value];
    return null;
  }
  function sideBasket(key=null,value=0,parked=false) {
    const box=$('side-basket');
    box.hidden=!key;box.classList.toggle('parked',parked);
    if(!key||key===basketKey){basketKey=key;return;}
    basketKey=key;P.fillNest(box.querySelector('.easter-basket'),value);
    if(!parked&&!reduced.matches)box.animate([{opacity:0,transform:'translateY(40px) scale(.6)'},{opacity:1,transform:'none'}],{duration:600,delay:250,easing:'cubic-bezier(.2,1.4,.4,1)',fill:'backwards'});
  }
  // Keep: the kept stars arc one by one into the round's basket and settle inside it; the basket dips with each one and
  // counts them, then hops when it's full. In the game the scoreboard counts up with it (score). stars: where they fly from
  // (by default the prize on the stage). Returns how long it takes.
  function fillBasket(value, basket, {score=false, stars=null}={}) {
    const area=$('reveal-area'), host=$('game-card'), count=basket.querySelector('.eb-count'), shown=$('score').querySelector('span'), start=session.total()-value;
    stars||=[...area.querySelectorAll('.points-stars .count-star,.ring-star')];
    const source=area.querySelector('.tag-coin,.coin-big,.prize-icon');
    if(reduced.matches||!value||!(stars.length||source)){P.fillNest(basket,value);if(score)shown.textContent=start+value;return 0;}
    P.fillNest(basket,0);if(score)shown.textContent=start;
    const flight=scoreFlight, steps=stars.length||Math.min(value,20), gap=Math.max(110,Math.min(220,2000/steps)), lead=650;
    for(let k=1;k<=steps;k++) {
      const origin=stars[k-1], delay=lead+(k-1)*gap;
      setTimeout(()=>{
        if(flight!==scoreFlight||!basket.isConnected)return;
        const c=host.getBoundingClientRect(), a=(origin||source).getBoundingClientRect(), t=basket.getBoundingClientRect();
        const x0=a.left+a.width/2-c.left, y0=a.top+a.height/2-c.top, x1=t.left+t.width*.5-c.left, y1=t.top+t.height*.36-c.top;
        if(origin)origin.classList.add('taken');
        const star=document.createElement('span');star.className='fly-star';star.innerHTML=starArt;host.append(star);
        window.WonderwoodArt.trail(star,host,620,12);
        const path=star.animate([{transform:`translate(${x0}px,${y0}px) scale(1)`},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)-90}px) scale(1.2) rotate(140deg)`,offset:.5},{transform:`translate(${x1}px,${y1}px) scale(.5) rotate(300deg)`}],{duration:660,easing:'cubic-bezier(.4,0,.6,1)'});
        path.onfinish=()=>{
          star.remove();if(flight!==scoreFlight||!basket.isConnected)return;
          P.nestStar(basket,k-1);count.textContent=Math.round(value*k/steps);count.animate([{transform:'translateX(-50%) scale(1.3)'},{transform:'translateX(-50%) scale(1)'}],{duration:240,easing:'ease-out'});playSound('coin',k);
          if(score){shown.textContent=start+Math.round(value*k/steps);$('score').animate([{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:220,easing:'ease-out'});}
        };
      },delay);
    }
    const done=lead+(steps-1)*gap+660;
    setTimeout(()=>{
      if(flight!==scoreFlight||!basket.isConnected)return;
      basket.animate([{transform:'none'},{transform:'translateY(-18%) rotate(-5deg)',offset:.35},{transform:'translateY(2%) scale(1.06,.92)',offset:.65},{transform:'none'}],{duration:620,easing:'ease-out'});
      const c=host.getBoundingClientRect(), t=basket.getBoundingClientRect();FX.twinkle(host,t.left+t.width/2-c.left,t.top+t.height*.4-c.top,t.width,t.height*.8,{count:7});
    },done+80);
    return done+700;
  }
  // After a pass, the next egg opens by itself once it has come in (and Pip has finished what he is saying about it).
  function openAfterArrival() {const token=screen;afterVoice(arrival,()=>token===screen&&session.revealed===false,openObject);}
  function choose(action) {
    if(busy)return;
    // A pass is recorded the moment it's tapped (so the reaction time is the child's), then the goodbye plays.
    if(action==='pass'){if(session.choose('pass')){narrate(lineFor());passAway({next:openAfterArrival});}return;}
    if(!session.choose(action))return;
    render(true);
    const party=celebrateKeep(), ms=Math.max(party,fillBasket(session.collected.at(-1).value,$('side-basket').querySelector('.easter-basket'),{score:true}));holdFor(ms);
    roundOver(reduced.matches?300:ms+600);
  }
  // Pass: "you don't get its points, but you get to see the next egg". The stars drop back down into their open shell (they
  // never go up: up is where kept stars go, to the scoreboard), the number fades, the arrow in the row hops on to the next egg,
  // and the shell rolls away to the left with its stars inside. Then the next egg rolls in (then: next, e.g. open it).
  // The game's session has already moved on; the practice moves on in before().
  async function passAway({before=()=>{},next=()=>{}}={}) {
    busy=true;pointAt(null);const mine=screen, area=$('reveal-area'), host=$('game-card');
    $('actions').querySelectorAll('button').forEach(b=>{b.disabled=true;b.classList.add('spent');});
    $('actions').querySelector('.pass-choice')?.classList.add('chosen');
    playSound('pass');
    const shell=area.querySelector('.prize-shell'), sinkers=[...area.querySelectorAll('.points-stars .count-star,.ring-star,.prize-icon')];
    area.querySelectorAll('.value-tag,.prize-name').forEach(e=>e.animate([{opacity:1},{opacity:0,transform:'translateY(8px) scale(.9)'}],{duration:320,fill:'forwards'}));
    await FX.sinkInto(host,sinkers,shell,{stagger:Math.max(25,Math.min(60,480/Math.max(1,sinkers.length)))});
    if(mine!==screen)return;
    before();renderSequence();
    if(shell&&!reduced.matches){
      playSound('roll');
      shell.animate([{transform:'none'},{transform:'scale(1.08,.9)',offset:.12},{transform:'translateY(-14px) rotate(6deg)',offset:.3},{transform:'translateX(-12vw) rotate(-120deg)',offset:.62},{transform:'translateX(-60vw) rotate(-330deg) scale(.8)',opacity:0}],{duration:900,easing:'cubic-bezier(.45,0,.7,.6)',fill:'forwards'});
      await FX.wait(820);if(mine!==screen)return;
    }
    area.replaceChildren();busy=false;rollIn=true;render(true);next();
  }
  // Keep: "you get all the points inside". The prize bounces like jelly while little twinkles blink around it (no glow, no
  // rays, no rings); then its stars stream away to the score. In the row, the eggs still ahead lock one by
  // one ("no more eggs this round"). No confetti. Returns how long it plays.
  function celebrateKeep() {
    const area=$('reveal-area'), host=$('game-card'), prize=area.querySelector('.prize');
    playSound('keep');
    const locks=$('progress').querySelectorAll('.is-unreached').length;
    for(let k=0;k<locks;k++)setTimeout(()=>playSound('lock',k),reduced.matches?0:520+k*170);
    // The egg carton's lid comes down over the eggs left.
    if($('progress').querySelector('.egg-carton.closing'))setTimeout(()=>playSound('lid'),reduced.matches?0:700);
    if(!prize||reduced.matches)return 0;
    const focus=prize.querySelector('.points-stars,.treasure-ring')||prize, r=focus.getBoundingClientRect(), a=area.getBoundingClientRect(), c=host.getBoundingClientRect();
    const x=r.left+r.width/2, y=r.top+r.height*.55, size=Math.max(260,Math.min(480,r.width*2));
    FX.twinkle(host,x-c.left,y-c.top,r.width*1.25,r.height*1.6,{count:10});
    prize.animate([{transform:'scale(1)'},{transform:'translateY(-10px) scale(1.1,.92)',offset:.2},{transform:'translateY(-14px) scale(.95,1.07)',offset:.42},{transform:'translateY(-4px) scale(1.03,.98)',offset:.64},{transform:'none'}],{duration:820,easing:'ease-out'});
    return 1100+locks*170;
  }
  function reset(config) {
    const nextSession=new E.Session(config);
    generation++;busy=false;counting=null;journeyShown=-1;basketKey=null;session=nextSession;window.WonderwoodPace.set(config.speed);showBackground();$('score').classList.remove('score-enter');$('game-card').querySelectorAll('.park-drift').forEach(e=>e.remove());
    // A fresh session starts Pip's line from the top, even when it is the same line as before (e.g. reset on the hello screen).
    if(voiceKey)voices[voiceKey].pause();
    clearTimeout(voiceTimer);voiceLine=null;voiceKey=null;voiceQueue=[];
    $('settings-error').textContent='';$('settings-status').textContent='Applied. A fresh adventure is ready.';
    render();updateCharts();
  }
  function showStudio(open) {
    document.body.classList.toggle('sidebar-collapsed',!open);
    $('studio-toggle').setAttribute('aria-expanded',String(open));$('studio-toggle').setAttribute('aria-label',open?'Hide experiment studio':'Show experiment studio');
  }
  function download(kind) {
    let text, type;
    if(kind==='json') {text=JSON.stringify(session.export(),null,2);type='application/json';}
    else {
      const columns=['sessionId','seed','condition','style','reward','buttons','tracker','background','speed','horizon','rounds','priorCount','park','world','p','roundInPark','round','position','value','action','forced','reactionMs','timestamp','elapsedMs'];
      const safe = v => '"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"';
      const rows=session.events.filter(x=>x.event==='decision').map(x=>({...session.config,...x,p:session.config.parks[x.park-1]?.p,sessionId:session.id}));
      text=[columns.join(','),...rows.map(x=>columns.map(k=>safe(x[k])).join(','))].join('\r\n');type='text/csv';
    }
    const url=URL.createObjectURL(new Blob([text],{type})), a=document.createElement('a');a.href=url;a.download=session.id+'.'+kind;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const onboarding=window.WonderwoodOnboarding({getSession:()=>session,action,choice,nextButton,pointAt,render,setCopy,prizeMarkup,showPrize,pointsMarkup,popOut,objectMarkup,openObject,playSound,burst,voiceTime,voiceSettled,autoNext,passAway,openAfterArrival,celebrateKeep,fillBasket,arriveNext:()=>{rollIn=true;},say,lockUntilQuiet:()=>{gateOpen=false;gate();}});
  document.querySelectorAll('.wc-slider').forEach(slider=>slider.addEventListener('input',()=>{$(slider.dataset.for).value=slider.value;}));
  $('settings-form').addEventListener('input',updateCharts);$('settings-form').addEventListener('change',updateCharts);
  function settingsStatus() {
    const pending=Object.entries(readConfig()).some(([key,value])=>value!==session.config[key]);
    $('settings-status').textContent=pending?'Look & feel updates instantly. Other edits apply with Reset game or Apply & start fresh.':'All settings are current. Look & feel updates instantly.';
  }
  // The parks' background, scenery or one plain colour (green in Sunny Meadow, pink in Blossom Grove): only the look changes.
  function showBackground() {document.body.dataset.background=session.config.background;}
  document.querySelectorAll('[name=background]').forEach(input=>input.addEventListener('change',()=>{
    const previous=session.config.background;session.config.background=document.querySelector('[name=background]:checked').value;
    showBackground();session.log('background_changed',{previous});settingsStatus();
  }));
  document.querySelectorAll('[name=style], [name=reward], [name=buttons], [name=tracker]').forEach(input=>{
    input.addEventListener('change',()=>{
      const resumeOpening=busy;
      const previous={style:session.config.style,reward:session.config.reward,buttons:session.config.buttons,tracker:session.config.tracker};
      if(counting)session.log('points_count_interrupted',{shownValue:counting.current,targetValue:counting.target,reason:'presentation_changed'});
      // Cancel old animation/final-keep callbacks before rebuilding the scene.
      generation++;busy=false;counting=null;
      session.config.style=document.querySelector('[name=style]:checked').value;
      session.config.reward=document.querySelector('[name=reward]:checked').value;
      session.config.buttons=document.querySelector('[name=buttons]:checked').value;
      session.config.tracker=document.querySelector('[name=tracker]:checked').value;
      session.log('presentation_changed',{previous});
      render();
      if(resumeOpening)openObject();
      if(['roundEnd','complete'].includes(session.phase))roundOver(300);
      settingsStatus();
    });
  });
  $('settings-form').addEventListener('input',settingsStatus);
  // Speed applies at once (it is a look to try out) and is logged once the slider is let go.
  $('speed').addEventListener('input',()=>{const v=Number($('speed').value);$('speed-out').value=v+'%';session.config.speed=v;window.WonderwoodPace.set(v);});
  $('speed').addEventListener('change',()=>session.log('speed_changed',{speed:session.config.speed}));
  $('settings-form').addEventListener('invalid',event=>{
    for(let parent=event.target.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
    showStudio(true);
  },true);
  $('settings-form').addEventListener('submit',event=>{
    event.preventDefault();
    try {
      const config=readConfig();E.validate(config);
      if(session.phase!=='welcome') {pendingConfig=config;$('restart-dialog').showModal();}
      else reset(config);
    } catch(e){$('settings-error').textContent=e.message;}
  });
  $('restart-confirm').addEventListener('click',()=>{$('restart-dialog').close();reset(pendingConfig);});
  $('restart-cancel').addEventListener('click',()=>$('restart-dialog').close());
  $('restart-export').addEventListener('click',()=>download('json'));
  $('reset-game').addEventListener('click',()=>{
    try {
      reset(readConfig());
      $('settings-status').textContent='Game reset using the settings shown in the studio.';
      $('actions').querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    } catch(e) {
      $('settings-error').textContent=e.message;
      showStudio(true);
      const pane=$('studio-scroll');
      pane.scrollTop+=$('settings-error').getBoundingClientRect().top-pane.getBoundingClientRect().top-pane.clientHeight/2;
    }
  });
  $('new-seed').addEventListener('click',()=>{$('seed').value='wood-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36);$('settings-status').textContent='New seed ready · apply to use it.';});
  $('export-json').addEventListener('click',()=>download('json'));$('export-csv').addEventListener('click',()=>download('csv'));
  $('studio-toggle').addEventListener('click',()=>{const open=document.body.classList.contains('sidebar-collapsed');showStudio(open);session.log('studio_visibility_changed',{open});});
  function setMuted(next) {
    muted=next;try{localStorage.setItem(MUTE_KEY,muted?'1':'0');}catch{}
    $('mute').setAttribute('aria-pressed',String(muted));$('mute').setAttribute('aria-label',muted?'Turn sound on':'Mute sound');$('mute').title=muted?'Turn sound on':'Mute sound';
    if(muted){if(voiceKey)voices[voiceKey].pause();}else speak();
  }
  if(muted)setMuted(true);
  $('mute').addEventListener('click',()=>{setMuted(!muted);session.log('mute_changed',{muted});playSound('start');});
  $('voice-enabled').addEventListener('change',()=>{if($('voice-enabled').checked)speak();else if(voiceKey)voices[voiceKey].pause();session.log('sound_settings_changed',{voice:$('voice-enabled').checked,effects:$('effects-enabled').checked});});
  // Which shape Pip's mouth makes when he talks; a look to try out, so it applies at once and is logged.
  const mouthShape=()=>document.querySelector('[name=pip-mouth]:checked').value;
  document.documentElement.dataset.pipMouth=mouthShape();
  document.querySelectorAll('[name=pip-mouth]').forEach(input=>input.addEventListener('change',()=>{document.documentElement.dataset.pipMouth=mouthShape();session.log('pip_mouth_changed',{shape:mouthShape()});}));
  // Pip's carrot journey changes which screens there are, so on the hello screen it applies at once; later it waits for a reset.
  $('journey-enabled').addEventListener('change',()=>{if(session.phase==='welcome'){try{reset(readConfig());}catch(e){$('settings-error').textContent=e.message;}}});
  // Studio: preview any screen. A fresh session (the settings shown) is put straight onto it.
  $('jump-go').addEventListener('click',()=>{
    try {
      const target=$('jump-target').value;reset(readConfig());
      if(!session.jumpTo(target)){$('settings-status').textContent='That screen isn’t in this setup (for example, no practice eggs).';return;}
      render(true);$('settings-status').textContent='Jumped to: '+$('jump-target').selectedOptions[0].textContent+'.';
    } catch(e){$('settings-error').textContent=e.message;}
  });
  $('effects-enabled').addEventListener('change',()=>{session.log('sound_settings_changed',{voice:$('voice-enabled').checked,effects:$('effects-enabled').checked});playSound('start');});
  document.addEventListener('visibilitychange',()=>{if(session&&session.phase!=='welcome')session.log('visibility_changed',{hidden:document.hidden});});
  window.addEventListener('beforeunload',event=>{if(session.events.some(e=>['reveal','tutorial_reveal'].includes(e.event))){event.preventDefault();event.returnValue='';}});
  reset(readConfig());
})();
