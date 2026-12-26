/* Auralith — fifth generator set: ink, relief, scales, crystal, rope, paint, label, puffy, cavern. */
GLSL.GEN.ink = `
float ikL(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
vec2 ikW(vec2 p,float k){return k*(.010*gnd(p*5.+gSd.xy).yz*.35+.0045*vec2(gnd(p*17.+gSd.yz).x,gnd(p*17.+gSd.zx).x));}
float ikT(vec2 p){return clamp(.72+.75*gnd(p*4.3+gSd.zy).x+.30*gnd(p*14.+gSd.xz).x,.22,1.5);}
float ikTri(float x){return abs(fract(x)-.5)*2.-.5;}
float ikD(vec2 q,int k,float h){
  float r=length(q),a=atan(q.y,q.x);
  if(k==0){float Pt=.150;float u=r/Pt-a/TAU;return max(abs(u-floor(u+.5))*Pt,r-.36);}
  if(k==1){float d=abs(q.y-.26*ikTri(q.x*4.2))*.42;return max(d,abs(q.x)-.37);}
  if(k==2)return abs(sdStar(q,.35,.45));
  if(k==3){float d=9.;for(int i=0;i<3;i++){vec2 c=vec2(float(i)*.24-.24,(i==1?.09:-.07));vec2 e=q-c;float t=clamp((e.y+.10)/.30,0.,1.);d=min(d,abs(length(vec2(e.x,e.y-clamp(e.y,-.07,.17)))-mix(.075,.004,t)));}return d;}
  if(k==4)return min(ikL(q,vec2(-.26,-.28),vec2(.27,.26)),ikL(q,vec2(-.24,.27),vec2(.25,-.29)));
  if(k==5)return min(abs(length(q*vec2(.82,1.25))-.27)*.9,max(r-.085,-r));
  if(k==6){vec2 v0=vec2(.08,.37),v1=vec2(-.20,-.03),v2=vec2(.0,-.01),v3=vec2(-.10,-.37),v4=vec2(.21,.08),v5=vec2(.02,.07);return min(min(min(ikL(q,v0,v1),ikL(q,v1,v2)),min(ikL(q,v2,v3),ikL(q,v3,v4))),min(ikL(q,v4,v5),ikL(q,v5,v0)));}
  if(k==7){float d=abs(r-.34);d=min(d,q.y<-.04?abs(r-.20):9.);d=min(d,min(length(q-vec2(-.11,.09))-.018,length(q-vec2(.12,.10))-.018));return d;}
  if(k==8){float x=q.x+.36;float c=clamp(floor(x/.18),0.,3.);vec2 e=vec2(x-(c+.5)*.18,q.y);float d=e.y<0.?abs(length(e*vec2(1.,.62))-.085):abs(abs(e.x)-.085)+max(e.y-.14,0.);return min(d,ikL(q,vec2(-.38,.15),vec2(.38,.13)));}
  if(k==9)return min(ikL(q,vec2(-.34,-.10),vec2(.33,.06)),min(ikL(q,vec2(.33,.06),vec2(.12,.24)),ikL(q,vec2(.33,.06),vec2(.17,-.18))));
  if(k==10){float d=9.;vec2 pr=vec2(-.40,-.10);for(int i=1;i<=30;i++){float t=float(i)/30.*TAU*3.1;vec2 c=vec2(-.40+t*.041-.10*sin(t),-.10+.17*(1.-cos(t))*(.7+.3*h));d=min(d,ikL(q,pr,c));pr=c;}return d;}
  return abs(sdTri(q,.31));
}
G gen(vec2 p){
  int m=int(p_ikMode+.5);float A=gPx*1.3+gSoft;float W=.0095*p_ikLine;vec2 q=p+ikW(p,p_ikWobble);float tk=ikT(p);
  if(m==0){
    float S=3.3;VR r=voro(q*S+gSd.xy,.85);float d=r.ed/S;float hs=h21(r.id+gSd.yz),h2=h21(r.id*1.7+gSd.zx),h3=h21(r.id*2.9+gSd.zy);float v=.16+.80*hs;float ink=0.;vec2 dr=vec2(cos(h2*TAU),sin(h2*TAU));vec2 lp=q-(r.id*0.);
    if(h3<p_ikFill){float kd=fract(h3*7.31);
      if(kd<.48){float N=9.+floor(h2*5.);float s=dot(lp,dr)*N+.18*sin(dot(lp,vec2(-dr.y,dr.x))*9.+hs*30.);float f=fract(s);float alt=step(.5,f);v=mix(v,fract(hs+.42)*.80+.16,smoothstep(-A*N,A*N,.25-abs(f-.5)));float e=abs(abs(f-.5)-.25)/N;float w=W*.42*tk;ink=max(ink,1.-smoothstep(w-A,w+A,e));}
      else if(kd<.75){float N=15.;vec2 x=rot(h2*3.)*lp*N;vec2 c=floor(x);vec2 f=x-c-.5-(h22(c+hs*9.)-.5)*.28;float R=.24+.08*h21(c+3.);v=mix(v,fract(hs+.45)*.80+.16,1.-smoothstep(R-A*N,R+A*N,length(f)));}
      else {float N=22.;float s=dot(lp,dr)*N;float e=abs(fract(s)-.5)/N;float al=dot(lp,vec2(-dr.y,dr.x));float w=W*.35*tk*smoothstep(-.3,.3,gnd(vec2(al*6.,floor(s)*3.)).x+.1);ink=max(ink,1.-smoothstep(w-A,w+A,e));}}
    float sh=smoothstep(.055,.0,d+gnd(p*7.).x*.02)*.0;float w=W*tk;ink=max(ink,1.-smoothstep(w-A,w+A,d));v=mix(v,0.,ink);return G(v,-ink*.0+(1.-ink)*smoothstep(0.,.04,d)*.25,1.,1.-sh);}
  if(m==1){
    float bend=.10*gnd(vec2(p.x*1.4,p.y*.5)+gSd.xy).x*p_ikWobble+.05*sin(p.x*3.+gSd.x);float N=6.5;float y=(q.y+bend)*N+gSd.y;float b=floor(y);float f=y-b;float off=.5+(h11(b+gSd.z)-.5)*.35*p_ikFill;float k=b*2.+step(off,f);float e=min(min(f,1.-f),abs(f-off))/N;float hs=h11(k*1.37+gSd.x);
    float v=mod(k,2.)<.5?.94:(.24+.52*floor(h11(floor(k*.5)+gSd.y)*3.)/2.);float w=W*tk;float ink=1.-smoothstep(w-A,w+A,e);
    float fs=9.;for(int L=0;L<2;L++){vec2 x=p*vec2(1.5,1.9)*(1.+float(L)*.35)+gSd.zx+float(L)*7.;vec2 c=floor(x);vec2 g=x-c-.5;float h=h21(c+gSd.xy+float(L));if(h>.34)continue;vec2 u=rot(1.35+(h-.17)*2.2)*g;float t=clamp((u.y+.36)/.72,0.,1.);float cx=.10*sin(t*3.+h*20.);float ww=.022*p_ikLine*sin(pow(t,1.4)*PI);fs=min(fs,(max(abs(u.x-cx)-ww,abs(u.y)-.36))/2.4+ (ww<.004?1.:0.));}
    ink=max(ink,smoothstep(A,-A,fs));v=mix(v,0.,ink);return G(v,(1.-ink)*smoothstep(0.,.03,e)*.25,1.,1.);}
  if(m==2){
    vec2 z=rot(.62+gSd.x*.13)*(p+vec2(gnd(p*1.6+gSd.xy).x,gnd(p*1.6+gSd.yz).x)*.13*p_ikWobble);float S=4.6;vec2 st=vec2(1.,.42);VR r=voro(z*S*st+gSd.xy,1.);float hs=h21(r.id+gSd.yz),h2=h21(r.id*1.9+gSd.zx),h3=h21(r.id*2.7+gSd.zy);
    float an=(hs-.5)*2.6;vec2 d=vec2(cos(an),sin(an));vec2 lc=z*S*st+gSd.xy-(r.id+.5);lc.y/=.62;float big=gnd(p*1.15+gSd.zx).x*1.5+gnd(p*2.6+gSd.xz).x*.5;float t=dot(lc,d)*1.25+(h2-.5)*.55+big*.95;float zz=(abs(fract(dot(lc,vec2(-d.y,d.x))*(.9+h3)+hs*3.)-.5)*2.-.5)*(.25+.55*h3);t+=zz;
    float aa=A*S*3.;float gr=(gnd(p*230.+gSd.xy).x*.6+gnd(p*410.).x*.5)*p_ikFill*.50*smoothstep(.25,.75,h2);
    float w=smoothstep(-aa,aa,t-.30+gr);float md=smoothstep(-aa,aa,t+.12+.22*hs+gr*.7);float v=mix(0.,mix(.34,.64,step(.5,h3)),md);v=mix(v,1.,w);
    float e=r.ed/S;float w2=W*.40*smoothstep(-.3,.5,gnd(p*2.+gSd.zy).x+.2);v*=smoothstep(w2-A,w2+A*1.5,e);return G(v,v*.1,1.,1.);}
  float S=4.4;vec2 x=q*S+gSd.xy;vec2 c=floor(x);vec2 f=x-c-.5;float h=h21(c+gSd.yz),h2=h21(c*1.7+gSd.zx),h3=h21(c*2.3+gSd.xy);float v=1.,a=0.;
  if(h3<.35+.65*p_ikFill){float sz=.86+.26*h2;vec2 u=rot((h2-.5)*1.7)*(f-(h22(c+3.)-.5)*.10)/sz;int k=int(floor(h*12.));float d=ikD(u,k,h2)*sz/S;float w=W*.72*mix(1.,tk,.55);a=1.-smoothstep(w-A,w+A,d);float iv=.25*floor(h21(c*3.1+gSd.zy)*3.99);v=p_ikCut>.5?iv:mix(1.,iv,a);}
  return G(v,a*.05,p_ikCut>.5?a:1.,1.);
}`;

