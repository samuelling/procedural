// The Earth's ground as it is drawn: nested nets round the eye, their heights kept in eight maps on the graphics card, each
// four times wider than the last; what lies on it follows from climate, land cover, slope, water and season.
import { cv, g, G, U, prog, use, tex, fbo, to, quad, mips } from './gl.js'; import { floor, min, max, sin, cos, sqrt, PI, cl, smooth, mix, hypot, abs } from './math.js';
import { LAND, URB, riv, RE, Sea, sandy } from './land4.js'; import { $vn } from './common.js'; import { TINT } from './world3.js';
export const FINE = G`
// how thickly grass and herbs stand at a place, if they stand k on the whole
float $tu(float x,float z,float k){return clamp(($vn(x*.033+20.,z*.033)*.5+$vn(x*.13,z*.13+7.)*.3+$vn(x*.61+9.,z*.61)*.2-.78+k*.56)*6.+.5,0.,1.);}
float $fi(float x,float z,float k){
  float n=$vn(x*.11,z*.11),a=$vn(x*.37+9.,z*.37),b=$vn(x*1.3,z*1.3+5.),r=smoothstep(.45,.95,k);
  float c=abs(n-.5)*2.;c=1.-c;return mix((n-.5)*.7+(a-.5)*.28+(b-.5)*.10,(c*c-.45)*3.2+(a-.5)*1.7+(b-.5)*.5,r);}
`;
const [$tu, fi] = new Function('$vn', 'const{abs,min,max}=Math,clamp=(x,a,b)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,smoothstep=(a,b,x)=>(x=min(1,max(0,(x-a)/(b-a))),x*x*(3-2*x));' + FINE.replace(/float (\$?\w+)\(([^)]*)\)\{/g, (_, n, a) => `,(${a.replace(/float /g, '')})=>{`).replace(/float /g, 'let ').replace(',', 'return[') + ']')($vn); export const turf = $tu;
const bed = (h, r) => { const w = r[2] * .5, d = abs(r[0]), l = r[1]; if (l < -9e3 || d > w + 5) return h; const b = l - (.35 + min(2.6, r[2] * .06)) * (1 - min(1, (d / w) ** 2)); return mix(b, max(h, mix(b, h, .6)), smooth(w * .85, w + 4, d)); };
// ---- the maps: heights, and with them the still water's level, cover of trees, slope and share of lake
const NC = 8, S = 512, C0 = .75; U.$ch = tex(S, S, 33328, NC, 1, 1, 1); U.$cd = tex(S, S, 34842, NC, 1, 1); const FC = Array.from({ length: NC }, (_, i) => fbo([U.$ch, U.$cd], 0, i)); U.$cc = new Float32Array(NC * 4);
// what each sheet of the stack holds: its middle, and which size of cell (0.75 m doubled a times)
const cc = Array.from({ length: NC }, () => [1e12, 0, -1]), at = (a) => cc.findIndex((c) => c[2] === a);
const RAW = LAND + URB + G`uniform vec4 $cm;layout(location=0)out vec4 o;layout(location=1)out vec4 o1;
void main(){vec2 p=(gl_FragCoord.xy-256.)*$cm.z+$cm.xy,L;vec4 q=grd(p,$cm.z*1.6,L);vec3 r=riv(p);float bk=0.;if(r.y>-9e3){float d=max(0.,abs(r.x)-r.z*.5),Rr=clamp(34.+r.z*4.,34.,105.),k=smoothstep(Rr,Rr*.4,d)*smoothstep(1.5,.8,q.y),h=q.x;if(r.z<14.)k*=smoothstep(55.,22.,h-r.y)*smoothstep(26.,9.,r.y-h);h=min(h,r.y+.5+d*.5+d*d*.004);h=max(h,r.y+.35-max(0.,d-5.-r.z*.2)*.3);q.x=mix(q.x,h,k);bk=smoothstep(36.,4.,d);if(r.z>14.&&d<=0.)q.x=min(q.x,r.y-.2-$cm.z*.08-min(3.,r.z*.05)*(1.-sq(abs(r.x)/r.z*2.)));}{vec4 c=lnr($lc,ivec2(2160,1080),$b0.xy+$b0.zw+vec2(L.y,-L.x)*343.7747)*(1.-$ag);float P=exp2(clmt(L).w);q.w*=1.-.8*smoothstep(620.,380.,P)*smoothstep(.12,.40,q.y);q.w=max(q.w,(c.b*.34+.03*smoothstep(150.,400.,P)*(1.-c.r))*smoothstep(1000.,500.,P)*smoothstep(60.,220.,P));float ub=urb(p).x;q.w=mix(q.w,.30*smoothstep(200.,700.,P),smoothstep(.05,.5,ub));q.w=mix(q.w,.62*smoothstep(250.,700.,P),pk_);if(r.z>90.&&r.y>-9e3)q.w=max(q.w,.18*smoothstep(330.,220.,P)*smoothstep(1300.,900.,abs(r.x)-r.z*.5)*(1.-smoothstep(.05,.5,ub)));}float u=q.z+.1*(vn(p*.004)-.5),s=still(L,u,q.x),h=q.x;if(lkl<-9e3&&u>.42)s+=14.*smoothstep(.42,.62,u),h-=14.*smoothstep(.42,.62,u);o=vec4(h,s,0,1);o1=vec4(clamp(s-h,-200.,200.),max(woods(p,q.w,h,q.y),bk*.75*smoothstep(900.,350.,exp2(clmt(L).w))*smoothstep(.2,.5,vn(p*.012)))*step(1.,bk<=0.?1.:abs(r.x)-r.z*.5)*step(.5,$veg),q.y,u);}`;
// the three finest are read back for the script, which plants and walks on exactly the ground that is drawn
const Cp = [0, 1, 2].map((i) => ({ s: C0 * 4 ** i, x: 1e12, z: 0, h: new Float32Array(S * S * 4), d: new Float32Array(S * S * 4), b: [0, 1].map(() => { const b = g.createBuffer(); g.bindBuffer(35051, b); g.bufferData(35051, S * S * 16, 35041); return b; }), w: null })); g.bindBuffer(35051, null);
const fetch_ = (i, now) => { const q = Cp[i], l = at(i * 2); g.bindFramebuffer(36008, FC[l].f); q.b.map((b, k) => { g.readBuffer(36064 + k); g.bindBuffer(35051, b); g.readPixels(0, 0, S, S, 6408, 5126, 0); }); g.bindBuffer(35051, null); g.readBuffer(36064); q.w = [now ? 0 : g.fenceSync(37143, 0), ...cc[l]]; if (now) take(q); else g.flush(); };
const take = (q) => { const [f, x, z] = q.w; if (f) { const r = g.clientWaitSync(f, 0, 0); if (r !== 37146 && r !== 37148) return; g.deleteSync(f); } [q.h, q.d].map((A, k) => { g.bindBuffer(35051, q.b[k]); g.getBufferSubData(35051, 0, A); }); g.bindBuffer(35051, null); q.x = x; q.z = z; q.w = null; };
// a whole map to work on: now, or when the graphics card has it ready
let gb = [], gq = null; export const grab = (i, C, now) => { if (!gb.length) gb = [0, 1].map(() => { const b = g.createBuffer(); g.bindBuffer(35051, b); g.bufferData(35051, S * S * 16, 35041); return b; }); const get = () => { const r = { s: C0 * 4 ** i, x: gq[1], z: gq[2] }; [r.h, r.d] = gb.map((b) => { const A = new Float32Array(S * S * 4); g.bindBuffer(35051, b); g.getBufferSubData(35051, 0, A); return A; }); g.bindBuffer(35051, null); gq = null; return r; }; if (gq) { const s = g.clientWaitSync(gq[0], 0, 0); if (s !== 37146 && s !== 37148) return {}; g.deleteSync(gq[0]); return get(); } const l = at(i * 2); if (l < 0 || cc[l][0] > 1e11) return {}; g.bindFramebuffer(36008, FC[l].f); gb.map((b, k) => { g.readBuffer(36064 + k); g.bindBuffer(35051, b); g.readPixels(0, 0, S, S, 6408, 5126, 0); }); g.bindBuffer(35051, null); g.readBuffer(36064); gq = [now ? 0 : g.fenceSync(37143, 0), ...cc[l]]; if (now) return get(); g.flush(); return {}; };
export const redo = () => cc.map((c) => c[0] = 1e12);
export const paved = { f: () => 0 };                              // how built-up a place is: streets have no bumps
export const other = { f: () => null };                                // on another world: its own rules for height and colour
// which set of sheets lies there: counts up when a finer or a mended one is complete. And whether the script knows the ground round the eye as it is drawn
let was = 0; export let epoch = 0; export const sure = (C) => [1, 2].every((i) => max(abs(C[0] - Cp[i].x), abs(C[2] - Cp[i].z)) < Cp[i].s * 236);
let pC; export const forget = () => { cc.map((c) => c[0] = 1e12); Cp.map((q) => q.x = 1e12); };
// near the ground each sheet is four times wider than the last, from 0.75 m up; high up twice, from what a pixel there can show
export const maps = (C, all, y = 0) => {
  pC ||= prog(0, RAW); Cp.map((q) => q.w && take(q)); const k = y > 2500 ? cl(floor(Math.log2(y * .0015)), 1, 7) : -1, want = Array.from({ length: NC }, (_, i) => k < 0 ? i * 2 : k + i); let n = all ? 99 : 1 + (k > 0);
  for (const a of want) if (at(a) < 0) { const l = cc.findIndex((c) => !want.includes(c[2])); cc[l] = [1e12, 0, a]; }
  for (const a of k < 0 ? want : want.slice().reverse()) { if (!n) break; const l = at(a), c = cc[l], s = C0 * 2 ** a, q = s * 32, x = floor(C[0] / q + .5) * q, z = floor(C[2] / q + .5) * q, i = a / 2, P = k < 0 && Cp[i]; if (P && P.w) continue; if (hypot(x - c[0], z - c[1]) < q * .9) { if (!P || P.x === c[0] && P.z === c[1]) continue; } else c[0] = x, c[1] = z, U.$cm = [x, z, s, 0], to(FC[l]), quad((other.f() || [pC])[0]); if (P) fetch_(i, all); n--; }      // (a sheet may be here since higher up, and never have been read back)
  const V = want.filter((a) => cc[at(a)][0] < 1e11), f = V[7] ? V[0] : -1; if (f !== was) was = f, f < 0 || epoch++; for (let i = 0; i < NC; i++) { const a = V[min(i, V.length - 1)], l = at(a), c = cc[l]; U.$cc.set([c[0], c[1], C0 * 2 ** a, l], i * 4); }      // only those that are drawn
};
export const low = () => { const A = Cp[2].h; let m = 1e9; for (let j = 8; j < S; j += 16) for (let i = 8; i < S; i += 16) m = min(m, A[(j * S + i) * 4]); return m; }, high = () => { const A = Cp[2].h; let m = -1e9; for (let j = 8; j < S; j += 16) for (let i = 8; i < S; i += 16) m = max(m, A[(j * S + i) * 4]); return m; };      // the lowest ground for three kilometres round
let LV = 0, LW = 0; const lev = (x, z) => { for (LV = 0; LV < 3; LV++) { const q = Cp[LV], m = max(abs(x - q.x), abs(z - q.z)) / q.s; if (m < (LV < 2 ? 236 : 253)) { LW = LV < 2 ? smooth(196, 234, m) : 0; return true; } } LV = 2; LW = 0; return false; };
const hs = (l, x, z) => { const q = Cp[l], u = cl((x - q.x) / q.s + S / 2 - .5, 1, S - 2), v = cl((z - q.z) / q.s + S / 2 - .5, 1, S - 2), i = floor(u + .5), j = floor(v + .5), f = u - i, e = v - j, a = .5 * (.5 - f) * (.5 - f), b = .75 - f * f, c = .5 * (.5 + f) * (.5 + f), A = q.h; let r = 0; for (let y = -1; y < 2; y++) { const o = ((j + y) * S + i) * 4; r += (A[o - 4] * a + A[o] * b + A[o + 4] * c) * (y < 0 ? .5 * (.5 - e) * (.5 - e) : y ? .5 * (.5 + e) * (.5 + e) : .75 - e * e); } return r; };
export const raw = (x, z) => { lev(x, z); const l = LV, w = LW, h = hs(l, x, z); return w > 0 ? mix(h, hs(l + 1, x, z), w) : h; };
const ds = (l, x, z, k) => { const q = Cp[l], u = cl((x - q.x) / q.s + S / 2 - .5, 0, S - 1.01), v = cl((z - q.z) / q.s + S / 2 - .5, 0, S - 1.01), i = floor(u), j = floor(v), f = u - i, e = v - j, o = (j * S + i) * 4 + k, A = q.d; return (A[o] * (1 - f) + A[o + 4] * f) * (1 - e) + (A[o + S * 4] * (1 - f) + A[o + S * 4 + 4] * f) * e; };
const dat = (x, z, k) => { lev(x, z); const l = LV, w = LW, h = ds(l, x, z, k); return w > 0 ? mix(h, ds(l + 1, x, z, k), w) : h; };
export const fine = () => LV, cover = (x, z) => dat(x, z, 1), still = (x, z) => { lev(x, z); const q = Cp[LV], i = floor((x - q.x) / q.s + S / 2), j = floor((z - q.z) / q.s + S / 2); return i < 0 || j < 0 || i >= S || j >= S ? -1e4 : q.h[(j * S + i) * 4 + 1]; };
export const steep = (x, z) => hypot(raw(x + 5, z) - raw(x - 5, z), raw(x, z + 5) - raw(x, z - 5)) / 10;
export const gh = (x, z) => { const r = riv(x, z), k = steep(x, z), h = raw(x, z), w = dat(x, z, 0); return bed(h + U.$iv * fi(x, z, k) * (1 - .93 * sandy(x, z)) * smooth(0, 7, abs(r[0]) - r[2] * .5) * (w > 0 ? .3 : smooth(-.5, 2.5, -w) * .7 + .3) * (1 - .9 * paved.f(x, z)), r); };
export const wl = (x, z) => { const r = riv(x, z), s = still(x, z); return max(abs(r[0]) < r[2] * .5 + 1.5 ? r[1] : -1e4, s > raw(x, z) ? s : -1e4); };          // the water's level, if there is water here
// heights asked for anywhere on the maps, all at once: a list of [x, z, x, z ...] answered by the graphics card
let pA, fA, AN = 0; export const ask = (P) => { const n = P.length / 2, h = Math.ceil(n / 256); pA ||= prog(0, LAND + CLIP + G`uniform highp sampler2D $as;out vec4 o;void main(){vec4 q=texelFetch($as,ivec2(gl_FragCoord.xy),0);o=vec4(raw(q.xy),dat(q.xy).x,0,0);}`); if (h > AN) { AN = h; U.$as = tex(256, h, 34836, 0, 1, 1, 1); fA = fbo([tex(256, h, 34836, 0, 1, 1, 1)]); } const A = new Float32Array(256 * h * 4); for (let i = 0; i < n; i++) A[i * 4] = P[i * 2], A[i * 4 + 1] = P[i * 2 + 1]; g.bindTexture(3553, U.$as.x); g.texSubImage2D(3553, 0, 0, 0, 256, h, 6408, 5126, A); to(fA); g.viewport(0, 0, 256, h); quad(pA); g.bindFramebuffer(36008, fA.f); g.readPixels(0, 0, 256, h, 6408, 5126, A); return A; };
export const CLIP = G`
uniform highp sampler2DArray $ch;uniform sampler2DArray $cd;uniform vec4 $cc[8];
int lev(vec2 p,out float w){int i=0;for(;i<7;i++){vec2 d=abs(p-$cc[i].xy)/$cc[i].z;float m=max(d.x,d.y);if(m<236.){w=smoothstep(196.,234.,m);return i;}}w=0.;return 7;}
float hs(int l,vec2 p){int e=int($cc[l].w);vec2 q=(p-$cc[l].xy)/$cc[l].z+256.-.5;q=clamp(q,1.,510.);vec2 i=floor(q+.5),f=q-i;ivec2 k=ivec2(i);vec3 a=vec3(.5*(.5-f.x)*(.5-f.x),.75-f.x*f.x,.5*(.5+f.x)*(.5+f.x)),b=vec3(.5*(.5-f.y)*(.5-f.y),.75-f.y*f.y,.5*(.5+f.y)*(.5+f.y));float r=0.;for(int y=-1;y<2;y++)r+=dot(a,vec3(texelFetch($ch,ivec3(k+ivec2(-1,y),e),0).x,texelFetch($ch,ivec3(k+ivec2(0,y),e),0).x,texelFetch($ch,ivec3(k+ivec2(1,y),e),0).x))*b[y+1];return r;}
float raw(vec2 p){float w;int l=lev(p,w);float h=hs(l,p);return w>0.?mix(h,hs(l+1,p),w):h;}
// the same with its slopes: height, how it rises to the east, to the south
vec3 hsg(int l,vec2 p){int e=int($cc[l].w);vec2 q=(p-$cc[l].xy)/$cc[l].z+256.-.5;q=clamp(q,1.,510.);vec2 i=floor(q+.5),f=q-i;ivec2 k=ivec2(i);vec3 a=vec3(.5*(.5-f.x)*(.5-f.x),.75-f.x*f.x,.5*(.5+f.x)*(.5+f.x)),b=vec3(.5*(.5-f.y)*(.5-f.y),.75-f.y*f.y,.5*(.5+f.y)*(.5+f.y)),u=vec3(f.x-.5,-2.*f.x,f.x+.5),v=vec3(f.y-.5,-2.*f.y,f.y+.5),r=vec3(0);for(int y=-1;y<2;y++){vec3 t=vec3(texelFetch($ch,ivec3(k+ivec2(-1,y),e),0).x,texelFetch($ch,ivec3(k+ivec2(0,y),e),0).x,texelFetch($ch,ivec3(k+ivec2(1,y),e),0).x);r+=vec3(dot(a,t)*b[y+1],dot(u,t)*b[y+1],dot(a,t)*v[y+1]);}r.yz/=$cc[l].z;return r;}
vec3 rawg(vec2 p){float w;int l=lev(p,w);vec3 h=hsg(l,p);return w>0.?mix(h,hsg(l+1,p),w):h;}
vec4 dat(vec2 p){float w;int l=lev(p,w);vec4 a=textureLod($cd,vec3((p-$cc[l].xy)/$cc[l].z/512.+.5,$cc[l].w),0.);return w>0.?mix(a,textureLod($cd,vec3((p-$cc[l+1].xy)/$cc[l+1].z/512.+.5,$cc[l+1].w),0.),w):a;}
`;
// a place given by its map distance from under the eye, put on the round Earth
export const ONTO = G`vec3 onto(vec2 d,float y){float R=length(d),q=R/$re,s=sin(q*.5);return vec3(d.x,0,d.y)*(q<1e-4?1.:sin(q)/q)+vec3(0,y*(1.-2.*s*s)-$re*2.*s*s,0);}
`;
export const GH = LAND + CLIP + FINE + URB + G`uniform vec4 $ep;
float bed(float h,vec3 r){float w=r.z*.5,d=abs(r.x),l=r.y;if(l<-9e3||d>w+5.)return h;float b=l-(.35+min(2.6,r.z*.06))*(1.-min(1.,d*d/w/w));return mix(b,max(h,mix(b,h,.6)),smoothstep(w*.85,w+4.,d));}
float hgt(vec2 p,float c,out float h,out vec2 s){h=raw(p);float e=max(5.,c);s=vec2(raw(p+vec2(e,0))-raw(p-vec2(e,0)),raw(p+vec2(0,e))-raw(p-vec2(0,e)))/(2.*e);if(c>6.)return h;vec3 r=riv(p);float w=dat(p).x;return bed(h+$iv*$fi(p.x,p.y,length(s))*($ep.z>0.?1.-.93*smoothstep(1.2,1.,length((p-$ep.xy)*$ep.zw)):1.)*smoothstep(0.,7.,abs(r.x)-r.z*.5)*(w>0.?.3:smoothstep(-.5,2.5,-w)*.7+.3)*(1.-.9*urb(p).x),r);}
` + ONTO;
const N = cv.dataset.low ? 96 : 256, N1 = N + 1, vg = [], ng = [];
[0, 1].map((ring) => { const I = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (ring && max(abs(i + .5 - N / 2), abs(j + .5 - N / 2)) < N / 4 - 1) continue; const q = i + j * N1; I.push(...((i + j) % 2 ? [q, q + N1, q + 1, q + 1, q + N1, q + N1 + 1] : [q, q + N1, q + N1 + 1, q, q + N1 + 1, q + 1])); } const a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(34963, g.createBuffer()); g.bufferData(34963, new Uint32Array(I), 35044); vg.push(a); ng.push(I.length); });
export const NET = G`uniform mat4 $vp;uniform float $lv,$gn1,$ftr;
vec2 net(out float c){int M=int($gn1);float n=float(M-1);c=.2*exp2(float(gl_InstanceID)+$lv);vec2 i=vec2(gl_VertexID%M,gl_VertexID/M)-n/2.,o=floor($cam.xz/(2.*c)+.5)*2.*c,d=abs(o+i*c-$cam.xz)/(c*n*.5);float t=smoothstep(.68,.92,max(d.x,d.y));i-=(i-2.*floor(i/2.))*t;return o+i*c;}
`;
export const GV = GH + NET + G`
out vec3 vP,vN,vQ;out vec2 vK;
void main(){
  float c;vec2 p=net(c),s;float b,h=hgt(p,c,b,s),e=max(c*.6,.15);vec2 us;
  if(c<6.)vN=normalize(vec3(h-hgt(p+vec2(e,0),c,b,us),e,h-hgt(p+vec2(0,e),c,b,us)));else vN=normalize(vec3(-s.x,1,-s.y));
  float R=length(p-$cam.xz),f=smoothstep($ftr*.8,$ftr,R);if(f>0.)h+=f*dat(p).y*$roof.w*1.15*smoothstep(400.,100.,c);
  vK=vec2(length(s),f);vQ=vec3(p.x,h,p.y);vP=onto(p-$cam.xz,h)-vec3(0,$cam.y,0);gl_Position=$vp*vec4(vP,1);
}`.replace('void main', 'uniform vec4 $roof;void main');
// what the ground is made of. Shared with the picture of the whole globe: the colours of land far off
export const SKIN = G`
uniform vec4 $lag,$rk0,$rk1,$roof,$roof2;                     // the seasons lagged: cos, sin a month behind, cos, sin of the rains; rock dark (how layered), rock light (how much this place's rock rules)
uniform vec3 $soil;uniform vec2 $now;
struct Cl{float T,Tw,P,g;};                                     // now, a month behind, the year's rain, how green the grass is
Cl clim(vec2 L,float h){vec4 c=clmt(L);if($dt<-20.)c.w=9.5;float t=c.x+warm(L)+c.y*$now.x+c.z*$now.y-.006*h,w=c.x+warm(L)+c.y*$lag.x+c.z*$lag.y-.006*h,P=exp2(c.w);if($ice>0.){float s=ices(L);if(s>0.&&h<s+5.)t=min(t,-14.),w=min(w,-14.);}return Cl(t,w,P,smoothstep(1.,11.,w)*smoothstep(180.,900.,P)*$veg*(1.-.9*$lag.z*smoothstep(9.,16.,w)));}
// the colour of land seen from far off: its soil, what covers it, what the season has done to that. L: where; q: the same in metres; k: how steep; tr: share of trees; lc: crops, bare, shrubs, ice; cm: the year's warmth and swing; sn gives back how much is snow
vec3 afar(vec2 L,vec2 q,float h,float k,float tr,vec4 lc,Cl C,vec4 cm,out float sn){float bu=textureLod($tw,vec2(($cb.y+L.y)/6.28318+.5,.5-($an.x+L.x)/3.14159),0.).b;
  vec2 g=degrees(vec2($an.x+L.x,$cb.y+L.y));float am=length(cm.yz),n1=fb(q*4e-5+3.),n2=fb(q*3.1e-4+9.),dry=smoothstep(800.,240.,C.P),wm=cm.x+am-.006*h,hot=smoothstep(17.,24.,cm.x);
  g.y=mod(g.y+540.,360.)-180.;vec2 e=(g-vec2(-25.,132.))/vec2(12.,19.);float au=smoothstep(1.3,.75,length(e))*dry;e=(g-vec2(21.,18.))/vec2(12.,34.);float sa=smoothstep(1.25,.8,length(e))*dry;
  vec3 s=mix(vec3(.155,.115,.075),mix(vec3(.30,.225,.15),vec3(.44,.33,.20),smoothstep(.25,.8,lc.g)),dry);s=mix(s,vec3(.50,.36,.19),sa*.75);s=mix(s,vec3(.36,.15,.065),au*.85);s=mix(s,vec3(.27,.135,.07),hot*(1.-dry)*.45);s*=(.70+.62*n1)*mix(1.,.72,smoothstep(.08,.45,k)*(1.-sa*.5));
  lc.rb*=1.-$ag;bu*=1.-$ag;vec3 gr=mix(vec3(.27,.215,.115),vec3(.082,.118,.034),C.g*smoothstep(-.1,.35,C.g+n2-.5+.3*(n1-.5))),c=mix(s,gr,smoothstep(130.,620.,C.P)*(1.-smoothstep(.2,.9,lc.g))*min(1.,$veg*2.));
  c=mix(c,mix(vec3(.135,.12,.062),vec3(.165,.175,.06),smoothstep(.4,.6,vn(q*2.1e-4)))*mix(vec3(1.12,.95,.8),vec3(.72,1.,.55),C.g),smoothstep(.08,.7,lc.r)*.8);
  float dc=smoothstep(5.,9.,am)*smoothstep(1.,6.,cm.x)*smoothstep(19.,13.,cm.x)*.8*smoothstep(450.,800.,C.P),cool=step(0.,dot(cm.yz,vec2($now.y,-$now.x))),au2=cool*smoothstep(14.,8.5,C.Tw)*smoothstep(2.,6.,C.Tw),bar=smoothstep(7.,2.,mix(C.T,C.Tw,cool));
  vec3 t=mix(mix(vec3(.036,.060,.021),vec3(.021,.034,.019),smoothstep(5.,-3.,cm.x)),vec3(.020,.050,.013),hot);t=mix(t,vec3(.150,.070,.018),dc*au2);t=mix(t,vec3(.098,.080,.064),dc*bar);t*=.72+.6*n2;
  float wd=smoothstep(.3,.8,tr)*smoothstep(450.,1100.,C.P);tr=clamp(tr+(fb(q*9e-5+5.)-.5)*1.1*smoothstep(0.,.3,tr)*smoothstep(1.,.5,tr),0.,1.);c=mix(c,t*1.5,smoothstep(.0,.8,tr));c=mix(c,vec3(.125,.112,.066)*(.7+.6*n1),smoothstep(11.,8.,wm)*(1.-smoothstep(.1,.4,tr)));c=mix(c,vec3(.20,.19,.175)*mix(1.,.55,smoothstep(1000.,2800.,C.P))*(.65+.7*n2),max(smoothstep(6.,1.5,wm),smoothstep(.38+.42*wd,.75+.65*wd,k)*.8));
  float ice=smoothstep(.30,.60,lc.a+.25*(n1-.5));sn=max(smoothstep(1.5,-2.5,C.Tw+2.4*(n2-.5))*smoothstep(70.,320.,C.P)*mix(1.,.62,smoothstep(.2,.8,tr)),ice*smoothstep(9.,-1.,C.T))*smoothstep(1.1,.6,k);
  c=mix(c,vec3(.175,.17,.165)*(.75+.5*n2),smoothstep(.12,.75,bu+.5*(n2-.5)*step(.02,bu))*.85);return mix(c,vec3(.78,.83,.90),sn);}
`;
const GF = GH + TINT + SKIN + G`uniform float $lw,$fl,$si;
in vec3 vP,vN,vQ;in vec2 vK;uniform float $ps,$rx;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;uniform sampler2DArray $ga,$gn;uniform vec4 $wood;uniform float $gd;                     // under the trees: leaves, needles, moss, whose leaf | how closely the grass stands
vec3 tri(vec3 p,vec3 n,float s){return pow(abs(n),vec3(4))/dot(pow(abs(n),vec3(4)),vec3(1));}
void main(){
  vec3 p=vQ,N=normalize(vN);float z=length(vP);vec3 r=riv(p.xz);float across=abs(r.x)-r.z*.5;vec4 cq=dat(p.xz);vec2 L=dll(p.xz);Cl C=clim(L,p.y);
  vec2 uv=($b0.xy+.5+$b0.zw+vec2(L.y,-L.x)*343.7747)/vec2(2160,1080);vec4 lc=textureLod($lc,uv,0.);lc.rb*=1.-$ag;lc.g*=mix(1.,smoothstep(700.,250.,C.P),$ag);
  float fw=z*$ps;if(z>1500.){vec3 g=rawg(p.xz);${cv.dataset.low ? '' : G`float w_;g.yz=mix(g.yz,rest(L,g.yz,g.x,$cc[lev(p.xz,w_)].z,max(fw,1.)),smoothstep(1500.,2600.,z));`}N=normalize(mix(N,normalize(vec3(-g.y*$rx,1,-g.z*$rx)),smoothstep(1500.,3500.,z)));}{vec3 g=cross(dFdx(vP),dFdy(vP));float l=length(g);if(l>0.&&z<2600.){g/=l;g*=dot(g,vP)>0.?-1.:1.;N=normalize(mix(N,g,smoothstep(.42,.22,g.y)*step(0.,g.y)));}}if(!(N.y>0.))N=vec3(0,1,0);vec3 N0=N;   // (walls are shaded by their own planes) far off the net is too coarse to shade by: the map itself is asked
  float k=sqrt(max(0.,1.-N.y*N.y))/max(N.y,.05),a=.5,b=.5,a2=.5,a3=.5,fr=smoothstep(5.,22.,fw);if(fw<6.)a=mix(fb(p.xz*.09),.5,smoothstep(1.5,6.,fw));if(fw<1.)b=mix(vn(p.xz*.61+9.),.5,smoothstep(.25,1.,fw));if(fr<1.){a2=mix(fb(p.xz*.016+7.),.5,smoothstep(8.,35.,fw));a3=fb(p.xz*.0021+3.);}
  float ks=mix(k,vK.x,smoothstep(90.,30.,z)*.8),dry=smoothstep(700.,220.,C.P),desert=smoothstep(.35,.8,lc.g+.25*(a3-.5))*dry,rk=mix(.55,.86,C.g*(1.-.6*smoothstep($tl-200.,$tl+500.,p.y))),rock=smoothstep(rk,rk+.34,ks+.4*(a-.5)+.2*(b-.5)+.18*lc.g),wet=smoothstep(2.2,.0,across+(b-.5)*1.5)*step(-9e3,r.y),shore=smoothstep(-3.5,-.2,cq.x+(b-.5)*.8);
  float bl=r.y>-9e3&&r.z>90.?smoothstep(330.,220.,C.P)*smoothstep(1500.,1100.,across+700.*(a3-.5))*smoothstep(34.,14.,p.y-r.y)*smoothstep(.28,.14,ks)*smoothstep(0.,12.,across):0.;if(bl>0.){C.g=mix(C.g,.95,bl);C.P=mix(C.P,900.,bl);dry*=1.-bl;desert*=1.-bl;lc.g*=1.-bl;lc.r=max(lc.r,bl);}   // fields along a great river through a desert
  float sd=ergm(L)*smoothstep(-.5,1.5,across);rock*=1.-smoothstep(.2,.6,sd);desert*=1.-sd;float alp=smoothstep($tl-300.,$tl+300.,p.y+300.*(a2-.5)),bare=smoothstep(.30,.08,cq.y+.25*(a-.5))*alp;rock=max(rock,bare*smoothstep(.35,.6,a+.2*(b-.5)+k*.5)*(1.-.6*smoothstep(.2,.05,k)));
  float wood=smoothstep(.15,.45,cq.y+.3*(a-.5)),crop=smoothstep(.12,.5,lc.r+.2*(a3-.5))*smoothstep(.22,.08,ks)*(1.-wood)*(1.-alp),mead=(1.-wood)*(1.-desert)*mix(1.,.35,dry)*smoothstep(1.05,.6,ks)*mix($tu(p.x,p.z,$gd),$gd,smoothstep(80.,900.,z));
  float wt[6];wt[0]=wood*$wood.x;wt[1]=smoothstep(.62,.75,a+.2*exp(-max(across,0.)*.1)+$wood.z)*(wood*1.2+smoothstep(700.,1500.,C.P)*.5);wt[2]=max(wet*2.5,(1.-wood)*smoothstep(.3,.7,k)*1.2)+desert*.8*smoothstep(.5,.7,a2)+shore*smoothstep(.5,.6,a3);wt[3]=mead*2.*smoothstep(.15,.5,C.P/700.+.4*(a-.5))+.1;wt[4]=wood*$wood.y+.03;wt[5]=smoothstep(3.5,.5,across+(a-.5)*5.)*step(-9e3,r.y)*2.+shore*2.5+(1.-wood)*(1.-mead)*.6+desert*(.7+1.1*smoothstep(.45,.62,a2))+.05;
  if($ag>.5&&$gd<=0.){float q=C.g*(1.-desert);wt[1]+=1.1*q*smoothstep(.38,.60,a2+.2*(a-.5));wt[5]*=1.-.75*q;wt[4]+=.5*q;}
  vec2 ub=urb(p.xz)*step(2.,r.y<-9e3?9.:across);float lamp=0.,lo=smoothstep(8.,60.,z),ao=1.;vec3 c=vec3(0),n=vec3(0,1,0);if(fr<1.){                                    // from far off none of what follows can be told apart
  vec4 T=vec4(0),B=vec4(0);float top=0.;mat2 ro=mat2(.8,.6,-.6,.8);
  if(rock<.99)for(int i=0;i<6;i++)if(wt[i]>.03){
    float sc=i==2?.7:i==5?.5:.62;vec2 q=p.xz*sc;
    if(z<14.){vec2 dv=vP.xz/max(-vP.y,z*.2)*sc*(i==0||i>3?.02:.05);float hh=1.,M=z<1.6?26.:10.,e0=0.,e1=0.;dv/=M;for(float j=0.;j<M;j++){e1=texture($ga,vec3(q,i)).a-hh;if(e1>0.)break;e0=-e1;hh-=1./M;q+=dv;}if(e1>0.&&hh<1.)q-=dv*e1/(e0+e1+1e-4);}
    vec4 t=mix(texture($ga,vec3(q,i)),texture($ga,vec3(ro*q*.27,i)),lo*.6),n=mix(texture($gn,vec3(q,i)),texture($gn,vec3(ro*q*.27,i)),lo*.6);
    if(i==5||i==2)t.rgb*=mix(vec3(1),sqrt($soil)*1.45,i==5?1.-shore*.5:.6);
    float w=max(0.,wt[i]*(.35+t.a)-top*.75);top=max(top,wt[i]*(.35+t.a));float f=w/(w+.05);T=mix(T,t,f);B=mix(B,n,f);}
  c=T.rgb*T.rgb;n=B.xyz*2.-1.;ao=.35+.65*B.a;float mw=vn(p.xz*.9)*.6+vn(p.xz*.17+3.)*.4;
  // grass: green when it is warm and wet enough, straw when it is not
  float gr=C.g*mix(1.,smoothstep(.30,.62,a3+.3),smoothstep(1100.,500.,C.P));c=mix(c,mix(dot(c,vec3(.3,.6,.1))*vec3(2.5,1.95,1.0),c*mix(vec3(.8,.92,.85),vec3(1.3,1.12,.66),smoothstep(.40,.68,fb(p.xz*.021+50.))),gr)*(.62+.7*mw),mead*(1.-desert));
  if(crop>.02){vec2 q=mat2(.92,.39,-.39,.92)*(p.xz+60.*vn(p.xz*.0013)),e=vec2(260.,170.),i=floor(q/e),f=q/e-i;vec4 h=rnd(ivec2(i));f.x*=h.w>.5?1.:2.;i.x=h.w>.5?i.x:i.x+.5*floor(f.x);f.x=fract(f.x);h=rnd(ivec2(i*2.)+7);float s=h.x,row=z<120.?.8+.2*sin((h.y>.5?q.x:q.y)*4.2):1.,ed=smoothstep(.0,.012,min(min(f.x,1.-f.x)*e.x/e.y,min(f.y,1.-f.y)));
    vec3 fc=mix(mix(vec3(.16,.105,.06),vec3(.055,.10,.022),smoothstep(.2,.6,C.g+.6*(s-.5))),vec3(.30,.235,.10),smoothstep(.55,.75,s)*smoothstep(12.,20.,C.T));c=mix(c,mix(vec3(.05,.075,.02),fc*row*(.8+.4*mw),ed),crop*.9);n*=1.-crop*.6;}
  c*=.8+.5*fb(p.xz*.4+30.);
  if(sd>.01){float w=dot(p.xz,$eh.yz)*52.+7.*vn(p.xz*.8)+3.*vn(p.xz*2.7+5.),q=smoothstep(16.,3.,z)*smoothstep(.62,.35,k),e=smoothstep(.15,.75,sd+.5*(a-.5));c=mix(c,sandc()*(.84+.22*a2+.05*mw)*(1.-.10*q*sin(w))*(z<7.?.88+.24*vn(p.xz*170.):1.),e);n=mix(n,vec3($eh.yz*cos(w)*.42*q,1.),e);ao=mix(ao,1.,e);}
  if(ub.x>.03){                                                    // streets, pavements, yards
    vec2 q=grid(p.xz);float v=mod(q.y,82.),u=mod(q.x,187.),sv=min(v,82.-v),su=abs(u-8.5),st=min(sv,su),e=fw*.7+.12,in_=smoothstep(.06,.16,ub.x),as=smoothstep(4.6+e,4.6-e,st),wa=smoothstep(7.8+e,7.8-e,st)*(1.-as),pv=smoothstep(8.,16.,ub.y);
    vec3 y=mix(c,vec3(.20,.19,.175)*(.8+.4*mw),pv*.85),ro_=mix(vec3(.070,.069,.070),vec3(.105,.10,.098),vn(p.xz*.21))*(.85+.3*vn(p.xz*7.));if(fw<.5){float ln=sv<su?q.x:q.y;ro_=mix(ro_,vec3(.42,.36,.16),smoothstep(.12+fw,.05,st)*step(.4,fract(ln/9.))*.7);}
    float gn=0.;if(z<16.)gn=smoothstep(16.,4.,z)*(vn(p.xz*75.)+.8*vn(p.xz*210.)-.9),ro_*=(1.+gn)*(1.-.6*smoothstep(.02,.0,abs(vn(p.xz*.7+5.)-.5))*smoothstep(.55,.75,vn(p.xz*.23)));c=mix(c,mix(mix(y,vec3(.30,.29,.27)*(.85+.3*vn(p.xz*.9))*(1.+.35*gn)*(1.-.5*smoothstep(.015+fw,.0,abs(mod(sv<su?q.x:q.y,1.7)-.85))),wa),ro_,as),in_);n*=1.-in_*max(as,wa);rock*=1.-in_;if($lw>.02){float ln=sv<su?q.x:q.y;vec2 d=vec2(mod(ln,36.)-18.,st-5.6);lamp=exp(-dot(d,d)/26.)*in_*$lw*step(st,16.);}}
  if(rock>.01){
    vec3 w=tri(p,N,1.),q=p*.045;float f1=fw>1.2?fb(q.xz+q.y*.7):fb(q.zy)*w.x+fb(q.xz)*w.y+fb(q.xy)*w.z,f2=.5;q=p*.6;if(fw<1.2)f2=mix(fb(q.zy)*w.x+fb(q.xz)*w.y+fb(q.xy)*w.z,.5,smoothstep(.5,1.2,fw));vec2 l=abs(N.x)>abs(N.z)?p.zy:p.xy;
    float wall=smoothstep(.72,.40,N.y),st=fb(vec2(l.x*.035+vn(l*.02)*1.5,l.y*.006)+3.),s2=vn(vec2(l.x*.45+vn(l*.11)*2.,l.y*.03)),
    j1=vn(vec2(l.x*.06+l.y*.016,l.y*.007)*1.6),j2=vn(vec2(l.x*.02-l.y*.03,l.y*.05)+9.),j3=vn(vec2(l.x*.21+l.y*.05,l.y*.02)),
    cr=(1.-.75*smoothstep(.030,.0,abs(j1-.5))*wall*smoothstep(2500.,500.,z))*(1.-.6*smoothstep(.035,.0,abs(j2-.5))*smoothstep(700.,150.,z))*(1.-.45*smoothstep(.05,.0,abs(j3-.5))*wall*step(z,2500.));
    // layers: beds of different hardness and colour, level or gently tilted
    float y=p.y+18.*(vn(p.xz*.0011)-.5)+p.x*.012,bd=vn(vec2(y*.055,3.))*.5+vn(vec2(y*.19,7.))*.3+vn(vec2(y*.6,1.))*.2,la=$rk0.w*max($rk1.w,dry);cr*=mix(1.,.55+.75*smoothstep(.35,.6,bd),la);
    vec3 r0=mix(mix(vec3(.13,.125,.12),vec3(.23,.12,.06),dry),$rk0.rgb,$rk1.w),r1=mix(mix(mix(vec3(.36,.345,.32),vec3(.115,.12,.085),smoothstep(1000.,2800.,C.P)*.8),vec3(.48,.29,.16),dry),$rk1.rgb,$rk1.w);
    vec3 gc=mix(mix(r0,r1,.55),r1,smoothstep(.25,.75,f1*.6+f2*.5));gc=mix(gc,mix(r0*1.3,r1*1.12,bd),la);gc=mix(gc,r0,wall*smoothstep(.55,.78,st+.18*(s2-.5)+.15*(f2-.5))*.6*(1.-la*.6));gc=mix(gc,gc*vec3(1.05,.85,.62),smoothstep(.58,.8,f1+.25*(st-.5))*.4);
    float sp=z<30.?vn(p.xz*90.+p.y*70.):.5;gc*=(.70+.30*cr)*(.75+.5*sp);gc=mix(gc,mix(vec3(.10,.12,.06),vec3(.05,.085,.02),C.g),(1.-wall)*smoothstep(.55,.8,f2+.2*C.g)*.55*(1.-dry)*(1.-alp));
    c=mix(c,gc,rock);ao=mix(ao,.45+.55*cr*(.6+.6*f2),rock);n*=1.-rock;
    N=bump(vP,N,rock*((f1-.5)*min(6.,z*.02)+(f2-.5)*.45+cr*min(.9,.15+z*.0012)*(1.+la*2.)+(sp-.5)*.012*smoothstep(12.,2.,z)));}
  c=mix(c,c*vec3(.40,.50,.42),smoothstep(110.,280.,z)*smoothstep(.06,.5,cq.y)*(1.-rock*.5));
  if(vK.y>.01){
    float cs=$roof.w*.22+3.;cs=cs<4.5?4.:cs<6.?5.:7.;vec2 q=p.xz/cs;float lz=smoothstep(3000.,900.,z),m=.5,id=.5;vec2 dd=vec2(0);
    if(lz>0.){ivec2 kk=ivec2(floor(q));m=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec4 r=rnd(kk+ivec2(x,y));vec2 d=q-vec2(kk+ivec2(x,y))-r.xy;float l=dot(d,d)*(.8+.5*r.z);if(l<m){m=l;id=r.w;dd=d;}}}
    float cf=mix(cq.y,smoothstep(id*.5+.05,id*.5+.30,cq.y),lz)*vK.y*smoothstep(1.9,1.1,k);
    vec3 t=turn(mix($roof.rgb,$roof2.rgb,mix(a2,id*id,lz)),id<$roof2.w?int($wood.w):0,fract(id*17.));c=mix(c,t*mix(.75,1.25-.95*m,lz),cf);N=normalize(mix(N,normalize(N+vec3(dd.x,.0,dd.y)*2.4*lz),cf));ao=mix(ao,mix(.6,1.-.6*m,lz),cf);n*=1.-cf;}
  N=normalize(N+vec3(n.x,0,n.y)*mix(1.,.5,lo));}
  if(fr>0.){float sf;vec3 q=afar(L,vec2(L.y*$cb.x,-L.x)*$re,p.y,k,cq.y,lc,C,clmt(L),sf);q=mix(q,mix($rk0.rgb,$rk1.rgb,.25+.6*mix(a2,vn(vec2(p.y*.021+vn(p.xz*.0011),3.)),$rk0.w)),$rk1.w*smoothstep(.30,.62,k)*(1.-smoothstep(.15,.5,cq.y))*(1.-sf));if(ub.x>.03){vec2 e=floor(grid(p.xz)/vec2(93.5,41.));vec4 r=rnd(ivec2(e));q=mix(q,mix(vec3(.10,.10,.10),mix(vec3(.30,.27,.24),vec3(.20,.105,.075),step(.6,r.x)),r.y*.8)*mix(1.,.8,smoothstep(5.,30.,fw)),smoothstep(.05,.45,ub.x)*.8);}q=mix(q,sandc()*(.86+.2*vn(p.xz*.004)),smoothstep(.15,.75,sd)*(1.-sf));c=mix(c,q,fr);ao=mix(ao,1.,fr);}
  c*=mix(1.,.45,max(max(wet,shore)*.8,$T.z*.7)*(1.-fr));
  // snow where the last month has been cold, ice where the map has ice
  float ice=smoothstep(.35,.65,lc.a+.3*(a3-.5)),sn=max(smoothstep(1.2,-1.6,C.Tw+1.6*(a2-.5)+.4*(a-.5))*smoothstep(90.,350.,C.P),ice*smoothstep(8.,0.,C.T))*smoothstep(1.25,.75,k+.4*(b-.5))*(1.-wet)*(1.-shore)*(1.-fr);
  if(sn>.05&&z<50.){N=normalize(mix(N,vec3(0,1,0),sn*.5));N=bump(vP,N,sn*smoothstep(50.,12.,z)*(.085*vn(p.xz*vec2(.8,2.3)+a)+.024*vn(p.xz*vec2(3.1,7.))+.006*vn(p.xz*vec2(17.,29.))));}
  c=mix(c,mix(vec3(.80,.84,.90),vec3(.55,.70,.82),ice*smoothstep(.5,.7,a)*.5),sn*(1.-vK.y*.55*smoothstep(.2,.6,cq.y)));
  if(cq.x>2.){c=mix(c,vec3(.30,.27,.2),.5*(1.-fr));}                             // the bed under water
  if($fl>0.){c=vec3(.15,.215,.255);N=N0;ao=1.;lamp=0.;}                          // (taken apart: nothing but the shape of the land)
  o0=vec4(sqrt(c),vK.y*.10*cq.y);o1=vec4(N*.5+.5,clamp(ao,0.,1.));if(lamp>.03)o0=vec4(sqrt(vec3(.30,.165,.055)*lamp),.9608);
  if(r.y>-9e3&&across<0.&&r.z>14.&&(z>min(r.z*88.+290.,3400.+200.*ign(3.))||max(abs(p.x-$rc.z),abs(p.z-$rc.w))>11950.)){o0=vec4(sqrt(mud>1.5?vec3(.010,.008,.007):mud>.5?vec3(.150,.098,.046):vec3(.016,.040,.038)),1);o1=vec4(.5,1,.5,1);}
  if(cq.x>0.&&z>3400.+200.*ign(3.)){o0=vec4(sqrt(mix(mix(vec3(.02,.06,.055),vec3(.006,.024,.042),smoothstep(2.,30.,cq.x)),vec3(.66,.72,.79),$si*smoothstep(.34,.40,a3))),1);o1=vec4(.5,1,.5,1);}
}`;
let pG; export const ground = (lv = 13, lo = 1) => { pG ||= prog(GV, GF); const pg = (other.f() || [0, pG])[1]; g.disable(2884); U.$gn1 = N1; [0, 1].map((i) => { if (!i && lo > 1) return; U.$lv = i ? lo : 0; use(pg); g.bindVertexArray(vg[lo > 1 ? 0 : i]); lo > 1 && (g.drawElementsInstanced(4, ng[0], 5125, 0, 1), U.$lv = lo + 1, use(pg), g.bindVertexArray(vg[1])); g.drawElementsInstanced(4, ng[i], 5125, 0, i ? lv - (lo > 1 ? 1 : 0) : 1); }); };
export const nets = (p, lo, n) => { U.$gn1 = N1; for (const i of [0, 1]) { U.$lv = (lo > 1 ? lo : 0) + i; use(p); g.bindVertexArray(vg[i]); g.drawElementsInstanced(4, ng[i], 5125, 0, i ? n : 1); } };
// ---- the mountains' shadows, from the maps: for every place round the eye, the height below which the sun is hidden
const SW = 512; const sx = [0, 1].map(() => tex(SW, SW, 33326, 0, 1, 1, 1)), sa = sx.map((t) => fbo([t])); let pH;
let last = [9, 9, 9, 0, 0, 0]; export const hills = (L, C, alt) => {
  const s = 48 * 4 ** cl(floor(Math.log(max(alt, 1500) / 1500) / Math.log(4) + .5), 0, 4), q = s * 24, x = floor(C[0] / q + .5) * q, z = floor(C[2] / q + .5) * q; if (hypot(L[0] - last[0], L[1] - last[1], L[2] - last[2]) < .0025 && x === last[3] && z === last[4] && s === last[5] && !Sea.moved) return; last = [...L, x, z, s]; Sea.moved = 0;
  pH ||= prog(0, LAND + CLIP + G`out vec4 o;uniform vec4 $sd,$sw;uniform highp sampler2D $s0;float at(vec2 q){vec2 i=floor(q),f=q-i;ivec2 k=ivec2(i),m=textureSize($s0,0)-1;vec4 v=vec4(texelFetch($s0,clamp(k,ivec2(0),m),0).x,texelFetch($s0,clamp(k+ivec2(1,0),ivec2(0),m),0).x,texelFetch($s0,clamp(k+ivec2(0,1),ivec2(0),m),0).x,texelFetch($s0,clamp(k+1,ivec2(0),m),0).x);return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);}
void main(){vec2 c=gl_FragCoord.xy-.5;if($sd.z<0.){vec2 p=(c+.5)*$sw.z+$sw.xy;float u=$sw.z,m=max(raw(p),dat(p).x+raw(p))+0.;m=raw(p+$sd.xy*u*1.6)-u*1.6*$sd.w;for(float r=1.;r<3.;r++){float d=u*256.*r;m=max(m,raw(p+$sd.xy*d)-d*$sd.w);}o=vec4(m);return;}vec2 q=c+$sd.xy*$sd.z;float s=at(c),t=any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(textureSize($s0,0)-1)))?-1e5:at(q)-$sd.z*$sw.z*$sd.w;o=vec4(max(s,t));}`);
  const l = hypot(L[0], L[2]) || 1e-3, d = [L[0] / l, L[2] / l], t = max(L[1], .01) / l; let k = 0; U.$sw = [x - s * SW / 2, z - s * SW / 2, s, 0];
  U.$s0 = U.$nt; U.$sd = [...d, -1, t]; to(sa[0]); quad(pH); for (let r = 1; r < 200; r *= 2) { U.$s0 = sx[k]; k ^= 1; U.$sd = [...d, r, t]; to(sa[k]); quad(pH); } U.$sh0 = sx[k];
};
