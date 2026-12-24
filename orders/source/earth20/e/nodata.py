# open sea that the survey of land cover left blank inside its own tiles: neither water nor anything else is noted there, ETOPO has it below the sea, and the sea reaches it. -> nd1.u1 (1')
import numpy as np, cv2, rasterio, time
t = time.time(); H, W = 10800, 21600; N = ('tree', 'shrub', 'crop', 'built', 'bare', 'snow', 'water', 'wet', 'moss', 'mangrove'); A = {n: np.memmap(f'wc1_{n}.u1', 'u1', 'r', shape=(H, W)) for n in N}; ds = rasterio.open('../raw/etopo30.tif'); K = np.zeros((H, W), 'u1'); h8 = np.empty((1350, 2700), 'f4')
for y in range(0, H, 1080):
    s = np.zeros((1080, W), 'u2')
    for n in N: s += A[n][y:y + 1080]
    h = cv2.resize(ds.read(1, window=((2 * y, 2 * y + 2160), (0, 2 * W))).astype('f4'), (W, 1080), interpolation=cv2.INTER_AREA); K[y:y + 1080] = (s <= 2) & (h < .5); h8[y // 8:y // 8 + 135] = cv2.resize(h, (2700, 135), interpolation=cv2.INTER_AREA)
n, lab = cv2.connectedComponents((h8 < 0).astype('u1'), connectivity=8); sea = np.zeros(n, bool)
for la, lo in ((0, -20), (35, 18), (43, 34), (58, 20), (60, -85), (20, 38), (27, 51), (40, 135), (66, 38), (27, -111), (75, 0), (-70, -30), (45, -62), (15, 115), (-12, 130), (55, -5), (0, 170), (0, -170), (20, -179)): sea[lab[int((90 - la) * 7.5), int((lo + 180) * 7.5)]] = True
sea[0] = False; O = cv2.dilate(sea[lab].astype('u1'), np.ones((5, 5), 'u1')); K &= cv2.resize(O, (W, H), interpolation=cv2.INTER_NEAREST); K.tofile('nd1.u1'); print('blank sea', K.mean(), round(time.time() - t), 's')
