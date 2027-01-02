import { describe, expect, it } from "vitest";
import { selectionFor } from "../components/selector/useSelection";
import { webHashFromArgv } from "./cliToForm";
import { selectOltc } from "./engine";
import { commitSafetyK, patchInput, pickRatingEntry, setCurrentBasis, setField } from "./formEdits";
import { checkFormSanity } from "./formReview";
import {
  applicationOf, formSelectInput, INITIAL_FORM, pickApplication, pickKind, pickOctc, pickSingleUnit, readLine, transformerRows, type FormState,
} from "./formState";
import { decodeForm, decodePanelForm, encodeForm, openFault } from "./formUrl";
import { t } from "./i18n";
import { linkFaultNote } from "./linkFault";
import { explainType, readSelectorPanel, runSelect, selectArgv, SELECT_SHAPE, type SelectArgs } from "./mcp";
import { localizeNote } from "./noteI18n";
import { overloadOf, withOverloadA } from "./testOverload";

/**
 * 整流变 on the transformer of the furnace tests, worked out by hand: 40 MVA, 110 kV star, ±8 × 1.25 %:
 * 209.95 A rated, 233.27 A at the lowest tap, 793.9 V a step; uk 6 % gives 3.888 kA on the 233.27 A.
 */
const T: FormState = { ...INITIAL_FORM, transformerMva: 40 };
const A: SelectArgs = { mva: 40, kv: 110, tap: "neutral", pm: 8, step_pct: 1.25, rectifier: true };
const LINE = "整流变 40MVA 110±8x1.25%/10.5kV YNd11";
const HARMONICS = "含谐波的电流更难开断，请把电流波形、过载情况和每年操作次数发给厂家核对。";
const OTHERS = ["vi", "es", "tr", "id"] as const;
const rect = (f: FormState, overload = 0, zk = 0) => setField(withOverloadA(pickApplication(f, "rectifier"), overload), "zkPct", zk);
const sized = (f: FormState) => {
  const r = formSelectInput(f);
  if (!r.ok) throw new Error(JSON.stringify(r));
  return { ...r, model: selectOltc(r.input).results[0]?.model ?? null };
};
const amps = (f: FormState) => sized(f).input.throughCurrentA;
const page = (f: FormState) => selectionFor(f, "zh");
type Out = { ok: boolean; modelExport: string; errors: string[]; cautions: string[]; dataWarnings?: string[]; resolved: { throughCurrentA: number; furnace?: boolean; rectifier?: boolean; shortCircuit?: { kA: number } } };
const run = (a: SelectArgs) => runSelect(a) as unknown as Out;
const panel = (f: FormState, line = "") => readSelectorPanel({ web: encodeForm(f, line) }, { includeUpdateCheck: false }) as unknown as Out;
const engine = (f: FormState) => JSON.parse(JSON.stringify(formSelectInput(f)));
const count = (all: string[], x: string) => all.filter((c) => c === x).length;

