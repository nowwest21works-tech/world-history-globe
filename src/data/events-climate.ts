import type { HistoryEvent } from "@/types/event";
import raw from "./events-climate.json";
import { EVENT_BY_ID } from "./events";

/** 「気候と海面」モードだけに出すイベント（通常の世界史の画面には混ぜない） */
export const CLIMATE_ONLY_EVENTS: HistoryEvent[] = (raw as HistoryEvent[]).map((e) => ({ ...e, scopes: ["world"] }));

/** 世界史のイベントのうち、「気候と海面」モードにも出すもの */
export const CLIMATE_SHARED_IDS = ["egypt-unification", "indus-civilization", "little-ice-age", "tambora", "paris-agreement"];

export const CLIMATE_EVENTS: HistoryEvent[] = [
  ...CLIMATE_ONLY_EVENTS,
  ...CLIMATE_SHARED_IDS.map((id) => EVENT_BY_ID.get(id)!),
].sort((a, b) => a.start.year - b.start.year);

const ONLY_IDS = new Set(CLIMATE_ONLY_EVENTS.map((e) => e.id));
export const isClimateOnly = (id: string): boolean => ONLY_IDS.has(id);
