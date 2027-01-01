import { describe, expect, it } from "vitest";
import { runSelect, type SelectArgs } from "./mcp";
import { localizeNote } from "./noteI18n";
import { dutyCautions, deriveDuty, type TransformerSpec } from "./transformer";

/** The order's largest tap current on a transformer that is no furnace, worked out by hand. */
interface Out { modelExport: string | null; cautions: string[]; resolved: { throughCurrentA: number; shortCircuit?: { kA: number | null } } | null }
const run = (a: SelectArgs) => runSelect(a) as unknown as Out;
const T: SelectArgs = { kv: 110, tap: "neutral", pm: 8, step_pct: 1.25 };

describe("the order's maximum is the least the switch is sized on", () => {
  // 55 MVA / (√3 × 110 kV) = 288.7 A rated, × 1.2 = 346.4 A; lowest tap 320.8 A.
  const A: SelectArgs = { ...T, mva: 55, basis: "rated" };
  it("365 A on the rated basis takes a 600 A switch, not 350 A", () => {
    const o = run({ ...A, os_imax: 365 });
    expect(o.resolved!.throughCurrentA).toBe(365);
    expect(o.modelExport).toBe("CV2III-600Y/72.5-10193W");
  });
  it("rated × k stays where it is the larger", () => {
    for (const os_imax of [undefined, 300, 346]) expect(run({ ...A, os_imax }).resolved!.throughCurrentA).toBeCloseTo(346.4, 1);
  });
  it("says what the switch was sized on, in every language", () => {
    const spec: TransformerSpec = { kind: "two_winding", tapPoint: "neutral", winding: "star", mva: 55, tapKv: 110, hvKv: 0, mvKv: 0, minusSteps: 8, stepFraction: 0.0125, currentBasis: "rated", safetyK: 1.2, statedMaxA: 300 };
    const said = (over: Partial<TransformerSpec>) => dutyCautions(deriveDuty({ ...spec, ...over }), 72.5);
    expect(said({}).zh.join()).toMatch(/300\.0 A 低于计算值.*选型按额定电流 ×1\.2/);
    expect(said({ statedMaxA: 200 }).zh.join()).toMatch(/200\.0 A 比额定电流还小.*选型按额定电流 ×1\.2/);
    expect(said({ statedMaxA: 450 }).zh.join()).toMatch(/450\.0 A 远高于计算值.*已按订货表选/);
    expect(said({ currentBasis: "lowest_tap", safetyK: 1 }).zh.join()).toMatch(/已按订货表选/);
    for (const v of [{}, { statedMaxA: 200 }, { statedMaxA: 410, safetyK: 1.5 }])
      for (const x of said(v).en.filter((c) => /Specified maximum/.test(c)))
        for (const lang of ["vi", "es", "tr", "id"] as const) expect(localizeNote(x, lang), `${lang}: ${x}`).not.toBe(x);
    expect(said({ statedMaxA: 410, safetyK: 1.5 }).zh.join()).toMatch(/410\.0 A 远高于计算值.*选型按额定电流 ×1\.5/);
  });
});
