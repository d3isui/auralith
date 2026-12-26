/* Auralith — second generator set: dither, polygon, veins, carpet, transit, cans, windows, textile. */
GLSL.GEN.dither = `
float dB2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float dB4(vec2 a){return dB2(.5*a)*.25+dB2(a);}
float dB8(vec2 a){return dB4(.5*a)*.25+dB2(a);}
float dField(vec2 c){
  int f=int(p_dField+.5);float v;
  if(f==0)v=c.y+.5+gnd(c*1.3*p_dFScale+gSd.xy+gZ*.1).x*.12;
  else if(f==1)v=1.-length(c)*1.25/p_dFScale;
  else if(f==2)v=fbm(vec3(c*1.7*p_dFScale,gZ*.3)+gSd,4.,2.,.5,0)*1.7-.35;
  else if(f==3){float w=sin((c.y+gnd(vec2(c.x*1.4*p_dFScale+gSd.x,gSd.y+gZ*.2)).x*.28)*14.*p_dFScale-gZ);v=.5+.5*w*.8+c.y*.35;}
  else{float R=.34*p_dFScale;vec2 q=c/R;float d=dot(q,q);float bg=.10+.22*smoothstep(-.6,.6,c.y);
    if(d<1.){vec3 n=vec3(q,sqrt(1.-d));v=max(dot(n,normalize(vec3(-.55,.6,.55))),0.)*1.05+.03+gnd(vec2(n.x*1.2,n.y*5.)+gSd.xy).x*.08;}
    else{v=bg+.16*exp(-(sqrt(d)-1.)*5.);}}
  return clamp((v-.5)*p_dContrast+.5+p_dBias,0.,1.);
}
G gen(vec2 p){
  float n=max(p_dCells,4.);vec2 x=p*n;vec2 id=floor(x);vec2 f=abs(fract(x)-.5);
  float val=dField((id+.5)/n);int m=int(p_dMatrix+.5);float th;vec2 w=mod(id,8.);
  if(m==0)th=dB2(w)+.125;else if(m==1)th=dB4(w)+.03125;else if(m==2)th=dB8(w)+.0078;
  else if(m==3)th=fract(52.9829189*fract(dot(mod(id,512.),vec2(.06711056,.00583715))));
  else{vec2 c=mod(id+vec2(0.,mod(floor(id.x/6.),2.)*3.),6.)-2.5;th=clamp(1.-dot(c,c)/13.,0.01,.99);}
  float L=max(floor(p_dLevels+.5),2.)-1.;
  float v=clamp(floor(val*L+th),0.,L)/L;
  float aa=clamp((gPx*1.2+gSoft)*n,1e-4,.5);float g=.5-p_dGap*.5;
  float px=p_dGap>0.?1.-smoothstep(g-aa,g+aa,p_dRound>.5?length(fract(x)-.5):max(f.x,f.y)):1.;
  return G(v,v*.6+px*.4,p_dCut>.5?px*step(.5/L,v):1.,p_dCut>.5?1.:mix(.12,1.,px));
}`;

