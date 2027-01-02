import { describe, expect, it } from "vitest";
import { selectionFor } from "../components/selector/useSelection";
import { cliToSelectInput, parseCliArgs } from "./cli";
import { selectOltc } from "./engine";
import { patchInput, pickRatingEntry, pickTap, pickWinding, setCurrentBasis, setField } from "./formEdits";
import { checkFormSanity } from "./formReview";
import {
  editStepPct, formSelectInput, formSpec, INITIAL_FORM, lacksStep, pickApplication, pickKind, pickOctc, pickOctcSeries, pickPm, pickRegulation, readLine, toOltc, type FormState,
} from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { readSelectorPanel, runSelect, type SelectArgs } from "./mcp";
import { deriveDuty } from "./transformer";
import { withOverloadA } from "./testOverload";

/**
 * 每级调压 emptied. 40 MVA, 110 kV star: 40000 / (√3 × 110) = 209.95 A rated, / (1 − 8 × 1.25 %) = 233.27 A at the
 * lowest tap. Up to 3.6.5 an emptied 每级调压 left 209.95 A standing for the lowest tap, with 裕度充足 beside the type.
 */
const T: FormState = { ...INITIAL_FORM, transformerMva: 40 };
const empty = (f: FormState) => editStepPct(f, 0, true);
const volts = (f: FormState, v: number) => patchInput(f, "stepVoltageV", v);
const page = (f: FormState) => selectionFor(f, "zh");
const sized = (f: FormState) => {
  const r = formSelectInput(f);
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r;
};
const amps = (f: FormState) => sized(f).input.throughCurrentA;
const reload = (f: FormState) => decodeForm(encodeForm(f)).form;
const panel = (f: FormState) => readSelectorPanel({ web: encodeForm(f) }, { includeUpdateCheck: false }) as unknown as
  { ok: boolean; modelExport: string | null; errors: string[]; resolved: { throughCurrentA: number } | null };
const DELTA = pickWinding(pickTap(T, "line_end"), "delta");
const auto: FormState = { ...pickKind(T, "auto"), hvKv: 220, mvKv: 110, transformerMva: 120 };

describe("emptied with nothing in its place", () => {
  it("the full duty: 233.3 A and ample margin", () => {
    expect(amps(T)).toBeCloseTo(233.27, 2);
    expect(page(T)).toMatchObject({ checkPrompts: [], loose: true });
    expect(amps(pickOctc(T))).toBeCloseTo(221, 1);
  });
  it.each<[string, FormState]>([
    ["on load", T], ["on the rated basis", setCurrentBasis(T, "rated")], ["线性调", pickRegulation(T, "linear")],
    ["off circuit", pickOctc(T)], ["off circuit, 串并联 apart", pickOctcSeries(pickOctc(T), "II")], ["off circuit, a typed rated current", pickRatingEntry(pickOctc(T), "rated")],
    ["an autotransformer", auto], ["电炉变 with its overload", withOverloadA(pickApplication(T, "furnace"), 300)], ["整流变 off circuit", withOverloadA(pickApplication(pickOctc(T), "rectifier"), 300)],
  ])("%s: no type and no word on the margin, 每级调压 by name, on the page, after a reload and in the panel read-back", (_, f) => {
    expect(page(f).primary).not.toBeNull();
    const e = empty(f);
    for (const x of [e, reload(e)]) {
      expect(formSelectInput(x)).toEqual({ ok: false, msgKey: "needInput" });
      const s = page(x);
      expect([s.primary, s.loose, s.roomy.size, s.emptyKey, s.emptyRows, s.derivedA]).toEqual([null, false, 0, "needInput", ["每级调压"], null]);
    }
    expect(panel(e)).toMatchObject({ ok: false, errors: ["请填写每级调压。"] });
    // Filled in again it is the duty it was.
    const pct = f.stepPercentPct;
    expect(amps(editStepPct(e, pct, true))).toBeCloseTo(amps(f), 9);
  });
  it("picking ±N, 调压方式 or 有载 / 无载 meanwhile never fills it in unseen", () => {
    for (const f of [pickPm(empty(T), "10"), pickPm(empty(T), ""), pickRegulation(empty(T), "linear"), pickRegulation(pickRegulation(empty(T), "linear"), "reversing"), toOltc(pickOctc(empty(T)))])
      expect([f.stepPercentPct, lacksStep(f)]).toEqual([0, true]);
  });
  it("MVA to A and back never carries the rated current as the lowest-tap one", () => {
    const a = pickRatingEntry(empty(T), "lowest_tap");
    expect(a.input.throughCurrentA).toBe(0);
    expect(page(a).emptyRows).toEqual(["最负分接电流"]);
    expect(amps(editStepPct(pickRatingEntry(a, "capacity"), 1.25, true))).toBeCloseTo(233.27, 2);
    expect(pickRatingEntry(empty(T), "rated").input.throughCurrentA).toBeCloseTo(209.9, 1);
  });
  it("a link whose 每级调压 cannot be read is asked for too, never sized on a step voltage nobody picked", () => {
    const { form, fault } = decodeForm("mva=40&sp=x");
    expect([fault!.keys, page(form).primary]).toEqual([["sp"], null]);
    expect(page(form).emptyRows).toContain("每级调压");
  });
  it("where the current does not hang on the range a type is still given", () => {
    // Its own lowest-tap current is there: on load only the step voltage is asked for, off circuit nothing rates that.
    const typed = patchInput(pickRatingEntry(T, "lowest_tap"), "throughCurrentA", 233.3);
    expect(page(empty(typed))).toMatchObject({ checkPrompts: ["需要级电压"], loose: false });
    expect(amps(patchInput(pickRatingEntry(pickOctc(T), "lowest_tap"), "throughCurrentA", 221))).toBe(221);
    // Two positions, +1/−0: no tap under the rated voltage.
    expect(lacksStep(empty(pickOctcSeries(pickOctc(T), "VI")))).toBe(false);
  });
});

