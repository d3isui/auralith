module.exports = async (p) => {
  await p.evaluate(() => { App.setDoc(Model.fromRecipe('ribbonTwist', Model.rngFor(8))); const m = App.doc.monitors; m.enabled = true; m.mode = 'independent'; m.vary = true; m.list = [{ name: 'Portrait', w: 1080, h: 1920, x: 0, y: 0 }, { name: 'Main', w: 2560, h: 1440, x: 1080, y: 240 }, { name: 'Side', w: 1920, h: 1080, x: 3640, y: 420 }]; App.prefs.tabR = 'canvas'; App.showTabs(); App.commit(); App.rebuild(); App.touch(); });
  await p.waitForTimeout(6000);
};
