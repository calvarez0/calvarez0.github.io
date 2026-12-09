/* The studio's speed (Look & feel → Speed; 100% is the pace the game was designed at, lower is slower). Every timer, scripted
   animation and CSS animation or transition on the page runs at this pace, so the whole game slows down (or speeds up)
   together. Pip's recordings play at their own speed, the screens that follow his lines stay in time with him, and
   reaction times are measured in real time. Loaded before every other script. */
window.WonderwoodPace = (() => {
  let factor = 1;
  const timeout = window.setTimeout.bind(window), animate = Element.prototype.animate;
  const scaled = v => typeof v === 'number' ? v*factor : v;
  window.setTimeout = (f, ms = 0, ...rest) => timeout(f, ms*factor, ...rest);
  Element.prototype.animate = function (frames, options) {
    if (factor !== 1) options = typeof options === 'number' ? options*factor : options && {...options, duration: scaled(options.duration), delay: scaled(options.delay), endDelay: scaled(options.endDelay)};
    return animate.call(this, frames, options);
  };
  // CSS animations and transitions keep their stylesheet timings, played back slower or faster.
  const css = a => { if (a instanceof CSSAnimation || a instanceof CSSTransition) a.playbackRate = 1/factor; };
  ['animationstart', 'transitionrun'].forEach(type => document.addEventListener(type, e => e.target.getAnimations?.().forEach(css), true));
  return {
    set(speed) { factor = 100/speed; document.getAnimations?.().forEach(css); },
    get factor() { return factor; },
    // A duration for animations driven frame by frame (requestAnimationFrame), at the current pace.
    ms: ms => ms*factor
  };
})();
