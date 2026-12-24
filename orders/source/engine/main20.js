import { cv, g, U, to, prog, quad } from './gl.js'; import { $vn } from './common.js'; import { gh, gw, sx } from './land20.js';
import { bakeLeaves, bakeGround } from './tex.js'; import { tree, fern, grass, flower, upload } from './plant.js';
import { ground, plants, forest, gather, bake, kinds, layers, trunk } from './world.js'; import { size, T, FS, CAS, SM, skymap, light, finish, renew } from './light.js'; import { water } from './water.js'; import { motes } from './motes.js'; import { listen, press, hear } from './sound20.js'; import { life, all } from './life20.js'; import { beasts, stone } from './beast.js';
import { sin, cos, tan, abs, min, max, floor, exp, sqrt, acos, hypot, PI, cl, mix, smooth, nrm, cross, dot, add } from './math.js';
const B = document.body; B.hidden = 0; B.innerHTML = `<title>A wood</title><style>body{margin:0;overflow:hidden;color:#fff;font:14px system-ui}canvas{width:100vw;height:100vh;touch-action:none}p,i{position:fixed;bottom:0;left:1em}i{width:9em;height:9em;border-radius:50%;border:2px solid #fff6;z-index:1;pointer-events:none}input{width:5em}</style><p><button>fly</button> <button>sound</button> hour <input type=range max=24 step=.01> season <input type=range max=1 step=.001> rain <input type=range max=1 step=.01><br>click, then mouse and WASD, or two thumbs<i>`; B.append(cv);
// ---- the kinds of thing that grow. A tree: height, trunk, bark, card, card size, cards to a twig, cone or not, then its levels
const SP = [
  [23, .27, -1, 0, .92, 1, 1, [165, .08, 1.66, .150, -.30, .10], [19, .06, .75, .30, -.25, .12]],                 // spruce
  [18, .17, -3, 1, .78, 1, 0, [26, .28, .75, .22, .5, .35], [8, .2, .7, .36, -.35, .4], [9, .15, .9, .3, -.4, .4]],   // birch
  [19, .42, -4, 2, .95, 1, 0, [13, .26, 1.0, .36, .55, .8], [9, .25, .85, .36, .35, .8], [10, .15, .9, .32, .2, .6]],     // oak
  [22, .36, -5, 3, .88, 1, 0, [17, .30, .85, .30, .6, .45], [9, .2, .8, .38, .25, .5], [10, .1, .9, .32, .0, .4]],     // beech
];
const add_ = (o) => { o.row = kinds.length; kinds.push(o); return o.row; };
const TR = [0, 0, 1, 1, 2, 2, 3, 3].map((s, i) => add_({ tree: 1, rad: SP[s][1], m: [0, 1].map((l) => upload(tree(SP[s], i + 11, l))) }));
const one = (m) => add_({ m: [upload(m)], low: m.h < 1 });
const FE = one(fern(1, 11, .95, 4)), SH = one(fern(5, 26, .62, 5, 1.5, .25)), ST = [3, 4].map((s) => add_({ m: [stone(s)] })), FL = one(flower(9, 7, .4, .05, 7)), GR = [one(grass(10, 46, .34, .3)), one(grass(11, 40, .52, .3))], DL = one(fern(17, 7, .11, 6, .25, .1));
const lay = (s, t, r, f, tree) => layers.push({ s, t, r, f, tree, id: layers.length, c: new Map() });
const dist = (x, z) => abs(x - sx(z));
lay(5.2, 41.6, 430, (x, z, r, put) => {
  const s = dist(x, z), h = gh(x, z), o = $vn(x * .012 + 40, z * .012), c = $vn(x * .045 + 3, z * .045);
  if (s < 3.4 || r(3) > .93 - .75 * smooth(.62, .8, $vn(x * .025 + 80, z * .025))) return;
  const up = smooth(10, 45, h - gw(z)), k = r(4), sp = c > .5 + .1 * k || up > .5 && k < .7 ? (k < .8 ? 0 : 2) : s < 14 && k < .5 ? 2 : o > .5 ? (k < .62 ? 6 : k < .82 ? 4 : 2) : k < .45 ? 4 : k < .75 ? 2 : 6;
  put(TR[sp + (r(5) > .5)], x, h - .1, z, mix(.45, 1.12, r(6) ** .55), r(7) * 6.283, r(8));
}, 1);
lay(1.15, 13.8, 46, (x, z, r, put) => {
  const s = dist(x, z), h = gh(x, z), w = h - gw(z), a = $vn(x * .09 + 11, z * .09), k = r(3); if (w < .02 && k > .12) return;
  const R6 = r(7) * 6.283, q = r(8);
  if (k < .035 || s < 4.5 && k < .16) return put(ST[+(r(5) > .5)], x, h - .05, z, (s < 5 ? .22 : .3) + .75 * q ** 4, R6, q);
  if (w < .1) return; if (a > .46 && k < .62) return put(FE, x, h - .02, z, .6 + .7 * q, R6, r(9));
  if (a < .34 && k < .4) return put(SH, x, h - .02, z, .6 + .6 * q, R6, r(9));
});
lay(.42, 7.56, 17, (x, z, r, put) => {
  const s = dist(x, z), h = gh(x, z), w = h - gw(z), a = $vn(x * .033 + 20, z * .033) + .12 * ($vn(x * .61 + 9, z * .61) - .5) + .35 * exp(-abs(s - 3.6) * .7), k = r(3), q = r(8), R6 = r(7) * 6.283; if (w < .03) return;
  if (k < smooth(.46, .66, a) * .95) return put(GR[+(s < 5 || k < .1)], x, h - .01, z, .6 + .7 * q, R6, q);
  if (k > .985 && a > .38) return put(FL, x, h, z, .8 + .6 * q, R6, q); if (k > .8) put(DL, x, h + .005, z, .6 + .9 * q, R6, q);
});
// ---- the hour, the season, the weather, and the eye
const D = { hour: 7.5, year: .42, wet: 0, rain: 0, x: sx(12) + 3.4, z: 12, y: 0, g: 0, yaw: 0, pitch: -.03, scale: min(devicePixelRatio, 1.5), t: 0, fly: 0, auto: 1 }, K = {}, Cs = [], MM = [];
U.$near = .12; U.$cs = CAS.map((r) => .5 / r); U.$sm = new Float32Array(48); let pv, pc, baked = 9, fr = 0, vf = 0, vs = 0, ms = 16, S, L, up_ = 0, vy = 0;
const [ub, vb] = B.querySelectorAll('button'); B.querySelectorAll('input').forEach((e, i) => { const k = ['hour', 'year', 'rain'][i]; e.value = D[k]; e.oninput = () => D[k] = +e.value; }); ub.onclick = () => { D.auto = 0; ub.innerText = (D.fly ^= 1) ? 'walk' : 'fly'; if (D.fly) D.y = 6; }; vb.onclick = press; document.onvisibilitychange = listen;
onkeydown = onkeyup = (e) => { K[e.code] = e.type === 'keydown'; D.auto = 0; listen(); };
// as in Betamax: the mouse, held, looks; on glass a stick under the left thumb, and the right thumb looks, quicker in a flick
const st = B.querySelector('i'), show = () => { st.hidden = !S; if (S) st.style = `left:${S[1] - 65}px;top:${S[2] - 65}px;background:radial-gradient(25px at ${63 + S[3] * 55}px ${63 - S[4] * 55}px,#fff8 98%,#0000)`; }, turn = (a, b) => { D.yaw += a * .0022; D.pitch = cl(D.pitch - b * .0022, -1.5, 1.5); }; show();
cv.onpointerdown = (e) => { const p = [e.pointerId, e.clientX, e.clientY, 0, 0]; D.auto = 0; if (e.pointerType === 'mouse') L = p, cv.requestPointerLock(); else if (p[1] < innerWidth * .42) S = p, show(); else L = p; };
onpointerup = onpointercancel = ontouchend = onclick = (e) => { if (S && S[0] === e.pointerId) S = 0, show(); e.target === vb || listen(); };
onpointermove = (e) => { const p = S && S[0] === e.pointerId ? S : L; if (document.pointerLockElement) turn(e.movementX, e.movementY); else if (p && e.buttons && p[0] === e.pointerId) { const a = e.clientX - p[1], b = e.clientY - p[2], d = hypot(a, b) || 1, k = (v) => v * (1 + min(abs(v), 30) * .04); if (p === S) { const o = max(0, d - 69) / d, m = min(d, 55) / d / 55; p[1] += a * o; p[2] += b * o; p[3] = a * m; p[4] = -b * m; K.run = d > 58; show(); } else turn(k(a), k(b)), p[1] = e.clientX, p[2] = e.clientY; } };
const sun = (h, dec) => { const a = (h - 12) / 12 * PI; return nrm([-cos(dec) * sin(a), .7 * sin(dec) + .71 * cos(dec) * cos(a), .7 * cos(dec) * cos(a) - .71 * sin(dec)]); };
const move = (dt) => {
  const k = (a) => !!K[a]; let f = k('KeyW') - k('KeyS'), s = k('KeyD') - k('KeyA'); if (S) s += S[3], f += S[4];
  if (D.auto) { const n = D.z - 5; D.yaw += (Math.atan2(sx(n) + 3.4 - D.x, 5) - D.yaw) * min(1, dt); f = .15; }
  const sp = (D.fly ? 5 + D.y * .4 : 4.2) * (K.ShiftLeft || S && K.run ? 1.6 : 1), e = min(1, dt * 14); vf += (f * sp - vf) * e; vs += (s * sp - vs) * e; const c = cos(D.yaw), q = sin(D.yaw), up = D.fly ? cos(D.pitch) : 1;
  const p = [D.x + (q * vf * up + c * vs) * dt, 0, D.z + (q * vs - c * vf * up) * dt]; if (D.y < 3) trunk(p, .3); [D.x, , D.z] = p;
  D.y = D.fly ? max(0, D.y + (vf * sin(D.pitch) + (k('Space') - k('KeyC')) * sp) * dt) : D.y * (1 - e * .2); if (K.Space && !D.fly && !up_) vy = 4.8; vy -= 18 * dt; up_ = max(0, up_ + vy * dt); const gy = max(gh(D.x, D.z), gw(D.z) - .25); D.g = dt ? max(D.g + (gy - D.g) * min(1, dt * (D.fly ? .8 : 7)), gy - 1.2) : gy; return hypot(vf, vs) * dt;
};
const render = (dt) => {
  fr++; D.t += dt; const walk = move(dt), { hour, year } = D, w = max(2, floor(innerWidth * D.scale)), h = max(2, floor(innerHeight * D.scale)), t = D.t; if (cv.width !== w || cv.height !== h) cv.width = w, cv.height = h; size(w, h);
  // the year: 0 midwinter, .25 spring, .5 summer, .75 autumn
  const autumn = smooth(.66, .82, year), leaves = year < .32 ? smooth(.2, .32, year) : 1 - smooth(.8, .92, year), spring = smooth(.2, .28, year) * (1 - smooth(.33, .45, year)), snow = max(smooth(.95, .99, year), 1 - smooth(.1, .17, year)); U.$sea = [autumn, leaves + .03, spring, snow]; U.$sha = .6 - .3 * leaves; U.$ex = 1 + .6 * snow;
  let s = sun(hour, -.409 * cos(year * 2 * PI)); const moon = nrm([.3 - s[0], .25 - s[1], .2 - s[2]]), m = 1 / (max(s[1], 0) + .15 * max(93.9 - acos(cl(s[1])) * 57.3, 1) ** -1.253), day = smooth(-.03, .06, s[1]), nt = s[1] < -.045, mo = max(0, moon[1]) ** .5 * .05;
  U.$moon = moon; U.$sun = s; U.$li = nt ? moon : s; U.$sc = nt ? [.55 * mo, .75 * mo, mo] : [.046, .108, .265].map((b) => 20 * exp(-(b + .035) * m * .9) * day * (1 - .9 * D.rain));
  D.wet += (D.rain - D.wet) * min(1, dt * .2); U.$cl = [.45 + .6 * D.rain, t * .004, t * .0015, 1.2 + 2 * D.rain]; U.$T = [t, year, D.wet, 0]; const wd = .5 * (1 + D.rain); U.$wind = [.8, .6, wd, 0];
  U.$wx = [D.rain * (1 - snow), D.rain * snow * .5, day < .5 && leaves > .5 ? .03 : 0, h]; U.$st = 14;
  if (abs(year - baked) > .012) baked = year, bake();
  const C = [D.x, D.g + 1.62 + D.y + up_ + .025 * sin(t * 9) * cl(hypot(vf, vs)) * !D.fly, D.z], cp = cos(D.pitch), F = [sin(D.yaw) * cp, sin(D.pitch), -cos(D.yaw) * cp], R = nrm(cross(F, [0, 1, 0])), P = cross(R, F), a = w / h, fy = 1 / tan(62 * PI / 360) * (a > 1 ? 1 : a * 1.35), fx = fy / a; C[1] = max(C[1], gh(C[0], C[2]) + .4);
  U.$cam = C; U.$F = F; U.$R = R.map((x) => x / fx); U.$P = P.map((x) => x / fy);
  const ha = (b) => { let r = 0, q = 1, n = fr % 16 + 1; while (n) q /= b, r += q * (n % b), n = floor(n / b); return r - .5; }, Pr = (x, y) => [0, 1, 2].flatMap((i) => [R[i] * fx + F[i] * x * 2 / w, P[i] * fy + F[i] * y * 2 / h, F[i], F[i]]).concat([0, 0, -.24, 0]), vp = Pr(ha(2), ha(3)), v0 = Pr(0, 0);
  U.$mv = pc ? add(C, pc, -1) : [0, 0, 0]; U.$pv = pv || v0; pv = v0; pc = C; U.$fog = [.0012 + .003 * exp(-((hour - 7) ** 2) / 4) + .005 * D.rain, 7, gw(D.z) + 1, 0];
  gather(C, F); if (dt) life(dt, C, t, day);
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
  const d = n - last; last = n; if (DEV && D.still) return requestAnimationFrame(loop); ms += (min(d, 34) - ms) * .04;
  if (fr % 40 < 1 && ms > 21) D.scale *= .85, ms = 17;       // sharp at first, then as sharp as this machine keeps up with
  render(min(.05, d / 1e3)); requestAnimationFrame(loop);
};
bakeLeaves(); bakeGround();
if (DEV) {
  window.S = Object.assign(D, { renew, loop, ready: 1, U, T, kinds, layers, render, gh, sx, gw, all, still: 1, pv: {} });
  D.view = (name, expr) => { const p = D.pv[name + expr] ||= prog(0, `uniform sampler2D ${name};uniform vec2 u_px;out vec4 o;void main(){vec4 t=texture(${name},gl_FragCoord.xy*u_px);${expr}}`); to(0, cv.width, cv.height); quad(p); };
} else requestAnimationFrame(loop);
