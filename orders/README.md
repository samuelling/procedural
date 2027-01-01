# Orders of Magnitude: World Edition

One world, seven sizes.

The same subject at seven sizes. Each rung must fit its allowance whole: program, numbers and unpacker. The first five are
one HTML page each; the sixth is a page and the one file that it fetches, counted together. Up to there, no stored images, 3D models
or sound files: everything seen and heard is made on arrival. The seventh stores what rules cannot know: pictures of the land and of surfaces, and the
people and three of the cars in its streets, as models. Still no sound.

| Rung | Allowance | What it is |
|---|---|---|
| [`0.2kb/`](0.2kb/) | 200 bytes | One line: a walk through firs in the mist, drawn as SVG |
| [`2kb/`](2kb/) | 2,000 bytes | One fragment shader: up a forest stream at sunrise, every pixel marching its own ray |
| [`20kb/`](20kb/) | 20,000 bytes | A wood to walk in: grown trees, grass, a stream, animals, hours, seasons, weather, sound |
| [`200kb/`](200kb/) | 200,000 bytes | Yosemite Valley from measured heights (every 4 m) and real trees, its falls, animals, stars and ice ages |
| [`2mb/`](2mb/) | 2,000,000 bytes | The Earth from its measured maps, walked, flown over or zoomed through, from quarks to the cosmic web |
| [`20mb/`](20mb/) | 20,000,000 bytes | The same Earth, measured far more finely: all land every 1.85 km, and 135 places far more finely, the best of them every 8 m, with their own woods, rivers and streets and 631,000 real houses |
| [`200mb/`](200mb/) | 200,000,000 bytes | The seventh day: the same Earth at 149 places in the colours it has from above, relief as fine as every 2 m, 699,000 real houses, 139,000 real shops, scanned leaves, bark and stone, and people and cars as many as have been counted. The only rung that stores pictures |

`index.html` reports the real byte count of every rung against its allowance, and where the bytes go.

Each rung is the file `page.html` in its folder (for 20 MB with `world.bin` beside it, for 200 MB also the pictures in `x/` and `m/`), and that is what is counted. The folder's `index.html` is a frame round
it that lays the way back over its corner and, on an iPhone, lets Safari's bar fold away over the world (`bar.js`, below); `page.html` can be opened by itself
just as well.

Safari makes its bar small only when a page is scrolled, and a world that fills the screen has nothing to scroll. So on an iPhone the frame's page is a little
taller than the screen, behind the world, and while the bar is there a thumb that goes up (you begin to walk, or look up) is let through to Safari as well as
to the world. After that nothing is. `page.html` is not touched for it.

[`language/`](language/), *How to write a world*, takes the design apart: the sentence that all six worlds say, what a
world is at each size (a number, a question, a family, a place, causes, a memory), and how a planet goes onto a floppy disk. It has
no byte limit. Its demos run the worlds' own code: the 200-byte line's numbers, the 2 kB distance function, `plant.js`,
`codec.js`, the invented relief of `land4.js`, and the tables of `flora4.js` and `fauna4.js`.

Part I, the first ladder, was built by Claude Opus 5.5 and stands complete in [`opus-5.5/`](opus-5.5/), with its own
README, sources and data notes; [`story/`](story/) tells how it was squeezed and stuffed. In December 2026 Opus 5.6 built
all five rungs again from nothing and added a sixth. What is described here is the World Edition. Some things that the first Earth did,
the new ones do not: herds that breed, hunt and die by the year, fires, beaver ponds, caves.

## How the pages fit

- **0.2 kB** is plain text.
- **2 kB** is a gzip stream that is also an HTML page: the header's free fields hold a `<body hidden onload=…>` tag that
  fetches the page again and unzips it. `tools/names.py` picks the one-letter names, and of several wordings that
  mean the same the one, that squeeze best.
- **20 kB and 200 kB** carry their own decompressor. The page is again a gzip stream, whose first few hundred bytes are
  a small decoder; the rest is the script, coded by predicting every bit from two dozen contexts of the bytes before it
  (`tools/cmpack.mjs`, tuned by `tools/cm4.c`). On these scripts it comes out about a sixth smaller than zopfli.
  The browser's long names for graphics calls are swapped for short codes that the page works out from the names itself
  when it opens (`--hash` in `tools/build.mjs`).
