"""「気候と海面」モードの地図データ public/climate/layers.webp を作る。

  python3 scripts/build-climate-texture.py <earth-topography-10arcmin.nc> <ne_10m_land.geojson>

入力:
  - ETOPO1（NOAA。パブリックドメイン）の10分格子版
    https://github.com/fatiando-data/earth-topography-10arcmin （CC-BY 4.0, doi:10.5281/zenodo.5882203）
  - Natural Earth 1:10m land（パブリックドメイン）
出力（4096x2048 の正距円筒図法。1枚の画像の3つの色に別々の情報を入れる）:
  R … 海底の高さ。いまの海だけ。(標高+150)/150*240。いまの陸地は 255
  G … 氷床が消えた年代（模式図。手描きの範囲を年代の間で補間）。0 は氷床なし
  B … 緑のサハラの範囲（模式図）
依存: numpy opencv-python netCDF4 pillow
"""
import json, sys
import cv2, netCDF4, numpy as np

W, H = 4096, 2048
SS = 2  # 海岸線を描くときだけ細かくする

nc = netCDF4.Dataset(sys.argv[1])
topo = np.asarray(nc["topography"][:], np.float32)[::-1]  # 北が上
xs = (np.arange(W, dtype=np.float32) + 0.5) / W * 2160
ys = (np.arange(H, dtype=np.float32) + 0.5) / H * 1080
mx, my = np.meshgrid(xs, ys)
elev = cv2.remap(topo, mx, my, cv2.INTER_CUBIC)

def px(ring, s=1):
    a = np.asarray(ring, np.float64)[:, :2]
    return np.round(np.stack([(a[:, 0] + 180) / 360 * W * s, (90 - a[:, 1]) / 180 * H * s], 1)).astype(np.int32)

land = np.zeros((H * SS, W * SS), np.uint8)
for f in json.load(open(sys.argv[2]))["features"]:
    g = f["geometry"]
    for poly in g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]:
        one = [px(r, SS) for r in poly]
        cv2.fillPoly(land, one, 255)
land = cv2.resize(land, (W, H), interpolation=cv2.INTER_AREA) > 127
lat = 90 - (np.arange(H) + 0.5) / H * 180
lng = (np.arange(W) + 0.5) / W * 360 - 180
LNG, LAT = np.meshgrid(lng, lat)
land |= (LNG > 46) & (LNG < 56) & (LAT > 36) & (LAT < 48)  # カスピ海は海とつながらないので動かさない
land |= LAT < -60  # 南極周辺は動かさない
R = np.where(land, 255, np.clip((np.minimum(elev, 0) + 150) / 150 * 240, 0, 240)).astype(np.uint8)

