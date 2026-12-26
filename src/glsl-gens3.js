/* Auralith — third generator set: wood, mesh, stitch, arcade, circuit, neural, bolt, elements. */
GLSL.GEN.wood = `
vec3 wdGrain(vec2 q,float s){
  /* a slice through wobbly growth rings; q.x runs along the grain. returns value, height, pore */
  float k=0.;vec2 c=vec2(q.x*.9+s*3.1,q.y*1.3+s*1.7);
  if(p_woKnots>0.){vec2 kc=floor(c*vec2(.8,1.1));for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=kc+vec2(i,j);if(h21(g+s)>p_woKnots*.5)continue;vec2 o=(g+.25+.5*h22(g+s*1.3))/vec2(.8,1.1);vec2 d=(c-o)*vec2(1.,2.6);k+=exp(-dot(d,d)*22.);}}
  float y=q.y*1.5+(h11(s*1.9)-.5)*1.1+gnd(vec2(q.x*.55+s,s*2.3)).x*.42*p_woFigure+gnd(vec2(q.x*2.1,q.y*1.4+s)).x*.05*p_woFigure+k*.35;
  float z=.18+.5*h11(s*3.3)+gnd(vec2(q.x*.42+s*5.,7.)).x*.55*p_woFigure+k*.6;
  float r=length(vec2(y,z))*p_woRings*22.+gnd(q*vec2(1.5,14.)+s).x*.10;
  float w=clamp(fwidth(r)*.9+.02,.02,.5);float f=fract(r);float ring=f*f*(1.-smoothstep(1.-w,1.,f));ring=mix(ring,.33,smoothstep(.35,.9,w));
  float fib=gnd(vec2(q.x*5.,q.y*190.)+s*9.).x*.6+gnd(vec2(q.x*13.,q.y*420.)+s*4.).x*.4;fib*=smoothstep(.45,.1,gPx*190.*.5);
  float pn=gnd(vec2(q.x*9.,q.y*230.)+s*2.).x;float pore=smoothstep(.34,.5,pn)*smoothstep(.45,.1,gPx*110.);
  float v=.72-ring*.52*p_woContrast+fib*.13*p_woFibre-pore*.18*p_woFibre-clamp(k,0.,1.)*.45;
  return vec3(v,.4*(1.-ring)+fib*.12*p_woFibre-pore*.2*p_woFibre,pore);
}
G gen(vec2 p){
  int m=int(p_woMode+.5);float aa=gPx*1.3+gSoft;float gap=p_woGap*.012;
  if(m==0){vec3 g=wdGrain(p,gSd.x*.31+1.);return G(clamp(g.x,0.,1.),g.y,1.,1.);}
  if(m==1){
    float H=p_woPlank*.16;float r=floor(p.y/H+.5);float fy=p.y-r*H;float L=1.35;float X=p.x+h21(vec2(r,gSd.x))*L*3.;float c=floor(X/L);float fx=X-(c+.5)*L;
    float s=h21(vec2(r*1.3,c*2.1)+gSd.yz)*17.;float d=min(H*.5-abs(fy),L*.5-abs(fx));vec3 g=wdGrain(vec2(fx,fy)+s,s);
    float v=g.x+(fract(s*3.7)-.5)*.45*p_woTone;float e=smoothstep(gap*.5-aa,gap*.5+aa,d);
    return G(clamp(v,0.,1.),g.y*.35+.8*smoothstep(0.,.012,d-gap*.5),1.,mix(.12,1.,e));}
  if(m==2){
    float W=p_woPlank*.34,H=p_woPlank*.13;float c=floor(p.x/W);float fx=p.x-(c+.5)*W;float sg=mod(c,2.)<1.?1.:-1.;float y=p.y-sg*fx;float r=floor(y/H);float fy=y-(r+.5)*H;
    float s=h21(vec2(r*1.3,c*2.1)+gSd.yz)*17.;float d=min((H*.5-abs(fy))*.7071,W*.5-abs(fx));vec2 q=vec2(fx+sg*p.y,-sg*fx+p.y)*.7071;vec3 g=wdGrain(q+s,s);
    float v=g.x+(fract(s*3.7)-.5)*.45*p_woTone+sg*.05*p_woTone;float e=smoothstep(gap*.5-aa,gap*.5+aa,d);
    return G(clamp(v,0.,1.),g.y*.3+.7*smoothstep(0.,.010,d-gap*.5),1.,mix(.12,1.,e));}
  vec2 q=p-(h22(gSd.xy)-.5)*vec2(.7,.35);float an=atan(q.y,q.x);float R=length(q);float n=gnd(vec2(cos(an),sin(an))*1.3+gSd.yz+R*.6).x*.16*p_woFigure+gnd(vec2(cos(an),sin(an))*4.+gSd.zx+R*2.).x*.035*p_woFigure;
  float rr=R*(1.+n);float r=rr*p_woRings*24.+gnd(vec2(rr*9.,gSd.x)).x*1.6;float w=clamp(fwidth(rr*p_woRings*24.)*1.,.02,.5);float f=fract(r);float ring=f*f*(1.-smoothstep(1.-w,1.,f));ring=mix(ring,.33,smoothstep(.35,.9,w));
  float a2=an*9.+gSd.x;float ci=floor(a2);float cf=a2-ci-.5+gnd(vec2(R*6.,ci)).x*.25;float cw=.05*step(h21(vec2(ci,gSd.y)),p_woKnots*.7)*smoothstep(.0,.12,R)*smoothstep(1.1,.2,R);float cd=abs(cf)*R/9.*3.;float cr=1.-smoothstep(cw*.12-aa,cw*.12+aa,cd);cr*=step(1e-4,cw);
  float ray=gnd(vec2(an*46.,R*3.)).x*.07*p_woFibre;float v=.80-ring*.5*p_woContrast-R*.22+ray+gnd(q*70.).x*.05*p_woFibre;
  return G(clamp(mix(v,.02,cr),0.,1.),.4*(1.-ring)-cr*.5,1.,1.);
}`;