- The **measured maps** of the 200 kB rung follow the script: heights and tree cover through a CDF 9/7 wavelet and an
  adaptive binary coder (`engine/codec.js`, one function that both writes and reads), streams as steps, and every
  single tree of the valley floor as a yes or no in its 4 m cell with its height.

- **2 MB** is not a gzip stream, because nothing in it would shrink further. It is a page of 2,167 bytes that ends in an
  open comment; behind that stand the coded program (477 kB of script in 157 kB) and the maps, byte for byte. The page
  fetches itself, unpacks the program in a worker while it shows how far it is, and hands it the maps.

- **20 MB** is `page.html` (2,526 bytes, of which most is what it says while it starts) and `world.bin` (19,996,739 bytes): a list
  of 1,209 pieces, then the pieces in the order in which they are wanted. The program comes first (677 kB of script, deflated to
  290 kB), then the least that a start needs. The world opens when the first 2.1 MB are here; the rest comes in behind it,
  and whoever goes somewhere far away before it has arrived gets that place by itself, by asking for just those bytes. The
  maps are read by the coder that wrote them: one C source (`earth20/codec/codec.c`), compiled for the packing and to
  WebAssembly for the page, so that both come to the very same numbers.

  Up to three helpers unpack beside the picture (`desk.js`). Now and then a browser lets one of them fall silent in the middle of its
  work, without an error. So their time is taken: one that needs far longer than the whole Earth took is let go, and another takes its
  place, is told what it had learnt and what still waits. If that one falls silent too, the journey ends all the same, with the coarse maps.

  Phones and tablets have less memory, and their browsers put out a page that takes too much. So where one touches the
  screen it unpacks with one helper instead of three, which gives back what it took after every piece of work; keeps one
  place instead of four; and draws its own pictures of leaves, trees, ground, clouds and shadows smaller. Standing in
  Watertown it then holds about 225 MB in its scripts and 450 MB on the graphics card (`earth20/test/scripts.py` and `mem.py`
  weigh it). A journey is noted while it lasts: if the browser puts the page out all the same, it begins again there,
  with smaller pictures still, and if that happens twice it stays in the forest and says so.

Because a page has to fetch itself or its data, the rungs from 2 kB up need a web address; they do not run from `file://`.

## The engine (from 20 kB up)

WebGL2, in `source/engine/`. Surfaces go into two sheets, then one pass lights them: sun with shadows from three
distances, sky light, light through leaves, mist marched through the shadows so that beams appear, contact shadows; then
water with refraction and reflections traced over the screen; then a blend with the frames before, bloom and a film
curve. Trees are grown branch by branch as meshes near by, and as turned pictures of themselves far off, taken by the
page when it opens. Leaves, bark, moss and gravel are drawn by the graphics card on arrival. Animals are tapering
capsules melted into one skin and moved by bones. One tag, `$name`, is the same name in script and shader.

You move as in Betamax. With a mouse: click, and it looks round; W A S D walk, Shift runs, Space jumps, C ducks (200 kB),
Esc lets go. On glass: a stick comes up under the left thumb and follows it, pushed past its rim it runs; the right
thumb looks, finely when slow and quickly in a flick. `engine/hands.js` holds this for the valley, `main20.js` its own
short version. `tools/hands.py` tries it with a real mouse and keyboard.

Sound is on when you come in, from 2 kB up. No browser lets a page be heard before it has been touched: Chrome counts the click on the way
in, Safari wants one in the world itself, so there the first tap, click or key begins it. The Sound button turns it off (at 2 kB a tap on
the picture does), and from 20 kB up that word is kept in the name of the tab, for the other rungs too, until the tab is closed. Nobody
hears a page that is not being looked at.

`tools/poke.py` uses a packed page as a visitor would (rests the mouse on things, clicks, walks, presses every button) and
says so if the picture stops. The packing shortens numbers and renames properties, so what works unpacked is not enough:
a step of 1.035 once became 1, and looking at anything stopped the page for good.

