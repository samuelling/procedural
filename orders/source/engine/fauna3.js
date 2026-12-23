// The animals of Yosemite Valley, as numbers (see quad, bird and fish in beast.js for what each stands for).
const { abs } = Math, c = (h) => [h >> 16, h >> 8 & 255, h & 255].map((x) => (x / 255) ** 2.2);
const rump = (p, q, b, u, n, H) => p[2] < -.4 * H && n[2] < -.62 && p[1] > .6 * H && abs(p[0]) < .13 * H ? c(0xcfc6b2) : b === 4 && p[2] < -.62 * H ? c(0x241c18) : q, spots = (p, q, b, u) => b < 2 && u > .25 && Math.sin(p[2] * 60 + 3 * Math.sin(p[1] * 41)) * Math.sin(p[1] * 70 + p[0] * 30) > .45 ? c(0x5a4632) : q, tip = (p, q, b, u, n, H) => b === 4 && p[2] < -1.25 * H ? c(0x2c241e) : q, snout = (p, q, b, u, n, H) => b === 3 && p[2] > 1.0 * H && p[1] < .85 * H ? c(0x9a7350) : q;
export const quads = [
  { name: 'mule deer', shy: 7, run: 8, p: [1.0, .96, 1.02, .205, .185, .46, .92, .095, .31, .074, .038, .27, .15, .032, .025, .028, 0, c(0x7f6a52), c(0xb4a28a), c(0x8a7156), rump] },
  { name: 'mule deer, a buck', shy: 9, run: 8, p: [1.12, 1.06, 1.0, .235, .205, .50, .92, .115, .34, .083, .042, .28, .15, .032, .028, .031, .62, c(0x7a6550), c(0xae9c86), c(0x866d54), rump] },
  { name: 'black bear', shy: 8, run: 7, graze: .6, p: [1.0, .86, .98, .28, .27, .22, .42, .20, .34, .14, .058, .13, .05, .03, .066, .068, 0, c(0x35271f), c(0x3b2c22), c(0x281d18), snout] },
  { name: 'coyote', shy: 14, run: 8, graze: .2, p: [.60, .55, 1.0, .115, .095, .19, .62, .088, .22, .070, .021, .14, .40, .050, .019, .022, 0, c(0x8b7a66), c(0xcabfae), c(0x9a7e5e), tip] },
  { name: 'bobcat', shy: 13, run: 8, graze: .15, up: 1, p: [.55, .50, 1.1, .105, .10, .12, .70, .082, .15, .068, .030, .11, .13, .028, .024, .030, 0, c(0x97795a), c(0xd8cbb8), c(0x8f7355), spots] },
  { name: 'western gray squirrel', shy: 4, run: 4, graze: .55, p: [.20, .125, 1.15, .040, .046, .045, .80, .032, .062, .026, .011, .030, .27, .046, .0095, .013, 0, c(0x82827f), c(0xe6e4de), c(0x8a8986)] },
  { name: 'yellow-bellied marmot', shy: 5, run: 3, graze: .7, p: [.34, .20, 1.0, .078, .088, .06, .55, .062, .10, .045, .020, .025, .15, .026, .020, .022, 0, c(0x7d5f42), c(0xb98a4e), c(0x7a5a3c)] },
];
export const birds = [
  { name: 'common raven', beat: 9, soar: .8, p: [.32, .058, .50, .17, .03, .06, .14, c(0x1c1c22), c(0x202026), c(0x121216)] },
  { name: 'Steller’s jay', beat: 13, fly: 8, p: [.17, .042, .20, .095, .012, .026, .12, c(0x274f9a), c(0x2f5fae), c(0x1c2030)] },
  { name: 'peregrine falcon', beat: 14, soar: .2, p: [.26, .055, .47, .12, .01, .018, .13, c(0x4a5560), c(0xcfc6b8), c(0x2a3036)] },
  { name: 'acorn woodpecker', beat: 13, fly: 9, p: [.13, .034, .16, .08, .012, .026, .06, c(0x17181c), c(0xd9d6cc), c(0x101014)] },
  { name: 'mountain chickadee', beat: 22, fly: 7, p: [.07, .021, .085, .045, .004, .007, .045, c(0x6d7074), c(0xc9c6c0), c(0x3c3f44)] },
  { name: 'great horned owl', beat: 6, fly: 9, p: [.32, .095, .55, .22, .0, .015, .12, c(0x6a563f), c(0x9c8a70), c(0x4a3c2e)] },
];
export const fishes = [{ name: 'rainbow trout', p: [.36, .045, .025, c(0x5a6440), c(0xd0b8a4)] }];
// who keeps company: how common, where (m meadow, w wood, h high country, r rock), kinds, fewest, most
export const parties = [[3, 'm', [1, 0, 0, 0, 0], 2, 5], [1, 'm', [3], 1, 1], [1.2, 'm', [5], 1, 3], [1.4, 'w', [0, 0, 0], 1, 3], [1.1, 'w', [2], 1, 1], [3, 'w', [5], 1, 3], [.4, 'w', [4], 1, 1], [.5, 'w', [3], 1, 1], [2, 'h', [6], 1, 3], [.6, 'h', [0, 0], 1, 2], [.4, 'r', [4], 1, 1]];
// flights: bird, how many, 0 wheeling or 1 from tree to tree, height, breadth, 1 by day or -1 by night
export const flocks = [[0, 5, 0, 60, 45, 1], [2, 1, 0, 140, 90, 1], [1, 6, 1, 0, 0, 1], [3, 3, 1, 0, 0, 1], [4, 8, 1, 0, 0, 1], [5, 1, 1, 0, 0, -1]];
