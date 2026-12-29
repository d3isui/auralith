/* Auralith — GLSL sources. All shaders are GLSL ES 3.00. */
const GLSL = {};

GLSL.VERT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

GLSL.HEAD = `#version 300 es
precision highp float;precision highp int;
out vec4 o;
uniform vec2 u_res;uniform vec2 u_tile;
uniform vec4 u_p[24];uniform ivec4 u_ri[2];uniform vec4 u_rw[8];
uniform sampler2D u_dst;uniform sampler2D u_pal;
uniform float u_palRow;uniform vec3 u_solid;uniform float u_colorMode;
uniform vec3 u_sd;
uniform vec4 u_mA[4];uniform vec4 u_mB[4];uniform vec4 u_mUse;
uniform vec4 u_view[3];
uniform vec3 u_lk;uniform vec3 u_lkC;uniform vec3 u_lf;uniform vec3 u_lfC;uniform vec3 u_ambC;
uniform vec4 u_env;
uniform int u_blend;uniform ivec4 u_ev;
float P[96];vec4 gMod;vec3 gSd;float gZ;float gSoft;float gPx;int gEval;/* optional second colour for clean flat edges: value and blend */float gV2;float gMx;vec2 fQ0;vec2 fGr;float fH0;
const float PI=3.14159265;const float TAU=6.2831853;
struct G{float v;float h;float a;float o;};
`;

GLSL.LIB = `
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 h22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
vec3 h33(vec3 p3){p3=fract(p3*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yxz+33.33);return fract((p3.xxy+p3.yxx)*p3.zyx);}
vec3 gnd(vec2 p){
  vec2 i=floor(p),f=fract(p);
  vec2 u=f*f*f*(f*(f*6.-15.)+10.);vec2 du=30.*f*f*(f*(f-2.)+1.);
  vec2 ga=h22(i)*2.-1.,gb=h22(i+vec2(1,0))*2.-1.,gc=h22(i+vec2(0,1))*2.-1.,gd=h22(i+vec2(1,1))*2.-1.;
  float va=dot(ga,f),vb=dot(gb,f-vec2(1,0)),vc=dot(gc,f-vec2(0,1)),vd=dot(gd,f-vec2(1,1));
  float k=va-vb-vc+vd;
  float v=va+u.x*(vb-va)+u.y*(vc-va)+u.x*u.y*k;
  vec2 d=ga+u.x*(gb-ga)+u.y*(gc-ga)+u.x*u.y*(ga-gb-gc+gd)+du*(u.yx*k+vec2(vb,vc)-va);
  return vec3(v,d)*1.6;
}
float gn(vec3 p){
  vec3 i=floor(p),f=fract(p);vec3 u=f*f*f*(f*(f*6.-15.)+10.);
  float a=dot(h33(i)*2.-1.,f),b=dot(h33(i+vec3(1,0,0))*2.-1.,f-vec3(1,0,0));
  float c=dot(h33(i+vec3(0,1,0))*2.-1.,f-vec3(0,1,0)),d=dot(h33(i+vec3(1,1,0))*2.-1.,f-vec3(1,1,0));
  float e=dot(h33(i+vec3(0,0,1))*2.-1.,f-vec3(0,0,1)),g=dot(h33(i+vec3(1,0,1))*2.-1.,f-vec3(1,0,1));
  float h=dot(h33(i+vec3(0,1,1))*2.-1.,f-vec3(0,1,1)),k=dot(h33(i+vec3(1,1,1))*2.-1.,f-vec3(1,1,1));
  return mix(mix(mix(a,b,u.x),mix(c,d,u.x),u.y),mix(mix(e,g,u.x),mix(h,k,u.x),u.y),u.z)*1.35;
}
struct VR{float f1;float ed;vec2 id;vec2 c;};
VR voro(vec2 x,float jit){
  vec2 n=floor(x),f=fract(x);vec2 mg=vec2(0.),mr=vec2(0.);float md=8.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 oo=.5+jit*(h22(n+g)-.5);vec2 r=g+oo-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  float ed=8.;
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j);vec2 oo=.5+jit*(h22(n+g)-.5);vec2 r=g+oo-f;vec2 dd=r-mr;if(dot(dd,dd)>1e-5)ed=min(ed,dot(.5*(mr+r),normalize(dd)));}
  return VR(sqrt(md),ed,n+mg,x+mr);
}
float fbm(vec3 p,float oct,float lac,float gain,int kind){
  float s=0.,a=1.,n=0.;
  int n9=int(ceil(clamp(oct,1.,9.)));
  for(int i=0;i<n9;i++){
    float w=clamp(oct-float(i),0.,1.);
    float v;
    if(kind==3){VR r=voro(p.xy+p.z*.37,1.);v=1.-r.f1*1.9;}
    else{v=gn(p);if(kind==1){v=1.-abs(v)*1.6;v=v*v*2.-1.;}else if(kind==2){v=abs(v)*2.6-1.;}}
    s+=a*w*v;n+=a*w;a*=gain;p=p*lac+vec3(17.1,31.7,5.3);
  }
  return .5+.5*s/max(n,1e-4);
}
float fbm2(vec2 p,int oct){float s=0.,a=.5;for(int i=0;i<oct;i++){s+=a*gnd(p).x;a*=.5;p=p*2.03+vec2(13.7,7.1);}return .5+.5*s;}
/* short combed hairs: noise averaged along a slowly turning direction. F = hairs per unit, len = hair length */
float fibre(vec2 p,float F,float len,float turn){
  float an=gnd(p*6.+3.7).x*turn+gnd(p*19.+1.3).x*turn*.8;vec2 d=vec2(cos(an),sin(an))*len/6.;float s=0.;
  for(int i=-3;i<=3;i++)s+=gnd((p+d*float(i))*F).x;return clamp(s*.36,-1.,1.);
}
vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float ca=cos(a),sa=sin(a);return c*ca+cross(k,c)*sa+k*dot(k,c)*(1.-ca);}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float sdBox(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float sdTri(vec2 p,float r){const float k=1.7320508;p.x=abs(p.x)-r;p.y=p.y+r/k;if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.;p.x-=clamp(p.x,-2.*r,0.);return -length(p)*sign(p.y);}
float sdHex(vec2 p,float r){const vec3 k=vec3(-.8660254,.5,.57735);p=abs(p);p-=2.*min(dot(k.xy,p),0.)*k.xy;p-=vec2(clamp(p.x,-k.z*r,k.z*r),r);return length(p)*sign(p.y);}
float sdStar(vec2 p,float r,float rf){const vec2 k1=vec2(.809016994,-.587785252);const vec2 k2=vec2(-.809016994,-.587785252);p.x=abs(p.x);p-=2.*max(dot(k1,p),0.)*k1;p-=2.*max(dot(k2,p),0.)*k2;p.x=abs(p.x);p.y-=r;vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0,1);float h=clamp(dot(p,ba)/dot(ba,ba),0.,r);return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/max(k,1e-5);return min(a,b)-h*h*k*.25;}
float modField(int k,vec2 p){
  vec4 A=u_mA[k],B=u_mB[k];int t=int(A.x+.5);
  vec2 q=rot(A.z)*(p-B.xy)*A.y;float v;
  if(t==0)v=fbm2(q*1.5+B.z,4);
  else if(t==1){v=1.-abs(gnd(q*1.5+B.z).x);v*=v;}
  else if(t==2)v=q.y*.5+.5;
  else if(t==3)v=1.-length(q)*.9;
  else if(t==4)v=atan(q.y,q.x)/TAU+.5;
  else if(t==5)v=.5+.5*sin(q.y*TAU+B.z);
  else if(t==6){VR r=voro(q*2.+B.z,1.);v=h21(r.id);}
  else v=.5+.5*sin(length(q)*TAU*1.5-B.z);
  v=clamp((v-.5)*A.w+.5,0.,1.);
  return B.w>.5?1.-v:v;
}
vec2 viewXf(vec2 p){
  if(u_view[2].x>0.){float n=u_view[2].x;p=(floor(p*n)+.5)/n;}
  p*=1.+u_view[1].x*dot(p,p);
  float r=length(p);
  if(u_view[1].y!=0.)p=rot(u_view[1].y*exp(-r*r*2.5))*p;
  int m=int(u_view[1].z+.5);
  if(m==1||m==3)p.x=abs(p.x);
  if(m==2||m==3)p.y=abs(p.y);
  if(m==4){float a=atan(p.y,p.x);float seg=TAU/max(u_view[1].w,1.);a=mod(a,seg);a=abs(a-seg*.5);p=length(p)*vec2(cos(a),sin(a));}
  return rot(u_view[0].w)*p/u_view[0].x+u_view[0].yz;
}
`;

