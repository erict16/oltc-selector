import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { selectionFor } from "../components/selector/useSelection";
import { runCli } from "./cli";
import { webHashFromArgv } from "./cliToForm";
import { selectOltc } from "./engine";
import { commitSafetyK, patchInput, pickRatingEntry, setCurrentBasis, setField, setImpedance } from "./formEdits";
import { checkFormSanity } from "./formReview";
import {
  formSelectInput, formSpec, INITIAL_FORM, pickApplication, pickKind, pickOctc, pickSingleUnit, readLine, setOverloadTimes, toOltc, transformerRows, type FormState,
} from "./formState";
import { decodeForm, decodePanelForm, encodeForm, openFault, settleOrder } from "./formUrl";
import { t, type Lang } from "./i18n";
import { linkFaultNote } from "./linkFault";
import { readSelectorPanel, runSelect, selectArgv, SELECT_SHAPE, type SelectArgs } from "./mcp";
import { nearbyTypes } from "./nearby";
import { typedDutyA } from "./safetyK";
import { deriveDuty } from "./transformer";
import { overloadOf, withOverloadA } from "./testOverload";

/**
 * 变压器用途 and the two rows it brings, on one transformer worked out by hand:
 * 40 MVA, 110 kV star, ±8 × 1.25 %: 209.95 A rated, 233.27 A at the lowest tap,
 * overload 583.2 A (2.5 times), uk 6 % gives 3.888 kA on the 233.27 A.
 */
const T: FormState = { ...INITIAL_FORM, transformerMva: 40 };
const OV = 583.2;
/** 583.2 A in a link: the multiple it is of 233.27 A. */
const MO = "mo=2.50007678";
const LANGS = ["zh", "en", "vi", "es", "tr", "id"] as const;
/** Filled in by hand, as on the page. */
const entered = (to: "furnace" | "rectifier") => (f: FormState, overload = 0, zk = 0) => {
  const g = withOverloadA(pickApplication(f, to), overload);
  return zk ? setImpedance(g, zk) : g;
};
const furnace = entered("furnace");
const sized = (f: FormState) => {
  const r = formSelectInput(f);
  if (!r.ok) throw new Error(`no duty: ${JSON.stringify(r)}`);
  return { ...r, model: selectOltc(r.input).results[0]?.model ?? null };
};
const amps = (f: FormState) => sized(f).input.throughCurrentA;
const kA = (f: FormState) => sized(f).input.shortKa;
const shown = (f: FormState) => { const r = transformerRows(f); return [r.overload.shown, r.impedance.shown]; };
const engine = (f: FormState) => JSON.parse(JSON.stringify(formSelectInput(f))) as { input: { octcSeries?: string } };
const auto = (f: FormState): FormState => ({ ...pickKind(f, "auto"), hvKv: 220, mvKv: 110, transformerMva: 120 });
const through = (f: FormState) => decodeForm(encodeForm(f)).form;

const user = (f: FormState) => [f.input.furnace, overloadOf(f), f.osImaxA, f.zkPct, f.currentMode, f.currentBasis, f.safetyK, f.transformerMva,
  f.currentMode === "current" ? f.input.throughCurrentA : null, f.ampsFromMva];

