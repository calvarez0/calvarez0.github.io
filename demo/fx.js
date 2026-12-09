/* Shared effects for keeping and passing: a soft glow, a thin halo ring, twinkles, and stars sinking back into their shell.
   Everything is drawn over a host element (the game card) and cleans itself up. Nothing moves with reduced motion. */
window.WonderwoodFX = (() => {
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(ok => setTimeout(ok, ms));
  // A soft golden glow that swells behind something and fades (no rays, no paper: just warm light).
  function bloom(parent, x, y, {size = 360, hold = 900, z = -1} = {}) {
    if (still()) return;
    const el = document.createElement('span'); el.className = 'fx-bloom'; el.setAttribute('aria-hidden','true');
    Object.assign(el.style, {left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px', zIndex: z});
    parent.prepend(el);
    el.animate([{opacity: 0, transform: 'translate(-50%,-50%) scale(.5)'}, {opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .3}, {opacity: .85, transform: 'translate(-50%,-50%) scale(1.05)', offset: .7}, {opacity: 0, transform: 'translate(-50%,-50%) scale(1.15)'}],
      {duration: hold + 700, easing: 'ease-out', fill: 'forwards'}).onfinish = () => el.remove();
  }
  // One thin gold ring that swells out from a point and fades.
  function halo(host, x, y, {size = 220, colour = '#ffd65a', delay = 0} = {}) {
    if (still()) return;
    const ring = document.createElement('span'); ring.className = 'fx-ring'; ring.setAttribute('aria-hidden','true');
    Object.assign(ring.style, {left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px', borderColor: colour, boxShadow: `0 0 18px ${colour}aa`});
    host.append(ring);
    ring.animate([{transform: 'translate(-50%,-50%) scale(.3)', opacity: .9, borderWidth: '6px'}, {transform: 'translate(-50%,-50%) scale(1.25)', opacity: 0, borderWidth: '1px'}],
      {duration: 900, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both'}).onfinish = () => ring.remove();
  }
  // Little four-point twinkles that blink on and off around a box (centre x, y and size w, h in host px).
  function twinkle(host, x, y, w, h, {count = 9, dur = 1100} = {}) {
    if (still()) return;
    for (let k = 0; k < count; k++) {
      const a = k/count*Math.PI*2 + Math.random()*.4, r = .55 + Math.random()*.2;
      const t = document.createElement('span'); t.className = 'fx-twinkle'; t.setAttribute('aria-hidden','true');
      const size = 12 + Math.random()*12;
      Object.assign(t.style, {left: (x + Math.cos(a)*w*r) + 'px', top: (y + Math.sin(a)*h*r) + 'px', width: size + 'px', height: size + 'px'});
      host.append(t);
      t.animate([{opacity: 0, transform: 'translate(-50%,-50%) scale(0) rotate(0deg)'}, {opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(45deg)', offset: .35}, {opacity: 0, transform: 'translate(-50%,-50%) scale(.2) rotate(90deg)'}],
        {duration: dur*.6, delay: 80 + k*dur*.045, easing: 'ease-out', fill: 'both'}).onfinish = () => t.remove();
    }
  }
  // Pass: "you leave that egg and its points behind". Each star drops back down into the open shell it came from (losing its
  // colour as it goes) and lands with a little puff. Nothing goes up: up is where kept stars go. Resolves when all are in.
  function sinkInto(host, stars, target, {stagger = 55} = {}) {
    if (still() || !stars.length || !target) { stars.forEach(s => s.style.visibility = 'hidden'); return Promise.resolve(); }
    const h = host.getBoundingClientRect(), t = target.getBoundingClientRect(), art = window.WonderwoodArt;
    const tx = t.left + t.width/2 - h.left, ty = t.top + t.height*.55 - h.top;
    return Promise.all(stars.map((star, i) => new Promise(done => {
      const r = star.getBoundingClientRect(), x = r.left + r.width/2 - h.left, y = r.top + r.height/2 - h.top;
      const ghost = document.createElement('span'); ghost.className = 'fx-ghost-star'; ghost.innerHTML = star.innerHTML; ghost.setAttribute('aria-hidden','true');
      Object.assign(ghost.style, {left: x + 'px', top: y + 'px', width: r.width + 'px', height: r.height + 'px'});
      host.append(ghost);
      setTimeout(() => star.style.visibility = 'hidden', i*stagger);
      const dx = tx - x + (Math.random() - .5)*t.width*.3, dy = ty - y, hop = 14 + Math.random()*10;
      const move = ghost.animate([
        {transform: 'translate(-50%,-50%) scale(1)', filter: 'grayscale(0)', opacity: 1},
        {transform: `translate(calc(-50% + ${dx*.15}px), calc(-50% - ${hop}px)) scale(1.05)`, filter: 'grayscale(.2)', opacity: 1, offset: .22},
        {transform: `translate(calc(-50% + ${dx*.8}px), calc(-50% + ${dy*.75}px)) scale(.6) rotate(-40deg)`, filter: 'grayscale(.8)', opacity: .9, offset: .8},
        {transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.25) rotate(-70deg)`, filter: 'grayscale(1)', opacity: 0}],
        {duration: 620, delay: i*stagger, easing: 'cubic-bezier(.5,0,.75,.5)', fill: 'both'});
      move.onfinish = move.oncancel = () => {
        if (host.isConnected && i % 2 === 0) art.puff(host, tx + (Math.random() - .5)*t.width*.3, ty, Math.max(20, t.width*.28));
        ghost.remove(); done();
      };
    })));
  }
  return {bloom, halo, twinkle, sinkInto, wait, still};
})();