/* Layer transform, palette, material, blending. Uses p_* defines generated from the schema. */
GLSL.LAYER = `
vec2 layerXf(vec2 p){
  p-=vec2(p_ox,p_oy);p=rot(p_rot)*p;
  int s=int(p_sym+.5);
  if(s==1||s==3)p.x=abs(p.x);
  if(s==2||s==3)p.y=abs(p.y);
  if(s==4){float a=atan(p.y,p.x);float seg=TAU/max(floor(p_symN+.5),1.);a=mod(a,seg);a=abs(a-seg*.5);p=length(p)*vec2(cos(a),sin(a));}
  if(s==5){float a=atan(p.y,p.x)/TAU;p=vec2(a*max(floor(p_symN+.5),1.),log(max(length(p),1e-4))*.75+.5);}
  if(p_twist!=0.){float r=length(p);p=rot(p_twist*exp(-r*r*3.))*p;}
  if(p_warp>0.){vec2 w=p*p_warpScale+gSd.zx+vec2(0.,gZ*.15);p+=p_warp*.4*vec2(gnd(w).x,gnd(w+vec2(5.2,1.3)).x);}
  p.x/=exp2(p_stretch);
  return p/max(p_scale,1e-3);
}
float maskAt(vec2 p){
  int m=int(p_mask+.5);if(m==0)return 1.;
  vec2 q=rot(p_maskRot)*(p-vec2(p_maskX,p_maskY));float s=max(p_maskSize,1e-3);float d;
  if(m==1)d=length(q)/s;
  else if(m==2)d=q.y/s+1.;
  else if(m==3)d=abs(q.y)/s;
  else if(m==4)d=max(abs(q.x)/(s*1.6),abs(q.y)/s);
  else d=fbm2(p*1.2/s+gSd.xy,4)*2.;
  float f=max(p_maskFeather,1e-3);
  float a=1.-smoothstep(1.-f,1.+f,d);
  return p_maskInv>.5?1.-a:a;
}
vec3 paletteAt(float v){
  float t=clamp(v,0.,1.);
  if(p_invert>.5)t=1.-t;
  t=clamp((t-.5)*p_vContrast+.5,0.,1.);
  t=pow(t,exp2(-p_vBias));
  t=t*p_palScale+p_palOff;
  int m=int(p_palMode+.5);
  if(m==0)t=clamp(t,0.,1.);else if(m==1)t=fract(t);else if(m==2)t=1.-abs(fract(t*.5)*2.-1.);else t=abs(fract(t*.5)*2.-1.);
  vec3 c=u_colorMode>.5?u_solid:texture(u_pal,vec2(t*(255./256.)+.5/256.,u_palRow)).rgb;
  if(p_hue!=0.)c=max(hueRot(c,p_hue),0.);
  float l=luma(c);c=max(mix(vec3(l),c,p_sat),0.)*p_bri;
  return c;
}
float microTex(vec2 p,int t){
  if(t==1)return gnd(p*3.).x*.5+gnd(p*7.3+3.).x*.3;
  if(t==2){vec2 q=p*1.2;float wx=sin(q.x*TAU),wy=sin(q.y*TAU);float w=mod(floor(q.x)+floor(q.y),2.)<1.?abs(wx):abs(wy);return w*.8+gnd(p*5.).x*.2-.4;}
  if(t==3){float s=0.;s+=gnd(rot(.4)*p*vec2(.3,3.)).x;s+=gnd(rot(-.9)*p*vec2(.25,3.5)+9.).x;s+=gnd(rot(1.7)*p*vec2(.3,4.)+21.).x;return s*.35;}
  if(t==4)return gnd(p*vec2(.06,5.)).x*.6+gnd(p*vec2(.15,11.)+4.).x*.4;
  if(t==5){VR r=voro(p*.35,1.);return .5-r.f1*r.f1*2.;}
  if(t==6){float h=h21(floor(p*4.));return h*h*h*1.2-.2;}
  if(t==7){VR r=voro(p*.3,1.);return smoothstep(0.,.12,r.ed)-.6;}
  return 0.;
}
vec3 envMap(vec3 R,float rough){
  vec2 e=rot(u_env.y)*(R.xy/(1.+max(R.z,-.9)));
  int t=int(u_env.x+.5);float b=.02+rough*.5;vec3 c;
  if(t==0){
    c=mix(vec3(.10,.11,.13),vec3(.55,.57,.62),smoothstep(-.6,.7,e.y));
    c+=vec3(1.5)*smoothstep(.12-b,.2+b,e.y)*smoothstep(.62+b,.5-b,e.y)*smoothstep(.75+b,.55-b,abs(e.x));
    c+=vec3(.9,.95,1.)*.8*smoothstep(.07+b,.0,abs(e.x+.82))*smoothstep(.7+b,.4,abs(e.y));
    c*=1.-.75*smoothstep(.09+b,.0,abs(e.y+.03));
    c+=vec3(.25,.22,.2)*smoothstep(-.1,-.7,e.y);
  }else if(t==1){
    c=mix(vec3(1.3,.55,.2),vec3(.75,.2,.45),smoothstep(0.,.35,e.y));c=mix(c,vec3(.12,.1,.4),smoothstep(.25,.9,e.y));
    c=mix(c,vec3(.06,.03,.08)+vec3(.5,.2,.1)*smoothstep(-.6,0.,e.y)*.4,smoothstep(.02+b*.5,-.04-b*.5,e.y));
    c+=vec3(2.,1.4,.7)*smoothstep(.16+b,.02,length(e-vec2(.25,.07)));
  }else if(t==2){
    c=mix(vec3(.95,.97,1.),vec3(.25,.5,.95),smoothstep(0.,.8,e.y));
    c=mix(c,vec3(.22,.2,.17),smoothstep(.02+b*.5,-.05-b*.5,e.y));
    c+=vec3(3.,2.8,2.4)*smoothstep(.12+b,.02,length(e-vec2(-.3,.5)));
  }else if(t==3){
    c=vec3(.02,.02,.05);
    c+=vec3(.1,1.4,1.6)*smoothstep(.06+b,.0,abs(e.y-.3))*smoothstep(.9,.5,abs(e.x));
    c+=vec3(1.7,.1,1.2)*smoothstep(.06+b,.0,abs(e.y+.25))*smoothstep(.9,.5,abs(e.x));
    c+=vec3(1.2,1.1,.3)*smoothstep(.03+b,.0,abs(e.x-.6))*smoothstep(.8,.3,abs(e.y));
    c+=vec3(.3,.2,.9)*smoothstep(.04+b,.0,abs(e.x+.7));
  }else if(t==4){
    float a=atan(e.y,e.x)/TAU+length(e)*.6;c=(.55+.5*cos(TAU*(a+vec3(0.,.33,.67))))*(.35+1.1*smoothstep(0.,.8,length(e)));
  }else{
    c=texture(u_pal,vec2(clamp(e.y*.7+.5,0.,1.)*(255./256.)+.5/256.,u_palRow)).rgb;c=pow(c,vec3(2.2))*1.6+.03;
    c+=vec3(1.2)*smoothstep(.1+b,.0,abs(e.y-.35))*smoothstep(.8,.3,abs(e.x));
  }
  vec3 avg=t==3?vec3(.2,.15,.3):vec3(.38);
  return mix(c,avg,rough*rough*.85);
}
vec3 blendF(vec3 b,vec3 s,int m){
  if(m==0)return s;
  if(m==8)return b+s;
  vec3 bc=clamp(b,0.,1.),sc=clamp(s,0.,1.);
  if(m==1)return b*s;
  if(m==2)return b+s-bc*sc;
  if(m==3)return mix(2.*bc*sc,1.-2.*(1.-bc)*(1.-sc),step(.5,bc));
  if(m==4)return mix(bc-(1.-2.*sc)*bc*(1.-bc),bc+(2.*sc-1.)*(mix(((16.*bc-12.)*bc+4.)*bc,sqrt(bc),step(.25,bc))-bc),step(.5,sc));
  if(m==5)return mix(2.*bc*sc,1.-2.*(1.-bc)*(1.-sc),step(.5,sc));
  if(m==6)return min(bc/max(1.-sc,1e-3),vec3(1.5));
  if(m==7)return 1.-min((1.-bc)/max(sc,1e-3),vec3(1.));
  if(m==9)return max(b-s,0.);
  if(m==10)return abs(b-s);
  if(m==11)return bc+sc-2.*bc*sc;
  if(m==12)return max(b,s);
  if(m==13)return min(b,s);
  float lb=luma(bc),ls=luma(sc);
  if(m==14){float sb=max(bc.r,max(bc.g,bc.b))-min(bc.r,min(bc.g,bc.b));float ss=max(sc.r,max(sc.g,sc.b))-min(sc.r,min(sc.g,sc.b));vec3 c=sc-ls;c=ss>1e-4?c*sb/ss:vec3(0.);return clamp(c+lb,0.,1.);}
  if(m==15){float ss=max(sc.r,max(sc.g,sc.b))-min(sc.r,min(sc.g,sc.b));float sb=max(bc.r,max(bc.g,bc.b))-min(bc.r,min(bc.g,bc.b));vec3 c=bc-lb;c=sb>1e-4?c*ss/sb:vec3(0.);return clamp(c+lb,0.,1.);}
  if(m==16)return clamp(sc-ls+lb,0.,1.);
  return clamp(bc-lb+ls,0.,1.);
}
G genAt(vec2 pv){
  vec2 q=layerXf(pv);
  G g=gen(q);
  if(p_cut>.5){
    float s=max(p_cutSoft,gPx*3.)+gSoft*3.;
    float c=smoothstep(p_cutLevel-s,p_cutLevel+s,g.v);
    if(p_cutInv>.5)c=1.-c;
    float bw=max(p_bevelW,1e-3);
    float lift=p_cutInv>.5?1.-smoothstep(p_cutLevel-bw,p_cutLevel,g.v):smoothstep(p_cutLevel,p_cutLevel+bw,g.v);
    g.h=mix(g.h,lift,p_bevel);
    g.a*=c;
  }
  g.a*=maskAt(pv);
  return g;
}
float heightOf(G g,vec2 pv,int mt){
  float h=g.h*p_relief*.09;
  if(mt>0)h+=microTex(pv*p_microScale,mt)*p_microAmt*.0012*(200./max(p_microScale,1.));
  return h;
}
void loadParams(){
  for(int i=0;i<24;i++){vec4 v=u_p[i];P[i*4]=v.x;P[i*4+1]=v.y;P[i*4+2]=v.z;P[i*4+3]=v.w;}
  for(int k=0;k<8;k++){int i=u_ri[k/4][k%4];if(i>=0)P[i]+=dot(u_rw[k],gMod-.5);}
}
void main(){
  vec2 fc=gl_FragCoord.xy+u_tile;
  vec2 p0=(fc/u_res-.5)*vec2(u_res.x/u_res.y,1.);
  vec2 pv=viewXf(p0);
  gMod=vec4(.5);
  if(u_mUse.x>.5)gMod.x=modField(0,pv);
  if(u_mUse.y>.5)gMod.y=modField(1,pv);
  if(u_mUse.z>.5)gMod.z=modField(2,pv);
  if(u_mUse.w>.5)gMod.w=modField(3,pv);
  loadParams();
  gSd=u_sd;gZ=p_evolve;gSoft=0.;
  gPx=1./(u_res.y*u_view[0].x*max(p_scale,1e-3));
  int mt=int(p_micro+.5);if(p_microAmt<=0.)mt=0;
  const float e=.0014;
  G g=G(0.,0.,0.,1.);float hh[5];float sA=0.;float bV2=0.,bMx=0.;
  hh[0]=0.;hh[1]=0.;hh[2]=0.;hh[3]=0.;hh[4]=0.;
  vec2 so=p_shDist*vec2(cos(p_shAng),sin(p_shAng))/u_view[0].x;
  for(int k=0;k<u_ev.x;k++){
    int id=(u_ev.w>0&&k==u_ev.x-1)?5:k;
    vec2 off=id==1?vec2(e,0.):id==2?vec2(0.,e):id==3?vec2(-e,0.):id==4?vec2(0.,-e):id==5?-so:vec2(0.);
    gSoft=id==5?p_shBlur/max(p_scale,1e-3):0.;gEval=id;
    gMx=0.;G gi=genAt(pv+off);
    if(id==0){g=gi;bV2=gV2;bMx=gMx;}
    if(id==5)sA=gi.a;else hh[id]=heightOf(gi,pv+off,mt);
  }
  gSoft=0.;
  vec3 dst=texelFetch(u_dst,ivec2(gl_FragCoord.xy),0).rgb;
  vec3 alb=paletteAt(g.v);if(bMx>0.)alb=mix(alb,paletteAt(bV2),bMx);alb*=g.o;
  vec3 col=alb;
  if(u_ev.y>0){
    float h0=hh[0];
    vec2 sl=vec2(hh[1]-h0,hh[2]-h0)/e;float sm=length(sl);if(sm>3.)sl*=3./sm;
    vec3 N=normalize(vec3(-sl,1.));
    float occ=1.;
    if(u_ev.z>0){
      float lap=(hh[1]+hh[2]+hh[3]+hh[4]-4.*h0)/(e*e);
      occ=clamp(1.+p_cavity*clamp(lap*.012,-1.,.6),0.,2.);
    }
    vec3 V=vec3(0.,0.,1.);
    vec3 aL=pow(max(alb,0.),vec3(2.2));
    float rough=clamp(p_rough,.03,1.);
    float fr=pow(1.-clamp(N.z,0.,1.),5.);
    vec3 F0=mix(vec3(.08*p_spec),aL,p_metal);
    vec3 F=F0+(1.-F0)*fr;
    float amb=u_env.w;
    float wr=p_sss*.6;
    float ndl=dot(N,u_lk);
    float dk=max((ndl+wr)/(1.+wr),0.)/max(u_lk.z,.3);
    vec3 dif=u_ambC*amb+u_lkC*(1.-amb)*dk+u_lfC*max(dot(N,u_lf),0.);
    vec3 base=aL;
    if(p_trans>0.){
      vec2 ts=vec2(textureSize(u_dst,0));
      vec2 off=-N.xy*p_refract*u_res.y*2.5;
      vec3 bh;
      if(p_frost>0.){
        bh=vec3(0.);float ra=h21(fc)*TAU;
        for(int i=0;i<8;i++){float fi=float(i);float an=ra+fi*2.39996;float rr=sqrt((fi+.5)/8.)*p_frost*u_res.y;bh+=texture(u_dst,(gl_FragCoord.xy+off+rr*vec2(cos(an),sin(an)))/ts).rgb;}
        bh/=8.;
      }else bh=texture(u_dst,(gl_FragCoord.xy+off)/ts).rgb;
      vec3 tint=mix(vec3(1.),alb*1.15,.55);
      base=mix(base,pow(max(bh,0.),vec3(2.2))*pow(tint,vec3(2.2)),p_trans);
      dif=mix(dif,vec3(1.),p_trans*.85);
    }
    vec3 c=base*dif*(1.-p_metal)*occ;
    if(p_sss>0.)c+=aL*p_sss*.35*max(-ndl,0.)*u_lkC;
    float sh=clamp(2./(pow(rough,4.)+1e-3)-2.,1.,3000.);
    vec3 H=normalize(u_lk+V);
    float sp=pow(max(dot(N,H),0.),sh)*min((sh+2.)/8.,24.)*max(ndl,0.);
    vec3 Hf=normalize(u_lf+V);
    float spf=pow(max(dot(N,Hf),0.),sh)*min((sh+2.)/8.,24.)*max(dot(N,u_lf),0.);
    vec3 R=reflect(-V,N);
    vec3 env=envMap(R,rough)*u_env.z;
    vec3 spec=(sp*u_lkC+spf*u_lfC*2.)*F*(.25+p_spec)+env*F*p_envRef*mix(1.,occ,.5);
    if(p_irid>0.){
      float tf=(1.-N.z)*p_iridScale*5.+dot(N.xy,vec2(.7,.4))*p_iridScale+g.v*.5;
      vec3 ir=.5+.5*cos(TAU*(tf+vec3(0.,.33,.67)));
      spec=mix(spec,spec*ir*2.2+ir*env*.25,p_irid);
      c=mix(c,c*(.55+ir*.9),p_irid*.7);
    }
    c+=spec;
    if(p_coat>0.){
      float sc=pow(max(dot(N,H),0.),900.)*40.*max(ndl,0.);
      c+=p_coat*(.04+.96*fr)*(sc*u_lkC+envMap(R,.04)*u_env.z*.9);
    }
    if(p_sheen>0.)c+=aL*p_sheen*pow(1.-clamp(N.z,0.,1.),2.2)*2.2*(u_lkC*.6+.4);
    if(p_rim>0.)c+=u_lkC*p_rim*fr*1.5;
    col=mix(alb,pow(max(c,0.),vec3(1./2.2)),p_lit);
  }
  col+=alb*p_emit;
  float a=clamp(g.a*p_opacity,0.,1.);
  if(u_ev.w>0)dst*=1.-p_shOp*clamp(sA,0.,1.)*p_opacity;
  o=vec4(mix(dst,blendF(dst,col,u_blend),a),1.);
}
`;