describe("what shows and what counts", () => {
  it("a new form is 电力变, with neither row", () => {
    expect([INITIAL_FORM.input.furnace, shown(INITIAL_FORM)]).toEqual([undefined, [false, false]]);
  });
  it("电炉变 on two windings shows both rows, empty", () => {
    const f = pickApplication(T, "furnace");
    expect([shown(f), overloadOf(f), f.zkPct]).toEqual([[true, true], 0, 0]);
    expect(amps(f)).toBeCloseTo(233.27, 2);
    expect(sized(f).input).toMatchObject({ furnace: true, overload: "missing" });
    expect(selectionFor(f, "zh").checkPrompts).toEqual(["需要过载倍数"]);
  });
  it("an impedance typed over a linked short circuit takes its place: current, peak and duration", () => {
    const linked = { ...furnace(T, OV), input: { ...furnace(T, OV).input, shortKa: 5, shortS: 3, shortPeakKa: 12.5 } };
    expect([shown(linked), kA(linked)]).toEqual([[true, true], 5]);
    const f = setImpedance(linked, 6);
    expect([f.input.shortKa, f.input.shortS, f.input.shortPeakKa]).toEqual([undefined, undefined, undefined]);
    expect(kA(f)).toBeCloseTo(3.888, 3);
  });
  it("never fills the overload in from the order's own maximum", () => {
    const f = pickApplication(setField(T, "osImaxA", 250), "furnace");
    expect([overloadOf(f), sized(f).input.overload, selectionFor(f, "zh").checkPrompts]).toEqual([0, "missing", ["需要过载倍数"]]);
  });
  it("sizes on the overload, and the impedance stands on the calculated current", () => {
    const f = furnace(T, OV, 6);
    expect(amps(f)).toBe(OV);
    expect(kA(f)).toBeCloseTo(3.888, 3);
    expect(sized(f).model).toBe("CV2III-600Y/72.5-10193W");
    // 583.2 of 600 A: 接近额定上限 by the same rule as on any transformer.
    expect(selectionFor(f, "zh")).toMatchObject({ checkPrompts: [], loose: false });
  });
  it("an autotransformer shows the overload, hides the impedance, and names a kept one as unused", () => {
    const f = withOverloadA(auto(furnace(T, 700, 6)), 700);
    expect(shown(f)).toEqual([true, false]);
    expect([amps(f), kA(f), f.zkPct]).toEqual([700, undefined, 6]);
    expect(checkFormSanity(f, sized(f).duty).map((w) => w.code)).toEqual(["impedance_unused"]);
  });
  it("off circuit both rows count, without the 80 % and the operations a day", () => {
    const f = furnace(pickOctc(T), OV, 6);
    expect(shown(f)).toEqual([true, true]);
    expect(amps(f)).toBe(OV);
    expect(kA(f)).toBeCloseTo(3.683, 3);
    expect(selectionFor(f, "zh").cautions.join()).toMatch(/电炉变/);
    expect(selectionFor(f, "zh").cautions.join()).not.toMatch(/80%|每天/);
  });
  it("电力变 shows the impedance only where there is one, or a short circuit from a link", () => {
    expect(shown(setField(T, "zkPct", 10.5))).toEqual([false, true]);
    expect(shown(patchInput(T, "shortKa", 3))).toEqual([false, true]);
    // While its box is open, emptied to type another.
    expect(transformerRows(T, true).impedance).toEqual({ shown: true, value: 0 });
    expect(transformerRows(auto(T), true).impedance.shown).toBe(false);
  });
});

