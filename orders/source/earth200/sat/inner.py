# close round where one stands: colours at 1 and 2 m (x/<k>_n.webp: two squares of 1,024 points, 128 and 256 of the place's cells wide, the middle one's standing place) where a country gives its air photos away,
# and relief at a quarter of a cell over the finest square of heights (x/<k>_r.webp, 2,048 points: what the survey adds to the coarser heights already there; x/fine.json: how many metres it spans)
import sys, os, math, json, io, time, concurrent.futures as cf, numpy as np, cv2; sys.argv, A_ = sys.argv[:1], sys.argv[1:]
sys.path[:0] = ['/home/claude/w200/pl', '/home/claude/w200/sat']; import sat; from common import PL, KX, KY, get, N; ST = json.load(open('/home/claude/w200/data/stand.json'))
for p in PL: p.la, p.lo = ST.get(p.k, (p.la, p.lo))
import rasterio; from scipy.ndimage import map_coordinates
S = 1024; X = '/home/claude/w200/x/'
def bx(la, lo, h): a, o = h / KY, h / (KX * math.cos(math.radians(la))); return la - a, lo - o, la + a, lo + o
def tiles(url, z, la0, lo0, la1, lo1, S=S, dec=lambda b: cv2.imdecode(np.frombuffer(b, 'u1'), 1)[..., ::-1]):
    n = 256 * 2 ** z; mx = lambda lo: (lo + 180) / 360 * n; my = lambda la: (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n; x0, x1, y0, y1 = mx(lo0), mx(lo1), my(la1), my(la0); T = [(i, j) for i in range(int(x0) // 256, int(x1) // 256 + 1) for j in range(int(y0) // 256, int(y1) // 256 + 1)]
    with cf.ThreadPoolExecutor(8) as ex: B = list(ex.map(lambda t: get(url.format(z=z, x=t[0], y=t[1])), T))
    i0, j0 = T[0]; O = None; miss = 0
    for (i, j), b in zip(T, B):
        if not b: miss += 1; continue
        a = dec(b)
        if O is None: O = np.full(((T[-1][1] - j0 + 1) * 256, (T[-1][0] - i0 + 1) * 256) + a.shape[2:], np.nan if a.dtype.kind == 'f' else 0, a.dtype)
        O[(j - j0) * 256:(j - j0 + 1) * 256, (i - i0) * 256:(i - i0 + 1) * 256] = a
    if O is None or miss > len(T) * .3: return None
    u = x0 - i0 * 256 + (np.arange(S) + .5) / S * (x1 - x0) - .5; v = np.array([my(la1 - (k + .5) / S * (la1 - la0)) for k in range(S)]) - j0 * 256 - .5; U, V = np.meshgrid(u, v); s = (x1 - x0) / S
    if s > 1.3 and O.dtype.kind != 'f': O = cv2.GaussianBlur(O, (0, 0), s * .4)
    return cv2.remap(O, U.astype('f4'), V.astype('f4'), cv2.INTER_LINEAR if O.dtype.kind == 'f' else cv2.INTER_CUBIC)
def photo(p, la, lo, h):
    b = bx(la, lo, h); z = min(18, round(math.log2(40075016 * math.cos(math.radians(la)) / 256 / (2 * h / S))))
    if 24 < la < 46 and 129 < lo < 146: a = tiles('https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg', z, *b); n = 'gsi'
    elif 46.4 < la < 49 and 9.6 < lo < 17 and p.k in ('hallstatt',): a = tiles('https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg', z, *b); n = 'basemap.at'
    else:
        q = type('q', (), {})(); q.__dict__.update(p.__dict__); q.ca, q.co, q.la, q.lo, q.c = la, lo, la, lo, h / 256; r = sat.air(q, 0) if p.k not in ('brooks', 'denali', 'stmary') else None
        return r and (r[0], r[1], r[2])
    return a is not None and (n, (a.astype('f4') / 255) ** 2.2, np.ones((S, S), 'f4')) or None
lum = np.array([.3, .5, .2], 'f4')
def colour(p):
    F = X + p.k + '_n.webp'
    if os.path.exists(F) and p.k not in A_: return 'there'
    W = (cv2.imread(X + p.k + '.webp')[:1024, :1024, ::-1].astype('f4') / 255) ** 2; L = []; dx, dy = (p.lo - p.co) * KX * math.cos(math.radians(p.ca)) / p.c, -(p.la - p.ca) * KY / p.c
    for w in (128, 256):
        r = photo(p, p.la, p.lo, w * p.c / 2)
        if not r: return None
        n, a, m = r; g = (np.arange(S) + .5) / S * w - w / 2; u, v = np.meshgrid((g + dx + 256) * 2 - .5, (g + dy + 256) * 2 - .5); R = cv2.remap(W, u.astype('f4'), v.astype('f4'), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        s = 60 / (p.c * w / S); B = lambda x: cv2.GaussianBlur(x, (0, 0), min(s, 90)); q = np.clip((B(R) + .004) / (B(a) + .004), .1, 8); q = q * .35 + .65 * (np.clip((B(R) @ lum + .004) / (B(a) @ lum + .004), .1, 8) * 1)[..., None]; a = np.clip(a * q, 0, 1.1); m = m[..., None]; L.append(np.clip(R * (1 - m) + a * m, 0, 1))
    O = (np.sqrt(np.hstack(L)) * 255 + .5).astype('u1'); cv2.imwrite(F, O[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 80]); return n, os.path.getsize(F)
def tif(b): 
    with rasterio.MemoryFile(b) as m, m.open() as d: a = d.read(1).astype('f4'); return np.where((a < -1000) | (a > 9000), np.nan, a)
def survey(p):               # heights of the finest square, 2,048 points
    M = 2048; h = 256 * p.c; la0, lo0, la1, lo1 = bx(p.ca, p.co, h); s = p.c / 4
    if sat.usa(p):
        O = np.zeros((M, M), 'f4')
        for i in range(2):
            for j in range(2):
                la, lb, oa, ob = la1 - (i + 1) * (la1 - la0) / 2, la1 - i * (la1 - la0) / 2, lo0 + j * (lo1 - lo0) / 2, lo0 + (j + 1) * (lo1 - lo0) / 2
                b = get(f'https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox={oa},{la},{ob},{lb}&bboxSR=4326&imageSR=4326&adjustAspectRatio=false&size={M // 2},{M // 2}&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image')
                if not b or b[:2] not in (b'II', b'MM'): return None
                O[i * M // 2:(i + 1) * M // 2, j * M // 2:(j + 1) * M // 2] = tif(b)
        return '3DEP', O
    if 45.8 < p.ca < 47.8 and 5.95 < p.co < 10.5 and p.k in ('nordwand', 'eiger', 'lauterbrunnen', 'matterhorn', 'aletsch', 'oeschinen'):
        r = get(f'https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissalti3d/items?bbox={lo0},{la0},{lo1},{la1}&limit=100'); I = {}
        j = json.loads(r); 
        while True:
            for f in j['features']:
                for a in f['assets'].values():
                    if a['href'].endswith('.tif') and '_2_' in a['href']: k = f['id'].split('_')[-1]; I[k] = max(I.get(k, ''), a['href'])
            nx = [l['href'] for l in j.get('links', []) if l['rel'] == 'next']
            if not nx: break
            j = json.loads(get(nx[0]))
        import pyproj; T = pyproj.Transformer.from_crs(4326, 2056, always_xy=True); lo, la = np.meshgrid(lo0 + (np.arange(M) + .5) / M * (lo1 - lo0), la1 - (np.arange(M) + .5) / M * (la1 - la0)); E, Q = T.transform(lo, la); O = np.full((M, M), np.nan, 'f4')
        def one(u):
            with rasterio.MemoryFile(get(u)) as m, m.open() as d: return d.bounds, d.read(1)
        with cf.ThreadPoolExecutor(6) as ex:
            for b, a in ex.map(one, I.values()):
                m = (E >= b.left) & (E < b.right) & (Q >= b.bottom) & (Q < b.top); a = np.where(a < -100, np.nan, a); O[m] = map_coordinates(np.pad(a, 1, mode='edge').astype('f4'), [(b.top - Q[m]) / 2 + .5, (E[m] - b.left) / 2 + .5], order=1)
        return 'swissALTI3D', O
    if 42.3 < p.ca < 51.1 and -5 < p.co < 8.2 and p.k in ('montblanc', 'montstmichel'):
        b = get(f'https://data.geopf.fr/wms-r?LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES=&SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:4326&BBOX={la0},{lo0},{la1},{lo1}&WIDTH={M}&HEIGHT={M}&FORMAT=image/x-bil;bits=32')
        if not b or len(b) != M * M * 4: return None
        a = np.frombuffer(b, 'f4').reshape(M, M); return 'RGE ALTI', np.where(a < -500, np.nan, a)
    if 24 < p.ca < 46 and 129 < p.co < 146 and p.grp != 'c':
        def dec(b): a = cv2.imdecode(np.frombuffer(b, 'u1'), 1).astype('i4'); v = a[..., 2] * 65536 + a[..., 1] * 256 + a[..., 0]; return np.where(v == 1 << 23, np.nan, np.where(v < 1 << 23, v, v - (1 << 24)) * .01).astype('f4')
        a = tiles('https://cyberjapandata.gsi.go.jp/xyz/dem5a_png/{z}/{x}/{y}.png', 15, la0, lo0, la1, lo1, M, dec); return a is not None and ('GSI', a) or None
    return None
def relief(p):
    F = X + p.k + '_r.webp'; J = X + 'fine.json'
    if p.grp == 'c' or p.k in ('saguaro',) and 0: return None
    if os.path.exists(F) and p.k not in A_: return 'there'
    r = survey(p)
    if not r: return None
    n, O = r; bad = ~np.isfinite(O)
    if bad.mean() > .35: return n, 'holes', round(float(bad.mean()), 2)
    # the coarse heights as the shader draws them: quadratic B-spline through 512 x 512
    H = np.load(f'/home/claude/w200/fine/dH/{p.k}.npy').astype('f4'); M = 2048; q = (np.arange(M) + .5) / 4 - 256; y = q + 256; i = np.floor(y + .5).astype(int); f = y - i; w = np.stack([.5 * (.5 - f) ** 2, .75 - f * f, .5 * (.5 + f) ** 2], 1).astype('f4')
    B = np.zeros((M, M), 'f4'); ix = lambda v: np.clip(v, 0, 511); k_ = np.clip(i, 1, 510)
    for a in range(3):
        row = sum(H[:, ix(k_ + b - 1)] * w[:, b] for b in range(3)); B += row[ix(k_ + a - 1)] * w[:, a][:, None]
    D = O - B; D[bad] = 0; wet = np.load(f'/home/claude/w200/fine/wet/{p.k}.npy'); wt = cv2.GaussianBlur(cv2.resize(wet.astype('f4'), (M, M), interpolation=cv2.INTER_LINEAR), (0, 0), 3); D *= np.clip(1 - wt * 2.2, 0, 1)
    med = float(np.median(D)); ln = cv2.GaussianBlur(D, (0, 0), 60); D = D - ln * np.clip(np.abs(ln) / 25, 0, 1) if abs(med) > 8 else D
    g = cv2.GaussianBlur((~bad).astype('f4'), (0, 0), 4); D *= np.clip(g * 2 - 1, 0, 1); e = np.minimum(np.arange(M), np.arange(M)[::-1]) / 120.; e = np.clip(e, 0, 1); D *= np.minimum(e[:, None], e[None])
    R = float(np.clip(np.percentile(np.abs(D), 99.7), 2, 60)); v = np.clip(D / R, -1, 1); s = np.sign(v) * np.sqrt(np.abs(v)); a = (s * 127 + 128).round().astype('u1'); cv2.imwrite(F, a, [cv2.IMWRITE_WEBP_QUALITY, 82])
    b = cv2.imread(F, 0).astype('f4'); t = (b - 128) / 127; E = np.sign(t) * t * t * R; return n, os.path.getsize(F), round(R, 1), 'was', round(float(D.std()), 2), 'left', round(float((E - np.clip(D, -R, R)).std()), 2)
if __name__ == '__main__':
    J = X + 'fine.json'; fine = json.load(open(J)) if os.path.exists(J) else {}
    for p in PL:
        if A_ and p.k not in A_: continue
        t = time.time(); o = []
        for f in (colour, lambda p: None):
            try: o.append(f(p))
            except Exception as e: o.append('ERR ' + repr(e)[:160])
        if isinstance(o[1], tuple) and len(o[1]) > 3: fine[p.k] = o[1][2]; json.dump(fine, open(J, 'w'))
        print(p.k, *o, round(time.time() - t), 's', flush=True)
