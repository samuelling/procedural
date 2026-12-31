# how finely the land is cut by valleys: from the open terrain tiles (z 8, 512 cells), the relief between ~0.6 and 2 km in every third of a degree
import sys, os, math, numpy as np, cv2, threading, time, pickle; from concurrent.futures import ThreadPoolExecutor, as_completed
os.chdir('/home/claude/w200/pl'); sys.path.insert(0, '.'); from common import get
Z = 8; n = 2 ** Z; M = np.load('/home/claude/w200/e/wm1.npy', mmap_mode='r')          # 1: water
def lat(y): return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))
J = []
for y in range(n):
    a, b = lat(y), lat(y + 1); i0, i1 = int((90 - a) * 60), int((90 - b) * 60)
    if a > 84 or b < -84: continue
    for x in range(n):
        j0 = int(x / n * 21600); j1 = int((x + 1) / n * 21600); s = M[i0:max(i1, i0 + 1):3, j0:j1:3]
        if (s == 0).mean() > .004: J.append((x, y))
print(len(J), 'tiles with land', flush=True)
SS = [np.zeros((540, 1080)) for _ in range(4)]; CN = np.zeros((540, 1080)); lk = threading.Lock(); ok = [0, 0, 0]; t0 = time.time()
def one(t):
    x, y = t; b = get(f'https://tiles.mapterhorn.com/{Z}/{x}/{y}.webp')
    if not b: return 0
    a = cv2.imdecode(np.frombuffer(b, 'u1'), cv2.IMREAD_COLOR); 
    if a is None: return 0
    a = a.astype('f4'); h = a[..., 2] * 256 + a[..., 1] + a[..., 0] / 256 - 32768
    if h.shape != (512, 512): return 0
    la = np.array([lat(y + (i + .5) / 512) for i in range(512)]); c = 156543.034 / 2 / n * np.cos(np.radians(la)); cm = float(c.mean())
    G = lambda m: cv2.GaussianBlur(h, (0, 0), max(m / cm, .45), borderType=cv2.BORDER_REPLICATE)
    g = [h if cm > 190 else G(190), G(300), G(600), G(1200)]; B = [(g[0] - g[1]), (g[1] - g[2]), (g[2] - g[3])]; gy, gx = np.gradient(g[0]); sl = np.hypot(gx, gy) / c[:, None]
    lo = np.floor((x + (np.arange(512) + .5) / 512) / n * 1080).astype(int); li = np.minimum(539, ((90 - la) * 3).astype(int)); k = (li[:, None] * 1080 + lo[None]).ravel(); land = (h > .5).ravel()
    with lk:
        for q, v in enumerate(B + [sl]): SS[q] += np.bincount(k[land], (v.ravel()[land].astype('f8')) ** 2, 540 * 1080).reshape(540, 1080)
        CN[:] += np.bincount(k[land], None, 540 * 1080).reshape(540, 1080)
    return len(b)
with ThreadPoolExecutor(12) as ex:
    for f in as_completed([ex.submit(one, t) for t in J]):
        try: r = f.result()
        except Exception as e: r = 0; ok[2] += 1
        ok[0 if r else 1] += 1
        if (ok[0] + ok[1]) % 1000 == 0: print(ok, round(time.time() - t0), 's', flush=True)
np.savez('/home/claude/w200/fine/fine.npz', b0=SS[0], b1=SS[1], b2=SS[2], sl=SS[3], n=CN); print('done', ok, round(time.time() - t0))
