// The life of the sea: schools over the reef, sharks, turtles and rays that pass, dolphins and whales that come up to breathe.
import { skin, place } from './beast4.js'; import { upload } from './plant.js'; import { bodyOf, seen } from './life4.js'; import { CALLED } from './fauna4.js'; import { Flow } from './streams4.js'; import { $vn } from './common.js'; import { An } from './land4.js';
import { sin, cos, abs, min, max, floor, hypot, atan2, sqrt, PI, hash, mix, cl, smooth } from './math.js';
const X = (s) => { const h = parseInt(s, 16); return [h >> 16, h >> 8 & 255, h & 255].map((v) => (v / 255) ** 2.2); };
// a swimmer: L long, D deep, W wide (half), back, belly, tail (v upright, h level, y forked), fin on the back [how high, where], side fins, pattern and its colour
const swimmer = ([L, D, W, b, c, tail, fin, pf, pat, pc, nose = .45]) => {
  const C = [], piv = [], par = [], k = D / W, R = [nose, .92, 1, .80, .46, .20, .10], cap = (...a) => C.push(a); b = X(b); c = X(c); pc = pc && X(pc); for (let i = 0; i < 4; i++) piv.push([0, 0, (.5 - i * .25) * L]), par.push(i - 1);
  for (let i = 0; i < 6; i++) { const z = (.5 - i / 6) * L; cap(min(3, i * .67 | 0), 0, 0, z, 0, 0, z - L / 6, D * R[i], D * R[i + 1], k); }
  const t = -.5 * L, q = D * (tail === 'h' ? 1.15 : 1.05); if (tail === 'h') for (const s of [-1, 1]) cap(3, 0, 0, t, s * max(q, L * .11), 0, t - L * .07, L * .032, L * .012, 1, 5); else for (const s of [-1, 1]) cap(3, 0, 0, t + L * .02, 0, s * q, t - L * (tail === 'y' ? .16 : .11), D * .26, D * .12, 5);
  if (fin) cap(1, 0, D * .7, L * fin[1], 0, D * .8 + L * fin[0], L * (fin[1] - fin[0] * .8), L * fin[0] * .5, L * fin[0] * .12, 6); if (pf) for (const s of [-1, 1]) { const m = piv.push([s * W * .8, -D * .25, L * .22]) - 1; par.push(1); cap(m, s * W * .7, -D * .25, L * .22, s * (W * .8 + L * pf), -D * .55, L * (.22 - pf * .75), L * pf * .24, L * pf * .07, 1, 5); }
  if (pat === 'neck') { cap(0, 0, 0, .46 * L, 0, D * .5, .95 * L, D * .42, D * .20); cap(0, 0, D * .5, .95 * L, 0, D * .45, 1.06 * L, D * .26, D * .16); for (const s of [-1, 1]) cap(2, s * W * .6, -D * .2, -L * .14, s * (W * .8 + L * .17), -D * .5, -L * .30, L * .05, L * .015, 1, 5); }
  const n = (p, f) => $vn(p[2] * f / L + 9, p[1] * f / L + abs(p[0]) * f / L + 5);
  return { ...upload(skin(C, L * .021, (p, m) => { const u = smooth(-.55, .55, p[1] / D), z = p[2] / L; let o = b.map((v, i) => mix(c[i], v, u)); if (pat === 'bars' && sin(z * 34 + .6) > .25 && z < .36) o = pc; if (pat === 'face' && z > .3 || pat === 'end' && z < -.36 || pat === 'band' && abs(z - .30) < .05 || pat === 'clown' && (abs(z - .27) < .045 || abs(z - .02) < .05 || abs(z + .36) < .03)) o = pc; if (pat === 'dots' && u > .3 && n(p, 40) > .66) o = pc; if (pat === 'orca' && (p[1] < -D * .30 && z > -.3 || hypot(z - .33, (p[1] - D * .28) / L * 1.5) < .045)) o = pc; if (pat === 'line' && abs(p[1] / D - .12) < .13) o = pc; return o.map((v) => sqrt(v * (.85 + .3 * n(p, 60)))); })), piv, par, fish: 1, H: L, stride: 1, flat: tail === 'h', fins: pf };
};
// a squid in a shell: wound up, or straight
const shell = ([L, b, c, st]) => { const C = [], n = st ? 1 : 19; b = X(b); c = X(c); if (st) C.push([0, 0, 0, -L * .55, 0, 0, L * .32, L * .008, L * .075]); else { let q = 0; for (let k = 0; k < n; k++) { const a = -k * .62 + 7.9, r = L * (.10 + .021 * k), e = -(k + 1) * .62 + 7.9, r2 = L * (.10 + .021 * (k + 1)), w = L * (.025 + .0085 * k); C.push([0, 0, sin(a) * r, cos(a) * r, 0, sin(e) * r2, cos(e) * r2, w, w + L * .009, 1.2]); q = [sin(e) * r2, cos(e) * r2]; } C.at = q; } const o = st ? [0, L * .32] : C.at; for (let i = 0; i < 8; i++) { const a = i * .785, w = L * (st ? .05 : .09); C.push([1, w * cos(a) * .6, o[0] + w * sin(a) * .6, o[1], w * cos(a) * 1.5, o[0] + w * sin(a) * 1.5, o[1] + L * (st ? .18 : .30), w * .26, w * .06]); }
  return { ...upload(skin(C, L * (st ? .014 : .02), (p, m, q) => (q ? c : b.map((v, i) => mix(v, c[i], smooth(.1, .6, sin(st ? p[2] / L * 60 : atan2(p[1], p[2]) * 14) * .5 + .5) * .7))).map((v) => sqrt(v)))), piv: [[0, 0, 0], [0, o[0], o[1]]], par: [-1, 0], fish: 1, H: L, stride: 1, sh: 1 }; };
