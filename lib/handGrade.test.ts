import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import type { SelectInput } from "./types";

// #109: 220 kV neutral, 50 MVA, ±8×1.5 %, earth 252 kV. Grade C by hand gave
// 252C with no word that it was below the usual D.
const base: SelectInput = {
  mounting: "in_tank",
  medium: "oil_vacuum",
  preferVacuum: true,
  phases: "III",
  connection: "Y",
  throughCurrentA: 179,
  umKv: 252,
  stepVoltageV: 1905,
  regulation: "reversing",
  plusMinusSteps: 8,
  midPositions: 3,
  selectorSize: "auto",
  preferStructure: "auto",
  mdu: "none",
};
const handNote = (c: string[]) => c.some((n) => /手动指定/.test(n));

describe("hand-picked grade below the Um default (#109)", () => {
  it("keeps 252C and says it is below D", () => {
    const r = selectOltc({ ...base, selectorSize: "C" }).results[0];
    expect(r.model).toMatch(/\/252C-/);
    expect(handNote(r.cautionsZh)).toBe(true);
    expect(r.cautionsEn.join(" ")).toMatch(/Manually selected.*standard grade D for Um 252 kV/);
  });
  it("says nothing for D or auto", () => {
    for (const g of ["D", "auto"] as const) {
      const r = selectOltc({ ...base, selectorSize: g }).results[0];
      expect(r.model).toMatch(/\/252D-/);
      expect(handNote(r.cautionsZh)).toBe(false);
    }
  });
  it("says nothing when a stated across-tap withstand backs the letter", () => {
    const r = selectOltc({ ...base, selectorSize: "C", acrossTapBilKv: 200, acrossTapPfKv: 80 }).results[0];
    expect(r.model).toMatch(/\/252C-/);
    expect(handNote(r.cautionsZh)).toBe(false);
  });
});
