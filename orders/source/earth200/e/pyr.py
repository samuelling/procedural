# the Earth's heights every 30" (ETOPO 2022), made ready and taken apart into levels: 30", 1', 2', 4', and the rest every 8'
import numpy as np, rasterio, ctypes, sys, os, time, cv2
C = ctypes.CDLL('/home/claude/w200/codec/codec.so'); fp = ctypes.c_void_p
def ptr(a): return a.ctypes.data_as(fp)
SA = 400.                                  # the sea's depths are told more finely than they were (220)
def sq(h): return np.where(h > 0, 1500 * np.arcsinh(h / 1500), SA * np.arcsinh(h / SA)).astype('f4')
def halve(src, w, h, name, per=1, ch=1080, cw=2160):
    """src(y0, y1) gives rows; writes name_ll, name_0 (across), name_1 (down), name_2 (both)"""
    tl = np.memmap('/home/claude/w200/raw/_l.f4', 'f4', 'w+', shape=(h, w // 2)); th = np.memmap('/home/claude/w200/raw/_h.f4', 'f4', 'w+', shape=(h, w // 2))
    for y in range(0, h, ch):
        A = np.ascontiguousarray(src(y, min(h, y + ch))).astype('f4'); n = A.shape[0]; L = np.empty((n, w // 2), 'f4'); H = np.empty((n, w // 2), 'f4'); C.rows2(ptr(A), ctypes.c_long(w), ctypes.c_long(n), per, ptr(L), ptr(H)); tl[y:y + n] = L; th[y:y + n] = H
    out = [np.memmap(f'/home/claude/w200/raw/{name}_{k}.f4', 'f4', 'w+', shape=((h + 1) // 2 if k in ('ll', '0') else h // 2, w // 2)) for k in ('ll', '0', '1', '2')]
    for i, t in enumerate((tl, th)):
        for x in range(0, w // 2, cw):
            A = np.ascontiguousarray(t[:, x:x + cw]); n = A.shape[1]; L = np.empty(((h + 1) // 2, n), 'f4'); H = np.empty((h // 2, n), 'f4'); C.cols2(ptr(A), ctypes.c_long(n), ctypes.c_long(h), ptr(L), ptr(H)); out[0 if i == 0 else 1][:, x:x + n] = L; out[2 if i == 0 else 3][:, x:x + n] = H
    del tl, th; os.remove('/home/claude/w200/raw/_l.f4'); os.remove('/home/claude/w200/raw/_h.f4'); return out
if __name__ == '__main__':
    t0 = time.time(); W, H = 43200, 21600; ds = rasterio.open('/home/claude/w200/raw/etopo30.tif'); wa = np.memmap('wc3_water.u1', 'u1', 'r', shape=(H, W)); nd = np.memmap('nd1.u1', 'u1', 'r', shape=(H // 2, W // 2))
    names = set(open('wc3.done').read().split()); cov = np.zeros((60, 120), 'u1')
    for nm in names: la = int(nm[1:3]) * (1 if nm[0] == 'N' else -1); lo = int(nm[4:7]) * (1 if nm[3] == 'E' else -1); cov[(90 - la - 3) // 3, (lo + 180) // 3] = 1
    lk = np.fromfile('/home/claude/w/e/lake.f4', 'f4').reshape(1800, 3600); K = np.zeros(4)
    again = 'levels' in sys.argv; hm = np.memmap('/home/claude/w200/raw/h30.f4', 'f4', 'r+' if again else 'w+', shape=(H, W))
    for y in range(0, 0 if again else H, 1080):
        h = ds.read(1, window=((y, y + 1080), (0, W))).astype('f4'); w = wa[y:y + 1080]; c = np.kron(cov[y // 360:y // 360 + 3], np.ones((360, 360), 'u1')) > 0
        L = np.repeat(np.repeat(lk[y // 12:y // 12 + 90], 12, 0), 12, 1); q = (L > -9000) & (h < L) & ((w > 60) | (L > 100)); h[q] = L[q]; K[0] += q.sum()
        blank = np.repeat(np.repeat(nd[y // 2:y // 2 + 540], 2, 0), 2, 1) > 0; land = c & (w < 128) & ~blank; low = land & (h < 1.5) & (h > -12) & (L < -9000); K[1] += low.sum(); h[low] = 1.5                 # polders and the like stand dry
        sea = (~land) & (h < 3) & (L < -9000); K[2] += sea.sum(); h[sea] = np.minimum(h[sea], -2); hm[y:y + 1080] = h
    hm.flush(); print('ready', K, round(time.time() - t0), 's', flush=True)
    # how rough the ground is below what the levels hold: later, from the finest level
    src = lambda a, b: sq(np.asarray(hm[a:b])); w, h = W, H
    for l in range(4):
        out = halve(src, w, h, f'h{l}'); w //= 2; h //= 2; LL = out[0]; src = (lambda M: lambda a, b: np.asarray(M[a:b]))(LL); print('level', l, w, h, round(time.time() - t0), 's', [float(np.abs(o[::7, ::7]).mean().round(2)) for o in out], flush=True)
        if l: os.remove(f'/home/claude/w200/raw/h{l - 1}_ll.f4')
