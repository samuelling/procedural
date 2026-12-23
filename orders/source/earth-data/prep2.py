# how rough the ground is under the 2.5' map: spread of the 1' heights about a smooth surface, for every 20' cell, as a power of two
import numpy as np, tifffile, cv2
h = np.maximum(tifffile.imread('etopo60.tif').astype('f4'), -200); s = cv2.GaussianBlur(h, (0, 0), 4); v = cv2.resize((h - s) ** 2, (1080, 540), interpolation=cv2.INTER_AREA); r = np.log2(1 + np.sqrt(v)); r.astype('f4').tofile('g_rough.f4'); print(r.min(), r.max(), r.mean())
g = np.fromfile('g_h.f4', 'f4').reshape(4320, 8640)
def at(la, lo): return g[int((90 - la) * 24), int((lo + 180) * 24)], 2 ** r[int((90 - la) * 3), int((lo + 180) * 3)] - 1
for n, la, lo in (('smoky', 35.6, -83.5), ('yosemite', 37.7, -119.5), ('grindelwald', 46.6, 8), ('amazon', -3.1, -60.1), ('serengeti', -2.3, 34.8), ('tuscany', 43.3, 11.3), ('everest', 28, 86.9), ('taiga', 60, 100), ('watertown', 42.37, -71.18)): print(n, at(la, lo))
