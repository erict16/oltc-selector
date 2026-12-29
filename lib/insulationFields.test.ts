import { describe, expect, it } from "vitest";
import { replacedNotes } from "../components/selector/autoFilled";
import { selectorSizesForUm } from "./catalog";
import { selectOltc } from "./engine";
import { patchInput, pickEarth, pickWithstandGrade } from "./formEdits";
import { INITIAL_FORM, formSelectInput, pickKind, type FormState } from "./formState";
import type { ModelResult } from "./types";

/** The type the page shows first for this form. */
function first(f: FormState): ModelResult {
  const sized = formSelectInput(f);
  if (!sized.ok) throw new Error("not sized");
  const r = selectOltc(sized.input).results[0];
  if (!r) throw new Error("no type");
  return r;
}
const auto = pickKind(INITIAL_FORM, "auto");
const values = (f: FormState, v: Partial<FormState["input"]>): FormState => ({ ...f, input: { ...f.input, ...v } });

describe("开关设备电压: one question", () => {
  it("a class replaces typed earth values and keeps the winding values", () => {
    const f = pickEarth(values(auto, { bilKv: 550, pfKv: 230, acrossTapBilKv: 351, acrossTapPfKv: 82 }), 252);
    expect(f.earthUm).toBe(252);
    expect([f.input.bilKv, f.input.pfKv]).toEqual([undefined, undefined]);
    expect(f.input.acrossTapBilKv).toBe(351);
    expect(first(f).umKv).toBe(252);
  });
  it("typed values replace the class", () => {
    const f = values(pickEarth(pickEarth(auto, 72.5), "fill"), { bilKv: 550, pfKv: 230 });
    expect(f.earthUm).toBe(0);
    expect(first(f).umKv).toBe(126);
  });
  it("Auto clears both", () => {
    expect(pickEarth(values(pickEarth(auto, 252), { bilKv: 1050 }), "auto")).toEqual({
      ...auto, input: { ...auto.input, bilKv: undefined, pfKv: undefined },
    });
  });
});

describe("选择器等级: one question", () => {
  it.each(["B", "C", "D", "DE"] as const)("grade %s is the grade on the type", (g) => {
    const f = pickWithstandGrade(values(auto, { acrossTapBilKv: 351, acrossTapPfKv: 82, insulA1BilKv: 100 }), g);
    expect(f.input.acrossTapBilKv).toBeUndefined();
    expect(f.input.insulA1BilKv).toBeUndefined();
    expect(first(f).selectorSize).toBe(g);
  });
  it("typed values replace the grade, and earth values stay", () => {
    const f = pickWithstandGrade(values(pickWithstandGrade(auto, "DE"), { bilKv: 550, pfKv: 230 }), "fill");
    expect(f.input.selectorSize).toBe("auto");
    expect(f.input.bilKv).toBe(550);
    expect(first(values(f, { acrossTapBilKv: 351, acrossTapPfKv: 82 })).selectorSize).toBe("D");
  });
  it("offers only the grades made at the Um", () => {
    expect(selectorSizesForUm(145)).toEqual(["C", "D", "DE"]);
    expect(selectorSizesForUm(363)).toEqual(["DE"]);
    expect(selectorSizesForUm(0)).toEqual(["B", "C", "D", "DE"]);
  });
});

describe("a hand pick that changes the type says why", () => {
  it("compound to combined", () => {
    const f = pickWithstandGrade(INITIAL_FORM, "C");
    const free = first(INITIAL_FORM);
    expect(free.selectorSize).toBe("");
    expect(replacedNotes("zh", f, first(f), free)).toEqual(["复合式没有选择器等级，指定 C 级后改选组合式。"]);
    expect(replacedNotes("zh", INITIAL_FORM, free, null)).toEqual([]);
  });
  it("a Um the type is not made at", () => {
    const f = pickEarth(auto, 145);
    const m = first(f);
    expect(m.umKv).toBe(170);
    const said = [...replacedNotes("zh", f, m, null), ...m.cautionsZh].filter((x) => x.includes("145"));
    expect(said).toHaveLength(1);
  });
  it("a Um without that grade does not blame the insulation", () => {
    const m = first(pickWithstandGrade(pickEarth(auto, 363), "C"));
    expect(m.selectorSize).toBe("DE");
    expect(m.cautionsZh).toContain("开关设备电压 363 kV 没有 C 级选择器，已自动按 DE 级选。");
    expect(m.cautionsZh.join()).not.toContain("绝缘要求");
  });
  it("patchInput still drops the grade for a compound construction", () => {
    expect(patchInput(pickWithstandGrade(auto, "D"), "preferStructure", "compound").input.selectorSize).toBe("auto");
  });
});
