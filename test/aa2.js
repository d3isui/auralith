const fs = require('fs');
module.exports = async (p) => {
  const res = await p.evaluate(async () => {
    const b64 = (px, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer.slice(0)), w, h), 0, 0); return c.toDataURL('image/png').split(',')[1]; };
    const dec = async blob => { const bm = await createImageBitmap(blob); const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const g = c.getContext('2d'); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
    const out = {};
    const d = Model.fromRecipe('lowPoly', Model.rngFor(31)); d.layers[0].p.lpEdge = 0; d.fx.grain = 0; d.palettes = [PAL('Sunset Boulevard')];
    for (const ss of [1, 2, 3]) { const ctx = App.E.prepareCtx(d, 3440, 1440, 512, 0, 0); out['lp' + ss] = b64(App.E.pixels(d, { fullW: 3440, fullH: 1440, x: 1500, y: 600, w: 300, h: 200, ss, ctx, slot: 'aa' }), 300, 200); }
    const n = Model.fromRecipe('neonStrings', Model.rngFor(3)); n.fx.grain = 0;
    for (const ss of [1, 2]) { const ctx = App.E.prepareCtx(n, 3440, 1440, 512, 0, 0); out['neon' + ss] = b64(App.E.pixels(n, { fullW: 3440, fullH: 1440, x: 1500, y: 600, w: 300, h: 200, ss, ctx, slot: 'aa' }), 300, 200); }
    // tiles must still agree with a single pass at 2x
    const A = await dec(await Exporter.image(App.E, d, { fullW: 1200, fullH: 700, ss: 2 }, { format: 'png' })), B = await dec(await Exporter.image(App.E, d, { fullW: 1200, fullH: 700, ss: 2, maxTile: 256 }, { format: 'png' }));
    let mx = 0, cnt = 0; for (let i = 0; i < A.data.length; i++) { const dd = Math.abs(A.data[i] - B.data[i]); if (dd > mx) mx = dd; if (dd > 2) cnt++; }
    out.tile = [mx, cnt];
    // migration + wallpaper supersampling
    const old = Model.fromRecipe('silkDunes', Model.rngFor(1)); old.v = 2; old.out.ss = 1; const mig = Model.normalize(JSON.parse(JSON.stringify(old)));
    const next = Model.surprise(mig, Model.rngFor(2));
    App.setDoc(old); App.doc.out.ss = 1; let seen = null; const rt = App.runTasks; App.runTasks = async (tasks) => { seen = tasks.map(t => t.job ? t.job.ss : t.parts.map(q => q.job.ss)); return null; }; await App.setWallpaper(); App.runTasks = rt;
    out.info = { migratedSS: mig.out.ss, v: mig.v, inherited: next.out.ss, wallpaperSS: seen };
    return out;
  });
  console.log(JSON.stringify({ tile: res.tile, ...res.info }));
  for (const k of ['lp1', 'lp2', 'lp3', 'neon1', 'neon2']) fs.writeFileSync('/tmp/aa2_' + k + '.png', Buffer.from(res[k], 'base64'));
};
