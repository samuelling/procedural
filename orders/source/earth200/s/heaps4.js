// Clouds with bodies. Heaps of cloud are walked through step by step, once for every direction in which one may look, and what the eye
// would find there is kept as a picture of the whole sky. There are two: while one is shown the next is made, a tile at a time, so that no frame has much to do.
// A picture stays right while the wind carries the clouds and one walks about: it is looked up by the place among the clouds, and not by the direction
import { g, G, U, prog, tex, fbo, to, quad, mips, phone, lite } from './gl.js'; import { An } from './land4.js'; import { min, max, floor, abs, hypot, cl } from './math.js';
const W = [lite ? 3072 : 4096, 2048, 1536][phone], H = [lite ? 576 : 768, 384, 320][phone], NX = 16, NY = [8, 6, 4][phone], HP = 163840, N3 = 64;
U.$cdm = tex(1, 1, 32856, 2); U.$hp = tex(1, 1, 33321); U.$cd0 = [0, 0, 1, 0]; U.$cd1 = [0, 0, 1, 0]; U.$cdw = [0, 0, 0, 0];
// billows: cells within cells, sixty-four points to a side, and they fit on to themselves
const NOISE = G`uniform float $zz;out vec4 o;vec4 r3(ivec3 c,int n){c=(c%n+n)%n;return rnd(ivec2(c.x+c.z*29,c.y+c.z*53)+n*7);}
float cel(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);float m=9.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec3 k=ivec3(x,y,z);vec3 d=vec3(k)+r3(i+k,n).xyz-f;m=min(m,dot(d,d));}return 1.-min(1.,sqrt(m));}
float val(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*(3.-2.*f);float s=0.;for(int k=0;k<8;k++){ivec3 e=ivec3(k&1,k>>1&1,k>>2);vec3 w=mix(1.-f,f,vec3(e));s+=w.x*w.y*w.z*r3(i+e,n).w;}return s;}
void main(){vec3 p=vec3(gl_FragCoord.xy,$zz+.5)/64.;float a=cel(p,4),b=cel(p,8),c=cel(p,16);o=vec4(a*.58+b*.28+c*.14,val(p,4)*.5+val(p,8)*.3+val(p,16)*.2,b*.62+c*.38,1);}`;
// where a heap stands and how high it reaches there, for a hundred and sixty kilometres, over and over
const MAP = G`uniform vec4 $hv;out vec4 o;vec4 rp(ivec2 c,int n,int s){c=(c%n+n)%n;return rnd(c+ivec2(s*37,s*11));}
float pv(vec2 p,int n,int s){ivec2 i=ivec2(floor(p));vec2 f=p-vec2(i);f=f*f*(3.-2.*f);return mix(mix(rp(i,n,s).x,rp(i+ivec2(1,0),n,s).x,f.x),mix(rp(i+ivec2(0,1),n,s).x,rp(i+1,n,s).x,f.x),f.y);}
void main(){vec2 x=gl_FragCoord.xy/1024.;float fl=pv(x*12.,12,3)*.5+pv(x*26.,26,5)*.32+pv(x*60.,60,7)*.18,t=0.;
  for(int s=0;s<2;s++){int n=s==0?64:150;vec2 p=x*float(n);p+=(vec2(pv(p*2.,n*2,11),pv(p*2.,n*2,13))-.5)*.5+(vec2(pv(p*5.,n*5,15),pv(p*5.,n*5,19))-.5)*.16;ivec2 i=ivec2(floor(p));vec2 f=p-vec2(i);
    for(int y=-1;y<2;y++)for(int k=-1;k<2;k++){ivec2 e=ivec2(k,y);vec4 r=rp(i+e,n,17+s*4);float c=$hv.x*(.25+1.7*smoothstep(.36,.64,fl)),q=smoothstep(0.,.30,c-r.w);if(q<=0.)continue;
      vec2 d=vec2(e)+.2+.6*r.xy-f;float a=r.y*6.28,R=(s==0?mix(.20,.62,r.z*r.z*.7+.3*r.x):mix(.16,.40,r.z))*mix(.55,1.,q);d=mat2(cos(a),sin(a),-sin(a),cos(a))*d*vec2(1.,1.2+.6*r.z);float h=1.-dot(d,d)/(R*R);
      if(h>0.)t=max(t,pow(h,.45)*(s==0?mix(.26,1.,r.z*r.z*.6+.4*r.x):mix(.09,.24,r.y))*mix(.6,1.,q)*$hv.y);}}
  o=vec4(t);}`;