GLSL.GEN.mesh = `
G gen(vec2 p){
  int m=int(p_meMode+.5);float S=8.;float aa=(gPx*1.3+gSoft)*S;float w=p_meWire*.13;vec2 x=p*S+floor(gSd.xy);
  if(m==0){
    vec2 id=floor(x),f=x-id-.5;float par=mod(id.x+id.y,2.)*2.-1.;
    float dh=abs(f.y)/w,dv=abs(f.x)/w;float mh=1.-smoothstep(1.-aa/w,1.+aa/w,dh),mv=1.-smoothstep(1.-aa/w,1.+aa/w,dv);
    float ch=cos(PI*f.x)*par,cv=-cos(PI*f.y)*par;float zh=sqrt(max(1.-dh*dh,0.))+ch*1.0,zv=sqrt(max(1.-dv*dv,0.))+cv*1.0;
    float top=step(zh*mh-9.*(1.-step(.01,mh)),zv*mv-9.*(1.-step(.01,mv)));
    float vh=h21(vec2(id.y,gSd.y)),vv=h21(vec2(id.x,gSd.z)+7.);float z=mix(zh,zv,top);float a=max(mh,mv);
    float occ=.55+.45*smoothstep(-1.,1.2,z);
    return G(clamp(.5+(mix(vh,vv,top)-.5)*p_meVar+.0,0.,1.),z*w*2.6,a,occ);}
  if(m==1){
    const vec2 s=vec2(1.,1.7320508);vec4 hC=floor(vec4(x,x-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(x-hC.xy*s,x-(hC.zw+.5)*s);bool b=dot(h.xy,h.xy)<dot(h.zw,h.zw);vec2 f=b?h.xy:h.zw;vec2 id=b?hC.xy:hC.zw+.5;
    float R=.5-w*1.25;float d=length(f)-R;float a=smoothstep(-aa,aa,d);
    return G(clamp(.5+gnd(p*1.6+gSd.xy).x*p_meVar*.9,0.,1.),smoothstep(0.,.10,d),a,1.);}
  if(m==2){
    vec2 q=x*vec2(.62,1.15);q.x+=.5*mod(floor(q.y),2.);vec2 r=vec2(q.x,x.y*1.15);vec2 u=vec2(x.x*.62,x.y*1.15);vec2 k=vec2(u.x+u.y,u.x-u.y);vec2 kf=abs(fract(k)-.5);float d=min(.5-kf.x,.5-kf.y);bool sd=(.5-kf.x)<(.5-kf.y);
    float ww=w*1.05;float a=1.-smoothstep(ww-aa,ww+aa,d);float t=sd?fract(k.x+.5)-.5:fract(k.y+.5)-.5;
    return G(clamp(.5+(sd?.10:-.10)*p_meVar*2.+gnd(p*1.6+gSd.xy).x*p_meVar*.5,0.,1.),(sd?1.:-1.)*t*1.6+1.-d/ww*.4,a,sd?1.:.72);}
  if(m==3){
    float b=0.,z0=-9.,v=.5;vec2 u=x*.72;float W=w*.62;float am=.5+W*.75;float a2=(gPx*1.3+gSoft)*S*.72;
    for(int i=-1;i<=1;i++){float c=floor(u.x)+float(i);float par=mod(c,2.)*2.-1.;float ph=u.y;float tr=abs(fract(ph*.5)-.5)*4.-1.;float sg=fract(ph*.5)<.5?-1.:1.;
      float rd=.16;float at=abs(tr);float xx=(at>1.-rd?sign(tr)*(1.-(1.-rd-at+rd)*0.-(at-(1.-rd))*(at-(1.-rd))*0.-(1.-at)):tr);xx=sign(tr)*min(at,1.-rd*.5+0.*at);xx=mix(tr,sign(tr)*(1.-rd*.5-(1.-at)*(1.-at)/(2.*rd)),step(1.-rd,at));
      float sl=2.*sg*(at>1.-rd?(1.-at)/rd:1.)*am;float px=c+.5+par*xx*am;float d=abs(u.x-px)/sqrt(1.+sl*sl);
      float z=sqrt(max(1.-d*d/(W*W),0.))+par*sin(ph*PI+.0)*1.2;float ms=1.-smoothstep(W-a2,W+a2,d);
      if(ms>0.){float tk=step(z0,z);float vv=.5+(h21(vec2(c,gSd.y))-.5)*p_meVar;v=mix(v,mix(v,vv,ms),b<.01?1.:tk);if(b<.01)v=vv;z0=max(z0,mix(-9.,z,step(.02,ms)));b=max(b,ms);}}
    return G(clamp(v,0.,1.),max(z0,-1.)*W*2.2,b,.6+.4*smoothstep(-1.,1.2,z0));}
  if(m==4){
    vec2 u=x*vec2(1.,1.18);float z0=-9.,b=0.,v=.5;float W=w*.8;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=floor(u)+vec2(i,j);float o=.5*mod(c.y,2.);vec2 q=u-c-vec2(.5+o-.25,.5);q.y/=1.05;float d=abs(length(q)-.60);float ms=1.-smoothstep(W-aa,W+aa,d);if(ms<=0.)continue;
      float z=sqrt(max(1.-d*d/(W*W),0.))*.8+dot(q,vec2(0.,2.4))*(mod(c.y,2.)*2.-1.)+q.x*.9;if(z>z0){z0=z;v=mix(b>.0?v:.5,.5+(h21(c+gSd.xy)-.5)*p_meVar,ms);}b=max(b,ms);}
    return G(clamp(v,0.,1.),max(z0,-2.)*W*1.5,b,.35+.65*smoothstep(-1.8,1.6,z0));}
  float B=6.2;float ax=(gPx*1.3+gSoft)*B;float X=p.x*B+gSd.x;float c=floor(X);float f=X-c-.5;float hs=h21(vec2(c,gSd.y));float wb=.5-w*1.1;float top=.17+(hs-.5)*.03*p_meVar;float tip=(wb-abs(f))/B*1.25;
  float cap=min(tip,.05);float yb=top+cap-p.y;float d=min((wb-abs(f))/B,yb*.8);float a2=gPx*1.3+gSoft;float board=smoothstep(-a2,a2,d);
  float ry=min(abs(p.y-.02),abs(p.y+.34));float rail=1.-smoothstep(.035-a2,.035+a2,ry);float gr=gnd(vec2(X*7.,p.y*3.)+hs*9.).x*.5+gnd(vec2(X*19.,p.y*5.)+hs*5.).x*.5;
  float v=mix(.42,.72,board)+(hs-.5)*.25*p_meVar+gr*.10;vec2 nl=vec2(f/B,min(abs(p.y-.02),abs(p.y+.34)));float nail=(1.-smoothstep(.004-a2,.004+a2,length(nl-vec2(0.,.0))))*board;v=mix(v,.1,nail*.7);
  return G(clamp(v,0.,1.),board*.5+smoothstep(0.,.008,d)*.35+rail*.2+gr*.05,max(board,rail),board>.5?1.:mix(.55,.4,smoothstep(.02,.0,abs(abs(f)-wb)/B)));
}`;