GLSL.GEN.relief = `
float reL(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
float reSq(vec2 q){vec2 a=q*q;return pow(dot(a*a,vec2(1.)),.25);}
/* returns distance to the nearest groove centre line, in cell units */
float reTile(vec2 f,float h,float h2,float Pt){
  if(h2<.5)f.x=-f.x;if(fract(h2*4.)<.5)f=vec2(f.y,-f.x);if(fract(h2*8.)<.5)f.y=-f.y;float r=reSq(f);
  if(h<.56){float u=r/Pt-atan(f.y,f.x)/TAU;float n=floor(u+.5);float T=n+atan(f.y,f.x)/TAU;float d=abs(u-n)*Pt;if(T<.75)d=max(d,length(f-vec2(0.,-.75*Pt))*.8);if(r>.40)d=9.;return d;}
  if(h<.74){float u=r/Pt;float n=clamp(floor(u+.5),1.,floor(.40/Pt));float d=abs(u-n)*Pt;return mod(n,2.)<.5?d:max(d,(Pt*.9-abs(f.x))*step(0.,f.y));}
  if(h<.88){vec2 g=abs(f);float u=(g.x+g.y)*.7071;float n=clamp(floor(u/Pt+.5),1.,floor(.36/Pt));return max(abs(u/Pt-n)*Pt,max(g.x,g.y)-.40);}
  float n=clamp(floor(f.x/Pt+.5),-floor(.36/Pt),floor(.36/Pt));return length(vec2(f.x-n*Pt,max(abs(f.y)-.37+.10*mod(abs(n),2.),0.)));
}
float reGl(vec2 q,int k){
  float r=length(q);
  if(k==0)return min(abs(r-.30)-.040,r-.10);
  if(k==1){float d=9.;for(int i=-1;i<=1;i++)d=min(d,abs(q.y-float(i)*.21-.10*(abs(fract(q.x*4.4)-.5)*2.-.5))*.75-.032);return max(d,abs(q.x)-.42);}
  if(k==2)return max(length(q-vec2(0.,-.20))-.38,-.20-q.y);
  if(k==3){float t=clamp((q.y+.22)/.66,0.,1.);float w=.15*sin(pow(t,.75)*PI*.93+.1);float d=max(abs(q.x-.05*t*t)-w,abs(q.y-.11)-.33);d=max(d,-(abs(q.x-.05*t*t+ .02)-.012));return min(d,reL(q,vec2(0.,-.44),vec2(.03,-.18))-.028);}
  if(k==4){float d=abs(length((q-vec2(0.,.22))*vec2(1.25,.95))-.17)-.045;d=min(d,sdBox(q-vec2(0.,-.21),vec2(.045,.23)));return min(d,sdBox(q-vec2(0.,-.02),vec2(.27,.045)));}
  if(k==5){float y=q.y-.06;float al=max(length(vec2(q.x,y+.32))-.48,length(vec2(q.x,y-.32))-.48);float d=abs(al)-.030;d=min(d,length(vec2(q.x,y))-.095);d=min(d,reL(q,vec2(-.06,-.10),vec2(-.14,-.36))-.028);return min(d,reL(q,vec2(.10,-.08),vec2(.36,-.30))-.028);}
  if(k==6){float b=abs(sdBox(q-vec2(0.,.0),vec2(.33,.27)))-.040;return max(b,-sdBox(q-vec2(.0,-.27),vec2(.10,.08)));}
  if(k==7){float t=clamp((q.x+.42)/.80,0.,1.);float d=abs(q.y+.05-.11*sin(t*TAU*1.5)*(1.-t*.4)-.22*smoothstep(.75,1.,t))*.72-.042*(.35+.75*t);d=max(d,abs(q.x)-.40);return min(d,length((q-vec2(.36,.15))*vec2(.8,1.2))-.072);}
  if(k==8){vec2 b=rot(.42)*(q-vec2(-.03,-.02));float d=length(b*vec2(.62,1.25))-.17;d=min(d,length(q-vec2(.18,.25))-.095);d=min(d,reL(q,vec2(.12,.08),vec2(.17,.22))-.075);d=min(d,reL(q,vec2(.24,.25),vec2(.36,.20))-.026);d=min(d,reL(q,vec2(-.20,-.12),vec2(-.40,-.24))-.045);d=min(d,reL(q,vec2(.0,-.14),vec2(.0,-.42))-.026);d=min(d,reL(q,vec2(.10,-.12),vec2(.10,-.42))-.026);return min(d,reL(q,vec2(-.02,-.42),vec2(.20,-.42))-.024);}
  if(k==9){float d=reL(q,vec2(.05,-.44),vec2(.05,.24))-.034;vec2 e=q-vec2(-.07,.24);return min(d,e.y>0.?abs(length(e)-.12)-.034:reL(q,vec2(-.19,.24),vec2(-.19,.15))-.034);}
  if(k==10){float d=max(length((q-vec2(0.,.10))*vec2(.9,1.35))-.36,q.y-.10);return max(d,-(abs(q.y-.02)-.014));}
  if(k==11){float d=length(q*vec2(1.25,.95)-vec2(0.,-.04))-.21;d=max(d,-(abs(q.x)-.012+step(.10,q.y)));d=min(d,length(q-vec2(0.,.27))-.085);vec2 a=vec2(abs(q.x),q.y);d=min(d,reL(a,vec2(.14,.12),vec2(.32,.30))-.024);d=min(d,reL(a,vec2(.17,-.03),vec2(.36,-.03))-.024);return min(d,reL(a,vec2(.13,-.17),vec2(.30,-.36))-.024);}
  return abs(sdTri(q+vec2(0.,.05),.36))-.036;
}
G gen(vec2 p){
  int m=int(p_reMode+.5);float A=gPx*1.3+gSoft;float wn=gnd(p*34.+gSd.xy).x*.6+gnd(p*80.+gSd.yz).x*.4;float big=fbm2(p*2.1+gSd.zx,5)-.5;float D=p_reDepth;float wear=p_reWear;
  float v=.46+big*.55*wear+wn*.06*wear;float h=big*.35*wear+wn*.10*wear;float o=1.;float gl=p_reGlow*(1.+.55*gnd(p*1.7+gSd.zy+gZ*.3).x);
  float ch=(wn*.0030+gnd(p*13.+gSd.xy).x*.0022)*wear;
  if(m==0){
    float S=2.6;vec2 x=p*S+gSd.xy;vec2 c=floor(x);float sc=1.;float hb=h21(c+gSd.yz);if(hb<.42*p_reDense+.10){x=x*2.;c=floor(x);sc=2.;if(h21(c*1.3+gSd.zx)<.18*p_reDense){x*=2.;c=floor(x);sc=4.;}}
    vec2 f=x-c-.5;float h1=h21(c*1.1+gSd.xz+sc),h2=h21(c*2.3+gSd.zy+sc);float Pt=sc<1.5?.092:sc<3.?.125:.165;float un=S*sc;
    float d=reTile(f,h1,h2,Pt)/un+ch;float gw=Pt*.21/un;float ed=(.5-max(abs(f.x),abs(f.y)))/un+ch;float gv=ed-.0032;float bw=.0062;
    float g1=smoothstep(gw+bw*.55,gw-bw*.35,d);float g2=smoothstep(bw,-.0010,gv);float gr=max(g1,g2);v+=(h1-.5)*.16;v-=gr*.24*D;h+=(1.-gr)*.95*D;o=1.-.50*gr*D+.10*smoothstep(gw+.02,gw,d)*(1.-g1);
    float ln=1.-smoothstep(gw*.42-A,gw*.42+A,d);float ha=exp(-max(d-gw*.4,0.)*95.);float on=smoothstep(.40,.60,h21(c*3.7+gSd.xy)+p_reGlow*.42);v=mix(v,.97,clamp(max(ln,ha*.55)*gl*on*1.2,0.,1.));o=mix(o,1.45,ln*clamp(gl,0.,1.)*on);
    float ck=voro(p*1.4+.06*vec2(gnd(p*6.).x,gnd(p*6.+3.).x)+gSd.yz,1.).ed/1.4;float cg=smoothstep(.0,.35,gnd(p*1.9+gSd.zx).x+wear*.45-.35);float cw=.0022*cg;float ci=(1.-smoothstep(cw-A,cw+A,ck))*step(.02,cg);v=mix(v,.05,ci*.8);h-=ci*.6;
    return G(clamp(v,0.,1.),h,1.,o);}
  if(m==1){
    float RH=.205/p_reDense;float y=p.y+gSd.y*.1;float r=floor(y/RH);float fy=y/RH-r-.5;float band=step(h11(r*1.7+gSd.x),.20);float W=RH*(band>.5?.55:.74);float x=p.x+h11(r+gSd.z)*3.;float c=floor(x/W);float fx=x/W-c-.5;float un=RH;
    vec2 q=vec2(fx*W/RH,fy);float d=9.,hh=h21(vec2(c,r)+gSd.yz);
    if(band<.5){q/=.90;if(h21(vec2(c,r)*1.9+gSd.zx)<.46){float t=step(0.,q.y);vec2 e=vec2(q.x,(q.y-(t-.5)*.5))/.50;e.x=clamp(e.x,-.8,.8);int k=int(floor(h21(vec2(c*2.+t,r)+gSd.xz)*13.));d=reGl(e,k)*.50;hh=fract(hh+t*.37);}else{int k=int(floor(h21(vec2(c,r)*1.3+gSd.xy)*13.));d=reGl(q/.80,k)*.80;}d*=.90*RH;}
    else{float tp=floor(h11(r*3.3+gSd.y)*3.);vec2 z=vec2(fx,fy);if(tp<1.)d=(abs(sdTri(vec2(z.x*W/RH,z.y),.24))-.030)*RH;else if(tp<2.)d=min(abs(length(vec2(z.x*W/RH,z.y))-.17)-.035,length(vec2(z.x*W/RH,z.y))-.06)*RH;else d=(abs(z.y-.18*(abs(fract(x/W)-.5)*4.-1.))*.62-.035)*RH;}
    d+=ch;float ln=abs(abs(fy)-.5)*RH;ln=min(ln,abs(abs(fy)-.465)*RH)-.0016;float vl=band<.5&&h11(r*2.7+gSd.y)<.5?abs(abs(fx)-.5)*W-.0012:9.;ln=min(ln,vl)+ch;
    float bw=.0045;float g1=smoothstep(bw*.5,-bw*.6,d);float gm=smoothstep(A,-A,d);float g2=smoothstep(bw*.5,-bw*.3,ln);v+=band*.0;float pt=p_reTint;float pc=.10+.75*floor(hh*4.)/3.;v=mix(v,mix(v-.26*D,pc,pt),gm*mix(1.,smoothstep(-.35,.25,big*2.+wn*.5+.45),wear*.6));v-=g2*.22*D;h+=(1.-max(g1,g2))*.85*D;o=1.-.38*max(g1*(1.-pt*.5),g2)*D;
    float ha=exp(-max(d,0.)*70.)*smoothstep(.5,.34,max(abs(fx),abs(fy)))*(band>.5?0.:1.);v=mix(v,.97,clamp(max(gm,ha*.45)*gl,0.,1.));o=mix(o,1.35,gm*clamp(gl,0.,1.));
    float ck=voro(p*1.25+.06*vec2(gnd(p*6.).x,gnd(p*6.+3.).x)+gSd.yz,1.).ed/1.25;float cg=smoothstep(.0,.35,gnd(p*1.9+gSd.zx).x+wear*.45-.35);float cw=.0024*cg;float ci=(1.-smoothstep(cw-A,cw+A,ck))*step(.02,cg);v=mix(v,.05,ci*.8);h-=ci*.6;
    return G(clamp(v,0.,1.),h,1.,o);}
  vec2 q=p-vec2(0.,.62);float r=length(q);float an=atan(q.x,-q.y);float RW=.066/p_reDense;float k=floor(r/RW);float fr=r/RW-k-.5;float ty=mod(k+floor(gSd.x),5.);float nb=max(floor(TAU*(k+.5)*(ty<1.5?2.9:ty<2.5?6.:1.45)),6.);float ai=an/TAU*nb+.5*mod(k,2.);float c=floor(ai);float aw=TAU*r/nb;vec2 f=vec2((ai-c-.5)*aw,fr*RW);float hh=h21(vec2(mod(c,nb),k)+gSd.yz);
  float d,cv;vec2 b=vec2(aw*.5,RW*.5);
  if(ty<1.5){d=sdBox(f,b*vec2(.62,.70))-min(b.x*.28,b.y*.2);cv=mod(c,3.)<1.?.20:mod(c,3.)<2.?.42:.60;if(ty>.5)cv=.28;}
  else if(ty<2.5){d=length(f)-min(b.x,b.y)*.90;cv=.90;f=f;}
  else if(ty<3.5){vec2 e=vec2(f.x,f.y);float t=clamp((e.y+b.y*.75)/(b.y*1.5),0.,1.);d=(abs(e.x)-b.x*.80*sin(pow(t,.62)*PI))*.72;d=max(d,abs(e.y)-b.y*.84);cv=mod(c,2.)<.5?.22:.62;}
  else{vec2 e=abs(f);d=(e.x/b.x+e.y/b.y-.88)*min(b.x,b.y)*.68;cv=.44;}
  float bm=smoothstep(A,-A,d);float ri=min(b.x,b.y);float de=clamp(-d/ri*1.35,0.,1.);float dm=sqrt(de*(2.-de)+1e-5);float gs=abs(fr)>.44?1.:0.;v=mix(.05,cv+(hh-.5)*.09,bm);h=mix(0.,dm*1.1*D,bm);o=mix(.55,.62+.42*dm,bm);
  float ln=(.5-abs(fr))*RW-.0030;float lm=smoothstep(A,-A,ln);v=mix(v,.95,lm);h=mix(h,.75,lm);o=mix(o,1.,lm);return G(clamp(v,0.,1.),h,1.,o);
}`;

