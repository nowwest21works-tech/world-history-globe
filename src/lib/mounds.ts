import wide from "@/data/aichi-map.json";
import { MOUNDS } from "@/lib/oguruwa";

/** 最後の場面「近くの貝塚へ」。位置の根拠と確かさを、ひとつずつ持たせる */
export type Basis = "gsi" | "report" | "town";
export const BASIS: Record<Basis, string> = {
  gsi: "国土地理院の地図にある史跡名の位置",
  report: "発掘調査報告書などに書かれた緯度・経度",
  town: "町名や駅から置いた、おおよその位置。実際の場所とは数百mずれることがある",
};
export interface AichiMound {
  id: string;
  name: string;
  yomi: string;
  city: string;
  period: string;
  yayoi?: boolean;
  lng: number;
  lat: number;
  basis: Basis;
  text: string;
  /** 確かめられた現地のようす。ないものは「確認できていない」と表示する */
  visit?: string;
  /** 訪ねる目あてになる場所。史跡・神社・公園・博物館だけに付ける */
  go?: string;
  src: { label: string; url: string };
}
const NAGOYA = { label: "名古屋市「史跡 大曲輪貝塚の紹介」", url: "https://www.city.nagoya.jp/kankou/rekishi/1017203/1017387.html" };
const KENSHI = { label: "愛知県史 資料編1（目次）", url: "https://kobunshokan.pref.aichi.jp/upload/pprefectures/2964023955e699503b0a58.pdf" };
const nab = (n: string) => ({ label: "全国文化財総覧（奈良文化財研究所）", url: `https://sitereports.nabunken.go.jp/${n}` });
const wiki = (n: string) => ({ label: `ウィキペディア「${n}」`, url: `https://ja.wikipedia.org/wiki/${encodeURIComponent(n)}` });
const NISHIO = { label: "西尾市「旧石器・縄文時代の西尾」", url: "https://www.city.nishio.aichi.jp/_res/projects/default_project/_page_/001/010/241/001.pdf" };
const base = (id: string) => {
  const { name, yomi, period, lng, lat, text } = MOUNDS.find((m) => m.id === id)!;
  return { id, name, yomi, period, lng, lat, text };
};