describe("a step voltage in its place gives the range exactly", () => {
  const shapes: [string, FormState][] = [
    ["neutral", T], ["delta", DELTA], ["line end", pickTap(T, "line_end")], ["±10", pickPm(T, "10")], ["线性调", pickRegulation(T, "linear")],
    ["rated basis", setCurrentBasis(T, "rated")], ["+4/−12", readLine(T, "40 MVA 110+4/-12x1.25%/11 kV YNd11")],
    ...(["neutral", "auto_junction", "auto_mv_line"] as const).flatMap((tap) => (["hv", "mv"] as const).map((side): [string, FormState] => [`auto ${tap} ${side}`, { ...pickTap(auto, tap), autoReg: side, autoRegLine: side }])),
  ];
  it.each(shapes)("%s: as 每级调压 itself", (_, f) => {
    const was = sized(f);
    if (!(was.input.stepVoltageV > 0)) throw new Error("no step voltage");
    const by = volts(empty(f), was.input.stepVoltageV);
    const now = sized(by);
    for (const k of ["throughCurrentA", "stepVoltageV"] as const) expect(now.input[k] / was.input[k], k).toBeCloseTo(1, 6);
    expect([now.duty.maxA / was.duty.maxA, now.duty.ratedA / was.duty.ratedA]).toEqual([expect.closeTo(1, 6), expect.closeTo(1, 6)]);
    expect(selectOltc(now.input).results.map((r) => r.model)).toEqual(selectOltc(was.input).results.map((r) => r.model));
    expect(amps(reload(by))).toBeCloseTo(now.input.throughCurrentA, 6);
  });
  it("800 V on the neutral end: 800 / 63.51 kV = 1.26 % a step, 233.47 A", () => {
    const s = page(volts(empty(T), 800));
    expect(s.sized!.throughCurrentA).toBeCloseTo(209.9456 / (1 - (8 * 800 * Math.sqrt(3)) / 110000), 2);
    expect([s.sized!.stepVoltageV, s.checkPrompts, s.loose]).toEqual([expect.closeTo(800, 6), [], true]);
    // The row it was picked in stays, to change it.
    expect(s.ustV).toBeNull();
  });
  it("the order's own step voltage does the same, and no range that leaves no voltage gives a type", () => {
    expect(amps(setField(empty(T), "osUstV", 800))).toBeCloseTo(233.47, 2);
    expect(page(volts(empty(T), 9000)).primary).toBeNull();
  });
  it("the overload, the factor and the short circuit stand on that current", () => {
    const f = setField(withOverloadA(pickApplication(volts(empty(T), 800), "furnace"), 300), "zkPct", 6);
    expect(sized(f).input).toMatchObject({ throughCurrentA: 300, shortKa: expect.closeTo(0.23347 / 0.06, 3) });
    expect(checkFormSanity(f, sized(f).duty)).toEqual([]);
  });
});

