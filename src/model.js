/* Auralith — document model, style recipes, randomiser, locks, genetics. */
const Model = (() => {
  const clone = o => JSON.parse(JSON.stringify(o));
  const defaults = list => { const o = {}; list.forEach(d => o[d.id] = d.def); return o; };
  const uid = () => 'L' + Math.random().toString(36).slice(2, 9);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function applyMaterial(L, name) {
    const T = TYPES[L.type], m = MATERIALS[name]; if (!m) return L;
    MAT_KEYS.forEach(k => { L.p[k] = T.byId[k].def; }); L.p.envRef = .15; Object.assign(L.p, m); L.mat = name; return L;
  }
  function layer(type, p = {}, o = {}) {
    const T = TYPES[type];
    const L = { id: uid(), type, name: o.name || T.name, visible: true, solo: false, blend: o.blend || 0, palette: o.palette || 0, colorMode: o.solid ? 1 : 0, solid: o.solid || '#ffffff', seed: o.seed != null ? o.seed : Math.floor(Math.random() * 9999), mat: 'Flat colour', p: {}, mod: {} };
    T.all.forEach(d => L.p[d.id] = d.def);
    if (o.mat) applyMaterial(L, o.mat);
    Object.assign(L.p, p); if (o.mod) L.mod = o.mod;
    if (T.graph) L.graph = o.graph || Graph.template(o.template || 'Marble veins');
    return L;
  }
  const modDefaults = () => [0, 3, 2, 5].map((t, i) => ({ ...defaults(MODDEF), type: t, scale: [1, 1, 1, 2][i], phase: i * 3.7 }));
  function blank() {
    return {
      app: 'auralith', v: 3, name: 'Untitled', seed: 1,
      canvas: { w: 3840, h: 2160, label: '4K UHD', bg: '#0a0a10', time: 0 },
      view: defaults(VIEW),
      monitors: { enabled: false, mode: 'span', vary: false, list: [{ name: 'Left', w: 2560, h: 1440, x: 0, y: 0 }, { name: 'Right', w: 2560, h: 1440, x: 2560, y: 0 }] },
      palettes: [Color.fromHexList(...PALETTES[0])], layers: [], light: defaults(LIGHT), mods: modDefaults(), fx: defaults(FX), locks: {},
      out: { format: 'png', quality: .92, ss: 2, fit: 'fill' }
    };
  }
  /* Bring a loaded or older document up to the current shape. */
  function normalize(d) {
    const b = blank(); const out = { ...b, ...d };
    out.canvas = { ...b.canvas, ...(d.canvas || {}) }; out.view = { ...b.view, ...(d.view || {}) }; out.light = { ...b.light, ...(d.light || {}) };
    out.fx = { ...b.fx, ...(d.fx || {}) }; out.out = { ...b.out, ...(d.out || {}) }; out.locks = d.locks || {};
    out.monitors = { ...b.monitors, ...(d.monitors || {}) };
    out.mods = b.mods.map((m, i) => ({ ...m, ...((d.mods || [])[i] || {}) }));
    out.palettes = (d.palettes && d.palettes.length ? d.palettes : b.palettes).slice(0, 8).map(p => ({ interp: 'oklab', ease: 'linear', name: 'Palette', ...p, stops: (p.stops || []).map(s => ({ p: +s.p || 0, c: s.c || '#000000' })).sort((x, y) => x.p - y.p) }));
    const legacy = (d.v | 0) < 2; out.v = 3;
    /* until v3 the export default was 1x, which leaves stair-stepped edges; move those projects to 2x once */
    if ((d.v | 0) < 3 && out.out.ss == 1) out.out.ss = 2;
    out.layers = (d.layers || []).filter(L => TYPES[L.type]).map(L => { if (legacy && L.p && (L.p.palMode == null || L.p.palMode == 2)) L = { ...L, p: { ...L.p, palMode: 3 } }; const n = layer(L.type); const r = { ...n, ...L, p: { ...n.p, ...(L.p || {}) }, mod: L.mod || {} }; if (TYPES[r.type].graph) r.graph = Graph.sanitize(r.graph); else delete r.graph; return r; });
    out.canvas.w = clamp(Math.round(out.canvas.w) || 1920, 16, 32768); out.canvas.h = clamp(Math.round(out.canvas.h) || 1080, 16, 32768);
    return out;
  }

  /* ---------- locks ---------- */
  const Lock = {
    has: (doc, key) => !!doc.locks[key],
    toggle: (doc, key) => { if (doc.locks[key]) delete doc.locks[key]; else doc.locks[key] = 1; },
    layerParam: (doc, L, d) => !!(doc.locks['L:' + L.id] || doc.locks['Q:' + L.id + ':' + d.g] || doc.locks['P:' + L.id + ':' + d.id]),
    sect: (doc, s, id) => !!(doc.locks['S:' + s] || (id != null && doc.locks[{ fx: 'F:', light: 'G:', view: 'V:' }[s] + id])),
    mod: (doc, k, id) => !!(doc.locks['S:mods'] || doc.locks['M:' + k + ':' + id])
  };
  /* Copies every locked value from `base` into `d`, so locks survive any random operation. */
  function enforceLocks(d, base) {
    const lk = base.locks; d.locks = clone(lk);
    if (lk['S:palettes']) d.palettes = clone(base.palettes);
    ['fx', 'light', 'view'].forEach(s => { const pre = { fx: 'F:', light: 'G:', view: 'V:' }[s]; if (lk['S:' + s]) d[s] = clone(base[s]); else for (const id in base[s]) if (lk[pre + id]) d[s][id] = base[s][id]; });
    base.mods.forEach((m, k) => { for (const id in m) if (lk['S:mods'] || lk['M:' + k + ':' + id]) d.mods[k][id] = m[id]; });
    if (lk['S:layers']) {
      const byId = {}; d.layers.forEach(L => byId[L.id] = L);
      d.layers = base.layers.map(bl => { const n = byId[bl.id] && byId[bl.id].type == bl.type ? byId[bl.id] : clone(bl); n.type = bl.type; n.blend = bl.blend; n.visible = bl.visible; return n; });
    }
    base.layers.forEach((bl, i) => {
      let n = d.layers.find(L => L.id == bl.id);
      if (lk['L:' + bl.id]) { if (n) Object.assign(n, clone(bl)); else d.layers.splice(Math.min(i, d.layers.length), 0, clone(bl)); return; }
      if (!n || n.type != bl.type) return;
      TYPES[bl.type].all.forEach(def => { if (lk['Q:' + bl.id + ':' + def.g] || lk['P:' + bl.id + ':' + def.id]) { n.p[def.id] = bl.p[def.id]; if (bl.mod[def.id]) n.mod[def.id] = bl.mod[def.id].slice(); else delete n.mod[def.id]; } });
      if (lk['Q:' + bl.id + ':color']) { n.palette = bl.palette; n.colorMode = bl.colorMode; n.solid = bl.solid; }
      if (lk['Q:' + bl.id + ':mat']) n.mat = bl.mat;
      if (lk['Q:' + bl.id + ':gen']) { n.seed = bl.seed; if (bl.graph) n.graph = clone(bl.graph); }
    });
    for (const k in d.locks) { const m = k.match(/^[LPQ]:([^:]+)/); if (m && !d.layers.some(L => L.id == m[1])) delete d.locks[k]; }
    return d;
  }

  /* ---------- random helpers ---------- */
  function H(rng) {
    const R = (a, b) => a + (b - a) * rng();
    const h = {
      R, I: (a, b) => Math.floor(R(a, b + 1)), pick: a => a[Math.floor(rng() * a.length)], chance: p => rng() < p, rng,
      gauss: () => { let u = 0; for (let i = 0; i < 4; i++) u += rng(); return (u - 2) * 1.22; },
      seed: () => Math.floor(rng() * 99999)
    };
    h.pal = mood => randPalette(h, mood);
    return h;
  }
  const palC = p => p.stops.reduce((s, st) => s + Color.rgb2oklch(Color.hex2rgb(st.c))[1], 0) / p.stops.length;
  const palL = p => p.stops.map(s => Color.rgb2oklab(Color.hex2rgb(s.c))[0]);
  function randPalette(h, mood = 'night') {
    if (h.chance(.38)) {
      const fits = PALETTES.filter(([, list]) => { const p = Color.fromHexList('', list), l = palL(p), mn = Math.min(...l), mx = Math.max(...l);
        return mood == 'night' ? l[0] < .28 && mx > .7 : mood == 'deep' ? l[0] < .2 : mood == 'pastel' ? mn > .55 : mood == 'vivid' ? mx - mn > .3 && palC(p) > .085 : true; });
      if (fits.length) { const [n, list] = h.pick(fits); return Color.fromHexList(n, list); }
    }
    const type = h.pick(['Analogous', 'Analogous', 'Analogous', 'Complementary', 'Complementary', 'Split complement', 'Split complement', 'Triadic', 'Monochrome', 'Tetradic', 'Accented analogous', 'Accented analogous']);
    const M = { night: [.05, .12, .82, .95, .13, .2], vivid: [.26, .4, .84, .95, .17, .26], pastel: [.7, .78, .93, .97, .05, .1], deep: [.03, .08, .5, .7, .11, .19], light: [.5, .62, .95, .98, .07, .13] }[mood] || [.05, .12, .82, .95, .13, .2];
    return Color.harmony({ hue: h.R(0, 360), type, stops: h.I(4, 6), chroma: h.R(M[4], M[5]), lMin: h.R(M[0], M[1]), lMax: h.R(M[2], M[3]), shape: 'ramp', hueDrift: h.R(-30, 40) });
  }
  const palHex = (pal, t) => Color.rgb2hex(Color.sample(pal, t));

  /* ---------- style recipes ---------- */
  /* shared build for the blacklight carpets: dark ground, woven pattern, then a pile texture over everything */
  function rinkCarpet(h, mode) {
    const pal = h.pick([Color.fromHexList('Blacklight', '0b0616,ff2fa0,ff8a1f,f4ff3a,2fffb0,29c4ff,fdf8ff'), Color.fromHexList('Lane nine', '070b20,8a4bff,ff3f7f,ffc22e,3fe0d0,5b8cff,fff9ef'), Color.fromHexList('Slush puppy', '08091a,2f6bff,18d8ff,c06bff,ff4fb4,ffe14a,ffffff'), Color.fromHexList('Nacho cheese', '140a0a,ff4a2a,ffab1f,ffe84a,7be04a,28c7b8,fffbe8'), Color.fromHexList('Quarter past ten', '0a0a14,ff3d6e,ffd23f,3bceac,3f8efc,b15cff,fffaf2')]);
    const g = h.pick([['#07060f', '1a0f38,07060f'], ['#060a1a', '0f1f4a,060a1a'], ['#0f0616', '33104a,0f0616'], ['#05100f', '0c3034,05100f'], ['#120608', '3a1020,120608']]);
    return { palettes: [pal, Color.fromHexList('Ground', g[1])], bg: g[0], layers: [
      layer('noise', { nOct: 4, nWarp: .5, scale: h.R(.7, 1.2), palMode: 0, opacity: .9 }, { palette: 1, name: 'Ground' }),
      layer('blacklight', { blMode: mode, blDense: h.R(.85, 1.35), blGlow: h.R(.5, 1.2), blDust: h.R(.3, .8), blPile: .7, rot: h.R(-35, 35) * ([1, 2, 9].includes(mode) ? .5 : 1), scale: h.R(.9, 1.2), palMode: 0, drift: .4 }, { name: 'Pattern' }),
      layer('blacklight', { blMode: 10, blPile: h.R(.55, .85) }, { solid: '#ffffff', blend: 1, name: 'Carpet pile' })], fx: { bloom: h.R(.25, .45), bloomThr: .65, vig: h.R(.2, .35), grain: .06 } };
  }
  /* the acid palettes: dark-to-fluorescent ramps and all-out rainbows */
  const acidDark = h => h.pick([['Toxic', '040704,0c3a12,2cc01e,b4ff1a,f3ff94'], ['Battery', '030809,00584f,00dc98,c4ff00,fbffd0'], ['Rave', '08040f,4f14c8,ff1fa8,ff7a1a,dcff24'], ['Ultraviolet', '06030f,2c0a8a,8a2bff,ff4de1,c8ff3d'], ['Antifreeze', '02080c,003f7a,00b4ff,2bffc6,e6ff5a']].map(x => Color.fromHexList(x[0], x[1])));
  const acidLoud = h => h.pick([['Lysergic', '24004d,ff0a9c,ff6a00,e9ff00,00f59a,0a6bff'], ['Litmus', 'd8124f,ff8a00,f6f01a,1fc64a,1563ff,7a1fd1'], ['Sour', '1a4d00,7be600,f2ff1f,ff4fa3,7a1fff,14d9ff'], ['Highlighter', '3a0066,ff2d78,ffb300,ccff00,00e0c0,3d5bff'], ['Sherbet burn', '5a0fb0,ff3fa4,ff9d3c,f7ff5c,4dffb8,38a3ff']].map(x => Color.fromHexList(x[0], x[1])));
  /* metal tints for the chrome styles: mostly true silver, sometimes a coloured plating */
  const plating = h => h.pick([['Silver', '9aa2ae,d9dee6,ffffff'], ['Silver', '9aa2ae,d9dee6,ffffff'], ['Black chrome', '2a2d34,565c68,9aa2b0'], ['Rose', 'c98a86,f0c4b8,fff0ea'], ['Gold', 'b8862e,f0c869,fff0c2'], ['Candy plate', '6a8cff,ff8ad0,fff2b0']].map(x => Color.fromHexList(x[0], x[1])));
  const pigments = h => h.pick([['Interference', '0c1230,2346b8,18b8c8,c86be8,ffd9f2'], ['Peacock', '04161c,04606b,17a88f,3a5bd8,e9f6c8'], ['Copper mine', '1c0a08,7a2a18,d06a35,f2b26a,fff0d2'], ['Orchid', '1a0826,6a1f8f,d14fb4,ff9fb8,fff0e6'], ['Champagne', '2a1d18,8f6a52,d8b48a,f3dcc0,fffaf0'], ['Beetle wing', '07100a,0f5a34,58a83c,c7a531,f8efb8'], ['Galaxy', '080616,34208a,a43fd0,f06a9a,ffe3b0']].map(x => Color.fromHexList(x[0], x[1])));
  const hexPal = (h, list) => { const x = h.pick(list); return Color.fromHexList(x[0], x[1]); };
  const cloth = h => hexPal(h, [['Workwear', '101216,24395c,7a2f2a,c9a15c,e9edf2'], ['Raincoat', '14130e,d9a21a,2c5a6b,e8d9b8,eef1f4'], ['Bomber', '0d100e,3c4a2e,a8511f,20262b,e6e9ec'], ['Candy jacket', '1a1020,e2508f,5f5fd6,ffc27a,f3f4f8'], ['Soft pastel', '3a3444,b9a4dc,8fc7c0,f2b8a8,f6f6f8'], ['Leather', '0a0808,2a1a16,5a2a1e,8a6242,e4e6ea']]);
  /* raw concrete: shadow, dark, mid, pale, then the colour of a lit window */
  const beton = h => hexPal(h, [['Beton brut', '121316,45464a,86847f,bcb8af,ffd48a'], ['Overcast', '0f1216,3c444d,7b858e,b4bcc2,ffe3b0'], ['Warm cast', '17120f,51453c,96857a,cdbdae,ffc36a'], ['Rose aggregate', '180f12,59434a,a3868a,dcc2bd,ffd9a0'], ['Sodium night', '08090d,262a33,535a66,8b929d,ff9a3a'], ['Red oxide', '160a08,5a2a20,a45a44,d99a80,ffe0a8']]);
  const brutalSky = h => hexPal(h, [['Flat grey', '9aa3aa,c4cacd,dfe1de'], ['Hard blue', '1f4f9a,4f8fd0,b8d8ea'], ['Smog', 'b88a5a,dcb98a,f0dcb8'], ['Late sun', '7a3a5a,e07a5a,ffc88a'], ['Oxblood', '4a0f14,a8281f,e8603a'], ['Green dusk', '1c3a34,5f8f78,cfdcb0']]);
  const aeroSky = h => hexPal(h, [['Clear day', '1f7fd6,5fb8f0,b9e6fb,f4fcff'], ['Mint morning', '1c9fb0,6fd8cf,c6f4e6,f8fffb'], ['Azure', '0f5fc0,2fa4ee,9adcfa,effaff'], ['Lagoon sky', '0e8fb8,4cc9e0,b4f0ee,f6fffd']]);
  const grass = h => hexPal(h, [['Spring grass', '0c3d0a,2f8f14,6fc928,b8ec4a,ffffff'], ['Clover', '063a1c,16803a,4fc25a,a8ea7a,ffffff'], ['Lime lawn', '1c4a06,559a0c,9ad81c,d8f55a,ffffff']]);
  const gels = h => hexPal(h, [['Gel buttons', '0a6fd0,12b4e8,2fd08a,a4e02a,ffc21f,ffffff'], ['Aqua gel', '0554b8,1490f0,2fd0e8,5fe8c0,b4f29a,ffffff'], ['Fruit gel', 'd8186a,ff5a3c,ffa81f,a8d81f,1fb8d8,ffffff']]);
  const metroPal = h => hexPal(h, [['Metro bright', '16202c,00a6e0,8cc81e,ff8a00,ec1c7c,7a3fc0,ffffff'], ['Metro candy', '1c1830,ff4f9a,ffb81f,3fc8d8,8f5fe0,a8d82f,ffffff'], ['Metro fresh', '10281e,2fb04a,b4d81c,00b0c8,ffc81e,ff6a2a,ffffff'], ['Metro sunset', '2a1420,f0402a,ff8a1f,ffc83a,e02f7a,3f8fd8,ffffff'], ['Metro sky', '0e2236,1f8fe0,5fc8f0,b4e03a,ffa81f,f04f7a,ffffff']]);
  const metroBack = h => hexPal(h, [['White fade', 'ffffff,eef6fb,d4e8f4'], ['Lime fade', 'fbffe8,e2f4a8,b8e05a'], ['Sky fade', 'f4fcff,bfe8fa,6fc4ee'], ['Peach fade', 'fff8ee,ffe0b8,ffb070'], ['Pink fade', 'fff4f9,ffd0e4,ff96c0'], ['Night fade', '3a2a6a,221848,120c2a']]);
  const RECIPES = {
    silkDunes: { name: 'Silk Dunes', make(h) {
      const pal = h.pal(h.pick(['night', 'vivid', 'vivid']));
      return { palettes: [pal], bg: palHex(pal, 0), layers: [
        layer('gradient', { gType: 0, rot: h.R(-25, 25), gNoise: h.R(0, .3), palScale: .55, palOff: h.R(0, .15), palMode: 0 }, { name: 'Sky' }),
        layer('ribbons', { rMode: 0, rCount: h.I(5, 11), rAmp: h.R(.5, 1.3), rFreq: h.R(.45, 1.5), rSpread: h.R(.95, 1.25), rThick: h.R(.35, 1.1), rShade: h.R(.5, .95), rShadow: h.R(.25, .6), rChaos: h.R(.1, .9), rot: h.R(-18, 18), oy: h.R(-.12, .05), palScale: .95, lit: .55, relief: .45 }, { mat: 'Satin', name: 'Dunes' })
      ], fx: { grain: h.R(.07, .16), vig: h.R(.1, .3), bloom: h.R(0, .2) } };
    } },
    liquidMarble: { name: 'Liquid Marble', make(h) {
      const pal = h.pal(h.pick(['night', 'vivid', 'deep']));
      return { palettes: [pal], layers: [
        layer('noise', { nWarp: h.R(.5, .95), nWarpIter: h.I(2, 3), nOct: h.R(3.5, 6), nContrast: h.R(1.5, 2.4), scale: h.R(.9, 2), palScale: h.R(1.3, 2.8), palMode: 2, rot: h.R(-180, 180), relief: h.R(.3, .65) }, { mat: h.pick(['Glossy plastic', 'Ceramic glaze', 'Liquid', 'Satin']), name: 'Marble', mod: h.chance(.5) ? { palOff: [0, 0, h.R(.2, .5), 0] } : {} })
      ], fx: { bloom: h.R(.05, .25), grain: h.R(.03, .1), vig: h.R(.1, .35), contrast: 1.06 } };
    } },
    chromeFluid: { name: 'Chrome Fluid', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night', 'pastel']));
      const L = layer('noise', { nWarp: h.R(.35, .8), nWarpIter: 2, nOct: h.R(1.6, 3), nContrast: 1.6, scale: h.R(1.1, 2.4), relief: h.R(.55, 1), palScale: h.R(.8, 1.6), rot: h.R(-180, 180), irid: h.chance(.4) ? h.R(.3, .8) : 0, iridScale: h.R(.6, 2) }, { mat: 'Polished chrome', name: 'Chrome' });
      return { palettes: [pal], layers: [L], light: { env: h.pick([0, 1, 5, 5, 3]), envRot: h.R(-180, 180), envInt: h.R(.9, 1.4) }, fx: { bloom: h.R(.15, .4), bloomThr: .8, contrast: 1.1, grain: .05, vig: .3, tonemap: 1 } };
    } },
    aurora: { name: 'Aurora', make(h) {
      const sky = Color.harmony({ hue: h.R(210, 280), type: 'Analogous', stops: 4, chroma: .09, lMin: .03, lMax: .3 }), glow = h.pal('vivid');
      return { palettes: [sky, glow], bg: '#02030a', layers: [
        layer('gradient', { gType: 0, palMode: 0, gNoise: .2 }, { name: 'Night sky' }),
        layer('noise', { nBasis: 0, nOct: 4, nWarp: h.R(.2, .5), nContrast: h.R(2, 2.8), rot: 90 + h.R(-14, 14), stretch: h.R(1.6, 2.6), scale: h.R(.8, 1.5), opacity: h.R(.7, 1), mask: 2, maskSize: .5, maskFeather: .9, maskY: h.R(-.1, .2), maskInv: 1, emit: .25, vBias: -1 }, { blend: 2, palette: 1, name: 'Curtains', mod: { opacity: [.5, 0, 0, 0] } }),
        layer('noise', { nBasis: 1, nOct: 3, nWarp: .3, nContrast: 2.2, rot: 90 + h.R(-10, 10), stretch: 2.4, scale: 1.2, opacity: .45, palOff: .2, mask: 3, maskSize: .3, maskFeather: 1, maskY: .1, vBias: -1.4 }, { blend: 2, palette: 1, name: 'Rays' }),
        layer('stars', { stDensity: h.R(.2, .4), stSize: .7, stGlow: .6, stFlare: .1, scale: h.R(.7, 1.2) }, { blend: 8, solid: '#dfe8ff', name: 'Stars' })
      ], fx: { bloom: h.R(.4, .8), bloomThr: .55, grain: .08, vig: .35 } };
    } },
    lowPoly: { name: 'Low-Poly Crystal', make(h) {
      const pal = h.pal(h.pick(['night', 'vivid', 'vivid']));
      return { palettes: [pal], layers: [layer('lowpoly', { scale: h.R(.8, 2.2), lpJitter: h.R(.6, .95), lpVar: h.R(.8, 2.6), lpRand: h.R(.1, .32), lpEdge: h.chance(.25) ? h.R(.2, .5) : 0, lit: h.R(.6, .95), relief: h.R(.5, 1), rot: h.R(-30, 30) }, { mat: h.pick(['Satin', 'Glossy plastic', 'Matte paper']), name: 'Facets' })], fx: { vig: h.R(.15, .4), grain: .06 } };
    } },
    bokeh: { name: 'Bokeh Night', make(h) {
      const bgp = h.pal('deep'), lights = h.pal('vivid');
      return { palettes: [bgp, lights], bg: palHex(bgp, 0), layers: [
        layer('gradient', { gType: 5, gPoints: 5, gSharp: 2.2, palScale: .8 }, { name: 'Backdrop' }),
        layer('shapes', { sShape: h.pick([0, 0, 0, 4]), sSize: h.R(.8, 1.3), sSizeVar: .5, sSoft: h.R(.12, .4), sLayers: 4, sDepth: .8, sFill: h.R(.3, .55), sAlphaVar: .7, scale: h.R(.9, 1.6), opacity: h.R(.45, .75), sGrad: .5 }, { blend: 2, palette: 1, name: 'Bokeh' }),
        layer('shapes', { sShape: 1, sSize: .9, sSizeVar: .6, sSoft: .1, sRing: .08, sLayers: 2, sFill: .25, scale: 1.3, opacity: .35 }, { blend: 8, palette: 1, name: 'Rings' })
      ], fx: { bloom: h.R(.4, .8), bloomThr: .6, grain: .1, vig: .4, ca: h.R(0, .2) } };
    } },
    topoPaper: { name: 'Topographic', make(h) {
      const pal = h.pal(h.pick(['night', 'vivid', 'pastel'])), lines = h.chance(.3);
      if (lines) return { palettes: [pal], bg: palHex(pal, .04), layers: [
        layer('gradient', { gType: 1, palScale: .35, palMode: 0, scale: 1.4 }, { name: 'Ground' }),
        layer('contour', { ctFill: 0, ctLines: h.I(14, 32), ctWidth: h.R(.7, 1.6), ctOct: h.R(2, 3.5), ctWarp: h.R(.2, .7), scale: h.R(.9, 1.8), palOff: .35, palScale: .65, emit: .3 }, { name: 'Contours' })], fx: { bloom: .25, grain: .1, vig: .35 } };
      return { palettes: [pal], layers: [layer('contour', { ctFill: 1, ctLines: h.I(7, 16), ctOct: h.R(2, 3.6), ctWarp: h.R(.2, .7), ctInk: h.R(0, .25), ctShade: h.R(.4, .8), scale: h.R(.9, 2), relief: h.R(.55, 1), rot: h.R(-180, 180) }, { mat: 'Matte paper', name: 'Terraces' })], fx: { grain: .14, vig: .2 } };
    } },
    paperCut: { name: 'Paper Cut', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night', 'pastel'])), n = h.I(4, 7), seed = h.seed(), sc = h.R(1.1, 2.2), rev = h.chance(.5), layers = [];
      const col = t => palHex(pal, rev ? 1 - t : t), ang = h.R(-110, -50), ox = h.R(-.2, .2), oy = h.R(-.15, .15);
      for (let i = 0; i < n; i++) layers.push(layer('noise', { nOct: h.R(2, 3.2), nWarp: .25, nContrast: 1.5, scale: sc, ox, oy, cut: 1, cutLevel: .3 + i * (.42 / n), cutSoft: .002, bevel: .8, bevelW: .012, shOp: .5, shDist: .014, shBlur: .03, shAng: ang, relief: .5, microAmt: .3 }, { seed, solid: col((i + 1) / n), mat: 'Matte paper', name: 'Sheet ' + (i + 1) }));
      return { palettes: [pal], bg: col(0), layers, keepSeeds: true, fx: { grain: .12, vig: .2 } };
    } },
    glassOrbs: { name: 'Glass Drops', make(h) {
      const pal = h.pal(h.pick(['vivid', 'vivid', 'night']));
      return { palettes: [pal], layers: [
        layer('gradient', { gType: 5, gPoints: h.I(5, 8), gSharp: h.R(2, 3), gNoise: .25 }, { name: 'Backdrop' }),
        layer('stripes', { lnMode: h.pick([0, 1, 4]), lnDuty: .12, scale: h.R(.6, 1.4), rot: h.R(-45, 45), opacity: .22, lnVar: 0 }, { blend: 4, solid: '#ffffff', name: 'Guide lines' }),
        layer('blobs', { bCount: h.I(5, 10), bSize: h.R(.6, 1.15), bSizeVar: .6, bSmooth: h.R(.3, .8), bSpread: h.R(.7, 1), shOp: .3, shDist: .02, shBlur: .05, sat: .6, bri: 1.25, refract: h.R(.04, .09), relief: .8 }, { mat: 'Clear glass', name: 'Glass' })
      ], fx: { bloom: .25, bloomThr: .85, ca: .08, grain: .06, vig: .2 } };
    } },
    neonStrings: { name: 'Neon Waveform', make(h) {
      const pal = h.pal('vivid');
      return { palettes: [pal], bg: '#04040a', layers: [
        layer('gradient', { gType: 1, palScale: .2, palMode: 0, bri: .35, scale: 1.3 }, { name: 'Glow floor' }),
        layer('strings', { sgCount: h.I(22, 48), sgAmp: h.R(.9, 2), sgFreq: h.R(1, 2.6), sgFocus: h.R(.6, 2), sgCoh: h.R(.06, .2), sgWidth: h.R(.7, 1.4), sgGlow: h.R(.3, .8), sgRidge: h.chance(.5) ? 1 : 0, sgOcc: 1, sgSpread: h.R(.75, 1), emit: h.R(.6, 1.4), palScale: 1, oy: h.R(-.05, .08) }, { name: 'Waveform' })
      ], fx: { bloom: h.R(.5, 1), bloomThr: .5, bloomRad: .7, grain: .1, vig: .45 } };
    } },
    stainedGlass: { name: 'Stained Glass', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night']));
      return { palettes: [pal], layers: [
        layer('cells', { cMode: h.pick([0, 0, 3]), scale: h.R(.8, 1.9), cEdge: h.R(.02, .045), cSeam: .92, cCoh: h.R(.3, .7), cCohScale: h.R(.8, 2.5), cBevel: h.R(.06, .16), cVar: .5, relief: .45 }, { mat: h.pick(['Ceramic glaze', 'Glossy plastic']), name: 'Panes' }),
        layer('gradient', { gType: 1, scale: h.R(.7, 1.2), ox: h.R(-.4, .4), oy: h.R(-.2, .2), opacity: .55, invert: 1 }, { blend: 4, solid: '#ffffff', name: 'Backlight' })
      ], fx: { bloom: .2, grain: .07, vig: .4 } };
    } },
    meshGradient: { name: 'Mesh Gradient', make(h) {
      const pal = h.pal(h.pick(['vivid', 'vivid', 'pastel', 'night'])), pal2 = h.pal('vivid');
      const layers = [layer('gradient', { gType: 5, gPoints: h.I(4, 8), gSharp: h.R(1.8, 3.2), gNoise: h.R(.1, .5), gNoiseScale: h.R(.6, 1.6) }, { name: 'Mesh' })];
      if (h.chance(.5)) layers.push(layer('gradient', { gType: 5, gPoints: 5, gSharp: 2.4, gNoise: .3, opacity: h.R(.3, .6) }, { blend: h.pick([3, 4, 2]), palette: 1, name: 'Glow' }));
      return { palettes: [pal, pal2], layers, fx: { grain: h.R(.14, .26), grainSize: 1.4, vig: 0 } };
    } },
    flowField: { name: 'Flow Field', make(h) {
      const pal = h.pal(h.pick(['night', 'vivid', 'deep']));
      return { palettes: [pal], layers: [layer('flow', { fScale: h.R(.7, 2.2), fLen: h.R(.8, 2), fStreak: h.R(18, 60), fContrast: h.R(1.2, 2), fBlend: h.R(.25, .6), fSteps: 20, scale: h.R(.9, 1.6), palScale: h.R(1, 1.8), relief: h.R(.4, .75), lit: .8 }, { mat: h.pick(['Satin', 'Velvet', 'Oil on canvas', 'Brushed metal']), name: 'Flow' })], fx: { contrast: 1.08, grain: .07, vig: .3 } };
    } },
    nebula: { name: 'Nebula', make(h) {
      const deep = h.pal('deep'), hot = h.pal('vivid');
      return { palettes: [deep, hot], bg: '#000003', layers: [
        layer('noise', { nWarp: h.R(.5, .85), nWarpIter: 3, nOct: 6, nContrast: 2.1, scale: h.R(1, 1.8), vBias: -.5 }, { name: 'Dust' }),
        layer('noise', { nBasis: 1, nWarp: .6, nOct: 5, nContrast: 2.2, scale: h.R(1.2, 2), opacity: h.R(.45, .8), mask: 5, maskSize: .6, maskFeather: .6, vBias: -1.2, emit: .2 }, { blend: 2, palette: 1, name: 'Filaments' }),
        layer('stars', { stDensity: h.R(.3, .5), stSize: .6, stVar: .9, stGlow: .7, stFlare: h.R(.1, .4), stLayers: 4, scale: h.R(.8, 1.2) }, { blend: 8, solid: '#ffffff', name: 'Stars' })
      ], fx: { bloom: h.R(.4, .7), bloomThr: .6, grain: .09, vig: .45, saturation: 1.1 } };
    } },
    geoTiles: { name: 'Geometric Tiles', make(h) {
      const pal = h.pal(h.pick(['night', 'vivid', 'pastel']));
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('tiles', { tPattern: h.pick([0, 2, 2, 3, 3, 4, 6, 7, 7]), scale: h.R(.6, 1.8), tGap: h.R(.02, .09), tRound: h.R(0, .5), tCoh: h.R(.6, .95), tCohScale: h.R(1, 4), tBevel: h.R(.05, .2), tSeam: h.R(.5, .9), tGrad: h.R(-.2, .2), tSizeVar: h.chance(.35) ? h.R(.2, .6) : 0, rot: h.pick([0, 0, 15, 30, 45]), relief: h.R(.4, .8), lit: .85 }, { mat: h.pick(['Satin', 'Glossy plastic', 'Ceramic glaze', 'Matte paper']), name: 'Tiles', mod: h.chance(.5) ? { tGap: [h.R(.2, .5), 0, 0, 0] } : {} })], fx: { vig: h.R(.2, .45), grain: .06 } };
    } },
    mandala: { name: 'Kaleidoscope', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night'])), t = h.pick(['noise', 'cells', 'waves', 'flow']);
      const p = { sym: 4, symN: h.pick([5, 6, 8, 10, 12, 16]), scale: h.R(.7, 1.6), ox: h.R(-.3, .3), oy: h.R(-.3, .3), relief: h.R(.4, .8), palScale: h.R(1.2, 2.4), twist: h.R(-1.2, 1.2) };
      if (t == 'noise') Object.assign(p, { nWarp: .6, nContrast: 2 }); if (t == 'cells') Object.assign(p, { cMode: h.pick([0, 3, 4]), cCoh: .4 });
      return { palettes: [pal], layers: [layer(t, p, { mat: h.pick(['Hammered foil', 'Pearl', 'Ceramic glaze', 'Holographic foil']), name: 'Mandala' })], light: { env: h.pick([0, 1, 5]) }, fx: { bloom: .3, vig: .5, grain: .06 } };
    } },
    fractal: { name: 'Fractal Bloom', make(h) {
      const pal = h.pal(h.pick(['night', 'vivid', 'deep'])), c = h.pick([[-.8, .156], [-.4, .6], [.285, .01], [-.70176, -.3842], [-.835, -.2321], [-.7269, .1889], [.355, .355], [-.75, .11], [-.1, .651]]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('fractal', { frType: 0, frCx: c[0], frCy: c[1], frIter: 180, frColor: h.pick([0, 0, 2]), scale: h.R(.9, 1.7), rot: h.R(-180, 180), palScale: h.R(1.5, 3.5), palMode: 2, relief: .5, emit: .15, lit: .5 }, { mat: 'Glossy plastic', name: 'Julia set' })], fx: { bloom: h.R(.3, .6), bloomThr: .65, vig: .4, grain: .05 } };
    } },
    ripple: { name: 'Ripple Pool', make(h) {
      const pal = h.pal(h.pick(['night', 'pastel', 'vivid']));
      return { palettes: [pal], layers: [layer('waves', { wMode: h.pick([0, 0, 2]), wCount: h.I(2, 4), wFreq: h.R(3.5, 9), wDecay: h.R(0, .6), wSharp: h.R(-.3, 1), wDetune: .2, relief: h.R(.4, .7), palScale: h.R(.9, 1.5), scale: h.R(.9, 1.5) }, { mat: h.pick(['Pearl', 'Liquid', 'Satin', 'Wax / jade']), name: 'Ripples' })], fx: { bloom: .15, vig: .3, grain: .05 } };
    } },
    sunburst: { name: 'Retro Sunburst', make(h) {
      const pal = h.pick([Color.fromHexList(...PALETTES[22]), Color.fromHexList(...PALETTES[16]), Color.fromHexList(...PALETTES[9]), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [
        layer('rays', { ryMode: 0, ryCount: h.I(10, 32), ryJitter: h.R(0, .5), ryVar: h.R(.3, .9), ryTwist: h.chance(.3) ? h.R(-.5, .5) : 0, oy: h.R(-.45, 0), ox: h.R(-.3, .3), palScale: 1 }, { name: 'Rays' }),
        layer('stripes', { lnMode: 4, lnDuty: h.R(.3, .7), scale: h.R(1.2, 2.5), oy: h.R(-.45, 0), opacity: .18, lnVar: 0 }, { blend: 3, solid: '#ffffff', name: 'Rings' }),
        layer('gradient', { gType: 1, scale: 1.3, opacity: .5 }, { blend: 4, solid: '#ffffff', name: 'Hot spot' })
      ], fx: { grain: h.R(.2, .32), grainSize: 1.6, halftone: h.chance(.5) ? h.R(.15, .35) : 0, htSize: 7, vig: .3, fade: .15 } };
    } },
    holoFoil: { name: 'Holo Foil', make(h) {
      const pal = h.pick([Color.fromHexList(...PALETTES[6]), Color.fromHexList(...PALETTES[35]), h.pal('pastel')]);
      return { palettes: [pal], layers: [layer('noise', { nOct: h.R(1.8, 3), nWarp: h.R(.4, .8), nContrast: 1.6, scale: h.R(1, 2.2), relief: h.R(.4, .8), iridScale: h.R(1.4, 3.2), rot: h.R(-180, 180) }, { mat: 'Holographic foil', name: 'Foil' })], light: { env: 4, envInt: 1.2 }, fx: { bloom: .2, ca: .1, grain: .08, vig: .25 } };
    } },
    inkWater: { name: 'Ink in Water', make(h) {
      const ink = h.pal(h.pick(['vivid', 'night'])), paper = h.pick(['#f3efe6', '#eef1f4', '#f6ead9', '#e9efe8']);
      const mk = (o, hue, name) => layer('noise', { nWarp: h.R(.8, 1), nWarpIter: 3, nOct: 5, nContrast: 1.9, scale: h.R(1.2, 2.2), cut: 1, cutLevel: h.R(.5, .6), cutSoft: h.R(.1, .2), opacity: o, hue, palOff: .15, palScale: .7, palMode: 0, invert: 1, sat: 1.2 }, { blend: 1, name });
      return { palettes: [ink], bg: paper, layers: [mk(.95, 0, 'Ink'), mk(.7, h.R(25, 70), 'Second ink'),
        layer('noise', { nOct: 2, scale: 3, opacity: .1, micro: 3, microAmt: .6, lit: 1, relief: .1, rough: 1, spec: 0, envRef: 0 }, { blend: 1, solid: '#ffffff', name: 'Paper tooth' })], fx: { grain: .16, vig: .12, fade: .08 } };
    } },
    silkFolds: { name: 'Silk Folds', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night', 'deep']));
      return { palettes: [pal], layers: [layer('ribbons', { rMode: 2, rCount: h.I(5, 12), rAmp: h.R(.5, 1.3), rFreq: h.R(.5, 1.6), rThick: h.R(.05, .3), rTwist: h.R(.3, 1.6), rShade: h.R(.5, .9), rot: h.R(-180, 180), scale: h.R(.8, 1.5), relief: h.R(.5, .9), warp: h.R(0, .3) }, { mat: h.pick(['Satin', 'Velvet', 'Pearl']), name: 'Silk' })], fx: { vig: .3, grain: .05, bloom: .1 } };
    } },
    ribbonTwist: { name: 'Twisting Ribbons', make(h) {
      const bgp = h.pal(h.pick(['deep', 'pastel'])), pal = h.pal('vivid');
      return { palettes: [bgp, pal], layers: [
        layer('gradient', { gType: 5, gPoints: 4, palScale: .7 }, { name: 'Backdrop' }),
        layer('ribbons', { rMode: 1, rCount: h.I(3, 7), rThick: h.R(.9, 1.7), rTwist: h.R(.6, 1.6), rAmp: h.R(.6, 1.4), rFreq: h.R(.4, 1), rSpread: h.R(.5, 1), rShade: .8, rShadow: .6, shOp: .35, shDist: .02, shBlur: .05, rot: h.R(-30, 30), relief: .7, lit: .85 }, { palette: 1, mat: h.pick(['Glossy plastic', 'Satin', 'Pearl']), name: 'Ribbons' })
      ], fx: { vig: .25, grain: .06, bloom: .12 } };
    } },
    opArt: { name: 'Op-Art Lines', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night']));
      return { palettes: [pal], bg: palHex(pal, .02), mods: [{ type: h.pick([3, 0, 7]), scale: h.R(.8, 2), contrast: 2 }], layers: [
        layer('stripes', { lnMode: h.pick([0, 0, 4, 2]), lnDuty: .45, lnWave: h.R(.3, 1.1), lnWaveFreq: h.R(.5, 2), lnVar: h.R(.3, 1), scale: h.R(.7, 1.6), rot: h.R(-60, 60), warp: h.R(0, .35), lit: .7, relief: .6, palOff: .25, palScale: .75 }, { mat: 'Satin', name: 'Lines', mod: { lnDuty: [h.R(.5, .9), 0, 0, 0] } })
      ], fx: { vig: .35, grain: .08 } };
    } },
    dew: { name: 'Bubble Wrap', make(h) {
      const pal = h.pal(h.pick(['vivid', 'pastel', 'night']));
      return { palettes: [pal], layers: [
        layer('gradient', { gType: 5, gPoints: 6, gNoise: .3 }, { name: 'Backdrop' }),
        layer('cells', { cMode: 4, scale: h.R(.6, 1.5), cJitter: h.R(.5, 1), cVar: .3, cCoh: .8, relief: .9, refract: h.R(.03, .07), sat: .7, bri: 1.2 }, { mat: 'Clear glass', name: 'Lenses' })
      ], fx: { bloom: .2, ca: .06, vig: .25, grain: .05 } };
    } },
    lavaLamp: { name: 'Lava Lamp', make(h) {
      const deep = h.pal('deep'), hot = h.pal('vivid');
      const blob = (o, bl, sc) => layer('blobs', { bCount: h.I(5, 9), bSize: h.R(.7, 1.3), bSizeVar: .6, bSmooth: h.R(.6, 1), bSpread: h.R(.7, 1), bEdge: h.R(.45, .9), bInner: h.R(.4, .8), scale: sc, opacity: o, emit: .05, drift: .25 }, { blend: bl, palette: 1, name: 'Wax' });
      return { palettes: [deep, hot], bg: palHex(deep, 0), layers: [layer('gradient', { gType: 5, gPoints: 4, palScale: .6 }, { name: 'Lamp' }), blob(.85, 2, h.R(1, 1.4)), blob(.3, 2, h.R(.6, .9))], fx: { bloom: h.R(.25, .45), bloomThr: .7, grain: .08, vig: .4 } };
    } },
    frostedPanels: { name: 'Frosted Panels', make(h) {
      const pal = h.pal('vivid');
      return { palettes: [pal], layers: [
        layer('gradient', { gType: 5, gPoints: h.I(5, 8), gSharp: 2.6, gNoise: .3 }, { name: 'Colour wash' }),
        layer('shapes', { sShape: 0, sSize: 1.2, sSizeVar: .4, sSoft: .3, sLayers: 2, sFill: .4, scale: 1.8, opacity: .7 }, { blend: 2, name: 'Glow spots' }),
        layer('tiles', { tPattern: h.pick([0, 0, 2, 6]), scale: h.R(2, 3.6), tGap: h.R(.04, .09), tRound: h.R(.2, .5), tSizeVar: h.R(0, .5), tDrop: h.R(.1, .35), tCut: 1, tBevel: .05, shOp: .3, shDist: .012, shBlur: .04, sat: .5, bri: 1.25, relief: .3, rot: h.pick([0, 0, 12, -8]) }, { mat: 'Frosted glass', name: 'Panels' })
      ], fx: { bloom: .15, grain: .07, vig: .2 } };
    } },
    neonGrid: { name: 'Neon Grid', make(h) {
      const pal = h.pick([PAL('Synthwave'), PAL('Neon Tokyo'), h.pal('vivid')]);
      return { palettes: [pal], bg: '#04020c', layers: [
        layer('gradient', { gType: 0, palScale: .3, palMode: 0, bri: .5 }, { name: 'Horizon' }),
        layer('stripes', { lnMode: 1, lnDuty: h.R(.03, .07), scale: h.R(1.1, 2), warp: h.R(.15, .5), warpScale: h.R(.8, 2), rot: h.R(-20, 20), emit: 1.6, palOff: .35, palScale: .65, lnVar: .8, lnGrad: .6, mask: 1, maskSize: .75, maskFeather: .7 }, { name: 'Grid', blend: 8 }),
        layer('stripes', { lnMode: 4, lnDuty: .05, scale: h.R(.4, .8), emit: 1.2, opacity: .7, palOff: .5, lnVar: 1, oy: h.R(-.2, .2) }, { name: 'Rings', blend: 8 })
      ], fx: { bloom: h.R(.6, 1), bloomThr: .45, bloomRad: .75, grain: .1, vig: .5, ca: .1 } };
    } },
    confetti: { name: 'Confetti', make(h) {
      const pal = h.pick([PAL('Candy Shop'), PAL('Retro Print'), PAL('Risograph'), h.pal('vivid')]), bg = h.pick(['#f6f1e7', '#fdf6ec', '#eef2f3', '#1c1b22']);
      const sh = (s, sc) => layer('shapes', { sShape: s, sSize: h.R(.35, .6), sSizeVar: .6, sSoft: 0, sLayers: 2, sDepth: 0, sFill: h.R(.3, .55), sRotVar: 1, sCoh: 0, sAlphaVar: 0, sRing: .25, scale: sc, shOp: .22, shDist: .008, shBlur: .012 }, { name: 'Pieces' });
      return { palettes: [pal], bg, layers: [sh(h.pick([2, 3, 8]), h.R(.9, 1.4)), sh(h.pick([7, 6, 1]), h.R(1.2, 1.8)), sh(0, h.R(1.6, 2.4))], fx: { grain: .1, vig: .08 } };
    } },
    carbonWeave: { name: 'Carbon Weave', make(h) {
      const pal = h.pick([PAL('Carbon'), PAL('Graphite'), PAL('Indigo Dye')]);
      return { palettes: [pal], bg: '#050506', layers: [
        layer('tiles', { tPattern: 4, scale: h.R(3, 5.5), tGap: .02, tRound: .1, tBevel: .35, tCoh: 0, tGrad: h.R(.6, 1), tSeam: .9, relief: .7, palScale: .9 }, { mat: h.pick(['Glossy plastic', 'Anodized aluminium']), name: 'Weave' }),
        layer('gradient', { gType: 1, scale: 1.4, ox: h.R(-.4, .4), oy: h.R(-.2, .3), opacity: .6, invert: 1 }, { blend: 4, solid: '#ffffff', name: 'Sheen' })
      ], fx: { vig: .5, grain: .06, contrast: 1.12 } };
    } },
    oilSlick: { name: 'Oil Slick', make(h) {
      return { palettes: [PAL('Carbon')], bg: '#020203', layers: [layer('noise', { nOct: h.R(1.6, 2.6), nWarp: h.R(.6, .95), nWarpIter: 3, nContrast: 1.4, scale: h.R(1.2, 2.4), relief: h.R(.5, .9), irid: 1, iridScale: h.R(2.2, 3.6), metal: .9, rough: .12, microAmt: 0, rot: h.R(-180, 180) }, { mat: 'Holographic foil', name: 'Slick' })], light: { env: h.pick([0, 4]), envInt: 1.3 }, fx: { bloom: .2, vig: .45, grain: .06, saturation: 1.2 } };
    } },
    blueprint: { name: 'Blueprint', make(h) {
      const ink = h.pick(['#cfe4ff', '#e8f1ff', '#bfe9ff']), bg = h.pick(['#0d2a52', '#10335f', '#0b2440', '#1a2a3a']);
      return { palettes: [PAL('Indigo Dye')], bg, layers: [
        layer('stripes', { lnMode: 1, lnDuty: .02, scale: 1.2, opacity: .22 }, { solid: ink, name: 'Fine grid' }),
        layer('stripes', { lnMode: 1, lnDuty: .012, scale: 6, opacity: .35 }, { solid: ink, name: 'Major grid' }),
        layer('contour', { ctFill: 0, ctLines: h.I(12, 26), ctWidth: h.R(.6, 1.1), ctOct: h.R(2, 3), ctWarp: h.R(.2, .6), scale: h.R(1, 1.8), opacity: .9 }, { solid: ink, name: 'Survey lines' }),
        layer('shapes', { sShape: 6, sSize: .12, sSizeVar: 0, sLayers: 1, sFill: .25, sJitter: 0, scale: .75, opacity: .7 }, { solid: ink, name: 'Registration marks' })
      ], fx: { vig: .35, grain: .12, fade: .1 } };
    } },
    terrazzo: { name: 'Terrazzo', make(h) {
      const pal = h.pick([PAL('Retro Print'), PAL('Terracotta'), PAL('Risograph'), PAL('Desert Dusk'), h.pal('vivid')]), bg = h.pick(['#f2ece1', '#ebe5da', '#e9ecea', '#2a2a2e']);
      const chips = (sc, e) => layer('cells', { cMode: 0, scale: sc, cJitter: 1, cEdge: e, cCut: 1, cCoh: 0, cBevel: .03, relief: .2, lit: .5, warp: .15, warpScale: 6 }, { mat: 'Polished stone', name: 'Chips' });
      return { palettes: [pal], bg, layers: [chips(h.R(2, 3), h.R(.16, .24)), chips(h.R(.7, 1.2), h.R(.2, .28))], fx: { grain: .09, vig: .1 } };
    } },
    risoBands: { name: 'Riso Bands', make(h) {
      const pal = h.pick([PAL('Risograph'), PAL('Retro Print'), PAL('Citrus Pop'), PAL('Peach Sorbet'), h.pal('vivid')]);
      return { palettes: [pal], layers: [layer('gradient', { gType: h.pick([0, 0, 1, 4]), gSteps: h.I(5, 9), gNoise: h.R(.5, 1), gNoiseScale: h.R(.5, 1.3), rot: h.R(-180, 180), scale: h.R(.8, 1.3) }, { name: 'Bands' }),
        layer('stripes', { lnMode: 2, lnDuty: .45, scale: h.R(4, 7), opacity: .12, lnVar: 0 }, { blend: 1, solid: '#000000', name: 'Screen dots' })], fx: { grain: h.R(.22, .32), grainSize: 1.5, fade: .12, vig: .1 } };
    } },
    caustics: { name: 'Caustics', make(h) {
      const pal = h.pick([PAL('Lagoon'), PAL('Ocean Depth'), PAL('Arctic'), PAL('Aurora Borealis')]);
      const net = (sc, o) => layer('cells', { cMode: 2, cBevel: h.R(.05, .09), cJitter: 1, scale: sc, warp: h.R(.4, .7), warpScale: h.R(1.5, 3), vBias: -1.2, opacity: o, palOff: .2, palMode: 0, drift: .3 }, { blend: 8, name: 'Light net' });
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('gradient', { gType: 0, rot: h.R(-30, 30), palScale: .6, palMode: 0 }, { name: 'Water' }), net(h.R(.5, .8), .6), net(h.R(.9, 1.3), .3)], fx: { bloom: h.R(.2, .4), bloomThr: .7, vig: .4, grain: .06 } };
    } },
    kintsugi: { name: 'Kintsugi', make(h) {
      const stone = h.pick([PAL('Carbon'), PAL('Graphite'), PAL('Indigo Dye'), PAL('Emerald City')]);
      return { palettes: [stone], bg: '#060607', layers: [
        layer('noise', { nWarp: h.R(.5, .8), nWarpIter: 2, nOct: 5, nContrast: 1.6, scale: h.R(1, 1.8), palScale: .75, relief: .2 }, { mat: 'Polished stone', name: 'Stone' }),
        layer('cells', { cMode: 2, cBevel: h.R(.06, .09), scale: h.R(.45, .8), cJitter: 1, warp: h.R(.2, .45), warpScale: h.R(2, 5), cut: 1, cutLevel: .3, cutSoft: .03, bevel: .8, bevelW: .3, relief: .8, emit: .12 }, { solid: h.pick(['#d9a520', '#e2b33a', '#c9c9cf']), mat: 'Polished chrome', name: 'Gold seams' })
      ], light: { env: 1 }, fx: { bloom: .25, bloomThr: .7, vig: .45, grain: .06 } };
    } },
    deepField: { name: 'Deep Field', make(h) {
      const pal = h.pal('deep');
      return { palettes: [pal, h.pal('vivid')], bg: '#000002', layers: [layer('gradient', { gType: 1, scale: h.R(1.2, 2), ox: h.R(-.5, .5), oy: h.R(-.3, .3), palScale: .5, invert: 1, palMode: 0 }, { name: 'Glow' }),
        layer('stars', { stDensity: h.R(.35, .6), stSize: .5, stVar: .95, stGlow: .5, stFlare: 0, stLayers: 4, scale: h.R(.6, 1) }, { blend: 8, solid: '#ffffff', name: 'Far stars' }),
        layer('stars', { stDensity: h.R(.08, .16), stSize: 1.6, stVar: .6, stGlow: 1.4, stFlare: h.R(.4, .9), stLayers: 2, scale: h.R(1.4, 2.2) }, { blend: 8, palette: 1, name: 'Near stars' })], fx: { bloom: h.R(.5, .9), bloomThr: .55, vig: .4, grain: .08 } };
    } },
    plasma: { name: 'Plasma Globe', make(h) {
      const pal = h.pal('vivid');
      return { palettes: [pal], bg: '#020108', layers: [
        layer('rays', { ryMode: 1, ryCount: h.I(26, 70), ryTwist: h.R(-1.6, 1.6), ryVar: 1, rySoft: h.R(.3, .7), ryFall: h.R(.8, 1.6), ryCut: 1, warp: h.R(.3, .7), warpScale: h.R(2, 5), emit: 1.2, palOff: .3, drift: .4 }, { blend: 8, name: 'Filaments' }),
        layer('rays', { ryMode: 1, ryCount: h.I(9, 18), ryTwist: h.R(-.8, .8), ryVar: 1, rySoft: .2, ryFall: 2, ryCut: 1, warp: .5, warpScale: 3, emit: 1.5, opacity: .8 }, { blend: 8, name: 'Arcs' }),
        layer('gradient', { gType: 1, scale: h.R(.25, .4), invert: 1, emit: 1.5, palMode: 0, vBias: -1.2 }, { blend: 8, name: 'Core' })
      ], fx: { bloom: h.R(.7, 1.1), bloomThr: .45, bloomRad: .8, vig: .5, grain: .08 } };
    } },
    isoBlocks: { name: 'Isometric Blocks', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night', 'pastel']));
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('tiles', { tPattern: 7, scale: h.R(.7, 1.7), tGap: 0, tShade: h.R(.6, 1), tCoh: h.R(.75, .95), tCohScale: h.R(1, 3), tSeam: .3, lit: .35, relief: .5, rot: h.pick([0, 0, 30, 90]) }, { mat: 'Matte paper', name: 'Blocks', mod: h.chance(.4) ? { palOff: [0, h.R(.2, .4), 0, 0] } : {} })], fx: { vig: .3, grain: .08 } };
    } },
    smoke: { name: 'Smoke', make(h) {
      const pal = h.pick([PAL('Ink'), PAL('Graphite'), PAL('Glacier'), h.pal('night')]);
      const wisp = (o, sc, bl) => layer('noise', { nWarp: h.R(.85, 1), nWarpIter: 3, nOct: 6, nContrast: 1.9, vBias: h.R(-1.6, -1), scale: sc, opacity: o, mask: 1, maskSize: h.R(.6, .9), maskFeather: .8, maskX: h.R(-.3, .3), stretch: h.R(-.4, .4), rot: h.R(-180, 180), drift: .2 }, { blend: bl, name: 'Wisps' });
      return { palettes: [pal], bg: '#030304', layers: [wisp(1, h.R(1, 1.6), 2), wisp(.55, h.R(.6, .9), 2)], fx: { grain: .1, vig: .5, contrast: 1.1 } };
    } },
    molten: { name: 'Molten', make(h) {
      const pal = h.pick([PAL('Ember'), PAL('Blood Moon'), PAL('Infrared'), PAL('Gold Leaf')]);
      return { palettes: [pal], bg: '#040101', layers: [
        layer('cells', { cMode: 2, cBevel: h.R(.1, .2), scale: h.R(.6, 1.3), cJitter: 1, warp: h.R(.2, .4), warpScale: 4, emit: h.R(1.2, 1.9), vBias: -.6, palScale: 1 }, { name: 'Cracks' }),
        layer('noise', { nOct: 5, nContrast: 2, scale: 2.5, opacity: .55, relief: .6 }, { blend: 1, solid: '#bdb6b0', mat: 'Clay', name: 'Crust' })
      ], fx: { bloom: h.R(.6, 1), bloomThr: .5, vig: .45, grain: .08, tonemap: 1 } };
    } },
    velvetWaves: { name: 'Velvet Waves', make(h) {
      const pal = h.pal(h.pick(['deep', 'night']));
      return { palettes: [pal], layers: [layer('waves', { wMode: 1, wCount: h.I(2, 4), wFreq: h.R(1.5, 3.5), wDetune: .5, wSharp: h.R(-.5, .3), warp: h.R(.2, .5), warpScale: h.R(.6, 1.5), relief: h.R(.6, 1), palScale: h.R(.8, 1.3) }, { mat: h.pick(['Velvet', 'Rubber', 'Satin']), name: 'Folds' })], fx: { vig: .4, grain: .07 } };
    } },
    pixelMosaic: { name: 'Pixel Mosaic', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night']));
      return { palettes: [pal], view: { mosaic: h.I(24, 64) }, layers: [layer('noise', { nOct: 3, nWarp: .5, nContrast: 2, scale: h.R(.8, 1.6), palScale: h.R(1, 1.8) }, { name: 'Field' })], fx: { grain: .1, vig: .25 } };
    } },
    crystalShards: { name: 'Crystal Shards', make(h) {
      const pal = h.pal('vivid');
      return { palettes: [pal], layers: [layer('gradient', { gType: 5, gPoints: 6, gNoise: .3 }, { name: 'Backdrop' }),
        layer('stripes', { lnMode: 0, lnDuty: .3, scale: h.R(.8, 1.6), rot: h.R(-60, 60), opacity: .3, lnVar: 0 }, { blend: 4, solid: '#ffffff', name: 'Light bars' }),
        layer('lowpoly', { scale: h.R(.5, 1.1), lpJitter: .9, lpRand: .3, relief: 1, refract: h.R(.05, .1), sat: .6, bri: 1.2 }, { mat: 'Clear glass', name: 'Shards' })], fx: { bloom: .2, ca: h.R(.1, .25), vig: .25, grain: .05 } };
    } },
    /* ---- node-graph styles ---- */
    agate: { name: 'Agate Slice', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night']));
      return { palettes: [pal], layers: [layer('graph', { palScale: h.R(1.4, 2.6), palMode: 2, relief: .3, scale: h.R(.8, 1.3), ox: h.R(-.3, .3) }, { graph: Graph.jitter(Graph.template('Agate rings'), h, .6, .7), mat: h.pick(['Polished stone', 'Ceramic glaze']), name: 'Agate' })], fx: { vig: .35, grain: .05, bloom: .1 } };
    } },
    halftoneDrift: { name: 'Halftone Drift', make(h) {
      const pal = h.pick([PAL('Risograph'), PAL('Retro Print'), h.pal('vivid')]), g = Graph.jitter(Graph.template('Halftone drift'), h, .5, .6);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('gradient', { gType: 0, rot: h.R(-180, 180), palOff: .45, palScale: .55, palMode: 0 }, { name: 'Paper' }), layer('graph', { palScale: .6, palMode: 0, shOp: .2, shDist: .006, shBlur: .01, rot: h.pick([0, 15, 30, 45]) }, { graph: g, name: 'Dots' })], fx: { grain: .2, fade: .1, vig: .1 } };
    } },
    wovenMoire: { name: 'Woven Moiré', make(h) {
      const pal = h.pal(h.pick(['night', 'vivid']));
      return { palettes: [pal], layers: [layer('graph', { relief: h.R(.4, .8), palScale: h.R(.8, 1.4), rot: h.R(-180, 180) }, { graph: Graph.jitter(Graph.template('Woven moiré'), h, .5, .6), mat: h.pick(['Satin', 'Pearl', 'Glossy plastic']), name: 'Weave' })], fx: { vig: .35, grain: .06 } };
    } },
    cellRelief: { name: 'Cell Relief', make(h) {
      const pal = h.pal(h.pick(['vivid', 'pastel', 'night']));
      return { palettes: [pal], layers: [layer('graph', { relief: h.R(.6, 1), scale: h.R(.8, 1.4) }, { graph: Graph.jitter(Graph.template('Cell emboss'), h, .5, .6), mat: h.pick(['Ceramic glaze', 'Glossy plastic', 'Clay']), name: 'Cells' })], fx: { vig: .3, grain: .06 } };
    } },
    crystalMandala: { name: 'Crystal Mandala', make(h) {
      const pal = h.pal('vivid');
      return { palettes: [pal], layers: [layer('graph', { relief: h.R(.5, .9), palScale: h.R(1.2, 2.2), scale: h.R(.8, 1.3) }, { graph: Graph.jitter(Graph.template('Kaleido crystal'), h, .6, .7), mat: h.pick(['Pearl', 'Hammered foil', 'Soap film', 'Pearlescent paint']), name: 'Mandala' })], light: { env: h.pick([0, 1, 5]) }, fx: { bloom: .25, vig: .5, grain: .05 } };
    } },
    ridgeLines: { name: 'Ridge Lines', make(h) {
      const pal = h.pal(h.pick(['night', 'vivid', 'pastel']));
      return { palettes: [pal], layers: [layer('graph', { relief: h.R(.5, .9), scale: h.R(.9, 1.6), rot: h.R(-180, 180) }, { graph: Graph.jitter(Graph.template('Topo ridges'), h, .5, .6), mat: h.pick(['Matte paper', 'Satin', 'Rubber']), name: 'Ridges' })], fx: { vig: .25, grain: .1 } };
    } },
    /* ---- dither, polygon, veins, carpet, subway, can, window, houndstooth, paw, baby ---- */
    ditherHorizon: { name: 'Dithered Horizon', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night'])), f = h.pick([0, 2, 2, 3]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('dither', { dField: f, dMatrix: h.pick([1, 1, 2, 4]), dCells: h.pick([108, 135, 180]), dLevels: h.I(4, 7), dFScale: h.R(.7, 1.4), dContrast: h.R(.95, 1.3), palMode: 0 }, { name: 'Dithered sky' })], fx: { vig: .12, grain: 0 } };
    } },
    ditherPlanet: { name: 'Dither Planet', make(h) {
      const pal = h.pal(h.pick(['night', 'deep', 'vivid']));
      return { palettes: [pal], bg: palHex(pal, 0), layers: [
        layer('dither', { dField: 4, dMatrix: h.pick([1, 2]), dCells: h.pick([135, 180, 216]), dLevels: h.I(4, 6), dFScale: h.R(.85, 1.35), ox: h.R(-.45, .45), oy: h.R(-.12, .12), palMode: 0 }, { name: 'Planet' }),
        layer('stars', { stDensity: .2, stSize: .5, stGlow: .3, stFlare: 0, stLayers: 2, opacity: .7, mask: 1, maskSize: .62, maskFeather: .15, maskInv: 1 }, { blend: 8, solid: '#ffffff', name: 'Stars' })], fx: { vig: .2, grain: 0, bloom: .12 } };
    } },
    polygonWhirl: { name: 'Polygon Whirl', make(h) {
      const pal = h.pal(h.pick(['vivid', 'vivid', 'night'])), n = h.pick([3, 4, 5, 6, 6, 8]), N = h.I(26, 52);
      /* pick the twist that makes the last polygon small enough to close the centre */
      let tw = 1; const c0 = Math.cos(Math.PI / n); while (tw < 180 / n && Math.pow(c0 / Math.cos(Math.PI / n - tw * Math.PI / 180), N) > .03) tw += .1;
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('polygon', { gyMode: 0, gySides: n, gyRings: N, gyTwist: tw * (h.chance(.5) ? 1 : -1), gyAlt: h.pick([0, 0, .25, .5]), gyLine: h.chance(.3) ? h.R(.1, .3) : 0, ox: h.R(-.3, .3), oy: h.R(-.12, .12), relief: h.R(.3, .6), lit: .7, palScale: h.R(1, 1.8) }, { mat: h.pick(['Satin', 'Matte paper', 'Glossy plastic']), name: 'Whirl' })], fx: { vig: .25, grain: .07 } };
    } },
    polygonTunnel: { name: 'Polygon Tunnel', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night'])), ros = h.chance(.35);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [ros ?
        layer('polygon', { gyMode: 2, gySides: h.pick([3, 4, 5, 6]), gyRings: h.I(9, 24), gyTwist: h.R(5, 30), gyAlt: h.R(.3, .8), scale: h.R(1, 1.5), relief: .3, lit: .4 }, { mat: 'Satin', name: 'Rosette' }) :
        layer('polygon', { gyMode: 1, gySides: h.pick([3, 4, 5, 6, 8]), gyRings: h.I(18, 40), gyTwist: h.R(-22, 22), gyAlt: h.pick([0, .3, .7]), ox: h.R(-.2, .2), oy: h.R(-.1, .1), emit: .15 }, { name: 'Tunnel' })], fx: { vig: .35, bloom: h.R(.1, .3), grain: .07 } };
    } },
    leafVeins: { name: 'Leaf Veins', make(h) {
      const pal = h.pick([PAL('Forest Mist'), PAL('Matcha'), PAL('Emerald City'), PAL('Copper Patina'), PAL('Terracotta'), h.pal('vivid')]);
      return { palettes: [pal], layers: [layer('veins', { vnMode: 0, vnDensity: h.R(.7, 1.5), vnWidth: h.R(.8, 1.5), vnLevels: 3, vnWarp: h.R(.2, .6), vnSink: h.chance(.3) ? 1 : 0, rot: h.R(-70, 70), scale: h.R(.9, 1.5), ox: h.R(-.25, .25), relief: h.R(.35, .6), sss: .5, rough: .42 }, { mat: 'Wax / jade', name: 'Leaf' })], fx: { vig: .35, grain: .06 } };
    } },
    marbleVeins: { name: 'Marble Veins', make(h) {
      const stone = h.pick([['Carbon', 0, '#d9a520'], ['Indigo Dye', 0, '#e2b33a'], ['Emerald City', 0, '#f0e2b0'], ['Plum Wine', 0, '#e8c9a0'], ['Opal', 1, '#8a7a6a']]), pal = PAL(stone[0]);
      return { palettes: [pal, h.pick([PAL('Gold Leaf'), PAL('Rose Gold'), PAL('Copper Patina')])], bg: palHex(pal, 0), layers: [
        layer('noise', { nWarp: h.R(.5, .8), nOct: 5, nContrast: 1.5, scale: h.R(.9, 1.5), palScale: stone[1] ? .8 : .5, palMode: 0, relief: .08 }, { mat: 'Polished stone', name: 'Stone' }),
        layer('veins', { vnMode: 1, vnCut: 1, vnDensity: h.R(.7, 1.3), vnWidth: h.R(.6, 1.2), vnLevels: 2, vnWarp: h.R(.5, .9), rot: h.R(-180, 180), relief: .1, opacity: .4 }, { solid: '#ffffff', name: 'Pale veins' }),
        layer('veins', { vnMode: 1, vnCut: 1, vnDensity: h.R(.5, .9), vnWidth: h.R(.8, 1.5), vnLevels: 1, vnWarp: h.R(.5, .9), rot: h.R(-180, 180), relief: .12, rough: .3 }, { solid: stone[2], mat: 'Polished chrome', name: 'Metal veins' })], light: { env: 1 }, fx: { vig: .25, grain: .04, bloom: .1 } };
    } },
    kilim: { name: 'Kilim', make(h) {
      const pal = h.pick([PAL('Terracotta'), PAL('Retro Print'), PAL('Desert Dusk'), PAL('Cobalt & Clay'), PAL('Bauhaus'), h.pal('vivid')]);
      return { palettes: [pal], layers: [layer('carpet', { rgStyle: 1, rgKnots: h.R(130, 210), rgMotif: h.R(.7, 1.3), rgColors: h.I(5, 7), rgPile: .45, rgWear: h.R(.05, .3), relief: .3, palMode: 0, rot: h.pick([0, 0, 0, 90]) }, { mat: 'Velvet', name: 'Flatweave' })], fx: { vig: .22, grain: .07 } };
    } },
    medallionRug: { name: 'Medallion Rug', make(h) {
      const pal = h.pick([PAL('Blood Moon'), PAL('Plum Wine'), PAL('Cobalt & Clay'), PAL('Terracotta'), PAL('Lagoon'), h.pal('vivid')]);
      return { palettes: [pal], layers: [layer('carpet', { rgStyle: h.pick([0, 0, 0, 2]), rgKnots: h.R(150, 230), rgMotif: h.R(.8, 1.25), rgColors: h.I(5, 8), rgPile: .6, rgWear: h.R(.05, .3), relief: .35, palMode: 0 }, { mat: 'Velvet', name: 'Rug' })], fx: { vig: .3, grain: .06 } };
    } },
    shagPile: { name: 'Shag Pile', make(h) {
      const pal = h.pal(h.pick(['vivid', 'pastel', 'night']));
      return { palettes: [pal], layers: [layer('carpet', { rgStyle: 3, rgKnots: h.R(60, 100), rgMotif: h.R(.6, 1.3), rgColors: h.I(4, 7), rgPile: 1, rgVar: .9, rgWear: 0, relief: .7, palMode: 0 }, { mat: 'Velvet', name: 'Shag' })], fx: { vig: .3, grain: .05 } };
    } },
    subwayMap: { name: 'Subway Map', make(h) {
      const dark = h.chance(.45), pal = h.pick([PAL('Bauhaus'), PAL('Retro Print'), PAL('Citrus Pop'), PAL('Coral Reef'), h.pal('vivid')]), bg = dark ? h.pick(['#12151c', '#16181d', '#0f1a24']) : h.pick(['#f4f1ea', '#eef1f3', '#f7f3e8']);
      pal.stops[0].c = dark ? '#0d0f14' : '#1b1d22'; pal.stops[pal.stops.length - 1].c = '#fbfaf6';
      return { palettes: [pal], bg, layers: [
        layer('contour', { ctLines: 3, ctFill: 0, ctWidth: 5, ctOct: 1.5, scale: .6, opacity: dark ? .14 : .12, ctMajor: 1 }, { solid: dark ? '#5f86a8' : '#7fa6c4', name: 'River' }),
        layer('transit', { trLines: h.I(6, 11), trWidth: h.R(.8, 1.35), trWander: h.R(.35, .8), trRound: h.R(.5, 1.3), trStops: h.R(.4, .75), trCasing: .35, scale: h.R(.85, 1.35), rot: h.pick([0, 0, 0, 45]), palMode: 0 }, { name: 'Lines' })], fx: { vig: dark ? .2 : .06, grain: .06 } };
    } },
    subwayTile: { name: 'Subway Tile', make(h) {
      const pal = h.pick([PAL('Glacier'), PAL('Seafoam'), PAL('Emerald City'), PAL('Rose Gold'), PAL('Nordic Dawn'), h.pal('pastel')]), white = h.chance(.5);
      const base = { tPattern: 1, scale: h.R(.7, 1.1), tGap: .035, tRound: .12, tBevel: .14, tSeam: .55, tCoh: .2, relief: .55 };
      const L = [layer('tiles', { ...base, tCohScale: 2, palOff: white ? .62 : .2, palScale: white ? .3 : .65, palMode: 0 }, { mat: 'Ceramic glaze', name: 'Tiles' })]; L[0].seed = 77;
      if (h.chance(.7)) { const b = layer('tiles', { ...base, palOff: 0, palScale: .4, palMode: 0, mask: 3, maskSize: h.R(.05, .09) / base.scale, maskFeather: .01, maskY: 0 }, { mat: 'Ceramic glaze', name: 'Station band' }); b.p.maskSize = base.scale / 12 * h.pick([1, 3]); b.seed = 77; L.push(b); }
      return { palettes: [pal], bg: palHex(pal, .3), layers: L, keepSeeds: true, fx: { vig: .3, grain: .05, bloom: .08 } };
    } },
    canLids: { name: 'Can Lids', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night'])), plain = h.chance(.35);
      return { palettes: [pal], bg: '#0a0a0c', layers: [layer('cans', { cnMode: 0, scale: h.R(.7, 1.3), rot: h.R(-30, 30), cnCoh: h.R(.2, .8), cnTurn: h.pick([1, 1, .15]), cnTab: h.R(.4, 1), relief: h.R(.45, .7), sat: plain ? .15 : .9, bri: 1.15, palOff: .3, palScale: .7, palMode: 0, rough: .24 }, { mat: 'Anodized aluminium', name: 'Lids' })], light: { env: 0 }, fx: { vig: .4, grain: .05, bloom: .15, bloomThr: .85 } };
    } },
    popCans: { name: 'Pop Cans', make(h) {
      const pal = h.pick([PAL('Bauhaus'), PAL('Retro Print'), PAL('Citrus Pop'), PAL('Vaporwave'), PAL('Dragonfruit'), h.pal('vivid')]), bg = palHex(pal, h.pick([0, 1, .5]));
      return { palettes: [pal], bg, layers: [layer('cans', { cnMode: 1, scale: h.R(.75, 1.2), cnCoh: h.R(0, .5), cnTurn: h.pick([0, 1]), cnTab: h.R(.5, 1), relief: .35, lit: .55, palMode: 0, shOp: .3, shDist: .015, shBlur: .03 }, { mat: 'Pearlescent paint', name: 'Cans' })], fx: { vig: .2, grain: .08 } };
    } },
    crushedCan: { name: 'Crushed Can', make(h) {
      const pal = h.pal(h.pick(['vivid', 'vivid', 'night']));
      return { palettes: [pal], layers: [layer('cans', { cnMode: 2, scale: h.R(.6, 1.2), rot: h.R(-180, 180), cnCoh: h.R(.6, 1), cnTurn: h.R(.2, 1), relief: h.R(.5, .75), rough: h.R(.2, .32), microAmt: 0 }, { mat: 'Anodized aluminium', name: 'Crumpled aluminium' })], light: { env: h.pick([0, 0, 1, 5]) }, fx: { vig: .3, grain: .05, bloom: .15, bloomThr: .85, contrast: 1.08 } };
    } },
    cityWindows: { name: 'City Windows', make(h) {
      const sky = h.pal(h.pick(['night', 'vivid'])), warm = h.pick([PAL('Ember'), PAL('Nordic Dawn'), PAL('Deep Space'), PAL('Cobalt & Clay'), PAL('Synthwave')]), front = h.chance(.45);
      return front ? { palettes: [warm], bg: palHex(warm, 0), layers: [layer('windows', { wdMode: 0, wdLit: h.R(.25, .55), wdGap: h.R(.25, .45), wdFrame: h.R(.4, 1.1), scale: h.R(.6, 1.2), relief: .25, lit: .35, emit: .15, palMode: 0 }, { mat: 'Matte paper', name: 'Façade' })], fx: { bloom: h.R(.25, .5), bloomThr: .6, vig: .4, grain: .08 } }
        : { palettes: [sky, warm], bg: palHex(sky, 0), layers: [layer('gradient', { gType: 0, palScale: .8, palMode: 0, invert: 1, gNoise: .15 }, { name: 'Sky' }),
          layer('windows', { wdMode: 1, wdLit: h.R(.3, .6), wdGap: h.R(.3, .45), wdLayers: h.I(3, 5), wdVar: h.R(.6, 1), oy: h.R(-.1, .02), emit: .12, palMode: 0 }, { palette: 1, name: 'Skyline' })], fx: { bloom: h.R(.25, .45), bloomThr: .6, vig: .3, grain: .08 } };
    } },
    windowLight: { name: 'Window Light', make(h) {
      const pal = h.pick([PAL('Desert Dusk'), PAL('Peach Sorbet'), PAL('Terracotta'), PAL('Rose Gold'), PAL('Nordic Dawn'), PAL('Sandstone'), h.pal('vivid')]);
      return { palettes: [pal], layers: [layer('windows', { wdMode: 2, wdCurtain: h.R(.3, .9), wdVar: h.R(.3, 1), wdFrame: h.R(.5, 1.4), scale: h.R(.95, 1.35), ox: h.R(-.3, .3), oy: h.R(-.08, .08), sym: 0, stretch: h.R(-.1, .25), palMode: 0, relief: .25, lit: .25 }, { mat: 'Matte paper', name: 'Light on the wall' })], fx: { vig: .3, grain: .14, bloom: .15, bloomThr: .7 } };
    } },
    rainyWindow: { name: 'Rainy Window', make(h) {
      const bgp = h.pal('deep'), lights = h.pal('vivid');
      const drops = (sc, sz, fill) => layer('shapes', { sShape: 0, sSize: sz, sSizeVar: .75, sSoft: 0, sLayers: 1, sFill: fill, sJitter: 1, sAlphaVar: 0, scale: sc, stretch: -.12, sat: 0, bri: 2.4, refract: h.R(.08, .13), relief: .3, coat: .25, envRef: .08, rim: 0, trans: 1, shOp: .22, shDist: .003, shBlur: .006 }, { mat: 'Clear glass', name: 'Drops', solidc: 1 });
      return { palettes: [bgp, lights], bg: palHex(bgp, 0), layers: [
        layer('gradient', { gType: 5, gPoints: 5, palScale: .8 }, { name: 'Night street' }),
        layer('shapes', { sShape: 0, sSize: 1.2, sSizeVar: .5, sSoft: .22, sLayers: 3, sDepth: .7, sFill: h.R(.35, .55), sAlphaVar: .6, scale: h.R(1, 1.5), opacity: .75 }, { blend: 2, palette: 1, name: 'City lights' }),
        drops(.14, .75, .8), drops(.3, .6, .5), drops(.62, .5, .3)], fx: { bloom: .3, bloomThr: .7, vig: .35, grain: .08 } };
    } },
    houndstooth: { name: 'Houndstooth', make(h) {
      const pal = h.pick([PAL('Ink'), PAL('Ink'), PAL('Rose Gold'), PAL('Terracotta'), PAL('Indigo Dye'), PAL('Cobalt & Clay'), h.pal('vivid')]);
      return { palettes: [pal], layers: [layer('textile', { txWeave: 0, scale: h.R(.45, 1.5), txThreads: h.pick([4, 6, 8]), txThread: h.R(.3, .7), txVar: h.R(.2, .5), txLow: h.R(0, .12), rot: h.pick([0, 0, 0, 90]), relief: .3, palMode: 0 }, { mat: h.pick(['Velvet', 'Matte paper']), name: 'Houndstooth' })], fx: { vig: .25, grain: .08 } };
    } },
    tartan: { name: 'Woven Cloth', make(h) {
      const pal = h.pal(h.pick(['vivid', 'night', 'pastel']));
      return { palettes: [pal], layers: [layer('textile', { txWeave: h.pick([2, 2, 1, 3, 4, 5]), scale: h.R(.7, 1.6), txThreads: h.pick([20, 24, 30]), txThread: h.R(.4, .8), txVar: h.R(.15, .4), rot: h.pick([0, 0, 0, 45]), relief: .3, palMode: 0 }, { mat: 'Velvet', name: 'Cloth' })], fx: { vig: .28, grain: .07 } };
    } },
    pawPrints: { name: 'Paw Prints', make(h) {
      const pal = h.pick([PAL('Peach Sorbet'), PAL('Terracotta'), PAL('Retro Print'), PAL('Seafoam'), PAL('Candy Shop'), h.pal('vivid')]), dark = h.chance(.35), bg = palHex(pal, dark ? 0 : 1);
      const paws = (sc, sz, fill, o) => layer('shapes', { sShape: 9, sSize: sz, sSizeVar: .25, sSoft: 0, sLayers: 1, sFill: fill, sJitter: .32, sRotVar: .22, sRot: h.R(-25, 25), sAlphaVar: 0, sCoh: .25, scale: sc, opacity: o, palScale: .75, palOff: dark ? .25 : 0, palMode: 0, relief: .35, shOp: .22, shDist: .008, shBlur: .016 }, { mat: h.pick(['Clay', 'Rubber', 'Glossy plastic']), name: 'Paws' });
      return { palettes: [pal], bg, layers: [paws(h.R(1, 1.7), h.R(.95, 1.15), h.R(.9, 1), 1)], fx: { vig: .14, grain: .08 } };
    } },
    nurseryMobile: { name: 'Nursery Mobile', make(h) {
      const pal = h.pick([PAL('Candy Shop'), PAL('Cotton Candy'), PAL('Opal'), PAL('Lavender Haze'), h.pal('pastel'), h.pal('pastel')]), night = h.chance(.35), sky = night ? PAL('Lavender Haze') : pal;
      const toy = (shape, sc, sz, fill, name, o = {}) => layer('shapes', { sShape: shape, sSize: sz, sSizeVar: .4, sSoft: 0, sLayers: 1, sFill: fill, sJitter: .7, sRotVar: .06, sAlphaVar: 0, sCoh: .1, scale: sc, relief: .55, sss: .5, shOp: .22, shDist: .014, shBlur: .03, palOff: night ? .35 : 0, palScale: night ? .6 : 1, palMode: 0, ...o }, { mat: 'Rubber', name, solid: o.solidc });
      const clouds = toy(12, h.R(1.4, 2), 1.05, .5, 'Clouds'); clouds.colorMode = 1; clouds.solid = '#fdfbf7';
      return { palettes: [pal, sky], bg: palHex(sky, .5), layers: [layer('gradient', { gType: 0, palScale: night ? .55 : .5, palOff: night ? .05 : .3, palMode: 0, gNoise: .2 }, { palette: 1, name: 'Sky' }),
        toy(5, h.R(.8, 1.1), .42, .4, 'Stars', { sRotVar: .3 }), toy(10, h.R(1, 1.4), .5, .28, 'Hearts'), clouds, toy(11, h.R(1.6, 2.2), .7, .28, 'Moons')], fx: { vig: .08, grain: .08, fade: .06 } };
    } },
    babyBlocks: { name: 'Baby Blocks', make(h) {
      const pal = h.pick([PAL('Candy Shop'), PAL('Cotton Candy'), PAL('Peach Sorbet'), PAL('Seafoam'), h.pal('pastel'), h.pal('pastel')]);
      return { palettes: [pal], layers: [layer('tiles', { tPattern: 7, scale: h.R(1, 1.7), tGap: .025, tShade: .75, tCoh: .15, tSeam: .3, tBevel: .2, relief: .35, lit: .6, micro: 2, microAmt: .35, microScale: 260, palMode: 2 }, { mat: 'Velvet', name: 'Quilt' }),
        layer('textile', { txWeave: 1, txThreads: 14, txThread: 1, txVar: .3, scale: .35, opacity: .14 }, { blend: 4, solid: '#ffffff', name: 'Cotton weave' })], fx: { vig: .15, grain: .08, fade: .06 } };
    } },
    /* ---- wood, mesh, fence, stitch, games, circuit, AI, electricity, the elements, hearts ---- */
    woodGrain: { name: 'Wood Grain', make(h) {
      const pal = h.pick([PAL('Sandstone'), PAL('Terracotta'), PAL('Desert Dusk'), PAL('Graphite'), Color.fromHexList('Walnut', '1d100a,4a2a18,7d4b2a,b07b4a,dcb98a'), Color.fromHexList('Walnut', '1d100a,4a2a18,7d4b2a,b07b4a,dcb98a'), Color.fromHexList('Oak', '4a3018,8a5f34,b98a52,dcb780,f2dcb4'), h.pal('vivid')]), md = h.pick([0, 0, 1, 1]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('wood', { woMode: md, woRings: h.R(.7, 1.5), woFigure: h.R(.7, 1.5), woContrast: h.R(.8, 1.2), woKnots: h.R(0, .5), woPlank: h.R(.8, 1.6), woTone: h.R(.3, .8), rot: h.pick([0, 0, 90]), relief: .16, palMode: 0, rough: .45 }, { mat: 'Satin', name: md ? 'Planks' : 'Board' })], fx: { vig: .3, grain: .05 } };
    } },
    parquet: { name: 'Chevron Parquet', make(h) {
      const pal = h.pick([Color.fromHexList('Walnut', '1d100a,4a2a18,7d4b2a,b07b4a,dcb98a'), Color.fromHexList('Oak', '4a3018,8a5f34,b98a52,dcb780,f2dcb4'), PAL('Graphite'), PAL('Terracotta'), h.pal('night'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('wood', { woMode: 2, woRings: h.R(.6, 1.1), woFigure: .3, woContrast: .7, woPlank: h.R(.9, 1.6), woTone: h.R(.6, 1), woKnots: 0, woGap: .35, relief: .2, palMode: 0, rough: .3, coat: .25 }, { mat: 'Satin', name: 'Parquet' })], fx: { vig: .3, grain: .05 } };
    } },
    treeRings: { name: 'Tree Rings', make(h) {
      const pal = h.pick([PAL('Sandstone'), PAL('Terracotta'), PAL('Matcha'), Color.fromHexList('Oak', '4a3018,8a5f34,b98a52,dcb780,f2dcb4'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('wood', { woMode: 3, woRings: h.R(.6, 1.6), woFigure: h.R(.7, 1.6), woContrast: h.R(.9, 1.3), woKnots: h.R(.1, .6), scale: h.R(.9, 1.5), relief: .2, palMode: 0 }, { mat: 'Matte paper', name: 'Rings' })], fx: { vig: .3, grain: .07 } };
    } },
    metalMesh: { name: 'Metal Mesh', make(h) {
      const back = h.pal('vivid'), metal = h.pick([PAL('Graphite'), PAL('Ink'), PAL('Gold Leaf'), PAL('Copper Patina')]), md = h.pick([0, 0, 1, 2, 4, 4]);
      return { palettes: [back, metal], bg: '#050506', layers: [layer('gradient', { gType: 5, gPoints: 5, bri: .8 }, { name: 'Light behind' }),
        layer('mesh', { meMode: md, meWire: md == 1 ? h.R(.8, 1.4) : h.R(.9, 1.5), meVar: .4, scale: h.R(.5, 1), rot: md == 0 ? h.pick([0, 45]) : h.pick([0, 0, 90]), relief: md == 4 ? .5 : .6, palOff: .35, palScale: .6, palMode: 0, shOp: .55, shDist: .014, shBlur: .02, microAmt: 0, rough: .3 }, { palette: 1, mat: 'Anodized aluminium', name: 'Mesh' })], fx: { vig: .4, grain: .05, bloom: .15, bloomThr: .8 } };
    } },
    chainLink: { name: 'Chain-Link Sunset', make(h) {
      const sky = h.pick([PAL('Sunset Boulevard'), PAL('Peach Sorbet'), PAL('Infrared'), PAL('Desert Dusk'), h.pal('vivid')]);
      return { palettes: [sky], bg: palHex(sky, .5), layers: [layer('gradient', { gType: 0, invert: 1, palMode: 0, gNoise: .25 }, { name: 'Sky' }),
        layer('shapes', { sShape: 0, sSize: 1.2, sSizeVar: .5, sSoft: .3, sLayers: 3, sFill: .35, scale: 1.4, opacity: .4 }, { blend: 2, name: 'Bokeh' }),
        layer('mesh', { meMode: 3, meWire: h.R(.55, .8), meVar: .2, scale: h.R(.9, 1.7), relief: .45, microAmt: 0, bri: .55, shOp: .2, shDist: .01, shBlur: .03 }, { solid: '#8a8d93', mat: 'Anodized aluminium', name: 'Chain-link' })], fx: { bloom: .25, bloomThr: .7, vig: .3, grain: .09 } };
    } },
    picketFence: { name: 'Picket Fence', make(h) {
      const sky = h.pick([PAL('Glacier'), PAL('Peach Sorbet'), PAL('Cotton Candy'), PAL('Sunset Boulevard'), h.pal('pastel')]), wood = h.chance(.6) ? Color.fromHexList('Whitewash', '9a938a,d9d3c8,f1ece2,fffdf8') : h.pick([PAL('Seafoam'), PAL('Terracotta'), h.pal('vivid')]);
      return { palettes: [sky, wood, h.pick([PAL('Matcha'), PAL('Forest Mist')])], bg: palHex(sky, .6), layers: [layer('gradient', { gType: 0, palMode: 0, invert: 1, palOff: .15, palScale: .85 }, { name: 'Sky' }),
        layer('noise', { nWarp: .5, nOct: 5, nContrast: 2.4, scale: 1.2, stretch: .6, opacity: .55, vBias: -.6, mask: 2, maskSize: .6, maskFeather: .7, maskInv: 1 }, { blend: 2, solid: '#ffffff', name: 'Clouds' }),
        layer('ribbons', { rMode: 0, rCount: 3, rSpread: .25, rAmp: .3, rFreq: .8, oy: -.12, rShade: .5, relief: .3, lit: .4 }, { palette: 2, mat: 'Matte paper', name: 'Hills' }),
        layer('mesh', { meMode: 5, meWire: h.R(.7, 1.3), meVar: .5, relief: .3, scale: h.R(.95, 1.3), oy: h.R(-.12, 0), palMode: 0, shOp: .3, shDist: .02, shBlur: .03 }, { palette: 1, mat: 'Matte paper', name: 'Fence' })], fx: { vig: .15, grain: .09 } };
    } },
    crossStitch: { name: 'Cross-Stitch', make(h) {
      const lt = h.chance(.5), pal = h.pick([PAL('Retro Print'), PAL('Bauhaus'), PAL('Terracotta'), PAL('Cobalt & Clay'), h.pal('vivid')]);
      if (lt) pal.stops.reverse().forEach((s, i, a) => s.p = i / (a.length - 1));
      return { palettes: [pal], layers: [layer('stitch', { smMode: 0, smCount: h.R(48, 80), smFill: h.R(.4, .8), smCloth: .02, relief: .3, palMode: 0 }, { mat: 'Velvet', name: 'Sampler' })], fx: { vig: .22, grain: .05 } };
    } },
    fairIsle: { name: 'Fair Isle Knit', make(h) {
      const pal = h.pick([PAL('Cobalt & Clay'), PAL('Blood Moon'), PAL('Forest Mist'), PAL('Nordic Dawn'), PAL('Rose Gold'), PAL('Indigo Dye'), h.pal('night')]);
      return { palettes: [pal], layers: [layer('stitch', { smMode: 1, smCount: h.R(46, 74), smFill: h.R(.4, .8), smCloth: h.pick([.08, .2]), relief: .45, palMode: 0 }, { mat: 'Velvet', name: 'Knit' })], fx: { vig: .28, grain: .06 } };
    } },
    sashiko: { name: 'Sashiko & Quilt', make(h) {
      const q = h.chance(.45), pal = q ? h.pal(h.pick(['vivid', 'pastel'])) : h.pick([PAL('Indigo Dye'), PAL('Indigo Dye'), PAL('Graphite'), PAL('Blood Moon'), h.pal('night')]);
      return { palettes: [pal], layers: [layer('stitch', { smMode: q ? 3 : 2, smCount: h.R(45, 85), smPat: h.I(0, 2), smCloth: .16, relief: q ? .5 : .4, palMode: 0 }, { mat: 'Velvet', name: q ? 'Quilt' : 'Embroidery' })], fx: { vig: .3, grain: .06 } };
    } },
    pixelSprites: { name: 'Pixel Sprites', make(h) {
      const pal = h.pick([PAL('Neon Tokyo'), PAL('Synthwave'), PAL('Electric Lime'), PAL('Retro Print'), h.pal('vivid')]); pal.stops[0].c = h.pick(['#07070d', '#0c0a18', '#0a0f14']);
      return { palettes: [pal], bg: pal.stops[0].c, layers: [layer('arcade', { acMode: 0, acCells: h.R(60, 125), acFill: h.R(.65, 1), acGap: h.pick([0, .1, .16]), emit: .12, palMode: 0 }, { name: 'Sprites' })], fx: { bloom: h.R(.2, .4), bloomThr: .55, scan: h.chance(.5) ? .16 : 0, scanDensity: 270, vig: .3, grain: 0 } };
    } },
    arcadeMaze: { name: 'Arcade Maze', make(h) {
      const pal = h.pick([PAL('Synthwave'), PAL('Neon Tokyo'), PAL('Indigo Dye'), h.pal('vivid')]); pal.stops[0].c = '#05050c';
      return { palettes: [pal], bg: '#05050c', layers: [layer('arcade', { acMode: 1, acCells: h.R(70, 125), acFill: h.R(.7, 1), acGap: h.R(0, .5), emit: .3, palMode: 0 }, { name: 'Maze' })], fx: { bloom: h.R(.4, .7), bloomThr: .45, vig: .35, grain: .05, ca: h.R(0, .12) } };
    } },
    blockStack: { name: 'Block Stack', make(h) {
      const pal = h.pick([PAL('Bauhaus'), PAL('Citrus Pop'), PAL('Retro Print'), PAL('Dragonfruit'), h.pal('vivid')]); pal.stops[0].c = '#0b0c12';
      return { palettes: [pal], bg: '#0b0c12', layers: [layer('arcade', { acMode: 2, acCells: h.R(75, 130), acFill: h.R(.35, .65), acGap: .12, relief: .35, lit: .5, palMode: 0 }, { mat: 'Glossy plastic', name: 'Blocks' })], fx: { vig: .25, grain: .04, bloom: .1 } };
    } },
    pixelHills: { name: 'Pixel Hills', make(h) {
      const pal = h.pick([PAL('Sunset Boulevard'), PAL('Midnight Aurora'), PAL('Nordic Dawn'), PAL('Lagoon'), PAL('Infrared'), PAL('Forest Mist'), h.pal('night')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('arcade', { acMode: 3, acCells: h.pick([90, 108, 135]), acFill: h.R(.5, .95), acGap: 0, palMode: 0 }, { name: 'Landscape' })], fx: { vig: .1, grain: 0 } };
    } },
    circuitBoard: { name: 'Circuit Board', make(h) {
      const pal = h.pick([Color.fromHexList('Solder mask', '03130d,07301f,0d5a38,c8a24a,f6e3a1'), Color.fromHexList('Black PCB', '060709,12151b,2a3038,c08a3e,ffe2a0'), Color.fromHexList('Blue PCB', '030a1c,082150,0e3f8f,c9b26a,fff2c4'), h.pal('night'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('circuit', { ciScale: h.R(1.1, 2.1), ciDensity: h.R(.46, .64), ciWidth: h.R(.8, 1.3), ciChips: h.R(.08, .32), ciFine: h.R(.4, 1), ciGlow: h.R(.2, 1), rot: h.pick([0, 0, 45]), relief: .22, lit: .75, emit: .1, palMode: 0 }, { mat: 'Satin', name: 'Board' })], fx: { bloom: h.R(.15, .35), bloomThr: .65, vig: .35, grain: .05 } };
    } },
    neuralNet: { name: 'Neural Net', make(h) {
      const bg = h.pal('deep'), pal = h.pal('vivid'), md = h.pick([0, 0, 1]);
      return { palettes: [bg, pal], bg: palHex(bg, 0), layers: [layer('gradient', { gType: 5, gPoints: 4, palScale: .55, palMode: 0 }, { name: 'Depth' }),
        layer('neural', { nuMode: md, nuNode: h.R(.8, 1.5), nuWire: h.R(.8, 1.5), nuPulse: h.R(.6, 1.2), nuLayers: h.I(2, 3), scale: md ? h.R(.95, 1.1) : h.R(.8, 1.5), rot: md ? 0 : h.R(-30, 30), emit: .3, palOff: .2, palScale: .8, palMode: 0, drift: .4 }, { blend: 2, palette: 1, name: 'Network' })], fx: { bloom: h.R(.4, .7), bloomThr: .5, vig: .4, grain: .07 } };
    } },
    lightning: { name: 'Lightning', make(h) {
      const sky = h.pick([PAL('Deep Space'), PAL('Nightshade'), PAL('Indigo Dye'), h.pal('deep')]), arc = h.pick([Color.fromHexList('Arc', '1a1050,5a48e8,b9b4ff,ffffff'), Color.fromHexList('Arc', '04304a,1b9bd8,a8ecff,ffffff'), Color.fromHexList('Arc', '3a0a4a,c23ad8,ffc0f4,ffffff'), Color.harmony({ hue: h.R(0, 360), type: 'Analogous', stops: 4, chroma: .2, lMin: .25, lMax: .98 })]), pl = h.chance(.35);
      return { palettes: [sky, arc], bg: palHex(sky, 0), layers: [layer('noise', { nWarp: .6, nWarpIter: 2, nOct: 6, nContrast: 1.7, scale: h.R(.7, 1.1), stretch: .4, palScale: .5, palMode: 0, relief: .3, lit: .4 }, { mat: 'Matte paper', name: 'Storm cloud' }),
        layer('bolt', { boMode: pl ? 1 : 0, boCount: pl ? h.I(2, 4) : h.pick([1, 1, 2, 3]), boBranch: h.I(5, 9), boJag: h.R(.8, 1.4), boWidth: h.R(1, 1.8), boGlow: h.R(.8, 1.3), rot: pl ? 0 : h.R(-20, 20), scale: pl ? 1 : 1.1, palMode: 0 }, { blend: 2, palette: 1, name: pl ? 'Arcs' : 'Bolt' })], fx: { bloom: h.R(.5, .9), bloomThr: .6, vig: .4, grain: .08 } };
    } },
    fire: { name: 'Fire', make(h) {
      const pal = h.pick([PAL('Ember'), PAL('Ember'), PAL('Blood Moon'), Color.fromHexList('Gas flame', '02030c,0a1f6b,1f6be8,7fd4ff,ffffff'), h.pal('night')]); pal.stops[0].c = '#050103';
      return { palettes: [pal], bg: '#050103', layers: [layer('elements', { elMode: 0, elForce: h.R(.8, 1.4), elDetail: h.R(.8, 1.5), elHeight: h.R(.75, 1.25), drift: .8, palMode: 0, emit: .15 }, { name: 'Flames' }),
        layer('stars', { stDensity: .22, stSize: .7, stGlow: 1, stFlare: 0, stLayers: 2, scale: .8, stretch: -.4, palOff: .5, palScale: .5, palMode: 0, drift: .3 }, { blend: 8, name: 'Embers' })], fx: { bloom: h.R(.4, .7), bloomThr: .55, vig: .25, grain: .08 } };
    } },
    wind: { name: 'Wind', make(h) {
      const lt = h.chance(.5), sky = lt ? h.pick([PAL('Glacier'), PAL('Peach Sorbet'), PAL('Opal'), h.pal('pastel')]) : h.pick([PAL('Midnight Aurora'), PAL('Indigo Dye'), h.pal('deep')]), pal = h.pal('vivid');
      return { palettes: [sky, pal], bg: palHex(sky, .5), layers: [layer('gradient', { gType: 5, gPoints: 5, gNoise: .5, palScale: lt ? .5 : .7, palOff: lt ? .5 : 0, palMode: 0 }, { name: 'Air' }),
        layer('elements', { elMode: 1, elForce: h.R(.7, 1.5), elDetail: h.R(.7, 1.3), elHeight: h.R(.5, 1), rot: h.R(-18, 18), drift: .6, palMode: 0, opacity: .92 }, { palette: 1, name: 'Gusts' })], fx: { vig: .18, grain: .1, bloom: lt ? 0 : .3 } };
    } },
    openWater: { name: 'Open Water', make(h) {
      const pal = h.pick([PAL('Sunset Boulevard'), PAL('Ocean Depth'), PAL('Lagoon'), PAL('Midnight Aurora'), PAL('Nordic Dawn'), PAL('Coral Reef'), h.pal('night')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('elements', { elMode: 2, elForce: h.R(.7, 1.3), elDetail: h.R(.7, 1.3), elHeight: h.R(.75, 1.1), relief: .25, lit: .25, palMode: 0, drift: .5 }, { mat: 'Liquid', name: 'Sea' })], fx: { bloom: h.R(.2, .4), bloomThr: .75, vig: .25, grain: .08 } };
    } },
    earthStrata: { name: 'Earth Strata', make(h) {
      const pal = h.pick([PAL('Terracotta'), PAL('Desert Dusk'), PAL('Sandstone'), PAL('Copper Patina'), PAL('Rose Gold'), h.pal('vivid')]);
      if (h.chance(.3)) return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('cells', { cMode: 0, scale: h.R(.9, 1.6), cEdge: h.R(.03, .06), cSeam: .95, cBevel: .14, cCoh: .9, cVar: .3, warp: .22, warpScale: 5, relief: .6, palOff: .3, palScale: .5, palMode: 0 }, { mat: 'Clay', name: 'Cracked earth' })], fx: { vig: .35, grain: .12 } };
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('elements', { elMode: 3, elForce: h.R(.4, 1.2), elDetail: h.R(.7, 1.3), rot: h.R(-14, 14), relief: .35, palMode: 0 }, { mat: 'Matte paper', name: 'Strata' })], fx: { vig: .25, grain: .1 } };
    } },
    heartEcho: { name: 'Heart Echo', make(h) {
      const pal = h.pick([PAL('Dragonfruit'), PAL('Peach Sorbet'), PAL('Infrared'), PAL('Rose Gold'), PAL('Vaporwave'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('gradient', { gType: 6, gSteps: h.I(9, 18), gNoise: h.chance(.3) ? h.R(.1, .25) : 0, scale: h.R(.55, 1), invert: h.chance(.5) ? 1 : 0, palScale: h.R(1, 2), relief: .6, lit: .75, rot: h.pick([0, 0, 0, -12, 12]) }, { mat: h.pick(['Matte paper', 'Satin', 'Glossy plastic']), name: 'Hearts' })], fx: { vig: .22, grain: .1 } };
    } },
    candyHearts: { name: 'Candy Hearts', make(h) {
      const pal = h.pick([PAL('Candy Shop'), PAL('Dragonfruit'), PAL('Cotton Candy'), PAL('Peach Sorbet'), h.pal('pastel'), h.pal('vivid')]), bg = palHex(pal, h.pick([0, .5, 1])), glass = h.chance(.3);
      const hearts = (sc, sz) => layer('shapes', { sShape: 10, sSize: sz, sSizeVar: .35, sSoft: 0, sLayers: 1, sFill: .8, sJitter: .8, sRotVar: .16, sAlphaVar: 0, sCoh: .15, scale: sc, relief: .6, sss: .4, shOp: .28, shDist: .012, shBlur: .025, microAmt: 0, cavity: 0 }, { mat: glass ? 'Pearl' : h.pick(['Glossy plastic', 'Rubber', 'Ceramic glaze']), name: 'Hearts' });
      return { palettes: [pal], bg, layers: [hearts(h.R(.7, 1), .9), hearts(h.R(1.2, 1.9), 1)], fx: { vig: .15, grain: .06, bloom: .08 } };
    } },
    heartbeat: { name: 'Heartbeat', make(h) {
      const pal = h.pick([Color.fromHexList('Monitor', '021008,0a5a32,2ee88a,eafff4'), Color.fromHexList('Pulse', '12020a,8a0f3a,ff3b6b,ffe6ec'), PAL('Neon Tokyo'), Color.harmony({ hue: h.R(0, 360), type: 'Analogous', stops: 4, chroma: .2, lMin: .08, lMax: .96 })]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('stripes', { lnMode: 1, lnDuty: .035, scale: h.R(.5, .8), lnVar: 0, opacity: .18, palOff: -.05, palMode: 0 }, { name: 'Grid' }),
        layer('gradient', { gType: 6, scale: h.R(.9, 1.2), gSteps: 0, invert: 1, palScale: .45, palMode: 0, opacity: h.R(.25, .5), ox: h.R(-.3, .3) }, { blend: 2, name: 'Heart glow' }),
        layer('bolt', { boMode: 2, boCount: h.I(2, 3), boWidth: h.R(1.2, 2), boGlow: h.R(.8, 1.3), boJag: .6, oy: h.R(-.1, 0), palMode: 0, emit: .3 }, { blend: 2, name: 'Trace' })], fx: { bloom: h.R(.5, .8), bloomThr: .5, vig: .35, grain: .07 } };
    } },
    /* ---- ball stitching, gems, potions, keys, farm, flannel, drawing, concrete, forge, lava ---- */
    footballLaces: { name: 'Football Laces', make(h) {
      const pal = h.pick([Color.fromHexList('Pigskin', '1c0b06,4a1d0e,7a3517,a8582c,f6efe4'), Color.fromHexList('Pigskin', '1c0b06,4a1d0e,7a3517,a8582c,f6efe4'), Color.fromHexList('Navy leather', '060a16,122347,1f3b73,4a6db0,f4f1ea'), Color.fromHexList('Black leather', '050505,1b1b1d,303034,55555c,f2f0ea')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('sport', { spBall: 0, spStitch: h.R(.95, 1.2), scale: h.R(1, 1.7), rot: h.R(-32, 32), ox: h.R(-.12, .12), relief: .42, palMode: 0, sat: 1.1 }, { mat: 'Satin', name: 'Laces' })], fx: { vig: .4, grain: .06 } };
    } },
    baseballSeams: { name: 'Baseball Seams', make(h) {
      const pal = h.pick([Color.fromHexList('Hardball', '2a2320,c41f2e,c41f2e,ece4d6,fbf7ee'), Color.fromHexList('Hardball', '2a2320,c41f2e,c41f2e,ece4d6,fbf7ee'), Color.fromHexList('Night game', '05070d,f0b429,f0b429,22324e,2c4066'), Color.fromHexList('Softball', '2b2a10,c4262e,c4262e,d7e04a,ecf06a')]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('sport', { spBall: 1, spStitch: h.R(.9, 1.25), scale: h.R(.9, 1.7), rot: h.R(-60, 60), ox: h.R(-.35, .35), relief: .42, palMode: 0 }, { mat: 'Satin', name: 'Seams' })], fx: { vig: .3, grain: .06 } };
    } },
    basketballGrain: { name: 'Basketball', make(h) {
      const pal = h.pick([Color.fromHexList('Hardwood', '0a0605,5a2008,c4561c,e8813a,ffb978'), Color.fromHexList('Hardwood', '0a0605,5a2008,c4561c,e8813a,ffb978'), h.pal('vivid')]); pal.stops[0].c = '#0a0706';
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('sport', { spBall: 2, spStitch: h.R(.9, 1.3), scale: h.R(.9, 1.5), rot: h.R(-180, 180), ox: h.R(-.25, .25), relief: .4, palMode: 0 }, { mat: 'Rubber', name: 'Ball' })], fx: { vig: .4, grain: .06 } };
    } },
    tennisFelt: { name: 'Tennis Felt', make(h) {
      const pal = h.pick([Color.fromHexList('Optic yellow', '3c4a06,8aa30f,c6dc2a,e2ef5a,fbfbf2'), Color.fromHexList('Optic yellow', '3c4a06,8aa30f,c6dc2a,e2ef5a,fbfbf2'), Color.fromHexList('Clay court', '4a1a0c,9c3f1f,cf6a3a,e8935e,fbf3ea'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, .5), layers: [layer('sport', { spBall: 3, spStitch: h.R(.8, 1.2), spGrain: h.R(.9, 1.2), scale: h.R(.9, 1.6), rot: h.R(-60, 60), oy: h.R(-.12, .12), relief: .35, palMode: 0 }, { mat: 'Velvet', name: 'Felt' })], fx: { vig: .3, grain: .06 } };
    } },
    golfDimples: { name: 'Golf Dimples', make(h) {
      const pal = h.pick([Color.fromHexList('Range ball', '6f7c86,a9b5bd,d5dce0,f1f4f5,ffffff'), Color.fromHexList('Range ball', '6f7c86,a9b5bd,d5dce0,f1f4f5,ffffff'), PAL('Seafoam'), PAL('Peach Sorbet'), h.pal('pastel')]);
      return { palettes: [pal], bg: palHex(pal, .8), layers: [layer('sport', { spBall: 4, spStitch: h.R(.8, 1.2), scale: h.R(.7, 1.7), rot: h.R(-30, 30), relief: .45, palMode: 0 }, { mat: 'Glossy plastic', name: 'Dimples', mod: h.chance(.6) ? { palOff: [0, h.R(-.3, -.1), 0, 0] } : {} })], fx: { vig: .3, grain: .05 } };
    } },
    soccerPanels: { name: 'Soccer Panels', make(h) {
      const pal = h.pick([Color.fromHexList('Match ball', '0b0c0f,33363c,9aa0a6,e6e7e6,fbfbf8'), Color.fromHexList('Match ball', '0b0c0f,33363c,9aa0a6,e6e7e6,fbfbf8'), PAL('Indigo Dye'), PAL('Blood Moon'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('sport', { spBall: 5, spStitch: h.R(.8, 1.3), scale: h.R(.8, 1.7), rot: h.R(-30, 30), relief: .5, palMode: 0 }, { mat: 'Satin', name: 'Panels' })], fx: { vig: .35, grain: .06 } };
    } },
    volleyballSwirl: { name: 'Volleyball Swirl', make(h) {
      const pal = h.pick([Color.fromHexList('Beach', '12356b,1f5bb0,f2b51d,f7d774,fbf8ee'), Color.fromHexList('Beach', '12356b,1f5bb0,f2b51d,f7d774,fbf8ee'), PAL('Retro Print'), PAL('Coral Reef'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('sport', { spBall: 6, spStitch: h.R(.8, 1.3), scale: h.R(.8, 1.6), rot: h.R(-45, 45), relief: .5, palMode: 0 }, { mat: 'Satin', name: 'Panels' })], fx: { vig: .3, grain: .06 } };
    } },
    gemstones: { name: 'Gemstones', make(h) {
      const pal = h.pick([PAL('Oil Slick'), PAL('Dragonfruit'), PAL('Coral Reef'), h.pal('vivid'), h.pal('vivid')]), md = h.pick([0, 0, 1]);
      return { palettes: [pal, h.pal('deep')], bg: '#07070a', layers: [layer('gradient', { gType: 1, scale: 1.3, invert: 1, palScale: .45, palMode: 0 }, { palette: 1, mat: 'Velvet', name: 'Velvet cloth' }),
        layer('gems', { gmMode: md, gmCut: md ? h.pick([0, 0, 2]) : h.pick([5, 5, 0, 1]), gmFire: h.R(.75, 1), gmFill: h.R(.75, 1), gmCoh: h.R(0, .6), scale: md ? h.R(.8, 1.3) : h.R(.9, 1.4), relief: .25, lit: .6, coat: .8, envRef: .25, rough: .08, shOp: md ? 0 : .5, shDist: .018, shBlur: .03, palMode: 0, emit: .12 }, { mat: 'Ceramic glaze', name: 'Stones' })], fx: { bloom: h.R(.25, .45), bloomThr: .75, vig: .4, grain: .04 } };
    } },
    brilliantCut: { name: 'Brilliant Cut', make(h) {
      const pal = Color.harmony({ hue: h.R(0, 360), type: 'Monochrome', stops: 5, chroma: .24, lMin: .42, lMax: .86, hueDrift: h.R(-30, 30) });
      return { palettes: [pal, h.pal('deep')], bg: '#050508', layers: [layer('gradient', { gType: 1, scale: 1.1, invert: 1, palScale: .5, palMode: 0 }, { palette: 1, name: 'Backdrop' }),
        layer('gems', { gmMode: 2, gmCut: h.pick([0, 0, 0, 1, 2, 3, 4]), gmFire: h.R(.85, 1.05), scale: h.R(.9, 1.6), rot: h.R(-30, 30), relief: .2, lit: .5, coat: .9, envRef: .3, rough: .06, emit: .15, palScale: 1.2, palMode: 2 }, { mat: 'Ceramic glaze', name: 'Stone' })], fx: { bloom: h.R(.3, .55), bloomThr: .7, vig: .4, ca: h.R(.05, .2), grain: .04 } };
    } },
    potionShelf: { name: 'Potion Shelf', make(h) {
      const wall = h.pick([PAL('Nightshade'), PAL('Plum Wine'), PAL('Forest Mist'), h.pal('deep')]), pal = h.pick([PAL('Oil Slick'), PAL('Neon Tokyo'), PAL('Dragonfruit'), PAL('Citrus Pop'), Color.harmony({ hue: h.R(0, 360), type: h.pick(['Triadic', 'Tetradic', 'Square']), stops: 6, chroma: .22, lMin: .4, lMax: .85 })]); pal.stops[0].c = '#2a170d'; pal.stops[pal.stops.length - 1].c = '#f6fbff';
      return { palettes: [wall, pal], bg: palHex(wall, 0), layers: [layer('concrete', { ccMode: 0, ccPanel: 0, ccPits: .1, palScale: .38, palMode: 0, relief: .2, lit: .6 }, { mat: 'Matte paper', name: 'Wall' }),
        layer('gradient', { gType: 1, scale: 1, invert: 1, opacity: .35, palScale: .8, palOff: .2, palMode: 0 }, { blend: 2, name: 'Candle glow' }),
        layer('potions', { poFill: h.R(.8, 1), poBubble: h.R(.3, .9), poGlow: h.R(.6, 1), scale: h.R(1.05, 1.7), relief: .25, lit: .3, coat: .6, emit: .15, palMode: 0, shOp: .35, shDist: .015, shBlur: .04, drift: .3 }, { palette: 1, mat: 'Glossy plastic', name: 'Potions' })], fx: { bloom: h.R(.35, .6), bloomThr: .6, vig: .45, grain: .06 } };
    } },
    pianoKeys: { name: 'Piano Keys', make(h) {
      const col = h.chance(.35), pal = col ? h.pal('vivid') : h.pick([Color.fromHexList('Ivory', '08080a,3a0d12,8c1626,e9e2d4,fbf8f0'), Color.fromHexList('Ivory', '08080a,3a0d12,8c1626,e9e2d4,fbf8f0'), Color.fromHexList('Ebony', '050507,10244a,2c63b8,dfe6ee,ffffff')]);
      return { palettes: [pal], bg: '#08080a', layers: [layer('keys', { kyMode: 0, kyTint: col ? 1 : 0, kyPress: h.pick([0, 0, .12]), scale: h.R(.85, 1.35), rot: h.pick([0, 0, h.R(-38, 38), h.R(-38, 38)]), relief: .4, palMode: 0, coat: .5, envRef: .3 }, { mat: 'Glossy plastic', name: 'Keys' })], fx: { vig: .35, grain: .05, bloom: .1 } };
    } },
    keyboardCaps: { name: 'Keyboard', make(h) {
      const rgb = h.chance(.5), pal = rgb ? h.pal('vivid') : h.pick([PAL('Retro Print'), PAL('Sandstone'), PAL('Nordic Dawn'), PAL('Rose Gold'), PAL('Graphite'), h.pal('pastel')]); if (rgb) pal.stops[0].c = '#08080d';
      return { palettes: [pal], bg: '#08080c', layers: [layer('keys', { kyMode: 1, kyTint: rgb ? h.R(0, .6) : h.R(.5, 1), kyPress: h.R(.1, .3), kyLegend: 1, kyGlow: rgb ? h.R(.7, 1) : 0, scale: h.R(.75, 1.4), rot: h.pick([0, 0, h.R(-22, 22)]), relief: .42, palMode: 0, emit: rgb ? .15 : 0 }, { mat: 'Satin', name: 'Keycaps' })], fx: { vig: .3, grain: .05, bloom: rgb ? .35 : .08, bloomThr: .65 } };
    } },
    redBarn: { name: 'Red Barn', make(h) {
      const sky = h.pick([PAL('Sunset Boulevard'), PAL('Glacier'), PAL('Peach Sorbet'), PAL('Desert Dusk'), PAL('Nordic Dawn')]), barn = h.pick([Color.fromHexList('Barn red', '16110f,4a1410,9c2a20,b7b3ab,faf6ec'), Color.fromHexList('Barn red', '16110f,4a1410,9c2a20,b7b3ab,faf6ec'), Color.fromHexList('Weathered', '14110f,3a332c,77695a,b3aca0,f3eee2')]), field = h.pick([PAL('Matcha'), PAL('Forest Mist'), Color.fromHexList('Wheat', '3a2408,7a5212,c08f2a,e6c25a,f8e9b0'), Color.fromHexList('Wheat', '3a2408,7a5212,c08f2a,e6c25a,f8e9b0')]);
      const oy = h.R(-.06, .02);
      return { palettes: [sky, barn, field], bg: palHex(sky, .5), layers: [layer('gradient', { gType: 0, invert: 1, palMode: 0, palOff: .1, palScale: .9 }, { name: 'Sky' }),
        layer('noise', { nWarp: .5, nOct: 5, nContrast: 2.6, scale: 1.3, stretch: .7, opacity: .5, vBias: -.8, mask: 2, maskSize: .7, maskFeather: .6, maskInv: 1 }, { blend: 2, solid: '#fff3e6', name: 'Clouds' }),
        layer('ribbons', { rMode: 0, rCount: 3, rSpread: .16, rAmp: .22, rFreq: 1, oy: oy - .13, rShade: .5, relief: .25, lit: .4, palOff: .1, palScale: .5, palMode: 0 }, { palette: 2, mat: 'Matte paper', name: 'Far hills' }),
        layer('farm', { faMode: 0, scale: h.R(.95, 1.3), oy, relief: .22, lit: .55, palMode: 0, shOp: .3, shDist: .02, shBlur: .04 }, { palette: 1, mat: 'Matte paper', name: 'Barn' }),
        layer('farm', { faMode: 2, faWind: h.R(.3, .8), faDetail: h.R(1.2, 1.7), oy: oy - .36, relief: .25, lit: .4, palOff: .15, palScale: .85, palMode: 0, drift: .4 }, { palette: 2, mat: 'Matte paper', name: 'Wheat' })], fx: { vig: .22, grain: .08, bloom: .1 } };
    } },
    barnDoor: { name: 'Barn Door', make(h) {
      const pal = h.pick([Color.fromHexList('Barn red', '140806,4a1410,9c2a20,c9beb0,faf6ec'), Color.fromHexList('Barn red', '140806,4a1410,9c2a20,c9beb0,faf6ec'), Color.fromHexList('Milk blue', '0c1418,24434d,4f8391,cfd3cc,f7f4ea'), Color.fromHexList('Weathered', '14110f,3a332c,77695a,b3aca0,f3eee2'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('farm', { faMode: 1, faDetail: h.R(.7, 1.2), scale: h.R(.95, 1.25), relief: .3, palMode: 0 }, { mat: 'Matte paper', name: 'Door' })], fx: { vig: .3, grain: .07 } };
    } },
    wheatField: { name: 'Wheat Field', make(h) {
      const sky = h.pick([PAL('Peach Sorbet'), PAL('Sunset Boulevard'), PAL('Glacier'), PAL('Desert Dusk'), h.pal('vivid')]), pal = h.pick([Color.fromHexList('Wheat', '3a2408,7a5212,c08f2a,e6c25a,f8e9b0'), Color.fromHexList('Wheat', '3a2408,7a5212,c08f2a,e6c25a,f8e9b0'), PAL('Matcha'), PAL('Gold Leaf')]);
      return { palettes: [sky, pal], bg: palHex(pal, .3), layers: [layer('gradient', { gType: 0, invert: 1, palMode: 0, palOff: .15, palScale: .85, gNoise: .2 }, { name: 'Sky' }),
        layer('gradient', { gType: 1, opacity: .85, mask: 1, maskSize: h.R(.04, .1), maskFeather: h.R(.35, .6), maskX: h.R(-.5, .5), maskY: h.R(0, .25) }, { blend: 2, solid: '#fff0cc', name: 'Sun' }),
        layer('farm', { faMode: 2, faWind: h.R(.3, 1.1), faDetail: h.R(.7, 1.2), oy: h.R(-.05, .1), scale: h.R(1, 1.3), relief: .3, lit: .4, palMode: 0, drift: .4 }, { palette: 1, mat: 'Matte paper', name: 'Wheat' })], fx: { bloom: .25, bloomThr: .75, vig: .25, grain: .09 } };
    } },
    flannel: { name: 'Flannel', make(h) {
      const buf = h.chance(.4), pal = buf ? h.pick([Color.fromHexList('Lumberjack', '0c0908,3f0c0c,8c1a1c,b8292b'), Color.fromHexList('Lumberjack', '0c0908,3f0c0c,8c1a1c,b8292b'), Color.fromHexList('Pine check', '07100c,0f3022,1f5c40,2f8059'), PAL('Graphite')]) : h.pick([PAL('Blood Moon'), PAL('Forest Mist'), PAL('Nordic Dawn'), PAL('Terracotta'), PAL('Cobalt & Clay'), h.pal('night')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('textile', { txWeave: buf ? 1 : 2, scale: buf ? h.R(1, 1.8) : h.R(.8, 1.5), txThreads: h.pick([26, 32, 40]), txThread: .45, txVar: h.R(.15, .3), txFuzz: h.R(.7, 1.1), rot: h.pick([0, 0, h.R(-20, 20)]), relief: .35, palMode: 0 }, { mat: 'Velvet', name: 'Flannel' }),
        layer('ribbons', { rMode: 2, rCount: 4, rAmp: .8, rFreq: .7, rShade: 1, rThick: .4, rot: h.R(-60, 60), opacity: h.R(.18, .4) }, { blend: 4, palette: 0, solid: '#808080', name: 'Soft folds' })], fx: { vig: .3, grain: .07 } };
    } },
    crosshatch: { name: 'Crosshatch', make(h) {
      const pal = h.pick([Color.fromHexList('Iron gall', '14100c,3c2c1c,8a6f50,e6d9bf,f5ecd8'), Color.fromHexList('Black ink', '0c0d10,33363c,8a8e94,e4e4df,f7f6f1'), Color.fromHexList('Blue ink', '0a1440,24409a,7a92d0,e2e6ee,f8f8f4'), Color.fromHexList('Chalk on slate', 'f4f2ea,c6d0d2,6f8488,27343a,1b252a'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('sketch', { skMode: h.pick([0, 0, 0, 2]), skField: h.I(0, 3), skDense: h.R(.75, 1.35), skPen: h.R(.9, 1.4), skContrast: h.R(.95, 1.35), skWobble: h.R(.4, 1.2), skTint: h.R(0, .7), palMode: 0 }, { name: 'Drawing' })], fx: { vig: .12, grain: .1 } };
    } },
    charcoalSketch: { name: 'Charcoal Sketch', make(h) {
      const pal = h.pick([Color.fromHexList('Charcoal', '0b0b0c,2a2a2c,75736f,ddd8cd,f3eee3'), Color.fromHexList('Charcoal', '0b0b0c,2a2a2c,75736f,ddd8cd,f3eee3'), Color.fromHexList('Sanguine', '3a0f08,7a2a18,b8694c,ead8c2,f6ebda'), Color.fromHexList('Toned paper', '0d0c0c,2f2a28,6b5f55,a8957f,b9a78f')]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('sketch', { skMode: 1, skField: h.pick([0, 1, 2, 2, 3]), skDense: h.R(.6, 1.2), skPen: h.R(.95, 1.35), skContrast: h.R(1, 1.5), skWobble: h.R(.6, 1.4), skTint: .1, lit: .35, relief: .2, palMode: 0 }, { mat: 'Matte paper', name: 'Charcoal' })], fx: { vig: .15, grain: .1 } };
    } },
    concreteWall: { name: 'Concrete', make(h) {
      const pal = h.pick([Color.fromHexList('Concrete', '2b2c2e,5c5e60,8d8f8f,b7b7b3,d9d8d2'), Color.fromHexList('Concrete', '2b2c2e,5c5e60,8d8f8f,b7b7b3,d9d8d2'), Color.fromHexList('Warm concrete', '2e2925,665c53,988b7d,c2b6a6,e2d9cb'), PAL('Graphite'), h.pal('pastel')]), md = h.I(0, 2);
      return { palettes: [pal, Color.fromHexList('Light', '101010,808080,f6f6f6')], bg: palHex(pal, .5), layers: [layer('concrete', { ccMode: md, ccStain: h.R(.4, 1), ccPits: h.R(.2, .7), ccCrack: h.R(.3, .8), ccPanel: md == 1 ? 0 : h.pick([1, 1, 0]), relief: .32, palMode: 0, scale: h.R(.9, 1.5) }, { mat: 'Matte paper', name: 'Concrete' }),
        layer('gradient', { gType: 0, rot: h.R(-60, 60), opacity: h.R(.35, .65), palMode: 0 }, { blend: 4, palette: 1, name: 'Raking light' })], fx: { vig: .3, grain: .08 } };
    } },
    forgeCoals: { name: 'Forge Coals', make(h) {
      const pal = h.pick([Color.fromHexList('Forge', '0b0808,3a0a05,a82008,f26a12,ffd27a'), Color.fromHexList('Forge', '0b0808,3a0a05,a82008,f26a12,ffd27a'), PAL('Blood Moon'), Color.fromHexList('Gas forge', '05070c,0a1f4a,1f5fd0,6fd0ff,f0fbff')]);
      return { palettes: [pal], bg: '#060404', layers: [layer('molten', { moMode: 1, moHeat: h.R(.45, .8), moScale: h.R(.75, 1.4), relief: .5, lit: .45, emit: .45, palMode: 0, drift: .4 }, { mat: 'Clay', name: 'Coals' }),
        layer('stars', { stDensity: .16, stSize: .7, stGlow: 1, stFlare: 0, stLayers: 2, palOff: .6, palScale: .4, palMode: 0, drift: .3 }, { blend: 8, name: 'Embers' })], fx: { bloom: h.R(.45, .75), bloomThr: .5, vig: .4, grain: .07 } };
    } },
    forgeSparks: { name: 'Forge Sparks', make(h) {
      const pal = h.pick([PAL('Ember'), PAL('Ember'), PAL('Blood Moon'), Color.fromHexList('Weld', '030509,0b2c5c,3f9ae8,c8efff,ffffff'), h.pal('vivid')]);
      return { palettes: [pal], bg: '#040303', layers: [layer('noise', { nWarp: .7, nOct: 5, nContrast: 1.8, scale: 1, palScale: .3, palMode: 0, opacity: .8 }, { name: 'Smoke' }),
        layer('molten', { moMode: 3, moHeat: h.R(.6, .95), moScale: h.R(.9, 1.4), scale: h.R(.95, 1.3), rot: h.R(-35, 35), palMode: 0, emit: .3, drift: .8 }, { blend: 8, name: 'Sparks' })], fx: { bloom: h.R(.5, .8), bloomThr: .5, vig: .4, grain: .08 } };
    } },
    forgedSteel: { name: 'Forged Steel', make(h) {
      const pal = h.pick([PAL('Graphite'), PAL('Graphite'), PAL('Ink'), PAL('Indigo Dye'), Color.fromHexList('Heat tint', '1c1a2a,3f2f6a,2f6f9a,b98a3a,ecd9a8'), h.pal('night')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('molten', { moMode: 2, moHeat: h.R(.2, 1), moScale: h.R(.7, 1.6), rot: h.R(-90, 90), relief: .22, rough: .32, metal: .75, microAmt: .15, palMode: 0, bri: 1.2 }, { mat: 'Brushed metal', name: 'Pattern-welded steel' })], light: { env: 0 }, fx: { vig: .35, grain: .05, bloom: .12, bloomThr: .85 } };
    } },
    lavaFlow: { name: 'Lava Flow', make(h) {
      const pal = h.pick([Color.fromHexList('Lava', '0a0707,4a0d04,c42a06,ff7a14,ffe08a'), Color.fromHexList('Lava', '0a0707,4a0d04,c42a06,ff7a14,ffe08a'), PAL('Ember'), PAL('Blood Moon'), Color.fromHexList('Sulphur', '07080d,1a1a5c,3b4fe0,8fb4ff,f2f6ff')]); pal.stops[0].c = '#0a0808';
      return { palettes: [pal], bg: '#080505', layers: [layer('molten', { moMode: 0, moHeat: h.R(.3, .8), moScale: h.R(.7, 1.4), rot: h.R(-60, 60), relief: .55, lit: .55, emit: .45, palMode: 0, drift: .5 }, { mat: 'Clay', name: 'Lava' })], fx: { bloom: h.R(.4, .75), bloomThr: .5, vig: .35, grain: .07 } };
    } },
    /* ---- ink, relief, scales, crystal, rope, paint, labels, puffy stars, caverns ---- */
    wobblyInk: { name: 'Wobbly Ink', make(h) {
      const pal = h.pick([Color.fromHexList('Funnies', '141214,2f7f8c,e2553d,f3b33d,b9cf5a,f6ead0'), Color.fromHexList('Saturday', '141214,6a4a9c,ef7f5a,5fb6c9,f4d35e,f8efe0'), PAL('Retro Print'), PAL('Coral Reef'), h.pal('vivid'), h.pal('pastel')]); pal.stops[0].c = '#141214';
      return { palettes: [pal], bg: palHex(pal, .6), layers: [layer('ink', { ikMode: 0, ikLine: h.R(.95, 1.5), ikWobble: h.R(.8, 1.6), ikFill: h.R(.4, .85), scale: h.R(.75, 1.5), rot: h.R(-30, 30), palMode: 0 }, { name: 'Ink patches' })], fx: { vig: .1, grain: .08 } };
    } },
    cartoonStripes: { name: 'Cartoon Stripes', make(h) {
      const pal = h.pick([Color.fromHexList('Jumper', '141214,1f6f6b,e07a3f,f2c14e,fbf4e4'), Color.fromHexList('Awning', '141214,2d4f8f,7fb2d6,e9785f,fdf6ea'), PAL('Retro Print'), h.pal('vivid'), h.pal('pastel')]); pal.stops[0].c = '#141214';
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('ink', { ikMode: 1, ikLine: h.R(.95, 1.5), ikWobble: h.R(.8, 1.7), ikFill: h.R(.3, .9), scale: h.R(.75, 1.35), rot: h.pick([0, 0, h.R(-35, 35), 90]), palMode: 0 }, { name: 'Striped jumper' })], fx: { vig: .12, grain: .08 } };
    } },
    noirInk: { name: 'Noir Ink', make(h) {
      const pal = h.pick([Color.fromHexList('Cold ink', '060709,5c7391,aac0d6,f4f8fb'), Color.fromHexList('Sepia noir', '0b0806,7d5a3c,cdb08a,f8f0e0'), Color.fromHexList('Red light', '080507,8f1f2d,d9554f,fbeee6'), Color.fromHexList('Green screen', '040806,2f6b52,8cc7a0,f0fbf2'), h.pal('night')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('ink', { ikMode: 2, ikLine: h.R(.6, 1.4), ikWobble: h.R(.5, 1.6), ikFill: h.R(.5, 1), scale: h.R(.7, 1.4), rot: h.R(-60, 60), palMode: 0 }, { name: 'Noir shadows' })], fx: { vig: .15, grain: .12 } };
    } },
    markerDoodles: { name: 'Marker Doodles', make(h) {
      const pal = h.pick([Color.fromHexList('Black marker', '101012,101012,101012,101012,fbfaf5'), Color.fromHexList('Classroom', '16181d,c8372d,1f5fae,2c8a4b,fbfaf4'), Color.fromHexList('Highlighters', 'e6317f,00a3c4,f08a00,5b3fd1,fffdf5'), Color.fromHexList('Chalkboard', 'f6f3ea,ffd166,8fd3c1,f49a9a,1d2b28'), Color.fromHexList('Kraft', '2a1a12,7a2e1e,2c4d4a,3b2a1e,d8b98c')]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('ink', { ikMode: 3, ikCut: 1, ikLine: h.R(.9, 1.5), ikWobble: h.R(.8, 1.8), ikFill: h.R(.65, 1), scale: h.R(.7, 1.3), rot: h.R(-14, 14), palMode: 0 }, { name: 'Doodles' })], fx: { vig: .06, grain: .08 } };
    } },
    carvedStone: { name: 'Carved Stone', make(h) {
      const pal = h.pick([Color.fromHexList('Granite', '14171a,3d4448,6f787a,a3aba8,dfe3da'), Color.fromHexList('Mossy', '10150f,37432f,6b7558,a4a888,e3e1c8'), Color.fromHexList('Basalt', '08090c,20252d,424b57,7b8794,cfd8de'), PAL('Sandstone'), PAL('Copper Patina')]);
      return { palettes: [pal], bg: palHex(pal, .3), layers: [layer('relief', { reMode: 0, reDense: h.R(.8, 1.4), reDepth: h.R(.85, 1.2), reWear: h.R(.5, 1.1), scale: h.R(.75, 1.35), relief: .42, palMode: 0 }, { mat: 'Matte paper', name: 'Carving' })], fx: { vig: .35, grain: .07 } };
    } },
    glowingRunes: { name: 'Glowing Runes', make(h) {
      const glow = h.pick(['43f0d0', 'ffb347', '9b7bff', '7dff8a', 'ff5f7a', '5fc4ff']), pal = Color.fromHexList('Inlay', '040506,10151a,1d262d,26323a,' + glow + ',' + glow);
      [0, .25, .48, .62, .84, 1].forEach((x, i) => { pal.stops[i].p = x; });
      return { palettes: [pal], bg: '#050608', layers: [layer('relief', { reMode: h.pick([0, 0, 1]), reDense: h.R(.8, 1.3), reDepth: 1, reWear: h.R(.4, .9), reTint: 0, reGlow: h.R(.75, 1), scale: h.R(.75, 1.4), relief: .4, lit: .75, emit: .5, palMode: 0, drift: .4 }, { mat: 'Matte paper', name: 'Runes' })], fx: { bloom: h.R(.55, .9), bloomThr: .45, vig: .45, grain: .07 } };
    } },
    glyphWall: { name: 'Glyph Wall', make(h) {
      const pal = h.pick([Color.fromHexList('Tomb paint', '231409,2f5d7c,c98a4b,a83a24,f1ddb0'), Color.fromHexList('Limestone', '2a1d12,7b5638,c09a6c,dcbf92,f6e8cb'), Color.fromHexList('Torchlight', '120705,4a1d10,8f4a22,c9833f,f4cf8a'), Color.fromHexList('Night temple', '070a18,1c2a5a,41508c,c79a3f,f3dfa6')]);
      return { palettes: [pal, Color.fromHexList('Torch', '16100c,8c8070,fff6e4')], bg: palHex(pal, .5), layers: [layer('relief', { reMode: 1, reDense: h.R(.75, 1.2), reDepth: h.R(.8, 1.1), reWear: h.R(.4, .9), reTint: h.pick([0, .7, .9]), scale: h.R(.85, 1.4), relief: .36, palMode: 0 }, { mat: 'Matte paper', name: 'Glyphs' }),
        layer('gradient', { gType: 1, scale: 1.2, invert: 1, ox: h.R(-.4, .4), oy: h.R(-.1, .3), opacity: h.R(.5, .85), palMode: 0 }, { blend: 4, palette: 1, name: 'Torchlight' })], fx: { vig: .45, grain: .08 } };
    } },
    beadedCollar: { name: 'Beaded Collar', make(h) {
      const pal = h.pick([Color.fromHexList('Faience', '0a1024,123f86,1f9aa3,c0442c,e9b23f,ffe9a8'), Color.fromHexList('Carnelian', '160807,7a1f16,d0562f,1f6d6a,e0a83a,ffe6b0'), Color.fromHexList('Malachite', '05140f,0d4d3b,2f9c77,7a2f5a,dfb04a,fff0c2'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('relief', { reMode: 2, reDense: h.R(.75, 1.25), reDepth: 1, scale: h.R(.85, 1.4), ox: h.R(-.35, .35), oy: h.R(-.1, .15), relief: .45, coat: .5, envRef: .35, palMode: 0 }, { mat: 'Ceramic glaze', name: 'Beads' })], fx: { vig: .35, grain: .05, bloom: .15 } };
    } },
    dragonScales: { name: 'Dragon Scales', make(h) {
      const pal = h.pick([PAL('Emerald City'), PAL('Blood Moon'), PAL('Nightshade'), PAL('Copper Patina'), PAL('Gold Leaf'), PAL('Midnight Aurora'), h.pal('deep')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('scales', { scMode: 1, scKeel: h.R(.5, 1), scVar: h.R(.5, 1), scFlow: h.R(.6, 1.6), scale: h.R(.75, 1.5), rot: h.R(-50, 50), relief: .5, irid: h.pick([0, 0, .3]), palMode: 0 }, { mat: h.pick(['Glossy plastic', 'Satin', 'Pearlescent paint']), name: 'Scales' })], fx: { vig: .45, grain: .06, bloom: .12 } };
    } },
    serpentSkin: { name: 'Serpent Skin', make(h) {
      const pal = h.pick([Color.fromHexList('Viper', '0b0f0a,2f3d1f,6d7a34,b7a95a,f0e6b2'), Color.fromHexList('Coral snake', '0c0808,45100e,b3321f,e8a13a,fbeec0'), Color.fromHexList('Sidewinder', '20140c,5a3d26,9c7446,d1ad78,f6e6c4'), PAL('Oil Slick'), h.pal('deep')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('scales', { scMode: 2, scKeel: h.R(.2, .6), scVar: h.R(.4, .9), scFlow: h.R(.8, 1.8), scale: h.R(.45, .9), rot: h.R(-60, 60), relief: .42, palMode: 0 }, { mat: 'Satin', name: 'Skin' })], fx: { vig: .4, grain: .06 } };
    } },
    fishScales: { name: 'Fish Scales', make(h) {
      const pal = h.pick([PAL('Lagoon'), PAL('Opal'), PAL('Coral Reef'), PAL('Ocean Depth'), PAL('Rose Gold'), h.pal('pastel')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('scales', { scMode: 0, scKeel: 0, scVar: h.R(.4, 1), scFlow: h.R(.3, 1.4), scale: h.R(.85, 1.7), rot: h.pick([0, 90, h.R(-60, 60)]), relief: .4, irid: h.R(.2, .6), palMode: 0 }, { mat: 'Pearl', name: 'Scales' })], fx: { vig: .3, grain: .05, bloom: .12 } };
    } },
    crystalBurst: { name: 'Crystal Burst', make(h) {
      const pal = h.pick([PAL('Emerald City'), PAL('Infrared'), PAL('Citrus Pop'), PAL('Aurora Borealis'), h.pal('vivid'), h.pal('vivid')]), dark = h.pal('deep');
      return { palettes: [pal, dark], bg: '#07070c', layers: [layer('gradient', { gType: 1, scale: h.R(.9, 1.4), invert: 1, palScale: .5, palMode: 0 }, { palette: 1, name: 'Backdrop' }),
        layer('crystal', { crMode: 2, crCount: 34, crGlow: .3, crWidth: h.R(.7, 1.1), opacity: .45, scale: 1.2, lit: .3, palMode: 0, drift: .4 }, { mat: 'Ceramic glaze', name: 'Splinters' }),
        layer('crystal', { crMode: 0, crCount: h.I(24, 40), crWidth: h.R(.8, 1.3), crGlow: h.R(.4, .9), scale: h.R(.95, 1.6), ox: h.R(-.35, .35), oy: h.R(-.15, .15), relief: .3, lit: .45, emit: .15, palMode: 0 }, { mat: 'Ceramic glaze', name: 'Burst' })], fx: { bloom: h.R(.3, .55), bloomThr: .65, ca: h.R(0, .15), vig: .4, grain: .05 } };
    } },
    crystalCave: { name: 'Crystal Cave', make(h) {
      const pal = h.pick([PAL('Midnight Aurora'), PAL('Dragonfruit'), PAL('Nightshade'), PAL('Lagoon'), PAL('Infrared'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('gradient', { gType: 1, scale: h.R(.8, 1.2), invert: 1, palScale: .75, palMode: 0, gNoise: .25 }, { name: 'Glow' }),
        layer('cavern', { cvLayers: 4, cvOpen: h.R(1, 1.25), cvSpike: h.R(.5, 1), cvVine: 0, cvGlow: h.R(.4, .8), palScale: .55, palMode: 0, relief: .2, lit: .3 }, { mat: 'Matte paper', name: 'Cave' }),
        layer('crystal', { crMode: 1, crCount: h.I(24, 40), crWidth: h.R(.8, 1.3), crGlow: h.R(.4, .9), crCeil: h.R(.15, .45), relief: .25, lit: .4, emit: .2, palOff: .12, palMode: 0 }, { mat: 'Ceramic glaze', name: 'Crystals' }),
        layer('stars', { stDensity: .2, stSize: .8, stGlow: 1, stFlare: .1, stLayers: 2, palOff: .5, palScale: .5, palMode: 0, drift: .3 }, { blend: 8, name: 'Dust' })], fx: { bloom: h.R(.4, .7), bloomThr: .6, vig: .45, grain: .06 } };
    } },
    shipRigging: { name: "Ship's Rigging", make(h) {
      const sky = h.pick([PAL('Sunset Boulevard'), PAL('Desert Dusk'), PAL('Nordic Dawn'), PAL('Lagoon'), PAL('Ember'), PAL('Citrus Pop')]), rope = h.pick([Color.fromHexList('Tarred', '0b0807,2a1c14,5a3f2a,8d6a47'), Color.fromHexList('Hemp', '1f140c,5f4327,a47d4e,e0c08c')]);
      return { palettes: [sky, rope], bg: palHex(sky, .4), layers: [layer('gradient', { gType: 0, palMode: 0, invert: h.I(0, 1), palScale: .9, gNoise: .15 }, { name: 'Sky' }),
        layer('gradient', { gType: 1, opacity: .9, mask: 1, maskSize: h.R(.05, .12), maskFeather: h.R(.35, .6), maskX: h.R(-.5, .5), maskY: h.R(-.25, .1) }, { blend: 2, solid: '#ffe7b8', name: 'Sun' }),
        layer('noise', { nWarp: .5, nOct: 5, nContrast: 2.2, scale: 1.1, stretch: 1.4, opacity: .38, cut: 1, cutLevel: .58, cutSoft: .22 }, { blend: 2, solid: '#fff0dc', name: 'Clouds' }),
        layer('rope', { rpMode: 1, rpThick: h.R(.85, 1.3), rpSlack: h.R(.5, 1.2), scale: h.R(.9, 1.35), rot: h.R(-14, 14), ox: h.R(-.15, .15), relief: .35, lit: .7, palMode: 0 }, { palette: 1, mat: 'Matte paper', name: 'Rigging' })], fx: { bloom: .25, bloomThr: .75, vig: .3, grain: .09 } };
    } },
    cargoNet: { name: 'Cargo Net', make(h) {
      const back = h.pick([PAL('Ocean Depth'), PAL('Terracotta'), PAL('Cobalt & Clay'), h.pal('deep')]), rope = h.pick([Color.fromHexList('Hemp', '1f140c,6b4c2c,b38b58,ecd2a0'), Color.fromHexList('Signal orange', '2a0c04,a8380c,f07a26,ffd09a'), Color.fromHexList('Sea green', '04201e,0f5f58,3aa595,c9f2de')]);
      return { palettes: [back, rope], bg: palHex(back, 0), layers: [layer('wood', { palMode: 0, palScale: .6, relief: .25, rot: h.pick([0, 90]) }, { mat: 'Matte paper', name: 'Planks' }),
        layer('rope', { rpMode: 0, rpThick: h.R(.9, 1.6), rpSlack: h.R(.4, 1.3), scale: h.R(.8, 1.5), rot: h.R(-12, 12), relief: .45, palMode: 0, shOp: .55, shDist: .022, shBlur: .022 }, { palette: 1, mat: 'Matte paper', name: 'Net' })], fx: { vig: .35, grain: .07 } };
    } },
    ropeCoil: { name: 'Rope Coil', make(h) {
      const pal = h.pick([Color.fromHexList('Hemp', '1f140c,6b4c2c,b38b58,ecd2a0'), Color.fromHexList('Manila', '2b1c0e,8a6433,d0a765,fbe8bd'), PAL('Indigo Dye'), PAL('Rose Gold'), PAL('Moss & Stone')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('rope', { rpMode: 2, rpThick: h.R(.9, 1.7), rpTwist: h.R(.8, 1.2), rpSlack: h.R(.4, 1.2), scale: h.R(.8, 1.3), relief: .45, palMode: 0 }, { mat: 'Matte paper', name: 'Coil' })], fx: { vig: .4, grain: .07 } };
    } },
    paintDrips: { name: 'Paint Drips', make(h) {
      const pal = h.pick([PAL('Citrus Pop'), PAL('Candy Shop'), PAL('Neon Tokyo'), PAL('Retro Print'), PAL('Coral Reef'), h.pal('vivid'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('paint', { paMode: 0, paCount: h.I(4, 7), paFlow: h.R(.7, 1.3), scale: h.R(.95, 1.25), relief: .24, coat: .7, envRef: .2, palMode: 0, shOp: .25, shDist: .012, shBlur: .02 }, { mat: 'Glossy plastic', name: 'Drips' })], fx: { vig: .2, grain: .05, bloom: .1 } };
    } },
    paintSplatter: { name: 'Paint Splatter', make(h) {
      const pal = h.pick([PAL('Neon Tokyo'), PAL('Citrus Pop'), PAL('Dragonfruit'), PAL('Electric Lime'), h.pal('vivid'), h.pal('vivid')]), light = h.chance(.45);
      return { palettes: [pal], bg: light ? '#f4f0e6' : '#101014', layers: [layer('concrete', { ccMode: 0, ccPanel: 0, ccPits: .2, relief: .15, lit: .5 }, { mat: 'Matte paper', solid: light ? '#f4f0e6' : '#17171c', name: 'Wall' }),
        layer('paint', { paMode: 1, paFlow: h.R(.9, 1.5), paRough: h.R(.6, 1.3), scale: h.R(.8, 1.4), relief: .35, coat: .6, envRef: .2, palMode: 0 }, { mat: 'Glossy plastic', name: 'Splatter' })], fx: { vig: .2, grain: .07 } };
    } },
    dryBrush: { name: 'Dry Brush', make(h) {
      const pal = h.pick([PAL('Vaporwave'), PAL('Peach Sorbet'), PAL('Lagoon'), PAL('Terracotta'), PAL('Risograph'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('noise', { nOct: 5, scale: 1.1, palOff: .72, palScale: .25, palMode: 0, relief: .15, lit: .6 }, { mat: 'Matte paper', name: 'Ground' }),
        layer('paint', { paMode: 2, paCount: h.I(5, 8), paFlow: h.R(.9, 1.5), paRough: h.R(.6, 1.2), paAngle: h.R(-50, 50), scale: h.R(.95, 1.4), relief: .4, micro: 0, palMode: 0 }, { mat: 'Satin', name: 'Strokes' })], fx: { vig: .2, grain: .08 } };
    } },
    paintedPalms: { name: 'Painted Palms', make(h) {
      const pal = h.pick([PAL('Synthwave'), PAL('Sunset Boulevard'), PAL('Vaporwave'), PAL('Coral Reef'), PAL('Infrared'), h.pal('vivid')]), dark = Color.fromHexList('Palms', palHex(pal, 0).slice(1) + ',' + palHex(pal, .22).slice(1) + ',' + palHex(pal, .5).slice(1));
      const sx = h.R(-.35, .35);
      return { palettes: [pal, dark], bg: palHex(pal, .4), layers: [layer('gradient', { gType: 0, palMode: 0, invert: 1, palOff: .18, palScale: .82, gNoise: .12 }, { name: 'Sky' }),
        layer('paint', { paMode: 2, paCount: h.I(3, 5), paFlow: 1.5, paRough: 1.1, paAngle: h.R(-8, 8), opacity: .55, palOff: .35, palScale: .6, palMode: 0 }, { name: 'Brushed clouds' }),
        layer('gradient', { gType: 1, scale: h.R(.55, .75), cut: 1, cutLevel: .5, cutInv: 1, ox: sx, oy: h.R(-.02, .12) }, { solid: palHex(pal, .95), name: 'Sun' }),
        layer('paint', { paMode: 3, paCount: h.I(4, 7), paRough: h.R(.6, 1.3), scale: h.R(.95, 1.25), oy: h.R(-.06, .02), palMode: 0, drift: .4 }, { palette: 1, name: 'Palms' })], fx: { bloom: .2, bloomThr: .8, vig: .2, grain: .12 } };
    } },
    techLabels: { name: 'Tech Labels', make(h) {
      const pal = h.pick([Color.fromHexList('Hazard', '0b0b0c,f2a900,f2a900,f6f3ea'), Color.fromHexList('Lab red', '0c0a0b,c9213a,e2566a,f7f1ee'), Color.fromHexList('Terminal', '05100b,1f7a4a,4fd08a,ecfff2'), Color.fromHexList('Blueprint', '071030,2f5fd0,7fa6f5,f2f6ff'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('label', { laMode: 0, laDense: h.R(.75, 1.3), laWear: h.R(0, .5), rot: h.pick([0, 0, 90, h.R(-15, 15)]), relief: .15, palMode: 0 }, { mat: 'Matte paper', name: 'Labels' })], fx: { vig: .2, grain: .08 } };
    } },
    warningTape: { name: 'Warning Tape', make(h) {
      const pal = h.pick([Color.fromHexList('Caution', '101010,b88200,ffc400'), Color.fromHexList('Caution', '101010,b88200,ffc400'), Color.fromHexList('Danger', '160506,c21f26,f7f1ec'), Color.fromHexList('Hot pink', '12060f,a01460,ff5fb0'), Color.fromHexList('Lab green', '05120a,1c7a3e,a8f04a')]), wall = h.pick([PAL('Graphite'), PAL('Carbon'), h.pal('deep')]);
      return { palettes: [wall, pal], bg: palHex(wall, .2), layers: [layer('concrete', { ccMode: h.I(0, 2), ccStain: .8, ccPanel: 1, relief: .25, palScale: .7, palMode: 0 }, { mat: 'Matte paper', name: 'Wall' }),
        layer('label', { laMode: 1, laDense: h.R(.6, 1.2), laWear: h.R(.1, .6), scale: h.R(.9, 1.4), rot: h.R(-20, 20), relief: .2, palMode: 0, shOp: .5, shDist: .012, shBlur: .02 }, { palette: 1, mat: 'Satin', name: 'Tape' })], fx: { vig: .35, grain: .08 } };
    } },
    barcodes: { name: 'Barcodes', make(h) {
      const pal = h.pick([Color.fromHexList('Receipt', '0d0d0f,0d0d0f,c2293a,f7f5ef'), Color.fromHexList('Inverse', 'f4f4f0,f4f4f0,ff4f3a,0d0d10'), Color.fromHexList('Violet', '1a0b3a,1a0b3a,e0407f,efe8ff'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('label', { laMode: 2, laCut: 1, laDense: h.R(.6, 1.3), laWear: h.R(0, .45), rot: h.pick([0, 0, 90, h.R(-30, 30)]), palMode: 0 }, { name: 'Bars' })], fx: { vig: .15, grain: .08 } };
    } },
    puffyStars: { name: 'Puffy Stars', make(h) {
      const pal = h.pick([Color.fromHexList('Butter', '4a2606,c9780d,ffb81f,ffe07a,fffbe6'), PAL('Candy Shop'), PAL('Peach Sorbet'), PAL('Dragonfruit'), PAL('Seafoam'), h.pal('vivid')]), sky = h.pick([PAL('Deep Space'), PAL('Lavender Haze'), PAL('Indigo Dye'), PAL('Cotton Candy'), h.pal('deep')]);
      return { palettes: [sky, pal], bg: palHex(sky, .2), layers: [layer('gradient', { gType: h.I(0, 1), palMode: 0, palScale: .7 }, { name: 'Sky' }),
        layer('puffy', { puMode: 0, puShape: h.pick([0, 0, 0, 1, 2, 3]), puFill: h.R(.5, .85), puRound: h.R(.8, 1.4), puLine: h.pick([0, 0, 0, .7]), puShine: h.R(.4, .9), scale: h.R(.8, 1.4), rot: h.R(-20, 20), relief: .4, palMode: 0, shOp: .4, shDist: .022, shBlur: .035, drift: .4 }, { palette: 1, mat: h.pick(['Glossy plastic', 'Satin', 'Ceramic glaze']), name: 'Stars' })], fx: { vig: .25, grain: .05, bloom: .15 } };
    } },
    cometTrails: { name: 'Comet Trails', make(h) {
      const pal = h.pick([PAL('Vaporwave'), PAL('Citrus Pop'), PAL('Coral Reef'), PAL('Neon Tokyo'), h.pal('vivid'), h.pal('vivid')]), sky = h.pick([PAL('Deep Space'), PAL('Midnight Aurora'), PAL('Nightshade'), h.pal('deep')]);
      return { palettes: [sky, pal], bg: palHex(sky, 0), layers: [layer('gradient', { gType: 0, palMode: 0, palScale: .55, gNoise: .2 }, { name: 'Sky' }),
        layer('stars', { stDensity: .35, stSize: .7, stGlow: .6, stLayers: 3, palMode: 0, palOff: .6, palScale: .4 }, { blend: 8, name: 'Far stars' }),
        layer('puffy', { puMode: 1, puShape: h.pick([0, 0, 1, 3]), puFill: h.R(.35, .8), puRound: h.R(.7, 1.3), puShine: .5, scale: h.R(.95, 1.25), rot: h.pick([0, 0, h.R(-35, 35)]), relief: .3, lit: .5, palMode: 0, emit: .1, drift: .5 }, { palette: 1, mat: 'Satin', name: 'Comets' })], fx: { vig: .25, grain: .07, bloom: h.R(.2, .4), bloomThr: .7 } };
    } },
    deepCavern: { name: 'Deep Cavern', make(h) {
      const pal = h.pick([Color.fromHexList('Toxic dusk', '07060f,1e1838,4a3a72,7f9a4a,e8f08a'), PAL('Forest Mist'), PAL('Nightshade'), PAL('Lagoon'), PAL('Ember'), PAL('Plum Wine'), h.pal('night')]);
      return { palettes: [pal], bg: palHex(pal, .9), layers: [layer('gradient', { gType: 1, scale: h.R(.7, 1.1), invert: 1, palOff: .35, palScale: .65, palMode: 0, gNoise: .3 }, { name: 'Light beyond' }),
        layer('cavern', { cvLayers: h.I(5, 7), cvOpen: h.R(.85, 1.15), cvSpike: h.R(.6, 1.4), cvVine: h.R(.2, .8), cvGlow: h.R(.5, .95), palMode: 0, relief: .22, lit: .35, drift: .3, scale: h.R(.95, 1.2) }, { mat: 'Matte paper', name: 'Cavern' }),
        layer('stars', { stDensity: .22, stSize: .8, stGlow: 1.1, stFlare: 0, stLayers: 2, palOff: .55, palScale: .45, palMode: 0, drift: .3 }, { blend: 8, name: 'Spores' })], fx: { bloom: h.R(.35, .6), bloomThr: .65, vig: .35, grain: .08 } };
    } },
    popPanels: { name: 'Pop Panels', make(h) {
      const pal = h.pick([PAL('Risograph'), PAL('Citrus Pop'), PAL('Dragonfruit'), PAL('Bauhaus'), h.pal('vivid'), h.pal('vivid')]), a = h.R(.35, .6), b = h.R(.7, .95), r = h.R(-24, 24), c = i => palHex(pal, i);
      return { palettes: [pal], bg: c(b), layers: [layer('gradient', { gType: 0, rot: r, palMode: 0, palOff: a - .1, palScale: .35 }, { name: 'Flat colour' }),
        layer('stripes', { lnMode: 2, lnDuty: h.R(.4, .65), scale: h.R(.16, .26), rot: 45, lnVar: 0, lnCut: 1, opacity: .8, mask: 2, maskSize: .7, maskFeather: 1, maskRot: r }, { solid: c(b), name: 'Halftone dots' }),
        layer('rays', { ryMode: 0, ryCount: h.I(10, 18), ryCut: 1, ryVar: 0, opacity: .85, ox: h.R(-.5, .5), oy: h.R(-.35, .35), cut: 0, mask: 3, maskSize: h.R(.18, .3), maskFeather: 0, maskRot: r }, { solid: c(.98), name: 'Burst panel' }),
        layer('shapes', { sShape: h.pick([0, 5, 8, 6]), sSize: 1.1, sSizeVar: .4, sSoft: 0, sLayers: 2, sDepth: 0, sFill: .35, sAlphaVar: 0, sCoh: 0, sRotVar: .3, scale: h.R(.6, .95), palMode: 0, shOp: 1, shDist: .022, shBlur: 0, shAng: -45 }, { name: 'Cut-outs' })], fx: { vig: 0, grain: .1 } };
    } },
    /* ---- funky ---- */
    discoBall: { name: 'Disco Ball', make(h) {
      const pal = h.pick([PAL('Infrared'), PAL('Vaporwave'), PAL('Citrus Pop'), PAL('Neon Tokyo'), h.pal('vivid'), h.pal('vivid')]), room = h.pick([PAL('Nightshade'), PAL('Plum Wine'), PAL('Deep Space'), PAL('Indigo Dye'), h.pal('deep')]), ox = h.R(-.4, .4), oy = h.R(-.06, .08), sc = h.R(.8, 1.15);
      const silver = Color.fromHexList('Mirror', '30343e,' + [.25, .5, .75].map(x => palHex(pal, x).slice(1)).join(',') + ',ffffff');
      return { palettes: [room, silver, pal], bg: '#07060c', layers: [layer('gradient', { gType: 1, scale: h.R(.9, 1.3), invert: 1, ox, oy, palScale: .6, palMode: 0 }, { name: 'Room' }),
        layer('rays', { ryMode: 1, ryCount: h.I(14, 26), ryJitter: .8, rySoft: .6, ryVar: .8, ryFall: 1, ryCut: 1, opacity: h.R(.25, .5), ox, oy, palMode: 0 }, { palette: 2, blend: 8, name: 'Beams' }),
        layer('disco', { diMode: 2, diTiles: h.R(.8, 1.2), ox, oy, opacity: h.R(.5, .8), palMode: 0, drift: .5 }, { palette: 2, blend: 2, name: 'Light spots' }),
        layer('disco', { diMode: 0, diTiles: h.R(.8, 1.25), diJitter: h.R(.6, 1.2), diColor: h.R(.6, 1), scale: sc, ox, oy, palMode: 0, drift: .5 }, { palette: 1, name: 'Mirror ball' })], fx: { bloom: h.R(.4, .7), bloomThr: .75, vig: .35, grain: .06 } };
    } },
    supergraphic: { name: 'Supergraphic', make(h) {
      const pal = h.pick([Color.fromHexList('Rumpus room', '2b130c,6b2a16,c8501e,ef9a2a,f6d9a0'), Color.fromHexList('Avocado', '1d1a0e,4f5a1e,9aa03a,e2a72e,f7e8c2'), Color.fromHexList('Transit', '10203a,1f5fa0,e8502e,f7b32b,fbf1dc'), PAL('Retro Print'), PAL('Terracotta'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('groovy', { gvMode: 0, gvBands: h.I(3, 6), gvLine: h.pick([0, 0, .4, .8]), scale: h.R(.75, 1.6), rot: h.pick([0, 45, 45]), palMode: 0 }, { name: 'Supergraphic' })], fx: { vig: .12, grain: .13, fade: .06 } };
    } },
    flowerPower: { name: 'Flower Power', make(h) {
      const pal = h.pick([Color.fromHexList('Shag wagon', '5a2410,e2571e,f7a823,f26d9a,fff3d6'), Color.fromHexList('Kitchen curtain', '31411a,8fa32a,f2b632,e8632b,fff6de'), Color.fromHexList('Bubblegum', '4b1f63,a24bc9,ff6fb0,ffc94a,fff4ef'), PAL('Coral Reef'), h.pal('vivid')]);
      return { palettes: [pal], bg: palHex(pal, h.pick([0, 0, 1])), layers: [layer('groovy', { gvMode: 1, gvCut: 1, gvLine: h.pick([0, 0, .5, .9]), scale: h.R(.75, 1.45), rot: h.R(-30, 30), palMode: 0, drift: .3 }, { name: 'Flowers' })], fx: { vig: .1, grain: .13, fade: .05 } };
    } },
    checkerMelt: { name: 'Melting Checks', make(h) {
      const pal = h.pick([PAL('Candy Shop'), PAL('Vaporwave'), PAL('Citrus Pop'), PAL('Cotton Candy'), h.pal('vivid'), h.pal('pastel')]), ink = h.pick(['#0d0b12', '#0d0b12', palHex(h.pal('deep'), .1), '#fffaf0']);
      return { palettes: [pal], bg: palHex(pal, .8), layers: [layer('gradient', { gType: h.pick([0, 5]), rot: h.R(-60, 60), palOff: .32, palScale: .68, palMode: 0 }, { name: 'Colour' }),
        layer('groovy', { gvMode: 2, gvCut: 1, gvBands: h.R(4, 8), gvMelt: h.R(.8, 1.6), rot: h.pick([0, 0, 45, h.R(-30, 30)]), drift: .5 }, { solid: ink, name: 'Checks' })], fx: { vig: .15, grain: .08 } };
    } },
    neonLeopard: { name: 'Neon Leopard', make(h) {
      const pal = h.pick([Color.fromHexList('Hot pink', '120812,3a1030,ff2f8e,ff8a4a,ffc13d'), Color.fromHexList('Acid', '0b0f12,123a2a,16b88a,b6f03c,f4ff7a'), Color.fromHexList('Grape soda', '0f0a1c,2a1654,7b3ff2,ff6fd0,ffb3a0'), Color.fromHexList('Electric blue', '080c18,0d2a5a,1f6bff,39d0ff,a8fff0'), h.pal('vivid')]); pal.stops[0].c = '#120b10';
      return { palettes: [pal], bg: palHex(pal, .8), layers: [layer('groovy', { gvMode: 3, gvMelt: h.R(.6, 1.6), gvLine: h.R(.3, 1.2), scale: h.R(.75, 1.5), rot: h.R(-50, 50), relief: .3, lit: .7, palMode: 0 }, { mat: 'Velvet', name: 'Leopard' })], fx: { vig: .25, grain: .07 } };
    } },
    googlyEyes: { name: 'Googly Eyes', make(h) {
      const pal = h.pick([PAL('Citrus Pop'), PAL('Dragonfruit'), PAL('Retro Print'), PAL('Lagoon'), h.pal('vivid'), h.pal('vivid')]); pal.stops[0].c = '#0c0a10'; pal.stops[pal.stops.length - 1].c = '#fdfbf4';
      return { palettes: [pal], bg: palHex(pal, h.R(.12, .3)), layers: [layer('funk', { fkMode: 0, fkDense: h.R(.7, 1.3), fkMood: h.R(0, .8), relief: .28, lit: .4, coat: .7, envRef: .15, palMode: 0 }, { mat: 'Glossy plastic', name: 'Eyes' })], fx: { vig: .25, grain: .05 } };
    } },
    trippyMushrooms: { name: 'Trippy Mushrooms', make(h) {
      const pal = h.pick([Color.fromHexList('Fly agaric', '1b1238,5a2a86,e23f5e,ff8f4a,ffcf5a,fff8ea'), Color.fromHexList('Lagoon caps', '061c2c,0f5f72,1fb8a6,f2668b,ffc15e,fdfbf0'), PAL('Dragonfruit'), h.pal('vivid')]), sky = h.pick([PAL('Vaporwave'), PAL('Peach Sorbet'), PAL('Lavender Haze'), PAL('Sunset Boulevard'), PAL('Midnight Aurora')]); pal.stops[pal.stops.length - 1].c = '#fff8ea';
      return { palettes: [sky, pal], bg: palHex(sky, .4), layers: [layer('gradient', { gType: 0, invert: 1, palMode: 0, gNoise: .2 }, { name: 'Sky' }),
        layer('rays', { ryMode: 0, ryCount: h.I(9, 18), ryTwist: h.pick([0, h.R(-1.4, 1.4)]), ryCut: 1, ryVar: 0, oy: -.1, opacity: h.R(.12, .28) }, { solid: palHex(sky, 1), name: 'Sun whirl' }),
        layer('funk', { fkMode: 1, fkDense: h.R(.75, 1.2), scale: h.R(.95, 1.2), oy: h.R(-.08, .02), relief: .22, lit: .35, coat: .4, palMode: 0, drift: .4 }, { palette: 1, mat: 'Satin', name: 'Mushrooms' }),
        layer('stars', { stDensity: .2, stSize: .8, stGlow: .9, stFlare: .1, stLayers: 2, palOff: .7, palScale: .3, palMode: 0, drift: .4 }, { palette: 1, blend: 8, name: 'Spores' })], fx: { bloom: h.R(.2, .4), bloomThr: .75, vig: .25, grain: .08 } };
    } },
    vinylGroove: { name: 'Vinyl Groove', make(h) {
      const pal = h.pick([PAL('Citrus Pop'), PAL('Infrared'), PAL('Lagoon'), PAL('Retro Print'), h.pal('vivid'), h.pal('vivid')]), back = h.pick([PAL('Terracotta'), PAL('Peach Sorbet'), PAL('Risograph'), PAL('Lavender Haze'), h.pal('vivid')]); pal.stops[0].c = '#08080a'; pal.stops[pal.stops.length - 1].c = '#fbf3df';
      const ox = h.pick([-1, 1]) * h.R(.1, .5), sc = h.R(1.1, 1.8);
      return { palettes: [back, pal], bg: palHex(back, .6), layers: [layer('groovy', { gvMode: h.pick([0, 0, 1]), gvBands: h.I(3, 5), gvLine: 0, scale: h.R(1.2, 2), palScale: h.R(.6, 1), palMode: 0, rot: h.pick([0, 45]) }, { name: 'Sleeve art' }),
        layer('funk', { fkMode: 2, fkMood: h.R(.4, 1), scale: sc, ox, oy: h.R(-.2, .2), palMode: 0, shOp: .55, shDist: .02, shBlur: .04, drift: .5 }, { palette: 1, name: 'Record' })], fx: { bloom: .15, bloomThr: .85, vig: .22, grain: .1 } };
    } },
    rollerRink: { name: 'Roller Rink', make(h) {
      const pal = h.pick([Color.fromHexList('Blacklight', '12051f,ff2fa0,ff8a1f,e8ff3a,2fffb0,29c4ff'), Color.fromHexList('Bowling alley', '0a0f2a,8a3ffc,ff3f7f,ffc22e,3fe0d0,5b8cff'), PAL('Neon Tokyo'), h.pal('vivid')]);
      return { palettes: [pal, h.pal('deep')], bg: h.pick(['#08060f', '#070a18', '#100616']), layers: [layer('noise', { nOct: 5, nWarp: .4, scale: .8, palScale: .22, palMode: 0, opacity: .9 }, { palette: 1, name: 'Carpet haze' }),
        layer('stars', { stDensity: .6, stSize: .55, stGlow: .3, stFlare: 0, stLayers: 2, palMode: 1 }, { blend: 8, name: 'Speckle' }),
        layer('funk', { fkMode: 3, fkDense: h.R(.7, 1.25), fkMood: h.R(.4, 1), rot: h.R(-40, 40), palMode: 0 }, { name: 'Squiggles' })], fx: { bloom: h.R(.3, .55), bloomThr: .6, vig: .25, grain: .12 } };
    } },
    mixtape: { name: 'Mixtape', make(h) {
      const pal = h.pick([Color.fromHexList('Rewind', '121114,3b3f8f,e8493f,f7a531,2fb5a5,f8f2e2'), Color.fromHexList('Aerobics', '15101c,7a3ff2,ff4fa0,ffb02e,35d0e8,fbf6ec'), PAL('Retro Print'), PAL('Citrus Pop'), h.pal('vivid')]), back = h.pick([PAL('Vaporwave'), PAL('Peach Sorbet'), PAL('Lagoon'), PAL('Nightshade'), h.pal('vivid')]); pal.stops[0].c = '#121114'; pal.stops[pal.stops.length - 1].c = '#f8f2e2';
      return { palettes: [back, pal], bg: palHex(back, .5), layers: [layer('gradient', { gType: h.I(0, 1), rot: h.R(-60, 60), palMode: 0, palScale: .8 }, { name: 'Tabletop' }),
        layer('funk', { fkMode: 4, fkDense: h.R(.75, 1.4), fkMood: h.R(.2, 1), rot: h.pick([0, 0, h.R(-25, 25)]), relief: .2, lit: .4, palMode: 0, drift: .3 }, { palette: 1, mat: 'Satin', name: 'Cassettes' })], fx: { vig: .2, grain: .1 } };
    } },
    /* ---- arcade and bowling-alley carpet ---- */
    cosmicBowl: { name: 'Cosmic Bowl', make: h => rinkCarpet(h, 0) },
    strikeNight: { name: 'Strike Night', make: h => rinkCarpet(h, 1) },
    tokenAlley: { name: 'Token Alley', make: h => rinkCarpet(h, 2) },
    laserTag: { name: 'Laser Tag', make: h => rinkCarpet(h, 3) },
    galaxySwirl: { name: 'Galaxy Swirl', make: h => rinkCarpet(h, 4) },
    partyStreamers: { name: 'Party Streamers', make: h => rinkCarpet(h, 5) },
    atomicLanes: { name: 'Atomic Lanes', make: h => rinkCarpet(h, 6) },
    geoClash: { name: 'Geo Clash', make: h => rinkCarpet(h, 7) },
    fireworkFloor: { name: 'Firework Floor', make: h => rinkCarpet(h, 8) },
    cinemaLobby: { name: 'Cinema Lobby', make: h => rinkCarpet(h, 9) },
    /* ---- acid ---- */
    chromeThorns: { name: 'Chrome Thorns', make(h) {
      const pal = h.pick([Color.fromHexList('Chrome', 'b9c0cc,e8ecf2,ffffff'), Color.fromHexList('Chrome', 'b9c0cc,e8ecf2,ffffff'), Color.fromHexList('Tinted chrome', 'b7a6ff,ffd0f4,e6ffb0')]), back = acidDark(h);
      return { palettes: [pal, back], bg: palHex(back, .7), layers: [layer('noise', { nWarp: h.R(.4, .9), nOct: 3, nContrast: 1.4, scale: h.R(.8, 1.5), palMode: 0, palOff: h.pick([0, .2, .3]), palScale: .8 }, { palette: 1, name: 'Acid wash' }),
        layer('acid', { acMode: 0, acDense: h.R(.8, 1.25), acMelt: h.R(.3, 1.2), rot: h.R(-20, 20), relief: h.R(.38, .6), envRef: 1, bri: 1.25, palMode: 0, shOp: .6, shDist: .016, shBlur: .008, drift: .3, irid: h.pick([0, 0, .5]) }, { mat: 'Polished chrome', name: 'Thorns' })], light: { env: h.pick([0, 0, 0, 4]), envInt: 1.25 }, fx: { bloom: h.R(.2, .4), bloomThr: .85, vig: .2, grain: .08 } };
    } },
    acidTunnel: { name: 'Acid Tunnel', make(h) {
      const pal = h.chance(.75) ? acidLoud(h) : acidDark(h);
      return { palettes: [pal], bg: '#0a0610', layers: [layer('acid', { acMode: 1, acBands: h.R(2.5, 5), acDense: h.R(.8, 1.25), acTrip: h.R(.7, 1.5), acLine: h.pick([0, .7, 1, 1.3]), ox: h.R(-.35, .35), oy: h.R(-.15, .15), palMode: 2, palScale: 1, drift: .6 }, { name: 'Tunnel' })], fx: { bloom: h.R(.15, .35), bloomThr: .75, vig: .15, grain: .07, ca: h.R(0, .2) } };
    } },
    toxicSlime: { name: 'Toxic Slime', make(h) {
      const pal = h.pick([Color.fromHexList('Ooze', '0a2a04,1f7a0c,58d613,b8ff2a,f6ffc0'), Color.fromHexList('Bubblegum ooze', '3a0430,a80f7a,ff3fae,ff9ad6,fff0fa'), Color.fromHexList('Grape ooze', '16043a,4a12a8,8f3dff,cf9aff,f6ecff'), Color.fromHexList('Radiant ooze', '3a1a00,b85a00,ffae0a,ffe84a,ffffd8')]), back = h.pick([acidDark(h), PAL('Nightshade'), PAL('Deep Space'), PAL('Plum Wine')]);
      return { palettes: [back, pal], bg: palHex(back, 0), layers: [layer('gradient', { gType: 1, scale: h.R(.9, 1.4), invert: 1, palMode: 0, palScale: .42, gNoise: .3 }, { name: 'Lab dark' }),
        layer('acid', { acMode: 2, acDense: h.R(.8, 1.2), acMelt: h.R(.8, 1.5), acGlow: h.R(.5, 1.1), scale: h.R(.95, 1.25), relief: .34, coat: .9, envRef: .25, emit: .12, palMode: 0, drift: .2 }, { palette: 1, mat: 'Glossy plastic', name: 'Slime' })], fx: { bloom: h.R(.25, .45), bloomThr: .7, vig: .3, grain: .06 } };
    } },
    acidBurn: { name: 'Acid Burn', make(h) {
      const pal = acidDark(h);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('acid', { acMode: 3, acDense: h.R(.7, 1.25), acTrip: h.R(.6, 1.5), acMelt: h.R(.8, 1.35), acGlow: h.R(.6, 1.3), rot: h.R(-180, 180), relief: .42, lit: .7, palMode: 0 }, { mat: 'Satin', name: 'Corrosion' })], fx: { bloom: h.R(.4, .7), bloomThr: .6, vig: .3, grain: .08 } };
    } },
    blotterArt: { name: 'Blotter Art', make(h) {
      const pal = acidLoud(h);
      return { palettes: [pal], bg: h.pick(['#efe9dc', '#17101f', '#f3e9f5']), layers: [layer('acid', { acMode: 4, acDense: h.R(.75, 1.35), acTrip: h.R(.6, 1.5), acLine: h.R(.5, 1.2), acMelt: h.pick([0, .6, 1]), rot: h.pick([0, 0, h.R(-12, 12)]), relief: .12, palMode: 0, shOp: .3, shDist: .006, shBlur: .01, drift: .3 }, { mat: 'Matte paper', name: 'Blotter sheet' })], fx: { vig: .15, grain: .1, fade: .04 } };
    } },
    acidRain: { name: 'Acid Rain', make(h) {
      const pal = acidDark(h);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('gradient', { gType: 0, palMode: 0, palScale: h.R(.3, .45), gNoise: .3 }, { name: 'Toxic sky' }),
        layer('noise', { nWarp: .7, nOct: 5, nContrast: 1.7, scale: h.R(.9, 1.5), stretch: .8, palMode: 0, palScale: .55, opacity: h.R(.35, .6), mask: 2, maskSize: .55, maskFeather: 1 }, { blend: 2, name: 'Fumes' }),
        layer('acid', { acMode: 5, acDense: h.R(.8, 1.3), acTrip: h.R(0, 1.6), acGlow: h.R(.6, 1.3), palMode: 0, emit: .2, drift: 1 }, { name: 'Rain' })], fx: { bloom: h.R(.4, .7), bloomThr: .55, vig: .35, grain: .08 } };
    } },
    warpGrid: { name: 'Warp Grid', make(h) {
      const pal = h.chance(.5) ? acidDark(h) : acidLoud(h), g = h.pick(['#050507', '#08030f', '#020a08']);
      return { palettes: [pal], bg: g, layers: [layer('acid', { acMode: 6, acDense: h.R(.8, 1.3), acBands: h.R(4, 7), acTrip: h.R(1, 1.7), acMelt: h.pick([0, .6, 1, 1.4]), acLine: h.R(.8, 1.5), acGlow: h.R(.5, 1.2), rot: h.pick([0, 0, 45, h.R(-30, 30)]), palMode: 0, palOff: .12, palScale: .88, drift: .6 }, { name: 'Grid' })], fx: { bloom: h.R(.4, .7), bloomThr: .5, vig: .3, grain: .08, ca: h.R(0, .25) } };
    } },
    liquidLight: { name: 'Liquid Light Show', make(h) {
      const pal = acidLoud(h);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('acid', { acMode: 7, acDense: h.R(.75, 1.25), acTrip: h.R(.8, 1.6), rot: h.R(-180, 180), relief: .22, coat: .6, envRef: .12, lit: .45, emit: .1, palMode: 0, drift: .5 }, { mat: 'Satin', name: 'Oils' })], fx: { bloom: h.R(.25, .45), bloomThr: .7, vig: .35, grain: .08 } };
    } },
    tracers: { name: 'Tracers', make(h) {
      const pal = acidLoud(h), back = h.pick([['#0b0712', acidDark(h)], ['#0b0712', acidDark(h)], ['#f4efe2', Color.fromHexList('Paper', 'f4efe2,fff9ec')]]);
      return { palettes: [pal, back[1]], bg: back[0], layers: [layer('gradient', { gType: 1, invert: 1, scale: 1.2, palMode: 0, palScale: back[0] === '#f4efe2' ? 1 : .3 }, { palette: 1, name: 'Backdrop' }),
        layer('acid', { acMode: 8, acDense: h.R(1.2, 2), acTrip: h.R(.4, 1.5), acBands: h.R(3, 7), acLine: h.pick([0, .6, 1]), scale: h.R(1, 1.35), rot: h.R(-25, 25), palMode: 0, drift: .4 }, { name: 'Tracers' })], fx: { bloom: .12, bloomThr: .85, vig: .15, grain: .1 } };
    } },
    acidBassline: { name: 'Acid Bassline', make(h) {
      const pal = acidDark(h);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('acid', { acMode: 9, acDense: h.R(.75, 1.25), acTrip: h.R(.9, 1.6), acLine: h.R(.7, 1.3), acGlow: h.R(.6, 1.3), rot: h.pick([0, 0, 0, h.R(-20, 20)]), palMode: 0, emit: .15, drift: .8 }, { name: 'Bassline' })], fx: { bloom: h.R(.45, .75), bloomThr: .5, vig: .35, grain: .08 } };
    } },
    /* ---- chrome ---- */
    mercuryBeads: { name: 'Mercury Beads', make(h) {
      const pal = plating(h), back = h.pick([PAL('Midnight Aurora'), PAL('Plum Wine'), PAL('Infrared'), PAL('Ocean Depth'), PAL('Peach Sorbet'), h.pal('deep')]);
      return { palettes: [pal, back], bg: palHex(back, .2), layers: [layer('gradient', { gType: h.pick([1, 5]), scale: h.R(.9, 1.4), palMode: 0, palScale: .8 }, { palette: 1, name: 'Surface' }),
        layer('chrome', { crmMode: 0, crmDense: h.R(.75, 1.25), crmFlow: h.R(.8, 1.4), relief: h.R(.5, .75), envRef: 1, bri: 1.15, palMode: 0, shOp: .55, shDist: .014, shBlur: .012, drift: .3 }, { mat: 'Polished chrome', name: 'Mercury' })], light: { env: h.pick([0, 0, 1, 2]), envInt: 1.25 }, fx: { bloom: h.R(.15, .3), bloomThr: .85, vig: .25, grain: .05 } };
    } },
    chromeTubes: { name: 'Chrome Tubes', make(h) {
      const pal = plating(h), back = h.pick([PAL('Infrared'), PAL('Lagoon'), PAL('Dragonfruit'), PAL('Nightshade'), h.pal('deep'), h.pal('vivid')]);
      return { palettes: [pal, back], bg: palHex(back, .1), layers: [layer('gradient', { gType: h.I(0, 1), rot: h.R(-60, 60), palMode: 0, palScale: .8 }, { palette: 1, name: 'Backdrop' }),
        layer('chrome', { crmMode: 1, crmDense: h.R(.75, 1.3), crmFlow: h.R(.4, 1.4), rot: h.pick([0, 45, h.R(-40, 40)]), relief: h.R(.55, .75), envRef: 1, bri: 1.15, palMode: 0, shOp: .5, shDist: .02, shBlur: .02 }, { mat: 'Polished chrome', name: 'Tubes' })], light: { env: h.pick([0, 0, 1, 2]), envInt: 1.2 }, fx: { bloom: h.R(.12, .28), bloomThr: .85, vig: .3, grain: .05 } };
    } },
    foilBalloons: { name: 'Foil Balloons', make(h) {
      const pal = h.pick([Color.fromHexList('Party foil', 'ff5fa8,ffb3d9,f2f4f8,a9d4ff,8a6bff'), Color.fromHexList('Silver foil', 'aab1bd,dfe4ea,ffffff'), Color.fromHexList('Metallics', 'd9a13a,ffe2a0,f2f4f8,f0b5a5,c9736b'), Color.fromHexList('Y2K foil', '5fe0ff,c9f5ff,f4f6fa,e4c6ff,b06bff')]), sky = h.pick([PAL('Cotton Candy'), PAL('Peach Sorbet'), PAL('Lavender Haze'), PAL('Vaporwave'), PAL('Lagoon')]);
      return { palettes: [pal, sky], bg: palHex(sky, .6), layers: [layer('gradient', { gType: h.I(0, 1), palMode: 0, palScale: .8, palOff: .15, gNoise: .2 }, { palette: 1, name: 'Sky' }),
        layer('chrome', { crmMode: 2, crmDense: h.R(.8, 1.25), crmFlow: h.R(.5, 1.3), rot: h.R(-15, 15), relief: h.R(.5, .7), envRef: 1, bri: 1.2, palMode: 0, shOp: .35, shDist: .025, shBlur: .03, drift: .4 }, { mat: 'Polished chrome', name: 'Balloons' })], light: { env: h.pick([0, 0, 2]), envInt: 1.25 }, fx: { bloom: h.R(.2, .35), bloomThr: .85, vig: .12, grain: .05 } };
    } },
    chromeRipple: { name: 'Chrome Ripple', make(h) {
      const pal = plating(h);
      return { palettes: [pal, h.pal('vivid')], bg: '#101216', layers: [layer('chrome', { crmMode: 3, crmDense: h.R(.6, 1.4), crmFlow: h.R(.6, 1.3), rot: h.R(-180, 180), relief: h.R(.55, .85), envRef: 1, palMode: 0, irid: h.pick([0, 0, 0, .3]), drift: .5 }, { mat: 'Polished chrome', name: 'Liquid metal' })], light: { env: h.pick([0, 0, 1, 1, 3]), envInt: 1.15, envRot: h.R(-60, 60) }, fx: { bloom: h.R(.15, .3), bloomThr: .85, vig: .25, grain: .05 } };
    } },
    hotRod: { name: 'Hot Rod', make(h) {
      const pal = h.pick([Color.fromHexList('Candy apple', '3a0206,b3101e,c9ced6,f4f6fa,ffffff'), Color.fromHexList('Lake blue', '02123a,0f4fb8,c9ced6,f4f6fa,ffffff'), Color.fromHexList('Mint sedan', '06302c,2fa593,cfd5d6,f4f6fa,ffffff'), Color.fromHexList('Black lacquer', '050506,1a1b20,c2c7cf,f0f2f6,ffffff'), Color.fromHexList('Tangerine flake', '3a1202,e0591a,cfd2d6,f6f6f8,ffffff')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('chrome', { crmMode: 4, crmDense: h.R(.75, 1.4), crmFlow: h.R(.3, 1.4), scale: h.R(.9, 1.3), rot: h.R(-24, 24), relief: h.R(.5, .7), envRef: 1, bri: 1.1, palMode: 0 }, { mat: 'Polished chrome', name: 'Trim' })], light: { env: h.pick([0, 0, 1, 2]), envInt: 1.2 }, fx: { bloom: h.R(.15, .3), bloomThr: .85, vig: .3, grain: .05 } };
    } },
    /* ---- mica powder ---- */
    micaSwirl: { name: 'Mica Swirl', make(h) {
      const pal = pigments(h);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('mica', { miMode: 0, miFlow: h.R(.8, 1.6), miSpark: h.R(.7, 1.4), scale: h.R(.8, 1.4), rot: h.R(-180, 180), relief: .2, lit: .4, coat: .5, envRef: .06, palMode: 0, irid: h.pick([0, .15, .3]), drift: .4 }, { mat: 'Satin', name: 'Resin' })], fx: { bloom: h.R(.3, .5), bloomThr: .7, vig: .3, grain: .04 } };
    } },
    powderBurst: { name: 'Powder Burst', make(h) {
      const pal = h.chance(.6) ? h.pal('vivid') : pigments(h);
      return { palettes: [pal], bg: h.pick(['#060608', '#0a0810', '#07090c']), layers: [layer('mica', { miMode: 1, miFlow: h.R(.8, 1.5), miSpark: h.R(.8, 1.5), scale: h.R(1, 1.5), rot: h.R(-180, 180), relief: .3, lit: .55, palMode: 0, palOff: .08, palScale: .92, drift: .4 }, { mat: 'Matte paper', name: 'Powder' })], fx: { bloom: h.R(.3, .55), bloomThr: .65, vig: .25, grain: .05 } };
    } },
    petriBlooms: { name: 'Petri Blooms', make(h) {
      const pal = pigments(h);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('mica', { miMode: 2, miFlow: h.R(.7, 1.5), miSpark: h.R(.7, 1.3), scale: h.R(.85, 1.5), rot: h.R(-180, 180), relief: .16, lit: .35, coat: .6, envRef: .08, palMode: 0, drift: .2 }, { mat: 'Glossy plastic', name: 'Resin blooms' })], fx: { bloom: h.R(.2, .4), bloomThr: .75, vig: .3, grain: .04 } };
    } },
    pigmentPans: { name: 'Pigment Pans', make(h) {
      const pal = h.chance(.5) ? h.pal('vivid') : pigments(h), dark = h.chance(.7); pal.stops[0].c = dark ? '#0c0c10' : '#e9e2da'; pal.stops[pal.stops.length - 1].c = '#fbf8f2';
      return { palettes: [pal], bg: dark ? '#0c0c10' : '#e9e2da', layers: [layer('mica', { miMode: 3, miFlow: h.R(.4, 1.4), miSpark: h.R(.7, 1.3), scale: h.R(.75, 1.3), rot: h.pick([0, 0, h.R(-20, 20)]), relief: .3, lit: .6, palMode: 0 }, { mat: 'Matte paper', name: 'Pans' })], fx: { bloom: h.R(.2, .4), bloomThr: .75, vig: .25, grain: .04 } };
    } },
    micaSoap: { name: 'Mica Soap', make(h) {
      const pal = h.pick([Color.fromHexList('Lavender bar', '3b2a5a,8f74c4,c9b4e8,f2e4ee,ffe2a0'), Color.fromHexList('Rose clay', '7a3440,d98a8c,f2c0b0,fbeadd,ffd98a'), Color.fromHexList('Sea salt', '12405a,2f8aa0,8fd0c8,eef5ea,ffe6a8'), Color.fromHexList('Charcoal bar', '17171c,4a4a56,9a92a8,ebe4e6,ffd27a'), Color.fromHexList('Sherbet', 'd2476f,ff9a6c,ffd08a,fff1dc,fff0a8')]);
      return { palettes: [pal], bg: palHex(pal, .5), layers: [layer('mica', { miMode: 4, miFlow: h.R(.6, 1.6), miSpark: h.R(.8, 1.5), scale: h.R(.85, 1.4), rot: h.pick([0, 0, h.R(-20, 20), 90]), relief: .2, lit: .5, sss: .3, palMode: 0 }, { mat: 'Satin', name: 'Soap' })], fx: { bloom: h.R(.15, .3), bloomThr: .8, vig: .15, grain: .05 } };
    } },
    /* ---- fasteners, floors, tabletop, sand and horn, showtime ---- */
    zippers: { name: "Zippers", make(h) {
      const pal = cloth(h);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('fasten', { fsMode: 0, fsDense: h.R(.75, 1.35), fsMess: h.R(.6, 1.3), rot: h.pick([0, 0, 90, h.R(-25, 25)]), relief: .16, lit: .35, palMode: 0 }, { mat: 'Satin', name: 'Zippers' })], fx: { vig: .25, grain: .06 } };
    } },
    buttonBox: { name: "Button Box", make(h) {
      const cl = h.pick([PAL('Terracotta'), PAL('Indigo Dye'), PAL('Moss & Stone'), PAL('Lavender Haze')]);
      const pal = h.pick([h.pal('vivid'), PAL('Retro Print'), PAL('Coral Reef'), PAL('Candy Shop'), hexPal(h, [['Sewing tin', '1a1512,7a2f2a,c98a3a,2f6b6a,efe3cc']])]);
      return { palettes: [pal, cl], bg: palHex(pal, 0), layers: [layer('textile', { relief: .2, lit: .6, palMode: 0, palScale: .5, scale: .8 }, { palette: 1, mat: 'Matte paper', name: 'Cloth' }),
        layer('fasten', { fsMode: 1, fsDense: h.R(.8, 1.35), fsMess: h.R(.7, 1.3), rot: h.R(-30, 30), relief: .14, lit: .35, coat: .4, envRef: .08, palMode: 0 }, { palette: 0, mat: 'Glossy plastic', name: 'Buttons' })], fx: { vig: .25, grain: .06 } };
    } },
    snaps: { name: "Snaps", make(h) {
      const pal = cloth(h);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('fasten', { fsMode: 2, fsDense: h.R(.7, 1.3), fsMess: h.R(.3, 1.3), rot: h.pick([0, 0, h.R(-25, 25)]), relief: .14, lit: .35, palMode: 0 }, { mat: 'Satin', name: 'Snaps' })], fx: { vig: .25, grain: .06 } };
    } },
    screwHeads: { name: "Screws", make(h) {
      const pal = hexPal(h, [['Hardware drawer', '1c1f24,565c66,b98d3f,b56a43,d3d8de'], ['Zinc', '15171b,6a7079,8d949d,b2b8c0,e4e8ec'], ['Brass', '1d1509,7d5a1f,b98a34,d9b160,f3dca0'], ['Anodised', '101118,5b4bd0,d0467a,2aa6a0,dfe3e8']]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('fasten', { fsMode: 3, fsDense: h.R(.6, 1.25), fsMess: h.R(.3, 1.2), rot: h.pick([0, h.R(-30, 30)]), relief: .1, lit: .3, palMode: 0 }, { mat: 'Satin', name: 'Screws' })], fx: { vig: .3, grain: .06, bloom: .12, bloomThr: .85 } };
    } },
    looseNails: { name: "Nails", make(h) {
      const wd = h.pick([PAL('Terracotta'), PAL('Sandstone'), hexPal(h, [['Bench', '2a1a10,5d3d24,8f6640,b98d60']])]);
      const pal = hexPal(h, [['Steel nails', '0a0a0c,4a3026,8a5230,a9afb7,e6eaee'], ['Old iron', '080707,3a2018,7a3f22,7d7c7c,c9c6c0'], ['Copper nails', '0c0706,4a1f12,8a3f20,c97a48,f6cda0']]);
      return { palettes: [pal, wd], bg: palHex(pal, 0), layers: [layer('wood', { relief: .25, palMode: 0, palScale: .7 }, { palette: 1, mat: 'Matte paper', name: 'Workbench' }),
        layer('fasten', { fsMode: 4, fsDense: h.R(.8, 1.3), fsMess: h.R(.7, 1), rot: h.R(-180, 180), relief: .08, lit: .25, palMode: 0 }, { mat: 'Satin', name: 'Nails' })], fx: { vig: .25, grain: .06 } };
    } },
    rivetedHull: { name: "Riveted Hull", make(h) {
      const pal = hexPal(h, [['Bare hull', '1b1e22,4d555e,7e8892,aeb6bd,dfe4e8'], ['Olive drab', '12140e,3f4a2c,6a7448,a7aa94,d9dbd0'], ['Red racer', '180a08,8f2018,c4402a,b4bac0,e4e8ec'], ['Sky plane', '0e1a26,2f6f9c,7fb2cc,b8c0c6,e9edf0'], ['Rusty tank', '140c08,6a3318,a85c2a,8c8a86,cfcac2']]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('fasten', { fsMode: 5, fsDense: h.R(.7, 1.4), fsMess: h.R(.5, 1.4), rot: h.pick([0, 0, h.R(-20, 20)]), relief: .1, lit: .3, palMode: 0 }, { mat: 'Satin', name: 'Hull' })], fx: { vig: .35, grain: .07 } };
    } },
    patternTile: { name: "Patterned Tile", make(h) {
      const pal = hexPal(h, [['Lisbon', '12305e,3f78b8,d9a441,f4f1e6'], ['Riad', '1c3b36,2f8574,d06a3a,f3ead6'], ['Terrace', '2b2a30,8a5a44,c9a07a,f1eadd'], ['Sevilla', '1e2a5a,d9562f,e8b23a,fbf3df'], ['Mint bath', '20403c,6fb8a4,e59a8a,f7f4ea'], ['Ink and bone', '15161a,6c7078,b9b5aa,f3efe6']]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('flooring', { foMode: 0, foDense: h.R(.75, 1.4), foWear: h.R(.3, 1.1), rot: h.pick([0, 0, 45]), relief: .16, lit: .5, coat: .35, envRef: .06, palMode: 0 }, { mat: 'Ceramic glaze', name: 'Tile' })], fx: { vig: .25, grain: .06 } };
    } },
    linoleum: { name: "Linoleum", make(h) {
      const pal = hexPal(h, [['Diner', '141416,b9242e,8d8f92,d9d5c8,f4efe2'], ['Kitchen green', '16241c,2f6b4f,d9a83a,cfd8b8,f3efdc'], ['Aqua', '10262e,1f7f8a,e0705a,bcdcd6,f6f1e4'], ['Butterscotch', '2a1708,9a5418,d9a441,ecd29a,faf0d6'], ['Checker', '0e0e10,1c1c20,8c8c90,dcd9d0,f6f3ea']]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('flooring', { foMode: 1, foDense: h.R(.7, 1.35), foWear: h.R(.4, 1.2), rot: h.pick([0, 45, 45]), relief: .08, lit: .45, coat: .3, envRef: .05, palMode: 0 }, { mat: 'Satin', name: 'Linoleum' })], fx: { vig: .25, grain: .06 } };
    } },
    yogaMats: { name: "Yoga Mats", make(h) {
      const pal = hexPal(h, [['Studio', '2a211c,6a4a86,3f8f8a,d98a7a,e9c9a8'], ['Sunrise flow', '2c1e1a,c4515a,e8925a,f0c27a,f6e6cc'], ['Calm', '1e2426,2f5f73,6fa39a,a9b8d0,e9e6dc'], ['Berry', '241820,7a2f5a,b9568c,8f7fd0,f0d6dc']]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('flooring', { foMode: 2, foDense: h.R(.7, 1.3), foWear: h.R(.3, 1.2), rot: h.pick([0, 90, h.R(-35, 35)]), relief: .1, lit: .4, palMode: 0 }, { mat: 'Rubber', name: 'Mats' })], fx: { vig: .25, grain: .06 } };
    } },
    napMats: { name: "Nap Mats", make(h) {
      const pal = hexPal(h, [['Kindergarten', '3a3430,d8382f,f2b51f,2f9e4f,2563c9,7a3fb0,fdf8ec'], ['Kindergarten', '3a3430,d8382f,f2b51f,2f9e4f,2563c9,e8762a,fdf8ec'], ['Quiet time', '3f3a44,e58a94,f4cf86,9acfa8,84b3e0,bda0dc,fdf8f2']]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('flooring', { foMode: 3, foDense: h.R(.7, 1.3), foWear: h.R(.6, 1.3), rot: h.pick([0, 90, h.R(-15, 15)]), relief: .14, lit: .35, coat: .5, envRef: .1, palMode: 0 }, { mat: 'Glossy plastic', name: 'Vinyl mats' })], fx: { vig: .15, grain: .06, bloom: .08 } };
    } },
    nestedSquares: { name: "Nested Squares", make(h) {
      const pal = h.pick([h.pal('vivid'), PAL('Bauhaus'), PAL('Terracotta'), PAL('Lagoon'), PAL('Retro Print'), PAL('Peach Sorbet'), h.pal('deep')]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('flooring', { foMode: 4, foDense: h.R(.7, 1.4), foWear: h.R(.2, 1.1), relief: .08, lit: .4, palMode: 0 }, { mat: 'Matte paper', name: 'Squares' })], fx: { vig: .06, grain: .1 } };
    } },
    cookies: { name: "Cookies", make(h) {
      const bk = hexPal(h, [['Paper', 'd9c7a8,efe3cc'], ['Slate', '2c3036,454b53'], ['Mint cloth', '9fd0c0,c6e6da'], ['Pink cloth', 'f0b8c0,f8d8d8']]);
      const pal = hexPal(h, [['Bakery', '2a150c,8a5328,d9a05a,ff8fb4,8fd3e8,fff3dc'], ['Holiday tin', '2a150c,8a5328,d9a05a,c9323a,3f8f5a,fff6e6'], ['Tea shop', '24140e,7d4a26,cf9552,f3b0a0,c9b4e6,fff2de']]);
      return { palettes: [pal, bk], bg: palHex(bk, .5), layers: [layer('gradient', { gType: h.I(0, 1), palMode: 0, relief: .1 }, { palette: 1, name: 'Baking paper' }),
        layer('tabletop', { tbMode: 0, tbDense: h.R(.8, 1.3), rot: h.R(-180, 180), relief: .12, lit: .3, palMode: 0 }, { mat: 'Satin', name: 'Cookies' })], fx: { vig: .18, grain: .06 } };
    } },
    fineChina: { name: "Fine China", make(h) {
      const tb = hexPal(h, [['Linen', 'cfc6b4,e8e1d2'], ['Mahogany', '2a120c,5a2a1a'], ['Navy cloth', '14203c,24365e'], ['Sage cloth', '8fa58c,b9c9b0'], ['Dusty rose', 'c99a94,e2bdb4']]);
      const pal = hexPal(h, [['Cobalt', '0f2a74,5a86cc,f3f6fa,fefefc'], ['Cobalt', '0f2a74,5a86cc,f3f6fa,fefefc'], ['Rose transfer', '7a1f3a,cf7f8f,fbf3f0,fffdfa'], ['Willow green', '134a3a,6aa58a,f3f7f0,fefdf8'], ['Sepia transfer', '3f2414,a5805c,faf4ea,fffcf4']]);
      return { palettes: [pal, tb], bg: palHex(tb, .5), layers: [layer('gradient', { gType: h.I(0, 1), palMode: 0 }, { palette: 1, name: 'Tablecloth' }),
        layer('tabletop', { tbMode: 1, tbDense: h.R(.7, 1.3), rot: h.R(-30, 30), relief: .08, lit: .35, coat: .6, envRef: .1, palMode: 0 }, { mat: 'Ceramic glaze', name: 'Plates' })], fx: { vig: .2, grain: .05 } };
    } },
    diskPile: { name: "Disks", make(h) {
      const dk = hexPal(h, [['Beige box', 'b9ae98,ddd4c0'], ['Dark desk', '1c1a22,3a3446'], ['Teal desk', '0f4a50,2a7f82'], ['Lilac desk', '8f86c4,c6bfe6']]);
      const pal = h.pick([hexPal(h, [['Desk drawer', '101014,2f5fd0,1fb8b0,f2c230,f0503f,a04fd8,f6f6f4']]), PAL('Citrus Pop'), h.pal('vivid')]); pal.stops[0].c = '#101014'; pal.stops[pal.stops.length - 1].c = '#f6f6f4';
      return { palettes: [pal, dk], bg: palHex(dk, .5), layers: [layer('gradient', { gType: h.I(0, 1), palMode: 0 }, { palette: 1, name: 'Desk' }),
        layer('tabletop', { tbMode: 2, tbDense: h.R(.8, 1.35), rot: h.R(-30, 30), relief: .08, lit: .25, palMode: 0 }, { mat: 'Satin', name: 'Disks' })], fx: { vig: .25, grain: .06 } };
    } },
    gamePads: { name: "Game Pads", make(h) {
      const dk = h.pick([PAL('Peach Sorbet'), PAL('Lavender Haze'), PAL('Lagoon'), PAL('Nightshade'), PAL('Vaporwave')]);
      const pal = h.pick([hexPal(h, [['Couch co-op', '15161c,3a4fd0,e8493f,f2b632,2fb58a,b06ae0,f4f4f2']]), PAL('Retro Print'), PAL('Candy Shop'), h.pal('vivid')]); pal.stops[0].c = '#15161c'; pal.stops[pal.stops.length - 1].c = '#f4f4f2';
      return { palettes: [pal, dk], bg: palHex(dk, .5), layers: [layer('gradient', { gType: h.I(0, 1), palMode: 0 }, { palette: 1, name: 'Backdrop' }),
        layer('tabletop', { tbMode: 3, tbDense: h.R(.8, 1.35), rot: h.R(-20, 20), relief: .08, lit: .3, coat: .3, envRef: .05, palMode: 0 }, { mat: 'Glossy plastic', name: 'Pads' })], fx: { vig: .25, grain: .06 } };
    } },
    rakedSand: { name: "Raked Sand", make(h) {
      const pal = hexPal(h, [['Garden', '23262a,5a5f62,b9a88c,dccdb0,f6eed8'], ['Pink beach', '3a2f34,7d6468,d9a89a,efcdb8,fff0e2'], ['Black sand', '0a0b0d,1a1c20,3c4046,5f646b,c9ccd0'], ['Desert', '3a2014,7a4a2c,cf8a4c,e9b478,fbe2b4']]);
      return { palettes: [pal], bg: palHex(pal, .7), layers: [layer('wild', { wdMode: 0, wdDense: h.R(.7, 1.4), wdFlow: h.R(.4, 1.4), rot: h.R(-35, 35), relief: .2, lit: .4, palMode: 0 }, { mat: 'Matte paper', name: 'Sand' })], fx: { vig: .25, grain: .06 } };
    } },
    whiskers: { name: "Whiskers", make(h) {
      const pal = hexPal(h, [['Ginger', '1a0c06,8a4212,d98a3c,f8dcae,fffaf2'], ['Tuxedo', '060608,17181c,3a3c44,d8d8da,ffffff'], ['Silver tabby', '0e0f12,3c4148,8c929a,e6e8ea,ffffff'], ['Calico', '140a08,5a2412,d9772f,f6e6d0,ffffff'], ['Midnight', '04040a,12142a,2c3160,8f93c8,f6f6ff']]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('wild', { wdMode: 1, wdDense: h.R(.8, 1.6), wdFlow: h.R(.7, 1.2), scale: h.R(.95, 1.35), rot: h.R(-14, 14), relief: .14, lit: .35, palMode: 0 }, { mat: 'Velvet', name: 'Fur and whiskers' })], fx: { vig: .3, grain: .06 } };
    } },
    flowingHair: { name: "Flowing Hair", make(h) {
      const pal = hexPal(h, [['Chestnut', '120805,3a1a0e,7a3f1f,b9743c,f0c890'], ['Copper', '1a0704,6a1c0a,b8431a,e88a3c,ffd9a0'], ['Honey blonde', '2a1808,7d5224,c9994e,ecca84,fff3d0'], ['Raven', '040408,12131c,2a2f44,5a6484,c4cce0'], ['Mermaid', '08122a,1f4f8f,2aa8a8,8f6fe0,f8c4f0'], ['Hot pink', '1c0418,8f1060,ec3f9c,ff8fc4,ffe6f2']]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('wild', { wdMode: 2, wdDense: h.R(.6, 1.35), wdFlow: h.R(.6, 1.4), rot: h.pick([0, h.R(-40, 40), 90]), relief: .1, lit: .25, palMode: 0 }, { mat: 'Satin', name: 'Hair' })], fx: { vig: .3, grain: .05, bloom: .1 } };
    } },
    horns: { name: "Horns", make(h) {
      const gd = h.pick([PAL('Moss & Stone'), PAL('Terracotta'), PAL('Plum Wine'), PAL('Desert Dusk'), PAL('Forest Mist')]);
      const pal = hexPal(h, [['Ram', '16100c,5a4632,8f7452,cbb084,efe0c0'], ['Obsidian', '050507,1c1d24,3c404c,6d7484,c4ccd8'], ['Bone', '2a221a,8a7a62,c4b494,e6dabc,fbf5e4'], ['Devil red', '120304,5a0c10,9c1f1c,d0563a,f6c090']]);
      return { palettes: [pal, gd], bg: palHex(gd, .3), layers: [layer('gradient', { gType: h.I(0, 1), palMode: 0 }, { palette: 1, name: 'Ground' }),
        layer('wild', { wdMode: 3, wdDense: h.R(.8, 1.35), wdFlow: h.R(.8, 1.4), rot: h.R(-180, 180), relief: .08, lit: .25, palMode: 0 }, { mat: 'Satin', name: 'Horns' })], fx: { vig: .25, grain: .06 } };
    } },
    tusks: { name: "Tusks", make(h) {
      const gd = h.pick([PAL('Forest Mist'), PAL('Terracotta'), PAL('Indigo Dye'), PAL('Desert Dusk'), PAL('Nightshade')]);
      const pal = hexPal(h, [['Ivory', '1c140c,6a4a28,b8925c,e8d6ae,fdf8ea'], ['Ivory', '1c140c,6a4a28,b8925c,e8d6ae,fdf8ea'], ['Mammoth', '120d0a,3f2c1c,7d6040,b89c70,e9d8b4'], ['Jade tusk', '081a14,1f5a44,5a9c7a,b4dcbc,f2fbee']]);
      return { palettes: [pal, gd], bg: palHex(gd, .3), layers: [layer('gradient', { gType: h.I(0, 1), palMode: 0 }, { palette: 1, name: 'Ground' }),
        layer('wild', { wdMode: 4, wdDense: h.R(.75, 1.3), wdFlow: h.R(.6, 1.4), rot: h.R(-180, 180), relief: .08, lit: .25, coat: .3, envRef: .05, palMode: 0 }, { mat: 'Satin', name: 'Tusks' })], fx: { vig: .25, grain: .06 } };
    } },
    marquee: { name: "Marquee", make(h) {
      const pal = hexPal(h, [['Opening night', '0c0608,a3121e,e23a2c,f2a92a,fff4d4'], ['Matinee', '060a14,14407a,1f9ab0,f2b84a,fff6dc'], ['Midnight show', '0a0612,5a1f9a,e0408f,ffb04a,fff2e0'], ['Boardwalk', '0a0c0a,0f6a4a,e8562f,f7c23c,fff6dc']]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('showtime', { swMode: 0, swDense: h.R(.7, 1.4), swGlow: h.R(.7, 1.3), scale: h.R(.95, 1.4), rot: h.pick([0, 0, h.R(-14, 14)]), relief: .06, lit: .15, drift: .6, palMode: 0 }, { name: 'Marquee' })], fx: { bloom: h.R(.35, .6), bloomThr: .7, vig: .3, grain: .06 } };
    } },
    avantGarde: { name: "Avant-Garde", make(h) {
      const pal = hexPal(h, [['Agitprop', '14110f,c8231c,6e6a62,e0a02a,f1e6cf'], ['Agitprop', '14110f,c8231c,c8231c,3a3733,f1e6cf'], ['Primary', '111214,d42a20,1f4fa8,f0bd22,f5f0e4'], ['Cold war', '101418,1f6a78,d8512c,9aa39a,ece8da'], ['Night poster', 'f0e6d0,e0402a,e8b030,5a7f8c,14161a']]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('showtime', { swMode: 1, swDense: h.R(.7, 1.6), swGlow: h.R(.3, 1.3), scale: h.R(.9, 1.3), relief: .06, lit: .3, palMode: 0 }, { mat: 'Matte paper', name: 'Composition' })], fx: { vig: .1, grain: .14, fade: .05 } };
    } },
    neonCoast: { name: "Neon Coast", make(h) {
      const sky = hexPal(h, [['Magic hour', '2a1a6a,8f3fa8,ff5f9a,ffa86a,ffe0a0'], ['Late dusk', '100c3a,4a2590,c43fa0,ff7a80,ffc890'], ['Teal dusk', '0c2a5a,1f7fa0,7fd0c0,ffc0a8,ff8fb0']]), sx = h.R(-.35, .35), dark = Color.fromHexList('Palms', '0c0a24,2a1650,4a2470');
      const pal = hexPal(h, [['Pastel strip', '14143a,ff9fc0,8fe0d8,ffd08a,ff4fa0,3ff0e8'], ['Flamingo', '1a0f3a,ff8fa8,ffc9a0,a8e6dc,ff3f8f,40e8ff'], ['Seafoam hotel', '0c1a3c,8fe0c8,ffb8c8,fff0b8,2ff0d0,ff5fb0']]);
      return { palettes: [sky, pal, dark], bg: palHex(sky, .4), layers: [layer('gradient', { gType: 0, palMode: 0, invert: 1, gNoise: .12 }, { palette: 0, name: 'Sky' }),
        layer('gradient', { gType: 1, scale: .62, cut: 1, cutLevel: .5, cutInv: 1, ox: sx, oy: h.R(.02, .14) }, { solid: h.pick(['#ffe27a', '#ff8fa0', '#ffd0a0']), name: 'Sun' }),
        layer('showtime', { swMode: 2, swDense: h.R(.75, 1.3), swGlow: h.R(.7, 1.3), scale: h.R(.95, 1.2), oy: h.R(-.16, -.06), relief: .04, lit: .15, palMode: 0 }, { palette: 1, name: 'Beach strip' }),
        layer('paint', { paMode: 3, paCount: h.I(2, 4), paRough: .2, scale: h.R(1.15, 1.5), oy: h.R(-.1, -.02), palMode: 0, drift: .4 }, { palette: 2, name: 'Palms' })], fx: { bloom: h.R(.3, .55), bloomThr: .7, vig: .2, grain: .08 } };
    } },
    hazardArmour: { name: "Hazard Armour", make(h) {
      const pal = hexPal(h, [['Reactor yellow', '0c0d0f,3a3f44,8fff6a,e0b01c,b9bec4,f2f2ec'], ['Arctic crew', '0b0e12,24506a,ff8a2a,d6dde2,9aa4ac,ffffff'], ['Deep dive', '07090c,20262c,5fe8ff,1f7f8a,a8b2b8,eef4f4'], ['Rescue red', '0c0809,34343a,ffd84a,b8281f,b4b8bc,f4f0ea'], ['Moss crew', '0a0c08,2c3022,ffb03a,6f7d3f,a8ab9c,efeee0'], ['Violet lab', '0a0810,2a2438,7affd0,6a4fc0,b0b0bc,f2f0f8']]);
      return { palettes: [pal], bg: palHex(pal, 0), layers: [layer('showtime', { swMode: 3, swDense: h.R(.7, 1.35), swGlow: h.R(.5, 1.4), rot: h.pick([0, 0, 90, h.R(-20, 20)]), relief: .1, lit: .3, palMode: 0 }, { mat: 'Satin', name: 'Armour' })], fx: { bloom: h.R(.15, .3), bloomThr: .8, vig: .35, grain: .07 } };
    } },
    energyBlades: { name: "Energy Blades", make(h) {
      const dk = h.pick([PAL('Deep Space'), PAL('Nightshade'), PAL('Plum Wine'), PAL('Midnight Aurora')]);
      const pal = hexPal(h, [['Duel', '0a0a18,2f6bff,35e0c8,b04aff,ff3f5a,ffffff'], ['Prism', '0a0814,ff3f9a,ffb02a,4aff9a,3fb0ff,ffffff'], ['Ember and ice', '0c0810,ff5a1f,ffb84a,4ac8ff,3f5aff,ffffff']]);
      return { palettes: [pal, dk], bg: '#05050a', layers: [layer('gradient', { gType: 1, invert: 1, scale: 1.3, palMode: 0, palScale: .4 }, { palette: 1, name: 'Dark hall' }),
        layer('noise', { nWarp: .6, nOct: 5, nContrast: 1.6, scale: 1.2, palMode: 0, palScale: .5, opacity: .35 }, { palette: 1, blend: 2, name: 'Haze' }),
        layer('showtime', { swMode: 4, swDense: h.R(.6, 1.5), swGlow: h.R(.8, 1.4), scale: h.R(.95, 1.3), emit: .3, drift: 1, palMode: 0 }, { blend: 0, name: 'Blades' })], fx: { bloom: h.R(.5, .85), bloomThr: .55, vig: .35, grain: .07 } };
    } },
    /* ---- brutalism ---- */
    towerBlock: { name: 'Tower Block', make(h) {
      const pal = beton(h);
      return { palettes: [pal], bg: palHex(pal, .4), layers: [layer('brutal', { brMode: 0, brDense: h.R(.7, 1.4), brWear: h.R(.5, 1.4), rot: h.pick([0, 0, h.R(-18, 18)]), relief: .10, lit: .35, palMode: 0 }, { mat: 'Matte paper', name: 'Tower Block' })], fx: { bloom: .12, bloomThr: .85, vig: .3, grain: .09 } };
    } },
    monolith: { name: 'Monolith', make(h) {
      const sky = brutalSky(h);
      const pal = beton(h);
      return { palettes: [pal, sky], bg: palHex(sky, .5), layers: [layer('gradient', { gType: 0, palMode: 0, invert: h.I(0, 1), gNoise: .1 }, { palette: 1, name: 'Sky' }),
        layer('brutal', { brMode: 1, brDense: h.R(.6, 1.6), brWear: h.R(.5, 1.4), scale: h.R(.9, 1.2), relief: .10, lit: .35, palMode: 0 }, { mat: 'Matte paper', name: 'Monolith' })], fx: { vig: h.R(.2, .35), grain: .09 } };
    } },
    waffleCeiling: { name: 'Waffle Ceiling', make(h) {
      const pal = beton(h);
      return { palettes: [pal], bg: palHex(pal, .4), layers: [layer('brutal', { brMode: 2, brDense: h.R(.65, 1.35), brWear: h.R(.5, 1.4), rot: h.pick([0, 45, h.R(-25, 25)]), relief: .10, lit: .35, palMode: 0 }, { mat: 'Matte paper', name: 'Waffle Ceiling' })], fx: { bloom: h.R(.25, .45), bloomThr: .75, vig: .35, grain: .09 } };
    } },
    stackedDwellings: { name: 'Stacked Dwellings', make(h) {
      const pal = beton(h);
      return { palettes: [pal], bg: palHex(pal, .4), layers: [layer('brutal', { brMode: 3, brDense: h.R(.65, 1.4), brWear: h.R(.5, 1.4), rot: h.pick([0, 0, h.R(-12, 12)]), relief: .10, lit: .35, palMode: 0 }, { mat: 'Matte paper', name: 'Stacked Dwellings' })], fx: { bloom: .12, bloomThr: .85, vig: .25, grain: .09 } };
    } },
    concreteStairs: { name: 'Concrete Stairs', make(h) {
      const pal = beton(h);
      return { palettes: [pal], bg: palHex(pal, .4), layers: [layer('brutal', { brMode: 4, brDense: h.R(.6, 1.5), brWear: h.R(.5, 1.4), rot: h.R(-8, 8), relief: .10, lit: .35, palMode: 0 }, { mat: 'Matte paper', name: 'Concrete Stairs' })], fx: { vig: h.R(.2, .35), grain: .09 } };
    } },
    ribbedDrums: { name: 'Ribbed Drums', make(h) {
      const pal = beton(h);
      return { palettes: [pal], bg: palHex(pal, .4), layers: [layer('brutal', { brMode: 5, brDense: h.R(.6, 1.4), brWear: h.R(.5, 1.4), rot: h.pick([0, 0, h.R(-20, 20), 90]), relief: .10, lit: .35, palMode: 0 }, { mat: 'Matte paper', name: 'Ribbed Drums' })], fx: { bloom: .12, bloomThr: .85, vig: .3, grain: .09 } };
    } },
    neoBrutalist: { name: 'Neo-Brutalist', make(h) {
      const pal = hexPal(h, [['Loud', '0b0b0c,ff5fa2,ffd02e,4f7bff,f4efe4,ffffff'], ['Tomato', '0b0b0c,ff4b2b,ffc93c,2fc28f,fdf3e1,ffffff'], ['Grape soda', '0b0b0c,9b5cff,ffe14a,ff7ab8,efe9ff,ffffff'], ['Mint', '0b0b0c,16c79a,ff8a5c,8f8cff,e6f7ef,ffffff'], ['Sky', '0b0b0c,2fa8ff,ffb52e,ff5d5d,e4f1fb,ffffff'], ['Mustard', '0b0b0c,e8a800,f05a28,3a8f86,f6e7b4,fffdf5']]);
      return { palettes: [pal], bg: palHex(pal, .8), layers: [layer('brutal', { brMode: 6, brDense: h.R(.75, 1.4), brWear: h.R(.5, 1.3), rot: h.pick([0, 0, 0, h.R(-10, 10)]), palMode: 0 }, { name: 'Cards' })], fx: { vig: 0, grain: .06 } };
    } },
    brutalType: { name: 'Brutal Type', make(h) {
      const pal = hexPal(h, [['Red poster', '0c0b0b,5a1410,e8301c,b9b2a4,f0eadb'], ['Hazard', '0c0c0a,5a4a05,ffd400,a8a79c,f2f0e6'], ['Ultramarine', '08090f,14207a,2f48ff,aeb2bd,f0f0ea'], ['Concrete print', '0f0f10,3a3a3c,e85a1f,a09d96,dad6cc'], ['Acid green', '090b08,2c4a08,b4f01a,a6aa9c,eef0e4'], ['Pink slip', '0d090b,6a1238,ff4f94,b8a9ac,f5e9e6']]);
      return { palettes: [pal], bg: palHex(pal, 1), layers: [layer('brutal', { brMode: 7, brDense: h.R(.7, 1.5), brWear: h.R(.2, 1.3), rot: h.pick([0, 0, 0, 90, h.R(-14, 14)]), palMode: 0 }, { name: 'Type' })], fx: { vig: .06, grain: .13 } };
    } },
    /* ---- frutiger aero and frutiger metro ---- */
    aeroMeadow: { name: 'Aero Meadow', make(h) {
      const sky = aeroSky(h), pal = grass(h), film = gels(h), sx = h.R(-.6, .6);
      return { palettes: [sky, pal, film], bg: palHex(sky, .5), layers: [layer('gradient', { gType: 0, palMode: 0, invert: 1, palScale: .85, gNoise: .05 }, { name: 'Sky' }),
        layer('noise', { nWarp: .5, nOct: 6, nContrast: 1.9, scale: h.R(.9, 1.5), stretch: h.R(.8, 1.6), cut: 1, cutLevel: .62, cutSoft: .16, opacity: .8, drift: .3 }, { solid: '#ffffff', name: 'Clouds' }),
        layer('gradient', { gType: 1, opacity: .85, mask: 1, maskSize: h.R(.02, .06), maskFeather: h.R(.35, .6), maskX: sx, maskY: h.R(.22, .38) }, { blend: 2, solid: '#fffbe0', name: 'Sun' }),
        layer('aero', { aeMode: 0, aeDense: h.R(.8, 1.4), scale: h.R(.95, 1.15), palMode: 0, relief: .08, lit: .2, drift: .4 }, { palette: 1, name: 'Meadow' }),
        layer('aero', { aeMode: 1, aeDense: h.R(.8, 1.2), aeGel: 0, scale: h.R(1, 1.4), opacity: .9, aeFill: h.R(.22, .42), palMode: 0, relief: .04, lit: .1, drift: .5 }, { palette: 2, name: 'Bubbles' })], fx: { bloom: h.R(.2, .4), bloomThr: .8, sat: 1.08, vig: .05, grain: .02 } };
    } },
    aeroOrbs: { name: 'Glossy Orbs', make(h) {
      const sky = aeroSky(h), pal = gels(h);
      return { palettes: [sky, pal], bg: palHex(sky, .5), layers: [layer('gradient', { gType: h.pick([0, 1]), palMode: 0 }, { name: 'Glow' }),
        layer('aero', { aeMode: 4, aeDense: h.R(.4, .9), opacity: .55, rot: h.R(-30, 30), palMode: 0, drift: .3 }, { palette: 1, name: 'Light ribbons' }),
        layer('aero', { aeMode: 1, aeDense: h.R(.8, 1.3), aeGel: h.R(.45, 1), palMode: 0, relief: .05, lit: .12, drift: .4 }, { palette: 1, name: 'Orbs' })], fx: { bloom: h.R(.15, .3), bloomThr: .85, vig: .05, grain: .02 } };
    } },
    aeroReef: { name: 'Aqua Reef', make(h) {
      const sea = hexPal(h, [['Tropical', '04305e,0a6fae,1fb4d8,8ceae8,ffffff'], ['Deep aqua', '021e4a,0a4f9a,1f98dc,86d8f6,ffffff'], ['Turquoise', '033c4c,0a8590,2fcabc,a8f4d8,ffffff']]), fish = hexPal(h, [['Reef', '101820,ff7a1a,ffc61f,2f6bff,ffffff'], ['Tang', '0c1420,1f5fff,ffd21f,ff4f6a,ffffff'], ['Coral fish', '141018,ff4f7a,ff9a2f,8f4fe0,ffffff']]);
      return { palettes: [sea, fish], bg: palHex(sea, .3), layers: [layer('aero', { aeMode: 2, aeDense: h.R(.8, 1.3), scale: h.R(.95, 1.2), palMode: 0, relief: .05, lit: .15, drift: .6 }, { name: 'Water' }),
        layer('aero', { aeMode: 3, aeDense: h.R(.8, 1.3), palMode: 0, relief: .06, lit: .15, drift: .4 }, { palette: 1, name: 'Fish' })], fx: { bloom: h.R(.25, .45), bloomThr: .75, vig: .15, grain: .02 } };
    } },
    aeroRibbons: { name: 'Light Ribbons', make(h) {
      const back = hexPal(h, [['Aero blue', '02143a,0a4a9a,1f9ad8,7fe0e8'], ['Aero green', '02241c,0a6a4a,2fb86a,b8f08a'], ['Aero teal', '021f30,06607a,1fb0b0,9af0d0'], ['Aero violet', '12083a,3a2a9a,6a6fe0,a8d8ff']]), pal = hexPal(h, [['Aurora gel', '1f9ae8,2fe0d0,7af08a,d8f86a,ffffff'], ['Cool glow', '2f6bff,2fc0ff,6ff0f0,b8ffd8,ffffff'], ['Warm glow', '2fb8f0,6af0b8,f0f07a,ffb86a,ffffff']]);
      return { palettes: [back, pal], bg: palHex(back, .2), layers: [layer('gradient', { gType: h.pick([0, 1, 5]), rot: h.R(-60, 60), palMode: 0 }, { name: 'Glass' }),
        layer('aero', { aeMode: 4, aeDense: h.R(.6, 1.4), rot: h.R(-35, 35), scale: h.R(.95, 1.4), palMode: 0, drift: .5 }, { palette: 1, name: 'Ribbons' }),
        layer('stars', { stDensity: .14, stSize: .8, stGlow: 1.1, stFlare: .35, stLayers: 2, drift: .3 }, { solid: '#ffffff', blend: 2, name: 'Sparkle' })], fx: { bloom: h.R(.35, .6), bloomThr: .65, vig: .12, grain: .02 } };
    } },
    aeroDew: { name: 'Dewy Leaf', make(h) {
      const pal = grass(h);
      return { palettes: [pal], bg: palHex(pal, .5), layers: [layer('aero', { aeMode: 5, aeDense: h.R(.75, 1.4), scale: h.R(.95, 1.3), rot: h.R(-180, 180), palMode: 0, relief: .10, lit: .25, drift: .1 }, { mat: 'Satin', name: 'Leaf and dew' })], fx: { bloom: h.R(.2, .35), bloomThr: .82, vig: .2, grain: .02 } };
    } },
    metroFlourish: { name: 'Metro Flourish', make(h) {
      const pal = metroPal(h), back = metroBack(h);
      return { palettes: [back, pal], bg: palHex(back, .3), layers: [layer('gradient', { gType: h.pick([0, 1]), rot: h.R(-50, 50), palMode: 0 }, { name: 'Fade' }),
        layer('stripes', { lnMode: 2, lnDuty: h.R(.35, .55), lnVar: 0, lnCut: 1, scale: h.R(.10, .16), rot: 45, opacity: h.R(.3, .55), mask: 2, maskSize: .6, maskFeather: 1, maskRot: h.R(-180, 180) }, { solid: palHex(pal, h.pick([1 / 6, 2 / 6, 3 / 6])), name: 'Halftone' }),
        layer('metro', { mtMode: 0, mtDense: h.R(.75, 1.25), rot: h.R(-180, 180), palMode: 0, drift: .3 }, { palette: 1, name: 'Metro Flourish' })], fx: { vig: 0, grain: .02 } };
    } },
    metroRings: { name: 'Metro Rings', make(h) {
      const pal = metroPal(h), back = metroBack(h);
      return { palettes: [back, pal], bg: palHex(back, .3), layers: [layer('gradient', { gType: h.pick([0, 1]), rot: h.R(-50, 50), palMode: 0 }, { name: 'Fade' }),
        layer('rays', { ryMode: 0, ryCount: h.I(10, 22), ryCut: 1, ryVar: 0, ryTwist: h.pick([0, 0, h.R(-1.2, 1.2)]), ox: h.R(-.4, .4), oy: h.R(-.3, .3), opacity: h.R(.10, .24) }, { solid: '#ffffff', name: 'Burst' }),
        layer('metro', { mtMode: 1, mtDense: h.R(.75, 1.35), palMode: 0, drift: .3 }, { palette: 1, name: 'Metro Rings' })], fx: { vig: 0, grain: .02 } };
    } },
    metroArrows: { name: 'Metro Arrows', make(h) {
      const pal = metroPal(h), back = metroBack(h);
      return { palettes: [back, pal], bg: palHex(back, .3), layers: [layer('gradient', { gType: h.pick([0, 1]), rot: h.R(-50, 50), palMode: 0 }, { name: 'Fade' }),
        layer('stripes', { lnMode: 2, lnDuty: h.R(.35, .55), lnVar: 0, lnCut: 1, scale: h.R(.10, .16), rot: 45, opacity: h.R(.3, .55), mask: 2, maskSize: .6, maskFeather: 1, maskRot: h.R(-180, 180) }, { solid: palHex(pal, h.pick([1 / 6, 2 / 6, 3 / 6])), name: 'Halftone' }),
        layer('metro', { mtMode: 2, mtDense: h.R(.7, 1.5), rot: h.pick([0, 0, h.R(-40, 40)]), scale: h.R(.95, 1.25), palMode: 0, drift: .3 }, { palette: 1, name: 'Metro Arrows' })], fx: { vig: 0, grain: .02 } };
    } },
    metroSkyline: { name: 'Metro Skyline', make(h) {
      const pal = metroPal(h), back = metroBack(h);
      return { palettes: [back, pal], bg: palHex(back, .3), layers: [layer('gradient', { gType: h.pick([0, 1]), rot: h.R(-50, 50), palMode: 0 }, { name: 'Fade' }),
        layer('rays', { ryMode: 0, ryCount: h.I(10, 22), ryCut: 1, ryVar: 0, ryTwist: h.pick([0, 0, h.R(-1.2, 1.2)]), ox: h.R(-.4, .4), oy: h.R(-.3, .3), opacity: h.R(.10, .24) }, { solid: '#ffffff', name: 'Burst' }),
        layer('metro', { mtMode: 3, mtDense: h.R(.75, 1.3), scale: h.R(.95, 1.15), palMode: 0, drift: .3 }, { palette: 1, name: 'Metro Skyline' })], fx: { vig: 0, grain: .02 } };
    } },
    metroSound: { name: 'Metro Sound', make(h) {
      const pal = metroPal(h), back = metroBack(h);
      return { palettes: [back, pal], bg: palHex(back, .3), layers: [layer('gradient', { gType: h.pick([0, 1]), rot: h.R(-50, 50), palMode: 0 }, { name: 'Fade' }),
        layer('rays', { ryMode: 0, ryCount: h.I(10, 22), ryCut: 1, ryVar: 0, ryTwist: h.pick([0, 0, h.R(-1.2, 1.2)]), ox: h.R(-.4, .4), oy: h.R(-.3, .3), opacity: h.R(.10, .24) }, { solid: '#ffffff', name: 'Burst' }),
        layer('stripes', { lnMode: 2, lnDuty: h.R(.35, .55), lnVar: 0, lnCut: 1, scale: h.R(.10, .16), rot: 45, opacity: h.R(.3, .55), mask: 2, maskSize: .6, maskFeather: 1, maskRot: h.R(-180, 180) }, { solid: palHex(pal, h.pick([1 / 6, 2 / 6, 3 / 6])), name: 'Halftone' }),
        layer('metro', { mtMode: 4, mtDense: h.R(.8, 1.3), rot: h.R(-12, 12), palMode: 0, drift: .3 }, { palette: 1, name: 'Metro Sound' })], fx: { vig: 0, grain: .02 } };
    } }
  };

  function fromRecipe(id, rng, base) {
    const h = H(rng), out = RECIPES[id].make(h), d = blank();
    if (base) { d.canvas = clone(base.canvas); d.monitors = clone(base.monitors); d.out = clone(base.out); d.canvas.time = 0; }
    d.name = RECIPES[id].name; d.style = id; d.seed = h.seed();
    d.palettes = out.palettes; d.layers = out.layers; if (out.bg) d.canvas.bg = out.bg; else d.canvas.bg = palHex(out.palettes[0], 0);
    Object.assign(d.fx, out.fx || {}); Object.assign(d.light, out.light || {}); Object.assign(d.view, out.view || {});
    d.light.az = h.R(60, 150); d.light.el = h.R(38, 62);
    (out.mods || []).forEach((m, i) => Object.assign(d.mods[i], m));
    d.mods.forEach(m => { m.phase = h.R(0, 20); });
    if (!out.keepSeeds) d.layers.forEach(L => { L.seed = h.seed(); });
    return d;
  }
  function surprise(doc, rng, style) {
    const ids = Object.keys(RECIPES); let id = style || ids[Math.floor(rng() * ids.length)];
    if (!style && doc.style == id) id = ids[(ids.indexOf(id) + 1 + Math.floor(rng() * (ids.length - 1))) % ids.length];
    let d;
    if (doc.locks['S:layers']) { d = clone(doc); const h = H(rng); d.seed = h.seed(); d.layers.forEach(L => randomizeLayer(d, L, rng)); const f = fromRecipe(id, rng, doc); d.palettes = f.palettes; d.fx = f.fx; d.light = f.light; d.canvas.bg = f.canvas.bg; }
    else d = fromRecipe(id, rng, doc);
    return enforceLocks(d, doc);
  }
  function randomValue(d, h) {
    const [a, b] = d.r || [d.min, d.max];
    if (d.k == 's') return Math.floor(h.R(0, d.opts.length));
    if (d.k == 'i') return Math.round(h.R(a, b));
    if (d.log) return Math.exp(h.R(Math.log(Math.max(a, 1e-4)), Math.log(b)));
    return h.R(a, b);
  }
  function randomizeLayer(doc, L, rng, groups = ['gen']) {
    const h = H(rng), T = TYPES[L.type];
    T.all.forEach(d => {
      if (!groups.includes(d.g) || d.norand || d.k == 'b' || d.k == 'c' || Lock.layerParam(doc, L, d)) return;
      if (d.g != 'gen' && !d.r) return;
      if (d.k == 's' && d.g != 'gen') return;
      L.p[d.id] = randomValue(d, h);
    });
    if (groups.includes('gen') && !doc.locks['L:' + L.id] && !doc.locks['Q:' + L.id + ':gen']) { L.seed = h.seed(); if (L.graph) Graph.jitter(L.graph, h, 1, .8); }
    return L;
  }
  function randomizeList(doc, obj, list, sect, rng) { const h = H(rng); list.forEach(d => { if (d.norand || !d.r || Lock.sect(doc, sect, d.id)) return; obj[d.id] = randomValue(d, h); }); }

  /* ---------- genetics ---------- */
  function mutValue(d, v, h, s) {
    if (d.k == 'f') { if (d.log) return clamp(v * Math.exp(h.gauss() * s * .55), d.min, d.max); return clamp(v + h.gauss() * s * (d.max - d.min) * .16, d.min, d.max); }
    if (d.k == 'i') { const step = h.gauss() * s * Math.max((d.max - d.min) * .15, 1); return clamp(Math.round(v + (Math.abs(step) < .5 ? Math.sign(step) * (h.chance(s) ? 1 : 0) : step)), d.min, d.max); }
    return v;
  }
  /* scope: {gen,color,mat,xf,light,fx,palette,mod} */
  function mutate(base, o, rng) {
    const h = H(rng), d = clone(base), s = o.strength, rate = o.rate, sc = o.scope;
    d.layers.forEach(L => {
      if (base.locks['L:' + L.id]) return; const T = TYPES[L.type];
      T.all.forEach(def => {
        const g = def.g == 'mask' || def.g == 'shadow' ? 'xf' : def.g; if (!sc[g] || Lock.layerParam(base, L, def) || !h.chance(rate)) return;
        if (def.show && !def.show(L.p)) return;
        if (def.k == 's') { if (def.g == 'gen' && h.chance(s * .25)) L.p[def.id] = Math.floor(h.R(0, def.opts.length)); return; }
        if (def.k == 'b' || def.k == 'c') return;
        if (['opacity', 'lit', 'drift', 'trans', 'metal'].includes(def.id) && !h.chance(.3)) return;
        L.p[def.id] = mutValue(def, L.p[def.id], h, s);
      });
      if (sc.gen && h.chance(rate * s * .5)) L.seed = h.seed();
      if (sc.gen && L.graph && !base.locks['Q:' + L.id + ':gen']) Graph.jitter(L.graph, h, s, rate);
      if (sc.mod) for (const id in L.mod) L.mod[id] = L.mod[id].map(a => a ? clamp(a + h.gauss() * s * .2, -1, 1) : 0);
    });
    if (sc.light) LIGHT.forEach(def => { if (def.k == 'f' && !Lock.sect(base, 'light', def.id) && h.chance(rate)) d.light[def.id] = mutValue(def, d.light[def.id], h, s); });
    if (sc.fx) FX.forEach(def => { if (def.k == 'f' && def.r && !Lock.sect(base, 'fx', def.id) && h.chance(rate * .6)) d.fx[def.id] = clamp(d.fx[def.id] + h.gauss() * s * (def.r[1] - def.r[0]) * .35, def.min, def.max); });
    if (sc.mod) d.mods.forEach((m, k) => MODDEF.forEach(def => { if (def.k == 'f' && !def.norand && !Lock.mod(base, k, def.id) && h.chance(rate)) m[def.id] = mutValue(def, m[def.id], h, s); }));
    if (sc.palette && !base.locks['S:palettes']) d.palettes.forEach(pal => {
      const dh = h.gauss() * s * 38, dc = 1 + h.gauss() * s * .25, dl = h.gauss() * s * .05;
      pal.stops.forEach(st => { const [L, C, hh] = Color.rgb2oklch(Color.hex2rgb(st.c)); st.c = Color.oklchHex(clamp(L + dl + h.gauss() * s * .03, 0, 1), Math.max(C * dc, 0), (hh + dh + h.gauss() * s * 8 + 360) % 360); });
      delete pal.gen;
    });
    if (sc.palette && !base.locks['S:palettes']) { const [L, C, hh] = Color.rgb2oklch(Color.hex2rgb(d.canvas.bg)); d.canvas.bg = Color.oklchHex(L, C, (hh + h.gauss() * s * 20 + 360) % 360); }
    return enforceLocks(d, base);
  }
  function breed(a, b, base, rng) {
    const h = H(rng), d = clone(a);
    d.layers.forEach((L, i) => {
      const M = b.layers.find(x => x.id == L.id) || b.layers[i]; if (!M) return;
      if (M.type != L.type) { if (h.chance(.5)) d.layers[i] = { ...clone(M), id: L.id }; return; }
      TYPES[L.type].all.forEach(def => { const r = h.rng(); if (r < .4) L.p[def.id] = M.p[def.id]; else if (r < .6 && def.k == 'f') L.p[def.id] = (L.p[def.id] + M.p[def.id]) / 2; });
      if (L.graph && M.graph && h.chance(.5)) L.graph = clone(M.graph);
      if (h.chance(.5)) { L.seed = M.seed; } if (h.chance(.5)) { L.blend = M.blend; } if (h.chance(.5)) { L.mod = clone(M.mod); }
      if (h.chance(.5)) { L.palette = M.palette; L.colorMode = M.colorMode; L.solid = M.solid; }
    });
    if (h.chance(.5)) { d.palettes = clone(b.palettes); d.canvas.bg = b.canvas.bg; }
    else if (h.chance(.5)) d.palettes.forEach((p, i) => { const q = b.palettes[i]; if (q && q.stops.length == p.stops.length) p.stops.forEach((s, j) => s.c = Color.rgb2hex(Color.mixHex(s.c, q.stops[j].c, .5, 'oklab'))); });
    ['fx', 'light'].forEach(s => { for (const id in d[s]) if (h.chance(.5)) d[s][id] = b[s][id]; });
    d.mods.forEach((m, k) => { if (h.chance(.5)) d.mods[k] = clone(b.mods[k]); });
    return enforceLocks(d, base);
  }
  /* ---------- your colours: build every palette of a piece from 1-5 chosen colours ---------- */
  const lchOf = hex => Color.rgb2oklch(Color.hex2rgb(hex));
  /* cfg: {list:[hex], shades:bool}. i = which palette slot, so a piece's palettes differ from one another */
  function colorPalette(cfg, h, i = 0) {
    const cols = (cfg.list || []).filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 5); if (!cols.length) return null;
    let st = cols.map(c => ({ c, L: lchOf(c)[0] })).sort((a, b) => a.L - b.L);
    const shades = cfg.shades || st.length == 1;
    if (shades) {
      const dk = lchOf(st[0].c), lt = lchOf(st[st.length - 1].c);
      if (st.length == 1) {
        const [L, C, H] = dk;
        st = [{ c: Color.oklchHex(Math.min(.14, L * .45), C * .7, H), L: .1 }, { c: Color.oklchHex(L * .7 + .02, C * .95, H), L: L * .7 }, st[0], { c: Color.oklchHex(L + (1 - L) * .55, C * .55, H), L: .8 }, { c: Color.oklchHex(Math.max(.93, L), C * .25, H), L: .95 }].filter((s, k) => k == 2 || Math.abs(s.L - L) > .05);
      } else {
        if (dk[0] > .2 && h.chance(i == 0 ? .85 : .5)) st.unshift({ c: Color.oklchHex(Math.max(.06, dk[0] * .38), dk[1] * .75, dk[2]), L: 0 });
        if (lt[0] < .85 && h.chance(.45)) st.push({ c: Color.oklchHex(Math.min(.96, lt[0] + (1 - lt[0]) * .6), lt[1] * .45, lt[2]), L: 1 });
      }
    }
    let order = st.map(s => s.c);
    const how = i == 0 ? h.pick(['ramp', 'ramp', 'ramp', 'reverse', 'shuffle']) : h.pick(['ramp', 'reverse', 'shuffle', 'shuffle', 'valley']);
    if (how == 'reverse') order.reverse();
    else if (how == 'shuffle' && order.length > 2) { for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(h.rng() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; } }
    else if (how == 'valley' && order.length > 2) { const a = [], b = []; order.slice().reverse().forEach((c, k) => (k % 2 ? b : a).push(c)); order = a.concat(b.reverse()); }
    if (order.length == 1) order = [order[0], order[0]];
    return { name: 'Your colours', interp: 'oklab', ease: 'linear', stops: order.map((c, k) => ({ p: k / (order.length - 1), c })), mine: 1 };
  }
  /* Recolour a whole piece: palettes, chromatic solids and background; remove hue drift so the chosen colours stay true. */
  function applyColors(d, cfg, rng) {
    if (!cfg || !cfg.list || !cfg.list.length || d.locks['S:palettes']) return d;
    const h = H(rng); d.palettes = d.palettes.map((_, i) => colorPalette(cfg, h, i)); if (!d.palettes.length) d.palettes = [colorPalette(cfg, h, 0)];
    const near = (pal, hex) => { const L0 = lchOf(hex)[0]; let best = 0, bd = 9; for (let k = 0; k <= 48; k++) { const t = k / 48, dd = Math.abs(Color.rgb2oklab(Color.sample(pal, t))[0] - L0); if (dd < bd) { bd = dd; best = t; } } return palHex(pal, best); };
    const bg = lchOf(d.canvas.bg); if (bg[1] > .025) d.canvas.bg = near(d.palettes[0], d.canvas.bg);
    d.layers.forEach(L => {
      if (d.locks['L:' + L.id]) return;
      if (L.colorMode && lchOf(L.solid)[1] > .035) L.solid = near(d.palettes[L.palette] || d.palettes[0], L.solid);
      L.p.hue = 0; if (!cfg.shades && !(L.p.trans > 0)) { L.p.sat = 1; L.p.bri = Math.min(L.p.bri, 1); }
      if (L.p.irid > 0) L.p.irid = Math.min(L.p.irid, cfg.shades ? .3 : .12);
    });
    if (!Lock.sect(d, 'fx', 'hue')) d.fx.hue = 0; if (!Lock.sect(d, 'fx', 'temp')) d.fx.temp = 0; if (!Lock.sect(d, 'fx', 'tint')) d.fx.tint = 0;
    if (!cfg.shades) { d.fx.splitSh = 0; d.fx.splitHi = 0; d.fx.bloomTint = 0; }
    if (d.light.env == 4) d.light.env = 5;
    return d;
  }
  const rngFor = seed => mulberry((seed * 2654435761) >>> 0);
  return { colorPalette, applyColors, clone, defaults, blank, normalize, layer, applyMaterial, RECIPES, fromRecipe, surprise, randomizeLayer, randomizeList, randPalette, mutate, breed, enforceLocks, Lock, H, rngFor, palHex, uid };
})();
