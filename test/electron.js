const { _electron } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const app = await _electron.launch({ cwd: '/home/claude/auralith/desktop', args: ['.', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], executablePath: '/home/claude/auralith/desktop/node_modules/electron/dist/electron' });
  const w = await app.firstWindow();
  w.on('pageerror', e => console.log('[pageerror]', e.message));
  w.on('console', m => { if (m.type() == 'error' && !/fonts|ERR_|Failed to load/.test(m.text())) console.log('[console]', m.text().slice(0, 300)); });
  await w.waitForTimeout(6000);
  const info = await w.evaluate(async () => ({ kind: Host.kind, platform: Host.platform, canWallpaper: Host.canWallpaper, displays: await Host.displays(), layers: App.doc.layers.length, ms: App.lastMs, hasBtn: !!document.querySelector('#p-canvas') }));
  console.log(JSON.stringify(info));
  const wp = await w.evaluate(async () => { try { const blob = await Exporter.image(App.E, App.doc, { fullW: 320, fullH: 180, ss: 1 }, { format: 'png' }); return 'set: ' + await Host.setWallpaper(blob, false); } catch (e) { return 'expected failure path: ' + e.message; } });
  console.log(wp);
  const menu = await app.evaluate(({ Menu }) => Menu.getApplicationMenu().items.map(i => i.label + ':' + i.submenu.items.length).join(', '));
  console.log('menu:', menu);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'surprise'));
  await w.waitForTimeout(5000);
  await w.screenshot({ path: '/tmp/electron.png' });
  console.log('files in Pictures/Auralith:', require('fs').existsSync(require('os').homedir() + '/Pictures/Auralith') ? require('fs').readdirSync(require('os').homedir() + '/Pictures/Auralith').length : 'none');
  await app.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