GLSL.GEN.polygon = `
float pgD(vec2 q,float r,float n){float s=TAU/n;float a=mod(atan(q.x,q.y)+s*.5,s)-s*.5;return length(q)*cos(a)-r*cos(PI/n);}
G gen(vec2 p){
  int m=int(p_gyMode+.5);float n=max(floor(p_gySides+.5),3.);int N=clamp(int(p_gyRings+.5),2,60);float fn=float(N);
  float aa=gPx*1.3+gSoft;float tw=p_gyTwist+gZ*.03;float phase=gSd.x;
  if(m==0){
    /* every polygon is inscribed in the last, so the corners trace spirals */
    float s=TAU/n;float th=clamp(abs(tw),.004,s*.5);float sg=tw<0.?-1.:1.;float k=cos(PI/n)/cos(PI/n-th);
    float r=1.9/cos(PI/n);float v=0.,h=0.,ed=0.;
    for(int i=0;i<N;i++){float fi=float(i);float d=pgD(rot(sg*th*fi+phase)*p,r,n);
      float c=1.-smoothstep(-aa,aa,d);if(c<=0.)break;
      float t=fi/(fn-1.);float alt=mod(fi,2.);float vv=mix(t,alt,p_gyAlt);vv=mix(vv,h11(fi*3.7+gSd.y),p_gyVar);
      v=mix(v,vv,c);h=mix(h,t*.6+.4*smoothstep(0.,.03,-d)*alt+.4*(1.-alt),c);
      float lw=p_gyLine*.012;ed=mix(ed*(1.-c),1.,p_gyLine>0.?c*(1.-smoothstep(lw-aa,lw+aa,-d)):0.);
      r*=k;}
    return G(v,h,1.,1.-ed*.75);
  }else if(m==1){
    float r0=length(p);float a=atan(p.x,p.y);float lr=log(max(r0,1e-4));a+=tw*lr*2.;
    float s=TAU/n;float b=mod(a+phase+s*.5,s)-s*.5;float pr=max(r0,1e-4)*cos(b)/cos(PI/n);
    float x=log(pr)*fn*.28-gZ*.3;float i=floor(x),f=fract(x);float w=clamp(aa*fn*.28/pr,1e-4,.5);
    float side=floor(mod((a+phase+s*.5)/s,n));
    float hv=h21(vec2(i,gSd.y));float hw=h21(vec2(i+1.,gSd.y));
    float va=mix(fract(i*.137+gSd.z*.1),mod(i,2.),p_gyAlt),vb=mix(fract((i+1.)*.137+gSd.z*.1),mod(i+1.,2.),p_gyAlt);
    va=mix(va,hv,p_gyVar);vb=mix(vb,hw,p_gyVar);float e=smoothstep(1.-w*2.,1.,f);
    float sh=.72+.28*cos(TAU*(side+.5)/n+1.);
    float lw=p_gyLine*.09;float ln=p_gyLine>0.?1.-smoothstep(lw-w,lw+w,min(f,1.-f)):0.;
    return G(mix(va,vb,e),f*(1.-e)+.2,1.,mix(1.,sh,.75)*(1.-ln*.75)*smoothstep(.0,.05,pr));
  }
  float par=1.,sum=0.,ln=0.;float R=.36+.25/fn;float off=p_gyTwist*.35+.12;
  for(int i=0;i<N;i++){float a=TAU*float(i)/fn;vec2 q=p-off*vec2(cos(a),sin(a));float d=pgD(rot(-a)*q,R,n);float c=1.-smoothstep(-aa,aa,d);
    par*=1.-2.*c;sum+=c;float lw=p_gyLine*.004;ln=max(ln,1.-smoothstep(lw-aa,lw+aa,abs(d)));}
  float dens=sum/fn;float v=mix(dens,.5-.5*par,p_gyAlt);v=mix(v,fract(dens*3.),p_gyVar*.5);
  return G(clamp(v,0.,1.),dens+(.5-.5*par)*.25,1.,1.-(p_gyLine>0.?ln*.75:0.));
}`;