/* ---------------- Generators: each defines G gen(vec2 p) ---------------- */
GLSL.GEN = {};

GLSL.GEN.gradient = `
G gen(vec2 p){
  int t=int(p_gType+.5);vec2 q=p;
  if(p_gNoise>0.){vec2 w=p*p_gNoiseScale+gSd.xy+vec2(0.,gZ*.2);q+=p_gNoise*.35*vec2(gnd(w).x,gnd(w+vec2(31.7,11.3)).x);}
  float v;
  if(t==0)v=q.y+.5;
  else if(t==1)v=length(q)*1.15;
  else if(t==2)v=atan(q.x,-q.y)/TAU+.5;
  else if(t==3)v=abs(q.x)+abs(q.y);
  else if(t==4)v=abs(q.y)*2.;
  else if(t==6){vec2 u=q*1.25;u.x=abs(u.x);u.y+=.5;float d=u.y+u.x>1.?length(u-vec2(.25,.75))-.35355:sqrt(min(dot(u-vec2(0.,1.),u-vec2(0.,1.)),dot(u-.5*max(u.x+u.y,0.),u-.5*max(u.x+u.y,0.))))*sign(u.x-u.y);v=.45+d*.9;}
  else{
    float ws=0.,vs=0.;int n=int(p_gPoints+.5);
    n=min(n,12);for(int i=0;i<n;i++){float fi=float(i);
      vec2 c=(h22(vec2(fi*7.13+1.7,gSd.x*.37+fi))-.5)*vec2(2.4,1.3);
      c+=.12*vec2(sin(gZ+fi*2.4),cos(gZ*1.3+fi*1.7));
      vec2 d=q-c;float w=pow(dot(d,d)+.004,-.5*p_gSharp);
      ws+=w;vs+=w*fract(fi*.6180339+gSd.z*.013);}
    v=clamp((vs/ws-.5)*1.5+.5,0.,1.);
  }
  if(p_gSteps>=2.){float s=floor(p_gSteps);float t=clamp(v,0.,1.)*s;float w=clamp(fwidth(t)*1.2,1e-4,.5);float i=floor(t);v=min(i+smoothstep(1.-w,1.,t-i)*step(i,s-1.5),s-1.)/(s-1.);}
  return G(v,clamp(v,0.,1.),1.,1.);
}`;

