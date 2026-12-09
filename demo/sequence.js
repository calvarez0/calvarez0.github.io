/* Word-free horizon display. Icons never contain reward values. Two looks (studio: "Eggs left in the round"): the egg carton (below)
   or the original row.
   The row reads like a little path: eggs in order, a finish flag after the last one, and a big gold "you are here" arrow under
   the egg being played, which hops from egg to egg. Eggs that can no longer be opened (after a keep) get a padlock. */
window.WonderwoodSequence = (() => {
  function icon(style, opened) {
    if(style==='chest')return `<svg viewBox="0 0 72 78" aria-hidden="true"><ellipse cx="36" cy="70" rx="27" ry="4" fill="#5f8a5c" opacity=".2"/>${opened?'<ellipse cx="36" cy="36" rx="30" ry="22" fill="url(#ww-chest-glow)"/>':''}<path style="fill:var(--chest-wood,url(#ww-wood));stroke:var(--chest-edge,#7c5337);stroke-dasharray:var(--egg-stitch,none)" d="M9 40h54v23q0 5-5 5H14q-5 0-5-5Z" stroke-width="2"/><path d="M16 41h7v25h-7m33-25h7v25h-7" fill="url(#ww-gold)"/><path d="M10 53h52" stroke="#8a5a3a" stroke-width="1.5" opacity=".6"/>${opened?'<path d="M10 40h52v9H10Z" fill="#5e4632"/><path style="fill:var(--chest-lid,url(#ww-wood-lid));stroke:var(--chest-edge,#7c5337);stroke-dasharray:var(--egg-stitch,none)" d="M9 34V23q1-12 15-12h25q14 0 14 12v11Z" stroke-width="2"/><path d="M16 33V22q1-5 7-7v18m26 0V15q7 2 7 7v11" fill="url(#ww-gold)"/><path d="M9 32h54v6H9z" fill="url(#ww-gold)"/>':'<path style="fill:var(--chest-lid,url(#ww-wood-lid));stroke:var(--chest-edge,#7c5337);stroke-dasharray:var(--egg-stitch,none)" d="M9 42V32q0-17 17-17h20q17 0 17 17v10Z" stroke-width="2"/><path d="M16 41V29q1-7 7-9v21m26 0V20q7 2 7 9v12" fill="url(#ww-gold)"/><path d="M9 38h54v6H9Z" fill="url(#ww-gold)"/><circle cx="36" cy="27" r="4" fill="url(#ww-gem)"/><path d="M18 26q3-6 10-7" stroke="#ffe9c4" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>'}<rect x="31" y="${opened?50:38}" width="10" height="13" rx="3" fill="url(#ww-gold)" stroke="#ba934b" stroke-width="1.5"/></svg>`;
    if(opened)return `<svg viewBox="0 0 72 78" aria-hidden="true"><ellipse cx="36" cy="71" rx="23" ry="4" fill="#5f8a5c" opacity=".2"/><g transform="translate(-4,-6) rotate(-18 34 27)"><path style="fill:var(--egg-shell,url(#ww-egg));stroke:var(--egg-edge,#e09b4f);stroke-dasharray:var(--egg-stitch,none)" d="M15 34Q24 7 36 7T57 34l-7-5-7 7-7-6-7 7-7-6Z" stroke-width="2" stroke-linejoin="round"/><ellipse cx="29" cy="20" rx="3" ry="6" transform="rotate(25 29 20)" fill="#fff" opacity=".6"/></g><path style="fill:var(--egg-shell,url(#ww-egg));stroke:var(--egg-edge,#e09b4f);stroke-dasharray:var(--egg-stitch,none)" d="M11 48l8-6 8 8 9-7 8 7 8-8 9 6q-1 22-25 22T11 48Z" stroke-width="2" stroke-linejoin="round"/><path d="M13 48l6-4 8 8 9-7 8 7 8-8 7 4q-3 9-23 9t-23-9Z" fill="#fff6dc"/><path style="stroke:var(--egg-band-b,#b48ad8)" d="M16 60q10 8 20 3t20-3" fill="none" stroke-width="5" stroke-linecap="round"/></svg>`;
    return `<svg viewBox="0 0 72 78" aria-hidden="true"><ellipse cx="36" cy="71" rx="23" ry="4" fill="#5f8a5c" opacity=".2"/><path style="fill:var(--egg-shell,url(#ww-egg))" d="M36 7C25 7 10 36 10 49q0 21 26 21t26-21C62 36 47 7 36 7Z"/><g clip-path="url(#ww-mini-egg)"><path style="fill:var(--egg-band-a,#8fd6c2)" d="M4 36l6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5v7l-6-5-6 5-6-5-6 5-6-5-6 5-6-5-6 5-6-5-6 5-6-5-6 5Z"/><path style="fill:var(--egg-band-b,#b48ad8)" d="M4 52q8-6 16 0t16 0t16 0t16 0v8q-8 6-16 0t-16 0t-16 0t-16 0Z"/><g style="fill:var(--egg-dot,#fffaf0)"><circle cx="30" cy="20" r="2.4"/><circle cx="43" cy="24" r="2.2"/><circle cx="24" cy="45" r="2"/><circle cx="48" cy="45" r="2"/><circle cx="30" cy="66" r="2.2"/><circle cx="43" cy="66" r="2.2"/></g><ellipse style="fill:var(--egg-shade,url(#ww-egg-shade))" cx="36" cy="68" rx="30" ry="14"/></g><path style="stroke:var(--egg-edge,#e09b4f);stroke-dasharray:var(--egg-stitch,none)" d="M36 7C25 7 10 36 10 49q0 21 26 21t26-21C62 36 47 7 36 7Z" fill="none" stroke-width="2"/><ellipse cx="25" cy="29" rx="3.5" ry="8" transform="rotate(22 25 29)" fill="#fff" opacity=".6"/></svg>`;
  }
  const LOCK='<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#7d8790" stroke-width="3" stroke-linecap="round"/><rect x="3" y="10" width="18" height="14" rx="4" fill="#a3adb5" stroke="#7d8790" stroke-width="2"/><circle cx="12" cy="16.5" r="2.2" fill="#6d7780"/></svg>';
  // The finish flag marks the end of the row. It waves when the arrow reaches the last egg.
  const FLAG='<svg viewBox="0 0 30 44" aria-hidden="true"><rect x="3" y="2" width="3.4" height="40" rx="1.7" fill="#8a6a44"/><circle cx="4.7" cy="3" r="3" fill="#f6cd62"/><g class="flag-cloth"><path d="M6.4 5c6-3 10 3 17 0v15c-7 3-11-3-17 0Z" fill="#fff" stroke="#2f3b36" stroke-width="1.2"/><path d="M6.4 5c3-1.5 5.5.3 8.5.5v7.5c-3-.2-5.5-2-8.5-.5ZM15 13c2.8.2 5.5 1.5 8.4 0v7c-2.9 1.5-5.6.2-8.4 0Z" fill="#2f3b36"/></g><ellipse cx="4.7" cy="42" rx="5" ry="1.6" fill="#5f8a5c" opacity=".25"/></svg>';
  const ARROW='<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M20 3 36 23H27v8H13v-8H4Z" fill="#ffd65a" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/><path d="M20 3 36 23H27v8H13v-8H4Z" fill="none" stroke="#e2a02a" stroke-width="1.6" stroke-linejoin="round"/><path d="M20 9 28 19" stroke="#fff6c9" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>';
  function markup({style,total,index=-1,opened=false,ended=false}) {
    const noun=style==='egg'?'Egg':'Chest';
    return `<div class="sequence-list ${total>10?'long-sequence':''}" data-style="${style}" role="list" style="--sequence-columns:${Math.min(total,10)};--sequence-mobile-columns:${Math.min(total,total>10?6:5)}"><span class="seq-marker" aria-hidden="true">${ARROW}</span>${Array.from({length:total},(_,i)=>{
      const open=i<index||(i===index&&opened),current=i===index&&!ended,kept=i===index&&ended,last=i===total-1,locked=ended&&i>index;
      const state=kept?'kept':i<index?'passed':current?open?'current-open':'current-closed':ended?'unreached':'remaining';
      const label=kept?'opened; prize kept':i<index?'opened; left behind':current?open?'open; current prize':'closed; up next':ended?'not opened; round finished':'closed; still to open';
      return `<span class="sequence-token ${open?'is-open':'is-closed'} ${current?'is-current':''} ${kept?'is-kept':''} ${locked?'is-unreached':''} ${last?'is-last':''}" style="--k:${Math.max(0,i-index-1)}" data-state="${state}" role="listitem" aria-label="${noun} ${i+1}${last?' (the last one)':''}: ${label}" ${current?'aria-current="step"':''}>${icon(style,open)}${kept?'<span class="sequence-check" aria-hidden="true">✓</span>':''}${locked?`<span class="seq-lock" aria-hidden="true">${LOCK}</span>`:''}${last?`<span class="seq-flag" aria-hidden="true">${FLAG}</span>`:''}</span>`;
    }).join('')}</div>`;
  }
  // The arrow sits under the current egg. When the row is redrawn with a later egg current, it starts where it was and hops over.
  function placeMarker(element, from=null) {
    const list=element.querySelector('.sequence-list'), marker=list?.querySelector('.seq-marker'), token=list?.querySelector('.is-current');
    if(!marker)return;
    if(!token){marker.hidden=true;return;}
    const x=token.offsetLeft+token.offsetWidth/2, y=token.offsetTop+token.offsetHeight;
    const go=()=>{marker.style.left=x+'px';marker.style.top=y+'px';element.dataset.mx=x;element.dataset.my=y;};
    if(!from||window.matchMedia('(prefers-reduced-motion: reduce)').matches||(Math.abs(from.x-x)<1&&Math.abs(from.y-y)<1)){go();return;}
    marker.style.left=from.x+'px';marker.style.top=from.y+'px';
    void marker.offsetWidth;marker.classList.add('hopping');go();
    setTimeout(()=>marker.classList.remove('hopping'),560);
    token.classList.add('marker-landing');
  }
  // The egg carton: one cup per egg in the round. The eggs still to come sit in their cups; the egg being played has been lifted
  // out (it rises out of its cup and drops down onto the stage), so the empty cups show how many have gone and the full ones
  // exactly how many are left. On the last egg the whole carton is empty. Eggs are taken left to right, row by row. After a
  // keep, the lid comes down over the carton with a padlock on it: no more eggs this round.
  function cartonMarkup({style,total,index=-1,ended=false,left=-1,closing=false}) {
    const noun=style==='egg'?'Egg':'Chest';
    const rows=total<=6?1:total<=12?2:3, cols=Math.ceil(total/rows), size=cols<=6?46:cols<=8?38:30, empty=index>=0&&!ended&&index>=total-1;
    const cups=Array.from({length:total},(_,p)=>{
      const full=p>index, next=!ended&&p===index+1;
      const label=full?(ended?'still in the carton; round finished':'in the carton, still to open'):p===index&&!ended?'taken out; being played':'taken out';
      return `<span class="cup ${full?'has-egg':'is-gone'} ${next?'is-next':''} ${p===left&&!ended?'just-left':''}" data-pos="${p}" role="listitem" aria-label="${noun} ${p+1}: ${label}"><i class="cup-hole"></i>${full||p===left?`<span class="cup-egg">${icon(style,false)}</span>`:''}<i class="cup-lip"></i></span>`;
    }).join('');
    return `<div class="egg-carton ${empty?'is-empty':''} ${ended?'is-closed':''} ${closing?'closing':''}" data-style="${style}" style="--e:${size}px;--cols:${cols}"><div class="ct-tray" role="list">${cups}</div><span class="ct-lid" aria-hidden="true"><span class="ct-lock">${LOCK}</span></span></div>`;
  }
  function render(element,options) {
    const opened=Math.max(0,options.index)+(options.index>=0&&options.opened?1:0), tracker=options.tracker||'row';
    // The row is cleared between screens, so the arrow's last spot is kept on the container. It only ever hops forward.
    // In the carton, the egg that has just come up to be played rises out of its cup, and the lid closes only once, after a keep.
    const d=element.dataset, same=d.total===String(options.total)&&d.style===options.style&&d.tracker===tracker, ahead=same&&options.index>+d.idx;
    const from=ahead&&d.mx?{x:+d.mx,y:+d.my}:null, closing=same&&!!options.ended&&d.ended!=='1';
    d.idx=options.index;d.ended=options.ended?'1':'';
    element.classList.add('object-track');element.setAttribute('role','group');
    element.setAttribute('aria-label',`${options.total} ${options.style==='egg'?'eggs':'chests'} in this sequence. ${opened} opened, ${options.total-opened} unopened${options.ended?'. Round finished.':'.'}`);
    element.innerHTML=tracker==='carton'?cartonMarkup({...options,left:ahead?options.index:-1,closing}):markup(options);element.dataset.total=options.total;element.dataset.style=options.style;element.dataset.tracker=tracker;
    if(tracker==='carton'){delete d.mx;delete d.my;}
    placeMarker(element,from);
  }
  // Keep the arrow under its egg when the row changes size.
  if(typeof ResizeObserver==='function'&&document.getElementById('progress'))new ResizeObserver(()=>placeMarker(document.getElementById('progress'))).observe(document.getElementById('progress'));
  return {icon,markup,cartonMarkup,render,placeMarker,ARROW};
})();