describe("there and back", () => {
  it("back on 电力变 the duty is the one that never was a furnace's, in every entry", () => {
    for (const from of [T, pickOctc(T), auto(T), pickSingleUnit(T, true), setField(T, "osImaxA", 250), pickRatingEntry(T, "rated"), pickRatingEntry(T, "lowest_tap")]) {
      const back = pickApplication(furnace(from, OV), "power");
      expect(engine(back)).toEqual(engine(from));
      expect(overloadOf(back)).toBe(OV);
      const said = (f: FormState) => { const s = selectionFor(f, "zh"); return [s.primary?.model, s.cautions, s.checkPrompts, s.loose]; };
      expect(said(back)).toEqual(said(from));
      expect(said(through(back))).toEqual(said(from));
    }
  });
  const said = (f: FormState) => { const s = selectionFor(f, "zh"); return [s.primary?.model, s.cautions, s.checkPrompts, s.loose]; };
  it("an impedance typed for a furnace or a rectifier goes with it, and is back with it, also after a reload", () => {
    for (const to of ["furnace", "rectifier"] as const) for (const from of [T, pickOctc(T), { ...T, transformerMva: 100 }]) {
      // At 100 MVA 6 % asks for a larger type, and 0.105 is a figure to check: neither leaves a trace.
      for (const zk of [6, 8, 0.105]) {
        const f = entered(to)(from, OV, zk), back = pickApplication(f, "power");
        for (const g of [back, through(back)]) {
          expect(transformerRows(g).impedance).toEqual({ shown: false, value: 0 });
          expect(engine(g)).toEqual(engine(from));
          expect(said(g)).toEqual(said(from));
          const again = pickApplication(g, to);
          expect(transformerRows(again).impedance).toEqual({ shown: true, value: zk });
          expect(engine(again)).toEqual(engine(f));
        }
      }
    }
    expect(shown(pickApplication(furnace(T, OV), "power"))).toEqual([false, false]);
  });
  it("an impedance a link gave 电力变 shows and counts there, until it is emptied", () => {
    const hash = webHashFromArgv(["--mva", "100", "--kv", "110", "--tap", "neutral", "--zk", "6"]);
    const linked = decodeForm(hash).form;
    expect(transformerRows(linked).impedance).toEqual({ shown: true, value: 6 });
    expect(kA(linked)).toBeCloseTo(9.72, 2);
    // A look at a furnace changes nothing of it, nor does a reload.
    for (const g of [pickApplication(pickApplication(linked, "furnace"), "power"), through(linked)]) expect(engine(g)).toEqual(engine(linked));
    // Corrected on 电力变 it still counts.
    expect(transformerRows(through(setImpedance(linked, 8))).impedance).toEqual({ shown: true, value: 8 });
    for (const g of [setImpedance(linked, 0), through(setImpedance(linked, 0))]) {
      expect(transformerRows(g).impedance).toEqual({ shown: false, value: 0 });
      expect(kA(g)).toBeUndefined();
      expect(engine(g)).toEqual(engine(decodeForm(webHashFromArgv(["--mva", "100", "--kv", "110", "--tap", "neutral"])).form));
    }
    // The short-circuit current of a link has the same row, and goes with it.
    const fault = patchInput(T, "shortKa", 3);
    expect([kA(fault), shown(setImpedance(fault, 0)), kA(setImpedance(fault, 0))]).toEqual([3, [false, false], undefined]);
  });
  it("one typed for a furnace says nothing on an autotransformer on 电力变 either", () => {
    const f = pickApplication(auto(furnace(T, OV, 6)), "power");
    expect(shown(f)).toEqual([false, false]);
    expect(checkFormSanity(f, sized(f).duty)).toEqual([]);
    expect(engine(f)).toEqual(engine(auto(T)));
  });
  it("a short-circuit current the maker gives for an autotransformer still counts: only the impedance does not", () => {
    const f = decodeForm("mva=105&kd=auto&tap=auto_junction&cn=D&ska=9&zk=6").form;
    expect([shown(f), kA(f), sized(f).model]).toEqual([[false, false], 9, "3xCM2I-800/170C-10193W"]);
  });
  it("close to the rating a furnace reads 接近额定上限 like any transformer, and the caution on its overload stays", () => {
    const s = selectionFor(furnace({ ...T, transformerMva: 48 }, 336), "zh");
    expect([s.primary!.model, s.checkPrompts, s.loose, [...s.roomy]]).toEqual(["CV2III-350Y/72.5-10193W", [], false, s.alts.map((r) => r.model)]);
    expect(s.cautions).toContain("选型电流接近额定上限，请核对过载电流和持续时间。");
  });
  it("where a link does not say whose impedance it is, it is asked for and not counted", () => {
    const d = decodeForm("mva=40&zk=6&zo=x");
    expect([d.form.zkPct, d.fault!.keys]).toEqual([0, ["zk"]]);
    expect(decodePanelForm("mva=40&zk=6&zo=x")).toBeNull();
  });
  it("电炉变 again brings the overload back", () => {
    expect(amps(pickApplication(pickApplication(furnace(T, OV), "power"), "furnace"))).toBe(OV);
  });
  it("two windings to an autotransformer and back keeps both values", () => {
    const f = furnace(T, OV, 6), back = pickKind(pickKind(f, "auto"), "two_winding");
    expect([overloadOf(back), back.zkPct, shown(back), engine(back)]).toEqual([OV, 6, [true, true], engine(f)]);
  });
  it("on load to off circuit and back too", () => {
    const f = furnace(T, OV, 6);
    const back = engine(toOltc(pickOctc(f)));
    // The off-circuit wiring stays in the form and says nothing on load.
    delete back.input.octcSeries;
    expect(back).toEqual(engine(f));
  });
  it("another tender line leaves nothing of the last transformer", () => {
    let f = furnace(T, OV, 6);
    f = { ...f, osImaxA: 600, input: { ...f.input, shortKa: 5, shortS: 3, shortPeakKa: 12 } };
    const line = "63MVA 110±8x1.25%/10.5kV YNd11";
    const next = readLine(f, line), fresh = readLine(INITIAL_FORM, line);
    expect(next.input.furnace).toBeUndefined();
    expect([overloadOf(next), next.osImaxA, next.zkPct, next.input.shortKa, next.input.shortS, next.input.shortPeakKa]).toEqual([0, 0, 0, undefined, undefined, undefined]);
    expect(engine(next)).toEqual(engine(fresh));
    expect(readLine(f, `电炉变 ${line}`).input.furnace).toBe(true);
    expect(overloadOf(readLine(f, `电炉变 ${line}`))).toBe(0);
  });
  it("a value whose row is hidden never reaches the engine", () => {
    const forms = [T, pickOctc(T), auto(T), pickSingleUnit(T, true), setCurrentBasis(T, "rated"), pickRatingEntry(T, "rated"),
      setField(T, "osUstV", 800), setField(T, "osImaxA", 250), furnace(T), auto(furnace(T)), auto(pickRatingEntry(furnace(T), "lowest_tap"))];
    for (const f of forms) for (const overload of [0, 1, 200, 600, 99999]) for (const zk of [0, 0.105, 6, 60]) {
      const filled = { ...(f.input.furnace ? f : withOverloadA(f, overload)), zkPct: f.kind === "auto" ? zk : f.zkPct };
      expect(engine(filled)).toEqual(engine(f));
    }
  });
});

