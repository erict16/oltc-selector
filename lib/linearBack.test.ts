import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import { applyMid, setMounting, setTapSide } from "./formEdits";
import {
  editStepPct, formSelectInput, INITIAL_FORM, pickOctc, pickOctcSeries, pickPm, pickRegulation, readLine, toOltc, type FormState,
} from "./formState";
import { decodeForm, decodePanelForm, encodeForm } from "./formUrl";
import type { Regulation } from "./types";

const W = INITIAL_FORM;
const reg = (f: FormState, ...to: Regulation[]) => to.reduce(pickRegulation, f);
const linear = (f: FormState) => reg(f, "linear");
const custom = (plus: number, minus: number, f = W) => setTapSide(setTapSide(pickPm(f, ""), "plus", plus), "minus", minus);
const reload = (f: FormState) => decodeForm(encodeForm(f)).form;
const model = (f: FormState) => {
  const s = formSelectInput(f);
  return s.ok ? selectOltc(s.input).results[0]?.model : undefined;
};
const range = (f: FormState) => [f.pm, f.tapPlus, f.tapMinus, f.input.regulation];

describe("linear and back", () => {
  it("an untouched ±8 is the form it was, 中间位 included", () => {
    expect(reg(W, "linear", "reversing")).toEqual(W);
    expect(encodeForm(reg(W, "linear", "reversing"))).toBe("");
  });
  it("every ±N of both lists comes back with its type", () => {
    for (const r of ["reversing", "coarse_fine"] as const) for (let n = r === "reversing" ? 4 : 8; n <= 17; n++) {
      const f = pickPm(reg(W, r), String(n));
      const back = reg(f, "linear", r);
      expect(range(back)).toEqual([String(n), n, n, r]);
      expect([back.input, back.tapRange, back.stepsFrom]).toEqual([f.input, null, undefined]);
      expect(model(back)).toBe(model(f));
    }
  });
  it("中间位 1 picked by hand is still 1 on the same 调压方式, the usual one on the other", () => {
    const one = applyMid(W, "1");
    expect(reg(one, "linear", "reversing").input).toEqual(one.input);
    expect(reg(one, "linear", "coarse_fine").input).toEqual(reg(one, "coarse_fine").input);
  });
  it("on the other 调压方式 it is what picking that one straight away gives: ±4 goes up to ±8", () => {
    for (const n of ["4", "7", "8", "12", "17"]) {
      const f = pickPm(W, n);
      expect(range(reg(f, "linear", "coarse_fine"))).toEqual(range(reg(f, "coarse_fine")));
    }
    expect(range(reg(pickPm(W, "4"), "linear", "coarse_fine"))).toEqual(["8", 8, 8, "coarse_fine"]);
    expect(range(reg(pickPm(reg(W, "coarse_fine"), "12"), "linear", "reversing"))).toEqual(["12", 12, 12, "reversing"]);
  });
  it("+8/−6 stays +8/−6, both ways", () => {
    for (const r of ["reversing", "coarse_fine"] as const) {
      const f = custom(8, 6, reg(W, r));
      const back = reg(f, "linear", r);
      expect(range(back)).toEqual(["", 8, 6, r]);
      expect(back.input).toEqual(f.input);
      expect(model(back)).toBe(model(f));
    }
  });
  it("an even custom range stays a custom one", () => {
    expect(range(reg(custom(8, 8), "linear", "reversing"))).toEqual(["", 8, 8, "reversing"]);
  });
  it("steps changed in linear are the user's: never the old ±N, never raised to the list", () => {
    for (const [plus, minus] of [[10, 8], [10, 10], [4, 4], [8, 6], [3, 3]] as const) for (const r of ["reversing", "coarse_fine"] as const) {
      const f = reg(setTapSide(setTapSide(linear(W), "plus", plus), "minus", minus), r);
      expect(range(f)).toEqual(["", plus, minus, r]);
    }
  });
  it("steps changed and changed back are still the user's: ±4 by hand is not raised to ±8", () => {
    const four = linear(pickPm(W, "4"));
    const f = setTapSide(setTapSide(four, "plus", 5), "plus", 4);
    for (const g of [f, reload(f)]) expect(range(reg(g, "coarse_fine"))).toEqual(["", 4, 4, "coarse_fine"]);
    expect(setTapSide(four, "plus", 4).stepsFrom).toEqual(four.stepsFrom);
  });
  it("a second turn does not bring back a ±N from before the last one", () => {
    const edited = reg(setTapSide(linear(W), "minus", 6), "reversing");
    const again = setTapSide(linear(edited), "minus", 8);
    expect(range(reg(again, "reversing"))).toEqual(["", 8, 8, "reversing"]);
    expect(linear(linear(W)).stepsFrom).toEqual(linear(W).stepsFrom);
  });
  it("the step % set in linear comes along", () => {
    const back = reg(editStepPct(linear(W), 2.5), "reversing");
    expect([back.pm, back.stepPercentPct, back.stepStated]).toEqual(["8", 2.5, true]);
    expect(formSelectInput(back)).toEqual(formSelectInput(editStepPct(W, 2.5)));
  });
  it("another tender line leaves nothing of it", () => {
    const f = readLine(linear(W), "27 MVA 33±8x2.5%/11 kV Dyn11 linear");
    expect(f.stepsFrom).toBeUndefined();
    expect(range(reg(f, "reversing"))).toEqual(["", 8, 8, "reversing"]);
  });
  it("steps outside the list, from a read line, are never changed for fewer", () => {
    const f = readLine(W, "40 MVA 110±20x0.625%/11 kV YNd11");
    expect(f.pm).toBe("20");
    expect(range(reg(f, "linear", "reversing"))).toEqual(["20", 20, 20, "reversing"]);
    expect(range(reg(f, "coarse_fine"))).toEqual(["20", 20, 20, "coarse_fine"]);
    const two = readLine(W, "40 MVA 110±2x2.5%/11 kV YNd11");
    expect(range(reg(two, "reversing"))).toEqual(range(two));
    expect(range(reg(two, "linear", "reversing"))).toEqual(["2", 2, 2, "reversing"]);
  });
});

