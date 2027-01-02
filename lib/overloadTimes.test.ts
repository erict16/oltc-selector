import { describe, expect, it } from "vitest";
import { selectionFor } from "../components/selector/useSelection";
import { webHashFromArgv } from "./cliToForm";
import { commitSafetyK, patchInput, pickRatingEntry, pickTap, setCurrentBasis, setField } from "./formEdits";
import { formSelectInput, INITIAL_FORM, editStepPct, liveK, overloadBaseA, pickApplication, pickKind, pickOctc, setOverloadTimes, type Application, type FormState } from "./formState";
import { decodeForm, decodePanelForm, encodeForm } from "./formUrl";
import { readSelectorPanel, runSelect, selectArgv, type SelectArgs } from "./mcp";
import { formulaLines, formulaSteps } from "./working";

/**
 * 过载倍数 is the one factor on a furnace or a rectifier (2027-01-02 Eric: 我有倍数了到底电炉变还要不要填那个最大电流).
 * 40 MVA, 110 kV, ±8 × 1.25 %: 209.95 A rated, 233.27 A at the lowest tap; × 2.5 = 583.18 A, or 524.86 A on the rated one.
 */
const T: FormState = { ...INITIAL_FORM, transformerMva: 40 };
const on = (f: FormState, n: number, to: Application = "furnace") => setOverloadTimes(pickApplication(f, to), n);
const sized = (f: FormState) => {
  const r = formSelectInput(f);
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r;
};
const amps = (f: FormState) => sized(f).input.throughCurrentA;
const auto: FormState = { ...pickKind(T, "auto"), hvKv: 220, mvKv: 110, transformerMva: 120 };
const shapes: [string, FormState][] = [
  ["neutral", T], ["line end", pickTap(T, "line_end")], ["rated basis", setCurrentBasis(T, "rated")], ["off circuit", pickOctc(T)],
  ["lowest-tap amps", pickRatingEntry(T, "lowest_tap")], ["rated amps", pickRatingEntry(T, "rated")],
  ["the order's maximum above it", setField(T, "osImaxA", 250)], ["autotransformer", auto], ["autotransformer, neutral", pickTap(auto, "neutral")],
];

describe("the page", () => {
  it("2.5 on the lowest tap is 583.2 A, on the rated current 524.9 A", () => {
    expect([amps(on(T, 2.5)), amps(on(setCurrentBasis(T, "rated"), 2.5))]).toEqual([expect.closeTo(583.18, 2), expect.closeTo(524.86, 2)]);
  });
  it.each(shapes)("%s: exactly what 电流安全系数 of the same size gives on 电力变, asked for until it is there", (_, f) => {
    for (const app of ["furnace", "rectifier"] as const) {
      const x = on(f, 2.5, app);
      // Turned to A the box holds 0.1 A, the multiple still stands on the exact current.
      expect(amps(x)).toBeCloseTo(amps(commitSafetyK(f, 2.5)), x.ampsFromMva ? 0 : 3);
      expect(amps(x)).toBeCloseTo(2.5 * overloadBaseA(x)!, 3);
      expect(selectionFor(x, "zh").checkPrompts).not.toContain("需要过载倍数");
      expect(selectionFor(x, "zh").cautions.join("")).not.toMatch(/过载可能算了两次/);
      expect(selectionFor(on(f, 0, app), "zh")).toMatchObject({ loose: false, checkPrompts: expect.arrayContaining(["需要过载倍数"]) });
      const back = decodePanelForm(encodeForm(x))!.form;
      expect([back.overloadTimes, amps(back), liveK(back)]).toEqual([2.5, amps(x), 1]);
    }
  });
  it("two factors never multiply: 电流安全系数 from 电力变 is kept, does not count, and is back there, also after a reload", () => {
    const k = commitSafetyK(T, 1.5);
    for (const app of ["furnace", "rectifier"] as const) for (const n of [0, 2]) {
      const f = on(k, n, app), again = decodeForm(encodeForm(f)).form;
      for (const g of [f, again]) {
        expect([g.safetyK, g.overloadTimes, amps(g)]).toEqual([1.5, n, expect.closeTo((n || 1) * 233.27, 1)]);
        expect(amps(pickApplication(g, "power"))).toBeCloseTo(1.5 * 233.27, 1);
        expect(pickApplication(pickApplication(g, "power"), app).overloadTimes).toBe(n);
      }
    }
  });
  it("follows the capacity; without that or 每级调压 there is no type and the multiple stays", () => {
    expect(amps({ ...on(T, 2), transformerMva: 20 })).toBeCloseTo(233.27, 2);
    for (const f of [{ ...on(T, 2.5), transformerMva: 0 }, editStepPct(on(T, 2.5), 0, true)]) expect([overloadBaseA(f), formSelectInput(f).ok, f.overloadTimes]).toEqual([null, false, 2.5]);
  });
  it("the short circuit stands on the current without it", () => {
    expect(sized(setField(on(T, 2.5), "zkPct", 6)).input.shortKa).toBeCloseTo(0.23327 / 0.06, 3);
  });
  it("exactly 1 is no overload and no caution, below 1 is raised, 3 is asked about, 10 is data to check", () => {
    const said = (n: number) => selectionFor(on(T, n), "zh");
    expect([amps(on(T, 1)), said(1).checkPrompts, said(1).cautions.join("").includes("低于")]).toEqual([amps(T), [], false]);
    expect([amps(on(T, 0.9)), said(0.9).cautions.join("").includes("低于最负分接电流")]).toEqual([amps(T), true]);
    expect(said(2.5).cautions.join("")).not.toContain("倍，请与厂家确认");
    expect(said(3).cautions.join("")).toContain("3 倍，请与厂家确认");
    for (const app of ["furnace", "rectifier"] as const) expect(selectionFor(on(T, 10, app), "zh").checkPrompts).toContain("订货数据要核对");
  });
});

