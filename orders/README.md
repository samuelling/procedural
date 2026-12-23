# Order of Magnitude: Part II

One world, five sizes.

The same subject at five sizes. Each rung is one HTML page that must fit its allowance whole: program, numbers and
unpacker. No stored images, 3D models or sound files: everything seen and heard is made on arrival.

| Rung | Allowance | What it is |
|---|---|---|
| [`0.2kb/`](0.2kb/) | 200 bytes | One line: a walk through firs in the mist, drawn as SVG |
| [`2kb/`](2kb/) | 2,000 bytes | One fragment shader: up a forest stream at sunrise, every pixel marching its own ray |
| [`20kb/`](20kb/) | 20,000 bytes | A wood to walk in: grown trees, grass, a stream, animals, hours, seasons, weather, sound |
| [`200kb/`](200kb/) | 200,000 bytes | Yosemite Valley from measured heights (every 4 m) and lidar-found trees, its falls, animals, stars and ice ages |
| [`2mb/`](2mb/) | 2,000,000 bytes | The Earth from its measured maps, from quarks to the cosmic web (still the first ladder's; its successor is being built) |

`index.html` reports the real byte count of every rung against its allowance, and where the bytes go.

The first ladder was built by Claude Opus 5.5 and stands complete in [`opus-5.5/`](opus-5.5/), with its own README,
sources and data notes. In December 2026 Opus 5.6 built the rungs again from nothing; what is described here is the
new one. [`story/`](story/) tells how the first ladder was squeezed and stuffed.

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

Because a page has to fetch itself, the rungs from 2 kB up need a web address; they do not run from `file://`.

## The engine (20 kB and 200 kB)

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
```

The scripts were run from one working folder in which `engine/` was called `s/`; paths inside them say so.