GLSL.GEN.scales = `
G gen(vec2 p){
  int m=int(p_scMode+.5);float S=m==0?7.5:m==1?5.4:8.5;float f0=p_scFlow;vec2 wp=p+f0*.11*vec2(gnd(p*1.1+gSd.xy).x,gnd(p*1.1+gSd.yz).x);vec2 x=wp*S+gSd.xy;float A=(gPx*1.4+gSoft)*S;
  float RH=m==1?.46:m==2?.50:.44;float L=m==0?.66:m==1?.98:.94;float e1=m==0?2.:m==1?1.35:1.25,e2=m==0?2.2:m==1?1.7:1.35;float w=.5;
  float v=.05,h=0.,o=.35;float r0=floor(x.y/RH);
  for(int j=-1;j<=3;j++){float r=r0+float(j);float cy=(r+0.)*RH;float X=x.x+.5*mod(r,2.);float c=floor(X);vec2 f=vec2(X-c-.5,x.y-cy);float t=max(-f.y,0.);if(f.y>RH*1.25)continue;
    float ax=abs(f.x)/w;float ty=t/L;float F=pow(ax,e1)+pow(ty,e2);vec2 g=vec2(e1*pow(ax+1e-4,e1-1.)/w,e2*pow(ty+1e-4,e2-1.)/L);float d=(F-1.)/max(length(g),.7);
    float sh=smoothstep(.17,-.02,d-.015)*(1.-smoothstep(A,-A,d));o*=1.-.62*sh;
    float a=smoothstep(A,-A,d);if(a<=0.)continue;vec2 id=vec2(c-.5*mod(r,2.),r);float hs=h21(id+gSd.yz);vec2 wc=(vec2(id.x+.5,cy)-gSd.xy)/S;float co=gnd(wc*2.3+gSd.zx).x;float cv=.42+.40*co+(hs-.5)*.26*p_scVar;
    if(m==2){vec2 D=vec2(6.,9.);vec2 z=vec2(id.x+.5,r*1.)/D;float dm=abs(fract(z.x+.5)-.5)*2.+abs(fract(z.y+.5)-.5)*2.;float dm2=abs(dm-1.);cv=dm>1.12?.20+(hs-.5)*.10*p_scVar:dm>.86?.94:.55+(hs-.5)*.12*p_scVar;if(dm<.30)cv=.94;}
    float in1=1.-exp(min(d,0.)*6.);float dome=pow(in1,.55)*(m==0?.45:1.);float kl=exp(-abs(f.x)*(m==1?20.:26.))*p_scKeel*(.25+.75*smoothstep(-.05,.55,ty));float gr=gnd(vec2(f.x*22.+hs*40.,t*3.5)).x;float rg=.5+.5*sin((F)*24.);
    float vv=cv+.22*(ty-.45)+kl*.16+gr*.06-.10*smoothstep(-.05,.0,d);float hh=ty*1.05+dome*.75+kl*.9+gr*.025+(rg-.5)*.008*(m==0?1.:0.);float oo=.62+.46*smoothstep(.0,.85,ty)+.10*kl;oo*=mix(.72,1.,smoothstep(0.,.10,-d));
    v=mix(v,vv,a);h=mix(h,hh,a);o=mix(o,oo,a);}
  return G(clamp(v,0.,1.),h,1.,clamp(o,.05,1.4));
}`;