describe("one factor, one name (2027-01-02 Eric: 是不是一个东西)", () => {
  const names = (f: FormState) => { const r = sized(f); return [formulaSteps(r.duty, r.input, null).some((x) => x.syms?.includes("k")), /安全系数/.test(formulaLines(r.duty, r.input, null, false).join("") + selectionFor(f, "zh").cautions.join(""))]; };
  const rated = setCurrentBasis(T, "rated");
  it("nothing on a furnace or a rectifier says 安全系数, also while its multiple is empty", () => {
    for (const f of [rated, pickRatingEntry(T, "rated"), pickOctc(rated), setField(rated, "osImaxA", 260), T]) for (const app of ["furnace", "rectifier"] as const) for (const n of [0, 2])
      expect(names(on(f, n, app)), `${app} ${n}`).toEqual([false, false]);
    expect(names(rated)[0]).toBe(true);
  });
  it("neither value stands in for the other on a change of use: 1.2 is no overload, and 2.5 leaves no trace on 电力变", () => {
    const f = pickApplication(rated, "furnace");
    expect([f.overloadTimes, selectionFor(f, "zh").checkPrompts]).toEqual([0, ["需要过载倍数"]]);
    expect(amps(pickApplication(on(T, 2.5), "power"))).toBe(amps(T));
  });
});

