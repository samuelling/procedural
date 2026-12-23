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
CL = [10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100]; N = 12; OUT = np.zeros((2160, 4320, 11), 'f4'); done = set(); lock = threading.Lock()
if os.path.exists('wc.npz'): z = np.load('wc.npz'); OUT = z['a'].astype('f4') / 255; done = set(z['done'].tolist())
def one(nm):
    if nm in done: return
    try:
        f = R(f'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{nm}_Map.tif'); t = tifffile.TiffFile(f); pg = t.series[0].levels[-1] if len(t.series[0].levels) > 1 else t.pages[-1]; a = pg.asarray()
    except Exception as e: print(nm, 'failed', repr(e)[:90], flush=True); return
    la = int(nm[1:3]) * (1 if nm[0] == 'N' else -1); lo = int(nm[4:7]) * (1 if nm[3] == 'E' else -1); H, W = a.shape; n = 36; F = np.zeros((n, n, 11), 'f4')
    yi = (np.arange(H) + .5) * n / H; xi = (np.arange(W) + .5) * n / W; yi = yi.astype(int); xi = xi.astype(int); k = yi[:, None] * n + xi[None, :]
    cnt = np.bincount(k.ravel(), minlength=n * n).reshape(n, n)
    for i, c in enumerate(CL): F[..., i] = np.bincount(k.ravel(), weights=(a == c).ravel(), minlength=n * n).reshape(n, n) / np.maximum(cnt, 1)
    r0 = round((90 - (la + 3)) * 12); c0 = round((lo + 180) * 12)
    with lock: OUT[r0:r0 + n, c0:c0 + n] = F; done.add(nm)
t0 = time.time()
with ThreadPoolExecutor(24) as ex:
    for i, _ in enumerate(ex.map(one, names)):
        if i % 200 == 199: print(i + 1, len(done), round(time.time() - t0), 's', flush=True); np.savez_compressed('wc_.npz', a=(OUT * 255 + .5).astype('u1'), done=np.array(sorted(done))); os.replace('wc_.npz', 'wc.npz')
np.savez_compressed('wc_.npz', a=(OUT * 255 + .5).astype('u1'), done=np.array(sorted(done))); os.replace('wc_.npz', 'wc.npz'); print('all', len(done), 'of', len(names), round(time.time() - t0), 's')
