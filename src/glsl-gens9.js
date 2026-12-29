/* Auralith — ninth generator set: chrome, mica. */
GLSL.GEN.chrome = `
/* heights here are true heights in pattern units, scaled by 16, so every mode reflects at the same strength */
void cP(inout G g,float al,float v,float h,float o){if(al<=0.)return;float w=al/max(al+g.a*(1.-al),1e-4);g.v=mix(g.v,v,w);g.h=mix(g.h,h,al);g.o=mix(g.o,o,w);g.a+=al*(1.-g.a);}
float cHeart(vec2 q){q.x=abs(q.x);q.y+=.55;if(q.y+q.x>1.)return length(q-vec2(.25,.75))-.35355;vec2 a=q-vec2(0.,1.),b=q-.5*max(q.x+q.y,0.);return sqrt(min(dot(a,a),dot(b,b)))*sign(q.x-q.y);}
float cShape(vec2 q,int k){
  if(k==0)return sdStar(q,.40,.52)-.055;
  if(k==1)return cHeart(q*1.44)/1.44-.030;
  if(k==2)return -smin(-(length(q)-.40),length(q-vec2(.20,.10))-.30,.07);
  if(k==3){float a=atan(q.y,q.x);return (length(q)-.335-.085*cos(a*5.))*.82;}
  if(k==4){vec2 a=abs(q);float n=.62;return (pow(pow(a.x+1e-4,n)+pow(a.y+1e-4,n),1./n)-.46)*.55-.020;}
  if(k==5){vec2 a=vec2(abs(q.x),q.y);float w=length((rot(-.55)*(a-vec2(.21,.13)))*vec2(.80,1.15))-.175;w=smin(w,length((rot(.5)*(a-vec2(.16,-.15)))*vec2(.95,1.15))-.125,.05);return smin(w,sdBox(a,vec2(.012,.20))-.028,.035);}
  return abs(length(q)-.27)-.125;
}
float cCap(vec2 p,vec2 c,vec2 d,float L){vec2 q=p-c;float u=clamp(dot(q,d),0.,L);return length(q-d*u);}
G gen(vec2 p){
  int m=int(p_crmMode+.5);float A=gPx*1.3+gSoft;G g=G(.6,0.,0.,1.);
  if(m==0){
    /* mercury: drops of three sizes that pull together where they touch */
    float F=0.;vec2 dF=vec2(0.);float Rm=0.,ws=1e-4,hv=0.;for(int L=0;L<3;L++){float fl=float(L);float S=1.9*pow(2.1,fl)*p_crmDense;float cv=1.-smoothstep(.10,.42,F);if(cv<=0.)break;vec2 x=p*S+gSd.xy+fl*7.3;vec2 c0=floor(x);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j);float h=h21(c+gSd.yz+fl*3.);if(h>(L==0?.66:L==1?.50:.42))continue;float h1=h21(c*1.7+gSd.zx+fl);vec2 ct=c+.5+(h22(c+gSd.zy+fl)-.5)*.62+.03*vec2(sin(gZ+h*30.),cos(gZ*.8+h1*30.));float R=(.20+.26*h1)*mix(.75,1.15,min(p_crmFlow,1.5)*.6);vec2 q=(x-ct);float W=R*1.62;float r2=dot(q,q)/(W*W);if(r2>=1.)continue;float k=1.-r2;float w=k*k*k*cv;F+=w;dF+=-6.*k*k*q/(W*W)*S*cv;Rm+=w*R/S;hv+=w*h1;ws+=w;}}
    float T=.235;float d=(T-F)/max(length(dF),2.);float al=smoothstep(A,-A,d);if(al<=0.)return g;Rm/=ws;float u=max(F-T,0.);float hh=Rm*1.15*(sqrt(1.-exp(-u*2.6)+.004)-.063);return G(.30+.55*hv/ws,hh*16.,al,mix(.80,1.,smoothstep(0.,.20,u)));}
  if(m==1){
    /* tubes: woven Truchet pipes in two depths */
    for(int L=0;L<2;L++){float fl=float(1-L);float S=mix(2.7,4.6,fl)*p_crmDense;vec2 x=rot(fl*.6)*p*S+gSd.xy+fl*9.1;vec2 c=floor(x);vec2 f=x-c;float a=A*S;float hw=.150+.02*p_crmFlow;float h=h21(c+gSd.yz+fl),h2=h21(c*1.7+gSd.zx+fl);float d0,d1;if(h<.30){vec2 z=h2<.5?f:f.yx;d0=abs(z.y-.5);d1=abs(z.x-.5);}else{if(h2<.5)f.x=1.-f.x;d0=abs(length(f)-.5);d1=abs(length(1.-f)-.5);}
      for(int k=0;k<2;k++){float d=k==0?d0:d1;float al=smoothstep(a,-a,d-hw);float sh=smoothstep(hw*1.9,hw*.7,d)*(1.-al);g.o*=1.-.50*sh*g.a;if(al<=0.)continue;float t=d/hw;float hh=sqrt(max(1.-t*t*.965,.0))*hw;float bnd=0.;cP(g,al,mix(.35,.75,1.-fl),(hh+(1.-fl)*.10)/S*16.,mix(.62,1.,1.-fl*.55)*mix(.75,1.,smoothstep(1.,.7,t)));}}
    return g;}
  if(m==2){
    /* foil balloons: blurred distance gives the puff, a pinched seam gives the crinkle */
    for(int L=0;L<3;L++){float fl=float(2-L);float S=1.35*pow(1.62,fl)*p_crmDense;vec2 x=p*S+gSd.xy+fl*13.7;vec2 c=floor(x);vec2 f=x-c-.5;float h=h21(c+gSd.yz+fl*3.);if(h>(fl<.5?.88:.62))continue;float h1=h21(c*1.7+gSd.zx+fl),h2=h21(c*2.3+gSd.xz+fl);vec2 q=rot((h2-.5)*.60+.05*sin(gZ*.7+h*20.))*(f-(h22(c+gSd.zy+fl)-.5)*.04)*1.06;int k=int(h1*6.99);float d=cShape(q,k);float a=A*S;float al=smoothstep(a,-a,d);if(al<=0.)continue;
      float dp=k==1?.25:k==3?.27:k==0?.23:k==4?.20:k==2?.15:.135;float H=0.;for(int i=0;i<9;i++){vec2 o=i==0?vec2(0.):vec2(cos(float(i)*TAU/8.),sin(float(i)*TAU/8.))*(i%2==0?.050:.030);float t=clamp(-cShape(q+o,k)/dp,0.,1.);H+=sqrt(t*(2.-t)+.0004)*(i==0?1.5:1.);}H/=9.5;float e=clamp(-d/.17,0.,1.);float an=atan(q.y,q.x);float wr=(gnd(vec2(an*9.+h*30.,e*1.2)).x*.6+gnd(vec2(an*21.+h1*30.,e*2.)).x*.5)*exp(-e*4.2)*smoothstep(.0,.10,e)*p_crmFlow;H=H*smoothstep(-.02,.16,e)+wr*.10;
      float rim=smoothstep(.10,.045,e);float seam=smoothstep(.115,.085,e)*smoothstep(.055,.080,e);cP(g,al,.12+.80*h2,H*dp*.92/S*16.,1.-.42*seam);}
    return g;}
  if(m==3){
    /* ripples crossing on a pool of liquid metal */
    float H=0.;for(int i=0;i<5;i++){float fi=float(i);if(fi>1.5+2.*p_crmDense)break;vec2 c=(h22(vec2(fi*3.7+gSd.x,gSd.y+fi*1.3))-.5)*vec2(1.7,.95);float r=length(p-c);float R=.16+.62*h11(fi*2.3+gSd.z);float fq=mix(46.,74.,h11(fi*5.1+gSd.y));float ph=r*fq-gZ*2.-R*fq;float en=exp(-pow((r-R*.72)/(.30+.14*fi*.3),2.))*smoothstep(.0,.05,r+.02);H+=sin(ph)*en*.0115/(1.+r*1.1)*(fq>60.?.8:1.);H+=.020*exp(-r*r*900.)*(h11(fi+gSd.x)<.5?1.:-.6);}
    vec2 w=p+.10*vec2(gnd(p*1.3+gSd.xy+gZ*.06).x,gnd(p*1.3+gSd.yz).x);float sw=gnd(w*1.35+gSd.zx).x*.110+gnd(w*2.9+gSd.xz-gZ*.05).x*.035;H=H*p_crmFlow+sw;return G(.45+gnd(p*.9+gSd.zy).x*.45,H*16.,1.,1.);}
  /* hot rod: nested streamlined ribs with painted flashes between them */
  vec2 q=rot(-.10+.30*(h11(gSd.z)-.5))*p;float sg=h11(gSd.x)<.5?-1.:1.;q.x*=sg;vec2 c=vec2(-.42+.35*h11(gSd.y),(h11(gSd.x+3.)-.5)*.30);float bend=.10*p_crmFlow*(q.x-c.x)*(q.x-c.x);q.y+=bend*(h11(gSd.z+5.)<.5?1.:-1.);
  float f=cCap(q,c,vec2(1.,0.),4.)-.045;float PW=.112/p_crmDense;float u=f/PW;float k=floor(u);float x=u-k;float hr=h11(k*1.7+gSd.y*3.);float v,h,o=1.;
  if(f<0.){float t=clamp(-f/.045,0.,1.);v=.80;h=.045*sqrt(t*(2.-t)+1e-4);return G(v,h*16.*.75,1.,1.);}
  float gp=.055;float s;float n=hr<.40?1.:hr<.72?2.:4.;float bw;vec2 seg;if(hr>.72&&hr<.86){n=1.;}
  float y=(x-gp)/(1.-2.*gp);float yy=clamp(y,0.,.9999)*n;float r=fract(yy);float w=PW*(1.-2.*gp)/n;float t=min(r,1.-r)*2.;h=w*.5*sqrt(t*(2.-t)*.97+.002);float grv=min(r,1.-r)*w;o=mix(.10,1.,smoothstep(-A*.3,.0035+A,grv));float out1=smoothstep(-A,A,min(x-gp,1.-gp-x)*PW);o=mix(.05,o,out1);h*=out1;
  bool paint=hr>.72&&hr<.86;v=n<1.5?.72:.85;if(paint){v=.22;h=w*.5*(.35*sqrt(t*(2.-t)+.002));}
  return G(v,h*16.*(n>3.?1.2:.85),1.,o);
}`;

