"""「近くの貝塚へ」の地図 public/chapter/aichi.webp（愛知の海沿い全体、約60m格子）を作る。
国土地理院タイルを置く作業フォルダで実行する:  python3 wide.py <リポジトリ>   （fetch_gsi.py と flood を同じ所に置く）
R … 海とつながる最小の海面の高さ（0.05m刻み。0=いまの海、255=12mより上） G … 0（成り立ちは入れない） B … 陰影
"""
import cv2, json, os, subprocess, sys
import numpy as np
from PIL import Image
from fetch_gsi import run
OUT = sys.argv[1]
run("dem_png", 13, "png", 136.53, 34.55, 137.53, 35.46)
X0, X1, Y0, Y1, S, N = 7202, 7225, 3232, 3257, 4, 8192
D = np.full(((Y1 - Y0 + 1) * 256, (X1 - X0 + 1) * 256), np.nan, np.float32)
for x in range(X0, X1 + 1):
    for y in range(Y0, Y1 + 1):
        p = f"dem_png/{x}_{y}.png"
        if not os.path.exists(p): print("なし", p); continue
        if os.path.getsize(p) == 0: continue
        a = cv2.imread(p).astype(np.int64); v = a[..., 2] * 65536 + a[..., 1] * 256 + a[..., 0]
        e = np.where(v < 2**23, v * .01, (v - 2**24) * .01); e = np.where(v == 2**23, np.nan, e)
        D[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = e
H, W = D.shape
F = np.frombuffer(subprocess.run(["./flood", str(W), str(H)], input=D.tobytes(), capture_output=True).stdout, np.uint8).reshape(H, W)
e = cv2.GaussianBlur(np.nan_to_num(D, nan=0), (0, 0), 2)
gx = cv2.Sobel(e, cv2.CV_32F, 1, 0, ksize=3) / 8 / 15; gy = cv2.Sobel(e, cv2.CV_32F, 0, 1, ksize=3) / 8 / 15
sh = cv2.blur(np.clip(178 - 420 * (gx + gy) * .7, 70, 250).astype(np.uint8), (4, 4))
x0, x1, y0, y1 = 256, W, 256, H
R = F[y0:y1:S, x0:x1:S]
Image.fromarray(np.dstack([R, np.zeros_like(R), (sh[y0:y1:S, x0:x1:S] // 8) * 8])).save(f"{OUT}/public/chapter/aichi.webp", lossless=True, quality=100, method=6)
print(R.shape, os.path.getsize(f"{OUT}/public/chapter/aichi.webp"))
json.dump(dict(w=R.shape[1], h=R.shape[0], x0=(X0 * 256 + x0) / (N * 256), x1=(X0 * 256 + x1) / (N * 256), y0=(Y0 * 256 + y0) / (N * 256), y1=(Y0 * 256 + y1) / (N * 256)), open(f"{OUT}/src/data/aichi-map.json", "w"), indent=1)