GLSL.GEN.crystal = `
void crPut(inout G g,float v,float h,float o,float a){g.v=mix(g.v,v,a);g.h=mix(g.h,h,a);g.o=mix(g.o,o,a);g.a=g.a+a*(1.-g.a);}
/* a double-pointed shard: u along, w across, unit half-width */
void crKite(inout G g,float u,float w,float r0,float rm,float r1,float W,float hue,float hs,float A){
  float s1=W/(rm-r0),s2=W/(r1-rm);float k=u<rm?(u-r0)*s1:(r1-u)*s2;float sl=u<rm?s1:s2;float d=(abs(w)-k)/sqrt(1.+sl*sl);float gl=p_crGlow;float a=smoothstep(A,-A,d);
  float ha=exp(-max(d,0.)/(W*.32+.006))*gl*.42*(1.-a);if(ha>.004){g.o=mix(1.15,g.o,g.a);g.v=mix(g.v,clamp(hue+.30,0.,1.),ha*(1.-g.a*.6));g.a=g.a+ha*(1.-g.a);}
  if(a<=0.)return;float fs=w<0.?0.:1.;float up=u<rm?0.:1.;float b=h11(fs*2.+up+hs*37.);float nx=abs(w)/max(k,1e-4);float inr=smoothstep(.0,A/max(k,1e-3)*1.5,.46-nx-.18*abs(u-rm)/(r1-r0));float br=mix(.42,1.05,b)*(fs<.5?1.10:.82);br=mix(br,br*.70+.42*h11(hs*91.+fs),inr);
  float rd=exp(-abs(w)/(W*.05+A));float ri=smoothstep(-.0026-A*1.2-W*.035,-A*.3,d);float gv=(u-r0)/(r1-r0);float v=clamp(hue+(b-.5)*.24+.22*(gv-.5),0.,1.);float o=br*(.75+.45*gv)+rd*.35;v=mix(v,1.,ri*.65*gl+rd*.22);o=mix(o,1.45,ri*clamp(gl,0.,1.));
  crPut(g,v,(1.-nx)*W*14.*.6+hs*.3,clamp(o,.1,1.7),a);
}
G gen(vec2 p){
  int m=int(p_crMode+.5);float A=gPx*1.3+gSoft;G g=G(0.,0.,0.,1.);int N=int(p_crCount+.5);float s=gSd.x*7.+gSd.y;
  if(m==0){float R=.02;for(int i=0;i<48;i++){if(i>=N)break;float fi=float(i);float h=h11(fi*1.3+s),h2=h11(fi*2.1+s+5.),h3=h11(fi*3.7+s+9.);float a=(fi*2.399963+(h-.5)*.5)+gSd.z;vec2 d=vec2(cos(a),sin(a));float u=dot(p,d);float big=1.-fi/float(N);float r1=mix(.17,.60,pow(h2,1.2))*(.70+.45*(1.-big));r1=mix(r1,.22+.24*h2,step(.62,1.-big));float r0=mix(.05,-.02,1.-big)+.05*h3;float W=mix(.022,.058,h3)*p_crWidth*(.7+.8*r1);float w=dot(p,vec2(-d.y,d.x));float rm=mix(r0,r1,.34+.20*h);
      crKite(g,u,w,r0,rm,r1,W,.10+.72*h,h2,A);}return G(clamp(g.v,0.,1.),g.h,clamp(g.a,0.,1.),g.o);}
  if(m==1){for(int i=0;i<48;i++){if(i>=N)break;float fi=float(i);float t=fi/float(N);float h=h11(fi*1.3+s),h2=h11(fi*2.1+s+5.),h3=h11(fi*3.7+s+9.);float sd=h3<p_crCeil?-1.:1.;float bx=(h-.5)*2.3;float cl=gnd(vec2(bx*1.6,sd*3.)+gSd.xy).x;float an=(h2-.5)*.75+cl*.9;vec2 d=vec2(sin(an),cos(an)*sd);vec2 b=vec2(bx,-.62*sd);vec2 q=p-b;float u=dot(q,d),w=dot(q,vec2(d.y,-d.x));float W=mix(.022,.070,h11(fi*5.1+s))*p_crWidth*mix(1.,.72,t);float L=mix(.66,.20,t)*(.60+.85*h2)*(1.+cl*.6)+.12;
      float k=1.55;float d1=max(abs(w)-W,(u-L+abs(w-W*.18)*k)/sqrt(1.+k*k));float gl=p_crGlow;float a=smoothstep(A,-A,d1);float hue=.12+.62*mix(h,.5+cl,.5);float ha=exp(-max(d1,0.)/.022)*gl*.34*(1.-a);if(ha>.004){g.v=mix(g.v,clamp(hue+.32,0.,1.),ha*.8);g.o=mix(g.o,1.15,ha);g.a=g.a+ha*(1.-g.a);}if(a<=0.)continue;
      float x=w/W;float e1=-.38+.12*h,e2=.42+.14*h2;float fc=x<e1?0.:x<e2?1.:2.;float tp=(u-L+W*k*1.25+abs(x-.1)*W*.55);float tip=smoothstep(-A,A,tp);float b0=h11(fc*3.1+fi+s);float br=fc<.5?.62:fc<1.5?1.05:.44;br*=.80+.35*b0;br=mix(br,(fc<.5?1.05:fc<1.5?1.42:.72),tip);float gu=clamp(u/L,0.,1.);
      float ln=min(min(abs(x-e1),abs(x-e2))*W,abs(tp)*.7);float rd=exp(-ln/(.0012+A));float str=gnd(vec2(x*3.+fi*3.,u*9.)).x;float ri=smoothstep(-.0030-A,-A*.3,d1);float v=hue+.30*(gu-.55)+str*.07+(b0-.5)*.10;float o=br*(.42+.75*gu)+str*.10;v=mix(v,1.,rd*.30+ri*.45*gl);o=mix(o,1.35,max(rd*.45,ri*clamp(gl,0.,1.)*.8));
      crPut(g,clamp(v,0.,1.),(1.-abs(x))*W*8.+t*.8,clamp(o,.08,1.7),a);}return G(clamp(g.v,0.,1.),g.h,clamp(g.a,0.,1.),g.o);}
  for(int L=0;L<3;L++){float fl=float(2-L);float S=1.7*pow(1.6,fl)*sqrt(float(N)/22.);vec2 x=p*S+gSd.xy+fl*13.7;vec2 id=floor(x),f=x-id-.5;float h0=h21(id+gSd.yz+fl*3.);if(h0>.80)continue;float h1=h21(id*1.7+gSd.zx+fl),h2=h21(id*2.3+gSd.xz+fl);float an=h1*TAU+gZ*.05*(h2-.5);vec2 d=vec2(cos(an),sin(an));f-=(h22(id+gSd.zy+fl)-.5)*.14;float Lh=.24+.17*h2;
    crKite(g,dot(f,d)/S,dot(f,vec2(-d.y,d.x))/S,-Lh/S,(h1-.5)*.16/S,Lh/S,(.055+.075*h1)*p_crWidth/S,.10+.72*h2,h1,A);}
  return G(clamp(g.v,0.,1.),g.h,clamp(g.a,0.,1.),g.o);
}`;

