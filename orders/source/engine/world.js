// The ground and all that stands on it: what grows where, drawn near as it is and far as turned pictures of itself.
import { cv, g, G, U, prog, use, tex, fbo, to, mips } from './gl.js'; import { hash, floor, min, max, sin, cos, sqrt, PI, cl, smooth, mix, hypot, mul, abs } from './math.js';
import { LAND } from './land.js'; import { upload, draw } from './plant.js';
// ---- the ground: ten square nets, each twice as coarse as the one inside it, following the eye
const N = 96, vg = [], ng = [];
[0, 1].map((ring) => { const I = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (ring && max(abs(i - 47.5), abs(j - 47.5)) < 23) continue; const q = i + j * 97; I.push(q, q + 97, q + 1, q + 1, q + 97, q + 98); } const a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(34963, g.createBuffer()); g.bufferData(34963, new Uint32Array(I), 35044); vg.push(a); ng.push(I.length); });
const GV = G`
uniform mat4 $vp;uniform float $lv;out vec3 vP,vN;
void main(){
  float c=.22*exp2(float(gl_InstanceID)+$lv);vec2 i=vec2(gl_VertexID%97,gl_VertexID/97)-48.,o=floor($cam.xz/(2.*c)+.5)*2.*c;
  vec2 d=abs(o+i*c-$cam.xz)/c/48.;float t=smoothstep(.68,.92,max(d.x,d.y));i-=(i-2.*floor(i/2.))*t;
  vec2 p=o+i*c;float h=$gh(p.x,p.y),e=max(c*.7,.12);
  vN=normalize(vec3(h-$gh(p.x+e,p.y),e,h-$gh(p.x,p.y+e)));
  vP=vec3(p.x,h+13.*smoothstep(330.,430.,length(p-$cam.xz)),p.y)-$cam;gl_Position=$vp*vec4(vP,1);
}`;
export const TINT = G`
uniform vec4 $sea;                                              // autumn, leaves still up, spring, snow
vec3 turn(vec3 c,int m,float h){
  float k=smoothstep(h*.55,h*.55+.4,$sea.x)*step(.5,float(m))*step(float(m),5.5);
  vec3 a=m==1?mix(vec3(.62,.40,.035),vec3(.50,.24,.02),h):m==2?mix(vec3(.34,.13,.03),vec3(.42,.24,.05),h):m==3?mix(vec3(.50,.22,.035),vec3(.36,.13,.03),h):m==4?vec3(.36,.22,.05):mix(vec3(.45,.07,.03),vec3(.5,.2,.03),h);
  c=mix(c,a*(.35+c.g*4.5),k);return mix(c,c*vec3(1.25,1.18,.8),$sea.z*step(.5,float(m)));}
`;
const GF = LAND + TINT + G`
in vec3 vP,vN;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;uniform sampler2DArray $ga,$gn;
void main(){
  vec3 p=vP+$cam,N=normalize(vN);float z=length(vP),s=abs(p.x-$sx(p.z)),w=p.y-$gw(p.z);
  float a=fb(p.xz*.11),b=vn(p.xz*.61+9.),wet=smoothstep(.55,.05,w+.35*(b-.5));
  vec4 T=vec4(0),B=vec4(0);float wt[4];wt[0]=1.;wt[1]=smoothstep(.50,.66,a+.25*exp(-s*.12)+.22*(b-.5))*1.6+smoothstep(.80,.68,N.y+.12*(b-.5))*3.;wt[2]=wet*3.;wt[3]=smoothstep(.52,.68,vn(p.xz*.033+20.)+.12*(b-.5))*1.2;float top=0.;
  mat2 r=mat2(.8,.6,-.6,.8);float lo=smoothstep(8.,60.,z);
  for(int i=0;i<4;i++)if(wt[i]>.02){                              // the highest of what lies here shows, as leaves on moss do
    float sc=i==2?.8:.62;vec2 q=p.xz*sc;
    if(z<14.){vec2 dv=vP.xz/max(-vP.y,z*.2)*sc*(i==0?.02:.045);float hh=1.;for(int k=0;k<9;k++){if(texture($ga,vec3(q,i)).a>hh)break;hh-=.11;q+=dv*.11;}}
    vec4 t=mix(texture($ga,vec3(q,i)),texture($ga,vec3(r*q*.27,i)),lo*.6),n=mix(texture($gn,vec3(q,i)),texture($gn,vec3(r*q*.27,i)),lo*.6);
    float k=max(0.,wt[i]*(.35+t.a)-top*.75);top=max(top,wt[i]*(.35+t.a));float f=k/(k+.05);T=mix(T,t,f);B=mix(B,n,f);}
  vec3 c=T.rgb*T.rgb,n=B.xyz*2.-1.;
  c*=.8+.5*fb(p.xz*.4+30.);
  float far=smoothstep(300.,430.,z);                              // far off the forest closes over: crowns, light and dark
  if(far>0.){vec2 q=p.xz/7.;ivec2 k=ivec2(floor(q));float m=9.,id=0.;vec2 dd;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec4 r=rnd(k+ivec2(x,y));vec2 d=q-vec2(k+ivec2(x,y))-r.xy;float l=dot(d,d)*(.8+.5*r.z);if(l<m){m=l;id=r.w;dd=d;}}
    vec3 t=turn(mix(vec3(.018,.036,.016),vec3(.06,.10,.028),id),id>.5?1+int(id*37.)%3:0,fract(id*17.));c=mix(c,t*(1.2-.9*m),far);n=mix(n,vec3(dd*1.2,1),far);}
  N=normalize(N+vec3(n.x,0,n.y)*mix(1.,.6,lo));
  c*=mix(1.,.45,max(wet*.8,$T.z*.7));
  float sn=$sea.w*smoothstep(.35,.7,N.y+.35*(a-.5))*(1.-wet);c=mix(c,vec3(.80,.84,.90),sn);
  o0=vec4(sqrt(c),far*.12);o1=vec4(N*.5+.5,mix(.35+.65*B.a,1.,sn*.6));
}`;
const pG = prog(LAND + GV, GF);
export const ground = () => { g.disable(2884); [0, 1].map((i) => { U.$lv = i; use(pG); g.bindVertexArray(vg[i]); g.drawElementsInstanced(4, ng[i], 5125, 0, i ? 12 : 1); }); };
// ---- plants, stones and logs
export const INS = G`layout(location=4)in vec4 q;layout(location=5)in vec4 e;uniform mat4 $vp;uniform vec4 $wind;
float gust(vec2 p){return vn(p*.035-$wind.xy*$T.x*.32)*.8+.35*vn(p*.13-$wind.xy*$T.x*.9);}
`;
const PV = INS + G`
layout(location=0)in vec3 a;layout(location=1)in vec4 n;layout(location=2)in vec2 u;layout(location=3)in vec4 w;
uniform vec4 $sea;out vec3 vP,vN,vO;out vec2 vU;flat out vec4 vM;out float vA;
void main(){
  float c=cos(e.x),s=sin(e.x),k=w.y*q.w,f=gust(q.xz)*$wind.z;mat3 R=mat3(c,0,-s,0,1,0,s,0,c);vec3 p=a*q.w;
  if(n.w>.5&&n.w<5.5&&n.w!=4.&&w.z>$sea.y)p=vec3(0);                 // this leaf has fallen
  vO=p;p=R*p;vN=R*n.xyz;
  vec2 b=$wind.xy*k*(f*2.2+.5*f*sin($T.x*1.9+q.x+w.z*6.))+vec2(sin($T.x*2.3+w.z*40.),cos($T.x*2.9+w.z*50.))*k*.35*f;
  p.xz+=b;p.y-=dot(b,b)*.5/max(p.y,.3);if(n.w>=0.)p+=vec3(sin($T.x*7.+w.z*70.),cos($T.x*6.+w.z*90.),0)*.012*f*u.y;
  vP=p+q.xyz-$cam;vU=u;vM=vec4(n.w,w.w,e.yz);vA=w.x;gl_Position=$vp*vec4(vP,1);
}`;
export const LOD_ = G`float lod(vec2 u){return clamp(log2(length(dFdx(u)+dFdy(u))*512.)*.45,0.,1.);}`;
export const PF = (B) => LOD_ + TINT + G`
${B ? G`in vec3 vC;` : ''}in vec3 vP,vN,vO;in vec2 vU;flat in vec4 vM;in float vA;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform sampler2DArray $la,$ln;
float nt(vec2 p){vec2 i=floor(p),f=p-i;return textureLod($nt,(i+f*f*(3.-2.*f)+.5)/256.,0.).x;}
void main(){
  float r=ign(0.),m=vM.x,tr=0.,ao=vA,z=length(vP);if(vM.w>0.?r>vM.w:r<-vM.w)discard;
  vec3 N=normalize(vN),c;
  ${B ? G`if(m<-19.){vec2 p=(vO.zy+vO.x)*vA;float h=nt(p*vec2(130,50));ao=1.;c=vC*vC*(m==-20.?.75+.5*h:0.)+(m==-22.?mix(vec3(.10,.07,.045),vec3(.42,.34,.24),nt(p*60.)):vec3(.004));if(m==-20.)N=bump(vP,N,h*.0022/vA);tr=m==-20.?.06:0.;}else ` : ''}if(m>=0.){
    vec3 v=vec3(vU,m);vec4 t=texture($la,v);if(t.a*1.15<mix(.5,ign(9.),lod(vU)))discard;vec3 b=texture($ln,v).xyz*2.-1.;
    vec3 x=dFdx(vP),y=dFdy(vP);vec2 p=dFdx(vU),q=dFdy(vU);vec3 X=normalize(x*q.y-y*p.y+1e-6),Y=normalize(y*p.x-x*q.x+1e-6);float sg=sign(p.x*q.y-p.y*q.x);
    N=normalize(N*.9+(X*b.x+Y*b.y)*sg*.8);
    c=turn(t.rgb*t.rgb,int(m+.5),fract(vM.z+vM.y*.35))*(.72+.5*vM.y)*(.85+.3*vM.z);tr=m<.5?.28:m>6.5?.4:.75;if(m==0.)c*=vec3(.9+.2*vM.z,1.,1.05);
  }else if(m==-9.){float k=smoothstep(.3,.9,$sea.x+vM.y*.4);c=mix(mix(vec3(.045,.085,.018),vec3(.11,.17,.035),vM.y),mix(vec3(.24,.19,.07),vec3(.33,.27,.12),vM.y),k)*(.45+.75*vU.y);tr=.65;}
  else{
    vec3 k3=abs(vO);vec2 p=k3.x>k3.z?vO.zy:vO.xy,a=m==-1.?vec2(26,17):m==-4.?vec2(24,4.5):vec2(5,3);float h,l;if(m<-7.5&&k3.y>max(k3.x,k3.z)*.6)p=vO.xz;
    h=nt(p*a+nt(p*9.)*.8)*.65+nt(p*a*3.1)*.35;c=m==-1.?mix(vec3(.10,.075,.06),vec3(.24,.18,.145),h):m==-4.?mix(vec3(.05,.04,.03),vec3(.24,.2,.16),h):mix(vec3(.12),vec3(.32,.31,.28),h);
    if(m==-3.){l=smoothstep(.70,.80,nt(p*vec2(5,46))+.12*nt(p*vec2(40,9)));l=max(l,smoothstep(1.2,.1,vO.y+nt(p*vec2(9,6))*.8));h=1.-l*.7;c=mix(vec3(.62,.60,.55)*(.8+.3*nt(p*vec2(8,22))),vec3(.05,.043,.04),l);}
    if(z<25.)N=bump(vP,N,h*(m==-3.||m==-5.?.005:.015));
    float g=nt(p*7.)*.55+nt(p*38.)*.45,k=m<-5.5?smoothstep(.55,.95,N.y*.75+g*.75):smoothstep(.62,.9,g+.85*exp(-max(vO.y,0.)*.8)-.35+N.y*.2);
    c=mix(c,mix(vec3(.025,.045,.008),vec3(.09,.14,.025),nt(p*120.)),k*(m==-3.?.5:.9));ao*=mix(1.,.6+.4*h,.7);c*=.8+.4*vM.z;
  }
  c*=1.-.35*$T.z*(m<0.?1.4:.6);
  float sn=$sea.w*smoothstep(.25,.65,N.y+.3*(nt(vO.xz*9.+vO.y*5.)-.5))*(m>=0.?.85:1.);c=mix(c,vec3(.78,.82,.88),sn);tr*=1.-sn;
  o0=vec4(sqrt(c),tr);o1=vec4(N*.5+.5,ao);
}`;
const pP = prog(PV, PF());
const pS = prog(PV, LOD_ + TINT + G`in vec3 vP;in vec2 vU;flat in vec4 vM;uniform sampler2DArray $la;void main(){if(vM.x>=0.&&texture($la,vec3(vU,vM.x)).a*1.15<mix(.5,rnd(ivec2(gl_FragCoord.xy)).y,lod(vU)))discard;}`);
// ---- the far trees: each kind seen from eight sides and two heights, kept as a sheet of small pictures
const AZ = 8, EL = 2, TW = 128, TH = 256;
const IV = INS + G`uniform vec3 $dir;uniform vec4 $ik[10];uniform float $nk;out vec3 vP;out vec2 vU;flat out vec4 vM,vI;
void main(){
  vec4 k=$ik[int(e.w)];vec3 c=q.xyz+vec3(0,k.y*.5*q.w,0)-$cam,D=$dir.y==0.?normalize(c):-$dir,r=normalize(cross(vec3(0,1,0),D)),u=cross(D,r);
  float el=clamp(asin(clamp(-D.y,-1.,1.))/.9,0.,1.);if(el<.3)u=normalize(mix(vec3(0,1,0),u,el/.3));r=-r;
  vec2 s=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;vec2 f=$wind.xy*gust(q.xz)*$wind.z*.012*k.y*(s.y*.5+.5);
  vP=(c+(r*s.x*k.x+u*s.y*k.x*2.)*q.w+vec3(f.x,0,f.y))*($dir.y==0.?1.-k.z*q.w*.7/max(length(c),1.):1.);
  vU=s*.5+.5;float a=atan(-D.x,-D.z)-e.x;vM=vec4(e.w,fract(a/6.28318+2.)*8.,el,0);vI=vec4(e.yz,cos(e.x),sin(e.x));gl_Position=$vp*vec4(vP,1);
}`;
const ITEX = G`in vec3 vP;in vec2 vU;flat in vec4 vM,vI;uniform sampler2D $ia,$in;uniform float $nk;
vec2 cell(float r){float a=mod(floor(vM.y+r),8.),l=vM.z>fract(r*7.3)?1.:0.;return (vec2(a,vM.x*2.+l)+clamp(vU,.004,.996))/vec2(8.,$nk*2.);}
`;
const IF = TINT + ITEX + G`layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
void main(){
  float r=ign(0.);if(vI.y>0.?r>vI.y:r<-vI.y)discard;float l=log2(fwidth(vU.y)*256.);vec2 u=cell(ign(4.));vec4 t=textureLod($ia,u,l);if(t.a<.25+.35*ign(9.))discard;vec4 b=textureLod($in,u,l);
  vec3 n=normalize(b.xyz*2.-1.);n.xz=mat2(vI.z,-vI.w,vI.w,vI.z)*n.xz;
  vec3 c=t.rgb*t.rgb*(.72+.56*vI.x);float tr=smoothstep(.3,.6,b.a)*.5;
  float sn=$sea.w*smoothstep(.2,.6,n.y)*.8;c=mix(c,vec3(.78,.82,.88),sn);
  o0=vec4(sqrt(c),tr);o1=vec4(n*.5+.5,.45+.55*t.a*smoothstep(-.1,.75,vU.y));
}`;
const pI = prog(IV, IF), pIS = prog(IV, ITEX + G`uniform vec4 $sea;void main(){if(texture($ia,cell(.5)).a<.35)discard;}`);
const pB = prog(PV, PF().slice(0, -1) + G`o0.a=1.;o1.a=tr>0.?1.:0.;}`);
let fB; export const kinds = [];
export const bake = () => {                                       // take the pictures again when the leaves turn
  const K = kinds.filter((k) => k.tree), n = K.length, t = (f, m) => tex(AZ * TW, n * EL * TH, f, 0, m, 1);
  if (!fB) { U.$nk = n; U.$ik = new Float32Array(40); fB = fbo([U.$ia = t(32856, 6), U.$in = t(32856, 6)], t(33190, 1)); K.map(({ m: [m] }, i) => U.$ik.set([max(m.r * 1.1, m.h * .262), m.h, m.r], i * 4)); }
  to(fB); g.clearColor(.24, .3, .16, 0); g.clear(16640); g.clearColor(0, 0, 0, 0); g.enable(2929); g.disable(2884);
  const keep = { ...U }, o = [0, 0, 0, 0]; Object.assign(U, { $cam: [0, 0, 0], $wind: o, $T: o, $sea: [...U.$sea.slice(0, 3), 0] });
  K.map((k, i) => { for (let a = 0; a < AZ; a++) for (let l = 0; l < EL; l++) {
    const [q, h] = U.$ik.slice(i * 4), A = a / AZ * 2 * PI, E = l * .9, D = [-sin(A) * cos(E), -sin(E), -cos(A) * cos(E)], r = [cos(A), 0, -sin(A)], u = [-sin(A) * sin(E), cos(E), -cos(A) * sin(E)], f = -h / 2, z = 1 / (h + q * 2);
    U.$vp = [0, 1, 2].flatMap((i) => [r[i] / q, u[i] / q / 2, D[i] * z, 0]).concat([f * r[1] / q, f * u[1] / q / 2, f * D[1] * z, 1]);
    g.viewport(a * TW, (i * EL + l) * TH, TW, TH); use(pB); draw(k.m[0], new Float32Array([0, 0, 0, 1, 0, .5, 1, 0]), 1); } });
  Object.assign(U, keep); mips(U.$ia); mips(U.$in);
};
const va = g.createVertexArray(), ib = g.createBuffer(); g.bindVertexArray(va); g.bindBuffer(34962, ib); [4, 5].map((i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, 5126, false, 32, (i - 4) * 16); g.vertexAttribDivisor(i, 1); });
// ---- what grows where: square tiles, filled the first time they come near and forgotten when far
export const layers = [];                                         // { s: cell, t: tile, r: reach, f: (x, z, random, emit) }
let far = new Float32Array(8 * 60000), nf = 0; export const near = [];  // near: trees close by, for bumping into
export const LOD = { d: 26, m: 70 };
export const gather = (C, dir, quality = 1) => {
  for (const k of kinds) k.m.map((m) => m.k = m.up = 0); nf = 0; near.length = 0;
  for (const L of layers) {
    const R = L.r * (L.tree ? 1 : quality), t = L.t, n = ceil(R / t), ci = floor(C[0] / t), cj = floor(C[2] / t);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const X = ci + i, Z = cj + j, x0 = (X + .5) * t - C[0], z0 = (Z + .5) * t - C[2], dd = hypot(x0, z0); if (dd > R + t * .71) continue;
      const key = X * 65536 + Z; let q = L.c.get(key);
      if (!q) { const a = []; for (let v = 0; v < t / L.s; v++) for (let u = 0; u < t / L.s; u++) { const gx = X * t / L.s + u, gz = Z * t / L.s + v, r = (k) => hash(gx, gz, k + L.id * 50); L.f((gx + .15 + .7 * r(1)) * L.s, (gz + .15 + .7 * r(2)) * L.s, r, (kind, x, y, z, s, rot, hue) => a.push(kind, x, y, z, s, rot, hue)); } L.c.set(key, q = new Float32Array(a)); }
      const back = dd > t && (x0 * dir[0] + z0 * dir[2]) < -t * .8 - (L.tree ? 30 : 0);          // behind the eye: still cast shadows if near
      if (back && dd > 45) continue;
      for (let a = 0; a < q.length; a += 7) {
        const kd = kinds[q[a]], x = q[a + 1], y = q[a + 2], z = q[a + 3], d = hypot(x - C[0], z - C[2]), dy = y - C[1]; if (d > R) continue;
        const D = sqrt(d * d + dy * dy * .5); let s = q[a + 4];
        const put = (m, f) => m.k < 6e3 && m.L.set([x, y, z, s, q[a + 5], q[a + 6], f, kd.row], m.k++ * 8);
        if (kd.tree) {
          if (d < 9) near.push([x, z, kd.rad * s]);
          const a1 = LOD.d * quality, a2 = LOD.m * quality, f1 = cl((D - a1) / 6), f2 = cl((D - a2) / 12);
          if (f1 < 1) put(kd.m[0], f1 ? -f1 : 1); if (f1 > 0 && f2 < 1) put(kd.m[1], f1 < 1 ? f1 : f2 ? -f2 : 1);
          if (f2 > 0 && nf < 60000) far.set([x, y, z, s, q[a + 5], q[a + 6], (f2 < 1 ? f2 : 1) * (d > R - 40 ? (R - d) / 40 : 1), kd.row], nf++ * 8);
        } else { s *= smooth(R, R * .75, d); s > .02 && put(kd.m[0], 1); }
      }
    }
    if (L.c.size > 2500) for (const k of L.c.keys()) { L.c.delete(k); if (L.c.size < 1500) break; }
  }
};
import { ceil } from './math.js';
// push a place out of any trunk it stands in
export const trunk = (p, w) => { const L = layers[0], t = L.t; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = L.c.get((floor(p[0] / t + i * .1)) * 65536 + floor(p[2] / t + j * .1)); if (q) for (let a = 0; a < q.length; a += 7) { const x = p[0] - q[a + 1], z = p[2] - q[a + 3], d = hypot(x, z), r = kinds[q[a]].rad * q[a + 4] * 1.3 + w; if (d < r) p[0] += x / d * (r - d), p[2] += z / d * (r - d); } } };
export const plants = (shadow, cas) => {
  g.disable(2884); use(shadow ? pS : pP);
  for (const k of kinds) if (!(cas && k.low)) k.m.map((m) => { draw(m, m.up ? 0 : m.L, m.k); m.up = 1; });
};
export const forest = (shadow) => { if (!nf) return; U.$dir = shadow ? U.$li : [0, 0, 0]; use(shadow ? pIS : pI); g.bindVertexArray(va); g.bindBuffer(34962, ib); g.bufferData(34962, far, 35048, 0, nf * 8); g.drawArraysInstanced(5, 0, 4, nf); };