GLSL.GEN.veins = `
G gen(vec2 p){
  int m=int(p_vnMode+.5);float aa=gPx*1.3+gSoft;float W=p_vnWidth;
  vec2 wq=p*1.6+gSd.xy+gZ*.05;vec2 wv=vec2(gnd(wq).x+.4*gnd(wq*2.7+3.).x,gnd(wq+7.7).x+.4*gnd(wq*2.7+9.).x)*p_vnWarp;
  float line=0.,h=0.,base=.3;int lv=clamp(int(p_vnLevels+.5),1,4);
  if(m==0){
    vec2 q=p+wv*.07;q.x+=.05*sin(q.y*2.+gSd.x);float ax=abs(q.x);float sd=q.x<0.?0.:.5;
    float wm=.013*W*(1.-.35*clamp(q.y+.5,0.,1.));float mid=1.-smoothstep(wm-aa,wm+aa,ax);
    float fr=3.2*p_vnDensity;float slope=.85;float t=(q.y-ax*slope+ax*ax*.42)*fr+sd+gSd.y;
    float dt=length(vec2(slope-.84*ax,1.))*fr;float fi=floor(t);float ft=abs(fract(t)-.5);
    float w2=.0065*W*max(.25,1.-ax*.8);float d2=(.5-ft)/dt;float sec=1.-smoothstep(w2-aa,w2+aa,d2);
    line=max(mid,sec);h=max(exp(-ax*ax/(wm*wm*6.)),.75*exp(-d2*d2/(w2*w2*7.)));
    if(lv>1){vec2 x=vec2(t*2.6,ax*fr*2.4+h11(fi+gSd.z)*3.)+gSd.zx;VR r=voro(x,.8);float s=fr*2.5;float d3=r.ed/s;float w3=.0024*W;float l3=1.-smoothstep(w3-aa,w3+aa,d3);line=max(line,l3*.62);h=max(h,.32*exp(-d3*d3/(w3*w3*9.)));
      base+=(h21(r.id)-.5)*.10*p_vnVar;}
    if(lv>2){float s=fr*8.;VR r=voro(q*s+gSd.yz,1.);float d4=r.ed/s;float w4=.0011*W;line=max(line,(1.-smoothstep(w4-aa,w4+aa,d4))*.34);h=max(h,.14*exp(-d4*d4/(w4*w4*9.)));}
    base+=(ft-.25)*-.35*p_vnVar+gnd(p*1.3+gSd.yz).x*.16*p_vnVar;
  }else if(m==1){
    float s=1.5*p_vnDensity;vec2 q=p+wv*.32;
    base=.18+.5*p_vnVar*fbm2(q*s*1.1+gSd.zx,5);
    for(int L=0;L<lv;L++){float fl=float(L);vec3 n=gnd(rot(.6+fl*.9)*q*vec2(1.,1.7)*s+gSd.xy+fl*11.);float g=max(length(n.yz*vec2(1.,1.7))*s,.25*s);
      float d=abs(n.x)/g;float amp=smoothstep(-.35,.45,gnd(q*s*.8+gSd.yz+fl*5.).x);float w=.007*W*(.15+amp)/(1.+fl*.7);
      float l=(1.-smoothstep(w-aa,w+aa,d))*mix(.35,1.,amp)/(1.+fl*.25);line=max(line,l);line=max(line,.35*amp*exp(-d*d/(w*w*30.+1e-7))/(1.+fl*.6));h=max(h,l);s*=1.9;}
  }else{
    float s=2.6*p_vnDensity;vec2 q=p+wv*.16;VR r0=voro(q*s+gSd.xy,1.);base=.12+.4*p_vnVar*h21(r0.id)+.12*r0.f1;
    for(int L=0;L<lv;L++){float fl=float(L);VR r;if(L==0)r=r0;else r=voro(q*s+gSd.xy+fl*9.3,1.);float d=r.ed/s;float am=.55+.45*gnd(q*3.+fl*4.+gSd.zy).x;float w=.011*W*am/(1.+fl*1.6);
      float l=(1.-smoothstep(w-aa,w+aa,d))/(1.+fl*.45);line=max(line,l);h=max(h,exp(-d*d/(w*w*5.))/(1.+fl*.7));s*=2.3;}
  }
  float v=mix(clamp(base,0.,.7),mix(.72,1.,clamp(line,0.,1.)),clamp(line,0.,1.));
  return G(clamp(v,0.,1.),p_vnSink>.5?1.-h:h,p_vnCut>.5?clamp(line,0.,1.):1.,1.);
}`;