GLSL.GEN.rope = `
/* q.x across in radii (-1..1), q.y along in radii: a laid rope with three visible strands */
G rpR(vec2 q,float hs,float a){
  float x=clamp(q.x,-1.,1.);float c=sqrt(1.-x*x);float th=asin(x*.985);float ph=q.y*.46*p_rpTwist+th*.62;float f=fract(ph)-.5;float id=floor(ph);float b=sqrt(max(1.-f*f*3.7,0.));float fb=gnd(vec2((f*6.+id*3.)+q.y*.55,q.y*2.2-f*5.+hs*30.)).x*.6+gnd(vec2(f*15.+id*7.+q.y*.8,q.y*3.5+hs*11.)).x*.4;
  float v=.52+.20*b*c+fb*.17+(h11(id+hs*17.)-.5)*.07+(hs-.5)*.12;float o=(.30+.78*b)*(.52+.52*c);return G(clamp(v,0.,1.),c*1.1+b*.42*c+fb*.05,a,clamp(o,.05,1.3));
}
void rpPut(inout G g,vec2 q,float R,float hs,float A,float z){float d=(abs(q.x)-R);float sh=smoothstep(R*1.6,-R*.2,d)*.55;g.o*=1.-sh*g.a;float a=smoothstep(A,-A,d+.0*z);if(a<=0.)return;G k=rpR(q/R,hs,a);g.v=mix(g.v,k.v,a);g.h=mix(g.h,k.h+z,a);g.o=mix(g.o,k.o,a);g.a=max(g.a,a);}
void rpKnot(inout G g,vec2 q,float R,float hs,float A){float d=length(q*vec2(1.,1.12))-R*1.75;float sh=smoothstep(R*1.2,0.,d)*.5;g.o*=1.-sh*g.a;float a=smoothstep(A,-A,d);if(a<=0.)return;float t=clamp(-d/(R*1.75),0.,1.);vec2 z=rot(.75+hs)*q/R;float y=z.y*.85;float k=clamp(floor(y+.5),-1.,1.);float f=y-k;vec2 rq=vec2(f*2.,z.x*1.2+k*3.);G r=rpR(vec2(clamp(rq.x,-1.,1.),rq.y),hs,a);g.v=mix(g.v,r.v,a);g.h=mix(g.h,1.6+r.h*.6+sqrt(t)*1.1,a);g.o=mix(g.o,r.o*mix(.55,1.05,sqrt(t)),a);g.a=max(g.a,a);}
float rpSeg(vec2 p,vec2 a,vec2 b,out vec2 q){vec2 d=b-a;float L=length(d);d/=L;q=vec2(dot(p-a,vec2(d.y,-d.x)),dot(p-a,d));return L;}
G gen(vec2 p){
  int m=int(p_rpMode+.5);float A=gPx*1.3+gSoft;G g=G(0.,0.,0.,1.);float R=.0135*p_rpThick;
  if(m==0){
    vec2 w=p+.022*p_rpSlack*vec2(gnd(p*2.3+gSd.xy).x,gnd(p*2.3+gSd.yz).x)*2.;float S=3.4;vec2 x=mat2(.7071,.7071,-.7071,.7071)*w*S+gSd.xy;vec2 n=floor(x+.5);vec2 f=(x-n)/S;float od=mod(n.x+n.y,2.);vec2 c=x/S;
    vec2 qa=vec2(f.x,c.y),qb=vec2(-f.y,c.x);if(od<.5){rpPut(g,qa,R,h11(n.x+3.),A,0.);rpPut(g,qb,R,h11(n.y+9.),A,.6);}else{rpPut(g,qb,R,h11(n.y+9.),A,0.);rpPut(g,qa,R,h11(n.x+3.),A,.6);}
    rpKnot(g,f,R,h21(n+gSd.yz),A);return g;}
  if(m==1){
    for(int k=0;k<3;k++){float fk=float(k);float hk=h11(fk*3.1+gSd.x);vec2 a=vec2(-1.5,-.2+.55*hk-fk*.28),b=vec2(1.5,.55*h11(fk+gSd.y)-.05+fk*.12);vec2 q;float L=rpSeg(p,a,b,q);float t=clamp(q.y/L,0.,1.);q.x+=.10*p_rpSlack*(t*(1.-t)*4.-.5);rpPut(g,q,R*.60,hk,A,0.);}
    for(int s=0;s<2;s++){float sg=s==0?-1.:1.;float ax=sg*(.36+.10*h11(gSd.z+float(s)))+.0;float top=.86;float sp=.105;float dy=max(top-p.y,.02);float kx=(p.x-ax)/(dy*sp);float k=clamp(floor(kx+.5),-3.,3.);
      float N=9.5;float y=p.y*N+gSd.y+float(s)*.4;float u=(kx-floor(kx)-.5);float sag=(.25-u*u)*.55*p_rpSlack;float yy=y+sag*(1.-.0);float r=floor(yy);float fy=(yy-r-.5)/N;float hs=h11(r*1.9+gSd.x+float(s)*7.);
      if(abs(kx)<3.04&&p.y<.70){vec2 q=vec2(fy+(hs-.5)*.006,p.x*1.);rpPut(g,q,R*.52,hs,A,.3);}
      float sl=k*sp;float cs=1./sqrt(1.+sl*sl);vec2 q=vec2((p.x-ax-k*sp*dy)*cs,-dy/cs);if(p.y<top)rpPut(g,q,R*.95,h11(k+float(s)*9.+gSd.y),A,.8);
      if(abs(k)<=3.&&p.y<.70){float yk=(floor(p.y*N+gSd.y+float(s)*.4)+.5-gSd.y-float(s)*.4)/N;vec2 kq=vec2((p.x-ax-k*sp*(top-yk))*1.,p.y-yk);float d=length(kq)-R*1.35;float a=smoothstep(A,-A,d);G r2=rpR(vec2(clamp((kq.x+kq.y)/R*.9,-1.,1.),(kq.x-kq.y)/R*1.5),.3,a);g.v=mix(g.v,r2.v,a);g.o=mix(g.o,r2.o,a);g.h=mix(g.h,2.2,a);g.a=max(g.a,a);}}
    return g;}
  vec2 q=p-(vec2(h11(gSd.x),h11(gSd.y))-.5)*vec2(.5,.25);float Pt=R*4.1;q+=.010*p_rpSlack*vec2(gnd(q*3.+gSd.xy).x,gnd(q*3.+gSd.yz).x);float r=length(q);float an=atan(q.y,q.x);float u=r/Pt-an/TAU;float k=max(floor(u+.5),an<0.?1.:0.);float T=k+an/TAU;float s=PI*Pt*T*T;float x=(r-T*Pt);float rr=Pt*.5;G c=rpR(vec2(x/rr,s/rr),.5,1.);float e=1.-smoothstep(rr*1.02,rr*.80,abs(x));c.o*=1.-.55*e;c.o=max(c.o,.03);c.v=clamp(c.v+.10*gnd(q*1.5+gSd.zx).x,0.,1.);float cr=Pt*.60;float cd=r-cr;c.o*=1.-.45*smoothstep(cr*.5,0.,cd)*step(0.,cd);float ca=smoothstep(A,-A,cd);if(ca>0.){float dz=sqrt(max(1.-r*r/(cr*cr),0.));G k2=rpR(vec2(q.x/cr*.96,q.y/cr*1.2),.5,1.);c.v=mix(c.v,k2.v,ca);c.h=mix(c.h,dz*1.2+k2.h*.25,ca);c.o=mix(c.o,k2.o*mix(.45,1.05,dz),ca);}return c;
}`;

