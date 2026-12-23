// Who lives here, and in what numbers: a census of one square kilometre, class by class, from the warmth, the rain and the cover of the place, the way
// field counts of such places go; with the names of those that live in this very one. And a line about the trees.
import { Here } from './wild4.js'; import { kin, smallKin } from './life4.js'; import { seaKin } from './sea4.js'; import { CALLED } from './fauna4.js'; import { LIB, ARCH } from './kinds4.js'; import { World } from './land4.js';
import { min, max, exp, smooth, mix, round, floor } from './math.js';
export const FACTS = {}; `African baobab|Keeps a hundred tonnes of water in its trunk.
coast redwood|The tallest kind of tree there is: 116 metres.
giant sequoia|The heaviest tree. Its cones wait for a fire to open.
bristlecone pine|One has been counted at more than 4,800 years.
quaking aspen|A whole wood can be one tree, joined at the root.
Douglas-fir|Not a fir at all, hence the hyphen.
English oak|Two thousand other species live with it in Britain.
silver birch|Among the first to return when the ice went.
Scots pine|Grows from Scotland to the Pacific.
Norway spruce|One in Sweden has roots nine thousand years old.
European beech|Its own shade keeps other trees out.
black spruce|Its cones open in the heat of a fire.
jack pine|Its cones are glued shut until a fire melts them.
lodgepole pine|After a fire it comes back first, and all at once.
Dahurian larch|The northernmost tree on Earth.
European larch|Turns gold, then drops every needle for the winter.
kapok|The fluff round its seeds once filled life jackets.
Brazil nut|Only large bees can open its flowers, and only the agouti its shell.
rubber tree|What it bleeds against beetles became the tyre.
sumaúma|People call to each other by drumming on its roots.
cecropia|Ants live in its hollow stems and fight for it.
embaúba|Ants live in its hollow stems and fight for it.
ʻōhiʻa lehua|The first tree to grow on new lava.
koa|Canoes were hollowed from a single trunk.
monkey puzzle|Its kin fed dinosaurs. It can live a thousand years.
river red gum|Drops whole limbs without warning on still days.
snow gum|Keeps its leaves on under the snow.
mountain ash|The tallest plant that flowers: a hundred metres.
ghost gum|White as paper in moonlight.
mulga|Funnels the rain down its branches to its own roots.
saguaro|Seventy years old before its first arm.
foothill paloverde|Its green bark does the work of leaves.
velvet mesquite|A root was found fifty metres down.
date palm|One was grown from a seed two thousand years old.
coconut palm|Its nut can cross a sea and still sprout.
wax palm|The tallest palm: sixty metres, up in the clouds.
umbrella thorn|Giraffes eat the top, gazelles the bottom, and it grows on.
whistling thorn|Ants live in its hollow thorns, and the wind plays on the holes.
fever tree|Blamed for malaria, because both like swamps.
Grandidier’s baobab|Flowers at dusk, for lemurs and moths.
flamboyant|In every tropical town, and wild only here.
ravenala|Lemurs prise its flowers open and carry the pollen.
red mangrove|Its seeds sprout on the branch, then drop and float.
strangler fig|Begins in the crown of another tree, and ends as its coffin.
banyan|One in Calcutta covers almost two hectares.
fig|Every kind has a wasp of its own.
sycamore fig|Pharaohs were buried in its wood.
teak|Its oil keeps out water and worms, so ships were built of it.
camphor tree|Smells of mothballs, which were once made of it.
moso bamboo|Can grow a metre in a day.
sugi cedar|One on Yakushima is at least two thousand years old.
hinoki cypress|The oldest wooden building in the world is made of it.
Himalayan birch|Old Buddhist books are written on its bark.
deodar|Its name means the timber of the gods.
sal|The Buddha was born under one, and died between two.
tamarind|Taken from Africa to India so long ago that it is called the Indian date.
olive|Some that still bear were planted two thousand years ago.
holm oak|Truffles grow on its roots.
stone pine|Pesto needs its seeds.
European ash|Spear shafts and tool handles. A fungus is killing it now.
common alder|Does not rot under water: Venice stands on it.
sugar maple|Forty litres of sap make one of syrup.
tulip tree|A magnolia’s cousin with a green and orange cup for a flower.
flowering dogwood|What look like petals are leaves.
eastern hemlock|An insect from Asia is killing it, tree by tree.
American beech|Smooth enough to carve, and it never heals.
Fraser fir|Wild only on these mountain tops.
red spruce|Guitars sing through it.
eastern white pine|The best were marked with an arrow for the king’s ships.
southern live oak|Wider than it is high.
bald cypress|Drops its needles and stands in water. One is 2,600 years old.
longleaf pine|Needs a fire every few years, or others crowd it out.
southern magnolia|Flowers for beetles, since it is older than bees.
queñua|Grows higher up than any other tree: above five thousand metres.
polylepis|Grows higher up than any other tree: above five thousand metres.
giant groundsel|Closes like a fist each night against the frost.
giant heather|A heather as tall as a house.
pōhutukawa|Flowers red at Christmas.
rimu|Of a family that shaded dinosaurs.
silver beech|Its nearest kin are in Chile: they shared a continent.
lenga beech|At the tree line it creeps, no higher than your knee.
Paraná pine|Three hundredths of its forest are left.
ipê-amarelo|Flowers on bare branches, all in a week.
mopane|Its caterpillars feed people across southern Africa.
msasa|Its new leaves come out red.
shepherd’s tree|The deepest root ever found: 68 metres.
tamarugo|It may not rain here for years. It drinks from deep down.
coolabah|The swagman of the song camped in the shade of one.
western redcedar|Whole peoples made houses, boats and clothes of it.
western hemlock|Its seedlings start on the trunks of the fallen.
ponderosa pine|Put your nose to the bark: vanilla.
sugar pine|The longest cones of all: half a metre.
whitebark pine|Planted by a bird that forgets where it hid the seeds.
Swiss stone pine|Planted by a bird that forgets where it hid the seeds.
paper birch|Canoes were made of its bark.
balsam fir|Its resin glued lenses together for two centuries.
pinyon pine|Its nuts fed people through desert winters.
Fremont cottonwood|Where it stands there is water.
plains cottonwood|Where it stands there is water.
silver tree|Grows wild on one mountain, and hardly anywhere else.
African pencil-cedar|Yes, pencils.
Euphrates poplar|Lines rivers that run out into the sand and vanish.
creosote bush|One ring of it in the Mojave is eleven thousand years old.
teddy-bear cholla|Do not hug it.
barrel cactus|Leans south, toward the sun.
bracken|Grows on every continent but one.
mountain laurel|Its stamens are sprung, and throw pollen at bees.
king protea|A flower as wide as a dinner plate.
grass tree|Flowers after a fire.
rattan|A palm that climbs, two hundred metres long.
bromeliad|Frogs raise tadpoles in the water that it holds.
Arctic willow|A tree no higher than your ankle, and perhaps two hundred years old.
Siberian dwarf pine|Lies down before the snow comes.
redwood sorrel|Folds its leaves within minutes when the sun strikes.
banana yucca|One moth pollinates it, and does it on purpose.
coffee shrub|All the coffee in the world began near here.
brain coral|Grows a few millimetres a year. A big one is older than you.
staghorn coral|Spawns on one night a year, by the Moon.
table coral|Spreads itself wide for the light, like a tree.
giant kelp|Grows half a metre in a day.
anemone|Its stings do not harm the clownfish that lives in it.
scale tree|Grew as a bare pole for years, branched once, shed its spores and died.
giant horsetail|Its kin still grow in ditches, knee-high.
Archaeopteris|The first tree with real wood. It changed the air.`.split('\n').map((l) => { const [a, b] = l.split('|'); FACTS[a] = b; });
const two = (v) => +v.toPrecision(2), say = (v) => v >= 1e9 ? two(v / 1e9) + ' billion' : v >= 1e6 ? two(v / 1e6) + ' million' : v >= 1e3 ? two(v).toLocaleString('en') : v >= 10 ? String(two(v)) : v >= 1.5 ? String(round(v)) : v > .04 ? `1 to every ${round(1 / v)} km²` : '1 to hundreds of km²';
// a square kilometre of land: T the year's warmth, P its rain, c how much is under trees, F the flora
export const census = (C, h, c, F) => {
  const T = C.m - .006 * h, P = C.P, W = T + C.amp, w = smooth(100, 900, P), npp = min(3000 / (1 + exp(1.315 - .119 * T)), 3000 * (1 - exp(-.000664 * P))) * smooth(-14, -4, T), mountain = /Smoky|Appal|New England/.test(F ? F[0] : ''), k2 = 1e6;
  return [['Trees', c * mix(4.4e4, 7.2e4, w)], ['Ants', k2 * (520 * smooth(2, 27, T) ** 1.2 * mix(.3, 1, smooth(80, 1200, P)) + 9 * smooth(5, 13, W))], ['Springtails and mites', k2 * (9e4 * exp(-(((T - 4) / 13) ** 2)) * smooth(120, 700, P) + 6e3 * smooth(-16, 0, W))], ['Earthworms', k2 * (190 * exp(-(((T - 11) / 8) ** 2)) * smooth(350, 900, P) + 38 * smooth(16, 24, T) * smooth(900, 1800, P))], ['Spiders', k2 * (140 * smooth(-6, 14, T) * smooth(80, 700, P) + 2 * smooth(0, 8, W))], ['Beetles, flies and other insects', k2 * 1300 * smooth(1, 21, W) * smooth(60, 900, P)],
    ['Frogs, toads and salamanders', 2.2e5 * smooth(7, 25, T) * smooth(650, 1900, P) + 3e4 * smooth(1, 9, T) * smooth(420, 1000, P) + (mountain ? 1.4e6 * smooth(6, 9, T) : 0)], ['Lizards, snakes and turtles', 9e3 * smooth(8, 24, T) + 7e3 * smooth(18, 26, T) * w + 120 * smooth(2, 9, T)], ['Birds', (45 + 1750 * (npp / 3000) ** .85 * mix(.5, 1, c)) * smooth(-30, -8, T) * smooth(-2, 4, W)], ['Small mammals', 5200 * (npp / 1600) ** .7 * smooth(3, 9, W)], ['Bats', 190 * smooth(3, 24, T) * mix(.4, 1, w)], ['Large plant-eaters', (2 + 38 * (npp / 1500) * (1 - .8 * c)) * smooth(0, 5, W)], ['Hunters', (.03 + .34 * (npp / 1500) * (1 - .5 * c)) * smooth(0, 5, W)]].filter((r) => r[1] > .002);
};
// the panel. at: where the eye is; el and sign make the elements
export const lives = (S, el, sign, at) => {
  const P = (t) => S.append(el('p', {}, el('small', {}, t))), cap = (t) => t[0].toUpperCase() + t.slice(1), list = (L) => [...new Set(L)].join(', '); S.append(el('style', {}, '.lv{margin:.55em 0 0}.lv b{font-weight:600}.lv span{float:right;color:#f3dca6}.lv i{display:block;height:4px;border-radius:2px;margin:3px 0 1px;background:linear-gradient(90deg,#7fb069,#f3dca6 60%,#ff9d72)}.lv small{display:block}.tr{display:flex;height:14px;border-radius:5px;overflow:hidden;margin:.6em 0 .3em}'));
  if (World.i >= 0) return P('Nothing, as far as anyone knows. People have been looking since 1976.'); const [birds, beasts] = kin(), sm = smallKin(), rows = (L) => L.map(([n, v, who]) => S.append(el('div', { className: 'lv' }, el('b', {}, n), el('span', {}, v ? typeof v === 'number' ? say(v) : v : ''), ...typeof v === 'number' ? [el('i', { style: `width:${max(2, (Math.log10(v) + 2) / 13 * 100)}%` })] : [], ...who ? [el('small', {}, cap(who))] : [])));
  if (at.sea) { P(`The sea here: ${round(at.T)} °C over the year, ${at.deep} deep.`); const K = seaKin(at.T, at.age).filter((s) => at.d > s.d0 * .5 && at.d < s.d1 * 1.5); if (!K.length) P(at.age > 400 ? 'Nothing with eyes.' : 'Few animals that you could see.'); rows(K.map((s) => [cap(s.name), s.n > 1 ? `in groups of ${s.n}${s.n > 20 ? ' and far more' : ''}` : 'alone', CALLED[s.name]])); return; }
  if (!Here.flora) return P(at.age > 1e3 ? 'Slime, in the shallows. It made the air that you breathe.' : at.age > 600 ? 'Under the ice, single cells, and the first sponges.' : 'A green skin of moss-like plants, millipedes, and lichen. No animal here has a backbone.');
  const t = Here.C.m - .006 * at.h, T = Here.trees.map((q) => [q.name, q.w * smooth(-1.3, 1.4, min(t - q.a, q.b - t)) * (q.f === 1 ? .15 : 1), LIB[q.v ? q.v[0].leaf : 'fir'].slice(12, 15)]).filter((q) => q[1] > 0).sort((a, b) => b[1] - a[1]), s = T.reduce((a, q) => a + q[1], 0);
  if (s > .01) S.append(el('div', { className: 'tr' }, ...T.map((q, i) => el('div', { title: q[0], style: `flex:${q[1] / s};background:rgb(${q[2].map((v) => round(255 * min(1, v * (i % 2 ? 3.6 : 2.7)) ** .55))})` })))), P(cap(T.slice(0, 7).map((q) => `${q[0]} ${max(1, round(q[1] / s * 100))}%`).join(', ')) + (T.length > 7 ? ', and others.' : '.')); if (Here.under.length) P('Below them ' + list(Here.under.map((u) => u.o.name)) + '.');
  const is = (r, L) => list(L.filter((b) => r.test(b.key)).map((b) => b.name)), big = beasts.filter((b) => !b.make), mam = big.filter((b) => !b.walks), hunts = mam.filter((b) => b.w < .5), eats = mam.filter((b) => b.w >= .5 && b.H > .45), wee = mam.filter((b) => b.w >= .5 && b.H <= .45), who = { 'Small mammals': list(wee.map((b) => b.name)), 'Large plant-eaters': list(eats.map((b) => b.name)), Hunters: list(hunts.map((b) => b.name)), Birds: list([...birds, ...big.filter((b) => b.walks)].map((b) => b.name)), 'Frogs, toads and salamanders': is(/frog|toad|newt/, sm), 'Lizards, snakes and turtles': is(/liz|snake|tort|turt/, sm), Ants: '', 'Beetles, flies and other insects': at.wings };
  if (at.age > 9) { P('Nobody was here to count. These left their bones:'); rows(Object.entries(who).filter((q) => q[1]).map(([k, v]) => [k, 0, v])); return; }
  S.append(el('p', {}, el('small', {}, 'On one square kilometre, as counts of such places go. The bars grow by powers of ten.'))); rows(census(Here.C, at.h, at.c, Here.flora).map(([k, v]) => [k, v, who[k]]));
};
