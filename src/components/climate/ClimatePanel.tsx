"use client";

import type { AstroYear } from "@/types/event";
import { CLIMATE_PHASES, formatSeaLevel, formatYearsAgo, greenSahara, phaseIndex, seaLevel } from "@/lib/climate";
import { CLIMATE_SCALE } from "@/lib/timeScale";

const W = 240;
const H = 56;
const X = (y: AstroYear) => CLIMATE_SCALE.yearToSlider(y) * W;
const Y = (m: number) => 5 + (-m / 134) * (H - 10);
const CURVE = Array.from({ length: 121 }, (_, i) => {
  const y = CLIMATE_SCALE.sliderToYear(i / 120);
  return `${i ? "L" : "M"}${X(y).toFixed(1)} ${Y(seaLevel(y)).toFixed(1)}`;
}).join("");

export function ClimatePanel({
  year,
  onPhase,
  loadError,
}: {
  year: AstroYear;
  onPhase: (i: number) => void;
  loadError: boolean;
}) {
  const i = phaseIndex(year);
  const phase = CLIMATE_PHASES[i]!;
  const m = seaLevel(year);
  return (
    <section className="climate-panel" aria-label="気候と海面" data-testid="climate-panel">
      <p className="climate-sea">
        <span className="climate-sea-label">海面</span>
        <strong data-testid="climate-sea">{formatSeaLevel(m)}</strong>
        <span className="climate-ago">{formatYearsAgo(year)}</span>
      </p>
      <svg className="climate-curve" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <line x1="0" x2={W} y1={Y(0)} y2={Y(0)} />
        <path d={`${CURVE}L${W} ${H}L0 ${H}Z`} className="is-fill" />
        <path d={CURVE} />
        <circle cx={X(year)} cy={Y(m)} r="4.5" />
      </svg>
      <div className="climate-story">
        <h2>{phase.title}</h2>
        <p>{phase.text}</p>
        <div className="climate-nav">
          <button type="button" className="text-btn" disabled={i === 0} onClick={() => onPhase(i - 1)} data-testid="climate-prev">
            ← 前
          </button>
          <span className="sub">
            {i + 1} / {CLIMATE_PHASES.length}
          </span>
          <button
            type="button"
            className="text-btn is-next"
            disabled={i === CLIMATE_PHASES.length - 1}
            onClick={() => onPhase(i + 1)}
            data-testid="climate-next"
          >
            次の時代 →
          </button>
        </div>
      </div>
      <ul className="climate-key">
        {m < -1 && <li className="is-shelf">現れた陸地</li>}
        {year < -4849 && <li className="is-ice">氷床（模式図）</li>}
        {greenSahara(year) > 0.15 && <li className="is-green">緑のサハラ（模式図）</li>}
      </ul>
      {loadError && (
        <p className="climate-error" role="alert">
          海岸線の地図を読み込めませんでした。ページを開き直してください。
        </p>
      )}
      <details className="climate-about">
        <summary>この地図の見かた</summary>
        <p>
          海岸線は、いまの海底の深さに昔の世界平均の海面を当てはめた推定です。地盤の上下、川が運んだ土砂、氷の重みは入れていません。日本の縄文海進のように、いまより海が高かった地域もここには出ません。
        </p>
        <p>氷床と緑のサハラは、おおよその広がりを示す手描きの模式図です。それ以外の陸の色は、いまの衛星写真のままです。</p>
        <p>気候は歴史を動かす要因の一つです。気候だけで文明の盛衰は決まりません。</p>
        <p className="sub">
          海面：Lambeck ほか（2014, PNAS）をもとにした近似。標高・水深：NOAA ETOPO1（Fatiando a Terra の10分格子版、CC BY 4.0、加工）。陸地：Natural Earth。
        </p>
      </details>
    </section>
  );
}