describe("整流变: what counts", () => {
  it("shows both rows, empty, and an autotransformer no impedance", () => {
    const f = pickApplication(T, "rectifier");
    expect([applicationOf(f.input), transformerRows(f)]).toEqual(["rectifier", { overload: { shown: true, value: 0 }, impedance: { shown: true, value: 0 } }]);
    expect(transformerRows(pickKind(f, "auto")).impedance.shown).toBe(false);
    expect(sized(f).input).toMatchObject({ rectifier: true, overload: "missing" });
    expect(sized(f).input.furnace).toBeUndefined();
  });
  it("each overload sizes the switch on itself, and never moves the short circuit", () => {
    for (const [ov, a] of [[0, 233.27], [200, 233.27], [300, 300], [583.2, 583.2], [900, 900]] as const) {
      const f = rect(T, ov, 6);
      expect(amps(f)).toBeCloseTo(a, 1);
      expect(sized(f).input.shortKa).toBeCloseTo(3.888, 3);
      for (const e of ["lowest_tap", "rated"] as const) {
        const g = pickRatingEntry(f, e);
        // The multiple stands on the current 选型电流 names, and never comes out below the lowest-tap one.
        if (ov) expect(amps(g), `${ov} ${e}`).toBeCloseTo(e === "rated" ? Math.max(233.27, a * 0.9) : a, 0);
        expect(sized(g).input.shortKa).toBeCloseTo(3.888, 2);
      }
    }
  });
  it("counts three units' capacity once for the overload, off circuit and on an autotransformer too", () => {
    expect(amps(withOverloadA(pickSingleUnit(rect(T), true), 800))).toBe(800);
    expect(amps(rect(pickOctc(T), 500))).toBe(500);
    expect(amps(rect({ ...pickKind(T, "auto"), hvKv: 220, mvKv: 110, transformerMva: 120 }, 700))).toBe(700);
  });
  it("keeps the full step voltage and step capacity: same types, limits, order and score as 电力变 at the same current", () => {
    for (const ust of [800, 1590, 1601, 1999]) for (const iu of [300, 400, 550]) {
      const input = { ...sized(T).input, throughCurrentA: iu, stepVoltageV: ust };
      const list = (x: typeof input) => selectOltc(x).results.map((r) => [r.model, r.maxStepVoltageV, r.stepCapacityKva, r.confidence]);
      expect(list({ ...input, rectifier: true, overload: "missing" })).toEqual(list(input));
      if (ust === 1601 && iu === 300) expect(list({ ...input, furnace: true, overload: "missing" })).not.toEqual(list(input));
    }
  });
});

describe("整流变: no furnace multiple", () => {
  const codes = (f: FormState) => checkFormSanity(f, sized(f).duty).map((w) => w.code);
  it.each([2.6, 3.13, 4, 5.1, 7, 9.5])("%s times the lowest-tap current passes with no word on the multiple", (x) => {
    const f = rect(T, Math.round(233.27 * x));
    expect(codes(f)).toEqual([]);
    expect(page(f).cautions.join()).not.toMatch(/倍/);
    if (page(f).primary) expect(page(f).checkPrompts).toEqual([]);
    const o = run({ ...A, max_overload: Math.round(233.27 * x) });
    expect([o.dataWarnings ?? [], /倍/.test(o.cautions.join())]).toEqual([[], false]);
  });
  it("a decimal point moved by one is still caught, and a furnace keeps its own thresholds", () => {
    for (const ov of [2332, 2333, 5832]) expect(codes(rect(T, ov)), String(ov)).toEqual(["overload_magnitude"]);
    const s = page(rect(T, 2332));
    expect(s.primary ? s.checkPrompts : [t("zh", s.emptyKey)]).toEqual(["订货数据要核对"]);
    const hot = (ov: number) => withOverloadA(pickApplication(T, "furnace"), ov);
    expect(page(hot(700)).cautions.join()).toMatch(/3\.01 倍/);
    expect(codes(hot(1200))).toEqual(["overload_magnitude"]);
  });
});

