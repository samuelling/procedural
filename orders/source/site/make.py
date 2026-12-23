# Assembles the site: each rung's page under its own folder, the pictures, and an index that reports real bytes against
# each allowance. One column on a phone, picture and words side by side on a wide screen; the same order on both.
import os, shutil, html, json
os.chdir(os.path.dirname(os.path.abspath(__file__))); OUT = '/home/claude/procedural/orders/'
from parts import PARTS, PIC
BYTES = json.load(open('bytes.json')); BYTES.setdefault('2mb', json.load(open(OUT + 'opus-5.5/source/bytes.json'))['2mb'])   # where each rung's bytes go, from tools/bytes.mjs
HUES = {'Measured data': '#7fb3c8', 'The living world': '#a8c99a', 'Plants': '#a8c99a', 'The forest': '#a8c99a', 'Animals': '#d9a06a', 'Ground, water, towns and weather': '#c9a46c', 'Ground and water': '#8fa7b8', 'Sky, space and the very small': '#ab9bd8', 'Sky and weather': '#b7b2e0', 'Space': '#ab9bd8', 'The very small': '#c79bd0',
        'The engine: drawing, moving, the readout': '#e8b25a', 'The engine': '#e8b25a', 'The picture': '#e8b25a', 'Map, compass and sound': '#d98f8a', 'Finding your way': '#d98f8a', 'Sound': '#e0b7a0', 'The page and its unpackers': '#8f978a', 'The page and its unpacker': '#8f978a', 'The page around it': '#8f978a', 'The page’s script': '#b5b08a', 'The shader’s tools': '#7fb3c8'}   # a group keeps its colour on every rung
HUE = ['#7fb3c8', '#a8c99a', '#e8b25a', '#ab9bd8', '#c9a46c', '#d98f8a', '#8f978a', '#b5b08a']   # for the small rungs' own parts
E = html.escape
WALK = 1   # a rung that you move about in yourself
R = [  # folder, allowance, built file, title, what it is, a word for how big, things of about that size, things to try, walk
 ('0.2kb', 200, '../out/0.2kb.html', 'One line',
  'A walk through firs in the mist. Each tree’s place, size and paleness come from its number in the line; the clock walks you past them.',
  'a text message', ['A text message and a bit (one holds 160 letters)', 'More than the Atari 2600’s whole memory: 128 bytes'], [], 0),
 ('2kb', 2000, '../out/2kb.html', 'One shader',
  'Up a forest stream at sunrise, on and on: sagging firs, ferns and moss, sunbeams in the mist, and water that mirrors all of it.',
  'a book page', ['A page of a paperback', 'The Gettysburg Address, with room to spare', 'Combat, the game packed in with the Atari 2600'],
  ['Just watch. It walks by itself, and nine birds go with you', 'Tap for the sound of the water, and a bird'], 0),
 ('20kb', 20000, '../out/20kb.html', 'A wood to walk in',
  'Spruce, birch, oak and beech grown branch by branch, a stream that you can see into, and deer, foxes, boar, a bear and hares going about their day.',
  'a short story', ['A short story', 'The original Pac-Man arcade game: 16 kB of program'],
  ['Slide <b>season</b> to October, then on to snow', 'Slide <b>hour</b> past sunset and wait for the fireflies'], WALK),
 ('200kb', 200000, '../out/200kb.html', 'Yosemite Valley',
  'The real one, from heights measured every four metres. 23,700 of its trees stand where they truly stand; the falls are full in May and dry in September.',
  'a short novel', ['A short novel (The Great Gatsby is about 270 kB)', 'One floppy disk of the first IBM PC: 160 kB', 'Five copies of Super Mario Bros.'],
  ['<b>Go to…</b>, then <b>Horsetail Fall on fire</b>: the last sun of late February', '<b>Sky</b>, then <b>Ice, a million years ago</b>, and watch the valley fill', 'Look at a tree, an animal or a cliff to learn what it is', '<b>Go to…</b>, then <b>Show me round</b>, and sit back'], WALK),
 ('2mb', 2000000, OUT + '2mb/index.html', 'The living Earth, from quarks to the cosmic web',
  'The whole Earth from its measured maps, under the Sun, Moon and stars where they are right now. Zoom without a cut from the quarks in a grain of sand to the web of galaxies.',
  'under one photo', ['A little more than a 3½-inch floppy disk (1.44 MB)', 'Less than one photo from your phone (2 to 5 MB)', 'Two minutes of a song as an MP3'],
  ['<b>Go to…</b> takes you to a real place, the Moon, Mars, or a giant’s cloud tops', 'Point at an animal to read who it is: its name, its age and its ancestors', 'Scroll into the ground, past grains and crystals, down to atoms and quarks', 'Scroll out until the Earth is a dot, then on to the Milky Way and beyond', 'Pick an age, and see the same ground 150 million years ago'], 0),   # WALK, once the new one is up
]
os.makedirs(OUT + 'thumbs', exist_ok=True)
for f in os.listdir('thumbs'): shutil.copyfile('thumbs/' + f, OUT + 'thumbs/' + f)
def name(folder): return folder.replace('kb', ' kB').replace('mb', ' MB')
def jar(r, size, lim):   # the fill bar, one stripe per group of parts
    i = ''.join(f'<i style="width:{100 * g['b'] / lim:.3f}%;background:{HUES.get(g['name'], HUE[k % len(HUE)])}" title="{E(g['name'])}: {g['b']:,} bytes"></i>' for k, g in enumerate(BYTES[r]['kids']) if not g.get('free'))
    return f'<button class="jar" data-r="{r}" aria-label="What the {size} rung’s bytes are spent on">{i}</button>'
