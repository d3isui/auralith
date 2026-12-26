/* Auralith — sixth generator set: disco, groovy, funk. */
GLSL.GEN.disco = `
G gen(vec2 p){
  int m=int(p_diMode+.5);float A=gPx*1.3+gSoft;
  if(m==2){
    /* reflected light spots thrown outward from the ball */
    float r=length(p)+1e-4;float a=atan(p.y,p.x);float K=5.2*p_diTiles;float u=log(r+.10)*K-gZ*.05;float row=floor(u);float n=floor(TAU*K*.80);float an=(a/TAU+.5+gZ*.004)*n+.5*mod(row,2.);float c=floor(an);c=mod(c,n);vec2 f=vec2(fract(an)-.5,u-row-.5);float h=h21(vec2(c,row)+gSd.xy),h2=h21(vec2(c*1.7,row)+gSd.yz);
    if(h>.62)return G(0.,0.,0.,1.);f-=(vec2(h2,h11(h*91.))-.5)*.25;f=rot((h2-.5)*.9)*f;float un=r*TAU/n;float d=pow(pow(abs(f.x)/(.17+.12*h2),2.6)+pow(abs(f.y)/(.20+.12*h),2.6),1./2.6)-1.;d*=.20*un;float sf=.0025+.010*r+A;float s=1.-smoothstep(-sf,sf,d);return G(.15+.80*h2,0.,s*(.45+.55*h11(h*37.))*smoothstep(.05,.25,r),1.);}
  float al=1.;vec3 N;vec2 tc;vec2 id;float ex,ey;float lim=1.;
  if(m==0){float R=.40;vec2 q=p/R;float r2=dot(q,q);float r=sqrt(r2);al=smoothstep(A,-A,(r-1.)*R);
    float cord=max(abs(p.x)-.0035,R-.01-p.y);float cap=sdBox(p-vec2(0.,R+.012),vec2(.040,.020))-.006;float cm=max(smoothstep(A,-A,cord),smoothstep(A,-A,cap));
    if(al<=0.)return G(.35,.4,cm,1.-min(abs(p.x)*16.,.8));
    vec3 n=vec3(q,sqrt(max(1.-r2,0.)));float t=.32;mat2 T=rot(t);n.yz=T*n.yz;float NN=floor(26.*p_diTiles);float lat=asin(clamp(n.y,-1.,1.));float v=(lat/PI+.5)*NN;float row=clamp(floor(v),0.,NN-1.);float lc=((row+.5)/NN-.5)*PI;float M=max(floor(2.*NN*cos(lc)),3.);float lon=atan(n.x,n.z)+gZ*.15+gSd.x;float u=(lon/TAU+.5)*M;float col=floor(u);float cl=((col+.5)/M-.5)*TAU-gZ*.15-gSd.x;
    N=vec3(sin(cl)*cos(lc),sin(lc),cos(cl)*cos(lc));N.yz=transpose(T)*N.yz;id=vec2(mod(col,M),row);float w=TAU*cos(lat)/M,hh=PI/NN;ex=(.5-abs(fract(u)-.5))*w*R;ey=(.5-abs(fract(v)-.5))*hh*R;lim=max(n.z*0.+sqrt(max(1.-r2,0.)),.12);
  }else{float S=17.*p_diTiles;vec2 w=p+.05*vec2(gnd(p*1.7+gSd.xy+gZ*.05).x,gnd(p*1.7+gSd.yz).x);vec2 x=w*S+gSd.xy;id=floor(x);vec2 f=x-id-.5;vec2 cp=(id+.5-gSd.xy)/S;ex=(.5-abs(f.x))/S;ey=(.5-abs(f.y))/S;vec3 g=gnd(cp*2.3+gSd.zx+gZ*.05);vec3 g2=gnd(cp*5.1+gSd.xz);N=normalize(vec3(-g.yz*.42-g2.yz*.16,1.));}
  vec3 j=h33(vec3(id,gSd.z))-.5;N=normalize(N+j*.16*p_diJitter);vec3 R3=reflect(vec3(0.,0.,-1.),N);
  float b=.24+.30*smoothstep(-.7,.9,R3.y);float hue=0.,ws=1e-3;
  for(int i=0;i<7;i++){float fi=float(i);vec3 L=normalize(h33(vec3(fi*3.1+2.,gSd.x,gSd.y))*vec3(2.6,2.,1.6)-vec3(1.3,.85,.45));float s=max(dot(R3,L),0.);float k=pow(s,7.)*.55+pow(s,60.)*1.5;b+=k;float w=pow(s,5.);hue+=w*fract(fi*.381+gSd.z);ws+=w;}
  b*=.72+.56*h21(id*1.3+gSd.zy);float glint=step(.955,h21(id*2.1+gSd.xz+floor(gZ*.7)))*p_diSpark;b+=glint*1.3;
  float v=clamp(mix(.38,hue/ws,smoothstep(.02,.30,ws)*p_diColor)+(h21(id+9.)-.5)*.16,0.,1.);v=mix(v,1.,clamp((b-1.05)*.75,0.,1.));
  float g=.0012+.0006;float e=min(ex,ey)*mix(1.,lim,.6);float cov=smoothstep(g*.4-A*.6,g+A*.8,e);float fade=smoothstep(A*3.,A*9.,.5*max(ex,ey)+.006);cov=mix(.62,cov,fade);float bev=smoothstep(g,g+.0035,e);
  if(m==0)b*=.45+.60*sqrt(lim);float o=mix(.10,b*(.86+.14*bev),cov);return G(v,m==0?0.:bev*.12,al,clamp(o,0.,2.));
}`;

