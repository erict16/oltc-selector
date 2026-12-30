import { describe, expect, it } from "vitest";
import { replacedNotes } from "../components/selector/autoFilled";
import { selectorSizesForUm } from "./catalog";
import { selectOltc } from "./engine";
import { patchInput, setField } from "./formEdits";
import { liveInput, INITIAL_FORM, formSelectInput, pickKind, type FormState } from "./formState";
import { earthPick, gradePick } from "./insulationPick";
import type { ModelResult, SelectorSize } from "./types";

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

const um = (f: FormState, kv: number) => setField(f, "earthUm", kv);
const size = (f: FormState, g: SelectorSize) => patchInput(f, "selectorSize", g);
/** What the two menus show beside the type. */
const shown = (f: FormState) => {
  const m = first(f);
  return { um: earthPick(f, m).picked, grade: gradePick(f, m)?.picked ?? null, type: `${m.umKv}${m.selectorSize}` };
};

describe("menus and kV boxes agree with the type", () => {
  it.each([{ bilKv: 550 }, { pfKv: 230 }])("ignores an invalidated Um with one earth test %o", (test) => {
    const oldPick = values(um(auto, 72.5), test);
    expect(shown(oldPick)).toEqual(shown(values(auto, test)));
    expect(shown(oldPick)).toMatchObject({ um: null, type: "170C" });
    expect(shown(um(oldPick, 126))).toMatchObject({ um: 126, type: "126C" });
  });
  it("a pick that holds the typed values is the class on the type", () => {
    const f = size(um(values(auto, { bilKv: 550, pfKv: 230, acrossTapBilKv: 350, acrossTapPfKv: 82 }), 252), "DE");
    expect(shown(f)).toEqual({ um: 252, grade: "DE", type: "252DE" });
    expect(f.input.acrossTapBilKv).toBe(350);
  });
  it("a pick below the typed values gives way to Auto, and the values stay", () => {
    const f = values(size(um(auto, 72.5), "B"), { bilKv: 550, pfKv: 230, acrossTapBilKv: 351, acrossTapPfKv: 82 });
    expect(shown(f)).toEqual({ um: null, grade: null, type: "126D" });
  });
  it("clearing the values brings the pick back", () => {
    const f = values(size(auto, "B"), { acrossTapBilKv: 351 });
    expect(shown(f).grade).toBeNull();
    expect(shown(values(f, { acrossTapBilKv: undefined }))).toMatchObject({ grade: "B", type: "170B" });
  });
  it("classes below the typed values are not offered", () => {
    const f = values(auto, { bilKv: 550, pfKv: 230, acrossTapBilKv: 351 });
    expect([72.5, 126, 252].map(earthPick(f, null).holds)).toEqual([false, true, true]);
    const g = gradePick(f, first(f))!;
    expect(g.sizes.filter(g.holds)).toEqual(["D", "DE", "E"]);
  });
  it.each([72.5, 126, 170, 252])("every pair at %i kV: the menus never disagree with the type", (kv) => {
    for (const g of ["B", "C", "D", "DE", "E"] as const) {
      for (const a of [undefined, 260, 265, 266, 350, 351, 460, 461, 550, 551, 670]) {
        for (const li of [undefined, 350, 550, 1050]) {
          const f = values(size(um(auto, kv), g), { acrossTapBilKv: a, bilKv: li });
          const m = first(f);
          const s = shown(f);
          if (s.um) expect(m.umKv, m.model).toBe(s.um);
          if (s.grade) expect(m.selectorSize, m.model).toBe(s.grade);
        }
      }
    }
  });
  it("no grade menu where the switch carries none", () => {
    expect(gradePick(patchInput(auto, "preferStructure", "compound"), null)).toBeNull();
  });
  it("offers only the grades made at the Um", () => {
    expect(selectorSizesForUm(145)).toEqual(["C", "D", "DE"]);
    expect(selectorSizesForUm(363)).toEqual(["DE"]);
    expect(selectorSizesForUm(0)).toEqual(["B", "C", "D", "DE"]);
  });
});

describe("a hand pick that changes the type says why", () => {
  it("compound to combined", () => {
    const f = size(INITIAL_FORM, "C");
    const free = first(INITIAL_FORM);
    expect(free.selectorSize).toBe("");
    expect(replacedNotes("zh", f, first(f), free)).toEqual(["复合式没有分接选择器等级，指定 C 级后改选组合式。"]);
    expect(replacedNotes("zh", INITIAL_FORM, free, null)).toEqual([]);
  });
  it("a Um the type is not made at", () => {
    const f = um(auto, 145);
    const m = first(f);
    expect(m.umKv).toBe(170);
    const said = [...replacedNotes("zh", f, m, null), ...m.cautionsZh].filter((x) => x.includes("145"));
    expect(said).toHaveLength(1);
    // The row follows the type, not the class that could not be had.
    expect(shown(f).um).toBeNull();
  });
  it("a Um without that grade does not blame the insulation", () => {
    const m = first(size(um(auto, 363), "C"));
    expect(m.selectorSize).toBe("DE");
    expect(m.cautionsZh).toContain("开关设备电压 363 kV 没有 C 级选择器，已自动按 DE 级选。");
    expect(m.cautionsZh.join()).not.toContain("绝缘要求");
  });
  it("the grade does not count on a compound construction, and is there again after it", () => {
    const compound = patchInput(size(auto, "D"), "preferStructure", "compound");
    expect(liveInput(compound).selectorSize).toBe("auto");
    expect(liveInput(patchInput(compound, "preferStructure", "auto")).selectorSize).toBe("D");
  });
});
