const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const [,, out='/tmp/app.png', vw='1500', vh='900', script=''] = process.argv;
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
  const mobile = +vw < 600;
  const ctx = await b.newContext({viewport:{width:+vw,height:+vh}, deviceScaleFactor: mobile?2:1, hasTouch: mobile, isMobile: mobile, acceptDownloads:true});
  const p = await ctx.newPage();
  p.on('console', m=>{ const t=m.text(); if((m.type()=='error'||m.type()=='warning') && !/GPU stall|fonts.g|ERR_|Failed to load resource/.test(t)) console.log('['+m.type()+']', t.slice(0,1200)); });
  p.on('pageerror', e=>console.log('[pageerror]', e.message.slice(0,1500), (e.stack||'').split('\n').slice(0,4).join(' | ')));
  await p.goto('file:///home/claude/auralith/dist/index.html');
  await p.waitForTimeout(4000);
  if(script){ const fn = require(require('path').resolve(script)); await fn(p, ctx); }
  await p.screenshot({path: out});
  await b.close();
})();
