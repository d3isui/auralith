module.exports = async (p) => {
  const log = (...a) => console.log(...a);
  await p.evaluate(() => { App.setDoc(Model.fromRecipe('meshGradient', Model.rngFor(3))); });
  await p.click('#bNodes'); await p.waitForTimeout(500);
  await p.click('#graph .btn.pri'); await p.waitForTimeout(3500);
  await p.screenshot({ path: '/tmp/n1.png' });
  log('graph layer:', await p.evaluate(() => ({ type: App.layer().type, nodes: App.layer().graph.nodes.length, links: App.layer().graph.links.length, open: App.nodes.open, els: document.querySelectorAll('.gn').length, wires: document.querySelectorAll('.gwires path').length, stat: document.querySelector('#gstat').textContent })));
  // add a node through the menu, then wire it with the mouse: new node out -> Output Height
  await p.click('#graph .btn:has-text("Add node")'); await p.click('.pop .it:has-text("Voronoi")'); await p.waitForTimeout(800);
  const nid = await p.evaluate(() => App.nodes.sel);
  const so = await p.locator(`.gn[data-id="${nid}"] .sock.out[data-o="1"]`).boundingBox();
  const ti = await p.locator(`.gn.cat-out .sock.in[data-i="1"]`).boundingBox();
  await p.mouse.move(so.x + 6, so.y + 6); await p.mouse.down(); await p.mouse.move((so.x + ti.x) / 2, so.y + 30, { steps: 5 }); await p.mouse.move(ti.x + 6, ti.y + 6, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(2500);
  log('after wire:', await p.evaluate(id => { const g = App.layer().graph; return { linked: g.links.some(l => l.f == id && l.o == 1 && l.i == 1), links: g.links.length, stat: document.querySelector('#gstat').textContent }; }, nid));
  // loop prevention: Output has no outputs; try linking shaper out -> noise? instead check API
  log('loop refused:', await p.evaluate(() => { const g = App.layer().graph; const l = g.links[0]; return Graph.connect(Model.clone(g), l.t, 0, l.f, 0) === false || Graph.N[g.nodes.find(n => n.id == l.t).type].outs.length == 0; }));
  // lift a wire off an input and drop on empty space -> removed
  const before = await p.evaluate(() => App.layer().graph.links.length);
  const ti2 = await p.locator(`.gn.cat-out .sock.in[data-i="1"]`).boundingBox();
  await p.mouse.move(ti2.x + 6, ti2.y + 6); await p.mouse.down(); await p.mouse.move(ti2.x - 60, ti2.y + 140, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(1500);
  log('unlink by drag:', before, '->', await p.evaluate(() => App.layer().graph.links.length));
  // drag a node, scrub a node value, select change
  const hd = await p.locator(`.gn[data-id="${nid}"] header`).boundingBox(); const x0 = await p.evaluate(id => App.layer().graph.nodes.find(n => n.id == id).x, nid);
  await p.mouse.move(hd.x + 40, hd.y + 10); await p.mouse.down(); await p.mouse.move(hd.x + 100, hd.y + 50, { steps: 5 }); await p.mouse.up();
  const x1 = await p.evaluate(id => App.layer().graph.nodes.find(n => n.id == id).x, nid);
  const f = await p.locator(`.gn[data-id="${nid}"] .fld[aria-label="Scale"]`).boundingBox(); const s0 = await p.evaluate(id => App.layer().graph.nodes.find(n => n.id == id).p.scale, nid);
  await p.mouse.move(f.x + 30, f.y + 8); await p.mouse.down(); await p.mouse.move(f.x + 90, f.y + 8, { steps: 5 }); await p.mouse.up();
  log('node moved', x0, '->', x1, ' scale', s0, '->', await p.evaluate(id => +App.layer().graph.nodes.find(n => n.id == id).p.scale.toFixed(2), nid));
  // preview node, template, undo, delete
  await p.locator(`.gn[data-id="${nid}"] header .ib`).click(); await p.waitForTimeout(1500); log('solo:', await p.evaluate(() => !!App.layer().graph.solo));
  await p.click('#graph .btn:has-text("Templates")'); await p.click('.pop .it:has-text("Agate rings")'); await p.waitForTimeout(3000);
  await p.screenshot({ path: '/tmp/n2.png' });
  await p.evaluate(() => { App.undo(); }); await p.waitForTimeout(800); log('undo restores previous graph:', await p.evaluate(id => App.layer().graph.nodes.some(n => n.id == id), nid));
  await p.evaluate(() => App.redo()); await p.waitForTimeout(500);
  // surprise with graph recipes if present, mutate in lab
  const r = await p.evaluate(() => { const errs = []; for (let s = 0; s < 30; s++) { try { const d = Model.fromRecipe('meshGradient', Model.rngFor(s)); d.layers.push(Model.layer('graph', { relief: .5 }, { template: Object.keys(Graph.TEMPLATES)[s % 8], mat: 'Satin' })); const m = Model.mutate(d, { strength: 1.2, rate: 1, scope: { gen: 1, color: 1, mat: 1, xf: 1, light: 1, fx: 1, palette: 1, mod: 1 } }, Model.rngFor(s)); const b = Model.breed(d, m, d, Model.rngFor(s)); App.E.thumb(Model.normalize(JSON.parse(JSON.stringify(b))), 64, 36); const c = Graph.compile(b.layers[b.layers.length - 1].graph); if (c.err) errs.push(c.err); } catch (e) { errs.push(e.message); } } return errs; });
  log('graph mutate/breed errors:', JSON.stringify(r));
  await p.keyboard.press('Escape');
};
