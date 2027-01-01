import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import { checkFormSanity } from "./formReview";
import { decodeForm } from "./formUrl";
import { INITIAL_FORM, formSelectInput, type FormState } from "./formState";
import { runSelect, type SelectArgs } from "./mcp";

/**
 * One furnace transformer throughout, worked out by hand:
 * 40 MVA / (√3 × 110 kV) = 209.95 A rated, / (1 − 8 × 1.25 %) = 233.27 A at the
 * lowest tap, 2.5 times that = 583.2 A overload. The impedance stands on the
 * 233.27 A: / 6 % = 3.888 kA. 30 times it = 6.998 kA.
 */
const T: SelectArgs = { mva: 40, kv: 110, tap: "neutral", pm: 8, step_pct: 1.25 };
const F: SelectArgs = { ...T, furnace: true };
const OV = 583.2;

interface Out {
  ok: boolean; modelExport: string | null; status?: string; errors: string[]; cautions: string[]; dataWarnings?: string[];
  resolved: { throughCurrentA: number; shortCircuit?: { kA: number | null; peakKa: number | null; seconds: number | null } } | null;
}
const run = (a: SelectArgs) => runSelect(a) as unknown as Out;
const amps = (o: Out) => o.resolved!.throughCurrentA;
const kA = (o: Out) => o.resolved!.shortCircuit?.kA ?? null;
const form = (hash: string): FormState => decodeForm(hash).form;
const sized = (hash: string) => {
  const r = formSelectInput(form(hash));
  if (!r.ok) throw new Error("held");
  return { input: r.input, duty: r.duty, model: selectOltc(r.input).results[0]?.model ?? null };
};

describe("furnace: the impedance stands on the current without the overload", () => {
  it("gives 3.89 kA and one type, however the overload is entered", () => {
    const ways = [
      run({ ...F, zk: 6, k: 2.5 }),
      run({ ...F, zk: 6, os_imax: OV }),
    ];
    for (const o of ways) {
      expect(amps(o)).toBeCloseTo(OV, 1);
      expect(kA(o)).toBeCloseTo(3.888, 3);
      expect(o.modelExport).toBe("CV2III-600Y/72.5-10193W");
    }
  });
  it("is the same on the page", () => {
    const s = sized("mva=40&fu=1&oi=583.2&ov=1&zk=6");
    expect(s.input.throughCurrentA).toBeCloseTo(OV, 1);
    expect(s.input.shortKa).toBeCloseTo(3.888, 3);
    expect(s.model).toBe("CV2III-600Y/72.5-10193W");
  });
  it("tells a network level by it too: 16 kA is one with and without the overload", () => {
    for (const more of [{}, { os_imax: OV }]) {
      const o = run({ ...F, ...more, sc_ka: 16 });
      expect(kA(o)).toBeNull();
      expect(o.dataWarnings!.join()).toContain("系统短路水平");
      expect(kA(run({ ...F, ...more, sc_ka: 16, zk: 6 }))).toBeCloseTo(3.888, 3);
    }
  });
  it("turns at 30 times, 6.998 kA, on the current and on the peak alone", () => {
    const at = (more: SelectArgs) => run({ ...F, os_imax: OV, ...more }).resolved!.shortCircuit;
    expect(at({ sc_ka: 6.99 })?.kA).toBe(6.99);
    expect(at({ sc_ka: 7.01 })).toBeUndefined();
    expect(at({ sc_peak: 17.4 })?.peakKa).toBe(17.4);
    expect(at({ sc_peak: 17.6 })).toBeUndefined();
    expect(at({ sc_s: 3, zk: 6 })).toMatchObject({ seconds: 3, kA: expect.closeTo(3.888, 3) });
  });
  it("off circuit: 209.95 / 0.95 = 221.0 A, 3.68 kA, with the overload and without", () => {
    const O: SelectArgs = { mva: 40, kv: 110, tap: "neutral", octc: true, pm: 2, step_pct: 2.5, furnace: true, zk: 6 };
    for (const o of [run(O), run({ ...O, os_imax: OV })]) expect(kA(o)).toBeCloseTo(3.683, 3);
    expect(amps(run({ ...O, os_imax: OV }))).toBeCloseTo(OV, 1);
  });
  it("keeps the check on a typed current", () => {
    const I: SelectArgs = { kv: 110, ust: 793.86, tap: "neutral", pm: 8, furnace: true };
    const rated = run({ ...I, iu: 209.9, basis: "rated", zk: 4 });
    expect(kA(rated)).toBeCloseTo(5.831, 2);
    expect(rated.modelExport).toBe("CV2III-600Y/72.5-10193W");
  });
  it("+1 / −0: the rated current is the largest, and is the base", () => {
    const f: FormState = { ...INITIAL_FORM, currentMode: "current", currentBasis: "rated", safetyK: 1.2, windingRatedKv: 110, zkPct: 5,
      pm: "", tapRange: { plus: 1, minus: 0, positions: 2, stepPercent: 0.025 }, input: { ...INITIAL_FORM.input, throughCurrentA: 200 } };
    const r = formSelectInput(f);
    expect(r.ok && r.input.shortKa).toBeCloseTo(4, 6);
    expect(checkFormSanity(f, r.ok ? r.duty : null!)).toEqual([]);
  });
});
