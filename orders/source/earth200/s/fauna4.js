// The world's animals as numbers: a few ways of being built, and for each kind its height, horns, coat and marks.
import { $vn } from './common.js'; import { sin, cos, abs, min, max, floor, sqrt, PI, mix, cl, smooth, hypot } from './math.js';
const c = (h) => [h >> 16, h >> 8 & 255, h & 255].map((x) => (x / 255) ** 2.2), X = (s) => c(parseInt(s, 16));
// builds, for a shoulder 1 high: length, (height), rump, chest, belly, neck: length, angle, thickness, head: length, thickness, muzzle, ears, tail: length, thickness, legs, feet
const B = {
  deer: [1.04, 1, 1.02, .213, .193, .48, .92, .099, .32, .077, .04, .28, .156, .033, .026, .029],
  ante: [1, 1, 1, .20, .18, .46, .95, .09, .29, .072, .036, .22, .28, .02, .023, .026],
  cow: [1.25, 1, 1, .32, .33, .38, .42, .2, .36, .125, .085, .17, .7, .02, .048, .05],
  horse: [1.1, 1, 1, .25, .24, .52, .78, .135, .40, .10, .055, .13, .55, .05, .034, .045],
  bear: [1.16, 1, .98, .325, .31, .25, .42, .23, .40, .16, .067, .15, .06, .035, .077, .08],
  dog: [1.09, 1, 1, .21, .17, .34, .62, .155, .40, .125, .04, .24, .72, .085, .035, .04],
  cat: [1.25, 1, 1.02, .19, .175, .24, .5, .15, .30, .135, .062, .14, 1, .045, .048, .06],
  pig: [1.4, 1, .93, .30, .30, .2, .12, .26, .52, .15, .065, .2, .3, .02, .042, .045],
  rod: [1.7, 1, 1, .39, .44, .3, .55, .31, .5, .225, .1, .125, .75, .13, .1, .11],
  sq: [1.6, 1, 1.15, .32, .37, .36, .8, .26, .5, .21, .09, .24, 2, .34, .076, .1],
  goat: [1.15, 1, 1, .29, .30, .36, .75, .14, .33, .105, .05, .17, .12, .03, .036, .042],
  hare: [1.3, 1, 1.3, .3, .36, .2, .9, .22, .36, .16, .07, .6, .15, .09, .06, .09],
  camel: [1, 1, 1, .23, .2, .66, .55, .1, .28, .08, .045, .07, .38, .03, .036, .055],
  ape: [1.15, 1, 1.08, .19, .17, .16, .75, .14, .25, .18, .095, .1, 1.4, .05, .055, .07],
  weas: [2.2, 1, 1, .4, .42, .4, .35, .32, .6, .22, .09, .1, 1, .14, .11, .13],
  croc: [5.5, 1, .95, .6, .62, .6, 0, .5, 2.1, .30, .16, 0, 5, .30, .17, .2],
  roo: [.62, 1, .66, .14, .22, .26, 1.0, .08, .24, .075, .035, .19, .95, .075, .05, .07],
  gira: [.62, 1, .92, .17, .15, .72, 1.15, .085, .20, .055, .028, .06, .32, .012, .03, .038],
  elep: [.95, 1, .96, .30, .33, .14, .1, .22, .30, .19, .10, .42, .42, .022, .075, .085],
  liz: [3, 1, .95, .45, .45, .5, .25, .34, 1.1, .3, .12, 0, 4.4, .22, .12, .18],
  frog: [.9, 1, .75, .42, .44, .1, .4, .4, .55, .40, .22, 0, 0, 0, .13, .2],
  saur: [1.0, 1, .9, .33, .36, 1.6, .95, .12, .16, .058, .034, 0, 1.6, .15, .085, .095],
  steg: [1.5, 1, 1.42, .34, .42, .36, -.1, .15, .34, .09, .045, 0, 1.7, .17, .085, .1],
  tort: [1.1, 1, .95, .62, .62, .4, .35, .16, .3, .14, .08, 0, .2, .04, .15, .17],
};
// coats. p: a point of the skin, q: its colour so far, b: its bone, u: 0 belly to 1 back, n: which way it faces, H: how tall
const W1 = c(0xf0eae0), K1 = c(0x1c1815), M3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), cell = (x, y) => { let a = 9, b = 9, i = floor(x), j = floor(y); for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) { const d = hypot(i + w + $vn((i + w) * 3 + .5, (j + v) * 7 + .5) - x, j + v + $vn((i + w) * 5 + 9.5, (j + v) * 3 + .5) - y); if (d < a) b = a, a = d; else b = min(b, d); } return [a, b - a]; };
const PAT = {
  r: (p, q, b, u, n, H) => p[2] < -.4 * H && n[2] < -.55 && p[1] > .58 * H && abs(p[0]) < .15 * H ? W1 : q,                       // white behind
  z: (p, q, b, u, n, H) => { const s = b > 4 ? p[1] * 38 / H : b === 2 || b === 3 ? (p[2] * .7 + p[1] * .7) * 30 / H : p[2] * 26 / H + abs(p[1] / H - .6) * 9 * smooth(0, -.4, p[2] / H); return sin(s + 2 * $vn(p[1] * 9 / H, p[2] * 9 / H)) > 0 ? K1 : W1; },
  i: (p, q, b, u, n, H) => sin(p[2] * 30 / H + 5 * $vn(p[1] * 8 / H + 3, p[2] * 6 / H)) > .55 && u > .15 ? K1 : q,                   // tiger
  j: (p, q, b, u, n, H) => { const [a, e] = cell(p[2] * 9 / H + 40, (p[1] + abs(p[0])) * 9 / H); return a > .16 && a < .36 && u > .1 ? K1 : a <= .16 ? M3(q, c(0x7a4a20), .4) : q; },   // rosettes
  s: (p, q, b, u, n, H) => cell(p[2] * 13 / H + 40, (p[1] + abs(p[0])) * 13 / H)[0] < .24 && u > .15 ? M3(q, K1, .7) : q,            // dark spots
  o: (p, q, b, u, n, H) => cell(p[2] * 14 / H + 40, (p[1] + abs(p[0])) * 14 / H)[0] < .2 && u > .4 && b < 2 ? W1 : q,                // white spots
  g: (p, q, b, u, n, H) => cell((p[2] + abs(p[0])) * 15 / H + 40, p[1] * 13 / H)[1] < .16 && p[1] > .3 * H ? c(0xe8d4a8) : q,          // giraffe
  b: (p, q, b, u) => b < 2 && u > .34 && u < .52 ? K1 : q,                                                                         // a dark band on the flank
  v: (p, q, b, u, n, H) => b < 2 && u > .35 && sin(p[2] * 30 / H + .6) > .9 ? W1 : q,                                                // fine pale stripes
  f: (p, q, b, u, n, H) => b === 3 && HD ? (p[1] > HD[1] - HD[3] * .55 && p[1] < HD[1] + HD[3] * .25 && p[2] > HD[2] && p[2] < HD[2] + HD[4] * .62 ? K1 : p[1] < HD[1] - HD[3] * .5 ? W1 : q) : q,   // a mask
  w: (p, q, b, u, n, H) => b === 3 && HD && p[2] > HD[2] + HD[4] * .2 && abs(p[0]) < HD[3] * .75 ? W1 : q,                             // a white face
  d: (p, q, b, u, n, H) => b === 3 && HD && p[2] > HD[2] + HD[4] * .25 ? K1 : q,                                                      // a dark face
  h: (p, q, b, u, n, H) => $vn(p[2] * 3.4 / H + 20, p[1] * 3.4 / H + p[0] * 2) > .53 ? W1 : q,                                         // patched cattle
  a: (p, q, b, u, n, H) => b < 2 && u > .3 ? M3(q, K1, .5 * smooth(.6, .95, sin(p[2] * 40 / H))) : q,                                  // plates in bands
  y: (p, q, b, u, n, H) => b < 2 && p[2] < .25 * H ? c(0xdad6ce) : q,                                                                // a pale saddle
  t: (p, q, b, u, n, H) => b === 4 && sin(p[1] * 26 / H - p[2] * 26 / H) > .1 ? K1 : q,                                               // a ringed tail
  e: (p, q, b, u, n, H) => b === 4 && TL && hypot(p[1] - TL[1], p[2] - TL[2]) < TL[3] * .28 ? K1 : q, E: (p, q, b) => b === 4 && TL && hypot(p[1] - TL[1], p[2] - TL[2]) < TL[3] * .25 ? W1 : q,      // the tail's tip, dark or white
  n: (p, q, b, u, n, H) => b === 2 || b === 1 && p[2] > .32 * H ? M3(q, W1, .6) : q,                                                 // a pale neck
  m: (p, q, b, u, n, H) => b === 2 || b === 1 && p[2] > .2 * H ? M3(q, K1, .55) : q,                                                  // a dark front
  l: (p, q, b, u, n, H) => b < 2 && abs(p[0]) < .10 * H && u > .5 ? K1 : b < 2 && abs(p[0]) < .2 * H && abs(p[0]) > .13 * H && u > .5 ? W1 : q,   // a striped back
  x: (p, q, b, u, n, H) => M3(q, c(0xd8c49a), .6 * smooth(.55, .8, $vn(p[2] * 34 / H + 7, (p[1] + p[0]) * 34 / H))) ,                  // spines
  c: (p, q, b, u, n, H) => b < 2 && u > .35 ? (cell(p[2] * 5.5 / H + 40, (p[1] + abs(p[0]) * 1.4) * 5.5 / H)[1] < .1 ? K1 : M3(q, c(0xc8a040), .5 * $vn(p[2] * 9 / H + 7, p[0] * 9 / H + 9))) : q,       // a shell
};
let HD = null, TL = null; export const face = (h, t) => { HD = h; TL = t; };
// more than the plain build: humps, trunks, tusks, manes. G: where neck, head and nose are
const EXTRA = {
  H: (C, { H }) => C(0, 0, H * 1.12, -.05 * H, 0, H * 1.16, .05 * H, .13 * H, .12 * H, 1.3), D: (C, { H }) => { for (const z of [-.22, .2]) C(z > 0 ? 1 : 0, 0, H * 1.08, z * H, 0, H * 1.2, z * H, .12 * H, .07 * H, 1.2); },
  B: (C, { H, z }) => C(1, 0, H * .92, z * .35, 0, H * 1.0, z * .75, .17 * H, .16 * H, 1.5),
  T: (C, { hd, hp, H, ear }) => { C(3, 0, hp[1] + .02 * H, hp[2], 0, hp[1] - .30 * H, hp[2] + .10 * H, .085 * H, .055 * H); C(3, 0, hp[1] - .30 * H, hp[2] + .10 * H, 0, hp[1] - .56 * H, hp[2] + .04 * H, .055 * H, .035 * H); for (const s of [-1, 1]) C(3, s * .16 * H, hd[1] + .05 * H, hd[2] - .03 * H, s * .31 * H, hd[1] - .17 * H * ear, hd[2] - .14 * H, .165 * H * ear, .11 * H * ear, 1, 1, 6.5); },
  M: (C, { hd, N, H }) => { for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; C(2, .13 * H * cos(a), hd[1] - .06 * H + .15 * H * sin(a), hd[2] - .02 * H, .17 * H * cos(a), hd[1] - .16 * H + .20 * H * sin(a), hd[2] - .16 * H, .075 * H, .07 * H); } },
  W: (C, { H, z }) => C(0, 0, H * .52, -z, 0, H * .50, z * .9, .30 * H, .30 * H, 1.1),                                                // a skirt of long hair
  K: (C, { hd, H }) => { for (let k = 0; k < 9; k++) { const a = -.35 + k / 8 * 3.84; C(3, 0, hd[1] + .02 * H, hd[2] - .02 * H, .40 * H * cos(a), hd[1] + .10 * H + .40 * H * sin(a), hd[2] - .24 * H, .09 * H, .075 * H, 1, 1, 2.4); } },   // a frill
  P: (C, { H, z }) => { for (let k = 0; k < 9; k++) { const t = k / 8, h = (.20 + .34 * sin(t * PI)) * H, y = H * (.98 + .42 * sin(t * PI * .8)); C(t < .5 ? 1 : 0, (k % 2 - .5) * .10 * H, y, z * (1.05 - t * 2.3), (k % 2 - .5) * .16 * H, y + h, z * (1.0 - t * 2.3), .13 * H, .04 * H, 5); } },   // plates
  V: (C, { H, z }) => { for (let k = 0; k < 13; k++) { const t = k / 12, h = (.25 + 1.25 * sin(t * PI) ** .7) * H; C(t < .5 ? 1 : 0, 0, H * .95, z * (1.1 - t * 2.2), 0, H * .95 + h, z * (1.25 - t * 2.5), .12 * H, .10 * H, 7); } },   // a sail
  N: (C, { hp, H }) => { C(3, 0, hp[1] + .04 * H, hp[2] - .04 * H, 0, hp[1] + .42 * H, hp[2] + .10 * H, .05 * H, .008 * H); C(3, 0, hp[1] + .08 * H, hp[2] - .20 * H, 0, hp[1] + .28 * H, hp[2] - .18 * H, .045 * H, .008 * H); },   // horns on the nose
  S: (C, { H, z }) => C(0, 0, H * .72, -z * .45, 0, H * .72, z * .45, .62 * H, .58 * H, 1, 1.15),                                       // a shell
};
// name: build, height, horns (- horns, + antlers, in heights), back, belly, legs, coat and extras, what it is called, what there is to say | changes: number=value ... ; up: tail held up, out: tail straight back, hop, arms: how far the forelegs reach
const Q = `addax|ante|1.05|-.85|e6e0d2|f2efe6|d8cfbc|w|addax|Fewer than a hundred are left in the wild.
afox|dog|.28|0|d8d4cc|eceae4|cfcac0||Arctic fox|White in winter, brown in summer. Hears lemmings under the snow.
agouti|rod|.25|0|7a4a28|b8804a|5a3820||agouti|The only animal that gnaws open a Brazil nut.|12=.05 14=.07 0=1.4
alligator|croc|.32|0|3a3d35|8a8570|34372f||American alligator|Digs holes that keep water through the dry season for everyone else.|out
amarmot|rod|.18|0|7d6a52|a98a60|7a644a||Alpine marmot|Whistles when an eagle passes.
anteater|weas|.62|0|5b5348|3d3832|cfc8b8|m|giant anteater|Thirty thousand ants a day, no teeth.|0=1.55 3=.26 4=.25 5=.3 6=-.05 7=.17 8=.75 9=.10 10=.03 11=.05 12=1.05 13=.26 14=.065 15=.075
antelope|ante|.80|-.62|c09c78|ece4d8|6a5846|d|chiru|Its wool was worth more than gold, and nearly ended it.
armadillo|weas|.2|0|8a7c6c|b8a890|7a6c5c|a|armadillo|Gives birth to four identical young.|0=1.9 3=.55 4=.55 11=.32 8=.8 9=.17
baboon|ape|.62|0|6d6244|8a7d5c|4a4434||baboon|Lives in troops with old friendships and grudges.|10=.13 8=.36 12=.85 2=.92
badger|weas|.28|0|7a7874|2a2826|201e1c|f|badger|Setts may be dug and lived in for centuries.|0=1.9 12=.35
barbary|goat|1|-.6|b08a5c|d8c4a4|a07c50|n|Barbary sheep|Drinks from its food when there is nothing else.
bbear|bear|1.1|0|5f4229|6f5034|3f2c1c|B|brown bear|Sleeps the winter without losing muscle.
bear|bear|.86|0|2a211c|2e241e|201916||black bear|Eats mostly plants, and any food left out.
beaver|rod|.27|0|5a3c24|7a5638|3e2a1a||beaver|Its ponds slow floods and shelter half the valley.|12=.9 13=.16
bharal|goat|.85|-.45|84868a|e4e2dc|4a4644|b|blue sheep|What the snow leopard lives on.
bighorn|goat|.98|-.6|8a6c4e|d8ccba|6a523c|r|bighorn sheep|Rams meet head on at thirty kilometres an hour.
bison|cow|1.75|-.2|5a3f28|3a2a1c|2a1e15|Bm|American bison|Thirty million once; a few hundred by 1890.|2=.8 5=.32 6=-.02 3=.36 4=.27 12=.35
boar|pig|.80|0|4a4038|5a4e42|2e2822||wild boar|Turns the soil like a plough.
bobcat|cat|.5|0|97795a|d8cbb8|8f7355|s|bobcat|Seldom seen, though it has seen you.|12=.26 11=.2
bontebok|ante|.90|-.38|5a3322|f0ece4|e8e2d8|wr|bontebok|Down to seventeen animals once, fenced in by farmers who saved it.
buffalo|cow|1.5|-.5|2c2724|332d29|242020||African buffalo|The herd votes on where to go by which way it stands.
buffalow|cow|1.45|-.7|4a4848|55524f|3a3836||water buffalo|Has ploughed rice fields for five thousand years.
bushbuck|ante|.78|-.3|8a5430|9c6a44|5a3a24|o|bushbuck|Alone, in the thickets, at dusk.
caiman|croc|.24|0|4a4a3c|9a9478|44442f||caiman|The sex of the young depends on how warm the nest is.|out
camel|camel|1.9|0|c09a68|d0b084|b08c5e|H|dromedary|The hump is fat. The water is in the blood.
camelb|camel|1.85|0|8a6440|9a744c|7a5838|D|Bactrian camel|Bears forty degrees of heat and forty of frost.
capybara|weas|.58|0|8a6040|a07a54|6a4a30||capybara|The largest rodent alive, and everyone’s friend.|0=1.65 3=.37 4=.4 5=.22 6=.5 8=.5 10=.135 12=0 14=.065 15=.07
caribou|deer|1.2|.95|6a5a4a|b8b0a2|4a4038|n|caribou|Walks farther in a year than any other land animal.
cattle|cow|1.35|-.12|7a3a1e|8a4a2a|6a3018|w|cattle|Descended from the aurochs, extinct since 1627.
chamois|goat|.76|-.2|7a5a3c|a08460|3c2c20||chamois|Sleeps on ledges, crosses scree at a run.
chipmunk|sq|.055|0|a0683c|e8e0d2|8a5c38|l|chipmunk|Carries seeds in its cheeks to a store underground.
chital|deer|.9|.75|a8683a|ece2d2|9a6a42|o|chital|Listens for the langurs, who see the tiger first.
coati|weas|.3|0|6a4228|a07a50|3a261a|t|coati|Families of thirty, noses down, tails up.|0=1.6 12=1.9 13=.12 up
cow|cow|1.4|-.13|7a4a2c|efe9de|ded6c8|h|cow|The bell is so that she can be found in the mist.
coyote|dog|.55|0|8b7a66|cabfae|9a7e5e|e|coyote|Hunts voles in the meadows by ear, with a high pounce.
croc|croc|.42|0|5a5a42|c0b890|50503a||crocodile|Has hardly changed in eighty million years.|out
deerm|ante|.32|0|7a4c2c|e8e0d2|8a5a34||mousedeer|No taller than a hare, older than deer.
deerp|deer|1|.45|a8683c|d8c0a0|4a3224||marsh deer|Webbed hooves, for the flooded grass.
dingo|dog|.57|0|c08448|e8d4b4|d8b07c||dingo|Came with sailors some four thousand years ago.
duiker|ante|.5|-.1|8a5c38|b89470|6a4a30||duiker|Follows monkeys for the fruit that they drop.
echidna|rod|.16|0|3a2c20|4a3828|2a2018|x|echidna|Lays eggs, and gives milk without teats.|8=.8 9=.12 10=.03 12=.1 11=0
eland|cow|1.55|-.4|b89468|c8a880|a88458|v|eland|The largest antelope, and it can clear two metres.|9=.09 5=.45 6=.7 3=.28 4=.26
elephant|elep|3.1|0|6e6660|7a726a|605852|T|African elephant|Hears another’s rumble ten kilometres off.|tusk=.34
elephanta|elep|2.6|0|66605a|726a62|5a544e|T|Asian elephant|Plants more trees than any forester.|11=.26 tusk=.2
elk|deer|1.45|.85|8a6c4e|7a6248|4a3626|rm|elk|The bull’s bugle in September carries for miles.
fennec|dog|.2|0|d8b888|f0e6d4|dcc098||fennec fox|Ears that hear beetles under sand and let out the heat.|11=.72
fossa|cat|.38|0|7a4c28|a87848|7a4c28||fossa|Madagascar has no cats. This is a mongoose that became one.|12=1.8
fox|dog|.38|0|b05a24|f0e8dc|2a2220|E|red fox|Pounces along the Earth’s magnetic field.
gaur|cow|1.85|-.45|2e2420|3a2e28|cfc0a4|B|gaur|The largest cattle there have ever been, bar the aurochs.
gazelle|ante|.65|-.38|b8834c|f2ece0|c89a64|br|gazelle|Runs in zigzags; the cheetah cannot.
gemsbok|ante|1.2|-.85|a09484|e8e2d6|d8d0c2|bw|gemsbok|Cools the blood for its brain in its nose.
gfox|dog|.33|0|7c7064|c8beb0|a0714a|e|South American grey fox|Comes to see what you are eating.
giraffe|gira|3.05|0|8a5426|e8d8b4|dcc89c|g|giraffe|Sleeps two hours a day, some of it standing.
goat|goat|.95|-.2|ece8de|f4f1ea|e8e4da||mountain goat|Lives where nothing else can follow.
goatf|goat|.7|-.35|5a4632|8a735a|3a2e22|h|goat|Let loose by sailors as a larder, two hundred years ago.
guanaco|camel|1.12|0|b07c4c|f0e8dc|c0946a|d|guanaco|Wild ancestor of the llama.|5=.75 11=.13 12=.2
hare|hare|.28|0|8a7050|e6ded0|7a6246||hare|Born furred, eyes open, ready to run.
hippo|cow|1.45|0|6a5650|a07c72|5a4a46||hippopotamus|Closest living kin: the whales.|0=1.9 2=.95 3=.46 4=.5 5=.2 6=.05 7=.36 8=.5 9=.22 10=.19 11=.06 12=.2 14=.095 15=.1
horse|horse|1.35|0|6a4024|7a4c2c|2a1c14|m|horse|Has a fifth gait here, smooth enough to carry a full glass.
huemul|deer|.9|.3|7a624a|a08c70|5a4836||huemul|On Chile’s coat of arms; fifteen hundred are left.
hyena|dog|.82|0|a08a68|b09c7c|5a4834|s|spotted hyena|Led by females. Hunts most of what it eats.|2=.85 7=.21 9=.16 12=.35
ibex|goat|.9|-.9|7a6248|b0a088|4a3828||ibex|Licks salt from the faces of dams.
impala|ante|.9|-.6|a8642e|e8dcc8|b87c48||impala|Leaps ten metres to confuse whatever chases it.
jaguar|cat|.72|0|b8803c|f0e6d4|b8864a|j|jaguar|Bites through the skull. Swims well.|12=.8
javelina|pig|.5|0|4a443e|58524a|3a342e||javelina|Eats prickly pear, prickles and all.
kangaroo|roo|1.15|0|a0603a|dcc8b0|8a5636|2|red kangaroo|Hopping faster costs it no more breath than hopping slowly.|hop out
kiang|horse|1.35|0|8a5430|f0e8dc|ece2d2||kiang|The wild ass of the high plateau.
klip|ante|.55|-.1|9a8450|c8b890|7a6840||klipspringer|Stands on the tips of its hooves, on a rock the size of a coin.
kudu|ante|1.35|-1|8a7460|9a8670|a08464|v|greater kudu|Its horns make two and a half turns.|11=.27
langur|ape|.6|0|9a9288|cfc8bc|6a645a|d|langur|Sees the tiger first and says so.|12=1.6
lemming|rod|.05|0|8a6438|c8a878|6a4c2c||lemming|Does not jump off cliffs. That was a film.|12=.1
lemur|ape|.42|0|8a8a8c|e6e4e0|7a7a7a|tf|ring-tailed lemur|Mornings begin with sunbathing.|12=1.7 13=.1 up
lion|cat|1.05|0|b08a56|d0b488|b49262|Me|lion|Asleep twenty hours a day.|3=.21
llama|camel|1.1|0|ded4c0|f2ece0|cfc4ae|h|llama|Carried the Inca empire on its back.|5=.8 11=.15 12=.2 3=.27 4=.25
lynx|cat|.62|0|a08c72|d8ccb8|a89478|s|lynx|Its numbers rise and fall with the hare’s, every ten years.|12=.2 11=.24 14=.065
marmot|rod|.2|0|7d5f42|b98a4e|7a5a3c||marmot|Sleeps about eight months of the year.
marmotb|rod|.21|0|b08a5a|c09860|9a7a50||steppe marmot|Its burrows are how the plague slept through centuries.
marten|weas|.17|0|3a281c|6a4c32|2a1c14||sable|Its fur drew the Russians to the Pacific.|0=2.3 12=1.1
meerkat|weas|.16|0|b09674|d0c0a4|a88e6c|f|meerkat|One stands guard while the others eat.
monkey|ape|.42|0|6a4c30|a08060|4a3622||monkey|Friends groom each other for an hour a day.
monkeyj|ape|.5|0|8a7a64|b0a48e|7a6a56||Japanese macaque|Washes its potatoes. One young female began it in 1953.|12=.15
moose|deer|1.9|.8|4a3626|3a2c20|9a8a76|B|moose|Dives for water plants, five metres down.|0=1.1 2=.93 5=.33 8=.42 10=.075 3=.25 14=.03 12=.05
muledeer|deer|.98|.5|7f6a52|b4a28a|8a7156|r|mule deer|Named for the ears.
muntjac|deer|.5|.2|9a5a2c|c89868|7a4824||muntjac|Barks like a dog, for an hour at a time.
musk|deer|.55|0|5a4836|7a6850|4a3a2c||musk deer|No antlers, but tusks.|2=1.14
muskox|cow|1.35|-.28|3a2a1e|2c2018|b0a08a|WB|muskox|Makes a ring round its young, horns out. It worked on wolves.|12=.05
mwolf|dog|.9|0|c0642c|c87840|1e1a18||maned wolf|A fox on stilts, and half vegetarian.|14=.03 11=.3 0=.95
nilgai|ante|1.35|-.12|6a6e74|7c8086|3a3a3c||nilgai|The blue bull. Not a bull, nor quite blue.|2=.9
okapi|ante|1.5|-.08|4a2a1c|4a2a1c|e8e0d4||okapi|Unknown to science until 1901. A giraffe that stayed in the forest.|11=.24
orang|ape|.85|0|9a4a1c|a8561f|8a4018||orangutan|Mothers teach for eight years which fruit is where.|12=0 0=.85 2=.8 3=.26 4=.25
oryx|ante|1.15|-.9|ece6da|f4f0e8|7a5c40||scimitar oryx|Died out in the wild in 2000. Brought back in 2016.
otter|weas|.2|0|4a3828|8a7862|3a2c20||otter|Slides down banks for no reason but the fun of it.
pbear|bear|1.35|0|ece6d4|f2eee0|e6dfcc||polar bear|Black skin, clear hairs.|5=.34
peccary|pig|.5|0|3e3a36|4a4640|2e2a26||peccary|Herds of two hundred clear the undergrowth.
platypus|weas|.1|0|5a4230|a08c70|3a2c20||platypus|Finds shrimps by their electricity, eyes shut.|12=.8 13=.2 9=.16 10=.12
possum|rod|.2|0|8a8478|d0c4b0|7a7468||brushtail possum|Protected in Australia, trapped by the million here.|12=1.2
prairiedog|rod|.13|0|b08c5c|d8c09a|a88454||prairie dog|One Texas town had four hundred million.|12=.35
pronghorn|ante|.88|-.25|b07c48|f2ece2|c89c6c|rn|pronghorn|Still runs from a cheetah gone twelve thousand years.|11=.18
puma|cat|.68|0|a07c54|d8c8ae|a08058||puma|Lives from the Yukon to Magellan’s strait.
rabbit|hare|.17|0|8a7a64|e0d8ca|7a6a56||rabbit|Spain is named for it, perhaps.|11=.4
raccoon|rod|.27|0|6a645c|908a80|4a4540|ft|raccoon|Its hands know what it is holding before it looks.|0=1.5
rdeer|deer|1.25|.95|8a5c38|a88660|6a4830|r|red deer|Stags roar themselves hoarse in October.
redpanda|weas|.3|0|a04a18|2a1a14|1e1410|tw|red panda|Named “panda” fifty years before the black and white one.|0=1.5 12=1.5 13=.2
reindeer|deer|1.1|.95|7a6c5c|c8c0b2|5a4e42|n|reindeer|Its eyes turn from gold to blue for the winter dark.
roe|deer|.72|.25|a0663a|c8a47c|8a5a34|r|roe deer|Mates in July; the young begin to grow only in January.
sable|ante|1.3|-.95|1e1916|ece4d6|2a211c||sable antelope|Kneels to fight, and seldom draws blood.
sambar|deer|1.35|.7|5a4632|6a5640|4a3a2a||sambar|Its call at night means a tiger is walking.
sbear|bear|.8|0|1e1a18|262120|181412|w|spectacled bear|The last of the short-faced bears. Builds beds in trees.
seal|croc|.34|0|6a6a68|a8a6a0|5a5a58|s|seal|Holds its breath for an hour.|0=3.6 2=.62 3=.85 4=.6 5=.5 6=.4 7=.6 8=.75 9=.42 10=.22 12=.8 13=.2 14=.1 out
serow|goat|1|-.2|2e2a28|4a4440|7a4a2c||serow|Weeps scent from a gland below its eye.
sheep|goat|.68|0|e6e0d0|e8e2d2|2e2a26|Wd|sheep|Outnumbers the people here.|3=.32 4=.34
sika|deer|.85|.65|a0643a|e0d0b8|8a5a36|or|sika deer|In Nara they bow for biscuits.
snowleopard|cat|.6|0|a8a49c|e8e6e0|a09c94|j|snow leopard|Wraps itself in its tail to sleep.|12=1.6 13=.1
springbok|ante|.75|-.35|b0783c|f6f2ea|c08c54|bw|springbok|Bounces two metres high, stiff-legged, for joy or for show.
squirrel|sq|.125|0|82827f|e6e4de|8a8986||grey squirrel|Buries acorns and forgets some: many oaks begin that way.|up
squirrelr|sq|.11|0|a04a1c|ece4d6|8a4018||red squirrel|Turns down a spruce cone like corn, leaving the core.|up 11=.34
tahr|goat|.95|-.25|6a4a30|7a5a3c|4a3424|W|tahr|Its hooves have rubbery soles.
tanuki|dog|.25|0|7a6a56|a09078|2a2420|f|tanuki|A shape-shifter, in the stories.|0=1.3 14=.05
tapir|pig|.95|0|3e342e|54483e|322a25||tapir|Its nose finds leaves the way a hand would.|0=1.55 5=.28 6=.35 8=.4 9=.13 11=.11 12=.05 14=.055
tapirm|pig|1|0|262322|2a2726|1e1c1b|y|Malayan tapir|By moonlight the white half is all you see.|0=1.55 5=.28 6=.35 8=.4 9=.13 11=.11 12=.05 14=.055
tiger|cat|.98|0|c06a22|f0e6d4|c87a34|i|tiger|No two are striped alike, and the skin is striped too.
topi|ante|1.2|-.42|7a4428|8a5030|b08040|d|topi|Stands on termite mounds to see and be seen.|2=.86
treekang|roo|.55|0|8a4a24|d8b878|b08048||tree kangaroo|Went down from the trees, then back up.|out
vicuna|camel|.85|0|b8824e|f4efe4|ece2d0||vicuña|Shorn once in three years, then set free.|5=.72 11=.13 12=.2
viscacha|hare|.16|0|9a9080|d8ccb4|8a8070||mountain viscacha|A chinchilla’s cousin, sitting in the sun.|12=1.6 11=.3
wallaby|roo|.62|0|8a7460|d8ccba|5a4836|2|wallaby|Has one young on foot, one in the pouch, one waiting.|hop out
warthog|pig|.68|0|6a5a50|7a6a5e|54473f|m|warthog|Backs into its burrow, tusks last.|12=.5 up
whitetail|deer|1|.5|8a6a4a|d8ccbc|7a5c40|r|white-tailed deer|The raised tail says: I have seen you.
wildebeest|cow|1.3|-.32|5f5a56|4a4644|3a3634|mB|wildebeest|A million and a half walk the circle after the rain.|2=.84 14=.03 3=.27 4=.22 5=.38 6=.35 8=.40 9=.09 13=.05
wolf|dog|.80|0|7a7064|c8c0b2|a89a86||grey wolf|Where it came back, so did the willows.
wombat|rod|.32|0|6a5a48|7a6a56|5a4c3c||wombat|Its droppings are cubes.|0=1.7 12=0
yak|cow|1.6|-.5|2a2220|1e1816|1e1816|WB|yak|Three times as many red cells as a cow has.|12=.75 13=.09
zebra|horse|1.3|0|e8e2d6|f0ece4|e8e2d6|z|plains zebra|The stripes puzzle flies.
zebram|horse|1.2|0|e8e2d6|f0ece4|e8e2d6|z|Cape mountain zebra|Fewer than eighty in 1950.
zebu|cow|1.3|-.45|c8bca8|d8d0c0|b8ac98|B|zebu|Wealth, bride price and company.
lizard|liz|.035|0|7a6a50|c0b090|6a5c46|s|lizard||out
frog|frog|.045|0|5a7a34|d0d0a0|4a6a2c||frog||hop
toad|frog|.05|0|6a5a40|b0a488|5a4c36|s|toad||hop
newt|liz|.016|0|8a3a20|c06030|6a3020||newt||out 0=3.6
rhino|cow|1.65|0|6a6660|7a766e|5a5650|N|black rhinoceros|Mud on its back is sunscreen.|10=.10 12=.35 5=.3 6=-.05 3=.36 4=.38 11=.2 8=.44
wrhino|cow|1.75|0|5a3a22|3c2616|2a1c12|NBW|woolly rhinoceros|Swept the snow off the grass with its horn.|10=.10 12=.3 5=.3 6=-.15 3=.36 4=.38 8=.46
mammoth|elep|2.9|0|3e2616|2e1c10|22160e|TW|woolly mammoth|The last of them lived on an Arctic island while the pyramids were built.|11=.14 2=.88 tusk=.95
mastodon|elep|2.5|0|5a3c24|4a3220|3a281a|T|mastodon|Ate twigs and pine cones in the spruce woods.|11=.18 tusk=.7
giantelk|deer|2.0|1.35|7a4c2a|b89a70|4a3020|B|giant deer|Antlers four metres across, grown anew each year.
cavelion|cat|1.2|0|b8a078|d8c8a4|b09870||cave lion|Painted at Chauvet by people who had looked closely.
sabre|cat|1.0|0|a87c4c|d8bc90|946c42|s|sabre-tooth|Stabbed the throat, since its teeth would have snapped on bone.|2=.92 12=.14 7=.2 14=.062 tusk=-.16
dirwolf|dog|.85|0|8a6a4a|c8b494|6a5038||dire wolf|Four thousand of them lie in one tar pit in Los Angeles.|7=.18
sloth|bear|2.1|0|6a4a2c|7a5a38|4a3420||giant ground sloth|Four tonnes, and the avocado’s only way to travel.|2=1.1 12=.7 13=.14 8=.32 9=.12 14=.11
glypt|tort|1.2|0|7a6a50|8a7a5e|6a5a44|Sc|glyptodont|An armadillo the size of a car.|0=1.3 12=.9 13=.13 out
diproto|bear|1.75|0|7a6a54|9a8a70|5a4c3c||diprotodon|A wombat as heavy as a rhinoceros.|12=.12 8=.44 9=.14
uinta|cow|1.6|0|6a5c4c|7a6c5a|4a4034|N|uintathere|Six knobs on its head, and the smallest brain for its size of any mammal.|12=.4 5=.3
eohip|dog|.36|0|8a5c34|c8a47c|5a3c24|o|dawn horse|Four toes on each foot. It ate leaves.|12=.4 13=.03 8=.36 9=.09
trike|cow|2.5|-.0|7a6a4a|b0a078|5a4c38|KN|Triceratops|A skull as long as you and I together.|0=1.35 2=1.05 3=.36 4=.40 5=.16 6=0 7=.24 8=.56 9=.17 10=.07 11=0 12=1.0 13=.17 14=.10 15=.11 out
edmonto|cow|2.2|0|6a7044|b0a87c|4a4c34||Edmontosaurus|A thousand teeth, packed like cobbles.|0=1.25 2=1.35 3=.29 4=.36 5=.75 6=.7 7=.13 8=.46 9=.11 10=.085 11=0 12=2.0 13=.2 14=.07 15=.1 out
anky|croc|1.5|0|6a5a40|9a8a68|5a4c38|a|Ankylosaurus|Its tail club could break a tyrant’s shin.|0=1.9 3=.50 4=.56 5=.2 7=.3 8=.5 9=.2 10=.11 12=1.5 13=.14 14=.13 15=.15 out
stego|steg|1.9|0|7a7a44|b8b080|5a5836|P|Stegosaurus|Lived further from T. rex in time than you do.|out
brachio|saur|5.4|0|7a7664|a8a48c|686454||Brachiosaurus|Browsed at the height of a fourth floor.|out
diplo|saur|3.5|0|6a5e48|a09474|5a4e3c||Diplodocus|Twenty-six metres, half of it tail.|2=1.1 5=1.85 6=.35 7=.13 12=3.7 13=.17 out
dimetro|liz|.75|0|7a4a34|b89a74|5a3a2a|V|Dimetrodon|Not a dinosaur. The sail caught the morning sun.|0=2.3 3=.38 4=.42 8=.75 9=.24 10=.12 12=2.2 13=.2 out
eryops|croc|.42|0|4a4a34|a09870|3a3a2a||Eryops|Breathed through its skin, as frogs do.|0=2.3 12=1.7 8=1.1 9=.42 10=.26 out
turtle|tort|.12|0|4a4030|8a7a50|4a4430|Sc|turtle|
tortoise|tort|.45|0|5a5040|7a6e58|4a4234|Sc|tortoise|`.split('\n').map((s) => s.split('|')), QM = new Map(Q.map((q) => [q[0], q]));
export const CALLED = {};                                           // what people call it -> what there is to say
// a four-legged animal: by its key, or a small one given as "key/name/back/belly/height"
export const beastOf = (key) => { const [k, nm, cb, cy, hh] = key.split('/'), q = QM.get(k); if (!q) return null; const P = B[q[1]].slice(), H = +(hh || q[2]), o = {}, F = q[7], name = nm || q[8]; for (const t of (q[10] || '').split(' ')) { const m = t.split('='); if (m[0] === 'tusk') o.tk = +m[1]; else if (m[1]) P[+m[0]] = +m[1]; else if (t) o[t] = 1; }
  const R = P.map((v, i) => i === 2 || i === 6 ? v : v * H), L = [...F].map((f) => PAT[f]).filter(Boolean); o.x = [...F].map((f) => EXTRA[f]).filter(Boolean); o.ear = P[11] / .42; o.tr = F.includes('T'); if (!nm) CALLED[name] = q[9]; R[1] = H; R[16] = +q[3] * H; R[17] = X(cb || q[4]); R[18] = X(cy || q[5]); R[19] = X(cb || q[6]); R[20] = L.length ? (p, c, b, u, n, T) => L.reduce((a, f) => f(p, a, b, u, n, T), c) : 0; R[21] = o;
  const g = q[1], hunts = /dog|cat|bear|croc/.test(g), small = /rod|sq|hare|weas/.test(g), tiny = /liz|frog|tort/.test(g), herd = /ante|cow|horse|camel|goat|ape|gira|elep|saur|steg/.test(g);
  return { name, key, p: R, H, w: hunts ? .3 : small ? 1.3 : 1, n: hunts || tiny || H < .16 && g !== 'rod' ? [1, 1] : /wildeb|zebra$|caribou|bison|gazelle|sheep|reind/.test(k) ? [4, 8] : herd ? [2, 5] : small ? [1, 3] : [1, 4], shy: tiny ? .7 : H < .3 ? 3 : /cow|sheep|horse|zebu|llama|cattle|goatf|yak|elep|hippo|buffalo/.test(k) ? 3 : 8, run: min(9, 2 + 7 * sqrt(H)), graze: hunts ? .25 : .55, bare: /croc|elep|liz|frog|saur|steg|tort/.test(g) && !/seal|mam|mas/.test(k) || /^(hip|rhi|wart|arma)/.test(k), hop: o.hop, up: /cat|croc|liz|frog|tort/.test(g) ? 1 : 0 }; };
