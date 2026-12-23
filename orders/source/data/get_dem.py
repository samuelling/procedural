import rasterio, numpy as np, os
from rasterio.windows import from_bounds
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_HTTP_MAX_RETRY='5', GDAL_HTTP_RETRY_DELAY='2')
u='/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/n38w120/USGS_13_n38w120.tif'
with rasterio.open(u) as d:
    print(d.crs, d.res, d.shape, d.bounds, d.dtypes, d.block_shapes)
    w=from_bounds(-119.70,37.66,-119.42,37.80,d.transform); a=d.read(1,window=w); t=d.window_transform(w)
    print(a.shape,a.min(),a.max(),t); np.save('/home/claude/w/data/yose13.npy',a.astype('f4'))
