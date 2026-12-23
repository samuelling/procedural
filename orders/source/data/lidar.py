import numpy as np, rasterio
from rasterio.warp import transform
from scipy.ndimage import map_coordinates, uniform_filter
lat0,lon0=37.7378,-119.5915; kx,ky=88144.346,110992.521
# one 1 m sheet, 260000..280000 east, 4176000..4184500 north
E0,N1=262500,4184600; W,H=16500,8800; S=np.full((H,W),np.nan,'f4')
for t in ('x26y418','x26y419','x27y418','x27y419'):
    d=rasterio.open(f'l_{t}.tif'); b=d.bounds; print(t,b,d.nodata)
    x0=max(E0,b.left+6); x1=min(E0+W,b.right-6); y1=min(N1,b.top-6); y0=max(N1-H,b.bottom+6)
    w=rasterio.windows.from_bounds(x0,y0,x1,y1,d.transform).round_offsets().round_lengths(); a=d.read(1,window=w); a[a<-1000]=np.nan
    i=int(round(N1-y1)); j=int(round(x0-E0)); S[i:i+a.shape[0],j:j+a.shape[1]]=np.where(np.isnan(a),S[i:i+a.shape[0],j:j+a.shape[1]],a)
print('missing',np.isnan(S).mean()); 
X0,Z0=-7944.,-3328.; w,h=3488,1600; s=4.
X=X0+np.arange(w)*s; Z=Z0+np.arange(h)*s; LO,LA=np.meshgrid(lon0+X/kx,lat0-Z/ky); e,n=transform('EPSG:4326','EPSG:26911',LO.ravel(),LA.ravel()); e=np.array(e).reshape(h,w); n=np.array(n).reshape(h,w)
m=np.isnan(S); F=np.where(m,0,S); F=uniform_filter(F,4)/np.maximum(uniform_filter((~m).astype('f4'),4),1e-3)
g=map_coordinates(F,[N1-n-.5,e-E0-.5],order=1).astype('f4'); bad=map_coordinates(m.astype('f4'),[N1-n-.5,e-E0-.5],order=1)>.01
# fill any hole from the 10 m map
a=np.fromfile('all8.f4','f4').reshape(2700,4300); J=(X+14600)/8; I=(Z+11200)/8; c=map_coordinates(a,np.meshgrid(I,J,indexing='ij'),order=1)
print('holes',bad.mean(),'difference to the 10 m map', np.nanmean((g-c)[~bad]), np.nanstd((g-c)[~bad])); g[bad]=c[bad]; g.astype('f4').tofile('l4.f4')
from PIL import Image
gy,gx=np.gradient(g,4.); q=np.clip((.6*gx+.6*gy+.55)/np.sqrt(gx**2+gy**2+1),0,1); Image.fromarray((q[1150:1600,700:1700]*255).astype('u1')).save('/tmp/y.png')