GLSL.GEN.groovy = `
float gvStripe(float x,float hw,float A,out float inside){inside=smoothstep(A,-A,abs(x)-hw);return 0.;}
/* a bundle of nested stripes seen across x; symmetric, so it always lines up with its neighbours */
void gvBand(inout G g,float x,float hw,float A,float sh){
  float ax=abs(x);float n=floor(p_gvBands+.5);float s=smoothstep(hw*1.55,hw*.92,ax)*sh;g.o*=1.-.42*s;float a=smoothstep(A,-A,ax-hw);if(a<=0.)return;
  float u=clamp(ax/hw,0.,.9999)*n;float k=floor(u);float f=u-k;float w=A*n/hw;float v=(k+.5)/n;float vn=(min(k+1.,n-1.)+.5)/n,vp=(max(k-1.,0.)+.5)/n;v=f>.5?mix(v,(v+vn)*.5,smoothstep(1.-w,1.,f)):mix((v+vp)*.5,v,smoothstep(0.,w,f));
  float ln=min(f,1.-f)*hw/n;float gl=p_gvLine*.012;float cov=gl>0.0001?smoothstep(gl-A,gl+A,min(ln,hw-ax)):1.;v=mix(0.,.12+.88*v,cov);g.v=mix(g.v,v,a);g.o=mix(g.o,1.-.10*smoothstep(.75,1.,ax/hw),a);g.h=mix(g.h,.5+.4*sqrt(max(1.-ax*ax/(hw*hw),0.)),a);g.a=max(g.a,a);
}
vec2 gvW(vec2 p){vec2 q=p*1.0;float k=p_gvMelt;for(int i=0;i<4;i++){float f=1.6+float(i)*1.15;q+=k*vec2(sin(q.y*f*1.9+gSd.x*3.+float(i)*1.7+gZ*.25),sin(q.x*f*1.6+gSd.y*3.+float(i)*2.3-gZ*.2))*.105/(.6+float(i)*.55);}q.y-=k*.10*pow(max(gnd(vec2(p.x*3.2,.3)+gSd.xy).x+.25,0.),2.)*smoothstep(.5,-.6,p.y)*4.;return q;}
G gen(vec2 p){
  int m=int(p_gvMode+.5);float A=gPx*1.3+gSoft;
  if(m==0){
    float S=2.35;vec2 x=p*S+gSd.xy;vec2 c=floor(x);vec2 f=x-c;float a=A*S;float hw=.40;G g=G(0.,0.,p_gvCut>.5?0.:1.,1.);float h=h21(c+gSd.yz),h2=h21(c*1.7+gSd.zx);
    if(h<.24){bool sw=h2<.5;vec2 z=sw?f:f.yx;gvBand(g,z.y-.5,hw,a,0.);gvBand(g,z.x-.5,hw,a,1.);}
    else{if(h2<.5)f.x=1.-f.x;vec2 z=f;float r1=length(z),r2=length(1.-z);if(h>.62){gvBand(g,r1-.5,hw,a,0.);gvBand(g,r2-.5,hw,a,1.);}else{gvBand(g,r2-.5,hw,a,0.);gvBand(g,r1-.5,hw,a,1.);}}
    return g;}
  if(m==1){
    G g=G(0.,0.,p_gvCut>.5?0.:1.,1.);for(int L=0;L<3;L++){float fl=float(2-L);float S=1.75*pow(1.55,fl);vec2 x=p*S+gSd.xy+fl*13.7;vec2 c=floor(x);vec2 f=x-c-.5;float h=h21(c+gSd.yz+fl*3.);if(h>.86)continue;float h1=h21(c*1.7+gSd.zx+fl),h2=h21(c*2.3+gSd.xz+fl);float sz=.36+.11*h1;vec2 q=(f-(h22(c+gSd.zy+fl)-.5)*(1.-sz*2.02))/sz;float a=A*S/sz;float n=h2<.35?5.:h2<.75?6.:8.;float r=length(q);float an=atan(q.y,q.x)+h1*TAU+gZ*.08*(h2-.5);
      float k=floor(an/TAU*n+.5);float t=an-k*TAU/n;vec2 z=vec2(cos(t),sin(t))*r;float pr=sin(PI/n)*.62+.04;float pc=1.-pr;
      float d=length(z-vec2(clamp(z.x,.30,pc),0.))-pr*mix(.62,1.,smoothstep(.2,pc,z.x));d=smin(d,r-.40,.10);
      float sd=smoothstep(.16,-.04,d)*(1.-smoothstep(a,-a,d))*smoothstep(.5,.44,max(abs(f.x),abs(f.y)));g.o*=1.-.30*sd;float al=smoothstep(a,-a,d);if(al<=0.)continue;float base=.14+.80*h1;float in2=.14+.80*fract(h1+.38);float ce=.14+.80*fract(h1+.67);
      float ln=p_gvLine*.05;float v=mix(base,in2,smoothstep(a,-a,d+.13+ln)*step(.35,h21(c+7.)));v=mix(v,ce,smoothstep(a,-a,r-.235));if(ln>.001){float e=min(abs(d+ln*.5),abs(r-.235))-ln*.5;v=mix(v,0.,smoothstep(a,-a,e));}
      g.v=mix(g.v,v,al);g.h=mix(g.h,.3+fl*-.05+.5*smoothstep(0.,.25,-d)+.5*sqrt(max(1.-r*r/.06,0.)),al);g.o=mix(g.o,mix(.86,1.04,smoothstep(.2,.9,r)),al);g.a=max(g.a,al);}
    return g;}
  if(m==2){
    vec2 q=gvW(p);float e=.0008;vec2 qx=(gvW(p+vec2(e,0.))-q)/e,qy=(gvW(p+vec2(0.,e))-q)/e;float N=p_gvBands*1.15;vec2 u=q*N+gSd.xy;vec2 gr=vec2(length(vec2(qx.x,qy.x)),length(vec2(qx.y,qy.y)))*N;vec2 n=floor(u+.5);vec2 s=(u-n)*(1.-2.*mod(n,2.));vec2 k=clamp(s/(gr*A*1.2+1e-5),-1.,1.);float x=k.x*k.y;float fd=smoothstep(.5,.22,max(gr.x,gr.y)*A);x*=fd;float dk=.5+.5*x;
    float jac=abs(qx.x*qy.y-qx.y*qy.x);float hh=gnd(p*1.3+gSd.zx).x;float sl=(qx.y-qy.x)*.10+(qx.x-qy.y)*.12;float o=clamp(.86+sl*.6+.16*log(jac+.12),.42,1.25);float v=mix(clamp(.74+hh*.35,.45,1.),.05,dk);return G(v,(qx.x+qy.y)*.35,p_gvCut>.5?dk:1.,o);}
  float S=6.6;vec2 w=p+.030*p_gvMelt*vec2(gnd(p*4.1+gSd.xy).x,gnd(p*4.1+gSd.yz).x);vec2 x=vec2(1.,.86)*w*S+gSd.xy;vec2 n0=floor(x);float a=A*S;float ink=0.,in1=0.,hs=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 id=n0+vec2(i,j);float h=h21(id+gSd.yz),h2=h21(id*1.7+gSd.zx);vec2 ct=id+.5+vec2(.25*(mod(id.y,2.)*2.-1.),0.)+(h22(id+gSd.zy)-.5)*.34;vec2 c=rot((h-.5)*2.2)*(x-ct);c*=vec2(.88,1.12);float r=length(c);if(r>.75)continue;vec2 dv=c/max(r,1e-3);bool sm=h2>.80;
    float R=(sm?.13:.30+.055*h2)*(1.+.26*gnd(dv*1.25+id*3.7).x+.10*gnd(dv*3.1+id*1.9).x);float th=(.066+.036*gnd(dv*1.6+id*5.1).x)*(.62+.45*p_gvLine);float d=sm?r-R:abs(r-R)-max(th,.028);
    if(!sm){float ga=h*TAU;float g1=length(c-R*vec2(cos(ga),sin(ga)))-.085,g2=length(c-R*vec2(cos(ga+2.1+h2),sin(ga+2.1+h2)))-.070;d=smax2(d,-min(g1,g2),.07);float fl=smoothstep(a,-a,r-R);in1=max(in1,fl);hs=mix(hs,h2,fl);}
    ink=max(ink,smoothstep(a,-a,d));}
  float bg=.82+.16*gnd(p*1.6+gSd.zy).x;float v=mix(bg,.50+.20*(hs-.4),in1);v=mix(v,.03,ink);float fu=fibre(p+gSd.xy,95.,.035,.7);return G(clamp(v+fu*.035*(1.-ink),0.,1.),fu*.35-ink*.05,p_gvCut>.5?ink:1.,1.+fu*.16);
}`.replace('/* a bundle', 'float smax2(float a,float b,float k){return -smin(-a,-b,k);}\n/* a bundle');

