import { describe, expect, it } from "vitest";
import { webHashFromArgv } from "./cliToForm";
import { explainType, readSelectorPanel, runSelect, selectArgv } from "./mcp";
import { formSelectInput, INITIAL_FORM, pickKind } from "./formState";
import { webFormulaSteps } from "./working";
import { selectOltc } from "./engine";
import { reviewDuty } from "./dutyReview";
import type { SelectInput } from "./types";

const base = pickKind(INITIAL_FORM, "auto");
function choose(values: Partial<SelectInput>, earthUm = 0) {
  const r = formSelectInput({ ...base, earthUm, input: { ...base.input, ...values } });
  if (!r.ok) throw Error("bad duty");
  const model = selectOltc(r.input).results[0]?.model;
  return { model, rows: model && reviewDuty(r.input, model, "zh")?.insulation };
}

describe("insulation at the selected unit", () => {
  it("does not lower automatic Um with one value, but still raises or rejects", () => {
    expect(choose({ pfKv: 140 }).model).toContain("/170C");
    expect(choose({ bilKv: 550 }).model).toContain("/170C");
    expect(choose({ bilKv: 550, pfKv: 230 }).model).toContain("/126C");
    expect(choose({ bilKv: 550, pfKv: 230 }, 170).model).toContain("/170C");
    expect(choose({ bilKv: 550 }, 126).model).toContain("/126C");
    expect(choose({ bilKv: 751 }).model).toContain("/252D");
    expect(choose({ bilKv: 1176 }).model).toBeUndefined();
  });
  it("distinguishes an inferred class from an explicit OS class in the formula", () => {
    for (const earthUm of [0, 170]) {
      const r = formSelectInput({ ...base, earthUm, input: { ...base.input, pfKv: 140 } });
      if (!r.ok) throw Error("bad duty");
      const steps = webFormulaSteps(r.duty, r.input, selectOltc(r.input).results[0]);
      expect(JSON.stringify(steps)).toContain(earthUm ? "U_{m,OS}" : "U_{m,req}");
    }
  });
  it("retains the missing test on AI selection and panel readback", () => {
    const duty = { kind: "auto", tap: "junction", hv: 220, mv: 110, mva: 25, pm: 8, earth_ac: 140, lang: "zh" } as const;
    for (const result of [runSelect(duty), readSelectorPanel({ web: webHashFromArgv(selectArgv(duty)), lang: "zh" })]) {
      expect(result.model).toContain("/170C");
      expect(result.cautions).toContain("待确认对地雷电冲击。");
    }
  });
  it("keeps a1 pending on an unverified replacement and b inapplicable on single units", () => {
    for (const values of [{ insulA1BilKv: 151 }, { insulA1PfKv: 31 }]) {
      const { rows, model } = choose({ ...values, insulBBilKv: 999 });
      expect(model).toContain("SDZV");
      expect(rows).toEqual(expect.arrayContaining([
        expect.objectContaining({ id: "a1", state: "unverified" }),
        expect.objectContaining({ id: "b", state: "inapplicable" }),
        expect.objectContaining({ id: "a", state: "missing" }),
      ]));
    }
  });
  it("identifies the limiting earth test even when an oil family has higher ratings", () => {
    const r = formSelectInput(INITIAL_FORM);
    if (!r.ok) throw Error("bad duty");
    const out = selectOltc({ ...r.input, mounting: "on_tank", bilKv: 351, pfKv: 140 });
    expect(out.ok).toBe(false);
    expect(out.errorsZh).toEqual([expect.stringMatching(/雷电.*351.*350/)]);
  });
  it("holds the VCM a thresholds across three earth classes (243 combinations)", () => {
    for (const [bilKv, pfKv, um] of [[550, 230, 126], [750, 325, 170], [1050, 460, 252]]) {
      for (const li of [264, 265, 266, 349, 350, 351, 459, 460, 461]) {
        for (const ac of [49, 50, 51, 81, 82, 83, 104, 105, 106]) {
          const grade = li <= 265 && ac <= 50 ? "B" : li <= 350 && ac <= 82 ? "C"
            : li <= 460 && ac <= 105 ? "D" : "DE";
          const { model } = choose({ bilKv, pfKv, acrossTapBilKv: li, acrossTapPfKv: ac });
          expect(model, `Um ${um}, a ${li}/${ac}`).toContain(`CM2I-500/${um}${grade}-`);
        }
      }
    }
  });
  it("marks the precise failing test when reviewing an existing unit", () => {
    const duty = { iu: 200, um: 170, conn: "Y", pm: 8, reg: "W", across_li: 351, across_ac: 82 } as const;
    expect(explainType("CM2III-500Y/170C-10193W", "zh", duty)).toMatchObject({
      review: { status: "outside", insulation: expect.arrayContaining([
        { id: "a", test: "LI", required: 351, limit: 350, state: "fail" },
        { id: "a", test: "AC", required: 82, limit: 82, state: "pass" },
      ]) },
    });
  });
});
