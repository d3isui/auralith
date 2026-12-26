/* Auralith — seventh generator set: blacklight (arcade and bowling-alley carpet). */
GLSL.GEN.blacklight = `
float bSeg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
float bMax(float a,float b,float k){return -smin(-a,-b,k);}
float bEl(vec2 q,vec2 r){float k=length(q/r);return (k-1.)*k/max(length(q/(r*r)),1e-3);}
float bCc(float h,float k){return .1667+.80*fract(h+k)*.999;}
/* snaps to a palette stop so every shape is one clean colour; the last stop is kept for details */
float bC(float h,float k){return (1.+floor(fract(h+k)*4.999))/6.;}
void bP(inout G g,float d,float v,float o,float a){float al=smoothstep(a,-a,d);if(al<=0.)return;g.v=mix(g.v,v,g.a>0.?al/max(al+g.a*(1.-al),1e-4):1.);g.o=mix(g.o,o,al/max(al+g.a*(1.-al),1e-4));g.a=g.a+al*(1.-g.a);}
/* soft halo behind a shape, then the shape itself */
void bS(inout G g,float d,float v,float o,float a,float fd){float gl=exp(-max(d,0.)*24.)*.34*p_blGlow*fd;if(gl>.003){float k=gl*(1.-g.a);g.v=mix(g.v,v,k/max(g.a+k,1e-4));g.a+=k;}bP(g,d,v,o,a);}
float bStr(vec2 q,float r){return sdStar(q,r,.45);}
float bSpk(vec2 q,float r){vec2 a=abs(q)/r;float n=.58;return (pow(pow(a.x+1e-4,n)+pow(a.y+1e-4,n),1./n)-1.)*r*.55;}
float bTrap(vec2 q,float w0,float w1,float h){float t=clamp(q.y/h*.5+.5,0.,1.);float s=(w1-w0)/(2.*h);return max((abs(q.x)-mix(w0,w1,t))/sqrt(1.+s*s),abs(q.y)-h);}
void bA(inout G g,float d,float v,float a,float op){float k=smoothstep(a,-a,d)*op*(1.-g.a*.6);g.v=mix(g.v,v,k/max(g.a*(1.-k)+k,1e-4));g.a=g.a+k*(1.-g.a);}
void bFill(inout G g,vec2 q,float h,float h1,float a,float fd){
  int k=int(h*7.99);float v=bC(h1,0.);float d;
  if(k==0)d=length(q)-.13;else if(k==1)d=abs(length(q)-.17)-.045;else if(k==2){vec2 z=abs(q);d=min(max(z.x-.22,z.y-.055),max(z.y-.22,z.x-.055));}
  else if(k==3)d=abs(sdTri(q,.17)-.02)-.035;else if(k==4)d=bSpk(q,.34);else if(k==5){d=abs(q.y-.10*sin(q.x*17.))*.62-.045;d=max(d,abs(q.x)-.30);}
  else if(k==6)d=bStr(q,.24);else{vec2 z=vec2(abs(q.x)-.15,q.y);d=min(length(z)-.065,length(q)-.065);}
  bS(g,d,v,1.,a,fd);
}
void bCosmic(inout G g,vec2 q,float h,float h1,float h2,float a,float fd){
  int k=int(h*7.99);float v=bC(h1,0.),w=bC(h1,.37),z=bC(h1,.67);
  if(k<=1){float R=.21;vec2 e=vec2(1.,3.3);float el=length(q*e);float rg=abs((el-.40)*el/max(length(q*e*e),1e-3))-.018-.016*abs(q.x)*2.;float rg2=abs((el-.315)*el/max(length(q*e*e),1e-3))-.008;float fr=step(q.y,0.);
    if(fr<.5){bS(g,rg,w,1.,a,fd);bP(g,rg2,z,1.,a);}float d=length(q)-R;bS(g,d,v,1.,a,fd);float bn=sin(q.y*34.+sin(q.x*9.+h2*9.)*.9);bP(g,max(d+.004,(.25-bn)*.028),k==0?w:z,1.,a);bP(g,max(d,.20-length(q-vec2(-.06,.07))),v,.55,a*3.);if(fr>.5){bS(g,rg,w,1.,a,fd*0.);bP(g,rg2,z,1.,a);}}
  else if(k==2){float d=bMax(length(q)-.30,.245-length(q-vec2(.13,.07)),.01);bS(g,d,v,1.,a,fd);bP(g,bSpk(q-vec2(.13,.08),.13),w,1.1,a);bP(g,length(q-vec2(.24,-.12))-.022,z,1.,a);}
  else if(k==3){bS(g,bStr(q,.33)-.02,v,1.,a,fd);bP(g,bStr(q,.20),w,1.,a);}
  else if(k==4){vec2 p1=q-vec2(.24,.0);for(int i=-1;i<=1;i++){float fi=float(i);float t=clamp((.22-q.x)/.62,0.,1.);float y=q.y-fi*.085*(1.+t*.35)-.03*sin(t*5.+h2*6.)*t;float wd=.032*(1.-t)*(i==0?1.2:.9);bS(g,max(abs(y)-wd,max(q.x-.22,-q.x-(i==0?.42:.30))),i==0?w:z,.95,a,fd*.6);}bS(g,bStr(p1,.19)-.015,v,1.05,a,fd);}
  else if(k==5){float b=max(length(q-vec2(.20,0.))-.33,length(q+vec2(.20,0.))-.33);vec2 f=vec2(abs(q.x),q.y);float fin=max(bSeg(f,vec2(.07,-.13),vec2(.19,-.25))-.045,-q.y-.29);bS(g,min(b,fin),w,1.,a,fd);bP(g,max(b,-10.),v,1.,a);bP(g,max(b,.13-q.y),z,1.,a);bP(g,length(q-vec2(0.,.04))-.060,w,1.,a);bP(g,length(q-vec2(0.,.04))-.038,1.,1.1,a);float t=clamp((-.24-q.y)/.17,0.,1.);bS(g,max(abs(q.x+.012*sin(q.y*50.))-.060*(1.-t),max(q.y+.235,-q.y-.41)),z,1.15,a,fd);}
  else if(k==6){float be=max(max(abs(q.x)-.08-.25*clamp((.0-q.y)/.38,0.,1.),q.y+.02),-q.y-.38);bA(g,be,z,a*2.,.38*smoothstep(-.44,-.05,q.y));float dm=max(length(q-vec2(0.,.08))-.135,.06-q.y);bS(g,dm,w,1.,a,fd);float d=bEl(q-vec2(0.,.05),vec2(.36,.095));bS(g,d,v,1.,a,fd);vec2 l=vec2(abs(abs(q.x)-.12)-.0,q.y-.04);bP(g,min(length(vec2(abs(q.x)-.21,q.y-.045))-.026,length(vec2(abs(q.x)-.07,q.y-.030))-.026),1.,1.1,a);}
  else{for(int i=0;i<3;i++){vec2 e=rot(float(i)*PI/3.)*q;vec2 kq=vec2(1.,2.9);float el=length(e*kq);bS(g,abs((el-.36)*el/max(length(e*kq*kq),1e-3))-.014,i==0?v:i==1?w:z,1.,a,fd*.6);}bS(g,length(q)-.065,1.,1.,a,fd);}
}
float bPin(vec2 q){float d=bEl(q-vec2(0.,-.13),vec2(.125,.225));d=smin(d,bSeg(q,vec2(0.,-.05),vec2(0.,.24))-.045,.09);d=smin(d,length(q-vec2(0.,.27))-.078,.05);return max(d,-.335-q.y);}
void bPinD(inout G g,vec2 q,float v,float w,float a,float fd){float d=bPin(q);bS(g,d-.022,w,1.,a,fd);bP(g,d,1.,1.,a);bP(g,max(d,abs(abs(q.y-.145)-.030)-.013),v,1.,a);bP(g,max(d+.02,abs(q.x+.055)-.012-max(q.y+.1,0.)*1.),1.,.80,a);}
void bBowl(inout G g,vec2 q,float h,float h1,float h2,float a,float fd){
  int k=int(h*7.99);float v=bC(h1,0.),w=bC(h1,.37),z=bC(h1,.67);
  if(k<=2){if(k==0){for(int i=0;i<4;i++){float fi=float(i);float y=q.y-.17+fi*.115;float L=.25+.20*h11(fi+h2*9.);bS(g,max(abs(y)-.024*clamp((q.x+.12+L)/L,0.,1.),max(q.x-.05,-q.x-.10-L)),i==1?w:z,.95,a,fd*.5);}q.x-=.15;}
    float R=.27;float d=length(q)-R;bS(g,d,v,1.,a,fd);vec2 e=rot(h2*TAU)*q;float sw=sin(atan(e.y,e.x)*2.+length(e)*22.+1.3*sin(e.x*13.));bP(g,max(d+.012,(.30-sw)*.035),w,1.,a);bP(g,bMax(d+.035,.255-length(q-vec2(.045,-.045)),.01),1.,1.05,a);vec2 c=vec2(.055,.07);bP(g,min(length(q-c-vec2(-.045,.02))-.027,min(length(q-c-vec2(.045,.03))-.027,length(q-c-vec2(.01,-.055))-.031)),.0,.12,a);}
  else if(k==3)bPinD(g,q*.94,v,w,a,fd);
  else if(k==4){bPinD(g,rot(-.55)*(q-vec2(-.17,-.01))/.80,v,z,a/.8,fd);bPinD(g,rot(.50)*(q-vec2(.17,.0))/.80,v,z,a/.8,fd);bPinD(g,(q-vec2(0.,-.02))/.90,v,w,a/.9,fd);}
  else if(k==5){float n=11.;float an=atan(q.y,q.x);float t=abs(fract(an/TAU*n)-.5)*2.;float r=length(q);float d=(r-mix(.24,.44,pow(t,1.3)))*.55;bS(g,d,v,1.,a,fd);bP(g,d+.045,w,1.,a);bPinD(g,q/.72,z,0.,a/.72,0.);}
  else if(k==6){for(int r=0;r<4;r++)for(int i=0;i<4;i++){if(i>r)continue;vec2 c=vec2((float(i)-float(r)*.5)*.19,.235-float(r)*.165);bS(g,length(q-c)-.066,r==0?w:(r+i)%2==0?v:z,1.,a,fd*.6);bP(g,length(q-c)-.030,1.,1.,a);}}
  else{float d=min(bSeg(q,vec2(-.24,-.24),vec2(.24,.24)),bSeg(q,vec2(-.24,.24),vec2(.24,-.24)));bS(g,d-.075,v,1.,a,fd);bP(g,d-.030,w,1.05,a);}
}
void bToken(inout G g,vec2 q,float h,float h1,float h2,float a,float fd){
  int k=int(h*7.99);float v=bC(h1,0.),w=bC(h1,.37),z=bC(h1,.67);float r=length(q);
  if(k<=1){bS(g,r-.31,v,1.,a,fd);bP(g,abs(r-.245)-.010,0.,.12,a);if(k==0)bP(g,bStr(q,.185)-.008,w,1.05,a);else{bP(g,sdBox(q,vec2(.045,.125))-.012,w,1.05,a);bP(g,abs(r-.175)-.012,w,1.05,a);}float n=20.;float an=fract(atan(q.y,q.x)/TAU*n)-.5;bP(g,length(vec2(an*TAU*.278/n,r-.278))-.011,0.,.15,a);}
  else if(k==2){bS(g,sdBox(q-vec2(0.,-.27),vec2(.235,.065))-.035,v,1.,a,fd);bP(g,bEl(q-vec2(0.,-.185),vec2(.125,.040)),0.,.14,a);bP(g,bSeg(q,vec2(0.,-.18),vec2(.045,.14))-.030,1.,.9,a);bS(g,length(q-vec2(.05,.21))-.125,w,1.,a,fd);bP(g,length(q-vec2(.015,.25))-.030,1.,1.1,a);bP(g,length(q-vec2(.165,-.275))-.030,z,1.1,a);}
  else if(k==3){for(int i=0;i<4;i++){float t=float(i)*PI*.5;vec2 c=vec2(cos(t),sin(t))*.185;float cv=i==0?v:i==1?w:i==2?z:bC(h1,.2);bS(g,length(q-c)-.115,cv,1.,a,fd);bP(g,abs(length(q-c)-.078)-.011,cv,.55,a);bP(g,length(q-c-vec2(-.032,.036))-.018,1.,1.1,a);}}
  else if(k==4){float d=sdBox(q,vec2(.34,.165))-.02;d=max(d,.055-length(vec2(abs(q.x)-.36,q.y)));bS(g,d,v,1.,a,fd);bP(g,max(d,abs(sdBox(q,vec2(.225,.125)))-.008),0.,.15,a);bP(g,bStr(q,.115),w,1.05,a);float dl=max(abs(abs(q.x)-.275)-.009,abs(fract(q.y*13.)-.5)/13.-.022);bP(g,max(d,dl),0.,.15,a);}
  else if(k==5){float b=sdBox(q-vec2(0.,-.05),vec2(.17,.33))-.02;float m=sdBox(q-vec2(0.,.30),vec2(.205,.060))-.015;bS(g,min(b,m),v,1.,a,fd);bP(g,m+.018,w,1.1,a);bP(g,sdBox(q-vec2(0.,.095),vec2(.125,.090))-.02,0.,.14,a);bP(g,sdBox(q-vec2(0.,.095),vec2(.100,.068))-.012,z,.85,a);float zz=abs(q.y-.095-.030*(abs(fract(q.x*13.)-.5)*4.-1.))*.75-.011;bP(g,max(zz,abs(q.x)-.080),1.,1.1,a);bP(g,sdBox(q-vec2(0.,-.075),vec2(.205,.030))-.012,w,1.,a);bP(g,min(length(q-vec2(-.09,-.068))-.022,min(length(q-vec2(.05,-.068))-.018,length(q-vec2(.11,-.068))-.018)),1.,1.1,a);bP(g,sdBox(q-vec2(0.,-.235),vec2(.070,.060))-.008,0.,.16,a);bP(g,sdBox(q-vec2(0.,-.225),vec2(.030,.008))-.004,z,1.1,a);}
  else if(k==6){float d=smin(sdBox(q-vec2(0.,.03),vec2(.21,.075))-.07,bSeg(vec2(abs(q.x),q.y),vec2(.25,.0),vec2(.30,-.14))-.095,.06);bS(g,d,v,1.,a,fd);vec2 c=abs(q-vec2(-.18,.045));bP(g,min(max(c.x-.068,c.y-.023),max(c.y-.068,c.x-.023)),0.,.13,a);bP(g,min(length(q-vec2(.155,.020))-.030,length(q-vec2(.225,.075))-.030),w,1.1,a);bP(g,sdBox(vec2(abs(q.x)-.032,q.y-.03),vec2(.018,.004))-.006,0.,.2,a);}
  else{vec2 e=q;float d=min(max(max(e.x*.9+e.y*.42-.115,-e.x*.9-e.y*.42-.085),max(-e.y-.04,e.y-.38)),max(max(e.x*.9+e.y*.42-.085,-e.x*.9-e.y*.42-.115),max(e.y-.04,-e.y-.38)));d=min(max(d,-1.),d);vec2 A0=vec2(.08,.36),B0=vec2(-.17,-.03),C0=vec2(.17,.03),D0=vec2(-.08,-.36);float t1=max(max(dot(q-A0,normalize(vec2(-.39,.25))),dot(q-A0,normalize(vec2(.36,.0)))),-(q.y+.03));float t2=max(max(dot(q-D0,normalize(vec2(.39,-.25))),dot(q-D0,normalize(vec2(-.36,.0)))),(q.y-.03));d=min(t1,t2);bS(g,d-.022,w,1.,a,fd);bP(g,d,v,1.05,a);}
}
void bAtomic(inout G g,vec2 q,float h,float h1,float h2,float a,float fd){
  int k=int(h*7.99);float v=bC(h1,0.),w=bC(h1,.37),z=bC(h1,.67);float r=length(q),an=atan(q.y,q.x);
  if(k<=2){float n=k==0?8.:k==1?12.:16.;float i=floor(an/TAU*n+.5);float t=an-i*TAU/n;vec2 e=vec2(cos(t),sin(t))*r;float L=mod(i,2.)<.5?.43:.27;float wd=(k==0?.040:.022);float d=e.x<.10?abs(e.y)-wd*e.x/.10:(abs(e.y)-wd*(L-e.x)/(L-.10));d=max(d*.96,e.x-L);bS(g,d,mod(i,2.)<.5?v:w,1.,a,fd);bS(g,r-.055,z,1.05,a,fd*.5);if(k==2&&mod(i,2.)<.5)bP(g,length(e-vec2(.41,0.))-.028,z,1.,a);}
  else if(k==3||k==4){vec2 e=vec2(abs(q.x),q.y-.08);float t=clamp(dot(e-vec2(0.,.10),vec2(.33,-.33))/(2.*.33*.33),0.,1.);vec2 c=vec2(0.,.10)+t*vec2(.33,-.33);float d=length(e-c)-mix(.105,.055,t);d=smin(d,length(q-vec2(0.,.13))-.10,.10);bS(g,d,v,1.,a,fd);if(k==3)bP(g,abs(d+.045)-.010,w,1.05,a);else{float s=abs(fract(q.x*11.)-.5)/11.-.014;bP(g,max(d+.018,s),w,1.,a);}}
  else if(k==5){for(int i=0;i<3;i++){vec2 e=rot(float(i)*PI/3.+.3)*q;vec2 kq=vec2(1.,2.7);float el=length(e*kq);bS(g,abs((el-.40)*el/max(length(e*kq*kq),1e-3))-.011,v,1.,a,fd*.6);float t=float(i)*2.1+h2*6.+gZ*.4;bP(g,length(e-vec2(cos(t)*.40,sin(t)*.40/2.7))-.034,w,1.05,a);}bS(g,r-.075,z,1.,a,fd);bP(g,length(q-vec2(-.02,.025))-.02,1.,1.1,a);}
  else if(k==6){float n=10.;float i=floor(an/TAU*n+.5);float t=an-i*TAU/n;vec2 e=vec2(cos(t),sin(t))*r;bS(g,max(abs(e.y)-.0085,max(e.x-.36,.08-e.x)),v,1.,a,fd*.5);bS(g,length(e-vec2(.375,0.))-.042,mod(i,2.)<.5?w:z,1.,a,fd);bS(g,abs(r-.09)-.022,v,1.,a,fd*.5);}
  else{float R=.27+.065*sin(an*2.+h2*6.)+.045*sin(an*3.+h1*9.);float d=(r-R)*.86;vec2 o2=q-vec2(.045,-.045);float a2=atan(o2.y,o2.x);float d2=(length(o2)-(.27+.065*sin(a2*2.+h2*6.)+.045*sin(a2*3.+h1*9.)))*.86;bS(g,d,v,1.,a,fd);bP(g,abs(d2)-.010,w,1.05,a);bP(g,bSpk(q,.15),z,1.05,a);}
}
void bFire(inout G g,vec2 q,float h,float h1,float h2,float a,float fd){
  int k=int(h*4.99);float v=bC(h1,0.),w=bC(h1,.30),z=bC(h1,.62);float r=length(q),an=atan(q.y,q.x)+h2*3.;float n=k==0?14.:k==1?18.:k==2?12.:k==3?22.:10.;float i=floor(an/TAU*n+.5);float t=an-i*TAU/n;vec2 e=vec2(cos(t),sin(t))*r;float od=mod(i,2.);float L=od<.5?.44:.34;
  if(k==0||k==3){float u=clamp((e.x-.10)/(L-.10),0.,1.);float d=max(abs(e.y)-.019*u-.004,max(e.x-L,.10-e.x));bS(g,d,od<.5?v:w,1.,a,fd*.6);bS(g,length(e-vec2(L-.01,0.))-.026,od<.5?w:z,1.05,a,fd);}
  else if(k==1){for(int j=0;j<4;j++){float rr=.11+float(j)*.105;if(rr>L+.02)break;bS(g,length(e-vec2(rr,0.))-(.010+.0085*float(j)),j%2==0?v:z,1.,a,fd*.6);}}
  else if(k==2){float sg=od<.5?1.:-1.;float y=e.y-sg*.35*e.x*e.x;float u=clamp((e.x-.06)/(L-.06),0.,1.);bS(g,max(abs(y)-.026*sin(u*PI)-.001,max(e.x-L,.06-e.x))*.9,od<.5?v:w,1.,a,fd*.6);bP(g,bSpk(q,.15),z,1.05,a);}
  else{float d=9.;for(int j=0;j<3;j++){float s=.13+float(j)*.115;vec2 b=e-vec2(s,0.);float vv=max(abs(b.x+abs(b.y)*1.1)*.67-.013,abs(b.y)-.010-.20*s);bS(g,vv,j==0?z:j==1?w:v,1.,a,fd*.6);}}
  if(k!=2)bS(g,r-.040,z,1.1,a,fd);
}
void bCine(inout G g,vec2 q,float h,float h1,float h2,float a,float fd){
  int k=int(h*6.99);float v=bC(h1,0.),w=bC(h1,.37),z=bC(h1,.67);float r=length(q);
  if(k<=1){float pc=9.;for(int i=0;i<9;i++){float fi=float(i);vec2 c=vec2((mod(fi,5.)-2.)*.092+(fi>4.5?.046:0.),.135+(fi>4.5?.085:0.)+.02*h11(fi+h2*7.));if(i==8)c=vec2(0.,.285);float d=min(length(q-c)-.058,length(q-c-vec2(.032,.026))-.040);pc=min(pc,d);}bS(g,pc-.012,w,1.,a,fd);bP(g,pc,1.,1.,a);float in2=pc+.028;bP(g,abs(in2)-.004,w,.9,a);float t=bTrap(q-vec2(0.,-.12),.155,.225,.235);bS(g,t-.008,v,1.,a,fd);float tw=mix(.155,.225,clamp((q.y+.355)/.47,0.,1.));float s=abs(fract(q.x/tw*2.5+.5)-.5)-.25;bP(g,max(t,s*tw*.38),1.,1.,a);bP(g,bEl(q-vec2(0.,-.13),vec2(.105,.072)),v,1.,a);bP(g,bStr(q-vec2(0.,-.13),.052),1.,1.05,a);}
  else if(k==2){bS(g,r-.33,v,1.,a,fd);bP(g,abs(r-.295)-.008,0.,.15,a);float an=atan(q.y,q.x)+h2;float i=floor(an/TAU*5.+.5);float t=an-i*TAU/5.;vec2 e=vec2(cos(t),sin(t))*r;bP(g,length(e-vec2(.180,0.))-.075,0.,.13,a);bP(g,r-.042,w,1.1,a);bP(g,r-.016,0.,.13,a);}
  else if(k==3){float b=sdBox(q-vec2(0.,-.09),vec2(.30,.18))-.015;bS(g,b,v,1.,a,fd);vec2 e=q-vec2(-.30,.115);e=rot(-.20)*e;vec2 tq=e-vec2(.30,.045);float t=sdBox(tq,vec2(.31,.040))-.010;bS(g,t,1.,1.,a,fd*.5);float s=abs(fract((tq.x+tq.y)*5.)-.5)-.25;bP(g,max(t,s*.14),0.,.13,a);vec2 bq=q-vec2(0.,.055);float t2=sdBox(bq,vec2(.31,.036))-.006;bP(g,t2,1.,1.,a);float s2=abs(fract((bq.x-bq.y)*5.)-.5)-.25;bP(g,max(t2,s2*.14),0.,.13,a);bP(g,min(sdBox(q-vec2(-.13,-.10),vec2(.11,.010)),min(sdBox(q-vec2(-.13,-.18),vec2(.11,.010)),sdBox(q-vec2(.16,-.14),vec2(.085,.055))))-.004,w,1.05,a);}
  else if(k==4){float f=min(sdBox(vec2(abs(q.x)-.175,q.y),vec2(.125,.085))-.035,sdBox(q-vec2(0.,.055),vec2(.31,.032))-.02);f=max(f,.055-length(q-vec2(0.,-.085)));bS(g,f,1.,1.,a,fd);bP(g,sdBox(q-vec2(-.175,-.005),vec2(.088,.050))-.022,v,1.,a);bP(g,sdBox(q-vec2(.175,-.005),vec2(.088,.050))-.022,w,1.,a);bP(g,min(bSeg(q,vec2(-.23,-.02),vec2(-.18,.03)),bSeg(q,vec2(.12,-.02),vec2(.17,.03)))-.010,1.,1.1,a);}
  else if(k==5){bS(g,bSeg(q,vec2(.03,.20),vec2(.075,.36))-.020,w,1.,a,fd);bP(g,bSeg(q,vec2(.075,.36),vec2(.155,.385))-.020,w,1.,a);float t=bTrap(q-vec2(0.,-.09),.120,.175,.26);bS(g,t-.01,v,1.,a,fd);float y=q.y+.09+.022*sin(q.x*20.+h2*6.);bP(g,max(t,abs(y)-.085),1.,1.,a);bP(g,max(t,abs(y)-.052),z,1.,a);bS(g,sdBox(q-vec2(0.,.185),vec2(.195,.020))-.016,1.,1.,a,0.);}
  else{float t=sdBox(q,vec2(.155,.37))-.015;bS(g,t,v,1.,a,fd);vec2 e=vec2(abs(q.x)-.128,abs(fract(q.y/.105)-.5)*.105);bP(g,max(t,sdBox(vec2(e.x,.0525-e.y-.0525+.0),vec2(.017,.021))-.006),0.,.13,a);float fy=(fract(q.y/.25+.5)-.5)*.25;float id=floor(q.y/.25+.5);bP(g,max(t,sdBox(vec2(q.x,fy),vec2(.082,.095))-.012),id==0.?w:z,1.,a);bP(g,max(t,bStr(vec2(q.x,fy),.062)),1.,1.05,a);}
}
void bGeo(inout G g,vec2 q,float h,float h1,float h2,float a,float fd){
  int k=int(h*5.99);float v=bC(h1,0.),w=bC(h1,.41);float d;if(k==0)d=sdTri(q+vec2(0.,.06),.32);else if(k==1)d=length(q)-.33;else if(k==2)d=max(length(q-vec2(0.,-.14))-.36,-.14-q.y);else if(k==3)d=sdBox(q,vec2(.28,.28));else if(k==4)d=abs(length(q)-.27)-.085;else{d=max(max(abs(q.x+q.y*.45)-.24,abs(q.y)-.22),-9.)*.92;}
  int fl=int(h2*4.99);vec2 e=rot(.785)*q;bS(g,d,v,1.,a,fd);if(fl==1){float s=abs(fract(e.x*8.5)-.5)/8.5-.029;bP(g,max(d+.02,s),0.,.14,a);}else if(fl==2){vec2 z=fract(e*8.)-.5;bP(g,max(d+.02,(length(z)-.25)/8.),w,1.,a);}else if(fl==3){vec2 z=abs(fract(q*8.)-.5)/8.;bP(g,max(d+.02,.0085-min(.0625-max(z.x,z.y),1.)-0.),v,1.,a);float gr=min(.0625-z.x,.0625-z.y)-.0085;bP(g,max(d+.022,gr),0.,.14,a);}else if(fl==4)bP(g,d+.065,w,1.,a);
  vec2 oq=q-vec2(.055,-.05);float d2;if(k==0)d2=sdTri(oq+vec2(0.,.06),.32);else if(k==1)d2=length(oq)-.33;else if(k==2)d2=max(length(oq-vec2(0.,-.14))-.36,-.14-oq.y);else if(k==3)d2=sdBox(oq,vec2(.28,.28));else if(k==4)d2=length(oq)-.355;else d2=max(abs(oq.x+oq.y*.45)-.24,abs(oq.y)-.22)*.92;bP(g,abs(d2)-.0095,w,1.05,a);
}
void bGal(inout G g,vec2 q,float h,float h1,float h2,float a,float fd){
  float r=length(q)+1e-4;float n=2.+floor(h*3.);float K=mix(1.1,2.0,h2)*(h1<.5?1.:-1.);float an=atan(q.y,q.x)+h2*9.+gZ*.1;float u=an/TAU*n+K*log(r/.45)*n*.32;float i=floor(u+.5);float f=u-i;float sl=sqrt(1.+pow(K*.32*TAU,2.));float t=clamp(r/.46,0.,1.);float wd=.115*pow(1.-t,.8)*pow(smoothstep(0.,.35,t),.7)*(2.6/n)+.0;float d=abs(f)*r*TAU/n/sl-wd;d=max(d,r-.46);if(wd<.002)d=max(d,.002);
  float cv=bCc(h1,t*.55);bS(g,d,cv,1.,a,fd);bP(g,d+wd*.62,clamp(cv+.10,0.,1.),1.25,a);float d2=abs(fract(u)-.5)*r*TAU/n/sl-.012*(1.-t);d2=max(d2,max(r-.43,.10-r));bS(g,d2,bCc(h1,.4+t*.3),1.,a,fd*.5);bS(g,r-.050,1.,1.05,a,fd);
}
G gen(vec2 p){
  int m=int(p_blMode+.5);float A=gPx*1.3+gSoft;G g=G(.5,0.,0.,1.);
  if(m==10){float S=165.*p_blDense;vec2 x=p*S+gSd.xy;x.x+=.5*mod(floor(x.y),2.);vec2 c=floor(x);vec2 f=x-c-.5;f-=(h22(c)-.5)*.35;float h=h21(c+3.);float d=length(f*vec2(1.,.82));float o=mix(.62,1.18,smoothstep(.62,.12,d))*(.88+.24*h);o+=.16*(f.y-f.x)*smoothstep(.6,.2,d);float w=smoothstep(.45,.16,gPx*S);float nap=gnd(p*2.2+gSd.xy).x*.10+gnd(p*7.+gSd.yz).x*.05;return G(1.,0.,1.,clamp(mix(.95,o,w)*mix(1.,1.,w)+nap,.3,1.4)*p_blPile+(1.-p_blPile));}
  if(p_blDust>.01){float S=46.;vec2 x=p*S+gSd.zx;vec2 c=floor(x);vec2 f=x-c-.5-(h22(c+gSd.xy)-.5)*.6;float h=h21(c+gSd.yz);if(h<p_blDust*.42){float r=.05+.13*h21(c*1.9+3.);bP(g,(length(f)-r)/S,bC(h21(c*2.7+gSd.zy),0.),.55+.45*h21(c+9.),A);}}
  if(m==3){
    for(int i=0;i<26;i++){float fi=float(i);if(fi>25.*p_blDense)break;float h=h11(fi*1.7+gSd.x*3.),h1=h11(fi*2.9+gSd.y*3.),h2=h11(fi*4.3+gSd.z*3.);float an=(floor(h*3.)-1.)*PI/3.+PI/6.;vec2 d=vec2(cos(an),sin(an));vec2 c=vec2((h1-.5)*2.,(fract(fi*.618+h2*.2)-.5)*1.15);vec2 q=p-c;vec2 z=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)));float L=.12+.38*h2;float v=bC(h11(fi*5.1+gSd.x),0.);int k=int(h11(fi*7.7+gSd.y)*4.99);float W=.0062+.006*h1;
      if(k<=1){for(int j=-1;j<=1;j++){float fj=float(j);float l=L*(1.-.22*abs(fj));float x0=clamp(z.x,-l,l);bS(g,length(vec2(z.x-x0,z.y-fj*.026))-(j==0?W:W*.55),j==0?v:bC(v,.3),1.,A,.38);}bS(g,abs(length(z-vec2(L+.030,0.))-.020)-.006,v,1.1,A,.38);}
      else if(k==2){float s=clamp(floor((z.x+L)/.055),0.,floor(2.*L/.055));vec2 b=vec2(z.x+L-(s+.5)*.055,z.y);bS(g,max(abs(b.x+abs(b.y)*.9)*.74-.0075,abs(b.y)-.030),bC(v,s*.05),1.,A,0.);}
      else if(k==3){float x0=clamp(z.x,-L,L);float y=.034*(abs(fract(x0*6.5)-.5)*4.-1.);bS(g,max(abs(z.y-y)*.75-W,abs(z.x)-L),v,1.05,A,.38);}
      else{float r=length(q);float d1=min(abs(r-.075),abs(r-.045))-.007;float cr=max(min(abs(z.x),abs(z.y))-.005,abs(r-.080)-.022);bS(g,min(d1,cr),v,1.,A,.38);bP(g,r-.014,1.,1.1,A);}}
    return g;}
  if(m==5){
    for(int L=0;L<2;L++){float S=9.+float(L)*6.;vec2 x=rot(.4+float(L))*p*S+gSd.xy+float(L)*7.;vec2 c=floor(x);vec2 f=x-c-.5;float h=h21(c+gSd.yz+float(L)),h1=h21(c*1.7+gSd.zx);if(h<.62){vec2 q=rot(h1*TAU)*(f-(h22(c)-.5)*.3);float d=h<.25?sdBox(q,vec2(.17,.075)):h<.42?length(q)-.095:max(abs(q.y-.06*sin(q.x*20.))-.035,abs(q.x)-.24)*.7;bS(g,d,bC(h21(c*3.1),0.),1.,A*S,.6);}}
    int N=int(5.+7.*p_blDense);for(int i=0;i<16;i++){if(i>=N)break;float fi=float(i);float h=h11(fi*1.7+gSd.x*3.),h1=h11(fi*2.9+gSd.y*3.),h2=h11(fi*4.3+gSd.z*3.);float an=(h-.5)*2.6;vec2 d=vec2(cos(an),sin(an));vec2 z=vec2(dot(p,d),dot(p,vec2(-d.y,d.x))-(fract(fi*.618+h1*.3)-.5)*1.3);float f=5.+5.*h2;float am=.030+.045*h1;float ph=h*40.+gZ*.3;float y=am*sin(z.x*f+ph)+am*.4*sin(z.x*f*2.3+ph*1.7);float sl=am*f*cos(z.x*f+ph)+am*.92*f*cos(z.x*f*2.3+ph*1.7);float tw=cos(z.x*f*1.35+ph*2.);float W=(.016+.010*h2)*(.16+.84*abs(tw));float dd=(z.y-y)/sqrt(1.+sl*sl);float v=bC(h11(fi*5.1+gSd.y),0.);float bk=step(tw,0.);bS(g,abs(dd)-W,v,1.,A,.34);bP(g,abs(dd)-W,bk>.5?bC(v,.33):v,mix(.72,1.12,abs(tw))*(bk>.5?.80:1.),A);if(bk<.5)bP(g,abs(dd)-W*.22,1.,.95,A);}
    return g;}
  int LN=m==4?3:3;
  for(int L=0;L<LN;L++){float fl=float(LN-1-L);float S=(m==4?1.65:m==7?1.9:2.35)*pow(m==4?1.75:1.62,fl)*p_blDense;vec2 x=rot(fl*.55+.12)*p*S+gSd.xy+fl*11.3+float(m)*vec2(5.37,8.71);vec2 c=floor(x);vec2 f=x-c-.5;float h=h21(c+gSd.yz+fl*3.),h1=h21(c*1.7+gSd.zx+fl),h2=h21(c*2.3+gSd.xz+fl),h3=h21(c*3.1+gSd.zy+fl);if(h3>(fl<.5?.86:fl<1.5?.74:.66))continue;float up=(m==1||m==2||m==9)?.9:TAU;vec2 q=rot((h2-.5)*up-(fl*.55+.12))*(f-(h22(c+gSd.zy)-.5)*.06);float a=A*S;float fd=smoothstep(.5,.40,max(abs(f.x),abs(f.y)));
    if(fl>1.5&&m!=4){bFill(g,q,h,h1,a,fd);continue;}
    if(m==0)bCosmic(g,q,h,h1,h2,a,fd);else if(m==1)bBowl(g,q,h,h1,h2,a,fd);else if(m==2)bToken(g,q,h,h1,h2,a,fd);else if(m==4)bGal(g,q,h,h1,h2,a,fd);else if(m==6)bAtomic(g,q,h,h1,h2,a,fd);else if(m==7)bGeo(g,q,h,h1,h2,a,fd);else if(m==8)bFire(g,q,h,h1,h2,a,fd);else bCine(g,q,h,h1,h2,a,fd);}
  return g;
}`;
