import { describe, expect, it } from "vitest";
import { applyMid, patchInput, pickRatingEntry, pickTap, pickWinding, setField, setMounting, setTapSide, setVoltageKv } from "./formEdits";
import {
  formSelectInput, INITIAL_FORM as W, pickApplication, pickKind, pickOctc, pickOctcSeries, pickPhases, pickPm, pickRegulation, pickSingleUnit, readLine, toOltc, type FormState,
} from "./formState";
import { decodeForm, decodePanelForm, encodeForm } from "./formUrl";
import { defaultPitch } from "./tapCode";
import type { Regulation } from "./types";
import { withOverloadA } from "./testOverload";

// A look at another choice and back changes nothing the user picked (2027-01-01, from a random walk over the form).
const reg = (f: FormState, ...to: Regulation[]) => to.reduce(pickRegulation, f);
const reload = (f: FormState) => decodeForm(encodeForm(f)).form;
const range = (f: FormState) => [f.pm, f.tapPlus, f.tapMinus, f.input.regulation, f.input.midPositions];
const TWENTY = "40 MVA 110±20x0.625%/11 kV YNd11";

describe("调压方式 there and back", () => {
  const four = pickPm(W, "4"), one = applyMid(W, "1");
  it("正反调 → 粗细调 → 正反调: ±4 is ±4 again, and 中间位 1 is 1", () => {
    for (const f of [four, pickPm(W, "7"), one, applyMid(pickPm(reg(W, "coarse_fine"), "9"), "1"), readLine(W, "40 MVA 110±2x2.5%/11 kV YNd11")]) {
      const was = f.input.regulation, other = was === "reversing" ? "coarse_fine" : "reversing";
      for (const way of [[other], ["linear", other], [other, "linear"], ["linear", other, "linear", other]] as Regulation[][]) {
        expect(reg(f, ...way, was), way.join()).toEqual(f);
        expect(reg(reload(reg(f, ...way)), was).input, way.join()).toEqual(f.input);
      }
    }
  });
  it("what one 调压方式 shows does not depend on the way to it", () => {
    expect(range(reg(four, "coarse_fine"))).toEqual(["8", 8, 8, "coarse_fine", 3]);
    expect(range(reg(four, "linear", "coarse_fine"))).toEqual(["8", 8, 8, "coarse_fine", 3]);
    expect(reg(four, "coarse_fine", "linear")).toEqual(reg(four, "linear"));
  });
  it("steps or 中间位 picked on the other one are the user's from then on", () => {
    expect(range(reg(pickPm(reg(four, "coarse_fine"), "8"), "reversing"))).toEqual(["8", 8, 8, "reversing", 3]);
    expect(range(reg(applyMid(reg(applyMid(W, "1"), "coarse_fine"), "3"), "reversing"))).toEqual(["8", 8, 8, "reversing", 3]);
    expect(range(reg(pickPm(reg(four, "coarse_fine"), ""), "reversing"))).toEqual(["", 8, 8, "reversing", 3]);
  });
  it("a side picked over a ±N makes it a custom range, never two ranges at once", () => {
    const f = setTapSide(pickPm(W, "10"), "plus", 16);
    expect(range(f)).toEqual(["", 16, 10, "reversing", 1]);
    expect(reload(f)).toEqual(f);
  });
  it("with 无载 or dry in between", () => {
    const g = reg(four, "coarse_fine");
    for (const f of [toOltc(pickOctc(g)), toOltc(reload(pickOctc(g))), setMounting(setMounting(g, "dry_type"), "in_tank")]) {
      expect(range(f)).toEqual(range(g));
      expect(range(reg(f, "reversing"))).toEqual(range(four));
    }
  });
  it("+0 / −0 stays empty: no steps are made up", () => {
    const none = setTapSide(setTapSide(pickPm(W, ""), "plus", 0), "minus", 0);
    for (const f of [none, reg(none, "linear"), reg(none, "linear", "reversing"), toOltc(pickOctc(none)), toOltc(reload(pickOctc(none))), setMounting(setMounting(none, "dry_type"), "in_tank")]) {
      expect([f.tapPlus, f.tapMinus]).toEqual([0, 0]);
      expect(formSelectInput(f)).toEqual({ ok: false, msgKey: "needInput" });
    }
  });
  it("the same off circuit: emptied there, it is empty again, not the preset", () => {
    const off = setTapSide(setTapSide(pickOctc(W), "plus", 0), "minus", 0);
    for (const f of [pickOctc(toOltc(off)), pickOctc(reload(toOltc(off)))]) {
      expect([f.tapPlus, f.tapMinus]).toEqual([0, 0]);
      expect(formSelectInput(f)).toEqual({ ok: false, msgKey: "needInput" });
    }
  });
  it("picked while dry, it is there after 无载; dry picked off circuit starts linear", () => {
    const dry = reg(setMounting(pickPm(W, "12"), "dry_type"), "reversing");
    for (const f of [toOltc(pickOctc(dry)), toOltc(reload(pickOctc(dry)))]) expect(range(f)).toEqual(["12", 12, 12, "reversing", 3]);
    expect(toOltc(setMounting(pickOctc(W), "dry_type")).input.regulation).toBe("linear");
    expect(toOltc(setMounting(setMounting(pickOctc(dry), "in_tank"), "dry_type")).input.regulation).toBe("linear");
  });
});