describe("整流变: what is said", () => {
  it("asks for the overload by name, then reads 裕度充足 like any transformer, the factory in the cautions", () => {
    const wide: FormState = { ...T, input: { ...T.input, bilKv: 325, pfKv: 140 } };
    expect(page(wide).loose).toBe(true);
    for (const f of [rect(T), rect(wide), rect(pickOctc(T))]) expect(page(f)).toMatchObject({ checkPrompts: ["需要过载倍数"], loose: false });
    for (const f of [rect(T, 300), rect(wide, 300), rect(pickOctc(T), 300)]) {
      const s = page(f);
      expect([s.checkPrompts, s.loose, s.roomy.size, s.tight.size]).toEqual([[], true, s.alts.length, 0]);
      expect(s.cautions.join()).toMatch(/发给厂家核对。/);
    }
  });
  it("one source for the page, the plugin, the check of a type and the panel, and each line once", () => {
    for (const ov of [undefined, 300]) {
      const a = { ...A, ...(ov ? { max_overload: ov } : {}) }, f = rect(T, ov ?? 0);
      for (const c of [page(f).cautions, run(a).cautions, panel(f).cautions, run({ line: LINE, ...(ov ? { max_overload: ov } : {}) }).cautions,
        (explainType("CV2III-350Y/72.5-10193W", "zh", a) as unknown as Out).cautions]) {
        expect(count(c, HARMONICS)).toBe(1);
        expect(count(c, "整流变：未提供过载倍数，型号仅为初选，请补充。")).toBe(ov ? 0 : 1);
        expect(c.join()).not.toMatch(/电炉|80%|每天/);
      }
    }
  });
  it("off circuit it says the harmonics, and nothing of breaking a current", () => {
    for (const c of [page(rect(pickOctc(T), 300)).cautions, run({ ...A, octc: true, pm: 2, step_pct: 2.5, max_overload: 300 }).cautions]) {
      expect(c).toContain("电流含谐波，请把电流波形和过载情况发给厂家核对。");
      expect(c.join()).not.toMatch(/开断|80%/);
    }
  });
  it("beside arcing in oil the manual's oil filter, beside vacuum none", () => {
    const oil = (a: SelectArgs) => /滤油机/.test(run(a).cautions.join());
    expect([oil({ ...A, medium: "oil" }), oil(A), oil({ ...A, rectifier: undefined, medium: "oil" })]).toEqual([true, false, false]);
  });
  it("CV2 above 500 A goes to the factory, as the industrial mark of its curve says", () => {
    const asked = (iu: number) => selectOltc({ ...sized(rect(T)).input, throughCurrentA: iu }).results.find((r) => r.seriesId === "cv2")!.cautionsZh.some((c) => /整流变用 CV2 超过 500 A/.test(c));
    expect([500, 500.1].map(asked)).toEqual([false, true]);
  });
  it("every line reads in the other languages", () => {
    const lines = new Set<string>();
    for (const a of [A, { ...A, max_overload: 200 }, { ...A, max_overload: 550 }, { ...A, medium: "oil" }, { ...A, octc: true, pm: 2, step_pct: 2.5 }, { iu: 300, um: 72.5, ust: 800, pm: 8, rectifier: true, zk: 6 }, { ...A, max_overload: 2400 }] as SelectArgs[])
      for (const c of [...run({ ...a, lang: "en" }).cautions, ...(run({ ...a, lang: "en" }).dataWarnings ?? [])]) if (/rectifier|harmonic|Non-sinus|overload/i.test(c)) lines.add(c);
    expect(lines.size).toBeGreaterThanOrEqual(7);
    for (const x of lines) for (const lang of OTHERS) {
      expect(localizeNote(x, lang), `${lang}: ${x}`).not.toBe(x);
      expect(localizeNote(x, lang)).not.toMatch(/undefined|rectifier|overload/i);
    }
  });
});

describe("整流变: there and back", () => {
  const froms = [T, pickOctc(T), { ...pickKind(T, "auto"), hvKv: 220, mvKv: 110 }, pickSingleUnit(T, true), setField(T, "osImaxA", 250), pickRatingEntry(T, "rated"), pickRatingEntry(T, "lowest_tap")];
  it("back on 电力变 nothing of it is left, also after a reload", () => {
    for (const from of froms) for (const via of [(f: FormState) => f, (f: FormState) => pickApplication(f, "furnace")]) {
      const back = pickApplication(via(rect(from, 583.2)), "power");
      for (const f of [back, decodeForm(encodeForm(back)).form]) {
        expect([overloadOf(f), engine(f)]).toEqual([583.2, engine(from)]);
        const said = (x: FormState) => { const s = page(x); return [s.primary?.model, s.cautions, s.checkPrompts, s.loose]; };
        expect(said(f)).toEqual(said(from));
      }
    }
  });
  it("电炉变 and 整流变 never hold together by hand, and share the overload typed", () => {
    const f = pickApplication(rect(T, 583.2), "furnace");
    expect([f.input.furnace, f.input.rectifier, amps(f)]).toEqual([true, false, 583.2]);
    expect(page(f).cautions.join()).toMatch(/80%/);
    expect(page(f).cautions.join()).not.toMatch(/谐波|整流/);
    const g = pickApplication(f, "rectifier");
    expect([g.input.furnace, g.input.rectifier]).toEqual([false, true]);
    expect(page(g).cautions.join()).not.toMatch(/80%|电炉/);
  });
});