// what the eye finds in one direction: how much of the sun's light comes from there, of the sky's, of the ground's, and how much of what is behind is hidden
const WALK = G`uniform vec3 $lj;uniform highp sampler3D $w3;uniform sampler2D $hp;uniform vec4 $cj,$ck;
const float TOP=1700.;
float hg3(float c,float k){return (1.-k*k)/pow(1.+k*k-2.*k*c,1.5);}
float den(vec3 q,float m,float fi){float h=q.y/TOP;if(h<0.)return 0.;float n=textureLod($w3,vec3(q.x,q.y*.9,q.z)/2300.,0.).x,s=m-h+(n-.60)*.62*smoothstep(.0,.22,m);if(s<-.05)return 0.;
  if(fi>0.){vec4 e=textureLod($w3,vec3(q.x,q.y,q.z)/610.+.37,0.);s-=(.62-e.x)*.20*fi;e=textureLod($w3,vec3(q.z,q.x,q.y)/170.,0.);s-=(.58-e.z)*.065*fi;}
  return smoothstep(0.,.11,s)*smoothstep(-.004,.035,h+(n-.6)*.03)*mix(.55,1.,smoothstep(0.,.35,h));}
float hm(vec2 x,float l){return textureLod($hp,x/163840.,l).x;}
out vec4 o;void main(){vec2 u=gl_FragCoord.xy/$ck.xy;float a=(u.x-.5)*6.28318,e=pow(u.y,1.42857)*1.5808-.01;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e)),A=vec3(0);float T=1.,c=dot(d,$lj),k=(1.-d.y*d.y)/(2.*($re+$cj.w)),D0=$cj.z,
  t=2.*D0/(d.y+sqrt(d.y*d.y+4.*k*D0)),t1=min(2.*(D0+TOP)/(d.y+sqrt(d.y*d.y+4.*k*(D0+TOP))),1.9e5),p0=mix(hg3(c,.78),hg3(c,-.18),.5),p1=mix(hg3(c,.42),hg3(c,-.10),.5);
  float far=t,j0=ign(1.);t+=j0*max(70.,t*.011)*.7;if(far<1.8e5)for(int i=0;i<150;i++){if(t>t1||T<.015)break;float b=max(70.,t*.011),h=t*d.y+t*t*k-D0,l=max(0.,log2(b/110.));vec2 x=$cj.xy+d.xz*t;float m=hm(x,l);
    if(m<.004||m*1.2*TOP+80.<h){t+=b*(m<.004?1.5:1.);continue;}float s=b*.30,q=den(vec3(x.x,h,x.y),m,smoothstep(3e4,8e3,t));
    if(q>.003){float ta=0.,w=24.,z=0.,jt_=.12+.76*fract(j0+float(i)*.618);vec3 Q=vec3(x.x,h,x.y);for(int j=0;j<9;j++){vec3 p=Q+$lj*(z+w*jt_);ta+=den(p,hm(p.xz,l),j<3?.6:0.)*w;z+=w;w*=1.5;}ta*=$ck.z;float op=den(Q+vec3(0,55,0),hm(Q.xz,l),.6)+1.6*den(Q+vec3(30,150,20),hm(Q.xz,l),0.);
      float f=exp(-q*$ck.z*s),H=clamp(h/(m*TOP+60.),0.,1.);vec3 L=vec3(.62*p0*exp(-ta)+.42*p1*exp(-ta*.30)+.34*exp(-ta*.075),mix(.34,1.,exp(-op*.9))*mix(.55,1.,H),mix(1.,.18,smoothstep(0.,.5,H)));A+=T*(1.-f)*L;T*=f;}
    t+=s;}
  // thin veils of ice, high over the heaps
  if(d.y>.02){float z=(9e3-$cj.w+$cj.z*.0)/max(d.y+.02,.03);vec2 x=($cj.xy+d.xz*z)/2.1e4,w=x+.5*vec2(vn(x*1.3+5.),vn(x*1.3+19.))+.17*vec2(vn(x*4.1+3.),vn(x*4.1+11.));float q=fb(vec2(w.x*1.1+w.y*.7,w.y*3.1-w.x*1.3)*1.6)*.6+.4*fb(vec2(w.x*5.+w.y*2.,w.y*17.-w.x*6.)),v=$ck.w*smoothstep(.46,.86,q)*smoothstep(.02,.16,d.y)*smoothstep(.40,.62,vn(x*.8+3.)+.15);A+=T*v*vec3(.75+.30*p1,.75,.1);T*=1.-v;}
  o=sqrt(clamp(vec4(A*vec3(.25,1,1),1.-T),0.,1.))+(rnd(ivec2(gl_FragCoord.xy)).x-.5)/255.;}`;
let pN, pM, pW_, FN, FM, FD, W3, tk = 0; const make = () => {
  pN = prog(0, NOISE); pM = prog(0, MAP); pW_ = prog(0, WALK); const x = g.createTexture(); g.bindTexture(32879, x); g.texStorage3D(32879, 1, 32856, N3, N3, N3); g.texParameteri(32879, 10241, 9729); g.texParameteri(32879, 10240, 9729); W3 = { x, t: 32879, w: N3, h: N3 };
  for (let i = 0; i < N3; i++) { const f = fbo([W3], 0, i); U.$zz = i; to(f); quad(pN); g.deleteFramebuffer(f.f); } U.$w3 = W3;
  U.$hp = tex(1024, 1024, 33321, 0, 9); FM = fbo([U.$hp]); U.$cdm = tex(W, H, 32856, 2, 1, 1); g.texParameteri(35866, 10242, 10497); FD = [0, 1].map((i) => fbo([U.$cdm], 0, i)); };
