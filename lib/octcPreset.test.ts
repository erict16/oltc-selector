import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import { pickRegulation, INITIAL_FORM, commitRange, editStepPct, formSelectInput, pickOctc, pickPm, toOltc, type FormState } from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { pickWinding, setVoltageKv } from "./formEdits";

const run = (f: FormState) => {
  const s = formSelectInput(f);
  if (!s.ok) throw new Error("not sized");
  return { a: s.input.throughCurrentA, model: selectOltc(s.input).results[0]?.model };
};
const job = (mva: number, kv: number, pm = "8") => pickPm({ ...setVoltageKv(INITIAL_FORM, kv), transformerMva: mva }, pm);

describe("无载 starts at a usual range (2026-12-29 Eric)", () => {
  it("is ±2 × 2.5 %, five positions, sized on its −5 % tap", () => {
    const f = pickOctc(INITIAL_FORM);
    expect([f.tapPlus, f.tapMinus, f.stepPercentPct, f.input.positions]).toEqual([2, 2, 2.5, 5]);
    expect(run(f).a).toBeCloseTo(25000 / Math.sqrt(3) / 110 / 0.95, 1);
    expect(run(f).model).toBe("WSLIV-600Y/72.5-6x5A");
  });
  it("gives the same type whatever the on-load steps were", () => {
    for (const [mva, kv] of [[10, 35], [25, 110], [40, 66], [63, 110], [100, 110], [180, 220]] as const) {
      const want = run(pickOctc(job(mva, kv))).model;
      expect(want, `${mva}/${kv}`).toBeTruthy();
      for (const pm of ["4", "9", "10", "14", "16", "17"]) expect(run(pickOctc(job(mva, kv, pm))).model, `${mva}/${kv} ±${pm}`).toBe(want);
      // 220 kV at the line end is past every off-circuit class.
      if (kv < 220) expect(run(pickOctc(pickWinding(job(mva, kv, "14"), "delta"))).model, `${mva}/${kv} D`).toBeTruthy();
    }
  });
  it("puts the on-load steps and step % back", () => {
    const jobs: FormState[] = [
      INITIAL_FORM, job(40, 66, "14"), editStepPct(job(63, 110, "10"), 1.5),
      commitRange({ ...INITIAL_FORM, pm: "" }, 4, 12, 1.25), pickRegulation(INITIAL_FORM, "linear"),
    ];
    for (const f of jobs) {
      const back = toOltc(pickOctc(f));
      expect([back.pm, back.stepPercentPct, back.oltcRange]).toEqual([f.pm, f.stepPercentPct, null]);
      if (!f.pm) expect([back.tapPlus, back.tapMinus]).toEqual([f.tapPlus, f.tapMinus]);
      expect(run(back)).toEqual(run(f));
    }
  });
  it("survives a reload: the address keeps what to put back", () => {
    const f = pickOctc(editStepPct(job(40, 66, "14"), 1.5));
    const again = decodeForm(encodeForm(f)).form;
    expect(again?.oltcRange).toEqual(f.oltcRange);
    expect(toOltc(again!).stepPercentPct).toBe(1.5);
  });
});
