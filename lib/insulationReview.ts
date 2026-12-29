import { ratingCoversDuty } from "./catalog";
import type { SelectInput } from "./types";

export const distances = [
  { id: "earth", label: "insulEarth", li: "bilKv", pf: "pfKv" },
  { id: "a", label: "insulA", li: "acrossTapBilKv", pf: "acrossTapPfKv" },
  { id: "a1", label: "insulA1", li: "insulA1BilKv", pf: "insulA1PfKv" },
  { id: "b", label: "insulB", li: "insulBBilKv", pf: "insulBPfKv" },
  { id: "c1", label: "insulC1", li: "insulC1BilKv", pf: "insulC1PfKv" },
  { id: "c2", label: "insulC2", li: "insulC2BilKv", pf: "insulC2PfKv" },
] as const;

/** Each distance has one pair of names in the form, adapter and plugin. */
export const withstandFields = distances.flatMap(({ id, li, pf }) => {
  const key = id === "a" ? "across" : id;
  return [
    { id, field: li, arg: `${key}Li`, param: `${key}_li` },
    { id, field: pf, arg: `${key}Ac`, param: `${key}_ac` },
  ] as const;
});
type WithstandField = typeof withstandFields[number];
export type WithstandArgs = Partial<Record<WithstandField["arg"], number>>;

export function statedWithstands(args: WithstandArgs) {
  const values: Pick<SelectInput, WithstandField["field"]> = {};
  for (const { field, arg } of withstandFields) {
    const value = args[arg];
    if (value != null && value > 0) values[field] = value;
  }
  return values;
}

type Distance = typeof distances[number]["id"];
type Pair = { li: number; pf: number };
export type Limits = Partial<Record<Distance, Pair | null>>;

export function applicable(id: Distance, multi: boolean, coarse: boolean, octc: boolean) {
  switch (id) {
    case "a1": return !octc;
    case "b": return multi;
    case "c1": return !octc && coarse;
    case "c2": return !octc && coarse && multi;
    default: return true;
  }
}

export function missingEarth(li?: number, ac?: number) {
  if (li && !ac) return "AC";
  if (ac && !li) return "LI";
  return null;
}

/** The transformer may be three-phase even when each candidate unit is single-phase. */
export function compareInsulation(i: SelectInput, multi: boolean, limits: Limits, stated = i) {
  return distances.flatMap(({ id, li, pf }) => {
    const applies = applicable(id, multi, i.regulation === "coarse_fine", i.dutyKind === "octc");
    // Retain excluded values for disclosure only. Never reinstate a hidden test for sizing.
    const source = applies ? i : stated;
    if (!applies && !source[li] && !source[pf]) return [];
    return (["LI", "AC"] as const).map(test => {
      const required = source[test === "LI" ? li : pf] || null;
      const limit = applies ? limits[id]?.[test === "LI" ? "li" : "pf"] || null : null;
      const state = !applies ? "inapplicable" : !required ? "missing" : !limit ? "unverified"
        : ratingCoversDuty(required, limit) ? "pass" : "fail";
      return { id, test, required, limit, state } as const;
    });
  });
}
export type InsulationRows = ReturnType<typeof compareInsulation>;

/** Concise reminders for panel readback, automatic selection and reference review. */
export function insulationWarnings(rows: InsulationRows, zh: boolean) {
  const notes: string[] = [];
  const earth = rows.filter(r => r.id === "earth");
  if (earth.some(r => r.required)) {
    const gap = earth.find(r => !r.required);
    if (gap) notes.push(zh ? `待确认对地${gap.test === "LI" ? "雷电冲击" : "工频耐压"}。` : `Confirm earth ${gap.test} withstand.`);
  }
  for (const r of rows) {
    if (!r.required) continue;
    const label = `${r.id} ${r.test} ${r.required} kV`;
    if (r.state === "unverified") notes.push(zh ? `${label} 缺少该规格的耐压数据，待核。` : `${label} unverified. No rating available for this type.`);
    if (r.state === "inapplicable") notes.push(zh ? `${label} 不适用于该开关，未参与校验。` : `${label} does not apply to this unit and was not checked.`);
  }
  return notes;
}
