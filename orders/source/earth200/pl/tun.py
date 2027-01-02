# which lines of water run underground (the source's own tags): python3 tun.py [places] -> tun/<k>.json
import sys, json, time; from ov import *
os.makedirs('tun', exist_ok=True)
for p in PL:
    if len(sys.argv) > 1 and p.k not in sys.argv[1:]: continue
    f = f'tun/{p.k}.json'
    if os.path.exists(f): continue
    t = time.time(); x0, y0, x1, y1 = box(p, reach(p, 'water')); F = [r[0] for r in c.execute(f"SELECT DISTINCT f FROM '{index('water')}' WHERE x0 < {x1} AND x1 > {x0} AND y0 < {y1} AND y1 > {y0}").fetchall()]
    W = f"bbox.xmin < {x1} AND bbox.xmax > {x0} AND bbox.ymin < {y1} AND bbox.ymax > {y0} AND class IN ('river','stream','canal','drain','ditch')"
    if not F: json.dump([], open(f, 'w')); continue
    for tr in range(4):
        try: r = c.execute(f"SELECT id, class, names.primary, CAST(source_tags AS VARCHAR) FROM read_parquet({F}, hive_partitioning=0) WHERE {W} AND source_tags IS NOT NULL AND (CAST(source_tags AS VARCHAR) LIKE '%tunnel%' OR CAST(source_tags AS VARCHAR) LIKE '%layer=-%' OR CAST(source_tags AS VARCHAR) LIKE '%underground%' OR CAST(source_tags AS VARCHAR) LIKE '%penstock%')").fetchall(); break
        except Exception as e: print(p.k, 'again', str(e)[:200], flush=True); time.sleep(3)
    else: continue
    json.dump(r, open(f, 'w')); print(p.k, len(r), round(time.time() - t, 1), 's', flush=True)
print('done', flush=True)
