import { describe, expect, it } from "vitest";
import { ALL_EVENTS } from "@/data/events";
import { CLIMATE_EVENTS, CLIMATE_ONLY_EVENTS, CLIMATE_SHARED_IDS } from "@/data/events-climate";
import { CLIMATE_PHASES, formatSeaLevel, formatYearsAgo, greenSahara, iceThreshold, phaseIndex, seaLevel, seaThreshold } from "@/lib/climate";
import { CLIMATE_SCALE } from "@/lib/timeScale";
import { validateEvents } from "@/lib/validate";

describe("気候と海面", () => {
  it("海面は時代とともに下がらず、いまは0になる", () => {
    let prev = -Infinity;
    for (let y = CLIMATE_SCALE.min; y <= CLIMATE_SCALE.max; y += 25) {
      expect(seaLevel(y)).toBeGreaterThanOrEqual(prev);
      prev = seaLevel(y);
    }
    expect(seaLevel(CLIMATE_SCALE.min)).toBeCloseTo(-134, 0);
    expect(seaLevel(2025)).toBeCloseTo(0);
  });
  it("地図のしきい値は 0..1 に収まり、いまの氷床は残らない", () => {
    expect(seaThreshold(-134)).toBeGreaterThan(0);
    expect(seaThreshold(0)).toBeLessThan(0.95);
    expect(iceThreshold(CLIMATE_SCALE.min)).toBeLessThan(45 / 255);
    expect(iceThreshold(-4000)).toBeGreaterThan(250 / 255 - 0.1);
    expect(greenSahara(-7000)).toBe(1);
    expect(greenSahara(0)).toBe(0);
  });
  it("章は年代順で、飛び先はその章の中にある", () => {
    CLIMATE_PHASES.forEach((p, i) => {
      expect(phaseIndex(p.jump)).toBe(i);
      if (i) expect(p.from).toBeGreaterThan(CLIMATE_PHASES[i - 1]!.from);
    });
  });
  it("表示の文字", () => {
    expect(formatYearsAgo(-18999)).toBe("約2万1千年前");
    expect(formatYearsAgo(-6199)).toBe("約8100年前");
    expect(formatYearsAgo(-7999)).toBe("約9900年前");
    expect(formatYearsAgo(2000)).toBe("");
    expect(formatSeaLevel(-134)).toBe("いまより約135m低い");
    expect(formatSeaLevel(0)).toBe("いまとほぼ同じ");
  });
  it("イベントが整合している（ID は全体で一意、未検証のまま、年代の範囲内）", () => {
    const known = new Set([...ALL_EVENTS, ...CLIMATE_ONLY_EVENTS].map((e) => e.id));
    expect(validateEvents(CLIMATE_ONLY_EVENTS, known)).toEqual([]);
    expect(known.size).toBe(ALL_EVENTS.length + CLIMATE_ONLY_EVENTS.length);
    expect(CLIMATE_EVENTS).toHaveLength(CLIMATE_ONLY_EVENTS.length + CLIMATE_SHARED_IDS.length);
    for (const e of CLIMATE_EVENTS) {
      expect(e.verified).toBe(false);
      expect(e.start.year).toBeGreaterThanOrEqual(CLIMATE_SCALE.min);
    }
  });
});
