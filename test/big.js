/* IDS=style:seed,… W=1600: whole frames at a readable size */
const fs=require('fs');
module.exports=async p=>{const ids=process.env.IDS.split(','),W=+(process.env.W||1600),H=Math.round(W*9/16);
  const r=await p.evaluate(async ([ids,W,H])=>{const out=[];for(const id of ids){const d=Model.fromRecipe(id.split(':')[0],Model.rngFor(+(id.split(':')[1]||9)));const b=await Exporter.image(App.E,d,{fullW:W,fullH:H,ss:2},{format:'png'});const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));out.push(btoa(s));}return out;},[ids,W,H]);
  r.forEach((b,i)=>fs.writeFileSync('/tmp/g_'+String(i).padStart(2,'0')+'.png',Buffer.from(b,'base64')));};
