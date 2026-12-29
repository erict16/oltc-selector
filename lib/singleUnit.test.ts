import { describe, expect, it } from "vitest";
import { formSelectInput, INITIAL_FORM, pickPhases, pickSingleUnit, type FormState } from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { selectOltc } from "./engine";

const amps = (f: FormState) => {
  const s = formSelectInput(f);
  if (!s.ok) throw new Error("no duty");
  return s.input.throughCurrentA;
};
const at = (f: FormState): FormState => ({ ...f, currentBasis: "rated" });
const single = pickSingleUnit(INITIAL_FORM, true);

describe("single-phase transformer", () => {
  it("25 MVA per unit at 110/√3 kV is 393.6 A, three times the 25 MVA bank", () => {
    expect(amps(at(single))).toBeCloseTo(25000 / (110 / Math.sqrt(3)), 0);
    expect(amps(single) / amps(INITIAL_FORM)).toBeCloseTo(3, 1);
  });
  it("takes one single-phase switch", () => {
    const s = formSelectInput(single);
    const first = s.ok ? selectOltc(s.input).results[0] : null;
    expect([first?.phases, first?.unitCount]).toEqual(["I", 1]);
  });
  it("switch phases alone never change the current", () => {
    for (const p of ["I", "II", "III"] as const) expect(amps(pickPhases(INITIAL_FORM, p))).toBe(amps(INITIAL_FORM));
  });
  it("back to three-phase is the form as it was", () => {
    expect(pickSingleUnit(single, false)).toEqual(INITIAL_FORM);
  });
  it("a link keeps it, and an old single-phase link still means the bank", () => {
    expect(decodeForm(encodeForm(single)).form).toEqual(single);
    const old = decodeForm("mva=25&mc=1&ph=I").form;
    expect([old.singleUnit, amps(old)]).toEqual([false, amps(INITIAL_FORM)]);
    expect(decodeForm("su=1&mva=40").form).toEqual(INITIAL_FORM);
  });
});
