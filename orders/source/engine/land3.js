// Yosemite Valley from its measured maps: heights every 4 m in the valley and 64 m round it, tree cover, and the streams.
// One set of functions, twice: as text for the shaders, and as script for everything that stands on the ground.
import { G, g, U, tex, fbo, prog, to, quad, mips } from './gl.js'; import { $vn } from './common.js'; import { coder, wave, finer, num, stand } from './codec.js';
import { floor, abs, min, max, sqrt, hypot, exp, cl, mix, smooth, sin, cos, atan2, PI } from './math.js';
export const X0 = -7944, Z0 = -3328, NW = 3488, NH = 1600, C0 = 4, X1 = -14600, Z1 = -11200, OW = 536, OH = 336, C1 = 64;   // the window, and all of it
const bit = coder(window.D8, window.O8 | 0), FAR = [104, 123, 218, 100, 13];
export const HO = wave(bit, OW, OH, 4, 2.6, .8, 0, FAR), HI = finer(bit, HO, OW, 104, 123, 218, 100, 4, 7.2, .75);
export const CV = wave(bit, 872, 400, 5, .55, 1), TP = wave(bit, 268, 168, 4, 4, .8), CO = wave(bit, OW, OH, 5, .45, 1);       // cover at 16 m, and tree height and cover at 64 m
// the streams: from mouth to source, each with the land it drains (km2) at both ends
export const ST = []; for (let n = num(bit, 6); n--;) { const k = num(bit, 9), a = num(bit, 14) / 8, b = num(bit, 14) / 8, p = [[num(bit, 13) * 8 - 14600, num(bit, 12) * 8 - 11200]]; for (let i = 1; i < k; i++) { const m = num(bit, 3) + 3, s = (v) => v << 1 >> 1; const f = () => { const v = num(bit, m); return (v & 1 ? -(v >> 1) - 1 : v >> 1) * 8; }; p.push([p[i - 1][0] + f(), p[i - 1][1] + f()]); } ST.push({ a, b, p }); }
export const LIM = num(bit, 12), TREE = stand(bit, NW, NH, HI, CV, 872, 400, LIM);                   // the valley's single trees, a cell of 4 m each: 0, or their height in steps of 2.5 m
export const SKYL = []; { let a = 0; for (let n = num(bit, 10); n--;) { const e = num(bit, 6); a = e > 62 ? num(bit, 12) : a + e; SKYL.push([a / 4095 * 2 * PI, (num(bit, 11) / 2047 - .5) * PI, num(bit, 4) / 2.4 - 1.5, num(bit, 3) / 7]); } }        // the brightest stars
// smooth reading of a map: a quadratic spline through nine numbers
const spl = (A, w, h, x, y) => {
  const i = cl(floor(x + .5), 1, w - 2), j = cl(floor(y + .5), 1, h - 2), f = cl(x - i, -.5, .5), e = cl(y - j, -.5, .5), a = .5 * (.5 - f) ** 2, b = .75 - f * f, c = .5 * (.5 + f) ** 2, k = j * w + i, r = (k) => A[k - 1] * a + A[k] * b + A[k + 1] * c;
  return r(k - w) * .5 * (.5 - e) ** 2 + r(k) * (.75 - e * e) + r(k + w) * .5 * (.5 + e) ** 2;
};
export const edge = (x, z) => smooth(0, 160, min(x - X0 - 8, z - Z0 - 8, X0 + NW * C0 - 12 - x, Z0 + NH * C0 - 12 - z));
export const rock = (x, z) => { const e = edge(x, z), o = e < 1 ? spl(HO, OW, OH, (x - X1) / C1 - .5, (z - Z1) / C1 - .5) : 0; return e > 0 ? mix(o, spl(HI, NW, NH, (x - X0) / C0, (z - Z0) / C0), e) : o; };
// the ice ages: how high the glacier stood, 1: some 20,000 years ago, its snout at Bridalveil Meadow, 2: about a million years ago, to the brim and over Glacier Point
export const Ice = { k: 0 }, icy = (x, z) => { const q = cl((x + 5600) / 11600, 0, 1.15), a = q > 0 ? 1180 + 900 * q ** 1.6 + 130 * sqrt(q) : 0, b = 1950 + 480 * (1 - max(1 - (x + 9000) / 17200, 0) ** 2.4), k = Ice.k; return k > 0 ? 40 * ($vn(x * .0016, z * .0016) - .5) + 9 * ($vn(x * .011, z * .011) - .5) + (k < 1 ? a - 700 * (1 - k) : mix(a, b, k - 1)) : -1e4; };
export const raw = (x, z) => max(rock(x, z), icy(x, z));
// ---- water: every stream as a chain of points 6 m apart with its level, width and distance from the mouth
const RW = 1744, RH = 800, RV = new Float32Array(RW * RH * 4).fill(1); for (let i = 0; i < RV.length; i += 4) RV[i] = 60;
export const RIV = ST.map(({ a, b, p }, si) => {
  const q = []; for (let i = 0; i + 1 < p.length; i++) { const A = p[max(i - 1, 0)], B = p[i], C = p[i + 1], D = p[min(i + 2, p.length - 1)], L = hypot(C[0] - B[0], C[1] - B[1]), n = max(1, floor(L / 6)); for (let k = 0; k < n; k++) { const t = k / n, f = (e) => .5 * (2 * B[e] + (C[e] - A[e]) * t + (2 * A[e] - 5 * B[e] + 4 * C[e] - D[e]) * t * t + (3 * B[e] - A[e] - 3 * C[e] + D[e]) * t ** 3); q.push([f(0), f(1), 0, 0]); } }
  const n = q.length; q.map((v, i) => { v[2] = raw(v[0], v[1]); const l = hypot(v[0] - 3746, v[1] + 1321); v[3] = max(min(30, 2.1 * mix(a, b, i / n) ** .42 * (si ? .8 : 1.05)), 64 * (1 - (l / 210) ** 2)); });      // Mirror Lake is Tenaya Creek, stopped by a rockfall
  for (let i = 1; i < n; i++) q[i][2] = max(q[i][2], q[i - 1][2]);                        // water never runs uphill
  let s = 0; q.map((v, i) => { if (i) s += hypot(v[0] - q[i - 1][0], v[1] - q[i - 1][1]); v[4] = s; const c = q[min(i + 1, n - 1)], d = q[max(i - 1, 0)], l = hypot(c[0] - d[0], c[1] - d[1]) || 1; v[5] = (c[0] - d[0]) / l; v[6] = (c[1] - d[1]) / l; });
  for (let k = 0; k < 3; k++) for (let i = 1; i < n - 1; i++) if (q[i + 1][2] - q[i - 1][2] < 4) q[i][2] = (q[i - 1][2] + q[i][2] * 2 + q[i + 1][2]) / 4;
  // the nearest stream to every place: signed distance across, level over the ground, width
  for (const v of q) { const R = v[3] > 31 ? 9 : 5; const ci = floor((v[0] - X0) / 8), cj = floor((v[1] - Z0) / 8); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = ci + i, Y = cj + j; if (X < 0 || Y < 0 || X >= RW || Y >= RH) continue; const x = X0 + X * 8, z = Z0 + Y * 8, dx = x - v[0], dz = z - v[1], c = dx * v[6] - dz * v[5], d = hypot(c, max(0, abs(dx * v[5] + dz * v[6]) - 3.5)) * (c < 0 ? -1 : 1), k = (Y * RW + X) * 4; if (abs(d) - v[3] * .5 < abs(RV[k]) - RV[k + 2] * .5) RV[k] = d, RV[k + 1] = v[2] - .75, RV[k + 2] = v[3], RV[k + 3] = 1; } }
  return q;
});
for (let i = 0; i < RW * RH; i++) RV[i * 4 + 1] = RV[i * 4 + 3] > .5 && RV[i * 4] < 59 ? RV[i * 4 + 1] - HI[(i / RW | 0) * 2 * NW + i % RW * 2] : -9;
const lin = (A, w, h, n, k, x, y) => { x = cl(x, 0, w - 1.001); y = cl(y, 0, h - 1.001); const i = floor(x), j = floor(y), f = x - i, e = y - j, o = (j * w + i) * n + k; return (A[o] * (1 - f) + A[o + n] * f) * (1 - e) + (A[o + w * n] * (1 - f) + A[o + w * n + n] * f) * e; };
// between two streams the side changes, and with it the sign: far from both that is no stream to cross, so there the sign goes
export const riv = (x, z) => {
  const u = (x - X0) / 8, v = (z - Z0) / 8; if (Ice.k > 0 || u < 0 || v < 0 || u >= RW - 1 || v >= RH - 1) return [60, -9, 1];
  const i = floor(u), j = floor(v), a = (j * RW + i) * 4, b = a + RW * 4, f = u - i, e = v - j, L = (k, h) => (h(RV[a + k]) * (1 - f) + h(RV[a + 4 + k]) * f) * (1 - e) + (h(RV[b + k]) * (1 - f) + h(RV[b + 4 + k]) * f) * e;
  return [L(0, max(abs(RV[a]), abs(RV[a + 4]), abs(RV[b]), abs(RV[b + 4])) > 14 ? abs : (v) => v), L(1, (v) => v), L(2, (v) => v)];
};
export const cover = (x, z) => { if (Ice.k > 0) return 0; const e = edge(x, z), o = lin(CO, OW, OH, 1, 0, (x - X1) / 64 - .5, (z - Z1) / 64 - .5); return cl(e > 0 ? mix(o, lin(CV, 872, 400, 1, 0, (x - X0) / 16 - .5, (z - Z0) / 16 - .5), e) : o); };
export const tall = (x, z) => max(4, lin(TP, 268, 168, 1, 0, (x - X1) / 128 - .5, (z - Z1) / 128 - .5));
// ---- the same to the shaders
const T3 = (A, w, h, f, F, t, m = 1) => { const T = tex(w, h, f, 0, m, 1, t === 5126 && F === 6403); g.texSubImage2D(3553, 0, 0, 0, w, h, F, t, A); return T; };
g.getExtension('OES_texture_float_linear'); U.$ice = 0; U.$h0 = T3(HI, NW, NH, 33326, 6403, 5126); U.$h1 = T3(HO, OW, OH, 33326, 6403, 5126);
{ const H = tex(RW, RH, 34842, 0, 1, 1); g.texSubImage2D(3553, 0, 0, 0, RW, RH, 6408, 5126, RV); U.$rv = H; }
{ const A = new Uint8Array(872 * 400 * 4); for (let j = 0; j < 400; j++) for (let i = 0; i < 872; i++) { const k = (j * 872 + i) * 4; A[k] = cl(CV[k / 4]) * 255; A[k + 1] = tall(X0 + i * 16 + 8, Z0 + j * 16 + 8) * 4; A[k + 3] = 255; } U.$cv = T3(A, 872, 400, 32856, 6408, 5121, 10); mips(U.$cv); const B = new Uint8Array(OW * OH * 4); for (let i = 0; i < OW * OH; i++) B[i * 4] = cl(CO[i]) * 255, B[i * 4 + 1] = TP[(i / OW >> 1) * 268 + (i % OW >> 1)] * 4, B[i * 4 + 3] = 255; U.$co = T3(B, OW, OH, 32856, 6408, 5121, 9); mips(U.$co); }
export const LAND = G`
uniform highp sampler2D $h0,$h1;uniform sampler2D $rv,$cv,$co;
const vec4 WI=vec4(-7944,-3328,13952,6400),WO=vec4(-14600,-11200,34304,21504);
float spl(highp sampler2D t,vec2 p){ivec2 s=textureSize(t,0);vec2 i=clamp(floor(p+.5),vec2(1),vec2(s-2)),f=clamp(p-i,-.5,.5);ivec2 k=ivec2(i);vec3 a=vec3(.5*(.5-f.x)*(.5-f.x),.75-f.x*f.x,.5*(.5+f.x)*(.5+f.x)),b=vec3(.5*(.5-f.y)*(.5-f.y),.75-f.y*f.y,.5*(.5+f.y)*(.5+f.y));float r=0.;for(int y=-1;y<2;y++){vec3 q=vec3(texelFetch(t,k+ivec2(-1,y),0).x,texelFetch(t,k+ivec2(0,y),0).x,texelFetch(t,k+ivec2(1,y),0).x);r+=dot(q,a)*b[y+1];}return r;}
float edge(vec2 p){vec2 q=min(p-WI.xy-8.,WI.xy+WI.zw-12.-p);return smoothstep(0.,160.,min(q.x,q.y));}
uniform float $ice;float rock_(vec2 p){float e=edge(p),o=e<1.?spl($h1,(p-WO.xy)/64.-.5):0.;return e>0.?mix(o,spl($h0,(p-WI.xy)/4.),e):o;}
float icy(vec2 p){float q=clamp((p.x+5600.)/11600.,0.,1.15),a=q>0.?1180.+900.*pow(q,1.6)+130.*sqrt(q):0.,b=1950.+480.*(1.-pow(max(1.-(p.x+9000.)/17200.,0.),2.4));return $ice>0.?40.*(vn(p*.0016)-.5)+9.*(vn(p*.011)-.5)+($ice<1.?a-700.*(1.-$ice):mix(a,b,$ice-1.)):-1e4;}
float raw(vec2 p){return max(rock_(p),icy(p));}
vec3 riv(vec2 p){vec2 u=(p-WI.xy)/8.,f=fract(u);ivec2 i=ivec2(floor(u)),s=textureSize($rv,0)-2;if($ice>0.||i.x<0||i.y<0||i.x>s.x||i.y>s.y)return vec3(60,-9,1);
vec3 a=texelFetch($rv,i,0).xyz,b=texelFetch($rv,i+ivec2(1,0),0).xyz,c=texelFetch($rv,i+ivec2(0,1),0).xyz,d=texelFetch($rv,i+1,0).xyz;
if(max(max(abs(a.x),abs(b.x)),max(abs(c.x),abs(d.x)))>14.)a.x=abs(a.x),b.x=abs(b.x),c.x=abs(c.x),d.x=abs(d.x);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
vec2 covr(vec2 p,float l){return $ice>0.?vec2(0):mix(textureLod($co,(p-WO.xy)/WO.zw,max(0.,l-2.)).xy,textureLod($cv,(p-WI.xy)/WI.zw,l).xy,edge(p))*vec2(1,63.75);}
`;
