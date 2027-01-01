# what people and rivers have made of the places: buildings, streets, water, names (Overture Maps, December 2026). First an index of where each piece of each file lies, then only those pieces
import duckdb, sys, time, os; from common import *
R = 's3://overturemaps-us-west-2/release/2026-12-16.0/'; TH = {'building': 'buildings', 'building_part': 'buildings', 'segment': 'transportation', 'water': 'base', 'land_use': 'base', 'land': 'base', 'infrastructure': 'base', 'place': 'places'}
os.makedirs('pq', exist_ok=True); os.makedirs('idx', exist_ok=True)
c = duckdb.connect(); c.execute("LOAD httpfs; LOAD spatial; SET s3_region='us-west-2'; SET threads=12; SET http_retries=8; SET http_timeout=60000; SET enable_progress_bar=false; SET memory_limit='1100MB';")
try: c.execute("SET parquet_metadata_cache=" + os.environ.get("PMC", "false"))
except Exception as e: print(e)
def index(k):
    f = f'idx/{k}.parquet'
    if not os.path.exists(f):
        t = time.time(); c.execute(f"""COPY (WITH m AS (SELECT file_name f, row_group_id g, path_in_schema p, TRY_CAST(stats_min AS DOUBLE) a, TRY_CAST(stats_max AS DOUBLE) b FROM parquet_metadata('{R}theme={TH[k]}/type={k}/*') WHERE path_in_schema LIKE 'bbox%')
          SELECT f, g, min(CASE WHEN p LIKE '%xmin' THEN a END) x0, max(CASE WHEN p LIKE '%xmax' THEN b END) x1, min(CASE WHEN p LIKE '%ymin' THEN a END) y0, max(CASE WHEN p LIKE '%ymax' THEN b END) y1 FROM m GROUP BY f, g) TO '{f}.tmp' (FORMAT parquet)"""); os.replace(f + '.tmp', f); print('index', k, c.execute(f"SELECT count(*), count(DISTINCT f) FROM '{f}'").fetchone(), round(time.time() - t), 's', flush=True)
    return f
COL = {'building': "id, height, num_floors, min_height, class, subtype, roof_shape, roof_height, roof_direction, roof_orientation, facade_color, roof_color, has_parts, is_underground, names.primary AS name, geometry",
 'building_part': "id, building_id, height, num_floors, min_height, roof_shape, roof_height, roof_direction, roof_orientation, facade_color, roof_color, geometry",
 'segment': "id, subtype, class, subclass, names.primary AS name, road_flags, rail_flags, level_rules, width_rules, geometry",
 'water': "id, subtype, class, is_intermittent, names.primary AS name, geometry", 'land_use': "id, subtype, class, surface, names.primary AS name, geometry",
 'land': "id, subtype, class, elevation, names.primary AS name, geometry", 'infrastructure': "id, subtype, class, names.primary AS name, height, geometry",
 'place': "id, names.primary AS name, names.common AS common, basic_category AS cat, taxonomy.hierarchy AS tax, confidence AS conf, operating_status AS st, brand.names.primary AS brand, addresses[1].freeform AS addr, geometry"}
def box(p, m):
    dy = m / KY; dx = m / (KX * math.cos(math.radians(p.ca))); return p.co - dx, p.ca - dy, p.co + dx, p.ca + dy
def reach(p, k):
    c = p.c; city = p.grp == 'c' or p.k in ('niagara', 'rio')
    return {'building': 512 * c * (.62 if city else .56), 'building_part': 512 * c * .62, 'segment': 512 * c * 4 / 2, 'water': 512 * c * 4, 'land_use': 512 * c * 1.05, 'land': 512 * c * 4, 'infrastructure': 512 * c * 1.05, 'place': 512 * c * .62}[k] if k != 'segment' else 512 * c * 4
def pull(p, k):
    f = f'pq/{p.k}_{k}.parquet'
    if os.path.exists(f): return
    t = time.time(); x0, y0, x1, y1 = box(p, reach(p, k)); F = [r[0] for r in c.execute(f"SELECT DISTINCT f FROM '{index(k)}' WHERE x0 < {x1} AND x1 > {x0} AND y0 < {y1} AND y1 > {y0}").fetchall()]
    W = f"bbox.xmin < {x1} AND bbox.xmax > {x0} AND bbox.ymin < {y1} AND bbox.ymax > {y0}"
    if k == 'segment': ix0, iy0, ix1, iy1 = box(p, 512 * p.c * 1.05); W += f" AND ((bbox.xmin < {ix1} AND bbox.xmax > {ix0} AND bbox.ymin < {iy1} AND bbox.ymax > {iy0}) OR class IN ('motorway','trunk','primary','secondary') OR subtype = 'rail')"
    if k == 'land': W += " AND (names.primary IS NOT NULL OR subtype IN ('sand','rock','glacier','reef') OR class IN ('beach','sand','bare_rock','scree','shingle','cliff','glacier','dune'))"
    if k == 'infrastructure': W += " AND class IN ('bridge','pier','quay','aqueduct','viaduct','cable_car','gondola','chair_lift','lighthouse','cooling','communication_tower','tower','fence','wall','city_wall','retaining_wall','dam','weir','breakwater','groyne','mast','power_tower','suspension','stop','fountain','artwork','monument','memorial','statue','ferris_wheel','windmill','wind_turbine')"
    if not F: c.execute(f"COPY (SELECT 1 AS none WHERE false) TO '{f}' (FORMAT parquet)"); return
    for tr in range(4):
        try: c.execute(f"COPY (SELECT {COL[k]} FROM read_parquet({F}, hive_partitioning=0) WHERE {W}) TO '{f}.tmp' (FORMAT parquet, COMPRESSION zstd)"); break
        except Exception as e: print(p.k, k, 'again', str(e)[:120], flush=True); time.sleep(3)
    else: return
    os.replace(f + '.tmp', f); print(p.k, k, c.execute(f"SELECT count(*) FROM '{f}'").fetchone()[0], os.path.getsize(f) >> 10, 'kB', len(F), 'files', round(time.time() - t, 1), 's', flush=True)
if __name__ == '__main__':
    ks = sys.argv[1].split(','); only = sys.argv[2:]
    for k in ks:
        for p in PL:
            if not only or p.k in only: pull(p, k)
    print('done', ks, flush=True)