GLSL.GEN.paint = `
float paL(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
void paPut(inout G g,float v,float h,float o,float a){g.v=mix(g.v,v,a);g.h=mix(g.h,h,a);g.o=mix(g.o,o,a);g.a=g.a+a*(1.-g.a);}
G gen(vec2 p){
  int m=int(p_paMode+.5);float A=gPx*1.3+gSoft;G g=G(0.,0.,0.,1.);float R=p_paRough;
  if(m==0){
    int N=int(p_paCount+.5);for(int L=0;L<8;L++){if(L>=N)break;float fl=float(L);float n=float(N);float hl=h11(fl*2.7+gSd.z);float y0=mix(-.42,.44,(fl+.6)/n)+(hl-.5)*.05;float b=y0+.045*gnd(vec2(p.x*1.6+fl*5.,fl)+gSd.xy).x+.012*gnd(vec2(p.x*5.+fl*3.,fl)).x;float d=b-p.y;
      for(int k=0;k<2;k++){float S=k==0?9.:19.;float X=p.x*S+gSd.x*3.+fl*7.3+float(k)*3.1;float c=floor(X);for(int i=-1;i<=1;i++){float ci=c+float(i);float h=h21(vec2(ci,fl+float(k)*11.)+gSd.yz),h2=h21(vec2(ci*1.7,fl)+gSd.zx);if(h>(k==0?.80:.55))continue;float cx=(X-ci-.5-(h2-.5)*.45)/S;float ln=(k==0?.36:.15)*pow(h2,1.7)*p_paFlow+.02;float w=(k==0?.0165:.0070)*(.65+.7*h);float yt=b-p.y;float t=clamp(yt/ln,0.,1.);float rw=w*mix(1.,.62,smoothstep(0.,.6,t))+w*.55*smoothstep(.72,1.,t);float dd=length(vec2(cx,yt-clamp(yt,-.03,ln)))-rw;d=smin(d,dd,.030*(k==0?1.:.5));}}
      float sh=smoothstep(.026,-.004,d)*(1.-smoothstep(A,-A,d));g.o*=1.-.38*sh*g.a;float a=smoothstep(A,-A,d);if(a<=0.)continue;float e=clamp(-d/.018,0.,1.);float v=fract(.08+(fl+.5)/n*.92*.999)+gnd(p*vec2(9.,1.2)+fl*4.).x*.03;paPut(g,clamp(v,0.,1.),sqrt(e*(2.-e))*.9+fl*.2,mix(.86,1.,e),a);}
    return g;}
  if(m==1){
    for(int L=0;L<4;L++){float fl=float(L);float S=1.35*pow(1.9,fl);vec2 x=p*S+gSd.xy+fl*11.3;vec2 c0=floor(x);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j);float h=h21(c+gSd.yz+fl*3.),h2=h21(c*1.7+gSd.zx+fl);if(h>p_paFlow*(L==0?.55:.42))continue;vec2 ct=c+.5+(h22(c+gSd.zy+fl)-.5)*.7;vec2 q=x-ct;float r=length(q);if(r>1.2)continue;vec2 u=q/max(r,1e-4);
        float sp=gnd(u*2.6+c*5.1+h*9.).x*.6+gnd(u*7.+c*3.3).x*.55;float jet=pow(clamp(sp*1.6+.10,0.,1.),2.2)*.80;float R0=(.13+.15*h2)*(1.+.20*gnd(u*1.7+c*2.).x);float rr=R0+.70*(1.-exp(-.60*jet*R*(.6+h2)));float d=(r-rr)/sqrt(1.+pow(.42*jet*R*7./max(r,.12),2.)*.35);
        for(int k=0;k<7;k++){float hk=h21(c*3.1+float(k)*7.7+fl);float ak=hk*TAU*3.;float rk=R0+.10+.40*h21(c+float(k)*3.9)*R;float sz=(.012+.040*pow(h21(c*1.9+float(k)*5.3),2.))*(1.-.5*(rk-R0));vec2 kc=vec2(cos(ak),sin(ak))*rk;vec2 kq=q-kc;kq=vec2(dot(kq,vec2(cos(ak),sin(ak)))*.62,dot(kq,vec2(-sin(ak),cos(ak))));d=smin(d,length(kq)-sz,.02);}
        d/=S;float a=smoothstep(A,-A,d);if(a<=0.)continue;float e=clamp(-d/.012,0.,1.);float v=.08+.90*h21(c*2.9+gSd.xz+fl*5.);paPut(g,v,sqrt(e*(2.-e))*.6+fl*.15,1.,a);}}
    return g;}
  if(m==2){
    int N=int(p_paCount*2.5+.5);for(int i=0;i<22;i++){if(i>=N)break;float fi=float(i);float h=h11(fi*1.9+gSd.x*3.),h2=h11(fi*2.7+gSd.y*3.),h3=h11(fi*4.1+gSd.z*3.);vec2 c=vec2((h-.5)*1.9,(fract(fi*.618+h2*.25)-.5)*1.05);float an=p_paAngle*PI/180.+(h3-.5)*.55;vec2 d=vec2(cos(an),sin(an));vec2 q=p-c;vec2 z=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)));z.y+=.05*z.x*z.x*(h-.5)*4.+.008*gnd(vec2(z.x*3.,fi*3.)).x;float Lh=(.30+.42*h2)*p_paFlow,Wh=.030+.070*h3;float yy=z.y/Wh;if(abs(yy)>1.4||abs(z.x)>Lh*1.5)continue;
      float br=gnd(vec2(yy*11.+fi*9.,z.x*1.3)).x*.55+gnd(vec2(yy*31.+fi*5.,z.x*2.1)).x*.5;float t=z.x/Lh;float ld=smoothstep(-.2,1.15,t)*1.05*R;float en=smoothstep(1.10,.84,abs(t)+br*.20);float ed=smoothstep(1.06,.86,abs(yy)+gnd(vec2(z.x*7.,fi)).x*.12);float cv=en*ed*1.25-ld*(.55+.0)-.18+br*.95*(.25+ld);float tooth=(gnd(vec2(yy*70.+fi*3.,z.x*5.)).x*.22+gnd(p*260.+fi).x*.08)*ld;cv=en*ed-ld*.62+br*(.18+ld*.85)+tooth;float sf=.10+A*30.;float a=smoothstep(.42-sf,.42+sf,cv)*smoothstep(0.,.2,en*ed);if(a<=0.)continue;
      paPut(g,clamp(.06+.90*h11(fi*5.3+gSd.x)+br*.10,0.,1.),br*.8+.25*smoothstep(.7,1.,abs(yy))+.3,1.+br*.18,a);}
    return g;}
  int N=int(p_paCount+.5);for(int i=0;i<8;i++){if(i>=N)break;float fi=float(i);float n=float(N);float h=h11(fi*1.9+gSd.x*3.),h2=h11(fi*2.7+gSd.y*3.),h3=h11(fi*4.1+gSd.z*3.);float t=(fi+1.)/n;float sc=mix(.50,1.05,t)*(.85+.3*h);float x0=(fract(fi*.618+h2*.35)-.5)*1.75;float ln=(h3-.5)*.42;float yb=-.62;float H=mix(.62,.98,h)*mix(.80,1.,t);vec2 q=p+R*.0035*vec2(gnd(p*22.+fi).x,gnd(p*22.+fi+5.).x);
    float ty=clamp((q.y-yb)/H,0.,1.);float cx=x0+ln*ty*ty*.8+sin(gZ*.6+fi)*.004*ty;float sl=ln*1.6*ty/H;float w=.0088*sc*(1.25-.5*ty)*(1.+.10*sin(q.y*190./sc));float d=max((abs(q.x-cx)-w)/sqrt(1.+sl*sl),q.y-yb-H);vec2 cr=vec2(x0+ln*.8+sin(gZ*.6+fi)*.004,yb+H);vec2 z=(q-cr)/sc;d=min(d,(length(z-vec2(0.,-.004))-.018)*sc);float sg=z.x<0.?-1.:1.;float X=abs(z.x);
    for(int k=0;k<6;k++){float fk=float(k);float hk=h11(fk*3.3+fi*7.+sg*2.+gSd.x);float sl0=mix(1.75,-.55,fk/5.)+(hk-.5)*.35;float dr=mix(4.6,3.4,fk/5.)+hk;float Le=mix(.17,.25,sin(fk/5.*PI))*(.85+.3*hk);float yc=sl0*X-dr*X*X*1.25;float s2=sl0-dr*2.5*X;float cs=1./sqrt(1.+s2*s2);float tt=X/Le;float dy=(z.y-yc)*cs;float env=sin(PI*pow(clamp(tt,0.,1.),.72));float dn=.056*env;float cm=X*78.+dy*95.;float cb=abs(fract(cm)-.5)*2.;float len=dn*(.55+.45*h11(floor(cm)+fk*7.+sg));float lf=max(-dy-len*(1.-.30*cb),dy-.0045*(1.-tt));float gap=(cb-mix(.93,.42,clamp(-dy/max(dn,.004),0.,1.)))*.0052;lf=max(lf,gap*step(dy,-.004));lf=max(lf,(X-Le)*cs);d=min(d,lf*sc);}
    float a=smoothstep(A,-A,d);paPut(g,clamp(.04+.22*(1.-t)+.10*smoothstep(-.3,.4,p.y),0.,1.),.2,1.,a);}
  return g;
}`;