// ---- birds that walk: height of the back, body, depth, neck, its thickness, head, bill, leg, tail | back, belly, legs and bill, neck
const S = `ostrich|1.28|.95|.27|.95|.05|.075|.09|.045|.35|1c1a1a|2a2624|c8a088|d8b8a8|ostrich|Its eye is bigger than its brain. It outruns lions.
emu|1.0|.85|.25|.62|.05|.06|.07|.035|.15|5a4a3a|6a5846|5a5248|3a4a5a|emu|The father hatches the eggs and hardly eats for eight weeks.
rhea|.95|.75|.21|.62|.04|.05|.06|.03|.1|8a8076|b8b0a4|8a8070|7a7066|rhea|Several hens lay in one nest; the cock minds sixty eggs.
cassowary|1.05|.9|.28|.42|.055|.07|.09|.045|.1|141416|1a1a1c|6a6a5c|2050a0|cassowary|Forest trees need it to carry their seeds.
crane|.78|.55|.13|.55|.03|.04|.10|.016|.2|b0b4b8|c8ccd0|2a2a2c|2a2a2e|crane|Pairs dance, and teach the young to.
flamingo|.85|.42|.11|.80|.026|.045|.08|.013|.08|e89c90|f0b0a4|d87870|eca698|flamingo|Pink from what it eats. Feeds upside down.
stork|.72|.55|.14|.40|.034|.05|.16|.016|.12|ecece6|f4f4f0|b04a34|f0f0ea|stork|One came home to Germany with an African arrow through its neck.
heron|.62|.5|.10|.52|.026|.04|.13|.012|.1|8a949c|c0c6ca|8a8458|d0d2d0|heron|Stands still better than anything alive.
egret|.42|.36|.075|.40|.018|.028|.09|.009|.07|f4f4f0|f8f8f4|1c1c1c|f6f6f2|egret|Hunted for hats until people founded societies to stop it.
egretq|.3|.28|.065|.22|.018|.026|.06|.008|.06|f0e8dc|f6f4ee|b8a060|ecd8b8|cattle egret|Follows the buffalo for what it stirs up.
turkey|.48|.55|.18|.26|.032|.032|.04|.017|.28|3a2a1e|4a3424|a08070|8a7a80|wild turkey|Sees better than you, and in more colours.
peafowl|.42|.45|.12|.26|.026|.028|.035|.013|1.15|2a6a4a|1c3a6a|8a8478|1c4aa8|peafowl|The hens look at the eyes in the tail, and count.
pheasant|.24|.32|.085|.13|.022|.024|.03|.010|.42|8a4a20|a05a28|8a8070|1c4a3a|pheasant|Bursts up at your feet at the last moment.
goose|.36|.5|.13|.28|.028|.036|.055|.013|.12|6a5e50|c8bfb0|c87840|4a4038|goose|Mates for life, and grieves.
ptarmigan|.15|.24|.075|.06|.022|.024|.018|.010|.09|b0a896|ece8de|e0dcd0|b0a896|ptarmigan|Three changes of plumage a year, always the colour of the ground.
quail|.11|.17|.052|.05|.015|.018|.014|.006|.05|7a6a58|b0a088|6a5a4c|5a5a62|quail|A covey sleeps in a ring, tails in, eyes out.
rex|3.7|4.6|.82|1.15|.44|.62|.80|.19|5.4|6a5a3c|b0a078|5a4c34|6a5a3c|Tyrannosaurus rex|Bit through bone. Its arms were as strong as a weightlifter’s and no use at all.
allo|2.3|2.7|.44|.95|.23|.33|.52|.11|3.4|8a5a38|c0a47c|6a4a30|8a5a38|Allosaurus|Opened its jaws to a right angle and struck with them like an axe.
gastor|1.35|1.0|.36|.72|.10|.17|.30|.05|.1|2a2a3a|4a4a58|8a7a5a|3a3a4a|Gastornis|A goose as tall as a man. It cracked nuts.
penguin|.5|.42|.14|.12|.055|.055|.055|.03|.08|1a1c22|f4f4f0|e08a40|1a1c22|penguin|Its feet lose no heat: the blood runs in loops.`.split('\n').map((s) => s.split('|')), SMP = new Map(S.map((q) => [q[0], q]));
export const walkerOf = (k) => { const q = SMP.get(k); if (!q) return null; CALLED[q[14]] = q[15]; return { name: q[14], key: k, walks: 1, p: [...q.slice(1, 10).map(Number), ...q.slice(10, 14).map(X), k], H: +q[1], w: 1, n: /flam|peng/.test(k) ? [6, 14] : /goose|quail/.test(k) ? [4, 9] : [1, 4], shy: 7, run: 2 + 5 * sqrt(+q[1]), graze: .55 }; };
// ---- birds on the wing: length, half the span, neck, bill, tail | back, belly, wing tips | beat | p from tree to tree, s soaring, f in flocks, n by night | how many
const F = `bluejay|.18|.2|.012|.026|.12|3a68b8|d8dce0|203050|13|p|4|blue jay|Plants more oaks than squirrels do.
budgie|.11|.15|.004|.008|.09|5ab040|8ad050|3a4a20|17|f|26|budgerigar|Flocks of a million gather at a waterhole after rain.
buzzard|.34|.62|.01|.03|.2|6a4a30|b09a7a|3a2a1c|6|s|2|buzzard|Mews like a cat.
chaffinch|.085|.13|.004|.012|.06|7a6a5a|b87a60|2a2a2c|20|p|6|chaffinch|Sings in a dialect of its valley.
chickadee|.07|.09|.004|.007|.045|6d7074|c9c6c0|3c3f44|22|p|9|chickadee|Grows its memory each autumn, to find what it hid.
chough|.22|.4|.012|.045|.13|141416|161618|0e0e10|8|s|9|Alpine chough|Nests higher than any other bird: 6,500 m.
cockatoo|.27|.45|.012|.03|.16|f0f0ea|f4f4ee|f0e8a0|8|p|7|cockatoo|In Sydney they have learned to open the bins.
ptero|.30|.85|.16|.20|.05|6a5a40|b8a888|4a3c2c|7|s|5|pterosaur|Its wing hangs from one finger.
quetz|1.5|4.6|2.0|1.3|.12|7a6a4a|c8b894|4a3e2c|1.4|s|2|Quetzalcoatlus|As tall as a giraffe, and it flew.
condor|.75|1.5|.03|.05|.3|141416|18181a|0e0e10|3|s|3|condor|Flies for five hours without one beat.
crane|.55|1.05|.35|.1|.12|b8bcc0|d0d4d6|1a1a1c|4.5|s|7|crane|Some cross the Himalaya above Everest’s shoulder.
crow|.26|.46|.02|.05|.17|141418|18181c|101012|9|p|4|crow|Remembers the face of anyone who was unkind.
eagle|.5|1.05|.02|.05|.3|4a3424|5a4430|2a1e16|4|s|1|eagle|Sees a hare three kilometres off.
egret|.35|.5|.25|.09|.08|f4f4f2|f8f8f6|f4f4f2|6|f|5|egret|Hunted for hats until people founded societies to stop it.
fantail|.06|.09|.004|.006|.085|7a6a50|d8b080|4a4034|20|p|6|fantail|Follows you for the flies that you put up.
flamingo|.5|.75|.5|.08|.08|e8a098|f0b0a8|1a1a1c|6|f|24|flamingo|Pink from what it eats. Feeds upside down.
goose|.5|.8|.25|.05|.12|6a5e50|c8bfb0|3a3430|6|f|11|wild goose|The V saves each bird behind the first some of its work.
gull|.3|.6|.02|.04|.13|b8bcc0|f4f4f4|202224|6|f|10|gull|Drinks sea water and weeps out the salt.
hawk|.3|.6|.01|.025|.22|6a4a34|d8c8b0|a04a28|7|s|2|hawk|Hangs on the wind to look down.
heron|.45|.85|.35|.12|.12|8a949c|c8ccd0|3a4048|4|f|2|heron|Stands still better than anything alive.
hoopoe|.15|.22|.02|.05|.1|d89a6a|e0a878|1a1a1c|10|p|3|hoopoe|Named for what it says.
hornbill|.5|.7|.06|.2|.35|1a1a1c|e8e4dc|1a1a1c|6|p|3|hornbill|The hen is walled into her nest and fed through a slit.
hummer|.05|.055|.005|.03|.03|2a8a4a|c8d0c8|3a3a3a|60|p|9|hummingbird|Twelve hundred heartbeats a minute.
jay|.18|.26|.01|.024|.13|b08a74|c8a890|2a4a8a|12|p|4|jay|Hides five thousand acorns each autumn.
kea|.26|.45|.01|.045|.15|5a6a30|7a7a40|b04a1c|7|p|5|kea|The only parrot of the snow line. Takes windscreen wipers apart.
kite|.3|.72|.01|.03|.3|5a3a24|8a6044|2a1c14|6|s|7|kite|Its forked tail steers without a wing beat.
kooka|.22|.32|.01|.06|.13|6a5442|ece4d8|4a88a8|9|p|3|kookaburra|Laughs to say whose tree it is.
lammer|.55|1.3|.02|.04|.4|3a3430|d8a868|2a2624|3.5|s|2|bearded vulture|Drops bones on rocks and eats the splinters.
lark|.09|.16|.004|.012|.06|8a7454|d8c8a8|5a4a34|16|f|4|lark|Sings hanging a hundred metres up.
macaw|.35|.55|.01|.05|.45|c02a1c|b0281c|1c50a8|6|p|5|macaw|Pairs fly wing to wing.
magpie|.19|.28|.01|.03|.24|14161a|f0f0ec|1a3a5a|11|p|4|magpie|Knows itself in a mirror.
magpiea|.22|.4|.01|.045|.13|14161a|f0f0ec|14161a|8|p|5|Australian magpie|Swoops at postmen it does not know.
meadowlark|.12|.17|.006|.022|.06|8a7454|e0c030|6a5a44|13|p|5|meadowlark|Six states chose it for its song.
monal|.35|.42|.02|.035|.18|2a5a6a|1a1c28|b04a20|7|p|2|Himalayan monal|Nine colours in one coat.
myna|.13|.21|.006|.018|.08|5a3c2c|6a4a38|f0f0ec|13|p|9|myna|Speaks better than most parrots.
noddy|.2|.4|.01|.04|.14|4a3c34|52443a|3a2e28|7|f|12|noddy|Sleeps on the wing, half its brain at a time.
owl|.3|.55|0|.015|.13|8a7258|b8a488|5a4a38|6|n|2|owl|Its feathers have a fringe that hushes the air.
parrot|.17|.24|.004|.02|.12|3a9a3c|7ab848|2a50a0|12|p|9|parrot|Each has a name that the others call it by.
peregrine|.26|.47|.01|.018|.13|4a5560|cfc6b8|2a3036|12|s|1|peregrine falcon|Three hundred and ninety kilometres an hour, downwards.
pigeon|.2|.33|.01|.016|.12|7a8490|a8a0a8|3a3e44|11|p|6|pigeon|Finds its way home by smell.
plover|.15|.28|.008|.02|.07|6a5c40|2a2a2a|5a4c38|11|f|7|golden plover|When it comes back, winter is over.
raven|.32|.52|.03|.06|.17|1c1c22|202026|121216|7|s|3|raven|Plays on the wind; slides down snow on its back.
roller|.18|.33|.008|.03|.12|3a8ac0|b088a0|2040a0|9|p|3|roller|Tumbles through the air to impress.
sjay|.17|.2|.012|.026|.12|274f9a|2f5fae|1c2030|13|p|5|Steller’s jay|Copies a hawk’s scream to clear the table.
skua|.3|.65|.015|.04|.13|5a4c40|8a7c6c|3a3028|6|s|4|skua|Robs gulls in mid air.
sowl|.33|.7|0|.015|.14|ecebe4|f4f4f0|d8d6cc|5|f|1|snowy owl|Hunts by daylight, since summer here has no night.
stork|.55|1.05|.25|.16|.12|f0f0ec|f4f4f0|1a1a1c|4|s|9|stork|One came home to Germany with an African arrow through its neck.
sunbird|.06|.08|.004|.03|.05|2a8a5a|b0402a|2a2a2c|30|p|8|sunbird|The Old World’s answer to the hummingbird.
swallow|.09|.17|.004|.006|.1|1c2a50|e8d8c8|141c30|12|f|16|swallow|Crosses the Sahara twice a year.
tit|.065|.1|.003|.006|.045|5a7a4a|e0d050|2a3a5a|22|p|9|blue tit|Times its brood to the week the caterpillars come.
toucan|.25|.3|.01|.17|.15|141416|f0e8d0|141416|10|p|4|toucan|The great bill is a radiator.
vulture|.5|1.25|.03|.05|.18|4a3a2c|5a4a3a|2a201a|3|s|7|vulture|Without them, disease would follow every carcass.
weaver|.075|.11|.004|.012|.045|b0a030|e8d040|5a5030|19|p|16|weaver|Ties real knots, with beak and foot.`.split('\n').map((s) => s.split('|')), FM = new Map(F.map((q) => [q[0], q]));
export const flyerOf = (k) => { const q = FM.get(k); if (!q) return null; const L = +q[1], W = +q[2]; CALLED[q[12]] = q[13]; return { name: q[12], key: k, beat: +q[9], soar: q[10] === 's' ? .8 : 0, way: q[10], n: +q[11], fly: 4 + 9 * sqrt(L), p: [L, L * .185, W, W * (q[10] === 's' ? .36 : q[10] === 'f' ? .26 : .42), ...q.slice(3, 6).map(Number), ...q.slice(6, 9).map(X)] }; };
