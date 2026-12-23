#!/bin/bash
cd /home/claude/w/e; g() { [ -s "$2" ] || curl -s -f -L --retry 3 -m 1500 -o "$2.part" "$1" && [ -s "$2.part" ] && mv "$2.part" "$2"; ls -la "$2" 2>/dev/null | awk '{print $5,$9}' >> get.log; }
g https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/60s/60s_surface_elev_gtif/ETOPO_2022_v1_60s_N90W180_surface.tif etopo60.tif &
g https://crudata.uea.ac.uk/cru/data/hrg/tmc/grid_10min_tmp.dat.gz tmp.gz &
g https://crudata.uea.ac.uk/cru/data/hrg/tmc/grid_10min_pre.dat.gz pre.gz &
g https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/lola_gdr/cylindrical/img/ldem_16.img moon16.img &
g https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/mgsl_300x/meg016/megt90n000eb.img mars16.img &
g https://esa-worldcover.s3.eu-central-1.amazonaws.com/esa_worldcover_grid.geojson wcgrid.json &
wait; echo done >> get.log
