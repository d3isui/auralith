/* Auralith — fourth generator set: sport, gems, potions, keys, farm, sketch, concrete, molten. */
GLSL.GEN.sport = `
float spC(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
vec4 spHex(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 hC=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-hC.xy*s,p-(hC.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,hC.xy*s):vec4(h.zw,(hC.zw+.5)*s);}
vec2 spPeb(vec2 p,float s){VR r=voro(p*s+gSd.xy,.75);float k=smoothstep(0.,.26,r.ed);return vec2(k,h21(r.id)-.5);}
float spCord(float t){return .84+.16*cos(t*TAU);}
G gen(vec2 p){
  int m=int(p_spBall+.5);float aa=gPx*1.3+gSoft;float W=p_spStitch;float gr=p_spGrain;float v,h,oc=1.;float mot=gnd(p*2.1+gSd.xy).x*.5+gnd(p*5.3+gSd.yz).x*.3;
  if(m==0){
    vec2 b=spPeb(p,46.);vec2 q=p;q.y+=q.x*q.x*.10;v=.44+mot*.10*gr+b.y*.05*gr;h=b.x*.16*gr;oc=mix(1.,.80+.20*b.x,gr);
    float sx=abs(q.x)-.74-.08*q.y*q.y;float st=smoothstep(.052+aa,.052-aa,abs(sx));v=mix(v,.93,st);
    float sd=abs(q.y);h-=.5*exp(-sd*sd*9000.);oc*=1.-.8*exp(-sd*sd*30000.);
    float pit=.112;float k=clamp(floor(q.x/pit+.5),-4.,4.);float lx=q.x-k*pit;float w=.0165*W;
    float c1=max(spC(vec2(lx,q.y),vec2(0.,-.082),vec2(0.,.082))-w,-9.);float c0=sdBox(q,vec2(.49,.0001))-w*.85;
    float sh=smoothstep(.030,-.004,min(c1,c0)-.004);oc*=1.-.42*sh;
    float hole=length(vec2(lx,abs(q.y)-.088))-.020*W;float hm=smoothstep(aa,-aa,hole);v=mix(v,.05,hm);h=mix(h,-.3,hm);
    float m0=smoothstep(aa,-aa,c0);v=mix(v,.96,m0);h=mix(h,.55+.55*sqrt(clamp(-c0/(w*.85),0.,1.)),m0);oc=mix(oc,spCord((q.x+q.y*1.5)*90.)*(.9),m0);
    float m1=smoothstep(aa,-aa,c1);v=mix(v,1.,m1);h=mix(h,1.05+.6*sqrt(clamp(-c1/w,0.,1.))-abs(q.y)*3.,m1);oc=mix(oc,spCord((q.y+lx*1.5)*90.),m1);
    return G(clamp(v,0.,1.),h,1.,oc);}
  if(m==1){
    float s=p.x<0.?-1.:1.;vec2 c=vec2(s*1.13,.0);vec2 q=p-c;float R=.80;float d=(length(q)-R);float an=atan(q.y,-s*q.x);float T=.052;float t=an*R/T;float ti=floor(t);
    v=.93+mot*.05*gr;h=gnd(p*60.+gSd.xy).x*.05*gr;oc=1.-.05*gr*abs(gnd(p*34.+gSd.yz).x);
    h+=.35*exp(-d*d*700.);h-=.9*exp(-d*d*60000.);float sm=1.-smoothstep(.0022-aa,.0022+aa,abs(d));oc*=1.-.75*sm;
    float best=9.,sg=d<0.?-1.:1.;for(int i=-1;i<=1;i++){float y=(t-ti-.5-float(i))*T;float e=spC(vec2(abs(d),y),vec2(.0055,-.014),vec2(.052,.017));best=min(best,e);}
    float w=.0068*W;float e=best-w;oc*=1.-.35*smoothstep(.014,-.002,e-.003);float ho=9.;for(int i=-1;i<=1;i++){float y=(t-ti-.5-float(i))*T;ho=min(ho,length(vec2(abs(d)-.054,y-.018)));}
    float hm=1.-smoothstep(.0085*W-aa,.0085*W+aa,ho);v=mix(v,.05,hm*.8);
    float st=smoothstep(aa,-aa,e);v=mix(v,.50,st);h=mix(h,.65+.45*sqrt(clamp(-e/w,0.,1.)),st);oc=mix(oc,spCord((abs(d)*1.2+(t-ti)*T)*150.),st);
    return G(clamp(v,0.,1.),h,1.,oc);}
  if(m==2){
    vec2 b=spPeb(p,40.);v=.55+mot*.10*gr+b.y*.05*gr;h=b.x*.30*gr;oc=mix(1.,.72+.28*b.x,gr);
    vec2 q=rot(.22)*p;float d=abs(q.y+.03*sin(q.x*2.));d=min(d,abs(q.x-.16*q.y*q.y));d=min(d,abs(length(q-vec2(1.02,0.))-.60));d=min(d,abs(length(q+vec2(1.02,0.))-.60));
    float w=.0115*W;float sm=1.-smoothstep(w-aa,w+aa,d);v=mix(v,.02,sm);h=mix(h,-.35,smoothstep(w*2.2,w*.6,d));oc=mix(oc*(1.-.35*smoothstep(w*3.,w,d)),1.,sm);return G(clamp(v,0.,1.),h,1.,oc);}
  if(m==3){
    float n1=fibre(p+gSd.xy,95.,.050,5.),n2=fibre(p+gSd.yz,170.,.032,6.);float fz=n1*.6+n2*.4;float pl=gnd(p*24.+gSd.zx).x;
    vec2 q=rot(-.35)*p;float cv=.27*sin(q.x*2.5+gSd.x*.2);float sl=.675*cos(q.x*2.5+gSd.x*.2);float d=abs(q.y-cv)/sqrt(1.+sl*sl);float w=.036*W;float dz=d+fz*.010*gr;
    float s=1.-smoothstep(w-aa-.004,w+aa+.004,dz);v=.60+fz*.16*gr+pl*.07*gr+mot*.06;h=.25+fz*.30*gr+pl*.22*gr;oc=1.+fz*.35*gr-.35*exp(-(dz-w)*(dz-w)*5000.)*step(w,dz);
    v=mix(v,.97,s);h=mix(h,-.10+gnd(p*30.).x*.03,s);oc=mix(oc,1.,s);return G(clamp(v,0.,1.),h,1.,oc);}
  if(m==4){
    float S=7.5;float A=aa*S;vec4 x=spHex(p*S+floor(gSd.xy)*vec2(1.,1.7320508));float d=length(x.xy);float R=.43;float k=clamp(1.-d*d/(R*R),0.,1.);
    float in1=1.-smoothstep(R-A,R+A,d);h=-k*1.15*W;v=.90+(h21(x.zw)-.5)*.05*gr-k*.10;float dir=dot(x.xy,vec2(-.6,.8))/R;oc=1.-in1*(.30*k*W*.6+dir*.22)-.12*exp(-(d-R)*(d-R)*1500.);return G(clamp(v,0.,1.),h,1.,oc);}
  if(m==5){
    float S=2.5;float A=aa*S;vec2 q=p*S+vec2(gSd.x,gSd.y);vec4 x=spHex(q);vec2 f=x.xy;vec2 c=x.zw-vec2(.5,.8660254);float n=floor(c.y/.8660254+.5);float mm=floor(c.x-n*.5+.5);float col=mod(mm-n,3.);
    vec2 af=abs(f);float e1=dot(af,vec2(.5,.8660254));float e=.5-max(e1,af.x);float tn=af.x>e1?f.y:dot(vec2(f.x,f.y*sign(f.x*f.y+1e-9)*1.),vec2(.8660254,-.5*sign(1.)));if(af.x<=e1)tn=dot(vec2(af.x,af.y),vec2(.8660254,-.5));
    float dk=col<.5?1.:0.;v=mix(.94,.06,dk)+mot*.05*gr*(1.-dk);float g=gnd(p*70.+gSd.xy).x;vec3 ax3=vec3(dot(f,vec2(1.,0.)),dot(f,vec2(.5,.8660254)),dot(f,vec2(-.5,.8660254)))*2.;ax3=1.-ax3*ax3;h=pow(clamp(ax3.x*ax3.y*ax3.z,0.,1.),.32)*1.7+g*.03*gr;oc=mix(.30,1.,smoothstep(.0,.035+A,e));
    float ds=smoothstep(.36,.27,abs(fract(tn*11.)-.5));float st=(1.-smoothstep(.010*W-A,.010*W+A,abs(e-.042)))*ds;v=mix(v,mix(.45,.62,dk),st);h+=st*.12;return G(clamp(v,0.,1.),h,1.,oc);}
  float S=1.75;float A=aa*S;vec2 x=p*S+gSd.xy;vec2 id=floor(x),f=x-id-.5;float od=mod(id.x+id.y,2.);vec2 q=od<.5?f:vec2(f.y,-f.x);float hs=h21(id+gSd.yz);float u=(q.x+.5)*3.;u+=(.25-q.y*q.y)*.55*sin((q.x+.5)*PI);
  float k=clamp(floor(u),0.,2.);float fu=u-k;float e=min(min(fu,1.-fu)/3.,.5-abs(q.y));float c3=mod(k+floor(hs*3.),3.);v=(c3<1.?.10:c3<2.?.52:.93)+mot*.04*gr;
  h=pow(clamp(fu*(1.-fu)*4.*(1.-4.*q.y*q.y),0.,1.),.38)*1.4+gnd(p*85.+gSd.xy).x*.05*gr;oc=mix(.35,1.,smoothstep(0.,.018*W+A,e));return G(clamp(v,0.,1.),h,1.,oc);
}`;