GLSL.GEN.carpet = `
float rgK;
float rgI(float k){return mod(k*2.+floor(h11(k*1.7+gSd.x)*2.),rgK);}
float rgField(vec2 c){vec2 t=c*4.;t.x+=.5*mod(floor(t.y),2.);vec2 id=floor(t);vec2 f=abs(fract(t)-.5);float d=f.x+f.y;float z=h21(id*vec2(0.,1.)+gSd.zx);
  if(d<.13)return rgI(7.+floor(z*3.));if(d<.24)return rgI(2.);if(d<.34)return rgI(11.+floor(z*2.));if(max(f.x,f.y)>.455)return rgI(5.);return rgI(4.);}
float rgPick(vec2 c){
  int st=int(p_rgStyle+.5);c*=p_rgMotif;
  if(st==0){vec2 q=abs(c);float t=q.x*.72+q.y;float u=q.x*.72-q.y;float z=abs(fract(u*4.)-.5);
    float R=.62;if(t>R){if(t<R+.035)return rgI(1.);if(t<R+.075+z*.05)return rgI(3.);return rgField(c);}
    float b=(R-t)*13.+z*1.3;float k=floor(b);vec2 g=vec2(fract(b)-.5,fract(u*8.)-.5);
    if(mod(k,3.)>1.5&&abs(g.x)+abs(g.y)<.3)return rgI(k+21.);return rgI(k+2.);}
  if(st==1){float rows=7.;float y=c.y*rows+gSd.y*3.;float r=floor(y);float fy=fract(y);float ty=floor(h11(r*2.3+gSd.z)*5.);float w=abs(fy-.5)*2.;
    float fr=3.+floor(h11(r+gSd.x)*3.)*1.5;float u=abs(fract(c.x*fr)-.5)*2.;
    if(w>.9)return rgI(r*3.+1.);
    if(ty<1.)return fract((u*.5+fy)*2.)<.5?rgI(r*3.+2.):rgI(r*3.+3.);
    if(ty<2.){float d=u+w;return d<.35?rgI(r*3.+4.):d<.62?rgI(r*3.+2.):d<.92?rgI(r*3.+5.):rgI(r*3.+3.);}
    if(ty<3.)return u<fy?rgI(r*3.+2.):rgI(r*3.+5.);
    if(ty<4.){float d=max(u,w);return d<.3?rgI(r*3.+4.):(u<.3||w<.22)?rgI(r*3.+2.):d<.72?rgI(r*3.+5.):rgI(r*3.+3.);}
    return rgI(r*3.+floor(fy*5.));}
  if(st==2)return rgField(c*.8);
  return floor(clamp(.5+.75*gnd(c*2.3+gSd.xy).x+.2*gnd(c*7.+gSd.yz).x,0.,.999)*rgK);
}
G gen(vec2 p){
  rgK=max(floor(p_rgColors+.5),2.);float n=max(p_rgKnots,10.);bool shag=int(p_rgStyle+.5)==3;
  vec2 pp=p;if(shag){float s=n*.11;vec2 w=vec2(gnd(p*s+gSd.xy).x,gnd(p*s+gSd.yz).x);pp+=w*.9/n*(1.+p_rgPile);}
  vec2 x=pp*n*vec2(1.,1.12);x.x+=.5*mod(floor(x.y),2.);vec2 id=floor(x);vec2 f=fract(x)-.5;
  vec2 c=(id+.5);c.x-=.5*mod(id.y,2.);c/=n*vec2(1.,1.12);
  float hs=h21(id+gSd.xy);float ci=rgPick(c);
  float wear=smoothstep(.15,.75,gnd(p*1.1+gSd.zy).x)*p_rgWear;
  float v=(ci+.5)/rgK+(hs-.5)*.10*p_rgVar+gnd(vec2(p.x*.7,p.y*26.)+gSd.yx).x*.05*p_rgVar;
  v=mix(v,.55+(hs-.5)*.2,wear*.55);
  vec2 lean=(h22(id+gSd.zx)-.5)*.5;float k=clamp(1.-dot(f-lean*.4,f-lean*.4)*3.2,0.,1.);
  float fibre=shag?.5+.5*gnd(vec2(dot(f,vec2(cos(hs*TAU),sin(hs*TAU)))*7.,hs*40.)).x:1.;
  float fade=smoothstep(.75,.2,(gPx+gSoft)*n);
  float occ=mix(1.,mix(.35,1.08,k)*mix(1.,.65+.5*fibre,shag?1.:0.),p_rgPile*fade);
  return G(clamp(v,0.,1.),(k*fade+.5*(1.-fade))*.35*p_rgPile+mod(ci,2.)*.12+gnd(p*3.+gSd.xy).x*.15,1.,occ);
}`;

GLSL.GEN.transit = `
float trL(float k,float i){float b=(h21(vec2(i*3.1+1.7,gSd.x))-.5)*6.4;return floor(b+(h21(vec2(k*1.9+5.,i*7.3+gSd.y))-.5)*p_trWander*2.8+.5);}
float trM(float x,float k){return x<=-k?0.:x>=k?x:(x+k)*(x+k)/(4.*k);}
float trC(float x,float a){float k=clamp(p_trRound*.35,.01,min(.46,max(a*.5,.02)));return a-trM(a-trM(x,k),k);}
G gen(vec2 p){
  int N=clamp(int(p_trLines+.5),1,14);G g=G(0.,0.,0.,1.);float U=6.;float aa=(gPx*1.3+gSoft)*U;float w=p_trWidth*.085;float C=4.;
  float stV=0.,stA=0.,stH=0.,inA=0.;
  for(int i=0;i<N;i++){float fi=float(i);float o=mod(fi,3.);
    vec2 q=p*U;if(o>1.5)q=rot(.7853982)*q;else if(o>.5)q=vec2(q.y,-q.x);
    float lane=(mod(floor(fi/3.),3.)-1.)*w*2.5;
    float X=q.x+h11(fi*4.7+gSd.z)*C;float k=floor(X/C);float u=X-k*C;
    float a=trL(k,fi),b=trL(k+1.,fi);float dl=abs(b-a);float sg=b<a?-1.:1.;float x0=u-(C-dl)*.5;
    float ry=trC(x0,dl);float ry2=trC(x0+.02,dl);float sl=(ry2-ry)/.02;
    float d=(q.y-(a+sg*ry+lane))/sqrt(1.+sl*sl);
    float ad=abs(d);float cs=w*(1.+p_trCasing*1.6);
    float c=1.-smoothstep(w-aa,w+aa,ad);float cc=1.-smoothstep(cs-aa,cs+aa,ad);
    float v=.14+.72*fract(fi*.6180339+gSd.y*.01);
    g.a*=1.-cc;stA*=1.-cc;inA*=1.-cc;g.v=mix(g.v,v,c);g.h=mix(g.h*(1.-cc),sqrt(max(1.-ad*ad/(w*w),0.)),c);g.a=max(g.a,c);
    float sp=C*.25;float sx=X/sp;float si=floor(sx+.5);
    for(int j=-1;j<=1;j++){float s=si+float(j);float ks=floor(s*sp/C+1e-3);float us=s*sp-ks*C;float hh=h21(vec2(s,fi+gSd.x));if(hh>p_trStops)continue;
      float a1=trL(ks,fi),b1=trL(ks+1.,fi);float d1=abs(b1-a1);float yy=a1+(b1<a1?-1.:1.)*trC(us-(C-d1)*.5,d1)+lane;
      vec2 sq=vec2(X-s*sp,q.y-yy);bool big=hh<p_trStops*.3;float R=w*(big?2.05:1.45);float ds=length(sq)-R;
      float so=1.-smoothstep(-aa,aa,ds);float sn=1.-smoothstep(-aa,aa,ds+w*(big?.72:.55));
      stA=max(stA*(1.-so),so);inA=mix(inA*(1.-so),1.,sn);g.v=mix(g.v,big?0.:v*.0,so);}
  }
  g.v=mix(g.v,1.,inA);g.h=max(g.h,stA*1.1);g.a=max(g.a,stA);
  return g;
}`;

