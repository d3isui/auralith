const fs = require('fs');
module.exports = async (p) => {
  const log = (...a) => console.log(...a);
  await p.evaluate(() => { try { localStorage.setItem('auralith.tip1', '1'); } catch (e) { } });
  // snapshots: take, change, peek, restore
  await p.evaluate(() => App.setDoc(Model.fromRecipe('agate', Model.rngFor(5))));
  await p.waitForTimeout(3000);
  await p.click('#dockL .tab:has-text("Snapshots")'); await p.keyboard.press('s'); await p.waitForTimeout(600);
  const seed0 = await p.evaluate(() => App.doc.seed); await p.evaluate(() => App.surprise('neonGrid')); await p.waitForTimeout(3500);
  const eye = await p.locator('.shot .cmp').first().boundingBox(); await p.mouse.move(eye.x + 10, eye.y + 10); await p.mouse.down(); await p.waitForTimeout(2500);
  const peeking = await p.evaluate(() => !!App.peek); await p.screenshot({ path: '/tmp/x_peek.png' }); await p.mouse.up(); await p.waitForTimeout(500);
  await p.locator('.shot .card').first().click(); await p.waitForTimeout(1500);
  log('snapshot: peek', peeking, 'after release', await p.evaluate(() => !App.peek), 'restored', await p.evaluate(s => App.doc.seed == s, seed0), 'count', await p.evaluate(() => App.shots.length));
  // palette from image: synthesize an image file
  const png = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); ['#102040', '#e04020', '#f0d040', '#f8f0e0'].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * 16, 64, 16); }); return c.toDataURL('image/png').split(',')[1]; });
  fs.writeFileSync('/tmp/swatch.png', Buffer.from(png, 'base64'));
  await p.click('#dockR .tab:has-text("Colour")');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#p-palette .btn:has-text("From image")')]); await fc.setFiles('/tmp/swatch.png'); await p.waitForTimeout(1200);
  log('palette from image:', await p.evaluate(() => JSON.stringify(App.doc.palettes[App.palSel].stops.map(s => s.c))));
  // command palette
  await p.keyboard.press('Control+k'); await p.waitForTimeout(300); await p.keyboard.type('canvas 3440'); await p.waitForTimeout(300);
  const n = await p.locator('.cmdlist .it').count(); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  log('command palette: matches', n, '-> canvas', await p.evaluate(() => App.doc.canvas.w + 'x' + App.doc.canvas.h), 'total commands', await p.evaluate(() => App.commands().length));
  await p.keyboard.press('/'); await p.keyboard.type('theme dusk'); await p.keyboard.press('Enter'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/x_dusk.png' });
  await p.keyboard.press('/'); await p.keyboard.type('theme porcelain'); await p.keyboard.press('Enter'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/x_porcelain.png' });
  await p.keyboard.press('/'); await p.keyboard.type('theme obsidian'); await p.keyboard.press('Enter'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/x_obsidian.png' });
  await p.keyboard.press('/'); await p.keyboard.type('theme graphite'); await p.keyboard.press('Enter');
  // video
  const v = await p.evaluate(async () => { if (!Exporter.canVideo()) return { can: false }; const d = Model.fromRecipe('lavaLamp', Model.rngFor(2)); const t0 = performance.now(); const b = await Exporter.video(App.E, d, { w: 320, h: 180, fps: 24, secs: 2, speed: 2, pingpong: true }); const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return { can: true, size: b.size, ms: Math.round(performance.now() - t0), b64: btoa(s) }; });
  if (v.can) { fs.writeFileSync('/tmp/loop.webm', Buffer.from(v.b64, 'base64')); log('video bytes', v.size, 'ms', v.ms); } else log('video: encoder unavailable in this browser');
  // v1 project migration keeps Mirror look
  log('migration:', await p.evaluate(() => { const d = Model.fromRecipe('silkDunes', Model.rngFor(1)); d.v = 1; const n = Model.normalize(JSON.parse(JSON.stringify(d))); return n.v + ' palMode ' + n.layers.map(l => l.p.palMode).join(','); }));
  log('counts:', await p.evaluate(() => JSON.stringify({ styles: Object.keys(Model.RECIPES).length, materials: Object.keys(MATERIALS).length, palettes: PALETTES.length, nodes: Object.keys(Graph.N).length, templates: Object.keys(Graph.TEMPLATES).length, types: Object.keys(TYPES).length })));
};