describe("整流变: the line and the hand", () => {
  it("a line that names one sets it", () => {
    for (const w of ["整流变", "电解整流变压器", "rectifier transformer"]) expect(applicationOf(readLine(INITIAL_FORM, LINE.replace("整流变", w)).input), w).toBe("rectifier");
    expect(applicationOf(readLine(INITIAL_FORM, LINE.replace("整流变", "非整流变")).input)).toBe("power");
    expect(readLine(rect(T, 500), LINE.replace("整流变 ", "")).input.rectifier).toBeUndefined();
  });
  it("电力变 picked by hand holds over the line: page, reload and panel", () => {
    const read = readLine(INITIAL_FORM, LINE);
    expect(count(panel(read, LINE).cautions, HARMONICS)).toBe(1);
    for (const to of ["power", "furnace"] as const) {
      const off = pickApplication(read, to), again = decodeForm(encodeForm(off, LINE));
      expect([again.line, applicationOf(again.form.input), again.form.lineRead?.specialDuty]).toEqual([LINE, to, ["rectifier"]]);
      for (const c of [page(off).cautions, page(again.form).cautions, panel(off, LINE).cautions, panel(again.form, LINE).cautions]) expect(c.join()).not.toMatch(/谐波|整流/);
    }
  });
  it("整流变 picked on a line that says another thing", () => {
    for (const line of [LINE.replace("整流变 ", ""), LINE.replace("整流变", "电炉变")]) {
      const f = pickApplication(readLine(INITIAL_FORM, line), "rectifier");
      expect(count(panel(f, line).cautions, HARMONICS)).toBe(1);
      expect(panel(f, line).cautions.join()).not.toMatch(/80%|电炉/);
    }
  });
  it("a line that names both keeps the furnace's 80 % and the harmonics", () => {
    const f = readLine(INITIAL_FORM, LINE.replace("整流变", "直流电弧炉整流变"));
    expect([applicationOf(f.input), f.input.rectifier]).toEqual(["furnace", true]);
    expect(page(f).cautions.join()).toMatch(/80%/);
    expect(count(page(f).cautions, HARMONICS)).toBe(1);
    expect(page(f).checkPrompts).toEqual(["需要过载倍数"]);
  });
});

