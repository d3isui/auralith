const fs=require('fs');
module.exports=async p=>{
  const ids=process.env.IDS.split(',');
  const r=await p.evaluate(async ids=>{const out={};for(const id of ids){const d=Model.fromRecipe(id.split(':')[0],Model.rngFor(+(id.split(':')[1]||9)));d.canvas.w=3840;d.canvas.h=2160;const ctx=App.E.prepareCtx(d,3840,2160,512,0,0);const px=App.E.pixels(d,{fullW:3840,fullH:2160,x:+(id.split(':')[2]||1500),y:+(id.split(':')[3]||900),w:400,h:300,ss:2,ctx,slot:'aa'});const c=document.createElement('canvas');c.width=400;c.height=300;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer.slice(0)),400,300),0,0);out[id]=c.toDataURL('image/png').split(',')[1];}return out;},ids);
  let i=0;for(const id of ids)fs.writeFileSync('/tmp/z_'+String(i++).padStart(2,'0')+'.png',Buffer.from(r[id],'base64'));
};
