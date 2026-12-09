/* Shared illustrations: Pip, the big egg/chest, the tapping hand and the animated Keep/Pass demos. */
window.WonderwoodArt = (() => {
  // Gradients shared by every inline SVG on the page, defined once.
  document.body.insertAdjacentHTML('afterbegin',`<svg class="ww-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><defs>
    <radialGradient id="ww-egg" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fff8dc"/><stop offset=".42" stop-color="#ffd98a"/><stop offset=".85" stop-color="#f5b14f"/><stop offset="1" stop-color="#e99a3a"/></radialGradient>
    <radialGradient id="ww-egg-shade" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="#c76f22" stop-opacity=".3"/><stop offset="1" stop-color="#c76f22" stop-opacity="0"/></radialGradient>
    <linearGradient id="ww-wood" x2="0" y2="1"><stop stop-color="#cf915c"/><stop offset="1" stop-color="#9b6038"/></linearGradient>
    <linearGradient id="ww-wood-lid" x2="0" y2="1"><stop stop-color="#e0a771"/><stop offset="1" stop-color="#b47645"/></linearGradient>
    <linearGradient id="ww-gold" x2="0" y2="1"><stop stop-color="#fff0b0"/><stop offset=".5" stop-color="#f6cd62"/><stop offset="1" stop-color="#d9a03a"/></linearGradient>
    <radialGradient id="ww-fur" cx=".4" cy=".3" r=".8"><stop stop-color="#fffdf6"/><stop offset=".6" stop-color="#fbe8cc"/><stop offset="1" stop-color="#efcfa4"/></radialGradient>
    <radialGradient id="ww-gem" cx=".35" cy=".3"><stop stop-color="#f6e6ff"/><stop offset=".5" stop-color="#bd8fe4"/><stop offset="1" stop-color="#8457b8"/></radialGradient>
    <radialGradient id="ww-chest-glow"><stop stop-color="#fff7c2"/><stop offset=".5" stop-color="#ffe17a" stop-opacity=".7"/><stop offset="1" stop-color="#ffe17a" stop-opacity="0"/></radialGradient>
    <clipPath id="ww-mini-egg"><path d="M36 7C25 7 10 36 10 49q0 21 26 21t26-21C62 36 47 7 36 7Z"/></clipPath>
  </defs></svg>`);

  const pip=`<svg class="pip" viewBox="0 0 120 150" aria-hidden="true"><ellipse cx="60" cy="144" rx="30" ry="5" fill="#5f8a5c" opacity=".18"/><g class="pip-bob">
    <g class="pip-ear pip-ear-l"><path d="M45 52C30 40 25 10 36 5s21 23 19 45Z" fill="url(#ww-fur)" stroke="#dcb68a" stroke-width="2"/><path d="M42 45C35 34 33 17 37 13s11 16 11 31Z" fill="#f8b9b2"/></g>
    <g class="pip-ear pip-ear-r"><path d="M75 52C90 40 95 10 84 5S63 28 65 50Z" fill="url(#ww-fur)" stroke="#dcb68a" stroke-width="2"/><path d="M78 45C85 34 87 17 83 13S72 29 72 44Z" fill="#f8b9b2"/></g>
    <ellipse cx="60" cy="113" rx="27" ry="25" fill="url(#ww-fur)" stroke="#dcb68a" stroke-width="2"/><ellipse cx="60" cy="118" rx="16" ry="15" fill="#fffaf0"/>
    <ellipse cx="46" cy="136" rx="11" ry="6" fill="#fdf1de" stroke="#dcb68a" stroke-width="2"/><ellipse cx="74" cy="136" rx="11" ry="6" fill="#fdf1de" stroke="#dcb68a" stroke-width="2"/>
    <ellipse cx="36" cy="113" rx="7" ry="11" transform="rotate(18 36 113)" fill="url(#ww-fur)" stroke="#dcb68a" stroke-width="2"/>
    <g class="pip-arm"><ellipse cx="86" cy="106" rx="7" ry="12" transform="rotate(-35 86 106)" fill="url(#ww-fur)" stroke="#dcb68a" stroke-width="2"/></g>
    <path d="M37 92q23 13 46 0l2 9q-25 14-50 0Z" fill="#7cc6a9" stroke="#5fae8f" stroke-width="1.5"/><path d="M77 99l9 10-11-1Z" fill="#7cc6a9" stroke="#5fae8f" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="60" cy="70" r="30" fill="url(#ww-fur)" stroke="#dcb68a" stroke-width="2"/>
    <ellipse cx="41" cy="81" rx="6.5" ry="4" fill="#f7a19c" opacity=".55"/><ellipse cx="79" cy="81" rx="6.5" ry="4" fill="#f7a19c" opacity=".55"/>
    <g class="pip-eyes"><ellipse cx="49" cy="69" rx="5.2" ry="6.6" fill="#3a2a24"/><ellipse cx="71" cy="69" rx="5.2" ry="6.6" fill="#3a2a24"/><circle cx="51" cy="66" r="2.1" fill="#fff"/><circle cx="73" cy="66" r="2.1" fill="#fff"/><circle cx="47.6" cy="72.4" r="1" fill="#fff"/><circle cx="69.6" cy="72.4" r="1" fill="#fff"/></g>
    <path d="M56.5 77.5q3.5-2.4 7 0q-1 3.4-3.5 3.4t-3.5-3.4Z" fill="#ef8f95"/><path class="pip-mouth-shut" d="M55.5 83q4.5 4 4.5 0q0 4 4.5 0" stroke="#7a5040" stroke-width="1.7" fill="none" stroke-linecap="round"/><g class="pip-mouth m-smile"><path d="M52.5 82.5q7.5 2.4 15 0q0 11-7.5 11t-7.5-11Z" fill="#6b2f2f" stroke="#7a5040" stroke-width="1.4" stroke-linejoin="round"/><path d="M55.5 90.5q4.5-3.4 9 0q-1.2 2.6-4.5 2.6t-4.5-2.6Z" fill="#f58f98"/><path d="M54.5 83.2q5.5 1.4 11 0v1.6q-5.5 1.3-11 0Z" fill="#fff"/></g><g class="pip-mouth m-round"><ellipse cx="60" cy="87.5" rx="5.2" ry="5.8" fill="#6b2f2f" stroke="#7a5040" stroke-width="1.4"/><ellipse cx="60" cy="91" rx="3.2" ry="1.9" fill="#f58f98"/></g><g class="pip-mouth m-teeth"><path d="M53 82.5q7 2.2 14 0q0 10.5-7 10.5t-7-10.5Z" fill="#6b2f2f" stroke="#7a5040" stroke-width="1.4" stroke-linejoin="round"/><path d="M56 90.6q4-3 8 0q-1 2.4-4 2.4t-4-2.4Z" fill="#f58f98"/><rect x="56.7" y="83" width="3.1" height="4.4" rx=".9" fill="#fff" stroke="#e2d6cc" stroke-width=".5"/><rect x="60.2" y="83" width="3.1" height="4.4" rx=".9" fill="#fff" stroke="#e2d6cc" stroke-width=".5"/></g>
    <ellipse cx="44" cy="52" rx="7" ry="4" transform="rotate(-30 44 52)" fill="#fff" opacity=".55"/>
  </g></svg>`;

  // Points up; the fingertip is at (23,4).
  const hand=`<svg class="hand" viewBox="0 0 60 72" aria-hidden="true"><path d="M17 40V10a6 6 0 0 1 12 0v22a5.5 5.5 0 0 1 10 1a5.5 5.5 0 0 1 10 2v14c0 10-6 17-16 17h-6c-8 0-12-4-16-11l-6-11a5 5 0 0 1 8-6Z" fill="#fff" stroke="#3d4a43" stroke-width="2.6" stroke-linejoin="round"/><path d="M39 33v7m10-5v6" stroke="#3d4a43" stroke-width="2.2" stroke-linecap="round"/><path d="M20 12v14" stroke="#e6ece4" stroke-width="3" stroke-linecap="round"/></svg>`;
  // Keep & Pass faces (studio switch "Keep & Pass buttons"): words, symbols or hands. They size with the font, so the same
  // faces fit the real buttons and the demo's small ones.
  //  Symbols (default): Keep is a star dropping into a basket ("it's yours"); Pass is an arrow hopping on to the next egg.
  //  Hands: gestures children already know. Keep is two cupped hands holding a star ("mine!"); Pass is a hand waving bye-bye.
  const starPath=(cx,cy,R,r)=>'M'+Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,d=i%2?r:R;return `${(cx+Math.cos(a)*d).toFixed(1)} ${(cy+Math.sin(a)*d).toFixed(1)}`;}).join('L')+'Z';
  const basket=`<svg class="cf-basket" viewBox="0 0 60 60" aria-hidden="true"><path d="M15 34C15 17 45 17 45 34" fill="none" stroke="#7a4a1a" stroke-width="4.5" stroke-linecap="round"/><path d="${starPath(30,15,14.5,6.3)}" fill="#fff6c9" stroke="#a8620c" stroke-width="2.8" stroke-linejoin="round"/><path d="M8 33h44l-6 22H14Z" fill="#c98a3e" stroke="#7a4a1a" stroke-width="3" stroke-linejoin="round"/><path d="M11 41h38M13 48h34M22 33l2 22M30 33v22M38 33l-2 22" stroke="#8f5a22" stroke-width="2"/><rect x="5" y="29" width="50" height="8" rx="4" fill="#e3ad5f" stroke="#7a4a1a" stroke-width="3"/></svg>`;
  const hop=`<svg class="cf-hop" viewBox="0 0 56 48" aria-hidden="true"><path d="M6 40C10 12 36 6 46 26" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M50 36L52 19L38 25Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
  // Cupped hands (palms up, like the emoji) cradling a star: each hand is drawn twice, outline then fill, so the fingers merge into one shape.
  const palm='<ellipse cx="25" cy="48" rx="14" ry="11.5" transform="rotate(30 25 48)"/><rect x="5" y="30" width="7.4" height="20" rx="3.7" transform="rotate(-22 8.7 40)"/><rect x="10" y="25" width="7.4" height="22" rx="3.7" transform="rotate(-14 13.7 36)"/><rect x="16" y="24" width="7.4" height="22" rx="3.7" transform="rotate(-6 19.7 35)"/><rect x="22" y="27" width="7.2" height="19" rx="3.6" transform="rotate(2 25.6 36)"/><rect x="30" y="38" width="7" height="15" rx="3.5" transform="rotate(48 33.5 45)"/>';
  const oneHand=`<g fill="#ffd9b8" stroke="#6b4a2a" stroke-width="5">${palm}</g><g fill="#ffd9b8">${palm}</g><path d="M12.6 32l1.2 6M18.4 30.6l.6 6.6M24 31.4l.2 6" fill="none" stroke="#c48a5c" stroke-width="1.8" stroke-linecap="round"/>`;
  const cupped=`<svg class="cf-cupped" viewBox="0 6 80 60" aria-hidden="true"><path d="${starPath(40,27,14.5,6.3)}" fill="#fff6c9" stroke="#a8620c" stroke-width="2.8" stroke-linejoin="round"/>${oneHand}<g transform="translate(80 0) scale(-1 1)">${oneHand}</g></svg>`;
  const handShapes='<rect x="15" y="12" width="8" height="26" rx="4"/><rect x="24" y="6" width="8" height="31" rx="4"/><rect x="33" y="8" width="8" height="29" rx="4"/><rect x="42" y="14" width="7.5" height="24" rx="3.75"/><rect x="4" y="27" width="8" height="21" rx="4" transform="rotate(-38 8 38)"/><rect x="14" y="27" width="36" height="27" rx="12"/>';
  const wave=`<svg class="cf-wave" viewBox="0 0 68 60" aria-hidden="true"><g transform="rotate(-16 30 34)"><g fill="#fff" stroke="#1f6a40" stroke-width="5">${handShapes}</g><g fill="#fff">${handShapes}</g><path d="M23 33v6M31 32v6M39 32v6" stroke="#cfe6d6" stroke-width="2.2" stroke-linecap="round"/></g><path d="M56 12q6 6 2 15M61 5q11 11 4 27" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>`;
  function choiceFace(kind, mode, style='egg') {
    const egg=open=>window.WonderwoodSequence.icon(style,open), keep=kind==='keep';
    if(mode==='symbols')return `<span class="choice-face cf-symbols" aria-hidden="true">${keep?basket:`${hop}<span class="cf-egg">${egg(false)}</span>`}</span>`;
    if(mode==='hands')return `<span class="choice-face cf-hands" aria-hidden="true">${keep?cupped:wave}</span>`;
    return null;
  }

  const egg=`<svg class="object-art" viewBox="0 0 260 280" aria-hidden="true"><defs><clipPath id="egg-clip"><path d="M130 24C96 24 43 114 43 172C43 222 78 252 130 252S217 222 217 172C217 114 164 24 130 24Z"/></clipPath><clipPath id="egg-left-clip"><path d="M0 0h260v124l-89 8-17 24-30-16-22 27-24-19-78 22z"/></clipPath><clipPath id="egg-right-clip"><path d="M0 170l78-22 24 19 22-27 30 16 17-24 89-8v156H0z"/></clipPath><g id="whole-egg"><path style="fill:var(--egg-shell,url(#ww-egg))" d="M130 24C96 24 43 114 43 172C43 222 78 252 130 252S217 222 217 172C217 114 164 24 130 24Z"/><g clip-path="url(#egg-clip)"><path style="fill:var(--egg-band-a,#8fd6c2)" d="M30 104l20-16 20 16 20-16 20 16 20-16 20 16 20-16 20 16 20-16 20 16v20l-20-16-20 16-20-16-20 16-20-16-20 16-20-16-20 16-20-16-20 16Z"/><path style="stroke:var(--egg-band-a-hi,#c5f0e2)" d="M30 104l20-16 20 16 20-16 20 16 20-16 20 16 20-16 20 16 20-16 20 16" fill="none" stroke-width="4" stroke-linejoin="round"/><path style="fill:var(--egg-band-b,#b48ad8)" d="M28 168q26-20 52 0t52 0t52 0t52 0v26q-26 20-52 0t-52 0t-52 0t-52 0Z"/><path style="stroke:var(--egg-band-b-hi,#d9c0f0)" d="M28 170q26-20 52 0t52 0t52 0t52 0" fill="none" stroke-width="5"/><g style="fill:var(--egg-dot,#fffaf0)"><circle cx="100" cy="68" r="7"/><circle cx="140" cy="56" r="6"/><circle cx="166" cy="80" r="7"/><circle cx="92" cy="146" r="6"/><circle cx="130" cy="140" r="7"/><circle cx="170" cy="146" r="6"/><circle cx="96" cy="224" r="7"/><circle cx="134" cy="232" r="7"/><circle cx="172" cy="220" r="6"/></g><ellipse style="fill:var(--egg-shade,url(#ww-egg-shade))" cx="130" cy="236" rx="110" ry="60"/></g><path style="stroke:var(--egg-edge,#e09b4f);stroke-dasharray:var(--egg-stitch,none)" d="M130 24C96 24 43 114 43 172C43 222 78 252 130 252S217 222 217 172C217 114 164 24 130 24Z" fill="none" stroke-width="3.5"/><ellipse cx="92" cy="98" rx="15" ry="36" transform="rotate(28 92 98)" fill="#fff" opacity=".5"/><circle cx="115" cy="56" r="6" fill="#fff" opacity=".7"/></g></defs><ellipse cx="130" cy="264" rx="72" ry="10" fill="#5f8a5c" opacity=".2"/><g class="egg-left" clip-path="url(#egg-left-clip)"><use href="#whole-egg"/></g><g class="egg-right" clip-path="url(#egg-right-clip)"><use href="#whole-egg"/></g><path class="egg-crack" d="m48 155 30-7 24 19 22-27 30 16 17-24 44-4" fill="none" stroke="#fff8dc" stroke-width="5" stroke-linejoin="round"/></svg>`;

  const chest=`<svg class="object-art" viewBox="0 0 260 280" aria-hidden="true"><ellipse cx="130" cy="251" rx="96" ry="12" fill="#5f8a5c" opacity=".2"/><ellipse class="chest-glow" cx="130" cy="125" rx="120" ry="90" fill="url(#ww-chest-glow)"/><path style="fill:var(--chest-wood,url(#ww-wood));stroke:var(--chest-edge,#7c5337);stroke-dasharray:var(--egg-stitch,none)" d="M33 142h194v86q0 13-15 13H48q-15 0-15-13Z" stroke-width="4"/><path d="M35 178h190M35 211h190" stroke="#8a5a3a" stroke-width="3" opacity=".6"/><path d="M47 143h22v97H47zm144 0h22v97h-22z" fill="url(#ww-gold)" stroke="#c39033" stroke-width="2"/><path d="M33 141h194v17H33" fill="url(#ww-gold)"/><path d="M40 150h180" stroke="#fff6d0" stroke-width="3" opacity=".7"/><g class="chest-lid"><path style="fill:var(--chest-lid,url(#ww-wood-lid));stroke:var(--chest-edge,#7c5337);stroke-dasharray:var(--egg-stitch,none)" d="M33 141v-23q0-56 55-56h84q55 0 55 56v23Z" stroke-width="4"/><path d="M47 141V112q0-25 22-40v69zm144 0V72q22 15 22 40v29z" fill="url(#ww-gold)" stroke="#c39033" stroke-width="2"/><path d="M33 131h194v16H33" fill="url(#ww-gold)" stroke="#c09145" stroke-width="2"/><path d="M58 88q16-16 38-16h70" fill="none" stroke="#ffe9c4" stroke-width="5" opacity=".55" stroke-linecap="round"/><circle cx="130" cy="96" r="13" fill="url(#ww-gem)" stroke="#7a4fa8" stroke-width="2.5"/><circle cx="126" cy="91" r="3.5" fill="#fff" opacity=".85"/></g><rect x="110" y="131" width="40" height="50" rx="11" fill="url(#ww-gold)" stroke="#bb8a3e" stroke-width="3"/><path d="M130 165q-12-8-9-15q3-6 9-1q6-5 9 1q3 7-9 15Z" fill="#8a5a3a"/><g fill="#8e6a34"><circle cx="58" cy="168" r="3"/><circle cx="202" cy="168" r="3"/><circle cx="58" cy="225" r="3"/><circle cx="202" cy="225" r="3"/></g></svg>`;

  // Looping demonstrations inside a tiny game screen. story: one egg opens, its stars jump out, and they fly into a scoreboard.
  // choice: pass the first (2), keep the second (7); its stars drop into the round's basket on the right (as in the game) and
  // the last two eggs stay closed.
  const VALUES={story:[4],choice:[2,7]};
  function demo(kind, style, buttons='symbols') {
    const icon=window.WonderwoodSequence.icon, story=kind==='story';
    const slot=i=>`<span class="demo-slot" style="left:${story?38:3+19.5*i}%"><span class="demo-closed">${icon(style,false)}</span><span class="demo-open">${icon(style,true)}</span><span class="demo-mark"></span><span class="demo-label"></span></span>`;
    return `<div class="demo demo-${kind}" data-kind="${kind}" aria-hidden="true">${story?`<span class="demo-board"><i>${window.WonderwoodRewards.star}</i><b>0</b></span>`:`<span class="demo-basket">${window.WonderwoodParks.easterBasket()}</span>`}${(story?[0]:[0,1,2,3]).map(slot).join('')}${story?'':'<span class="demo-ring"></span>'}${story?'':`<span class="demo-btn demo-keep-btn">${choiceFace('keep',buttons,style)||'✓ Keep'}</span><span class="demo-btn demo-pass-btn">${choiceFace('pass',buttons,style)||'Pass →'}</span>`}<span class="demo-tap"></span><span class="demo-hand">${hand}</span></div>`;
  }
  // onDone runs once, when the explanation has played through for the first time (immediately with reduced motion).
  // sfx plays sound effects during that first play-through only, so the loop doesn't keep chiming.
  // voice: seconds into Pip's line while it plays (the choice demo follows it; otherwise it runs on the clock).
  function play(root, onDone=()=>{}, sfx=()=>{}, voice=null) {
    if(!root)return;
    let done=onDone;const played=()=>{const f=done;done=null;if(f)f();};
    const story=root.dataset.kind==='story', kept=story?0:1, values=VALUES[root.dataset.kind];
    // Positions in % of the demo panel (see the demo CSS).
    const spot={slot:i=>story?[50,59]:[10.5+19.5*i,47],keep:[35,87],pass:[65,87],board:story?[87,11]:[89,43],off:[96,118]};
    // Where the stars from an egg settle: rows of four just above it, bottom row first (all in % of the panel).
    const pile=story?{base:24,dx:10,dy:15}:{base:23,dx:7.4,dy:11.5};
    const starSpot=(i,n,total)=>{const row=Math.floor(n/4), inRow=Math.min(4,total-row*4);return [spot.slot(i)[0]+(n%4-(inRow-1)/2)*pile.dx, pile.base-row*pile.dy];};
    const q=sel=>root.querySelector(sel), slots=[...root.querySelectorAll('.demo-slot')];
    // Kept stars go into the scoreboard (story) or the basket (choice), which counts them.
    const basket=q('.easter-basket'), score=story?q('.demo-board b'):basket.querySelector('.eb-count'), board=story?q('.demo-board'):basket.querySelector('.eb-art'), hand=q('.demo-hand'), ring=q('.demo-ring');
    let stars=[];
    // Every pause rejects once the demo leaves the page, which ends the loop.
    const wait=ms=>new Promise((ok,stop)=>setTimeout(()=>root.isConnected?ok():stop(),ms));
    const mark=(i,state,label='')=>{slots[i].className='demo-slot '+state;slots[i].querySelector('.demo-label').textContent=label;};
    // The panel doesn't clip its stars, so the hand fades out when it leaves instead of sliding out of view.
    const place=(el,[x,y])=>{el.style.left=x+'%';el.style.top=y+'%';if(el===hand)hand.style.opacity=y>100?0:1;};
    const ringAt=i=>{if(ring)ring.style.left=(1+19.5*i)+'%';};
    function setup() {
      root.getAnimations({subtree:true}).forEach(a=>a.cancel());
      // Cancelled animations don't remove their elements, so every leftover star, sparkle and glow goes here.
      root.querySelectorAll('.demo-fly,.demo-star,.sparkle,.egg-puff').forEach(e=>e.remove());stars=[];
      root.classList.remove('kept','choosing');root.querySelectorAll('.demo-btn').forEach(b=>b.classList.remove('hover','glow','pressed'));score.textContent='0';if(basket)window.WonderwoodParks.fillNest(basket,0);
      slots.forEach((_,i)=>mark(i,''));
      hand.classList.add('no-move');ringAt(0);place(hand,spot.off);
      void hand.offsetWidth;hand.classList.remove('no-move');
    }
    function finish() {
      score.textContent=values[kept];if(basket)window.WonderwoodParks.fillNest(basket,values[kept]);
      if(story){mark(0,'is-open');place(hand,spot.slot(0));return;}
      mark(0,'is-gone','Passed');mark(kept,'is-kept','Yours!');mark(2,'is-locked');mark(3,'is-locked');
      ringAt(kept);root.classList.add('kept');place(hand,spot.keep);
    }
    async function tap(point,button) {
      place(hand,point);await wait(780);
      hand.classList.add('tapping');button?.classList.add('pressed');
      q('.demo-tap').animate([{left:point[0]+'%',top:point[1]+'%',opacity:1,transform:'translate(-50%,-50%) scale(.3)'},{left:point[0]+'%',top:point[1]+'%',opacity:0,transform:'translate(-50%,-50%) scale(1.7)'}],{duration:520,easing:'ease-out'});
      await wait(220);hand.classList.remove('tapping');button?.classList.remove('pressed');
    }
    // The egg cracks open and its stars jump out one by one, one star per point.
    async function open(i) {
      await tap(spot.slot(i));
      slots[i].classList.add('cracking');await wait(330);
      await burstOut(i);
      // The stars hang in the air above the egg for a moment, bobbing, before anything else happens.
      await wait(story?2400:1700);
    }
    async function burstOut(i) {
      mark(i,'is-open');
      const [x0]=spot.slot(i), y0=story?50:42, W=root.clientWidth, H=root.clientHeight, px=([x,y])=>[x*W/100,y*H/100], unit=W*(story?.1:.074);
      for(let n=0;n<values[i];n++) {
        const star=document.createElement('span');star.className='demo-star'+(story?' big':'');star.innerHTML=window.WonderwoodRewards.star;root.append(star);
        const [x,y]=starSpot(i,n,values[i]);place(star,[x,y]);stars.push(star);
        // Out of the shell with a spin, up past its spot, then down into place with a little squash.
        const spin=(n%2?1:-1)*(200+Math.random()*120), peak=Math.max(7,Math.min(y0,y)-14-Math.random()*6), sway=(Math.random()-.5)*6;
        star.animate([
          {left:x0+'%',top:y0+'%',transform:`translate(-50%,-50%) scale(.15) rotate(${spin}deg)`,easing:'cubic-bezier(.2,.75,.4,1)'},
          {left:(x0+x)/2+sway+'%',top:peak+'%',transform:'translate(-50%,-50%) scale(1.3) rotate(0deg)',offset:.5,easing:'cubic-bezier(.55,0,.7,.5)'},
          {left:x+'%',top:y+'%',transform:'translate(-50%,-50%) scale(1.15,.85)',offset:.88},
          {left:x+'%',top:y+'%',transform:'translate(-50%,-50%) scale(1)'}],{duration:700,fill:'backwards'});
        if(window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
          puff(root,...px([x0,y0]),unit*1.4);trail(star,root,620,unit*.4);
          setTimeout(()=>{if(star.isConnected){burstAt(root,...px([x,y]),unit*.3,5);star.classList.add('floating');}},620);
        }
        if(done)sfx('tick',n+1);await wait(story?210:130);
      }
    }
    // Passing: the stars drift away to the left, fading (away from the basket, never into it).
    async function lose() {
      stars.forEach(star=>star.animate([{opacity:1},{opacity:0,transform:'translate(-220%,-60%) scale(.6)',filter:'grayscale(1)'}],{duration:700,easing:'ease-in',fill:'forwards'}));
      await wait(700);stars.forEach(star=>star.remove());stars=[];
    }
    // Keeping: each star flies from its place into the score (or drops into the basket), which counts up as they land.
    async function collect() {
      const flying=stars;stars=[];
      for(const [k,star] of flying.entries()) {
        star.classList.remove('floating');
        const x0=parseFloat(star.style.left), y0=parseFloat(star.style.top), [x1,y1]=spot.board, n=k+1;
        if(window.matchMedia('(prefers-reduced-motion: no-preference)').matches)trail(star,root,560,root.clientWidth*.03);
        const flight=star.animate([{left:x0+'%',top:y0+'%',transform:'translate(-50%,-50%) scale(1)'},{left:(x0+x1)/2+'%',top:Math.min(y0,y1)-6+'%',transform:'translate(-50%,-50%) scale(1.3)',offset:.5},{left:x1+'%',top:y1+'%',transform:'translate(-50%,-50%) scale(.55)',opacity:.4}],{duration:620,easing:'ease-in',fill:'forwards'});
        flight.onfinish=()=>{star.remove();if(!root.isConnected)return;score.textContent=n;if(done)sfx('coin',n);
          if(basket)window.WonderwoodParks.nestStar(basket,n-1);else board.animate([{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'});};
        await wait(story?260:180);
      }
      await wait(700);
    }
    // The hand glides to a point (the CSS moves it in .75 s); press() taps where it is.
    const move=point=>place(hand,point);
    async function press(point,button) {
      hand.classList.add('tapping');button?.classList.add('pressed');
      q('.demo-tap').animate([{left:point[0]+'%',top:point[1]+'%',opacity:1,transform:'translate(-50%,-50%) scale(.3)'},{left:point[0]+'%',top:point[1]+'%',opacity:0,transform:'translate(-50%,-50%) scale(1.7)'}],{duration:520,easing:'ease-out'});
      await wait(220);hand.classList.remove('tapping');button?.classList.remove('pressed');
    }
    // Keep or Pass, timed to Pip's line (seconds): "The eggs come one after another, in a line! (0–3.2) Each egg has points
    // inside. (3.7–5.7) When you open an egg, (6.2) you can choose to keep it (7.5) or pass. (9.0) If you pass, (10.2) you get
    // to see the next egg! (11.2) But if you keep it, (13.2) those are your points, (14.4) and you can't open any more eggs
    // that round. (16.0) So choose carefully! (18.8–20.1)" Later loops run silently on the same timings.
    async function choiceScript(first) {
      const t0=performance.now(), clock=()=>{const v=first&&voice?.();return v!=null&&v!==Infinity&&v>0?v:(performance.now()-t0)/1000;};
      const at=t=>new Promise((ok,stop)=>{(function f(){if(!root.isConnected){stop();return;}if(clock()>=t){ok();return;}requestAnimationFrame(f);})();});
      const keepBtn=q('.demo-keep-btn'), passBtn=q('.demo-pass-btn'), say=first?sfx:()=>{};
      root.classList.add('choosing');slots.forEach(s=>s.classList.add('hidden'));
      // The eggs arrive one after another, then bounce along the line.
      for(let i=0;i<4;i++){await at(.3+i*.45);slots[i].classList.remove('hidden');say('tick',i+1);}
      await at(2.55);slots.forEach((s,i)=>s.animate([{translate:'0 0'},{translate:'0 -14%'},{translate:'0 0'}],{duration:420,delay:i*110,easing:'ease-out'}));
      // Points inside: a little star peeks out of each egg.
      await at(3.75);
      slots.forEach((s,i)=>setTimeout(()=>{if(!root.isConnected)return;const [x]=spot.slot(i), peek=document.createElement('span');peek.className='demo-star peek';peek.innerHTML=window.WonderwoodRewards.star;root.append(peek);
        peek.animate([{left:x+'%',top:'40%',transform:'translate(-50%,-50%) scale(.2)',opacity:0},{left:x+'%',top:'22%',transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.45},{left:x+'%',top:'26%',transform:'translate(-50%,-50%) scale(.9)',opacity:1,offset:.75},{left:x+'%',top:'40%',transform:'translate(-50%,-50%) scale(.2)',opacity:0}],{duration:1300,easing:'ease-in-out'}).onfinish=()=>peek.remove();},i*260));
      // "When you open an egg": the hand opens the first one and its 2 stars come out.
      await at(5.6);root.classList.remove('choosing');move(spot.slot(0));
      await at(6.4);await press(spot.slot(0));slots[0].classList.add('cracking');
      await at(6.75);burstOut(0);
      // "…you can choose to keep it": the hand rests on Keep. "…or pass": then on Pass.
      await at(7.4);move(spot.keep);await at(8.05);keepBtn.classList.add('hover');
      await at(8.9);keepBtn.classList.remove('hover');move(spot.pass);await at(9.5);passBtn.classList.add('hover');
      // "If you pass": tap Pass; those stars fade away.
      await at(10.2);passBtn.classList.remove('hover');await press(spot.pass,passBtn);mark(0,'is-gone','Passed');lose();
      // "…you get to see the next egg!": open the second one: 7 stars.
      await at(11.15);ringAt(1);move(spot.slot(1));
      await at(11.9);await press(spot.slot(1));slots[1].classList.add('cracking');
      await at(12.25);burstOut(1);
      // "But if you keep it": tap Keep. "…those are your points": its stars drop into the basket, which hops.
      await at(13.15);move(spot.keep);
      await at(13.85);await press(spot.keep,keepBtn);mark(1,'is-kept','Yours!');root.classList.add('kept');say('keep');
      await at(14.4);collect().then(()=>{if(basket&&root.isConnected)basket.animate([{transform:'none'},{transform:'translateY(-12%) rotate(-5deg)',offset:.4},{transform:'none'}],{duration:500,easing:'ease-out'});});
      // "…and you can't open any more eggs that round": the hand tries the next egg; the last two lock.
      await at(16);move(spot.slot(2));
      await at(16.8);for(const i of [2,3]){mark(i,'is-locked');slots[i].animate([{rotate:'0deg'},{rotate:'-9deg'},{rotate:'9deg'},{rotate:'0deg'}],{duration:380});await wait(260);}
      // "So choose carefully!": both buttons glow.
      await at(18.7);move(spot.off);keepBtn.classList.add('glow');passBtn.classList.add('glow');
      await at(20.3);played();await wait(2600);
    }
    async function loop() {
      for(;;) {
        setup();root.classList.add('show');if(story)await wait(600);
        if(story) {
          await open(0);await collect();place(hand,spot.off);await wait(500);played();await wait(2200);
        } else await choiceScript(!!done);
        root.classList.remove('show');await wait(450);
      }
    }
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setup();finish();root.classList.add('show');played();return;}
    loop().catch(()=>{});
  }
  // Sparkles: a glinting trail behind a flying star, and a little burst where it lands or leaves. Positions are px inside host.
  const SPARK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0Q11.3 8.7 20 10Q11.3 11.3 10 20Q8.7 11.3 0 10Q8.7 8.7 10 0Z"/></svg>';
  function sparkle(host,x,y,{size=14,dx=0,dy=8,dur=480,delay=0}={}) {
    const el=document.createElement('span');el.className='sparkle';el.innerHTML=SPARK;
    Object.assign(el.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'});host.append(el);
    const a=el.animate([{transform:'translate(-50%,-50%) scale(1) rotate(0deg)',opacity:1},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(0) rotate(90deg)`,opacity:0}],{duration:dur,delay,easing:'ease-out',fill:'backwards'});a.onfinish=a.oncancel=()=>el.remove();
  }
  function centre(el,host) {const r=el.getBoundingClientRect(),h=host.getBoundingClientRect();return [r.left+r.width/2-h.left,r.top+r.height/2-h.top];}
  function trail(flyer,host,ms,size=14) {
    const t0=performance.now(), timer=setInterval(()=>{
      if(!flyer.isConnected||performance.now()-t0>ms-60){clearInterval(timer);return;}
      const [x,y]=centre(flyer,host);sparkle(host,x+(Math.random()-.5)*size*.6,y+(Math.random()-.5)*size*.6,{size:size*(.5+Math.random()*.6)});
    },45);
  }
  function burstAt(host,x,y,size=14,count=6) {
    for(let k=0;k<count;k++){const a=k/count*Math.PI*2+Math.random()*.5, r=size*(1.6+Math.random());sparkle(host,x,y,{size:size*(.6+Math.random()*.5),dx:Math.cos(a)*r,dy:Math.sin(a)*r,dur:520});}
  }
  // A glow that puffs out of the opening as each star jumps out.
  function puff(host,x,y,size) {
    const el=document.createElement('span');el.className='egg-puff';Object.assign(el.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'});host.append(el);
    const a=el.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.95},{transform:'translate(-50%,-50%) scale(1.5)',opacity:0}],{duration:420,easing:'ease-out'});a.onfinish=a.oncancel=()=>el.remove();
  }
  // Pip's carrot journey: a meadow path from Pip's start to the Giant Carrot. Stepping stones mark the points along the way
  // (one per point, up to 60; beyond that each stone stands for a few). Pip hops one stone per point; stones he has reached turn gold.
  const ROAD='M120 318C230 372 330 246 450 282S655 356 772 262 880 176 900 172';
  const CARROT=`<circle r="96" cy="-40" fill="url(#jr-glow)"/>
        <ellipse cy="20" rx="62" ry="12" fill="#5f8a5c" opacity=".2"/>
        <g class="carrot-leaves"><path d="M-6-70C-34-122-70-118-64-94-56-76-22-76-6-70Z" fill="#6cc27c" stroke="#4e9e5e" stroke-width="3.5" stroke-linejoin="round"/><path d="M0-72C-6-134 20-154 34-134 42-112 16-86 0-72Z" fill="#82d48f" stroke="#4e9e5e" stroke-width="3.5" stroke-linejoin="round"/><path d="M6-70C36-110 72-102 64-80 58-64 26-64 6-70Z" fill="#6cc27c" stroke="#4e9e5e" stroke-width="3.5" stroke-linejoin="round"/></g>
        <path d="M-38-76Q0-92 38-76Q44-38 14 16Q0 36-14 16Q-44-38-38-76Z" fill="url(#jr-carrot)" stroke="#d0702a" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-24-50h14M8-32h18M-20-10h13M5 4h10" stroke="#d9772f" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M-24-68q9-7 18-7" stroke="#ffe0b8" stroke-width="6" stroke-linecap="round" opacity=".85"/>`;
  const DEFS='<defs><linearGradient id="jr-carrot" x1="0" x2="1"><stop stop-color="#ffbe6a"/><stop offset=".55" stop-color="#ff9433"/><stop offset="1" stop-color="#ec6f1d"/></linearGradient><radialGradient id="jr-glow"><stop stop-color="#fff6c4"/><stop offset="1" stop-color="#fff6c4" stop-opacity="0"/></radialGradient></defs>';
  // intro: the two story screens, with a big Pip, a thought bubble, a tummy rumble and a small scoreboard of the scene's own
  // (a fixed path of 10 stones). The game's path is a long one instead (see trail below): exactly one stone per point.
  function journey(steps, {intro=false,...next}={}) {
    if(!intro)return trail(steps,next);
    const [w,h]=[210,262];
    const nested=pip.replace('<svg class="pip" viewBox="0 0 120 150"',`<svg class="pip" x="${-w/2}" y="${-h*.935}" width="${w}" height="${h}" viewBox="0 0 120 150"`);
    const extras=`<span class="jr-board"><i>${window.WonderwoodRewards.star}</i><b>0</b></span>
      <span class="jr-think"><i></i><i></i><span class="jr-cloud"><svg viewBox="-80 -165 160 210" aria-hidden="true">${CARROT}</svg></span></span>
      <span class="jr-think jr-ask" aria-hidden="true"><i></i><i></i><span class="jr-cloud"><b>?</b></span></span>
      <span class="jr-rumble"><svg viewBox="0 0 48 40" aria-hidden="true"><path d="M4 12q6-8 12 0t12 0t12 0M8 26q6-8 12 0t12 0"/></svg></span>`;
    return `<div class="journey intro" data-steps="${steps}"><svg class="journey-art" viewBox="0 0 1000 400" aria-hidden="true">
      ${DEFS}
      <g fill="#fff" opacity=".9"><ellipse cx="190" cy="70" rx="56" ry="20"/><ellipse cx="230" cy="58" rx="34" ry="22"/><ellipse cx="640" cy="52" rx="48" ry="17"/><ellipse cx="672" cy="42" rx="28" ry="18"/></g>
      <path d="M0 250Q170 196 340 236T660 226T1000 190V400H0Z" fill="#d3ecb9"/>
      <path d="M0 312Q210 272 430 304T1000 270V400H0Z" fill="#bfe3a2"/>
      <g fill="#9fd08a"><ellipse cx="560" cy="200" rx="40" ry="26"/><ellipse cx="530" cy="210" rx="26" ry="18"/><ellipse cx="40" cy="236" rx="34" ry="20"/></g>
      <g><circle cx="300" cy="360" r="6" fill="#f7a9c4"/><circle cx="318" cy="368" r="5" fill="#fff"/><circle cx="610" cy="372" r="6" fill="#c8a8f0"/><circle cx="700" cy="340" r="5" fill="#fff3a8"/><circle cx="180" cy="378" r="5" fill="#fff3a8"/><circle cx="860" cy="330" r="6" fill="#f7a9c4"/></g>
      <path d="${ROAD}" fill="none" stroke="#e6cb93" stroke-width="46" stroke-linecap="round"/>
      <path class="journey-road" d="${ROAD}" fill="none" stroke="#f8e8c2" stroke-width="36" stroke-linecap="round"/>
      <g class="journey-stones"></g>
      <g transform="translate(918 168)"><g class="journey-carrot">${CARROT}</g></g>
      <g class="journey-pip"><g class="journey-hop">${nested}</g></g>
    </svg>${extras}</div>`;
  }
  // The game's path: one stepping stone for every point a session could possibly collect (up to 400; past that, each stone
  // stands for a few), winding through the park to the Giant Carrot at the very end. Only part of it fits on screen, so the
  // view follows Pip like a camera. A carrot sign at the right edge shows the carrot is still further on.
  // Once the second park has been reached, the path goes through its gate right after the points kept in the first park
  // (split): the land up to the gate has the first park's colours and the land beyond it the second's (looks). gate is the
  // gate's drawing (parks.js); pending hides the gate and the second park's land until Pip gets there (.next-park shows them).
  const STONE_GAP=58, TRAIL_X0=150;
  const trailY=i=>292+30*Math.sin(i*.5)+12*Math.sin(i*1.3+1);
  function trail(steps, {split=null, looks=[], gate='', pending=false}={}) {
    // The land runs on well past the carrot, so at the very end the view can settle with the carrot fully in sight.
    const per=Math.max(1,Math.ceil(steps/400)), n=Math.ceil(steps/per), endX=TRAIL_X0+n*STONE_GAP, W=endX+420;
    const pts=Array.from({length:n+1},(_,i)=>[TRAIL_X0+i*STONE_GAP,trailY(i)]);
    // A smooth road through every stone (Catmull-Rom curves).
    const road=pts.map(([x,y],i)=>{
      if(!i)return `M${x-90} ${y+20}C${x-50} ${y+10} ${x-30} ${y} ${x} ${y}`;
      const [x0,y0]=pts[i-2]||pts[i-1], [x1,y1]=pts[i-1], [x3,y3]=pts[i+1]||[x,y];
      return `C${(x1+(x-x0)/6).toFixed(1)} ${(y1+(y-y0)/6).toFixed(1)} ${(x-(x3-x1)/6).toFixed(1)} ${(y-(y3-y1)/6).toFixed(1)} ${x} ${y.toFixed(1)}`;
    }).join('')+`C${endX+30} ${trailY(n)} ${endX+50} ${trailY(n)-10} ${endX+70} ${trailY(n)-14}`;
    const hill=(base,amp,period,phase)=>{let d=`M0 ${base}`;for(let x=0;x<W+period;x+=period/2)d+=`Q${x+period/4} ${base+amp*Math.sin(x/period*6.3+phase)*1.6} ${x+period/2} ${base+amp*Math.sin((x+period/2)/period*6.3+phase)}`;return d+`V400H0Z`;};
    const every=(gap,f)=>Array.from({length:Math.ceil(W/gap)},(_,k)=>f(k*gap+gap*.4,k)).join('');
    const nested=pip.replace('<svg class="pip" viewBox="0 0 120 150"',`<svg class="pip" x="-68" y="-159" width="136" height="170" viewBox="0 0 120 150"`);
    const v=(name,fallback)=>`style="fill:var(--jr-${name},${fallback})"`;
    const land=`<path d="${hill(232,18,700,0)}" ${v('hill-a','#d3ecb9')}/>
      ${every(430,(x,k)=>k%2?`<g ${v('bush','#9fd08a')}><ellipse cx="${x}" cy="${214+(k%3)*6}" rx="40" ry="26"/><ellipse cx="${x-28}" cy="${224+(k%3)*6}" rx="25" ry="17"/></g>`:'')}
      <path d="${hill(316,14,560,2)}" ${v('hill-b','#bfe3a2')}/>`;
    // The second park's gate stands on the path halfway between the last stone of the first park and the next one.
    const at=split==null?null:Math.min(n,split/per+.5), gx=at==null?0:TRAIL_X0+at*STONE_GAP, gy=at==null?0:trailY(Math.floor(at))+(trailY(Math.ceil(at))-trailY(Math.floor(at)))*.5;
    return `<div class="journey trail" data-steps="${steps}" data-per="${per}" data-width="${W}"><svg class="journey-art" viewBox="0 0 1000 400" aria-hidden="true">
      ${DEFS}<g class="journey-world">
      ${every(520,(x,k)=>`<g fill="#fff" opacity=".9"><ellipse cx="${x}" cy="${62+(k%3)*12}" rx="54" ry="19"/><ellipse cx="${x+38}" cy="${50+(k%3)*12}" rx="32" ry="21"/></g>`)}
      ${at==null?land:`<g class="look-${looks[0]}">${land}</g><clipPath id="jr-beyond"><rect x="${gx.toFixed(1)}" y="0" width="${W}" height="400"/></clipPath><g class="journey-beyond look-${looks[1]} ${pending?'pending':''}" clip-path="url(#jr-beyond)">${land}</g>`}
      ${every(97,(x,k)=>`<circle cx="${x}" cy="${352+((k*37)%34)}" r="${4+k%3}" fill="${['#f7a9c4','#fff','#c8a8f0','#fff3a8'][k%4]}"/>`)}
      <path d="${road}" fill="none" stroke="#e6cb93" stroke-width="46" stroke-linecap="round"/>
      <path class="journey-road" d="${road}" fill="none" stroke="#f8e8c2" stroke-width="36" stroke-linecap="round"/>
      <g class="journey-stones">${pts.slice(1).map(([x,y],i)=>`<ellipse class="journey-stone ${(i+1)%5===0?'fifth':''}" cx="${x}" cy="${(y+2).toFixed(1)}" rx="15" ry="8.5"/>`).join('')}</g>
      ${at==null?'':`<g transform="translate(${gx.toFixed(1)} ${(gy+6).toFixed(1)})"><g class="journey-gate ${pending?'pending':''}">${gate}</g></g>`}
      <g transform="translate(${endX+90} ${trailY(n)-20})"><g class="journey-carrot">${CARROT}</g></g>
      <g class="journey-pip"><g class="journey-hop">${nested}</g></g>
    </g></svg><span class="jr-ahead" hidden><svg viewBox="-80 -165 160 210" aria-hidden="true">${CARROT}</svg><b>→</b></span></div>`;
  }
  // Controls for a journey on the page: put Pip at a step, light the stones he has reached, and hop him forward step by step.
  function journeyControls(root) {
    const svg=root.querySelector('svg'), world=root.querySelector('.journey-world'), steps=+root.dataset.steps;
    const group=root.querySelector('.journey-stones'), who=root.querySelector('.journey-pip'), body=root.querySelector('.journey-hop');
    let point, stones;
    if(world) {
      // The long path: stone i is at a known spot, and Pip stands exactly on stone `step` (one point per stone).
      const per=+root.dataset.per, n=Math.ceil(steps/per);
      point=step=>{const f=Math.max(0,Math.min(n,step/per)), i=Math.floor(f), t=f-i, a=Math.min(i,n), b=Math.min(i+1,n);
        const xa=TRAIL_X0+a*STONE_GAP, xb=TRAIL_X0+b*STONE_GAP;return {x:xa+(xb-xa)*t, y:trailY(a)+(trailY(b)-trailY(a))*t};};
      stones=[...group.children];
    } else {
      const road=root.querySelector('.journey-road'), length=road.getTotalLength(), stonesAt=Math.min(steps,60);
      point=step=>road.getPointAtLength(Math.min(1,step/steps)*length);
      const [rx,ry]=stonesAt>30?[7,4.5]:stonesAt>12?[10,6]:[15,8.5];
      group.innerHTML=Array.from({length:stonesAt},(_,i)=>{const p=road.getPointAtLength((i+1)/stonesAt*length);return `<ellipse class="journey-stone" cx="${p.x.toFixed(1)}" cy="${(p.y+2).toFixed(1)}" rx="${rx}" ry="${ry}"/>`;}).join('');
      stones=[...group.children];
    }
    const per=world?+root.dataset.per:steps/stones.length, W=+root.dataset.width||1000, ahead=root.querySelector('.jr-ahead');
    // The camera: Pip sits about a third of the way in, and the view never runs past either end of the path.
    let cam=0;
    function look(x,snap=true){
      if(!world)return;
      const target=Math.max(0,Math.min(W-1000,x-330));
      cam=snap?target:cam+(target-cam)*.2;
      world.setAttribute('transform',`translate(${(-cam).toFixed(1)} 0)`);
      if(ahead)ahead.hidden=W-330-cam<980;
    }
    // The camera glides to where it should be for Pip's current spot (used once he stops at the carrot).
    function settle(dur=700) {
      if(!world)return Promise.resolve();
      const from=cam, to=Math.max(0,Math.min(W-1000,point(at).x-330)), t0=performance.now(), ms=window.WonderwoodPace.ms(dur);
      return new Promise(done=>{(function frame(now){
        if(!root.isConnected){done();return;}
        const t=Math.min(1,(now-t0)/ms), e=t<.5?2*t*t:1-2*(1-t)*(1-t);
        cam=from+(to-from)*e;world.setAttribute('transform',`translate(${(-cam).toFixed(1)} 0)`);if(ahead)ahead.hidden=W-330-cam<980;
        if(t<1)requestAnimationFrame(frame);else done();
      })(t0);});
    }
    let at=0, lit=0;
    function light(step){lit=step;stones.forEach((st,i)=>st.classList.toggle('lit',(i+1)*per<=step+1e-9));}
    function set(step){at=step;const p=point(step);who.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);light(step);look(p.x);}
    // One hop to the next step: an arc along the road, a squash on landing, and the new stone lights up. The camera only moves
    // if Pip would otherwise hop off the right of the screen (stars flying to stones aim where the stones are at launch).
    // to: hop somewhere else (a longer hop arcs higher); lit: false leaves the stones he passes unlit (they aren't points);
    // follow: the camera keeps up with him all the way (for long leaps).
    function hop({to=at+1,lit:lights=true,dur=430,follow=false}={}) {
      const from=at, a=point(from), b=point(to), t0=performance.now(), ms=window.WonderwoodPace.ms(dur), high=46*Math.min(2.4,Math.max(1,Math.sqrt(Math.abs(to-from)/per)));
      return new Promise(done=>{(function frame(now){
        if(!root.isConnected){done();return;}
        const t=Math.min(1,(now-t0)/ms), p=point(from+(to-from)*t), lift=Math.sin(Math.PI*t)*high;
        who.setAttribute('transform',`translate(${p.x.toFixed(1)} ${(p.y-lift).toFixed(1)})`);
        body.setAttribute('transform',t<1?`rotate(${(b.x>=a.x?1:-1)*Math.sin(Math.PI*t)*8})`:'');
        if(world&&(follow||p.x-cam>930))look(p.x,false);
        if(t<1){requestAnimationFrame(frame);return;}
        const ahead=lit;at=to;who.setAttribute('transform',`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`);if(lights)light(Math.max(to,ahead));body.animate([{transform:'scale(1.15,.82)'},{transform:'scale(.95,1.06)'},{transform:'none'}],{duration:260,easing:'ease-out'});
        const [x,y]=px(to);burstAt(root,x,y,12,5);done();
      })(t0);});
    }
    // Where a step's stone is: on the page (viewport px) for things flying from outside, and inside the scene (px) for things in it.
    function screen(step){const p=point(step), m=(world||svg).getScreenCTM();return {x:p.x*m.a+p.y*m.c+m.e,y:p.x*m.b+p.y*m.d+m.f};}
    function px(step){const s=screen(step), r=root.getBoundingClientRect();return [s.x-r.left,s.y-r.top];}
    return {set,hop,settle,light,screen,px,get at(){return at;},steps,who,body,stones};
  }

  // The two story screens. Each follows Pip's recording (clock: seconds into the line while it plays, else time since start),
  // then replays silently after a pause so children can watch again. ready() runs once, after the first play-through.
  const still=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function until(root,done){return new Promise((ok,stop)=>{(function f(){if(!root.isConnected){stop();return;}if(done()){ok();return;}requestAnimationFrame(f);})();});}
  const pause=(root,ms)=>{const t0=performance.now();return until(root,()=>performance.now()-t0>=ms);};
  function clockFor(voice){const t0=performance.now();return ()=>{const v=voice?.();return v!=null&&v!==Infinity&&v>0?v:(performance.now()-t0)/1000;};}
  const local=(root,el)=>{const r=el.getBoundingClientRect(),h=root.getBoundingClientRect();return [r.left+r.width/2-h.left,r.top+r.height/2-h.top];};
  // A star flying inside the scene between two points (px), along an arc.
  function flyStar(root,[x0,y0],[x1,y1],{dur=560,lift=70,size}={}) {
    const star=document.createElement('span');star.className='jr-star';star.innerHTML=window.WonderwoodRewards.star;root.append(star);
    if(size)star.style.width=size+'px';
    trail(star,root,dur-60,root.clientWidth*.014);
    const a=star.animate([{left:x0+'px',top:y0+'px',transform:'translate(-50%,-50%) scale(.7)'},{left:(x0+x1)/2+'px',top:Math.min(y0,y1)-lift+'px',transform:'translate(-50%,-50%) scale(1.25)',offset:.45},{left:x1+'px',top:y1+'px',transform:'translate(-50%,-50%) scale(.85)'}],{duration:dur,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'});
    return new Promise(ok=>{a.onfinish=a.oncancel=()=>{star.remove();ok();};});
  }
  // Screen 1: "Hi, I'm Pip. I'm very hungry and I need your help to get to my carrot! Can you help me get there?"
  // Pip waves; his tummy rumbles and he dreams of the carrot; a shooting star runs along the path to the carrot; Pip hops hopefully.
  async function introHello(root,{voice,sfx=()=>{},ready=()=>{}}={}) {
    const trip=journeyControls(root), face=trip.who.querySelector('.pip'), think=root.querySelector('.jr-think'), ask=root.querySelector('.jr-ask'), rumble=root.querySelector('.jr-rumble'), carrot=root.querySelector('.journey-carrot');
    trip.set(0);
    if(still()){think.classList.add('shown');ready();return;}
    let first=true;
    try { for(;;) {
      const clock=clockFor(first?voice:null), at=t=>until(root,()=>clock()>=t), say=first?sfx:()=>{};
      ask.classList.remove('shown');
      face.classList.add('pip-wave');trip.body.animate([{transform:'none'},{transform:'translateY(-14px)'},{transform:'none'}],{duration:420,easing:'ease-out'});
      await at(1.6);face.classList.remove('pip-wave');
      // "I'm very hungry": a rumbling tummy, and the carrot he is dreaming of.
      await at(1.8);rumble.classList.add('shown');think.classList.add('shown');
      trip.body.animate([{transform:'none'},{transform:'translateX(-5px) rotate(-3deg)'},{transform:'translateX(5px) rotate(3deg)'},{transform:'none'}],{duration:260,iterations:4});
      await at(3.3);rumble.classList.remove('shown');
      // "...to get to my carrot!": a shooting star runs along the path from Pip to the carrot, lighting the way.
      await at(3.5);
      const comet=document.createElement('span');comet.className='jr-star comet';comet.innerHTML=window.WonderwoodRewards.star;root.append(comet);
      trail(comet,root,1700,root.clientWidth*.016);
      const t0=performance.now(), len=1700;
      await until(root,()=>{const t=Math.min(1,(performance.now()-t0)/len), e=t<.5?2*t*t:1-2*(1-t)*(1-t), step=e*trip.steps, [x,y]=trip.px(step);
        comet.style.left=x+'px';comet.style.top=y-root.clientHeight*.06+'px';trip.light(Math.floor(step));return t>=1;});
      comet.remove();const [cx,cy]=local(root,carrot);burstAt(root,cx,cy,root.clientWidth*.02,10);say('reveal');
      carrot.animate([{transform:'scale(1)'},{transform:'scale(1.18,.9)'},{transform:'scale(.95,1.08)'},{transform:'scale(1)'}],{duration:600,easing:'ease-out'});
      await at(5.9);think.classList.remove('shown');trip.light(0);
      // "Can you help me get there?": a little "?" speech bubble pops up beside Pip, and he gives two hopeful little hops.
      await at(6.2);ask.classList.add('shown');
      for(let k=0;k<2;k++)await new Promise(ok=>trip.body.animate([{transform:'none'},{transform:'translateY(-22px)'},{transform:'scale(1.08,.92)'},{transform:'none'}],{duration:420,easing:'ease-out'}).onfinish=ok);
      await at(7.5);
      if(first){ready();first=false;}
      await pause(root,3500);
    } } catch {}
  }
  // Screen 2: "To help me get there, we need to collect as many points as possible from the Easter eggs.
  // I can use those points to get to my carrot!" Two eggs crack open, their stars fly into the scoreboard,
  // then each point flies from the scoreboard onto the path and Pip hops one stone per point.
  async function introPoints(root,{voice,sfx=()=>{},ready=()=>{},style='egg'}={}) {
    const trip=journeyControls(root), board=root.querySelector('.jr-board'), count=board.querySelector('b'), icon=window.WonderwoodSequence.icon;
    const W=()=>root.clientWidth, H=()=>root.clientHeight;
    trip.set(0);
    const eggs=[{at:.35,x:.40,y:.40,n:2},{at:2.45,x:.6,y:.36,n:3}], total=eggs.reduce((a,e)=>a+e.n,0);
    if(still()){count.textContent=total;trip.set(total);ready();return;}
    let first=true;
    try { for(;;) {
      const clock=clockFor(first?voice:null), at=t=>until(root,()=>clock()>=t), say=first?sfx:()=>{};
      count.textContent='0';trip.set(0);root.querySelectorAll('.jr-egg').forEach(e=>e.remove());
      let score=0;
      for(const egg of eggs) {
        await at(egg.at);
        const el=document.createElement('span');el.className='jr-egg';el.innerHTML=`<span class="shut">${icon(style,false)}</span><span class="open">${icon(style,true)}</span>`;
        el.style.left=egg.x*100+'%';el.style.top=egg.y*100+'%';root.append(el);
        el.animate([{transform:'translate(-50%,-180%) scale(.6)',opacity:0},{transform:'translate(-50%,-50%) scale(1.1,.9)',opacity:1,offset:.7},{transform:'translate(-50%,-50%)'}],{duration:500,easing:'ease-in'});
        await at(egg.at+.6);el.animate([{rotate:'0deg'},{rotate:'-14deg'},{rotate:'14deg'},{rotate:'-8deg'},{rotate:'0deg'}],{duration:380});
        await at(egg.at+1);el.classList.add('opened');const [ex,ey]=[egg.x*W(),egg.y*H()];puff(root,ex,ey-H()*.05,W()*.12);say('reveal');
        // Its stars jump out, hang for a moment, then fly into the scoreboard one by one.
        const spots=Array.from({length:egg.n},(_,k)=>[ex+(k-(egg.n-1)/2)*W()*.045,ey-H()*.25]);
        const out=spots.map((spot,k)=>{const s=document.createElement('span');s.className='jr-star';s.innerHTML=window.WonderwoodRewards.star;root.append(s);
          s.animate([{left:ex+'px',top:ey+'px',transform:'translate(-50%,-50%) scale(.2) rotate(-200deg)'},{left:spot[0]+'px',top:spot[1]-H()*.06+'px',transform:'translate(-50%,-50%) scale(1.2)',offset:.6},{left:spot[0]+'px',top:spot[1]+'px',transform:'translate(-50%,-50%)'}],{duration:520,delay:k*110,easing:'cubic-bezier(.3,0,.5,1)',fill:'both'});return s;});
        await at(egg.at+1.6);
        for(const [k,s] of out.entries()) {
          await pause(root,k?190:0);s.remove();
          flyStar(root,spots[k],local(root,board.querySelector('i')),{dur:520,lift:40}).then(()=>{if(!root.isConnected)return;score++;count.textContent=score;say('coin',score);board.animate([{transform:'translateX(-50%) scale(1.2)'},{transform:'translateX(-50%) scale(1)'}],{duration:220});});
        }
        await at(egg.at+1.9);el.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'});
      }
      // "I can use those points to get to my carrot!": each point flies from the scoreboard onto the next stone, and Pip hops on.
      await at(5.4);
      const landed=Array.from({length:total},(_,i)=>pause(root,i*430).then(()=>flyStar(root,local(root,board.querySelector('i')),trip.px(i+1),{dur:520,lift:60})).then(()=>{if(root.isConnected){trip.light(Math.max(trip.at,i+1));say('coin',i+1);}}));
      for(let k=0;k<total;k++){await landed[k];await trip.hop();}
      trip.who.querySelector('.pip').classList.add('pip-wave');
      await at(8.2);
      if(first){ready();first=false;}
      await pause(root,3200);
      trip.who.querySelector('.pip').classList.remove('pip-wave');
      const fade=trip.who.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});await pause(root,320);trip.set(0);fade.cancel();trip.who.animate([{opacity:0},{opacity:1}],{duration:300});
    } } catch {}
  }
  return {pip,hand,egg,chest,demo,choiceFace,play,sparkle,trail,burstAt,puff,centre,journey,journeyControls,introHello,introPoints};
})();
