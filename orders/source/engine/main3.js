// The 200 kB rung: Yosemite Valley.
import { cv, g, U, to, prog, quad } from './gl.js'; import { $vn } from './common.js'; import { cover, tall, riv, raw, X0, Z0, NW, NH, RIV, TREE, LIM, SKYL, Ice } from './land3.js';
import { bakeLeaves, bakeGround } from './tex.js'; import { tree, fern, grass, flower, upload } from './plant.js'; import { boulder, litter, log } from './plant_more.js'; import { SP } from './kinds.js';
import { plants, forest, gather, grow, bake, kinds, layers, trunk, LOD, wood } from './world.js'; import { ground, gh, wl, steep, hills, thaw } from './ground3.js';
import { size, T, FS, CAS, SM, skymap, light, finish, renew } from './light.js'; import { water, spray, FALLS } from './water3.js'; import { motes } from './motes.js'; import { heaven, stars, catalogue, climbers } from './heaven.js'; import { hear } from './sound3.js'; import { start, step, arrive, tour } from './hud3.js'; import { PLACES } from './guide3.js'; import { beasts, quad as quadK } from './beast3.js'; import { life, settle, seen, all, body } from './life.js'; import * as W from './fauna3.js';
import { sin, cos, tan, abs, min, max, floor, exp, sqrt, acos, hypot, PI, cl, mix, smooth, nrm, cross, dot, add, hash } from './math.js';
const add_ = (o) => { o.row = kinds.length; kinds.push(o); return o; };
const TR = SP.map((s, i) => add_({ tree: 1, sp: i, name: s.n, H: s.g[0], rad: s.g[1], m: [0, 1].map((l) => upload(tree(s.g, i * 7 + 11, l))) }));
const one = (m, name) => add_({ m: [upload(m)], low: m.h < 1, name });
const FE = one(fern(1, 9, .9, 6, 1.3), 'bracken'), SH = one(tree([1.7, .06, -6, 7, .5, 1, 0, [9, .04, 1.05, .62, .5, .7], [6, .2, .9, .45, .4, .6], [6, .1, .9, .4, .2, .5]], 5, 1), 'manzanita'), ST = [3, 4, 5, 6].map((s) => add_({ m: [upload(boulder(s))], name: 'granite' })), FL = [one(flower(9, 7, .4, .036, 10), 'wildflowers'), one(fern(19, 7, .42, 11, 3.2, .05), 'lupine')], GR = [one(grass(10, 46, .42, .3), 'meadow grass'), one(grass(11, 40, .66, .3), 'sedge'), one(grass(12, 22, .22, .3), 'grass'), one(grass(13, 70, .5, .10, .0028), 'bunchgrass')], DW = one(tree([2.6, .035, -5, 8, .55, 1, 0, [9, .12, .9, .42, .3, .5], [6, .2, .9, .42, .2, .6], [5, .1, .9, .4, .1, .5]], 6, 1), 'dogwood'), DL = one(litter(17, 9, .5, .11, 9), 'fallen leaves'), DL2 = one(litter(18, 5, .5, .2, 1), 'needles');
const LG = [one(log(5, -7), 'a fallen trunk'), one(log(6, -7), 'a fallen trunk')]; const lay = (s, t, r, f, tree) => layers.push({ s, t, r, f, tree, id: layers.length, c: new Map() });
// which tree: by height above the sea, how tall it is, water, slope, and which way the slope looks (a: chance)
const which = (x, z, h, H, a, b) => {
  const w = riv(x, z), wet = w[1] > -5 && abs(w[0]) < w[2] * .5 + 20, k = steep(x, z), n = (raw(x, z + 25) - raw(x, z - 25)) / 50, up = h + 260 * ($vn(x * .02, z * .02) - .5), sh = smooth(-.15, .35, n);
  if (wet && H < 24 && a < .5) return a < .18 ? 8 : a < .4 ? 9 : 10; if (H < 11 && k > .3 && up < 1750 && a < .85 - .5 * sh) return 7; if (up < 1600 && H < 21 && k < .35 && cover(x, z) < .55 && a < .5) return b > .5 ? 5 : 6;
  if (up < 1560) return a < .42 - .22 * sh ? (b > .5 ? 0 : 1) : a < .72 - .1 * sh ? 2 : a < .80 && H < 22 ? 5 : a < .9 - .1 * (1 - sh) ? 3 : 4;
  return up < 2080 ? (a < .3 ? 1 : a < .66 ? 4 : a < .84 ? 2 : H < 11 ? 7 : 0) : up < 2650 ? (a < .5 ? 12 : a < .78 ? 11 : a < .9 ? 4 : 1) : a < .7 ? 11 : 12;
};
const VIEWS = PLACES.map((p) => [p[1], p[2], p[3], { 'Tunnel View': 130, 'Glacier Point': 120, 'Taft Point': 120 }[p[0]] || (p[5] ? 60 : 75)]);                    // where trees keep out of the picture: place, which way, how far
const hid = (x, z, e = 1) => VIEWS.some(([a, b, y, r]) => { const X = x - a, Z = z - b, d = hypot(X, Z); return d < 13 * e ** .5 || d < r * e && (X * sin(y) - Z * cos(y)) > d * .8; });
const plantTree = (x, z, H, r, put) => { if (hid(x, z)) return; const h = raw(x, z), q = which(x, z, h, H, r(4), r(9)), s = TR[q]; put(s.row, x, gh(x, z) - .1, z, cl(H / s.H, q > 4 && q < 11 ? .45 : .2, 1.6), r(7) * 6.283, r(8)); };
const known = (x, z) => { const i = floor((x - X0) / 4 + .5), j = floor((z - Z0) / 4 + .5); return i > 2 && j > 2 && i < NW - 3 && j < NH - 3 && raw(x, z) < LIM ? 1 + (TREE[j * NW + i] > 0) + (TREE[j * NW + i + 1] > 0 || TREE[j * NW + i - 1] > 0 || TREE[j * NW + i + NW] > 0 || TREE[j * NW + i - NW] > 0) : 0; };
lay(5.2, 41.6, 0, (x, z, r, put) => {
  const c = cover(x, z), e = known(x, z); if (r(3) > (e ? e > 1 ? .12 : c * 1.05 : c * 1.15 - .04)) return; const w = riv(x, z); if (w[1] > -5 && abs(w[0]) < w[2] * .5 + 1.2) return; if (steep(x, z) > 1.7) return;
  plantTree(x, z, tall(x, z) * mix(e ? .35 : .8, e ? 1.5 : 3, r(6) ** 1.2), r, put);
}, 1);
layers[0].g = (x0, z0, t, put) => {                               // the real ones, each in its cell
  for (let j = max(3, floor((z0 - Z0) / 4 - .5)); j <= min(NH - 4, (z0 + t - Z0) / 4 + .5); j++) for (let i = max(3, floor((x0 - X0) / 4 - .5)); i <= min(NW - 4, (x0 + t - X0) / 4 + .5); i++) { const v = TREE[j * NW + i]; if (!v) continue; const r = (k) => hash(i, j, k + 900), x = X0 + i * 4 + 3 * (r(1) - .5), z = Z0 + j * 4 + 3 * (r(2) - .5); if (x < x0 || z < z0 || x >= x0 + t || z >= z0 + t) continue; const w = riv(x, z); if (w[1] > -5 && abs(w[0]) < w[2] * .5 + .5) continue; plantTree(x, z, v * 2.5 + 5 + 2 * r(6), r, put); }
};
lay(1.15, 13.8, 48, (x, z, r, put) => {
  const w = riv(x, z), k = steep(x, z), c = cover(x, z), e = abs(w[0]) - w[2] * .5, a = $vn(x * .09 + 11, z * .09), b = r(3), q = r(8), R6 = r(7) * 6.283, h = gh(x, z), wt = w[1] > -5; if (k > 1.3) return;
  const rk = smooth(.18, .7, k) * .16 + (wt && e < 2 ? .09 : 0) + .006; if (b < rk) return put(ST[r(5) * 4 | 0].row, x, h - .06, z, .22 + 1.9 * q ** 5 * (k > .2 ? 1.6 : .6), R6, q); if (wt && e < .4) return;
  if (c > .25 && a > .5 && b < .42 && h < 1700) return put(FE.row, x, h - .02, z, .6 + .7 * q, R6, r(9)); if ((k > .15 && a < .42 && b < .22 || h > 1800 && b < .05) && !hid(x, z, .5)) return put(SH.row, x, h - .02, z, .6 + .9 * q, R6, r(9)); if (b > .985 && c > .3 && !hid(x, z, .5)) return put(DW.row, x, h, z, .7 + 1.4 * q, R6, r(9)); if (b > .972 && b < .978 && c > .25 && k < .5 && h < 2700) return put(LG[r(5) * 2 | 0].row, x, h + .02, z, .55 + .8 * q, R6, q);
  if (b > .55 && b < .55 + .22 * smooth(.75, .3, c) * smooth(.9, .5, k) && h < 2900) put(GR[3].row, x, h - .02, z, .7 + .7 * q, R6, q);
});
lay(.42, 7.56, 18, (x, z, r, put) => {
  const w = riv(x, z), c = cover(x, z), k = steep(x, z); if (k > .9) return; const e = w[1] > -5 ? abs(w[0]) - w[2] * .5 : 50, h = gh(x, z), a = $vn(x * .033 + 20, z * .033) + .12 * ($vn(x * .61 + 9, z * .61) - .5), md = smooth(.32, .12, c + .25 * (a - .5)) * smooth(.5, .25, k) * (h < 1900 ? 1 : .15), b = r(3), q = r(8), R6 = r(7) * 6.283; if (e < .3) return;
  if (b < md * .96) return put((e < 3 ? GR[1] : GR[0]).row, x, h - .01, z, .55 + .6 * q, R6, q); if (b < smooth(.52, .7, a) * .5) return put(GR[2].row, x, h - .01, z, .7 + .6 * q, R6, q);
  if (b > .97 && md > .4 || b > .994 && c > .05 && h < 2600) return put(FL[a > .5 ? 1 : 0].row, x, h, z, .7 + .5 * q, R6, floor(a * 9 + q * .6) * .173 % 1); if (b > .72 && c > .2) put((q > .5 ? DL : DL2).row, x, h + .005, z, .6 + .9 * q, R6, q);
});
const habitat = (x, z) => { if (Ice.k > 0) return 'x'; const h = raw(x, z), k = steep(x, z), c = cover(x, z); return k > .9 ? 'r' : h > 2150 ? 'h' : c < .22 && k < .3 ? 'm' : 'w'; }; settle({ ...W, gh, water: wl, stream: riv, habitat });
// ---- the date, the hour, the weather, and the eye
const D = { hour: 8.4, year: .39, wet: 0, rain: 0, cloud: .24, sky: 0, run: 0, ice: 0, names: 1, wind: .5, x: -60, z: 60, y: 0, g: 0, yaw: 1.35, pitch: .04, fov: 62, scale: 1, q: 1, t: 0, fly: 0, flash: 0 }, K = {}, J = new Map(), Cs = [], MM = [];
U.$near = .12; U.$cs = CAS.map((r) => .5 / r); U.$sm = new Float32Array(48); U.$sw = [X0, Z0, 16, 0]; U.$ftr = LOD.far; let pv, pc, baked = 9, fr = 0, vf = 0, vs = 0, ms = 16, lid = 9;
onkeydown = onkeyup = (e) => { if (e.target.tagName !== 'INPUT') K[e.code] = e.type === 'keydown'; }; onblur = () => { for (const k in K) K[k] = 0; }; onwheel = (e) => D.fov = cl(D.fov + e.deltaY * .03, 4, 80);
cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); J.set(e.pointerId, [e.clientX, e.clientY, e.pointerType === 'touch' && e.clientX < innerWidth * .4, 0, 0]); };
cv.onpointerup = cv.onpointercancel = (e) => J.delete(e.pointerId);
cv.onpointermove = (e) => { const j = J.get(e.pointerId); if (!j) return; const a = e.clientX - j[0], b = e.clientY - j[1]; if (j[2]) j[3] = cl(a / 50, -1, 1), j[4] = cl(-b / 50, -1, 1); else j[0] += a, j[1] += b, D.yaw -= a * D.fov * 5e-5, D.pitch = cl(D.pitch + b * D.fov * 5e-5, -1.5, 1.5); };
catalogue(SKYL);
const move = (dt) => {
  const k = (a, b) => K['Key' + a] || K['Arrow' + b] ? 1 : 0; let f = k('W', 'Up') - k('S', 'Down'), s = k('D', 'Right') - k('A', 'Left'); for (const j of J.values()) if (j[2]) s += j[3], f += j[4];
  const sp = (D.fly ? 5 + D.y * .5 : 1.8) * (K.ShiftLeft ? 4 : 1), e = min(1, dt * 5); vf += (f * sp - vf) * e; vs += (s * sp - vs) * e; const c = cos(D.yaw), q = sin(D.yaw), up = D.fly ? cos(D.pitch) : 1;
  const p = [D.x + (q * vf * up + c * vs) * dt, 0, D.z + (q * vs - c * vf * up) * dt]; if (D.y < 3) trunk(p, .3); if (!D.fly && gh(p[0], p[2]) - D.g > hypot(p[0] - D.x, p[2] - D.z) * 2.2 + .3) p[0] = D.x, p[2] = D.z; [D.x, , D.z] = p;
  D.y = D.fly ? max(0, D.y + (vf * sin(D.pitch) + ((K.Space || 0) - (K.KeyC || 0)) * sp) * dt) : D.y * (1 - e * .6); const gy = max(gh(D.x, D.z), wl(D.x, D.z) - .5), o = D.g; D.g = dt ? max(D.g + (gy - D.g) * min(1, dt * (D.fly ? .8 : 7)), gy - 1.2) : gy; if (D.fly && dt) D.y = max(0, D.y + o - D.g); return hypot(vf, vs) * dt;
};
const go = (x, z, yaw = D.yaw, pitch = 0, y = 0, fov = 62) => { Object.assign(D, { x, z, yaw, pitch, y, fov, fly: y ? 1 : 0, g: max(gh(x, z), wl(x, z) - .5) }); pc = 0; lid = 9; renew(); };
const curve = (P, y) => { let i = 0; while (i < P.length - 2 && P[i + 1][0] < y) i++; const [a, b] = [P[i], P[i + 1]]; return mix(a[1], b[1], cl((y - a[0]) / (b[0] - a[0]))); };
const render = (dt) => {
  fr++; D.t += dt; if (D.run === 1) D.hour += dt / 6; if (D.run === 2) D.year += dt / 120; if (D.hour >= 24) D.hour -= 24, D.year += 1 / 365; D.year = (D.year + 1) % 1; const we = min(1, dt * .25); D.rain += ([0, 0, .9][D.sky] - D.rain) * we; D.cloud += ([.24, .72, 1][D.sky] - D.cloud) * we; D.flash *= .8;
  const walk = tour(dt) ? move(dt) * 0 : move(dt), { hour, year } = D, w = max(2, floor(innerWidth * D.scale)), h = max(2, floor(innerHeight * D.scale)), t = D.t; if (cv.width !== w || cv.height !== h) cv.width = w, cv.height = h; size(w, h);
  const autumn = year < .4 ? smooth(.31, .2, year) : smooth(.76, .88, year), leaves = year < .4 ? smooth(.27, .37, year) : 1 - smooth(.86, .94, year), spring = smooth(.27, .33, year) * (1 - smooth(.36, .46, year)); D.snl = curve([[0, 1130], [.11, 1130], [.14, 1200], [.2, 1340], [.3, 1900], [.38, 2600], [.46, 3000], [.55, 4800], [.8, 4800], [.86, 2900], [.93, 1900], [1, 1130]], year); D.flow = curve([[0, .3], [.2, .45], [.3, .8], [.38, 1], [.46, .85], [.55, .4], [.65, .12], [.75, .05], [.85, .12], [1, .3]], year);
  if (Ice.k !== D.ice) { const e = D.ice - Ice.k, n = abs(e) < .02 ? D.ice : Ice.k + dt * .22 * (e > 0 ? 1 : -1); if (!Ice.k !== !n) all.clear(); U.$ice = Ice.k = n; thaw(); } if (Ice.k > 0) D.snl -= 1300 * min(1, Ice.k), D.flow = 0;
  U.$snl = D.snl; U.$flow = D.flow; U.$hf = smooth(.9, .98, year) + smooth(.33, .24, year); const snow = smooth(-80, 160, D.g - D.snl); U.$sea = [max(autumn, smooth(.5, .7, year) * .6), leaves + .02, spring, snow]; U.$sha = .62 - .15 * leaves; 
  const H = heaven(year, hour, 37.7378, -119.5915), s = H.sun, moon = H.moon, m = 1 / (max(s[1], 0) + .15 * max(93.9 - acos(cl(s[1])) * 57.3, 1) ** -1.253), day = smooth(-.03, .06, s[1]), nt = s[1] < -.045, mo = max(0, moon[1]) ** .5 * .05 * H.lit ** 1.6 + 1e-4;
  U.$ex = (1.12 + .4 * snow) * (1 + D.flash) * mix(.30 + .16 * H.lit * smooth(0, .2, moon[1]), 1, smooth(-.16, .02, s[1])); U.$moon = moon; U.$sun = s; U.$li = nt ? moon[1] > .02 ? moon : [.3, .9, .3] : s; U.$sc = nt ? [.55 * mo, .75 * mo, mo] : [.046, .108, .265].map((b) => 20 * exp(-(b + .03) * m * .85) * day * (1 - .9 * D.rain));
  D.wet += (D.rain - D.wet) * min(1, dt * .2); U.$cl = [D.cloud, t * .004, t * .0015, 1.2 + 2 * D.rain]; U.$T = [t, year, D.wet, 0]; const wa = .8 + .5 * sin(t * .03), wd = D.wind * (.7 + .5 * $vn(t * .11, 3)) * (1 + D.rain); U.$wind = [cos(wa), sin(wa), wd, 0];
  U.$wx = [D.rain * (1 - snow), D.rain * snow * .5, 0, h]; U.$st = D.q > .6 ? 16 : 9; { const b = abs(year - baked) > .012; if (b) baked = year; bake(b, dt === 0 || DEV && D.hold); }
  const C = [D.x, D.g + 1.65 + D.y + .025 * sin(t * 9) * cl(hypot(vf, vs)) * !D.fly, D.z], cp = cos(D.pitch), F = [sin(D.yaw) * cp, sin(D.pitch), -cos(D.yaw) * cp], R = nrm(cross(F, [0, 1, 0])), P = cross(R, F), a = w / h, fy = 1 / tan(D.fov * PI / 360) * (a > 1 ? 1 : a * 1.35), fx = fy / a; C[1] = max(C[1], gh(C[0], C[2]) + .4);
  U.$cam = C; U.$F = F; U.$R = R.map((x) => x / fx); U.$P = P.map((x) => x / fy);
  const ha = (b) => { let r = 0, q = 1, n = fr % 16 + 1; while (n) q /= b, r += q * (n % b), n = floor(n / b); return r - .5; }, Pr = (x, y) => [0, 1, 2].flatMap((i) => [R[i] * fx + F[i] * x * 2 / w, P[i] * fy + F[i] * y * 2 / h, F[i], F[i]]).concat([0, 0, -.24, 0]), vp = Pr(ha(2), ha(3)), v0 = Pr(0, 0);
  U.$mv = pc ? add(C, pc, -1) : [0, 0, 0]; U.$pv = pv || v0; pv = v0; pc = C; U.$fog = [.00001 + .00035 * exp(-((hour - 6.8) ** 2) / 3) + .003 * D.rain, 45, 1205, 0];
  gather(C, F, D.q); if (dt) life(dt, C, t, day); U.$vp = vp; grow(C, DEV && D.hold ? 1e4 : 3);
  const L = U.$li, X = nrm(cross([0, 1, .01], L)), Y = cross(L, X); g.disable(2929); hills(L); g.enable(2929); g.depthFunc(515); skymap();
  CAS.map((r, c) => {
    if (!MM[c] || !(DEV && D.hold || fr % [1, 2, 8][c])) { const o = [F[0], 0, F[2]].map((x) => x * r * .72), q = 2 * r / SM, sn = (A) => { const e = dot(A, C) + dot(A, o); return floor(e / q) * q - dot(A, C); }, z = 1 / (r + 160), M = MM[c] = [0, 1, 2].flatMap((i) => [X[i] / r, Y[i] / r, -L[i] * z, 0]).concat([-sn(X) / r, -sn(Y) / r, dot(o, L) * z, 1]);
      Cs[c] = C; U.$vp = M; to(FS[c]); g.enable(32823); g.polygonOffset(1.5, 2); g.clear(256); plants(1, c); beasts(1); if (c) forest(1); g.disable(32823); }
    const M = MM[c].slice(), d = add(C, Cs[c], -1); d.map((v, k) => { for (let i = 0; i < 3; i++) M[12 + i] += M[k * 4 + i] * v; }); U.$sm.set(M, c * 16);
  });
  U.$vp = vp; to(T.f[0]); g.clear(16640); ground(); plants(0); beasts(0); forest(0); g.disable(2929); light(); water(); stars(H.M, smooth(-.02, -.18, s[1]) * (1 - D.cloud * .9)); if (!(Ice.k > 0)) climbers(smooth(-.05, -.2, s[1]) * smooth(.27, .36, year) * smooth(.88, .8, year)); spray(); motes(); finish(); step(dt, C, F, R, P, fx, fy, D.yaw);
  if (dt) { const w = riv(D.x, D.z), e = [riv(D.x + 4, D.z)[0] - w[0], riv(D.x, D.z + 4)[0] - w[0]], q = hypot(...e) || 1, near_ = w[1] > -5 ? max(0, abs(w[0]) - w[2] * .5) : 60, k = steep(D.x, D.z), sl = w[1] > -5 ? steep(D.x - e[0] / q * w[0], D.z - e[1] / q * w[0]) : 0; let f = [0, 0, 1, 0]; for (const a of FALLS) { const l = hypot(a.x - C[0], a.z - C[2]), v = cl(D.flow * (a.h / 100) ** .7 * a.w / 16 * 26 / (l + 26)); if (v > f[3]) f = [a.x - C[0], a.y + a.h * .3 - C[1], a.z - C[2], v]; }
    const hab = habitat(D.x, D.z), h = D.g; hear(dt, { yaw: D.yaw, brook: [-e[0] / q * w[0], -e[1] / q * w[0], D.flow ** .5 * (.25 + 2.2 * min(sl, .5)) * w[2] / 20 / (1 + near_ * .12 + D.y * .1)], falls: f, wind: wd * (1 + min(D.y, 300) * .004), needles: hab === 'm' ? .3 : cover(D.x, D.z) * 1.3, rain: D.rain * (1 - snow), day, twilight: smooth(-.2, -.02, s[1]) * smooth(.16, .03, s[1]), year, hab, walk: D.fly ? 0 : walk, ground: snow > .5 ? 's' : wl(D.x, D.z) > gh(D.x, D.z) ? 'w' : k > .7 ? 'r' : hab === 'm' ? 'g' : hab === 'h' || hab === 'r' ? 'd' : 'n', frogs: (1 - day) * smooth(.1, .2, year) * smooth(.52, .4, year) * smooth(70, 10, near_ + D.y) * smooth(1700, 1300, h), bugs: (1 - day) * smooth(.45, .58, year) * smooth(.85, .76, year) * smooth(40, 5, D.y), storm: D.sky > 1 && D.rain > .5, flash: () => D.flash = 5 }); }
};
let last = 0; const loop = (n) => {
  const d = n - last; last = n; if (DEV && D.still) return requestAnimationFrame(loop); ms += (min(d, 34) - ms) * .04;
  // as sharp a picture as this machine can keep up with, found once for each place and then left alone
  if (fr % 50 === 49) { if (ms > 20.5) lid = D.scale * .9, D.scale > .55 ? D.scale = lid : D.q = max(.35, D.q * .8), ms = 17; else if (ms < 17.5) { const s = min(devicePixelRatio, 1.6, lid, D.scale * 1.3); if (s > D.scale * 1.04) D.scale = s; } }
  render(min(.05, d / 1e3)); requestAnimationFrame(loop);
};
bakeLeaves(); bakeGround(); start(D, go); arrive(PLACES[0]);
if (DEV) {
  D.zoo = (from = 0, step = 2.2) => { const G = [], f = [sin(D.yaw), -cos(D.yaw)]; W.quads.map((_, i) => { if (i < from) return; const k = body(W.quads, i, quadK, 'q'), a = (i - from - (W.quads.length - from - 1) / 2) * step; G.push({ k, x: D.x + f[0] * 4.5 - f[1] * a, z: D.z + f[1] * 4.5 + f[0] * a, dir: D.yaw + 1.2, s: 1, t: 1e9, m: 0, v: 0, ph: 0, f: 0, L: 0, to: D.yaw + 1.2 }); k.s.up = 1; k.s.shy = 0; }); all.set('zoo', G); };
  window.S = Object.assign(D, { go, arrive, PLACES, renew, loop, ready: 1, U, T, kinds, layers, render, gh, wl, raw, riv, cover, steep, FALLS, RIV, wood, seen, Ice, still: 1, pv: {} });
  D.view = (name, expr) => { const p = D.pv[name + expr] ||= prog(0, `uniform sampler2D ${name};uniform vec2 u_px;out vec4 o;void main(){vec4 t=texture(${name},gl_FragCoord.xy*u_px);${expr}}`); to(0, cv.width, cv.height); quad(p); };
} else requestAnimationFrame(loop);