GLSL.GEN.stitch = `
float smMotif(vec2 id){
  /* 8-way symmetric snowflake motifs between banded rows, like fair-isle charts */
  float T=25.;vec2 t=floor(id/T+.5);vec2 q=abs(id-t*T);float tp=h21(t*vec2(0.,1.)+gSd.xy);
  if(q.y>10.5)return .28+.44*step(.5,fract((id.x+floor(q.y))*.5))*step(q.y,11.5);
  float a=max(q.x,q.y),b=min(q.x,q.y);if(a>9.5)return mod(id.x+id.y*3.,12.)<.5?.5:0.;
  float f=h21(vec2(a,b)+floor(tp*9.)*3.7+gSd.yz);float ax=(b<.5||a-b<.5)?1.:0.;
  return (f<p_smFill*.62+ax*.35&&a+b*.7<10.8)?.35+.6*h11(a*1.3+floor(tp*9.)+gSd.z):0.;
}
G gen(vec2 p){
  int m=int(p_smMode+.5);float n=p_smCount;float aa=(gPx*1.3+gSoft)*n;float lo=p_smCloth;
  if(m==0){
    vec2 x=p*n+floor(gSd.xy*9.);vec2 id=floor(x),f=x-id-.5;float c=smMotif(id);
    float wv=.5+.5*cos(f.x*TAU*3.)*cos(f.y*TAU*3.);float hole=(1.-smoothstep(.07,.13+aa,length(abs(f)-.5)));
    float v=lo+(h21(id*3.1)-.5)*.03+(wv-.5)*.05,h=wv*.12,oc=mix(1.,.45,hole);
    if(c>0.){vec2 r=vec2(f.x+f.y,f.x-f.y)*.7071;float W=.17;float d1=max(abs(r.y)/W,(abs(r.x)-.42)/.2),d2=max(abs(r.x)/W,(abs(r.y)-.42)/.2);
      float A=aa/W;float m2=1.-smoothstep(1.-A,1.+A,d2),m1=1.-smoothstep(1.-A,1.+A,d1);float t1=.75+.25*cos((r.x*5.+r.y*3.)*TAU),t2=.75+.25*cos((r.y*5.-r.x*3.)*TAU);float jit=(h21(id+4.)-.5)*.06;
      v=mix(v,c+jit,max(m1,m2));h=mix(h,.55+.5*sqrt(max(1.-d1*d1,0.)),m1);oc=mix(oc,t1*mix(1.,.72,m2*0.),m1);h=mix(h,1.+.5*sqrt(max(1.-d2*d2,0.)),m2);oc=mix(oc,t2,m2);oc*=1.-.35*m1*(1.-m2)*smoothstep(.30,.15,abs(r.x));}
    return G(clamp(v,0.,1.),h,1.,oc);}
  if(m==1){
    vec2 x=p*n*vec2(.86,1.)+floor(gSd.xy*9.);float cx=floor(x.x);float u=x.x-cx-.5;float yy=x.y-abs(u)*1.15;float ry=floor(yy);float g=yy-ry-.5;vec2 id=vec2(cx,ry);float c=smMotif(id);
    float lx=(abs(u)-.25)/.25;float body=max(1.-lx*lx,0.);float ed=max(1.-g*g*3.3,0.);float tw=.5+.5*cos((g*2.2+lx*.55*sign(1.))*TAU*1.5);float fz=gnd(vec2(x.x*7.,x.y*7.)).x;
    float fade=smoothstep(.6,.2,aa);float h=sqrt(body)*ed;float v=(c>0.?c:lo)+(h21(id)-.5)*.05+fz*.05;
    return G(clamp(v,0.,1.),h*1.2+tw*.10*fade,1.,mix(.72,mix(.16,1.05,pow(clamp(body*ed,0.,1.),.45))*mix(.86,1.,tw),fade));}
  if(m==2){
    float S=n*.075;float A=aa/n*S;vec2 x=p*S+gSd.xy;float d=9.,ph=0.;int k=int(p_smPat+.5);
    if(k==0){for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=floor(x)+vec2(i,j)+.5;vec2 q=x-c;float r=length(q);float dd=abs(r-.7071);if(dd<d){d=dd;ph=atan(q.y,q.x)/TAU*20.;}}}
    else if(k==1){float best=-1.;for(int j=2;j>=-1;j--){float row=floor(x.y*2.)+float(j)*-1.+1.;float ox=.5*mod(row,2.);float c=floor(x.x-ox)+.5+ox;vec2 q=x-vec2(c,row*.5-.5);float r=length(q);if(r<.5&&q.y>-.0){float rr=r*8.;float dd=abs(fract(rr)-.5)/8.;float ring=floor(rr);if(ring>=0.&&mod(ring,1.)<1.){if(row*-1.>best||best<0.){d=dd;ph=atan(q.y,q.x)/TAU*(6.+ring*6.);best=0.;}}}}}
    else{vec2 q=x*.62;x*=.62;vec2 r=vec2(q.x+q.y,q.x-q.y);vec2 f=abs(fract(r)-.5);vec2 f2=abs(fract(r+.5)-.5);d=min(f.x,f.y)*.7071;ph=(f.x<f.y?r.y:r.x)*6.;d/=.62;}
    float W=.026;float fp=fract(ph)-.5;float a=1.-smoothstep(W-A,W+A,d);float dash=smoothstep(.36,.28,abs(fp));float th=a*dash;float weave=gnd(p*vec2(n*3.,n*.4)).x*.5+gnd(p*vec2(n*.4,n*3.)).x*.5;
    float pk=exp(-d*d*220.)*(1.-dash);float v=mix(lo+weave*.08+gnd(p*2.+gSd.xy).x*.06,.93+(h11(floor(ph))-.5)*.08,th);
    return G(clamp(v,0.,1.),mix(weave*.10-pk*.25,.55+.35*sqrt(max(1.-d*d/(W*W),0.))*cos(fp*2.4),th),1.,mix(1.-.35*exp(-d*d*260.)*(1.-th),.88+.12*cos(ph*TAU*3.),th));}
  float S=n*.085;float A=aa/n*S;vec2 x=p*S;vec2 r=vec2(x.x+x.y,x.x-x.y)*.85+gSd.xy;vec2 id=floor(r),f=r-id-.5;vec2 e=.5-abs(f);float d=min(e.x,e.y);float al=(e.x<e.y?r.y:r.x)*11.;
  float pf=pow(clamp(e.x*e.y*4.,0.,1.),.42);float ds=abs(d-.045);float th=(1.-smoothstep(.011-A,.011+A,ds))*smoothstep(.34,.27,abs(fract(al)-.5));float wr=gnd(vec2(al*.6,d*9.)+id).x*exp(-d*9.);
  float v=.18+.62*mix(h21(id+gSd.yz),.5+.7*gnd(id*.3+gSd.zy).x,.5);v=mix(v,1.,th*.8);float pr=gnd(p*vec2(n*2.5,n*.5)).x*.04;
  return G(clamp(v+pr,0.,1.),pf*1.6+wr*.18+th*.08,1.,mix(.30,1.,smoothstep(0.,.05+A,d)));
}`;

