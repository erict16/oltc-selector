/**
 * What the DeepSeek Harness asks of a tool result, and the calls to try it on.
 * Used by the source test and by scripts/dsh-smoke.ts on the packed plugin.
 */

/** Paths the Harness's result check refuses: undefined, NaN, Infinity, -0, class instances. */
export function lossy(v: unknown, at = "$"): string[] {
  if (v === null || typeof v === "string" || typeof v === "boolean") return [];
  if (typeof v === "number") return Number.isFinite(v) && !Object.is(v, -0) ? [] : [`${at}: ${v}`];
  if (Array.isArray(v)) return v.flatMap((x, i) => lossy(x, `${at}[${i}]`));
  if (typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype) {
    return Object.entries(v).flatMap(([k, x]) => lossy(x, `${at}.${k}`));
  }
  return [`${at}: ${typeof v}`];
}

export const DUTIES: Record<string, unknown>[] = [
  // A user's own calls on 3.6.2 (2026-12-29), then the other branches.
  { line: "25MVA 110±8×1.25%/10.5kV YNd11，高压侧中性点调压，双绕组", kind: "two", winding: "star", tap: "neutral" },
  { mva: 25, kv: 110, kind: "two", winding: "star", tap: "neutral", range: "±8×1.25%" },
  { line: "25MVA 110±8×1.25%/10.5kV YNd11", lang: "en" },
  { mva: 25, kv: 110 },
  { kind: "auto", tap: "neutral", regulates: "hv", mva: 240, hv: 220, mv: 115 },
  { kind: "auto", tap: "junction", mva: 180, hv: 220, mv: 115, earth_ac: 140 },
  { octc: true, iu: 580, um: 72.5, conn: "Y", pos: 5 },
  { octc: true, iu: 56.1, um: 12, conn: "D", pm: 2, step_pct: 2.5 },
  { mva: 25, kv: 110, across_li: 9999 },
  { mva: 100, kv: 110, sc_ka: 9, sc_s: 3 },
  { mva: 25, kv: 110, sc_ka: 40 },
  { mva: 40, kv: 110, furnace: true, ester: true, grade: "E" },
  { mva: 40, kv: 110, furnace: true, max_overload: 583.2, zk: 6 },
  { kind: "auto", tap: "neutral", regulates: "hv", mva: 125, hv: 225, mv: 115, furnace: true, os_imax: 600, max_overload: 500 },
  { mva: 40, kv: 110, rectifier: true },
  { line: "整流变 40MVA 110±8x1.25%/10kV YNd11", max_overload: 583.2, zk: 6 },
];