describe("which current sizes the switch", () => {
  const A: SelectArgs = { kind: "auto", tap: "junction", mva: 120, hv: 220, mv: 110, pm: 8, step_pct: 1.25, furnace: true };
  const plugin = (a: SelectArgs) => (runSelect(a) as { resolved: { throughCurrentA: number } | null }).resolved?.throughCurrentA;
  it("600 A from the maker, 500 A overload, 350 A calculated: 600 A", () => {
    const f = withOverloadA({ ...furnace(auto(T)), osImaxA: 600 }, 500);
    expect(deriveDuty(formSpec({ ...f, osImaxA: 0, overloadTimes: 0 })).maxA).toBeLessThan(400);
    for (const g of [f, setCurrentBasis(f, "rated"), through(f), through(setCurrentBasis(f, "rated"))]) expect(amps(g)).toBe(600);
    expect(sized(f).duty.cautionsZh.join()).toMatch(/最大过载电流 500\.0 A 低于订货表的最大电流，已改用 600\.0 A/);
    expect(plugin({ ...A, os_imax: 600, max_overload: 500 })).toBe(600);
    expect(plugin({ ...A, os_imax: 600, max_overload: 700 })).toBe(700);
    expect(plugin({ ...A, os_imax: 600, max_overload: 500, basis: "rated" })).toBe(600);
  });
  it("the maker's own current is not taken for the overload", () => {
    expect(selectionFor({ ...furnace(auto(T)), osImaxA: 600 }, "zh").checkPrompts).toEqual(["需要过载倍数"]);
    expect((runSelect({ ...A, os_imax: 600 }) as { cautions: string[] }).cautions.join()).toMatch(/未提供过载倍数/);
  });
  it("turned to A, the calculated current goes into the box and the multiple stays, on the current 选型电流 names", () => {
    const f = furnace(T, OV);
    for (const [entry, a, all] of [["lowest_tap", 233.3, 583.2], ["rated", 209.9, 524.8]] as const) {
      const g = pickRatingEntry(f, entry);
      expect([g.input.throughCurrentA, g.overloadTimes, overloadOf(g)]).toEqual([a, f.overloadTimes, all]);
      expect(amps(g)).toBeCloseTo(all, 1);
      const back = pickRatingEntry(g, "capacity");
      expect([back.transformerMva, back.overloadTimes, amps(back)]).toEqual([40, f.overloadTimes, amps(setCurrentBasis(f, g.currentBasis))]);
    }
    // The capacity is worked back from the current typed, never from the overload.
    const typed = patchInput(pickRatingEntry(f, "lowest_tap"), "throughCurrentA", 466.54);
    expect(pickRatingEntry(typed, "capacity").transformerMva).toBeCloseTo(80, 1);
  });
  it("MVA to A first or 电炉变 first: the same current, and nothing left of it on 电力变", () => {
    // 63 MVA: 330.66 A rated, 367.40 A at the lowest tap. The order says 340 A, which beside an overload is left out.
    const O: FormState = { ...T, transformerMva: 63, osImaxA: 340 };
    const turned = (f: FormState) => pickRatingEntry(f, "lowest_tap"), heated = (f: FormState) => withOverloadA(pickApplication(f, "furnace"), 345);
    const a = turned(heated(O)), b = heated(turned(O));
    expect(encodeForm(b)).toBe(encodeForm(a));
    expect([b.input.throughCurrentA, sized(b).model, sized(heated(O)).model]).toEqual([367.4, sized(a).model, sized(a).model]);
    expect(amps(b)).toBeCloseTo(367.4, 1);
    const plain = withOverloadA(turned(O), 345);
    for (const f of [a, b]) expect([user(pickApplication(f, "power")), amps(pickApplication(f, "power"))]).toEqual([[false, ...user(plain).slice(1)], amps(turned(O))]);
    // A current typed by hand is nobody's to change.
    expect(heated(patchInput(turned(O), "throughCurrentA", 300)).input.throughCurrentA).toBe(300);
  });
  it("one unit of a bank: the capacity counts three times, and the multiple stands on that", () => {
    const unit = pickSingleUnit(setOverloadTimes(furnace(T), 1.5), true), bank = setOverloadTimes(furnace({ ...T, transformerMva: 120 }), 1.5);
    expect([amps(unit), amps(bank)]).toEqual([expect.closeTo(1049.73, 1), amps(unit)]);
    expect(sized(unit).duty.calcMaxA).toBeCloseTo(sized(bank).duty.calcMaxA, 9);
  });
  it("a typed current with an overload, in the plugin as on the page", () => {
    const I: SelectArgs = { iu: 209.9, basis: "rated", kv: 110, ust: 793.86, tap: "neutral", pm: 8, furnace: true, max_overload: OV, zk: 6 };
    const o = runSelect(I) as { resolved: { throughCurrentA: number; shortCircuit: { kA: number } }; modelExport: string; cautions: string[]; dataWarnings?: string[] };
    expect(o.resolved.throughCurrentA).toBe(OV);
    expect(o.resolved.shortCircuit.kA).toBeCloseTo(3.887, 2);
    expect(o.dataWarnings ?? []).toEqual([]);
    const page = decodeForm(webHashFromArgv(selectArgv(I))).form;
    expect([overloadOf(page), page.osImaxA, amps(page), sized(page).model]).toEqual([OV, 0, OV, o.modelExport]);
    // With an insulation class alone there is no winding to work from, and the line on the overload is still said.
    const bare = runSelect({ iu: 400, um: 72.5, conn: "Y", pm: 8, furnace: true, max_overload: 300 }) as typeof o;
    expect(bare.resolved.throughCurrentA).toBe(400);
    expect(bare.cautions.join()).toMatch(/最大过载电流 300\.0 A 低于.*400\.0 A/);
  });
});

