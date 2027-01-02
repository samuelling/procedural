// Clouds with bodies. Heaps of cloud are walked through step by step, once for every direction in which one may look, and what the eye
// would find there is kept as a picture of the whole sky. There are two: while one is shown the next is made, a tile at a time, so that no frame has much to do.
// A picture stays right while the wind carries the clouds and one walks about: it is looked up by the place among the clouds, and not by the direction
import { g, G, U, prog, tex, fbo, to, quad, mips, phone, lite } from './gl.js'; import { An } from './land4.js'; import { min, max, floor, abs, hypot, cl, cos, sin } from './math.js';
const W = [lite ? 3072 : 4096, 2048, 1536][phone], H = [lite ? 576 : 768, 384, 320][phone], NX = 16, NY = [8, 6, 4][phone], HP = 163840, N3 = 64;
U.$cdm = tex(1, 1, 32856, 2); U.$hp = tex(1, 1, 32856); U.$cd0 = [0, 0, 1, 0]; U.$cd1 = [0, 0, 1, 0]; U.$cdw = [0, 0, 0, 0];
// billows: cells within cells, sixty-four points to a side, and they fit on to themselves
const NOISE = G`uniform float $zz;out vec4 o;vec4 r3(ivec3 c,int n){c=(c%n+n)%n;return rnd(ivec2(c.x+c.z*29,c.y+c.z*53)+n*7);}
float cel(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);float m=9.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec3 k=ivec3(x,y,z);vec3 d=vec3(k)+r3(i+k,n).xyz-f;m=min(m,dot(d,d));}return 1.-min(1.,sqrt(m));}
float val(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*(3.-2.*f);float s=0.;for(int k=0;k<8;k++){ivec3 e=ivec3(k&1,k>>1&1,k>>2);vec3 w=mix(1.-f,f,vec3(e));s+=w.x*w.y*w.z*r3(i+e,n).w;}return s;}
void main(){vec3 p=vec3(gl_FragCoord.xy,$zz+.5)/64.;float a=cel(p,4),b=cel(p,8),c=cel(p,16);o=vec4(a*.58+b*.28+c*.14,val(p,4)*.5+val(p,8)*.3+val(p,16)*.2,b*.62+c*.38,1);}`;
// where clouds stand, for a hundred and sixty kilometres, over and over: how high they reach there (of 1,700 metres), how high their foot lies (of 425), how ragged they are.
// hv: how much of the sky, how tall they may grow, how many of them are flat, how much lies in banks; hw: what the day has drawn by lot, which way the banks run, how many are towers
const MAP = G`uniform vec4 $hv,$hlot;out vec4 o;vec4 rp(ivec2 c,ivec2 n,int s){c=(c%n+n)%n;return rnd(c+ivec2(s*37+int($hlot.x),s*11+int($hlot.y)));}
float pu(vec2 p,ivec2 n,int s){ivec2 i=ivec2(floor(p));vec2 f=p-vec2(i);f=f*f*(3.-2.*f);return mix(mix(rp(i,n,s).x,rp(i+ivec2(1,0),n,s).x,f.x),mix(rp(i+ivec2(0,1),n,s).x,rp(i+1,n,s).x,f.x),f.y);}
float pv(vec2 p,int n,int s){return pu(p,ivec2(n),s);}
// round heads, side by side, each as high as it likes
float hd(vec2 p,ivec2 n,int s){ivec2 i=ivec2(floor(p));vec2 f=p-vec2(i);float m=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 e=ivec2(x,y);vec4 r=rp(i+e,n,s);vec2 d=vec2(e)+.1+.8*r.xy-f;float R=.50+.50*r.z,h=1.-dot(d,d)/(R*R);if(h>0.)m=max(m,sqrt(h)*(.40+.60*r.w));}return m;}
void main(){vec2 x=gl_FragCoord.xy/1024.;if($hlot.z>.5)x=x.yx;float fl=pv(x*12.,12,3)*.5+pv(x*26.,26,5)*.32+pv(x*60.,60,7)*.18,l1=hd(x*210.,ivec2(210),31),l2=hd(x*400.,ivec2(400),33),t=0.,b=.17*(pv(x*40.,40,41)*.6+pv(x*110.,110,43)*.4),g=.3;
  for(int s=0;s<2;s++){int n=s==0?64:150;vec2 p=x*float(n);p+=(vec2(pv(p*2.,n*2,11),pv(p*2.,n*2,13))-.5)*.62+(vec2(pv(p*5.,n*5,15),pv(p*5.,n*5,19))-.5)*.22;ivec2 i=ivec2(floor(p));vec2 f=p-vec2(i);
    for(int y=-1;y<2;y++)for(int k=-1;k<2;k++){ivec2 e=ivec2(k,y);vec4 r=rp(i+e,ivec2(n),17+s*4),z=rp(i+e,ivec2(n),18+s*4);float c=$hv.x*(1.-.55*$hv.w)*(.42+2.3*smoothstep(.34,.60,fl)),q=smoothstep(0.,.16,c-r.w);if(q<=0.)continue;
      bool F=z.x<$hv.z,W=!F&&s==0&&z.x>1.-$hlot.w;float a=r.y*6.28,R=(s==0?mix(.24,.72,r.z*r.z*.6+.4*z.z):mix(.20,.50,r.z))*mix(.6,1.,q);vec2 d=vec2(e)+.2+.6*r.xy-f;d=mat2(cos(a),sin(a),-sin(a),cos(a))*d*vec2(1.,1.15+1.5*z.w*z.w)/R;float h=1.-dot(d,d),v;if(h<=0.)continue;
      if(F)v=min(pow(h,.24)*mix(.095,.225,z.y)*(s==0?1.:.8)*(.50+.66*l2),R*(s==0?1.3:.50));                                    // flat ones, as on any fair day
      else if(W){vec2 w=d-vec2(.9*z.z-.45,.5*z.w-.25);float u=1.-dot(w,w)/.22;v=pow(h,.32)*mix(.13,.24,z.y)*(.45+.75*l2);if(u>0.)v=max(v,min(mix(.62,1.05,z.y)*$hv.y,R*2.3)*pow(u,.34)*(.62+.42*l1));}        // a broad foot, and somewhere on it a tower
      else v=pow(h,.34)*(s==0?mix(.15,.50,z.y*z.y*.6+.4*r.x):mix(.07,.20,z.y))*$hv.y*(.26+.90*l1)*(.66+.46*l2),v=min(v,R*(s==0?1.6:.60)*(.7+.3*l2));
      v*=mix(.6,1.,q);if(v>t)t=v,g=mix(.95,.12,q*(.45+.55*z.z));}}
  // banks: cobbles and rolls, with lanes of sky between them
  if($hv.w>0.){float k=pu(x*vec2(5,9),ivec2(5,9),51)*.55+pu(x*vec2(17,30),ivec2(17,30),53)*.30+pu(x*vec2(50,80),ivec2(50,80),57)*.15,m=smoothstep(.70-.36*$hv.w,.84-.36*$hv.w,k);if(m>0.){vec2 w=x+(vec2(pv(x*30.,30,61),pv(x*30.,30,63))-.5)*.016;float c=hd(w*vec2(58,128),ivec2(58,128),55)*.6+.4*hd(w*vec2(150,260),ivec2(150,260),59),v=m*(.035+.145*smoothstep(.22,.85,c))*smoothstep(.20,.44,c);if(v>t)t=v,g=.4,b+=.10;}}
  o=vec4(t,b,g,1);}`;
