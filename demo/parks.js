/* The places children play in. Before the game everything happens in the Practice Garden (lilac play mat, stitched border,
   plush toy eggs, no scoreboard). The game is played in two parks, one after the other: Sunny Meadow (golden eggs) and
   Blossom Grove (rose eggs). Two big moments mark the changes: the gate into the first park (practice is over, the real
   game starts and the scoreboard arrives) and the trip to the second park. Colours for each place are CSS custom
   properties (see parks.css), so every egg, chest and gate on the page follows the place it is in. */
window.WonderwoodParks = (() => {
  const NAMES = {practice:'Practice Garden', meadow:'Sunny Meadow', blossom:'Blossom Grove'};
  const wait = ms => new Promise(ok => setTimeout(ok, ms));
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The whole background of each park (scenery.js). The Practice Garden is just its lilac play mat (parks.css), with nothing on it.
  const S = window.WonderwoodScenery;
  function scenery() {
    S.install();
    return `<div class="scenery" aria-hidden="true">${S.park('meadow')}${S.park('blossom')}</div>`;
  }

  // Small pictures for the badge at the top: a plush toy egg for practice, and each park's own tree.
  const EMBLEMS = {
    meadow:'<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="30" cy="10" r="6.5" fill="#ffd45e"/><rect x="17.5" y="21" width="5" height="14" rx="2.5" fill="#a7774f"/><circle cx="20" cy="18" r="11" fill="#7cc46e"/><circle cx="12.5" cy="22" r="6" fill="#7cc46e"/><circle cx="27.5" cy="22" r="6" fill="#7cc46e"/><circle cx="16" cy="14" r="4" fill="#a8de98"/></svg>',
    blossom:'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 36V20M20 26l7-6M20 28l-7-6" stroke="#a76a5c" stroke-width="3.5" stroke-linecap="round"/><circle cx="20" cy="15" r="10" fill="#f59ab5"/><circle cx="11" cy="20" r="6.5" fill="#f59ab5"/><circle cx="29" cy="20" r="6.5" fill="#f59ab5"/><circle cx="16" cy="11" r="4" fill="#ffd0de"/><circle cx="24" cy="18" r="1.8" fill="#fff"/><circle cx="13" cy="19" r="1.5" fill="#fff"/></svg>'
  };
  // An Easter basket: woven body, braided rim, paper grass and a ribbon bow on the handle. Drawn in two layers (back: handle,
  // bow, the inside and the grass behind; front: the body, the rim and the grass in front), so stars can sit inside it.
  const STAR = 'M0-10 2.9-3.1 10.5-3.1 4.3 1.6 6.6 9 0 4.6-6.6 9-4.3 1.6-10.5-3.1-2.9-3.1Z';
  const starAt = (x, y, r, rot) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${r})" d="${STAR}" fill="#ffd34d" stroke="#d99a1e" stroke-width="1.6" stroke-linejoin="round"/>`;
  const grass = (y, fill, phase) => `<path d="M16 ${y+6}${Array.from({length: 11}, (_, i) => `l${4}-${9 + ((i+phase)%3)*3} ${4} ${9 + ((i+phase)%3)*3}`).join('')}V${y+12}H16Z" fill="${fill}"/>`;
  const basketBack = `<path d="M20 50C20 8 100 8 100 50" fill="none" stroke="#a8692f" stroke-width="8" stroke-linecap="round"/><path d="M20 50C20 8 100 8 100 50" fill="none" stroke="#e1aa66" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 6"/>
    <g class="eb-bow"><path d="M60 15C48 2 36 10 46 20Z" fill="#f49ac1" stroke="#d9739f" stroke-width="2" stroke-linejoin="round"/><path d="M60 15C72 2 84 10 74 20Z" fill="#f49ac1" stroke="#d9739f" stroke-width="2" stroke-linejoin="round"/><path d="M57 18l-6 13M63 18l6 13" stroke="#f49ac1" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="16" r="4.5" fill="#ffc1da" stroke="#d9739f" stroke-width="2"/></g>
    <ellipse cx="60" cy="52" rx="45" ry="9" fill="#7a4a22"/>${grass(40, '#7cc46e', 0)}`;
  const basketFront = `${grass(46, '#9ad98a', 1)}<path d="M13 52h94l-9 40q-2 9-11 9H33q-9 0-11-9Z" fill="#d79a52"/>
    <path d="M15 62h90M17 72h86M19 82h82M21 92h78" stroke="#a8692f" stroke-width="2.4" opacity=".55"/>${[28,40,52,64,76,88].map((x,i) => `<path d="M${x} 54l${i<3?1:-1} 46" stroke="#b97b3c" stroke-width="2" opacity=".5"/>`).join('')}
    <path d="M17 70h86l-1.2 6H18.2Z" fill="#a9c8f5"/><circle cx="34" cy="73" r="1.6" fill="#fff"/><circle cx="60" cy="73" r="1.6" fill="#fff"/><circle cx="86" cy="73" r="1.6" fill="#fff"/>
    <rect x="9" y="45" width="102" height="12" rx="6" fill="#e9b672" stroke="#a8692f" stroke-width="2.4"/><path d="M15 49c6 4 9-4 15 0s9-4 15 0 9-4 15 0 9-4 15 0 9-4 15 0 9-4 15 0" fill="none" stroke="#fbe0b4" stroke-width="2" opacity=".85"/>`;
  // Where the n-th star sits inside the basket (rows from the back, each row a little lower).
  // Each new row heaps a little higher than the one before, so every star stays in view above the rim.
  const nest = k => { const row = Math.floor(k/5)%3, col = k%5; return [29 + col*15.5 + (row%2)*7, 41 - row*8]; };
  function basket(filled) {
    return `<svg viewBox="0 0 120 106" aria-hidden="true">${basketBack}${filled ? [0,1,2,3,4].map(k => { const [x, y] = nest(k); return starAt(x, y - 2, .95, (k%2 ? 12 : -10)); }).join('') : ''}${basketFront}</svg>`;
  }
  // The round's basket beside the eggs (and the practice's): the same basket, big, with a layer for stars to land in between
  // its back and its front, and a coin that counts them.
  function easterBasket() {
    return `<span class="easter-basket" aria-hidden="true"><svg class="eb-art" viewBox="0 0 120 106">${basketBack}<g class="eb-stars"></g>${basketFront}</svg><span class="eb-count">0</span></span>`;
  }
  // One more star in the basket: it drops into its place, and the basket dips and settles.
  function nestStar(el, k) {
    const g = el.querySelector('.eb-stars'), [x, y] = nest(k);
    g.insertAdjacentHTML('beforeend', `<g class="eb-star" style="--k:${k}">${starAt(x, y, 1.3, (k%2 ? 14 : -12))}</g>`);
    if (reduced()) return;
    g.lastElementChild.animate([{transform: 'translateY(-26px)', opacity: 0}, {transform: 'translateY(3px)', opacity: 1, offset: .7}, {transform: 'none', opacity: 1}], {duration: 300, easing: 'ease-out'});
    el.querySelector('.eb-art').animate([{transform: 'none'}, {transform: 'translateY(4%) scale(1.04,.94)'}, {transform: 'translateY(-1%) scale(.99,1.02)'}, {transform: 'none'}], {duration: 360, easing: 'ease-out'});
  }
  // A basket holding n stars at once (the coin says n; past 15 the heap shows 15).
  function fillNest(el, n) {
    el.querySelector('.eb-stars').innerHTML = Array.from({length: Math.min(n, 15)}, (_, k) => { const [x, y] = nest(k); return `<g class="eb-star" style="--k:${k}">${starAt(x, y, 1.3, (k%2 ? 14 : -12))}</g>`; }).join('');
    el.querySelector('.eb-count').textContent = n;
  }
  // Rounds are baskets: one per round in this park. Filled for rounds played, glowing for this one, faint for rounds to come.
  const basketRow = (rounds, round, done) => Array.from({length: rounds}, (_, i) => {
    const full = i<round || (i===round && done), now = i===round && !done, fresh = i===round && done;
    return `<i class="mb-basket ${full?'is-done':now?'is-now':'is-later'} ${fresh?'is-fresh':''}">${basket(full)}</i>`;
  }).join('');
  // The badge at the top. Before the game: "Practice" with a toy egg. In a park: the park's tree, then one basket per round in that
  // park. (Eggs are the row below; rounds are baskets.)
  function badge(look, {round=0, rounds=0, done=false, park=1, style='egg'}={}) {
    const icon = window.WonderwoodSequence.icon;
    if(look==='practice') return `<span class="mode-badge is-practice" title="Practice: nothing here counts"><i class="mb-icon">${icon(style,false)}</i><b>Practice</b></span>`;
    return `<span class="mode-badge is-park look-${look} ${rounds>8?'many':''}" title="Park ${park} · ${NAMES[look]} · Round ${round+1} of ${rounds}"><span class="sr-only">Round ${round+1} of ${rounds} · Park ${park}</span><i class="mb-icon">${EMBLEMS[look]}</i><span class="mb-baskets" aria-hidden="true">${basketRow(rounds, round, done)}</span></span>`;
  }
  // The start of a round: the park's baskets, big, in the middle of a softly dimmed screen. The same gold "you are here" arrow
  // as under the eggs hops from the basket just filled to this round's empty one, which jumps up and sparkles; then the card
  // flies up into the badge at the top.
  function roundCard(look, rounds, round) {
    return `<div class="round-dim" aria-hidden="true"></div><div class="round-card look-${look}" aria-hidden="true"><i class="rc-emblem">${EMBLEMS[look]}</i><span class="rc-baskets">${basketRow(rounds, round, false)}<span class="rc-arrow">${window.WonderwoodSequence.ARROW}</span></span></div>`;
  }
  async function playRoundCard(card, dim, badgeEl, sfx) {
    const art = window.WonderwoodArt, row = card.querySelector('.rc-baskets'), baskets = [...row.querySelectorAll('.mb-basket')], now = row.querySelector('.is-now'), arrow = card.querySelector('.rc-arrow');
    const k = baskets.indexOf(now), spot = b => b.offsetLeft + b.offsetWidth/2;
    dim.animate([{opacity: 0}, {opacity: 1}], {duration: 400, fill: 'forwards'});
    card.animate([{opacity: 0, transform: 'translate(-50%,-50%) translateY(30px) scale(.7)'}, {opacity: 1, transform: 'translate(-50%,-50%) scale(1.04)', offset: .65}, {opacity: 1, transform: 'translate(-50%,-50%) scale(1)'}], {duration: 560, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'both'});
    baskets.forEach((b, i) => b.animate([{opacity: 0, transform: 'translateY(16px) scale(.6)'}, {opacity: getComputedStyle(b).opacity, transform: 'none'}], {duration: 380, delay: 160 + i*70, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards'}));
    // The arrow starts under the basket just filled (or drops in over the first one).
    arrow.style.left = spot(baskets[Math.max(0, k-1)]) + 'px';
    await wait(620); if(!card.isConnected) return;
    if(k > 0) { baskets[k-1].animate([{transform: 'none'}, {transform: 'rotate(-8deg) scale(1.08)'}, {transform: 'rotate(6deg)'}, {transform: 'none'}], {duration: 420}); sfx('coin', 3); }
    else arrow.animate([{opacity: 0, transform: 'translate(-50%,-30px)'}, {opacity: 1, transform: 'translate(-50%,0)'}], {duration: 380, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards'});
    await wait(k > 0 ? 420 : 380); if(!card.isConnected) return;
    arrow.classList.add('hopping'); arrow.style.left = spot(now) + 'px'; sfx('start');
    await wait(480); if(!card.isConnected) return;
    arrow.classList.remove('hopping'); now.classList.add('call');
    const [x, y] = art.centre(now, card);
    for(let j=0; j<10; j++){ const a = j/10*Math.PI*2; art.sparkle(card, x, y, {size:12+Math.random()*8, dx:Math.cos(a)*62, dy:Math.sin(a)*52, dur:640, delay:40}); }
    await wait(1100); if(!card.isConnected) return;
    const c = card.getBoundingClientRect(), b = badgeEl?.getBoundingClientRect();
    const dx = b ? b.left + b.width/2 - (c.left + c.width/2) : 0, dy = b ? b.top + b.height/2 - (c.top + c.height/2) : -200;
    dim.animate([{opacity: 1}, {opacity: 0}], {duration: 500, fill: 'forwards'});
    await card.animate([{opacity: 1, transform: 'translate(-50%,-50%) scale(1)'}, {opacity: 1, transform: `translate(calc(-50% + ${dx*.6}px), calc(-50% + ${dy*.6}px)) scale(.5)`, offset: .7}, {opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.22)`}], {duration: 560, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards'}).finished.catch(()=>{});
    card.remove(); dim.remove();
    badgeEl?.animate([{transform: 'scale(1)'}, {transform: 'scale(1.12)'}, {transform: 'scale(1)'}], {duration: 320, easing: 'ease-out'});
    badgeEl?.querySelector('.is-now')?.animate([{transform: 'translateY(-8px) scale(1.3)'}, {transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.2,1.6,.4,1)'});
  }
  // A park opening: a few of its own petals (blossom) or leaves and little flowers (meadow) drift slowly down over the game.
  function drift(host, look, {count = 16} = {}) {
    if(reduced()) return;
    const piece = (k) => look === 'blossom'
      ? `<svg viewBox="0 0 20 16"><path d="M10 15C3 12 1 6 4 2c2 2 4 2 6 0 2 2 4 2 6 0 3 4 1 10-6 13Z" fill="${k%3 ? '#f7a6bf' : '#ffd0de'}"/></svg>`
      : k%3 ? `<svg viewBox="0 0 20 16"><path d="M2 14C2 6 8 1 18 2 18 10 12 15 2 14Z" fill="${k%2 ? '#8fd07e' : '#b5e5a5'}"/><path d="M3 13 15 4" stroke="#6fbb62" stroke-width="1.2"/></svg>`
      : `<svg viewBox="0 0 20 20"><g fill="#fff"><circle cx="6" cy="10" r="4"/><circle cx="14" cy="10" r="4"/><circle cx="10" cy="6" r="4"/><circle cx="10" cy="14" r="4"/></g><circle cx="10" cy="10" r="3" fill="#ffd45e"/></svg>`;
    const w = host.clientWidth, h = host.clientHeight;
    for(let k=0; k<count; k++) {
      const el = document.createElement('span'); el.className = 'park-drift'; el.innerHTML = piece(k); el.setAttribute('aria-hidden','true');
      const size = 14 + Math.random()*12, x = Math.random()*w, sway = 40 + Math.random()*60, dur = 3400 + Math.random()*2200;
      Object.assign(el.style, {left: x + 'px', top: '-30px', width: size + 'px', height: size + 'px'});
      host.append(el);
      el.animate([{transform: 'translate(0,0) rotate(0deg)', opacity: 0}, {opacity: 1, offset: .1}, {transform: `translate(${sway}px,${h*.5}px) rotate(${180 + Math.random()*180}deg)`, offset: .5}, {transform: `translate(${-sway*.4}px,${h + 40}px) rotate(${360 + Math.random()*200}deg)`, opacity: .2}],
        {duration: dur, delay: k*140 + Math.random()*300, easing: 'linear', fill: 'both'}).onfinish = () => el.remove();
    }
  }
  // A park gate: carved stone pillars with ball finials, an arch wound with leaves and flowers, the park's sign hanging from it,
  // and two painted plank doors held shut by a gold padlock. Through the arch you see the park itself: sky, hills, little trees
  // and the path in. When it opens, the padlock springs and drops, the doors creak open, birds sing, and one of the park's eggs
  // is waiting on the path.
  const v = (name, prop='fill') => `style="${prop}:var(--gate-${name})"`;
  const ARCH = t => { const u = 1-t; return [u*u*u*51 + 3*u*u*t*51 + 3*u*t*t*289 + t*t*t*289, u*u*u*104 + 3*u*u*t*18 + 3*u*t*t*18 + t*t*t*104]; };
  const garland = Array.from({length: 17}, (_, i) => {
    const t = .04 + .92*i/16, [x, y] = ARCH(t), [x2, y2] = ARCH(Math.min(1, t+.01)), a = Math.atan2(y2-y, x2-x)*180/Math.PI;
    return `<g transform="translate(${x.toFixed(1)} ${(y-6).toFixed(1)}) rotate(${a.toFixed(0)})"><ellipse cx="-6" cy="-7" rx="10" ry="5.5" transform="rotate(-30)" ${v(i%2?'leaf-dark':'leaf')}/><ellipse cx="6" cy="6" rx="10" ry="5.5" transform="rotate(30)" ${v(i%2?'leaf':'leaf-dark')}/></g>`;
  }).join('');
  const blooms = [.1,.26,.42,.58,.74,.9].map((t, i) => { const [x, y] = ARCH(t); return `<g transform="translate(${x.toFixed(1)} ${(y-8).toFixed(1)}) scale(${i%2?.8:1})" ${v('flower')}><circle r="5" cx="-5"/><circle r="5" cx="5"/><circle r="5" cy="-5"/><circle r="5" cy="5"/><circle r="3.6" fill="#ffd45e"/></g>`; }).join('');
  const bricks = x => Array.from({length: 7}, (_, k) => `<path d="M${x+2} ${126+k*25}h54" stroke="#00000018" stroke-width="1.5"/><path d="M${x+(k%2?20:38)} ${126+k*25}v-25" stroke="#00000014" stroke-width="1.5"/>`).join('');
  const pillar = (x, look) => `<rect x="${x}" y="98" width="58" height="208" rx="5" fill="url(#pg-stone-${look})"/>${bricks(x)}<rect x="${x}" y="98" width="58" height="208" rx="5" fill="none" stroke="#00000022" stroke-width="2"/>
    <rect x="${x-7}" y="86" width="72" height="18" rx="5" ${v('stone-dark')}/><rect x="${x-7}" y="86" width="72" height="6" rx="3" fill="#ffffff55"/>
    <circle cx="${x+29}" cy="72" r="13" fill="url(#pg-ball-${look})"/><rect x="${x+21}" y="80" width="16" height="7" rx="2" ${v('stone-dark')}/>
    <rect x="${x-7}" y="298" width="72" height="16" rx="5" ${v('stone-dark')}/>
    <path d="M${x+4} 250q8-14 16 0t16 0" fill="none" ${v('leaf-dark','stroke')} stroke-width="5" stroke-linecap="round"/><ellipse cx="${x+10}" cy="246" rx="6" ry="3.5" ${v('leaf')}/>`;
  const door = (side, look) => {
    const left = side==='left', shape = left ? 'M0 260V80A90 80 0 0 1 90 0V260Z' : 'M90 260V80A90 80 0 0 0 0 0V260Z';
    const planks = [18,36,54,72].map(x => `<path d="M${x} 0V260" stroke="#00000026" stroke-width="2"/>`).join('');
    const strap = y => `<rect x="${left?4:0}" y="${y}" width="86" height="11" rx="3" ${v('metal')}/>${[14,40,66].map(x=>`<circle cx="${left?x+4:x+6}" cy="${y+5.5}" r="2.4" fill="#f3d27a"/>`).join('')}`;
    return `<svg viewBox="0 0 90 260" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="pg-door-${side}"><path d="${shape}"/></clipPath></defs><g clip-path="url(#pg-door-${side})"><rect width="90" height="260" fill="url(#pg-wood-${look})"/>${planks}${strap(96)}${strap(206)}<rect x="${left?0:84}" width="6" height="260" fill="#ffffff33"/></g><path d="${shape}" fill="none" ${v('metal','stroke')} stroke-width="4"/><circle cx="${left?78:12}" cy="160" r="8" fill="none" stroke="#e8b84a" stroke-width="4"/><circle cx="${left?78:12}" cy="151" r="3.5" fill="#c99a32"/></svg>`;
  };
  const PADLOCK = '<svg viewBox="0 0 40 50" aria-hidden="true"><path class="pl-shackle" d="M10 22V14a10 10 0 0 1 20 0v8" fill="none" stroke="#b9862a" stroke-width="6" stroke-linecap="round"/><rect x="3" y="20" width="34" height="27" rx="7" fill="url(#ww-gold)" stroke="#b9862a" stroke-width="2.5"/><circle cx="20" cy="31" r="4" fill="#7a5318"/><path d="M20 33v7" stroke="#7a5318" stroke-width="3.5" stroke-linecap="round"/><path d="M8 25h24" stroke="#fff6c9" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>';
  function gate(look, {open=false, cls='', style='egg'}={}) {
    const icon = window.WonderwoodSequence.icon;
    return `<div class="park-gate look-${look} ${open?'open':''} ${cls}" data-look="${look}" aria-hidden="true">
      <svg class="pg-back" viewBox="0 0 340 330"><defs>
        <linearGradient id="pg-stone-${look}" x1="0" x2="1"><stop style="stop-color:var(--gate-stone-light)"/><stop offset=".45" style="stop-color:var(--gate-stone)"/><stop offset="1" style="stop-color:var(--gate-stone-dark)"/></linearGradient>
        <radialGradient id="pg-ball-${look}" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".35" style="stop-color:var(--gate-stone)"/><stop offset="1" style="stop-color:var(--gate-stone-dark)"/></radialGradient>
        <linearGradient id="pg-wood-${look}" x1="0" x2="1"><stop style="stop-color:var(--gate-door)"/><stop offset=".55" style="stop-color:var(--gate-door)"/><stop offset="1" style="stop-color:var(--gate-door-dark)"/></linearGradient>
        <linearGradient id="pg-inside-${look}" x2="0" y2="1"><stop style="stop-color:var(--gate-sky)"/><stop offset="1" style="stop-color:var(--gate-inside)"/></linearGradient><clipPath id="pg-view-${look}"><path d="M80 300V120A90 80 0 0 1 260 120V300Z"/></clipPath></defs><ellipse cx="170" cy="312" rx="168" ry="14" fill="#2c4a2f" opacity=".14"/>
        <g clip-path="url(#pg-view-${look})"><path d="M80 300V120A90 80 0 0 1 260 120V300Z" fill="url(#pg-inside-${look})"/>
          <g fill="#fff" opacity=".9"><circle cx="128" cy="96" r="11"/><circle cx="142" cy="90" r="14"/><circle cx="156" cy="97" r="10"/><rect x="118" y="96" width="46" height="10" rx="5"/></g>
          <path d="M70 236Q120 214 170 226T270 218V300H70Z" ${v('hill')}/>${[[98,224,13],[118,218,10],[236,216,14],[218,222,9]].map(([x, y, r]) => `<rect x="${x-1.5}" y="${y}" width="3" height="${r*.9}" fill="#8a6440"/><circle cx="${x}" cy="${y}" r="${r}" ${v('leaf')}/>`).join('')}
          <path d="M70 262Q140 244 200 258T270 252V300H70Z" ${v('hill-dark')}/>
          <path d="M162 226C160 246 146 268 138 300H202C192 268 180 246 176 226Z" ${v('path')}/></g></svg>
      <span class="pg-egg">${icon(style,false)}</span>
      <span class="pg-door left">${door('left', look)}</span><span class="pg-door right">${door('right', look)}</span>
      <svg class="pg-frame" viewBox="0 0 340 330"><path d="M51 104C51 18 289 18 289 104" fill="none" stroke-width="32" ${v('stone-dark','stroke')}/><path d="M51 104C51 18 289 18 289 104" fill="none" stroke-width="22" ${v('stone','stroke')}/><path d="M51 104C51 18 289 18 289 104" fill="none" stroke-width="3" stroke="#ffffff66" transform="translate(0 -6)"/>
        <path d="M158 28h24l-3 20h-18Z" ${v('stone-dark')}/>${pillar(22, look)}${pillar(260, look)}${garland}${blooms}
        <g class="pg-sign"><path d="M148 38l-6 22M192 38l6 22" stroke="#8a6440" stroke-width="2.5"/><circle cx="148" cy="38" r="3" fill="#8a6440"/><circle cx="192" cy="38" r="3" fill="#8a6440"/><rect x="130" y="58" width="80" height="46" rx="12" fill="#fffdf6" ${v('stone-dark','stroke')} stroke-width="4"/><rect x="136" y="63" width="68" height="8" rx="4" fill="#fff" opacity=".9"/></g></svg>
      <span class="pg-emblem">${EMBLEMS[look]}</span>
      <span class="pg-lock">${PADLOCK}</span>
    </div>`;
  }
  // The next park's gate on Pip's path (the carrot journey): a small arch in that park's colours, wound with leaves and
  // flowers, with the park's tree on a sign. Drawn around its foot (0, 0), wide and tall enough for Pip to hop through.
  function mapGate(look) {
    const leaves = Array.from({length: 9}, (_, i) => { const a = Math.PI*(1 - i/8), x = Math.cos(a)*58, y = -132 - Math.sin(a)*40; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="11" ry="6.5" transform="rotate(${(-a*180/Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" ${v(i%2 ? 'leaf-dark' : 'leaf')}/>${i%2 ? '' : `<g transform="translate(${x.toFixed(1)} ${(y-3).toFixed(1)})" ${v('flower')}><circle r="3.6" cx="-3.4"/><circle r="3.6" cx="3.4"/><circle r="3.6" cy="-3.4"/><circle r="3.6" cy="3.4"/><circle r="2.6" fill="#ffd45e"/></g>`}`; }).join('');
    const pillar = x => `<rect x="${x-11}" y="-134" width="22" height="136" rx="4" ${v('stone')}/><rect x="${x-11}" y="-134" width="22" height="136" rx="4" fill="none" stroke="#00000022" stroke-width="2"/><rect x="${x-15}" y="-142" width="30" height="11" rx="4" ${v('stone-dark')}/><circle cx="${x}" cy="-150" r="8" ${v('stone-dark')}/>`;
    return `<g class="look-${look}"><ellipse cy="2" rx="86" ry="10" fill="#2c4a2f" opacity=".14"/>
      <path d="M-58-130A58 44 0 0 1 58-130" fill="none" stroke-width="15" ${v('stone-dark', 'stroke')}/><path d="M-58-130A58 44 0 0 1 58-130" fill="none" stroke-width="9" ${v('stone', 'stroke')}/>
      ${pillar(-58)}${pillar(58)}${leaves}
      <g transform="translate(0 -196)"><path d="M-12 16l-5 14M12 16l5 14" stroke="#8a6440" stroke-width="2.5"/><rect x="-27" y="-24" width="54" height="42" rx="11" fill="#fffdf6" stroke-width="3.5" ${v('stone-dark', 'stroke')}/>${EMBLEMS[look].replace('<svg ', '<svg x="-18" y="-21" width="36" height="36" ')}</g></g>`;
  }
  // Unlock and open a gate (the padlock jiggles, springs and drops; the doors creak open; birdsong).
  async function openGate(g, sfx) {
    const art = window.WonderwoodArt, lock = g.querySelector('.pg-lock'), host = g.closest('.game-card') || g;
    if(reduced()) { g.classList.add('open', 'unlocked'); return; }
    lock.classList.add('jiggle'); sfx('lock', 0); setTimeout(() => sfx('lock', 2), 220);
    await wait(520);
    g.classList.add('unlocked'); sfx('land');
    const [x, y] = art.centre(lock, host); art.burstAt(host, x, y, 14, 8);
    await wait(380);
    g.classList.add('open'); sfx('creak');
    await wait(650);
    g.classList.add('hop'); sfx('chirp');
  }
  // A gold rosette for finishing the practice, with a shine that sweeps across it.
  const rosette = (() => {
    const pts = Array.from({length: 36}, (_, i) => { const a = i/36*Math.PI*2, r = i%2 ? 41 : 47; return `${(60+Math.cos(a)*r).toFixed(1)},${(58+Math.sin(a)*r).toFixed(1)}`; }).join(' ');
    return `<svg viewBox="0 0 120 150" aria-hidden="true"><defs><clipPath id="gs-medal-clip"><polygon points="${pts}"/></clipPath><linearGradient id="gs-shine" x1="0" x2="1"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset=".65" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><g class="gs-tails"><path d="M44 80 30 142l16-10 12 14 6-60Z" fill="#6f9fe6"/><path d="M76 80l14 62-16-10-12 14-6-60Z" fill="#f2849f"/><path d="M44 80 38 104M76 80l6 24" stroke="#ffffff55" stroke-width="3"/></g><polygon points="${pts}" fill="url(#ww-gold)" stroke="#c9922e" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="58" r="33" fill="none" stroke="#e7b84f" stroke-width="2" stroke-dasharray="2 4"/><circle cx="60" cy="58" r="28" fill="#fff6d6" stroke="#e7b84f" stroke-width="3"/><path d="M46 59l9.5 9.5 19-21" fill="none" stroke="#3f9a5a" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/><g clip-path="url(#gs-medal-clip)"><rect class="gs-shine" x="-60" y="0" width="80" height="120" fill="url(#gs-shine)" transform="skewX(-20)"/></g></svg>`;
  })();
  // Each place's egg and chest colours (park 1's golden eggs and wooden chests are the originals in art.js).
  const shell = (id, stops) => `<radialGradient id="${id}" cx=".36" cy=".28" r=".85">${stops.map((c, i) => `<stop offset="${[0,.42,.85,1][i]}" stop-color="${c}"/>`).join('')}</radialGradient>`;
  const shade = (id, c) => `<radialGradient id="${id}" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const wood = (id, a, b) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  document.querySelector('.ww-defs defs')?.insertAdjacentHTML('beforeend', [
    shell('ww-egg-practice', ['#ffffff','#e4f2ff','#b6dbfa','#98c8f1']), shade('ww-egg-shade-practice', '#3f7fc4'),
    shell('ww-egg-blossom', ['#fff3f6','#ffcad7','#f59ab2','#e47895']), shade('ww-egg-shade-blossom', '#c0456a'),
    wood('ww-wood-practice', '#cfe6fa', '#8fbfe8'), wood('ww-wood-lid-practice', '#e2f1fd', '#a6cff1'),
    wood('ww-wood-blossom', '#eaa5aa', '#b9666f'), wood('ww-wood-lid-blossom', '#f5bec1', '#cf7c85')
  ].join(''));

  // Practice → park 1. The closed gate settles in; the practice rosette drops onto it with a shine, then flies up into
  // the "Practice" badge (practice is done). The padlock springs, the doors swing open onto the park (onOpen switches the whole
  // game to the park and brings in the scoreboard), and the park's first egg hops. ready() then walks us in.
  function gateScene(look, style) {
    return `<div class="gate-scene"><div class="gs-stage">${gate(look, {style})}<span class="gs-medal">${rosette}</span>${[-20, -7, 95, 108].map(x => `<span class="gs-egg look-${look}" style="left:${x}%">${window.WonderwoodSequence.icon(style, false)}<i class="gs-star">${window.WonderwoodRewards.star}</i></span>`).join('')}</div></div>`;
  }
  // at(moment): when Pip is telling the child the practice is over ("Great job! …Let's head to our first park!"), resolves once
  // his line reaches that moment, and the gate tells the story with him: after the rosette, eggs pop up on the grass on
  // either side of the gate ("lots of eggs waiting for us to discover"), a star springs out of each in turn ("collect as many
  // points as we can"), the padlock rattles and the eggs bounce ("Are you ready?"), and on "Let's head to our first park!" the
  // gate opens and the eggs hop in through it. Without at, the gate simply opens after the rosette.
  async function playGate(root, {onOpen, ready, sfx, at}) {
    const art = window.WonderwoodArt, g = root.querySelector('.park-gate'), medal = root.querySelector('.gs-medal'), host = root.closest('.game-card') || root;
    const alive = () => root.isConnected, eggs = at ? [...root.querySelectorAll('.gs-egg')] : [], cue = name => at ? at(name) : Promise.resolve();
    if(reduced()) { medal.remove(); root.querySelectorAll('.gs-egg').forEach(e => e.remove()); g.classList.add('open', 'unlocked'); onOpen(); ready(); return; }
    if(!at) root.querySelectorAll('.gs-egg').forEach(e => e.remove());
    root.querySelector('.gs-stage').classList.add('arrive');
    await wait(700); if(!alive()) return;
    medal.classList.add('in'); sfx('correct');
    await wait(420); if(!alive()) return;
    const [x, y] = art.centre(medal, host);
    art.burstAt(host, x, y, 14, 8);
    medal.classList.add('shine');
    await Promise.all([wait(1500), cue('badge')]); if(!alive()) return;
    // The rosette flies up into the Practice badge, which pops: practice is done.
    const badge = document.querySelector('#round-status .mode-badge'), m = medal.getBoundingClientRect(), b = badge?.getBoundingClientRect();
    if(b) {
      await medal.animate([{transform:'translate(-50%,-50%) scale(1)'}, {transform:`translate(calc(-50% + ${b.left+b.width/2-(m.left+m.width/2)}px), calc(-50% + ${b.top+b.height/2-(m.top+m.height/2)}px)) scale(.22) rotate(25deg)`, opacity:.9}], {duration:620, easing:'cubic-bezier(.5,0,.6,1)', fill:'forwards'}).finished.catch(()=>{});
      if(!alive()) return;
      medal.style.visibility = 'hidden'; sfx('coin', 6);
      badge.animate([{transform:'scale(1)'}, {transform:'scale(1.3)'}, {transform:'scale(1)'}], {duration:360, easing:'cubic-bezier(.2,1.6,.4,1)'});
      const [bx, by] = art.centre(badge, host); art.burstAt(host, bx, by, 16, 8);
    } else medal.classList.add('away');
    if(at) {
      await cue('eggs'); if(!alive()) return;
      for(const [k, egg] of eggs.entries()) setTimeout(() => { if(!alive()) return; egg.classList.add('in'); sfx('tick', k+2); }, k*260);
      await cue('points'); if(!alive()) return;
      for(const [k, egg] of eggs.entries()) {
        setTimeout(() => {
          if(!alive()) return;
          egg.classList.add('starred');
          egg.animate([{transform:'none'}, {transform:'translateY(-22%) scale(1.06,.94)', offset:.4}, {transform:'none'}], {duration:480, easing:'ease-out'});
          const [ex, ey] = art.centre(egg.querySelector('.gs-star'), host); art.burstAt(host, ex, ey, 10, 6); sfx('coin', k+1);
        }, k*520);
      }
      await cue('ready'); if(!alive()) return;
      g.querySelector('.pg-lock').classList.add('jiggle'); sfx('lock', 0);
      eggs.forEach((egg, k) => egg.animate([{transform:'none'}, {transform:'translateY(-16%)'}, {transform:'none'}, {transform:'translateY(-10%)'}, {transform:'none'}], {duration:700, delay:k*80, easing:'ease-in-out'}));
      setTimeout(() => g.querySelector('.pg-lock').classList.remove('jiggle'), 600);
    }
    await Promise.all([wait(420), cue('open')]); if(!alive()) return;
    await openGate(g, sfx); if(!alive()) return;
    // In they go: each egg hops through the open gate into the park.
    eggs.forEach((egg, k) => {
      const dx = egg.parentElement.offsetWidth/2 - (egg.offsetLeft + egg.offsetWidth/2), dy = -egg.parentElement.offsetHeight*.12;
      egg.animate([{transform:'none', opacity:1}, {transform:`translate(${dx*.55}px, ${dy-40}px) scale(.85)`, opacity:1, offset:.5}, {transform:`translate(${dx}px, ${dy}px) scale(.4)`, opacity:0}], {duration:720, delay:k*140, easing:'ease-in', fill:'forwards'});
    });
    onOpen();
    await wait(900); if(alive()) ready();
  }

  // Park 1 → park 2: a side-scrolling trip across one long landscape (scenery.js). The camera pans from park 1 (its gate open
  // behind Pip, its oaks and bushes) past a signpost to park 2, while Pip hops along a dirt path; the sky, the hills and the
  // trees change from one park to the other, and the far hills slide by more slowly than the ground. At park 2's gate the
  // padlock springs and the doors open (onArrive switches the game to park 2). ready() then walks us in.
  function travelScene(from, to, style) {
    const t = S.trip(from, to);
    return `<div class="travel-world" aria-hidden="true">${[0, 1, 2].map(k => `<span class="tw-cloud" style="--k:${k}">${S.cloud(k%2 ? 'sc-cloud-blossom' : 'sc-cloud')}</span>`).join('')}<div class="tw-strip">
      ${t.back}
      ${gate(from, {open:true, cls:'tw-gate from unlocked', style})}${gate(to, {cls:'tw-gate to', style})}
      <span class="tw-pip">${window.WonderwoodArt.pip}</span>${t.front}
    </div></div>`;
  }
  async function playTravel(world, {onArrive, ready, sfx}) {
    const art = window.WonderwoodArt, strip = world.querySelector('.tw-strip'), pip = world.querySelector('.tw-pip'), from = world.querySelector('.tw-gate.from'), to = world.querySelector('.tw-gate.to');
    const farset = world.querySelector('.tw-farset'), dirt = world.querySelectorAll('.tw-path path'), line = world.querySelector('.tw-path'), sprites = [...world.querySelectorAll('.tw-sp')];
    const alive = () => world.isConnected;
    // Everything is laid out from the world's current size, every frame, so a resize mid-trip (a phone turning, the studio
    // opening) never leaves a gap. Pip's place on the trip is a fraction t from 0 (park 1's gate) to 1 (park 2's gate).
    let t = 0, lift = 0, laid = '';
    const geo = () => {
      // On tall (phone) screens the ground sits higher, so the action bar underneath never covers the gate or Pip.
      const W = world.clientWidth, H = world.clientHeight, SW = W*2.5, groundY = H*(H > W ? .7 : .8), gateH = Math.min(H*.46, W*.5), gateW = gateH*340/330;
      const fromX = W*.3, toX = SW - W*.5, x0 = fromX + gateW*.55, x1 = toX - gateW*.62;
      return {W, H, SW, groundY, gateH, gateW, fromX, toX, x0, x1, yAt: x => groundY - 4 + Math.sin(x/W*5)*H*.012};
    };
    function layout(g) {
      const key = g.W + 'x' + g.H;
      if(key === laid) return;
      laid = key;
      strip.style.width = g.SW + 'px';
      const below = g.H - g.groundY;
      for(const [cls, extra] of [['.tw-near', .05], ['.tw-mid', .25]]) world.querySelector(cls).style.height = (below + g.H*extra) + 'px';
      world.querySelector('.tw-far').style.height = (below + g.H*.36) + 'px';
      // Sprites: data-x along the strip, data-g above the walking line and data-h tall (both in screen heights).
      for(const sp of sprites) {
        const h = +sp.dataset.h*g.H, x = +sp.dataset.x*g.SW;
        Object.assign(sp.style, {height: h + 'px', left: (x - h*sp.viewBox.baseVal.width/sp.viewBox.baseVal.height/2) + 'px', bottom: (below + +sp.dataset.g*g.H) + 'px'});
      }
      for(const [el, x] of [[from, g.fromX], [to, g.toX]]) Object.assign(el.style, {width: g.gateW + 'px', left: (x - g.gateW/2) + 'px', top: (g.groundY - g.gateH*.95) + 'px'});
      line.setAttribute('viewBox', `0 0 ${g.SW} ${g.H}`); line.style.width = g.SW + 'px';
      const d = Array.from({length: 60}, (_, i) => { const x = g.fromX + (g.toX - g.fromX)*i/59; return `${i?'L':'M'}${x.toFixed(1)} ${(g.yAt(x) + 6).toFixed(1)}`; }).join('');
      dirt.forEach((p, i) => { p.setAttribute('d', d); p.setAttribute('stroke-width', Math.max(10, g.H*(i ? .022 : .045))); });
      pip.style.width = Math.min(g.W*.13, g.H*.2) + 'px';
    }
    function place() {
      const g = geo(); layout(g);
      const x = g.x0 + (g.x1 - g.x0)*t, pan = Math.max(0, Math.min(g.SW - g.W, x - g.W*.4));
      pip.style.left = x + 'px'; pip.style.top = (g.yAt(x) - lift*g.H*.09) + 'px';
      strip.style.transform = `translateX(${-pan}px)`;
      // The far hills move at about half the speed of the ground.
      farset.style.transform = `translateX(${pan*.45}px)`;
      world.style.setProperty('--trip', t.toFixed(3));
    }
    place();
    const keep = new ResizeObserver(() => { if(alive()) place(); else keep.disconnect(); }); keep.observe(world);
    if(reduced()) { t = 1; place(); to.classList.add('open', 'unlocked'); onArrive(); ready(); return; }
    await wait(800); if(!alive()) return;
    const g0 = geo(), hops = Math.max(7, Math.round((g0.x1 - g0.x0)/(g0.W*.13)));
    for(let h=0; h<hops; h++) {
      const t0 = performance.now(), dur = 470;
      if(h%2===0) sfx('hop');
      await new Promise(done => (function step(now) {
        if(!alive()) { done(); return; }
        const k = Math.min(1, (now-t0)/dur), e = k<.5 ? 2*k*k : 1-2*(1-k)*(1-k);
        t = (h + e)/hops; lift = Math.sin(Math.PI*k); place();
        pip.style.rotate = `${Math.sin(Math.PI*k)*6}deg`;
        if(k<1) requestAnimationFrame(step); else done();
      })(t0));
      if(!alive()) return;
      pip.animate([{transform:'translate(-50%,-100%) scale(1.12,.88)'}, {transform:'translate(-50%,-100%)'}], {duration:200, easing:'ease-out'});
      const r = pip.getBoundingClientRect(), c = world.getBoundingClientRect();
      art.puff(world, r.left+r.width/2-c.left, r.bottom-c.top, r.width*.5);
    }
    await wait(350); if(!alive()) return;
    await openGate(to, sfx); if(!alive()) return;
    onArrive();
    await wait(900); if(alive()) ready();
  }
  // Walking in: we go through the open gate (it grows past the edges of the screen and the park is all around).
  async function zoomThrough(g) {
    if(!g || reduced()) return;
    g.style.transformOrigin = '50% 70%';
    await g.animate([{transform:'scale(1)', opacity:1}, {transform:'scale(1.6)', opacity:1, offset:.45}, {transform:'scale(3.4)', opacity:0}], {duration:900, easing:'cubic-bezier(.5,0,.7,.5)', fill:'forwards'}).finished.catch(()=>{});
  }
  return {NAMES, EMBLEMS, scenery, badge, basket, easterBasket, nestStar, fillNest, mapGate, roundCard, playRoundCard, drift, gate, openGate, gateScene, playGate, travelScene, playTravel, zoomThrough};
})();
