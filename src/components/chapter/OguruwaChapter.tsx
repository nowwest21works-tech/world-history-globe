"use client";

import { useEffect, useRef, useState } from "react";
import { HIGH_SEA, MOUNDS, TOWNS, toMap } from "@/lib/oguruwa";
import { AICHI, BASIS, CITIES, mapLink, toWide } from "@/lib/mounds";
import { ChapterMap, type Cam, type Highlight } from "./ChapterMap";
import { useWaves } from "./useWaves";

const OG = toMap(MOUNDS[0]!.lng, MOUNDS[0]!.lat);
const PLACES = [
  { name: "名古屋駅", ...toMap(136.8816, 35.1709) },
  { name: "名古屋城", ...toMap(136.8995, 35.1856) },
  { name: "熱田神宮", ...toMap(136.9087, 35.1275) },
  { name: "名古屋港", ...toMap(136.8815, 35.0905) },
  { name: "大垣駅", ...toMap(136.6177, 35.3668) },
  { name: "津島", ...toMap(136.7413, 35.1771) },
  { name: "一宮", ...toMap(136.8, 35.3038) },
];
const WIDE_PLACES = [
  { name: "名古屋駅", ...toWide(136.8816, 35.1709) },
  { name: "津島", ...toWide(136.7413, 35.1771) },
  { name: "一宮", ...toWide(136.8, 35.3038) },
  { name: "豊田市", ...toWide(137.1562, 35.0824) },
  { name: "岡崎", ...toWide(137.1741, 34.9547) },
  { name: "安城", ...toWide(137.0803, 34.9588) },
  { name: "半田", ...toWide(136.938, 34.8919) },
  { name: "常滑", ...toWide(136.8323, 34.8866) },
  { name: "西尾", ...toWide(137.0617, 34.8616) },
  { name: "蒲郡", ...toWide(137.2197, 34.8262) },
  { name: "豊川", ...toWide(137.3761, 34.8269) },
  { name: "豊橋駅", ...toWide(137.41, 34.7629) },
  { name: "伊良湖岬", ...toWide(137.0166, 34.5796) },
];
const TITLES = ["海のない場所の、貝殻の山", "波の音が、すぐそこまで", "岸辺に並ぶ貝塚", "大地が、海を押し返す", "あなたの町は？", "近くの貝塚へ"];
const CAMS: Cam[] = [
  { x: OG.x - 0.06, y: OG.y + 0.05, span: 0.42 },
  { x: OG.x - 0.05, y: OG.y, span: 0.34 },
  { x: OG.x - 0.02, y: OG.y + 0.035, span: 0.2 },
  { x: 0.5, y: 0.6, span: 0.95 },
  { x: 0.5, y: 0.55, span: 1 },
  { x: 0.52, y: 0.56, span: 1 },
];
const PUSH = [
  { key: "land", label: "陸が上がる", hi: "none", text: "氷が融けて増えた海水の重みで、海の底がゆっくり沈み、その分だけ陸が持ち上がった。海面は下がったように見えた。" },
  { key: "river", label: "川が運ぶ", hi: "low", text: "木曽川や庄内川が、山の土砂を運びつづけた。緑の所は、川などがつくった低い土地。浅い海は、少しずつ平野に変わった。" },
  { key: "people", label: "人が広げる", hi: "made", text: "おもに江戸時代から、人は堤で海を仕切って田をつくり、のちに港を埋め立てた。橙の所が干拓地や埋立地にあたる。" },
] as const;