export const AICHI: AichiMound[] = [
  { ...base("oguruwa"), city: "名古屋市瑞穂区", basis: "gsi", visit: "瑞穂公園の中にある国の史跡。", go: "大曲輪貝塚（瑞穂公園）", src: NAGOYA },
  { ...base("shingu"), city: "名古屋市熱田区", basis: "town", src: KENSHI },
  { ...base("kasubata"), city: "名古屋市南区", basis: "town", src: KENSHI },
  { ...base("uenoyama"), city: "名古屋市緑区", basis: "town", src: KENSHI },
  { ...base("koshoji"), city: "名古屋市緑区", basis: "town", src: KENSHI },
  { id: "kaigarayama", name: "貝殻山貝塚", yomi: "かいがらやま", city: "清須市", period: "弥生時代", yayoi: true, lng: 136.851239, lat: 35.21857, basis: "gsi", text: "縄文ではなく、稲作が伝わったあとの弥生時代の貝塚。大きな村だった朝日遺跡の一部で、国の史跡。", visit: "あいち朝日遺跡ミュージアムの敷地で見られる。月曜などは休館。", go: "あいち朝日遺跡ミュージアム", src: { label: "愛知県「あいち朝日遺跡ミュージアム」", url: "https://www.pref.aichi.jp/soshiki/aichi-iseki-museum/" } },
  { id: "irumi", name: "入海貝塚", yomi: "いりみ", city: "東浦町", period: "早期（約7,000年前）", lng: 136.969568, lat: 34.985544, basis: "gsi", text: "丘の先にある、国の史跡。貝の4分の3ほどは、泥の干潟にすむハイガイだった。", visit: "入海神社の境内にある。", go: "入海神社 東浦町緒川", src: wiki("入海貝塚") },
  { id: "motokariya", name: "本刈谷貝塚", yomi: "もとかりや", city: "刈谷市", period: "晩期のはじめ", lng: 136.989722, lat: 34.978611, basis: "report", text: "ハイガイが中心の貝塚で、県の史跡。ここの土器は「元刈谷式」と呼ばれ、時代をはかる目印になった。", visit: "本刈谷神社の境内が中心。", go: "本刈谷神社 刈谷市天王町", src: nab("97158") },
  { id: "hassaki", name: "八ッ崎貝塚", yomi: "はっさき", city: "刈谷市", period: "早期の後半", lng: 137.000083, lat: 35.01175, basis: "report", text: "今の海岸から遠い、境川の近くの台地にある。県の史跡「刈谷西部の縄文遺跡」のひとつ。", src: nab("42286") },
  { id: "tenshi", name: "天子神社貝塚", yomi: "てんしじんじゃ", city: "刈谷市", period: "後期", lng: 136.997253, lat: 35.01075, basis: "town", text: "台地の西の端、高さ約8mの所にある。すぐ西と北は、約3m低い平地が広がる。県の史跡。", visit: "神社の境内にある（刈谷市小山町6丁目）。", go: "天子神社 刈谷市小山町6丁目", src: nab("ja/cultural-property/115730") },
  { id: "tsuiji", name: "築地貝塚", yomi: "ついじ", city: "刈谷市", period: "後期", lng: 137.0104, lat: 35.0152, basis: "report", text: "竪穴住居の跡がひとつと、土偶や土版が見つかった。", src: nab("32443") },
  { id: "hachioji", name: "八王子貝塚", yomi: "はちおうじ", city: "西尾市", period: "後期", lng: 137.042148, lat: 34.884307, basis: "gsi", text: "約6,000㎡に広がる大きな貝塚で、県の史跡。50種をこえる貝と、約30点の土偶が見つかった。", src: NISHIO },
  { id: "karekinomiya", name: "枯木宮貝塚", yomi: "かれきのみや", city: "西尾市", period: "後期の終わり〜晩期", lng: 137.019444, lat: 34.8375, basis: "report", text: "ハマグリ、マガキ、アサリなど、約50種の貝が見つかった。目の前に浅い海が広がっていたと考えられている。", visit: "県の史跡の範囲は、寺津中学校のグラウンド。学校の敷地なので入れない。", src: NISHIO },
  { id: "mazukari", name: "先苅貝塚", yomi: "まずかり", city: "南知多町", period: "早期のなかば", lng: 136.875202, lat: 34.74472, basis: "town", text: "地面の12m下から見つかった。人が暮らしたあと、上がってきた海にのまれ、砂や泥に埋もれた。海面が上がったことを伝える、大事な証拠のひとつ。", visit: "地下深くにあり、地上からは見えない。", src: { label: "前田ほか「愛知県先苅貝塚と縄文海進」（1983）", url: "https://www.jstage.jst.go.jp/article/jaqua1957/22/3/22_3_213/_article/-char/ja/" } },
  { id: "hayashinomine", name: "林ノ峰貝塚", yomi: "はやしのみね", city: "南知多町", period: "縄文時代", lng: 136.8719, lat: 34.7503, basis: "report", text: "知多半島の先、内海の丘にある。すぐ近くの低い土地の地下には、もっと古い先苅貝塚が眠っている。", src: nab("42474") },
  { id: "inariyama", name: "平井稲荷山貝塚", yomi: "ひらいいなりやま", city: "豊川市", period: "晩期", lng: 137.356503, lat: 34.791083, basis: "town", text: "豊川の河口に近い、低い高台にある。晩期の土器「稲荷山式」の名は、ここから付いた。", src: wiki("日本の貝塚一覧") },
  { id: "sakatsuji", name: "坂津寺貝塚", yomi: "さかつじ", city: "豊橋市", period: "中期〜後期、晩期", lng: 137.360167, lat: 34.75971, basis: "town", text: "ハマグリが中心の貝塚。牟呂には、大西貝塚など大きな貝塚がいくつも並んでいた。", src: nab("32349") },
  { id: "onishi", name: "大西貝塚", yomi: "おおにし", city: "豊橋市", period: "晩期", lng: 137.356181, lat: 34.753826, basis: "town", text: "東海地方で最大の貝塚。約90%がハマグリで、日用品は少ない。干し貝をつくる加工場だったと考えられている。", visit: "今はほとんどが宅地。静かに暮らす人がいる場所です。", src: { label: "豊橋市美術博物館「大西貝塚」", url: `https://toyohashi-bihaku.jp/${encodeURI("とよはしの美術・歴史・文化財を知る/郷土の歴史資料/縄文時代/大西貝塚/")}` } },
  { id: "yoshigo", name: "吉胡貝塚", yomi: "よしご", city: "田原市", period: "後期の後半〜弥生のはじめ", lng: 137.280945, lat: 34.681645, basis: "gsi", text: "渥美半島の三大貝塚のひとつで、国の史跡。300体をこえる人の骨が見つかり、縄文人の姿を知る手がかりになった。", visit: "史跡公園「シェルマよしご」があり、資料館もある。", go: "吉胡貝塚史跡公園 シェルマよしご", src: wiki("吉胡貝塚") },
  { id: "ikawazu", name: "伊川津貝塚", yomi: "いかわづ", city: "田原市", period: "後期〜晩期", lng: 137.147499, lat: 34.645277, basis: "report", text: "渥美半島の三大貝塚のひとつ。ここに眠っていた女性の遺伝情報が読まれ、約8,000年前の東南アジアの人と近いことが分かった。", visit: "神明社の境内が中心。", go: "神明社 田原市伊川津町", src: wiki("伊川津貝塚") },
  { id: "hobi", name: "保美貝塚", yomi: "ほび", city: "田原市", period: "後期の終わり〜弥生のはじめ", lng: 137.095333, lat: 34.62556, basis: "report", text: "渥美半島の三大貝塚のひとつ。約800年にわたって、亡くなった人がここに葬られた。", src: wiki("保美貝塚") },
];

/** 市町村ごとの並び（一覧の見出し） */
export const CITIES = [...new Set(AICHI.map((m) => m.city))];

export function toWide(lng: number, lat: number): { x: number; y: number } {
  const mx = (lng + 180) / 360;
  const my = (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2;
  return { x: (mx - wide.x0) / (wide.x1 - wide.x0), y: (my - wide.y0) / (wide.y1 - wide.y0) };
}
export const mapLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