GLSL.GEN.gems = `
/* a cut stone is the lower envelope of facet planes; the facet index and its slope drive colour and the fake refraction */
float gmCut(vec2 q,int cut,float tw,float cap,out vec3 fc){
  float best=cap;fc=vec3(0.,0.,.5);int n=cut==0?8:cut==1?4:cut==2?6:cut==3?4:3;float fn=float(n);
  for(int k=0;k<3;k++){int N=(cut==0&&(k==0||cap>1.))?16:(cut==1?8:n);float s=k==0?1.25:k==1?.80:.48;float r=k==0?1.:k==1?1.12:1.42;float of=cut==1?0.:(k==1?0.:.5)*(k==0&&cut!=0?0.:1.);
    if(cut==2||cut==4)of=k==1?.5:0.;if(cut==3)of=k==0?0.:k==1?.5:0.;
    for(int i=0;i<16;i++){if(i>=N)break;float a=TAU*(float(i)+of)/float(N)+tw;vec2 d=vec2(cos(a),sin(a));float e=1.;if(cut==1){e=1.22*abs(cos(a-tw))+.86*abs(sin(a-tw));if(mod(float(i),2.)>.5)e-=.24;}else if(cut==3)e=k==1?1.12:.92;else if(cut==4)e=k==1?.92:.72;
      float h=s*(r*e-dot(q,d));if(h<best){best=h;fc=vec3(-s*d,h11(float(k)*7.3+float(i)*1.7+3.));}}}
  return best;
}
G gmGem(vec2 q,float sz,int cut,float hs,float A){
  vec3 f;float h=gmCut(q,cut,0.,.42,f);if(h<-A*2.)return G(0.,0.,0.,1.);
  float a=smoothstep(-A,A,h);float fire=p_gmFire;vec3 b;vec2 rq=q*.92+f.xy*.34;float bh=gmCut(rq*1.02,cut,cut==1||cut==3?0.:PI/8.,9.,b);vec3 b2;gmCut(-rq*.7+b.xy*.22,cut,cut==1||cut==3?PI/4.:.2,9.,b2);
  float lit=dot(f.xy,vec2(-.55,.62));float br=b.z*.55+b2.z*.45;br=smoothstep(.12,.88,br);float ang=.5+.5*dot(normalize(b.xy+1e-4),vec2(.6,-.8));br=mix(br,br*ang*1.7,.6);
  float ed=smoothstep(0.,.05,h);float oc=mix(.75,.34+1.42*br,fire)+lit*.38;float sp=smoothstep(.80,.95,b.z*.6+b2.z*.5)*fire;
  float v=hs+(b.z-.5)*.13*fire+(f.z-.5)*.05;v=mix(v,1.,sp*.30);oc=mix(oc,1.9,sp*.8)*mix(.45,1.,ed)*(.82+.36*f.z);
  return G(clamp(v,0.,1.),h*sz*1.5,a,clamp(oc,.08,2.));
}
G gen(vec2 p){
  int m=int(p_gmMode+.5);int pc=int(p_gmCut+.5);
  if(m==2){float R=.44;float A=(gPx*1.3+gSoft)/R;int cut=pc>4?int(floor(h11(gSd.x)*5.)):pc;vec2 q=rot(gSd.y+.2)*p/R;return gmGem(q,1.,cut,.42,A);}
  if(m==1){float S=6.;float A=(gPx*1.3+gSoft)*S/.5;vec2 x=p*S+floor(gSd.xy);const vec2 s=vec2(1.,1.7320508);vec4 hC=floor(vec4(x,x-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(x-hC.xy*s,x-(hC.zw+.5)*s);bool b=dot(h.xy,h.xy)<dot(h.zw,h.zw);vec2 f=b?h.xy:h.zw;vec2 id=b?hC.xy:hC.zw+.5;
    float hs=h21(id+gSd.yz);int cut=pc>4?0:pc;G g=gmGem(rot(hs*6.)*f/.485,.5,cut,.15+.65*mix(hs,clamp(.5+.8*gnd(id*.23+gSd.zx).x,0.,1.),p_gmCoh),A);
    float dt=1.;for(int i=0;i<2;i++){vec2 c=f-vec2(0.,i==0?.5774:-.5774);dt=min(dt,length(c));}float bd=1.-smoothstep(.07-A*.5,.07+A*.5,dt);if(bd>0.){g.v=mix(g.v,.93,bd);g.h=mix(g.h,.35*sqrt(max(1.-dt*dt/.0049,0.)),bd);g.o=mix(g.o,1.,bd);g.a=max(g.a,bd);}
    g.v=mix(.06,g.v,g.a);g.o=mix(.6,g.o,g.a);g.a=1.;return g;}
  G g=G(0.,0.,0.,1.);
  for(int L=0;L<3;L++){float fl=float(2-L);float S=2.1*pow(1.55,fl);vec2 x=p*S+gSd.xy+fl*13.7;vec2 id=floor(x),f=x-id-.5;float h0=h21(id+gSd.yz+fl*3.);if(h0>p_gmFill)continue;float h1=h21(id*1.7+gSd.zx+fl);float sz=.27+.15*h1;vec2 of=(h22(id+gSd.zy+fl)-.5)*(1.-sz*2.05);
    float A=(gPx*1.3+gSoft)*S/sz;int cut=pc>4?int(floor(h21(id*2.3+gSd.xz)*5.)):pc;float c=mix(h1,clamp(.5+.8*gnd(id*.4+gSd.zx).x,0.,1.),p_gmCoh);vec2 q=rot(h0*40.)*(f-of)/sz*(cut==1?1.18:cut==4?.86:1.);
    G k=gmGem(q,sz/S*4.,cut,.12+.72*c,A);float sd=length(f-of-vec2(.06,-.08))/sz;
    g.v=mix(g.v,k.v,k.a);g.h=mix(g.h,k.h,k.a);g.o=mix(g.o,k.o,k.a);g.a=max(g.a,k.a);}
  return g;
}`;

