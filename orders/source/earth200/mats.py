# scanned surfaces (Poly Haven, CC0) made ready: m/<name>.webp colour (as its square root), m/<name>_h.webp height; the mean colour is brought near the one the world's rules expect
import json, os, sys, numpy as np, cv2, subprocess, concurrent.futures as cf
L = {  # name: (scan, mean colour wanted in thousandths or None, how far towards it, size)
 'leaves': ('Ground023', (125, 90, 58), .6, 1024), 'moss': ('Moss001', (52, 78, 24), .6, 1024), 'stones': ('gray_rocks', (170, 158, 140), .7, 1024), 'grass': ('Grass004', (70, 84, 36), 1, 1024), 'needles': ('Ground042', (98, 74, 50), .9, 1024), 'soil': ('dry_ground_rocks', (330, 285, 220), .7, 1024),
 'gravel': ('ganges_river_pebbles', (300, 275, 230), .6, 1024), 'granite': ('Rock026', None, 0, 1024), 'limestone': ('Rock023', None, 0, 1024), 'sandstone': ('cliff_side', None, 0, 1024), 'basalt': ('Rock020', None, 0, 1024),
 'snow': ('snow_02', None, 0, 1024), 'b_furrow': ('bark_willow', None, 0, 1024), 'b_scale': ('pine_bark', None, 0, 1024), 'b_smooth': ('bark_platanus', None, 0, 1024), 'b_string': ('japanese_cedar_bark', None, 0, 1024),
 'b_deep': ('Bark001', None, 0, 1024), 'b_ridge': ('bark_willow_02', None, 0, 1024), 'b_fine': ('Bark002', None, 0, 1024), 'b_flake': ('Bark006', None, 0, 1024), 'b_plate': ('Bark004', None, 0, 1024),
 'b_moss': ('jolcham_oak_bark_01', None, 0, 1024), 'b_patch': ('chinese_hackberry_bark', None, 0, 1024), 'b_palm': ('palm_tree_bark', None, 0, 1024), 'b_peel': ('Bark009', None, 0, 1024),
 'plaster': ('white_stucco_02', None, 0, 1024), 'brick': ('red_brick_03', None, 0, 1024), 'stone': ('large_sandstone_blocks_01', None, 0, 1024), 'concrete': ('concrete_wall_008', None, 0, 1024), 'tiles': ('clay_roof_tiles_02', None, 0, 1024), 'slate': ('roof_slates_02', None, 0, 1024), 'asphalt': ('asphalt_02', None, 0, 1024), 'paving': ('concrete_pavement', None, 0, 1024) }
QC = {k: (66, 56) for k in ('b_scale', 'b_string', 'b_deep', 'b_ridge', 'b_fine', 'b_flake', 'b_plate', 'b_moss', 'b_patch', 'b_palm', 'b_peel')}      # (the barks that came last had to fit)
def cur(u): return subprocess.run(['curl', '-sfL', '--retry', '4', u], capture_output=True).stdout
def one(k):
    n, want, f, s = L[k]
    if n[0].isupper(): return acg(k)
    J = f'mraw/{n}.json'
    if not os.path.exists(J): open(J, 'wb').write(cur('https://api.polyhaven.com/files/' + n))
    j = json.load(open(J)); P = {}
    for a, w in (('Diffuse', 'c'), ('Displacement', 'h'), ('AO', 'o'), ('nor_gl', 'n')):
        if a not in j: continue
        F = f'mraw/{n}_{w}.jpg'
        if not os.path.exists(F): open(F, 'wb').write(cur(j[a]['1k']['jpg']['url']))
        P[w] = cv2.resize(cv2.imread(F, cv2.IMREAD_COLOR), (1024, 1024), interpolation=cv2.INTER_AREA)
    c = (P['c'][..., ::-1].astype('f4') / 255) ** 2.2
    return done(k, c, P)
def acg(k):
    n = L[k][0]; D = f'mraw/{n}'
    if not os.path.exists(D): b = cur(f'https://ambientcg.com/get?file={n}_1K-JPG.zip'); import io, zipfile; zipfile.ZipFile(io.BytesIO(b)).extractall(D)
    R = lambda x: cv2.resize(cv2.imread(f'{D}/{n}_1K-JPG_{x}.jpg', cv2.IMREAD_COLOR), (1024, 1024), interpolation=cv2.INTER_AREA)
    P = {'c': R('Color'), 'h': R('Displacement')}; return done(k, (P['c'][..., ::-1].astype('f4') / 255) ** 2.2, P)
def level(k, c, h):      # a bark without bands: no row darker or deeper than the others, no broad swell in its depth, so that one does not see where it comes again
    if k[:2] != 'b_' or k == 'b_palm': return c, h
    if k == 'b_string': # its one ring round the trunk is laid over with bark from lower down
        w = np.clip(np.minimum(np.arange(1024) - 168, 262 - np.arange(1024)) / 14, 0, 1)[:, None]; j = (np.arange(1024) + 330) % 1024; h = h * (1 - w) + h[j] * w; c = c * (1 - w[..., None]) + c[j] * w[..., None]
    B = lambda a, s: cv2.GaussianBlur(np.tile(a, (3, 3) + (1,) * (a.ndim - 2)), (0, 0), s)[1024:2048, 1024:2048]
    h = h - h.mean(1, keepdims=True); h = h - .85 * B(h.astype('f4'), 70); r = c.mean((1, 2), keepdims=True); c = c * (r.mean() / r); l = B(c.mean(-1).astype('f4'), 110)[..., None]; return c * (l.mean() / l) ** .7, h
def done(k, c, P):
    n, want, f, s = L[k]; m = c.mean((0, 1)); h = P['h'].astype('f4').mean(-1) if 'h' in P else c.mean(-1) * 255
    if want: c = c * (np.array(want) / 1000 / m) ** f
    c, h = level(k, c, h)
    lo, hi = np.percentile(h, [1, 99]); h = np.clip((h - lo) / max(hi - lo, 1) * 235 + 10, 0, 255)
    cv2.imwrite(f'm/{k}.webp', (np.sqrt(np.clip(c, 0, 1)) * 255 + .5).astype('u1')[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, QC.get(k, (86, 86))[0]]); cv2.imwrite(f'm/{k}_h.webp', h.astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, QC.get(k, (86, 86))[1]])
    cm = c.mean((0, 1)); return k, n, [round(float(v), 3) for v in cm], os.path.getsize(f'm/{k}.webp'), os.path.getsize(f'm/{k}_h.webp')
if __name__ == '__main__':
    M = {}
    with cf.ThreadPoolExecutor(6) as ex:
        for r in ex.map(lambda k: one(k), [k for k in L if len(sys.argv) < 2 or k in sys.argv]): print(*r[:5]); M[r[0]] = r[2]
    if len(sys.argv) < 2: json.dump(M, open('data/mats.json', 'w'))
