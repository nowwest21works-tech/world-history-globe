import type { AstroYear } from "@/types/event";

/**
 * 「気候と海面」モードの計算。
 *
 * 海面の曲線は Lambeck et al. (2014, PNAS 111:15296–15303) の本文にある代表的な値と上昇の速さを
 * 折れ線でつないだ**近似**（論文の数表そのものではない）。
 *   - 約2万1千年前に約 −134m
 *   - その後いったん10〜15m上がり、約1万6500年前までほぼ横ばい
 *   - 約1万4500〜1万4000年前に約20mの急上昇（融氷パルス1A）
 *   - 約1万2500〜1万1500年前は上昇が鈍る（ヤンガードリアスのころ）
 *   - 約1万1400〜8200年前は千年あたり約15m、その後は減速
 * 世界の平均なので、地盤の上下で決まる各地の海面（日本の縄文海進など）とは一致しない。
 */
const SEA_CURVE: ReadonlyArray<readonly [ka: number, m: number]> = [
  [21, -134],
  [18, -122],
  [16.5, -120],
  [14.5, -97],
  [14, -77],
  [12.5, -62],
  [11.5, -58],
  [8.2, -12],
  [6.7, -4],
  [4.2, -1],
  [0.15, 0],
  [-0.08, 0],
];

/** 「N年前」の基準。放射性炭素年代などと同じ 1950年 */
const BP0 = 1950;
export const yearsAgo = (year: AstroYear): number => BP0 - year;

