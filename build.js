const fs=require('fs'),p=require('path');const S=f=>fs.readFileSync(p.join(__dirname,'src',f),'utf8');
const js=['glsl.js','glsl-gens2.js','glsl-gens3.js','glsl-gens4.js','glsl-gens5.js','glsl-gens6.js','glsl-gens7.js','glsl-gens8.js','glsl-gens9.js','glsl-gens10.js','glsl-gens11.js','glsl-gens12.js','schema.js','graph.js','color.js','engine.js','model.js','wallcmd.js','export.js','ui-core.js','ui-panels.js','ui-colors.js','ui-nodes.js','ui-extra.js','ui-main.js'].map(f=>'/* ==== '+f+' ==== */\n'+S(f)).join('\n');
if(js.includes('</script')) throw new Error('script end tag inside JS');
let html=S('index.html').replace('/*CSS*/',()=>S('style.css')).replace('/*JS*/',()=>'"use strict";\n'+js);
fs.mkdirSync(p.join(__dirname,'dist'),{recursive:true});fs.writeFileSync(p.join(__dirname,'dist','index.html'),html);
console.log('dist/index.html',(html.length/1024).toFixed(1)+' KB');
