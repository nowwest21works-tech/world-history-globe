"""第1章「波の音が届いた貝塚」の地図 public/chapter/oguruwa.webp と町のデータを作る。
作業フォルダ（国土地理院タイルを取得した場所）で実行する:  python3 build.py <リポジトリ>
入力: 標高タイル dem_png(z13)、地形分類タイル（自然・人工, z14）、市区町村界（国土数値情報 N03 を GeoJSON にしたもの）
R … 海とつながる最小の海面の高さ（0.05m刻み。0=いまの海、255=12mより上）
G … 土地の成り立ち ×30（1 山地・丘陵 2 台地 3 低地 4 微高地 5 干拓地 6 埋立地など 7 川・池）
B … 陰影
"""
import cv2, glob, json, math, os, subprocess, sys
import numpy as np
from PIL import Image
OUT = sys.argv[1]
D = np.load("dem.npy"); H, W = D.shape
F = np.frombuffer(subprocess.run(["./flood", str(W), str(H)], input=D.tobytes(), capture_output=True).stdout, np.uint8).reshape(H, W)
N = 2 ** 13; TX, TY = 7202, 3232
def px(lo, la):
    return ((lo + 180) / 360 * N - TX) * 256, ((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * N - TY) * 256
CLS = {1: [10101,11201,11202,11203,11204,1010101,10202,10204,2010201,10205,10206,10401,10402,10403,10404,10406,10407,3010101],
       2: [10301,10302,10303,10304,10305,10306,10307,10308,10310,10312,10314,10508,2010101,10601,2010301],
       3: [10701,10702,10705,3030101,10703,10804,3030201,10704,3040201,3040202,3040301,10501,10502,3020101],
       4: [10503,3040101,10504,10505,10512,3050101,10506,10507,10801],
       7: [10805,10806,10901,10903,5010201,10802,10803,10807,10808], 6: [10904,5010301]}
C2 = {str(c): k for k, v in CLS.items() for c in v}
nat = np.zeros((H, W), np.uint8); art = np.zeros((H, W), np.uint8)
def paint(layer, img, f):
    for p in sorted(glob.glob(f"experimental_landformclassification{layer}/*.geojson")):
        s = open(p).read()
        if not s: continue
        for q in json.loads(s)["features"]:
            k = f(str(q["properties"].get("code")))
            g = q["geometry"]
            if not k or g["type"] not in ("Polygon", "MultiPolygon"): continue
            for poly in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]):
                a = [np.round(np.array([px(*c[:2]) for c in r])).astype(np.int32) for r in poly]
                cv2.fillPoly(img, a, k)
paint(1, nat, lambda c: C2.get(c, 0))
RECL = {"11008": 5, "4010101": 5}; FILL = {"11004","11005","11006","11007","11014","4010201"}
paint(2, art, lambda c: RECL.get(c) or (6 if c in FILL else 0))
cls = nat.copy()
cls[art == 5] = 5
cls[(art == 6) & np.isin(nat, (0, 6))] = 6   # 川の堤防や丘の造成は埋立地に数えない
cls[(cls == 0) & ~np.isnan(D)] = 0
cls[np.isnan(D)] = 0
e = np.nan_to_num(D, nan=0); e = cv2.GaussianBlur(e, (0, 0), 1.2)
gx = cv2.Sobel(e, cv2.CV_32F, 1, 0, ksize=3) / 8 / 15; gy = cv2.Sobel(e, cv2.CV_32F, 0, 1, ksize=3) / 8 / 15
sh = np.clip(178 - 420 * (gx + gy) * .7, 70, 250).astype(np.uint8)
x0, x1, y0, y1 = 256, 3200, 256, 3456
sl = np.s_[y0:y1:2, x0:x1:2]
im = np.dstack([F[sl], cls[sl] * 30, (cv2.blur(sh, (2, 2))[sl] // 6) * 6])
Image.fromarray(im).save(f"{OUT}/public/chapter/oguruwa.webp", lossless=True, quality=100, method=6)
print(im.shape, os.path.getsize(f"{OUT}/public/chapter/oguruwa.webp"), np.bincount(cls[sl].ravel()))
LV = 50  # 2.5m
towns = []
for p in sorted(glob.glob("city/*.json")):
    m = np.zeros((H, W), np.uint8); name = None; pts = []
    for q in json.load(open(p))["features"]:
        pr = q["properties"]; name = (pr.get("N03_004") if pr.get("N03_003") in (None, "", "名古屋市") or not str(pr.get("N03_003")).endswith("市") else pr["N03_004"])
        g = q["geometry"]
        for poly in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]):
            a = [np.round(np.array([px(*c[:2]) for c in r])).astype(np.int32) for r in poly]; pts += a
            cv2.fillPoly(m, a, 1)
    if name == "大垣市":  # 飛び地（上石津・墨俣）をのぞき、市街のある部分だけを数える
        cx, cy = map(int, px(136.6129, 35.3595)); m2 = np.zeros((H + 2, W + 2), np.uint8); m3 = m.copy()
        cv2.floodFill(m3, m2, (cx, cy), 2); m = (m3 == 2).astype(np.uint8); name = "大垣市（中心部）"
        a = [q for q in pts if cv2.pointPolygonTest(q.reshape(-1, 1, 2), (cx, cy), False) >= 0]; pts = a
    al = np.vstack(pts); inside = ((al[:, 0] >= x0) & (al[:, 0] < x1) & (al[:, 1] >= y0) & (al[:, 1] < y1)).mean()
    b = (m > 0) & ~np.isnan(D); n = b.sum()
    c = np.bincount(cls[b], minlength=8)[:8] / n
    ys, xs = np.nonzero(b)
    r = dict(code=os.path.basename(p)[:5], name=name, sea=round(float((F[b] <= LV).mean()) * 100),
        hill=round(c[1] * 100), terrace=round(c[2] * 100), low=round((c[3] + c[4]) * 100), made=round((c[5] + c[6]) * 100),
        box=[round(float(v), 4) for v in ((xs.min() - x0) / (x1 - x0), (ys.min() - y0) / (y1 - y0), (xs.max() - x0) / (x1 - x0), (ys.max() - y0) / (y1 - y0))])
    print(r["name"], "範囲内%.2f 未分類%.2f" % (inside, c[0]), r)
    if inside > .98 and c[0] < .08: towns.append(r)
json.dump(dict(bounds=dict(x0=(TX * 256 + x0) / (N * 256), x1=(TX * 256 + x1) / (N * 256), y0=(TY * 256 + y0) / (N * 256), y1=(TY * 256 + y1) / (N * 256)), seaLevel=2.5, towns=towns), open(f"{OUT}/src/data/oguruwa-map.json", "w"), ensure_ascii=False, indent=1)