GLSL.GEN.noise = `
G gen(vec2 p){
  int kind=int(p_nBasis+.5);vec3 b=vec3(p*2.2,gZ*.35)+gSd;vec3 q=b;
  int it=int(p_nWarpIter+.5);
  it=p_nWarp>0.?min(it,3):0;for(int i=0;i<it;i++){float fi=float(i);
    vec2 w=vec2(fbm(q+vec3(1.7+fi*3.1,9.2,0.),max(p_nOct-2.,2.),p_nLac,p_nGain,0),fbm(q+vec3(8.3,2.8+fi*1.7,0.),max(p_nOct-2.,2.),p_nLac,p_nGain,0))-.5;
    q.xy=b.xy+p_nWarp*5.*w;}
  float v=fbm(q,p_nOct,p_nLac,p_nGain,kind);
  v=clamp((v-.5)*p_nContrast+.5,0.,1.);
  if(p_nTerrace>=2.){float n=floor(p_nTerrace);float t=v*n;float f=fract(t);float s=clamp(p_nTerSoft,.001,1.)*.5;v=(floor(t)+smoothstep(.5-s,.5+s,f))/n;}
  return G(v,v,1.,1.);
}`;

GLSL.GEN.flow = `
G gen(vec2 p){
  p*=1.6;vec2 q=p;float acc=0.;int n=int(p_fSteps+.5);float st=p_fLen/float(n);
  n=clamp(n,1,40);for(int i=0;i<n;i++){
    vec3 d=gnd(q*p_fScale+gSd.xy+vec2(0.,gZ*.2));
    vec2 c=mix(vec2(d.z,-d.y),d.yz,p_fCurl);
    q+=c*st;
    acc+=gnd(q*p_fStreak+gSd.yz).x;}
  float v=.5+acc/sqrt(float(n))*p_fContrast*.33;
  float big=.5+.5*gnd(q*p_fScale*.6+gSd.zx).x*1.3;
  v=clamp(mix(v,big,p_fBlend),0.,1.);
  return G(v,v,1.,1.);
}`;

GLSL.GEN.cells = `
G gen(vec2 p){
  int m=int(p_cMode+.5);vec2 x=p*5.+gSd.xy;
  if(m==3&&gEval>=1&&gEval<=4)return G(0.,fH0+dot(fGr,x-fQ0),1.,1.);
  VR r=voro(x,p_cJitter);
  float id=h21(r.id+gSd.yz);
  id=mix(id,clamp(.5+.6*gnd(r.c*p_cCohScale*.2+gSd.zy).x+(id-.5)*.25,0.,1.),p_cCoh);
  float aa=(gPx*1.5+gSoft)*5.;
  float edge=smoothstep(p_cEdge-aa,p_cEdge+aa,r.ed);
  float bev=smoothstep(0.,max(p_cBevel,1e-3),r.ed-p_cEdge);
  float v,h;
  if(m==0){v=id;h=bev;}
  else if(m==1){v=r.f1*1.25;h=1.-r.f1;edge=1.;}
  else if(m==2){v=1.-smoothstep(0.,p_cBevel+.002,r.ed);h=1.-v;edge=1.;}
  else if(m==3){vec2 dir=normalize(h22(r.id+gSd.zx)-.5+1e-4);float t=dot(x-r.c,dir);v=id+t*p_cVar;h=.5+t*1.4*p_cVar+id*.4;if(gEval==0){fQ0=x;fH0=h;fGr=dir*1.4*p_cVar;}}
  else{float d=clamp(1.-r.f1*r.f1*3.2,0.,1.);v=id+(1.-sqrt(d))*p_cVar*.5;h=sqrt(d);}
  float a=p_cCut>.5?edge:1.;
  float oc=mix(1.,1.-p_cSeam,1.-edge);
  return G(v,h,a,oc);
}`;

GLSL.GEN.waves = `
G gen(vec2 p){
  int m=int(p_wMode+.5);int n=int(p_wCount+.5);float s=0.,ws=0.;
  n=clamp(n,1,10);for(int i=0;i<n;i++){float fi=float(i);
    vec2 hh=h22(vec2(fi*5.37+2.1,gSd.x*.21+fi*1.3));
    float f=p_wFreq*(1.+(h11(fi*3.1+gSd.y)-.5)*p_wDetune);
    float w;
    bool radial=m==0||(m==2&&mod(fi,2.)<1.);
    if(radial){vec2 c=(hh-.5)*vec2(2.,1.2)*p_wSpread;float d=length(p-c);w=sin(d*f*TAU-gZ*2.-fi)*exp(-d*p_wDecay);}
    else{float a=hh.x*TAU;w=sin(dot(p,vec2(cos(a),sin(a)))*f*TAU+hh.y*TAU-gZ*2.);}
    s+=w;ws+=1.;}
  float v=s/sqrt(max(ws,1.))*.55;
  v=.5+.5*sign(v)*pow(min(abs(v)*1.2,1.),exp2(-p_wSharp));
  return G(clamp(v,0.,1.),v,1.,1.);
}`;

GLSL.GEN.ribbons = `
float rbN(float x,float i){vec3 a=gnd(vec2(x+gSd.x,i*3.17+gSd.y+gZ*.25));vec3 b=gnd(vec2(x*2.3+gSd.z,i*5.71+7.+gZ*.4));return a.x+b.x*p_rChaos*.5;}
G gen(vec2 p){
  int m=int(p_rMode+.5);int n=clamp(int(p_rCount+.5),1,32);float fn=float(n);
  float aa=gPx*1.5+gSoft;
  G g=G(0.,0.,0.,1.);
  if(m==0){
    for(int i=0;i<n;i++){float fi=float(i);
      float t=(fi+.5)/fn;
      float yc=mix(.5,-.5,t)*p_rSpread+p_rAmp*.25*rbN(p.x*p_rFreq,fi);
      float d=yc-p.y;
      float c=smoothstep(-aa,aa,d);
      float sh=exp(-max(d,0.)*(6./max(p_rThick,.02)));
      float vv=clamp(t+(sh-.5)*p_rShade*(1.2/fn+.15),0.,1.);
      g.o=mix(g.o*mix(1.,1.-p_rShadow*exp(-max(-d,0.)*(1./max(p_rThick*.25,.004))),step(.5,g.a)),1.,c);
      g.v=mix(g.v,vv,c);
      g.h=mix(g.h,t+smoothstep(0.,max(p_rThick*.3,.003),d)/fn,c);
      g.a=max(g.a,c);}
  }else if(m==1){
    for(int i=0;i<n;i++){float fi=float(i);
      float t=(fi+.5)/fn;
      float yc=(h11(fi*7.7+gSd.z)-.5)*p_rSpread+p_rAmp*.3*rbN(p.x*p_rFreq,fi);
      float ph=p.x*p_rTwist*3.+h11(fi*2.9+gSd.x)*TAU+gnd(vec2(p.x*p_rFreq*.7,fi*9.1+gSd.y)).x*2.;
      float cw=cos(ph);
      float w=p_rThick*.25*(.12+.88*abs(cw));
      float u=(p.y-yc)/max(w,1e-4);
      float c=smoothstep(1.+aa/max(w,1e-4),1.-aa/max(w,1e-4),abs(u));
      float sd=sign(cw);
      float vv=clamp(t+u*sd*p_rShade*.35+(sd<0.?.12*p_rShade:0.),0.,1.);
      g.o=mix(g.o,1.-p_rShadow*.5*(sd<0.?1.:0.)*(.5+.5*abs(u)),c);
      g.v=mix(g.v,vv,c);
      g.h=mix(g.h,.5+.5*u*sd*.8+sqrt(max(1.-u*u,0.))*.3,c);
      g.a=max(g.a,c);}
  }else{
    float y=p.y*fn+p_rAmp*2.2*rbN(p.x*p_rFreq,0.)+p_rAmp*1.1*gnd(vec2(p.x*p_rFreq*.6+gSd.y,p.y*1.7+gSd.x)).x;
    float f=sin(y*PI+sin(y*.7+p.x*p_rTwist*2.)*1.2);
    float v=.5+.5*sign(f)*pow(abs(f),.35+p_rThick*2.);
    float band=clamp(p.y*.9+.5+(y-p.y*fn)/fn*.5,0.,1.);
    g=G(clamp(mix(band,v,.25+.75*p_rShade),0.,1.),v,1.,1.-p_rShadow*.6*(1.-v)*(1.-v));
  }
  return g;
}`;

