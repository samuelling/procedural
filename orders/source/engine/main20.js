import { cv, g, U, to, prog, quad } from './gl.js'; import { $vn } from './common.js'; import { gh, gw, sx } from './land20.js';
import { bakeLeaves, bakeGround } from './tex.js'; import { tree, fern, grass, flower, upload } from './plant.js';
import { ground, plants, forest, gather, bake, kinds, layers, trunk } from './world.js'; import { size, T, FS, CAS, SM, skymap, light, finish, renew } from './light.js'; import { water } from './water.js'; import { motes } from './motes.js'; import { listen, hear } from './sound20.js'; import { life, all } from './life20.js'; import { beasts, stone } from './beast.js';
import { sin, cos, tan, abs, min, max, floor, exp, sqrt, acos, hypot, PI, cl, mix, smooth, nrm, cross, dot, add } from './math.js';
const B = document.body; B.hidden = 0; B.innerHTML = `<title>A forest</title><style>body{margin:0;overflow:hidden;color:#fff;font:14px system-ui}canvas{width:100vw;height:100vh;touch-action:none}p{position:fixed;bottom:0;left:1em}input{width:5em}</style><p><button>fly</button> <button>sound</button> hour <input type=range max=24 step=.01> season <input type=range max=1 step=.001> rain <input type=range max=1 step=.01><br>drag to look, WASD or left thumb to walk`; B.append(cv);
// ---- the kinds of thing that grow. A tree: height, trunk, bark, card, card size, cards to a twig, cone or not, then its levels
const SP = [
  [23, .27, -1, 0, .92, 1, 1, [165, .08, 1.66, .150, -.30, .10], [19, .06, .75, .30, -.25, .12]],                 // spruce
  [18, .17, -3, 1, .78, 1, 0, [26, .28, .75, .22, .5, .35], [8, .2, .7, .36, -.35, .4], [9, .15, .9, .3, -.4, .4]],   // birch
  [19, .42, -4, 2, .95, 1, 0, [13, .26, 1.0, .36, .55, .8], [9, .25, .85, .36, .35, .8], [10, .15, .9, .32, .2, .6]],     // oak
  [22, .36, -5, 3, .88, 1, 0, [17, .30, .85, .30, .6, .45], [9, .2, .8, .38, .25, .5], [10, .1, .9, .32, .0, .4]],     // beech
];
const add_ = (o) => { o.row = kinds.length; kinds.push(o); return o.row; };
const TR = [[0, 11], [0, 12], [1, 31], [1, 32], [2, 41], [2, 42], [3, 51], [3, 52]].map(([s, seed]) => add_({ tree: 1, sp: s, rad: SP[s][1], m: [0, 1].map((l) => upload(tree(SP[s], seed, l))) }));
const one = (m) => add_({ m: [upload(m)], low: m.h < 1 });
const FE = one(fern(1, 11, .95, 4)), SH = one(fern(5, 26, .62, 5, 1.5, .25)), ST = [3, 4].map((s) => add_({ m: [stone(s)] })), FL = [one(flower(9, 7, .32, .045, 7)), one(flower(9, 4, .6, .08, 7))], GR = [one(grass(10, 46, .34, .3)), one(grass(11, 40, .52, .3))], SA = one(fern(15, 9, .55, 3, 2.2, .1)), DL = one(fern(17, 7, .11, 6, .25, .1));
const lay = (s, t, r, f, tree) => layers.push({ s, t, r, f, tree, id: layers.length, c: new Map() });
const dist = (x, z) => abs(x - sx(z));
lay(5.2, 41.6, 430, (x, z, r, put) => {
  const s = dist(x, z), h = gh(x, z), n = $vn(x * .03, z * .03), o = $vn(x * .012 + 40, z * .012), c = $vn(x * .045 + 3, z * .045);
  if (s < 3.4 || r(3) > .93 - .75 * smooth(.62, .8, $vn(x * .025 + 80, z * .025))) return;
  const up = smooth(10, 45, h - gw(z)), k = r(4), sp = c > .5 + .1 * k || up > .5 && k < .7 ? (k < .8 ? 0 : 2) : s < 14 && k < .5 ? 2 : o > .5 ? (k < .62 ? 6 : k < .82 ? 4 : 2) : k < .45 ? 4 : k < .75 ? 2 : 6;
  put(TR[sp + (r(5) > .5)], x, h - .1, z, mix(.45, 1.12, r(6) ** .55), r(7) * 6.283, r(8));
}, 1);
lay(1.15, 13.8, 46, (x, z, r, put) => {
  const s = dist(x, z), h = gh(x, z), w = h - gw(z), a = $vn(x * .09 + 11, z * .09), k = r(3); if (w < .02 && k > .12) return;
  const R6 = r(7) * 6.283, q = r(8);
  if (k < .035 || s < 4.5 && k < .16) return put(ST[r(5) > .5 ? 1 : 0], x, h - .05, z, (s < 5 ? .22 : .3) + .75 * q ** 4, R6, q);
  if (w < .1) return; if (a > .46 && k < .62) return put(FE, x, h - .02, z, .6 + .7 * q, R6, r(9));
  if (a < .34 && k < .4) return put(SH, x, h - .02, z, .6 + .6 * q, R6, r(9)); if (k > .955) return put(SA, x, h, z, .7 + 1.6 * q, R6, r(9));
});
lay(.42, 7.56, 17, (x, z, r, put) => {
  const s = dist(x, z), h = gh(x, z), w = h - gw(z), a = $vn(x * .033 + 20, z * .033) + .12 * ($vn(x * .61 + 9, z * .61) - .5) + .35 * exp(-abs(s - 3.6) * .7), k = r(3), q = r(8), R6 = r(7) * 6.283; if (w < .03) return;
  if (k < smooth(.46, .66, a) * .95) return put(GR[s < 5 ? 1 : k < .1 ? 1 : 0], x, h - .01, z, .6 + .7 * q, R6, q);
  if (k > .985 && a > .38) return put(FL[a > .5 ? 1 : 0], x, h, z, .8 + .4 * q, R6, q); if (k > .8) put(DL, x, h + .005, z, .6 + .9 * q, R6, q);
});
// ---- the hour, the season, the weather, and the eye
const D = { hour: 7.5, year: .42, wet: 0, rain: 0, wind: .55, x: sx(12) + 3.4, z: 12, y: 0, g: 0, yaw: 0, pitch: -.03, fov: 62, scale: 1, q: 1, t: 0, fly: 0, auto: 1 }, K = {}, J = new Map(), Cs = [], MM = [];
U.$near = .12; U.$cs = CAS.map((r) => .5 / r); U.$sm = new Float32Array(48); let pv, pc, baked = 9, fr = 0, vf = 0, vs = 0, ms = 16;
const [ub, vb] = B.querySelectorAll('button'); B.querySelectorAll('input').forEach((e, i) => { const k = ['hour', 'year', 'rain'][i]; e.value = D[k]; e.oninput = () => D[k] = +e.value; }); ub.onclick = () => { D.auto = 0; ub.innerText = (D.fly ^= 1) ? 'walk' : 'fly'; if (D.fly) D.y = 6; }; vb.onclick = listen;
onkeydown = onkeyup = (e) => { K[e.code] = e.type === 'keydown'; D.auto = 0; }; onwheel = (e) => D.fov = cl(D.fov + e.deltaY * .03, 8, 80);
cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); D.auto = 0; J.set(e.pointerId, [e.clientX, e.clientY, e.pointerType === 'touch' && e.clientX < innerWidth * .4, 0, 0]); };
cv.onpointerup = cv.onpointercancel = (e) => J.delete(e.pointerId);
cv.onpointermove = (e) => { const j = J.get(e.pointerId); if (!j) return; const a = e.clientX - j[0], b = e.clientY - j[1]; if (j[2]) j[3] = cl(a / 50, -1, 1), j[4] = cl(-b / 50, -1, 1); else j[0] += a, j[1] += b, D.yaw -= a * D.fov * 5e-5, D.pitch = cl(D.pitch + b * D.fov * 5e-5, -1.5, 1.5); };
const sun = (h, dec) => { const a = (h - 12) / 12 * PI; return nrm([-cos(dec) * sin(a), .7 * sin(dec) + .71 * cos(dec) * cos(a), .7 * cos(dec) * cos(a) - .71 * sin(dec)]); };
const move = (dt) => {
  const k = (a, b) => K['Key' + a] || K['Arrow' + b] ? 1 : 0; let f = k('W', 'Up') - k('S', 'Down'), s = k('D', 'Right') - k('A', 'Left'); for (const j of J.values()) if (j[2]) s += j[3], f += j[4];
  if (D.auto) { const n = D.z - 5; D.yaw += (Math.atan2(sx(n) + 3.4 - D.x, 5) + .35 * sin(D.t * .13) - D.yaw) * min(1, dt); f = .35; }
  const sp = (D.fly ? 5 + D.y * .4 : 1.8) * (K.ShiftLeft ? 3 : 1), e = min(1, dt * 5); vf += (f * sp - vf) * e; vs += (s * sp - vs) * e; const c = cos(D.yaw), q = sin(D.yaw), up = D.fly ? cos(D.pitch) : 1;
  const p = [D.x + (q * vf * up + c * vs) * dt, 0, D.z + (q * vs - c * vf * up) * dt]; if (D.y < 3) trunk(p, .3); [D.x, , D.z] = p;
  D.y = D.fly ? max(0, D.y + (vf * sin(D.pitch) + ((K.Space || 0) - (K.KeyC || 0)) * sp) * dt) : D.y * (1 - e * .6); const gy = max(gh(D.x, D.z), gw(D.z) - .25); D.g = dt ? max(D.g + (gy - D.g) * min(1, dt * (D.fly ? .8 : 7)), gy - 1.2) : gy; return hypot(vf, vs) * dt;
};
const render = (dt) => {
  fr++; D.t += dt; const walk = move(dt), { hour, year } = D, w = max(2, floor(innerWidth * D.scale)), h = max(2, floor(innerHeight * D.scale)), t = D.t; if (cv.width !== w || cv.height !== h) cv.width = w, cv.height = h; size(w, h);
  // the year: 0 midwinter, .25 spring, .5 summer, .75 autumn
  const autumn = smooth(.66, .82, year), leaves = year < .32 ? smooth(.2, .32, year) : 1 - smooth(.8, .92, year), spring = smooth(.2, .28, year) * (1 - smooth(.33, .45, year)), snow = max(smooth(.95, .99, year), 1 - smooth(.1, .17, year)); U.$sea = [autumn, leaves + .03, spring, snow]; U.$sha = .6 - .3 * leaves; U.$ex = 1 + .6 * snow;
  let s = sun(hour, -.409 * cos(year * 2 * PI)); const moon = nrm([.3 - s[0], .25 - s[1], .2 - s[2]]), m = 1 / (max(s[1], 0) + .15 * max(93.9 - acos(cl(s[1])) * 57.3, 1) ** -1.253), day = smooth(-.03, .06, s[1]), nt = s[1] < -.045, mo = max(0, moon[1]) ** .5 * .05;
  U.$moon = moon; U.$sun = s; U.$li = nt ? moon : s; U.$sc = nt ? [.55 * mo, .75 * mo, mo] : [.046, .108, .265].map((b) => 20 * exp(-(b + .035) * m * .9) * day * (1 - .9 * D.rain));
  D.wet += (D.rain - D.wet) * min(1, dt * .2); U.$cl = [.45 + .6 * D.rain, t * .004, t * .0015, 1.2 + 2 * D.rain]; U.$T = [t, year, D.wet, 0]; const wa = .8 + .5 * sin(t * .03), wd = D.wind * (.7 + .5 * $vn(t * .11, 3)) * (1 + D.rain); U.$wind = [cos(wa), sin(wa), wd, 0];
  U.$wx = [D.rain * (1 - snow), D.rain * snow * .5, day < .5 && leaves > .5 ? .03 : 0, h]; U.$st = D.q > .6 ? 14 : 8;
  if (abs(year - baked) > .012) baked = year, bake();
  const C = [D.x, D.g + 1.62 + D.y + .025 * sin(t * 9) * cl(hypot(vf, vs)) * !D.fly, D.z], cp = cos(D.pitch), F = [sin(D.yaw) * cp, sin(D.pitch), -cos(D.yaw) * cp], R = nrm(cross(F, [0, 1, 0])), P = cross(R, F), a = w / h, fy = 1 / tan(D.fov * PI / 360) * (a > 1 ? 1 : a * 1.35), fx = fy / a; C[1] = max(C[1], gh(C[0], C[2]) + .4);
  U.$cam = C; U.$F = F; U.$R = R.map((x) => x / fx); U.$P = P.map((x) => x / fy);
  const ha = (b) => { let r = 0, q = 1, n = fr % 16 + 1; while (n) q /= b, r += q * (n % b), n = floor(n / b); return r - .5; }, Pr = (x, y) => [0, 1, 2].flatMap((i) => [R[i] * fx + F[i] * x * 2 / w, P[i] * fy + F[i] * y * 2 / h, F[i], F[i]]).concat([0, 0, -.24, 0]), vp = Pr(ha(2), ha(3)), v0 = Pr(0, 0);
  U.$mv = pc ? add(C, pc, -1) : [0, 0, 0]; U.$pv = pv || v0; pv = v0; pc = C; U.$fog = [.0012 + .003 * exp(-((hour - 7) ** 2) / 4) + .005 * D.rain, 7, gw(D.z) + 1, 0];
  gather(C, F, D.q); if (dt) life(dt, C, t, day);
  hear(dt, abs(D.x - sx(D.z)) + D.y, wd, D.rain * (1 - snow), day, D.fly ? 0 : walk);
  // shadows: three boxes round the eye, each four times wider and renewed less often
  const L = U.$li, X = nrm(cross([0, 1, .01], L)), Y = cross(L, X); g.enable(2929); g.depthFunc(515); skymap();
  CAS.map((r, c) => {
    if (!MM[c] || !(DEV && D.hold || fr % [1, 2, 8][c])) { const o = [F[0], 0, F[2]].map((x) => x * r * .72), q = 2 * r / SM, sn = (A) => { const e = dot(A, C) + dot(A, o); return floor(e / q) * q - dot(A, C); }, z = 1 / (r + 160), M = MM[c] = [0, 1, 2].flatMap((i) => [X[i] / r, Y[i] / r, -L[i] * z, 0]).concat([-sn(X) / r, -sn(Y) / r, dot(o, L) * z, 1]);
      Cs[c] = C; U.$vp = M; to(FS[c]); g.enable(32823); g.polygonOffset(1.5, 2); g.clear(256); plants(1, c); beasts(1); if (c) forest(1); g.disable(32823); }
    const M = MM[c].slice(), d = add(C, Cs[c], -1); d.map((v, k) => { for (let i = 0; i < 3; i++) M[12 + i] += M[k * 4 + i] * v; }); U.$sm.set(M, c * 16);
  });
  U.$vp = vp; to(T.f[0]); g.clear(16640); ground(); plants(0); beasts(0); forest(0); g.disable(2929); light(); water(); motes(); finish();
};
let last = 0; const loop = (n) => {
  const d = n - last; last = n; if (DEV && D.still) return requestAnimationFrame(loop); if (d < 300) ms += (d - ms) * .05;
  if (fr % 30 < 1) { if (ms > 24) D.scale > .55 ? D.scale *= .85 : D.q = max(.35, D.q * .8), ms = 17; else if (ms < 17.5 && D.scale < min(devicePixelRatio, 1.5)) D.scale *= 1.08; }
  render(min(.05, d / 1e3)); requestAnimationFrame(loop);
};
bakeLeaves(); bakeGround();
if (DEV) {
  window.S = Object.assign(D, { renew, loop, ready: 1, U, T, kinds, layers, render, gh, sx, gw, all, still: 1, pv: {} });
  D.view = (name, expr) => { const p = D.pv[name + expr] ||= prog(0, `uniform sampler2D ${name};uniform vec2 u_px;out vec4 o;void main(){vec4 t=texture(${name},gl_FragCoord.xy*u_px);${expr}}`); to(0, cv.width, cv.height); quad(p); };
} else requestAnimationFrame(loop);
