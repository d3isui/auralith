/* Auralith — node graphs. A graph is a DAG of scalar fields over the image plane; it compiles to one GLSL
   generator function, so a graph layer gets the same palette, material, lighting, blending and export as any other layer. */
const Graph = (() => {
  const inp = (n, def = null, min = 0, max = 1) => ({ n, def, min, max });
  const A = id => `(${id}*.0174533)`;
  const N = {
    out: { name: 'Output', cat: 'out', ins: [inp('Value'), inp('Height'), inp('Alpha'), inp('Shade')], outs: [], params: [], tip: 'Value picks the colour from the palette. Height drives lighting, Alpha the coverage, Shade darkens.' },
    /* ---- sources ---- */
    coord: { name: 'Coordinates', cat: 'src', ins: [], outs: ['X', 'Y', 'Radius', 'Angle'], params: [],
      glsl: () => ['return p.x+.5;', 'return p.y+.5;', 'return length(p)*2.;', 'return atan(p.y,p.x)/TAU+.5;'] },
    noise: { name: 'Noise', cat: 'src', ins: [], outs: ['Value'], params: [ps('basis', 'Basis', ['Fractal', 'Ridged', 'Billow', 'Cellular'], 0), pf('scale', 'Scale', .2, 40, 3, { log: true }), pf('oct', 'Octaves', 1, 8, 4), pf('lac', 'Lacunarity', 1.5, 3.5, 2), pf('gain', 'Gain', .2, .8, .5), pf('contrast', 'Contrast', .5, 5, 1.7), pf('seed', 'Seed', 0, 50, 0)],
      glsl: c => [`return clamp((fbm(vec3(p*${c.u('scale')}+gSd.xy+${c.u('seed')}*7.31,gZ*.35+gSd.z),${c.u('oct')},${c.u('lac')},${c.u('gain')},${c.s('basis')})-.5)*${c.u('contrast')}+.5,0.,1.);`] },
    voronoi: { name: 'Voronoi', cat: 'src', ins: [], outs: ['Distance', 'Edge', 'Cell'], params: [pf('scale', 'Scale', .5, 40, 5, { log: true }), pf('jitter', 'Irregularity', 0, 1, 1), pf('seed', 'Seed', 0, 50, 0)],
      glsl: c => { const pre = `VR r=voro(p*${c.u('scale')}+gSd.xy+${c.u('seed')}*5.17,${c.u('jitter')});`; return [pre + 'return clamp(r.f1,0.,1.);', pre + 'return clamp(r.ed*2.,0.,1.);', pre + 'return h21(r.id+gSd.yz);']; } },
    gradient: { name: 'Gradient', cat: 'src', ins: [], outs: ['Value'], params: [ps('type', 'Type', ['Linear', 'Radial', 'Conic', 'Diamond', 'Reflected'], 0), pf('angle', 'Angle', -180, 180, 0, { unit: '°' })],
      glsl: c => { const t = c.s('type'), q = `vec2 q=rot(${A(c.u('angle'))})*p;`; return [q + ['return clamp(q.x+.5,0.,1.);', 'return clamp(1.-length(q)*1.6,0.,1.);', 'return atan(q.y,q.x)/TAU+.5;', 'return clamp(1.-(abs(q.x)+abs(q.y))*1.4,0.,1.);', 'return clamp(1.-abs(q.x)*2.,0.,1.);'][t]]; } },
    wave: { name: 'Wave', cat: 'src', ins: [inp('Phase', 0, 0, 1)], outs: ['Value'], params: [ps('shape', 'Shape', ['Sine', 'Triangle', 'Saw', 'Square'], 0), ps('layout', 'Layout', ['Straight', 'Rings'], 0), pf('freq', 'Frequency', .5, 60, 6, { log: true }), pf('angle', 'Angle', -180, 180, 0, { unit: '°' })],
      glsl: c => { const f = c.u('freq'), a = A(c.u('angle')); const t = (c.s('layout') ? `float t=length(p)*${f}` : `float t=dot(p,vec2(cos(${a}),sin(${a})))*${f}`) + `+${c.in(0, 'p')}+gZ*.15;`;
        return [t + ['return .5+.5*sin(t*TAU);', 'return abs(fract(t)*2.-1.);', 'return fract(t);', `float w=clamp((gPx*2.+gSoft)*${f},1e-4,.5);return smoothstep(.5-w,.5+w,abs(fract(t)-.5)*2.);`][c.s('shape')]]; } },
    shape: { name: 'Shape', cat: 'src', ins: [inp('Size', .35, .02, 1.5)], outs: ['Mask'], params: [ps('type', 'Shape', ['Circle', 'Square', 'Triangle', 'Hexagon', 'Star', 'Ring'], 0), pf('soft', 'Softness', 0, 1, .02), pf('thick', 'Ring weight', .01, 1, .2)],
      glsl: c => { const d = ['length(p)-r', 'sdBox(p,vec2(r))', 'sdTri(p,r)', 'sdHex(p,r)', 'sdStar(p,r,.45)', `abs(length(p)-r)-${c.u('thick')}*r*.5`][c.s('type')]; return [`float r=${c.in(0, 'p')};float d=${d};float s=${c.u('soft')}*r+gPx*1.5+gSoft;return 1.-smoothstep(-s,s,d);`]; } },
    pattern: { name: 'Pattern', cat: 'src', ins: [inp('Weight', .5, 0, 1)], outs: ['Mask', 'Cell'], params: [ps('type', 'Pattern', ['Checker', 'Dots', 'Hexagons', 'Bricks', 'Grid lines', 'Triangles'], 1), pf('scale', 'Scale', 1, 60, 8, { log: true })],
      glsl: c => { const e = `gPat(p,${c.s('type')},${c.in(0, 'p')},${c.u('scale')})`; return [`return ${e}.x;`, `return ${e}.y;`]; } },
    const: { name: 'Constant', cat: 'src', ins: [], outs: ['Value'], params: [pf('v', 'Value', 0, 1, .5)], glsl: c => [`return ${c.u('v')};`] },
    modulator: { name: 'Modulator', cat: 'src', ins: [], outs: ['Value'], params: [ps('which', 'Field', ['M1', 'M2', 'M3', 'M4'], 0)], tip: 'Reads one of the four modulator fields from the Mods tab.',
      glsl: c => [`return gMod.${'xyzw'[c.s('which')]};`] },
    /* ---- math ---- */
    math: { name: 'Math', cat: 'math', ins: [inp('A', .5, -2, 4), inp('B', .5, -2, 4)], outs: ['Value'], params: [ps('op', 'Operation', ['Add', 'Subtract', 'Multiply', 'Divide', 'Minimum', 'Maximum', 'Power', 'Difference', 'Average', 'Screen', 'Overlay'], 2), pb('clamp', 'Clamp 0–1', 1)],
      glsl: c => { const e = ['a+b', 'a-b', 'a*b', 'a/max(abs(b),1e-3)', 'min(a,b)', 'max(a,b)', 'pow(max(a,0.),b)', 'abs(a-b)', '(a+b)*.5', '1.-(1.-a)*(1.-b)', 'a<.5?2.*a*b:1.-2.*(1.-a)*(1.-b)'][c.s('op')]; return [`float a=${c.in(0, 'p')},b=${c.in(1, 'p')};float v=${e};return ${c.s('clamp') ? 'clamp(v,0.,1.)' : 'v'};`]; } },
    mix: { name: 'Mix', cat: 'math', ins: [inp('A', 0, 0, 1), inp('B', 1, 0, 1), inp('Factor', .5, 0, 1)], outs: ['Value'], params: [],
      glsl: c => [`return mix(${c.in(0, 'p')},${c.in(1, 'p')},clamp(${c.in(2, 'p')},0.,1.));`] },
    levels: { name: 'Levels', cat: 'math', ins: [inp('In')], outs: ['Value'], params: [pf('inLo', 'Black point', 0, 1, 0), pf('inHi', 'White point', 0, 1, 1), pf('gamma', 'Gamma', .2, 5, 1, { log: true }), pf('outLo', 'Output low', 0, 1, 0), pf('outHi', 'Output high', 0, 1, 1)],
      glsl: c => [`float v=clamp((${c.in(0, 'p')}-${c.u('inLo')})/max(${c.u('inHi')}-${c.u('inLo')},1e-4),0.,1.);return mix(${c.u('outLo')},${c.u('outHi')},pow(v,1./${c.u('gamma')}));`] },
    shaper: { name: 'Shaper', cat: 'math', ins: [inp('In'), inp('Edge', .5, 0, 1)], outs: ['Value'], params: [ps('op', 'Curve', ['Smoothstep', 'Threshold', 'Invert', 'Absolute', 'Sine', 'Repeat', 'Posterize', 'Fold', 'Ease'], 0), pf('soft', 'Softness', 0, 1, .1)],
      glsl: c => { const s = c.u('soft'); const e = ['smoothstep(a-b*.5-1e-4-gSoft*3.,a+b*.5+1e-4+gSoft*3.,v)', 'smoothstep(a-.002-gSoft*3.,a+.002+gSoft*3.,v)', '1.-v', 'abs(v*2.-1.)', '.5+.5*sin(v*TAU*(1.+a*8.))', 'fract(v*(1.+floor(a*15.)))', 'min(floor(v*(2.+floor(a*14.))),1.+floor(a*14.))/(1.+floor(a*14.))', 'abs(fract(v*(1.+a*8.)*.5)*2.-1.)', 'pow(clamp(v,0.,1.),exp2((a-.5)*-4.))'][c.s('op')];
        return [`float v=${c.in(0, 'p')},a=${c.in(1, 'p')},b=${s};return ${e};`]; } },
    /* ---- domain ---- */
    transform: { name: 'Transform', cat: 'dom', ins: [inp('In')], outs: ['Value'], params: [pf('ox', 'Offset X', -1.5, 1.5, 0), pf('oy', 'Offset Y', -1.5, 1.5, 0), pf('rot', 'Rotate', -180, 180, 0, { unit: '°' }), pf('scale', 'Scale', .05, 20, 1, { log: true }), pf('stretch', 'Stretch', -3, 3, 0)],
      glsl: c => [`vec2 q=rot(${A(c.u('rot'))})*(p-vec2(${c.u('ox')},${c.u('oy')}));q.x/=exp2(${c.u('stretch')});return ${c.in(0, `q/max(${c.u('scale')},1e-3)`)};`] },
    warp: { name: 'Warp', cat: 'dom', ins: [inp('In'), inp('By X'), inp('By Y')], outs: ['Value'], params: [pf('amount', 'Amount', 0, 2, .3)], tip: 'Pushes the input around by another field. With only By X connected, a shifted copy of it is used for Y.',
      glsl: c => { const x = c.has(1) ? c.in(1, 'p') : '.5', y = c.has(2) ? c.in(2, 'p') : (c.has(1) ? c.in(1, 'p+vec2(17.3,9.1)') : '.5'); return [`vec2 o=vec2(${x},${y})-.5;return ${c.in(0, `p+o*${c.u('amount')}`)};`]; } },
    polar: { name: 'Polar', cat: 'dom', ins: [inp('In')], outs: ['Value'], params: [pi('n', 'Angular repeats', 1, 24, 1), pf('rs', 'Radial scale', .2, 8, 1, { log: true })],
      glsl: c => [`return ${c.in(0, `vec2(atan(p.x,p.y)/TAU*floor(${c.u('n')}+.5),length(p)*${c.u('rs')}-.5)`)};`] },
    kaleido: { name: 'Kaleidoscope', cat: 'dom', ins: [inp('In')], outs: ['Value'], params: [pi('n', 'Segments', 2, 24, 6), pf('rot', 'Rotate', -180, 180, 0, { unit: '°' })],
      glsl: c => [`vec2 q=rot(${A(c.u('rot'))})*p;float a=atan(q.y,q.x);float seg=TAU/max(floor(${c.u('n')}+.5),1.);a=abs(mod(a,seg)-seg*.5);return ${c.in(0, 'length(q)*vec2(cos(a),sin(a))')};`] },
    tile: { name: 'Tile', cat: 'dom', ins: [inp('In')], outs: ['Value'], params: [pf('nx', 'Repeat X', 1, 16, 3), pf('ny', 'Repeat Y', 1, 16, 3), pb('mirror', 'Mirror', 0)],
      glsl: c => [`vec2 n=vec2(${c.u('nx')},${c.u('ny')});return ${c.in(0, c.s('mirror') ? 'abs(fract(p*n*.5+.25)*2.-1.)-.5' : 'fract(p*n+.5)-.5')};`] },
    twirl: { name: 'Twirl', cat: 'dom', ins: [inp('In')], outs: ['Value'], params: [pf('amount', 'Amount', -8, 8, 2), pf('radius', 'Radius', .1, 2, .7)],
      glsl: c => [`float r=length(p)/${c.u('radius')};return ${c.in(0, `rot(${c.u('amount')}*exp(-r*r))*p`)};`] },
    pixelate: { name: 'Pixelate', cat: 'dom', ins: [inp('In')], outs: ['Value'], params: [pf('n', 'Cells', 2, 200, 24, { log: true })],
      glsl: c => [`float n=${c.u('n')};return ${c.in(0, '(floor(p*n)+.5)/n')};`] },
    emboss: { name: 'Emboss', cat: 'dom', ins: [inp('In')], outs: ['Value'], params: [pf('angle', 'Light angle', -180, 180, 135, { unit: '°' }), pf('strength', 'Strength', 0, 20, 4)],
      glsl: c => [`vec2 d=vec2(cos(${A(c.u('angle'))}),sin(${A(c.u('angle'))}))*.004;return clamp(.5+(${c.in(0, 'p+d')}-${c.in(0, 'p-d')})*${c.u('strength')}*6.,0.,1.);`] }
  };
  for (const t in N) { N[t].byId = {}; N[t].params.forEach(p => N[t].byId[p.id] = p); }
  const CATS = [['src', 'Sources'], ['math', 'Math'], ['dom', 'Domain']];
  const LIB = `
vec4 gHexC(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 hC=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-hC.xy*s,p-(hC.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,hC.xy):vec4(h.zw,hC.zw+.5);}
vec2 gPat(vec2 p,int t,float w,float sc){
  vec2 x=p*sc+floor(gSd.xy);float aa=(gPx*1.5+gSoft)*sc;
  if(t==0){vec2 id=floor(x);vec2 f=abs(fract(x)-.5);float e=.5-max(f.x,f.y);float sm=smoothstep(-aa,aa,e);return vec2(mod(id.x+id.y,2.)>.5?sm:1.-sm,h21(id+gSd.yz));}
  if(t==1){vec2 id=floor(x);vec2 f=fract(x)-.5;float r=w*.5;return vec2(1.-smoothstep(r-aa,r+aa,length(f)),h21(id+gSd.yz));}
  if(t==2){vec4 h=gHexC(x);vec2 q=abs(h.xy);float d=.5-max(dot(q,vec2(.5,.8660254)),q.x);float g=(1.-w)*.5;return vec2(smoothstep(g-aa,g+aa,d),h21(h.zw+gSd.yz));}
  if(t==3){x.y*=2.;float row=floor(x.y);x.x+=.5*mod(row,2.);vec2 id=vec2(floor(x.x),row);vec2 f=fract(x)-.5;f.y*=.5;float d=min(.5-abs(f.x),.25-abs(f.y));float g=(1.-w)*.25;return vec2(smoothstep(g-aa,g+aa,d),h21(id+gSd.yz));}
  if(t==4){vec2 f=abs(fract(x)-.5)*2.;float d=1.-max(f.x,f.y);float lw=w*.5;return vec2(1.-smoothstep(lw-aa*2.,lw+aa*2.,d),h21(floor(x)+gSd.yz));}
  vec2 q=vec2(x.x-x.y/1.7320508,x.y*2./1.7320508);vec2 i=floor(q),fq=fract(q);float up=step(1.,fq.x+fq.y);
  float d=(up<.5?min(fq.x,min(fq.y,1.-fq.x-fq.y)):min(1.-fq.x,min(1.-fq.y,fq.x+fq.y-1.)))*.866;float g=(1.-w)*.25;
  return vec2(smoothstep(g-aa,g+aa,d),h21(i*2.+vec2(up,0.)+gSd.yz));
}
`;
  const MAXU = 192, U = k => `u_g[${k >> 2}].${'xyzw'[k & 3]}`;
  const nid = () => 'n' + Math.random().toString(36).slice(2, 8);
  function node(type, p = {}, id) { const d = N[type], n = { id: id || nid(), type, x: 0, y: 0, p: {} }; d.params.forEach(q => n.p[q.id] = q.def); d.ins.forEach((q, i) => { if (q.def != null) n.p['in' + i] = q.def; }); Object.assign(n.p, p); return n; }
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  function signature(g) {
    let s = (g.solo || '') + '|'; g.nodes.forEach(n => { const d = N[n.type]; s += n.id + ':' + n.type + ':' + d.params.filter(p => p.k == 's' || p.k == 'b').map(p => +n.p[p.id] || 0).join(',') + ';'; });
    return s + '|' + g.links.map(l => l.f + '.' + l.o + '>' + l.t + '.' + l.i).sort().join(',');
  }
  const cache = new Map();
  function compile(g) {
    const sig = signature(g); let c = cache.get(sig); if (c) return c;
    c = { err: null, src: '', hash: '', uni: [], modUse: [0, 0, 0, 0] };
    try {
      const byId = {}; g.nodes.forEach(n => byId[n.id] = n);
      const inL = {}; g.links.forEach(l => { if (byId[l.f] && byId[l.t] && N[byId[l.f].type].outs[l.o] != null && N[byId[l.t].type].ins[l.i]) inL[l.t + ':' + l.i] = l; });
      const out = g.nodes.find(n => n.type == 'out'); if (!out) throw new Error('The graph has no Output node.');
      const order = [], state = {};
      const visit = n => { if (state[n.id] == 2) return; if (state[n.id] == 1) throw new Error('The graph has a loop.'); state[n.id] = 1; N[n.type].ins.forEach((_, i) => { const l = inL[n.id + ':' + i]; if (l) visit(byId[l.f]); }); state[n.id] = 2; order.push(n); };
      visit(out); const solo = g.solo && byId[g.solo] && N[byId[g.solo].type].outs.length ? byId[g.solo] : null; if (solo) visit(solo);
      const idx = {}; order.forEach((n, k) => idx[n.id] = k); const fns = []; let main = '';
      const ctxFor = n => { const d = N[n.type], memo = {}; const slot = key => { if (!(key in memo)) { if (c.uni.length >= MAXU) throw new Error('The graph has too many values (limit ' + MAXU + ').'); memo[key] = c.uni.length; c.uni.push([n.id, key]); } return U(memo[key]); };
        return { u: slot, s: id => Math.round(+n.p[id] || 0), has: i => !!inL[n.id + ':' + i], in: (i, pe) => { const l = inL[n.id + ':' + i]; if (l) return `g${idx[l.f]}_${l.o}(${pe})`; return d.ins[i].def == null ? '.5' : slot('in' + i); } }; };
      order.forEach(n => {
        const d = N[n.type], cx = ctxFor(n);
        if (n.type == 'modulator') c.modUse[cx.s('which')] = 1;
        if (n.type == 'out') main = solo ? `float v=g${idx[solo.id]}_0(p);return G(clamp(v,0.,1.),clamp(v,0.,1.),1.,1.);` :
          `float v=${cx.in(0, 'p')};float h=${cx.has(1) ? cx.in(1, 'p') : 'v'};float a=${cx.has(2) ? cx.in(2, 'p') : '1.'};float s=${cx.has(3) ? cx.in(3, 'p') : '1.'};return G(clamp(v,0.,1.),h,clamp(a,0.,1.),clamp(s,0.,2.));`;
        else d.glsl(cx).forEach((b, o) => fns.push(`float g${idx[n.id]}_${o}(vec2 p){${b}}`));
      });
      c.src = LIB + fns.join('\n') + `\nG gen(vec2 p){${main}}\n`; c.hash = hash(c.src); c.used = order.length;
    } catch (e) { c.err = e.message; }
    if (cache.size > 300) cache.clear(); cache.set(sig, c); return c;
  }
  const _vals = new Float32Array(MAXU);
  function values(g, c) { const byId = {}; g.nodes.forEach(n => byId[n.id] = n); _vals.fill(0); c.uni.forEach(([id, key], k) => { const n = byId[id]; let v = n ? n.p[key] : 0; if (v == null || !isFinite(v)) { const d = N[n.type]; v = key.startsWith('in') ? d.ins[+key.slice(2)].def : (d.byId[key] ? d.byId[key].def : 0); } _vals[k] = +v || 0; }); return _vals; }
  /* would linking f -> t create a cycle? true when f is downstream of t */
  function wouldLoop(g, f, t) { if (f == t) return true; const seen = new Set(), go = id => { if (id == f) return true; if (seen.has(id)) return false; seen.add(id); return g.links.some(l => l.f == id && go(l.t)); }; return go(t); }
  function connect(g, f, o, t, i) { if (wouldLoop(g, f, t)) return false; g.links = g.links.filter(l => !(l.t == t && l.i == i)); g.links.push({ f, o, t, i }); return true; }
  function remove(g, id) { const n = g.nodes.find(x => x.id == id); if (!n || n.type == 'out') return; g.nodes = g.nodes.filter(x => x.id != id); g.links = g.links.filter(l => l.f != id && l.t != id); if (g.solo == id) delete g.solo; }
  const nodeH = n => { const d = N[n.type]; return 30 + (d.outs.length + d.ins.length + d.params.length) * 27 + 10; };
  function layout(g) {
    const depth = {}; const out = g.nodes.find(n => n.type == 'out'); g.nodes.forEach(n => depth[n.id] = 0);
    for (let k = 0; k < g.nodes.length; k++) g.links.forEach(l => { if (depth[l.f] < depth[l.t] + 1) depth[l.f] = depth[l.t] + 1; });
    const cols = {}; g.nodes.forEach(n => (cols[depth[n.id]] = cols[depth[n.id]] || []).push(n));
    Object.keys(cols).forEach(d => { const list = cols[d]; const total = list.reduce((s, n) => s + nodeH(n) + 18, 0); let y = -total / 2; list.forEach(n => { n.x = -d * 236; n.y = Math.round(y); y += nodeH(n) + 18; }); });
    return g;
  }
  function make(nodes, links, solo) { const g = { nodes: nodes.map(([id, type, p]) => node(type, p || {}, id)), links: links.map(s => { const m = s.match(/^(\w+)\.(\d)>(\w+)\.(\d)$/); return { f: m[1], o: +m[2], t: m[3], i: +m[4] }; }) }; return layout(g); }
  const TEMPLATES = {
    'Marble veins': () => make([['a', 'noise', { scale: 2.2, oct: 5 }], ['b', 'noise', { basis: 1, scale: 3.5, oct: 4, seed: 7 }], ['w', 'warp', { amount: .55 }], ['s', 'shaper', { op: 4, in1: .25 }], ['o', 'out']], ['b.0>w.0', 'a.0>w.1', 'w.0>s.0', 's.0>o.0']),
    'Agate rings': () => make([['r', 'wave', { layout: 1, freq: 9, shape: 1 }], ['n', 'noise', { scale: 1.6, oct: 4 }], ['n2', 'noise', { scale: 5, oct: 3, seed: 11 }], ['w', 'warp', { amount: .5 }], ['w2', 'warp', { amount: .08 }], ['o', 'out']], ['r.0>w.0', 'n.0>w.1', 'w.0>w2.0', 'n2.0>w2.1', 'w2.0>o.0']),
    'Halftone drift': () => make([['n', 'noise', { scale: 1.4, oct: 3, contrast: 2.2 }], ['l', 'levels', { outLo: .08, outHi: .95 }], ['p', 'pattern', { type: 1, scale: 26 }], ['g', 'gradient', { type: 0, angle: 35 }], ['m', 'mix', { in2: .5 }], ['o', 'out']], ['n.0>l.0', 'l.0>p.0', 'g.0>m.0', 'n.0>m.1', 'm.0>o.0', 'p.0>o.2', 'p.0>o.1']),
    'Woven moiré': () => make([['a', 'wave', { freq: 22, angle: 20 }], ['b', 'wave', { freq: 23.5, angle: -14 }], ['n', 'noise', { scale: 1.2, oct: 2 }], ['m', 'math', { op: 7 }], ['w', 'warp', { amount: .12 }], ['s', 'shaper', { op: 0, in1: .5, soft: .7 }], ['o', 'out']], ['a.0>m.0', 'b.0>m.1', 'm.0>w.0', 'n.0>w.1', 'w.0>s.0', 's.0>o.0']),
    'Cell emboss': () => make([['v', 'voronoi', { scale: 6 }], ['n', 'noise', { scale: 2, oct: 3 }], ['m', 'mix', { in2: .3 }], ['l', 'levels', { inHi: .3, gamma: 1.6 }], ['t', 'shaper', { op: 0, in1: .06, soft: .08 }], ['o', 'out']], ['v.2>m.0', 'n.0>m.1', 'm.0>o.0', 'v.1>l.0', 'l.0>o.1', 'v.1>t.0', 't.0>o.3']),
    'Kaleido crystal': () => make([['v', 'voronoi', { scale: 4 }], ['n', 'noise', { basis: 1, scale: 3, oct: 3 }], ['m', 'math', { op: 9 }], ['t', 'twirl', { amount: 1.5 }], ['k', 'kaleido', { n: 8 }], ['o', 'out']], ['v.0>m.0', 'n.0>m.1', 'm.0>t.0', 't.0>k.0', 'k.0>o.0']),
    'Topo ridges': () => make([['n', 'noise', { scale: 1.8, oct: 4 }], ['r', 'shaper', { op: 5, in1: .6 }], ['e', 'emboss', { strength: 3 }], ['m', 'mix', { in2: .35 }], ['o', 'out']], ['n.0>r.0', 'r.0>e.0', 'n.0>m.0', 'r.0>m.1', 'm.0>o.0', 'r.0>o.1']),
    'Tiled petals': () => make([['s', 'shape', { type: 4, soft: .5, in0: .34 }], ['c', 'coord'], ['t', 'tile', { nx: 5, ny: 5, mirror: 1 }], ['p', 'polar', { n: 5, rs: 2 }], ['w', 'wave', { freq: 3, shape: 0 }], ['m', 'math', { op: 9 }], ['o', 'out']], ['s.0>t.0', 'w.0>p.0', 't.0>m.0', 'p.0>m.1', 'm.0>o.0', 't.0>o.1']),
    'Blank': () => make([['n', 'noise'], ['o', 'out']], ['n.0>o.0'])
  };
  const template = name => (TEMPLATES[name] || TEMPLATES['Marble veins'])();
  function sanitize(g) {
    if (!g || !Array.isArray(g.nodes)) return template('Blank');
    g.nodes = g.nodes.filter(n => N[n.type]).map(n => { const b = node(n.type, {}, n.id); return { ...b, ...n, p: { ...b.p, ...(n.p || {}) } }; });
    if (!g.nodes.some(n => n.type == 'out')) g.nodes.push(node('out'));
    const ids = new Set(g.nodes.map(n => n.id)); g.links = (g.links || []).filter(l => ids.has(l.f) && ids.has(l.t)); return g;
  }
  /* random drift of every continuous value; s = strength, rate = share changed */
  function jitter(g, h, s, rate) {
    g.nodes.forEach(n => { const d = N[n.type];
      d.params.forEach(p => { if (p.k != 'f' || p.id == 'seed' || !h.chance(rate)) return; const v = n.p[p.id]; n.p[p.id] = p.log ? Math.min(p.max, Math.max(p.min, v * Math.exp(h.gauss() * s * .5))) : Math.min(p.max, Math.max(p.min, v + h.gauss() * s * (p.max - p.min) * .14)); });
      d.ins.forEach((q, i) => { if (q.def == null || !h.chance(rate)) return; const k = 'in' + i; n.p[k] = Math.min(q.max, Math.max(q.min, n.p[k] + h.gauss() * s * (q.max - q.min) * .1)); });
      if (d.byId.seed && h.chance(rate * s * .4)) n.p.seed = Math.round(h.R(0, 50));
    }); return g;
  }
  return { N, CATS, LIB, node, compile, values, signature, connect, remove, wouldLoop, layout, make, TEMPLATES, template, sanitize, jitter, nodeH, nid };
})();
