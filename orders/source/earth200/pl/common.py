import numpy as np, math, os, io, ssl, time, urllib.request, threading
KX, KY = 111320., 111132.
class P_:
    pass
def places():
    out = []
    for ln in open('/home/claude/w200/pl/places.txt', encoding='utf8'):
        if ln.startswith('#') or '|' not in ln: continue
        k, name, grp, st, tg, up, hour, year, fov, cell, note = ln.rstrip('\n').split('|'); p = P_(); p.k, p.name, p.grp, p.note = k, name, grp, note
        p.la, p.lo = map(float, st.split()); p.ta, p.to = map(float, tg.split()); p.up, p.hour, p.year, p.fov, p.c = float(up), float(hour), float(year), float(fov), float(cell); out.append(p)
    return out
N, LV = 512, 4
def grid(p, k, n=N, c=None):       # latitudes and longitudes of the middles of the cells of level k (0 the finest)
    c = (c or p.c) * 2 ** k; i = (np.arange(n) - n / 2) * c; return p.ca - i / KY, p.co + i / (KX * math.cos(math.radians(p.ca)))
# the middle of the fine part: a little ahead of where one stands, so that more of what one sees is fine
def centre(p):
    dx = (p.to - p.lo) * KX * math.cos(math.radians(p.la)); dy = (p.ta - p.la) * KY; d = math.hypot(dx, dy); w = min(d * .5, 110 * p.c) / max(d, 1); return p.la + (p.ta - p.la) * w, p.lo + (p.to - p.lo) * w
CEN = {'nordwand': (46.5865, 7.9947)}       # there the finest square lies on the wall itself
PL = places()
for p in PL: p.ca, p.co = CEN.get(p.k) or centre(p); p.ca = round(p.ca, 5); p.co = round(p.co, 5)
_ctx = ssl.create_default_context(cafile=os.path.expanduser('~/.ccr/ca-bundle.crt') if os.path.exists(os.path.expanduser('~/.ccr/ca-bundle.crt')) else None)
def get(u, tries=5, **h):
    for t in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'orders-of-magnitude/1.0', **h}), timeout=40, context=_ctx).read()
        except urllib.error.HTTPError as e:
            if e.code in (403, 404, 204): return None
            time.sleep(1 + t)
        except Exception: time.sleep(1 + t)
    return None