GLSL.GEN.funk = `
float fkL(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
void fkP(inout G g,float v,float h,float o,float a){g.v=mix(g.v,v,a);g.h=mix(g.h,h,a);g.o=mix(g.o,o,a);g.a=g.a+a*(1.-g.a);}
float fkC(float k,float n,float h,float st){return k<0.||k>=n?.97:.20+.74*fract(h+k*st);}
/* n coloured stripes along u (0..n), smoothed over w */
float fkS(float u,float n,float h,float st,float w){float k=floor(u);float f=u-k;w=min(w,.5);float v=fkC(k,n,h,st);v=mix(v,mix(v,fkC(k+1.,n,h,st),.5),smoothstep(1.-w,1.,f));return mix(mix(v,fkC(k-1.,n,h,st),.5),v,smoothstep(0.,w,f));}
void fkEye(inout G g,vec2 q,float h,float h1,float A,vec2 look,float z,float fd){
  float r=length(q);float sh=smoothstep(1.35,.92,length(q-vec2(.10,-.14)))*.45*fd;g.o*=1.-sh*g.a;float a=smoothstep(A,-A,r-1.);if(a<=0.)return;float lidc=.16+.60*h;
  fkP(g,lidc,z+.5*sqrt(max(1.-r*r,0.)),.75+.35*sqrt(max(1.-r*r,0.))+.12*q.y,a);
  float wr=.84;float w=smoothstep(A,-A,r-wr);vec2 e=q/wr;float dz=sqrt(max(1.-dot(e,e),0.));vec2 pc=look*.42;vec2 pq=q-pc;float sq=1.-.18*dot(look,look);float pr=length(pq)/sq;float ir=.44+.07*h1,pu=.24+.07*h;
  float v=1.;float o=.74+.30*dz+.08*q.y;float irm=smoothstep(A,-A,pr-ir);float an=atan(pq.y,pq.x);float st=gnd(vec2(an*7.,h*40.)).x;v=mix(v,.20+.62*fract(h1+.4)+st*.07*smoothstep(pu,ir,pr),irm);o=mix(o,.80+.35*smoothstep(pu,ir*.95,pr)*smoothstep(ir*1.03,ir*.8,pr),irm);v=mix(v,0.,smoothstep(A,-A,pr-pu));
  float hl=min(length(pq-vec2(-.13,.15))-.085,length(pq-vec2(.12,-.12))-.035);float hm=smoothstep(A,-A,hl);v=mix(v,1.,hm);o=mix(o,1.25,hm);fkP(g,v,z+.5+dz*.9,o,w);
  float ld=p_fkMood*(.25+1.0*h1);float ty=.92-ld;float cv=ty-.24*q.x*q.x+q.x*(h-.5)*.45;float l1=max(cv-q.y,r-wr-.02);float lm=smoothstep(A,-A,l1);float ls=smoothstep(.14,.0,cv-q.y)*w*(1.-lm);g.o*=1.-.40*ls;fkP(g,clamp(lidc+.09,0.,1.),z+.9+dz,.78+.34*dz+.10*q.y-.30*smoothstep(.05,.0,q.y-cv),lm);
}
G gen(vec2 p){
  int m=int(p_fkMode+.5);float A=gPx*1.3+gSoft;G g=G(0.,0.,0.,1.);
  if(m==0){
    vec2 tg=(vec2(h11(gSd.x),h11(gSd.y))-.5)*vec2(1.1,.6);for(int L=0;L<4;L++){float fl=float(3-L);float S=1.95*pow(1.42,fl)*p_fkDense;vec2 x=p*S+gSd.xy+fl*9.7;vec2 c=floor(x);vec2 f=x-c-.5;float h=h21(c+gSd.yz+fl*3.);if(h>mix(.70,1.,fl/3.))continue;float h1=h21(c*1.7+gSd.zx+fl),h2=h21(c*2.3+gSd.xz+fl);float sz=.36+.12*h1;vec2 of=(h22(c+gSd.zy+fl)-.5)*(1.-sz*2.04);vec2 ct=(c+.5+of-gSd.xy-fl*9.7)/S;vec2 lk=tg-ct;lk=lk/(length(lk)+.16);vec2 rd=(h22(c*3.1+fl)-.5)*1.7;lk=mix(rd,lk,.62);lk/=max(length(lk),1.);
      fkEye(g,(f-of)/sz,h2,h1,A*S/sz,lk,(3.-fl)*.25,smoothstep(.5,.44,max(abs(f.x),abs(f.y))));}
    return g;}
  if(m==1){
    for(int L=0;L<5;L++){float fl=float(L)/4.;float S=mix(5.6,1.75,pow(fl,.8))*p_fkDense;float yb=mix(.02,-.66,fl);float gr=yb+.035*gnd(vec2(p.x*2.+fl*7.,fl)+gSd.xy).x+.02;
      float gd=smoothstep(A,-A,p.y-gr);fkP(g,mix(.42,.10,fl),fl*.4,1.-.25*smoothstep(0.,-.25,p.y-gr),gd);
      float X=p.x*S+gSd.x*3.+fl*17.3;float c0=floor(X);for(int i=-1;i<=1;i++){float c=c0+float(i);float h=h21(vec2(c,fl*9.)+gSd.yz),h1=h21(vec2(c*1.7,fl*5.)+gSd.zx),h2=h21(vec2(c*2.3,fl*3.)+gSd.xz);if(h>.84)continue;vec2 q=vec2(X-c-.5-(h1-.5)*.35,(p.y-yb)*S+.02);float a=A*S;float H=.50+.62*h2;float R=.30+.17*h;float bn=(h1-.5)*.34;float ty=clamp(q.y/H,0.,1.);float cx=bn*ty*ty+.012*sin(gZ+c)*ty;float hue=.20+.62*h1;
        float sw=mix(.105,.058,ty)*(.85+.5*h)+.03*pow(1.-ty,4.);float gy=(p.y-gr)*S;float d=smax(abs(q.x-cx)-sw,max(-gy-.02-.05*(1.-min(pow(q.x/sw,2.),1.)),q.y-H-.02),.02);g.o*=1.-.40*smoothstep(1.,.2,length(vec2((q.x-sw*.6)/(sw*2.6),(gy+.05)/.07)));float sl=(q.x-cx)/sw;fkP(g,.95-.07*smoothstep(.2,1.,sl)+.02*gnd(vec2(sl*4.,q.y*2.+c)).x,fl+.3*sqrt(max(1.-sl*sl,0.)),(.74+.32*sqrt(max(1.-sl*sl*.8,0.)))*(1.-.35*smoothstep(H-.22,H,q.y)),smoothstep(a,-a,d));
        vec2 z=q-vec2(cx,H);z=rot(-bn*.9)*z;float y0=z.x*z.x*.22/R;float ug=length(vec2(z.x,(z.y+.02)*4.2))-R*.93;float gl=.5+.5*cos(atan(z.x,.10)*34.);fkP(g,.90-.24*gl,fl+.4,.55+.28*gl,smoothstep(a,-a,max(ug,z.y-.03)));
        float ht=mix(.95,1.55,h2);float el=length(vec2(z.x,(z.y+.0)*1./ht*1.25))-R;el/=mix(1.,1.25/ht,.5);float dm=smax(el,-(z.y-.045+y0*1.0-R*.10+.02*cos(z.x/R*9.+c)),.045);float am=smoothstep(a,-a,dm);if(am<=0.)continue;float nz=sqrt(max(1.-pow(length(vec2(z.x,z.y*1.25/ht))/R,2.),0.));
        float v=hue;vec2 sp=vec2(asin(clamp(z.x/R,-.99,.99)*.98)/max(sqrt(1.-pow(min(z.y*1.25/ht/R,.95),2.)),.3),z.y/R/ht*1.5);
        if(h2<.55){vec2 k=sp*2.1+vec2(h*7.,h1*5.);k.x+=.5*mod(floor(k.y),2.);vec2 kc=floor(k);vec2 kf=k-kc-.5-(h22(kc+c)-.5)*.3;float sr=.20+.12*h21(kc+c+4.);v=mix(v,.97,smoothstep(a*2.4/R,-a*2.4/R,length(kf)-sr));}
        else{float u=sp.y*3.4+.22*sin(sp.x*3.+c)-gZ*.15;float s=abs(fract(u)-.5)-.25;v=mix(v,h2<.8?.97:.12+.8*fract(h1+.45),smoothstep(-a*3.6/R,a*3.6/R,s));}
        float lit=.62+.50*nz+.16*(z.y/R-z.x/R*.5);float hi=smoothstep(.10,.02,length((z-vec2(-R*.38,R*.62*ht*.72))*vec2(.8,1.5))-.012);fkP(g,v,fl+.6+nz*1.2,lit+hi*.55,am);}}
    return g;}
  if(m==2){
    vec2 q=p;float R=.43;float r=length(q);float a=atan(q.y,q.x);float al=smoothstep(A,-A,r-R);if(al<=0.)return g;float lr=R*.36;
    float bnd=gnd(vec2(r*38.,gSd.x)).x;float gapn=0.;for(int i=0;i<5;i++){float rr=mix(lr+.035,R-.03,(float(i)+.6+.5*(h11(float(i)+gSd.y)-.5))/5.);gapn=max(gapn,1.-smoothstep(.0016,.0016+A*1.5,abs(r-rr)));}
    float fq=230.;float gv=.5+.5*cos(r*TAU*fq+.35*sin(a*2.+r*30.));gv=mix(.5,gv,smoothstep(1.8,.5,A*fq));float an=a-gSd.z-gZ*.4*0.;float sh=pow(abs(cos(an)),26.)+.55*pow(abs(cos(an+.62+.03*bnd)),60.)+.35*pow(abs(cos(an-1.15)),90.);sh*=.65+.5*bnd+.35*gv;
    float v=.05+.10*sh*p_fkMood+.03*gv;float hu=fract(.30+r*1.4+a/TAU*2.);float o=.55+.45*gv*.6+1.1*sh;v=mix(v,.15+.70*hu,clamp(sh*.9,0.,1.)*p_fkMood);v=mix(v,.02,gapn);o=mix(o,.5,gapn);float ro=smoothstep(R-.012,R-.004,r);v=mix(v,.09,ro);o=mix(o,.9+.8*pow(abs(cos(an)),8.),ro);float h=gv*.05;
    float dw=smoothstep(A,-A,r-lr-.026);v=mix(v,.05,dw);o=mix(o,.7+.9*pow(abs(cos(an)),18.),dw);
    float lm=smoothstep(A,-A,r-lr);if(lm>0.){float at=a+gZ*.6;float n=floor(8.+10.*h11(gSd.x+2.));float w=.5+.5*cos(at*n+r*(h11(gSd.y+4.)-.5)*90.);float aw=A*n/max(r,.01);float ry=smoothstep(.5-aw,.5+aw,w);float rg=fract(r/lr*4.);float k=h11(gSd.z+1.);float lv=k<.45?mix(.95,.42,ry):k<.75?.30+.12*(floor(r/lr*5.)+smoothstep(1.-A*8./lr,1.,fract(r/lr*5.))):mix(.95,.60,smoothstep(-A,A,q.y));float t=abs(r-lr*.93)-.0022;lv=mix(lv,.95,smoothstep(A,-A,t));float ce=smoothstep(A,-A,r-lr*.34);lv=mix(lv,.78,ce);v=mix(v,lv,lm);o=mix(o,1.,lm);h=mix(h,.35,lm);}
    float ho=smoothstep(A,-A,r-.0125);v=mix(v,.02,ho);return G(clamp(v,0.,1.),h,al*(1.-ho*.0),clamp(o,.05,2.));}
  if(m==3){
    for(int L=0;L<3;L++){float fl=float(2-L);float S=2.5*pow(1.6,fl)*p_fkDense;vec2 x=rot(fl*.5)*p*S+gSd.xy+fl*11.3;vec2 c=floor(x);vec2 f=x-c-.5;float h=h21(c+gSd.yz+fl*3.),h1=h21(c*1.7+gSd.zx+fl),h2=h21(c*2.3+gSd.xz+fl);if(h>.80)continue;vec2 q=rot(h2*TAU)*(f-(h22(c+gSd.zy+fl)-.5)*.16);float a=A*S;float v=.20+.78*h1;int k=int(floor(h/.80*7.99));float d=9.,W=.050;float d2=9.;
      if(k<=1){float xx=clamp(q.x,-.31,.31);float w=17.;for(int i=0;i<2;i++){float y=.105*sin(xx*w);float s=.105*w*cos(xx*w);float e=(xx-q.x)+(y-q.y)*s;xx=clamp(xx-e/(1.+s*s+abs((y-q.y)*.105*w*w)),-.31,.31);}d=length(q-vec2(xx,.105*sin(xx*w)))-W;}
      else if(k==2){float r=length(q);float P2=.135;float an=atan(q.y,q.x);float u=r/P2-an/TAU;float n=clamp(floor(u+.5),0.,2.);d=abs(u-n)*P2;if(n<.5&&an<0.)d=abs(r/P2-an/TAU-1.)*P2;d=max(d-W*.72,r-.35);}
      else if(k==3)d=abs(sdTri(q,.24)-.02)-W*.62;
      else if(k==4){d=abs(length(q)-.22)-W*.72;d2=length(q)-.075;}
      else if(k==5){vec2 b=vec2(abs(fract((q.x+.36)/.18)-.5)*.18*2.-.09,q.y);d=max(abs(q.y-b.x*1.15)*.655-W*.62,abs(q.x)-.33);}
      else if(k==6){vec2 z=abs(q);d=min(max(z.x-.24,z.y-W*.85),max(z.y-.24,z.x-W*.85));}
      else{vec2 z=(q+.27)/.18;vec2 n=clamp(floor(z),0.,2.);d=(length(z-n-.5)-.27)*.18;}
      if(p_fkMood>.01){float s=smoothstep(a,-a,min(d,d2)-0.)*0.;vec2 o2=vec2(0.);}
      float al=smoothstep(a,-a,d);float hl=smoothstep(a,-a,d+W*.62)*p_fkMood;float gl=exp(-max(d,0.)*16.)*.20*p_fkMood*(1.-al);if(gl>.004&&max(abs(f.x),abs(f.y))<.5){gl*=smoothstep(.5,.36,max(abs(f.x),abs(f.y)));fkP(g,v,0.,1.,gl*(1.-g.a));}
      fkP(g,v,.3+fl*-.1+sqrt(clamp(-d/W,0.,1.))*.6,1.+.35*hl,al);float b2=smoothstep(a,-a,d2);fkP(g,.20+.78*fract(h1+.45),.5,1.,b2);}
    return g;}
  /* cassettes */
  float S=2.9*p_fkDense;vec2 T=vec2(1.62,1.06);vec2 x=p*S+gSd.xy;float row=floor(x.y/T.y);x.x+=h11(row+gSd.z)*T.x*.8;vec2 c=vec2(floor(x.x/T.x),row);vec2 q=x-(c+.5)*T;float a=A*S;float h=h21(c+gSd.yz),h1=h21(c*1.7+gSd.zx),h2=h21(c*2.3+gSd.xz),h3=h21(c*3.1+gSd.zy);q=rot((h2-.5)*.13*p_fkMood)*q;
  float sh=smoothstep(.09,-.03,sdBox(q-vec2(.025,-.035),vec2(.69,.43))-.045);g.a=sh*.55;g.v=0.;g.o=.25;float d=sdBox(q,vec2(.69,.43))-.045;float al=smoothstep(a,-a,d);if(al<=0.)return g;float body=h3<.5?.10:.16+.76*h3;fkP(g,body,.5+.4*smoothstep(0.,.03,-d),mix(.72,1.,smoothstep(0.,.02,-d)),al);
  float lb=sdBox(q-vec2(0.,.095),vec2(.60,.275))-.03;float lm=smoothstep(a,-a,lb);float hue=.20+.74*h1;float v=.97;float yy=q.y-.095;int st=int(floor(h*4.));
  if(st==0)v=fkS((yy+.305)/.40*5.,5.,h1,.17,a*12.5);
  else if(st==1)v=fkS((q.x*.62+yy+.22)/.12,4.,h1,.21,a*9.8);
  else if(st==2){v=mix(hue,.97,smoothstep(-a,a,yy-.12));}
  else v=fkS(length(vec2(q.x,yy+.31))/.104,5.,h1,.19,a*9.6);
  float hw=max(abs(q.x)-.50,abs(q.y-.285)-.045);float ink=(1.-smoothstep(.007-a,.007+a,abs(q.y-.262-.022*gnd(vec2(q.x*17.+h*50.,h1*9.)).x*step(.22,h)-.010*sin(q.x*70.+h*9.))))*smoothstep(a,-a,abs(q.x+.08*h)-.34);
  v=mix(v,.97,smoothstep(a,-a,hw)*.96);v=mix(v,.03,ink);fkP(g,v,.95,1.,lm);
  float wb=sdBox(q-vec2(0.,.03),vec2(.355,.095))-.045;fkP(g,.03,.7,.85,smoothstep(a,-a,wb));vec2 w=vec2(abs(q.x)-.27,q.y-.03);float rs=q.x<0.?.05+.10*h2:.15-.10*h2;float tp=max(length(w)-.085-rs,sdBox(q-vec2(0.,.03),vec2(.115,.062))-.02);float win=sdBox(q-vec2(0.,.03),vec2(.115,.062))-.02;fkP(g,.12,.6,.9,smoothstep(a,-a,win));fkP(g,.06,.6,.8,smoothstep(a,-a,tp));
  float rr=length(w);float an=atan(w.y,w.x)+gZ*1.2+h*6.;float te=mix(.062,.040,smoothstep(.35,.65,.5+.5*cos(an*6.)));fkP(g,.97,.9,1.,smoothstep(a,-a,rr-.092));fkP(g,.04,.6,.8,smoothstep(a,-a,rr-te));
  float tz=max(abs(q.x)-mix(.50,.44,smoothstep(-.475,-.27,q.y)),q.y+.275);float tm=smoothstep(a,-a,tz)*al;fkP(g,clamp(body+.05,0.,1.),1.,mix(.72,1.06,smoothstep(0.,.02,-tz)),tm);vec2 sc=vec2(abs(q.x),q.y);float hd=min(length(sc-vec2(.30,-.385))-.030,sdBox(sc-vec2(.135,-.395),vec2(.018))-.004);fkP(g,.02,.5,.6,smoothstep(a,-a,hd));float s2=length(vec2(abs(q.x)-.665,abs(q.y)-.405))-.022;fkP(g,.62,.7,.7,smoothstep(a,-a,s2)*al);
  return G(clamp(g.v,0.,1.),g.h,clamp(g.a,0.,1.),g.o);
}`.replace('void fkP(', 'float smax(float a,float b,float k){return -smin(-a,-b,k);}\nvoid fkP(');