describe("max_overload in the plugin", () => {
  it("is a parameter of its own, beside os_imax, which two windings may still use", () => {
    expect(SELECT_SHAPE.max_overload).toBeDefined();
    expect(selectArgv({ mva: 40, kv: 110, furnace: true, max_overload: OV })).toContain("--max-overload");
    const at = (a: SelectArgs) => { const o = runSelect({ mva: 40, kv: 110, zk: 6, furnace: true, ...a }) as { modelExport: string; resolved: unknown; cautions: string[] }; return [o.modelExport, o.resolved, o.cautions]; };
    expect(at({ max_overload: OV })).toEqual(at({ os_imax: OV }));
  });
  it("is refused without a furnace, in both languages", () => {
    for (const lang of ["zh", "en"] as const) {
      const o = runSelect({ mva: 40, kv: 110, max_overload: OV, lang }) as { ok: boolean; errors: string[] };
      expect(o.ok).toBe(false);
      expect(o.errors.join()).toMatch(lang === "zh" ? /电炉变/ : /furnace/);
    }
    expect((runSelect({ line: "电炉变 40MVA 110±8x1.25%/10kV YNd11", max_overload: OV }) as { ok: boolean }).ok).toBe(true);
  });
  it("is in the help", () => {
    let out = "";
    runCli(["--help"], { stdout: (x) => { out += x; }, stderr: () => {} });
    expect(out).toContain("--max-overload");
  });
});