GLSL.GEN.potions = `
float poB(vec2 q,int t,out float nk){
  float b;nk=.62;if(t==0)b=length(q-vec2(0.,.285))-.265;
  else if(t==1){float y=clamp((q.y-.04)/.50,0.,1.);float w=mix(.33,.075,y);b=max((abs(q.x)-w)*.86,max(.045-q.y,q.y-.58));b-=.012;}
  else if(t==2){b=sdBox(q-vec2(0.,.35),vec2(.055,.235))-.10;}
  else if(t==3){b=smin(length(q-vec2(0.,.245))-.225,length(q-vec2(0.,.50))-.125,.10);}
  else b=sdBox(q-vec2(0.,.285),vec2(.215,.215))-.045;
  float n=sdBox(q-vec2(0.,.63),vec2(.062,.13));b=smin(b,n,.07);b=max(b,-q.y+.012);return min(b,sdBox(q-vec2(0.,.765),vec2(.083,.010))-.016);
}
G gen(vec2 p){
  float S=2.9;vec2 x=p*S;float RH=1.16;float A=(gPx*1.3+gSoft)*S;float row=floor(x.y/RH+.35);float y=x.y-(row-.35)*RH;x.x+=h11(row*3.1+gSd.x)*7.;float W=.80;float c=floor(x.x/W);float fx=x.x-(c+.5)*W;vec2 id=vec2(c,row);
  float h0=h21(id+gSd.yz),h1=h21(id*1.7+gSd.zx),h2=h21(id*2.3+gSd.xz);int t=int(floor(h0*5.));float sc=.86+.22*h1;
  G g=G(0.,0.,0.,1.);
  float pl=smoothstep(-A,A,-y)*smoothstep(-A,A,y+.085);float gr=gnd(vec2(x.x*1.5,y*40.)+row*7.).x;g.v=.11+gr*.05+.05*smoothstep(-.03,-.004,y);g.a=pl;g.h=pl*.4+smoothstep(-.02,.0,y)*.3*pl;g.o=.8+.5*smoothstep(-.03,-.005,y);
  if(h2>p_poFill)return g;
  vec2 q=vec2(fx,y)/sc;float nk;float d=poB(q,t,nk);float a2=A/sc;
  float ck=sdBox(q-vec2(0.,.838),vec2(.048+.012*clamp((q.y-.80)*12.,0.,1.),.052))-.010;float cm=smoothstep(a2,-a2,ck)*step(.775,q.y);if(cm>0.){g.v=mix(g.v,.30+gnd(q*vec2(50.,60.)+c).x*.10,cm);g.h=mix(g.h,.9,cm);g.a=max(g.a,cm);g.o=mix(g.o,1.-abs(q.x)*5.,cm);}
  float in1=smoothstep(a2,-a2,d);if(in1<=0.){float gl=p_poGlow*.26*exp(-max(d,0.)*13.)*smoothstep(.40,.27,abs(fx))*smoothstep(1.0,.80,y)*(1.-g.a);if(y>0.){g.v=mix(.35+.55*h1,g.v,g.a);g.a=max(g.a,gl);}return g;}
  float w=.020;float lv=.28+.30*h2/max(p_poFill,.01);lv+=.010*sin(q.x*16.+gZ*2.+h1*9.);float hue=.32+.58*h1;
  float liq=smoothstep(a2,-a2,d+w)*smoothstep(a2,-a2,q.y-lv);float dp=clamp(-d*3.,0.,1.);
  float bub=0.;for(int L=0;L<2;L++){float bs=16.+float(L)*13.;vec2 bx=vec2(q.x,q.y-gZ*.05*(1.+float(L)))*bs+id*3.7;vec2 bi=floor(bx),bf=bx-bi-.5;float bh=h21(bi+gSd.xy+float(L)*5.);if(bh<p_poBubble*.42){float br=.12+.30*h21(bi*1.3+2.);float bd=length(bf-(h22(bi)-.5)*.35);bub=max(bub,(1.-smoothstep(br-a2*bs,br+a2*bs,bd))*(.35+.65*smoothstep(br*.45,br,bd)));}}
  float sw=gnd(q*vec2(6.,9.)+id*3.+vec2(0.,gZ*.2)).x;float lvv=hue+sw*.10-(1.-dp)*.10+bub*.16*step(q.y,lv);float men=liq*smoothstep(.022,.0,lv-q.y);lvv+=men*.12;
  float wall=in1*(1.-smoothstep(a2,-a2,d+w));float al=max(max(liq*.96,wall*.62),in1*.10);float v=mix(.97,lvv,liq);float o=mix(1.,.72+1.05*dp*(.50+.55*p_poGlow)+bub*.35,liq);
  float hl=smoothstep(.012,.0,abs(d+.062)-.012)*step(q.x,-.015)*smoothstep(.10,.18,q.y)*smoothstep(.66,.50,q.y);float h22x=smoothstep(.008,.0,abs(d+.055)-.006)*step(.015,q.x)*smoothstep(.06,.10,q.y)*smoothstep(.26,.18,q.y);hl=max(hl*.85,h22x*.55);
  v=mix(v,1.,hl);o=mix(o,1.35,hl);al=max(al,hl*.9);
  float cov=in1;g.v=mix(g.v,v,al);g.o=mix(g.o,o,al);g.a=max(g.a*(1.-cov)+al*cov,al);g.h=mix(g.h,sqrt(clamp(-d*4.5,0.,1.))*.9,cov);
  return G(clamp(g.v,0.,1.),g.h,clamp(g.a,0.,1.),clamp(g.o,0.,2.));
}`;