GLSL.GEN.cans = `
vec4 cnHex(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 hC=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-hC.xy*s,p-(hC.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,hC.xy):vec4(h.zw,hC.zw+.5);}
float cnR(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
G gen(vec2 p){
  int m=int(p_cnMode+.5);
  if(m==0){
    float S=3.4;float aa=(gPx*1.3+gSoft)*S;vec4 hx=cnHex(p*S+floor(gSd.xy)*vec2(1.,1.7320508));vec2 f=hx.xy;vec2 id=hx.zw;float hid=h21(id+gSd.yz);
    float d=length(f);float R=.488;float a=1.-smoothstep(R-aa,R+aa,d);
    float nz=clamp(.5+.8*gnd(id*.37+gSd.zy).x,0.,1.);float v=mix(hid,nz,p_cnCoh);
    float h=.35+.75*cnR(d,.452,.020)-.42*cnR(d,.408,.017)+.12*smoothstep(.40,.36,d);
    float ang=(hid-.5)*TAU*p_cnTurn+.3;vec2 q=rot(ang)*f;
    vec2 mq=(q+vec2(0.,.185))/vec2(1.,.82);float mo=length(mq);h-=.16*cnR(mo,.132,.010)+.05*smoothstep(.132,.10,mo);
    h+=.10*cnR(length(q*vec2(1.,.93)),.315,.012);
    float tb=sdBox(q-vec2(0.,.085),vec2(.052,.115))-.034;float ho=sdBox(q-vec2(0.,.150),vec2(.034,.026))-.020;float body=max(tb,-ho);
    float tm=1.-smoothstep(-aa,aa,body);float sh=1.-smoothstep(-.012-aa,.034+aa,body);
    float bev=smoothstep(0.,.02,-body);h=mix(h,.62+.22*bev-.12*cnR(length(q-vec2(0.,.01)),.045,.008),tm);
    float rv=length(q-vec2(0.,.01))-.030;float rm=1.-smoothstep(-aa,aa,rv);h=mix(h,.95+.2*sqrt(clamp(-rv/.03,0.,1.)),rm);
    v=mix(v*.75+.08,fract(v+.38),tm*(1.-rm)*p_cnTab);
    float occ=(1.-.45*sh*(1.-tm))*(1.-.35*cnR(d,.408,.02));
    return G(clamp(v,0.,1.),h,a,occ);
  }
  if(m==1){
    float S=3.1;float aa=(gPx*1.3+gSoft)*S;vec2 x=p*S;float row=floor(x.y/1.86+.5);x.y-=row*1.86;x.x+=mod(row,2.)*.5*p_cnTurn+gSd.x;
    float col=floor(x.x);float fx=x.x-col-.5;float y=x.y;vec2 id=vec2(col,row);float hid=h21(id+gSd.yz);float h2=h21(id*1.7+gSd.zx);
    float ay=abs(y);float w=.455-.085*smoothstep(.64,.80,y)-.05*smoothstep(.70,.82,-y);float ins=min(w-abs(fx),.845-ay);
    float a=smoothstep(-aa,aa,ins);float u=clamp(fx/w,-1.,1.);float cyl=sqrt(max(1.-u*u,0.));float th=asin(u)/1.5707963;
    float nz=clamp(.5+.8*gnd(id*.41+gSd.zy).x,0.,1.);float v0=mix(hid,nz,p_cnCoh);float v1=fract(v0+.42);float v2=fract(v0+.71);
    float v=v0;float ty=floor(h2*5.);float bw=.5/max(1.-u*u,.08);float A=aa*2.;
    if(ty<1.)v=mix(v0,v1,smoothstep(-A,A,.17-abs(y+.05)));
    else if(ty<2.){float d=length(vec2(th*.72,y-.02))-.25;v=mix(v0,v1,1.-smoothstep(-A,A,d));v=mix(v,v2,1.-smoothstep(-A,A,d+.11));}
    else if(ty<3.)v=mix(v0,v1,smoothstep(-A,A,y-.12*sin(th*3.6+hid*9.)));
    else if(ty<4.){float s=abs(fract((y+th*.55)*1.7)-.5);v=mix(v0,v1,smoothstep(.25-A*1.7,.25+A*1.7,s));}
    else{float s=abs(fract(y*4.)-.5);v=mix(v0,v1,smoothstep(.25-A*4.,.25+A*4.,s)*smoothstep(.42+A,.42-A*.0,ay));}
    float neck=smoothstep(.66,.68,y)+smoothstep(.72,.74,-y);v=mix(v,.88,clamp(neck,0.,1.));
    float rim=cnR(y,.815,.014)+cnR(y,-.815,.014)+.5*cnR(y,.66,.01);
    float occ=mix(.38,1.,pow(cyl,.55))*(1.-.35*cnR(y,.785,.016))+.55*cnR(u,-.45,.12)*p_cnTab*.6;
    return G(clamp(v,0.,1.),cyl*1.6+rim*.10,a,occ);
  }
  float s=1.5,am=1.,h=0.;vec2 q=p+gSd.xy*.1+.06*vec2(gnd(p*2.+gSd.xy).x,gnd(p*2.+gSd.yz).x);vec2 idv=vec2(0.);
  for(int L=0;L<4;L++){VR r=voro(rot(float(L)*1.1)*q*s*vec2(1.,1.+.8*p_cnTurn)+gSd.yz+float(L)*7.,1.);h+=am*r.ed*(.6+.8*h21(r.id+gSd.xy));if(L==0)idv=r.id;am*=.34;s*=2.1;}
  float bnd=clamp(.5+.55*sin((p.y*2.+h*.35+gSd.x)*2.6)+.2*(h21(idv)-.5),0.,1.);
  return G(mix(clamp(h*1.1,0.,1.),bnd,p_cnCoh),h*1.5,1.,1.);
}`;

