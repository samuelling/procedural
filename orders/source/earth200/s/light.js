// How a frame is made: shadows from three distances, surfaces into two sheets, then one pass that lights them all through
// the mist, water on top, a blend with the frames before, and a lens at the end.
import { cv, g, G, U, prog, use, tex, fbo, to, quad, mips, phone } from './gl.js'; import { SKY } from './sky.js'; import { add, nrm, cross, dot, mul, tan, floor, max, min, sin, cos } from './math.js';
export const SM = [2048, 1280, 768][phone]; export const CAS = [11, 42, 190];
let W, H, W2, H2, Mo; export const T = { t: [], f: [] };
// w, h: how many points are drawn; w2, h2: how many are shown. (When fewer or more are drawn, what has been seen so far stays)
const gone = (i, j) => { T.t.slice(i, i + j).map((t) => g.deleteTexture(t.x)); };
export const size = (w, h, w2 = w, h2 = h) => {
  if (w !== W || h !== H) { W = w; H = h; gone(0, 5); Mo && g.deleteTexture(Mo.x); T.f.slice(0, 3).map((f) => g.deleteFramebuffer(f.f)); const [a, n, d, l, m] = [32856, 32856, 33190, 34842, 34842].map((f, i) => tex(w, h, f, 0, 1, 1, i < 3)); [a, n, d, l, m].map((t, i) => T.t[i] = t); [fbo([a, n, Mo = U.$mo = tex(w, h, 32857, 0, 1, 1, 1)], d), fbo([l]), fbo([m], d)].map((f, i) => T.f[i] = f); Object.assign(U, { $a: a, $n: n, $d: d, $l: m, $px: [1 / w, 1 / h] }); }
  if (w2 !== W2 || h2 !== H2) { W2 = w2; H2 = h2; gone(5, 3); T.f.slice(3).map((f) => g.deleteFramebuffer(f.f)); const s = [0, 1].map(() => tex(w2, h2, 34842, 0, 1, 1)), b = tex(512, 256, 34842, 0, 10, 1); [...s, b].map((t, i) => { T.t[5 + i] = t; T.f[3 + i] = fbo([t]); }); Object.assign(U, { $h: s[0], $b: b, $qx: [1 / w2, 1 / h2] }); fresh = 4; }
  U.$px = [1 / w, 1 / h];
};
// a third sheet beside the two of the surfaces: how far the leaves near by have moved since the last frame. Only they write on it
export const moving = (on) => g.drawBuffers(on ? [36064, 36065, 36066] : [36064, 36065, 0]);
let fresh = 0; export const renew = () => fresh = 4; U.$jt = [0, 0];
U.$sh = tex(SM, SM, 33190, 3, 1, 1); g.texParameteri(35866, 34892, 34894); g.texParameteri(35866, 34893, 515);
export const FS = [0, 1, 2].map((i) => fbo([], U.$sh, i));
U.$sk = tex(128, 64, 34842, 0, 8); g.texParameteri(3553, 10243, 33071); const FK = fbo([U.$sk]);
const pSky = prog(0, SKY + G`uniform float $dsr;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/vec2(128,64);float a=(u.x-.5)*6.28318,b=u.y*PI;vec3 d=vec3(sin(a)*sin(b),cos(b),-cos(a)*sin(b));o=vec4(d.y<0.?mix(atm(vec3(d.x,0,d.z))*.5,mix(vec3(.05,.045,.03),vec3(.19,.145,.09),$dsr)*($sc*max($sun.y,0.)+atm(vec3(0,1,0))*2.),smoothstep(0.,-.35,d.y)):sky(d,0.),1);}`);
export const skymap = () => { to(FK); quad(pSky); mips(U.$sk); };
// what the lighting and the water share: where a pixel is, whether the sun reaches a place
export const VIEW = G`
uniform vec3 $R,$P,$F;uniform vec2 $px;uniform vec4 $fog;uniform mat4 $sm[3];uniform sampler2DArrayShadow $sh;uniform sampler2D $sk;uniform float $near;uniform vec3 $li;
vec3 ray(vec2 u){u=u*2.-1.;return $F+$R*u.x+$P*u.y;}
float lin(float d){return $near/max(1.-d,1e-7);}
${TIER > 3 ? G`float ig_=-1.;` : ''}float pcf(vec3 q,int i,float r,float b){                          // how much of the light gets past, six looks in a ring
  q=q*.5+.5;float s=0.,a=${TIER > 3 ? G`(ig_<0.?ign(3.):ig_)` : G`ign(3.)`}*6.283;for(int k=0;k<6;k++){float t=a+float(k)*2.4;s+=texture($sh,vec4(q.xy+vec2(cos(t),sin(t))*sqrt((float(k)+.5)/6.)*r,i,q.z-b));}return s/6.;}
${TIER > 2 ? G`uniform highp sampler2D $sh0;uniform vec4 $sw;                 // hidden below this height | where that map lies, its cell
float hill(vec3 p){float y_=p.y+$cam.y;${TIER > 3 ? G`float L=dot(p.xz,p.xz),r=sqrt(L+($re+y_)*($re+y_));y_=(L+y_*(2.*$re+y_))/(r+$re);p.xz*=$re/r*(1.+L/(r*r)/6.);` : ''}                // (the map is flat and the world round)
  vec2 q=(p.xz+$cam.xz-$sw.xy)/$sw.z-.5,m=vec2(textureSize($sh0,0)-1);if(any(lessThan(q,vec2(0)))||any(greaterThanEqual(q,m)))return 1.;vec2 i=floor(q),f=q-i;ivec2 k=ivec2(i);
  float s=mix(mix(texelFetch($sh0,k,0).x,texelFetch($sh0,k+ivec2(1,0),0).x,f.x),mix(texelFetch($sh0,k+ivec2(0,1),0).x,texelFetch($sh0,k+1,0).x,f.x),f.y);return smoothstep(-7.${TIER > 3 ? G`-.009*length(p.xz)` : ''},1.,y_-s);}` : ''}
${TIER > 3 ? G`float sh1(vec3 p){float w=hill(p);if(w<=0.)return 0.;for(int i=0;i<3;i++){vec3 q=($sm[i]*vec4(p,1)).xyz;float m=max(abs(q.x),abs(q.y));if(m<.96&&q.z<1.){q=q*.5+.5;float s=texture($sh,vec4(q.xy,i,q.z-.00012*float(1+i*3)));return w*(i<2?s:mix(s,1.,smoothstep(.62,.95,m)));}}return w;}
` : ''}float shd(vec3 p,float r){${TIER > 2 ? G`float w=hill(p);if(w<=0.)return 0.;` : ''}for(int i=0;i<3;i++){vec3 q=($sm[i]*vec4(p,1)).xyz;${TIER > 3 ? G`float m=max(abs(q.x),abs(q.y));if(m<.96&&q.z<1.){float s=pcf(q,i,r*$cs[i],.00012*float(1+i*3));return w*(i<2?s:mix(s,1.,smoothstep(.62,.95,m)));}}` : G`if(max(abs(q.x),abs(q.y))<.96)return pcf(q,i,r*$cs[i],.00012*float(1+i*3))${TIER > 2 ? G`*w` : ''};}`}return ${TIER > 2 ? G`w` : '1.'};}
// how open to the sky a place is: how much of the sun comes through round about it
float opn(vec3 p){${TIER > 3 ? G`vec3 q=($sm[2]*vec4(p+vec3(0,1.5,0),1)).xyz;return mix(mix($sha,1.,pcf(q,2,.025,.004)),1.,max(smoothstep(.80,.97,max(abs(q.x),abs(q.y))),step(1.,q.z)));` : G`return mix($sha,1.,pcf(($sm[2]*vec4(p+vec3(0,1.5,0),1)).xyz,2,.025,.004));`}}
// where a place falls on the picture, and how far off it is
vec3 scr(vec3 p){float f=dot(p,$F);return vec3(vec2(dot(p,$R)/dot($R,$R),dot(p,$P)/dot($P,$P))/f*.5+.5,f);}
float mist(float y){return $fog.x*exp(-max(y-$fog.z,-8.)/$fog.y);}
uniform float $dsr,$grn;vec3 amb(vec3 n){vec3 a=textureLod($sk,luv(n),4.6).rgb;return mix(a,dot(a,vec3(.35,.45,.2))*vec3(1.20,.99,.80),$dsr);}
${TIER > 3 ? G`uniform vec4 $uw;                                  // the water over the eye: how far up its surface is, whether the eye is in it, how murky it is
vec3 wk(){return mix(vec3(.17,.047,.030),vec3(.33,.142,.165),$uw.z);}
// the sun through the waves draws moving nets of light
float net_(vec2 q){float t=$T.x*.32,a=abs(vn(q*1.5+vec2(t,t*.6))-.5),b=abs(vn(q*2.3-vec2(t*.8,t))-.5);return .55+1.1*pow(1.-min(a,b)*2.,5.)*(.5+vn(q*.4+t));}
vec3 dim(float d){return exp(-wk()*max(d,0.)*.75);}
// what is left of a colour after a way through water, and the light that the water itself sends back
vec3 sunk(vec3 c,vec3 V,float l){vec3 T=exp(-wk()*l),W=mix(vec3(.035,.30,.42),vec3(.075,.175,.135),$uw.z)*(amb(vec3(0,1,0))+$sc*max($li.y,.06)*.16)*dim($uw.x)*(.42+.58*smoothstep(-.7,.9,V.y));return c*T+W*(1.-T);}
` : ''}// light scattered toward the eye along v (forward part 1) to depth z; w: how much gets through
${TIER > 3 ? G`uniform float $pe;` : ''}vec4 air(vec3 v,float z){${TIER > 3 ? G`if($pe>0.)return vec4(0,0,0,1);` : ''}
  float L=length(v),D=z*L,c=dot(v,$li)/L,t=0.,T=1.,E=min(D,150.);vec3 s=vec3(0),A=amb(vec3(0,1,0))*.8+amb(v/L)*.35,S=$sc*(hg2(c)*2.2+.045)${TIER > 3 ? G`,A_=A*mix(vec3(1),vec3(1.10,1.02,.46),$grn)` : ''};
  float j=ign(1.);
  ${TIER > 3 ? G`if(mist($cam.y+min(v.y/L*E,0.))*E>2e-4)` : ''}for(float i=0.;i<$st;i++){float a=(i+j)/$st,b=a*a*E,d=2.*a*E/$st;vec3 p=v/L*b;float m=mist(p.y+$cam.y);m*=.45+1.1*${TIER > 3 ? G`vq` : G`vn`}((p.xz+$cam.xz)*.045+$T.x*.05);
    float o=${TIER > 3 ? G`sh1(p)` : G`shd(p,0.)`};s+=T*(1.-exp(-m*d))*(S*o+${TIER > 3 ? G`mix(A_,A,o)` : 'A'}*($sha+(1.-$sha)*o));T*=exp(-m*d);}
  if(D>E){${TIER > 2 ? G`for(float i=0.;i<5.;i++){float a=(i+j)/5.,b=E+a*a*(min(D,2e4)-E),d=2.*a*(min(D,2e4)-E)/5.;vec3 p=v/L*b;float m=mist(p.y+$cam.y)${TIER > 3 ? G`*exp(-b*3e-4)` : G`+1.2e-5`},o=hill(p);s+=T*(1.-exp(-m*d))*(S*o+A*mix(.5,1.,o));T*=exp(-m*d);}${TIER > 3 ? G`if(D>500.){vec3 Sc,Tr;thr(v/L,D,8.,Sc,Tr);float k=smoothstep(2e3,9e3,$cam.y)*smoothstep(.02,-.3,v.y/L),q_=smoothstep(500.,1100.,D);s+=T*Sc*(1.-.42*k)*q_;T*=mix(1.,mix(Tr.y,1.,.3*k),q_);}` : G`vec3 bl=exp(-vec3(.6,1.35,3.0)*1.3e-5*D);s=s*bl+(1.-bl)*(amb(vec3(0,1,0))*.55+S*.25);T*=bl.y;`}` : G`float m=mist($cam.y+v.y/L*min(D,900.)*.4)*.8+.00006,q=exp(-m*(D-E));s+=T*(1.-q)*(S*.75+A);T*=q;`}}
  return vec4(s,T);
}
`;
export const HG2 = G`uniform float $st,$sha;uniform float $cs[3];float hg2(float c){return .0796*.36/pow(1.64-1.6*c,1.5)*.6+.05;}`;
const pLight = prog(0, HG2 + SKY + VIEW + G`
uniform sampler2D $a,$n,$d;${TIER > 3 ? G`uniform float $nf,$sl,$lw,$cgl,$rg;uniform vec4 $scz;` : ''}out vec4 o;
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec2 u=gl_FragCoord.xy*$px;float d=texelFetch($d,i,0).x;vec3 v=ray(u),V=normalize(v),c;float z=min(lin(d)${TIER > 3 ? ',4e7' : ',6e4'});
  ${TIER > 3 ? G`if($uw.y>.5&&d==1.){o=vec4(sunk(vec3(0),V,4e3),65504.);return;}` : ''}if(d==1.){${TIER > 3 ? G`vec3 W=V;if($cam.y<3e4)W.y=max(W.y,.003);c=sky(normalize(W),1.);` : G`c=sky(V,1.);`}float s=dot(V,$sun);c+=$sc*12.*smoothstep(.99994,.99997,s)*step(0.,V.y)*${TIER > 3 ? G`(1.-cvd)*(1.-cvd)` : '1.'};}
  else{
    vec4 a=texelFetch($a,i,0),b=texelFetch($n,i,0);vec3 P=v*z,N=normalize(b.xyz*2.-1.),A=a.rgb*a.rgb;float tr=a.a,ao=b.a;${TIER > 3 ? G`if(tr>.05&&tr<.79)A*=vec3(1.16,1.,.80);` : ''}${TIER > 3 ? G`float lam=0.;if(tr>.79&&tr<.93)lam=sq((tr-.8)/.12),tr=0.;` : ''}
    ${TIER > 3 ? G`if(tr>.98){float q_=$sl-$cam.y-dot(P.xz,P.xz)/(2.*$re);if(abs(P.y-q_)<8.+z*.006)P.y=q_;}` : ''}${TIER > 3 ? G`bool mo=a.a>.0216&&a.a<.034,gs=a.a>.0275&&a.a<.0373;if(mo)ig_=.31;` : ''}float nl=dot(N,$li),oc=0.,j=${TIER > 3 ? G`mo?.43:` : ''}ign(2.);
    for(float k=0.;k<8.;k++){float t=(k+j)*2.4,r=sqrt((k+.5)/8.)*min(.7/z,.12);vec2 q=u+vec2(cos(t),sin(t))*r*vec2($px.x/$px.y,1.);vec3 e=ray(q)*lin(texture($d,q).x)-P;float l=dot(e,e);oc+=max(0.,dot(e,N)-.015*z*.1-.01)/(l+.04)*step(l,2.5);}
    ao*=clamp(1.-oc*.28,.12,1.);
    float s=shd(P+N*${TIER > 3 ? G`(.015+z*.0003+14.*smoothstep(250.,900.,z)*(1.-smoothstep(0.,.35,nl)))` : G`.015*(1.+z*.02)`}+$li*.01,.03+z*.0006);${TIER > 3 ? G`if($cam.y+P.y<$ch0&&$cl.x>0.){vec2 q_=P.xz+$li.xz*($ch0-$cam.y-P.y)/max($li.y,.12);if($cdw.x<1.)s*=1.-.75*(1.-$cdw.x)*cloud(($cam.xz+q_)/7e3+$cl.yz);if($cdw.x>0.)s*=1.-.84*$cdw.x*hpS(q_);}` : ''}
    ${TIER > 3 ? G`float dp=$uw.y>.5?$uw.x-P.y:0.;if(dp>0.){s*=mix(1.,net_(P.xz+$cam.xz+$li.xz*dp)*smoothstep(0.,.3,dp)*.9+.1,exp(-dp*.11));}` : ''}
    // a short march over the screen catches the shadows of small things
    if(z<60.&&nl>-.3){float w=.02+z*.012;vec3 q=P;for(int k=0;k<7;k++){q=P+$li*w*(float(k)+j+.3)/7.*(1.+tr);vec3 e=scr(q);float h=lin(texture($d,e.xy).x);if(h<e.z-.0008*z-.003&&h>e.z-.25-w){s*=.25;break;}}}
    ${TIER > 3 ? G`if(abs(tr-.9412)<.003)c=A*mix(5.,.45,smoothstep(.05,-.1,$sun.y));else if(abs(tr-.9608)<.003)c=A*.30;else if(tr>.98){                                                   // the sea far off mirrors the sky in a million tilted facets
      float ro=.13,cv=max(-V.y,.0);vec3 R=normalize(vec3(V.x,cv+.10,V.z)),H=normalize($li-V);float F=.02+.98*pow(1.-cv,5.*exp(-2.69*ro))/(1.+22.7*pow(ro,1.5)),t2=dot(H.xz,H.xz)/max(H.y*H.y,1e-4);
      vec3 r_=textureLod($sk,luv(R),.7).rgb;if(cv<.35){float x=z*(.05+.03*ign(5.));vec3 q_=normalize(vec3(V.x,cv+.012+.05*ign(6.),V.z));for(int k=0;k<14;k++){vec3 e=scr(P+q_*x);if(e.y>1.||e.z<.2)break;float h=lin(texture($d,clamp(e.xy,.002,.998)).x);if(h<e.z&&h>z*1.003){vec4 a_=texture($a,e.xy);vec3 n_=normalize(texture($n,e.xy).xyz*2.-1.);float m_=exp(-h*3.2e-5);r_=mix(r_,a_.rgb*a_.rgb*($sc*max(dot(n_,$li),0.)*.3+amb(n_)*.9)*m_+(1.-m_)*sky(normalize(vec3(V.x,.02,V.z)),-1.),.85);break;}x*=1.42;}}
      c=mix(A*($sc*s*max($li.y,0.)*.6+amb(vec3(0,1,0))),r_,F)+$sc*s*(.02+.98*pow(1.-max(dot($li,H),0.),5.))*exp(-t2/(2.*ro*ro))/(6.283*ro*ro)/(4.*max(cv,.09)*max(H.y*H.y*H.y*H.y,.01))*smoothstep(0.,.05,$li.y);
    }else{` : ''}
    vec3 H=normalize($li-V);float ph=pow(max(0.,dot(V,$li)),6.),op=opn(P);
    vec3 D=A*max(nl,0.)*(1.-tr*.3)+A*A*vec3(4.6,4.1,1.3)*tr*(max(-nl,0.)*.75+.16+ph*1.2);          // through a leaf the light turns yellower
    float sp=tr>0.?.014*pow(max(0.,dot(N,H)),14.)*max(nl,0.):.012*(1.+$T.z*5.)*pow(max(0.,dot(N,H)),16.)*max(nl,0.),sk_=.02*(1.+$T.z*2.);
    ${TIER > 3 ? G`if(tr>.04&&tr<.79&&z<12.){float w=tr>.33?smoothstep(12.,6.,z):smoothstep(8.,3.5,z),al=(tr>.5?.40:tr>.33?.46:.24)*(1.-.4*$T.z),h_=max(dot(N,H),0.),dn=h_*h_*(al*al-1.)+1.,vh=max(dot(-V,H),.5),nv=max(dot(-V,N),0.);      // the wax on a leaf near by: the sun in it, and the sky
      sp=mix(sp,.6*al*al/(3.1416*dn*dn)*(.04+.5*pow(1.-vh,5.))/(4.*vh*vh*(al+.5))*max(nl,0.),w);sk_=mix(sk_,(.03+.13*pow(1.-nv,5.))*(1.+$T.z)*smoothstep(-.35,.5,reflect(V,N).y),w);}` : ''}
    ${TIER > 3 ? G`float o2=clamp((op-$sha)/(1.-$sha),0.,1.);if(mo||gs)tr=0.,o2=1.;` : ''}vec3 B=(amb(N)*(.55+.45*N.y)+amb(vec3(0,1,0))*.16)*${TIER > 3 ? G`mix(mix(vec3(1),vec3(1.,1.03,.83),$grn),vec3(1),o2)` : G`mix(vec3(.8,1.,.65),vec3(1),op)`}*op+$sc*max($li.y,0.)*${TIER > 3 ? G`mix(mix(vec3(.028),vec3(.042,.031,.020),$dsr),vec3(.024,.040,.011),$grn)` : G`vec3(.030,.040,.016)`}*(1.-.5*N.y)*op;
    c=$sc*(s*(D*.318+sp)+${TIER > 3 ? G`A*A*vec3(4.6,4.1,1.3)*tr*max($li.y,0.)*op*ao*.013` : '0.'})+A*B*ao*1.1+amb(reflect(V,N))${TIER > 3 ? G`*mix(mix(vec3(1),vec3(.96,1.02,.82),$grn),vec3(1),o2)` : ''}*ao*op*sk_;
    ${TIER > 3 ? G`if((mo||gs)&&$lw>.01)lam=$lw*(.34+.24*N.y);c+=A*(ao*vec3(.55,.75,1.)*$nf+vec3(.34,.20,.085)*lam);
    if($cgl>0.){float h_=max(P.y+$cam.y-$rg,0.);c+=A*ao*vec3(.34,.245,.15)*$cgl*(.75+.25*N.y)*exp(-h_/80.-dot(P.xz,P.xz)/9e6);                  // what a town's lamps, windows and shops give back from everywhere
      if($scz.w>0.){vec2 q=(P.xz+$cam.xz)/19.;c+=A*ao*$lw*$scz.w*(1.-smoothstep($scz.z*.5,$scz.z*1.15,length(P.xz-$scz.xy)))*exp(-h_/45.)*(.03+.20*vec3(vn(q+$T.x*.09),vn(q.yx+31.-$T.x*.07),vn(q+77.+$T.x*.05)))*(.75+.25*N.y);}}
    if(gs){                                                                                       // lacquer and glass: the sky, what stands about, and the sun
      vec3 R=reflect(V,N);float F=.045+.955*pow(1.-max(dot(-V,N),0.),5.),up_=smoothstep(-.10,.06,R.y);vec3 r_=mix(A*.0+($sc*max($li.y,0.)*.05+amb(vec3(0,1,0))*.10)*vec3(1.,.98,.94),textureLod($sk,luv(normalize(vec3(R.x,max(R.y,.01),R.z))),1.2).rgb*mix(.35,1.,op),up_);
      if(z<45.){float x=.12+z*.02;for(int k=0;k<11;k++){vec3 e=scr(P+R*x);if(e.x<0.||e.x>1.||e.y<0.||e.y>1.||e.z<.15)break;float h=lin(texture($d,e.xy).x);if(h<e.z-.01&&h>e.z-x*.9-.25){vec4 a_=textureLod($a,e.xy,0.);vec3 n_=normalize(textureLod($n,e.xy,0.).xyz*2.-1.);r_=mix(r_,a_.rgb*a_.rgb*($sc*max(dot(n_,$li),0.)*.22+amb(n_)*.85),smoothstep(0.,.06,min(min(e.x,1.-e.x),min(e.y,1.-e.y))));break;}x*=1.5;}}
      float h2=max(dot(N,H),0.),al=.012,dn=h2*h2*(al*al-1.)+1.;c=c*(1.-F)+r_*F*mix(.5,1.,ao)+$sc*s*max(nl,0.)*min(al*al/(3.1416*dn*dn),220.)*.011;}}` : ''}
  }
  ${TIER > 3 ? G`if($uw.y>.5){vec3 P=v*z;float dp=$uw.x-P.y;if(dp>0.)c=c*dim(dp);o=vec4(sunk(c,V,length(P)),min(z,6e4));return;}` : ''}vec4 f=air(v,d==1.?400./length(v):z);${TIER > 3 ? G`if($pe>0.&&d==1.)c=vec3(.03,.044,.032);c=c*f.w+f.xyz;if(d<1.&&$cam.y>$ch0){vec4 k=cld(V,z*length(v));c=mix(c,k.rgb,k.a);}o=vec4(c,d==1.?65504.:min(z,6e4));` : G`o=vec4(c*f.w+f.xyz,z);`}
}`);
export const light = () => { to(T.f[1]); quad(pLight); };
// blending with the past: follow each point back to where it was last frame, keep what still agrees with its neighbours
// what is averaged is averaged as the eye will see it: scaled by the exposure and pressed below one, or a leaf before a bright cloud would flicker
// in the big rung a pixel's depth comes with its light, and from high up from the round Earth itself; what it was before may also have turned ($mm)
const pTaa = prog(0, G`uniform sampler2D $l,$h,$d,$b${TIER > 3 ? G`,$a,$mo` : ''};uniform vec2 $px,$qx,$jt;uniform mat4 $pv;uniform vec3 $R,$P,$F,$mv;uniform float $near,$new,$dim;${TIER > 3 ? G`uniform mat3 $mm;uniform vec4 $gf;uniform vec2 $el;uniform float $mn,$lfm;` : ''}out vec4 o;
// the picture so far, at a place between its points: sixteen of them weighed so that edges stay sharp, in five looks
vec4 past(vec2 w){vec2 p=w/$qx-.5,i=floor(p),f=p-i,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),c=f*(.5+f*(2.-1.5*f)),d=f*f*(-.5+.5*f),g=b+c,x=(i-.5)*$qx,y=(i+.5+c/g)*$qx,z=(i+2.5)*$qx;vec4 s=texture($h,vec2(y.x,x.y))*(g.x*a.y)+texture($h,vec2(x.x,y.y))*(a.x*g.y)+texture($h,y)*(g.x*g.y)+texture($h,vec2(z.x,y.y))*(d.x*g.y)+texture($h,vec2(y.x,z.y))*(g.x*d.y);return max(s/(g.x*a.y+a.x*g.y+g.x*g.y+d.x*g.y+g.x*d.y),0.);}
void main(){
  // s: where this point of the picture lies among those that were drawn; i: the nearest of them, f: how far that is off; r: how many of these to one of those
  vec2 u=gl_FragCoord.xy*$qx,s=u/$px+$jt;ivec2 I=ivec2(1./$px+.5)-1,i=clamp(ivec2(floor(s)),ivec2(0),I);ivec2 K_=i;vec2 f=s-vec2(i)-.5;float r=$px.y*$px.x/($qx.y*$qx.x);
  vec3 c=vec3(0),a=c,b=c,w_=c,c0=texelFetch($l,i,0).rgb;float d=1.,W=0.,Ww=0.,lum=dot(textureLod($b,vec2(.5),8.).rgb,vec3(.3,.6,.1)),e=texelFetch($h,ivec2(0),0).a,lm_=pow(max(lum,1e-4),mix(1.,.87,smoothstep(0.,.15,$sun.y))),E=$new>0.?lum>0.?clamp($dim/lm_,$el.x,$el.y):1.:clamp(mix(e,$dim/lm_,.035),$el.x,$el.y),K=clamp(E,.04,1.),K0=clamp(e,.04,1.);if(bad(c0))c0=vec3(0);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 k=clamp(i+ivec2(x,y),ivec2(0),I);vec3 q=texelFetch($l,k,0).rgb;if(bad(q))q=c0;q*=K;q/=1.+max(q.r,max(q.g,q.b));a+=q;b+=q*q;float dk=texelFetch($d,k,0).x;if(dk<d){d=dk;K_=k;}vec2 h=vec2(x,y)-f;float l=dot(h,h),m=exp(-2.29*r*l),n=exp(-1.9*l);c+=q*m;W+=m;w_+=q*n;Ww+=n;}
  vec3 v=$F+$R*(u.x*2.-1.)+$P*(u.y*2.-1.);float z=min($near/max(1.-d,1e-7),4e7);if($gf.x>1.5)z=texelFetch($l,i,0).a;else if($gf.x>.5){float l=length(v),r=$gf.y+$gf.z,f=r*v.y/l,q=f*f-$gf.z*(r+$gf.y);z=q>0.&&f<0.?$gf.z*(r+$gf.y)/(sqrt(q)-f)/l:$gf.w;}
  a/=9.;b=sqrt(max(b/9.-a*a,0.))*1.5+.002;c/=W;w_/=Ww;
  // a leaf near by has told how far the wind took it since
  vec4 mo_=texelFetch($mo,K_,0);vec3 D_=mo_.rgb*2.-1.;bool own=mo_.a>.5;D_*=abs(D_)*(own?.05:0.);
  vec3 p=$mm*(v*z-D_)+$mv;vec4 q=$pv*vec4(p,1);vec2 w=q.xy/q.w*.5+.5;
  vec4 h=past(w);float cf=exp(-2.29*r*dot(f,f)),m=$mn*min(1.,.25+1.15*cf),mv_=0.,ha=h.a;h.rgb/=max(1.-max(h.r,max(h.g,h.b)),.004);h.rgb*=K/K0;h.rgb/=1.+max(h.r,max(h.g,h.b));if($new>0.||q.w<0.||w.x<0.||w.y<0.||w.x>1.||w.y>1.)m=1.;
  if(bad(h.rgb))h.rgb=a;vec3 hh=clamp(h.rgb,a-b,a+b);m=max(m,min(.25,length(h.rgb-hh)*.5));{float lf=0.;for(int k=0;k<5;k++){float q_=texelFetch($a,clamp(i+ivec2(k==1?1:k==2?-1:0,k==3?1:k==4?-1:0),ivec2(0),I),0).a;if(q_>.02&&q_<.034)mv_=1.;if(k==0&&q_>.2&&q_<.79&&!own)lf=1.;}
  // what walks or drives is taken as it is now, the more so the nearer it is; where it has just gone from, nothing is kept of it. Its edges are made smooth from their neighbours instead
  if(mv_>0.){float nr=smoothstep(14.,4.,z*length(v));m=max(m,mix(.42,.86,nr));c=mix(c,a,.3*nr*step(r,1.2));}else if(ha>.06){m=max(m,.9);c=mix(c,r>1.2?w_:a,.6);}m=max(m,lf*$lfm*min(1.,.35+cf));}
  c=mix(c,w_,smoothstep(.15,.6,m));                                         // (where nothing of the past holds, a softer look at the present)
  o=vec4(mix(hh,c,m),gl_FragCoord.x+gl_FragCoord.y>1.5?mv_:E);
}`);
const pBloom = prog(0, G`uniform sampler2D $h;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/vec2(512,256);vec3 s=vec3(0);float K=clamp(texelFetch($h,ivec2(0),0).a,.04,1.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=texture($h,u+(vec2(x,y)-.5)*vec2(1./512.,1./256.)*.6).rgb;c/=max(1.-max(c.r,max(c.g,c.b)),.02)*K;s+=min(c,60.);}o=vec4(s/4.,1);}`);
U.$lfm = .12; U.$dim = .165; U.$tn = [.23, 1.17, .24, 1.15];                            // how the lens draws: evening out of light and dark, strength of colour, darker corners, exposure
const pLens = prog(0, G`uniform vec4 $tn;uniform sampler2D $h,$b;uniform vec2 $qx;uniform float $ex;${TIER > 3 ? G`uniform float $gm;` : ''}out vec4 o;
vec3 un(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.02);}
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec2 u=gl_FragCoord.xy*$qx;vec3 c=texelFetch($h,i,0).rgb,n=(texelFetch($h,i+ivec2(1,0),0)+texelFetch($h,i-ivec2(1,0),0)+texelFetch($h,i+ivec2(0,1),0)+texelFetch($h,i-ivec2(0,1),0)).rgb*.25;
  float E=texelFetch($h,ivec2(0),0).a,e=E*$ex;c=un(max(c+(c-n)*.35,0.))/clamp(E,.04,1.);
  vec3 b=vec3(0);for(float k=1.;k<7.;k++)b+=textureLod($b,u+(vec2(ign(k),ign(k+9.))-.5)*exp2(k)/vec2(512,256),k).rgb/6.;
  c=mix(c,b,.10)*e${TIER > 3 ? G`*$tn.w` : ''};${TIER > 2 ? G`float lu=dot(textureLod($b,u,5.).rgb+textureLod($b,u,6.5).rgb,vec3(.3,.6,.1))*.5*e;c*=clamp(pow(.13/max(lu,.004),${TIER > 3 ? G`$tn.x*(1.-$gm)` : '.3'}),${TIER > 3 ? '.68' : '.6'},2.4);` : ''}${TIER > 3 ? G`
  // by night the eye sees no colours but those of bright things, and a blue-grey world
  float nl=dot(c,vec3(.2,.7,.25)),nv=smoothstep(.08,-.06,$sun.y)*smoothstep(1.2,7.,e)*smoothstep(.34,.05,nl);c=mix(c,nl*vec3(.52,.74,1.12),nv*.82)*(1.-.2*nv);` : ''}
  c=c*mat3(.84,.12,.04,.05,.88,.07,.04,.10,.86);                                             // a film's colours: bright ones wash together
  {float gx=max(0.,c.g-max(c.r,c.b));c+=gx*vec3(.16,-.06,0.);}c=c*(2.7*c+.03)/(c*(2.55*c+.77)+.2);c=mix(c,c*c*(3.-2.*c),.22);
  c=mix(vec3(dot(c,vec3(.25,.65,.1))),c,${TIER > 3 ? G`$tn.y` : '1.16'});u-=.5;c*=1.-dot(u,u)*${TIER > 3 ? G`$tn.z` : '.45'};
  o=vec4(pow(max(c,0.),vec3(1./2.2))+(ign(5.)-.5)/255.,1);
}`);
let odd = 5;
export const finish = () => { U.$h = T.t[odd]; odd ^= 3; U.$new = fresh = max(0, fresh - 1); to(T.f[odd - 2]); quad(pTaa); U.$h = T.t[odd]; to(T.f[5]); quad(pBloom); mips(U.$b); to(0, cv.width, cv.height); quad(pLens); };
