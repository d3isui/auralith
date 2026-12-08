const fs = require('fs');
module.exports = async (p) => {
  const tag = process.env.AATAG || 'x';
  const res = await p.evaluate(async () => {
    const b64 = px => { const c = document.createElement('canvas'); c.width = 420; c.height = 300; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer.slice(0)), 420, 300), 0, 0); return c.toDataURL('image/png').split(',')[1]; };
    const out = {};
    const mk = {
      lowpoly: () => { const d = Model.blank(); d.palettes = [PAL('Ember')]; d.layers = [Model.layer('lowpoly', { scale: 1.6, lpEdge: .8, lpEdgeW: .5, relief: .9, lpRand: .3 }, { mat: 'Ceramic glaze', seed: 5 })]; d.fx.grain = 0; return d; },
      facets: () => { const d = Model.blank(); d.palettes = [PAL('Vaporwave')]; d.layers = [Model.layer('cells', { cMode: 3, scale: 1.2, cEdge: 0, relief: .8 }, { mat: 'Glossy plastic', seed: 3 })]; d.fx.grain = 0; return d; },
      cubes: () => { const d = Model.blank(); d.palettes = [PAL('Retro Print')]; d.layers = [Model.layer('tiles', { tPattern: 7, scale: 1.2, tGap: 0, relief: .7, lit: 1 }, { mat: 'Glossy plastic', seed: 3 })]; d.fx.grain = 0; return d; },
      contour: () => { const d = Model.blank(); d.palettes = [PAL('Electric Lime')]; d.layers = [Model.layer('contour', { ctFill: 1, ctLines: 10, scale: 1.4, ctInk: 0, ctShade: 0 }, { seed: 8 })]; d.fx.grain = 0; return d; }
    };
    for (const k in mk) for (const ss of [1, 2]) { const d = mk[k](); const ctx = App.E.prepareCtx(d, 3840, 2160, 512, 0, 0); out[k + ss] = b64(App.E.pixels(d, { fullW: 3840, fullH: 2160, x: 1700, y: 900, w: 420, h: 300, ss, ctx, slot: 'aa' })); }
    return out;
  });
  for (const k in res) fs.writeFileSync(`/tmp/aa_${tag}_${k}.png`, Buffer.from(res[k], 'base64'));
};