describe("linear and back, with 无载 and dry in between", () => {
  const twelve = pickPm(W, "12");
  it("无载 and back, before or after linear", () => {
    expect(range(reg(toOltc(pickOctc(linear(twelve))), "reversing"))).toEqual(["12", 12, 12, "reversing"]);
    expect(range(toOltc(pickOctc(reg(twelve, "linear", "reversing"))))).toEqual(["12", 12, 12, "reversing"]);
    expect(range(reg(toOltc(pickOctcSeries(pickOctc(linear(twelve)), "VI")), "reversing"))).toEqual(["12", 12, 12, "reversing"]);
  });
  it("the ±N and its 中间位 come back whatever is picked off circuit", () => {
    for (const f of [twelve, pickPm(W, "4"), applyMid(W, "1"), pickPm(reg(W, "coarse_fine"), "10"), readLine(W, "40 MVA 110±20x0.625%/11 kV YNd11")]) {
      for (const off of [pickOctc(f), pickOctcSeries(pickOctc(f), "VI"), pickOctcSeries(pickOctcSeries(pickOctc(f), "VI"), "IV"), setTapSide(pickOctc(f), "plus", 3)]) {
        for (const o of [off, reload(off)]) {
          const on = toOltc(o);
          expect([on.pm, on.input.regulation, on.input.midPositions, on.input.positions, on.input.pitch]).toEqual(
            [f.pm, f.input.regulation, f.input.midPositions, f.input.positions, f.input.pitch]);
          expect(formSelectInput(on)).toMatchObject({ input: { throughCurrentA: (formSelectInput(f) as { input: { throughCurrentA: number } }).input.throughCurrentA } });
        }
      }
    }
  });
  it("the off-circuit steps never come along", () => {
    const back = reg(toOltc(setTapSide(pickOctc(linear(custom(8, 6))), "plus", 3)), "reversing");
    expect(range(back)).toEqual(["", 8, 6, "reversing"]);
  });
  it("dry and back: the ±N, its 调压方式 and 中间位", () => {
    for (const f of [W, twelve, applyMid(W, "1"), pickPm(reg(W, "coarse_fine"), "12")]) {
      expect(setMounting(setMounting(f, "dry_type"), "in_tank").input).toEqual(f.input);
      expect(setMounting(setMounting(f, "dry_type"), "in_tank").pm).toBe(f.pm);
    }
  });
  it("dry: 正反调 picked there brings the ±N back too; linear from before stays linear", () => {
    expect(range(reg(setMounting(twelve, "dry_type"), "reversing"))).toEqual(["12", 12, 12, "reversing"]);
    const lin = setMounting(setMounting(linear(twelve), "dry_type"), "in_tank");
    expect(range(lin)).toEqual(["", 12, 12, "linear"]);
    expect(range(reg(lin, "reversing"))).toEqual(["12", 12, 12, "reversing"]);
  });
  it("dry: a custom range stays one, +8/−6, +4/−4 or one set while dry", () => {
    for (const [a, b] of [[8, 6], [4, 4]] as const) expect(range(setMounting(setMounting(custom(a, b), "dry_type"), "in_tank"))).toEqual(["", a, b, "reversing"]);
    const ten = setTapSide(setTapSide(setMounting(W, "dry_type"), "plus", 10), "minus", 10);
    expect(range(setMounting(ten, "in_tank"))).toEqual(["", 10, 10, "reversing"]);
  });
  it("dry, 无载 and back, with dry left on either side", () => {
    for (const f of [W, twelve, applyMid(W, "1"), pickPm(reg(W, "coarse_fine"), "12")]) {
      const off = pickOctc(setMounting(f, "dry_type"));
      expect(setMounting(toOltc(off), "in_tank").input).toMatchObject({ ...f.input, octcSeries: "auto" });
      expect(toOltc(setMounting(off, "in_tank")).input).toMatchObject({ ...f.input, octcSeries: "auto" });
      expect(toOltc(setMounting(off, "in_tank")).pm).toBe(f.pm);
    }
    expect(range(toOltc(setMounting(pickOctc(setMounting(linear(twelve), "dry_type")), "in_tank")))).toEqual(["", 12, 12, "linear"]);
  });
  it("dry: 调压方式 picked there is the user's, also linear, and nothing from before dry undoes it", () => {
    const picked = linear(pickPm(reg(setMounting(reg(W, "coarse_fine"), "dry_type"), "reversing"), "4"));
    const leave = (f: FormState) => setMounting(f, "in_tank");
    for (const f of [leave(picked), leave(reload(picked)), leave(toOltc(pickOctc(picked))), toOltc(leave(reload(pickOctc(picked))))]) {
      expect(range(f)).toEqual(["", 4, 4, "linear"]);
      expect(formSelectInput(f)).toMatchObject({ input: { throughCurrentA: expect.closeTo(138.12, 1) } });
      expect(range(reg(f, "reversing"))).toEqual(["4", 4, 4, "reversing"]);
    }
    const g = pickPm(reg(setMounting(W, "dry_type"), "coarse_fine"), "12");
    for (const f of [leave(g), leave(toOltc(pickOctc(g))), toOltc(leave(pickOctc(g)))]) expect(range(f)).toEqual(["12", 12, 12, "coarse_fine"]);
  });
  it("±20, outside the list, keeps its 调压方式 over 无载", () => {
    const g = reg(readLine(W, "40 MVA 110±20x0.625%/11 kV YNd11"), "coarse_fine");
    for (const f of [toOltc(pickOctc(g)), toOltc(reload(pickOctc(g)))]) {
      expect(range(f)).toEqual(["20", 20, 20, "coarse_fine"]);
      expect(f.input.positions).toBe(g.input.positions);
    }
  });
  it("dry picked off circuit: linear on load, and the ±N with 正反调", () => {
    const on = toOltc(setMounting(pickOctc(twelve), "dry_type"));
    expect(range(on)).toEqual(["", 12, 12, "linear"]);
    expect(range(reg(on, "reversing"))).toEqual(["12", 12, 12, "reversing"]);
    expect(range(setMounting(on, "in_tank"))).toEqual(["12", 12, 12, "reversing"]);
  });
});

