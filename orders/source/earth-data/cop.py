import os, math, subprocess
from places import P
from concurrent.futures import ThreadPoolExecutor
T = set()
for n, la, lo, hw, c in P:
    dy = hw / 111.0 + .02; dx = hw / (111.3 * math.cos(math.radians(la))) + .02
    for a in range(math.floor(la - dy), math.floor(la + dy) + 1):
        for o in range(math.floor(lo - dx), math.floor(lo + dx) + 1): T.add((a, o))
def nm(a, o): return f"Copernicus_DSM_COG_10_{'N' if a >= 0 else 'S'}{abs(a):02d}_00_{'E' if o >= 0 else 'W'}{abs(o):03d}_00_DEM"
os.makedirs('cop', exist_ok=True)
def get(t):
    k = nm(*t); f = f'cop/{k}.tif'
    if not os.path.exists(f): subprocess.run(['curl', '-s', '-f', '--retry', '3', '-o', f + '.part', f'https://copernicus-dem-30m.s3.amazonaws.com/{k}/{k}.tif']); os.path.exists(f + '.part') and os.replace(f + '.part', f)
    return os.path.exists(f)
with ThreadPoolExecutor(8) as ex: r = list(ex.map(get, sorted(T)))
print(len(T), 'tiles', sum(r), 'there', sum(os.path.getsize('cop/' + f) for f in os.listdir('cop')) >> 20, 'MB')
