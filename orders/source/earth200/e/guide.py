# the list of places to go to, with the way to look worked out from the measured heights: writes s/places20.js
import sys, json, math; sys.path.insert(0, '/home/claude/w200/pl'); from common import *; from prep_pl import at; import pickle; from eye import shot; from cityeye import CT; from grove import grove; from cityeye import houses; import os
CA = '/home/claude/w200/e/shot.pkl'; CC = pickle.load(open(CA, 'rb')) if os.path.exists(CA) else {}
def once(p, H):                        # (looking round takes a second or two a place: kept until something about it changes)
    q = (p.k, p.up, p.la, p.lo, p.ta, p.to, os.path.getmtime('/home/claude/w200/e/eye.py'), os.path.getmtime(f'/home/claude/w200/pl/h/{p.k}.npy'))
    if q not in CC: CC[q] = shot(p, H, pickle.load(open(f'/home/claude/w200/pl/r/{p.k}.pkl', 'rb')), roofs(p)); pickle.dump(CC, open(CA, 'wb'))
    return CC[q]
def roofs(p): f = f'/home/claude/w200/pl/v/{p.k}.pkl'; return houses(pickle.load(open(f, 'rb'))) if os.path.exists(f) else None

SPOT = {'arashiyama': (35.0172, 135.6718, 4.45, .09, 0, 10.5, 24), 'hallstatt': (47.562238, 13.647925, 2.15, -.02, 4, 16, 90), 'teton': (43.7677, -110.7106, 4.45, .10, 2, 10.8, 60), 'kyoto': (34.9992, 135.7785, 2.2, .0, 12, 15.6, 0), 'venice': (45.4316, 12.3290, 1.75, .0, 14, 16.5, 0), 'paris': (48.8620, 2.2885, 2.32, .035, 22, 14.5, 0), 'frankfurt': (50.1076, 8.6890, 5.15, .0, 32, 16.5, 0), 'jiufen': (25.1078, 121.8437, .75, -.14, 45, 15.5, 0), 'letchworth': (42.5795, -78.0490, 1.73, -.20, 62, 14, 0), 'trolltunga': (60.11929, 6.75623, 4.12, -.16, 2, 12, 60), 'manarola': (44.10700, 9.72680, 1.70, .02, 22, 17, 60), 'dennis': (41.74145, -70.21965, 5.1, -.06, 1, 17.4, 40), 'lakelouise': (51.41640, -116.21950, 4.05, .06, 1, 9.5, 60), 'nordwand': (46.59594, 7.97031, 2.222, .245, 0, 17, 60.9), 'hoh': (47.8663, -123.91631, .2, -.04, 0, 13, 24), 'smoky': (35.6361, -83.4900, 1.22, -.05, 75, 7.4, 0), 'redwood': (41.364033, -124.024909, 1.0, .07, 0, 14.5, 24), 'aletsch': (46.4312, 8.0935, 5.71, -.08, 60, 10, 0), 'tunnel': (37.7157, -119.6770, 1.309, -.014, 1, 17, 80), 'moreno': (-50.47262, -73.03380, 4.55, -.03, 18, 9.5, 60), 'jokulsarlon': (64.0476, -16.1835, 5.85, .0, 3, 10, 90), 'bromo': (-7.9065, 112.9495, 3.05, -.20, 140, 7, 0), 'kilauea': (19.4113, -155.2836, 3.10, -.34, 60, 18.2, 90), 'roraima': (5.1180, -60.7950, .92, .07, 120, 15.5, 0), 'bryce': (37.6157, -112.1703, .95, -.20, 25, 9, 60), 'meteora': (39.7105, 21.6195, .75, .08, 40, 13, 90), 'wadirum': (29.5560, 35.4170, 5.49, .04, 3, 9.5, 60), 'skogafoss': (63.5303, -19.5108, 6.24, .10, 1, 13, 60), 'plitvice': (44.8810, 15.6154, 3.683, -.19, 40, 8, 90), 'angel': (5.9790, -62.5275, 3.91, .27, 70, 8.5, 60), 'watertown': (42.3693, -71.1775, 1.5, .03, 0, 10, 0), 'niagara': (43.0805, -79.0791, 2.75, -.12, 6, 10, 60), 'iguazu': None, 'victoria': None, 'montstmichel': None, 'rio': (-22.95179, -43.21194, 1.507, -.16, 34, 9, 130), 'tokyo': (35.6596, 139.7016, -.05, -.20, 225, 16.2, 0),
  'neuschwanstein': (47.5553, 10.7492, .174, .06, 12, 10, 110), 'montblanc': (45.96742, 6.87354, 3.185, .045, 2, 9, 60), 'storr': (57.5096, -6.1735, 3.4, .05, 4, 9, 60), 'simien': (13.28738, 38.10554, 4.788, -.13, 2, 9, 26), 'huangshan': (30.11685, 118.16105, 5.93, .1, 2, 8, 26),
  'chicago': (41.8668, -87.6100, 5.56, .055, 5, 9.2, 60), 'moher': (52.9722, -9.4352, 3.50, -.09, 135, 17, 0), 'faroe': (62.1058, -7.4338, 5.70, -.03, 3, 13, 60), 'santorini': (36.4225, 25.4245, 2.35, -.13, 330, 17, 0), 'grandcanyon': (36.0664, -112.1181, .42, -.17, 70, 16.4, 60), 'napali': (22.1512, -159.6456, 5.80, -.20, 45, 16, 60), 'apostles': (-38.6657, 143.1006, 5.68, .015, 15, 16.2, 0), 'bartolome': (-.2863, -90.5530, 5.02, -.12, 8, 16.5, 30)}      # set by hand
