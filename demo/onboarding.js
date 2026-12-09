/* A one-screen reward overview and a separate practice space. The pretend round's three eggs are drawn from park 1's world (session.practice). */
window.WonderwoodOnboarding = function ({getSession,action,choice,nextButton,pointAt,render,setCopy,prizeMarkup,showPrize,pointsMarkup,popOut,objectMarkup,openObject,playSound,burst,voiceTime,voiceSettled,autoNext,passAway,openAfterArrival,celebrateKeep,fillBasket}) {
  const $=id=>document.getElementById(id);
  const sequence=window.WonderwoodSequence;
  const {pip,demo,play}=window.WonderwoodArt;
  function progress(current,total,label) {
    $('progress').innerHTML=Array.from({length:total},(_,i)=>`<span class="progress-dot ${i<current?'seen':i===current?'current':''}"></span>`).join('');
    $('progress').setAttribute('aria-label',`${label} ${current+1} of ${total}`);
  }
  function advance(actionName='next') {
    const s=getSession();if(!s.tutorialAdvance(actionName))return;render(true);
  }
  // Nothing to tap: the screen moves on by itself once the animated explanation has played through (ready).
  function afterDemo(ready,voiceKey) {
    play($('reveal-area').querySelector('.demo'),ready,playSound,voiceKey?()=>voiceTime(voiceKey):null);
  }
  // "What's inside the eggs?" Pip talks first: while he says his line, one closed egg waits in the middle with a "?" over it,
  // and a row of ten stepping stones numbered 1 to 10 appears along the bottom. Only once he has finished do the eggs open, one
  // at a time, exactly as in the game: the egg wiggles and cracks, its stars burst out one by one into a pile above the shell
  // (rows of five, two rows at most) and the coin counts them. Then the opened prize shrinks down onto its numbered stone, and
  // the next egg rolls in. The eggs (CATALOG_EGGS in engine.js: 4, 10, 1, 7) are spread evenly from the lowest value to the
  // highest, in a mixed order, so the whole range is shown without favouring any part of it. At the end a light runs along all
  // ten stones, from 1 to 10. Reduced motion shows the final picture.
  function catalogIntro(ready,style) {
    const area=$('reveal-area'), art=window.WonderwoodArt, star=window.WonderwoodRewards.star, eggs=window.Wonderwood.CATALOG_EGGS, chest=style==='chest';
    area.innerHTML=`<div class="catalog-intro"><div class="ri-stage"></div><div class="ri-track">${Array.from({length:10},(_,i)=>`<span class="ri-stone"><span class="ri-spot"></span><b>${i+1}</b></span>`).join('')}</div></div>`;
    const root=area.querySelector('.catalog-intro'), stage=root.querySelector('.ri-stage'), stones=[...root.querySelectorAll('.ri-stone')];
    const mini=n=>`<span class="ri-mini"><span class="ri-mini-stars">${`<i>${star}</i>`.repeat(n)}</span><span class="ri-mini-shell">${sequence.icon(style,true)}</span></span>`;
    const settle=(n,animate)=>{const stone=stones[n-1];stone.querySelector('.ri-spot').innerHTML=mini(n);stone.classList.add('filled');if(animate)stone.classList.add('hit');return stone.querySelector('.ri-mini');};
    const newEgg=()=>{stage.innerHTML=`<span class="object-button ri-egg ${chest?'chest-object':''}">${chest?art.chest:art.egg}<i class="ri-ask" aria-hidden="true">?</i></span>`;return stage.firstElementChild;};
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){root.classList.add('ruled');eggs.forEach(n=>settle(n,false));ready();return;}
    const t0=performance.now(), clock=()=>{const v=voiceTime('catalog');return v!=null&&v!==Infinity&&v>0?v:(performance.now()-t0)/1000;};
    const until=test=>new Promise((ok,stop)=>{(function f(){if(!root.isConnected){stop();return;}if(test()){ok();return;}requestAnimationFrame(f);})();});
    const at=t=>until(()=>clock()>=t);
    const pause=ms=>new Promise((ok,stop)=>setTimeout(()=>root.isConnected?ok():stop(),ms));
    const zoom=()=>parseFloat(getComputedStyle(area).zoom)||1;
    // The game's egg arriving: it rolls in from the right, hops, and lands with a squash.
    function rollIn(egg) {
      playSound('roll');
      return egg.animate([{transform:'translateX(60cqw) rotate(80deg)',opacity:0},{opacity:1,offset:.15},{transform:'translateX(14cqw) translateY(-8%) rotate(16deg)',offset:.5},{transform:'translateX(-1cqw) scale(1.07,.9) rotate(-4deg)',offset:.74},{transform:'scale(.97,1.04) rotate(1deg)',offset:.88},{transform:'none'}],{duration:800,easing:'cubic-bezier(.33,.66,.5,1)'}).finished.then(()=>playSound('land'));
    }
    // The game's opening: wiggle, crack, and the stars burst out one by one into the pile while the coin counts.
    async function open(egg,n) {
      egg.querySelector('.ri-ask')?.remove();egg.classList.add('opening');playSound('tick',2);
      await pause(600);egg.classList.remove('opening');egg.classList.add('opened');playSound('reveal');
      await pause(380);
      stage.innerHTML=pointsMarkup(0,'counting-prize',true);
      const prize=stage.firstElementChild, stars=prize.querySelector('.points-stars'), number=prize.querySelector('.point-prize'), word=prize.querySelector('.points-word'), shell=prize.querySelector('.prize-shell');
      await pause(150);
      for(let k=1;k<=n;k++) {
        const before=[...stars.children].map(e=>[e,e.getBoundingClientRect()]);
        const el=document.createElement('span');el.className='count-star arriving';el.innerHTML=star;stars.append(el);
        for(const [e,r] of before){const now=e.getBoundingClientRect(),dx=(r.left-now.left)/zoom(),dy=(r.top-now.top)/zoom();if(dx||dy)e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:150,easing:'ease-out'});}
        popOut(shell,el);number.textContent=k;word.textContent=k===1?'point':'points';prize.dataset.count=k;
        number.animate([{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:160,easing:'ease-out'});playSound('tick',k);
        await pause(240);
      }
      await pause(650);prize.classList.remove('counting-prize');
      return prize;
    }
    // Then the opened prize shrinks down onto its numbered stone, where a small copy of it (shell and stars) stays.
    async function toStone(prize,n) {
      const dot=settle(n,false), stone=stones[n-1];dot.style.opacity='0';
      const a=prize.getBoundingClientRect(), b=dot.getBoundingClientRect(), z=zoom();
      const dx=(b.left+b.width/2-(a.left+a.width/2))/z, dy=(b.top+b.height/2-(a.top+a.height/2))/z, s=Math.max(.12,Math.min(b.width/a.width,b.height/a.height));
      stone.classList.add('target');playSound('roll');
      await prize.animate([{transform:'none'},{transform:`translate(${dx*.5}px,${dy*.5-40}px) scale(${(1+s)/2})`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(${s})`,opacity:.6}],{duration:760,easing:'cubic-bezier(.45,0,.35,1)',fill:'forwards'}).finished.catch(()=>{});
      if(!root.isConnected)return;
      prize.remove();dot.style.opacity='';stone.classList.remove('target');stone.classList.add('hit');playSound('coin',n);
      const r=stone.querySelector('b').getBoundingClientRect(), h=root.getBoundingClientRect();art.burstAt(root,r.left+r.width/2-h.left,r.top-h.top,12,6);
    }
    (async()=>{
      // While Pip talks: the first egg waits with a "?", and the stones appear from 1 to 10.
      let egg=newEgg();egg.classList.add('idle');
      await at(2.6);root.classList.add('ruled');
      for(const [i,s] of stones.entries()){await at(2.6+i*.1);s.classList.add('shown');playSound('tick',i+1);}
      // Only once he has finished do the eggs open, one by one.
      await until(()=>voiceSettled()&&clock()>=4);await pause(600);
      for(const [k,n] of eggs.entries()) {
        if(k){egg=newEgg();egg.querySelector('.ri-ask').remove();await rollIn(egg);await pause(250);}
        egg.classList.remove('idle');
        const prize=await open(egg,n);
        await pause(350);await toStone(prize,n);await pause(450);
      }
      // A light runs along every stone, from 1 to 10.
      for(const [i,s] of stones.entries()){s.classList.add('sweep');playSound('tick',i+3);await pause(130);setTimeout(()=>s.classList.remove('sweep'),420);}
      await pause(700);ready();
    })().catch(()=>{});
  }
  // Cues in time with Pip's line (or the clock when the voice is off or blocked); they stop when the screen changes.
  function cues(key,list) {
    const anchor=$('reveal-area').firstElementChild, t0=performance.now();let i=0;
    (function tick(){
      if(!anchor?.isConnected)return;
      const v=voiceTime(key), t=v!=null&&v!==Infinity&&v>0?v:(performance.now()-t0)/1000;
      while(i<list.length&&t>=list[i][0]){list[i][1]();i++;}
      if(i<list.length)requestAnimationFrame(tick);
    })();
  }
  // The eggs of the row (or of the nest), in order.
  const tokens=()=>[...$('progress').querySelectorAll('.sequence-token,.cup')];
  function practicePrize(value,extra='') {return `<div class="practice-display ${extra}">${prizeMarkup(value)}</div>`;}
  // A kept practice prize: the celebration, then its stars drop one by one into a woven basket that counts them.
  function keepInBasket(value) {
    showPrize(value,{wrap:true,after:`<span class="practice-basket">${window.WonderwoodParks.easterBasket()}</span>`});
    const party=celebrateKeep(), basket=$('reveal-area').querySelector('.easter-basket');
    return Math.max(party,fillBasket(value,basket));
  }
  function comparison(values,interactive) {
    const points=getSession().config.reward==='points';
    return `<div class="comparison-grid points-compare ${points?'':'treasure-compare'}">${values.map(v=>{
      const tag=interactive?'button':'div';
      // Each card looks exactly like that prize will look when an egg opens: the open shell with its stars (or the treasure in its ring).
      const body=prizeMarkup(v);
      return `<${tag} class="comparison-card ${!interactive&&v===Math.max(...values)?'more-points':''}" ${interactive?`data-answer="${v}" aria-label="${v} points"`:''}>${body}<span class="cue-spot" aria-hidden="true"></span>${!interactive&&v===Math.max(...values)?'<span class="more-label" role="img" aria-label="More points">✓</span>':''}</${tag}>`;
    }).join('')}</div>`;
  }
  // Pip asks "Which reward has more points? This one? Or this one?" Each card lights up, with the hand pointing at it, as Pip names it.
  // The cues follow the recording; with the voice off, muted or blocked, they run on the clock instead.
  const CUES=[[2.3,0],[3.25,1],[5.2,-1]];
  function followAlong() {
    const grid=$('reveal-area').querySelector('.comparison-grid'), start=performance.now();let shown=-1;
    const tick=()=>{
      if(!grid.isConnected)return;
      const t=voiceTime('compare')??(performance.now()-start)/1000;
      const named=CUES.reduce((n,[at,i])=>t>=at?i:n,-1);
      if(named!==shown){
        shown=named;
        grid.querySelectorAll('.comparison-card').forEach((card,i)=>card.classList.toggle('named',i===named));
        // The hand glides from one card to the other instead of jumping.
        $('tap-hint').classList.toggle('glide',named===1);
        pointAt(named<0?null:grid.children[named].querySelector('.cue-spot'),'below');
      }
      requestAnimationFrame(tick);
    };
    tick();
  }
  // A right answer: the card with more points bounces with a glow ring, a ring of sparkles bursts around it, and a check pops on.
  function celebrate() {
    const card=$('reveal-area').querySelector('.comparison-card.more-points');if(!card||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const host=$('game-card'), art=window.WonderwoodArt, [x,y]=art.centre(card,host), r=card.getBoundingClientRect();
    card.classList.add('celebrate');
    for(let k=0;k<14;k++){const a=k/14*Math.PI*2, d=Math.max(r.width,r.height)*.62;art.sparkle(host,x+Math.cos(a)*d*.55,y+Math.sin(a)*d*.55,{size:18+Math.random()*10,dx:Math.cos(a)*d*.5,dy:Math.sin(a)*d*.5,dur:750,delay:120+Math.random()*120});}
    setTimeout(()=>{if(card.isConnected)art.burstAt(host,x,y-r.height*.25,16,8);},380);
  }
  function answer(value) {
    const s=getSession();
    if(s.tutorialAnswer(value)){playSound('correct');render(true);if(s.tutorialStep.startsWith('compare'))celebrate();}
    else {
      playSound('wrong');
      // A wrong pick numbers every star in both cards, so the counting is there to see (no words).
      s.log('tutorial_hint',{step:s.tutorialStep});
      $('reveal-area').classList.add('count-along');
    }
  }
  function show() {
    const s=getSession(), points=s.config.reward==='points', noun=s.config.style==='egg'?'egg':'chest', plural=noun==='egg'?'eggs':'chests';
    if(s.phase==='story') {
      setCopy('Let’s hunt for points!','','','');
      $('reveal-area').innerHTML=demo('story',s.config.style);
      afterDemo(autoNext(()=>{s.beginCatalog();playSound('start');render(true);}));
    } else if(s.phase==='catalog') {
      setCopy(`What’s inside the ${plural}?`,'','','');
      // No reward cards: once Pip has talked and the eggs have opened one by one against the ruler, the comparison question comes.
      catalogIntro(autoNext(()=>{s.beginTutorial();render(true);},{hold:1200}),s.config.style);
    } else {
      const step=s.tutorialStep;
      const lesson=step.startsWith('compare')?0:step==='demo'?1:['open','pass','gone'].includes(step)?2:['nextOpen','keep','kept'].includes(step)?3:4;
      progress(lesson,5,'Lesson');
      if(['compare','compareClose'].includes(step)) {
        const values=step==='compare'?[1,10]:[7,4];
        setCopy('Which reward has more points?','','','');
        $('reveal-area').innerHTML=comparison(values,true);
        $('reveal-area').querySelectorAll('[data-answer]').forEach(button=>button.addEventListener('click',()=>answer(button.dataset.answer)));
        followAlong();
      } else if(['compareCorrect','compareCloseCorrect'].includes(step)) {
        const values=step==='compareCorrect'?[1,10]:[7,4];
        setCopy('That’s more points!','','','');
        $('reveal-area').innerHTML=comparison(values,false);
        autoNext(()=>advance(),{hold:2200})();
      } else if(step==='demo') {
        setCopy('Pass or Keep?','','','');
        $('reveal-area').innerHTML=demo('choice',s.config.style,s.config.buttons);
        afterDemo(autoNext(()=>advance(),{hold:600}),'demo');
      } else if(['open','nextOpen','lastOpen'].includes(step)) {
        setCopy(step==='open'?`Let’s open ${noun==='egg'?'an egg':'a chest'}!`:step==='nextOpen'?'Let’s open the next one!':'The very last one!','','','');
        // The pretend round's eggs open by themselves: opening was already practised with the example eggs before the demo, so
        // here the child only practises Pass and Keep. The next egg opens after the pass (its Keep and Pass wait, disabled).
        $('reveal-area').innerHTML=`<div class="practice-object">${objectMarkup(false)}</div>`;
        const autoOpen=ms=>setTimeout(()=>{if(getSession()===s&&s.tutorialStep===step&&!s.revealed&&$('object')?.isConnected)openObject();},ms);
        if(step==='nextOpen'){choice('keep',()=>{},{disabled:true});choice('pass',()=>{},{disabled:true});}
        else if(step==='open')autoOpen(1300);
        // "What if we keep passing until we get to the very last egg in the round? (0–4.3) Then we have to keep that egg, (4.7)
        // no matter how many points are inside! (6.8–8.8)": the row passes egg after egg up to the last one, a gold "keep" badge
        // pops onto the egg, question marks float up, and then the egg opens by itself.
        else {
          const total=Math.max(3,s.config.horizon), show=k=>sequence.render($('progress'),{style:s.config.style,tracker:s.config.tracker,total,index:k}), box=$('reveal-area').querySelector('.practice-object');
          // The arrow starts on the first egg and hops along: the row drawn for this step must not make it hop to the end first.
          $('progress').dataset.idx=99;
          // Pip walks along under the row: each time the arrow moves on, he hops over to stand under that egg. At the last one he
          // waves up at it, and when the question marks come he hops back to his place. With the egg carton, the eggs rise out of
          // their cups one by one until it is empty, and Pip stays where he is.
          const pip=$('guide-avatar');let pipX=0;
          const pipTo=token=>{
            if(!token||s.config.tracker==='carton'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
            const z=parseFloat(getComputedStyle(pip.parentElement).zoom)||1, a=pip.getBoundingClientRect(), from=pipX;
            const to=token===true?0:(token.getBoundingClientRect().left+token.getBoundingClientRect().width/2-(a.left+a.width/2-pipX*z))/z;
            pip.animate([{transform:`translateX(${from}px)`},{transform:`translateX(${(from+to)/2}px) translateY(-28px) rotate(${to>from?7:-7}deg)`,offset:.5},{transform:`translateX(${to}px) scale(1.06,.94)`,offset:.85},{transform:`translateX(${to}px)`}],{duration:440,easing:'ease-in-out',fill:'forwards'});
            pipX=to;
          };
          cues('lastone',[[.05,()=>{show(0);pipTo(tokens()[0]);}],...Array.from({length:total-1},(_,k)=>[.7+(k+1)*3.2/(total-1),()=>{show(k+1);tokens()[k+1]?.classList.add('arrive');pipTo(tokens()[k+1]);playSound('tick',k+2);}]),
            [4.7,()=>{box.classList.add('must-keep');pip.querySelector('.pip')?.classList.add('pip-wave');}],
            [6.8,()=>{pip.querySelector('.pip')?.classList.remove('pip-wave');pipTo(true);for(let k=0;k<3;k++){const q=document.createElement('span');q.className='qmark';q.textContent='?';q.style.setProperty('--k',k);box.append(q);}}],
            [8.9,()=>autoOpen(0)]]);
        }
      } else if(step==='pass') {
        setCopy('Let’s try Pass!','','','');
        showPrize(s.practice[0],{wrap:true});
        choice('keep',()=>{},{disabled:true});
        pointAt(choice('pass',()=>{if(s.tutorialAdvance('pass'))passAway({before:()=>s.tutorialAdvance(),next:openAfterArrival});},{style:'tutorial-highlight',id:'tutorial-pass'}),'above');
        // "Let's try passing on this egg! (0–1.8) When you pass, you don't get its points, (2.2–4.8) but you get to open the next
        // egg and see what's inside! (5.1–8.3)": the stars fade, then come back while the next egg in the row beckons.
        const prize=$('reveal-area').querySelector('.prize');
        cues('trypass',[[2.2,()=>prize?.classList.add('dim')],[4.9,()=>prize?.classList.remove('dim')],[5.1,()=>tokens()[1]?.classList.add('beckon')],[8.4,()=>tokens()[1]?.classList.remove('beckon')]]);
      } else if(step==='gone') {
        // Normally skipped (Pass goes straight to the next egg); shown only if this step is reached some other way.
        setCopy('That prize stays behind.','','','');
        $('reveal-area').replaceChildren();
        autoNext(()=>advance(),{hold:300})();
      } else if(step==='keep') {
        setCopy('Now let’s try Keep!','','','');
        const v=s.practice[1];
        showPrize(v,{wrap:true});
        pointAt(choice('keep',()=>advance('keep'),{label:points?`✓  Keep ${v} ${v===1?'point':'points'}`:undefined,style:'tutorial-highlight',id:'tutorial-keep'}),'above');
        choice('pass',()=>{},{disabled:true});
        // "Now let's try keeping this egg! (0–2.2) You get all the points inside, (2.6–4.5) but that means you can't open any more
        // eggs! (4.7–7.8)": the stars shine, then the eggs still ahead in the row grey out.
        const prize=$('reveal-area').querySelector('.prize'), ahead=()=>tokens().slice(2);
        cues('trykeep',[[2.6,()=>prize?.classList.add('shine')],[4.6,()=>prize?.classList.remove('shine')],[4.75,()=>{$('progress').querySelector('.egg-carton')?.classList.add('lid-preview');ahead().forEach((t,k)=>setTimeout(()=>t.classList.add('lock-preview'),k*120));}],[7.9,()=>{$('progress').querySelector('.egg-carton')?.classList.remove('lid-preview');ahead().forEach(t=>t.classList.remove('lock-preview'));}]]);
      } else if(step==='kept') {
        setCopy('You kept a prize!','','','');
        const ms=keepInBasket(s.practice[1]);
        autoNext(()=>advance(),{hold:1600,min:ms})();
      } else if(step==='lastKept') {
        setCopy('The last prize is yours!','','','');
        const ms=keepInBasket(s.practice[2]);
        // Then the gate into the first park: no rules screen, since the practice has shown how it works.
        autoNext(()=>advance(),{hold:2000,min:ms})();
      }
    }
  }
  return {render:show};
};
