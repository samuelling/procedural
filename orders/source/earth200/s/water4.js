// Water: the sea and the lakes as nets at their own level, moved by waves; streams as ribbons down the courses that were found
// for them, white where they drop; falls that come away from the cliff, break into comets and end in mist.
import { g, G, U, prog, use, to, phone } from './gl.js'; import { VIEW, HG2, T } from './light.js'; import { SKY } from './sky.js'; import { LAND } from './land4.js'; import { CLIP, NET, nets, ONTO, gh } from './ground4.js'; import { Flow } from './streams4.js'; import { min, max, hypot, mix, cl, smooth, abs, sqrt } from './math.js';
export const FALLS = Flow.falls;
// ---- one water for all: what is seen through the surface at p with normal N, what is mirrored in it, the sun's glitter, foam
const MZ = [3700, 2000, 1200][phone], WAT = G`
in vec3 vP;uniform sampler2D $l;uniform float $flow;out vec4 o;float murk=1.;
vec3 wat(vec3 N,float z,vec4 b,float fo,float f3,float d1,vec3 tint,float ro){
  vec3 V=normalize(vP);float s=shd(vP,.05),op=opn(vP);vec3 sk=amb(vec3(0,1,0))*op;vec2 u=gl_FragCoord.xy*$px;float d=b.a-z;
  vec2 uv=u+vec2(dot(N.xz,normalize($R.xz)),dot(N.xz,normalize($F.xz)))*vec2(-.10,.16)*min(d,.6)/(1.+z*.25);vec4 c=texture($l,uv);if(c.a<z)c=b;d=z>2400.?d1*1.6+.02:min((c.a-z)*length(vP)/z*max(-V.y,.04)*1.3,d1*1.6+.02);
  vec3 B=exp(-d*vec3(.75,.36,.42)*murk*(1.+tint.r*3.)),bd=c.rgb*(.45+.55*B)*B+(1.-B)*tint*($sc*s*.4*max($li.y,.1)*2.+sk);
  vec3 R=reflect(V,N);R.y=abs(R.y)+.001+ro*.35;R=normalize(R);vec3 r=mix(sky(R,0.),amb(R)*vec3(.35,.5,.25),(1.-op)*.85);
  float st=.14+z*.02,x=st*ign(3.);bool h_=false;if(z<${TIER > 3 ? MZ + '.' : '900.'})for(int i=0;i<30;i++){vec3 v=scr(vP+R*x);if(v.z<.2)break;vec2 cu=clamp(v.xy,.002,.998);vec4 y=texture($l,cu);if(y.a<v.z&&y.a>v.z-st*2.5-x*.12){r=mix(r,y.rgb,${TIER > 3 ? G`smoothstep(${MZ}.,${(MZ * .7).toFixed(1)},z)` : G`smoothstep(900.,300.,z)`});h_=true;break;}if(v.y>1.05)break;st*=1.2;x+=st;}
  if(!h_){vec3 v=scr(R*1e5);if(v.z>0.&&v.y>0.&&v.y<1.&&v.x>0.&&v.x<1.){vec4 y=texture($l,v.xy);if(y.a<6e4&&y.a>x*.35+150.)r=mix(r,y.rgb,smoothstep(1.,.92,v.y)*smoothstep(0.,.06,v.x)*smoothstep(1.,.94,v.x)*smoothstep(${MZ}.,${(MZ * .7).toFixed(1)},z));}}
  float F=.02+.98*pow(1.-max(dot(-V,N),0.),5.*exp(-2.69*ro))/(1.+22.7*pow(ro,1.5));vec3 H=normalize($li-V);float h=max(dot(N,H),0.),v2=ro*ro+.0009,t2=(1.-h*h)/(h*h);
  c.rgb=mix(bd,r,F)+$sc*s*(.02+.98*pow(1.-max(dot($li,H),0.),5.))*exp(-t2/(2.*v2))/(6.283*v2)/(4.*max(-V.y,.08)*h*h*h*h)*.8;
  return mix(c.rgb,vec3(.78,.82,.83)*($sc*s*.27+sk*.95)*(.7+.45*f3),fo*.92);}
`;
// ---- the sea and the lakes
const WV = Array.from({ length: 11 }, (_, i) => { const l = 62 * .66 ** i, a = (i * 2.4 % 2 - 1) * (.25 + i * .09), k = 6.2832 / l; return [k * Math.cos(a), k * Math.sin(a), Math.sqrt(9.8 * k), .011 * l]; }).flat(); U.$wv = new Float32Array(WV); U.$sw_ = 1;
const SEA = LAND + CLIP + G`uniform vec4 $wv[11],$wind;uniform float $sw_,$si,$lfz;
float lvl(vec2 p){float w;int l=lev(p,w);ivec2 k=ivec2(floor((p-$cc[l].xy)/$cc[l].z+256.-.5));float m=-1e4;for(int i=0;i<4;i++)m=max(m,texelFetch($ch,ivec3(clamp(k+ivec2(i&1,i>>1),ivec2(0),ivec2(511)),int($cc[l].w)),0).y);return m;}
// waves: height and slope of those longer than m, as high as a (0 to 1) lets them be
vec3 wave(vec2 p,float m,float a){vec3 r=vec3(0);mat2 R=mat2($wind.x,$wind.y,-$wind.y,$wind.x);for(int i=0;i<11;i++){vec4 v=$wv[i];float l=6.283/length(v.xy);if(l<m)break;float A=v.w*a*min(1.,.25+a)*(l>20.?a:1.);vec2 k=R*v.xy;float f=dot(p,k)-v.z*$T.x+float(i*i)*1.7+3.*vn(p*.011+float(i)),s=sin(f),q=exp(s-1.);r+=vec3(q*A*1.6-A*.75,k*A*1.6*q*cos(f));}return r;}
`;
const OPEN = G`float open_(vec2 p){return smoothstep(.62,.96,Tw(dll(p),2.).g);}`;
const pN = prog(SEA + NET + ONTO + OPEN + G`out vec3 vP;out vec3 vW;out float vO;void main(){float c;vec2 p=net(c);float s=lvl(p),a=clamp((s-raw(p))/6.,0.,1.);if(s<-9e3){gl_Position=vec4(0,0,0,-1);return;}bool o=abs(s-$sl)<.01;vO=o?open_(p):0.;a*=o?mix(.12,$sw_,vO)*(1.-$si):.10;vW=vec3(p,s);if(c<12.)s+=wave(p,c*2.5,a).x*(1.-smoothstep(6.,12.,c));vP=onto(p-$cam.xz,s)-vec3(0,$cam.y,0);gl_Position=$vp*vec4(vP,1);}`, HG2 + SKY + SEA + VIEW + WAT + G`
in vec3 vW;in float vO;void main(){
  float z=dot(vP,$F);vec4 b=texelFetch($l,ivec2(gl_FragCoord.xy),0);if(z>3500.||b.a<z)discard;vec2 p=vW.xy;if(z>500.&&hid(p,vW.z,vP))discard;float h=raw(p),d=vW.z-h;if(d<-.6)discard;bool o_=abs(vW.z-$sl)<.01;
  float sw=mix(.12,$sw_,vO),a=clamp(d/6.,0.,1.)*(o_?sw*(1.-$si):.10),e=length(vP)*max($px.y*2.,.002)/max(.12,-vP.y/length(vP));vec3 w=wave(p,max(e*2.,.3),a);float q=.02+z*.004;vec2 r=$wind.xy*$T.x*.5;
  vec2 rp=vec2(vn((p+r)*3.1)-vn((p+r+vec2(.12,0))*3.1),vn((p+r)*3.1)-vn((p+r+vec2(0,.12))*3.1))*1.2+vec2(vn((p-r.yx)*9.7)-vn((p-r.yx+vec2(.04,0))*9.7),vn((p-r.yx)*9.7)-vn((p-r.yx+vec2(0,.04))*9.7));
  float rf=mix(.35,1.,smoothstep(.35,.65,vn(p*.013+r*.02)))*min(1.,.3+$wind.z*1.4);vec3 N=normalize(vec3(-w.yz-rp*rf*.42*smoothstep(260.,20.,z),1.).xzy);if(dot(N,vP)>0.)N=normalize(N-vP*dot(N,vP)/dot(vP,vP)*1.02);
  float f3=vn(p*3.1)*.6+vn(p*9.)*.4,t=$T.x,ds=o_&&d<2.6?d*14./max(length(vec2(raw(p+vec2(14,0))-h,raw(p+vec2(0,14))-h)),1e-3):d*22.,sh=o_?smoothstep(170.,40.,ds)*smoothstep(2.6,.8,d)*smoothstep(-.3,.1,d)*vO:smoothstep(.10,.0,d)*.14,br=sh*smoothstep(.55,.95,sin(ds*.24+t*.75+3.*vn(p*.05))*.5+.5+.35*(f3-.5)),fo=max(br*smoothstep(.30,.62,f3),smoothstep(.62,1.05,w.x/(.9*a+.05)*.55+f3*.55)*smoothstep(.45,.9,a*sw)*.8);
  if($uw.y>.5){                                                     // from below: a window onto the sky straight up, and round it a mirror of the deep
    vec3 V=normalize(vP),n=dot(N,V)>0.?-N:N,R=refract(V,n,1.33);float k=1.-max(dot(-V,n),0.),F=.02+.98*k*k*k*k*k;vec3 m=sunk(vec3(0),vec3(V.x,-V.y,V.z),4e3)*1.5,c=dot(R,R)<.5?m:mix(sky(normalize(R),0.)+$sc*3.*smoothstep(.985,.999,dot(normalize(R),$li)),m,F);
    o=vec4(sunk(c,V,length(vP)),z);return;}
  vec4 lk=lake(p);murk=o_?$swt.w:lk.w;vec3 c=wat(N,z,b,fo,f3,max(d,0.)+.05,o_?mix($swt.rgb,$swt.rgb*vec3(.4,.4,.65),smoothstep(2.,25.,d)):lk.rgb,clamp(e*.04,.0,.10)*rf+.012);
  if($si>.02&&o_){                                                    // the frozen sea: floes, ridges where they met, dark leads between
    vec2 g=p/41.+.35*(vec2(vn(p*.03),vn(p*.03+9.))-.5),i=floor(g),u=g-i;float a0=9.,b0=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 k=vec2(x,y),q=k+.15+.7*rnd(ivec2(i+k)).xy-u;float l=dot(q,q);if(l<a0){b0=a0;a0=l;}else b0=min(b0,l);}float e2=sqrt(b0)-sqrt(a0)+.05*(f3-.5),w0=.03+.22*(1.-$si),fl=smoothstep(w0,w0+.04+z*.0004,e2)*smoothstep(.05,.5,$si);
    vec3 M=normalize(vec3(vn(p*.35)-vn(p*.35+vec2(.12,0)),.30,vn(p*.35)-vn(p*.35+vec2(0,.12))));c=mix(c,vec3(.74,.80,.87)*(.82+.25*vn(p*.13))*(1.-.35*smoothstep(w0+.16,w0,e2)*vn(p*.8))*($sc*shd(vP,.05)*max(dot(M,$li),0.)*.318+amb(vec3(0,1,0))),fl);}
  if($lfz>.02&&!o_){                                                  // a lake under ice: clear and dark, cracked white, snow lying on it in drifts
    float s1=smoothstep(.62,.30,vn(p*.019+3.)*.65+vn(p*.11)*.35),bl=abs(vn(p*.045+$lfz)-.5)+.35*abs(vn(p*.17+7.)-.5),cr=smoothstep(.012+z*.00025,.0,bl)*smoothstep(700.,200.,z);
    vec3 M=normalize(vec3(vn(p*.35)-vn(p*.35+vec2(.12,0)),.5,vn(p*.35)-vn(p*.35+vec2(0,.12)))),L_=$sc*shd(vP,.05)*max(dot(M,$li),0.)*.318+amb(vec3(0,1,0));c=mix(c,mix(mix(c*.55+vec3(.16,.27,.33)*L_,vec3(.70,.80,.86)*L_,cr*.8),vec3(.78,.82,.87)*L_,s1*.92),$lfz*smoothstep(.0,.06,d+.06));}
  vec4 f=air(vP/z,z);float in_=smoothstep(.0,.08,b.a-z)*smoothstep(3500.,2450.,z);o=vec4(mix(b.rgb,c*f.w+f.xyz,in_),mix(b.a,z,step(.5,in_)));
}`);
// ---- ribbons for the streams, veils for the falls
let va = null, vb, ib, ni = 0, nr, made = -1; const build = () => {
  made = Flow.n; const V = [], I = []; const add = (P, A) => { const b = V.length / 9; P.map((r, i) => { for (let k = 0; k < A; k++) { V.push(...r[k]); if (i && k && !r[k].cut) { const q = b + i * A + k; I.push(q - A - 1, q - A, q - 1, q - 1, q - A, q); } } }); };
  for (const r of Flow.lines) { const n = r.length; let s = 0, run = [], A = 5; for (let i = 0; i < n; i++) { const v = r[i], w = i < n - 1 && !r[i + 1].f ? r[i + 1] : v, p = i && !v.f ? r[i - 1] : v, far = max(abs(v[0] - Flow.x), abs(v[1] - Flow.z)); if (i) s += hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]); if (far > (v[3] > 7 ? 12e3 : 3900) || v[4] && p[4] && w[4] || (r.name ? far > 3900 : far > 250) && v[2] - gh(v[0], v[1]) > (v[3] > 14 ? 45 : r.name ? 25 : 9)) { if (run.length > 1) add(run, A); run = []; continue; }
      const l = hypot(w[0] - p[0], w[1] - p[1]) || 1, ex = (w[0] - p[0]) / l, ez = (w[1] - p[1]) / l, dr = (p[2] - w[2]) / l, wd = (v[3] + min(3, .7 + v[3] * .15) + (v[3] > 14 ? min(v[3] * .3, 120) : 0)) * (!r.name && dr > .42 && v[3] < 4 ? .3 : 1); run.push(Array.from({ length: A }, (_, k) => { const a = (k / (A - 1) - .5) * wd, q = [v[0] - ez * a, v[2] - .07, v[1] + ex * a, s, a, v[3], cl(dr, 0, .8) + 2 * (r.mud || 0), ex, ez]; q.cut = v.f; return q; })); } if (run.length > 1) add(run, A); }
  // (a fall: its lip, how far out it reaches, and which way. The rest is found on the card, from the ground that is drawn there)
  nr = I.length; for (const f of Flow.falls) { const dx = f.x - f.tx, dz = f.z - f.tz, D = hypot(dx, dz) || 1, X = f.dx = dx / D, Z = f.dz = dz / D, n = 40, A = 9; f.S = max(D, sqrt(f.h) * min(7, 2.2 + .12 * f.w) / 2.2) + 2; add(Array.from({ length: n + 1 }, (_, i) => Array.from({ length: A }, (_, k) => [f.tx, f.top, f.tz, f.S, k / (A - 1) * 2 - 1, f.w, 9 + i / n, X, Z])), A); }
  if (!va) { va = g.createVertexArray(); vb = g.createBuffer(); ib = g.createBuffer(); g.bindVertexArray(va); g.bindBuffer(34962, vb); [3, 4, 2].map((n, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, 5126, false, 36, [0, 12, 28][i]); }); g.bindBuffer(34963, ib); } g.bindVertexArray(va); g.bindBuffer(34962, vb); g.bufferData(34962, new Float32Array(V), 35044); g.bufferData(34963, new Uint32Array(I), 35044); ni = I.length;
};
// how high falling water is at p, s metres out from its lip, which is h high: thrown out by its own speed it sinks as things fall, but never into the rock, and the rock is as it is drawn
const FALL = CLIP + G`float fall_(vec2 p,float s,float w,float h){float v=min(7.,2.2+.12*w);return min(h,max(raw(p)+.3,h-4.9*s*s/v/v));}
// a fall as the maps have it, fitted to the ground as it is drawn: the coarser its sheet, the earlier a wall begins there and the farther out it ends. Gives back the heights of its lip and its foot
vec2 lip(inout vec2 t,vec2 d,inout float S,float w,float l){float q,r;q=$cc[lev(t,q)].z;t-=d*q;S+=q*3.;r=raw(t);return vec2(clamp(l,r-.5,r+(w>39.?99.:2.)),raw(t+d*S));}`;
const pW = prog(FALL + G`layout(location=0)in vec3 a;layout(location=1)in vec4 b;layout(location=2)in vec2 c;uniform mat4 $vp;out vec3 vP;out vec4 vB;out vec2 vC;void main(){vP=a;vB=b;vC=c;float m=1.;{vec4 e=$vp*vec4(a-$cam,1);if(e.w<-120.||abs(e.x)>abs(e.w)*1.25+160.){vP-=$cam;gl_Position=e;return;}}
if(b.w>8.){vec2 t=a.xz;float S=b.x;vec2 h=lip(t,c,S,b.z,a.y);float s=S*(b.w-9.),H=max(h.x-h.y,1.),w=b.z*.8+1.4;w+=min(w*1.3,14.)*clamp((h.x-fall_(t+c*s,s,b.z,h.x))/H,0.,1.)*min(1.,H/60.);float u=b.y*w*.5;vP.xz=t+c*s+vec2(-c.y,c.x)*u;vP.y=fall_(vP.xz,s,b.z,h.x);vB=vec4(h.x-vP.y,u,w,9.+clamp((h.x-vP.y)/H,0.,1.));}
else{float r=raw(a.xz),d=b.w-2.*floor(b.w*.5+.05);m=smoothstep(.35,.6,d);float q;q=$cc[lev(a.xz,q)].z;vP.y=mix(min(a.y,r+.9+min(3.,b.z*.1)+(b.z>14.?q*.12+clamp(b.z-60.,0.,1100.)*.022:0.)),r+.3,m);vec3 e=vP-$cam;if(d<.6&&b.z<40.&&length(e)>500.&&hid(a.xz,vP.y,e))vP.y-=50.;}   // no stream stands higher over the ground than it is deep, and on a slope it lies on the rock
vP-=$cam;float R=dot(vP.xz,vP.xz);vP.y-=R*7.85e-8;vC=c;vP*=1.-m*min(.3,.6/length(vP)+.012);      // (the net of the ground is coarser than its maps: what lies on the rock is drawn a little nearer, or it would lie in it)
gl_Position=$vp*vec4(vP,1);}`, HG2 + SKY + CLIP + VIEW + WAT + G`
in vec4 vB;in vec2 vC;uniform float $lfz;
float wv(vec2 p,float t){return vn(p*vec2(1.6,.8)+vec2(0,t*.9))*.5+vn(p*vec2(4.3,2.6)+vec2(t*.3,t*1.7))*.28+vn(p*vec2(11.,8.)+vec2(0,t*3.))*.12;}
void main(){
  vec3 V=normalize(vP);float z=dot(vP,$F),t=$T.x,md=vB.w<8.?floor(vB.w*.5+.05):0.,dr=vB.w-2.*md,w=vB.z*.5;if(z>min(vB.z*(dr>.6?300.:90.)+300.,3650.)&&dr<.95||$lfz>.4&&vB.z<14.&&dr<.95)discard;vec2 q=vec2(vB.y,vB.x),u=gl_FragCoord.xy*$px;vec4 b=texture($l,u);if(b.a<z)discard;if(vB.z>14.&&dr<8.){float s_=dat(vP.xz+$cam.xz).x;if(s_>.05&&raw(vP.xz+$cam.xz)+s_>vP.y+$cam.y-1.2)discard;}
  float s=shd(vP,.05),op=opn(vP);vec3 sk=amb(vec3(0,1,0))*op;
  if(dr>8.){                                                        // a fall: strands, and comets with a sharp head and a long tail
    float fl=$flow,e=dr-9.,x=vB.y,v=t*20.-2.*sqrt(9.+20.*max(vB.x,0.)),W=vB.z*.5*mix(1.,.5,smoothstep(500.,2600.,z)*smoothstep(90.,40.,vB.z)),a=abs(x)/W,r=vn(vec2(x*.9+3.,v*.03)),d=0.;
    for(float k=0.;k<4.;k++){float c=.5+k*.75+k*k*.3,L=34./(1.+k*.7);vec2 q=vec2(x*c+r*1.6+k*7.3,v*(1.+.13*k)/L);float i=floor(q.x);vec4 h=rnd(ivec2(int(i),int(k)*9));float p=fract(q.y+h.x*7.),f=q.x-i-.5;d+=exp(-p*3.4)*smoothstep(0.,.05,p)*max(0.,1.-f*f*(3.2+p*2.))*(.5+.9*h.y)*.42;}
    d=mix(d*(.55+.9*vn(vec2(x*5.,v*.35)))+smoothstep(.35,.0,e)*.55*(.6+.6*r),.10+1.25*vn(vec2(x*min(.6,260./z)+3.,vB.x*.014-t*.22))*(.55+.9*vn(vec2(x*min(1.6,700./z)+9.,vB.x*.045-t*.7))),smoothstep(200.,1200.,z)*.85);
    {float H_=vB.x/max(e,.04);d*=mix(1.,.24,smoothstep(.08,.95,e)*smoothstep(70.,260.,H_)*smoothstep(39.,12.,vB.z));d*=mix(1.,smoothstep(.34,.60,vn(vec2(x*.30+5.,vB.x*.02))*.6+vn(vec2(x*1.05+9.,vB.x*.05))*.4)*(.35+.65*smoothstep(.02,.14,e)),.96*smoothstep(8.,14.,vB.z)*smoothstep(160.,80.,vB.z)*smoothstep(70.,35.,H_));}      // a thin fall from high up comes apart on the way, and little of it reaches the foot
    d*=smoothstep(1.,.30,a+(r-.5)*.9*(.3+e))*mix(.3,1.5,fl)*(1.-.35*e)*step(.02,fl);float A=(1.-exp(-d*2.6))*(1.-smoothstep(.93,1.,e)*.6);
    vec3 c=vec3(.90,.93,.96)*($sc*s*(.13+.16*max(0.,$li.y)+.5*hg2(dot(V,$li)))*(.65+.5*d)+sk*.95);vec4 f=air(vP/z,z);o=vec4(c*f.w+f.xyz,1)*A;return;}
  if(dr>.5){float a=abs(vB.y)/(w+.4)/(.5+.9*vn(vec2(vB.x*.045,w))),n=vn(q*vec2(2.,.5)+vec2(0,t*3.))*.6+vn(q*vec2(6.,1.6)+vec2(0,t*7.))*.4,A=smoothstep(1.1,.5,a+(n-.5)*.8)*smoothstep(.5,.72,dr)*clamp($flow*2.,.15,1.)*(.45+.55*n)*(.45+.95*vn(vec2(vB.y*9./(w+1.),vB.x*.03)));   // a cascade over rock
    vec4 f=air(vP/z,z);o=vec4(mix(b.rgb,vec3(.8,.84,.87)*($sc*s*.26+sk*.9)*(.6+.6*n)*f.w+f.xyz,A),b.a);if(dr>.72)return;b=o;}
  float sl=clamp(dr,0.,.6),e=.04+z*.004,a=wv(q,t),k=(.05+.9*sl)/(1.+z*.02),d=b.a-z;
  vec2 nn=vec2(a-wv(q+vec2(e,0),t),a-wv(q+vec2(0,e),t))/e*k,X=vec2(vC.y,-vC.x);vec3 N=normalize(vec3(X*nn.x+vC*nn.y,1.).xzy);
  vec2 fq=q*vec2(1.,.45)+vec2(0,t*.9);fq+=.55*vec2(vn(fq*.9+3.),vn(fq*.9+9.))-.27;float f1=abs(vn(fq*vec2(2.2,1.5))*2.-1.),f2=abs(vn(fq*vec2(5.3,3.1)+7.)*2.-1.),f3=vn(fq*vec2(17.,9.)),fm=(1.-f1)*.55+(1.-f2)*.33+f3*.24,ft=mix(1.04,.46,smoothstep(.02,.42,sl))-.10*smoothstep(.5,.1,d);
  if(md>.5)murk=md>1.5?7.:14.;vec3 c=wat(N,z,b,smoothstep(ft,ft+.22,fm)*(z<200.?1.:.8),f3,9.,md>1.5?vec3(.022,.012,.005):md>.5?vec3(.120,.076,.037):vec3(.014,.030,.026),.012+min(.06,z*.0002));
  float in_=smoothstep(.0,.10,d);vec4 f=air(vP/z,z);o=vec4(mix(b.rgb,c*f.w+f.xyz,in_),mix(b.a,z,step(.5,in_)));
}`);
// the mist at the foot of each fall: soft puffs, blown and thinned as they rise; with the sun behind you they carry a rainbow. And the breath of whales (that one knows where it is and how high)
const pS = prog(FALL + G`uniform mat4 $vp;uniform vec3 $R,$P;uniform vec4 $wind,$fa[24];uniform float $flow;out vec3 vP;out vec2 vU;out float vA;
void main(){int i=gl_InstanceID;vec4 f=$fa[(i/220)*2],h=$fa[(i/220)*2+1];vec4 r=rnd(ivec2(i,7)),q=rnd(ivec2(i,91));vec2 t=f.xz;float s_=1.,y_=f.y+f.w*(1.-r.w),lv=1.;if(f.w<.1){vec2 e=t+h.xy*h.z;lv=smoothstep(1.3,.45,length(vec2(raw(e+vec2(9,0))-raw(e-vec2(9,0)),raw(e+vec2(0,9))-raw(e-vec2(0,9))))/18.);vec2 o=lip(t,h.xy,h.z,h.w,f.y);{float g_=clamp((o.x-o.y)*.3,12.,70.);lv*=smoothstep(.95,.4,(raw(e)-raw(e+h.xy*g_))/g_);}s_=h.z*(1.-r.w);y_=fall_(t+h.xy*s_,s_,h.w,o.x);f=vec4(t+h.xy*h.z,o.y,max(o.x-o.y,0.)).xzyw;h.w=clamp(h.w/3.,.3,2.);}float l=5.+7.*r.x,p=fract($T.x/l+r.y),S=clamp(f.w*.11,1.2,34.)*(.35+p*1.3)*(.6+.8*q.x),k=clamp(f.w*.16,2.,46.),up=step(.72,q.w);
  vec3 c=vec3((q.y-.5)*k*1.5,p*p*k*1.1+k*.1,(q.z-.2)*k*1.6*(.4+p));c.xz=mat2(-h.y,h.x,h.x,h.y)*c.xz;c+=f.xyz+vec3($wind.x,.1,$wind.y)*p*l*2.2*min(1.,f.w/60.);c=mix(c,vec3(t+h.xy*s_,y_).xzy+vec3($wind.x,-.6,$wind.y)*p*l*1.6*min(1.,f.w/60.)+vec3(h.x,0,h.y)*(1.+p*f.w*.12),up);S*=mix(1.,.55,up);
  vec2 s=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;vU=s;vA=smoothstep(0.,.15,p)*pow(1.-p,1.4)*clamp($flow*1.5,.05,1.)*clamp(f.w/90.*h.w,.12,1.)*mix(.16,.09,up)*lv;vP=c-$cam+(normalize($R)*s.x+normalize($P)*s.y)*S;gl_Position=f.w<1.?vec4(2,2,2,1):$vp*vec4(vP,1);}`, HG2 + SKY + VIEW + G`
in vec3 vP;in vec2 vU;in float vA;uniform sampler2D $l;out vec4 o;
void main(){float z=dot(vP,$F),d=texture($l,gl_FragCoord.xy*$px).a,l=dot(vU,vU);if(l>1.)discard;vec3 V=normalize(vP);float a=vA*(1.-l)*(1.-l)*clamp((d-z)/6.,0.,1.)*smoothstep(.5,8.,z)*(.6+.8*vn(vU*2.+vP.xy*.1));
  float s=shd(vP,.2),c=degrees(acos(clamp(dot(V,-$li),-1.,1.))),x=(c-40.4)/1.9;vec3 b=vec3(exp(-sq((x-.82)*3.6)),exp(-sq((x-.52)*3.8)),exp(-sq((x-.2)*3.6)));x=(c-53.5)/-3.2;b+=.35*vec3(exp(-sq((x-.82)*3.6)),exp(-sq((x-.52)*3.8)),exp(-sq((x-.2)*3.6)));
  o=vec4((vec3(.92,.95,.98)*($sc*s*(.10+hg2(dot(V,$li))*.9)+amb(vec3(0,1,0))*.8)+$sc*s*b*.30)*a,a);}`);
