/* Auralith — colour science: sRGB / OKLab / OKLCH, palettes, harmonies. */
const Color = (() => {
  const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const hex2rgb = h => { h = (h || '#000').replace('#', ''); if (h.length == 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16) || 0; return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const rgb2hex = c => '#' + c.map(v => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0')).join('');
  const s2l = v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
  const l2s = v => v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055;
  const lin2oklab = ([r, g, b]) => {
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  };
  const oklab2lin = ([L, a, b]) => {
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
  };
  const rgb2oklab = c => lin2oklab(c.map(s2l));
  const oklab2rgb = c => oklab2lin(c).map(v => l2s(Math.max(v, 0)));
  const inGamut = c => c.every(v => v >= -1e-4 && v <= 1.0001);
  const oklch2rgb = (L, C, h) => {
    const hr = h * Math.PI / 180; let lo = 0, hi = C, lin = oklab2lin([L, C * Math.cos(hr), C * Math.sin(hr)]);
    if (!inGamut(lin)) { for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; lin = oklab2lin([L, mid * Math.cos(hr), mid * Math.sin(hr)]); if (inGamut(lin)) lo = mid; else hi = mid; } lin = oklab2lin([L, lo * Math.cos(hr), lo * Math.sin(hr)]); }
    return lin.map(v => l2s(clamp01(v)));
  };
  const rgb2oklch = c => { const [L, a, b] = rgb2oklab(c); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360]; };
  const oklchHex = (L, C, h) => rgb2hex(oklch2rgb(L, C, h));
  const rgb2hsv = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { if (mx == r) h = ((g - b) / d) % 6; else if (mx == g) h = (b - r) / d + 2; else h = (r - g) / d + 4; } return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]; };
  const hsv2rgb = ([h, s, v]) => { const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(Math.min(k, 4 - k, 1), 0); }; return [f(5), f(3), f(1)]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpHue = (a, b, t) => { let d = ((b - a + 540) % 360) - 180; return (a + d * t + 360) % 360; };
  function mixHex(a, b, t, space) {
    const ca = hex2rgb(a), cb = hex2rgb(b);
    if (space == 'rgb') return ca.map((v, i) => lerp(v, cb[i], t));
    if (space == 'linear') return ca.map((v, i) => l2s(lerp(s2l(v), s2l(cb[i]), t)));
    if (space == 'hsv') { const x = rgb2hsv(ca), y = rgb2hsv(cb); return hsv2rgb([lerpHue(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)]); }
    if (space == 'oklch') { const x = rgb2oklch(ca), y = rgb2oklch(cb); const hx = x[1] < .01 ? y[2] : x[2], hy = y[1] < .01 ? x[2] : y[2]; return oklch2rgb(lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerpHue(hx, hy, t)); }
    const x = rgb2oklab(ca), y = rgb2oklab(cb); return oklab2rgb(x.map((v, i) => lerp(v, y[i], t))).map(clamp01);
  }
  /* palette = {name, stops:[{p,c}], interp:'oklab'|'oklch'|'rgb'|'linear'|'hsv', ease:'linear'|'smooth'|'step'} */
  function sample(pal, t) {
    const st = pal.stops; if (!st.length) return [0, 0, 0]; if (st.length == 1) return hex2rgb(st[0].c);
    if (t <= st[0].p) return hex2rgb(st[0].c); if (t >= st[st.length - 1].p) return hex2rgb(st[st.length - 1].c);
    let i = 0; while (i < st.length - 2 && t > st[i + 1].p) i++;
    let u = (t - st[i].p) / Math.max(st[i + 1].p - st[i].p, 1e-6);
    if (pal.ease == 'smooth') u = u * u * (3 - 2 * u); else if (pal.ease == 'step') u = 0;
    return mixHex(st[i].c, st[i + 1].c, u, pal.interp || 'oklab');
  }
  function lut(pal, n = 256) { const out = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const c = sample(pal, i / (n - 1)); out[i * 4] = Math.round(clamp01(c[0]) * 255); out[i * 4 + 1] = Math.round(clamp01(c[1]) * 255); out[i * 4 + 2] = Math.round(clamp01(c[2]) * 255); out[i * 4 + 3] = 255; } return out; }
  const cssGradient = pal => { const parts = []; for (let i = 0; i <= 16; i++) parts.push(rgb2hex(sample(pal, i / 16)) + ' ' + (i / 16 * 100).toFixed(1) + '%'); return 'linear-gradient(90deg,' + parts.join(',') + ')'; };
  const fromHexList = (name, list, o = {}) => { const a = list.split(','); return { name, interp: 'oklab', ease: 'linear', stops: a.map((c, i) => ({ p: a.length == 1 ? 0 : i / (a.length - 1), c: '#' + c })), ...o }; };
  /* Harmony generator: builds an ordered ramp through the hues of a harmony in OKLCH. */
  function harmony(o) {
    const { hue = 220, type = 'Analogous', stops = 5, chroma = .16, lMin = .12, lMax = .92, shape = 'ramp', hueDrift = 12 } = o;
    const offs = HARMONIES[type] || [0]; const st = [];
    for (let i = 0; i < stops; i++) {
      const t = stops == 1 ? .5 : i / (stops - 1);
      let L = shape == 'arc' ? lerp(lMin, lMax, Math.sin(t * Math.PI)) : shape == 'valley' ? lerp(lMax, lMin, Math.sin(t * Math.PI)) : shape == 'reverse' ? lerp(lMax, lMin, t) : shape == 'flat' ? (lMin + lMax) / 2 + (i % 2 ? .06 : -.06) : lerp(lMin, lMax, t);
      const k = offs.length == 1 ? 0 : Math.min(offs.length - 1, Math.floor(t * offs.length * .9999));
      const h = (hue + offs[k] + (t - .5) * hueDrift * (offs.length == 1 ? 2.5 : 1) + 360) % 360;
      const cs = chroma * (shape == 'flat' ? 1 : (.35 + .65 * Math.sin(Math.PI * Math.min(Math.max((L - .02) / .96, 0), 1)) ** .8));
      st.push({ p: t, c: oklchHex(L, cs, h) });
    }
    return { name: type + ' ' + Math.round(hue) + '°', interp: 'oklab', ease: 'linear', stops: st, gen: { hue, type, stops, chroma, lMin, lMax, shape, hueDrift } };
  }
  return { hex2rgb, rgb2hex, rgb2oklab, oklab2rgb, oklch2rgb, rgb2oklch, oklchHex, rgb2hsv, hsv2rgb, sample, lut, cssGradient, fromHexList, harmony, mixHex, clamp01 };
})();
