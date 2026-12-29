/* Auralith — eleventh generator set: brutal. */
GLSL.GEN.brutal = `
const int BW[80]=int[80](18,11,0,1,31,31,31,31, 1,11,14,2,31,31,31,31, 6,17,8,3,31,31,31,31, 7,0,17,3,31,31,31,31, 11,14,20,3,31,31,31,31, 1,4,19,14,13,31,31,31, 18,19,14,15,31,31,31,31, 25,14,13,4,31,31,31,31, 7,20,6,4,31,31,31,31, 2,14,13,2,17,4,19,4);
const int BN[10]=int[10](4,4,4,4,4,5,4,4,4,8);
/* 3x5 letters, top row in the high bits */
const int BF[26]=int[26](31725,31727,31015,31599,31207,31204,31087,23533,29847,4719,23469,18727,24557,31597,31599,31716,31609,31725,31183,29842,23407,23402,23549,23213,23186,29671);
void bP(inout G g,float al,float v,float h,float o){if(al<=0.)return;float w=al/max(al+g.a*(1.-al),1e-4);g.v=mix(g.v,v,w);g.h=mix(g.h,h,al);g.o=mix(g.o,o,w);g.a+=al*(1.-g.a);}
/* cast concrete: x tone change, y surface height. boards > 0 prints timber formwork across q.x */
vec2 bCn(vec2 q,float id,float boards){
  float wr=p_brWear;float big=gnd(q*2.1+id).x*.6+gnd(q*5.3+id*1.7).x*.4;float mid=gnd(q*17.+id).x;float fine=gnd(q*75.).x*.55+gnd(q*210.).x*.45;float st=gnd(vec2(q.x*31.,q.y*1.3)+id*3.).x*.6+gnd(vec2(q.x*74.,q.y*2.1)+id).x*.4;st=smoothstep(.12,.75,st+big*.35);
  float t=big*.075+mid*.022+fine*.022-st*.15*wr;float h=big*.05+fine*.10;
  if(boards>.01){float N=26.;float X=q.x*N+id;float c=floor(X);float f=min(fract(X),1.-fract(X))/N;float b=h11(c*1.7+id);t+=((b-.5)*.060+gnd(vec2(q.x*160.,q.y*5.+b*30.)).x*.022)*boards;float ln=smoothstep(.0011+gPx,.0011-gPx,f);t-=ln*.10*boards;h-=ln*.35*boards;}
  for(int i=0;i<2;i++){float S=i==0?34.:78.;vec2 x=q*S+id*3.+float(i)*5.;vec2 c=floor(x);float hh=h21(c+gSd.xy);if(hh<(i==0?.030:.075)*wr){float r=length((x-c-.5-(h22(c)-.5)*.6)*vec2(1.,1.+.5*hh/.075))-(.045+.10*pow(h21(c*1.9),2.));float k=smoothstep(gPx*S*1.3,-gPx*S*1.3,r);t-=k*.15;h-=k*.6;}}
  return vec2(t,h);}
float bBx(vec2 p,vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}
G gen(vec2 p){
  int m=int(p_brMode+.5);float A=gPx*1.3+gSoft;G g=G(.5,0.,0.,1.);vec2 sun=normalize(vec2(.62,-.78));
  if(m==0){
    /* tower block: deep window modules under hard sun */
    vec2 T=vec2(.150,.118)/p_brDense;float X=p.x/T.x+gSd.x*7.;float Y=p.y/T.y+gSd.y*5.;float cx=floor(X),cy=floor(Y);vec2 q=vec2(X-cx,Y-cy)*T;float bay=floor(cx/5.);float ib=mod(cx,5.);float hb=h11(bay*1.7+gSd.z);vec2 cn=bCn(p,bay*3.1,step(.5,hb));float v=.60+cn.x,o=1.,h=cn.y+1.;
    if(ib>3.5){/* blank stair shaft with slits */
      vec2 c=vec2(q.x-T.x*.5,q.y-T.y*.5);o=1.05;float sh=smoothstep(A,-A,q.x-.022);o*=1.-.52*sh;float sl=bBx(c-vec2(.006,0.),vec2(.0075,T.y*.31));float sk=smoothstep(A,-A,sl);float in1=smoothstep(A,-A,bBx(c-vec2(.010,-.006),vec2(.0055,T.y*.30)));v=mix(v,mix(.10,step(h21(vec2(cx,cy)+gSd.xy),.18)>.5?1.:.05,in1),sk);o=mix(o,.8,sk);float jn=abs(q.y-.0016)-.0010;o*=1.-.35*smoothstep(A,-A,jn);return G(clamp(v,0.,1.),h,1.,o);}
    float dp=.034+.018*hb;vec2 lo=vec2(.010,.012),hi=vec2(T.x-.010,T.y-.013);float rec=max(max(lo.x-q.x,q.x-hi.x),max(lo.y-q.y,q.y-hi.y));float rk=smoothstep(A,-A,rec);
    float ed=smoothstep(.0030,.0,abs(q.y-lo.y+.001))*.12;o=1.06+ed;float par=T.y*(.33+.10*step(.45,hb));
    vec2 sd=vec2(dp*.80,dp*1.0);float shx=smoothstep(A,-A,q.x-lo.x-sd.x),shy=smoothstep(A,-A,hi.y-q.y-sd.y);float sh=max(shx,shy);float bv=.44+cn.x*.8;float bo=mix(1.,.36,sh);
    vec2 gl=vec2(q.x-(lo.x+hi.x)*.5,q.y-(par+hi.y)*.5);vec2 gb=vec2((hi.x-lo.x)*.5-.007,(hi.y-par)*.5-.006);float gd=bBx(gl,gb);float gk=smoothstep(A,-A,gd);float mu=min(abs(abs(gl.x)-gb.x*.36),abs(gl.y-gb.y*.45)+step(gl.x,-gb.x*.36)*0.+(abs(gl.x)>gb.x*.36?0.:9.))-.0013;float hh=h21(vec2(cx,cy)+gSd.yz);float lit=step(hh,.15);float bl=step(.62,hh)*smoothstep(A,-A,gb.y*(.9-1.7*h21(vec2(cy,cx)+3.))-gl.y);float gv=mix(.05+.09*smoothstep(-gb.y,gb.y,gl.y+gl.x*.5)*(1.-sh),1.,lit);gv=mix(gv,.36,bl*(1.-lit));float go=mix(mix(.95,.55,sh),1.05-.25*bl,lit);float mk=smoothstep(A,-A,mu);gv=mix(gv,.16,mk);go=mix(go,.6,mk);bv=mix(bv,gv,gk);bo=mix(bo,go,gk);
    float pk=smoothstep(A,-A,q.y-par);float ps=smoothstep(.016,.0,q.y-par)*0.;vec2 c2=bCn(p*1.3+4.,cx*2.3+cy,step(hb,.5));float pv=.64+c2.x,po=mix(1.02,.50,smoothstep(A,-A,q.x-lo.x-dp*.34));float gv2=abs(fract((q.x-lo.x)/(hi.x-lo.x)*6.)-.5)*(hi.x-lo.x)/6.-.0016;if(hb>.45&&hb<.8)po*=1.-.32*smoothstep(A,-A,.0100-gv2-.0064);po+=.16*smoothstep(.0022+A,.0022-A,abs(q.y-par+.0022));bv=mix(bv,pv,pk);bo=mix(bo,po,pk);
    v=mix(v,bv,rk);o=mix(o,bo,rk);h=mix(h,.4+pk*.4,rk);return G(clamp(v,0.,1.),h,1.,o);}
  if(m==1){
    /* monoliths: stacked volumes with cantilevers, slits and portholes */
    int N=int(4.+5.*p_brDense+.5);for(int i=0;i<16;i++){if(i>=N)break;float fi=float(i),t=(fi+.5)/float(N);float h0=h11(fi*2.3+gSd.x*3.),h1=h11(fi*3.1+gSd.y*3.),h2=h11(fi*4.7+gSd.z*3.),h3=h11(fi*5.9+gSd.x*7.);float cx=(fract(fi*.618+h0*.22)-.5)*1.95;float w=mix(.10,.20,h1)*mix(.85,1.15,t);float top=mix(.40,-.16,t)+(h2-.5)*.26;float sdw=.030+.045*t;vec2 q=p-vec2(cx,0.);bool cant=h3<.55;float hw=w*(1.28+.5*h0),hh=.055+.060*h1;float hx=(h2-.5)*w*.5;
      float body=max(abs(q.x)-w,q.y-top);float head=bBx(q-vec2(hx,top-hh),vec2(hw,hh));float d=cant?min(body,head):body;
      vec2 so=vec2(.050,-.062)*(.7+.6*t);vec2 z=q-so;float ds=max(abs(z.x)-w,z.y-top);if(cant)ds=min(ds,bBx(z-vec2(hx,top-hh),vec2(hw,hh)));g.o*=1.-.50*smoothstep(A*1.5,-A*1.5,ds)*g.a;
      /* right-hand return face */
      vec2 e=q;float sk=.42;float sb=max(max(e.x-w-sdw,w-e.x),e.y-top-(e.x-w)*-sk);float s2=9.;if(cant)s2=max(max(e.x-hx-hw-sdw,hx+hw-e.x),max(e.y-top+(e.x-hx-hw)*sk,top-2.*hh-e.y-(e.x-hx-hw)*sk*.2));float sf=min(sb,s2);vec2 cs=bCn(p*vec2(1.6,1.)+7.,fi*3.7,.0);bP(g,smoothstep(A,-A,sf),clamp(.46+cs.x*.8,0.,1.),t*3.,.44);
      float al=smoothstep(A,-A,d);if(al<=0.)continue;bool inH=cant&&head<=0.;vec2 cn=bCn(inH?q.yx*vec2(1.,1.)+fi:q+fi,fi*2.9,h1<.65?1.:0.);float v=.60+.05*(h0-.5)+cn.x,o=1.04;if(cant&&!inH){float us=(top-2.*hh)-q.y;o*=1.-.50*smoothstep(A*1.5,-A*1.5,us-.075*(.8+.5*t))*step(q.x-hx,hw);}
      float jn=abs(fract((q.y-top)/.118)-.5)*.118;if(!inH)o*=1.-.22*smoothstep(.0010+A,.0010-A,.059-jn);vec2 th=vec2(abs(abs(q.x)-w*.55),abs(fract((q.y-top)/.118+.5)-.5)*.118);if(!inH&&h1<.8){float r=length(th)-.0042;o*=1.-.55*smoothstep(A,-A,r);}
      vec2 wz=inH?q-vec2(hx,top-hh):q-vec2(0.,top-(cant?2.*hh:0.)-.10);float wd=9.;if(inH){float n=max(floor(hw/.028),2.);float X=clamp(floor(wz.x/(hw*1.8)*n+.0),-n*.5,n*.5-1.)+.5;wd=bBx(wz-vec2(X*hw*1.8/n,.0),vec2(hw*.9/n*.62,hh*.46));}else if(h0<.36){wd=length(wz+vec2(0.,.03))-min(w*.44,.062);}else if(h0<.72){float X=clamp(floor(wz.x/.030+.5),-2.,2.);if(abs(X)*.030>w-.03)X=0.;wd=bBx(wz-vec2(X*.030,-.13),vec2(.0055,.13));}else{float Yk=clamp(floor(-wz.y/.052+.5),0.,6.);wd=bBx(wz+vec2(0.,Yk*.052),vec2(w*.72,.0085));}
      float wk=smoothstep(A,-A,wd);vec2 iv=wz;float dpk=clamp(-wd/.010,0.,1.);float lit=step(h11(fi*9.1+floor(p.y/.052)*3.3*step(.72,h0)+gSd.y),.16);v=mix(v,mix(mix(.30,.05,dpk),1.,lit*dpk),wk);o=mix(o,mix(.55,1.,lit),wk);o+=.10*smoothstep(.0035,.0,abs(d+.0018))*step(q.x,0.);bP(g,al,clamp(v,0.,1.),t*3.+cn.y+1.,o);}
    return g;}
  if(m==2){
    /* waffle ceiling: stepped coffers with a few lamps */
    float S=3.1*p_brDense;vec2 x=p*S+gSd.xy;vec2 c=floor(x);vec2 f=x-c-.5;float a=A*S;float h0=h21(c+gSd.yz);vec2 af=abs(f);float r=max(af.x,af.y);vec2 cn=bCn(p,c.x*1.3+c.y*2.1,.35);float v=.62+cn.x,o=1.02,h=2.+cn.y;float rb=min(.5-af.x,.5-af.y);o*=1.-.18*smoothstep(.004+a,.004-a,rb);
    vec2 n=af.x>af.y?vec2(sign(f.x),0.):vec2(0.,sign(f.y));float fl=.58+.42*dot(n,sun*vec2(1.,1.))*1.0;float dg=abs(af.x-af.y);
    for(int k=0;k<3;k++){float fk=float(k);float R=.415-.108*fk;float R2=R-.050;float in1=smoothstep(a,-a,r-R),in2=smoothstep(a,-a,r-R2);float wall=mix(.42,.96,fl)*(1.-.10*fk);wall*=1.-.10*smoothstep(a*1.5,.0,dg);v=mix(v,.56+cn.x-.02*fk,in1);o=mix(o,wall,in1);vec2 s=f-sun*(.052+.012*fk);float shd=smoothstep(-a*2.,a*2.,max(abs(s.x),abs(s.y))-R2);float fo=(.92-.17*fk)*mix(1.,.52,shd);o=mix(o,fo,in2);h=mix(h,1.6-.5*fk+cn.y,in1);}
    float R3=.415-.216-.050;if(h0<.34){float d=h0<.17?length(f)-R3*.72:r-R3*.70;float k=smoothstep(a,-a,d);float gl=exp(-max(d,0.)*9.)*.75;v=mix(v,min(v+.10,.74),gl*.5);o+=gl*.55*smoothstep(.47,.40,r);v=mix(v,1.,k);o=mix(o,1.35,k);}else if(h0>.80){float d=length(f)-R3*.55;float k=smoothstep(a,-a,d);v=mix(v,.05,k);o=mix(o,.5,k);}
    return G(clamp(v,0.,1.),h,1.,o);}
  if(m==3){
    /* stacked dwellings: isometric boxes, some pushed in */
    float S=5.2*p_brDense;vec2 x=p*S+gSd.xy*3.;vec2 R=vec2(1.7320508,3.),H=R*.5;vec2 a1=mod(x,R)-H,b1=mod(x-H,R)-H;bool fa=dot(a1,a1)<dot(b1,b1);vec2 q=fa?a1:b1;vec2 id=floor((x-q)/H+.5);float a=A*S;float h0=h21(id+gSd.yz),h1=h21(id*1.7+gSd.zx);bool inn=h0<.24;vec2 z=inn?-q:q;
    vec2 e1=vec2(.8660254,.5),e2=vec2(-.8660254,.5);float an=atan(z.y,z.x)/TAU*360.;int fc;vec2 u;if(an>30.&&an<=150.){fc=0;float s=z.x/.8660254,t=z.y/.5;u=vec2((s+t)*.5,(t-s)*.5);}else if(an>150.||an<=-90.){fc=1;u=vec2(-z.x/.8660254,0.);u.y=-(z.y-u.x*.5);}else{fc=2;u=vec2(z.x/.8660254,0.);u.y=-(z.y-u.x*.5);}
    int lf=inn?(fc==0?3:fc==1?2:1):fc;/* which way the surface faces the sun */
    float lt=lf==0?1.10:lf==1?.80:lf==2?.46:.34;vec2 w=u;vec2 cn=bCn(vec2(u.x,u.y)*.42+id*1.3,h0*37.+float(fc)*5.,fc==0?0.:.8);float v=.60+cn.x,o=lt,h=cn.y;vec2 eg=min(u,1.-u);float ed=min(eg.x,eg.y);o*=1.-.14*smoothstep(.012+a,.012-a,ed);
    if(fc>0){float k=fract(h1*7.+float(fc)*.37);vec2 c=u-.5;c.y=-c.y;if(inn)c=-c;float d=9.;vec2 dd=fc==1?vec2(.045,-.060):vec2(-.045,-.060);
      if(k<.42)d=bBx(c-vec2(0.,.02),vec2(.31,.27));else if(k<.62){vec2 cc=vec2(abs(c.x)-.20,c.y);d=bBx(cc,vec2(.105,.30));}else if(k<.80){float Y=clamp(floor(c.y/.20+.5),-1.,1.);d=bBx(c-vec2(0.,Y*.20),vec2(.36,.052));}else if(k<.90)d=length(c)-.24;
      float dk=smoothstep(a,-a,d);if(d<a){vec2 s=c-dd;float ds;if(k<.42)ds=bBx(s-vec2(0.,.02),vec2(.31,.27));else if(k<.62)ds=bBx(vec2(abs(s.x)-.20,s.y),vec2(.105,.30));else if(k<.80){float Y=clamp(floor(c.y/.20+.5),-1.,1.);ds=bBx(s-vec2(0.,Y*.20),vec2(.36,.052));}else ds=length(s)-.24;float wl=smoothstep(-a,a,ds);float lit=step(fract(h1*31.+float(fc)*.21),.20);float gv=mix(.07,1.,lit);float go=mix(.9,1.,lit);if(k<.42){float mu=min(abs(c.x+.06),abs(c.y+.10))-.012;float mk=smoothstep(a,-a,mu);gv=mix(gv,.18,mk);go=mix(go,.7,mk);float rl=smoothstep(a,-a,bBx(c-vec2(0.,-.19),vec2(.31,.062)));gv=mix(gv,.60+cn.x,rl);go=mix(go,lt*1.1,rl);}v=mix(v,mix(gv,.42+cn.x*.5,wl),dk);o=mix(o,mix(go,lt*.50,wl),dk);}}
    else if(!inn){float pr=smoothstep(a,-a,abs(ed-.075)-.012);o*=1.-.30*pr;o*=1.-.22*smoothstep(a,-a,.075-ed)*smoothstep(.15,.0,min(u.x,1.-u.y)-.075);if(h1>.6){vec2 c=u-vec2(.40+.2*h0,.55);float bx=bBx(c,vec2(.10,.13));float shb=smoothstep(a,-a,bBx(c-vec2(.10,-.03),vec2(.10,.13)));o*=1.-.45*shb;float bk=smoothstep(a,-a,bx);o=mix(o,1.22,bk);v=mix(v,.66,bk);}}
    else o*=mix(.62,1.,smoothstep(.0,.55,min(1.-u.x,1.-u.y)));
    return G(clamp(v,0.,1.),h+(lf==0?1.:.5),1.,o);}
  if(m==4){
    /* stairs: crossing flights of cast steps */
    int N=int(3.+2.*p_brDense+.5);{vec2 cn=bCn(p,3.,1.);g=G(clamp(.40+cn.x,0.,1.),cn.y,1.,.62);}
    for(int i=0;i<9;i++){if(i>=N)break;float fi=float(i),t=(fi+1.)/float(N);float h0=h11(fi*2.3+gSd.x*3.),h1=h11(fi*3.1+gSd.y*3.);float sg=mod(fi+floor(gSd.z*2.),2.)<.5?1.:-1.;float T=mix(.040,.078,t)/sqrt(p_brDense),Rr=T*mix(.62,.86,h0);float yo=mix(.44,-.34,(fi+.35)/float(N))+(h1-.5)*.10;float ox=(h0-.5)*T*3.;float th=mix(.050,.085,t);float dy=T*mix(.42,.60,h1);
      for(int s=0;s<2;s++){vec2 q=p-(s==0?vec2(.040,-.075)*(.6+.8*t):vec2(0.));float X=(q.x*sg-ox)/T;float k=floor(X);float fx=X-k;float yt=yo+k*Rr;float yy=q.y-yt;float lin=yo+(X-1.)*Rr-th;float bot=lin-q.y;
        /* body: below this tread, or left part under the next riser */
        float bd=max(yy,bot);float A2=A;if(s==0){float d=max(yy-dy*0.,bot);g.o*=1.-.46*smoothstep(A2*2.,-A2*2.,d);continue;}
        float tr=max(yy-dy,-yy);float nx=(1.-fx)*T;float px=fx*T;float tk=smoothstep(A,-A,yy-dy)*smoothstep(-A,A,yy);vec2 cn=bCn(vec2(q.x,q.y)*1.1+fi*3.,fi*4.1+k*.37,0.);
        /* tread face, then the riser of the step behind it */
        float shd=sg>0.?smoothstep(T*.34+A,T*.34-A,nx+yy*.0):smoothstep(T*.30+A,T*.30-A,px)*0.;if(tk>0.)bP(g,tk,clamp(.68+cn.x,0.,1.),1.+fi*.5+cn.y,mix(1.12,.60,shd)*(1.-.10*smoothstep(dy*.8,dy,yy)));
        float bk=smoothstep(A,-A,bd);if(bk>0.){float jn=smoothstep(.0010+A,.0010-A,min(px,nx));float ao=smoothstep(.0,.030,-yy);float so=smoothstep(.0,.012,-bot);float nose=smoothstep(.0038,.0,abs(yy+.0020));float o2=mix(.88,.80,1.-ao)*(1.-.0*jn)+.16*nose;o2*=mix(.72,1.,so);vec2 c3=bCn(vec2(dot(q,normalize(vec2(sg*T,Rr))),dot(q,normalize(vec2(-Rr*sg,T))))+fi,fi*2.7,.0);bP(g,bk,clamp(.56+c3.x,0.,1.),1.4+fi*.5+c3.y,o2);}}}
    return g;}
  if(m==5){
    /* ribbed drums: finned concrete cylinders in raking light */
    float W=.62/p_brDense;float X=p.x/W+gSd.x*3.;float c=floor(X);float x=(X-c-.5)*2.;float hc=h11(c*1.7+gSd.y),hd=h11(c*2.9+gSd.z);float gp=.045;float r=1.-gp;float xx=x/r;float al=smoothstep(A/W*2.,-A/W*2.,abs(xx)-1.);float bkx=bCn(p*.8,9.,1.).x;g=G(clamp(.30+bkx,0.,1.),0.,1.,.30);if(al<=0.)return g;xx=clamp(xx,-.9999,.9999);float th=asin(xx);float cz=cos(th);float n=floor(mix(16.,30.,hc));float U=th/PI*n+.5*mod(n,2.);float k=floor(U);float f=U-k-.5;float dl=max(dot(vec2(sin(th),cz),normalize(vec2(-.72,.69))),0.);vec2 cn=bCn(vec2(th*.35,p.y)+c*3.,c*5.1+k*.21,0.);
    float wa=A/W*2./max(cz,.05)/PI*n;float fw=.20;float fk=smoothstep(wa,-wa,abs(f)-fw);float side=sin(th+.0)*1.;float v=.60+cn.x,o=.27+1.02*dl;
    /* grooves between fins: their depth hides behind the lit edge */
    float gr=.38*dl+.13;float sw=smoothstep(.16+wa,.16-wa,(f>0.?f-fw:f+1.-fw)-.0);gr=mix(gr*1.55,gr*.7,sw);o=mix(gr,o,fk);o+=.18*smoothstep(wa+.03,.0,abs(f+fw))*fk*dl;
    float FH=mix(.115,.19,hd);float Y=p.y/FH+gSd.z*5.+c*.37;float ky=floor(Y);float fy=(Y-ky)*FH;float sl=.020;float sk2=smoothstep(A,-A,fy-sl);float us=smoothstep(.050*(.4+dl),.0,(FH-fy))*(1.-sk2);o*=1.-.45*us;vec2 c2=bCn(vec2(th*.35,p.y*1.)+c*7.,ky*1.9+c,0.);v=mix(v,.64+c2.x,sk2);o=mix(o,(.20+1.05*dl)*(1.-.12*smoothstep(.004,.0,fy)),sk2);
    float hh=h21(vec2(k+c*40.,ky)+gSd.xy);float gb=max(abs(abs(f)-.5)-(.5-fw)+.03,max(abs(fy-(sl+FH)*.5)-(FH-sl)*.5+.012,0.)*n/PI/W*2.);{float kk=f>0.?k+1.:k;hh=h21(vec2(kk+c*40.,ky)+gSd.xy);}float wk=smoothstep(wa,-wa,gb)*(1.-sk2);float lit=step(hh,.10);v=mix(v,mix(.06,1.,lit),wk);o=mix(o,mix(.35+.5*dl,1.05+.25*cz,lit),wk);
    g=G(mix(g.v,clamp(v,0.,1.),al),fk*.4+cn.y,1.,mix(g.o,o*mix(.75,1.,smoothstep(1.,.93,abs(xx))),al));return g;}
  if(m==6){
    /* neo-brutalist cards: thick outlines, hard shadows, loud flats */
    float S=3.4*p_brDense;vec2 x=p*S+gSd.xy;float a=A*S;float LW=.026*(.7+.5*p_brWear);{vec2 z=fract(x*6.)-.5;float d=(length(z)-.13)/6.;g=G(.80,0.,1.,mix(1.,.03,smoothstep(a,-a,d)));}
    for(int L=0;L<2;L++){float r=floor(x.y);float pr=floor((x.x+mod(r,2.))/2.);bool wide=h21(vec2(pr,r)+gSd.yz)<.52;float cx=wide?pr*2.-mod(r,2.):floor(x.x);float wd=wide?2.:1.;vec2 q=vec2(x.x-cx-wd*.5,x.y-r-.5);vec2 id=vec2(cx,r);float h0=h21(id+gSd.zx),h1=h21(id*1.7+gSd.xz),h2=h21(id*2.9+gSd.zy);if(L==1)break;if(h0>.95)break;vec2 b=vec2(wd*.5,.5)-vec2(.105,.115);q+=vec2(.028,-.030);q+=(vec2(h1,h2)-.5)*.030;float rd=h2<.25?.09:h2<.32?min(b.x,b.y):0.;
      #define CD(z) (sdBox(z,b-rd)-rd)
      #define PK(D) g.o=mix(g.o,.03,smoothstep(a,-a,(D)))
      #define PT(D,V) bP(g,smoothstep(a,-a,(D)),V,1.,1.)
      float d=CD(q);vec2 so=vec2(.072,-.078);float ds=min(CD(q-so),CD(q-so*.5));{vec2 z=q-so*clamp(dot(q,so)/dot(so,so)*0.+.75,0.,1.);ds=min(ds,CD(z));}ds=min(ds,CD(q-so*.25));PK(ds-LW);PK(d-LW);float cv=.20*(1.+floor(h1*2.999));if(h0<.16)cv=1.;if(d<a){PT(d,cv);}
      float cv2=.20*(1.+mod(floor(h1*2.999)+1.+floor(h2*1.999),3.));if(cv>.9)cv2=.20*(1.+floor(h2*2.999));float in1=-d;int k=int(fract(h0*9.7+h2)*(wide?7.99:7.99));float cl=d+.0;
      if(d<.02){
      if(k==0){float br=max(cl,b.y-.17-q.y);PT(br,1.);PK(max(cl,abs(q.y-(b.y-.17))-LW*.5));for(int j=0;j<3;j++){float D=length(q-vec2(-b.x+.085+.085*float(j),b.y-.085))-.027;PK(D-LW*.42);PT(D,j==0?.20:j==1?.40:.60);}for(int j=0;j<3;j++)PK(bBx(q-vec2(-b.x*(j==2?.38:j==1?.12:.06),.06-.13*float(j)),vec2(b.x*(j==2?.44:j==1?.70:.76),.030)));}
      else if(k==1){float D=(length(q)-.255);PK(D-LW);PT(D,cv2);PK(length(q)-.10);}
      else if(k==2){float s=abs(fract((q.x+q.y)*3.2)-.5)/3.2*.7071-.055;PK(max(cl,s));}
      else if(k==3){vec2 z=q;float D=9.;for(int j=0;j<4;j++){z=rot(PI/4.)*z;D=min(D,bBx(z,vec2(.285,.052)));}PK(D);}
      else if(k==4){float ti=b.x*.74,hl=.215;float D=min(bBx(q-vec2((ti-hl-b.x*.72)*.5+.01,0.),vec2((ti-hl+b.x*.72)*.5+.01,.052)),max(ti-hl-q.x,(abs(q.y)+(q.x-ti))*.7071));PK(D-LW);PT(D,cv2);}
      else if(k==5){float D=sdStar(q,.30,.52);PK(D-LW*1.1);PT(D,cv2);}
      else if(k==6){vec2 z=q*8.;vec2 c=floor(z);float kx=mod(c.x+c.y,2.);vec2 e=.5-abs(fract(z)-.5);vec2 s=clamp(e/(a*8.),0.,1.);float xr=(kx*2.-1.)*s.x*s.y;float D=cl;float bk=smoothstep(a,-a,D);g.o=mix(g.o,mix(g.o,.03,.5+.5*xr),bk);}
      else{PK(bBx(q-vec2(0.,-.02),vec2(b.x-.10,.115))-LW);PT(bBx(q-vec2(-.0,-.02),vec2(b.x-.10,.115)),cv2);PK(bBx(q-vec2(0.,.21),vec2(b.x*.45,.028)));PK(bBx(q-vec2(0.,-.02),vec2(b.x*.42,.030)));}
      PK(max(-(d+0.)-LW*.0,d-LW)*1.);}
      #undef CD
      #undef PT
      #undef PK
    }
    float tx=gnd(p*190.).x*.5+gnd(p*60.).x*.4;g.o*=1.+tx*.025;return g;}
  /* huge type */
  float RH=.60/p_brDense;float Y=p.y/RH+gSd.y;float b0=floor(Y);float fy=Y-b0;float sp=.30+.40*h11(b0*1.7+gSd.x);float up=step(sp,fy);float r=b0*2.+up;float y=up>.5?(fy-sp)/(1.-sp):fy/sp;float rh=(up>.5?1.-sp:sp)*RH;float h0=h11(r*2.3+gSd.z),h1=h11(r*3.1+gSd.x);int wi=int(h11(r*4.7+gSd.y)*9.999);int n=BN[wi];float asp=mix(.50,1.05,h1);float lw=rh*asp;float ww=lw*(float(n)+.55);float X=p.x/ww+h0*7.+gSd.z;float wc=floor(X);float xl=(X-wc)*(float(n)+.55);int li=int(floor(xl));
  int sc=int(floor(h11(r*5.3+gSd.z*2.)*3.999));float bg=sc==0?1.:sc==1?.0:sc==2?.5:.75;float fg=sc==1?1.:0.;if(sc==1&&h1>.5)fg=.5;float ink=0.;float pd=.030;
  if(li<n){int L=BW[wi*8+li];int bits=BF[L];vec2 z=vec2((fract(xl)-pd)/(1.-2.*pd),(y-pd*1.2)/(1.-2.4*pd));vec2 az=vec2(A/lw,A/rh)/(1.-2.*pd);if(z.x>-az.x&&z.x<1.+az.x&&z.y>-az.y&&z.y<1.+az.y){bool mid=(L==8||L==19);float c1=mid?.30:.395,c2=1.-c1;float rowe[6];rowe[0]=0.;rowe[1]=.26;rowe[2]=.385;rowe[3]=.615;rowe[4]=.74;rowe[5]=1.;
    for(int j=0;j<5;j++)for(int i=0;i<3;i++){if(((bits>>(j*3+(2-i)))&1)==0)continue;float x0=i==0?0.:i==1?c1:c2,x1=i==0?c1:i==1?c2:1.;float kx=smoothstep(x0-az.x,x0+az.x,z.x)*smoothstep(x1+az.x,x1-az.x,z.x),ky=smoothstep(rowe[j]-az.y,rowe[j]+az.y,z.y)*smoothstep(rowe[j+1]+az.y,rowe[j+1]-az.y,z.y);ink+=kx*ky;}ink=min(ink,1.);
    if(L==1||L==3||L==17||L==15){vec2 e=vec2((1.-z.x)*lw,(1.-z.y)*rh);float ch=min(lw,rh)*.17;ink*=smoothstep(-A,A,(e.x+e.y-ch)*.7071);if(L==1||L==3){e.y=z.y*rh;ink*=smoothstep(-A,A,(e.x+e.y-ch)*.7071);}}}}
  float tx=gnd(p*140.).x*.5+gnd(p*37.).x*.35+gnd(p*330.).x*.3;float wo=smoothstep(.52,.70,tx+gnd(p*3.+gSd.xy).x*.35)*p_brWear*.75;float ik=ink*(1.-wo);float ln=min(y,1.-y)*rh-.0030;float lk=smoothstep(A,-A,ln);float v=sc==1?fg:bg;float dk=max(sc==1?1.-ik:ik,lk);return G(v,ink*.1+tx*.08,1.,mix(1.+tx*.03,.035+.02*tx,dk));
}`;