GLSL.GEN.keys = `
const int kyF[30]=int[30](11131,23549,31143,27565,29842,23186,23407,29847,11114,27556,11245,14478,27502,31140,14699,23533,4714,23469,18727,11131,29351,23213,14627,23402,27566,27501,24557,11245,31143,14478);
G gen(vec2 p){
  int m=int(p_kyMode+.5);
  if(m==0){
    float S=8.;float A=(gPx*1.3+gSoft)*S;float Y=p.y/1.24+.5;float row=floor(Y);float y=Y-row;float X=p.x*S+floor(gSd.x)*7.+row*4.;float oc=floor(X/7.);float mx=X-oc*7.;float k=floor(mx);float f=mx-k;vec2 kid=vec2(oc*7.+k,row);
    float pr=step(h21(kid+gSd.yz),p_kyPress);float sw=.5+.5*sin((oc*7.+k)*.24+gSd.y);float tv=mix(.94,.22+.70*fract((oc*7.+k)/14.+gSd.z*.1),p_kyTint);tv=mix(tv,.55,pr*(1.-p_kyTint)*.9);
    float e=min(f,1.-f);float yb=y*1.24*S;float v=tv+(h21(kid+3.)-.5)*.03;float h=smoothstep(.0,.055,min(e,yb*.6))*.9-pr*.35;float o=mix(.10,1.,smoothstep(.012-A,.012+A,min(e,yb)));o*=1.-.10*smoothstep(.45,.95,y)-pr*.10;
    float b=floor(mx+.5);float has=(b==1.||b==2.||b==4.||b==5.||b==6.)?1.:0.;
    float of=b==1.?-.07:b==2.?.07:b==4.?-.11:b==6.?.11:0.;float dx=mx-b-of;float by=.355;float hw=.285;float dd=max(abs(dx)-hw,(by-y)*1.24*S)*1.;
    if(has>.5){float prb=step(h21(vec2(oc*7.+b,row)+gSd.zx),p_kyPress*.7);float sh=smoothstep(.16,-.02,max(abs(dx-.09)-hw,(by-y)*1.24*S-.07));o*=1.-.55*sh;float bm=smoothstep(A,-A,dd);
      float in2=min(hw-abs(dx),(y-by)*1.24*S);float fr=smoothstep(.62,.50,(y-by)*1.24*S);float sd=smoothstep(.0,.07,hw-abs(dx));float bv=mix(.045,.10+.55*fract((oc*7.+b)/14.+.5),p_kyTint*.55);bv=mix(bv,.5,prb*(1.-p_kyTint)*.7);
      v=mix(v,bv,bm);h=mix(h,2.3*min(sd,1.)-fr*1.5-prb*.5,bm);o=mix(o,mix(.55,1.,sd)*(1.+.8*fr),bm);}
    float fl=smoothstep(.972-A*.1,.972+A*.1,y);v=mix(v,.40,fl);h=mix(h,1.2,fl);o=mix(o,.75+.3*gnd(p*160.).x,fl);
    return G(clamp(v,0.,1.),h,1.,clamp(o,0.,1.6));}
  float S=6.4;float A=(gPx*1.3+gSoft)*S;vec2 x=p*S+vec2(floor(gSd.x)*10.,floor(gSd.y)*3.);float r=floor(x.y);float fy=x.y-r-.5;x.x+=mod(r,3.)*.25+floor(r/3.)*.5;
  float pr=floor(x.x/2.);bool wide=h21(vec2(pr,r)+gSd.yz)<p_kyPress*.6;float c=wide?pr*2.:floor(x.x);float wd=wide?2.:1.;float fx=x.x-c-wd*.5;vec2 kid=vec2(c,r);
  float hs=h21(kid+gSd.zx);float grp=clamp(.5+.8*gnd(kid*.13+gSd.xy).x,0.,1.);float b1=sdBox(vec2(fx,fy),vec2(wd*.5-.045,.455)-.10)-.10;vec2 tq=vec2(fx,fy-.045);float b2=sdBox(tq,vec2(wd*.5-.150,.325)-.10)-.10;
  float o1=smoothstep(A,-A,b1),o2=smoothstep(A,-A,b2);float sl=clamp(-b1/.11,0.,1.);float capv=mix(wide?.32:.72,.12+.80*mix(grp,hs,.25),p_kyTint);
  float gl=p_kyGlow*(.55+.45*sin(x.x*.35+x.y*.5+gZ));float v=mix(.05,.90,gl*.75*exp(-max(b1,0.)*14.)*(1.-o1));v=mix(v,capv,o1);float o=mix(1.,.62+.30*sl+.12*sign(fy),o1);o=mix(o,1.06-.10*length(tq),o2);
  float h=o1*(.25+.9*sl);float ds=dot(tq,tq);h=mix(h,1.30+ds*.55,o2);
  if(p_kyLegend>.0){float lg=0.;if(wide){lg=1.-smoothstep(.028-A,.028+A,sdBox(tq-vec2(0.,-.02),vec2(.28,.0)));}
    else{int ix=int(mod(2.-mod(r,3.),3.))*10+int(mod(c,10.));int bits=kyF[ix];vec2 q=(tq-vec2(-.115,.115))/.062;float cx=floor(q.x+1.5),cy=floor(2.5-q.y);vec2 cf=vec2(q.x+1.5-cx,2.5-q.y-cy);float A3=A/.062;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float gx=cx+float(i),gy=cy+float(j);if(gx<0.||gx>2.||gy<0.||gy>4.)continue;int sh=14-(int(gy)*3+int(gx));if(((bits>>sh)&1)==1)lg=max(lg,smoothstep(.12+A3,.12-A3,sdBox(cf-vec2(float(i),float(j))-.5,vec2(.40))));}}
    float lv=capv>.55?.05:.97;v=mix(v,lv,lg*o2*p_kyLegend);o=mix(o,1.,lg*o2);}
  return G(clamp(v,0.,1.),h,1.,clamp(o,0.,1.6));
}`;