rows = ''
for k, (folder, lim, src, title, line, like, refs, tries, walk) in enumerate(R):
    os.makedirs(OUT + folder, exist_ok=True); src == OUT + folder + '/index.html' or shutil.copyfile(src, OUT + f'{folder}/index.html')
    n = os.path.getsize(src); assert n <= lim, (folder, n); pct = 100 * n / lim; size = name(folder); more = ''
    if folder == '0.2kb': more += f'<figure class="code"><figcaption>All of it</figcaption><code>{E(open(src).read().strip())}</code></figure>'
    if tries: more += '<details class="try"><summary>Things to try</summary><ul>' + ''.join(f'<li>{t}</li>' for t in tries) + '</ul></details>'
    if walk: more += '<p class="move"><span class="t">Left thumb walks, right thumb looks.</span><span class="m">Click, then look with the mouse and walk with <span class="k"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>.</span> <span class="k"><kbd>Esc</kbd> lets go.</span></span></p>'
    rows += ('<p class="step" aria-hidden="true">×10</p>\n' if k else '') + f'''<section class="rung" id="r-{folder}">
<a class="pic" href="{folder}/" tabindex="-1" aria-hidden="true"><img src="thumbs/{folder}.webp" alt="" loading="{'eager' if k < 1 else 'lazy'}" width="1080" height="675"></a>
<div class="txt"><h2><b>{size}</b>{E(title)}</h2>
<p class="line">{E(line)}</p>
<a class="go" href="{folder}/">Step in</a>
<div class="fill">{jar(folder, size, lim)}<p><b>{n:,}</b> of {lim:,} bytes used. <button class="where" data-r="{folder}">See where they go</button></p></div>
{more}</div></section>
'''
# every square's area is in proportion to its rung's allowance
strip = '<nav class="sizes" aria-label="The five rungs"><ol>' + ''.join(f'<li><a href="#r-{r[0]}"><span class="sq"><i style="--k:{(r[1] / 2e6) ** .5:.4f}"></i></span><b>{name(r[0])}</b><small>{E(r[5])}</small></a></li>' for r in R) + '</ol></nav>'
bar = '<nav class="bar" aria-label="Jump to a rung"><a class="home" href="#top">(M)orders</a>' + ''.join(f'<a href="#r-{r[0]}">{name(r[0])}</a>' for r in R) + '</nav>'
parts = f'<section class="all" id="parts"><h2>Everything in the Earth</h2><p>What two million bytes hold, in {len(PARTS)} parts. Open one to read about it.</p><div class="grid">' + ''.join(
    f'<details><summary><img src="thumbs/in-{PIC[a][0]}.webp" alt="" loading="lazy" width="640" height="400"><span><b>{E(a)}</b><small>{E(PIC[a][1])}</small></span></summary><p>{E(b)}</p></details>' for a, b in PARTS) + '</div></section>'
table = ''.join(f'<tr><th scope="row">{name(r[0])}</th><td>' + ''.join(f'<span>{E(t)}</span>' for t in r[6]) + '</td></tr>' for r in R)
page = open('page.html').read()
for key, v in {'STRIP': strip, 'BAR': bar, 'ROWS': rows, 'PARTS': parts, 'TABLE': table}.items(): page = page.replace(f'<!--{key}-->', v)
page = page.replace('<!--BYTES-->', open('bytes_ui.html').read().replace('__BYTES__', json.dumps(BYTES, ensure_ascii=False).replace('</', '<\\/')).replace('__HUES__', json.dumps(HUES)).replace('__HUE__', json.dumps(HUE)))
open(OUT + 'index.html', 'w').write(page)
print(page.count('<section class="rung'), 'rungs listed;', len(page), 'letters')