describe("整流变: links", () => {
  const entries = (f: FormState) => [f, setCurrentBasis(f, "rated"), commitSafetyK(f, 1.5), pickRatingEntry(f, "rated"), pickRatingEntry(f, "lowest_tap"), patchInput(pickRatingEntry(f, "lowest_tap"), "throughCurrentA", 700)];
  const cases = [rect(T), rect(T, 583.2, 6), rect(T, 200), rect(pickOctc(T), 500), { ...rect(T, 583.2), osImaxA: 250 }, { ...rect(T), osImaxA: 250 }, readLine(INITIAL_FORM, LINE), pickApplication(readLine(INITIAL_FORM, LINE), "power")].flatMap(entries);
  it("bring back what was entered and the same duty, and never read as a furnace", () => {
    for (const f of cases) {
      const h = encodeForm(f, f.lineRead ? LINE : ""), d = decodePanelForm(h);
      expect(d, h).not.toBeNull();
      expect([applicationOf(d!.form.input), overloadOf(d!.form), d!.form.osImaxA, engine(d!.form)]).toEqual([applicationOf(f.input), overloadOf(f), f.osImaxA, engine(f)]);
      expect(new URLSearchParams(h).get("fu") ?? "0", h).toBe("0");
    }
  });
  it("an older link whose line names one is taken as one, on the same current and type", () => {
    const old = `mva=40&kv=110&ln=${encodeURIComponent(LINE)}`;
    expect(applicationOf(decodeForm(old).form.input)).toBe("rectifier");
    expect(sized(decodeForm(old).form).model).toBe(sized(T).model);
    expect(applicationOf(decodeForm(`${old}&fu=0`).form.input)).toBe("power");
    expect(applicationOf(decodeForm(`${old}&rf=0`).form.input)).toBe("power");
  });
  it("an unreadable mark is said, and settled by any choice", () => {
    const d = decodeForm("mva=40&rf=x");
    expect([d.fault?.keys, applicationOf(d.form.input)]).toEqual([["rf"], "power"]);
    expect(linkFaultNote("zh", d.fault)).toBe("链接里的变压器用途读不出来，已按电力变选，请核对。");
    for (const to of ["power", "furnace", "rectifier"] as const) expect(openFault(d.fault, pickApplication(d.form, to))).toBeNull();
    expect(decodePanelForm("mva=40&rf=x")).toBeNull();
    // The other mark holds: nothing is said of 电力变.
    expect(linkFaultNote("zh", decodeForm("mva=40&rf=1&fu=x").fault)).toBe("链接里的变压器用途无法确定，没有采用，请重新填写。");
  });
  it("two currents that contradict each other are named", () => {
    const d = decodeForm(encodeForm(rect(T, 583.2)).replace("oi=583.2", "oi=300"));
    expect(d.fault).toMatchObject({ clash: true, keys: ["mo", "oi"] });
  });
});

describe("整流变: the plugin", () => {
  it("has a parameter, and the page opens on the same form", () => {
    expect(SELECT_SHAPE.rectifier).toBeDefined();
    expect(selectArgv({ ...A, max_overload: 583.2 })).toEqual(expect.arrayContaining(["--rectifier", "--max-overload"]));
    for (const a of [A, { ...A, max_overload: 583.2, zk: 6 }, { line: LINE, max_overload: 583.2 }, { iu: 209.9, basis: "rated", kv: 110, ust: 793.86, tap: "neutral", pm: 8, rectifier: true, max_overload: 583.2, zk: 6 }] as SelectArgs[]) {
      const o = run(a), f = decodeForm(webHashFromArgv(selectArgv(a))).form;
      expect([applicationOf(f.input), sized(f).model]).toEqual(["rectifier", o.modelExport]);
      expect(amps(f)).toBeCloseTo(o.resolved.throughCurrentA, 3);
      expect([o.resolved.rectifier, o.resolved.furnace]).toEqual([true, undefined]);
    }
  });
  it("sizes on the overload, and takes the order's own maximum as on 电力变", () => {
    expect(run({ ...A, max_overload: 583.2, zk: 6 }).resolved).toMatchObject({ throughCurrentA: 583.2, shortCircuit: { kA: 3.8879 } });
    expect(run({ ...A, os_imax: 250 }).resolved.throughCurrentA).toBe(250);
    expect(run({ ...A, os_imax: 250 }).cautions.join()).toMatch(/未提供过载倍数/);
  });
  it("max_overload is refused on 电力变 and names both", () => {
    const o = run({ ...A, rectifier: undefined, max_overload: 583.2 });
    expect([o.ok, o.errors.join()]).toEqual([false, expect.stringMatching(/电炉变或整流变/)]);
  });
  it("a line that names one counts against rectifier: false, and that is said", () => {
    expect(run({ line: LINE, rectifier: false }).cautions).toContain("招标行写明是整流变，已按整流变选型和核对。");
    expect(run({ line: LINE }).cautions.join()).not.toMatch(/招标行写明/);
  });
});

it("has its name in six languages", () => {
  expect((["zh", "en", ...OTHERS] as const).map((l) => t(l, "appRectifier"))).toEqual(["整流变", "Rectifier", "Chỉnh lưu", "Rectificador", "Redresör", "Penyearah"]);
});