GLSL.GEN.farm = `
float faL(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
float faG(vec2 q,float s){return gnd(vec2(q.x*70.,q.y*2.5)+s*9.).x*.6+gnd(vec2(q.x*190.,q.y*5.)+s*4.).x*.4;}
G gen(vec2 p){
  int m=int(p_faMode+.5);float A=gPx*1.3+gSoft;float D=p_faDetail;
  if(m==0){
    float gy=-.24;vec2 q=p-vec2((h11(gSd.x)-.5)*.35,0.);float ax=abs(q.x);G g=G(0.,0.,0.,1.);float si=h11(gSd.y)<.5?-1.:1.;
    vec2 s=q-vec2(si*.395,0.);float st=.115;float cap=length(vec2(s.x,(s.y-st)*1.25))-.072;float sb=max(abs(s.x)-.072,max(gy-s.y,s.y-st));float sd=min(sb,max(cap,st-s.y));float sm=smoothstep(A,-A,sd);float hp=1.-smoothstep(.0014,.0014+A,abs(fract(s.y*26.)-.5)/26.);
    g.v=mix(g.v,s.y>st?.86:.70-hp*.14*step(s.y,st),sm);g.a=max(g.a,sm);g.h=mix(g.h,sqrt(max(1.-s.x*s.x/.0052,0.)),sm);g.o=mix(g.o,.55+.6*sqrt(max(1.-s.x*s.x/.0052,0.)),sm);
    float ry=ax<.185?mix(.250,.165,ax/.185):mix(.165,.045,(ax-.185)/.085);float sl=ax<.185?.46:1.41;float dr=(q.y-ry)/sqrt(1.+sl*sl);float wall=max(max(dr,ax-.262),gy-q.y);float wm=smoothstep(A,-A,wall);
    float bd=q.x*46.*D;float bi=floor(bd);float bf=abs(fract(bd)-.5);float ba=A*46.*D;float bv=.42+(h11(bi+gSd.z)-.5)*.07+faG(q,bi)*.04;float bo=mix(1.,mix(.55,1.,smoothstep(.5,.44-ba,bf)),smoothstep(.6,.2,ba));
    g.v=mix(g.v,bv,wm);g.a=max(g.a,wm);g.h=mix(g.h,.8+.1*bo,wm);g.o=mix(g.o,bo*(1.-.35*smoothstep(.05,.0,-dr)),wm);
    float tr=9.;tr=min(tr,max(abs(ax-.257)-.006,max(gy-q.y,dr)));vec2 dq=vec2(ax,q.y-gy);float dw=.105,dh=.185;float door=max(ax-dw,dq.y-dh);
    float dm=smoothstep(A,-A,door)*wm;g.v=mix(g.v,bv-.05,dm);float fr=max(abs(max(ax-dw,dq.y-dh))-.0055,-dq.y);tr=min(tr,fr);tr=min(tr,max(ax-.0045,max(dq.y-dh,-dq.y)));
    vec2 hq=vec2(abs(ax-.055),dq.y);float xb=min(faL(vec2(ax,dq.y),vec2(.008,.006),vec2(.100,.179)),faL(vec2(ax,dq.y),vec2(.100,.006),vec2(.008,.179)))-.0050;tr=min(tr,max(xb,door));
    vec2 lq=vec2(ax,q.y-.112);float lo=max(lq.x-.036,abs(lq.y)-.036);float lm=smoothstep(A,-A,lo);g.v=mix(g.v,.05,lm*wm);tr=min(tr,abs(lo)-.0055);tr=min(tr,max(min(faL(lq,vec2(0.,-.0),vec2(.036,.036)),faL(lq,vec2(0.,0.),vec2(.036,-.036)))-.0035,lo));
    float tm=smoothstep(A,-A,tr)*step(gy-A,q.y);g.v=mix(g.v,.97,tm);g.a=max(g.a,tm);g.h=mix(g.h,1.15,tm);g.o=mix(g.o,1.,tm);
    float rf=max(abs(dr-.006)-.0125,ax-.285);float rm=smoothstep(A,-A,rf);g.v=mix(g.v,.10,rm);g.a=max(g.a,rm);g.h=mix(g.h,1.4,rm);g.o=mix(g.o,1.,rm);
    return G(clamp(g.v,0.,1.),g.h,clamp(g.a,0.,1.),g.o);}
  if(m==1){
    float bw=.085/D;float X=p.x+gSd.x;float bi=floor(X/bw);float fx=X-(bi+.5)*bw;float gr=faG(vec2(X,p.y),bi);float v=.42+(h11(bi*1.7+gSd.y)-.5)*.14+gr*.09;float wr=smoothstep(.1,.6,gnd(vec2(X*14.,p.y*1.2)+gSd.xy).x*.6+gr*.7);v=mix(v,v*.62,wr*.55);
    float e=bw*.5-abs(fx);float o=mix(.22,1.,smoothstep(.0010,.0035+A,e));float h=smoothstep(0.,.008,e)*.5+gr*.10;
    vec2 T=vec2(1.02,1.12);vec2 q=p+vec2(gSd.y*.0,0.);float px=floor(q.x/T.x+.5);q.x-=px*T.x;vec2 hs=vec2(.455,.47);float w=.040;
    float br=min(faL(q,-hs,hs),faL(q,vec2(-hs.x,hs.y),vec2(hs.x,-hs.y)))-w;br=max(br,max(abs(q.x)-hs.x,abs(q.y)-hs.y));float fr=abs(max(abs(q.x)-hs.x,abs(q.y)-hs.y))-w;fr=max(fr,-9.);
    bool top1=faL(q,-hs,hs)<w;float d1=faL(q,-hs,hs)-w,d2=faL(q,vec2(-hs.x,hs.y),vec2(hs.x,-hs.y))-w;d1=max(d1,max(abs(q.x)-hs.x,abs(q.y)-hs.y));d2=max(d2,max(abs(q.x)-hs.x,abs(q.y)-hs.y));
    float all=min(min(d1,d2),fr);o*=1.-.45*smoothstep(.030,-.002,all-.004+(q.x-q.y)*.0);
    for(int i=0;i<3;i++){float d=i==0?d2:i==1?d1:fr;float mk=smoothstep(A,-A,d);if(mk<=0.)continue;vec2 dr=i==0?normalize(vec2(hs.x,-hs.y)):i==1?normalize(hs):(abs(q.x)-hs.x>abs(q.y)-hs.y?vec2(0.,1.):vec2(1.,0.));vec2 lc=vec2(dot(q,vec2(dr.y,-dr.x)),dot(q,dr));float g2=faG(lc,float(i)+px*3.);float pe=smoothstep(.28,.50,g2*.8+gnd(p*9.+gSd.xy).x*.5);
      v=mix(v,mix(.95+g2*.06,.45,pe*.55),mk);h=mix(h,1.1+float(i)*.35+g2*.08+.35*smoothstep(0.,.006,-d),mk);o=mix(o,mix(.45,1.,smoothstep(0.,.004+A,-d)),mk);}
    return G(clamp(v,0.,1.),h,1.,o);}
  G g=G(0.,0.,0.,1.);
  for(int L=0;L<5;L++){float fl=float(L)/4.;float S=mix(26.,8.5,fl)*D;float yb=mix(-.05,-.62,fl);float X=p.x*S+gSd.x*3.+fl*31.7;float c0=floor(X);float aS=A*S;
    float ft=yb+mix(.10,.26,fl)+.05*gnd(vec2(p.x*3.,fl*7.)+gSd.xy).x;float gd=smoothstep(.10,-.06,p.y-ft);if(gd>0.){float sk=gnd(vec2(X*2.6+p.y*3.*p_faWind,p.y*1.6+fl*5.)).x*.6+gnd(vec2(X*6.5+p.y*5.*p_faWind,p.y*2.5)).x*.4;float dn=clamp((ft-p.y)*2.2,0.,1.);g.v=mix(g.v,mix(.50,.26,fl)-dn*.16+sk*.13,gd);g.o=mix(g.o,mix(1.,.55,dn)*(1.+sk*.35),gd);g.a=max(g.a,gd);g.h=mix(g.h,fl*.5+sk*.3,gd);}
    for(int i=-2;i<=2;i++){float c=c0+float(i);float h1=h21(vec2(c,fl*9.)+gSd.yz),h2=h21(vec2(c*1.7,fl*5.)+gSd.zx);if(h1>.92)continue;float top=yb+mix(.27,.72,fl)*(.82+.36*h2);float t=(p.y-yb)/(top-yb);if(t>1.32)continue;
      float bend=((h1-.5)*1.5+.95*sin(c*.37/S*8.+gZ*.8+p.y*2.)+.55)*p_faWind;float x0=c+.5+(h2-.5)*.7;float tt=max(t,0.);float dx=X-x0-bend*tt*tt;float sl=2.*bend*tt/((top-yb)*S);dx/=sqrt(1.+sl*sl);float lit=.5+.5*clamp(dx*3.+.3,-1.,1.);
      float sw=.045;float stm=(1.-smoothstep(sw-aS,sw+aS,abs(dx)))*step(t,.72);float u=(t-.62)/.38;float v=0.,al=0.,h=0.,o=1.;float base=mix(.62,.34,fl);
      if(stm>0.){al=stm;v=base-.10;h=.3;}
      if(u>0.){float K=9.;float side=dx<0.?0.:.5;float kk=u*K+side;float ki=floor(kk);float kf=kk-ki-.5;float pw=.30*pow(clamp(1.-abs(u*2.-.92),0.,1.),.45);vec2 kq=vec2((abs(dx)-pw*.50)/(pw*.62+.001),kf*1.05-(abs(dx)-pw*.5)*.9);float kd=length(kq*vec2(1.,1.35))-.72;float ka=smoothstep(aS*5.,-aS*5.,kd)*step(u,1.02)*step(.5,ki);
        if(ka>0.){al=max(al,ka);v=mix(v,base+.16+.10*(h2-.5)+.14*lit-.12*smoothstep(-.35,.0,kd),ka);h=mix(h,sqrt(clamp(-kd*1.4,0.,1.)),ka);}
        float aw=0.;for(int j=0;j<5;j++){float fj=float(j)-2.;float ox=fj*(.09+.14*max(u-.15,0.));float ad=abs(dx-ox-fj*.02);float ww=.012;float en=smoothstep(1.80+.1*fj*fj*-1.,1.10,u)*step(.25,u);aw=max(aw,(1.-smoothstep(ww-aS,ww+aS,ad))*en*mix(1.,.6,smoothstep(.0,.3,aS*3.)));}
        float na=aw*.8*(1.-ka);v=mix(v,base+.28,na*(1.-al));al=max(al,na);}
      if(al>0.){g.v=mix(g.v,v,al);g.h=mix(g.h,h+fl,al);g.a=max(g.a,al);g.o=mix(g.o,mix(1.05,.70+.45*smoothstep(-.2,.9,t),fl),al);}}}
  return G(clamp(g.v,0.,1.),g.h,g.a,g.o);
}`;

