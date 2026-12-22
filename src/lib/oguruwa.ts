import raw from "@/data/oguruwa-map.json";

/** 第1章「波の音が届いた貝塚」の地図とデータ。作り方は scripts/oguruwa/ を参照 */
export interface TownShare {
  code: string;
  name: string;
  /** 海面を2.5m高くした計算で海になる面積の割合（%） */
  sea: number;
  hill: number;
  terrace: number;
  low: number;
  made: number;
  box: number[];
}
export const TOWNS: TownShare[] = raw.towns;
export const HIGH_SEA = raw.seaLevel;
export const MAP_W = 1472;
export const MAP_H = 1600;

/** 緯度経度 → 地図画像の中の位置（0..1） */
export function toMap(lng: number, lat: number): { x: number; y: number } {
  const b = raw.bounds;
  const mx = (lng + 180) / 360;
  const my = (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2;
  return { x: (mx - b.x0) / (b.x1 - b.x0), y: (my - b.y0) / (b.y1 - b.y0) };
}

export interface Mound {
  id: string;
  name: string;
  yomi: string;
  period: string;
  lng: number;
  lat: number;
  text: string;
}
/** 大曲輪は国土地理院の地図の史跡名の位置。ほかは町名の代表点（国土地理院の居住地名データ） */
export const MOUNDS: Mound[] = [
  { id: "oguruwa", name: "大曲輪貝塚", yomi: "おおぐるわ", period: "縄文前期〜", lng: 136.942939, lat: 35.122927, text: "瑞穂公園のスタジアムのそば。昭和14年（1939）、運動場をつくる工事の中で見つかった。" },
  { id: "shingu", name: "新宮坂貝塚", yomi: "しんぐうざか", period: "早期の後半", lng: 136.913893, lat: 35.121222, text: "熱田台地の南の端。台地は、海に突き出した岬のような場所だった。" },
  { id: "kasubata", name: "粕畑貝塚", yomi: "かすばた", period: "早期の後半", lng: 136.9355, lat: 35.0937, text: "笠寺の台地にある。ここの土器は「粕畑式」と名づけられ、時代をはかる目印になった。" },
  { id: "uenoyama", name: "上ノ山貝塚", yomi: "うえのやま", period: "早期の後半", lng: 136.9546, lat: 35.09662, text: "緑区の丘のふち。足もとの天白川の谷へ、海が入りこんでいた。" },
  { id: "koshoji", name: "光正寺貝塚", yomi: "こうしょうじ", period: "前期または中期", lng: 136.951525, lat: 35.084911, text: "緑区鳴海にある。時期は資料によって違う。鳴海の海辺には、貝塚がいくつも並んでいた。" },
];

/** 地図画像の1画素から色を作る。sea は海面の高さ（m）、hi は強調する成り立ち（0=なし） */
export function paint(src: Uint8ClampedArray, out: Uint8ClampedArray, sea: number, hi: "none" | "low" | "made" | "all"): void {
  const lv = Math.round(sea * 20);
  for (let i = 0; i < src.length; i += 4) {
    const f = src[i]!;
    const c = Math.round(src[i + 1]! / 30);
    const k = src[i + 2]! / 178;
    let r: number, g: number, b: number;
    if (f === 0) {
      r = 22; g = 78; b = 118; // いまの海
    } else if (f <= lv) {
      r = 52; g = 128; b = 164; // 海面を上げると海になる所
    } else {
      r = 214; g = 201; b = 174;
      if (c === 1) { r = 176; g = 170; b = 142; }
      else if (c === 2) { r = 206; g = 186; b = 150; }
      if ((hi === "low" || hi === "all") && (c === 3 || c === 4)) { r = 150; g = 190; b = 122; }
      if ((hi === "made" || hi === "all") && (c === 5 || c === 6)) { r = 232; g = 160; b = 92; }
      if (c === 7) { r = 96; g = 150; b = 178; }
      r *= k; g *= k; b *= k;
    }
    out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = 255;
  }
}