GLSL.GEN.lowpoly = `
vec2 lpV(vec2 i){return i+.5+(h22(i+gSd.xy)-.5)*p_lpJitter;}
float lpH(vec2 i){return h21(i+gSd.yz+3.7);}
bool lpIn(vec2 p,vec2 a,vec2 b,vec2 c,out vec3 bc){
  vec2 v0=b-a,v1=c-a,v2=p-a;float den=v0.x*v1.y-v1.x*v0.y;
  float u=(v2.x*v1.y-v1.x*v2.y)/den;float w=(v0.x*v2.y-v2.x*v0.y)/den;
  bc=vec3(1.-u-w,u,w);return u>=-1e-4&&w>=-1e-4&&u+w<=1.0001;
}
G lpTri(vec2 p,vec3 bc,vec2 A,vec2 B,vec2 C,vec2 ia,vec2 ib,vec2 ic){
  vec2 ce=(A+B+C)/3.;
  float v=.5+.5*gnd(ce*p_lpVar*.25+gSd.xy+vec2(0.,gZ*.2)).x*1.3+(h21(ce*13.7+gSd.z)-.5)*p_lpRand;
  float hA=lpH(ia),hB=lpH(ib),hC=lpH(ic);float h=dot(bc,vec3(hA,hB,hC));
  if(gEval==0){vec2 v0=B-A,v1=C-A;float den=v0.x*v1.y-v1.x*v0.y;fQ0=p;fH0=h;fGr=((hB-hA)*vec2(v1.y,-v1.x)+(hC-hA)*vec2(-v0.y,v0.x))/den;}
  float e=min(bc.x,min(bc.y,bc.z));
  float aa=gPx*18.;
  float oc=1.-p_lpEdge*(1.-smoothstep(p_lpEdgeW*.1,p_lpEdgeW*.1+aa+.004,e));
  return G(clamp(v,0.,1.),h,1.,oc);
}
G gen(vec2 p){
  p=p*6.;if(gEval>=1&&gEval<=4)return G(0.,fH0+dot(fGr,p-fQ0),1.,1.);
  vec2 ip=floor(p);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 c=ip+vec2(i,j);vec2 c10=c+vec2(1,0),c01=c+vec2(0,1),c11=c+vec2(1,1);
    vec2 a=lpV(c),b=lpV(c10),d=lpV(c01),e=lpV(c11);vec3 bc;
    if(h21(c+gSd.zx)>.5){
      if(lpIn(p,a,b,e,bc))return lpTri(p,bc,a,b,e,c,c10,c11);
      if(lpIn(p,a,e,d,bc))return lpTri(p,bc,a,e,d,c,c11,c01);
    }else{
      if(lpIn(p,a,b,d,bc))return lpTri(p,bc,a,b,d,c,c10,c01);
      if(lpIn(p,b,e,d,bc))return lpTri(p,bc,b,e,d,c10,c11,c01);
    }
  }
  return G(.5,.5,1.,1.);
}`;

GLSL.GEN.tiles = `
vec4 hexC(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 hC=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-hC.xy*s,p-(hC.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,hC.xy):vec4(h.zw,hC.zw+.5);}
G gen(vec2 p){
  int m=int(p_tPattern+.5);p=p*6.+floor(gSd.xy);
  if(m==7&&gEval>=1&&gEval<=4)return G(0.,fH0+dot(fGr,p-fQ0),1.,1.);
  vec2 id=vec2(0.),f=vec2(0.);float d=0.;float ex=0.;
  float r=p_tRound*.5;
  if(m==0||m==1||m==4){
    if(m==4)p=rot(.7853982)*p;
    if(m==1){p.y*=2.;float row=floor(p.y);p.x+=.5*mod(row,2.);}
    id=floor(p);f=fract(p)-.5;
    vec2 hs=vec2(.5);if(m==1){f.y*=.5;hs=vec2(.5,.25);}
    vec2 q=abs(f)-(hs-r*min(hs.x,hs.y)*2.);d=-(length(max(q,0.))+min(max(q.x,q.y),0.)-r*min(hs.x,hs.y)*2.);
  }else if(m==2||m==7){
    vec4 h=hexC(p);id=h.zw;f=h.xy;vec2 q=abs(f);d=.5-max(dot(q,vec2(.5,.8660254)),q.x);
    if(m==7){float an=atan(f.x,f.y);float fa=floor(mod(an+PI,TAU)/(TAU/3.));ex=fa;float a0=(fa+.5)*(TAU/3.)-PI;float da=abs(mod(an-a0+PI,TAU)-PI);d=min(d,length(f)*sin(max(TAU/6.-da,0.)));}
  }else if(m==3){
    vec2 q=vec2(p.x-p.y/1.7320508,p.y*2./1.7320508);vec2 i=floor(q),fq=fract(q);float up=step(1.,fq.x+fq.y);
    id=i*2.+vec2(up,0.);ex=up;
    d=(up<.5?min(fq.x,min(fq.y,1.-fq.x-fq.y)):min(1.-fq.x,min(1.-fq.y,fq.x+fq.y-1.)))*.866;f=fq-.5;
  }else if(m==5){
    id=floor(p);f=fract(p)-.5;if(h21(id+gSd.yz)>.5)f.x=-f.x;
    float d1=abs(length(f-vec2(.5))-.5),d2=abs(length(f+vec2(.5))-.5);
    d=.25-min(d1,d2);ex=d1<d2?0.:1.;
  }else{
    id=floor(p);f=fract(p)-.5;d=.5-length(f);
  }
  float hid=h21(id+gSd.yz);
  float gap=p_tGap*.5+h21(id+gSd.zx+9.1)*p_tSizeVar*.4;
  float aa=(gPx*1.5+gSoft)*6.;
  float a=smoothstep(gap-aa,gap+aa,d);
  if(h21(id+gSd.xz+4.4)<p_tDrop)a=0.;
  float nz=clamp(.5+.6*gnd(id*p_tCohScale*.08+gSd.zy+vec2(0.,gZ*.2)).x,0.,1.);
  float v=mix(hid,nz+(hid-.5)*.2,p_tCoh)+f.y*p_tGrad;
  float h=smoothstep(0.,max(p_tBevel,1e-3),d-gap);
  if(m==7){v+=(ex-1.)*p_tShade*.33;vec2 cd=vec2(cos(ex*2.094+.5),sin(ex*2.094+.5));h=.5+dot(f,cd)*1.2;if(gEval==0){fQ0=p;fH0=h;fGr=cd*1.2;}}
  if(m==5){v=mix(hid,nz,p_tCoh);}
  if(m==6)h=sqrt(clamp(1.-dot(f,f)*4./max((1.-gap*2.)*(1.-gap*2.),.01),0.,1.))*smoothstep(0.,.02,d-gap);
  float oc=mix(1.,1.-p_tSeam,1.-a);
  return G(clamp(v,0.,1.),h,p_tCut>.5?a:1.,oc);
}`;

