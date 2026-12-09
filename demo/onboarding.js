/* A one-screen reward overview and a separate practice space. The pretend round's three eggs are drawn from park 1's world (session.practice). */
window.WonderwoodOnboarding = function ({getSession,action,choice,nextButton,pointAt,render,setCopy,prizeMarkup,showPrize,pointsMarkup,popOut,objectMarkup,openObject,playSound,burst,voiceTime,voiceSettled,autoNext,passAway,openAfterArrival,celebrateKeep,fillBasket,arriveNext,say,lockUntilQuiet}) {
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
  // and ten numbered stepping stones (1 to 10) appear along the bottom. Only once he has finished do the eggs open, one at a
  // time, exactly as in the game: the egg wiggles and cracks, its stars burst out one by one into a pile above the shell and
  // the coin counts them. Then the stars leave the pile one by one, each flying down into a column above the egg's number
  // (its places show faintly while they come) and stacking up from the bottom, so the column shows how many points that is;
  // the empty shell drops onto the number, which turns gold, and the next egg rolls in. The eggs (CATALOG_EGGS in engine.js:
  // 1, 5, 10) are the lowest value, the middle and the highest. After the last one, the other columns (2, 3, 4, 6, 7, 8, 9)
  // fill in, stars dropping in from above one column after another, so all ten stand like steps; then a light runs along
  // them from 1 to 10. Reduced motion shows the final picture.
  // Pip names each egg as it opens ("All eggs have at least one point." / "But they can also have five points." / "And even up
  // to ten points."), and the next egg waits until he has finished; "And anything in between!" as the other columns fill.
  const EGG_LINES={1:'atleast1',5:'five',10:'ten'};
  function catalogIntro(ready,style) {
    const area=$('reveal-area'), art=window.WonderwoodArt, star=window.WonderwoodRewards.star, eggs=window.Wonderwood.CATALOG_EGGS, chest=style==='chest', host=$('game-card');
    area.innerHTML=`<div class="catalog-intro"><div class="ri-stage"></div><div class="ri-track">${Array.from({length:10},(_,i)=>`<span class="ri-stone"><span class="ri-col">${`<i class="ri-slot">${star}</i>`.repeat(i+1)}</span><b>${i+1}</b></span>`).join('')}</div></div>`;
    const root=area.querySelector('.catalog-intro'), stage=root.querySelector('.ri-stage'), stones=[...root.querySelectorAll('.ri-stone')];
    const settle=n=>{const stone=stones[n-1];stone.querySelectorAll('.ri-slot').forEach(slot=>slot.classList.add('on'));stone.classList.add('filled');};
    const newEgg=()=>{stage.innerHTML=`<span class="object-button ri-egg ${chest?'chest-object':''}">${chest?art.chest:art.egg}<i class="ri-ask" aria-hidden="true">?</i></span>`;return stage.firstElementChild;};
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){root.classList.add('ruled');stones.forEach((s,i)=>{s.classList.add('shown');settle(i+1);});ready();return;}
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
    // One star from the pile to its place in the column: it arcs over and lands with a squash.
    function fly(from,slot) {
      const c=host.getBoundingClientRect(), a=from.getBoundingClientRect(), b=slot.getBoundingClientRect();
      const x0=a.left+a.width/2-c.left, y0=a.top+a.height/2-c.top, x1=b.left+b.width/2-c.left, y1=b.top+b.height/2-c.top, s0=a.width/28, s1=b.width/28;
      const el=document.createElement('span');el.className='fly-star';el.innerHTML=star;host.append(el);
      from.classList.add('taken');art.trail(el,host,460,10);
      return el.animate([{transform:`translate(${x0}px,${y0}px) scale(${s0})`},{transform:`translate(${x0+(x1-x0)*.4}px,${Math.min(y0,y1)-60}px) scale(${Math.max(s0,s1)*1.15}) rotate(160deg)`,offset:.45},{transform:`translate(${x1}px,${y1}px) scale(${s1}) rotate(360deg)`}],{duration:520,easing:'cubic-bezier(.45,0,.4,1)'}).finished.catch(()=>{}).then(()=>{
        el.remove();if(!root.isConnected)return;
        slot.classList.add('on');slot.animate([{transform:'scale(1.4,.7)'},{transform:'scale(.9,1.12)'},{transform:'none'}],{duration:300,easing:'ease-out'});
      });
    }
    // The stars go into the column one by one (bottom first), counting up; then the empty shell drops onto the number.
    async function toColumn(prize,n) {
      const stone=stones[n-1], slots=[...stone.querySelectorAll('.ri-slot')], pile=[...prize.querySelectorAll('.points-stars .count-star')];
      stone.classList.add('target');
      let last=Promise.resolve();
      for(let k=0;k<n;k++){last=fly(pile[k],slots[k]).then(()=>{if(root.isConnected)playSound('coin',k+1);});await pause(280);}
      await last;if(!root.isConnected)return;
      await pause(250);
      const a=prize.getBoundingClientRect(), b=stone.querySelector('b').getBoundingClientRect(), z=zoom();
      const dx=(b.left+b.width/2-(a.left+a.width/2))/z, dy=(b.top+b.height/2-(a.top+a.height*.75))/z;
      playSound('roll');
      await prize.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(.15)`,opacity:0}],{duration:560,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'}).finished.catch(()=>{});
      if(!root.isConnected)return;
      prize.remove();stone.classList.remove('target');stone.classList.add('filled','hit');playSound('land');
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
        if(k){await until(voiceSettled);egg=newEgg();egg.querySelector('.ri-ask').remove();await rollIn(egg);await pause(250);}
        egg.classList.remove('idle');
        if(EGG_LINES[n])say(EGG_LINES[n]);
        const prize=await open(egg,n);
        await pause(300);await toColumn(prize,n);await pause(450);
      }
      // The other columns fill in, one after another from the smallest, their stars dropping in from above.
      await until(voiceSettled);say('between');
      for(const stone of stones.filter(st=>!st.classList.contains('filled'))){
        const slots=[...stone.querySelectorAll('.ri-slot')];
        stone.classList.add('target');
        for(const [k,slot] of slots.entries()){
          slot.classList.add('on');slot.animate([{transform:'translateY(-220%) scale(.6)',opacity:0},{transform:'translateY(8%) scale(1.15,.85)',opacity:1,offset:.75},{transform:'none'}],{duration:320,easing:'ease-in',fill:'backwards'});
          setTimeout(()=>{if(root.isConnected)playSound('tick',k+1);},260);
          await pause(70);
        }
        await pause(320);stone.classList.remove('target');stone.classList.add('filled','hit');playSound('coin',slots.length);
        await pause(200);
      }
      // A light runs along every column, from 1 to 10.
      for(const [i,s] of stones.entries()){s.classList.add('sweep');playSound('tick',i+3);await pause(150);setTimeout(()=>s.classList.remove('sweep'),480);}
      await pause(700);ready();
    })().catch(()=>{});
  }
  // The pretend round's basket. "See this basket? (0–1.2) We're going to fill it with points! (1.65–3.7) Every time you choose
  // to keep an egg, (4.3–6.4) the points inside that egg go into our basket. (6.7–9.8) Then we move on to the next basket!
  // (10.3–13.2)" The basket drops into the middle and wiggles, then glows; an open egg with four stars comes up beside it and
  // bounces like a kept prize; its stars arc one by one into the basket, which counts them and hops. Then the full basket
  // steps aside, the park's other baskets (one per round) pop up beside it, and the gold "you are here" arrow hops on to the
  // next, empty one, which jumps. That basket flies to its place at the right of the stage, where it stays for the pretend
  // round (the round's basket in the game stands in the same place).
  function basketIntro(ready) {
    const s=getSession(), area=$('reveal-area'), host=$('game-card'), art=window.WonderwoodArt, P=window.WonderwoodParks, star=window.WonderwoodRewards.star;
    const count=Math.max(2,Math.min(6,s.config.parks[0].rounds)), side=$('side-basket');
    area.innerHTML=`<div class="basket-intro"><div class="bi-row">${Array.from({length:count},(_,i)=>`<span class="bi-basket ${i?'is-later':'is-first'}">${P.easterBasket()}</span>`).join('')}<span class="rc-arrow">${sequence.ARROW}</span></div><span class="bi-egg"><span class="points-stars bi-stars">${`<span class="count-star">${star}</span>`.repeat(4)}</span><span class="bi-shell">${sequence.icon(s.config.style,true)}</span></span></div>`;
    const root=area.querySelector('.basket-intro'), row=root.querySelector('.bi-row'), baskets=[...row.querySelectorAll('.bi-basket')], first=baskets[0], next=baskets[1], egg=root.querySelector('.bi-egg'), arrow=root.querySelector('.rc-arrow');
    const done=()=>{side.classList.remove('parked');ready();};
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){P.fillNest(first.firstElementChild,4);root.classList.add('row');done();return;}
    const zoom=()=>parseFloat(getComputedStyle(area).zoom)||1, spot=b=>b.offsetLeft+b.offsetWidth/2;
    const hop=(el,lift='-14%')=>el.animate([{transform:'none'},{transform:`translateY(${lift}) rotate(-6deg) scale(1.08,.94)`,offset:.4},{transform:'scale(1.04,.96)',offset:.75},{transform:'none'}],{duration:560,easing:'ease-out'});
    cues('basket',[
      [0,()=>{first.animate([{transform:'translateY(-130%) scale(.7)',opacity:0},{transform:'translateY(4%) scale(1.08,.9)',opacity:1,offset:.7},{transform:'none'}],{duration:620,easing:'cubic-bezier(.5,0,.6,1.4)',fill:'backwards'});setTimeout(()=>playSound('land'),430);}],
      [.7,()=>first.animate([{rotate:'0deg'},{rotate:'-7deg'},{rotate:'6deg'},{rotate:'-3deg'},{rotate:'0deg'}],{duration:700})],
      [1.7,()=>{first.classList.add('glow');const [x,y]=art.centre(first,host);playSound('reveal');window.WonderwoodFX.twinkle(host,x,y,first.offsetWidth*zoom()*1.2,first.offsetHeight*zoom()*1.1,{count:9});}],
      [3.7,()=>first.classList.remove('glow')],
      [4.3,()=>{egg.classList.add('shown');playSound('roll');}],
      [5.4,()=>{playSound('keep');hop(egg,'-10%');const [x,y]=art.centre(egg,host);window.WonderwoodFX.twinkle(host,x,y,egg.offsetWidth*zoom()*1.4,egg.offsetHeight*zoom()*1.4,{count:8});}],
      [6.75,()=>fillBasket(4,first.firstElementChild,{stars:[...egg.querySelectorAll('.count-star')]})],
      [9.9,()=>egg.classList.remove('shown')],
      // "Then we move on to the next basket!": the full basket steps aside as the others pop up (it glides, not jumps).
      [10.3,()=>{
        const before=first.getBoundingClientRect();root.classList.add('row');const after=first.getBoundingClientRect();
        first.animate([{transform:`translate(${(before.left-after.left)/zoom()}px,${(before.top-after.top)/zoom()}px) scale(${before.width/after.width})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:500,easing:'cubic-bezier(.3,.7,.3,1)'});
        baskets.slice(1).forEach((b,i)=>{b.animate([{opacity:0,transform:'translateY(30px) scale(.5)'},{opacity:getComputedStyle(b).opacity,transform:'none'}],{duration:420,delay:200+i*90,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'backwards'});setTimeout(()=>playSound('tick',i+2),200+i*90);});
        arrow.style.left=spot(first)+'px';arrow.animate([{opacity:0,transform:'translate(-50%,-30px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:380,delay:500,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'backwards'});
      }],
      [11.5,()=>{arrow.classList.add('hopping');arrow.style.left=spot(next)+'px';playSound('start');setTimeout(()=>{arrow.classList.remove('hopping');hop(next,'-22%');const [x,y]=art.centre(next,host);for(let j=0;j<10;j++){const a=j/10*Math.PI*2;art.sparkle(host,x,y,{size:12+Math.random()*8,dx:Math.cos(a)*56,dy:Math.sin(a)*46,dur:640,delay:40});}},480);}],
      // The next basket flies to its place beside the stage; the rest fade away.
      [13.3,async()=>{
        const to=side.querySelector('.easter-basket').getBoundingClientRect(), from=next.getBoundingClientRect(), z=zoom();
        arrow.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});
        baskets.forEach(b=>{if(b!==next)b.animate([{opacity:getComputedStyle(b).opacity},{opacity:0}],{duration:400,fill:'forwards'});});
        playSound('roll');
        await next.animate([{transform:'none'},{transform:`translate(${(to.left-from.left)/z}px,${(to.top-from.top)/z}px) scale(${to.width/from.width})`}],{duration:820,easing:'cubic-bezier(.45,0,.3,1)',fill:'forwards'}).finished.catch(()=>{});
        if(!root.isConnected)return;
        next.style.visibility='hidden';playSound('land');done();
      }]]);
  }
  // "Here are five eggs! (0–1.7) You can keep one of them. (2.0–3.3) Let's open them one by one. (3.8–6.0)" (the line is only
  // played when the round has five eggs). The round's eggs drop in one by one and stand in a line in the middle; they bounce
  // in a wave, and one of them gets the gold keep check while the basket beside the stage wiggles (one egg's points go in
  // there); then the eggs fly up into the row at the top one by one, in order, and take their places there. Then the first
  // one comes down to be opened.
  function eggsIntro(ready) {
    const s=getSession(), total=Math.max(3,s.config.horizon), area=$('reveal-area'), host=$('game-card'), art=window.WonderwoodArt;
    area.innerHTML=`<div class="eggs-intro"><div class="ei-row" style="--n:${total}">${Array.from({length:total},()=>`<span class="ei-egg">${sequence.icon(s.config.style,false)}</span>`).join('')}</div></div>`;
    const root=area.querySelector('.eggs-intro'), eggs=[...root.querySelectorAll('.ei-egg')], pick=eggs[Math.floor((total-1)/2)];
    const go=()=>{arriveNext();ready();};
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){eggs.forEach(e=>e.style.visibility='hidden');go();return;}
    // The row at the top is drawn after this screen: its eggs wait, hidden, until theirs flies up.
    queueMicrotask(()=>tokens().forEach(t=>t.classList.add('intro-pending')));
    const zoom=()=>parseFloat(getComputedStyle(area).zoom)||1, drop=1.2/total, gap=Math.min(.32,1.6/total);
    const toRow=(egg,i)=>{
      const token=tokens()[i];if(!token)return;
      const target=(token.querySelector('.cup-hole')?token:token.querySelector('svg')||token).getBoundingClientRect(), from=egg.getBoundingClientRect(), z=zoom();
      playSound('roll');
      egg.animate([{transform:'none'},{transform:`translate(${(target.left+target.width/2-from.left-from.width/2)*.5/z}px,${((target.top-from.top)*.5-60)/z}px) scale(.8) rotate(-12deg)`,offset:.5},{transform:`translate(${(target.left+target.width/2-from.left-from.width/2)/z}px,${(target.top+target.height/2-from.top-from.height/2)/z}px) scale(${target.width/from.width})`}],{duration:620,easing:'cubic-bezier(.45,0,.4,1)',fill:'forwards'}).finished.then(()=>{
        if(!root.isConnected)return;
        egg.style.visibility='hidden';token.classList.remove('intro-pending');playSound('tick',i+2);
        (token.querySelector('.cup-egg')||token).animate([{transform:'scale(1.3,.8)'},{transform:'scale(.92,1.1)'},{transform:'none'}],{duration:320,easing:'ease-out'});
      }).catch(()=>{});
    };
    cues(Math.max(3,s.config.horizon)===5?'fiveeggs':null,[
      ...eggs.map((egg,i)=>[.1+i*drop,()=>{egg.classList.add('in');egg.animate([{transform:'translateY(-160%) scale(.7)',opacity:0},{transform:'translateY(4%) scale(1.1,.88)',opacity:1,offset:.7},{transform:'none'}],{duration:520,easing:'cubic-bezier(.5,0,.6,1.3)',fill:'backwards'});playSound('tick',i+1);}]),
      [2.0,()=>eggs.forEach((egg,i)=>egg.animate([{transform:'none'},{transform:'translateY(-18%)'},{transform:'none'}],{duration:420,delay:i*90,easing:'ease-out'}))],
      [2.55,()=>{pick.classList.add('pick');playSound('correct');const box=$('side-basket');box.animate([{transform:'none'},{transform:'translateY(-10%) rotate(-6deg)'},{transform:'rotate(5deg)'},{transform:'none'}],{duration:620,delay:250,easing:'ease-out'});}],
      [3.5,()=>pick.classList.remove('pick')],
      ...eggs.map((egg,i)=>[3.85+i*gap,()=>toRow(egg,i)])]);
    // Ready once the last egg is in the row (and, as on every screen, Pip has finished).
    (function wait(){if(!root.isConnected)return;if(eggs.every(e=>e.style.visibility==='hidden')){go();return;}requestAnimationFrame(wait);})();
  }
  // Cues in time with Pip's line (or the clock when the voice is off or blocked); they stop when the screen changes.
  function cues(key,list) {
    const anchor=$('reveal-area').firstElementChild, t0=performance.now();let i=0;
    (function tick(){
      if(!anchor?.isConnected)return;
      const v=key&&voiceTime(key), t=v!=null&&v!==Infinity&&v>0?v:(performance.now()-t0)/1000;
      while(i<list.length&&t>=list[i][0]){list[i][1]();i++;}
      if(i<list.length)requestAnimationFrame(tick);
    })();
  }
  // The eggs of the row (or of the nest), in order.
  const tokens=()=>[...$('progress').querySelectorAll('.sequence-token,.cup')];
  function practicePrize(value,extra='') {return `<div class="practice-display ${extra}">${prizeMarkup(value)}</div>`;}
  // A kept practice prize: the celebration, then its stars drop one by one into the round's basket beside the stage, which counts them.
  function keepInBasket(value) {
    showPrize(value,{wrap:true});
    const party=celebrateKeep(), basket=$('side-basket').querySelector('.easter-basket');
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
  // After a wrong pick ("Not quite! Try again."), Pip asks again and the cards light up again with him (again()).
  const CUES=[[2.3,0],[3.25,1],[5.2,-1]];
  let since=null;
  function followAlong() {
    const grid=$('reveal-area').querySelector('.comparison-grid');let shown=-1;since=null;
    const tick=()=>{
      if(!grid.isConnected)return;
      const v=voiceTime('compare'), t=v===Infinity||v>0?v:voiceSettled()?((since??=performance.now()),(performance.now()-since)/1000):-1;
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
  // Right: "That's right! (0) This reward has 10 points. (1.3–3.2) It has more points than the other one! (3.6)" or "You got it!
  // (0) This reward has 7 points, (1.25–3.0) which is more than the other one! (3.3)": the card bounces in its gold ring, its
  // stars count off one by one with their numbers, its points pop, and the other card shrinks back.
  function rightAnswer(key) {
    const grid=$('reveal-area').querySelector('.comparison-grid'), win=grid?.querySelector('.more-points'), other=grid&&[...grid.children].find(c=>c!==win);
    if(!win||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const [count,tag,less]=key==='right1'?[1.3,2.4,3.6]:[1.25,2.2,3.3], stars=[...win.querySelectorAll('.count-star,.ring-star')];
    cues(key,[
      [count,()=>stars.forEach((star,k)=>setTimeout(()=>{if(!star.isConnected)return;star.classList.add('counted');star.animate([{transform:'scale(1)'},{transform:'scale(1.35) rotate(-12deg)'},{transform:'scale(1)'}],{duration:320,easing:'ease-out'});playSound('tick',k+1);},k*Math.min(150,1100/stars.length)))],
      [tag,()=>win.querySelector('.points-tag,.prize-icon')?.animate([{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.2,1.6,.4,1)'})],
      [less,()=>{other?.classList.add('less');playSound('tick',1);}]]);
  }
  // Wrong: the card shakes its head, every star in both cards gets its number (so the counting is there to see), and Pip
  // says "Not quite! Try again." and asks again; the cards stay locked until he has finished.
  function answer(value) {
    const s=getSession();
    if(s.tutorialAnswer(value)){playSound('correct');render(true);if(s.tutorialStep.startsWith('compare')){celebrate();rightAnswer(s.tutorialStep==='compareCorrect'?'right1':'right2');}}
    else {
      playSound('wrong');
      s.log('tutorial_hint',{step:s.tutorialStep});
      $('reveal-area').classList.add('count-along');
      $('reveal-area').querySelector(`[data-answer="${value}"]`)?.animate([{transform:'none'},{transform:'translateX(-10px) rotate(-3deg)'},{transform:'translateX(9px) rotate(3deg)'},{transform:'translateX(-6px) rotate(-2deg)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:520,easing:'ease-in-out'});
      say('wrong+compare');since=null;lockUntilQuiet();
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
      const lesson=step.startsWith('compare')?0:step==='demo'?1:['basket','eggs','open','pass','gone'].includes(step)?2:['nextOpen','keep','kept'].includes(step)?3:4;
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
        autoNext(()=>advance(),{hold:1200})();
      } else if(step==='demo') {
        setCopy('Pass or Keep?','','','');
        $('reveal-area').innerHTML=demo('choice',s.config.style,s.config.buttons);
        afterDemo(autoNext(()=>advance(),{hold:600}),'demo');
      } else if(step==='basket') {
        setCopy('See this basket?','','','');
        basketIntro(autoNext(()=>advance(),{hold:500}));
      } else if(step==='eggs') {
        setCopy(`Here are the ${plural}!`,'','','');
        eggsIntro(autoNext(()=>advance(),{hold:400}));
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
        cues('trykeep',[[2.6,()=>{prize?.classList.add('shine');$('side-basket').classList.add('beckon');}],[4.6,()=>{prize?.classList.remove('shine');$('side-basket').classList.remove('beckon');}],[4.75,()=>{$('progress').querySelector('.egg-carton')?.classList.add('lid-preview');ahead().forEach((t,k)=>setTimeout(()=>t.classList.add('lock-preview'),k*120));}],[7.9,()=>{$('progress').querySelector('.egg-carton')?.classList.remove('lid-preview');ahead().forEach(t=>t.classList.remove('lock-preview'));}]]);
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