GLSL.GEN.sketch = `
float skT(vec2 p){
  int f=int(p_skField+.5);float v;
  if(f==0){float w=p.y*1.6+p.x*.7+gnd(p*1.1+gSd.xy).x*.95+gnd(p*2.4+gSd.yz).x*.25;v=.5+.5*sin(w*7.);v=v*.85+.10+gnd(p*1.7+gSd.zx).x*.15;}
  else if(f==1){v=.80-.25*smoothstep(-.1,-.5,p.y);float gy=-.10;for(int i=0;i<4;i++){float fi=float(i);vec2 h=h22(vec2(fi*3.7+gSd.x,gSd.y));float R=.12+.13*h11(fi+gSd.z);vec2 c=vec2((fi-1.5)*.42+(h.x-.5)*.18,gy-.20+R*.9-h.y*.14);vec2 s=(p-c-vec2(R*.75,-R*.92))/vec2(R*1.45,R*.26);v=mix(v,.10,smoothstep(1.15,.55,length(s)));vec2 q=(p-c)/R;float d=dot(q,q);if(d<1.){vec3 n=vec3(q,sqrt(1.-d));float l=dot(n,normalize(vec3(-.55,.65,.5)));v=clamp(.16+.84*smoothstep(-.35,1.,l),0.,1.);v+=.14*smoothstep(.6,1.,d)*step(l,.1);}}}
  else if(f==2){v=.92-.10*smoothstep(.1,.5,p.y);for(int L=0;L<5;L++){float fl=float(L);float y=.22-fl*.135+.16*gnd(vec2(p.x*(1.5+fl*.3)+gSd.x+fl*7.,fl)).x+.05*gnd(vec2(p.x*5.+fl*3.,gSd.y)).x+.018*gnd(vec2(p.x*17.,fl*2.)).x;float d=y-p.y;if(d>0.){float sl=gnd(vec2(p.x*3.5+p.y*2.+fl*5.,p.y*4.)+gSd.yz).x;v=.72-fl*.09+smoothstep(0.,.20,d)*.26+sl*.42;v=mix(.12,v,smoothstep(0.,.008,d)*.5+.5);}}}
  else v=clamp((fbm(vec3(p*1.5,gZ*.2)+gSd,5.,2.,.5,0)-.5)*2.4+.52,0.,1.);
  return clamp((v-.5)*p_skContrast+.5,0.,1.);
}
G gen(vec2 p){
  int m=int(p_skMode+.5);float A=gPx*1.2+gSoft;float ink=0.;float tooth=gnd(p*170.+gSd.xy).x*.55+gnd(p*330.+gSd.yz).x*.45;
  if(m==0){
    float t=skT(p);float N=46.*p_skDense;for(int i=0;i<5;i++){float fi=float(i);float an=.80+(i==0?0.:i==1?1.45:i==2?.62:i==3?2.2:1.05);vec2 d=vec2(cos(an),sin(an));vec2 nr=vec2(-d.y,d.x);vec2 q=p+p_skWobble*.010*vec2(gnd(p*3.+fi*7.).x,gnd(p*3.+fi*7.+4.).x);float s=dot(q,nr)*N+fi*.37;float id=floor(s);float al=dot(q,d);
      s+=p_skWobble*.35*(gnd(vec2(al*2.2,id*3.1+fi*9.)).x);id=floor(s);float th=.86-fi*.165;float dk=clamp((th-t)*3.2,0.,1.);if(dk<=0.)continue;float ds=abs(s-id-.5)/N;float pr=.65+.6*gnd(vec2(al*4.,id*1.7+fi*5.)).x;float w=.0042*p_skPen*(.30+.70*dk)*pr/sqrt(p_skDense);float gate=smoothstep(-.55,-.35,gnd(vec2(al*1.6+id*7.3,id+fi*3.)).x);
      ink=max(ink,(1.-smoothstep(w-A,w+A,ds))*gate*smoothstep(0.,.10,dk));}
    ink*=.90+.10*tooth;}
  else if(m==1){
    float t=skT(p+.006*vec2(gnd(p*9.).x,gnd(p*9.+3.).x));vec2 sq=rot(.70+.35*gnd(p*1.3+gSd.zx).x)*p;float st=gnd(sq*vec2(4.,70.*p_skDense)+gSd.xy).x*.6+gnd(sq*vec2(7.,150.*p_skDense)+gSd.yz).x*.4;float bl=gnd(sq*vec2(1.5,9.)+gSd.zy).x;
    float dk=(.78-t)*1.35*p_skPen+st*.30*(1.-t*.4)+bl*.16*p_skWobble;ink=smoothstep(-.10,1.02,dk+tooth*.55)*.94;float sm=clamp((.80-t)*.75,0.,1.)*.45;ink=max(ink,sm+tooth*.05);}
  else{
    float N=64.*p_skDense;for(int L=0;L<2;L++){vec2 x=rot(.4+float(L)*.8)*p*N*(1.+float(L)*.0)+float(L)*17.;vec2 id=floor(x);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=id+vec2(i,j);vec2 ct=c+.5+(h22(c+gSd.xy+float(L)*5.)-.5)*.85;vec2 wp=rot(-(.4+float(L)*.8))*((ct-float(L)*17.)/N);float t=skT(wp);float r=.44*p_skPen*pow(clamp(1.-t-float(L)*.38,0.,1.),.75);if(r<.05)continue;float d=length(x-ct);ink=max(ink,1.-smoothstep(r-A*N,r+A*N,d));}}}
  float hue=clamp(.20+.34*gnd(p*1.2+gSd.zy).x,0.,.55)*p_skTint;float v=mix(1.-.035*(.5+tooth*.5),hue,ink);
  return G(clamp(v,0.,1.),tooth*.22-ink*.05,p_skCut>.5?ink:1.,1.);
}`;