GLSL.GEN.shapes = `
float shapeD(vec2 q,float r,int s){
  if(s==0)return length(q)-r;
  if(s==1)return abs(length(q)-r*(1.-p_sRing*.5))-r*p_sRing*.5;
  if(s==2)return sdBox(q,vec2(r*.82))-r*.04;
  if(s==3)return sdTri(q,r*.85);
  if(s==4)return sdHex(q,r*.87);
  if(s==5)return sdStar(q,r,.45);
  if(s==6)return min(sdBox(q,vec2(r,r*.28)),sdBox(q,vec2(r*.28,r)));
  if(s==7)return sdBox(q,vec2(r,r*.06*(1.+p_sRing*4.)))-r*.02;
  if(s==9){vec2 u=q/r;u.y+=.12;float d=smin(length((u-vec2(0.,-.18))/vec2(1.12,.92))-.40,min(length(u-vec2(-.26,-.40)),length(u-vec2(.26,-.40)))-.21,.16);
    u.x=abs(u.x);d=min(d,length(rot(-.18)*(u-vec2(.235,.62))/vec2(.82,1.15))*.92-.215);d=min(d,length(rot(-.5)*(u-vec2(.62,.22))/vec2(.80,1.12))*.92-.19);return d*r;}
  if(s==10){vec2 u=q/(r*1.05);u.x=abs(u.x);u.y+=.55;u*=.86;float d=u.y+u.x>1.?length(u-vec2(.25,.75))-.35355:sqrt(min(dot(u-vec2(0.,1.),u-vec2(0.,1.)),dot(u-.5*max(u.x+u.y,0.),u-.5*max(u.x+u.y,0.))))*sign(u.x-u.y);return d*r*1.2;}
  if(s==11)return max(length(q)-r*.92,r*.80-length(q-vec2(.46,.20)*r));
  if(s==12){vec2 u=q/r;float d=smin(length(u-vec2(-.12,.16))-.44,length(u-vec2(.40,.02))-.33,.10);d=smin(d,length(u-vec2(-.58,-.06))-.28,.10);d=smin(d,sdBox(u-vec2(-.02,-.21),vec2(.62,.02))-.13,.06);return d*r;}
  return (abs(q.x)+abs(q.y))*.7071-r*.7;
}
G gen(vec2 p){
  int s=int(p_sShape+.5);int nl=int(p_sLayers+.5);
  G g=G(.5,0.,0.,1.);
  nl=clamp(nl,1,5);for(int L=0;L<nl;L++){float fl=float(nl-1-L);
    float sc=4.*pow(1.45,fl);vec2 x=p*sc+gSd.xy+fl*17.3+vec2(0.,gZ*.1*(fl+1.));vec2 ip=floor(x);
    float aa=(gPx*1.5+gSoft)*sc;
    float soft=p_sSoft*.5*(1.+fl*p_sDepth);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=ip+vec2(i,j);vec2 hh=h22(c+gSd.yz+fl*3.1);
      float pr=h21(c+gSd.zx+fl*5.7);if(pr>p_sFill)continue;
      vec2 ctr=c+.5+(hh-.5)*p_sJitter;
      float hr=h21(c*1.31+gSd.xz+7.7);
      float r=p_sSize*.5*(1.-p_sSizeVar*hr)/(1.+fl*.0);
      vec2 q=rot(p_sRot+(h21(c+3.3+gSd.xy)-.5)*TAU*p_sRotVar)*(x-ctr);
      float d=shapeD(q,r,s);
      float a=1.-smoothstep(-soft*r-aa,soft*r+aa,d);
      a*=mix(1.,.35+.65*h21(c+gSd.yx+1.9),p_sAlphaVar)*(1.-fl*p_sDepth*.18);
      float vv=fract(pr/max(p_sFill,1e-3)*.999+fl*.21);
      vv=mix(vv,clamp(.5+.6*gnd(ctr/sc*2.+gSd.zy).x,0.,1.),p_sCoh);
      g.v=mix(g.v,vv+clamp(-d/max(r,1e-3),0.,1.)*p_sGrad*.3,a);
      g.h=mix(g.h,sqrt(clamp(-d/max(r,1e-3),0.,1.)),a);
      g.a=g.a+a*(1.-g.a);
    }
  }
  g.v=clamp(g.v,0.,1.);
  return g;
}`;

GLSL.GEN.fractal = `
G gen(vec2 p){
  int t=int(p_frType+.5);int n=int(p_frIter+.5);
  vec2 z,c;vec2 pp=p*2.6;
  if(t==0){z=pp;c=vec2(p_frCx,p_frCy)+.02*vec2(sin(gZ),cos(gZ*1.3));}
  else{z=vec2(0.);c=pp+vec2(p_frCx,p_frCy);}
  float it=0.;float trap=1e9;float pw=p_frPower;float B=64.;
  n=clamp(n,1,300);for(int i=0;i<n;i++){
    if(t==2)z=abs(z);
    float r=length(z);
    if(abs(pw-2.)<.01)z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+c;
    else{float a=atan(z.y,z.x)*pw;z=pow(max(r,1e-6),pw)*vec2(cos(a),sin(a))+c;}
    trap=min(trap,mix(length(z-vec2(p_frTrap,0.)),abs(z.y+z.x*p_frTrap),.5));
    if(dot(z,z)>B*B)break;
    it+=1.;}
  float v;float inside=dot(z,z)<=B*B?1.:0.;
  float sm=it-log2(max(log2(max(dot(z,z),1.0001))*.5,1e-4)/log2(B))/log2(max(pw,1.01));
  int cm=int(p_frColor+.5);
  if(cm==0)v=inside>.5?0.:sqrt(clamp(sm/float(n),0.,1.));
  else if(cm==1)v=clamp(1.-sqrt(trap)*.9,0.,1.);
  else v=inside>.5?clamp(1.-sqrt(trap),0.,1.):fract(sm*.05);
  return G(v,v,1.,1.);
}`;

GLSL.GEN.contour = `
float ctF(vec2 p){
  vec3 q=vec3(p*1.8,gZ*.3)+gSd;
  if(p_ctWarp>0.){vec2 w=vec2(gnd(q.xy*.8+3.1).x,gnd(q.xy*.8+11.7).x);q.xy+=w*p_ctWarp*1.5;}
  return fbm(q,p_ctOct,2.,.5,0);
}
G gen(vec2 p){
  float e=.004;float f=ctF(p);
  vec2 gr=vec2(ctF(p+vec2(e,0.))-f,ctF(p+vec2(0.,e))-f)/e;
  f=clamp((f-.5)*1.7+.5,0.,.9999);gr*=1.7;
  float n=floor(p_ctLines+.5);float t=f*n;float band=floor(t);float fr=fract(t);
  float dist=min(fr,1.-fr)/max(length(gr)*n,1e-3);
  float major=mod(band+step(.5,fr),max(floor(p_ctMajor+.5),1.))<.5?1.8:1.;
  float w=p_ctWidth*.004*major;float aa=gPx*1.2+gSoft;
  float line=1.-smoothstep(w-aa,w+aa,dist);
  float bk=clamp((gPx*1.5+gSoft)*length(gr)*n,1e-4,.5);
  float fillV=(band+smoothstep(1.-bk,1.,fr))/max(n-1.,1.);
  float edgeUp=smoothstep(0.,.25,fr);
  float a=mix(line,1.,p_ctFill);
  float v=mix(f,fillV,p_ctFill);
  float h=mix(line,fillV+edgeUp/n,p_ctFill);
  float oc=1.-p_ctFill*p_ctInk*line-p_ctFill*p_ctShade*(1.-smoothstep(0.,.5,fr))*.5;
  return G(v,h,a,oc);
}`;

GLSL.GEN.rays = `
G gen(vec2 p){
  float r=length(p);float an=atan(p.y,p.x)+p_ryTwist*log(max(r,1e-3))+gZ*.1;
  float n=floor(p_ryCount+.5);float t=an/TAU*n;
  float id=mod(floor(t),n);float fr=fract(t);
  float hid=h21(vec2(id,gSd.x));
  float wv=mix(.5,hid,p_ryJitter);
  float aa=gPx*n/max(r*TAU,1e-3)*1.5;
  float v;
  int m=int(p_ryMode+.5);
  if(m==0){float s=aa+p_rySoft*.25;float on=smoothstep(.5-wv*.5-s,.5-wv*.5+s,fr)*(1.-smoothstep(.5+wv*.5-s,.5+wv*.5+s,fr));v=on*mix(1.,.35+.65*hid,p_ryVar);}
  else{v=pow(.5+.5*cos((fr-.5)*TAU),exp2(p_rySoft*4.-1.))*mix(1.,hid,p_ryVar);}
  float rg=p_ryRings>0.?.5+.5*sin(r*p_ryRings*TAU-gZ):1.;
  v*=mix(1.,rg,min(p_ryRings,1.));
  float fall=exp(-r*p_ryFall*3.)*smoothstep(p_ryInner-gPx*2.,p_ryInner+gPx*2.+.001,r);
  float a=p_ryCut>.5?clamp(v*fall,0.,1.):1.;
  return G(clamp(p_ryCut>.5?mix(hid,v,.5):v*fall,0.,1.),v*fall,a,1.);
}`;