const FA = U.$fa = new Float32Array(96); export const spray = () => { const C = U.$cam, L = Flow.falls.map((f) => [hypot(f.x - C[0], f.z - C[2]), f]).filter((a) => a[0] < 25 * a[1].h + 200).sort((a, b) => a[0] - b[0]).slice(0, Flow.falls.length > 20 ? 9 : 6), B = Flow.blow || []; if (!L.length && !B.length || U.$flow < .03 || made !== Flow.n) return; FA.fill(0); B.map((b, i) => FA.set(b, (L.length + i) * 8)); L.map(([, f], i) => FA.set([f.tx, f.top, f.tz, 0, f.dx, f.dz, f.S, f.w], i * 8)); g.enable(3042); g.blendFuncSeparate(1, 771, 0, 1); U.$l = T.t[3]; use(pS); g.bindVertexArray(null); g.drawArraysInstanced(5, 0, 4, (L.length + B.length) * 220); g.disable(3042); };
export const water = (still, lo) => { if (made !== Flow.n) build(); const { x, w, h } = T.t[3]; g.bindFramebuffer(36008, T.f[1].f); g.bindFramebuffer(36009, T.f[2].f); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, 16384, 9728); to(T.f[2]); g.enable(2929); g.depthMask(false); g.disable(2884); U.$l = T.t[3]; if (still) nets(pN, lo, 9); if (ni) use(pW), g.bindVertexArray(va), g.drawElements(4, nr, 5125, 0), g.enable(3042), g.blendFuncSeparate(1, 771, 0, 1), g.drawElements(4, ni - nr, 5125, nr * 4), g.disable(3042); g.bindVertexArray(null); g.depthMask(true); g.disable(2929); };