GROVE = {'daintree'}
for p in PL:
    if p.k in ('nahuel', 'kinabalu', 'hallstatt', 'guilin', 'neuschwanstein', 'halong', 'santorini', 'aswan', 'petra', 'reine', 'kilauea', 'roraima', 'meteora', 'cappadocia', 'faroe', 'moher'): p.up = 0
    if p.k == 'halong': p.year = .55
    if p.k == 'bryce': p.year = .5
    if p.k == 'reine': p.hour = 10
    if p.k == 'daintree': p.hour = 11
    if p.k == 'walden': p.year = .80
    if p.k in ('landmannalaugar', 'atacama'): p.hour = 12       # there the best spot may lie farther off
KEEP_LIGHT = {'smoky', 'horseshoe', 'zion', 'halong', 'mesa'}
CITY = json.load(open('/home/claude/w200/e/city.json')) if os.path.exists('/home/claude/w200/e/city.json') else {}
STAY = {'barcelona', 'watertown', 'sydney', 'sanfran', 'chicago'}      # there the given spot is the better one
# the hour at which the sun stands to one side behind the one who looks, not too high
def light(la, year, yaw, was):
    dec = math.radians(23.44) * math.sin(2 * math.pi * (year - .2192)); f = math.radians(la); b = (-9, was)
    for i in range(14, 36):
        h = i / 2; H = math.radians(15 * (h - 12)); e = math.asin(math.sin(f) * math.sin(dec) + math.cos(f) * math.cos(dec) * math.cos(H)); az = math.atan2(-math.cos(dec) * math.sin(H), math.sin(dec) * math.cos(f) - math.cos(dec) * math.sin(f) * math.cos(H)); d = abs((az - yaw + math.pi) % (2 * math.pi) - math.pi); s = -abs(d - 2.05) * .9 - max(0, .55 - e) * 4 - max(0, e - .95) * 2 - .02 * abs(h - was)
        if s > b[0]: b = (s, h)
    return b[1]

