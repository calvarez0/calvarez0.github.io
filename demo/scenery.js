/* The parks' scenery, drawn as separate pieces so nothing is ever cropped: a sky (CSS), a soft sun, drifting clouds, three
   layers of hills (stretched to the screen, which suits smooth hills), and sprites (trees, bushes, a bench, a lamp, a pond,
   flowers) that keep their own shape and are placed and sized in container units. Sprites are sized against both the height
   and the width of the game, so a tree is always whole on any screen. The same pieces build the trip between the parks. */
window.WonderwoodScenery = (() => {
  // Shared gradients, defined once (each sprite is drawn many times and refers to these).
  const DEFS = [
    '<radialGradient id="sc-leaf-meadow" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#c8efa4"/><stop offset=".45" stop-color="#88cb6f"/><stop offset="1" stop-color="#55a052"/></radialGradient>',
    '<radialGradient id="sc-leaf-meadow-dark" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#78b862"/><stop offset="1" stop-color="#3d8443"/></radialGradient>',
    '<radialGradient id="sc-bloom" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ffeef3"/><stop offset=".45" stop-color="#fbb7cc"/><stop offset="1" stop-color="#e687a6"/></radialGradient>',
    '<radialGradient id="sc-bloom-dark" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f4a3bd"/><stop offset="1" stop-color="#cf6c90"/></radialGradient>',
    '<linearGradient id="sc-bark" x1="0" x2="1"><stop stop-color="#6f4429"/><stop offset=".45" stop-color="#9c6a42"/><stop offset="1" stop-color="#5a351f"/></linearGradient>',
    '<linearGradient id="sc-bark-blossom" x1="0" x2="1"><stop stop-color="#5e3433"/><stop offset=".45" stop-color="#8a5550"/><stop offset="1" stop-color="#4b2928"/></linearGradient>',
    '<radialGradient id="sc-bush-meadow" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#b4e594"/><stop offset=".55" stop-color="#7cc066"/><stop offset="1" stop-color="#4e9a4d"/></radialGradient>',
    '<radialGradient id="sc-bush-blossom" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#bfe39b"/><stop offset=".55" stop-color="#8cc670"/><stop offset="1" stop-color="#5c9f55"/></radialGradient>',
    '<radialGradient id="sc-cloud" cx=".45" cy=".2" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fbfdff"/><stop offset="1" stop-color="#e6f0f7"/></radialGradient>',
    '<radialGradient id="sc-cloud-blossom" cx=".45" cy=".2" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fffaf8"/><stop offset="1" stop-color="#f8e2e2"/></radialGradient>',
    '<linearGradient id="sc-water" x2="0" y2="1"><stop stop-color="#c9ecf5"/><stop offset=".6" stop-color="#93d0e4"/><stop offset="1" stop-color="#7bbfd8"/></linearGradient>',
    '<linearGradient id="sc-stone" x2="0" y2="1"><stop stop-color="#f1ece3"/><stop offset="1" stop-color="#c9bfb0"/></linearGradient>',
    '<linearGradient id="sc-wood" x2="0" y2="1"><stop stop-color="#c98d57"/><stop offset="1" stop-color="#9a6337"/></linearGradient>',
  ].join('');
  function install() {
    if (document.getElementById('sc-defs')) return;
    document.body.insertAdjacentHTML('afterbegin', `<svg id="sc-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}</defs></svg>`);
  }

  // Each park's palette.
  const P = {
    meadow: {sky: ['#7fc3ea', '#b5def3', '#e3f4f1'], farBack: '#c3e1d6', far: '#a3d1ad', dist: ['#86bd8c', '#6fae7c'], mid: ['#acdd8e', '#8ccb72'], midDark: '#93cf79',
      path: '#ecd5a6', pathEdge: '#d4b27a', near: ['#93d177', '#76bc5d'], flowers: ['#fff', '#ffd75e', '#f7a6c4', '#c9a8f2'], cloud: 'sc-cloud'},
    blossom: {sky: ['#ffc2b6', '#ffdccf', '#fff1e6'], farBack: '#eed3e2', far: '#e0bcd5', dist: ['#f2b3c9', '#e39ab6'], mid: ['#d3e8a8', '#b4d78e'], midDark: '#bfdc97',
      path: '#f5e3d0', pathEdge: '#e0c2a5', near: ['#bcdc8d', '#9fcc75'], flowers: ['#fff', '#ff9fbc', '#ffd75e', '#fbc6d6'], cloud: 'sc-cloud-blossom'},
  };

  // Sprites. Each returns an <svg> with class "sp" and its aspect ratio; place() adds its position and size.
  const sprite = (cls, w, h, body) => `<svg class="sp ${cls}" viewBox="0 0 ${w} ${h}" style="aspect-ratio:${w}/${h};STYLE" aria-hidden="true">${body}</svg>`;
  const flecks = (list, fill, op) => `<g fill="${fill}" opacity="${op}">${list.map(([x, y, r, a]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.55}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;
  function oak() {
    return sprite('sp-tree', 300, 340, `<ellipse cx="150" cy="330" rx="108" ry="9" fill="#24461f" opacity=".2"/>
      <path d="M130 336c7-42 9-86 3-130l-30-34 9-7 28 28c3-17 1-33-6-48l11-3c8 18 10 38 7 58l33-37 9 7-37 47c-4 42 0 84 9 119Z" fill="url(#sc-bark)"/>
      <path d="M140 330c3-40 4-80 0-118" stroke="#ffffff22" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g fill="url(#sc-leaf-meadow-dark)"><circle cx="150" cy="142" r="90"/><circle cx="72" cy="170" r="56"/><circle cx="230" cy="166" r="58"/><circle cx="104" cy="98" r="62"/><circle cx="200" cy="94" r="64"/></g>
      <g fill="url(#sc-leaf-meadow)"><circle cx="140" cy="122" r="70"/><circle cx="78" cy="150" r="44"/><circle cx="216" cy="142" r="48"/><circle cx="112" cy="80" r="48"/><circle cx="188" cy="74" r="50"/><circle cx="150" cy="52" r="38"/><circle cx="160" cy="176" r="40"/></g>
      ${flecks([[96,64,13,-20],[168,40,11,10],[62,132,9,-30],[200,112,10,20],[126,140,9,0],[232,150,8,30]], '#e3f8cc', .55)}
      ${flecks([[120,196,10,10],[196,190,11,-10],[84,186,8,20],[240,188,8,-20],[150,104,7,0]], '#3f8545', .35)}`);
  }
  function cherry() {
    const cluster = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#sc-bloom-dark)"/><circle cx="${x-r*.12}" cy="${y-r*.16}" r="${r*.8}" fill="url(#sc-bloom)"/>`;
    return sprite('sp-tree', 320, 340, `<ellipse cx="160" cy="330" rx="112" ry="9" fill="#5a2f3a" opacity=".16"/>
      <path d="M148 336c4-34 0-62-10-88-14-34-44-52-82-70l6-10c32 14 58 30 74 54 2-26-6-50-22-72l10-6c20 26 28 56 22 88 14-30 40-54 80-66l4 11c-40 14-64 40-72 74-4 32 4 60 8 85Z" fill="url(#sc-bark-blossom)"/>
      ${cluster(160, 120, 72)}${cluster(84, 150, 52)}${cluster(240, 146, 54)}${cluster(116, 82, 50)}${cluster(206, 80, 52)}${cluster(62, 104, 34)}${cluster(262, 102, 34)}${cluster(160, 52, 40)}
      <g fill="#fff" opacity=".85">${[[120,70],[180,58],[90,136],[226,124],[150,104],[72,98],[250,96],[198,150],[118,156],[166,40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4"/>`).join('')}</g>
      <g fill="#c9547c" opacity=".35">${[[140,170],[210,176],[96,178],[176,126]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>
      <g fill="#f7a6bf">${[[58,236,-30],[272,250,40],[96,282,10],[234,300,-20]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.5" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`);
  }
  function bush(look) {
    const flowers = look === 'blossom' ? `<g fill="#ff9fbc">${[[34,22],[62,14],[88,26],[48,40],[76,38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g><g fill="#fff">${[[34,22],[62,14],[88,26],[48,40],[76,38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g>`
      : `<g fill="#fff">${[[36,26],[70,18],[90,34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g>`;
    return sprite('sp-bush', 120, 70, `<ellipse cx="60" cy="66" rx="54" ry="4" fill="#24461f" opacity=".16"/><g fill="url(#sc-bush-${look})"><circle cx="34" cy="44" r="26"/><circle cx="62" cy="34" r="30"/><circle cx="92" cy="46" r="24"/></g><path d="M8 52h104v14H8Z" fill="url(#sc-bush-${look})"/>${flowers}`);
  }
  // A faraway tree: flat, hazy colours (it's far away), on a thin trunk.
  const distant = ([a, b], k) => sprite('sp-dist', 40, 64, `<rect x="18" y="38" width="4" height="26" fill="${b}"/><ellipse cx="20" cy="28" rx="${k%2 ? 15 : 17}" ry="${k%2 ? 26 : 22}" fill="${a}"/><ellipse cx="15" cy="22" rx="6" ry="9" fill="#ffffff" opacity=".18"/>`);
  const bench = () => sprite('sp-bench', 150, 86, `<ellipse cx="75" cy="82" rx="68" ry="4" fill="#24461f" opacity=".18"/>
    <g fill="#4d5a4f"><rect x="16" y="42" width="7" height="40" rx="2"/><rect x="127" y="42" width="7" height="40" rx="2"/><rect x="22" y="56" width="7" height="26" rx="2"/><rect x="121" y="56" width="7" height="26" rx="2"/></g>
    <g fill="url(#sc-wood)"><rect x="8" y="6" width="134" height="10" rx="3"/><rect x="8" y="20" width="134" height="10" rx="3"/><rect x="4" y="46" width="142" height="11" rx="3"/></g>
    <g fill="#fff" opacity=".22"><rect x="10" y="7" width="130" height="2.5" rx="1"/><rect x="10" y="21" width="130" height="2.5" rx="1"/><rect x="6" y="47" width="138" height="2.5" rx="1"/></g>
    <g fill="#4d5a4f"><rect x="18" y="4" width="6" height="44" rx="2"/><rect x="126" y="4" width="6" height="44" rx="2"/></g>`);
  const lamp = () => sprite('sp-lamp', 44, 180, `<ellipse cx="22" cy="176" rx="16" ry="3.5" fill="#24461f" opacity=".2"/>
    <path d="M14 176h16l-2-12h-12Z" fill="#3b5246"/><rect x="19" y="44" width="6" height="124" rx="3" fill="#3b5246"/><rect x="20" y="46" width="1.6" height="120" fill="#ffffff33"/>
    <path d="M10 44h24l-4-26H14Z" fill="#fff5cf" stroke="#3b5246" stroke-width="3" stroke-linejoin="round"/><path d="M22 18v26" stroke="#3b5246" stroke-width="2"/>
    <path d="M6 20h32L22 6Z" fill="#3b5246" stroke="#3b5246" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="5" r="3" fill="#3b5246"/>`);
  const lantern = () => sprite('sp-lamp', 60, 120, `<ellipse cx="30" cy="116" rx="24" ry="4" fill="#5a2f3a" opacity=".15"/>
    <rect x="12" y="102" width="36" height="12" rx="3" fill="url(#sc-stone)"/><rect x="21" y="62" width="18" height="42" rx="3" fill="url(#sc-stone)"/>
    <rect x="12" y="44" width="36" height="22" rx="4" fill="url(#sc-stone)"/><rect x="22" y="49" width="16" height="12" rx="2" fill="#fff2cc"/>
    <path d="M2 46 30 22l28 24Z" fill="#d8cdbd"/><path d="M2 46 30 22l28 24" fill="none" stroke="#b8ab98" stroke-width="2"/><circle cx="30" cy="18" r="5" fill="#d8cdbd"/>`);
  const pond = () => sprite('sp-pond', 280, 84, `<ellipse cx="140" cy="46" rx="136" ry="36" fill="#a99f8f" opacity=".35"/><ellipse cx="140" cy="44" rx="128" ry="32" fill="url(#sc-water)"/>
    <path d="M60 36q30-6 60 0M150 50q34-6 70 0M100 58q20-4 40 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7" stroke-linecap="round"/>
    ${[[70,48,13],[200,34,11],[226,54,9]].map(([x, y, r]) => `<path d="M${x} ${y}m${r} 0a${r} ${r*.55} 0 1 1-${r*.3}-${r*.45}L${x} ${y}Z" fill="#7cc06a"/>`).join('')}
    <g transform="translate(205 31)"><ellipse rx="7" ry="4" fill="#ffc2d4"/><ellipse cy="-3" rx="4" ry="4" fill="#ff9fbc"/></g>
    ${[[14,52,10],[30,70,9],[250,64,11],[268,46,8],[120,78,8],[180,80,9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.6}" fill="url(#sc-stone)"/>`).join('')}`);
  function tuft(colours, k) {
    const blades = `<path d="M8 40Q10 22 6 12M16 40Q16 20 20 10M26 40Q24 24 30 16M38 40Q40 26 36 14M48 40Q46 22 52 14" stroke="#5aa04e" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><g fill="${c}"><circle cx="-3.4" r="3.4"/><circle cx="3.4" r="3.4"/><circle cy="-3.4" r="3.4"/><circle cy="3.4" r="3.4"/></g><circle r="2.4" fill="${c === '#ffd75e' ? '#f59a3c' : '#ffd75e'}"/></g>`;
    return sprite('sp-tuft', 60, 44, `${blades}${flower(12, 14, colours[k % colours.length])}${flower(34, 10, colours[(k+1) % colours.length])}${flower(50, 18, colours[(k+2) % colours.length])}`);
  }
  const cloud = id => `<svg class="cloud" viewBox="0 0 220 90" aria-hidden="true"><g fill="url(#${id})"><circle cx="62" cy="54" r="30"/><circle cx="104" cy="40" r="38"/><circle cx="150" cy="52" r="30"/><circle cx="182" cy="64" r="20"/><rect x="40" y="54" width="160" height="30" rx="15"/></g></svg>`;
  const BIRD = '<svg class="bird" viewBox="0 0 40 20" aria-hidden="true"><path class="wing" d="M2 6Q12 0 20 10Q28 0 38 6" fill="none" stroke="#44515c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PETAL = '<svg class="petal" viewBox="0 0 20 14" aria-hidden="true"><path d="M10 13C3 10 1 5 4 1c2 2 4 2 6 0 2 2 4 2 6 0 3 4 1 9-6 12Z" fill="#f7a6bf"/></svg>';

  // Where a sprite goes: x (left, or right if r is set) and b (bottom) in % of the scene, and h its height: the smaller of a
  // share of the height and a share of the width, so it never outgrows a narrow screen.
  const place = (svg, {l, r, b, h, w, cls = ''}) => svg.replace('class="sp ', `class="sp ${cls} `).replace('STYLE', `${l !== undefined ? `left:${l}%` : `right:${r}%`};bottom:${b}%;height:min(${h}cqh,${w}cqw)`);

  // The hills: smooth shapes that stretch with the screen. Far (two hazy ridges), middle (with darker side hills), the path
  // (over the middle and near ground, narrowing to the crest), and the near ground.
  const hills = (cls, h, view, body) => `<svg class="hills ${cls}" viewBox="${view}" preserveAspectRatio="none" style="height:${h}%" aria-hidden="true">${body}</svg>`;
  function landscape(look) {
    const c = P[look], id = `sc-${look}`;
    const grad = (n, [a, b]) => `<linearGradient id="${id}-${n}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    return {
      far: hills('far', 58, '0 0 1000 300', `<path d="M0 64C110 20 230 38 350 52S560 8 690 30 900 50 1000 26V300H0Z" fill="${c.farBack}"/><path d="M0 108C130 70 260 92 380 104S600 66 740 86 920 104 1000 84V300H0Z" fill="${c.far}"/>`),
      mid: hills('mid', 42, '0 0 1000 300', `<defs>${grad('mid', c.mid)}</defs><path d="M0 64C120 24 250 30 360 52C450 70 500 52 540 46C640 32 760 14 880 36C930 46 970 52 1000 48V300H0Z" fill="url(#${id}-mid)"/>
        <path d="M0 132C90 96 200 104 300 140C350 158 380 210 400 300H0Z" fill="${c.midDark}" opacity=".75"/><path d="M1000 120C900 92 790 110 720 150C680 172 660 230 650 300H1000Z" fill="${c.midDark}" opacity=".75"/>`),
      path: hills('path', 42, '0 0 1000 300', `<path d="M516 49C502 80 470 104 486 142C502 184 430 232 380 300H676C612 236 558 188 548 142C538 104 544 78 530 49Z" fill="${c.path}"/>
        <path d="M516 49C502 80 470 104 486 142C502 184 430 232 380 300M676 300C612 236 558 188 548 142C538 104 544 78 530 49" fill="none" stroke="${c.pathEdge}" stroke-width="3" vector-effect="non-scaling-stroke"/>
        <g fill="${c.pathEdge}" opacity=".7"><ellipse cx="500" cy="180" rx="6" ry="2.6"/><ellipse cx="540" cy="226" rx="8" ry="3"/><ellipse cx="470" cy="262" rx="9" ry="3.4"/><ellipse cx="610" cy="280" rx="10" ry="3.6"/><ellipse cx="514" cy="110" rx="4" ry="1.8"/></g>`),
      near: hills('near', 22, '0 0 1000 200', `<defs>${grad('near', c.near)}</defs><path d="M0 44C150 12 300 34 420 30S700 46 820 22 960 30 1000 36V200H0Z" fill="url(#${id}-near)"/>`),
    };
  }
  // A whole park, back to front. Big trees stand on the near ground (their roots hidden in the grass), the small ones on the
  // middle hills, and faraway trees along the far ridges.
  function park(look) {
    const c = P[look], L = landscape(look), meadow = look === 'meadow';
    const tree = meadow ? oak : cherry;
    const dist = [[4, 37, 9], [11, 38, 7], [27, 39, 6], [36, 38, 5], [63, 39, 6], [70, 37, 8], [80, 38, 7], [92, 37, 9]].map(([l, b, h], k) => place(distant(c.dist, k), {l, b, h, w: h*.9}));
    const back = [
      place(bush(look), {l: 15, b: 32, h: 6, w: 9}), place(bush(look), {r: 17, b: 31, h: 7, w: 10}), place(bush(look), {l: 31, b: 34, h: 4, w: 6}),
      place(tree(), {r: 12, b: 30, h: 22, w: 17, cls: 'sp-small'}),
      meadow ? place(lamp(), {l: 24, b: 22, h: 24, w: 9, cls: 'sp-wide'}) : place(lantern(), {l: 23, b: 23, h: 14, w: 8, cls: 'sp-wide'}),
      meadow ? place(bench(), {r: 23, b: 22, h: 9, w: 13, cls: 'sp-wide'}) : place(pond(), {r: 17, b: 19, h: 10, w: 30, cls: 'sp-wide'}),
    ];
    const front = [place(tree(), {l: .5, b: 13, h: 48, w: 30}), place(tree(), {r: .5, b: 12, h: 43, w: 28})];
    const tufts = [[6, 6, 6], [22, 3, 5], [72, 4, 5], [88, 8, 6], [38, 12, 4], [60, 13, 4]].map(([l, b, h], k) => place(tuft(c.flowers, k), {l, b, h, w: h*1.4}));
    const sky = `<div class="sk" style="background:linear-gradient(${c.sky[0]} 0%,${c.sky[1]} 42%,${c.sky[2]} 64%)"></div>`;
    const clouds = [[8, 10, 1], [44, 6, .8], [72, 18, 1.1], [24, 26, .65]].map(([l, t, s], k) => `<span class="cloud-wrap" style="left:${l}%;top:${t}%;--s:${s};--k:${k}">${cloud(c.cloud)}</span>`).join('');
    const life = meadow ? Array.from({length: 2}, (_, k) => `<span class="bird-wrap" style="--k:${k}">${BIRD}</span>`).join('')
      : Array.from({length: 7}, (_, k) => `<span class="petal-wrap" style="--k:${k};left:${(k*14 + 6) % 100}%">${PETAL}</span>`).join('');
    return `<div class="scn scn-${look}">${sky}<span class="sun"></span>${clouds}${L.far}${dist.join('')}${L.mid}${back.join('')}${L.near}${L.path}${front.join('')}${tufts.join('')}${life}</div>`;
  }

  // The trip between the parks: one long landscape, park 1 on the left and park 2 on the right, the colours blending in the
  // middle. Sprites carry data-x (fraction of the strip), data-g (height above the walking line, in fractions of the screen
  // height) and data-h (height, same unit); the trip lays them out in px. The far layer moves slower (parallax).
  function trip(from, to) {
    install();
    const a = P[from], b = P[to], id = 'sc-trip';
    const blend = (n, ca, cb) => `<linearGradient id="${id}-${n}"><stop offset=".36" stop-color="${ca}"/><stop offset=".64" stop-color="${cb}"/></linearGradient>`;
    const S = (svg, x, g, h) => svg.replace('class="sp ', 'class="sp tw-sp ').replace('STYLE', '').replace('<svg ', `<svg data-x="${x}" data-g="${g}" data-h="${h}" `);
    const treeOf = look => look === 'meadow' ? oak() : cherry();
    const side = (look, k) => k ? [.58, .7, .94, .99] : [.01, .045, .24, .33];
    const sprites = [];
    for (const [k, look] of [[0, from], [1, to]]) {
      const c = P[look], xs = side(look, k);
      [.02, .07, .14, .2, .28, .34].forEach((x, i) => sprites.push(['far', S(distant(c.dist, i), (k ? .6 : 0) + x*.66, .2 + (i%2)*.015, .08 + (i%3)*.02)]));
      sprites.push(['near', S(bush(look), xs[0] + .02, .045, .07)], ['near', S(bush(look), xs[3] - .02, .05, .06)]);
      sprites.push(['near', S(treeOf(look), xs[1], .02, .46)], ['near', S(treeOf(look), xs[2], .1, .3)]);
    }
    // Along the way: smaller trees of each park, bushes, and flowers all along the near side of the path.
    sprites.push(['near', S(treeOf(from), .37, .13, .22)], ['near', S(bush(from), .41, .08, .05)], ['near', S(bush(to), .515, .08, .055)], ['near', S(treeOf(to), .555, .13, .22)]);
    for (let k = 0; k < 16; k++) sprites.push(['front', S(tuft((k < 8 ? a : b).flowers, k), .03 + k*.061, -.06 - (k%3)*.025, .05 + (k%2)*.012)]);
    // Halfway: a wooden signpost, one arm pointing back to park 1 and one on to park 2 (each with its park's picture).
    const E = window.WonderwoodParks.EMBLEMS;
    const sign = `<svg class="sp tw-sp tw-sign" data-x=".47" data-g=".03" data-h=".26" viewBox="0 0 160 200" style="aspect-ratio:160/200" aria-hidden="true"><ellipse cx="80" cy="196" rx="30" ry="4" fill="#24461f" opacity=".2"/><rect x="74" y="20" width="12" height="178" rx="4" fill="url(#sc-wood)"/>
      <path d="M14 40h56v34H14L2 57Z" fill="#e8bf86" stroke="#9a6337" stroke-width="3" stroke-linejoin="round"/><path d="M90 84h56l12 17-12 17H90Z" fill="#e8bf86" stroke="#9a6337" stroke-width="3" stroke-linejoin="round"/>
      <svg x="26" y="42" width="30" height="30" viewBox="0 0 40 40">${E[from].replace(/<\/?svg[^>]*>/g, '')}</svg><svg x="104" y="86" width="30" height="30" viewBox="0 0 40 40">${E[to].replace(/<\/?svg[^>]*>/g, '')}</svg></svg>`;
    sprites.push(['near', sign]);
    const layer = k => sprites.filter(s => s[0] === k).map(s => s[1]).join('');
    const back = `<div class="tw-sky" style="background:linear-gradient(90deg,${a.sky[0]} 0 30%,#d4cdee 50%,${b.sky[0]} 70% 100%)"></div><div class="tw-skyfade"></div>
      <div class="tw-farset"><svg class="tw-far" preserveAspectRatio="none" viewBox="0 0 2500 300" aria-hidden="true"><defs>${blend('fb', a.farBack, b.farBack)}${blend('f', a.far, b.far)}</defs>
        <path d="M0 70C200 20 400 50 600 46S1000 10 1250 40 1700 60 1900 30 2300 40 2500 50V300H0Z" fill="url(#${id}-fb)"/><path d="M0 120C250 80 450 110 700 100S1100 70 1350 96 1800 120 2050 90 2350 100 2500 110V300H0Z" fill="url(#${id}-f)"/></svg>${layer('far')}</div>
      <svg class="tw-mid" preserveAspectRatio="none" viewBox="0 0 2500 300" aria-hidden="true"><defs>${blend('m', a.mid[0], b.mid[0])}</defs><path d="M0 60C300 20 600 50 900 40S1500 20 1800 44 2300 30 2500 50V300H0Z" fill="url(#${id}-m)"/></svg>
      ${layer('near')}
      <svg class="tw-near" preserveAspectRatio="none" viewBox="0 0 2500 200" aria-hidden="true"><defs>${blend('n', a.near[0], b.near[0])}</defs><path d="M0 30C400 10 800 40 1250 24S2100 36 2500 26V200H0Z" fill="url(#${id}-n)"/></svg>
      <svg class="tw-path" aria-hidden="true"><path class="tw-dirt" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="tw-dirt-hi" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return {back, front: layer('front')};
  }
  return {install, park, trip, P, cloud};
})();