describe("the plugin", () => {
  type Out = { ok: boolean; modelExport: string; cautions: string[]; basis: { overloadTimes?: number }; resolved: { throughCurrentA: number } };
  const run = (a: SelectArgs) => runSelect(a) as unknown as Out;
  const web = (a: SelectArgs) => webHashFromArgv(selectArgv(a));
  const A: SelectArgs = { mva: 40, kv: 110, tap: "neutral", pm: 8, step_pct: 1.25 };
  const cases: [string, SelectArgs, FormState][] = [
    ["capacity", A, T], ["rated basis", { ...A, basis: "rated" }, setCurrentBasis(T, "rated")],
    ["autotransformer", { kind: "auto", tap: "neutral", hv: 220, mv: 110, mva: 120, pm: 8, step_pct: 1.25 }, pickTap(auto, "neutral")],
  ];
  it.each(cases)("%s: k is the multiple, with the current and the type of the page, and a link that says it", (_, a, f) => {
    for (const app of ["furnace", "rectifier"] as const) {
      const args = { ...a, [app]: true, k: 2.5 }, r = run(args);
      expect(r.resolved.throughCurrentA).toBeCloseTo(amps(on(f, 2.5, app)), 1);
      expect(r.cautions.join("")).not.toMatch(/未提供过载倍数|算了两次/);
      expect(decodeForm(web(args)).form.overloadTimes).toBe(2.5);
      expect((readSelectorPanel({ web: web(args) }, { includeUpdateCheck: false }) as unknown as Out).modelExport).toBe(r.modelExport);
    }
  });
  it("a k that is only the default says nothing of an overload", () => {
    for (const a of [{ ...A, k: 1 }, { ...A, basis: "rated" as const, k: 1.2 }]) {
      const r = run({ ...a, furnace: true });
      expect(r.cautions.join("")).toMatch(/未提供过载倍数/);
      expect(decodeForm(web({ ...a, furnace: true })).form.overloadTimes).toBe(0);
    }
  });
  it("amps an order gives come onto the page as the multiple, and to the same current to the tenth of a milliampere", () => {
    for (const a of [{ max_overload: 300 }, { max_overload: 600 }, { max_overload: 300, k: 1.5 }, { max_overload: 600, basis: "rated" as const }, { os_imax: 600 }]) {
      const args = { ...A, furnace: true, ...a } as SelectArgs, f = decodeForm(webHashFromArgv(selectArgv(args))).form;
      expect(amps(f), JSON.stringify(a)).toBe(run(args).resolved.throughCurrentA);
      expect(selectionFor(f, "en").primary!.model).toBe(run(args).modelExport);
    }
  });
});

