# the colours of the land round every measured place, from above. python3 sat.py [names]: x/<name>.webp, four squares of 1,024 points, each twice as wide as the one before (128 ... of the place's cells)
# Sentinel-2, a year without clouds (ESA WorldCover 2021, 10 m); in the two innermost squares open air photos where a country gives them away, brought to the satellite's colours
import sys, os, math, io, time, concurrent.futures as cf, numpy as np, cv2, traceback; os.environ.update(CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt', GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MULTIRANGE='YES', VSI_CACHE='TRUE', GDAL_HTTP_MAX_RETRY='5', GDAL_HTTP_RETRY_DELAY='2')
sys.path[:0] = ['/home/claude/w200/pl']; from common import PL, KX, KY, get; import rasterio; from rasterio.windows import Window
S = 1024; OUT = '/home/claude/w200/x/'; RAW = '/home/claude/w200/sat/raw/'; os.makedirs(RAW, exist_ok=True)
def box(p, k): h = 256 * p.c * 2 ** k; a, o = h / KY, h / (KX * math.cos(math.radians(p.ca))); return p.ca - a, p.co - o, p.ca + a, p.co + o
def s2(p, k):
    la0, lo0, la1, lo1 = box(p, k); O = np.zeros((S, S, 3), 'f4'); W = np.zeros((S, S), 'f4')
    for la in range(math.floor(la0), math.floor(la1) + 1):
        for lo in range(math.floor(lo0), math.floor(lo1) + 1):
            l = (lo + 180) % 360 - 180; t = f"{'N' if la >= 0 else 'S'}{abs(la):02d}{'E' if l >= 0 else 'W'}{abs(l):03d}"
            try: d = rasterio.open(f'/vsicurl/https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/{t[:3]}/ESA_WorldCover_10m_2021_v200_{t}_S2RGBNIR.tif')
            except Exception as e:
                if '404' in str(e) or 'not exist' in str(e) or '403' in str(e): continue
                raise
            with d:
                n, m = d.shape; a, b, c, e = max(la0, la), max(lo0, lo), min(la1, la + 1), min(lo1, lo + 1)
                y0, y1, x0, x1 = [round(v) for v in ((la1 - c) / (la1 - la0) * S, (la1 - a) / (la1 - la0) * S, (b - lo0) / (lo1 - lo0) * S, (e - lo0) / (lo1 - lo0) * S)]
                if y1 <= y0 or x1 <= x0: continue
                w = Window((b - lo) * m, (la + 1 - c) * n, (e - b) * m, (c - a) * n); q = d.read([1, 2, 3], window=w, out_shape=(3, y1 - y0, x1 - x0), resampling=rasterio.enums.Resampling.cubic if w.width < x1 - x0 else rasterio.enums.Resampling.average, boundless=False).astype('f4'); q = np.nan_to_num(q)
                O[y0:y1, x0:x1] = q.transpose(1, 2, 0) / 1e4; W[y0:y1, x0:x1] = (q.sum(0) > 0)
    # snow so bright that the satellite's measure ran over was left out: white. Other holes: what is round them
    hole = (W < .5) & (O.max(-1) < .001)
    if 0 < hole.mean() < .9:
        v = (~hole).astype('f4'); g = lambda x, q: cv2.GaussianBlur(x, (0, 0), q); near = g(O * v[..., None], 25) / (g(v, 25)[..., None] + 1e-3); w = np.clip((near.mean(-1, keepdims=True) - .16) / .1, 0, 1); f = near * (1 - w) + np.array([.80, .83, .86], 'f4') * w; m = g(hole.astype('f4'), 1.2)[..., None]; O = np.where(hole[..., None], f, O); O = O * (1 - m) + f * m
        W = np.where(hole & (w[..., 0] > .5), 1, W)
    return np.clip(O, 0, 1.2), W
def curve():                 # the summer picture is toned for the screen: back to how much light the ground gives back, learnt from places where both pictures show the same land
    f = '/home/claude/w200/sat/curve.npy'
    if os.path.exists(f): return np.load(f)
    a, b = [], []
    for p in PL:
        if p.k not in ('kyoto', 'paris', 'monument', 'serengeti', 'walden', 'watertown', 'bigsur', 'blackforest', 'santorini', 'newyork', 'tuscany', 'redwoods', 'nile', 'uluru'): continue
        A, W = s2(p, 2); E = eox(p, 2, 0); m = (W > .5) & (A.max(-1) < .6); a.append(cv2.GaussianBlur(A, (0, 0), 2)[m][::7]); b.append(cv2.GaussianBlur(E, (0, 0), 2)[m][::7]); print(p.k, a[-1].mean(0), b[-1].mean(0), flush=True)
    a, b = np.concatenate(a), np.concatenate(b); q = np.linspace(.001, .999, 200); C = np.zeros((3, 256), 'f4')
    for j in range(3): C[j] = np.interp(np.arange(256) / 255, np.concatenate([[0], np.quantile(b[:, j], q), [1]]), np.concatenate([[.008], np.quantile(a[:, j], q), [.85]])); C[j] = np.maximum.accumulate(C[j])
    np.save(f, C); return C
OLD = os.environ.get('OLD', '').split()
def eox(p, k, lin=1):
    la0, lo0, la1, lo1 = box(p, k); b = get(f'https://tiles.maps.eox.at/wms?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=s2cloudless&SRS=EPSG:4326&BBOX={lo0},{la0},{lo1},{la1}&WIDTH={S}&HEIGHT={S}&FORMAT=image/jpeg&STYLES=')
    a = cv2.imdecode(np.frombuffer(b, 'u1'), 1)[..., ::-1]
    if not lin: return a.astype('f4') / 255
    v = a.astype('f4') / 255; e = np.clip((v.min(-1, keepdims=True) - .8) / .2, 0, 1); O = .50 * v ** 1.65 + .36 * e * e * (3 - 2 * e); return O
def even(a, c):              # what lay in the shade of the great walls: brought up, and its blue taken out
    l = a @ np.array([.3, .5, .2], 'f4'); m = (l < .35).astype('f4'); g = lambda x: cv2.GaussianBlur(x, (0, 0), min(350 / c, 80)); B = (g(l * m) + 1e-3) / (g(m) + 1e-3); q = np.clip((.115 / (B + .012)) ** .55, .85, 2.0) * m + 1 - m; a = a * cv2.GaussianBlur(q, (0, 0), 1.5)[..., None]
    w = np.clip((a[..., 2] / (a[..., 0] + .003) - .85) / .5, 0, 1) * m; l = (a @ np.array([.3, .5, .2], 'f4'))[..., None]; return a * (1 - w[..., None]) + l * np.array([1.05, 1.0, .92], 'f4') * w[..., None]
SUMMER = 'lakelouise siusi trolltunga nordwand eiger lauterbrunnen matterhorn aletsch oeschinen aoraki braies brooks eibsee everest fitzroy funes geiranger hallstatt k2 landmannalaugar lencois milford montblanc moraine moreno paine svalbard stmary trecime reine nahuel skogafoss denali jokulsarlon koli rainier teton'.split()      # where the year's middle picture shows winter shadows, and the summer one does not
def unshade(A, p, k):          # the light of the day it was taken: brighter on slopes that looked at the Sun then. Which way that was follows from the picture and the measured slopes
    try: H = np.load(f'/home/claude/w200/pl/h/{p.k}.npy')[k].astype('f4')
    except Exception: return A
    H = cv2.GaussianBlur(cv2.resize(H, (S, S), interpolation=cv2.INTER_CUBIC), (0, 0), 1.6); c = p.c * 2 ** k / 2; gy, gx = np.gradient(H, c); n = 1 / np.sqrt(1 + gx * gx + gy * gy); X, Z = -gx * n, -gy * n
    L = A @ np.array([.3, .5, .2], 'f4') + .01; q = 400 / c; B = cv2.GaussianBlur(L, (0, 0), min(q, 90)); r = np.clip(L / B, .1, 4) - 1; m = (n < .97) & (L < .5)
    if m.sum() < 3000: return A
    P = np.stack([X[m], Z[m]], 1); a, *_ = np.linalg.lstsq(P, r[m], rcond=None); a = a / max(1, np.hypot(*a) / 1.5); sh = np.clip(1 + .85 * (a[0] * X + a[1] * Z), .45, 1.9); return A / sh[..., None]
WMS = [  # name, box (lat, lon), address
 ('swiss', (45.8, 5.9, 47.85, 10.5), 'https://wms.geo.admin.ch/?LAYERS=ch.swisstopo.swissimage'), ('ign', (42.3, -5.2, 51.2, 8.3), 'https://data.geopf.fr/wms-r?LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES='),
 ('pnoa', (35.9, -9.4, 43.9, 4.4), 'https://www.ign.es/wms-inspire/pnoa-ma?LAYERS=OI.OrthoimageCoverage&STYLES='), ('pdok', (50.7, 3.3, 53.6, 7.3), 'https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0?LAYERS=Actueel_orthoHR&STYLES=')]
def usa(p): return -160.6 < p.lo < -66.8 and 18.8 < p.la < 71 and not (p.la > 49.05 and p.lo > -130) and not (p.lo > -107 and p.la < 29.2) 
def air(p, k):
    la0, lo0, la1, lo1 = box(p, k); T = []
    # (asked for in degrees that server widens the box until it is as many degrees high as wide, and every picture comes squeezed: so in Mercator's metres, where a square is a square)
    mx, my = lambda o: o * 111319.490793, lambda a: 6378137 * math.log(math.tan(math.pi / 4 + math.radians(a) / 2))
    if usa(p): T.append(('usgs', f'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox={mx(lo0)},{my(la0)},{mx(lo1)},{my(la1)}&bboxSR=3857&imageSR=3857&size={S},{S}&format=jpg&f=image'))
    T += [(n, u + f'&SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:4326&BBOX={la0},{lo0},{la1},{lo1}&WIDTH={S}&HEIGHT={S}&FORMAT=image/jpeg') for n, b, u in WMS if b[0] < p.ca < b[2] and b[1] < p.co < b[3]]
    for n, u in T:
        b = get(u)
        if not b or b[:2] != b'\xff\xd8': continue
        a = cv2.imdecode(np.frombuffer(b, 'u1'), 1)
        if a is None: continue
        a = a[..., ::-1].astype('f4') / 255; void = (a.min(-1) > .985) | (a.max(-1) < .012)
        void = cv2.morphologyEx(void.astype('u1'), cv2.MORPH_OPEN, np.ones((9, 9), 'u1')) > 0
        if void.mean() > .35 or a.std() < .02: continue
        return n, a ** 2.2, 1 - cv2.GaussianBlur(cv2.dilate(void.astype('f4'), np.ones((9, 9))), (0, 0), 6)
    return None
def one(p):
    with rasterio.Env(CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt', GDAL_CURL_CA_BUNDLE='/root/.ccr/ca-bundle.crt', GDAL_HTTP_CAINFO='/root/.ccr/ca-bundle.crt', SSL_CERT_FILE='/root/.ccr/ca-bundle.crt', GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'): return one_(p)
def one_(p):
    if os.path.exists(OUT + p.k + '.webp') and p.k not in sys.argv: return p.k, 'there'
    L, how, bad = [], [], 0
    lum = np.array([.3, .5, .2], 'f4'); sw = p.k in SUMMER and 45.95 < p.ca < 47.6 and 6.3 < p.co < 9.9
    for k in range(4):
        if p.k in SUMMER and p.k not in OLD: A, n = eox(p, k), 'eox'
        else: A, W = s2(p, k); n = 's2'
        if (k < 2 or sw) and p.k not in ('brooks', 'denali', 'stmary', 'rainier'):
            r = air(p, k)
            if r:
                n, a, w = r
                if sw: how.append(n); a = .62 * np.clip((a ** (1 / 2.2) - .05) / .95, 0, 1) ** 2.1; e = np.clip((a.min(-1, keepdims=True) - .38) / .15, 0, 1); a = a * (1 + .35 * e); L.append(even(unshade(a, p, k), p.c * 2 ** k / 2)); continue
                s = 900 / (p.c * 2 ** k / 2); B = lambda x: cv2.GaussianBlur(x, (0, 0), min(s, 200)); ok = (A @ lum < .4) & (w > .5)
                if ok.mean() > .05: g = np.array([np.median(A[ok][:, j]) / (np.median(a[ok][:, j]) + 1e-4) for j in range(3)], 'f4'); g = g / (g @ lum) * np.clip(g @ lum, .35, 2.5); a = a * (g * .8 + .2 * (g @ lum))
                q = np.clip((B(A) @ lum + .01) / (B(a) @ lum + .01), .7, 1.4)[..., None] if not sw else 1; a = np.clip(a * q, 0, 1.2); w = w[..., None]; A = A * (1 - w) + a * w
        how.append(n); L.append(unshade(A, p, k))
    if bad > 2.5: return p.k, 'nothing'
    X = np.vstack([np.hstack(L[:2]), np.hstack(L[2:])]); X = (np.sqrt(np.clip(X, 0, 1)) * 255 + .5).astype('u1'); cv2.imwrite(OUT + p.k + '.webp', X[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 80]); return p.k, ' '.join(how), os.path.getsize(OUT + p.k + '.webp')
if __name__ == '__main__':
    C_ = '/root/.ccr/ca-bundle.crt'
    Q = [p for p in PL if len(sys.argv) < 2 or p.k in sys.argv]
    with cf.ThreadPoolExecutor(6) as ex:
        F = {ex.submit(one, p): p.k for p in Q}
        for f in cf.as_completed(F):
            try: print(*f.result(), flush=True)
            except Exception as e: print(F[f], 'ERR', str(e)[:300], flush=True)