export default function OguruwaChapter({ onClose }: { onClose: () => void }) {
  const [scene, setScene] = useState(0);
  const [opened, setOpened] = useState(false);
  const [sea, setSea] = useState(0);
  const [mound, setMound] = useState("oguruwa");
  const [push, setPush] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [town, setTown] = useState("");
  const [townSea, setTownSea] = useState(true);
  const [site, setSite] = useState("");
  const waves = useWaves();
  const seaRef = useRef(0);
  seaRef.current = sea;
  const anim = useRef(0);
  const title = useRef<HTMLHeadingElement>(null);

  const glide = (to: number, ms: number) => {
    cancelAnimationFrame(anim.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setSea(to);
    const from = seaRef.current;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      setSea(from + (to - from) * p);
      if (p < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  };

  const go = (n: number) => {
    setScene(n);
    if (n !== 1) waves.stop();
    setPlaying(n === 3);
    setPush(0);
    glide(n === 0 || n === 3 ? 0 : HIGH_SEA, n === 1 ? 3200 : 1200);
    if (n === 3) {
      cancelAnimationFrame(anim.current);
      setSea(HIGH_SEA);
      glide(0, 3200);
    }
  };
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  useEffect(() => title.current?.focus({ preventScroll: true }), [scene]);

  // 場面4：陸 → 川 → 人 を自動で進める
  useEffect(() => {
    if (!playing || scene !== 3) return;
    if (push >= PUSH.length - 1) return setPlaying(false);
    const id = window.setTimeout(() => setPush((p) => p + 1), 7000);
    return () => window.clearTimeout(id);
  }, [playing, push, scene]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const t = TOWNS.find((v) => v.code === town);
  const near = AICHI.find((v) => v.id === site);
  const wide = scene === 5;
  const cam: Cam = wide && near ? { ...toWide(near.lng, near.lat), span: 0.11 } :
    scene === 4 && t
      ? { x: (t.box[0]! + t.box[2]!) / 2, y: (t.box[1]! + t.box[3]!) / 2, span: Math.min(1, Math.max(0.16, (t.box[2]! - t.box[0]!) * 1.5, (t.box[3]! - t.box[1]!) * 1.7)) }
      : CAMS[scene]!;
  const hi: Highlight = scene === 3 ? PUSH[push]!.hi : scene === 4 ? "all" : "none";
  const m = MOUNDS.find((v) => v.id === mound)!;
  const shown = scene === 2 ? MOUNDS : MOUNDS.slice(0, 1);

  return (
    <div className="chapter" role="dialog" aria-modal="true" aria-label="特集 第1章 波の音が届いた貝塚" data-testid="chapter">
      <header className="ch-head">
        <p>
          <span>気候と災害が動かした日本史 第1章</span>
          <strong>波の音が届いた貝塚</strong>
        </p>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="特集を閉じる">×</button>
      </header>
      <ChapterMap
        key={wide ? "aichi" : "nagoya"}
        src={wide ? "/chapter/aichi.webp" : undefined}
        label={wide ? "愛知県の海沿いの地図" : undefined}
        cam={cam}
        camKey={wide ? `w-${site}` : `${scene}-${town}`}
        sea={scene >= 4 && !townSea ? 0 : sea}
        highlight={hi}
      >
        {(at, width) => (
          <>
            {(wide ? WIDE_PLACES : PLACES).map((p) => (
              <span key={p.name} className="ch-place" style={at(p.x, p.y)}>{p.name}</span>
            ))}
            {wide && AICHI.map((v, i, all) => {
              const p = toWide(v.lng, v.lat);
              const pos = at(p.x, p.y);
              const on = v.id === site;
              // 名札は、選んだ貝塚を優先し、重なるものは出さない
              const crowded = all.some((o, j) => {
                if (o.id === v.id || (j > i && o.id !== site)) return false;
                const q = toWide(o.lng, o.lat);
                const r = at(q.x, q.y);
                return Math.abs(r.top - pos.top) < 26 && Math.abs(r.left - pos.left) < 130;
              });
              return (
                <button
                  key={v.id}
                  type="button"
                  className={`ch-mound is-small${pos.left > width - 130 ? " is-left" : ""}${on ? " is-on" : ""}${v.basis === "town" ? " is-rough" : ""}${v.yayoi ? " is-yayoi" : ""}`}
                  style={pos}
                  onClick={() => setSite(v.id)}
                  aria-label={`${v.name}（${v.city}）`}
                >
                  <i aria-hidden="true" />
                  {(on || (near && !crowded)) && <span>{v.name}</span>}
                </button>
              );
            })}
            {!wide && shown.map((v) => {
              const p = toMap(v.lng, v.lat);
              const pos = at(p.x, p.y);
              const on = scene === 2 ? v.id === mound : opened;
              return (
                <button
                  key={v.id}
                  type="button"
                  className={`ch-mound${pos.left > width - 130 ? " is-left" : ""}${on ? " is-on" : ""}${scene === 0 && !opened ? " is-call" : ""}`}
                  style={pos}
                  onClick={() => (scene === 2 ? setMound(v.id) : setOpened(true))}
                  aria-label={v.name}
                >
                  <i aria-hidden="true" />
                  {(scene !== 2 || on) && <span>{v.name}</span>}
                </button>
              );
            })}
          </>
        )}
      </ChapterMap>

      <section className="ch-card">
        <h2 ref={title} tabIndex={-1}>{TITLES[scene]}</h2>
        {scene === 0 && (
          <>
            <p>名古屋のまちなか、海から離れたスタジアムの横で、貝殻の山が見つかった。誰が、どこから運んだのだろう。</p>
            {opened ? (
              <p className="ch-found">見つかった貝は、ハイガイ、マガキ、ハマグリなど。海や河口でとれる貝が、ここで食べられていた。</p>
            ) : (
              <button type="button" className="text-btn" onClick={() => setOpened(true)}>貝殻の山をのぞく</button>
            )}
          </>
        )}
        {scene === 1 && (
          <>
            <p>約7,000年前、名古屋の海面は今より2〜3m高かった。海は、貝塚のすぐ近くまで入りこんだ。そのあと、ここに暮らした人びとが貝塚を残した。</p>
            <label className="ch-sea">
              <span>いま</span>
              <input
                type="range" min={0} max={3} step={0.1} value={Math.round(sea * 10) / 10}
                aria-label="海面の高さ" aria-valuetext={`今より${sea.toFixed(1)}m高い`} data-testid="chapter-sea"
                onChange={(e) => { cancelAnimationFrame(anim.current); setSea(Number(e.target.value)); }}
              />
              <output>＋{sea.toFixed(1)}m</output>
            </label>
            <button type="button" className="text-btn" aria-pressed={waves.on} onClick={waves.toggle}>{waves.on ? "波の音を止める" : "波の音を聞く"}</button>
          </>
        )}
        {scene === 2 && (
          <>
            <p>貝塚は、昔の海に近い台地や丘のふちに多い。印を押すと、ひとつずつ見られる。</p>
            <div className="ch-found" data-testid="chapter-mound">
              <strong>{m.name}</strong><small>（{m.yomi}）　{m.period}</small>
              <p>{m.text}</p>
            </div>
            <p className="sub">名古屋市内の縄文遺跡は約80か所。ここには5か所だけを載せた。大曲輪のほかは、おおよその位置。県内のほかの貝塚は、最後の場面で見られる。</p>
          </>
        )}
        {scene === 3 && (
          <>
            <div className="ch-steps">
              {PUSH.map((s, i) => (
                <button key={s.key} type="button" className={i === push ? "is-on" : ""} aria-pressed={i === push} onClick={() => { setPlaying(false); setPush(i); }}>{s.label}</button>
              ))}
              <button type="button" className="ch-play" onClick={() => { if (!playing && push === 2) setPush(0); setPlaying(!playing); }} aria-label={playing ? "止める" : "続けて見る"}>{playing ? "❚❚" : "▶"}</button>
            </div>
            <p data-testid="chapter-push">{PUSH[push]!.text}</p>
            {push === 0 && <p className="sub">世界の平均で見ると、海面が今より2〜3mも高かったとは考えられていない。名古屋で高く見えたのは、地面も動いていたから。</p>}
            {push === 1 && <p className="sub">今の地面の高さで計算した海は、昔の海より狭い。海だった場所に、あとから土砂が積もったため。</p>}
            {push === 2 && <p className="sub">3つの動きは順番ではなく、重なりながら進んだ。</p>}
          </>
        )}
        {scene === 4 && (
          <>
            <label className="ch-town">
              <span>区や市を選ぶ</span>
              <select value={town} onChange={(e) => setTown(e.target.value)} data-testid="chapter-town">
                <option value="">地図全体</option>
                {TOWNS.map((v) => <option key={v.code} value={v.code}>{v.name}</option>)}
              </select>
            </label>
            {t ? (
              <div data-testid="chapter-share">
                <p><strong>{t.name}</strong>：海面を2.5m上げた計算では、面積の<strong>約{t.sea}%</strong>が海になる。</p>
                <div className="ch-bar" role="img" aria-label={`山と丘${t.hill}%、台地${t.terrace}%、川などがつくった低地${t.low}%、干拓地と埋立地${t.made}%`}>
                  {([["山と丘", t.hill, "hill"], ["台地", t.terrace, "terrace"], ["低地", t.low, "low"], ["干拓・埋立", t.made, "made"]] as const).filter((v) => v[1] > 0).map(([n, v, c]) => (
                    <span key={c} className={`is-${c}`} style={{ flexGrow: v }}>{v >= 14 && <>{n}<br />{v}%</>}</span>
                  ))}
                </div>
                <p className="sub">山と丘{t.hill}%・台地{t.terrace}%・低地{t.low}%・干拓地と埋立地{t.made}%（残りは川など）</p>
              </div>
            ) : (
              <p>町を選ぶと、昔の海と土地の成り立ちが見える。地図は指で動かせる。</p>
            )}
            <button type="button" className="text-btn" aria-pressed={townSea} onClick={() => setTownSea(!townSea)}>{townSea ? "海をいまに戻す" : "約7,000年前の海を重ねる"}</button>
            <p className="ch-warn">
              昔の海と地形を学ぶための図です。土地の安全性や地盤の良し悪しを示すものではありません。災害の備えには
              <a href="https://disaportal.gsi.go.jp/" target="_blank" rel="noreferrer">ハザードマップポータルサイト</a>をご覧ください。
            </p>
          </>
        )}
        {scene === 5 && (
          <>
            <p>貝塚は、今の町のすぐそばにも眠っている。印を押すか、一覧から選んでください。</p>
            <label className="ch-town">
              <span>貝塚を選ぶ</span>
              <select value={site} onChange={(e) => setSite(e.target.value)} data-testid="chapter-site">
                <option value="">愛知の海沿い全体（{AICHI.length}か所）</option>
                {CITIES.map((c) => (
                  <optgroup key={c} label={c}>
                    {AICHI.filter((v) => v.city === c).map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            {near ? (
              <div className="ch-found" data-testid="chapter-near">
                <strong>{near.name}</strong><small>（{near.yomi}）　{near.city}・{near.period}</small>
                <p>{near.text}</p>
                <p><b>現地</b>　{near.visit ?? "見学できるかどうかは確かめられていない。私有地には入らないでください。"}</p>
                {near.go && <p><a href={mapLink(near.go)} target="_blank" rel="noreferrer">地図アプリで場所を見る</a></p>}
                <p className="sub">位置：{BASIS[near.basis]}。　出典：<a href={near.src.url} target="_blank" rel="noreferrer">{near.src.label}</a></p>
              </div>
            ) : (
              <ul className="ch-key">
                <li><i />場所がほぼ分かる</li>
                <li><i className="is-rough" />おおよその位置</li>
                <li><i className="is-yayoi" />弥生時代</li>
              </ul>
            )}
            <button type="button" className="text-btn" aria-pressed={townSea} onClick={() => setTownSea(!townSea)}>{townSea ? "海をいまに戻す" : "約7,000年前の海を重ねる"}</button>
            <p className="sub">海は、名古屋の約7,000年前の高さ（＋2.5m）を県全体に当てはめた目安。晩期の貝塚のころは、海がもっと退いていた。訪ねる前に、開館日や立ち入りの可否を公式の案内で確かめてください。</p>
          </>
        )}
        <nav className="ch-nav" aria-label="場面の移動">
          <button type="button" className="text-btn" disabled={scene === 0} onClick={() => go(scene - 1)}>← 前</button>
          <span>{scene + 1} / 6</span>
          {scene < 5 ? (
            <button type="button" className="text-btn is-next" onClick={() => go(scene + 1)} data-testid="chapter-next">次へ →</button>
          ) : (
            <button type="button" className="text-btn is-next" onClick={onClose}>日本地図へ</button>
          )}
        </nav>
        <details className="ch-src">
          <summary>この地図の作り方と出典</summary>
          <p>水色の海は、今の標高のまま海面だけを上げ、海とつながる所を塗った目安です。あとから積もった土砂や盛土は取りのぞいていないので、昔の海岸線の復元ではありません。</p>
          <ul>
            <li>地図：<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noreferrer">地理院タイル（標高タイル、地形分類）</a>を加工して作成</li>
            <li>市区町村の範囲：国土数値情報（行政区域データ、国土交通省）を加工（2020年）</li>
            <li>大曲輪貝塚と海面の高さ：<a href="https://www.city.nagoya.jp/kankou/rekishi/1017203/1017387.html" target="_blank" rel="noreferrer">名古屋市「史跡 大曲輪貝塚の紹介」</a></li>
            <li>陸の動き：<a href="https://ds.data.jma.go.jp/gmd/kaiyou/db/tide/knowledge/sl_trend/GIA.html" target="_blank" rel="noreferrer">気象庁「氷河性地殻均衡」</a></li>
            <li>愛知の貝塚の位置：<a href="https://maps.gsi.go.jp/development/vt.html" target="_blank" rel="noreferrer">国土地理院ベクトルタイル</a>の史跡名と町名、<a href="https://sitereports.nabunken.go.jp/ja" target="_blank" rel="noreferrer">全国文化財総覧</a>の報告書、ウィキペディア</li>
            <li>貝塚の時期と遺跡の数：おおぐるわ縄文ミュージアムの展示、緑区誌の資料（名古屋市）</li>
          </ul>
          <p>本文はまほろばが作成した未検証の試作です。</p>
        </details>
      </section>
    </div>
  );
}