/** From the review of 2027-01-02: each of these came out a size small, or lost its question. */
describe("the same current by every way in", () => {
  const model = (f: FormState) => selectionFor(f, "en").primary?.model;
  const emptied = (f: FormState, volts: number) => patchInput(editStepPct(f, 0, true), "stepVoltageV", volts);
  it("a typed rated current takes its range from the step voltage: 315 A, 1500 V a step is 388.4 A at the lowest tap", () => {
    const f = on(setField(patchInput(pickRatingEntry(T, "rated"), "throughCurrentA", 315), "zkPct", 6), 1.1);
    const g = emptied(f, 1500), same = editStepPct(f, 2.361887, true);
    for (const x of [g, same, decodeForm(encodeForm(g)).form]) {
      expect(amps(x)).toBeCloseTo(388.39, 1);
      expect(sized(x).input.shortKa).toBeCloseTo(6.473, 2);
      expect(model(x)).toBe("CV2III-600Y/72.5-10193W");
    }
  });
  it("turned to A on the rated basis the multiple still stands on the exact current", () => {
    const f = on(setCurrentBasis({ ...T, transformerMva: 26.68 }, "rated"), 2.5), g = pickRatingEntry(f, "rated");
    expect([g.input.throughCurrentA, amps(g), model(g)]).toEqual([140, amps(f), model(f)]);
    expect(amps(f)).toBeCloseTo(350.084, 3);
  });
  it("a current worked out from the capacity is no overload, whatever is changed after it", () => {
    const a = pickRatingEntry(on(T, 0), "lowest_tap");
    for (const f of [a, pickOctc(a), pickKind(a, "auto"), patchInput(a, "preferVacuum", false)]) expect(selectionFor(f, "zh").checkPrompts).toContain("需要过载倍数");
    expect(selectionFor(patchInput(a, "throughCurrentA", 300), "zh").checkPrompts).toEqual([]);
  });
  const A: SelectArgs = { mva: 45, kv: 110, tap: "neutral", pm: 8, step_pct: 1.25 };
  it.each([
    ["amps below the lowest-tap current, and a factor", { max_overload: 200, k: 1.5 }, 393.65],
    ["a multiple under the default of the rated basis", { mva: 60, basis: "rated", k: 1.1 }, 349.91],
    ["1 on the rated basis says nothing", { mva: 60, basis: "rated", k: 1 }, 377.9],
  ] as [string, SelectArgs, number][])("%s: the plugin and its page", (_, a, want) => {
    for (const app of ["furnace", "rectifier"] as const) {
      const args = { ...A, [app]: true, ...a }, r = runSelect(args) as unknown as { modelExport: string; resolved: { throughCurrentA: number } };
      const f = decodeForm(webHashFromArgv(selectArgv(args))).form;
      expect([r.resolved.throughCurrentA, amps(f)]).toEqual([expect.closeTo(want, 1), expect.closeTo(want, 1)]);
      expect(model(f)).toBe(r.modelExport);
    }
  });
  it("a link says to a 3.6.5 copy no less than the page sizes on", () => {
    const keys = (f: FormState) => { const p = new URLSearchParams(encodeForm(f)); return ["oi", "cb", "k", "ok", "om"].map((k) => p.get(k)); };
    const rated = setCurrentBasis({ ...T, transformerMva: 60 }, "rated");
    for (const app of ["furnace", "rectifier"] as const) {
      const f = on(rated, 0, app), one = on(commitSafetyK(rated, 1), 0, app);
      expect([keys(f), keys(one)]).toEqual([[null, "rated", "1.2", "1.2", null], [null, "rated", "1.2", "1", null]]);
      for (const x of [f, one]) {
        const back = decodeForm(encodeForm(x));
        expect([back.fault, back.form.safetyK, back.form.overloadTimes, amps(back.form)]).toEqual([null, x.safetyK, 0, expect.closeTo(377.9, 1)]);
      }
    }
    const f = emptied({ ...T, transformerMva: 63 }, 800), back = decodeForm(encodeForm(f));
    expect([Number(keys(f)[0]), keys(f)[4]]).toEqual([expect.closeTo(367.72, 2), "0"]);
    expect([back.fault, back.form.osImaxA, amps(back.form)]).toEqual([null, 0, amps(f)]);
    expect(decodeForm(encodeForm(f).replace(/oi=[\d.]+/, "oi=300")).fault).toMatchObject({ clash: true });
  });
  it("a form still to be filled in comes back from its own link, multiple, basis and the order's maximum too", () => {
    for (const app of ["furnace", "rectifier"] as const) for (const om of [0, 400]) for (const mva of [0, 40]) {
      const f = editStepPct(on(setField(setCurrentBasis({ ...T, transformerMva: mva }, "rated"), "osImaxA", om), 1.5, app), 0, true), back = decodeForm(encodeForm(f));
      expect([back.fault, back.form.overloadTimes, back.form.currentBasis, back.form.osImaxA]).toEqual([null, 1.5, "rated", om]);
    }
  });
  it("typed rated amps with a step voltage: the plugin takes the range from it as the page does, 316 A and 750 V is 349.0 A", () => {
    for (const app of ["furnace", "rectifier"] as const) {
      const args: SelectArgs = { kv: 110, tap: "neutral", pm: 8, iu: 316, basis: "rated", ust: 750, k: 1.1, [app]: true };
      const r = runSelect(args) as unknown as { modelExport: string; resolved: { throughCurrentA: number } }, f = decodeForm(webHashFromArgv(selectArgv(args))).form;
      expect([r.resolved.throughCurrentA, amps(f), r.modelExport, model(f)]).toEqual([expect.closeTo(348.97, 1), expect.closeTo(348.97, 1), "CV2III-350Y/72.5-10193W", "CV2III-350Y/72.5-10193W"]);
    }
  });
  it("the plugin names the factor it counted, not one that was sent and says nothing", () => {
    for (const [a, said] of [[{ mva: 60, k: 1 }, "k=1.2"], [{ iu: 300, mva: undefined, step_pct: undefined, k: 1 }, "k=1.2"], [{ mva: 60, k: 1.1 }, "k=1.1"]] as [SelectArgs, string][]) {
      const r = JSON.stringify((runSelect({ ...A, basis: "rated", furnace: true, ...a }) as unknown as { assumptions: unknown }).assumptions);
      expect(r).toContain(said);
      if (said === "k=1.2") expect(r).not.toMatch(/k=1(?![.\d])/);
    }
  });
});