GLSL.GEN.arcade = `
float acW(vec2 c){return h21(c+gSd.xy);}
G gen(vec2 p){
  int m=int(p_acMode+.5);float n=p_acCells;float aa=(gPx*1.2+gSoft)*n;float g=.5-p_acGap*.5;
  if(m==0){
    float T=13.;vec2 x=p*n+floor(gSd.xy)*3.;float row=floor(x.y/T);x.x+=mod(row,2.)*floor(T*.5)*1.;vec2 t=vec2(floor(x.x/T),row);vec2 id=floor(x-t*T),f=abs(fract(x)-.5);float hs=h21(t+gSd.yz);vec2 s=id-vec2(1.,1.);
    float on=0.,v=0.;if(hs<p_acFill&&s.x>=0.&&s.x<11.&&s.y>=0.&&s.y<10.){float mx=min(s.x,10.-s.x);float bias=.62-.05*abs(s.y-5.)-(5.-mx)*.045;float hh=h21(vec2(mx,s.y)+t*7.3+gSd.zx);on=step(hh,bias+(mx>3.5?.18:0.));
      if(s.y==6.&&mx==3.)on=0.;if(s.y==6.&&(mx==2.||mx==4.))on=1.;if((s.y==5.||s.y==7.)&&mx==3.)on=1.;
      v=.30+.55*h21(t*1.7+gSd.xz);float h2=h21(vec2(mx,s.y)*1.7+t*3.1);if(h2>.72)v=fract(v+.22);}
    float b=1.-smoothstep(g-aa,g+aa,max(f.x,f.y));float a=on*b;return G(mix(.03,clamp(v+.10,0.,1.),a),a*.6+a*smoothstep(.0,.12,.5-max(f.x,f.y))*.3,p_acCut>.5?a:1.,1.);}
  if(m==1){
    float N=n*.13;vec2 x=p*N+floor(gSd.xy);float A=aa/n*N;float d=9.;vec2 c=floor(x);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=c+vec2(i,j);vec2 a=k+1.;vec2 b=acW(k)<.5?k+vec2(1.,0.):k+vec2(0.,1.);vec2 pa=x-a,ba=b-a;float h=clamp(dot(pa,ba),0.,1.);d=min(d,length(pa-ba*h));}
    float W=.13+.10*p_acGap;float ln=.030;float l=1.-smoothstep(ln-A,ln+A,abs(d-W));float in1=1.-smoothstep(W-A,W+A,d);vec2 f=x-c-.5;float hp=h21(c+gSd.yz);bool big=hp<.05;float R=big?.13:.045;float dt=(1.-smoothstep(R-A,R+A,length(f)))*step(hp,p_acFill+.0001)*step(W+.05,d);
    float reg=.34+.30*clamp(.5+gnd(c*.09+gSd.zx).x,0.,1.);float v=mix(.02+.05*in1,reg,l);v=mix(v,big?1.:.90,dt);return G(clamp(v,0.,1.),max(l,dt),p_acCut>.5?max(l,dt):1.,1.);}
  if(m==2){
    float N=n*.2;vec2 x=p*N;float A=aa/n*N;vec2 id=floor(x),f=fract(x)-.5;VR r=voro((id+.5)*.52+gSd.xy,1.);float top=(p_acFill*1.7-.85)*N*.55+floor(gnd(vec2(id.x*.23+gSd.x,gSd.y)).x*N*.16+(h11(id.x+gSd.z)-.5)*3.);
    float on=step(id.y,top);float fx=mod(id.x+floor(gSd.y),11.);vec2 fl=vec2(floor(id.x/5.),floor(id.y/7.));if(on<.5&&h21(fl+gSd.zx)<.42){vec2 q=id-fl*vec2(5.,7.)-vec2(1.,2.);float s=floor(h21(fl+gSd.xy)*4.);bool b=s<1.?(q.y==0.&&q.x>=0.&&q.x<3.)||(q.x==1.&&q.y==1.):s<2.?(q.x==0.&&q.y>=0.&&q.y<3.)||(q.x==1.&&q.y==0.):s<3.?(q.y==0.&&(q.x==0.||q.x==1.))||(q.y==1.&&(q.x==1.||q.x==2.)):q.x>=0.&&q.x<2.&&q.y>=0.&&q.y<2.;if(b){on=1.;r.id=fl*3.+50.;}}
    float v=.24+.72*fract(h21(r.id+gSd.yz)*5.);float e=.5-max(abs(f.x),abs(f.y));float b=smoothstep(p_acGap*.25-A,p_acGap*.25+A,e);float inr=smoothstep(.13-A,.13+A,e);float hl=(f.y>abs(f.x)?.16:f.y<-abs(f.x)?-.16:(f.x<0.?.07:-.07))*(1.-inr);
    float gd=.03+.05*(1.-smoothstep(.0,.04+A,e));float a=on*b;return G(clamp(mix(gd,v,a),0.,1.),on*smoothstep(0.,.14,e)*.8,p_acCut>.5?a:1.,mix(1.,1.+hl*2.2,a));}
  vec2 id=floor(p*n);vec2 c=(id+.5)/n;vec2 f=abs(fract(p*n)-.5);float q=c.y+.5;float v=.52+.40*floor(q*7.)/7.;float hgt=0.;
  vec2 sc=vec2((h11(gSd.x)-.5)*1.1,.17);float sd=length(c-sc);if(sd<.145)v=mod(id.y,5.)<1.&&c.y<sc.y?v:1.;
  float cl=gnd(vec2(c.x*2.4+gSd.y-gZ*.05,floor(c.y*16.)*.61+gSd.z)).x;if(c.y>.22&&cl>.30)v=.98;
  for(int L=0;L<4;L++){float fl=float(L);float y=.10-fl*.135+floor(n*(.13*(1.-fl*.1)*gnd(vec2(c.x*(1.1+fl*.55)+gSd.x+fl*7.+gZ*.03*fl,fl)).x+.03*gnd(vec2(c.x*5.+fl*3.,gSd.y)).x))/n;
    float tb=vec2(floor(id.x/(5.+fl*2.))).x;float th=h11(tb*1.7+fl*9.+gSd.z);float w=5.+fl*2.;float tx=id.x-tb*w-floor(w*.5);float ty=(y+1e-4);float hh=(3.+fl*2.);
    float yc=floor(y*n);float dy=id.y-yc;if(th<p_acFill*.75&&dy>=0.&&dy<hh*2.2){float tw=dy<hh*.5?0.:floor((hh*2.2-dy)*.36);if(abs(tx)<=min(tw,floor(w*.5)-.0))v=.30-fl*.075;}
    if(dy<0.){float k=.40-fl*.105;if(dy>-2.5)k+=.10;else if(h21(id+fl*5.)<.10)k-=.035;v=k;hgt=fl*.1;}}
  float px=1.-smoothstep(g-aa,g+aa,max(f.x,f.y));return G(clamp(v,0.,1.),hgt,1.,p_acGap>.001?mix(.55,1.,px):1.);
}`;