G = {'w': 'In the woods', 'm': 'Mountains and lakes', 'v': 'Volcanoes', 'r': 'Canyons and rock', 'f': 'Falls', 's': 'Along the water', 'd': 'Deserts', 'i': 'Ice', 'c': 'Cities, house by house'}
EX = {'w': '''The Amazon|-3.12 -60.42 .6 0 0 11 .6|More kinds of tree in a hectare than in all of Europe north of the Alps
The Congo|.52 16.9 1.2 0 0 11 .5|Forest elephants, gorillas, and rain most afternoons
Borneo|4.96 117.8 2 .02 0 11.4 .3|Dipterocarps fifty metres tall
Boreal forest|53.8 -71.93333 1 -.02 0 11.5 .17|Black spruce and snow, Quebec||30
Valdivian rainforest|-39.62 -72.08 1 0 0 11 .05|Southern beeches under the volcanoes of Chile''',
 'o': '''The Serengeti|-2.33 34.83 1 .02 0 17 .60|Umbrella thorns, wildebeest and zebra, and those that hunt them|umbrella
The Great Plains|43.75 -102.4 1 -.02 0 9 .45|Bison on mixed prairie, South Dakota
The Mongolian steppe|47.6 105.9 5.6 -.02 0 9 .5|Grass to the end of the world
The Avenue of the Baobabs|-20.2508 44.4186 .35 .10 0 16.4 .4|Near Morondava, Madagascar: some of these trunks are eight centuries old|baobab
Olives and rosemary|43.9 5.2 1 0 0 10 .47|Provence, under Mont Ventoux|olive''',
 'i': '''The Greenland ice|72.6 -38.5 1 -.02 2 13 .4|Three kilometres of ice underfoot
The North Pole|89.6 0 0 -.05 60 12 .45|Ice adrift on four kilometres of water
The northern lights|69.6 19 .2 .42 0 22 .15|Over the fjords near Tromsø, on a February night''',
 's': '''The Great Barrier Reef|-15.5583 145.525 .6 -.08 -3 11 .75|Coral, a few metres down. Space goes up, C goes down
A forest of kelp|36.5579 -121.9429 .9 .1 -5 11 .6|Monterey, from inside
Humpbacks off Iceland|66.1 -17.5 .6 -.12 6 12 .5|Wait for the blow
The Nile above Luxor|25.45 32.55 3.2 -.17 190 9 .15|Fields on both banks, and behind them the desert
The Amazon meets the Negro|-3.16 -59.88 5.4 -.35 1300 12 .5|One brown with silt from the Andes, one black as tea
The Maldives|4.05 73.35 .35 -.42 5200 10 .15|Atolls: rings of coral on drowned volcanoes''',
 'c': '''Europe by night|45 8 .3 -.95 900000 0 .1|Its lights, from 900 km up'''}
