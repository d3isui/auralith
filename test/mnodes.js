module.exports = async (p) => {
  await p.evaluate(() => { try { localStorage.setItem('auralith.tip1', '1'); } catch (e) { } App.setDoc(Model.fromRecipe('crystalMandala', Model.rngFor(9))); });
  await p.waitForTimeout(4000); await p.click('#bNodes'); await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/mn1.png' });
  const n = await p.evaluate(() => ({ nodes: document.querySelectorAll('.gn').length, wires: document.querySelectorAll('.gwires path').length, z: App.nodes.vw().z }));
  console.log('mobile node editor', JSON.stringify(n));
  await p.click('#graph .ib[title="Close node editor"]'); await p.click('#bMenu'); await p.click('.pop .it:has-text("Commands")'); await p.waitForTimeout(400); await p.keyboard.type('lava'); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/mn2.png' }); await p.keyboard.press('Enter'); await p.waitForTimeout(3500);
  await p.click('#mtabs .tab:has-text("Snapshots")'); await p.waitForTimeout(500);
};