GLSL.GEN.concrete = `
G gen(vec2 p){
  int m=int(p_ccMode+.5);float A=gPx*1.3+gSoft;float n1=fbm2(p*1.6+gSd.xy,5)-.5,n2=gnd(p*vec2(7.,2.2)+gSd.yz).x,sp=gnd(p*150.).x*.5+gnd(p*320.+3.).x*.5;float cl=fbm2(p*7.+gSd.zx,4)-.5;
  float v=.56+n1*.62*p_ccStain+cl*.20*p_ccStain+sp*.055;float h=cl*.10+sp*.05;float o=1.;float s=gSd.x;
  if(m==1){
    float H=.105;float r=floor(p.y/H);float fy=p.y-(r+.5)*H;float hs=h11(r*1.7+s);float L=1.6;float bx=p.x+hs*5.;float bi=floor(bx/L);float ex=min(bx-bi*L,(bi+1.)*L-bx);float id=hs*9.+bi*3.1;
    float g=gnd(vec2(p.x*1.3+id*5.,fy*60.+gnd(vec2(p.x*2.,id)).x*3.)).x*.6+gnd(vec2(p.x*4.+id,fy*150.)).x*.4;v+=(h11(id)-.5)*.16+g*.09;h+=g*.30+(h11(id+3.)-.5)*.35;float e=min(H*.5-abs(fy),ex);float fin=exp(-e*e*90000.);h+=fin*.45;v+=fin*.07;o*=1.-.30*smoothstep(.010,.002,e)*(1.-fin);}
  if(m==2){float st=smoothstep(-.1,.6,gnd(vec2(p.x*6.,p.y*.55)+gSd.zy).x+n1*.5);v-=st*.20*p_ccStain*smoothstep(-.6,.5,p.y+.2);
    for(int L=0;L<2;L++){float fl=float(L);vec2 q=p+.05*vec2(gnd(p*5.+fl).x,gnd(p*5.+7.+fl).x)+.015*vec2(gnd(p*19.).x,gnd(p*19.+3.).x);VR r=voro(q*(1.15+fl*1.7)+gSd.yz+fl*5.,1.);float gt=smoothstep(.05,.35,gnd(p*1.7+gSd.xy+fl*9.).x+p_ccCrack-.45);float w=.0030*(1.-fl*.5)*(.4+.8*gt);float d=r.ed/(1.15+fl*1.7);float c=(1.-smoothstep(w-A,w+A,d))*step(.01,gt)*step(.001,p_ccCrack);v=mix(v,.04,c*.9);h-=c*.8;o*=1.-.25*exp(-d*d*20000.)*gt;}}
  for(int L=0;L<2;L++){float fl=float(L);float S=17.+fl*24.;vec2 x=p*S+gSd.xy+fl*11.;vec2 c=floor(x);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=c+vec2(i,j);float hh=h21(k+gSd.yz+fl*3.);if(hh>p_ccPits*.30)continue;vec2 ct=k+.5+(h22(k+gSd.zx)-.5)*.8;float R=(.06+.24*pow(h21(k*1.7+3.),2.5));vec2 q=x-ct;q=rot(hh*50.)*q;q.x*=1.+.6*hh/max(p_ccPits*.30,.01);float d=length(q)*(1.+.25*gnd(q*4.+k).x);float A2=A*S;float ms=1.-smoothstep(R-A2,R+A2,d);v=mix(v,v*.36,ms*.9);h-=ms*(.55+.5*sqrt(max(1.-d*d/(R*R),0.)));o*=1.-.15*exp(-(d-R)*(d-R)*200.);}}
  if(p_ccPanel>.5){vec2 T=vec2(1.24,.62);vec2 q=p+vec2(h11(s+2.)*.6,.31+h11(s+4.)*.2);vec2 id=floor(q/T);vec2 f=q-(id+.5)*T;vec2 e=T*.5-abs(f);float d=min(e.x,e.y);v+=(h21(id+gSd.xy)-.5)*.13;float w=.0042;float j=1.-smoothstep(w-A,w+A,d);v=mix(v,.07,j);h=mix(h,-1.,smoothstep(w*2.4,w,d));o*=1.-.18*exp(-d*60.);
    vec2 tq=vec2(abs(abs(f.x)-T.x*.25),abs(f.y)-T.y*.29);float td=length(tq);float R=.0165;float th=1.-smoothstep(R-A,R+A,td);v=mix(v,.20+.12*smoothstep(.6,1.,td/R),th);h=mix(h,-.9,th);o*=1.-.30*exp(-pow((td-R)*140.,2.))*(tq.y>0.?1.:.4);}
  return G(clamp(v,0.,1.),h,1.,clamp(o,0.,1.4));
}`;

