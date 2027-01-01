import { cageCoverage, isOctcSeries } from "./octcRules";
import { parseTypeString } from "./parseType";
import { SERIES, stepShare } from "./catalog";
import { kaPair, shortRating } from "./shortCircuit";
import { drumUnlisted } from "./drumTypes";
import type { SelectInput, SeriesDef } from "./types";

type Unit = { type?: string; currentA: number; phases: string; um: number; size: string; tapCode: string; positions: number | null };
type Duty = Partial<Pick<SelectInput, "stepVoltageV" | "throughCurrentA" | "shortKa" | "shortS" | "bilKv" | "pfKv" | "furnace" | "rectifier">>;

/**
 * Step capacity of the CM2 (VCM) in the Chinese book of 13 Nov 2024, kVA, where
 * it is below the English one. The English 2026 catalogue still prints the higher.
 */
const CM2_KVA: Record<number, number> = { 500: 1250, 1200: 3000 };

/** The 10-contact curve in the CV2 brochure carries a mark for industrial transformers at 500 A, without saying what it limits. */
export const CV2_ON_FURNACE: [string, string] = ["CV2 above 500 A on a furnace", "电炉变用 CV2 超过 500 A"];
/** A rectifier is an industrial transformer too: the same mark of the same curve. */
export const CV2_ON_RECTIFIER: [string, string] = ["CV2 above 500 A on a rectifier", "整流变用 CV2 超过 500 A"];

/**
 * What goes to the factory before the order: the limits above which
 * the factory checks a duty, and the points where two current editions of a data
 * book disagree. The type stays, because one edition offers it; the lower
 * figure is never passed over in silence. [English, Chinese] each.
 */
export function factoryReview(s: SeriesDef, u: Unit, d: Duty = {}): [string, string][] {
  const out: [string, string][] = [];
  const V = d.stepVoltageV ?? 0;
  const I = d.throughCurrentA ?? 0;
  const kva = (V * I) / 1000;
  // A furnace may use 80 % of these too, as of the ratings (2026-12-31).
  const share = stepShare(d);
  const overV = (rated: number, name = s.code) => {
    const limit = Math.round(rated * share);
    if (V > limit + 0.5) out.push([`${name} Ust > ${limit} V`, `${name} 级电压超过 ${limit} V`]);
  };
  const overKva = (rated?: number) => {
    const limit = rated && Math.round(rated * share);
    if (limit && kva > limit + 0.5) out.push([`${s.code} Pst > ${limit} kVA`, `${s.code} 级容量超过 ${limit} kVA`]);
  };

  if (s.id === "cm2") {
    overV(2500);
    overKva(CM2_KVA[u.currentA]);
    if (u.um > 170) out.push([`CM2 Um ${u.um} kV`, `CM2 用于 ${u.um} kV`]);
  }
  if (s.id === "shzv") {
    overV(3300);
    // The 14-contact selector stops here; 16 and 18 contacts use the cage one,
    // made up to 600 A on three phases and 1500 A on one (SHZV brochure § 5).
    const pitch = Number(u.tapCode.slice(0, 2));
    if (pitch > 14 && u.currentA > (u.phases === "I" ? 1500 : 600))
      out.push([`SHZV ${u.currentA} A, tap code ${u.tapCode}`, `SHZV ${u.currentA} A 配 ${u.tapCode}`]);
  }
  // Fig. 5 falls from 3300 V at 200 A to 2850 V at 400 A; Table 1 does not show it.
  if (s.id === "cmd" && u.currentA === 400 && I > 200)
    overV(Math.round((3300 - (I - 200) * 2.25) / 10) * 10, "CMD 400 A");
  // The same figure ends at about 2300 V for 2400 A, where the table's 5600 kVA
  // allows 2333 V. The other curves end on their table value within 10 V, so the
  // gap is the book's. The table stays the limit; above the curve it is asked (#198).
  if (s.id === "cmd" && u.currentA === 2400 && I > 2200)
    overV(Math.round((2550 - (I - 2200) * 1.25) / 10) * 10, "CMD 2400 A");
  // Chinese CZ book: 900 V, 250 kVA, 13 positions.
  if (s.id === "cz") {
    overV(900);
    overKva(250);
    if ((u.positions ?? 0) > 13) out.push(["CZ > 13 positions", "CZ 超过 13 档"]);
  }
  // Table 4-1 gives 200 / 85 for the same distance that Table 2-1 rates 250 / 95.
  if (s.id === "cv2" && u.um === 40.5 && ((d.bilKv ?? 0) > 200 || (d.pfKv ?? 0) > 85))
    out.push(["CV2 40.5 kV, earth > 200 / 85 kV", "CV2 40.5 kV 对地耐压超过 200 / 85 kV"]);
  if (s.id === "cv2" && d.furnace && I > 500 + 1e-6) out.push(CV2_ON_FURNACE);
  else if (s.id === "cv2" && d.rectifier && I > 500 + 1e-6) out.push(CV2_ON_RECTIFIER);
  // The 2021 book and the 2026 leaflet stop size B at 5 positions; only the
  // 2013 Chinese edition and the list go to 11.
  if (s.id === "wsl" && u.size === "B" && cageCoverage(u.tapCode) > 5)
    out.push(["cage B above 5 positions", "B 笼超过 5 档"]);
  // A brochure row alone does not prove the drum is made (#171).
  if (s.structure === "drum" && u.type && drumUnlisted(u.type))
    out.push(["uncommon drum type", "少见的鼓式规格"]);
  // Drum ratings hold for 3 s in the English book, for 2 s in the Chinese one.
  if (s.structure === "drum" && d.shortKa) {
    const t = d.shortS ?? 3;
    const r = shortRating(s.id, u.currentA);
    if (r && d.shortKa > r.thermal3sKa * Math.sqrt(2 / Math.max(t, 2)))
      out.push([`${s.code} ${kaPair(d.shortKa, null)[0]} kA / ${t} s`, `${s.code} 短路 ${kaPair(d.shortKa, null)[0]} kA / ${t} s`]);
  }
  if (!isOctcSeries(s)) {
    if (u.size === "DE" || u.size === "E") out.push([`selector grade ${u.size}`, `分接选择器 ${u.size} 级`]);
    if (u.um >= 300) out.push([`Um ${u.um} kV`, `开关设备电压 ${u.um} kV`]);
  }
  return out;
}

/** The one caution line for all of them, or null. */
export function reviewLine(items: [string, string][]): { en: string; zh: string } | null {
  return items.length
    ? {
        en: `Factory technical review required: ${items.map((x) => x[0]).join(", ")}.`,
        zh: `须厂家技术评审：${items.map((x) => x[1]).join("，")}。`,
      }
    : null;
}

/** The same line for a type that is typed in, with the duty when there is one. */
export function typeReviewNote(model: string, d?: Duty): { en: string; zh: string } | null {
  const p = parseTypeString(model);
  const s = p && SERIES.find((x) => x.code === (p.family === "WDL" ? "WSL" : p.family));
  if (!p || !s) return null;
  const code = /^\d{4}/.test(p.tapCode) ? Number(p.tapCode.slice(2, 4)) : Number(p.tapCode);
  return reviewLine(factoryReview(s, {
    type: model, currentA: p.currentA, phases: p.phases, um: p.umKv, size: p.selectorSize, tapCode: p.tapCode,
    positions: Number.isFinite(code) ? code : null,
  }, d));
}