GLSL.GEN.circuit = `
float ciS(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
vec4 ciL(vec2 x,float sd,float W,float A){
  vec2 c=floor(x),f=x-c-.5;float D=p_ciDensity;float e=step(h21(c+sd),D),w=step(h21(c-vec2(1.,0.)+sd),D),n=step(h21(c*1.31+sd+5.),D),s=step(h21((c-vec2(0.,1.))*1.31+sd+5.),D);
  float k=e+w+n+s;float d=9.;vec2 E=vec2(.5,0.),N=vec2(0.,.5);float pad=0.;
  if(k<.5)return vec4(9.,0.,0.,0.);
  if(k>1.5&&k<2.5){if(e*w>.5)d=ciS(f,-E,E);else if(n*s>.5)d=ciS(f,-N,N);else d=ciS(f,e>.5?E:-E,n>.5?N:-N);}
  else{vec2 o=vec2(0.);if(e>.5)d=min(d,ciS(f,o,E));if(w>.5)d=min(d,ciS(f,o,-E));if(n>.5)d=min(d,ciS(f,o,N));if(s>.5)d=min(d,ciS(f,o,-N));pad=k<1.5?1.:step(h21(c+sd+9.),.5);}
  return vec4(d,pad,length(f),h21(c+sd+3.));
}
G gen(vec2 p){
  float S=p_ciScale*9.;vec2 x=p*S+floor(gSd.xy)*4.;float A=(gPx*1.3+gSoft)*S;float W=p_ciWidth*.075;
  float v=.10+.05*gnd(p*2.+gSd.xy).x,h=0.;float ln=0.;
  vec4 b=ciL(x*2.+17.,gSd.y+31.,W,A*2.);float w2=W*.85;float l2=1.-smoothstep(w2-A*2.,w2+A*2.,b.x);float p2=b.y*(1.-smoothstep(W*1.9-A*2.,W*1.9+A*2.,b.z));float o2=b.y*(1.-smoothstep(W*.8-A*2.,W*.8+A*2.,b.z));
  float fine=max(l2,p2)*(1.-o2)*step(.001,p_ciFine)*p_ciFine;v=mix(v,.26,fine);h=fine*.35;
  vec4 a=ciL(x,gSd.x+3.,W,A);float l=1.-smoothstep(W-A,W+A,a.x);float gp=1.-smoothstep(W*2.-A,W*2.+A,a.x);float pd=a.y*(1.-smoothstep(W*2.6-A,W*2.6+A,a.z));float ho=a.y*(1.-smoothstep(W*1.15-A,W*1.15+A,a.z));
  v=mix(v,.10,gp*(1.-l)*.9);h=mix(h,0.,gp);float pul=.5+.5*sin(gZ*2.-gnd(x*.23+gSd.zx).x*9.);float tv=.60+.22*pul*p_ciGlow+.10*(gnd(x*.12+gSd.yz).x);float cu=max(l,pd);v=mix(v,mix(tv,.90,pd),cu);h=mix(h,.8,cu);v=mix(v,.03,ho);h=mix(h,.1,ho);
  vec2 cc=floor(x/5.),cf=x-(cc+.5)*5.;float hc=h21(cc+gSd.zx);float oc=1.;
  if(hc<p_ciChips){vec2 sz=vec2(1.05+floor(fract(hc*37.)*2.)*.5,1.05+floor(fract(hc*91.)*2.)*.5);float bd=sdBox(cf,sz)-.05;vec2 q=abs(cf);float pu=q.x-sz.x>q.y-sz.y?cf.y:cf.x;float side=max(q.x-sz.x,q.y-sz.y);float al=q.x-sz.x>q.y-sz.y?sz.y:sz.x;
    float keep=1.-smoothstep(.42-A,.42+A,side);v=mix(v,.10,keep);h=mix(h,0.,keep);float pin=(1.-smoothstep(.30-A,.30+A,side))*(1.-smoothstep(.055-A,.055+A,abs(fract(pu*4.+.5)-.5)*.25))*step(abs(pu),al-.05);v=mix(v,.86,pin);h=mix(h,.5,pin);
    float bm=1.-smoothstep(-A,A,bd);float core=1.-smoothstep(-A,A,sdBox(cf,sz*.55)-.03);v=mix(v,.035+core*.07,bm);h=mix(h,1.8+core*.25+smoothstep(0.,.08,-bd)*.3,bm);float dt=1.-smoothstep(.07-A,.07+A,length(cf-vec2(-sz.x,sz.y)*.8));v=mix(v,.45,dt*bm);
    float tx=step(.4,h21(floor(cf*vec2(9.,4.5))+cc))*step(abs(cf.y),sz.y*.32)*step(abs(cf.x),sz.x*.42)*step(abs(fract(cf.y*4.5)-.5),.2);v=mix(v,.40,tx*bm*.6*smoothstep(.12,.03,A));oc=1.;}
  return G(clamp(v,0.,1.),h,1.,oc);
}`;

