import { describe, expect, it } from "vitest";
import { fixedInternalInsulation, maxStepVoltageForSeries, SERIES, stepCapacityKva } from "./catalog";
import { selectOltc } from "./engine";
import { INITIAL_FORM, formSelectInput } from "./formState";
import type { SelectInput } from "./types";
import { commercialTypeExists } from "./typeExists";

/** Figures read off the printed tables on 2026-12-29, after three families were found wrong. */
const sized = formSelectInput(INITIAL_FORM);
if (!sized.ok) throw new Error("default form");
const pick = (over: Partial<SelectInput>) => selectOltc({ ...sized.input, umKv: 72.5, connection: "Y", ...over });
const family = (id: string) => SERIES.find((s) => s.id === id)!;

describe("SV: CV / SV brochure Table 2", () => {
  const oil = {
    throughCurrentA: 450, stepVoltageV: 700, umKv: 40.5, preferVacuum: false,
    medium: "oil", preferStructure: "compound",
  } as const;
  it("a and b are SV's own, not CV's", () => {
    const at = (id: string, conn: "Y" | "D", pitch: number) => fixedInternalInsulation(id, 40.5, conn, pitch)!;
    expect([at("sv", "Y", 10).a_li, at("sv", "Y", 10).a_pf]).toEqual([100, 50]);
    expect([at("sv", "D", 12).a_li, at("sv", "D", 12).a_pf]).toEqual([90, 50]);
    expect([at("sv", "Y", 10).b_li, at("sv", "Y", 10).b_pf]).toEqual([100, 50]);
    expect(at("sv", "D", 10).b_li).toBe(225);
    expect([at("cv", "Y", 10).a_li, at("cv", "Y", 12).a_li, at("cv", "Y", 14).a_li]).toEqual([200, 180, 170]);
  });
  it.each([[100, true], [101, false], [150, false]])("a LI %i kV: SV offered %s", (li, offered) => {
    const out = pick({ ...oil, acrossTapBilKv: li, acrossTapPfKv: 30 });
    expect(out.results.some((r) => r.seriesId === "sv")).toBe(offered);
    // CVI-700 holds 200 kV, so the duty still has an answer.
    expect(out.results.length).toBeGreaterThan(0);
  });
  it("phase to phase on Y: 100 kV", () => {
    const has = (li: number) => pick({ ...oil, insulBBilKv: li }).results.some((r) => r.seriesId === "sv");
    expect([has(100), has(101)]).toEqual([true, false]);
  });
  it("72.5 kV is offered with a caution, 40.5 kV without", () => {
    const said = (um: number) => pick({ ...oil, umKv: um }).results.find((r) => r.model.startsWith("SV") && r.umKv === um)!
      .cautionsZh.some((c) => c.includes("内部耐压，请向厂家确认"));
    expect([said(72.5), said(40.5)]).toEqual([true, false]);
  });
});

describe("SHZVG: SHZVG brochure Table 2-1", () => {
  it.each([[1300, 6000], [1500, 6000], [2000, 9600], [2400, 9600], [3000, 14400], [3600, 14400]])("%i A: %i kVA", (a, kva) => {
    expect(stepCapacityKva(family("shzvg"), a, 10)).toBe(kva);
    expect(maxStepVoltageForSeries(family("shzvg"), 10, a)).toBe(6000);
    expect(commercialTypeExists(`SHZVGI-${a}/252D-10193W`)).toBe(true);
  });
  it("1400 A at 3800 V takes one three-phase unit", () => {
    expect(pick({ throughCurrentA: 1400, stepVoltageV: 3800 }).results[0]?.model).toBe("SHZVGIII-1500Y/72.5B-10193W");
  });
  it("300 / 363 kV only for the frames with dimensions", () => {
    expect(commercialTypeExists("SHZVGI-2000/363DE-10193W")).toBe(true);
    expect(commercialTypeExists("SHZVGIII-1500Y/363DE-10193W")).toBe(false);
    expect(commercialTypeExists("SHZVGI-3600/363DE-10193W")).toBe(false);
  });
});

describe("HWDK leaflet: 2000 V, 2500 kVA", () => {
  const reactor = { umKv: 40.5, mounting: "reactor", preferVacuum: false, medium: "oil" } as const;
  it.each([
    [1000, 2000, true], [1000, 2001, false], [1000, 5500, false],
    [2500, 1000, true], [2500, 1001, false],
  ])("%i A at %i V: %s", (a, v, ok) => {
    expect(pick({ ...reactor, throughCurrentA: a, stepVoltageV: v }).ok).toBe(ok);
  });
});