describe("links", () => {
  const entries = (f: FormState) => [f, setCurrentBasis(f, "rated"), commitSafetyK(f, 1.5), commitSafetyK(setCurrentBasis(f, "rated"), 3), pickRatingEntry(f, "rated"), pickRatingEntry(f, "lowest_tap"),
    patchInput(pickRatingEntry(f, "lowest_tap"), "throughCurrentA", 700), commitSafetyK(pickRatingEntry(f, "rated"), 1.5)];
  // 电力变 whose order gives more than rated × k: 3.6.5 left that out on the rated basis.
  const order: FormState = { ...T, transformerMva: 55, osImaxA: 365 };
  const cases = [order, withOverloadA(order, OV), furnace(T, OV, 6), furnace(T, 200), furnace(pickOctc(T), OV), furnace(auto(T), 500), { ...furnace(auto(T), 500), osImaxA: 600 }, { ...furnace(auto(T)), osImaxA: 600 },
    furnace(pickSingleUnit(T, true), 800), { ...furnace(T, OV), osUstV: 800 }, { ...furnace(T, OV), osUstV: 400, stepStated: true }].flatMap(entries);
  it("bring back everything that was entered, and the same duty", () => {
    for (const f of cases) {
      const d = decodePanelForm(encodeForm(f));
      expect(d, encodeForm(f)).not.toBeNull();
      expect(user(d!.form)).toEqual(user(f));
      expect(engine(d!.form)).toEqual(engine(f));
      expect(encodeForm(d!.form)).toBe(encodeForm(f));
    }
  });
  it("keep a hidden overload, and write the old keys as they stand", () => {
    const f = pickApplication(setCurrentBasis(furnace({ ...T, osImaxA: 250 }, OV), "rated"), "power");
    const p = new URLSearchParams(encodeForm(f));
    expect([p.get("mo"), p.get("oi"), p.get("cb"), p.get("k"), p.has("ov"), p.has("om"), p.has("ob")]).toEqual(["2.3328", "250", "rated", "1.2", false, false, false]);
    expect(user(through(f))).toEqual(user(f));
  });
  /**
   * The sizing of 3.6.5: it skips every key it does not know, puts `oi` in the
   * place of the lowest-tap current (never below the rated one), leaves it out
   * on the rated basis, and sees no overload beside a typed current.
   */
  const sizedBy365 = (hash: string): number | null => {
    const p = new URLSearchParams(hash);
    const old = new URLSearchParams([...p].filter(([k]) => !["mo", "ob", "ok", "oa", "om", "af", "fu", "ov", "oi"].includes(k)));
    const f = decodeForm(old.toString()).form;
    const oi = Number(p.get("oi") ?? 0);
    if (f.currentMode === "current") return typedDutyA(f.input.throughCurrentA, f.currentBasis, f.safetyK);
    const base = deriveDuty({ ...formSpec(f), statedStepV: undefined });
    if (oi && (oi < base.ratedA - 0.05 || (oi > 1.25 * base.maxA && p.get("ov") !== "1"))) return null;
    return (f.currentBasis === "rated" ? base.ratedA : oi || base.maxA) * f.safetyK;
  };
  it("never make a 3.6.5 copy size on less", () => {
    expect(sizedBy365("mva=40&fu=1&mo=583.2")).toBeCloseTo(233.27, 2);
    expect(sizedBy365("mva=40&fu=1&oi=583.2&ov=1&cb=rated&k=1.2")).toBeCloseTo(251.94, 1);
    for (const f of cases) {
      const now = formSelectInput(f.osUstV === 400 ? { ...f, osUstV: 0 } : f);
      const old = sizedBy365(encodeForm(f));
      expect(now.ok && old, encodeForm(f)).toBeTruthy();
      expect(old!).toBeGreaterThanOrEqual((now.ok ? now.input.throughCurrentA : 0) - 1e-6);
      expect(old!).toBeCloseTo(now.ok ? now.input.throughCurrentA : 0, 5);
    }
  });
  it("the order's maximum on the rated basis is carried on 电力变 too, and only there", () => {
    const keys = (f: FormState) => { const p = new URLSearchParams(encodeForm(f)); return ["oi", "om", "ob", "cb", "ov"].map((k) => p.get(k)); };
    expect(keys(order)).toEqual(["365", null, null, null, null]);
    expect(keys(setCurrentBasis(order, "rated"))).toEqual(["365", "365", "rated", null, null]);
    expect(sizedBy365("mva=55&oi=365&cb=rated&k=1.2")).toBeCloseTo(346.41, 1);
    expect(keys(setCurrentBasis({ ...order, osImaxA: 320 }, "rated"))).toEqual(["320", null, null, "rated", null]);
    // 31.5 MVA, 35 kV off circuit: 519.6 A rated, 1500 V a step makes it 610.2 A; 3.6.5 took the order's 365 A for a slip and then left the step out.
    const slip: FormState = { ...pickOctc(T), transformerMva: 31.5, windingRatedKv: 35, osImaxA: 365, osUstV: 1500 };
    expect(Number(keys(slip)[0])).toBeCloseTo(610.21, 1);
    expect(user(through(slip))).toEqual(user(slip));
    // A link of 3.6.5 itself reads as before.
    expect(user(decodeForm("mva=55&oi=365&cb=rated&k=1.2").form)).toEqual(user(setCurrentBasis(order, "rated")));
  });
  it.each([
    ["fu=1", 0, 0], ["fu=1&oi=583.2&ov=1", OV, 0], ["fu=1&oi=583.2", OV, 0], ["oi=250", 0, 250], ["oi=250&ov=1", 0, 250], ["mo=2.5", OV, 0],
    // Until 3.6.6 电流安全系数 carried the overload of a furnace, alone or on top of it; 1.2 on the rated current says nothing of one.
    ["fu=1&k=2.5", OV, 0], ["fu=1&oi=300&ov=1&k=1.5", 450, 0], ["fu=1&cb=rated&k=1.2", 0, 0], ["fu=1&cb=rated&k=2.5", 524.9, 0], ["fu=1&cb=rated&k=1.2&oi=583.2&ov=1", OV, 0],
    ["fu=1&kd=auto&tap=auto_junction&oi=500", 0, 500], ["fu=1&kd=auto&tap=auto_junction&oi=500&ov=1", 500, 0],
  ])("a link of 3.6.5 or with one key alone: %s", (h, overload, order) => {
    const d = decodeForm(`mva=40&${h}`);
    expect([overloadOf(d.form), d.form.osImaxA, d.fault, !!d.form.input.furnace]).toEqual([overload, order, null, h.includes("fu=1")]);
  });
  it("the mark of an overload waives nothing without a furnace", () => {
    for (const h of ["mva=40&oi=583.2", "mva=40&oi=583.2&ov=1"]) expect(formSelectInput(decodeForm(h).form)).toMatchObject({ ok: false, held: true });
  });
  it("one that says two things is named on the page and refused by the plugin", () => {
    const good = encodeForm(furnace(T, OV));
    for (const h of [good.replace("oi=583.2", "oi=300"), good.replace(MO, "mo=1.2"), good.replace("&ov=1", ""), good.replace("fu=1", "fu=0"), `${good}&cb=rated`, "mva=40&fu=1&mo=2.5"]) {
      const d = decodeForm(h);
      expect(d.fault, h).toMatchObject({ clash: true, keys: ["mo", "oi"] });
      expect(linkFaultNote("zh", d.fault)).toContain("过载倍数");
      expect(decodePanelForm(h)).toBeNull();
    }
    expect(decodeForm(encodeForm(pickRatingEntry(furnace(T, OV), "rated")).replace("oa=209.9", "oa=900")).fault).toMatchObject({ clash: true, keys: ["mo", "a"] });
  });
  it("a type held on the order's data stays held in a 3.6.5 copy", () => {
    // 63 MVA is 330.66 A rated, the order says 230 A: one of them is wrong, whatever the overload.
    const f = { ...furnace({ ...T, transformerMva: 63 }, 345), osImaxA: 230 }, p = new URLSearchParams(encodeForm(f));
    expect(formSelectInput(f)).toMatchObject({ ok: false, held: true });
    expect([p.get("oi"), p.has("ov"), p.get("om"), p.get("mo")]).toEqual(["230", false, "230", String(Math.round(f.overloadTimes * 1e8) / 1e8)]);
    expect(sizedBy365(encodeForm(f))).toBeNull();
    expect(user(through(f))).toEqual(user(f));
  });
  it("on 电力变 what is wrong with the order's maximum names no overload, and a typed current settles it", () => {
    const good = encodeForm(commitSafetyK(setCurrentBasis({ ...T, transformerMva: 60, osImaxA: 360 }, "rated"), 1));
    // Also with an overload kept from a look at 电炉变.
    for (const h of [good, good.replace("&ob=", "&mo=2.5&fu=0&ob=")]) expect(decodeForm(h.replace("oi=360", "oi=320")).fault, h).toMatchObject({ clash: true, keys: ["oi", "cb"] });
    const two = decodeForm(good.replace("oi=360", "oi=320"));
    expect(linkFaultNote("zh", two.fault)).toBe("链接里的最负分接电流、选型电流互相矛盾，整张表都没有采用，请重新填写。");
    for (const h of [`${good}&om=360`, "mva=60&oi=x"]) {
      const d = decodeForm(h);
      // Turning MVA to A and back enters nothing, also with the capacity empty, where A shows a first figure.
      for (const from of [d.form, setField(d.form, "transformerMva", 0)]) {
        const turned = pickRatingEntry(from, "lowest_tap");
        for (const f of [turned, pickRatingEntry(turned, "capacity"), pickRatingEntry(turned, "rated")]) expect(openFault(d.fault, f)?.keys, h).toEqual(["oi"]);
      }
      // A current entered settles it, and it stays settled.
      expect(settleOrder(d.fault, 0)).toBe(d.fault);
      const typed = patchInput(pickRatingEntry(d.form, "lowest_tap"), "throughCurrentA", 360), settled = settleOrder(d.fault, 360);
      expect(settled).toBeNull();
      for (const f of [typed, pickRatingEntry(typed, "capacity")]) expect(decodePanelForm(encodeForm(f, "", null, openFault(settled, f)))).not.toBeNull();
    }
    expect(settleOrder(decodeForm("mva=60&oi=x&zk=x").fault, 360)?.keys).toEqual(["zk"]);
    expect(linkFaultNote("zh", decodeForm("cm=current&cb=rated&k=1.2&a=x").fault)).toContain("额定电流");
  });
  it("one that cannot be read is named by its row, and settled once filled in", () => {
    const good = encodeForm(furnace(T, OV));
    for (const h of [good.replace(MO, "mo=abc"), `${good}&mo=2.6`, `${good}&${MO}`, good.replace("oi=583.2", "oi=x"), good.replace("ov=1", "ov=x"), "mva=40&fu=1&oi=x", "mva=40&fu=1&oi=583.2&ov=x"]) {
      const d = decodeForm(h);
      // What is said to be left out is left out.
      expect([overloadOf(d.form), d.form.osImaxA, amps(d.form)], h).toEqual([0, 0, amps(T)]);
      expect(d.fault?.keys, h).toEqual(["mo"]);
      expect(linkFaultNote("zh", d.fault)).toBe("链接里的过载倍数无法确定，没有采用，请重新填写。");
      expect(openFault(d.fault, withOverloadA(d.form, 600))).toBeNull();
      expect(decodePanelForm(h)).toBeNull();
      expect(decodeForm(encodeForm(d.form, "", null, d.fault)).fault?.keys).toEqual(["mo"]);
    }
    for (const k of ["ob=x", "ok=-1", "oa=x", "om=x"]) expect(decodePanelForm(`${good}&${k}`)).toBeNull();
    expect(decodeForm(`${good}&ok=-1`).fault?.keys).toEqual(["k"]);
    expect(decodeForm(`${good}&ok=1&ok=1`).fault?.keys).toEqual(["k"]);
    expect(decodeForm("mva=40&oi=x&mo=x").fault?.keys).toEqual(["oi", "mo"]);
    expect(decodePanelForm(`mo=${"9".repeat(6100)}`)).toBeNull();
  });
  it("an unreadable overload under 电力变 is named once 电炉变 is picked", () => {
    const d = decodeForm("mva=40&mo=x"), on = pickApplication(d.form, "furnace");
    expect(linkFaultNote("zh", d.fault)).toBeNull();
    expect(linkFaultNote("zh", openFault(d.fault, on), true)).toContain("过载倍数");
    expect(openFault(d.fault, withOverloadA(on, 600))).toBeNull();
  });
  it("an unreadable 变压器用途 is said, in every language, and settled by either choice", () => {
    const d = decodeForm(encodeForm(furnace(T, OV)).replace("fu=1", "fu=2"));
    expect([d.form.input.furnace, overloadOf(d.form), d.form.osImaxA, d.fault?.keys]).toEqual([undefined, OV, 0, ["fu"]]);
    expect(linkFaultNote("zh", d.fault)).toContain("变压器用途");
    for (const lang of LANGS) expect(linkFaultNote(lang, d.fault)).toBeTruthy();
    expect(openFault(d.fault, pickApplication(d.form, "power"))).toBeNull();
    const on = pickApplication(d.form, "furnace");
    expect([openFault(d.fault, on), amps(on)]).toEqual([null, OV]);
  });
});

