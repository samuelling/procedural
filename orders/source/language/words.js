// What the page says about the six words: with it, without it, how many of the 200 bytes say it; then the same word on each
// of the six rungs, in plain words and in the rung's own code.
export const SAY = {
  many: { b: '24 of the 200 bytes', with: 'The line runs itself 89 times, once for each tree, the farthest first.', without: 'One tree is left. The line drew it, and was never told to draw another.' },
  somewhere: { b: '6 of the 200 bytes', with: 'Each tree’s place is what is left over after dividing by nine. It looks like chance, and it is the same every time.', without: 'All 89 stand on one spot, one inside the other.' },
  smaller: { b: '16 of the 200 bytes', with: 'Nine divided by the tree’s number: that is its size, and all there is of perspective.', without: 'No near and no far. The wood goes flat, like a row of rubber stamps.' },
  paler: { b: '17 of the 200 bytes', with: 'The same number again, now for how solid the ink is. That is all the mist there is.', without: 'No air. The trees run together into one black shape.' },
  again: { b: '39 of the 200 bytes', with: 'One ring of drooping boughs, drawn eight times, each a step lower. That is a fir.', without: 'One ring of boughs is left of every tree, hanging where its top was.' },
  clock: { b: '46 of the 200 bytes', with: 'No movement is stored. Sixty times a second the page looks at the time and works the whole wood out afresh.', without: 'A photograph. With no time to look at, every picture comes out the same.' },
};
export const SAME = {
  many: [
    ['A list that is never written down: the line calls itself 89 times.', 'f=i=>--i>9?`<path …>`+f(i):0'],
    ['No list at all. The ground is cut into squares, one tree to a square, so the wood has no end.', 'vec2 i=floor(p.xz/g)'],
    ['Squares of 5 metres, each with its own chance of a tree. Only those near you are ever worked out.', 'lay(5.2, 41.6, 430, (x, z, r, put) => {'],
    ['23,700 trees on the valley floor are real ones, seen from above. The squares fill in the slopes.', 'TREE = stand(bit, NW, NH, HI, CV, …)'],
    ['The same squares over the whole Earth, filled as thickly as a satellite saw. Walk everywhere and you would pass 1.9 trillion trees.', 'if (r(3) > c * 1.15 - .04 || …) return'],
    ['631,000 houses are there one by one, as the map has them. Past the edge of the map the squares take over again.', 'for (let i = 0; i < n; i++) { … H.push(o); }'],
  ],
  somewhere: [
    ['The remainder of a division. It jumps about from tree to tree, but never changes its mind.', 'new Date/3e3*k%9'],
    ['Shake the square’s number hard and keep what is behind the decimal point. The same square gives the same answer, so a tree is still there when you come back.', 'fract(sin(dot(p,vec2(13,78)))*4e4)'],
    ['The same dice, but loaded: spruce up the slopes, birch by the water, oak and beech in stands of their own.', 's < 14 && k < .5 ? 2 : o > .5 ? (…'],
    ['Measured. Each of these trees stands where it stands, and is as tall as it is.', 'plantTree(x, z, v * 2.5 + 5 + 2 * r(6), r, put)'],
    ['Loaded by the climate. A giant sequoia needs a year between 5 and 10 °C, so there it may stand.', 'sequoia,giant sequoia,1.6,5,10'],
    ['Known by heart. Each point of a shore or a street is told as a step from the one before, because near things are cheap to tell.', 'x += dx; z += dz; … P.push(x * q, z * q)'],
  ],
  smaller: [
    ['One division, by how far off the tree is.', 'k=9/i'],
    ['Every dot of the picture sends out a ray. Rays spread, so what is far off comes out small by itself.', 'D=normalize(D*1.5+C*u.x+cross(D,C)*u.y/7.)'],
    ['Small things may also be plain: far trees are flat pictures of themselves, painted when the page opens.', 'forest = (shadow) => …'],
    ['Three ways to draw a tree: branch by branch up to 85 metres, then a flat picture, and past 1.3 kilometres only a rough green roof.', 'smoothstep($ftr*.8,$ftr,R)'],
    ['All the way out: a tree, a wood, a green coast, a blue dot, nothing. And all the way in, to its cells.', 'add(D.mi.T, F, -(10 ** max(D.mi.Z, -2.2)))'],
    ['The map itself coarsens with distance: a height every 8 metres in the middle, then every 16, 32 and 64.', 'C = c * 2 ** k'],
  ],
  paler: [
    ['See-through ink: a tree ten times as far off is a tenth as dark.', 'opacity=${k=9/i}'],
    ['Each metre of mist takes the same share of what is left.', 'exp(-t*.04)'],
    ['The mist is crossed step by step, asking each time whether the sun gets there. Where it does, there is a sunbeam.', 'float o=shd(p,0.);s+=T*(1.-exp(-m*d))*(S*o+…)'],
    ['Air scatters blue more than red. So far walls turn blue at noon and glow red at sunset.', 'exp(-vec3(.6,1.35,3.0)*1.3e-5*D)'],
    ['One law for all of it: blue noon, red dusk, haze, and the thin blue line seen from space. Give it the dust of Mars and the sunset turns blue.', 'U.$br = … [.046, .108, .265]'],
    ['By night too. The lamps of a far city are points of light, fainter the farther off, until they run into one glow.', 'mix(1.,30.,smoothstep(3e3,1.2e5,$cam.y))*spk(p.xz,fw)'],
  ],
  again: [
    ['One ring of boughs, eight times.', '.repeat(8)'],
    ['One bough. Space is folded round the trunk like a paper star, and it comes out as eight.', 'a=mod(atan(q.y,q.x)+a*2.4,.8)-.4'],
    ['A branch grows branches, which grow twigs, which hold leaves: one rule that calls itself.', 'branch(q, t, …, k + 1, h3, s)'],
    ['The same rule with other numbers: pine, cedar, oak, dogwood.', "n: 'California black oak', g: [17, .38, -4, 2, …"],
    ['The same rule for 268 kinds of tree. Hills too: a bump, then half as wide and half as high, eleven times over.', 'l=9000./exp2(fi) … A*=.5;'],
    ['Where no map reaches, one grid makes the streets of every town. It is bent, and bent again, until it winds.', 'for(int i=0;i<6;i++)q=g-uwv(q);'],
  ],
  clock: [
    ['The date, in thousandths of a second.', 'new Date/3e3'],
    ['The time says how far up the stream you are.', 'T=r.z*.8+3.;'],
    ['The hour, the season and the rain are three numbers. Leaves, light and animals follow from them.', 'D = { hour: 7.5, year: .42, wet: 0, rain: 0, …'],
    ['The real sun of the real day. In late February its last light sets Horsetail Fall on fire.', 'heaven(year, hour, 37.7378, -119.5915)'],
    ['Any hour of any day, and thirteen ages. Set it to 310 million years ago, and land, air and forest all follow.', 'ageFlora(A, la, lo, C, now)'],
    ['The sea has a clock hand of its own. Turn it back to the ice age and walk from Siberia to Alaska, or drain it and see what it hid.', 'tide = (h) => { Sea.h = h; flood(); …'],
  ],
};