GLSL.GEN.neural = `
float nuS(vec2 p,vec2 a,vec2 b,out float t){vec2 pa=p-a,ba=b-a;t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*t);}
vec2 nuP(vec2 c,float L){vec2 h=h22(c+gSd.xy+L*13.);return c+.5+(h-.5)*.82+.07*vec2(sin(gZ+h.x*40.),cos(gZ*.8+h.y*40.));}
G gen(vec2 p){
  float I=0.,V=0.,H=0.;
  if(p_nuMode<.5){
    int nl=clamp(int(p_nuLayers+.5),1,3);
    for(int L=0;L<nl;L++){float fl=float(L);float S=5.*pow(1.7,fl);vec2 x=p*S+fl*7.7+gSd.yz;float A=(gPx*1.3+gSoft)*S;float dim=1./(1.+fl*1.3);vec2 c=floor(x);vec2 nP[9];for(int i=0;i<9;i++)nP[i]=nuP(c+vec2(i%3-1,i/3-1),fl);
      float w=.012*p_nuWire;for(int i=0;i<12;i++){int a=i<8?4:(i==8?1:i==9?1:i==10?7:7);int b=i<8?(i<4?i:i+1):(i==8?3:i==9?5:i==10?3:5);vec2 q=nP[a]-nP[b];float ln=length(q);float st=smoothstep(1.55,.55,ln);if(st<=0.)continue;float t;float d=nuS(x,nP[a],nP[b],t);
        float hs=h21(floor(nP[a]*7.)+floor(nP[b]*7.));float pu=exp(-pow((fract(hs*7.+gZ*.25)-(nP[a].x<nP[b].x?t:1.-t))*9.,2.))*step(hs,.5)*p_nuPulse;float l=(1.-smoothstep(w-A,w+A,d))*st*(.55+pu)+pu*.5*exp(-d*d*900.);l*=dim;I=max(I,l);V=max(V,l*(.42+.35*pu));}
      for(int i=0;i<9;i++){float hs=h21(c+vec2(i%3-1,i/3-1)+gSd.zx);float R=.075*p_nuNode*(.45+1.1*hs*hs);float d=length(x-nP[i]);float n=(1.-smoothstep(R-A,R+A,d));float gl=p_nuPulse*.35*exp(-d*d/(R*R*7.));float k=max(n,gl)*mix(1.,dim,.8);if(k>I*.8){V=mix(V,.62+.38*hs,clamp(n+gl,0.,1.));H=max(H,n*sqrt(max(1.-d*d/(R*R),0.)));}I=max(I,k);}}
    return G(clamp(V,0.,1.),H,clamp(I,0.,1.),1.);}
  float Cn=5.;float C=1.9/Cn;float X=p.x+.95+gSd.x*0.;float k=floor(X/C);float A=gPx*1.3+gSoft;float w=.0011*p_nuWire;
  float na=4.+floor(h11(k*1.3+gSd.x)*5.),nb=4.+floor(h11((k+1.)*1.3+gSd.x)*5.);vec2 a0=vec2((k+.0)*C-.95,0.);
  for(int i=0;i<9;i++){if(float(i)>=na)break;float ya=((float(i)+.5)/na-.5)*.92;for(int j=0;j<9;j++){if(float(j)>=nb)break;float yb=((float(j)+.5)/nb-.5)*.92;float hs=h21(vec2(float(i)*3.1+k*7.,float(j)*1.7)+gSd.yz);float wt=hs*hs*hs;float t;float d=nuS(p,vec2(a0.x,ya),vec2(a0.x+C,yb),t);
    float pu=exp(-pow((fract(hs*9.+gZ*.3)-t)*7.,2.))*step(.55,hs)*p_nuPulse;float W=w*(.35+2.2*wt);float l=(1.-smoothstep(W-A,W+A,d))*(.12+.8*wt+pu*.6);l=max(l,pu*.4*exp(-d*d*30000.));V=mix(V,.25+.5*hs+.2*pu,step(I,l)*l);I=I+l*(1.-I);}}
  for(int s=0;s<2;s++){float kk=k+float(s);float n=s==0?na:nb;float cx=kk*C-.95;float yi=floor((p.y/.92+.5)*n);yi=clamp(yi,0.,n-1.);float yy=((yi+.5)/n-.5)*.92;float hs=h21(vec2(kk,yi)+gSd.zx);float R=.017*p_nuNode;float d=length(p-vec2(cx,yy));float nd=1.-smoothstep(R-A,R+A,d);float co=1.-smoothstep(R*.72-A,R*.72+A,d);float gl=p_nuPulse*.45*hs*exp(-d*d/(R*R*4.));
    I=max(I,max(nd,gl));V=mix(V,mix(.95,.15+.8*hs,co),nd);V=mix(V,.85,gl*(1.-nd));H=max(H,nd*sqrt(max(1.-d*d/(R*R),0.)));}
  return G(clamp(V,0.,1.),H,clamp(I,0.,1.),1.);
}`;