function interp(points: ReadonlyArray<readonly [number, number]>, x: number): number {
  // points は x の降順（古い → 新しい）
  if (x >= points[0]![0]) return points[0]![1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    if (x >= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return points[points.length - 1]![1];
}

/** その年の世界平均の海面（いまを 0 とした m。近似） */
export function seaLevel(year: AstroYear): number {
  return interp(SEA_CURVE, yearsAgo(year) / 1000);
}

/** 緑のサハラの強さ 0..1（模式。約1万1千年前に広がりきり、約5000年前までに消えていく） */
export function greenSahara(year: AstroYear): number {
  return interp([[12.5, 0], [11, 1], [6.8, 1], [5, 0]], yearsAgo(year) / 1000);
}

// ── 地図データ（public/climate/layers.webp）との対応。scripts/build-climate-texture.py と同じ式 ──
/** 海面（m）→ R チャンネルのしきい値 0..1。これより高い海底が陸になる */
export const seaThreshold = (m: number): number => (((m + 150) / 150) * 240) / 255;
const ICE_Y0 = BP0 - 21000;
const ICE_Y1 = BP0 - 6800;
/** 年 → G チャンネルのしきい値 0..1。消えた年代がこれより後の氷床が残っている */
export function iceThreshold(year: AstroYear): number {
  const code = 45 + ((year - ICE_Y0) / (ICE_Y1 - ICE_Y0)) * 205;
  return (code - 3) / 255;
}

export interface ClimatePhase {
  /** 年代スライダーの帯に出す短い名前 */
  name: string;
  title: string;
  from: AstroYear;
  /** 「次の章」で飛ぶ年 */
  jump: AstroYear;
  text: string;
  /** 章を開いたときに向くカメラ */
  camera: { lat: number; lng: number; altitude?: number };
}

/** 章立て。境目は目安 */
export const CLIMATE_PHASES: ClimatePhase[] = [
  {
    name: "氷期の底",
    title: "氷期のいちばん寒いころ",
    from: -18999,
    jump: -18999,
    text: "海の水が氷になって陸に積もり、海面が大きく下がった。文明はまだなく、人びとは狩りと採集で暮らしていた。赤道の近くだけでなく、寒いシベリアの内陸にも人がいた。",
    camera: { lat: 22, lng: 122, altitude: 1.7 },
  },
  {
    name: "融けだす氷",
    title: "氷が融け、海が上がりはじめる",
    from: -15999,
    jump: -13999,
    text: "アジアと北アメリカは陸でつながっていた。人類がいつ、どの道でアメリカへ渡ったかは、いまも議論が続いている。",
    camera: { lat: 60, lng: -168, altitude: 1.9 },
  },
  {
    name: "急な温暖化",
    title: "数百年で海が約20m上がる",
    from: -12699,
    jump: -11999,
    text: "約1万4500年前、海面が急に上がった。海辺の平野が一代ごとに狭くなるほどの速さで、人は暮らす場所を変えていった。",
    camera: { lat: 5, lng: 110, altitude: 1.8 },
  },
  {
    name: "寒の戻り",
    title: "ヤンガードリアス：急な寒の戻り",
    from: -10899,
    jump: -10499,
    text: "温暖化の途中で、北半球を中心に急に寒さが戻った。この揺り戻しが西アジアで農耕を促した、という説がある。",
    camera: { lat: 45, lng: 5, altitude: 2 },
  },
  {
    name: "農耕のはじまり",
    title: "気候が落ち着き、農耕がはじまる",
    from: -9699,
    jump: -8499,
    text: "氷期が終わると、北緯30〜37度あたりの西アジアや、長江の流域で植物の栽培が進んだ。はじまりの場所は、赤道の真下ではなく中緯度が目立つ。",
    camera: { lat: 34, lng: 45, altitude: 1.9 },
  },
  {
    name: "緑のサハラ",
    title: "緑のサハラと、海にのまれる平野",
    from: -7499,
    jump: -6199,
    text: "雨が増えたサハラには草原と湖が広がった。いっぽう北海の平野は海に沈んだ。同じ温暖化が、ある土地を豊かにし、ある土地を消した。",
    camera: { lat: 36, lng: 8, altitude: 2 },
  },
  {
    name: "乾く大地",
    title: "海が落ち着き、大地が乾く",
    from: -4999,
    jump: -3299,
    text: "海面は、いまに近い高さで落ち着いた。サハラは乾き、人びとは水のあるナイル川の流域などに集まった。それが文明を後押ししたという見方がある。",
    camera: { lat: 25, lng: 25, altitude: 1.8 },
  },
  {
    name: "文明と干ばつ",
    title: "文明をゆさぶる乾燥と寒さ",
    from: -2299,
    jump: -2199,
    text: "ここから海面はほとんど動かない。文明をゆさぶるのは、雨・気温・火山の噴火になる。ただし国の盛衰は、政治や戦争などいくつもの原因が重なっている。",
    camera: { lat: 34, lng: 45, altitude: 1.9 },
  },
  {
    name: "小氷期",
    title: "小氷期の寒さ",
    from: 1300,
    jump: 1400,
    text: "北半球を中心に寒い時期がくり返し訪れ、不作や飢饉の背景になった。寒さの時期と強さは、地域によって違う。",
    camera: { lat: 52, lng: -15, altitude: 2 },
  },
  {
    name: "現代",
    title: "人が気候を変える時代",
    from: 1850,
    jump: 2015,
    text: "これまでは、気候が人の暮らしを変えてきた。いまは、人の活動が気候と海面を動かしている。",
    camera: { lat: 10, lng: 170, altitude: 2.2 },
  },
];

export function phaseIndex(year: AstroYear): number {
  let i = 0;
  while (i + 1 < CLIMATE_PHASES.length && year >= CLIMATE_PHASES[i + 1]!.from) i++;
  return i;
}

/** 「約2万1千年前」「約8200年前」「約800年前」。近い時代は空文字 */
export function formatYearsAgo(year: AstroYear): string {
  const n = yearsAgo(year);
  if (n < 1000) return "";
  const r = n >= 10000 ? Math.round(n / 500) * 500 : Math.round(n / 100) * 100;
  const man = Math.floor(r / 10000);
  const rest = r % 10000;
  if (!man) return `約${r}年前`;
  const tail = rest === 0 ? "" : rest % 1000 === 0 ? `${rest / 1000}千` : String(rest);
  return `約${man}万${tail}年前`;
}

/** 海面の表示。1m未満の差は「いまとほぼ同じ」 */
export function formatSeaLevel(m: number): string {
  const n = Math.round(-m);
  if (n <= 1) return "いまとほぼ同じ";
  return `いまより約${n >= 20 ? Math.round(n / 5) * 5 : n}m低い`;
}