describe("the other choices", () => {
  it("类型: 开关位置 picked by hand is there again on either side", () => {
    for (const p of ["line_end", "winding_mid"] as const) {
      const f = pickTap(W, p), auto = pickKind(f, "auto");
      expect(auto.tapPoint).toBe("auto_junction");
      for (const g of [auto, reload(auto)]) expect(formSelectInput(pickKind(g, "two_winding"))).toEqual(formSelectInput(f));
      const mv = pickTap(auto, "auto_mv_line");
      expect(pickKind(pickKind(mv, "two_winding"), "auto")).toEqual(mv);
    }
  });
  it("类型: an untouched form is the first one again, and 三角形 still gives 中性点 back to 星形", () => {
    expect(pickKind(pickKind(W, "auto"), "two_winding")).toEqual(W);
    const delta = pickWinding(W, "delta");
    expect(pickWinding(pickKind(pickKind(delta, "auto"), "two_winding"), "star")).toEqual(W);
    const own = pickWinding(pickTap(W, "line_end"), "delta");
    expect(pickWinding(pickKind(pickKind(own, "auto"), "two_winding"), "star").tapPoint).toBe("line_end");
  });
  it("变压器相数: 开关相数 II or I is there again", () => {
    for (const p of ["I", "II", "III"] as const) {
      const f = pickPhases(W, p), unit = pickSingleUnit(f, true);
      expect(unit.input.phases).toBe("I");
      for (const g of [unit, reload(unit)]) expect(pickSingleUnit(g, false)).toEqual(f);
    }
  });
  it("容量 and 电流: an empty one gives an empty one, never a figure nobody typed", () => {
    const empty = setField(W, "transformerMva", 0), amps = pickRatingEntry(empty, "lowest_tap");
    expect(amps.input.throughCurrentA).toBe(0);
    expect(formSelectInput(amps)).toEqual({ ok: false, msgKey: "needInput" });
    expect(pickRatingEntry(amps, "capacity").transformerMva).toBe(0);
    const before = setField(pickRatingEntry(pickRatingEntry(W, "lowest_tap"), "capacity"), "transformerMva", 0);
    expect(pickRatingEntry(before, "lowest_tap").input.throughCurrentA).toBe(0);
    // Also where something else changed while it was shown in A.
    const unit = setField(pickRatingEntry(pickSingleUnit(pickRatingEntry(W, "lowest_tap"), true), "capacity"), "transformerMva", 0);
    expect(pickRatingEntry(unit, "lowest_tap").input.throughCurrentA).toBe(0);
  });
  it("容量 and 电流: an emptied capacity does not bring back an earlier current, whatever it was", () => {
    for (const a of [400, 600, 145.8]) for (const again of [(f: FormState) => f, reload]) {
      const mva = again(pickRatingEntry(patchInput(pickRatingEntry(W, "lowest_tap"), "throughCurrentA", a), "capacity"));
      expect(mva.transformerMva).toBeGreaterThan(0);
      const back = pickRatingEntry(setField(mva, "transformerMva", 0), "lowest_tap");
      expect(back.input.throughCurrentA, String(a)).toBe(0);
    }
  });
  it("容量 and 电流: with no voltage to convert by, each keeps its own, 400 A too, and in either order", () => {
    const noKv = (f: FormState) => setVoltageKv(f, 0);
    for (const a of [400, 600]) for (const again of [(f: FormState) => f, reload]) {
      const typed = patchInput(pickRatingEntry(noKv(W), "lowest_tap"), "throughCurrentA", a);
      const mva = again(pickRatingEntry(typed, "capacity"));
      expect(mva.transformerMva).toBe(0);
      expect(pickRatingEntry(mva, "lowest_tap")).toEqual({ ...typed, transformerMva: 0 });
      // Still there once the voltage is, and gone once a capacity is entered.
      expect(pickRatingEntry(setVoltageKv(mva, 110), "lowest_tap").input.throughCurrentA).toBe(a);
      expect(pickRatingEntry(setField(setField(mva, "transformerMva", 40), "transformerMva", 0), "lowest_tap").input.throughCurrentA).toBe(0);
    }
    const amps = noKv(pickRatingEntry(W, "lowest_tap")), mva = pickRatingEntry(amps, "capacity");
    expect(mva.transformerMva).toBe(25);
    for (const f of [mva, reload(mva)]) expect(pickRatingEntry(f, "lowest_tap")).toEqual(amps);
    expect(pickRatingEntry(setVoltageKv(mva, 110), "lowest_tap")).toEqual(pickRatingEntry(W, "lowest_tap"));
  });
  it("容量 and 电流: nothing is lost while the voltage is missing", () => {
    const noKv = setVoltageKv(W, 0);
    expect(pickRatingEntry(pickRatingEntry(noKv, "lowest_tap"), "capacity")).toMatchObject({ transformerMva: 25 });
    // The voltage entered in between, too; but an emptied current does not bring the capacity back.
    expect(pickRatingEntry(setVoltageKv(pickRatingEntry(noKv, "lowest_tap"), 110), "capacity")).toEqual(W);
    expect(pickRatingEntry(setVoltageKv(patchInput(pickRatingEntry(W, "lowest_tap"), "throughCurrentA", 0), 0), "capacity").transformerMva).toBe(0);
    const typed = patchInput(pickRatingEntry(noKv, "lowest_tap"), "throughCurrentA", 600);
    expect(pickRatingEntry(pickRatingEntry(typed, "capacity"), "lowest_tap").input.throughCurrentA).toBe(600);
    expect(pickRatingEntry(pickRatingEntry(W, "lowest_tap"), "capacity")).toEqual(W);
  });
});

