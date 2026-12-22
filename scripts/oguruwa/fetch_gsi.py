import math,os,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
def t(lo,la,z): 
    n=2**z; return int((lo+180)/360*n), int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
def get(a):
    layer,z,x,y,ext=a; p=f'{layer}/{x}_{y}.{ext}'
    if os.path.exists(p): return 'have'
    os.makedirs(layer,exist_ok=True)
    for i in range(3):
        try:
            d=urllib.request.urlopen(f'https://cyberjapandata.gsi.go.jp/xyz/{layer}/{z}/{x}/{y}.{ext}',timeout=30).read(); open(p,'wb').write(d); time.sleep(.05); return 'ok'
        except urllib.error.HTTPError as e:
            if e.code==404: open(p,'wb').close(); return '404'
        except Exception: time.sleep(2)
    return 'fail'
def run(layer,z,ext,w,s,e,n):
    x0,y0=t(w,n,z);x1,y1=t(e,s,z)
    J=[(layer,z,x,y,ext) for x in range(x0,x1+1) for y in range(y0,y1+1)]
    from collections import Counter
    with ThreadPoolExecutor(4) as ex: print(layer,z,(x0,x1,y0,y1),Counter(ex.map(get,J)),flush=True)
if __name__=='__main__':
    run('dem_png',13,'png',136.52,34.90,137.12,35.46)
    for l in (1,2): run(f'experimental_landformclassification{l}',14,'geojson',136.55,34.98,137.03,35.42)