GLSL.GEN.blobs = `
G gen(vec2 p){
  int n=int(p_bCount+.5);float d=1e9;float ws=0.,vs=0.;
  n=clamp(n,1,24);for(int i=0;i<n;i++){float fi=float(i);
    vec2 hh=h22(vec2(fi*3.71+.7,gSd.x*.31+fi*.9));
    vec2 c=(hh-.5)*vec2(1.9,1.1)*p_bSpread;
    c+=.12*vec2(sin(gZ*.9+fi*2.1),cos(gZ*.7+fi*1.3));
    float r=p_bSize*.3*(1.-p_bSizeVar*h11(fi*1.93+gSd.y));
    float di=length(p-c)-r;
    d=smin(d,di,p_bSmooth*.4);
    float w=exp(-max(di,-r)*6.);ws+=w;vs+=w*fract(fi*.6180339+gSd.z*.017);}
  float aa=gPx*1.5+gSoft;
  float a=1.-smoothstep(-aa-p_bEdge*.1,aa+p_bEdge*.1,d);
  float inside=clamp(-d/max(p_bSize*.3,1e-3),0.,1.);
  float v=mix(vs/max(ws,1e-5),inside,p_bInner);
  float h=sqrt(clamp(inside*1.2,0.,1.));
  return G(clamp(v,0.,1.),h,a,1.);
}`;

GLSL.GEN.stars = `
G gen(vec2 p){
  int nl=int(p_stLayers+.5);float s=0.;float vv=0.,vw=0.;
  nl=clamp(nl,1,4);for(int L=0;L<nl;L++){float fl=float(L);
    float sc=7.*pow(1.9,fl);vec2 x=p*sc+gSd.xy+fl*31.7;vec2 ip=floor(x);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=ip+vec2(i,j);float pr=h21(c+gSd.yz+fl);if(pr>p_stDensity)continue;
      vec2 ctr=c+.5+(h22(c+gSd.zx+fl*2.)-.5)*.9;
      float hb=h21(c*1.7+gSd.xz+2.2);
      float br=mix(1.,hb*hb,p_stVar)*(.6+.4*sin(gZ*3.+hb*40.)*p_stTwinkle+.4*(1.-p_stTwinkle));
      float r=p_stSize*.06*(.35+.65*hb);
      vec2 q=x-ctr;float d2=dot(q,q);
      float core=exp(-d2/(r*r));
      float glow=p_stGlow*r*r/(d2+r*r*.6)*.35;
      float fl2=p_stFlare*(exp(-abs(q.x)/(r*9.))*exp(-abs(q.y)/(r*.35))+exp(-abs(q.y)/(r*9.))*exp(-abs(q.x)/(r*.35)))*.7;
      float b=(core+glow+fl2)*br/(1.+fl*.35);
      s+=b;vv+=b*h21(c+gSd.xy*1.3+5.);vw+=b;
    }
  }
  float a=clamp(s,0.,1.);
  return G(vw>1e-5?vv/vw:.5,a,a,1.);
}`;

GLSL.GEN.stripes = `
G gen(vec2 p){
  int m=int(p_lnMode+.5);vec2 x=p*8.;
  if(p_lnWave>0.)x.y+=p_lnWave*sin(x.x*p_lnWaveFreq*.4+gZ)+p_lnWave*.5*gnd(vec2(x.x*p_lnWaveFreq*.11,gSd.x)).x;
  float aa=(gPx*1.5+gSoft)*8.+p_lnSoft*.25;float duty=clamp(p_lnDuty,0.,1.);
  float a,v,h;
  if(m==0){float id=floor(x.y);float f=fract(x.y);float d=abs(f-.5)*2.;a=1.-smoothstep(duty-aa*2.,duty+aa*2.,d);v=h21(vec2(id,gSd.y));h=sqrt(max(1.-d*d/max(duty*duty,1e-3),0.));}
  else if(m==1){vec2 f=abs(fract(x)-.5)*2.;float d=min(1.-f.x,1.-f.y);float w=duty;a=1.-smoothstep(w-aa*2.,w+aa*2.,d);v=h21(floor(x)+gSd.yz);h=a;}
  else if(m==2){vec2 id=floor(x);vec2 f=fract(x)-.5;float r=duty*.5;float d=length(f);a=1.-smoothstep(r-aa,r+aa,d);v=h21(id+gSd.yz);h=sqrt(max(1.-d*d/max(r*r,1e-4),0.));}
  else if(m==3){vec2 id=floor(x);vec2 f=abs(fract(x)-.5);float e=.5-max(f.x,f.y);a=mod(id.x+id.y,2.)>.5?smoothstep(0.,aa*2.+1e-4,e):0.;v=h21(id+gSd.yz);h=a;}
  else if(m==4){float r=length(x);float id=floor(r);float f=fract(r);float d=abs(f-.5)*2.;a=1.-smoothstep(duty-aa*2.,duty+aa*2.,d);v=h21(vec2(id,gSd.z));h=sqrt(max(1.-d*d/max(duty*duty,1e-3),0.));}
  else{float y=x.y+abs(fract(x.x*.5)-.5)*2.*(.5+p_lnWave);float id=floor(y);float f=fract(y);float d=abs(f-.5)*2.;a=1.-smoothstep(duty-aa*2.,duty+aa*2.,d);v=h21(vec2(id,gSd.y));h=a;}
  v=mix(.5,v,p_lnVar);
  v=mix(v,clamp(.5+p.y,0.,1.),p_lnGrad);
  return G(clamp(v,0.,1.),h,p_lnCut>.5?a:1.,mix(1.,a*.75+.25,p_lnCut>.5?0.:p_lnSeam));
}`;

GLSL.GEN.strings = `
G gen(vec2 p){
  int n=clamp(int(p_sgCount+.5),1,64);float fn=float(n);G g=G(0.,0.,0.,1.);
  float aa=gPx*1.2+gSoft;float w=p_sgWidth*.004;
  float env=mix(1.,exp(-p.x*p.x*p_sgFocus*6.),min(p_sgFocus,1.));
  for(int i=0;i<n;i++){float fi=float(i);float t=(fi+.5)/fn;
    float base=mix(.5,-.5,t)*p_sgSpread;
    float nz=gnd(vec2(p.x*p_sgFreq+gSd.x,fi*p_sgCoh+gSd.y+gZ*.3)).x+.4*gnd(vec2(p.x*p_sgFreq*2.7+gSd.z,fi*p_sgCoh*1.7+3.)).x*p_sgDetail;
    float y=base+p_sgAmp*.25*env*(p_sgRidge>.5?abs(nz):nz);
    float d=p.y-y;
    float fill=p_sgOcc*smoothstep(aa,-aa,d);
    float line=1.-smoothstep(w-aa,w+aa,abs(d));
    float glow=p_sgGlow*exp(-d*d/(w*w*60.+1e-6))*.5;
    float la=clamp(line+glow,0.,1.);
    g.a=g.a*(1.-fill);g.h=g.h*(1.-fill);
    g.v=mix(g.v,t,max(la,fill));
    g.h=max(g.h,la);
    g.a=g.a+la*(1.-g.a);
  }
  return g;
}`;