describe("links", () => {
  it("a read ±20 makes a link the page and the plugin read", () => {
    const read = readLine(W, TWENTY);
    for (const f of [read, reg(read, "coarse_fine"), pickPm(read, ""), toOltc(pickOctc(read))]) {
      const link = encodeForm(f, TWENTY);
      expect(decodeForm(link).fault, link).toBeNull();
      expect(decodePanelForm(link)?.form.input).toEqual(f.input);
    }
  });
  it("steps picked after an uneven line are the ones it is sized on, off circuit too", () => {
    const read = readLine(W, "SFZ-50000/110 110+4-12x1.25%/38.5 YNd11");
    const amps = (f: FormState) => { const s = formSelectInput(f); return s.ok ? s.input.throughCurrentA : null; };
    expect(amps(read)).toBeCloseTo(308.7, 1);
    for (const f of [pickPm(read, "10"), pickOctc(read), setTapSide(read, "minus", 8)]) expect(amps(f)).toBe(amps({ ...f, lineRead: null }));
    expect(amps(pickOctc(read))).toBeCloseTo(276.2, 1);
    expect(amps(toOltc(pickOctc(read)))).toBe(amps(read));
  });
  it("a furnace on other steps than the uneven line it was read from keeps its own link", () => {
    const line = "SFZ-50000/110 110+4-12x1.25%/38.5 YNd11";
    const f = withOverloadA(pickApplication(pickPm(readLine(W, line), "10"), "furnace"), 450);
    const link = encodeForm(f, line);
    expect(decodeForm(link).fault).toBeNull();
    expect(decodePanelForm(link)?.form).toEqual(f);
  });
  it("steps that contradict each other are named and not used", () => {
    const custom = setTapSide(pickPm(W, ""), "minus", 6), off = pickOctc(W);
    for (const [f, k, v] of [
      [W, "ps", "1"], [W, "ps", "17"], [W, "pt", "18"], [W, "mid", "1"], [applyMid(W, "1"), "mid", "3"], [pickPm(W, "12"), "ps", "0"],
      [custom, "tm", "3"], [custom, "tr", ""], [custom, "sp", "5"], [custom, "pms", "12"],
      [off, "tm", "8"], [off, "sp", "17"], [off, "pms", "3"], [setTapSide(off, "minus", 0), "tr", ""], [setTapSide(off, "minus", 1), "tr", "2_1_5_0.025"], [custom, "tr", "8_6_16_0.0125"], [pickOctcSeries(off, "VI"), "tp", "0"], [reg(W, "linear"), "tp", "17"],
    ] as const) {
      const p = new URLSearchParams(encodeForm(f));
      p.set(k, v);
      expect(decodeForm(String(p)).fault?.clash, String(p)).toBe(true);
      expect(decodePanelForm(String(p)), String(p)).toBeNull();
    }
  });
  it("a link of 3.6.5 off circuit with its ±N and no live range is read", () => {
    for (const [pm, n] of [["8", 2], ["2", 2], ["1", 1], ["4", 4]] as const) {
      const f: FormState = { ...pickOctc(W), pm, tapPlus: n, tapMinus: n, tapRange: null };
      f.input = { ...f.input, positions: 2 * n + 1, pitch: defaultPitch(2 * n + 1, "linear") as never };
      const d = decodeForm(encodeForm(f));
      expect(d.fault, pm).toBeNull();
      expect(formSelectInput(d.form)).toEqual(formSelectInput(f));
    }
  });
  it("dry is dry, whatever liquid a link has", () => {
    const dry = setMounting(W, "dry_type"), d = decodeForm(encodeForm(dry).replace("md=dry", "md=oil"));
    expect(formSelectInput(d.form)).toEqual(formSelectInput(dry));
  });
  it("what a hidden choice goes back to has to go with the rest of the link", () => {
    for (const [f, k, v] of [[W, "ot", "line_end"], [pickKind(W, "auto"), "ot", "auto_mv_line"], [W, "bp", "II"], [W, "ld", "1"], [pickRatingEntry(W, "lowest_tap"), "ah", "1"]] as const) {
      const p = new URLSearchParams(encodeForm(f));
      p.set(k, v);
      expect(decodePanelForm(String(p)), String(p)).toBeNull();
      expect(formSelectInput(decodeForm(String(p)).form)).toEqual(formSelectInput(f));
    }
  });
});