KEEP = set('glacierpoint trolltunga manarola mountauburn letchworth dennis lakelouise jiufen tunnel fuji horseshoe grandcanyon zion moher skogafoss angel victoria iguazu niagara kala everest machu annapurna trecime aletsch'.split())        # places where one stands where everybody stands
OUT = []; have = {s[0] for s in json.load(open('/home/claude/w200/data/spots.json'))}
for g, title in list(G.items())[:7] + [('o', 'Open country')] + list(G.items())[7:]:
    L = []
    for p in PL:
        if p.grp != g or p.k not in have: continue
        kx = KX * math.cos(math.radians(p.ca)); H = np.load(f'/home/claude/w200/pl/h/{p.k}.npy'); f = lambda la, lo: float(at(H, p, np.array([(lo - p.co) * kx]), np.array([(p.ca - la) * KY]))[0])
        dx, dn = (p.to - p.lo) * kx, (p.ta - p.la) * KY; d = math.hypot(dx, dn); h0, h1 = f(p.la, p.lo), f(p.ta, p.to); h1 = h1 if h1 == h1 else h0; h0 = h0 if h0 == h0 else h1; yaw = math.atan2(dx, dn) % (2 * math.pi); e = math.atan2(h1 - d * d / 1.27e7 - h0 - p.up - 1.6, d); pitch = e * .55 if e > 0 else e * .7
        la, lo, cl = p.la, p.lo, 24 if g == 'w' else 26 if g == 'd' else 80; b = None if p.grp == 'c' or p.k in KEEP else once(p, H)
        if b:
            la, lo, yaw = float(b['la']), float(b['lo']), b['yaw']; e = b['top']; pitch = e * .5 if e > 0 else e * .7; cl = 24 if g == 'w' and b['water'] < .05 else 26 if g == 'd' else 90
            if b['water'] > .05 and pitch > 0: pitch *= .8
            print(p.k, 'moved', b['moved'], 'water', b['water'], 'shore', b['shore'], 'hills', b['mou'], 'hidden', b['hid'], 'sees', b['see'], b['was'], '->', b['s'])
        up, hour = p.up, p.hour; q = CITY.get(p.k) if p.grp == 'c' and p.k not in STAY else None
        if q: la, lo, yaw = q['la'], q['lo'], q['yaw']; up = 0 if p.up <= 3 else p.up; to_ = CT[p.k][1]; tall = math.atan2((f(*to_) if f(*to_) == f(*to_) else 0) + CT[p.k][2] - f(la, lo) - 1.6 - up, math.hypot((to_[1] - lo) * kx, (to_[0] - la) * KY)); pitch = max(.02, min(.22, q['top'] * .42), min(.26, tall - .40)); cl = 45
        if p.grp == 'c' and (7.5 <= p.hour <= 16.6 or p.k == 'newyork') and p.k not in ('giza', 'sydney'): hour = light(la, p.year, yaw, 8.5 if p.k == 'newyork' else p.hour)
        if p.k in GROVE: q = grove(p, H, pickle.load(open(f'/home/claude/w200/pl/r/{p.k}.pkl', 'rb'))); la, lo, yaw, pitch, cl = q['la'], q['lo'], q['yaw'], .06, 24; print(p.k, q)
        if p.grp in 'wmvrfsd' and 8 <= p.hour <= 16.6 and p.k not in KEEP_LIGHT: hour = light(la, p.year, yaw, p.hour)
        if p.k == 'montstmichel': SPOT[p.k] = (48.6263, -1.5098, 6.26, .03, 5, 16, 60)
        if p.k == 'niagara': SPOT[p.k] = (p.ca + 330 / KY, p.co - 190 / kx, 2.72, -.20, 46, 9.5, 0)
        if p.k == 'iguazu': SPOT[p.k] = (p.ca + 384 / KY, p.co + 238 / kx, 4.02, -.27, 85, 10, 0)
        if p.k == 'victoria': SPOT[p.k] = (p.ca - 330 / KY, p.co + 560 / kx, 5.35, -.24, 95, 9, 0)
        if p.k in SPOT: la, lo, yaw, pitch, up, hour, cl = SPOT[p.k]
        L.append([p.name, la, lo, round(yaw, 3), round(max(-.5, min(.32, pitch)), 3), up, hour, p.year, p.note, {'redwood': 'redwood', 'sequoia': 'sequoia', 'arashiyama': 'bamboo'}.get(p.k), p.fov, cl, p.k])
    for ln in EX.get(g, '').split('\n'):
        if '|' in ln: q = ln.split('|'); v = list(map(float, q[1].split())); L.append([q[0], *v[:7], q[2], (q[3] or None) if len(q) > 3 else None, 60, int(q[4]) if len(q) > 4 else 0, None])
    OUT.append([title, L])
open('/home/claude/w200/s/places20.js', 'w').write('// where to go (written by e/guide.py from pl/places.txt): name, latitude, longitude, which way to look, up or down, how high over the ground, hour, time of year, a line about it, a grove of what, how wide the view, how far it is kept clear, which measured place\nexport const PLACES = ' + json.dumps(OUT, ensure_ascii=False, separators=(',', ':')).replace('null', '0') + ';\n'); print([(t, len(l)) for t, l in OUT])
json.dump({'k': OUT[0][1][0][12]}, open('/home/claude/w200/data/start.json', 'w'))
