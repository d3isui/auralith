const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p = await b.newPage();
  const r = await p.evaluate(()=>{const c=document.createElement('canvas');const gl=c.getContext('webgl2');if(!gl)return 'no webgl2';return [gl.getParameter(gl.VERSION),gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS),!!gl.getExtension('EXT_color_buffer_float'), typeof CompressionStream].join(' | ')});
  console.log(r); await b.close();
})();