# ── 氷床（模式図）: 年代（何千年前）→ 範囲 ──
NA = {
    21: [[(-124,47.3),(-120,48),(-114,48.5),(-108,48.5),(-102,47),(-98,43.2),(-94,42.6),(-90,43.4),(-89,40),(-86,39.4),(-83,39.3),(-80,41),(-76,41.4),(-74,40.7),(-70,41.2),(-66,43),(-60,44.5),(-53,45.5),(-52,48),(-55,53),(-60,58),(-62,62),(-61,66),(-66,70),(-73,74),(-75,78),(-67,81),(-62,82.5),(-75,83.3),(-95,81.5),(-105,79.5),(-118,77.5),(-125,74),(-126,71.5),(-134,69.7),(-137,68.5),(-134,65),(-131,62.5),(-136,61.8),(-141,62.5),(-150,63.3),(-156,61.5),(-160,58.5),(-164,55),(-158,55),(-150,58),(-143,59.3),(-137,57.8),(-133.5,54.5),(-130,51),(-127.5,49.5),(-125.5,48.2)]],
    14: [[(-112,52),(-106,49.5),(-100,47.5),(-96,45),(-91,46),(-87,45.5),(-83,44),(-78,44.5),(-72,45.5),(-67,47),(-62,49.5),(-57,51),(-57,54),(-61,59),(-64,63),(-63,66),(-68,70),(-75,74),(-78,78),(-70,81),(-75,82.8),(-95,81),(-105,78.5),(-115,76),(-122,73),(-124,70),(-126,67.5),(-124,63),(-120,58),(-115,54.5)],
         [(-123,50),(-120,51),(-121,55),(-126,59),(-132,61),(-142,61.5),(-150,61.5),(-150,59.5),(-142,59.6),(-136,58),(-130,54),(-126,51)]],
    11.5: [[(-111,60),(-104,56),(-98,52.5),(-92,49.5),(-86,48.7),(-80,48),(-73,48.5),(-66,51),(-61,54),(-63,59),(-66,62),(-66,67),(-70,71),(-78,73.5),(-88,73),(-97,71),(-108,69),(-115,66.5),(-115,63)]],
    8.5: [[(-95,60),(-90,56.5),(-83,54.5),(-76,53),(-68,54),(-66,57.5),(-71,61),(-76,64),(-68,67),(-74,70.5),(-84,69),(-92,65.5)]],
    6.8: [],
}
EU = {
    21: [[(-10.5,51.5),(-6,51.7),(-3,51.8),(0.3,53),(3,54.5),(7,55.5),(9.3,55.6),(10,53.8),(12,52.3),(15,51.9),(18,52.3),(22,53.5),(26,54.5),(30,55.3),(34,57),(38,59.3),(42,61.5),(46,64),(50,67),(56,69),(62,70.5),(68,73),(72,76),(75,79),(62,82),(45,82.3),(25,81.8),(10,80.5),(9,77.5),(16,73.5),(15,70.5),(8,66),(3,62.5),(-2,61.5),(-7,59.5),(-10,57),(-11,54)]],
    14: [[(5,59),(7.5,57.8),(12,57.3),(14,56),(20,57),(24,58.5),(29,60),(34,62.5),(37,65),(39,67.5),(34,69.5),(27,71.2),(18,70.3),(11,66),(5,62)],
         [(12,77),(30,76),(45,77.5),(60,78),(62,81),(25,81)]],
    11.5: [[(6,60),(9,59),(14,59.3),(19,59.7),(23,60.5),(28,62),(30,64.5),(28,67.5),(24,70),(17,69),(12,66),(7,62.5)]],
    9.7: [],
}
OTHERS = [
    ({21: [[(-75.5,-42),(-72.3,-39),(-71,-42),(-70.5,-47),(-70,-51),(-68,-54.5),(-70,-56),(-75.5,-52),(-76,-47)]], 13: []}),
    ({21: [[(5.8,45),(7,47),(10,47.9),(13,47.6),(14.5,47),(12,46),(9,45.7)]], 14: []}),
    ({21: [[(-25,65.5),(-22,63),(-18,62.8),(-13,64.5),(-14,66.7),(-19,67.2),(-24,66.8)]], 11: []}),
]
rng = np.random.default_rng(7)
def noise(cells):
    n = rng.standard_normal((cells, cells * 2)).astype(np.float32)
    n[:, -1] = n[:, 0]
    return cv2.resize(n, (W, H), interpolation=cv2.INTER_CUBIC)
WOB = noise(40) * 9 + noise(110) * 5 + noise(260) * 3  # 縁を自然に見せるゆらぎ（画素）

def year_of(ka):
    return 1950 - ka * 1000
Y0, Y1 = year_of(21), year_of(6.8)
def code(y):
    return 45 + (y - Y0) / (Y1 - Y0) * 205

def mask(polys):
    m = np.zeros((H, W), np.uint8)
    for p in polys:
        cv2.fillPoly(m, [px(p)], 255)
    if polys:
        c = np.cos(np.radians(LAT)).astype(np.float32)
        d = cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(255 - m, cv2.DIST_L2, 5)
        m = ((cv2.GaussianBlur(d, (0, 0), 6) + WOB) > 0).astype(np.uint8) * 255
    return m

ice = np.zeros((H, W), np.float32)
for sheet in [NA, EU, *OTHERS]:
    ages = sorted(sheet, reverse=True)
    masks = [mask(sheet[a]) for a in ages]
    for i in range(len(ages) - 2, -1, -1):  # 内側は必ず外側に含める
        masks[i] |= masks[i + 1]
    for (a0, m0), (a1, m1) in zip(zip(ages, masks), zip(ages[1:], masks[1:])):
        out = cv2.distanceTransform(m0, cv2.DIST_L2, 5)
        if m1.any():
            f = out / (out + cv2.distanceTransform(255 - m1, cv2.DIST_L2, 5) + 1e-3)
        else:
            f = out / (out.max() + 1e-3)
        y = year_of(a0) + (year_of(a1) - year_of(a0)) * f
        sel = (m0 > 0) & (m1 == 0)
        ice[sel] = np.maximum(ice[sel], code(y[sel]))
# 緑のサハラ
s = np.zeros((H, W), np.uint8)
cv2.fillPoly(s, [px([(-16,15),(-16.5,21),(-13,27),(-8,30),(-1,32.5),(8,33),(12,31.5),(20,30.3),(29,30.5),(32.3,29.5),(34.5,25),(37,20),(36,15.5),(24,14.5),(10,14.5)])], 255)
sah = cv2.GaussianBlur(s, (0, 0), 14).astype(np.float32) * np.clip(0.85 + 0.13 * noise(90) + 0.08 * noise(300), 0.35, 1)
sah[~land] = 0

out = np.dstack([np.clip(sah, 0, 255), np.clip(ice, 0, 255), R]).astype(np.uint8)  # OpenCV は BGR
from PIL import Image
Image.fromarray(out[:, :, ::-1]).save("public/climate/layers.webp", lossless=True, quality=100, method=4)