const turtle = ([L, b, c]) => { const C = [], piv = [[0, 0, 0], [0, 0, L * .4]], par = [-1, 0]; b = X(b); c = X(c); C.push([0, 0, 0, -L * .22, 0, 0, L * .2, L * .30, L * .34, 1, 2.1], [1, 0, 0, L * .42, 0, .02 * L, L * .62, L * .09, L * .10]); for (const s of [-1, 1]) { piv.push([s * L * .3, 0, L * .28], [s * L * .24, 0, -L * .34]); par.push(0, 0); C.push([piv.length - 2, s * L * .26, 0, L * .28, s * L * .78, -L * .04, L * .02, L * .13, L * .05, 1, 4], [piv.length - 1, s * L * .2, 0, -L * .34, s * L * .42, 0, -L * .56, L * .09, L * .05, 1, 4]); }
  return { ...upload(skin(C, L * .026, (p, n, q) => { const e = min(abs(((p[2] / L * 6 + 9) % 1) - .5), abs(((p[0] / L * 6 + 9 + .5 * (floor(p[2] / L * 6 + 9) % 2)) % 1) - .5)); return [0, 1, 2].map((i) => sqrt(n[1] > .1 && !q ? mix(c[i], b[i], smooth(.05, .16, e)) : q ? mix(c[i], b[i], .5 + .5 * smooth(.35, .6, $vn(p[0] * 30 / L + 40, p[2] * 30 / L + 40))) : c[i])); })), piv, par, fish: 1, H: L, stride: 1 }; };
