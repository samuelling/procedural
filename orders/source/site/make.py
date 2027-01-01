# Assembles the site: each rung's page under its own folder, the pictures, and an index that reports real bytes against
# each allowance. One column on a phone, picture and words side by side on a wide screen; the same order on both.
import os, shutil, html, json
os.chdir(os.path.dirname(os.path.abspath(__file__))); OUT = '/home/claude/procedural/orders/'
from parts import PARTS, PIC
BYTES = json.load(open('bytes.json'))   # where each rung's bytes go, from tools/bytes.mjs and tools/bytes4.mjs
HUES = {'Measured data': '#7fb3c8', 'Measured places': '#6f9fb8', 'The whole Earth': '#a8c99a', 'The program': '#e8b25a', 'The page and the list of its pieces': '#8f978a', 'The land seen from above': '#e0c07a', 'Finer relief': '#7fb3c8', 'Scanned surfaces': '#a8c99a', 'The living world': '#a8c99a', 'Plants': '#a8c99a', 'The forest': '#a8c99a', 'Animals': '#d9a06a', 'Ground, water, towns and weather': '#c9a46c', 'Ground and water': '#8fa7b8', 'Sky, space and the very small': '#ab9bd8', 'Sky and weather': '#b7b2e0', 'Space': '#ab9bd8', 'The very small': '#c79bd0',
        'The engine: drawing, moving, the readout': '#e8b25a', 'The engine': '#e8b25a', 'The picture': '#e8b25a', 'Map, compass and sound': '#d98f8a', 'Finding your way': '#d98f8a', 'Towns': '#c9a46c', 'Other times': '#b5b08a', 'Sound': '#e0b7a0', 'The page and its unpackers': '#8f978a', 'The page and its unpacker': '#8f978a', 'The page around it': '#8f978a', 'The page’s script': '#b5b08a', 'The shader’s tools': '#7fb3c8'}   # a group keeps its colour on every rung
