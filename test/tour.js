module.exports = async (p) => {
  const shot = async n => { await p.waitForTimeout(700); await p.screenshot({path:'/tmp/t_'+n+'.png'}); };
  const tab = async (dock, name) => { await p.click(`${dock} .tab:has-text("${name}")`); };
  await tab('#dockR','Colour'); await shot('palette');
  await tab('#dockR','Light'); await shot('light');
  await tab('#dockR','Modulate'); await shot('mod');
  await tab('#dockR','Effects'); await shot('fx');
  await tab('#dockR','Canvas'); await p.click('#p-canvas .sec:has(h3:text-is("Multi-monitor")) header'); await p.click('#p-canvas [aria-label="Compose for several monitors"]'); await shot('canvas');
  await tab('#dockL','Styles'); await p.waitForTimeout(25000); await shot('styles');
  await p.click('#bLab'); await p.waitForTimeout(9000); await shot('lab');
  await p.keyboard.press('Escape');
  await p.click('#bExport'); await shot('export');
  await p.keyboard.press('Escape');
};
