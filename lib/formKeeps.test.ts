import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import { commitSafetyK, patchInput, pickRatingEntry, setArc, setCurrentBasis, setField, setMounting, setTapSide } from "./formEdits";
import {
  editStepPct, formSelectInput, INITIAL_FORM, liveInput, noSteps, pickOctc, pickOctcSeries, pickPhases, pickRegulation,
  refusalKey, toOltc, type FormState,
} from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { readSelectorPanel } from "./mcp";

/** A switch there and back must leave every requirement in force (2026-12-30, web retest 21-25). */
const run = (f: FormState) => {
  const s = formSelectInput(f);
  return s.ok ? selectOltc(s.input, true) : null;
};
/** What goes to the engine; the off-circuit wiring says nothing on load. */
const sized = (f: FormState) => {
  const s = formSelectInput(f);
  return s.ok ? { ...s.input, ...(s.input.dutyKind === "octc" ? {} : { octcSeries: undefined }) } : s;
};
const model = (f: FormState) => run(f)?.results[0]?.model;
const reload = (f: FormState) => decodeForm(encodeForm(f)).form;
const oil = setArc(setField(INITIAL_FORM, "earthUm", 126), false);
const amps = (f: FormState, a: number) => patchInput(pickRatingEntry(f, "lowest_tap"), "throughCurrentA", a);
/** 600 A and 2200 V, oil. */
const heavy = patchInput(editStepPct(amps(oil, 600), 0, true), "stepVoltageV", 2200);

describe("what the user stated stays in force", () => {
  it("21: the step voltage of the order, on either rating entry", () => {
    const f: FormState = { ...setField(oil, "transformerMva", 60), osImaxA: 350, osUstV: 4001 };
    expect(run(f)?.ok).toBe(false);
    const byCurrent = pickRatingEntry(f, "lowest_tap");
    for (const g of [byCurrent, reload(byCurrent), pickRatingEntry(byCurrent, "capacity")]) {
      expect(run(g)?.ok).toBe(false);
      expect(run(g)?.errorsZh.join()).toContain("4001 V");
    }
  });

  it("22: a safety factor picked by hand, also where it equals the other default", () => {
    const f = commitSafetyK(amps(oil, 550), 1.2);
    const back = setCurrentBasis(reload(setCurrentBasis(f, "rated")), "lowest_tap");
    expect(back.safetyK).toBe(1.2);
    expect(formSelectInput(back)).toMatchObject({ ok: true, input: { throughCurrentA: 660 } });
    expect(model(back)).toBe(model(f));
    const menu = pickRatingEntry(pickRatingEntry(f, "rated"), "lowest_tap");
    expect([menu.safetyK, menu.input.throughCurrentA]).toEqual([1.2, 550]);
    // The mirror of it: ×1 by hand on the rated current.
    const one = commitSafetyK(setCurrentBasis(INITIAL_FORM, "rated"), 1);
    expect(setCurrentBasis(setCurrentBasis(one, "lowest_tap"), "rated").safetyK).toBe(1);
  });

  it("22: an untouched factor still follows the basis, and picking the default hands it back", () => {
    const rated = setCurrentBasis(INITIAL_FORM, "rated");
    expect([rated.safetyK, setCurrentBasis(rated, "lowest_tap").safetyK]).toEqual([1.2, 1]);
    const undone = commitSafetyK(commitSafetyK(INITIAL_FORM, 1.2), 1);
    expect(setCurrentBasis(undone, "rated").safetyK).toBe(1.2);
  });

  it("23: a1 over 无载 and back", () => {
    const f = patchInput(heavy, "insulA1BilKv", 151);
    const off = pickOctc(f);
    expect(liveInput(off).insulA1BilKv).toBeUndefined();
    const back = toOltc(reload(off));
    expect(sized(back)).toEqual(sized(f));
    expect(run(back)?.ok).toBe(false);
    expect(run(back)?.errorsZh).toEqual(run(f)?.errorsZh);
    expect(model(patchInput(back, "insulA1BilKv", 150))).toMatch(/^CMIII-600Y/);
  });

  it("24: b over a single-phase switch and back", () => {
    const f = patchInput(heavy, "insulBBilKv", 461);
    expect(model(f)).toContain("DE-");
    const one = pickPhases(f, "I");
    expect(formSelectInput(one)).toMatchObject({ ok: true, input: { insulBBilKv: undefined } });
    expect(model(pickPhases(reload(one), "III"))).toBe(model(f));
  });

  it("25: +0 then −0 stops the selection, in either order and after a reload", () => {
    const off = pickOctc(setField(oil, "transformerMva", 100));
    for (const [a, b] of [["plus", "minus"], ["minus", "plus"]] as const) {
      const zero = setTapSide(setTapSide(off, a, 0), b, 0);
      for (const f of [zero, reload(zero)]) {
        expect(noSteps(f)).toBe(true);
        const s = formSelectInput(f);
        expect(s.ok).toBe(false);
        if (!s.ok) expect(refusalKey(f, s)).toBe("needInput");
      }
      expect(model(setTapSide(zero, "minus", 2))).toBeTruthy();
    }
    const zero = setTapSide(setTapSide(off, "plus", 0), "minus", 0);
    expect(readSelectorPanel({ web: encodeForm(zero) }, { includeUpdateCheck: false })).toMatchObject({
      ok: false, model: null, errors: ["请填写调压级数（+ / −）。"],
    });
  });

  it("the ±N of an on-load job is not taken for +0 / −0", () => {
    expect(noSteps({ ...INITIAL_FORM, tapPlus: 0, tapMinus: 0 })).toBe(false);
  });

  it("construction, grade, contact and steps of each side of 有载 / 无载", () => {
    const on = patchInput(patchInput(oil, "preferStructure", "combined"), "selectorSize", "D");
    let off = pickOctc(on);
    expect(off.input).toMatchObject({ preferStructure: "auto", selectorSize: "auto" });
    off = patchInput(setTapSide(setTapSide(patchInput(off, "preferStructure", "drum"), "plus", 1), "minus", 3), "octcContact", "6x5A");
    const again = reload(toOltc(off));
    expect(sized(again)).toEqual(sized(on));
    expect(formSelectInput(pickOctc(again))).toEqual(formSelectInput(off));
  });

  it("two positions stay with the Y-D wiring they were picked for", () => {
    const off = pickOctcSeries(pickOctc(INITIAL_FORM), "VI");
    expect(formSelectInput(pickOctc(toOltc(off)))).toEqual(formSelectInput(off));
  });

  it("a grade over a mounting without one, c1 over another regulation", () => {
    const g = patchInput(INITIAL_FORM, "selectorSize", "D");
    expect(formSelectInput(setMounting(setMounting(g, "on_tank"), "in_tank"))).toEqual(formSelectInput(g));
    const c = patchInput(pickRegulation(INITIAL_FORM, "coarse_fine"), "insulC1BilKv", 300);
    expect(formSelectInput(pickRegulation(pickRegulation(c, "reversing"), "coarse_fine"))).toEqual(formSelectInput(c));
  });

  it("a stored side the page could not have made is left out", () => {
    expect(decodeForm("od=drum_Z_6x5A&k=1.1").form.otherDuty).toBeNull();
    expect(decodeForm("od=drum_auto_%3Cb%3E&k=1.1").form.otherDuty).toBeNull();
  });
});