describe("what was picked by hand holds over the line", () => {
  const LINE = "电炉变 40MVA 110±8x1.25%/10.5kV YNd11";
  const panel = (f: FormState) => readSelectorPanel({ web: encodeForm(f, LINE) }, { includeUpdateCheck: false }) as unknown as { ok: boolean; cautions: string[]; modelExport: string };
  it("电力变 on a line that says 电炉变, also after a reload and in the panel", () => {
    const read = readLine(INITIAL_FORM, LINE);
    expect(read.input.furnace).toBe(true);
    const off = pickApplication(read, "power");
    const again = decodeForm(encodeForm(off, LINE));
    expect([again.line, again.form.input.furnace, again.form.lineRead?.specialDuty]).toEqual([LINE, false, ["furnace"]]);
    for (const f of [off, again.form]) {
      expect(selectionFor(f, "zh").cautions.join()).not.toMatch(/电炉|80%|过载/);
      expect(panel(f).cautions.join()).not.toMatch(/电炉|80%|过载/);
    }
    expect(panel(read).cautions.join()).toMatch(/电炉变/);
  });
  it("电炉变 on a line that does not say so", () => {
    const f = furnace(readLine(INITIAL_FORM, LINE.replace("电炉变 ", "")), OV);
    const d = readSelectorPanel({ web: encodeForm(f, LINE.replace("电炉变 ", "")) }, { includeUpdateCheck: false }) as unknown as { cautions: string[] };
    expect(d.cautions.join()).toMatch(/电炉变/);
  });
});