const ray = ([L, b, c]) => { const C = [[0, 0, 0, L * .28, 0, 0, -L * .3, L * .17, L * .10, 1, 2], [0, 0, 0, -L * .3, 0, 0, -L * .95, L * .02, L * .006]], piv = [[0, 0, 0], [0, 0, 0]], par = [-1, 0]; b = X(b); c = X(c); for (const s of [-1, 1]) { C.push([0, s * L * .1, 0, L * .3, s * L * .13, 0, L * .46, L * .035, L * .02, 3]); const m = piv.length; piv.push([s * L * .15, 0, 0], [s * L * .55, 0, 0]); par.push(0, m); C.push([m, s * L * .1, 0, 0, s * L * .55, 0, -L * .03, L * .26, L * .19, 1, 5, 1], [m + 1, s * L * .55, 0, -L * .03, s * L * 1.08, 0, -L * .2, L * .18, L * .03, 1, 6, 1]); }
  return { ...upload(skin(C, L * .036, (p, n) => [0, 1, 2].map((i) => sqrt(mix(c[i], b[i], smooth(-.2, .3, n[1])))))), piv, par, fish: 1, H: L, stride: 1, wing: 1 }; };
// who, warmest and coldest sea it bears, least and greatest depth of the bottom | how many go together, how wide they keep, how high over the bottom (0 to 1), how fast | body | a line about it
const SEA = `blue-green chromis|24 35 2 26|26 1.3 .35 .35|.09 .026 .010 48b8b0 88e0c8 y .08 0 .12 0 0|Dives into the branches of its own coral, all at once.|0 9|IN
anthias|24 35 5 45|26 1.6 .35 .5|.11 .026 .011 f07838 f0a070 y .10 0 .12 0 0|One male to a harem. If he dies, the strongest female becomes him.|0 9|IN
sergeant major|23 35 2 30|14 2.2 .5 .6|.16 .040 .016 e0d060 e8ecec y .16 0 .10 bars 14181c|Lays its eggs on a rock and guards them, turning darker.
blue tang|24 35 2 30|9 2.4 .5 .8|.22 .055 .016 1838c0 2048d0 y .10 0 .10 end f0d020|A spine by its tail is as sharp as a scalpel.|0 9|I
butterflyfish|23 35 2 30|2 .8 .4 .4|.15 .046 .012 f0d030 f4e890 v .08 -.1 .09 band 101014|Pairs for life, and calls to find each other.
clownfish|24 35 2 18|3 .5 .05 .2|.08 .017 .009 f06018 f07820 v .10 .0 .14 clown f4f4f0|All are born male. The biggest turns female.|0 9|I
parrotfish|22 35 2 30|4 3 .3 .7|.42 .075 .034 2a9a8a e06a90 v .06 .1 .11 0 0|Its bite makes the white sand: a hundred kilos a year.
fusilier|23 35 6 60|24 5 .6 1.6|.22 .036 .017 2878c8 d8e8f0 y .05 .05 .08 line f0d040|Goes up by day to eat what the current brings.|0 9|IN
grouper|20 35 6 60|1 1 .15 .3|.80 .16 .085 6a5040 8a7460 v .07 .0 .11 dots 3a2a20|Shakes its head to ask a moray eel to hunt with it.
blacktip reef shark|22 35 3 60|2 14 .4 1.4|1.5 .13 .10 7a7468 e8e8e4 y .09 .05 .17 0 0 .30|Older than trees, as a family.|0 9|IN
green turtle|21 35 3 60|1 1 .6 .6|T 1.05 4a5a30 d8c890|Finds, after thirty years, the beach where it hatched.
manta ray|22 35 9 900|2 12 .7 1.3|M 1.7 16181c e8e8e8|Has the largest brain of any fish.
spinner dolphin|21 35 12 6000|9 7 .93 3.4|2 .19 .165 4a5058 d8d8d4 h .10 -.05 .13 0 0 .30|Spins up to seven times in one leap.
barracuda|22 35 6 90|9 3 .7 .5|1 .07 .05 6a7a80 e8ecec y .05 -.12 .07 dots 303438 .3|A school of them hangs like a curtain.
herring|2 14 6 900|24 4 .7 1.4|.25 .036 .017 2a5068 e0e8ec y .05 .0 .06 0 0|A school can hold a billion.|0 9|ECPJ
mackerel|7 20 6 900|24 5 .75 2.2|.36 .042 .028 1c5a50 e4e8e6 y .04 .08 .06 bars 10302c|Has no swim bladder, so it never stops.
garibaldi|13 19 3 30|2 1.6 .3 .4|.30 .078 .03 f06a10 f07818 v .09 .0 .12 0 0|The males tend a garden of red weed.|0 9|P
kelp bass|12 19 3 40|3 2 .5 .5|.45 .075 .038 5a5030 b0a880 v .08 .05 .11 dots d8d0a8|Hangs among the stems and waits.|0 9|P
leopard shark|11 19 3 40|2 5 .06 .6|1.4 .10 .09 8a7a60 d8d0c0 y .07 .12 .14 bars 3a2e20 .3|Harmless. Digs clams at high tide.|0 9|P
cod|0 12 9 300|5 4 .2 .5|.90 .13 .08 6a6440 d0ccb4 v .07 .10 .11 dots 4a4028|So many once that ships were said to slow in them.|0 9|ECPJ
Arctic cod|-30 2 6 900|16 3 .6 .5|.22 .03 .018 5a5448 c8c4b8 y .05 .05 .07 0 0|Antifreeze in its blood. Nearly everything there eats it.|0 9|ECPJ
common dolphin|11 22 14 6000|11 9 .94 4|2.1 .20 .17 34383e e0dccc h .10 -.05 .13 line d0a860 .30|Two million of them, in groups of thousands.
harbour seal|-2 16 3 60|1 3 .5 1|1.5 .20 .19 5a564c b0aa9a h 0 0 .10 dots 2a2824 .5|Follows a fish by the wake it left thirty seconds ago.|0 9|ECPJ
bluefin tuna|10 27 60 9000|6 9 .85 6|2.2 .30 .21 14284a d8dce0 y .07 .02 .12 0 0 .35|Warm-blooded, and faster than a racehorse.
beluga|-30 1 12 900|5 9 .85 1.4|4.2 .46 .42 e8ece8 f0f0ec h 0 0 .08 0 0 .5|Sings like a canary. Can turn its head and frown.|0 9|ECPJ
orca|-9 14 30 6000|4 14 .95 3|6.6 .74 .70 0c0c10 101014 h .16 .0 .12 orca f0f0ec .45|Each family has its own dialect and its own way to hunt.
humpback whale|-2 27 30 6000|2 30 .97 1.5|14 1.5 1.35 1c2228 c0c4c4 h .02 -.12 .28 0 0 .40|A new song from Australia crosses the Pacific in two years.
sperm whale|3 32 900 9000|3 40 .98 1.3|15 1.4 1.15 3a3632 4a4642 h .015 -.12 .07 0 0 1.0|Dives two kilometres, holding its breath for an hour.
blue whale|0 24 120 9000|1 1 .98 2|25 1.6 1.6 4a6070 8494a0 h .008 -.25 .09 dots 6a8090 .55|The largest animal that ever was. Its heart weighs as much as a horse.
ballan wrasse|7 17 2 50|2 2 .15 .5|.42 .085 .036 5a7038 b08a50 v .06 0 .10 dots d8d8b0|Every one is born female. The largest turns male.|0 9|E
red mullet|11 23 4 90|6 1.4 .04 .4|.24 .036 .022 c8705a ecd8c8 y .06 .12 .10 line d8b040|Feels through the mud with two whiskers under its chin.|0 9|E
two-banded sea bream|13 23 2 60|7 1.6 .3 .5|.26 .065 .02 a8a898 e0e0d4 y .06 0 .10 band 181818|Follows the red mullet and eats what that stirs up.|0 9|E
salema|14 24 1 30|24 2.4 .25 .7|.26 .048 .02 8a9a78 e0e4d0 y .03 0 .07 line d8b838|Grazes the sea grass in flocks, like sheep.|0 9|E
thornback ray|6 20 8 200|1 1 .02 .3|M .34 6a5c40 e8e4d8|Its empty egg cases wash ashore: the mermaid’s purse.|0 9|E
anchovy|10 23 5 400|26 3.5 .7 1.2|.13 .02 .012 2a5a68 e0e8ec y .05 0 .05 line c8d4d8|Swims with its mouth open and strains what comes.
striped bass|7 21 3 60|7 3 .4 .9|.80 .11 .062 4a5a50 dcdcd0 y .07 .06 .09 line 2a302c|Born in rivers, lives in the sea, and comes back to spawn.|0 9|C
black sea bass|9 22 5 120|4 2.2 .12 .3|.38 .07 .04 2a2e36 6a7078 v .09 0 .10 dots a8b0b8|Most begin life female and turn male later.|0 9|C
red sea bream|11 22 8 150|4 2.4 .2 .6|.50 .11 .045 d0685a ecc8bc y .08 .02 .13 dots 4a90c8|No feast in Japan is whole without one.|0 9|J
Australasian snapper|12 22 4 150|5 2.6 .25 .6|.55 .12 .05 d8887a ecd0c4 y .08 .02 .13 dots 4a90c8|The old ones grow a hump on the forehead.|0 9|N
red roman|12 20 3 60|1 1 .12 .4|.34 .08 .034 d84818 e87038 v .07 0 .11 band f0f0e8|Keeps to one reef for life.|0 9|Z
dusky dolphin|8 18 10 2000|8 8 .94 3.6|1.7 .18 .16 2c343c d8d8d4 h .10 -.05 .13 line a8b0b4 .3|Leaps head over heels, and the others follow.|0 9|NYZ
Weddell seal|-40 -2 5 600|1 3 .5 .9|2.6 .34 .32 4a4c50 9a9a94 h 0 0 .10 dots d0d0c8 .5|Keeps its hole in the ice open with its teeth.|0 9|NYZ
emerald rockcod|-40 2 5 600|2 1.6 .03 .15|.25 .034 .03 5a5a40 a8a48c v .07 .05 .12 dots 2a2c20|The water round it is colder than ice.|0 9|NYZ
blue chromis|23 31 3 40|24 1.5 .4 .4|.10 .026 .010 1848c0 3a80d8 y .07 0 .11 0 0|By day it feeds over the reef, by night it sleeps in its cracks.|0 9|C
bluehead wrasse|23 31 1 30|12 1.6 .25 .6|.13 .022 .010 48a868 b8d8a0 v .05 0 .08 face 1840b0|If the male is taken, the largest female soon becomes one.|0 9|C
French grunt|22 31 1 40|22 1.5 .2 .3|.20 .045 .018 d8b838 c8d8e0 y .05 0 .09 line 7090b0|Hangs in the shade by day and goes out to eat at night.|0 9|C
queen angelfish|23 31 2 50|2 1.4 .3 .3|.34 .12 .026 3080b0 e0c848 v .10 -.08 .12 end f0d020|Eats almost nothing but sponges.|0 9|C
Caribbean reef shark|22 31 3 60|2 14 .35 1.4|2 .18 .14 6a7074 e8e8e4 y .09 .05 .17 0 0 .30|Sometimes lies still in a cave, as if asleep.|0 9|C
yellowtail surgeonfish|19 29 1 30|24 2.4 .25 .6|.35 .085 .024 6a7078 8a9298 v .06 0 .10 end f0d020|Moves over the rocks in herds and mows them.|0 9|G
ichthyosaur|5 34 15 6000|5 7 .8 3.2|3.2 .34 .26 34404a c8ccc8 y .10 .05 .13 0 0 .34|Bore its young alive, tail first, like a whale.|150 150
plesiosaur|5 34 8 6000|2 9 .6 1.4|5 .52 .46 4a5248 c4c8b4 r 0 0 .20 neck 0 .5|Flew through the water on four wings.|67 150
mosasaur|8 34 12 6000|1 1 .7 1.9|11 .75 .55 343c34 bcc0ac v 0 0 .09 dots 242a24 .5|A lizard as long as a bus, gone to sea.|67 67
ammonite|5 34 4 3000|8 3 .5 .25|A .34 a87c4c d8c49a|Nearest kin to the squid, in a shell like a ram’s horn.|67 280
Dunkleosteus|5 36 8 900|1 1 .55 1.4|6 .95 .72 5a5648 a8a48c v .05 0 .10 face 38362e 1|No teeth: two blades of bone that sharpened each other.|380 380
early shark|3 36 5 6000|3 8 .5 1.4|1.6 .14 .11 6a6a60 c8c8bc y .08 .1 .14 0 0 .4|Sharks are older than trees.|280 380
small silver fish|3 36 3 6000|24 3 .6 1.2|.2 .04 .02 4a6070 d8e0e0 y .05 0 .06 0 0|Nobody has given these a name.|50 310
giant nautiloid|5 38 4 900|2 5 .45 .5|O 4.6 b08a60 7a4a34|The largest animal there had ever been: a squid in a cone as long as a car.|470 470`.split('\n').map((l) => { const [name, r, g, b, say, ag = '0 9', at] = l.split('|'), B = b.split(' '), [t0, t1, d0, d1] = r.split(' ').map(Number), [n, sp, hi, v] = g.split(' ').map(Number); CALLED[name] = say; const s = { name, at, key: '~' + name, ag: ag.split(' ').map(Number), t0, t1, d0, d1, n, sp, hi, v, L: B[0] > 0 ? +B[0] : B[1] * 1.6, fish: 1 }; if (B[0] === 'T') s.make = turtle, s.p = [+B[1], B[2], B[3]]; else if (B[0] === 'M') s.make = ray, s.p = [+B[1], B[2], B[3]]; else if (B[0] === 'A' || B[0] === 'O') s.make = shell, s.p = [+B[1], B[2], B[3], B[0] === 'O']; else s.make = swimmer, s.p = [+B[0], +B[1], +B[2], B[3], B[4], B[5], +B[6] ? [+B[6], +B[7]] : 0, +B[8], B[9], B[10] !== '0' && B[10], +B[11] || .45]; return s; });
const basin = () => { const a = An.la * 57.3, o = ((An.lo * 57.3 + 540) % 360) - 180; return a < -28 ? o > 100 || o < -150 ? 'N' : o < -20 ? 'Y' : 'Z' : o > -100 && o < 42 && !(a < 30 && o > 33) && !(a < 17 && o < -79 - max(0, a - 8) * 1.8) && !(a < 8 && o < -70) ? o < -32 ? 'C' : a > 20 ? 'E' : 'W' : a > 28 && o > 105 ? 'J' : a > 22 && o < -105 ? 'P' : o < -70 && o > -115 ? 'G' : 'I'; };
export const seaKin = (T, age = 0) => { const q = basin(); return SEA.filter((s) => T > s.t0 && T < s.t1 && age >= s.ag[0] && age <= s.ag[1] && (age || !s.at || s.at.includes(q))); };
// T: the sea's warmth; under: the eye is under water. The small ones are looked for close by, the great ones out to a kilometre
export const shoals = (C, t, W, T, under, age) => {
  Flow.blow = []; if (!W || C[1] - max(W.gh(C[0], C[2]), W.water(C[0], C[2])) > 500) return; let q = 0;
  for (const s of seaKin(T, age)) { const i = q++, big = s.L > 1.9, cell = big ? 150 + s.L * 22 : 17 + s.sp * 2.4 + s.L * 6; if (!under && !big && C[1] - W.water(C[0], C[2]) > 14) continue;
    for (let q = 0; q < 9; q++) { const ci = floor(C[0] / cell) + q % 3 - 1, cj = floor(C[2] / cell) + (q / 3 | 0) - 1, g = (ci & 63) * 5 + (cj & 63) * 3, e = (k) => hash(ci * 13 + i * 31, cj * 7 + i, k); if (e(1) > (big ? .24 : .36)) continue;
      const x0 = (ci + .15 + .7 * e(2)) * cell, z0 = (cj + .15 + .7 * e(3)) * cell; if (hypot(x0 - C[0], z0 - C[2]) > cell * 1.25) continue; const lv = W.water(x0, z0), b0 = W.gh(x0, z0), d = lv - b0; if (!W.salt(x0, z0) || d < s.d0 || d > s.d1) continue; const k = bodyOf(s); if (!k) continue;
      const R = big ? 30 + s.L * 9 : 3 + s.sp * 1.4, w = s.v / R, dirn = e(4) > .5 ? 1 : -1, P = big ? 16 + s.L * 3 : 0;
      for (let a = 0; a < s.n; a++) { const o = (m) => hash(a * 3 + i, g * 5 + m, 23) - .5, u = t * w * dirn + e(5) * 60 + o(1) * s.sp * .55 / R * (big ? 2 : 1), r = R * (1 + .25 * sin(u * 2.3 + e(6) * 9)) + o(2) * s.sp, x = x0 + cos(u) * r, z = z0 + sin(u) * r; let y = mix(b0, lv, s.hi), tilt = 0, br = 0; const bed = W.gh(x, z); if (bed > lv - s.L * .12 - .15) continue;
        if (s.hi > .9) { const c = ((t + a * 3.1 + e(7) * 50) / P) % 1, f = c < .34 ? c / .34 * 3 : -1; if (f >= 0) { const p = f % 1, up = sin(p * PI), leap = s.L < 2.6 && a % 3 === 0; y = lv - s.p[1] * 1.1 + up * (leap ? 1.7 : s.p[1] * .95) - (1 - up) * s.L * .10; tilt = -cos(p * PI) * (leap ? .62 : .16); if (leap) y -= sin(tilt) * s.L * .45; br = s.L > 3 && p > .30 && p < .72 ? 1 - abs(p - .5) * 4 : 0; } else y = lv - s.L * .5 - min(d * .3, 9) * sin((c - .34) / .66 * PI); } else y += o(3) * s.sp * .8 + .3 * sin(t * .5 + a);
        y = max(y, bed + s.L * .18); y = min(y, s.hi > .9 ? 1e9 : lv - s.L * .2 - .1); const dir = atan2(-sin(u) * dirn, cos(u) * dirn) + .12 * sin(t * 1.3 + a), sz = .86 + .28 * (o(4) + .5), ph = t * (big ? 1.6 + s.v / s.L * 2 : 4 + s.v * 2) + a * 1.9; let A;
        if (s.make === turtle) A = [[], [], [0, 0, .5 * sin(ph * .4)], [0, .2 * sin(ph * .4)], [0, 0, -.5 * sin(ph * .4)], [0, -.2 * sin(ph * .4)]]; else if (s.make === shell) A = [[.1 * sin(ph * .3)], [.12 * sin(ph * .8), .12 * cos(ph * .7)]]; else if (s.make === ray) { const v = sin(ph * .7), v2 = sin(ph * .7 - .9); A = [[], [], [0, 0, .45 * v], [0, 0, .45 * v2], [0, 0, -.45 * v], [0, 0, -.45 * v2]]; } else { A = [0, 1, 2, 3].map((j) => { const v = (k.flat ? .16 : .30) * (.2 + j * .3) * sin(ph - j * .9); return k.flat ? [v] : [0, v]; }); if (k.fins) A.push([0, 0, .12 * sin(ph * .4)], [0, 0, -.12 * sin(ph * .4)]); }
        place(k, x, y, z, sz, dir, tilt, A, 0); if (hypot(x - C[0], z - C[2]) < 40 + s.L * 40) seen.push([x, y, z, s.L * .6, s.name]); if (br > 0 && Flow.blow.length < 3) Flow.blow.push([x + sin(dir) * s.L * .42, y + s.p[1], z + cos(dir) * s.L * .42, br * (3 + s.L * .35), sin(dir), cos(dir), 1.2, 14 / (3 + s.L * .35) * 6]); } } }
};