HUE = ['#7fb3c8', '#a8c99a', '#e8b25a', '#ab9bd8', '#c9a46c', '#d98f8a', '#8f978a', '#b5b08a']   # for the small rungs' own parts
E = html.escape
KIND = {'0.2kb': 'as a number', '2kb': 'as a question', '20kb': 'as a family', '200kb': 'as a place', '2mb': 'as causes', '20mb': 'as a memory', '200mb': 'as an eyewitness'}   # what language/ calls each
WALK = 1   # a rung that you move about in yourself
R = [  # folder, allowance, built files (the page first, then what it fetches), title, what it is, a word for how big, things of about that size, things to try, walk
 ('0.2kb', 200, '../out/0.2kb.html', 'One line',
  'A walk through firs in the mist. Each tree’s place, size and paleness come from its number in the line; the clock walks you past them.',
  'a text message', ['A text message and a bit (one holds 160 letters)', 'More than the Atari 2600’s whole memory: 128 bytes'], [], 0),
 ('2kb', 2000, '../out/2kb.html', 'One shader',
  'Up a forest stream at sunrise, on and on: sagging firs, ferns and moss, sunbeams in the mist, and water that mirrors all of it.',
  'a book page', ['A page of a paperback', 'The Gettysburg Address, with room to spare', 'Combat, the game packed in with the Atari 2600'],
  ['Just watch. It walks by itself, and nine birds go with you', 'Listen: the water, and now and then a bird. A tap turns them off and on'], 0),
 ('20kb', 20000, '../out/20kb.html', 'A wood to walk in',
  'Spruce, birch, oak and beech grown branch by branch, a stream that you can see into, and deer, foxes, boar, a bear and hares going about their day.',
  'a short story', ['A short story', 'The original Pac-Man arcade game: 16 kB of program'],
  ['Slide <b>season</b> to October, then on to snow', 'Slide <b>hour</b> past sunset and wait for the fireflies'], WALK),
 ('200kb', 200000, '../out/200kb.html', 'Yosemite Valley',
  'The real one, from heights measured every four metres. 23,700 of its trees stand where they truly stand; the falls are full in May and dry in September.',
  'a short novel', ['A short novel (The Great Gatsby is about 270 kB)', 'One floppy disk of the first IBM PC: 160 kB', 'Five copies of Super Mario Bros.'],
  ['<b>Go to…</b>, then <b>Horsetail Fall on fire</b>: the last sun of late February', '<b>Sky</b>, then <b>Ice, a million years ago</b>, and watch the valley fill', 'Look at a tree, an animal or a cliff to learn what it is', '<b>Go to…</b>, then <b>Show me round</b>, and sit back'], WALK),
 ('2mb', 2000000, '../out/2mb.html', 'The Earth, from quarks to the cosmic web',
  'All of it: measured ground, real rivers, towns and stars, and what lives where. It opens in a forest, like the others. Walk, or fly up until the Earth is a dot, or zoom into a leaf down to its quarks.',
  'under one photo', ['A little more than a 3½-inch floppy disk (1.44 MB)', 'Less than one photo from your phone (2 to 5 MB)', 'Two minutes of a song as an MP3'],
  ['<b>Go to…</b> has 71 places on the Earth, 16 in space, and 15 to stand on other worlds', 'Type any town’s name under <b>Go to…</b>, yours too, or tap the <b>Map</b>', 'Scroll or pinch: out to space, or in, through whatever is in front of you', '<b>Ages</b>, then <b>310 million years ago</b>, and look for the dragonflies', '<b>Life</b> counts what lives on a square kilometre, wherever you stand', '<b>Layers</b> takes the world apart and puts it together again (on a phone: <b>Go to…</b>, <b>Take it apart</b>)'], WALK),
 ('20mb', 20000000, ['/home/claude/w20/rel/page.html', '/home/claude/w20/rel/world.bin'], 'The Earth, house by house',
  'The same Earth with ten times the room, nearly all of it spent on land. The whole of it is measured more than twice as finely, and 135 places far more finely still, the best of them every 8 metres, with their own woods, rivers and streets and 631,000 real houses. It opens at the edge of the woods below the north face of the Eiger.',
  'five photos', ['About five photos from your phone, or twenty seconds of video', 'The whole hard disk of an IBM PC AT of 1984', 'Fourteen 3½-inch floppy disks'],
  ['<b>Go to…</b>, then <b>Show me round</b>, and sit back', 'Stand in a real street: Kyoto, Paris, Istanbul, Prague, Boston, Watertown. The name of the street is at the top', '<b>Go to…</b> has 155 places. Fly up from any of them, slowly', '<b>Layers</b>, then pull <b>Sea level</b> all the way down and rise into space', 'Stand still at the start for forty seconds, and the evening comes to the Eiger', 'With a PS5 controller: the sticks walk and look, <b>R2</b> goes in and <b>L2</b> out, <b>Triangle</b> flies, <b>Options</b> lists the places', 'Everything the 2 MB Earth has is here too: quarks, stars, dinosaurs'], WALK),
 ('200mb', 200000000, ['/home/claude/w200/rel/page.html', '/home/claude/w200/rel/world.bin', '/home/claude/w200/x', '/home/claude/w200/m'], 'The seventh day',
  'Six orders worked the world out from rules. The seventh looks at it. The same Earth, now with 149 places in the colours they have from above, relief as fine as every 2 metres, 699,000 real houses, 139,000 real shops in their streets, and scanned leaves, bark, stone and brick. People and cars are as many as have been counted. It is the only one that keeps pictures.',
  'forty photos', ['About forty photos from your phone, or three minutes of video', 'A little under a third of a music CD', 'The hard disk of a good home computer of 1993'],
  ['Look up at the Eiger, then open the 20 MB one and look again', 'Look at the clouds, then at their shadows on the land and their reflections in a lake. Hallstatt is good for it. No cloud in here is a photograph', '<b>Go to…</b> has 14 new places: Half Dome, Lake Louise, Ashland, Mount Auburn, Letchworth, Mayflower Beach, Frankfurt, Taipei, Jiufen, Sun Moon Lake and more', '<b>Go to…</b>, near the end of the list: twelve streets to stand in, among them Times Square after dark, the Champs-Élysées, Shibuya Crossing and Taipei. Look in at a shop window', 'Fly up over Watertown or Paris: the roofs and the ground have their true colours', 'Walk up to a tree and look at its bark and its leaves', 'It brings in about 35 MB at the start and up to 5 MB for each new place, so Wi-Fi is kinder than a phone plan', 'Everything the 20 MB Earth has is here too, the PS5 controls as well'], WALK),
]
# Each page stays the file it is, as page.html, and is seen through a frame that has the way back laid over it. wide: how many points
# wide a small screen is made out to be, for pages that know nothing of phones (or 'fill': as large as covers the screen)
WIDE = {'0.2kb': 'fill', '2kb': 980, '20kb': 560}
def frame(folder, src, title, back, say, wide=0):
    os.makedirs(folder, exist_ok=True)
    for d in [d for d in src if os.path.isdir(d)] if type(src) is list else []: t = folder + '/' + os.path.basename(d); shutil.rmtree(t, ignore_errors=True); os.makedirs(t); [shutil.copyfile(d + '/' + f, t + '/' + f) for f in os.listdir(d) if f.endswith(('.webp', '.bin'))]
    for f in [f for f in src if not os.path.isdir(f)] if type(src) is list else [src]: g = folder + '/' + (os.path.basename(f) if type(src) is list else 'page.html'); f == g or shutil.copyfile(f, g)
    fit = '' if not wide else 'const fit=()=>{const w=innerWidth,h=innerHeight,' + ('u=Math.max(w,h*1.75)*1.03,v=u*4/7;f.style.cssText=`width:${u}px;height:${v}px;left:${(w-u)/2}px;top:${(h-v)/2}px`' if wide == 'fill' else f'k=Math.min(1,w/{wide});' + 'f.style.cssText=`width:${w/k}px;height:${h/k}px;transform:scale(${k})`') + '};onresize=fit;fit();'
    open(folder + '/index.html', 'w').write(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{E(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b100b">
<!-- The page itself is page.html, byte for byte{' (with world.bin' + (', x and m' if folder.endswith('200mb') else '') + ', which it fetches)' if type(src) is list else ''}. This frame only adds the way back and, on an iPhone, lets Safari's bar fold away (../bar.js). It is not counted. -->
<style>
html,body{{margin:0;height:100%;overflow:hidden;background:#0b100b}}
iframe{{position:fixed;border:0;transform-origin:0 0;left:env(safe-area-inset-left);top:env(safe-area-inset-top);width:calc(100% - env(safe-area-inset-left) - env(safe-area-inset-right));height:calc(100% - env(safe-area-inset-top) - env(safe-area-inset-bottom)){';background:#fff' if wide == 'fill' else ''}}}
a{{position:fixed;left:max(10px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));box-sizing:border-box;display:flex;align-items:center;height:44px;min-width:44px;padding:0 16px;border-radius:12px;background:#10170dd9;color:#eef0e2;font:600 15px/1 system-ui,sans-serif;text-decoration:none;white-space:nowrap;-webkit-tap-highlight-color:transparent}}
a::before{{content:"";flex:none;width:9px;height:9px;margin-left:3px;border:solid;border-width:0 0 2.5px 2.5px;transform:rotate(45deg)}}
a span{{overflow:hidden;max-width:14em;padding-left:9px}}a:focus-visible{{outline:2px solid #e8b25a;outline-offset:2px}}@media(hover:hover){{a:hover{{background:#1d2a18;color:#f3dca6}}}}
@media(max-width:700px){{a span{{animation:fold .5s 5s forwards}}a{{animation:slim .5s 5s forwards}}}}@keyframes fold{{to{{max-width:0;padding:0;opacity:0}}}}@keyframes slim{{to{{padding:0 14px}}}}
</style></head><body>
<iframe src="page.html" title="{E(title)}" allow="autoplay; fullscreen; geolocation"{' scrolling="no"' if wide else ''}></iframe>
<a href="{back}" aria-label="Back to {E(say)}"><span>{E(say)}</span></a>
<script>const f=document.querySelector('iframe');{fit}f.onload=()=>f.contentWindow.focus()</script>
<script src="../bar.js"></script>
</body></html>
""")
os.makedirs(OUT + 'thumbs', exist_ok=True)
for f in os.listdir('thumbs'): shutil.copyfile('thumbs/' + f, OUT + 'thumbs/' + f)
shutil.copyfile('bar.js', OUT + 'bar.js')   # what the frames do on an iPhone
def name(folder): return folder.replace('kb', ' kB').replace('mb', ' MB')
def two(folder): return '<span>{}<span class="u"> {}</span></span>'.format(*name(folder).split())   # on a phone the unit goes under the number
def jar(r, size, lim):   # the fill bar, one stripe per group of parts
    i = ''.join(f'<i style="width:{100 * g['b'] / lim:.3f}%;background:{HUES.get(g['name'], HUE[k % len(HUE)])}" title="{E(g['name'])}: {g['b']:,} bytes"></i>' for k, g in enumerate(BYTES[r]['kids']) if not g.get('free'))
    return f'<button class="jar" data-r="{r}" aria-label="What the {size} rung’s bytes are spent on">{i}</button>'
rows = ''
for k, (folder, lim, src, title, line, like, refs, tries, walk) in enumerate(R):
    frame(OUT + folder, src, f'{name(folder)}: {title}', f'../#r-{folder}', 'Orders of Magnitude', WIDE.get(folder, 0))
    n = sum(sum(os.path.getsize(f + '/' + q) for q in os.listdir(f) if q.endswith('.webp')) if os.path.isdir(f) else os.path.getsize(f) for f in (src if type(src) is list else [src])); assert n <= lim, (folder, n); pct = 100 * n / lim; size = name(folder); more = ''
    if folder == '0.2kb': more += f'<figure class="code"><figcaption>All of it</figcaption><code>{E(open(src).read().strip())}</code></figure>'
    if tries: more += '<details class="try"><summary>Things to try</summary><ul>' + ''.join(f'<li>{t}</li>' for t in tries) + '</ul></details>'
    if walk: more += '<p class="move"><span class="t">Left thumb walks, right thumb looks.</span><span class="m">Click, then look with the mouse and walk with <span class="k"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>.</span> <span class="k"><kbd>Esc</kbd> lets go.</span></span></p>'
    rows += ('<p class="step" aria-hidden="true">×10</p>\n' if k else '') + f'''<section class="rung" id="r-{folder}">
<a class="pic" href="{folder}/" tabindex="-1" aria-hidden="true"><img src="thumbs/{folder}.webp" alt="" loading="{'eager' if k < 1 else 'lazy'}" width="1080" height="675"></a>
<div class="txt"><h2><b>{size}</b>{E(title)}</h2>
<p class="line">{E(line)}</p>
<a class="go" href="{folder}/">Step in</a>
<div class="fill">{jar(folder, size, lim)}<p><b>{n:,}</b> of {lim:,} bytes used. <button class="where" data-r="{folder}">See where they go</button></p></div>
<p class="lang"><a href="language/#s-{folder}">How it is written: {KIND[folder]}</a></p>
{more}</div></section>
'''
# every square's area is in proportion to its rung's allowance (the smallest two would be less than a dot, and are one)
strip = '<nav class="sizes" aria-label="The seven rungs"><ol>' + ''.join(f'<li><a href="#r-{r[0]}"><span class="sq"><i style="--k:{(r[1] / 2e8) ** .5:.4f}"></i></span><b>{two(r[0])}</b><small>{E(r[5])}</small></a></li>' for r in R) + '</ol></nav>'
bar = '<nav class="bar" aria-label="Jump to a rung"><a class="home" href="#top">World Edition</a>' + ''.join(f'<a href="#r-{r[0]}">{two(r[0])}</a>' for r in R) + '</nav>'
parts = f'<section class="all" id="parts"><h2>Everything in the Earth</h2><p>What twenty million bytes hold, in {len(PARTS)} parts. Open one to read about it. The 200 MB Earth has all of them too and puts the colours of the real land on top. The 2 MB Earth has the same parts but with coarser maps, and its houses and streets are all invented.</p><div class="grid">' + ''.join(
    f'<details><summary><img src="thumbs/in-{PIC[a][0]}.webp" alt="" loading="lazy" width="640" height="400"><span><b>{E(a)}</b><small>{E(PIC[a][1])}</small></span></summary><p>{E(b)}</p></details>' for a, b in PARTS) + '</div></section>'
table = ''.join(f'<tr><th scope="row">{name(r[0])}</th><td>' + ''.join(f'<span>{E(t)}</span>' for t in r[6]) + '</td></tr>' for r in R)
page = open('page.html').read()
for key, v in {'STRIP': strip, 'BAR': bar, 'ROWS': rows, 'PARTS': parts, 'TABLE': table}.items(): page = page.replace(f'<!--{key}-->', v)
page = page.replace('<!--BYTES-->', open('bytes_ui.html').read().replace('__BYTES__', json.dumps(BYTES, ensure_ascii=False).replace('</', '<\\/')).replace('__HUES__', json.dumps(HUES)).replace('__HUE__', json.dumps(HUE)))
open(OUT + 'index.html', 'w').write(page)
print(page.count('<section class="rung'), 'rungs listed;', len(page), 'letters')