GLSL.GEN.windows = `
float wdBox(vec2 f,vec2 b,float aa){vec2 d=abs(f)-b;return smoothstep(aa,-aa*0.-aa*.999-1e-5,max(d.x,d.y));}
G gen(vec2 p){
  int m=int(p_wdMode+.5);
  if(m==0){
    vec2 S=vec2(7.,5.2);vec2 x=p*S+floor(gSd.xy);vec2 id=floor(x);vec2 f=fract(x)-.5;float aa=(gPx*1.3+gSoft)*7.;
    float h0=h21(id+gSd.yz),h1=h21(id*1.3+gSd.zx),h2=h21(id*2.1+gSd.xz);float g=.5-p_wdGap*.5;
    vec2 b=vec2(g*.86,g);float win=1.-smoothstep(-aa,aa,max(abs(f.x)-b.x,abs(f.y)-b.y));
    float lit=step(h0,p_wdLit+.25*gnd(id*.21+gSd.xy).x*p_wdVar);
    float v=lit>.5?.62+.36*h1+(.5-abs(f.x))*.06:.10+.12*h1+(f.y+.5)*.10;
    float bl=b.y-(.25+1.4*h2)*b.y;float cu=step(.45,h2)*smoothstep(-aa,aa,f.y-bl)*p_wdCurtain;v=mix(v,lit>.5?v-.20:v+.07,cu);
    float slat=cu*(.5+.5*sin(f.y*150.))*smoothstep(.35,.1,aa*24.);
    float ty=floor(h21(vec2(floor(gSd.z),3.))*3.);float mw=p_wdFrame*.03;
    float mu=1.-smoothstep(mw-aa,mw+aa,abs(f.x));if(ty<1.)mu=max(mu,1.-smoothstep(mw-aa,mw+aa,abs(f.y-.12)));else if(ty<2.)mu=max(mu,1.-smoothstep(mw-aa,mw+aa,abs(f.y)));
    mu*=step(1e-4,p_wdFrame);float fr=1.-smoothstep(mw*1.6-aa,mw*1.6+aa,min(b.x-abs(f.x),b.y-abs(f.y)));fr*=step(1e-4,p_wdFrame);
    float glass=win*(1.-max(mu,fr));float sill=(1.-smoothstep(.02,.02+aa*2.,abs(f.y+b.y+.02)))*step(abs(f.x),b.x+.04);
    float wall=.02+.05*h21(floor(x*vec2(1.,1.)*0.)+1.)+.03*gnd(p*2.).x;
    return G(clamp(mix(mix(wall,.16,max(win,sill)),v,glass),0.,1.),mix(.5+.25*max(fr,mu)*win+.3*sill,.12,glass),1.,1.-.18*slat);
  }
  if(m==1){
    int N=clamp(int(p_wdLayers+.5),1,5);G g=G(0.,0.,0.,1.);float fn=max(float(N)-1.,1.);
    for(int L=0;L<N;L++){float t=N==1?1.:float(L)/fn;float W=mix(9.5,4.6,t);float X=p.x*W+gSd.x*3.+float(L)*17.3+gZ*.05*(1.+t);float id=floor(X);float f=X-id;
      float hb=h21(vec2(id,float(L)+gSd.y));float hc=h21(vec2(id*1.7+3.,float(L)+gSd.z));float ins=L==0?0.:.06*hc;float top=mix(.20,-.22,t)+(hb-.5)*.62*p_wdVar+.04;
      float aax=(gPx*1.3+gSoft)*W,aay=gPx*1.3+gSoft;
      float step2=hc>.55?.09*(hc-.4):0.;float cx=abs(f-.5);float tp=cx>.27?top-step2:top;
      float inb=smoothstep(-aax,aax,.5-ins-cx+aax)*smoothstep(-aay,aay,tp-p.y);
      float ant=hc>.8?(1.-smoothstep(.004*W-aax,.004*W+aax,cx))*smoothstep(-aay,aay,top+.09*hc-p.y):0.;inb=max(inb,ant);
      if(inb<=0.)continue;
      float nw=floor(4.+hc*4.);float cw=1./(W*nw);vec2 wx=vec2((f-.5)*nw+.5*mod(nw,2.)*0.,(top-p.y-.02)/(cw*1.45));vec2 wi=floor(wx),wf=fract(wx)-.5;float aw=(gPx*1.3+gSoft)/cw;
      float gg=.5-p_wdGap*.5;float wm=smoothstep(-aw,aw,min(gg*.8-abs(wf.x),gg*.78-abs(wf.y)))*step(0.,wi.y)*step(cx,.5-ins-.03)*step(p.y,tp-.015);
      float hw=h21(wi+vec2(id*7.,float(L)*13.)+gSd.xy);float flr=h21(vec2(wi.y,id+float(L)*3.)+gSd.zx);
      float lit=step(hw,p_wdLit*(.35+1.1*step(.7,flr)+.4*hb));float bv=mix(.30,.03,t)+.03*hb;
      float v=mix(bv,lit>.5?.60+.38*h21(wi+id+gSd.yz):bv+.045,wm*(1.-ant));
      g.v=mix(g.v,v,inb);g.h=mix(g.h,t*.5+wm*.05,inb);g.a=max(g.a,inb);}
    return g;
  }
  vec2 q=p;q.x+=q.y*.42+.1;q.y+=q.x*.16;q=rot(-.06)*q;float pan=gnd(gSd.xy).x;
  float blur=(.006+.05*p_wdCurtain*clamp(.55-p.y,0.,1.))+gPx*1.5+gSoft;
  vec2 hs=vec2(.36,.40);vec2 f=q/hs;float mask=smoothstep(-blur,blur,hs.x-abs(q.x))*smoothstep(-blur,blur,hs.y-abs(q.y));
  float nx=2.+floor(h11(gSd.x)*2.),ny=3.+floor(h11(gSd.y)*2.);vec2 c=(f*.5+.5)*vec2(nx,ny);vec2 cf=abs(fract(c)-.5);vec2 cs=2.*hs/vec2(nx,ny);
  float mw=.006+p_wdFrame*.012;float mu=min((.5-cf.x)*cs.x,(.5-cf.y)*cs.y);mask*=smoothstep(mw-blur,mw+blur,mu);
  vec2 lq=rot(.5)*q*7.+gSd.yz+vec2(gZ*.12,gZ*.07);VR r=voro(lq*vec2(1.,.55),1.);float leaf=smoothstep(.10,.42,r.f1+.32*gnd(q*2.2+gSd.zx+gZ*.05).x+.12);
  mask*=mix(1.,leaf,p_wdVar*.85);float glow=exp(-dot(q,q)*3.2)*.20;
  float v=.10+.10*(p.y+.5)+glow+mask*(.58+.22*(p.y+.5));
  return G(clamp(v,0.,1.),mask*.05+gnd(p*5.+gSd.xy).x*.03,1.,1.);
}`;