## The Earth (2 MB)

`source/earth/`, with the modules it shares with the smaller rungs as they stood when it was packed.

- **One height function for every scale** (`land4.js`): a map of the whole Earth, tiles of 30 degrees over the land, and
  48 finely measured places, each a wavelet stream unpacked when you come near. What the maps are too coarse to hold is
  invented in proportion to how rough the land is there: noise in crests, ravines that run down the slope and branch,
  beds of rock where it is dry, dunes in the 33 seas of sand. The same text is compiled for the script and the shader.
- **Nested maps round the eye** (`ground4.js`): eight sheets of 512 x 512 heights, each four times wider than the last,
  redrawn on the graphics card as you move; the script reads three of them back and walks and plants on exactly what is
  drawn. Above 120 km a ray per pixel finds the round Earth instead (`globe4.js`), with the same heights and colours.
- **Rivers** (`streams4.js`): rain is let run down those sheets, along the known courses of the 97 greatest rivers, and
  the streams that gather are drawn as ribbons.
- **Falls** (`water4.js`; for the valley `water3.js`): where a stream meets ground that drops more than 12 metres and is steeper than it is wide,
  it falls. The water runs over that very ground as it is drawn, from the lip to the foot, and leaves it only as far as its own throw
  carries it; its strands run by the time each drop has been falling. So no fall can hang in the air, however coarse the ground is.
- **Who grows and lives where** (`flora4.js`, `fauna4.js`, `small4.js`, `sea4.js`): 53 floras chosen by nearness and climate, each kind
  kept to the warmth it bears; 13 ages with their own (`ages4.js`).
- **In** (`micro4.js`): from a hand's width down each material has its own ladder of scenes, one for about every power of
  ten, some fifty in all, down to quarks. Each is a solid shape met by rays; as one is left the next is already there.
  The thing one goes up to turns into its close-up first, by the distances kept with the picture; what lies behind it goes last.
- **Out** (`cosmos4.js`, `worlds4.js`): beyond the Moon distances are kept as powers of ten, from the planets to the oldest
  light. The far web of galaxies is a slice through a foam of voids, half a million points drawn into its threads and
  walls. Whoever comes back in lands where they left.
- **Layers** (the panel in `hud4.js`, the switches in `main4.js`): shows any place taken apart, from the bare measured
  heights through the invented relief, what covers it, trees, undergrowth and houses, and animals, to air and light.

## The seventh day (200 MB)

The engine of the 20 MB rung with pictures laid over it (`source/earth200/s/scan4.js`):

- A place brings up to four files: its colours, the closer air photos, and two sheets of relief (`fine4.js` says which exist). The colours lie with the street
  sheets in one array, because a shader may read only 16 textures. The ground is painted by the rules first; from 5 to 150 metres on, the picture's colour takes over, and
  what is finer than its points stays as the rules drew it. Snow, roads, water and trees stay with the rules.
- Relief is stored as what it adds to the coarser heights, one grey a point, sign(v) v².
- Scanned surfaces replace the painted ones when they have come; the page starts without waiting for them. Leaf cards are put together from single
  scanned leaves by the same rule that used to paint them.
- A missing picture is no error: the rules paint there, as in the 20 MB rung.

Build: `sat/sat.py`, `sat/inner.py`, `sat/relief.py`, `mats.py`, `leaves.py`, `sat/fine4.py`, then as for 20 MB, and `tools/bytes200.mjs`.

## The Earth, house by house (20 MB)

`source/earth20/`, which stands by itself: `s/` is the program, `e/`, `pl/` and `codec/` make the data, `tools/` packs both. It began as
a copy of the 2 MB Earth, and everything that Earth does, this one does too. What the new room went into:

- **The whole Earth** (7.3 MB): land heights every 1.85 km and the sea floor every 7.4 km (twice as fine on the shelves), what covers the
  land every 1.85 km, in pieces that are unpacked as you come near.
