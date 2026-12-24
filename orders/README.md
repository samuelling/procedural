# Order of Magnitude: Part II

One world, five sizes.

The same subject at five sizes. Each rung is one HTML page that must fit its allowance whole: program, numbers and
unpacker. No stored images, 3D models or sound files: everything seen and heard is made on arrival.

| Rung | Allowance | What it is |
|---|---|---|
| [`0.2kb/`](0.2kb/) | 200 bytes | One line: a walk through firs in the mist, drawn as SVG |
| [`2kb/`](2kb/) | 2,000 bytes | One fragment shader: up a forest stream at sunrise, every pixel marching its own ray |
| [`20kb/`](20kb/) | 20,000 bytes | A wood to walk in: grown trees, grass, a stream, animals, hours, seasons, weather, sound |
| [`200kb/`](200kb/) | 200,000 bytes | Yosemite Valley from measured heights (every 4 m) and real trees, its falls, animals, stars and ice ages |
| [`2mb/`](2mb/) | 2,000,000 bytes | The Earth from its measured maps, walked, flown over or zoomed through, from quarks to the cosmic web |

`index.html` reports the real byte count of every rung against its allowance, and where the bytes go.

Each rung is the file `page.html` in its folder, and that is what is counted. The folder's `index.html` is a frame round
it that lays the way back over its corner; `page.html` can be opened by itself just as well.

[`language/`](language/), *How to write a world*, takes the design apart: the sentence that all five worlds say, what a
world is at each size (a number, a question, a family, a place, causes), and how a planet goes onto a floppy disk. It has
no byte limit. Its demos run the worlds' own code: the 200-byte line's numbers, the 2 kB distance function, `plant.js`,
`codec.js`, the invented relief of `land4.js`, and the tables of `flora4.js` and `fauna4.js`.

Part I, the first ladder, was built by Claude Opus 5.5 and stands complete in [`opus-5.5/`](opus-5.5/), with its own
README, sources and data notes; [`story/`](story/) tells how it was squeezed and stuffed. In December 2026 Opus 5.6 built
all five rungs again from nothing. What is described here is Part II. Some things that the first Earth did, the new one
does not: herds that breed, hunt and die by the year, fires, beaver ponds, caves.

## How the pages fit

- **0.2 kB** is plain text.
- **2 kB** is a gzip stream that is also an HTML page: the header's free fields hold a `<body hidden onload=…>` tag that
  fetches the page again and unzips it. `tools/names.py` picks the one-letter names that squeeze best.
- **20 kB and 200 kB** carry their own decompressor. The page is again a gzip stream, whose first few hundred bytes are
  a small decoder; the rest is the script, coded by predicting every bit from two dozen contexts of the bytes before it
  (`tools/cmpack.mjs`, tuned by `tools/cm4.c`). On these scripts it comes out about a sixth smaller than zopfli.
  The browser's long names for graphics calls are swapped for short codes that the page works out from the names itself
  when it opens (`--hash` in `tools/build.mjs`).
- The **measured maps** of the 200 kB rung follow the script: heights and tree cover through a CDF 9/7 wavelet and an
  adaptive binary coder (`engine/codec.js`, one function that both writes and reads), streams as steps, and every
  single tree of the valley floor as a yes or no in its 4 m cell with its height.

- **2 MB** is not a gzip stream, because nothing in it would shrink further. It is a page of 2,168 bytes that ends in an
  open comment; behind that stand the coded program (433 kB of script in 144 kB) and the maps, byte for byte. The page
  fetches itself, unpacks the program in a worker while it shows how far it is, and hands it the maps.

Because a page has to fetch itself, the rungs from 2 kB up need a web address; they do not run from `file://`.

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
python3 tools/names.py 2kb/g8.glsl 2kb/main5.js out.html 420      # 2 kB: shrinks, renames for seven minutes, packs
bash tools/pack2.sh                            # 20 kB
bash tools/pack3.sh                            # 200 kB: with data/d200.bin
node tools/enc200.mjs 7.2 .75 1449 700          # packs the measured maps (see DATA.md for where they come from)
node tools/bytes.mjs && python3 site/make.py   # counts the bytes, writes the index

# 2 MB, in the folder with earth/ as s/
QB=.15 Q1=203 QP=1.7430 node tools/enc2000.mjs             # packs the maps (from the arrays that earth-data/*.py make) into data/d2000.bin
node tools/build.mjs s/main4.js 4 d.html 0 --hash          # the program
node tools/pack4.mjs d.html.js 2mb.html data/d2000.bin 0.00043 0.042 1.02 2.64 4718 8116 \
  78 38 386 0 10 4 26 14 3 1 98 178 372 22 84 392 12 6 28 326 7 42 48 2       # the page
```

The scripts were run from one working folder in which `engine/` was called `s/`; paths inside them say so.