it("改一项就能选 never offers another transformer", () => {
  const f = { ...furnace(T, 5000), input: { ...furnace(T, 5000).input, preferStructure: "compound" as const } };
  for (const n of nearbyTypes(f, "zh")) {
    expect(n.label).not.toBe("application");
    expect([n.form.input.furnace, overloadOf(n.form)]).toEqual([true, 5000]);
  }
});

it("has the agreed names in six languages, never 用途 alone", () => {
  const names = LANGS.map((l) => ["application", "appPower", "appFurnace", "overloadTimes"].map((k) => t(l as Lang, k)));
  expect(names).toEqual([
    ["变压器用途", "电力变", "电炉变", "过载倍数"],
    ["Transformer application", "Power", "Furnace", "Overload factor"],
    ["Ứng dụng máy biến áp", "Điện lực", "Lò điện", "Hệ số quá tải"],
    ["Aplicación del transformador", "Potencia", "Horno", "Factor de sobrecarga"],
    ["Trafo uygulaması", "Güç", "Ocak", "Aşırı yük katsayısı"],
    ["Aplikasi trafo", "Daya", "Tungku", "Faktor beban lebih"],
  ]);
  for (const file of ["lib/linkFault.ts", "lib/i18nTransformer.ts", "lib/transformer.ts", "lib/engine.ts", "lib/mcp.ts", "components/selector/FormPanel.tsx"]) {
    expect(readFileSync(file, "utf8").replaceAll("变压器用途", ""), file).not.toMatch(/用途/);
  }
});
