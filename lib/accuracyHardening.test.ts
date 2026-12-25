import { describe, expect, it } from "vitest";
import { autoFilledNotes, dutyReminder } from "../components/selector/autoFilled";
import { reviewDuty } from "./dutyReview";
import { selectOltc } from "./engine";
import { INITIAL_FORM, formSelectInput, pickKind, toOctc } from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { checkInputSanity } from "./inputSanity";
import { deriveDuty } from "./transformer";

describe("earth withstand (LI / AC) in web formState & URL", () => {
  it("snaps intermediate earth withstand AC 185 / LI 450 kV to Um 126 kV", () => {
    const form = {
      ...INITIAL_FORM,
      earthUm: 0,
      input: { ...INITIAL_FORM.input, bilKv: 450, pfKv: 185 },
    };
    const r = formSelectInput(form);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.input.umKv).toBe(126);
    const out = selectOltc(r.input);
    expect(out.ok).toBe(true);
    expect(out.results[0]?.umKv).toBe(126);
  });

  it("lets the stricter axis win on mixed earth withstand AC 200 / LI 650 kV", () => {
    const form = {
      ...INITIAL_FORM,
      earthUm: 0,
      input: { ...INITIAL_FORM.input, bilKv: 650, pfKv: 200 },
    };
    const r = formSelectInput(form);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.input.umKv).toBe(145);
    const out = selectOltc(r.input);
    expect(out.ok).toBe(true);
    expect(out.results[0]?.umKv).toBeGreaterThanOrEqual(145);
  });

  it("uses OCTC's own 72.5 kV LI 325 kV table so LI 350 kV steps up to 126 kV", () => {
    const base = toOctc(INITIAL_FORM);
    const form = {
      ...base,
      earthUm: 0,
      input: { ...base.input, bilKv: 350, pfKv: 140 },
    };
    const r = formSelectInput(form);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.input.umKv).toBe(126);
  });

  it("round-trips earth bilKv / pfKv through formUrl cleanly", () => {
    const form = {
      ...INITIAL_FORM,
      earthUm: 0,
      input: { ...INITIAL_FORM.input, bilKv: 450, pfKv: 185 },
    };
    const hash = encodeForm(form);
    const decoded = decodeForm(hash);
    expect(decoded.form.earthUm).toBe(0);
    expect(decoded.form.input.bilKv).toBe(450);
    expect(decoded.form.input.pfKv).toBe(185);
  });

  it("clears both autoFilledNotes and the dutyReminder badge once earth LI/AC is entered", () => {
    const autoBase = pickKind(INITIAL_FORM, "auto");
    const autoWithEarth = {
      ...autoBase,
      earthUm: 0,
      input: { ...autoBase.input, bilKv: 750, pfKv: 325 },
    };
    const r = formSelectInput(autoWithEarth);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const out = selectOltc(r.input);
    const model = out.results[0]!.model;
    const duty = deriveDuty({
      kind: "auto",
      tapPoint: autoWithEarth.tapPoint,
      winding: "star",
      mva: autoWithEarth.transformerMva,
      tapKv: 0,
      hvKv: autoWithEarth.hvKv,
      mvKv: autoWithEarth.mvKv,
      minusSteps: 8,
      stepFraction: 0.0125,
      safetyK: 1,
      earthUmKv: r.input.umKv,
    });
    const notes = autoFilledNotes("zh", autoWithEarth, model, [], false, r.input.umKv);
    expect(notes.join(" ")).not.toContain("未填开关对地绝缘");
    const rev = reviewDuty(r.input, model, "zh", duty.umAssumed, false);
    expect(dutyReminder("zh", rev, autoWithEarth, duty).show).toBe(false);
  });

  it("treats switch earthUm as floor and lets higher transformer earth LI/AC raise it", () => {
    const raised = formSelectInput({
      ...INITIAL_FORM,
      earthUm: 72.5,
      input: { ...INITIAL_FORM.input, bilKv: 450, pfKv: 185 },
    });
    expect(raised.ok).toBe(true);
    if (raised.ok) expect(raised.input.umKv).toBe(126);

    const floored = formSelectInput({
      ...INITIAL_FORM,
      earthUm: 170,
      input: { ...INITIAL_FORM.input, bilKv: 450, pfKv: 185 },
    });
    expect(floored.ok).toBe(true);
    if (floored.ok) expect(floored.input.umKv).toBe(170);
  });

  it("shows dutyReminder on 220 kV winding_mid when earth insulation is unset, and clears once filled", () => {
    const midUnset = {
      ...INITIAL_FORM,
      windingRatedKv: 220,
      tapPoint: "winding_mid" as const,
      earthUm: 0,
    };
    const r1 = formSelectInput(midUnset);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    const m1 = selectOltc(r1.input).results[0]!.model;
    const rev1 = reviewDuty(r1.input, m1, "zh", r1.duty.umAssumed, false);
    expect(dutyReminder("zh", rev1, midUnset, r1.duty).show).toBe(true);

    const midSet = {
      ...midUnset,
      input: { ...midUnset.input, bilKv: 750, pfKv: 325 },
    };
    const r2 = formSelectInput(midSet);
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    const m2 = selectOltc(r2.input).results[0]!.model;
    const rev2 = reviewDuty(r2.input, m2, "zh", r2.duty.umAssumed, false);
    expect(dutyReminder("zh", rev2, midSet, r2.duty).show).toBe(false);
  });
});

describe("engine withstand ranking & input sanity", () => {
  it("ranks verified a1 family (CV2, 200/50) ahead of unverified SDZV when a1_li = 160", () => {
    const out = selectOltc({
      mounting: "in_tank",
      medium: "oil_vacuum",
      preferVacuum: true,
      phases: "III",
      connection: "Y",
      throughCurrentA: 150,
      umKv: 72.5,
      stepVoltageV: 800,
      regulation: "reversing",
      plusMinusSteps: 8,
      mdu: "none",
      insulA1BilKv: 160,
      insulA1PfKv: 35,
    });
    expect(out.ok).toBe(true);
    expect(out.results[0]?.seriesId).toBe("cv2");
  });

  it("flags swapped earth LI/AC and a1 > a in checkInputSanity", () => {
    const w = checkInputSanity({
      earthLi: 140,
      earthAc: 350,
      acrossLi: 150,
      a1Li: 200,
    });
    const codes = w.map((x) => x.code);
    expect(codes).toContain("li_below_ac");
    expect(codes).toContain("a1_above_a");
  });
});
