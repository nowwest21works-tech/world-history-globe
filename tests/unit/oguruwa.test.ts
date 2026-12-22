import { describe, expect, it } from "vitest";
import { MOUNDS, TOWNS, paint, toMap } from "@/lib/oguruwa";
import { AICHI, BASIS, toWide } from "@/lib/mounds";

describe("第1章 波の音が届いた貝塚", () => {
  it("貝塚と町は地図の中にあり、割合が正しい範囲にある", () => {
    for (const m of MOUNDS) {
      const p = toMap(m.lng, m.lat);
      expect(p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1, m.name).toBe(true);
    }
    expect(TOWNS.length).toBeGreaterThan(20);
    for (const t of TOWNS) {
      expect(t.hill + t.terrace + t.low + t.made, t.name).toBeLessThanOrEqual(102);
      expect(t.sea).toBeLessThanOrEqual(100);
    }
  });
  it("海面を上げた所だけが海の色になる", () => {
    const src = new Uint8ClampedArray([0, 0, 178, 255, 40, 90, 178, 255, 60, 90, 178, 255]);
    const out = new Uint8ClampedArray(12);
    paint(src, out, 2.5, "none");
    expect([...out.slice(0, 3)]).toEqual([22, 78, 118]);
    expect([...out.slice(4, 7)]).toEqual([52, 128, 164]);
    expect(out[8]).toBeGreaterThan(200);
  });
  it("近くの貝塚：地図の中にあり、位置の根拠・出典があり、目あての場所には現地の説明がある", () => {
    expect(new Set(AICHI.map((m) => m.id)).size).toBe(AICHI.length);
    for (const m of AICHI) {
      const p = toWide(m.lng, m.lat);
      expect(p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1, m.name).toBe(true);
      expect(BASIS[m.basis], m.name).toBeTruthy();
      expect(m.src.url, m.name).toMatch(/^https:\/\//);
      if (m.go) expect(m.visit, m.name).toBeTruthy();
    }
  });
});