GLSL.GEN.mica = `
/* one size of mica flake: soft-edged platelets, each catching the light at its own tilt */
float mF(vec2 p,float S,float s,float sharp){vec2 x=p*S+s;vec2 c=floor(x);vec2 q=x-c-.5-(h22(c+s)-.5)*.45;float h=h21(c+gSd.xy+s),h1=h21(c*1.7+gSd.yz+s);q=rot(h*TAU)*q;float d=length(q*vec2(1.,1.25+h1*.6))/(.24+.26*h1);float tl=.5+.5*cos(h*TAU*3.+dot(p,vec2(5.,-3.7))+gnd(p*2.1+s).x*3.+gZ*1.5);float b=pow(tl,sharp);float fd=smoothstep(.55,.20,gPx*S);return mix(1.6/(sharp+4.),smoothstep(1.,.45,d)*b*1.9,fd);}
float mShim(vec2 p){float a=p_miGrain;return mF(p,150.*a,3.1,9.)*.55+mF(p,270.*a,7.7,7.)*.60+mF(p,470.*a,11.3,5.)*.55;}
float mGlint(vec2 p){float a=p_miGrain;float g=0.;for(int i=0;i<2;i++){float S=(i==0?52.:96.)*a;vec2 x=p*S+gSd.zx+float(i)*5.;vec2 c=floor(x);float h=h21(c+gSd.xy+float(i)*3.);if(h>.13)continue;vec2 q=x-c-.5-(h22(c+2.)-.5)*.6;float tw=.45+.55*sin(h*900.+gZ*3.);float r=length(q);g+=tw*(smoothstep(.16,.03,r)+.22*exp(-r*r*26.));}return g*p_miSpark;}
void mP(inout G g,float al,float v,float h,float o){if(al<=0.)return;float w=al/max(al+g.a*(1.-al),1e-4);g.v=mix(g.v,v,w);g.h=mix(g.h,h,al);g.o=mix(g.o,o,w);g.a+=al*(1.-g.a);}
vec2 mWp(vec2 p,float k){for(int i=0;i<4;i++){float fi=float(i);float f=1.1*pow(1.55,fi);vec3 n=gnd(p*f+gSd.xy+fi*4.1+gZ*.05);p+=k*.20*vec2(n.z,-n.y)/f*.55+k*.030*vec2(n.x,-n.x);}return p;}
/* how thick the thrown powder is at q, measured from the burst centre */
float mDen(vec2 q,int oct){float r=length(q)+1e-4;vec2 dv=q/r;float ray=gnd(dv*2.2+gSd.xy).x*.75+gnd(dv*5.3+gSd.yz).x*.45+gnd(dv*13.+gSd.zx).x*.28;vec2 wp=q+.05*p_miFlow*vec2(gnd(q*5.+gSd.xy).x,gnd(q*5.+gSd.yz).x);float reach=.42*(1.+.85*ray*p_miFlow);return clamp((reach-r)/max(reach,.08)*1.35+(fbm2(wp*4.2+gSd.xz-dv*gZ*.05,oct)-.5)*2.1,-.7,1.6);}
G gen(vec2 p){
  int m=int(p_miMode+.5);float A=gPx*1.3+gSoft;float sh=mShim(p),gl=mGlint(p);
  if(m==0){
    /* pigment stirred through clear resin: silky folds, three powders that never quite mix */
    vec2 w=mWp(p,1.35*p_miFlow);float e=.002;vec2 wx=mWp(p+vec2(e,0.),1.35*p_miFlow);float b=fbm2(w*1.15+gSd.zx,4);float bx=fbm2(wx*1.15+gSd.zx,4);vec2 w2=mWp(p+vec2(0.,e),1.35*p_miFlow);float by=fbm2(w2*1.15+gSd.zx,4);vec2 gr=vec2(bx-b,by-b)/e;float an=atan(gr.y,gr.x);float st=clamp(length(gr)*.9,0.,1.);
    float fold=b*26.+gnd(w*3.1+gSd.yz).x*2.2;float sat=.5+.5*cos(fold);sat=sat*sat*(3.-2.*sat);float lit=.5+.5*cos(an-2.2);float silk=mix(.42,mix(sat,lit,.45),st);float pg=b*2.7+gSd.x*2.;float k=floor(pg);float fp=pg-k;float v=mix(h11(k*3.1+gSd.y),h11(k*3.1+3.1+gSd.y),smoothstep(.32,.68,fp+.05*gnd(w*9.).x));v=.10+.78*v;v+=(silk-.5)*.20;
    float o=.34+.78*silk+sh*(.30+.85*silk)+gl*(.5+1.1*silk);float vein=smoothstep(.10,.0,abs(fp-.5))*.35;o+=vein*sh*1.4;v=mix(v,1.,clamp(gl*.55+vein*sh*.5,0.,.85));return G(clamp(v,0.,1.),silk*.8*st+sh*.05,1.,o);}
  if(m==1){
    /* thrown powder: a dense core, streaks along the throw, then loose grains */
    vec2 c=(vec2(h11(gSd.x),h11(gSd.y))-.5)*vec2(.5,.25);vec2 q=p-c;float r=length(q)+1e-4;float an=atan(q.y,q.x);vec2 dv=q/r;float ray=gnd(dv*2.2+gSd.xy).x*.75+gnd(dv*5.3+gSd.yz).x*.45+gnd(dv*13.+gSd.zx).x*.28;vec2 wp=q+.05*p_miFlow*vec2(gnd(q*5.+gSd.xy).x,gnd(q*5.+gSd.yz).x);float cl=fbm2(wp*4.2+gSd.xz-dv*gZ*.05,6)-.5;float reach=.42*(1.+.85*ray*p_miFlow);float den=(reach-r)/max(reach,.08)*1.35+cl*2.1;den=clamp(den,-.7,1.6);
    float hue=.5+.5*gnd(dv*1.1+gSd.zy).x*1.5+cl*.45+.22*sin(r*7.+gSd.z);float v0=.12+.80*clamp(hue,0.,1.);float body=smoothstep(.30,.95,den);float puff=.5+.5*clamp(gnd(wp*7.+gSd.yx).x*1.2+gnd(wp*17.).x*.5,-1.,1.);G g=G(v0,0.,0.,1.);
    float hz=smoothstep(-.25,.9,den);mP(g,hz*hz*.42,v0,.0,.55+.35*puff);mP(g,body,clamp(v0+(puff-.5)*.16,0.,1.),puff*.9+body*.6,.42+.55*puff+sh*(.55+.8*puff)+gl*1.5);
    for(int L=0;L<4;L++){float fl=float(L);float S=(L==0?34.:L==1?66.:L==2?120.:200.)*sqrt(p_miGrain);vec2 x=q*S+gSd.zy+fl*5.;vec2 i=floor(x);float h=h21(i+gSd.xy+fl*3.),h1=h21(i*1.7+gSd.yz+fl);if(h>.74)continue;vec2 gc=i+.5+(h22(i+3.)-.5)*.5;vec2 z=x-gc;if(dot(z,z)>.36)continue;float dc=mDen((gc-gSd.zy-fl*5.)/S,3);float pr=smoothstep(-.62,.55,dc)*(.10+.62*smoothstep(-.5,.7,dc))*(L==0?.45:1.);if(h>pr)continue;z=vec2(dot(z,dv)*mix(1.,.55,smoothstep(.1,.6,r)),dot(z,vec2(-dv.y,dv.x)));float R=.10+.20*h1;float a=smoothstep(A*S,-A*S,length(z)-R);float tl=.5+.5*cos(h1*TAU*2.+dot(p,vec2(6.,4.))+gZ*2.);mP(g,a,clamp(v0+(h1-.5)*.35,0.,1.),.6,.55+1.25*pow(tl,4.)*p_miSpark);}
    g.v=mix(g.v,1.,clamp(gl*.5*body,0.,.8));return g;}
  if(m==2){
    /* petri blooms: drops spreading through resin, lace at every edge */
    float v=.10,h=0.,o=.40+.25*sh;float bg=fbm2(p*2.+gSd.xy,4);v=.08+.18*bg;for(int L=0;L<3;L++){float fl=float(2-L);float S=1.45*pow(1.75,fl);vec2 x=p*S+gSd.zx+fl*9.7;vec2 c0=floor(x);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j);float hh=h21(c+gSd.yz+fl*3.);if(hh>(fl<.5?.72:.55))continue;float h1=h21(c*1.7+gSd.zx+fl),h2=h21(c*2.3+gSd.xz+fl);vec2 q=x-c-.5-(h22(c+gSd.zy)-.5)*.5;float R=.40+.26*h1;float r=length(q);if(r>1.15)continue;vec2 dv=q/max(r,1e-3);
        float edge=R*(1.+.16*gnd(dv*1.6+c*3.1).x+.05*gnd(dv*5.+c).x);float td=gnd(vec2(dv*9.+c*5.)+q*1.5).x*.6+gnd(dv*21.+c*2.+q*2.).x*.5+gnd(dv*43.+c*4.+q*4.).x*.25;float fe=td*.115*p_miFlow;float d=(r-edge-fe*smoothstep(.2,1.,r/edge))/S;float a=smoothstep(.0045+A,-.0045-A,d);if(a<=0.)continue;float u=clamp(r/edge,0.,1.);
        float base=.14+.70*h2;float ring=sin(u*u*15.+h1*9.+td*1.3*p_miFlow);float rv=base+.13*ring;float cs=smoothstep(.62,.96,u+td*.16);float silk=.5+.5*sin(u*24.+td*3.*p_miFlow+h1*20.);float vv=mix(rv,mix(base,1.,.80),cs*cs);float ce=smoothstep(.34,.0,u+td*.10);vv=mix(vv,fract(base+.45),ce);float oo=.45+.42*silk+sh*(.45+.75*silk)+gl*1.2+cs*.28;float ln=smoothstep(.010,.0,abs(d+.004))*1.;oo*=1.-.25*smoothstep(-.012,.0,d);
        v=mix(v,clamp(vv,0.,1.),a);o=mix(o,oo,a);h=mix(h,.35*silk+cs*.5+fl*.1,a);}}
    v=mix(v,1.,clamp(gl*.45,0.,.8));return G(clamp(v,0.,1.),h,1.,o);}
  if(m==3){
    /* pressed pigment pans */
    float S=3.1;vec2 x=p*S+vec2(gSd.x,gSd.y);float row=floor(x.y/.94);x.x+=.5*mod(row,2.);vec2 c=vec2(floor(x.x),row);vec2 q=vec2(x.x-c.x-.5,x.y-(row+.5)*.94);float a=A*S;float h=h21(c+gSd.yz),h1=h21(c*1.7+gSd.zx),h2=h21(c*2.3+gSd.xz);float r=length(q);float an=atan(q.y,q.x);float R=.425;
    float base=.03;float o=.62+.10*gnd(p*40.).x;float ho=0.;float sd=smoothstep(R+.10,R-.02,length(q-vec2(.022,-.030)));o*=1.-.62*sd;float v=base;
    float al=smoothstep(a,-a,r-R);float rm=(r-(R-.024))/.024;float met=.62+.55*pow(.5+.5*cos(an-2.2),3.)+.35*pow(.5+.5*cos(an+.9),8.);met*=.72+.40*sqrt(max(1.-rm*rm,0.));v=mix(v,.97,al);o=mix(o,met,al);ho=mix(ho,1.2,al);
    float pr=R-.052;float pa=smoothstep(a,-a,r-pr);vec2 z=q/pr;float tp=floor(h*6.);float em=0.;if(tp<1.){float k=an/TAU*16.;em=.5+.5*cos(k*TAU)*smoothstep(.08,.3,r/pr);}else if(tp<2.)em=.5+.5*cos(length(z-vec2(0.,-.9))*26.);else if(tp<3.){float d=sdStar(z,.62,.46);em=smoothstep(.03,-.03,d)*.8+.5*smoothstep(.02,.0,abs(d-.16)-.015);}else if(tp<4.){vec2 t=rot(.785)*z*3.4;vec2 g2=abs(fract(t)-.5);em=smoothstep(.06,.16,min(.5-g2.x,.5-g2.y));}else if(tp<5.){em=.5+.5*sin(z.x*15.+1.6*sin(z.y*6.));}
    vec2 e=vec2(.012,0.);float dd=gnd(q*3.+c*3.).x;float sw=0.;if(h2<.30*p_miFlow){vec2 t=rot((h1-.5)*1.6+.7)*z;float yy=t.y+.10*sin(t.x*2.+h*9.);float br=gnd(vec2(t.x*1.6,yy*26.)+h*50.).x*.6+gnd(vec2(t.x*2.,yy*60.)).x*.4;sw=smoothstep(.42,.30,abs(yy)+br*.05)*smoothstep(.95,.55,abs(t.x)+br*.25);em=mix(em,.35+br*.35,sw);}
    float pv=.12+.74*h1;float silk=.5+.5*cos(dot(z,vec2(1.6,-1.2))*1.7+dd*1.6+h2*4.);float po=.40+.42*silk+(em-.4)*.20+sh*(.55+.70*silk)+gl*1.2;po*=mix(.55,1.,smoothstep(0.,-.045,r-pr));float vv=pv+.16*(silk-.5)+.05*(em-.5);vv=mix(vv,1.,clamp(gl*.45,0.,.8));v=mix(v,clamp(vv,0.,.95),pa);o=mix(o,po,pa);ho=mix(ho,.35+em*.32*(1.-sw*.5)+sh*.03,pa);
    float dst=0.;for(int L=0;L<2;L++){float s2=L==0?70.:130.;vec2 y=p*s2+gSd.zy+float(L)*3.;vec2 i=floor(y);float hh=h21(i+gSd.xy+float(L));vec2 k=y-i-.5-(h22(i)-.5)*.5;float pb=.10*smoothstep(.72,.42,r)*p_miFlow;if(hh<pb){float R2=(.12+.2*h21(i*1.9))*smoothstep(0.,.02,pb-hh);dst=max(dst,smoothstep(A*s2,-A*s2,length(k)-R2)*step(.03,R2));}}
    float df=dst*(1.-al);v=mix(v,pv,df);o=mix(o,.7+.8*h2,df);return G(clamp(v,0.,1.),ho,1.,max(o,.02));}
  /* layered soap: matte pours, a glittering mica line between each */
  float pl=0.;for(int i=0;i<5;i++){float fi=float(i);float cx=(h11(fi*2.3+gSd.x)-.5)*1.9;float wd=.09+.13*h11(fi*3.1+gSd.y);float t=(p.x-cx-.05*sin(p.y*8.+fi*2.))/wd;pl+=(h11(fi*5.3+gSd.z)-.38)*.42*exp(-t*t)*p_miFlow;}
  float wv=.050*gnd(vec2(p.x*1.6,p.y*.8)+gSd.xy).x+.014*gnd(vec2(p.x*5.5,p.y*2.)+gSd.yz).x+.0035*gnd(vec2(p.x*19.,p.y*7.)).x;float e=.0015;float y=p.y+pl+wv*1.5;float N=8.5;float yy=y*N+gSd.z*3.;float k=floor(yy);float off=(h11(k*1.9+gSd.x)-.5)*.35,off1=(h11((k+1.)*1.9+gSd.x)-.5)*.35;float f=yy-k;float lo=.5*0.+.12+off*.5,hi=1.;float id=k;float b0=.15+off;if(f<b0){id=k-1.;}
  float d=abs(f-b0)/N;float nb=min(d,min(abs(f-(1.+.15+off1)),abs(f+1.-(.15+(h11((k-1.)*1.9+gSd.x)-.5)*.35)))/N);
  float hc=h11(id*2.7+gSd.y);float v=.10+.72*hc;vec2 sq=p+vec2(0.,pl*.8);float mt=gnd(sq*vec2(3.,9.)+id*5.).x*.6+gnd(sq*vec2(9.,22.)+id*3.).x*.4;v+=mt*.055;float bub=0.;{vec2 x=p*62.+gSd.zx;vec2 i=floor(x);float hh=h21(i+4.);if(hh<.035){float r=length(x-i-.5-(h22(i)-.5)*.5)-.07-.12*h21(i*1.7);bub=smoothstep(A*62.,-A*62.,r);}}
  float sp=step(.52,h11(id*4.1+gSd.z));float o=.80+.07*mt-.20*bub;o+=sp*(sh*.62+gl*.9-.16);float ln=.0050+.0038*gnd(vec2(p.x*9.,k*3.)).x+.0024*gnd(vec2(p.x*41.,k)).x;float lm=smoothstep(A+.0008,-A-.0008,nb-ln);float scat=0.;v=mix(v,.985,lm);o=mix(o,.34+sh*1.55+gl*1.6,lm);o*=1.-.22*(1.-lm)*smoothstep(.022,.0,nb-ln);
  return G(clamp(v,0.,1.),mt*.18-lm*.35-bub*.4+lm*sh*.25,1.,max(o,.05));
}`;
