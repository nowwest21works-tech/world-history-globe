import numpy as np,cv2,heapq,os
X0,X1,Y0,Y1=7202,7216,3232,3247
D=np.full(((Y1-Y0+1)*256,(X1-X0+1)*256),np.nan,np.float32)
for x in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        p=f'dem_png/{x}_{y}.png'
        if os.path.getsize(p)==0: continue
        a=cv2.imread(p,cv2.IMREAD_COLOR).astype(np.int64); v=a[...,2]*65536+a[...,1]*256+a[...,0]
        e=np.where(v<2**23,v*.01,(v-2**24)*.01); e=np.where(v==2**23,np.nan,e)
        D[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=e
np.save('dem.npy',D); print(D.shape,np.isnan(D).mean(),np.nanmin(D))