// where among the clouds the eye is: the wind carries them, and the net of places may be laid out anew
let ox = 0, oz = 0, la = 0, lo = 0, P = null, t0 = 0, cur = -1, job = null, age = 0, key = '', fade = 1, wt = 0, F0 = 0; const mod = (v) => ((v % HP) + HP) % HP, near = (v) => v - HP * Math.round(v / HP);
export const forgetHeaps = () => { cur = -1; job = null; wt = 0; };
// cover: how much of the sky; under: whether the eye is below them, and they are wanted; veil: how thick the ice clouds
export const heaps = (dt, t, C, cover, under, tall, veil, Lt, now) => {
  if (P && (An.la !== la || An.lo !== lo)) ox += P[0] - C[0], oz += P[2] - C[2]; la = An.la; lo = An.lo; P = C; ox += 9 * (t - t0); oz += 3.4 * (t - t0); t0 = t; ox = mod(ox); oz = mod(oz); 
  const show = (w) => { wt = w; U.$cdw = [w, 0, 0, 0]; }; if (!under) { if (wt > 0 && cur >= 0) show(max(0, wt - dt * 1.5)); else show(0), job = null, cur = -1; if (!wt) return; }
  if (!W3) make(); const X = U.$cx = [mod(C[0] + ox), mod(C[2] + oz)], D0 = U.$ch0 - C[1], L = U.$hli = Lt, k = Math.round(cover * 100) + ',' + Math.round(tall * 20);
  if (D0 < 250) { show(0); cur = -1; job = null; return; }
  if (k !== key) { key = k; U.$hv = [cover, tall, 0, 0]; to(FM); quad(pM); mips(U.$hp); job = null; age = 99; }
  const off = (q) => hypot(near(X[0] - q.A[0]), near(X[1] - q.A[1])) / D0 + abs(Math.log(D0 / q.D)) * 1.5, turned = (q) => Math.acos(cl(q.L[0] * L[0] + q.L[1] * L[1] + q.L[2] * L[2], -1, 1)); if (cur >= 0 && off(shown[cur]) > 4) cur = -1, show(0), job = null;
  age += dt; const late = cur < 0 ? 9 : max(off(shown[cur]) * 3, turned(shown[cur]) * 50, age > 90 ? 3 : 0);
  if (!job && (cur < 0 || fade >= 1) && (cur < 0 || age > 9 || late > 1 && age > .3)) { const yaw = Math.atan2(U.$F[0], -U.$F[2]) / 2 / Math.PI + .5, T = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let a = abs((i + .5) / NX - yaw); a = min(a, 1 - a); T.push([a * NX + (j > NY * .6 ? 2.5 : 0), i, j]); } T.sort((a, b) => a[0] - b[0]); job = { k: cur === 0 ? 1 : 0, A: X, D: D0, y: C[1], L: L.slice(), T, v: veil }; }
  if (job) { U.$cj = [...job.A, job.D, job.y]; U.$ck = [W, H, .055, job.v]; U.$lj = job.L; tk += now ? 999 : cur < 0 ? 6 : late > 3 ? 4 : late > 1 ? 1.5 : .5; to(FD[job.k]); g.disable(2929); g.enable(3089); for (; tk >= 1 && job.T.length; tk--) { const [, i, j] = job.T.shift(); g.scissor(i * W / NX, j * H / NY, W / NX, H / NY); quad(pW_); } g.disable(3089); tk = min(tk, 1); if (!job.T.length) { shown[job.k] = job; fade = cur < 0 ? 1 : 0; cur = job.k; job = null; age = 0; } }
  if (cur < 0) return; fade = min(1, fade + dt / (late > 1 ? .5 : 1.6)); show(under ? min(1, wt + dt * 1.3) : wt); [0, 1].map((i) => { const q = shown[i], w = i === cur ? fade : q ? 1 - fade : 0, v = q ? [X[0] - near(X[0] - q.A[0]), X[1] - near(X[1] - q.A[1]), q.D, w] : [0, 0, 1, 0]; if (i) U.$cd1 = v; else U.$cd0 = v; });
}; const shown = [null, null]; U.$cx = [0, 0]; U.$hli = [0, 1, 0]; U.$hsc = [1, 1, 1]; U.$lj = [0, 1, 0]; U.$hv = [0, 1, 0, 0]; U.$cj = [0, 0, 1, 0]; U.$ck = [1, 1, 0, 0]; U.$zz = 0;
