const fs=require('fs');
module.exports=async p=>{
  const r=await p.evaluate(()=>{const S={dither:'dField',polygon:'gyMode',veins:'vnMode',carpet:'rgStyle',transit:null,cans:'cnMode',windows:'wdMode',textile:'txWeave',wood:'woMode',mesh:'meMode',stitch:'smMode',arcade:'acMode',circuit:null,neural:'nuMode',bolt:'boMode',elements:'elMode',sport:'spBall',gems:'gmMode',potions:null,keys:'kyMode',farm:'faMode',sketch:'skMode',concrete:'ccMode',molten:'moMode',ink:'ikMode',relief:'reMode',scales:'scMode',crystal:'crMode',rope:'rpMode',paint:'paMode',label:'laMode',puffy:'puMode',cavern:null,disco:'diMode',groovy:'gvMode',funk:'fkMode',blacklight:'blMode',acid:'acMode',chrome:'crmMode',mica:'miMode'};const out=[],err=[];
    const add=(t,p,l)=>{try{const d=Model.blank();d.palettes=[PAL('Sunset Boulevard')];d.fx.grain=0;d.layers=[Model.layer(t,p,{seed:12})];const px=App.E.thumb(d,192,108);const e=App.E.gl.getError();if(e)err.push(l+' gl '+e);let nan=0,mn=255,mx=0;for(let i=0;i<px.length;i+=4){const v=px[i]+px[i+1]+px[i+2];mn=Math.min(mn,v/3);mx=Math.max(mx,v/3);}if(mx-mn<12)err.push(l+' flat '+mn+'-'+mx);const c=document.createElement('canvas');c.width=192;c.height=108;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer.slice(0)),192,108),0,0);out.push(c.toDataURL('image/png').split(',')[1]);}catch(e){err.push(l+' '+e.message.slice(0,200));}};
    for(const t in S){if(!S[t]){add(t,{},t);continue;}const n=TYPES[t].byId[S[t]].opts.length;for(let i=0;i<n;i++)add(t,{[S[t]]:i},t+i);}
    for(let i=9;i<13;i++)add('shapes',{sShape:i,sSize:1,sLayers:1},'shape'+i);
    // extremes of every parameter must not break rendering
    let n=0;for(const t in S){for(const q of TYPES[t].params){for(const v of [q.min,q.max]){try{const d=Model.blank();d.layers=[Model.layer(t,{[q.id]:v})];App.E.thumb(d,48,27);n++;if(App.E.gl.getError())err.push(t+'.'+q.id);}catch(e){err.push(t+'.'+q.id+e.message.slice(0,80));}}}}
    return {out,err,n,styles:Object.keys(Model.RECIPES).length,types:Object.keys(TYPES).length,maxParams:Math.max(...Object.values(TYPES).map(t=>t.all.length))};});
  console.log(JSON.stringify({err:r.err,extremes:r.n,styles:r.styles,types:r.types,maxParams:r.maxParams,modes:r.out.length}));
  r.out.forEach((b,i)=>fs.writeFileSync('/tmp/m_'+String(i).padStart(2,'0')+'.png',Buffer.from(b,'base64')));
};
