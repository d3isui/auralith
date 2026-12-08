module.exports = async (p) => {
  const shot = async n => { await p.waitForTimeout(900); await p.screenshot({path:'/tmp/m_'+n+'.png'}); };
  await shot('layer');
  await p.click('#mtabs .tab:has-text("Layers")'); await shot('layers');
  await p.click('#mtabs .tab:has-text("Colour")'); await shot('palette');
  await p.click('#mtabs .tab:has-text("Light")'); await shot('light');
  await p.click('#mtabs .tab:has-text("Mods")'); await shot('mod');
  await p.click('#bSurprise'); await p.waitForTimeout(5000);
  await p.click('#mtabs .tab:has-text("Effects")'); await shot('fx');
  await p.click('#bExport'); await shot('export'); await p.keyboard.press('Escape');
  await p.click('#bMenu'); await shot('menu');
};
