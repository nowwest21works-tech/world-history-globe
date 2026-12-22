# 気候と海面モード

地球儀に「気候と海面」を重ねるモード（`?climate=1`）。前19000年（約2万1千年前）から現在まで。

- 海面：Lambeck et al. (2014, PNAS) 本文の代表値をつないだ近似。世界平均で、地盤の上下は含まない（`src/lib/climate.ts`）
- 海岸線：ETOPO1（NOAA）の10分格子版（Fatiando a Terra、CC BY 4.0）と Natural Earth から `scripts/build-climate-texture.py` で作成
- 氷床・緑のサハラ：**手描きの模式図**。研究の復元データではない
- 出来事：`src/data/events-climate.json`（17件・すべて未検証）と、世界史の既存5件
- `node scripts/check-sources.mjs` は ja.wikipedia.org に接続できる環境で実行すること（作成時は接続できず、記事の実在は検索結果で確認した）