GLSL.GEN.molten = `
G gen(vec2 p){
  int m=int(p_moMode+.5);float A=gPx*1.3+gSoft;float H=p_moHeat;
  if(m==0){
    vec2 q=p*1.7*p_moScale+gSd.xy;vec2 w=vec2(gnd(q*.8+vec2(0.,gZ*.05)).x,gnd(q*.8+5.3).x);q+=w*.75;vec2 w2=vec2(gnd(q*2.6).x,gnd(q*2.6+3.7).x);VR r=voro(q*1.35+w2*.16,.95);float ed=r.ed;
    float rv=gnd(q*.62+gSd.yz).x+.35*gnd(q*1.5+gSd.zx).x;float flow=smoothstep(.62-H*.42,.90-H*.42,rv+.22);
    float rp=q.y*1.1+q.x*.5+w.x*2.6+gnd(q*1.2+9.).x*1.3;float rope=.5+.5*sin(rp*15.);rope=pow(rope,.7);float fin=gnd(q*13.).x*.5+gnd(q*31.).x*.5;
    VR r2=voro(q*4.6+w2*.7+3.1,1.);float cool=clamp(.5+.8*gnd(q*.9+gSd.zy).x,0.,1.);
    float wd=.055*(.45+1.2*cool)*(.4+H);float ht=exp(-ed*ed/(wd*wd))*1.0+.50*exp(-ed/(wd*2.6));ht+=exp(-r2.ed*r2.ed/(.0032*(.3+H)))*.62*smoothstep(.45,.95,cool+H*.25)*smoothstep(.5,.1,ed);ht*=.80+.30*fin;
    float sw=gnd(vec2(rp*1.6,q.x*1.1-gZ*.3)+7.).x*.5+gnd(vec2(rp*5.,q.x*2.4-gZ*.5)).x*.3;float lv=.80+sw*.36-.42*smoothstep(.18,.5,gnd(q*3.3+vec2(gZ*.1,0.)).x+gnd(q*8.).x*.4);
    float v=mix(clamp(ht,0.,1.)*.98,clamp(lv,.12,1.),flow);float cr=(1.-clamp(ht*1.3,0.,1.))*(1.-flow);v=max(v,cr*(.055+.075*rope+.05*fin));
    float h=cr*(.45+.40*rope*smoothstep(.04,.22,ed)+.16*fin+smoothstep(0.,.12,ed)*.5)+flow*(.08*sw);return G(clamp(v,0.,1.),h,1.,1.);}
  if(m==1){
    vec2 x=p*5.2*p_moScale+gSd.xy;x+=.12*vec2(gnd(x*1.7).x,gnd(x*1.7+3.).x);VR r=voro(x,.92);float hs=h21(r.id+gSd.yz);vec2 lc=x-r.c;float dm=smoothstep(0.,.42,r.ed);float fc=gnd(rot(hs*9.)*lc*3.4+r.id*3.).x;VR rc=voro(lc*3.1+r.id*7.,1.);
    float fl=.5+.5*gnd(vec2(hs*50.,gZ*1.2)).x+.0;float heat=clamp(H*1.15*(.35+.95*hs)*(.70+.6*fl)-.10+.55*gnd(p*1.5+gSd.zx).x,0.,1.25);float crk=exp(-rc.ed*rc.ed*170.);
    float face=smoothstep(-.35,.55,fc+gnd(x*7.).x*.35);float glow=heat*mix(1.05,.42,dm)*(.65+.5*face)+crk*.45*heat;glow+=exp(-r.ed*r.ed*140.)*.42*H*(.4+heat);float ash=smoothstep(.10,.55,gnd(x*2.3+9.).x+gnd(x*11.).x*.45)*(1.-smoothstep(.35,.85,heat))*.42*dm;
    float v=clamp(glow,0.,1.);v=max(v,.045+ash*.0);float h=dm*1.1+fc*.45*dm-crk*.18+gnd(x*9.).x*.07;return G(clamp(v+ash*.10,0.,1.),h,1.,1.);}
  if(m==2){
    vec2 q=p*p_moScale;vec2 w=vec2(gnd(q*1.3+gSd.xy).x,gnd(q*1.3+gSd.yz).x);float ld=0.;vec2 lq=q*vec2(3.1,2.6)+gSd.zx+w*.5;VR r=voro(lq,.75);ld=exp(-r.f1*r.f1*5.5)*.9;float t=q.y*.55+w.x*.30+ld*.34*(.4+H)+gnd(q*4.+gSd.zy).x*.045+gnd(q*vec2(2.5,11.)).x*.02;float N=34.;float s=t*N;float a=clamp(length(vec2(dFdx(s),dFdy(s)))*1.1,.02,.5);float f=abs(fract(s)-.5)*2.;float id=floor(s+.5);float th=.30+.35*h11(id*1.3+gSd.x);float ln=smoothstep(th-a-.06,th+a+.06,f);ln=mix(ln,.55,smoothstep(.30,.5,a));
    float v=.24+.58*ln+gnd(vec2(p.x*3.,p.y*150.)).x*.05+(h11(id)-.5)*.10;return G(clamp(v,0.,1.),ln*.30+gnd(p*vec2(5.,160.)).x*.05,1.,1.);}
  vec2 o0=vec2((h11(gSd.x)-.5)*.5,-.30);vec2 q=p-o0;float I=0.,V=0.;float r0=length(q);
  for(int L=0;L<5;L++){float fl=float(L);float gv=.10+.22*h11(fl+gSd.y);vec2 k=q;k.y+=gv*dot(q,q)*1.3;k.x+=.02*gnd(q*3.+fl*5.).x;float r=length(k);float an=atan(k.x,k.y);float N=26.+fl*15.;float a=an/TAU*N+gSd.z+fl*.37;float ai=floor(a);float h1=h21(vec2(ai,fl)+gSd.xy);float R=r*(2.2+fl*.7)-gZ*(.5+.5*h1)+h1*9.;float ri=floor(R),rf=R-ri;float h2=h21(vec2(ai*1.3,ri)+gSd.yz+fl*7.);
    float spread=smoothstep(2.3,.9,abs(an));if(h2>(.62*spread)*(.35+.75*H))continue;float len=.18+.55*h1;float u=(rf-.15)/len;if(u<0.||u>1.)continue;float ctr=(fract(a)-.5-(h21(vec2(ai,ri)+3.)-.5)*.6)*TAU*r/N;float w=.0026*(1.-fl*.12)*(.35+.65*u)*(1.+1.2*h2)*p_moScale;float d=abs(ctr);float fd=smoothstep(1.5,.45,r);
    float c=(1.-smoothstep(w-A,w+A,d))*smoothstep(0.,.25,u)*smoothstep(1.,.93,u)*fd;float g=.36*exp(-d*d/(w*w*16.))*u*smoothstep(1.,.62,u)*fd*smoothstep(.5,.3,abs(fract(a)-.5));float b=max(c,g);if(b>0.){V=mix(V,mix(.52,1.,u*(.5+.5*h1)),b);I=I+b*(1.-I);}}
  float gl=exp(-r0*r0*26.)*.95*H+exp(-r0*4.2)*.40*H;V=mix(max(V,.35+.65*clamp(gl,0.,1.)*step(I,gl)),V,clamp(I/(gl+.001),0.,1.));I=I+gl*(1.-I);
  return G(clamp(V,0.,1.),I*.4,clamp(I,0.,1.),1.);
}`;
