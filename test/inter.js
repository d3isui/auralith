const fs=require('fs');
module.exports = async (p) => {
  const log = (...a) => console.log(...a);
  // 1. every generator + every material compiles and renders
  const r1 = await p.evaluate(async () => {
    const errs = [];
    for (const t of Object.keys(TYPES)) { try { const d = Model.blank(); d.layers = [Model.layer(t, {}, { mat: 'Ceramic glaze' })]; d.layers[0].p.cavity = .5; d.layers[0].p.shOp = .4; d.layers[0].p.micro = 2; d.layers[0].p.microAmt = .5; d.layers[0].mod = { scale: [.3, 0, .2, 0], opacity: [0, .5, 0, 0] }; App.E.thumb(d, 96, 54); const err = App.E.gl.getError(); if (err) errs.push(t + ' glerr ' + err); } catch (e) { errs.push(t + ': ' + e.message.slice(0, 300)); } }
    for (const m of Object.keys(MATERIALS)) { try { const d = Model.blank(); d.layers = [Model.layer('gradient'), Model.layer('blobs', {}, { mat: m })]; App.E.thumb(d, 96, 54); } catch (e) { errs.push(m + ': ' + e.message.slice(0, 200)); } }
    for (let s = 0; s < 60; s++) { try { const d = Model.surprise(App.doc, Model.rngFor(1000 + s)); Model.normalize(d); const m = Model.mutate(d, { strength: 1, rate: 1, scope: { gen: 1, color: 1, mat: 1, xf: 1, light: 1, fx: 1, palette: 1, mod: 1 } }, Model.rngFor(s)); const b = Model.breed(d, m, d, Model.rngFor(s + 5)); App.E.thumb(b, 64, 36); } catch (e) { errs.push('surprise ' + s + ': ' + e.message.slice(0, 200) + (e.stack || '').split('\n')[1]); } }
    return errs;
  });
  log('compile/material/surprise errors:', JSON.stringify(r1));
  // 2. locks survive surprise + mutate
  const r2 = await p.evaluate(() => {
    App.setDoc(Model.fromRecipe('geoTiles', Model.rngFor(3)));
    const L = App.doc.layers[0]; App.doc.locks['P:' + L.id + ':tGap'] = 1; L.p.tGap = .333; App.doc.locks['S:palettes'] = 1; App.doc.locks['F:grain'] = 1; App.doc.fx.grain = .777; App.doc.locks['S:layers'] = 1;
    const pal = JSON.stringify(App.doc.palettes); const id = L.id; App.commit();
    let ok = true; for (let i = 0; i < 12; i++) { App.surprise(); const l = App.doc.layers.find(x => x.id == id); if (!l || l.p.tGap != .333 || JSON.stringify(App.doc.palettes) != pal || App.doc.fx.grain != .777 || App.doc.layers.length != 1 || l.type != 'tiles') ok = false; }
    const m = Model.mutate(App.doc, { strength: 1.5, rate: 1, scope: { gen: 1, color: 1, mat: 1, xf: 1, light: 1, fx: 1, palette: 1, mod: 1 } }, Model.rngFor(9));
    const ok2 = m.layers[0].p.tGap == .333 && JSON.stringify(m.palettes) == pal && m.fx.grain == .777 && m.layers[0].p.scale != App.doc.layers[0].p.scale;
    delete App.doc.locks['S:layers']; App.doc.locks['L:' + id] = 1; App.commit(); App.surprise(); const kept = App.doc.layers.some(x => x.id == id && x.type == 'tiles');
    const h0 = App.hi; App.undo(); const u = App.hi == h0 - 1; App.redo();
    App.doc.locks = {}; App.commit();
    return { lockSurprise: ok, lockMutate: ok2, lockedLayerKept: kept, undo: u, layers: App.doc.layers.length };
  });
  log('locks:', JSON.stringify(r2));
  // 3. real pointer interaction: scrub a field, type a value, toggle lock, modulation
  await p.evaluate(() => { App.setDoc(Model.fromRecipe('silkDunes', Model.rngFor(4))); App.sel = App.doc.layers[1].id; App.prefs.tabR = 'layer'; App.showTabs(); App.rebuild(); });
  await p.waitForTimeout(1500);
  const fld = p.locator('#p-layer .fld[aria-label="Amplitude"]'); const bb = await fld.boundingBox();
  const v0 = await p.evaluate(() => App.layer().p.rAmp);
  await p.mouse.move(bb.x + 40, bb.y + 10); await p.mouse.down(); await p.mouse.move(bb.x + 120, bb.y + 12, { steps: 6 }); await p.mouse.up();
  const v1 = await p.evaluate(() => App.layer().p.rAmp);
  await fld.click(); await p.keyboard.type('1.25'); await p.keyboard.press('Enter');
  const v2 = await p.evaluate(() => App.layer().p.rAmp);
  await p.locator('#p-layer .row:has(.fld[aria-label="Amplitude"]) .lk').click();
  await p.locator('#p-layer .row:has(.fld[aria-label="Amplitude"]) .md').click();
  const mf = p.locator('#p-layer .modbox .fld').first(); const mb = await mf.boundingBox();
  await p.mouse.move(mb.x + mb.width / 2, mb.y + 8); await p.mouse.down(); await p.mouse.move(mb.x + mb.width / 2 + 20, mb.y + 8, { steps: 4 }); await p.mouse.up();
  const r3 = await p.evaluate(() => ({ locked: !!App.doc.locks['P:' + App.layer().id + ':rAmp'], mod: App.layer().mod.rAmp, hist: App.hist.length }));
  log('field scrub', v0.toFixed(3), '->', v1.toFixed(3), 'typed ->', v2, JSON.stringify(r3));
  // 4. layers: add via menu, material preset, type switch, delete
  await p.click('#dockL .tab:has-text("Layers")'); await p.click('#p-layers .btn:has-text("Add layer")'); await p.click('.pop .it:has-text("Metaballs")'); await p.waitForTimeout(2500);
  await p.selectOption('#lyMat', 'Clear glass'); await p.waitForTimeout(1500);
  await p.selectOption('#lyType', 'cells'); await p.waitForTimeout(2500);
  const r4 = await p.evaluate(() => ({ n: App.doc.layers.length, type: App.layer().type, mat: App.layer().mat, trans: App.layer().p.trans, hasOld: 'bCount' in App.layer().p }));
  log('layers:', JSON.stringify(r4));
  await p.screenshot({ path: '/tmp/i_layer.png' });
  // 5. evolution lab: pick two, cross, apply
  await p.click('#bLab'); await p.waitForTimeout(6000);
  const vt = p.locator('.lab-grid .vt:not(.parent)'); await vt.nth(1).click(); await vt.nth(6).click(); await p.click('.lab-side .btn.pri'); await p.waitForTimeout(6000);
  await vt.nth(2).click(); await p.click('.lab-side .btn:has-text("Use pick")'); await p.waitForTimeout(1500);
  log('lab applied, modal closed:', await p.evaluate(() => !modal.cur && App.doc.layers.length));
  // 6. save project -> download -> reopen
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bSave')]); const path = '/tmp/proj.auralith.json'; await dl.saveAs(path);
  const seed = await p.evaluate(() => App.doc.seed); await p.evaluate(() => App.surprise()); await p.setInputFiles('#fileIn', path); await p.waitForTimeout(1500);
  log('project roundtrip:', dl.suggestedFilename(), fs.statSync(path).size, 'bytes, seed restored:', await p.evaluate(s => App.doc.seed == s, seed));
  // 7. export through the dialog (real download)
  await p.evaluate(() => { App.setRes(1280, 720, 'HD'); });
  await p.click('#bExport'); const [dl2] = await Promise.all([p.waitForEvent('download', { timeout: 120000 }), p.click('#scrim .btn.pri')]); await dl2.saveAs('/tmp/exported.png');
  log('export:', dl2.suggestedFilename(), fs.statSync('/tmp/exported.png').size);
  // 8. shortcuts + zoom + play
  await p.keyboard.press('Escape'); await p.locator('#view').hover(); await p.mouse.wheel(0, -400); await p.waitForTimeout(600);
  await p.keyboard.press('f'); await p.keyboard.press('p'); await p.waitForTimeout(1200); await p.keyboard.press('p');
  log('time advanced:', await p.evaluate(() => App.doc.canvas.time > 0), 'fit:', await p.evaluate(() => App.view.fit));
  await p.click('#bMenu'); await p.click('.pop .it:has-text("Interface")'); await p.click('.chip:has-text("Paper")'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/i_paper.png' });
  await p.click('.chip:has-text("Graphite")'); await p.keyboard.press('Escape');
  await p.keyboard.press(' '); await p.waitForTimeout(4000);
};
