const { _electron } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const app = await _electron.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], executablePath: '/home/claude/auralith/desktop/release/linux-unpacked/auralith' });
  const w = await app.firstWindow(); const errs = [];
  w.on('pageerror', e => errs.push(e.message));
  await w.waitForTimeout(7000);
  console.log(JSON.stringify(await w.evaluate(() => ({ kind: Host.kind, layers: App.doc.layers.length, rendered: App.lastMs > 0, title: document.title }))), 'errors:', errs.length);
  await w.screenshot({ path: '/tmp/packed.png' });
  await app.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