GLSL.GEN.bolt = `
float boX(float y,float s,int oc){float v=0.,a=1.,f=1.7;for(int i=0;i<7;i++){if(i>=oc)break;v+=a*gnd(vec2(y*f+s*3.7,s*1.9+floor(gZ*2.)*.37)).x;a*=.56;f*=2.15;}return v;}
G gen(vec2 p){
  int m=int(p_boMode+.5);float A=gPx*1.2+gSoft;float I=0.,co=0.;float J=p_boJag*.16;
  if(m==0){
    int B=clamp(int(p_boCount+.5),1,4);
    for(int b=0;b<B;b++){float s=gSd.x+float(b)*5.31;float x0=B==1?(h11(s)-.5)*.5:((float(b)+.5)/float(B)-.5)*1.5+(h11(s)-.5)*.2;float my=x0+boX(p.y,s,7)*J;float e=.004;float sl=(x0+boX(p.y+e,s,7)*J-my)/e;float d=abs(p.x-my)/sqrt(1.+min(sl*sl,9.));
      float w=.0030*p_boWidth;float c=1.-smoothstep(w-A,w+A,d);float g=p_boGlow*(.012/(d+.012)*.42+.05*exp(-d*7.));I=max(I,max(c,0.))+g*(1.-I);co=max(co,c);
      int K=clamp(int(p_boBranch+.5),0,9);for(int k=0;k<K;k++){float fk=float(k);float h=h21(vec2(fk*1.7+1.,s));float y0=.46-(fk+.3+.5*h)/float(K)*.85;float t=y0-p.y;if(t<0.)continue;float len=.12+.34*h21(vec2(fk,s+3.));float q=t/len;if(q>1.)continue;float sg=h21(vec2(fk,s+9.))<.5?-1.:1.;
        float base=x0+boX(y0,s,7)*J;float bs=s+fk*2.3+11.;float bx=base+sg*t*(.55+.9*h)+(boX(p.y,bs,6)-boX(y0,bs,6))*J*.8;float s2=(sg*-(.55+.9*h));float s3=(boX(p.y+e,bs,6)-boX(p.y,bs,6))*J*.8/e+s2;float bd=abs(p.x-bx)/sqrt(1.+min(s3*s3,9.));float bw=w*.55*(1.-q*.8);float bc=(1.-smoothstep(bw-A,bw+A,bd))*(1.-q*.7);float bg=p_boGlow*.006/(bd+.010)*.32*(1.-q)*smoothstep(0.,.03,t);
        I=I+(max(bc,bg))*(1.-I);co=max(co,bc);}}
    return G(clamp(mix(I*.85,1.,co*.9),0.,1.),co,clamp(I*1.1,0.,1.),1.);}
  if(m==1){
    float r=length(p),an=atan(p.y,p.x)/TAU;int N=clamp(int(p_boCount*4.+.5),3,16);float hu=0.;
    for(int i=0;i<N;i++){float fi=float(i);float s=gSd.x+fi*3.71;float a0=(fi+.7*h11(s))/float(N);float path=a0+boX(r*1.4+.3,s,6)*p_boJag*.045+(h11(s+2.)-.5)*.10*r;float d=abs(fract(an-path+.5)-.5)*TAU*max(r,.02);float w=.0022*p_boWidth*(1.+.4*h11(s+4.));float end=smoothstep(.62+.35*h11(s+7.),.30,r);float c=(1.-smoothstep(w-A,w+A,d))*end;float g=p_boGlow*.007/(d+.009)*.45*end;I=I+max(c,g)*(1.-I);co=max(co,c);}
    float k=p_boGlow*exp(-r*r*70.);I=I+k*(1.-I);return G(clamp(mix(I*.8,1.,max(co*.85,k)),0.,1.),co,clamp(I*1.1,0.,1.),1.);}
  float bP=.72/max(p_boCount*.5,.5);float X=p.x+gSd.x;float hd=0.;float d=9.;float y0=0.;float px=0.;
  for(int i=-4;i<=4;i++){float x=X+float(i)*.0022;float u=x/bP-floor(x/bP)-.5;float am=.75+.5*h11(floor(x/bP)+gSd.y);float y=.030*exp(-pow((u+.19)*22.,2.))-.045*exp(-pow((u+.050)*70.,2.))+.30*am*exp(-pow((u)*52.,2.))-.085*am*exp(-pow((u-.040)*60.,2.))+.055*exp(-pow((u-.21)*13.,2.))+gnd(vec2(x*28.,gSd.z)).x*.004*p_boJag;
    if(i>-4){vec2 a=vec2(px,y0),b=vec2(x,y);vec2 pa=vec2(X,p.y)-a,ba=b-a;d=min(d,length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)));}px=x;y0=y;}
  float w=.0034*p_boWidth;float c=1.-smoothstep(w-A,w+A,d);float g=p_boGlow*(.007/(d+.010)*.45);float sw=fract(p.x*.55+.5-gZ*.1);float tr=mix(1.,.35+.65*sw,.6);I=max(c,g)*tr;
  return G(clamp(mix(I*.8,.96,c),0.,1.),c,clamp(I,0.,1.),1.);
}`;