describe("a reload in between", () => {
  it("keeps what 正反调 goes back to, and so does the panel's form", () => {
    for (const f of [W, applyMid(W, "1"), pickPm(reg(W, "coarse_fine"), "12")]) {
      const lin = linear(f);
      expect(reload(lin)).toEqual(lin);
      expect(decodePanelForm(encodeForm(lin))!.form).toEqual(lin);
      expect(reg(reload(lin), f.input.regulation).input).toEqual(f.input);
    }
  });
  it("what linear goes back to does not count where the on-load steps say otherwise", () => {
    const one = pickOctc(applyMid(W, "1"));
    for (const f of [one, W, pickOctc(custom(8, 8)), pickOctc(linear(pickPm(W, "12"))), linear(custom(8, 6)), pickPm(reg(W, "coarse_fine"), "9")]) {
      const p = new URLSearchParams(encodeForm(f));
      p.set("sf", "8W3");
      expect(decodePanelForm(String(p)), String(p)).toBeNull();
      const d = decodeForm(String(p));
      expect(d.form).toEqual({ ...f, stepsFrom: undefined });
      expect(d.fault?.keys).toEqual(["sf"]);
    }
    expect(toOltc(reload(one)).input).toMatchObject({ midPositions: 1, positions: 17 });
    // Nor does it hide currents that contradict each other.
    for (const sf of ["8W3", "x"]) expect(decodeForm(`mva=40&fu=1&mo=600&oi=300&ov=1&sf=${sf}`).fault?.clash).toBe(true);
  });
  it("a link that says something else than its steps changes nothing", () => {
    const f = decodeForm(`${encodeForm(setTapSide(linear(W), "plus", 10))}`).form;
    expect(range(reg(f, "reversing"))).toEqual(["", 10, 8, "reversing"]);
    const bad = decodeForm(encodeForm(linear(W)).replace("sf=8W3", "sf=x"));
    expect(bad.form.stepsFrom).toBeUndefined();
    expect(formSelectInput(bad.form)).toEqual(formSelectInput(linear(W)));
    // ±4 正反调 is not made with 中间位 3.
    const four = encodeForm(linear(pickPm(W, "4")));
    expect(four).toContain("sf=4W1");
    expect(decodePanelForm(four.replace("sf=4W1", "sf=4W3"))).toBeNull();
    expect(decodeForm(four.replace("sf=4W1", "sf=4W3")).form.stepsFrom).toBeUndefined();
  });
});
