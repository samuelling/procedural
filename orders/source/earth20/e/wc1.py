# land cover (ESA WorldCover 2021, CC BY 4.0) by its coarsest overview, read by range requests: share of each class in every 1/12 degree cell
import json, io, sys, time, urllib.request, ssl, os, numpy as np, tifffile, threading
from concurrent.futures import ThreadPoolExecutor
import imagecodecs
ctx = ssl.create_default_context(cafile=os.path.expanduser('~/.ccr/ca-bundle.crt') if os.path.exists(os.path.expanduser('~/.ccr/ca-bundle.crt')) else None)
class R(io.RawIOBase):
    def __init__(s, u): s.u = u; s.p = 0; s.c = {}; s.n = 1 << 62
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o if w == 0 else s.p + o if w == 1 else s.n + o; return s.p
    def get(s, a, b):
        for k in range(5):
            try:
                q = urllib.request.Request(s.u, headers={'Range': f'bytes={a}-{b - 1}'}); return urllib.request.urlopen(q, timeout=40, context=ctx).read()
            except urllib.error.HTTPError as e:
                if e.code in (403, 404): raise
                time.sleep(1 + k)
            except Exception: time.sleep(1 + k)
        raise IOError('no')
    def read(s, n=-1):
        B = 1 << 16; a = s.p // B * B; e = s.p + n
        if e - s.p > B: d = s.get(s.p, e); s.p += len(d); return d
        out = b''
        while s.p < e:
            a = s.p // B * B
            if a not in s.c: s.c[a] = s.get(a, a + B)
            d = s.c[a][s.p - a:e - a]
            if not d: break
            out += d; s.p += len(d)
        return out
names = [f['properties']['ll_tile'] for f in json.load(open('wcgrid.json'))['features']]
CL = [[10, 95], [20], [40], [50], [60], [70], [80], [90], [100], [95]]; NM = ['tree', 'shrub', 'crop', 'built', 'bare', 'snow', 'water', 'wet', 'moss', 'mangrove']; n = 180
MM = [np.memmap(f'wc1_{k}.u1', 'u1', 'r+' if os.path.exists(f'wc1_{k}.u1') else 'w+', shape=(10800, 21600)) for k in NM]; DN = 'wc1.done'; done = set(open(DN).read().split()) if os.path.exists(DN) else set(); lock = threading.Lock()
def one(nm):
    if nm in done: return
    try:
        f = R(f'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{nm}_Map.tif'); t = tifffile.TiffFile(f); L = t.series[0].levels; pg = L[-2] if len(L) > 1 else t.pages[-1]; a = pg.asarray()
    except Exception as e: print(nm, 'failed', repr(e)[:90], flush=True); return
    la = int(nm[1:3]) * (1 if nm[0] == 'N' else -1); lo = int(nm[4:7]) * (1 if nm[3] == 'E' else -1); H, W = a.shape
    if nm == names[0]: print([l.shape for l in L], flush=True)
    r0 = round((90 - (la + 3)) * 60); c0 = round((lo + 180) * 60); import cv2
    for i, c in enumerate(CL):
        m = np.isin(a, c).astype('u1') * 255; F = cv2.resize(m, (n, n), interpolation=cv2.INTER_AREA) if m.any() else np.zeros((n, n), 'u1')
        MM[i][r0:r0 + n, c0:c0 + n] = F
    with lock: done.add(nm); open(DN, 'a').write(nm + '\n')
t0 = time.time()
with ThreadPoolExecutor(20) as ex:
    for i, _ in enumerate(ex.map(one, names)):
        if i % 100 == 99: print(i + 1, len(done), round(time.time() - t0), 's', flush=True)
print('all', len(done), 'of', len(names), round(time.time() - t0), 's')