// what the eye finds in one direction: how much of the sun's light comes from there, of the sky's, of the ground's, and how much of what is behind is hidden
const WALK = G`uniform vec3 $lj;uniform highp sampler3D $w3;uniform sampler2D $hp;uniform vec4 $cj,$ck,$hsk,$hlot;
const float TOP=1700.;
float hg3(float c,float k){return (1.-k*k)/pow(1.+k*k-2.*k*c,1.5);}
float den(vec3 q,vec4 M,float fi){float h=q.y/TOP-M.y*.25,t=M.x-M.y*.25;if(h<-.03||t<=0.)return 0.;float n=textureLod($w3,vec3(q.x,q.y*.9,q.z)/2300.,0.).x,s=t-h+(n-.60)*min(.62*smoothstep(0.,.22,t),t*(1.1+1.3*M.z));if(s<-.05)return 0.;
  vec4 e=vec4(.6);if(fi>0.){e=textureLod($w3,vec3(q.x,q.y,q.z)/610.+.37,0.);s-=(.62-e.x)*mix(.17,.32,M.z)*fi;e=textureLod($w3,vec3(q.z,q.x,q.y)/170.,0.);s-=(.58-e.z)*mix(.065,.11,M.z)*fi;}
  return smoothstep(0.,.10,s)*smoothstep(-.012,.045,h+(n-.6)*.07+(e.z-.58)*.05*M.z)*mix(.55,1.,smoothstep(0.,.35,h))*(1.-.45*M.z*M.z);}
vec4 hm(vec2 x,float l){return textureLod($hp,x/163840.,l);}
// the field of small puffs: cells in a thin layer, as thick as g says
float pf(vec3 q,float g){float y=q.y/320.;vec4 a=textureLod($w3,vec3(q.x,q.y*1.2,q.z)/1350.+.21,0.),b=textureLod($w3,vec3(q.z,q.y,q.x)/520.+.7,0.);return smoothstep(0.,.20,a.x*.70+b.z*.30-mix(1.02,.50,g)-.24*sq(y*2.-.8));}
out vec4 o;void main(){vec2 u=gl_FragCoord.xy/$ck.xy;float a=(u.x-.5)*6.28318,e=pow(u.y,1.42857)*1.5808-.01;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e)),A=vec3(0);float T=1.,c=dot(d,$lj),k=(1.-d.y*d.y)/(2.*($re+$cj.w)),D0=$cj.z,
  t=2.*D0/(d.y+sqrt(d.y*d.y+4.*k*D0)),t1=min(2.*(D0+TOP*1.15)/(d.y+sqrt(d.y*d.y+4.*k*(D0+TOP*1.15))),1.9e5),p0=mix(hg3(c,.78),hg3(c,-.18),.5),p1=mix(hg3(c,.42),hg3(c,-.10),.5);
  float far=t,j0=ign(1.);t+=j0*max(70.,t*.011)*.7;if(far<1.8e5)for(int i=0;i<150;i++){if(t>t1||T<.015)break;float b=max(70.,t*.011),h=t*d.y+t*t*k-D0,l=max(0.,log2(b/110.));vec2 x=$cj.xy+d.xz*t,w_;vec4 m=hm(x,l+1.6);if(m.x<.003||m.x*2.5*TOP+150.<h||h<-20.){t+=b*(m.x<.003?1.5:1.);continue;}
    w_=(textureLod($w3,vec3(x.x,h*.9,x.y)/1250.+.43,0.).yx-vec2(.5,.56))*460.*exp2(-.5*l);m=hm(x+w_,l);if(m.x<.004||m.x*1.2*TOP+80.<h||h<m.y*425.-60.){t+=b*.6;continue;}float s=b*.30,q=den(vec3(x.x,h,x.y),m,smoothstep(3e4,8e3,t));
    if(q>.003){float ta=0.,w=24.,z=0.,jt_=.12+.76*fract(j0+float(i)*.618);vec3 Q=vec3(x.x,h,x.y);for(int j=0;j<9;j++){vec3 p=Q+$lj*(z+w*jt_);ta+=den(p,hm(p.xz+w_,l),j<3?.6:0.)*w;z+=w;w*=1.5;}ta*=$ck.z;float op=den(Q+vec3(0,55,0),m,.6)+1.6*den(Q+vec3(30,150,20),m,0.);
      float f=exp(-q*$ck.z*s),H=clamp((h-m.y*425.)/((m.x-m.y*.25)*TOP+60.),0.,1.);vec3 L=vec3(.62*p0*exp(-ta)+.42*p1*exp(-ta*.30)+.34*exp(-ta*.075),mix(.34,1.,exp(-op*.9))*mix(.55,1.,H),mix(1.,.18,smoothstep(0.,.5,H)));A+=T*(1.-f)*L;T*=f;}
    t+=s;}
  // higher up a field of small puffs, in patches and waves
  if($hsk.x>0.&&d.y>.012&&T>.02){float D4=D0+2300.,z=2.*D4/(d.y+sqrt(d.y*d.y+4.*k*D4)),sl=d.y+2.*k*z,fi=smoothstep(9e4,2.2e4,z);vec2 x=$cj.xy*.7+d.xz*z+$hlot.xy*977.,r=vec2($hsk.z,$hsk.w);
    float g=smoothstep(.66-.24*$hsk.x,.92-.24*$hsk.x,fb(x/1.3e4+3.)*.75+.25*fb(x/3.1e3+9.));if(g>0.){g*=mix(1.,.55+.45*sin(dot(x,r)/210.+5.*vn(x/4200.)),.55*smoothstep(.35,.65,vn(x/9e3+5.)));float s=320./max(sl,.06)/9.;for(int i=0;i<9;i++){float y=(float(i)+fract(j0+float(i)*.618))*35.5;vec3 Q=vec3(x.x+d.x*y/sl,y,x.y+d.z*y/sl);float q=mix(.30*g,pf(Q,g),fi);if(q<.01)continue;float ta=(pf(Q+$lj*60.,g)*60.+pf(Q+$lj*165.,g)*130.)*.016,f=exp(-q*.0075*s);
      A+=T*(1.-f)*vec3(.62*p0*exp(-ta)+.42*p1*exp(-ta*.30)+.34*exp(-ta*.075),.55+.45*y/320.,.5-.3*y/320.);T*=f;}}}
  // threads of ice, highest of all: long fibres in the wind up there, hooked where they fall out of it
  if(d.y>.02&&$ck.w>0.){float z=8.5e3/(d.y+.05);vec2 x=($cj.xy*.4+d.xz*z)/2.6e4+$hlot.yx*.37,r=vec2($hsk.z,$hsk.w);x=vec2(dot(x,r),dot(x,vec2(-r.y,r.x)));vec2 w=x+.15*vec2(vn(x*.9+5.),vn(x*.9+19.))+.012*vec2(vn(x*7.1+3.),vn(x*7.1+11.));w.y+=.05*sq(vn(vec2(x.x*1.6+7.,x.y*1.1)));
    float e_=smoothstep(.06,.34,d.y),n=vn(vec2(w.y*23.,w.x*1.3+3.)),g=smoothstep(.47,.84,fb(vec2(x.x*1.3+.35*n,x.y*2.1)+11.)+.08*(n-.5)),q=fb(vec2(w.x*4.5,w.y*30.))*.40+.30*mix(.5,fb(vec2(w.x*9.+4.,w.y*88.)),e_)+.30*fb(w*vec2(6.,11.)+2.),v=min(.55,$ck.w*.60*g*(.30*smoothstep(.25,.6,q)+.70*smoothstep(.40,.82,q))*smoothstep(.02,.16,d.y));A+=T*v*vec3(.75+.30*p1,.75,.1);T*=1.-v;}
  o=sqrt(clamp(vec4(A*vec3(.25,1,1),1.-T),0.,1.))+(rnd(ivec2(gl_FragCoord.xy)).x-.5)/255.;}`;
