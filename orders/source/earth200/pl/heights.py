# measured ground of the places, four nested squares of 512 cells each, from Mapterhorn's tiles (the best open survey of every country; bare ground)
import sys; from common import *; import cv2; from concurrent.futures import ThreadPoolExecutor
os.makedirs('tiles', exist_ok=True); os.makedirs('h', exist_ok=True)
def tile(z, x, y):
    f = f'tiles/{z}_{x}_{y}.webp'
    if os.path.exists(f): b = open(f, 'rb').read()
    else:
        b = get(f'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp') or b''; open(f + f'.{threading.get_ident()}', 'wb').write(b); os.replace(f + f'.{threading.get_ident()}', f)
    if not b: return None
    a = cv2.imdecode(np.frombuffer(b, 'u1'), cv2.IMREAD_COLOR).astype('f8'); return (a[..., 2] * 256 + a[..., 1] + a[..., 0] / 256 - 32768).astype('f4')
def sample(la, lo, cell):      # la, lo: 1-d; the picture of heights there, averaged over a cell
    lam = float(np.mean(la)); z = min(17, max(5, math.ceil(math.log2(156543.034 * math.cos(math.radians(lam)) / 2 / (cell * .75)))))
    while True:
        n = 2 ** z; X = (lo + 180) / 360 * n * 512; s = np.sin(np.radians(la)); Y = (.5 - np.log((1 + s) / (1 - s)) / (4 * math.pi)) * n * 512; m = 8; x0, x1 = int(X.min() - m) // 512, int(X.max() + m) // 512; y0, y1 = int(Y.min() - m) // 512, int(Y.max() + m) // 512
        J = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]; T = list(ex.map(lambda t: tile(z, t[0] % n, t[1]), J)); ok = sum(t is not None for t in T)
        if ok == len(J) or z <= 11: break
        z -= 1                                    # no such fine survey here: the next coarser one
    A = np.zeros(((y1 - y0 + 1) * 512, (x1 - x0 + 1) * 512), 'f4')
    for (x, y), t in zip(J, T):
        if t is not None: A[(y - y0) * 512:(y - y0) * 512 + 512, (x - x0) * 512:(x - x0) * 512 + 512] = t if t.shape == (512, 512) else cv2.resize(t, (512, 512))
    px = 156543.034 * math.cos(math.radians(lam)) / 2 / n; k = cell / px
    if k > 1.2: A = cv2.GaussianBlur(A, (0, 0), k * .42)
    Xi, Yi = np.meshgrid((X - x0 * 512 - .5).astype('f4'), (Y - y0 * 512 - .5).astype('f4')); return cv2.remap(A, Xi, Yi, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), z, ok / len(J)
ex = ThreadPoolExecutor(16); only = sys.argv[1:]
for p in PL:
    if only and p.k not in only: continue
    f = f'h/{p.k}.npy'
    if os.path.exists(f) and not only: continue
    out = np.zeros((LV, N, N), 'f4'); nt = []
    for k in range(LV): la, lo = grid(p, k); out[k], z, ok = sample(la, lo, p.c * 2 ** k); nt.append((z, round(ok, 2)))
    np.save(f, out); print(p.k, p.ca, p.co, nt, [f'{a.min():.0f}..{a.max():.0f}' for a in out], flush=True)