GLSL.GEN.label = `
float laBar(float x,float n,float s){float i=floor(x*n);float d=0.;float c=h11(i*1.31+s);return c;}
/* anti-aliased random bars: value 1 = bar */
float laBars(float x,float n,float s,float A){float X=x*n;float i=floor(X);float f=X-i;float a=A*n;float b0=step(h11(i*1.31+s),.52);float bm=step(h11((i-1.)*1.31+s),.52),bp=step(h11((i+1.)*1.31+s),.52);float e=mix(mix(bm,b0,.5),b0,smoothstep(0.,a,f));return mix(e,mix(b0,bp,.5),smoothstep(1.-a,1.,f));}
float laTx(vec2 q,float s,float A){/* q in char cells: pseudo glyphs on a 3x5 matrix */
  vec2 c=floor(q);vec2 f=q-c;if(h21(c+s)<.16)return 0.;vec2 z=vec2(f.x/.74,(f.y-.16)/.68);if(z.x>1.||z.y<0.||z.y>1.)return 0.;vec2 x=z*vec2(3.,5.);vec2 i=floor(x);float on=0.;for(int k=0;k<4;k++){vec2 o=vec2(k&1,k>>1);vec2 g=x-.5;vec2 b=floor(g)+o;if(b.x<0.||b.x>2.||b.y<0.||b.y>4.)continue;float bt=step(h21(b*1.7+floor(h21(c+s+3.)*24.)*3.1+.5),.62);vec2 e=abs(x-b-.5)-.5;vec2 aa=vec2(A*4.,A*7.4);vec2 cv=smoothstep(aa,-aa,e);on+=bt*cv.x*cv.y;}return clamp(on,0.,1.);}
float laHaz(vec2 q,float n,float A){float s=(q.x+q.y)*n;return smoothstep(.25-A*n*1.4,.25+A*n*1.4,abs(fract(s)-.5));}
G gen(vec2 p){
  int m=int(p_laMode+.5);float A=gPx*1.2+gSoft;float wr=p_laWear;float sc=gnd(p*vec2(3.,60.)+gSd.xy).x*.5+gnd(p*27.+gSd.yz).x*.4+gnd(p*110.).x*.3;float worn=smoothstep(.62-wr*.55,.80-wr*.45,sc)*step(.01,wr);
  if(m==1){
    G g=G(0.,0.,0.,1.);int N=int(3.+4.*p_laDense+.5);for(int i=0;i<8;i++){if(i>=N)break;float fi=float(i);float h=h11(fi*1.7+gSd.x*3.),h2=h11(fi*2.9+gSd.y*3.),h3=h11(fi*4.3+gSd.z*3.);float an=(h-.5)*1.7;vec2 d=vec2(cos(an),sin(an));vec2 c=vec2((h2-.5)*.7,(fract(fi*.618+h3*.2)-.5)*1.05);vec2 q=p-c;vec2 z=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)));float W=.040+.022*h3;float e=abs(z.y)-W;g.o*=1.-.55*smoothstep(.030,-.004,e)*(1.-smoothstep(A,-A,e))*g.a;float a=smoothstep(A,-A,e);if(a<=0.)continue;
      float ty=floor(h2*3.99);float v,b=.90;if(ty<2.)v=mix(b,.04,1.-laHaz(z,8.5,A));else if(ty<3.){float tx=laTx(vec2(z.x/.034,(z.y+.024)/.048),fi*7.+gSd.x,A/.040)*step(abs(z.y),.024);v=mix(.04,b,tx);}else{float br=laBars(z.x,165.,fi*13.,A)*step(abs(z.y),W*.60);v=mix(b,.04,br);}
      float ln=1.-smoothstep(.0016-A,.0016+A,abs(abs(z.y)-W*.86));v=mix(v,ty<2.||ty>=3.?.04:b,ln);v=mix(v,.45,worn*.75);float bk=.04*gnd(vec2(z.x*7.,z.y*20.+fi*9.)).x;g.v=mix(g.v,v,a);g.h=mix(g.h,.35+fi*.25+bk*4.,a);g.o=mix(g.o,1.+bk*2.,a);g.a=max(g.a,a);}
    return g;}
  if(m==2){
    float RH=.24/p_laDense;float y=p.y/RH+gSd.y;float r=floor(y);float fy=y-r;float hs=h11(r*2.3+gSd.x);float b=laBars(p.x+hs*7.,mix(60.,150.,h11(r*1.1+gSd.z))*sqrt(p_laDense),r*7.+gSd.x,A);float seg=step(h11(floor((p.x+hs*3.)*1.3)+r*3.),.84);float in1=smoothstep(.10-A/RH,.10+A/RH,fy)*smoothstep(.93+A/RH,.93-A/RH,fy);float iv=mix(0.,.64,step(.80,h11(r*5.1+gSd.y)));float bc=b*in1*seg;float v=mix(1.,iv,bc);float tx=laTx(vec2(p.x*RH*0.+p.x/(RH*.075),fy/.09),r*3.+gSd.z,A/(RH*.08))*step(fy,.09);if(p_laCut>.5)return G(fy<.095?0.:iv,bc*.05,max(bc,tx)*(1.-worn*.75),1.);v=mix(v,0.,tx);v=mix(v,1.-v*.5,worn*.45);return G(v,b*in1*.05,1.,1.);}
  float S=4.2*p_laDense;vec2 x=p*S+gSd.xy;float r=floor(x.y);float pr=floor((x.x+mod(r,2.))/2.);bool wide=h21(vec2(pr,r)+gSd.yz)<.46;float cx=wide?pr*2.-mod(r,2.):floor(x.x);float wd=wide?2.:1.;vec2 f=vec2(x.x-cx-wd*.5,x.y-r-.5);vec2 id=vec2(cx,r);float h=h21(id+gSd.zx),h2=h21(id*1.7+gSd.xz),h3=h21(id*2.9+gSd.zy);float a=A*S;float bx=sdBox(f,vec2(wd*.5-.035,.465));float pn=smoothstep(a,-a,bx);
  float inv=step(h2,.42);float bg=inv>.5?.06:.94;float fg=1.-bg;if(h2>.80)bg=.50+.22*h;vec2 q=f;float on=0.;float hw=wd*.5-.12;int k=int(floor(h*(wide?6.:6.)));
  float ib=smoothstep(a,-a,sdBox(q,vec2(hw,.36)));
  if(wide){if(k==0){on=laBars(q.x,30.,h3*90.,a)*smoothstep(a,-a,max(abs(q.x)-hw,abs(q.y-.08)-.26));on=max(on,laTx(vec2((q.x+hw)/.115,(q.y+.38)/.17),h3*50.,a/.13)*step(abs(q.y+.295),.085)*step(abs(q.x),hw));}
    else if(k==1)on=(1.-laHaz(q,3.2,a))*ib;
    else if(k==2){float ln=floor((q.y+.36)/.144);on=laTx(vec2((q.x+hw)/.098,(q.y+.36)/.144),h3*70.+ln,a/.11)*step(abs(q.x),hw*mix(.55,1.,h11(ln+h3*9.)))*step(abs(q.y),.36);on*=step(-hw,q.x);}
    else if(k==3){on=laTx(vec2((q.x+hw)/((hw*2.)/4.),(q.y+.34)/.68),h3*33.,a/.5)*ib;}
    else if(k==4){vec2 z=q/.12;vec2 c=floor(z);float R=.10+.34*smoothstep(hw,-hw,q.x+.12*gnd(c*.4+h3*9.).x);on=(1.-smoothstep(R-a/.12,R+a/.12,length(z-c-.5)))*ib;}
    else{float e=9.;float Y=.24*gnd(vec2(q.x*3.+h3*30.,h3)).x+.10*gnd(vec2(q.x*11.,h3*7.)).x;on=1.-smoothstep(.014-a,.014+a,abs(q.y-Y)*.62);on=max(on,1.-smoothstep(.006-a,.006+a,min(abs(fract(q.x*4.)-.5)/4.,abs(fract(q.y*4.)-.5)/4.)));on*=ib;}}
  else{float R=length(q);if(k==0){on=1.-smoothstep(.014-a,.014+a,min(abs(R-.29),abs(R-.17)));on=max(on,1.-smoothstep(.010-a,.010+a,max(min(abs(q.x),abs(q.y)),R-.38)));}
    else if(k==1){float t=sdTri(q+vec2(0.,.06),.31)-.03;on=smoothstep(a,-a,t);on*=1.-smoothstep(a,-a,min(sdBox(q-vec2(0.,.03),vec2(.022,.10)),length(q-vec2(0.,-.15))-.032));}
    else if(k==2){vec2 z=(q+.36)/.72*9.;vec2 c=floor(z);float aa=a*12.5;vec2 e=abs(z-c-.5);float b=step(h21(c+h3*91.),.52);vec2 cm=c;bool co=(c.x<3.&&c.y<3.)||(c.x>5.&&c.y<3.)||(c.x<3.&&c.y>5.);if(co){vec2 l=mod(c,6.);b=(l.x==1.&&l.y==1.)?0.:1.;}on=b*smoothstep(.5+aa*.5,.5-aa*.5,max(e.x,e.y))*ib;}
    else if(k==3){float an=atan(q.y,q.x);float n=abs(fract(an/TAU*24.)-.5);on=smoothstep(a,-a,abs(R-.30)-.055)*smoothstep(.30+a*4.,.30-a*4.,n)*step(h11(floor(an/TAU*24.)+h3*9.),.75);on=max(on,smoothstep(a,-a,R-.12));}
    else if(k==4)on=smoothstep(a,-a,min(sdBox(q,vec2(.30,.085)),sdBox(q,vec2(.085,.30))));
    else on=laTx(vec2((q.x+.30)/.64*1.,(q.y+.40)/.80),h3*27.,a/.6)*ib;}
  float v=mix(bg,fg,on);v=mix(v,inv>.5?.30:.72,worn*.55);v=mix(0.02,v,pn);return G(clamp(v,0.,1.),pn*.35+on*.10,p_laCut>.5?pn:1.,1.);
}`;

