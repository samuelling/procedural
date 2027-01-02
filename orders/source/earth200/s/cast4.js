// Who walks in which streets: people of the Rocketbox library (Microsoft, MIT licence), by the part of the world, how many of a hundred. First letter: f woman, m man; c: child. w: what they wear is for warm days, k: for cool ones
export const WHO = {
  f01: 'f', f02: 'f', f03: 'fw', f05: 'fk', f06: 'f', f07: 'fk', f09: 'f', f10: 'f', f11: 'fk', f13: 'fw', f14: 'fk', f15: 'f', f17: 'fw', fp2: 'fw', bf1: 'f', bf2: 'f', bf3: 'f', fc1: 'fc', fc2: 'fc',
  m01: 'mw', m02: 'm', m03: 'mk', m04: 'mk', m05: 'mk', m07: 'mk', m08: 'mw', m09: 'mw', m10: 'mk', m12: 'mk', m14: 'm', m15: 'm', m17: 'mk', m18: 'mk', m21: 'm', bm2: 'm', bm5: 'm', bm7: 'm', mc1: 'mc', mc2: 'mcw', cm8: 'm' };
const P = (s) => s.split(' ').map((q) => [q.slice(0, 3), +q.slice(4)]);
export const CAST = {
  west: P('f01:8 f02:7 f05:6 f07:6 f09:6 f13:4 f14:7 f15:6 f17:5 bf2:5 bf1:5 f11:3 fp2:3 f03:2 bf3:3 f06:1 m01:5 m02:7 m03:5 m05:4 m07:5 m08:7 m14:5 bm7:3 m04:3 m12:4 m17:3 m18:2 bm5:3 bm2:3 m09:2 m10:2 cm8:1 fc1:1 mc1:1 mc2:1'),
  east: P('f03:13 f05:13 bf3:14 f11:9 f02:3 m09:14 m10:13 bm2:20 m02:2 m03:1 bm7:2 mc1:1 f09:1 m08:1'),
  south: P('m15:14 m17:12 bm5:15 m07:8 m21:1 fc2:1 f06:10 f11:8 bf1:9 f10:3 fp2:3 f05:4 m10:5 mc2:1 m08:3 m14:4'),
  arab: P('m21:16 m15:8 m17:9 bm5:9 m07:10 m05:4 m08:5 f06:14 f10:11 f05:4 f15:3 f02:3 fc2:1 bf1:2 m14:5 bm7:2'),
  turk: P('m17:10 m07:12 bm5:7 m02:9 m08:9 m05:7 m14:6 m03:4 m12:1 bm7:3 f06:9 f10:3 f05:10 f15:7 f02:8 f07:8 f11:7 f09:5 f13:3 f14:4 mc1:1 fc2:1 m21:1'),
  africa: P('m04:13 m12:16 m18:9 bm5:12 mc2:1 bf1:18 fp2:13 f11:5 f06:5 m15:3 m17:4 m08:2 f02:2'),
  latin: P('m17:12 bm5:10 m07:9 m10:6 m02:8 m08:6 m12:6 m04:5 m01:4 fp2:12 f11:10 bf1:8 f05:8 f03:4 f07:5 f02:4 mc1:1 mc2:1') };
// which of these, by where that is (degrees)
export const castOf = (la, lo) => lo > 25.5 && lo < 62 && la >= 35.8 && la < 42 || lo > 8 && lo < 12 && la > 32 && la < 37.5 || lo > 33 && lo < 36.5 && la > 31 && la < 35.8 ? 'turk' : lo > 99 && la > 20 || lo > 102 && la > 0 && la <= 20 || lo > 100 && lo < 110 && la > 0 ? 'east' : lo > 92 && la > -11 && la <= 20 ? 'south' : lo > 60 && lo <= 99 && la < 36 ? 'south' : lo > -18 && lo <= 62 && la > 14 && la < 37.2 && !(lo > 10 && lo < 30 && la > 34.5) ? 'arab' : lo > -20 && lo < 52 && la <= 14 ? 'africa' : lo < -34 && lo > -118 && la < 30 && !(lo > -98 && la > 25) ? 'latin' : 'west';
// dyes for coats and trousers, as one sees them in streets (linear light)
export const DYES = [[.022, .032, .075], [.040, .041, .046], [.012, .012, .014], [.66, .65, .62], [.33, .335, .34], [.34, .22, .115], [.115, .016, .026], [.085, .085, .042], [.022, .058, .036], [.22, .34, .52], [.065, .115, .21], [.27, .085, .032], [.46, .29, .055], [.46, .24, .24], [.47, .39, .29], [.32, .030, .030],
  [.013, .013, .015], [.040, .041, .046], [.020, .028, .060], [.060, .105, .19], [.19, .27, .38], [.30, .235, .145], [.055, .035, .022], [.16, .165, .17], [.075, .075, .045]];
// the colour of each one's skin, in hundredths of what light falls on it. All their faces are laid out alike in their pictures, so that one may wear another's: NOF have a kerchief or a fringe over theirs and keep their own
export const SKIN = Object.fromEntries('bf1:51,24,10 bf2:59,30,19 bf3:46,22,13 bm2:68,38,22 bm5:43,20,10 bm7:65,29,16 cm8:49,23,11 f01:59,31,19 f02:62,32,20 f03:48,23,15 f05:58,28,17 f06:52,27,14 f07:59,30,18 f09:51,23,13 f10:69,36,18 f11:58,29,15 f13:58,27,16 f14:55,26,14 f15:59,28,17 f17:63,31,19 fc1:60,29,17 fc2:62,30,14 fp2:60,27,12 m01:53,29,20 m02:59,32,20 m03:54,24,15 m04:32,15,7 m05:62,29,19 m07:57,27,14 m08:60,29,17 m09:57,31,18 m10:67,33,14 m12:17,7,3 m14:65,28,17 m15:44,20,9 m17:40,17,7 m18:14,5,2 m21:51,27,12 mc1:64,29,18 mc2:16,6,4'.split(' ').map((q) => [q.slice(0, 3), q.slice(4).split(',').map((v) => v / 100)])), NOF = 'f06 f10 fc2 m21 f13 f05 m01 m18';
