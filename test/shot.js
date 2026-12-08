const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const [,, url, out, vw='1600', vh='1200', wait='done'] = process.argv;
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
  const p = await b.newPage({viewport:{width:+vw,height:+vh}});
  p.on('console', m=>{ if(m.type()=='error'||m.type()=='warning') console.log('['+m.type()+']', m.text().slice(0,1500)); });
  p.on('pageerror', e=>console.log('[pageerror]', e.message.slice(0,1500)));
  await p.goto(url);
  await p.waitForFunction('window.'+wait+'===true', null, {timeout: 600000});
  const log = await p.evaluate(()=>document.getElementById('log')?document.getElementById('log').textContent:'');
  if(log) console.log(log.slice(0,6000));
  await p.screenshot({path: out, fullPage:true});
  await b.close();
})();
