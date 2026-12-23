# cuts the patches asked for out of the measured tiles; under a city the houses are taken off again
import numpy as np, tifffile, cv2, math, os, sys
from scipy.ndimage import map_coordinates
from places import P
CITY = {'watertown', 'newyork', 'hongkong', 'sanfran', 'istanbul', 'paris', 'sydney', 'cairo'}
C = {}
def cop(a, o, city):
    k = (a, o)
    if k not in C:
        f = f"cop/Copernicus_DSM_COG_10_{'N' if a >= 0 else 'S'}{abs(a):02d}_00_{'E' if o >= 0 else 'W'}{abs(o):03d}_00_DEM.tif"; t = tifffile.imread(f).astype('f4') if os.path.exists(f) else None
        if t is not None and city:
            K = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 9)); op = cv2.morphologyEx(cv2.medianBlur(t, 5), cv2.MORPH_OPEN, K); op = cv2.GaussianBlur(op, (0, 0), 1.6); w = t < .6; t = np.where(w, t, np.maximum(op, 1.2))
        C[k] = t
    return C[k]
for n, la, lo, hw, c in P:
    if n not in sys.argv[1:]: continue
    C.clear(); N = int(round(2 * hw * 1000 / c / 16)) * 16; k = np.arange(N) - N / 2 + .5; ky = 111132.; kx = 111320 * math.cos(math.radians(la)); LA = la - k * c / ky; LO = lo + k * c / kx; out = np.zeros((N, N), 'f4')
    for a in range(math.floor(LA.min()), math.floor(LA.max()) + 1):
        for o in range(math.floor(LO.min()), math.floor(LO.max()) + 1):
            t = cop(a, o, n in CITY)
            if t is None: continue
            j = np.nonzero(np.floor(LA) == a)[0]; i = np.nonzero(np.floor(LO) == o)[0]; b = cv2.blur(t, (max(1, round(c / (kx / t.shape[1]))), max(1, round(c / 30)))) if c > 45 else t
            y = (a + 1 - LA[j]) * t.shape[0] - .5; x = (LO[i] - o) * t.shape[1] - .5; Y, X = np.meshgrid(y, x, indexing='ij'); out[np.ix_(j, i)] = map_coordinates(b, [Y, X], order=1, mode='nearest')
    out.tofile(f'p_{n}.f4'); print(n, N, out.min().round(), out.max().round(), f'{(out < .9).mean():.2f} water', flush=True)
