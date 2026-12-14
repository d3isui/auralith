const fs = require('fs');
module.exports = async (p) => {
  await p.evaluate(() => { try { localStorage.setItem('auralith.tip1', '1'); } catch (e) { } });
  const res = await p.evaluate(async () => {
    const sets = { three: ['#0f3d3e', '#e2725b', '#f3d9b1'], one: ['#3a5bd9'], five: ['#1b1b3a', '#693668', '#a74482', '#f84aa7', '#ff3562'] };
    const errs = [], miss = [], out = {};
    for (const [k, list] of Object.entries(sets)) for (const shades of [0, 1]) for (const id of Object.keys(Model.RECIPES)) {
      try { const d = Model.fromRecipe(id, Model.rngFor(id.length * 7 + list.length)); Model.applyColors(d, { list, on: 1, shades }, Model.rngFor(3));
        d.palettes.forEach(pal => { const cs = pal.stops.map(s => s.c.toLowerCase()); list.forEach(c => { if (!cs.includes(c)) miss.push(id + '/' + k); }); if (!shades && list.length > 1 && cs.some(c => !list.includes(c))) miss.push(id + '/extra'); });
        if (k == 'three' && shades == 1) { const px = App.E.thumb(d, 240, 135); const c = document.createElement('canvas'); c.width = 240; c.height = 135; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer.slice(0)), 240, 135), 0, 0); out[id] = c.toDataURL('image/jpeg', .85).split(',')[1]; }
      } catch (e) { errs.push(id + ': ' + e.message); } }
    return { errs, miss: [...new Set(miss)].slice(0, 20), out };
  });
  console.log('errors', JSON.stringify(res.errs), 'missing/extra', JSON.stringify(res.miss));
  const ids = Object.keys(res.out); ids.forEach((id, i) => fs.writeFileSync(`/tmp/mc_${String(i).padStart(2, '0')}.jpg`, Buffer.from(res.out[id], 'base64')));
  // UI: add colours, lock in, surprise
  await p.click('#dockR .tab:has-text("Colour")'); await p.waitForTimeout(400);
  for (let i = 0; i < 3; i++) await p.click('#myAdd');
  const hexes = ['#0f3d3e', '#e2725b', '#f3d9b1'];
  for (let i = 0; i < 3; i++) { const t = p.locator('.row.mycol input.txt').nth(i); await t.fill(hexes[i]); await t.press('Enter'); await p.waitForTimeout(150); }
  await p.click('#myLock'); await p.waitForTimeout(300);
  await p.click('#bSurprise'); await p.waitForTimeout(4000);
  const st = await p.evaluate(() => ({ on: App.colorsOn(), list: App.prefs.colors.list, chip: !document.querySelector('#bColors').hidden, dots: document.querySelectorAll('#bColors i').length, pal: App.doc.palettes.map(q => q.stops.map(s => s.c).join(' ')) }));
  console.log('ui', JSON.stringify(st));
  await p.screenshot({ path: '/tmp/mc_ui.png' });
  await p.click('#bLab'); await p.waitForTimeout(9000); await p.screenshot({ path: '/tmp/mc_lab.png' });
  console.log('lab palettes contain colours:', await p.evaluate(() => App.lab.vars.every(v => v.palettes.every(q => ['#0f3d3e', '#e2725b', '#f3d9b1'].every(c => q.stops.some(s => s.c.toLowerCase() == c))))));
};