describe("the CLI and the AI plugin", () => {
  const A: SelectArgs = { mva: 40, kv: 110, tap: "neutral", pm: 8 };
  type Out = { ok: boolean; errors: string[]; assumptions?: string[]; resolved: { throughCurrentA: number } | null };
  const run = (a: SelectArgs) => runSelect(a) as unknown as Out;
  it("never size on the rated current: without a step they say the 1.25 % they take, and 0 is refused", () => {
    expect(run(A).resolved!.throughCurrentA).toBeCloseTo(233.27, 2);
    expect(JSON.stringify(run(A))).toMatch(/1\.25\s?%/);
    expect(run({ ...A, step_pct: 1.25 }).resolved!.throughCurrentA).toBeCloseTo(233.27, 2);
    expect(run({ ...A, step_pct: 0 }).ok).toBe(false);
    const cli = (...step: string[]) => cliToSelectInput(parseCliArgs(["--mva", "40", "--kv", "110", "--tap", "neutral", "--pm", "8", ...step, "--no-update-check"])).throughCurrentA;
    expect(cli()).toBeCloseTo(233.27, 2);
    for (const v of [820, 1200, 1500, 2000]) expect(cli("--ust", String(v)), String(v)).toBeCloseTo(amps(volts(empty(T), v)), 6);
    expect(() => cli("--step-pct", "0")).toThrow(/step-pct/);
  });
  it("off circuit the same: 209.95 A / (1 − 2 × the step)", () => {
    const a = { ...A, pm: 2, octc: true };
    expect(run({ ...a, step_pct: 2.5 }).resolved!.throughCurrentA).toBeCloseTo(221, 1);
    expect(run(a).resolved!.throughCurrentA).toBeCloseTo(215.33, 2);
    expect(JSON.stringify(run(a).assumptions)).toMatch(/1\.25\s?%/);
    expect(run({ ...a, step_pct: 0 }).ok).toBe(false);
  });
});

it.each([
  ["mva=40", 233.27, 793.86, "CV2III-350Y/72.5-10193W"],
  ["mva=40&tap=line_end&w=delta&cn=D", 134.68, 1375, "CV2III-350D/126-10193W"],
  ["mva=40&tap=line_end&cn=D", 233.27, 793.86, "CV2III-350D/126-10193W"],
  ["kv=220&mva=90&sf=8W3&rg=coarse_fine", 262.43, 1587.71, "CM2III-500Y/72.5B-10193G"],
  ["sp=1.67&mva=40&k=1.2&cb=rated", 251.93, 1060.59, "CV2III-350Y/72.5-10193W"],
  ["sp=0.625&mva=40", 221, 396.93, "CV2III-350Y/72.5-10193W"],
  ["tp=2&tm=2&tr=2_2_5_0.025&sp=2.5&mva=40&olr=8_8_19_0.0125&dk=octc&rg=linear&ps=5&pms=&mid=0&os=auto", 221, 1587.71, "WSLIV-600Y/72.5-6x5A"],
  ["mva=90&kd=auto", 257.66, 1984.64, "CM2III-500Y/72.5B-10193W"],
  ["mva=160&kd=auto&tap=auto_junction&cn=D", 466.55, 1587.71, "3xCM2I-500/170C-10193W"],
  ["mva=160&kd=auto&tap=auto_mv_line&cn=D", 933.09, 793.86, "3xCM2I-1200/170C-10193W"],
])("an ordinary duty is what it was before the change: %s", (hash, a, v, model) => {
  const { input } = sized(decodeForm(hash).form);
  expect([input.throughCurrentA, input.stepVoltageV, selectOltc(input).results[0]?.model]).toEqual([expect.closeTo(a, 1), expect.closeTo(v, 1), model]);
});

it("with 每级调压 filled in the duty is the plain formula's, untouched by the new path", () => {
  for (const f of [T, pickOctc(T), auto, DELTA]) for (const pct of [0.625, 1.25, 1.67, 2.5]) {
    const g = editStepPct(f, pct, true);
    expect(formSpec(volts(g, 800)).stepFraction).toBe(pct / 100);
    expect(sized(g).duty.maxA).toBe(deriveDuty(formSpec(g)).maxA);
  }
});
