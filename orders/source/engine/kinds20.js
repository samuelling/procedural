// What grows in the 20 kB valley, as numbers.
// one row per card: twigs up the stem, their angle, length, taper | leaves along one side of a twig, their angle, length,
// half width | leaf shape a, b, lobes, card width over length | r, g, b, kind (0 leaves, 1 needles, 2 a flower)
export const CARDS = [
  [10, .74, .44, .72, 30, .75, .038, .0034, .2, .3, 0, .80, .040, .080, .036, 1],      // 0 spruce
  [6, .75, .43, .5, 5, .85, .068, .026, .55, .9, 0, .92, .115, .20, .040, 0],        // 2 birch
  [5, .80, .42, .45, 4, .80, .115, .038, .9, .55, 3.5, .95, .080, .145, .032, 0],      // 3 oak
  [6, .85, .40, .5, 5, .80, .092, .030, .6, .75, 0, .95, .085, .165, .036, 0],       // 4 beech
  [15, 1.12, .25, .90, 11, 1.0, .027, .0068, .25, .5, 0, .50, .085, .17, .030, 1],  // 5 fern
  [8, .70, .30, .45, 4, .85, .085, .026, .7, .7, 0, .76, .070, .135, .036, 0],         // 6 bilberry and shrubs
  [1, 0, .02, 0, 1, 0, .93, .30, .6, .8, 0, .9, .28, .17, .07, 0],                    // 7 one fallen leaf
  [9, 0, .02, 0, 1, 0, .42, .11, 1.4, .35, 0, 1, .75, .72, .68, 2],                   // 8 a flower
];
export const GROUNDS = [[9, 2, .05], [30, 17, .05], [9, 8, .07], [34, 7, .04]];           // the forest floors: how fine, how much finer each layer, relief
