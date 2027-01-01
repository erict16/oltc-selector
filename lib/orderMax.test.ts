import { describe, expect, it } from "vitest";
import { runSelect, type SelectArgs } from "./mcp";
import { pickRatingEntry } from "./formEdits";
import { formSelectInput } from "./formState";
import { decodeForm } from "./formUrl";
import { localizeNote } from "./noteI18n";
import { dutyCautions, deriveDuty, type TransformerSpec } from "./transformer";
import { formulaSteps } from "./working";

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
    // 288.68 A is rated to the hundredth: never "−-0.0%".
    for (const v of [{}, { statedMaxA: 288.67 }, { statedMaxA: 200 }, { statedMaxA: 410, safetyK: 1.5 }])
      for (const x of said(v).en.filter((c) => /Specified maximum/.test(c)))
        for (const lang of ["vi", "es", "tr", "id"] as const) expect(localizeNote(x, lang), `${lang}: ${x}`).not.toBe(x);
    expect(said({ statedMaxA: 410, safetyK: 1.5 }).zh.join()).toMatch(/410\.0 A 远高于计算值.*选型按额定电流 ×1\.5/);
  });
});

describe("reduced load at the lowest tap does not reduce the fault", () => {
  // 40 MVA: 209.95 A rated, 233.27 A at the lowest tap, / 6 % = 3.888 kA. The order caps the load at 215 A.
  const A: SelectArgs = { ...T, mva: 40, zk: 6 };
  const kA = (a: SelectArgs) => run(a).resolved!.shortCircuit!.kA;
  it("215 A keeps the current it runs on, and the fault of 233.3 A", () => {
    expect(run({ ...A, os_imax: 215 }).resolved!.throughCurrentA).toBe(215);
    expect(kA({ ...A, os_imax: 215 })).toBeCloseTo(3.888, 2);
    expect(kA(A)).toBeCloseTo(3.888, 2);
  });
  it("an order's figure above the calculated one is still the base", () => {
    expect(kA({ ...A, os_imax: 260 })).toBeCloseTo(4.333, 2);
  });
  it("a step voltage that implies a larger step counts too: 209.95 / (1 − 8 × 2.5 %) = 262.4 A", () => {
    const { step_pct: _, ...noStep } = A;
    expect(kA({ ...noStep, ust: 1588, os_imax: 215 })).toBeCloseTo(4.374, 2);
    expect(kA({ ...noStep, ust: 1588 })).toBeCloseTo(4.374, 2);
  });
  it("the working shows both currents under their own symbols", () => {
    const f = { ...decodeForm("mva=40&kv=110&tp=8&tm=8&zk=6&oi=215").form };
    const r = formSelectInput(f);
    if (!r.ok) throw new Error("held");
    const steps = formulaSteps(r.duty, r.input, null);
    expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
    expect(String(steps.find((s) => s.id === "lowest_fault")?.rhs?.at(-1))).toContain("233.3");
    expect(steps.find((s) => s.id === "short")!.syms).toContain("I_{cal}");
    expect(r.input.throughCurrentA).toBe(215);
  });
});

it("the caution compares the order's maximum with the current its step voltage implies", () => {
  const { step_pct: _, ...noStep } = T;
  const said = run({ ...noStep, mva: 40, ust: 1588, os_imax: 215, zk: 6 }).cautions.join();
  expect(said).toMatch(/1588 V 相当于每级 2\.5%/);
  expect(said).toMatch(/215\.0 A 低于计算值 262\.4 A/);
});

it("the order's maximum still counts after the capacity is turned into a rated current", () => {
  const f = pickRatingEntry(decodeForm("mva=55&kv=110&tp=8&tm=8&ss=1&oi=365&zk=6&cb=rated&k=1.2").form, "rated");
  const at = (g: typeof f) => { const r = formSelectInput(g); if (!r.ok) throw new Error("held"); return r; };
  expect(f.input.throughCurrentA).toBeCloseTo(288.7, 1);
  expect([at(f).input.throughCurrentA, at(f).duty.sizedOn.current]).toEqual([365, "lowest"]);
  // The working shows that maximum as the order's, never as a rise over a step % nobody gave.
  const steps = formulaSteps(at(f).duty, at(f).input, null);
  expect(steps.map((s) => s.id)).toEqual(expect.arrayContaining(["lowest_stated", "duty_larger", "short"]));
  expect(steps.map((s) => s.id)).not.toContain("lowest");
  expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
  // A figure typed in its place is another transformer's.
  expect(at({ ...f, input: { ...f.input, throughCurrentA: 200 } }).input.throughCurrentA).toBeCloseTo(240, 6);
});

it("the order's maximum and the calculated current keep their own symbols on rated amps too", () => {
  for (const k of ["k=1&ko=1", "k=1.2"]) for (const pm of ["", "&pm=10&ps=23&pms=10&pt=12"]) for (const entry of ["capacity", "rated"] as const) {
    const r = formSelectInput(pickRatingEntry(decodeForm(`mva=40&oi=215&cb=rated&zk=6&${k}${pm}`).form, entry));
    if (!r.ok) throw new Error("held");
    const steps = formulaSteps(r.duty, r.input, null);
    const of = (s: string) => steps.filter((x) => x.lhs === s).length;
    expect(of("I_{max}"), `${k} ${pm} ${entry}`).toBeLessThanOrEqual(1);
    expect(of("I_{cal}")).toBe(1);
    expect(steps.find((x) => x.id === "short")!.syms).toContain("I_{cal}");
  }
  // 233.27 A calculated: 233.24 reads as another figure (233.2), 233.26 as the same one.
  for (const [oi, cal] of [[233.24, 1], [233.26, 0], [260, 0]] as const) for (const entry of ["capacity", "rated"] as const) {
    const r = formSelectInput(pickRatingEntry(decodeForm(`mva=40&oi=${oi}&cb=rated&zk=6&k=1&ko=1`).form, entry));
    if (!r.ok) throw new Error("held");
    const lhs = formulaSteps(r.duty, r.input, null).map((x) => x.lhs);
    expect([lhs.filter((x) => x === "I_{max}").length, lhs.filter((x) => x === "I_{cal}").length], `${oi} ${entry}`).toEqual([1, cal]);
    expect(r.input.shortKa).toBeCloseTo(Math.max(oi, 233.272836) / 60, 6);
  }
});