- **135 places** (11.7 MB), each four nested squares of 512 by 512 cells, the inner one 4 km wide with a height every 8 m, each next
  one twice as wide and as coarse, as sight is spread over the brain. (80 places come from national surveys that fine; the rest are
  drawn from the worldwide map with a point every 30 m.) With them come the height and thickness of the
  woods, what else covers the ground, rivers and lakes in their real beds, streets, paths and railways, houses, names (`unpack.js`
  reads all of it in a worker and builds the houses' meshes).
- **Houses** (4.4 MB, 7 bytes each): an outline, a height, a roof and, where the map has them, colours. Walls, windows, doors, porches,
  chimneys and shop fronts are made by rule after the manner of the country. The Eiffel Tower, eight bridges and the shells
  of Sydney's opera are built from a few dozen numbers.
- **Where no map reaches** (`towns4.js`, `ways4.js`): 66,534 towns stand where they stand, as large as their people make them, on one grid
  of streets that is bent until it winds, each with an outline of its own. Nineteen manners of building, one for every country and a
  few for a stretch of coast, say how high the houses are, how close, and what their walls and roofs are made of. In every cell of 2 km
  where there are fields a place is drawn where roads meet, and at most of them a hamlet; the fields follow the season. Beyond a kilometre and a half a row of five houses takes the place of the five, and trees behind it the place of theirs.
- **The relief between the points** (`land4.js`) is invented as in the 2 MB rung, but how strongly ridges and ravines
  cut the land, in every third of a degree, was measured on 28,948 terrain tiles (`fine/fine.py`). The page carries the result as a map of
  its own (48 kB).
- **The start** (`e/guide.py`, `main4.js`): the edge of the woods below the north face of the Eiger, on a July afternoon. Its measured squares lie
  on the wall itself and are kept nearly exactly (`OWN` in `e/pack_pl.py`: 1.5 m of error where others have 3). In the first forty seconds the hour
  runs from five to a quarter to seven, unless one does something else.
- **Squares that agree** (`agree` in `e/pack_pl.py`): the middle of every wider square is now made of the finer one's own broad shape. Sampled apart, the two
  had differed by some 8 m on steep walls, and nothing in the file could mend that. The room this saved went to the Eiger and to 12,000 more towns.
- **Walls from afar** (`ground4.js`): beyond 400 m the ground is shaded straight from the measured squares, as fine as a pixel there can show. Steep rock gets beds that
  end in ledges, blocks, and couloirs between ribs, at four sizes; granite hardly any. Snow lies on the ledges and in the hollows, longer on the side
  that has the sun behind it, and buries the ledges where it is deep.
- **Nothing finer than a pixel** (`ground4.js`, `ways4.js`): noise finer than a pixel is not looked up any more, its mean stands in for it, and far ground skips
  what shows only from near. The start now takes a quarter less time to draw (48 instead of 63 ms at 2,640 x 1,683 on an Apple M6).
- **Below the sea's level** (`still` in `land4.js`): land is sea only where a sea can reach it, spread cell by cell from the middle of each
  ocean. So Death Valley, the polders of Amsterdam and the Danakil are dry, with salt on the lowest ground, and the Caspian, the Dead Sea
  and a few others keep levels of their own.
- **Water beside walls** (`unpack.js`): banks are raised a little over the lakes and rivers of the maps, but not where the ground lies more than 8 m
  lower, for there the water ends at a brink. (Without that the rule had filled gorges beside the water in 106 of the places.) Where a
  survey has rounded the cliff of a famous fall off into a ramp, the wall is set up again half way.
- **The sea's level** can be turned (**Layers**): down to the ice age, up by all the ice there is, or away altogether.
- `tools/bytes20.mjs` counts what the bytes say, and the same bytes again place by place.
- **Detail** (`gl.js`, `hud4.js`, `main4.js`): *Full* is the default everywhere, with the largest shadows, leaves and far trees. It draws up to two points per
  point of the screen, but no more than keeps some thirty frames a second, and never less than one. What still cannot keep up for a few seconds asks its owner,
  once, whether to go lighter; nothing gets lighter unasked. *Automatic* gives way by itself to stay smooth: on a computer it tries for sixty frames a second,
  goes down to forty before it takes points away, and tries again later what was once too much. *Light* spares the battery. On a touch screen one
  measured place is kept in memory instead of four, and outside Full the pictures painted on arrival are about half as wide.
- **A controller** (`pad` in `hud4.js`; a PS5's, or any the browser lays out like it): the left stick walks, pressed in it runs; the right stick looks, squared
  and with Betamax's dead zone. R2 goes in and L2 out through the sizes. Cross jumps, Circle ducks, in the air they go up and down; Triangle flies and lands,
  Square clears the view, R3 levels it, L1 and R1 go from place to place, left and right on the cross turn the Sun, up and down the year. Options opens the places, Create the map; there
  the left stick moves a ring, the cross goes from button to button, Cross takes, Circle closes, L1 and R1 turn to the next panel.
- **While the rest comes in** (`boot20.js`): the world begins after 2 MB. If the line breaks later on, the download goes on from where it broke.
- **When a phone runs out of memory** the browser throws the page out without a word. The page leaves a mark while it is looked at; finding it on the next start,
  it comes back where one was going, on Automatic from then on, then with the smallest pictures, and after two failures in a row at the start.
- **Audits** (`source/earth20/audit/`): `draw.py` draws scenes at random, by kind (streets, coasts, rivers, mountains, deserts, sea floor,
  night, other ages, other worlds). An inspector who had not seen the building walked, turned and flew in each, and reported what looked
  wrong; what was then changed were the rules, never the single place. Two rounds, 37 and 47 scenes, and the worst of the first again.

## The page on the language

`source/language/`: `page.html` is the text, `main.js` pulls in one module for each demo, `gl.js` stands in for the engine's
drawing layer so that the engine's own modules can be bundled as they are, `worker.js` packs and unpacks maps with the real
codec beside the page. `data.mjs` cuts the page's two data files out of the Earth's, `scales.mjs` counts how many of the
2 MB speak of things of each size (the measured maps level by level of their wavelets, the program's parts by hand), and
`pics.js` draws the diagrams. The view in layers was photographed with the Earth's own **Layers**; the valley without
its measurements in a test build of the 200 kB page: `madeup.js` keeps the course of the river and makes the walls and the
woods round it by rule.

## Build

```bash
cd source
npm install                                    # esbuild, terser
pip install zopfli playwright
python3 tools/names.py 2kb/g10.glsl 2kb/main8.js out.html 420     # 2 kB: shrinks, tries names and wordings for seven minutes, packs
bash tools/pack2.sh                            # 20 kB
bash tools/pack3.sh                            # 200 kB: with data/d200.bin
node tools/enc200.mjs 7.2 .75 1449 700          # packs the measured maps (see DATA.md for where they come from)
node tools/bytes.mjs && python3 site/make.py   # counts the bytes, writes the index

# 2 MB, in the folder with earth/ as s/
QB=.15 Q1=203 QP=1.7430 node tools/enc2000.mjs             # packs the maps (from the arrays that earth-data/*.py make) into data/d2000.bin
node tools/build.mjs s/main4.js 4 d.html 0 --hash          # the program
node tools/pack4.mjs d.html.js 2mb.html data/d2000.bin 0.00040 0.042 1.02 2.63 4718 8116 \
  78 38 386 0 10 4 26 14 3 1 98 178 418 22 84 392 12 6 28 326 7 58 48 2       # the page

# 20 MB, in earth20/ (DATA.md says where the data come from; fetching all of it takes some hours and about 20 GB)
bash e/earth.sh all                                        # the whole Earth: heights, sea floor and cover, taken apart and packed
bash pl/more_pl.sh yosemite paris ...                      # the places of pl/places.txt: fetched and made ready
(cd pl && python3 prep_vec.py) && (cd e && python3 prop.py && python3 summits.py && python3 pack_pl.py && python3 guide.py && python3 pack_names.py 54990)
bash tools/rel.sh                                          # the program, then rel/page.html and rel/world.bin
```

The scripts were run from one working folder in which `engine/` was called `s/`; paths inside them say so.
