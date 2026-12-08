module.exports = async (p) => {
  await p.evaluate(() => { try { localStorage.setItem('auralith.tip1', '1'); } catch (e) { } App.prefs.ui = 'porcelain'; App.applyTheme(); App.setDoc(Model.fromRecipe('agate', Model.rngFor(12))); });
  await p.waitForTimeout(3500); await p.click('#bNodes'); await p.waitForTimeout(1500);
  const nid = await p.evaluate(() => App.layer().graph.nodes[0].id);
  const hd = await p.locator(`.gn[data-id="${nid}"] header`).boundingBox(); const x0 = await p.evaluate(id => App.layer().graph.nodes.find(n => n.id == id).x, nid);
  await p.mouse.move(hd.x + 40, hd.y + 10); await p.mouse.down(); await p.mouse.move(hd.x + 10, hd.y - 20, { steps: 5 }); await p.mouse.up();
  console.log('node drag', x0, '->', await p.evaluate(id => App.layer().graph.nodes.find(n => n.id == id).x, nid));
  await p.locator('.gview').click({ position: { x: 20, y: 20 } }); await p.waitForTimeout(300);
  await p.click('#bExport'); await p.click('.pslot:has-text("Looping video")'); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/dn_video.png' }); await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
};