/* ---------------- Post-processing ---------------- */
GLSL.POST = `#version 300 es
precision highp float;precision highp int;
out vec4 o;
uniform sampler2D u_src;uniform sampler2D u_bloom;uniform sampler2D u_diff;uniform sampler2D u_pal;
uniform vec2 u_full;uniform vec2 u_tile;uniform float u_pad;uniform vec2 u_dstOff;uniform float u_flip;uniform float u_th;
uniform vec4 u_f[12];uniform vec3 u_c[4];uniform float u_seed;
const float TAU=6.2831853;
float h21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float ca=cos(a),sa=sin(a);return c*ca+cross(k,c)*sa+k*dot(k,c)*(1.-ca);}
vec3 src(vec2 lp){return texture(u_src,(lp+u_pad)/vec2(textureSize(u_src,0))).rgb;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 filmic(vec3 x){x=max(vec3(0.),x-.004);return pow((x*(6.2*x+.5))/(x*(6.2*x+1.7)+.06),vec3(2.2));}
void main(){
  vec2 lp=gl_FragCoord.xy-u_dstOff;
  if(u_flip>.5)lp.y=u_th-lp.y;
  vec2 fc=lp+u_tile;vec2 uv=fc/u_full;vec2 p=(uv-.5)*vec2(u_full.x/u_full.y,1.);
  float H=u_full.y;
  /* u_f[0]=(exposure,contrast,saturation,vibrance) [1]=(temp,tint,hue,gamma) [2]=(fade,tonemap,bloomInt,diffAmt)
     [3]=(ca,caMode,sharpen,vigAmt) [4]=(vigMid,vigRound,vigFeather,grainAmt) [5]=(grainSize,grainColor,grainResp,halftone)
     [6]=(htSize,htAngle,posterize,scan) [7]=(scanDensity,dither,gmapAmt,gmapRow) [8]=(splitShadowAmt,splitHiAmt,splitBal,pivot)
     [9]=(htMode,bloomTintAmt,border,borderRound)  u_c[0]=vigColor [1]=splitShadow [2]=splitHi [3]=bloomTint */
  vec3 c;
  float ca=u_f[3].x;
  if(ca>0.){vec2 d=(u_f[3].y>.5?vec2(1.,0.):p*2.)*ca*.012*H;c=vec3(src(lp+d).r,src(lp).g,src(lp-d).b);}
  else c=src(lp);
  if(u_f[3].z>0.){vec3 n=src(lp+vec2(1,0))+src(lp-vec2(1,0))+src(lp+vec2(0,1))+src(lp-vec2(0,1));c=max(c+(c*4.-n)*u_f[3].z*.6,0.);}
  if(u_f[2].z>0.){vec3 b=texture(u_bloom,uv).rgb;c+=b*u_f[2].z*mix(vec3(1.),u_c[3]*1.6,u_f[9].y);}
  if(u_f[2].w>0.){vec3 d=clamp(texture(u_diff,uv).rgb,0.,1.);vec3 cc=clamp(c,0.,1.);c=mix(c,1.-(1.-cc)*(1.-d),u_f[2].w);}
  c*=exp2(u_f[0].x);
  int tm=int(u_f[2].y+.5);
  if(tm>0){vec3 l=pow(max(c,0.),vec3(2.2));if(tm==1)l=aces(l*1.1);else if(tm==2)l=filmic(l*1.6);else l=l/(1.+l)*1.35;c=pow(l,vec3(1./2.2));}
  c*=vec3(1.+u_f[1].x*.18,1.+u_f[1].y*.1,1.-u_f[1].x*.18)*vec3(1.-u_f[1].y*.06,1.,1.-u_f[1].y*.06);
  float pv=u_f[8].w;
  c=(c-pv)*u_f[0].y+pv;
  float l=luma(c);
  float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
  c=mix(vec3(l),c,u_f[0].z*(1.+u_f[0].w*(1.-clamp(sat,0.,1.))));
  if(u_f[1].z!=0.)c=hueRot(c,u_f[1].z);
  c=max(c,0.);
  c=pow(c,vec3(1./max(u_f[1].w,.05)));
  c=c*(1.-u_f[2].x*.22)+u_f[2].x*.09;
  l=clamp(luma(c),0.,1.);
  if(u_f[8].x>0.||u_f[8].y>0.){float bal=u_f[8].z*.5+.5;float sw=1.-smoothstep(0.,bal+.001,l);float hw=smoothstep(bal-.001,1.,l);c=mix(c,c*(.6+u_c[1]*.9)+u_c[1]*.06,sw*u_f[8].x);c=mix(c,1.-(1.-c)*(1.-u_c[2]*.5),hw*u_f[8].y);}
  if(u_f[7].z>0.){vec3 g=texture(u_pal,vec2(clamp(l,0.,1.)*(255./256.)+.5/256.,u_f[7].w)).rgb;c=mix(c,g,u_f[7].z);}
  if(u_f[6].z>=2.){float n=floor(u_f[6].z);c=floor(clamp(c,0.,1.)*(n-1.)+.5)/(n-1.);}
  if(u_f[5].w>0.){
    float cs=max(u_f[6].x*H/1080.,2.);float an=u_f[6].y;vec2 q=mat2(cos(an),-sin(an),sin(an),cos(an))*fc/cs;
    float lv=clamp(luma(c),0.,1.);float pat;
    if(u_f[9].x<.5){vec2 f=fract(q)-.5;pat=smoothstep(-.08,.08,sqrt(1.-lv)*.72-length(f));}
    else{float f=abs(fract(q.y)-.5)*2.;pat=smoothstep(-.1,.1,(1.-lv)-f);}
    c=mix(c,mix(min(c*1.25+.08,vec3(1.)),c*.28,pat),u_f[5].w);
  }
  if(u_f[6].w>0.){float s=.5+.5*sin(fc.y/H*u_f[7].x*TAU);c*=1.-u_f[6].w*s*.6;}
  if(u_f[3].w!=0.){
    vec2 q=p/vec2(mix(u_full.x/u_full.y,1.,u_f[4].y),1.)*2.;float d=length(q);
    float v=smoothstep(u_f[4].x-u_f[4].z*.5,u_f[4].x+u_f[4].z*.5+.001,d);
    c=u_f[3].w>0.?mix(c,c*u_c[0],v*u_f[3].w):mix(c,c+(1.-c)*.6,v*-u_f[3].w);
  }
  if(u_f[9].z>0.){
    vec2 hs=u_full*.5;vec2 q=abs(fc-hs)-(hs-u_f[9].z*H-u_f[9].w*H);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-u_f[9].w*H;
    c=mix(c,u_c[0],smoothstep(-.75,.75,d));
  }
  if(u_f[4].w>0.){
    float cs=max(u_f[5].x*H/1080.,1.);vec2 gc=floor(fc/cs);
    vec3 n=vec3(h21(gc+u_seed)+h21(gc+u_seed+17.3)-1.,h21(gc+u_seed+3.1)+h21(gc+u_seed+41.7)-1.,h21(gc+u_seed+7.7)+h21(gc+u_seed+29.1)-1.);
    n=mix(vec3(n.x),n,u_f[5].y);
    float lr=clamp(luma(c),0.,1.);float resp=mix(1.,1.-abs(lr*2.-1.)*.85,u_f[5].z);
    c+=n*u_f[4].w*.22*resp;
  }
  if(u_f[7].y>.5){float d=(h21(fc+.37)+h21(fc+91.7)-1.)/255.;c+=d;}
  o=vec4(clamp(c,0.,1.),1.);
}`;

GLSL.COPY = `#version 300 es
precision highp float;precision highp int;out vec4 o;uniform sampler2D u_src;uniform vec2 u_off;uniform int u_ss;uniform vec3 u_th;uniform ivec2 u_base;uniform float u_fh;
void main(){
  ivec2 lp=ivec2(gl_FragCoord.xy-u_off);if(u_fh>0.)lp.y=int(u_fh)-1-lp.y;
  ivec2 b=lp*u_ss+u_base;vec3 s=vec3(0.);
  if(u_ss<=1)s=texelFetch(u_src,b,0).rgb;
  else{
    /* supersample resolve: a tent filter reaching one output pixel to each side */
    ivec2 mx=textureSize(u_src,0)-1;int h=(u_ss+1)/2;float fs=float(u_ss),ws=0.;
    for(int j=-h;j<u_ss+h;j++){float wy=max(0.,1.-abs((float(j)+.5)/fs-.5));
      for(int i=-h;i<u_ss+h;i++){float w=wy*max(0.,1.-abs((float(i)+.5)/fs-.5));if(w<=0.)continue;
        s+=texelFetch(u_src,clamp(b+ivec2(i,j),ivec2(0),mx),0).rgb*w;ws+=w;}}
    s/=max(ws,1e-6);
  }
  if(u_th.x>=0.){vec3 c=min(s,vec3(16.));float br=max(c.r,max(c.g,c.b));float k=u_th.y;float soft=clamp(br-u_th.x+k,0.,2.*k);soft=soft*soft/(4.*k+1e-4);s=c*max(soft,br-u_th.x)/max(br,1e-4);}
  o=vec4(s,1.);
}`;
GLSL.DOWN = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D u_src;uniform vec2 u_px;
void main(){vec2 uv=gl_FragCoord.xy*u_px;vec2 h=u_px*.5;
  vec3 s=texture(u_src,uv).rgb*4.;s+=texture(u_src,uv+vec2(-h.x,-h.y)*2.).rgb;s+=texture(u_src,uv+vec2(h.x,-h.y)*2.).rgb;s+=texture(u_src,uv+vec2(-h.x,h.y)*2.).rgb;s+=texture(u_src,uv+vec2(h.x,h.y)*2.).rgb;o=vec4(s/8.,1.);}`;
GLSL.UP = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D u_src;uniform sampler2D u_add;uniform vec2 u_px;uniform float u_w;
void main(){vec2 uv=gl_FragCoord.xy*u_px;vec2 h=u_px*.5;
  vec3 s=texture(u_src,uv+vec2(-h.x*2.,0.)).rgb+texture(u_src,uv+vec2(h.x*2.,0.)).rgb+texture(u_src,uv+vec2(0.,-h.y*2.)).rgb+texture(u_src,uv+vec2(0.,h.y*2.)).rgb;
  s+=(texture(u_src,uv+vec2(-h.x,h.y)).rgb+texture(u_src,uv+vec2(h.x,h.y)).rgb+texture(u_src,uv+vec2(-h.x,-h.y)).rgb+texture(u_src,uv+vec2(h.x,-h.y)).rgb)*2.;
  o=vec4((texture(u_add,uv).rgb+s/12.*u_w)/(1.+u_w),1.);}`;
GLSL.MODVIEW = `
void main(){
  vec2 fc=gl_FragCoord.xy+u_tile;vec2 p0=(fc/u_res-.5)*vec2(u_res.x/u_res.y,1.);
  float v=modField(int(u_mUse.x+.5),viewXf(p0));
  o=vec4(vec3(v),1.);
}`;