GLSL.GEN.elements = `
G gen(vec2 p){
  int m=int(p_elMode+.5);float A=gPx*1.3+gSoft;
  if(m==0){
    float y=p.y+.5;float t=gZ*.9;vec2 q=vec2(p.x*2.3*p_elDetail,y*1.15*p_elDetail-t)+gSd.xy;
    vec2 w=vec2(gnd(q*vec2(1.2,.9)).x,gnd(q*vec2(1.2,.9)+7.3).x);q+=w*vec2(.95,.45)*(.35+y)*p_elForce;w=vec2(gnd(q*2.3+3.1).x,gnd(q*2.3+9.4).x);q+=w*vec2(.36,.22)*p_elForce;
    float n=.5+.5*(gnd(q*vec2(1.5,.62)).x+.5*gnd(q*vec2(3.1,1.3)+4.).x+.25*gnd(q*vec2(6.3,2.7)+8.).x);
    float rd=1.-abs(gnd(q*vec2(2.0,.7)+17.).x)*1.7;float base=(1.08-y/max(p_elHeight,.05)*.92);float f=base+(n-.5)*1.5+(rd-.5)*.42;f*=smoothstep(-.04,.10,base+.55*n);
    float v=smoothstep(.15,1.35,f);v=mix(v,pow(v,.7),.3);return G(clamp(v*(.88+.16*rd),0.,1.),v*.5,smoothstep(.10,.42,f),1.);}
  if(m==1){
    float I=0.,V=0.,H=0.;int N=clamp(int(p_elHeight*4.+.5),1,4);
    for(int L=0;L<N;L++){float fl=float(L);float K=(8.+fl*5.)*p_elDetail;vec2 o=gSd.xy+fl*9.1;
      #define PSI(P) ((P).y*K+(gnd(vec2((P).x*1.05,(P).y*1.5)+o).x*3.4+gnd((P)*2.3+o+4.).x*.8)*p_elForce*(K/9.))
      float e=.0025;float s0=PSI(p);vec2 gr=vec2(PSI(p+vec2(e,0.))-s0,PSI(p+vec2(0.,e))-s0)/e;float gl=max(length(gr),K*.25);float id=floor(s0);float d=abs(s0-id-.5)/gl;
      float h1=h21(vec2(id,fl)+gSd.zx);float s=p.x*(.75+.6*h1)+h1*37.-gZ*(.35+.4*h1);float si=floor(s),sf=s-si;float hs=h21(vec2(si,id*1.7+fl*5.)+gSd.yz);if(hs>.72)continue;float tp=smoothstep(0.,.75,sf)*smoothstep(1.,.93,sf);float w=.0065*(.25+1.1*h21(vec2(id,si)))*tp/(1.+fl*.5);
      float l=(1.-smoothstep(w-A,w+A,d))*smoothstep(0.,.25,tp)*mix(1.,.45,fl/4.);if(l>0.){V=mix(V,.30+.65*mix(hs/.72,sf,.45),l);H=max(H,sqrt(max(1.-d*d/(w*w+1e-8),0.))*l);I=I+l*(1.-I);}}
    return G(clamp(V,0.,1.),H,clamp(I,0.,1.),1.);}
  if(m==2){
    float hz=p_elHeight*.5-.28;float dy=hz-p.y;float sx=(h11(gSd.x)-.5)*.9;float sky=.42+.34*smoothstep(.45,.0,p.y-hz);vec2 sp=vec2(p.x-sx,p.y-hz-.10);float sr=.055;float sun=1.-smoothstep(sr-A,sr+A,length(sp));sky=mix(sky+.16*exp(-dot(sp,sp)*14.),1.,sun);
    if(dy<-A)return G(clamp(sky+gnd(vec2(p.x*1.5,p.y*9.)+gSd.yz).x*.07,0.,1.),.0,1.,1.);
    float z=.16/max(dy,.0015);vec2 w=vec2(p.x*z*4.,z*5.2)+gSd.xy;float h=0.,am=1.,f=1.;float dx=0.;float cv=0.;
    for(int i=0;i<6;i++){float fp=gPx*z*z*36.*f;float k=smoothstep(.9,.25,fp);if(k<=0.)break;vec2 u=rot(.35*float(i)-.7)*w*f*vec2(.55,1.)*p_elDetail+vec2(0.,gZ*(.5+.2*float(i)));vec3 g=gnd(u);float r=1.-abs(g.x)*1.6;h+=am*mix(g.x,r-.5,.45)*k;cv+=am*g.z*k;dx+=am*g.y*k;am*=.56;f*=1.95;}
    float sl=cv*p_elForce;float fres=smoothstep(.55,.0,dy);float v=mix(.07,.50,fres*.85)+sl*.15*(.5+fres)+h*.10*p_elForce;float col=exp(-pow((p.x-sx)/(.035+.42*dy),2.));float gt=smoothstep(.15,.85,sl*.9+h*.6+.18+dx*.15);v+=col*(gt*.75+.18)*(1.-dy*.55);
    v=mix(sky,v,smoothstep(-A,A,dy));return G(clamp(v,0.,1.),h*.55*smoothstep(.0,.25,dy),1.,1.);}
  float X=p.x+p.y*.28;float fc=X*1.15*max(p_elForce,.05)+gSd.x;float fi=floor(fc);float ff=fc-fi;float off=(h11(fi*1.7+gSd.y)-.5)*.32*min(p_elForce,1.);float y=p.y+off+gnd(vec2(p.x*.85+gSd.z,gSd.x)).x*.22*p_elForce+gnd(vec2(p.x*3.1,p.y*2.)+gSd.xy).x*.025;
  float t=y*13.*p_elDetail+gSd.y;t+=gnd(vec2(y*6.,gSd.z)).x*1.7;float grt=length(vec2(dFdx(t),dFdy(t)));grt=min(grt,.5);float id=floor(t),f=t-id;float ed=clamp(gPx*13.*p_elDetail*1.8+gSoft*13.,.004,.5);float e=smoothstep(1.-ed*2.,1.,f);
  float va=h21(vec2(id,gSd.x)),vb=h21(vec2(id+1.,gSd.x));float kd=h21(vec2(id,gSd.z)+3.);float fine=kd>.45?.5+.5*sin(f*TAU*floor(3.+kd*5.)+gnd(vec2(p.x*4.,id)).x*2.):.5;float v=mix(va,vb,e)*.82+.09+(fine-.5)*.12;
  float gr=gnd(p*vec2(60.,75.)).x*.6+gnd(p*170.).x*.4;v+=gr*.09;float ph=0.;if(kd<.30){VR r=voro(vec2(p.x,y)*34.*p_elDetail+gSd.zx,1.);float pb=smoothstep(.03,.12,r.ed)*step(.35,h21(r.id));v=mix(v,h21(r.id+5.)*.8+.1,pb*.75*(1.-e));ph=pb*.35;}
  float flt=min(ff,1.-ff)/(1.15*max(p_elForce,.05));float fl=(1.-smoothstep(.0012,.0030+A,flt))*step(.06,p_elForce);
  return G(clamp(v,0.,1.),h21(vec2(id,gSd.y))*.6+ph+gr*.10-(1.-f)*.12,1.,(1.-fl*.6)*mix(1.,.72,smoothstep(.12,0.,f)));
}`;
