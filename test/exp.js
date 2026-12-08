const fs=require('fs');
module.exports = async (p) => {
  const res = await p.evaluate(async () => {
    const out = {};
    const dec = async blob => { const bm = await createImageBitmap(blob); const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const g = c.getContext('2d'); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
    const diff = (a, b) => { let mx = 0, n = 0; for (let i = 0; i < a.data.length; i++) { const d = Math.abs(a.data[i] - b.data[i]); if (d > mx) mx = d; if (d > 2) n++; } return [mx, n]; };
    const b64 = async blob => { const a = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); };
    for (const id of ['glassOrbs', 'bokeh', 'paperCut']) {
      const doc = Model.fromRecipe(id, Model.rngFor(5)); doc.fx.ca = .3; doc.fx.sharpen = .4; doc.fx.bloom = .5; doc.fx.diff = .2;
      const W = 1500, H = 840;
      const t0 = performance.now();
      const A = await Exporter.image(App.E, doc, { fullW: W, fullH: H, ss: 1 }, { format: 'png', embed: true });
      const t1 = performance.now();
      const B = await Exporter.image(App.E, doc, { fullW: W, fullH: H, ss: 1, maxTile: 300 }, { format: 'png' });
      const ia = await dec(A), ib = await dec(B);
      out[id] = { size: [ia.width, ia.height], bytes: A.size, ms: Math.round(t1 - t0), tileDiff: diff(ia, ib) };
      if (id == 'glassOrbs') { out.png = await b64(B);
        const back = await Exporter.readProject(new File([A], 'x.png')); out.embedOk = back.layers.length == doc.layers.length && back.seed == doc.seed;
        const S2 = await Exporter.image(App.E, doc, { fullW: W, fullH: H, ss: 2, maxTile: 500 }, { format: 'png' }); out.ss2 = (await dec(S2)).width;
        const J = await Exporter.image(App.E, doc, { fullW: W, fullH: H, ss: 1 }, { format: 'jpg', quality: .9 }); out.jpg = [J.type, J.size];
        const crop = await Exporter.image(App.E, doc, { fullW: W, fullH: H, rx: 700, ry: 100, rw: 500, rh: 400, ss: 1, maxTile: 256 }, { format: 'png' }); const ic = await dec(crop);
        let mx = 0; for (let y = 0; y < 400; y++) for (let x = 0; x < 500; x++) for (let c = 0; c < 3; c++) { const d = Math.abs(ic.data[(y * 500 + x) * 4 + c] - ia.data[((y + 100) * W + x + 700) * 4 + c]); if (d > mx) mx = d; } out.cropDiff = mx;
      }
    }
    // big export timing: 4K
    const doc = Model.fromRecipe('liquidMarble', Model.rngFor(21)); const t0 = performance.now(); const big = await Exporter.image(App.E, doc, { fullW: 3840, fullH: 2160, ss: 1 }, { format: 'png' }); out.uhd = { bytes: big.size, ms: Math.round(performance.now() - t0) };
    // export tasks
    App.doc.monitors.enabled = true; App.doc.monitors.mode = 'independent'; App.doc.monitors.vary = true; App.doc.monitors.list = [{ name: 'A', w: 640, h: 360, x: 0, y: 0 }, { name: 'B', w: 360, h: 640, x: 640, y: 0 }];
    const T = App.exportTasks('span'); const comp = await Exporter.composite(App.E, App.doc, T[0].W, T[0].H, T[0].parts, { format: 'png' }); out.comp = [T[0].W, T[0].H, comp.size, T[0].name]; out.compPng = await b64(comp);
    out.each = App.exportTasks('each').map(t => t.name);
    return out;
  });
  fs.writeFileSync('/tmp/exp_glass.png', Buffer.from(res.png, 'base64')); fs.writeFileSync('/tmp/exp_comp.png', Buffer.from(res.compPng, 'base64')); delete res.png; delete res.compPng;
  console.log(JSON.stringify(res, null, 1));
};