GLSL.GEN.puffy = `
float puS(vec2 q,int k,float R){
  if(k==0)return sdStar(q,.80,.56)-R;
  if(k==1){vec2 a=abs(q);float n=.62;float F=pow(pow(a.x+1e-4,n)+pow(a.y+1e-4,n),1./n);return (F-.88)*.55-R*.35;}
  q.x=abs(q.x);q.y+=.52;q*=.86;float d=q.y+q.x>1.?length(q-vec2(.25,.75))-.35355:sqrt(min(dot(q-vec2(0.,1.),q-vec2(0.,1.)),dot(q-.5*max(q.x+q.y,0.),q-.5*max(q.x+q.y,0.))))*sign(q.x-q.y);return d/.86-R*.6;
}
G puD(vec2 q,int k,float hs,float A){
  float R=.18*p_puRound;float d=puS(q,k,R);float a=smoothstep(A,-A,d);if(a<=0.)return G(0.,0.,0.,1.);
  float e=clamp(-d/.46,0.,1.);float pf=sqrt(e*(2.-e));float dd=.03;float g0=0.;vec2 z=q;float ln=p_puLine*.085;float ink=smoothstep(-ln-A,-ln+A,d)*step(.001,ln);float v=.42+.50*hs+.16*(pf-.6);float hl=smoothstep(.17,.10,length((q-vec2(-.24,.26))*vec2(1.,1.5)))*smoothstep(.05,.2,-d);v=mix(v,1.,hl*.55*p_puShine);v=mix(v,.02,ink);float o=mix(.66,1.10,smoothstep(-.6,.7,q.y*.7-q.x*.35+pf*.3));o=mix(o,1.,ink);
  return G(clamp(v,0.,1.),mix(pf*1.6,.25,ink),a,o);
}
G gen(vec2 p){
  int m=int(p_puMode+.5);int sh=int(p_puShape+.5);G g=G(0.,0.,0.,1.);
  if(m==0){for(int L=0;L<3;L++){float fl=float(2-L);float S=1.75*pow(1.62,fl);vec2 x=p*S+gSd.xy+fl*13.7;vec2 id=floor(x),f=x-id-.5;float h0=h21(id+gSd.yz+fl*3.);if(h0>p_puFill)continue;float h1=h21(id*1.7+gSd.zx+fl),h2=h21(id*2.3+gSd.xz+fl);float sz=.27+.13*h1;vec2 of=(h22(id+gSd.zy+fl)-.5)*(1.-sz*2.1);float A=(gPx*1.3+gSoft)*S/sz;int k=sh>2?int(floor(h2*2.99)):sh;vec2 q=rot((h2-.5)*1.3+gZ*.1*(h1-.5))*(f-of)/sz;G s=puD(q,k,h1,A);g.v=mix(g.v,s.v,s.a);g.h=mix(g.h,s.h*sz/S*4.+.1,s.a);g.o=mix(g.o,s.o,s.a);g.a=max(g.a,s.a);}return g;}
  vec2 vp=vec2((h11(gSd.x)-.5)*.5,-.80);int N=int(5.+13.*p_puFill+.5);
  for(int i=0;i<18;i++){if(i>=N)break;float fi=float(i);float h=h11(fi*1.7+gSd.x*3.),h2=h11(fi*2.9+gSd.y*3.),h3=h11(fi*4.3+gSd.z*3.);float t=fi/float(N);float an=(fract(fi*.618+h*.12)-.5)*2.05;float rr=mix(1.30,.58,t)*(.86+.26*h2);vec2 d=vec2(sin(an),cos(an));vec2 q=p-vp;float cv=(h3-.5)*.35;float r=length(q);float th=atan(q.x,q.y)-an+cv*(rr-r);vec2 z=vec2(sin(th)*r,cos(th)*r);float sz=mix(.040,.085,h3)*(.85+.5*t);float A=gPx*1.3+gSoft;
    float u=z.y/rr;if(z.y>0.&&u<1.){float w=sz*.74*pow(u,1.3);float e=(abs(z.x)-w);float a=smoothstep(A,-A,e)*smoothstep(.12,.55,u);if(a>0.){float b=clamp((z.x/w+1.)*.5,0.,.999);float bn=floor(b*3.);float bf=abs(fract(b*3.)-.5);float bv=clamp(.24+.52*h+bn*.17-.12,0.,.96);float al=a*mix(.30,.92,smoothstep(.3,1.,u));g.o*=1.;g.v=mix(g.v,bv,al/(max(g.a,al)));g.h=mix(g.h,.1,a);g.o=mix(g.o,mix(.8,1.05,u),a);g.a=g.a+al*(1.-g.a);}}
    vec2 sq=rot((h2-.5)*1.2+gZ*.3)*(z-vec2(0.,rr))/sz;int k=sh>2?int(floor(h2*2.99)):sh;G s=puD(sq,k,.55+.45*h,A/sz);g.v=mix(g.v,s.v,s.a);g.h=mix(g.h,s.h*sz*5.+.3,s.a);g.o=mix(g.o,s.o,s.a);g.a=max(g.a,s.a);}
  return g;
}`;

GLSL.GEN.cavern = `
float cvE(float x,float s,float fl,float K){float b=gnd(vec2(x*1.3+s,fl*3.1)+gSd.xy).x*.22+abs(gnd(vec2(x*3.1+s,fl*1.7)).x)*.11-.03+abs(gnd(vec2(x*8.+s,fl)).x)*.040+gnd(vec2(x*21.+s,fl)).x*.010+gnd(vec2(x*47.,fl+s)).x*.004;float sp=0.;for(int k=0;k<2;k++){float S=(k==0?4.6:10.)*K;float X=x*S+s*3.+float(k)*5.;float c=floor(X);for(int i=-1;i<=1;i++){float ci=c+float(i);float h=h21(vec2(ci,fl*7.+s)+gSd.yz);if(h>(k==0?.40:.50))continue;float h2=h21(vec2(ci*1.7,fl+s*2.)+gSd.zx);float u=abs(X-ci-.5-(h2-.5)*.5)/(.24+.24*h2);if(u<1.)u=sqrt(u*u+.0012);if(u<1.)sp+=(k==0?.26:.10)*(.35+h2)*pow(1.-u,2.3)/K;}}return b+sp*p_cvSpike;}
G gen(vec2 p){
  float A=gPx*1.3+gSoft;G g=G(0.,0.,0.,1.);int N=int(p_cvLayers+.5);
  for(int L=0;L<8;L++){if(L>=N)break;float fl=float(L);float t=N>1?fl/float(N-1):1.;float K=mix(1.7,.75,t);float op=mix(.12,.50,t)*p_cvOpen;float ox=(h11(fl+gSd.z)-.5)*.3;float x=p.x+ox;float e=.0015;
    float sq=smoothstep(.35,1.10,abs(p.x+ox*.5)/(.50+.62*t))*mix(.34,.46,t);float fy=-op+sq*.75,cy=op-sq*.75;
    float f0=cvE(x,fl*5.3+1.,fl,K),c0=cvE(x,fl*7.9+31.,fl+20.,K);float f1=cvE(x+e,fl*5.3+1.,fl,K),c1=cvE(x+e,fl*7.9+31.,fl+20.,K);float sf=(f1-f0)/e,sc=(c1-c0)/e;float d1=(p.y-(fy+f0*.62))/sqrt(1.+sf*sf*.38),d2=((cy-c0)-p.y)/sqrt(1.+sc*sc);float d=min(d1,d2);
    if(p_cvVine>.01&&L>0){float S=3.1*K;float X=x*S+fl*4.7+gSd.x;float c=floor(X);for(int i=-1;i<=1;i++){float ci=c+float(i);float h=h21(vec2(ci,fl*3.)+gSd.zy);if(h>p_cvVine*.75)continue;float h2=h21(vec2(ci*2.1,fl)+gSd.xz);float ln=(.16+.42*h2)*mix(.6,1.,t);float yb=cy+.10-ln;float u=clamp((cy+.10-p.y)/(ln+.10),0.,1.);float cx=(X-ci-.5-(h2-.5)*.4)/S+.020*sin(p.y*(9.+9.*h)+h*40.+gZ*.5)*u;float w=.0052*(1.15-u)*mix(.7,1.2,t)+.0009;float dv=length(vec2(cx,max(yb-p.y,0.)))-w;dv=min(dv,length(vec2(cx,p.y-yb))-.0075*mix(.6,1.1,t)*step(.4,h2));d=min(d,dv);}}
    float a=smoothstep(A,-A,d);float hz=.20*exp(-max(d,0.)*7.)*(1.-t)*p_cvGlow;g.v=mix(g.v,mix(.98,.40,t),hz*.6);g.a=g.a+hz*.35*(1.-g.a);if(a<=0.)continue;
    float rk=abs(gnd(vec2(p.x*6.+fl*3.,p.y*5.)+gSd.xy).x)*1.3-.35+gnd(vec2(p.x*17.,p.y*13.+fl*5.)).x*.4;float rim=exp(-max(-d,0.)*mix(230.,120.,t))*p_cvGlow;float v=mix(.74,.05,pow(t,.8))+rk*.055*(1.-t*.4)+rim*mix(.20,.24,t);float o=1.-.18*smoothstep(0.,.25,-d)+rim*.15;g.v=mix(g.v,v,a);g.h=mix(g.h,fl*.35+rk*.35+(1.-exp(d*30.))*.5,a);g.o=mix(g.o,o,a);g.a=g.a+a*(1.-g.a);}
  return G(clamp(g.v,0.,1.),g.h,clamp(g.a,0.,1.),g.o);
}`;