GLSL.GEN.textile = `
float txS(float x,float w){float u=abs(fract(x+.25)-.5);w=clamp(w,1e-4,.25);return 1.-smoothstep(.25-w,.25+w,u);}
float txT(float x,float w){float f=fract(x);float n=8.;float i=floor(f*n*2.);float a=h11(floor(i/2.)*0.+min(i,n*2.-1.-i)*3.1+floor(gSd.x)*1.7);float b=min(i,n*2.-1.-i);
  return b<1.?1.:b>5.5?.12+.1*a:b<3.?.18+.12*a:floor(a*4.)/4.+.1;}
G gen(vec2 p){
  int m=int(p_txWeave+.5);float nap=0.;if(p_txFuzz>0.){float n1=fibre(p+gSd.xy,210.,.020,4.),n2=fibre(p+gSd.yz,340.,.013,5.);nap=n1*.6+n2*.4;p+=p_txFuzz*.0030*vec2(n1,n2);}vec2 x=p*5.;float aa=(gPx*1.3+gSoft)*5.;float N=max(floor(p_txThreads+.5),2.);
  vec2 tx=x*N;float fade=smoothstep(.42,.12,aa*N);float ts=txS((tx.x+tx.y)*.25,max(aa*N*.35,.10));float tw=txS((tx.x+tx.y)*.25,aa*N*.35+.14*p_txFuzz);tw=mix(.5,tw,fade);
  float v=0.,h=0.,occ=1.;
  if(m==0){vec2 y=x;float cx=txS(y.x*.5,aa*.5),cy=txS(y.y*.5,aa*.5);float w=txS(y.x+y.y,aa*1.42);v=mix(cy,cx,w);h=v*.25;}
  else if(m==1){float cx=txS(x.x*.5,aa*.5),cy=txS(x.y*.5,aa*.5);v=(cx+cy)*.5;v=mix(v,mix(cx,cy,tw),.35*fade);h=.1*tw;}
  else if(m==2){float a=txT(x.x*.32,aa),b=txT(x.y*.32,aa);v=mix(a,b,mix(.5,tw,.75));h=.1*tw;}
  else if(m==3){float c=x.x*1.1;float id=floor(c);float f=c-id;float s=mod(id,2.)<1.?f:1.-f;float w=txS(x.y*1.6+s*1.5,aa*2.6);v=w;v=mix(v,.5,1.-smoothstep(0.,.03+aa*2.,min(f,1.-f)));h=w*.4;}
  else if(m==4){vec2 q=x*vec2(.9,.55);vec2 r=vec2(q.x+q.y,q.x-q.y);vec2 id=floor(r);float A=aa*1.4;float cx=txS(r.x*.5,A*.5),cy=txS(r.y*.5,A*.5);float ck=cx*cy+(1.-cx)*(1.-cy);
    float alt=txS(r.x*.25+.01,A*.25);v=mix(.16,mix(.52,.82,alt),ck);vec2 r2=r+.5;vec2 ln=abs(fract(r2)-.5);float lw=.018;float dl=min(ln.x,ln.y);float dash=ln.x<ln.y?r.y:r.x;
    v=mix(v,1.,(1.-smoothstep(lw-A,lw+A,dl))*txS(dash*6.,A*6.));h=ck*.2;}
  else{vec2 id=floor(x*1.6);vec2 f=fract(x*1.6)-.5;float ov=mod(id.x+id.y,2.);vec2 q=ov<.5?f:f.yx;float b=cos(q.x*2.6)*sqrt(max(1.-q.y*q.y*3.4,0.));
    float st=.5+.5*cos(q.y*TAU*3.);v=mix(.25,.75,ov)+(h21(id+gSd.xy)-.5)*.3;h=b*1.2+st*.12;occ=mix(.35,1.,smoothstep(0.,.75,b));}
  float th=.5+.5*mix(cos((tx.x)*TAU),cos((tx.y)*TAU),ts);
  float nu=gnd(vec2(tx.x*.9,p.y*3.)+gSd.xy).x*.5+gnd(vec2(p.x*3.,tx.y*.9)+gSd.yz).x*.5;
  v=mix(p_txLow,1.,clamp(v,0.,1.))+(nu*.10*fade+gnd(p*1.4+gSd.zx).x*.22)*p_txVar;
  occ*=mix(1.,mix(.62,1.06,th),p_txThread*fade);h+=p_txThread*fade*(.10*th+.08*tw)+nu*.03*fade;v+=nap*.10*p_txFuzz;occ*=1.+nap*.34*p_txFuzz;h+=nap*.10*p_txFuzz;
  return G(clamp(v,0.,1.),h,1.,occ);
}`;
