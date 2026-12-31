# trees (Meta/WRI canopy heights v2, 10 m) and what else covers the ground (ESA WorldCover 2021, 10 m) at every place: four nested squares of 256 cells, twice as wide as the cells of the heights
import sys; from common import *; import cv2, rasterio, warnings; warnings.filterwarnings('ignore'); from rasterio.windows import Window; from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_CURL_CA_BUNDLE=os.path.expanduser('~/.ccr/ca-bundle.crt'), GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', VSI_CACHE='TRUE', GDAL_HTTP_MAX_RETRY='5', GDAL_HTTP_RETRY_DELAY='1'); os.makedirs('t', exist_ok=True); M = 256
B = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3_10m_'
def rd(u, col, row, px, fill, near):      # u: file; col, row: where (in its finest pixels) every cell of ours lies; px: how many of its pixels to one cell
    try: d = rasterio.open('/vsicurl/' + u)
    except Exception: return None
    with d:
        f = max(1, px / 2.5); c0, c1, r0, r1 = col.min() - 3 * f, col.max() + 3 * f, row.min() - 3 * f, row.max() + 3 * f; w = Window(c0, r0, c1 - c0, r1 - r0); sh = (max(2, int(round((r1 - r0) / f))), max(2, int(round((c1 - c0) / f))))
        a = d.read(1, window=w, out_shape=sh, boundless=True, fill_value=fill, resampling=rasterio.enums.Resampling.nearest)
    X, Y = np.meshgrid(((col - c0) * sh[1] / (c1 - c0) - .5).astype('f4'), ((row - r0) * sh[0] / (r1 - r0) - .5).astype('f4')); k = px * sh[1] / (c1 - c0); return a, X, Y, k
def warp(a, X, Y, k): a = a.astype('f4'); a = cv2.GaussianBlur(a, (0, 0), max(.3, k * .42)) if k > 1.1 else a; return cv2.remap(a, X, Y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def qk(x, y, z): return ''.join(str((x >> i & 1) + 2 * (y >> i & 1)) for i in range(z - 1, -1, -1))
CLS = [20, 30, 40, 50, 60, 70, 80, 90, 95, 100, 10]
def one(p):
    f = f't/{p.k}.npz'
    if os.path.exists(f) and len(sys.argv) < 2: return
    T = np.zeros((LV, M, M), 'f4'); H = np.zeros((LV, M, M), 'f4'); L = np.zeros((LV, 11, M, M), 'f4'); got = 0
    for k in range(LV):
        cell = p.c * 2 * 2 ** k; la, lo = grid(p, k, M, p.c * 2); n = 128; X = (lo + 180) / 360 * n; s = np.sin(np.radians(la)); Y = (.5 - np.log((1 + s) / (1 - s)) / (4 * math.pi)) * n; S = 32768                      # tiles of zoom 7, 32768 pixels of 9.55 m wide
        px = cell / (40075016.7 / n / S * math.cos(math.radians(p.ca))); cv = np.zeros((M, M), 'f4'); wt = np.zeros((M, M), 'f4'); tp = np.zeros((M, M), 'f4')
        for ty in range(int(Y.min()), int(Y.max()) + 1):
            for tx in range(int(X.min()), int(X.max()) + 1):
                q = qk(tx, ty, 7); a = rd(B + f'mean/chm/{q}.tif', (X - tx) * S, (Y - ty) * S, px, 255, 0); b = rd(B + f'p95/chm/{q}.tif', (X - tx) * S, (Y - ty) * S, px, 255, 0)
                if a is None or b is None: continue
                A, B_ = a[0].astype('f4'), b[0].astype('f4'); ok = (A < 250) & (B_ < 250); c = np.where(ok & (B_ >= 3), np.clip(A / (.70 * np.maximum(B_, 4)), 0, 1), 0); o = ok.astype('f4'); u = warp(o, *a[1:]); cv += warp(c, *a[1:]); wt += u; tp += warp(c * B_, *a[1:]); got += 1
        T[k] = cv / np.maximum(wt, .02); H[k] = tp / np.maximum(cv, .02)
        for a0 in range(math.floor(la.min() / 3) * 3, math.floor(la.max() / 3) * 3 + 1, 3):
            for o0 in range(math.floor(lo.min() / 3) * 3, math.floor(lo.max() / 3) * 3 + 1, 3):
                nm = f"{'N' if a0 >= 0 else 'S'}{abs(a0):02d}{'E' if o0 >= 0 else 'W'}{abs(o0):03d}"; r = rd(f'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{nm}_Map.tif', (lo - o0) * 12000, (a0 + 3 - la) * 12000, cell / 9.26, 0, 1)
                if r is None: continue
                for i, c in enumerate(CLS):
                    m = r[0] == c
                    if m.any(): L[k, i] += warp(m, *r[1:])
    np.savez_compressed(f, t=(np.clip(T, 0, 1) * 255 + .5).astype('u1'), h=np.clip(H, 0, 255).astype('u1'), l=(np.clip(L, 0, 1) * 255 + .5).astype('u1')); print(p.k, got, 'trees', (T.mean((1, 2))).round(2), 'top', H[0][T[0] > .3].mean().round(1) if (T[0] > .3).any() else 0, 'classes', L[1].mean((1, 2)).round(2), flush=True)
only = sys.argv[1:]
with ThreadPoolExecutor(4) as ex: list(ex.map(one, [p for p in PL if not only or p.k in only]))