let pN, pM, pW_, FN, FM, FD, W3, tk = 0; const make = () => {
  pN = prog(0, NOISE); pM = prog(0, MAP); pW_ = prog(0, WALK); const x = g.createTexture(); g.bindTexture(32879, x); g.texStorage3D(32879, 1, 32856, N3, N3, N3); g.texParameteri(32879, 10241, 9729); g.texParameteri(32879, 10240, 9729); W3 = { x, t: 32879, w: N3, h: N3 };
  for (let i = 0; i < N3; i++) { const f = fbo([W3], 0, i); U.$zz = i; to(f); quad(pN); g.deleteFramebuffer(f.f); } U.$w3 = W3;
  U.$hp = tex(1024, 1024, 32856, 0, 9); FM = fbo([U.$hp]); U.$cdm = tex(W, H, 32856, 2, 1, 1); g.texParameteri(35866, 10242, 10497); FD = [0, 1].map((i) => fbo([U.$cdm], 0, i)); };
// where among the clouds the eye is: the wind carries them, and the net of places may be laid out anew
let ox = 0, oz = 0, la = 0, lo = 0, P = null, t0 = 0, cur = -1, job = null, age = 0, key = '', fade = 1, wt = 0, F0 = 0; const mod = (v) => ((v % HP) + HP) % HP, near = (v) => v - HP * Math.round(v / HP);
export const forgetHeaps = () => { cur = -1; job = null; wt = 0; };
// cover: how much of the sky; under: whether the eye is below them, and they are wanted; veil: how thick the ice clouds; K: what sort of sky it is (skyOf in main4.js)
export const heaps = (dt, t, C, cover, under, tall, veil, Lt, now, K) => {
  if (P && (An.la !== la || An.lo !== lo)) ox += P[0] - C[0], oz += P[2] - C[2]; la = An.la; lo = An.lo; P = C; ox += 9 * (t - t0); oz += 3.4 * (t - t0); t0 = t; ox = mod(ox); oz = mod(oz); 
  const show = (w) => { wt = w; U.$cdw = [w, 0, 0, 0]; }; if (!under) { if (wt > 0 && cur >= 0) show(max(0, wt - dt * 1.5)); else show(0), job = null, cur = -1; if (!wt) return; }
  if (!W3) make(); const X = U.$cx = [mod(C[0] + ox), mod(C[2] + oz)], D0 = U.$ch0 - C[1], L = U.$hli = Lt, k = Math.round(cover * 50) + ',' + Math.round(tall * 12) + ',' + K.n;
  if (D0 < 250) { show(0); cur = -1; job = null; return; }
  if (k !== key) { key = k; U.$hv = [cover, tall, K.f, K.b]; U.$hlot = [...K.s, K.x, K.w]; to(FM); quad(pM); mips(U.$hp); job = null; age = 99; }
  const off = (q) => hypot(near(X[0] - q.A[0]), near(X[1] - q.A[1])) / D0 + abs(Math.log(D0 / q.D)) * 1.5, turned = (q) => Math.acos(cl(q.L[0] * L[0] + q.L[1] * L[1] + q.L[2] * L[2], -1, 1)); if (cur >= 0 && off(shown[cur]) > 4) cur = -1, show(0), job = null;
  age += dt; const late = cur < 0 ? 9 : max(off(shown[cur]) * 3, turned(shown[cur]) * 50, age > 90 ? 3 : 0);
  if (!job && (cur < 0 || fade >= 1) && (cur < 0 || age > 9 || late > 1 && age > .3)) { const yaw = Math.atan2(U.$F[0], -U.$F[2]) / 2 / Math.PI + .5, T = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let a = abs((i + .5) / NX - yaw); a = min(a, 1 - a); T.push([a * NX + (j > NY * .6 ? 2.5 : 0), i, j]); } T.sort((a, b) => a[0] - b[0]); job = { k: cur === 0 ? 1 : 0, A: X, D: D0, y: C[1], L: L.slice(), T, v: veil }; }
  if (job) { U.$cj = [...job.A, job.D, job.y]; U.$ck = [W, H, .055, job.v]; U.$hsk = [K.a, 0, cos(K.r), sin(K.r)]; U.$lj = job.L; tk += now ? 999 : cur < 0 ? 6 : late > 3 ? 4 : late > 1 ? 1.5 : .5; to(FD[job.k]); g.disable(2929); g.enable(3089); for (; tk >= 1 && job.T.length; tk--) { const [, i, j] = job.T.shift(); g.scissor(i * W / NX, j * H / NY, W / NX, H / NY); quad(pW_); } g.disable(3089); tk = min(tk, 1); if (!job.T.length) { shown[job.k] = job; fade = cur < 0 ? 1 : 0; cur = job.k; job = null; age = 0; } }
  if (cur < 0) return; fade = min(1, fade + dt / (late > 1 ? .5 : 1.6)); show(under ? min(1, wt + dt * 1.3) : wt); [0, 1].map((i) => { const q = shown[i], w = i === cur ? fade : q ? 1 - fade : 0, v = q ? [X[0] - near(X[0] - q.A[0]), X[1] - near(X[1] - q.A[1]), q.D, w] : [0, 0, 1, 0]; if (i) U.$cd1 = v; else U.$cd0 = v; });
}; const shown = [null, null]; U.$cx = [0, 0]; U.$hli = [0, 1, 0]; U.$hsc = [1, 1, 1]; U.$lj = [0, 1, 0]; U.$hv = [0, 1, 0, 0]; U.$cj = [0, 0, 1, 0]; U.$ck = [1, 1, 0, 0]; U.$zz = 0; U.$hlot = [0, 0, 0, 0]; U.$hsk = [0, 0, 1, 0];
