import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import { checkFormSanity, reviewFormModel } from "./formReview";
import { decodeForm, encodeForm } from "./formUrl";
import { INITIAL_FORM, formSelectInput, formSpec, pickApplication, type FormState } from "./formState";
import { explainType, readSelectorPanel, runSelect, type SelectArgs } from "./mcp";
import { webHashFromArgv } from "./cliToForm";
import { patchInput, pickRatingEntry, setArc } from "./formEdits";
import { t, type Lang } from "./i18n";
import { localizeNote } from "./noteI18n";
import { formulaSteps } from "./working";
import { deriveDuty } from "./transformer";
import { selectionFor } from "../components/selector/useSelection";
import { withOverloadA } from "./testOverload";

/**
 * One furnace transformer throughout, worked out by hand:
 * 40 MVA / (√3 × 110 kV) = 209.95 A rated, / (1 − 8 × 1.25 %) = 233.27 A at the
 * lowest tap, 2.5 times that = 583.2 A overload. The impedance stands on the
 * 233.27 A: / 6 % = 3.888 kA. 30 times it = 6.998 kA.
 */
const T: SelectArgs = { mva: 40, kv: 110, tap: "neutral", pm: 8, step_pct: 1.25 };
const F: SelectArgs = { ...T, furnace: true };
const OV = 583.2;

interface Out {
  ok: boolean; modelExport: string | null; status?: string; errors: string[]; cautions: string[]; dataWarnings?: string[];
  resolved: { throughCurrentA: number; shortCircuit?: { kA: number | null; peakKa: number | null; seconds: number | null } } | null;
}
const run = (a: SelectArgs) => runSelect(a) as unknown as Out;
const amps = (o: Out) => o.resolved!.throughCurrentA;
const kA = (o: Out) => o.resolved!.shortCircuit?.kA ?? null;
const form = (hash: string): FormState => decodeForm(hash).form;
const sizedForm = (f: FormState) => {
  const r = formSelectInput(f);
  if (!r.ok) throw new Error("held");
  return { input: r.input, duty: r.duty, model: selectOltc(r.input).results[0]?.model ?? null };
};
const sized = (hash: string) => sizedForm(form(hash));

describe("furnace: the impedance stands on the current without the overload", () => {
  it("gives 3.89 kA and one type, however the overload is entered", () => {
    const ways = [
      run({ ...F, zk: 6, k: 2.5 }),
      run({ ...F, zk: 6, os_imax: OV }),
      run({ ...F, zk: 6, os_imax: OV, basis: "rated" }),
    ];
    for (const o of ways) {
      expect(amps(o)).toBeCloseTo(OV, 1);
      expect(kA(o)).toBeCloseTo(3.888, 3);
      expect(o.modelExport).toBe("CV2III-600Y/72.5-10193W");
    }
  });
  it("is the same on the page", () => {
    const s = sized("mva=40&fu=1&oi=583.2&ov=1&zk=6");
    expect(s.input.throughCurrentA).toBeCloseTo(OV, 1);
    expect(s.input.shortKa).toBeCloseTo(3.888, 3);
    expect(s.model).toBe("CV2III-600Y/72.5-10193W");
  });
  it("tells a network level by it too: 16 kA is one with and without the overload", () => {
    for (const more of [{}, { os_imax: OV }]) {
      const o = run({ ...F, ...more, sc_ka: 16 });
      expect(kA(o)).toBeNull();
      expect(o.dataWarnings!.join()).toContain("系统短路水平");
      expect(kA(run({ ...F, ...more, sc_ka: 16, zk: 6 }))).toBeCloseTo(3.888, 3);
    }
  });
  it("turns at 30 times, 6.998 kA, on the current and on the peak alone", () => {
    const at = (more: SelectArgs) => run({ ...F, os_imax: OV, ...more }).resolved!.shortCircuit;
    expect(at({ sc_ka: 6.99 })?.kA).toBe(6.99);
    expect(at({ sc_ka: 7.01 })).toBeUndefined();
    expect(at({ sc_peak: 17.4 })?.peakKa).toBe(17.4);
    expect(at({ sc_peak: 17.6 })).toBeUndefined();
    expect(at({ sc_s: 3, zk: 6 })).toMatchObject({ seconds: 3, kA: expect.closeTo(3.888, 3) });
  });
  it("off circuit: 209.95 / 0.95 = 221.0 A, 3.68 kA, with the overload and without", () => {
    const O: SelectArgs = { mva: 40, kv: 110, tap: "neutral", octc: true, pm: 2, step_pct: 2.5, furnace: true, zk: 6 };
    for (const o of [run(O), run({ ...O, os_imax: OV })]) expect(kA(o)).toBeCloseTo(3.683, 3);
    expect(amps(run({ ...O, os_imax: OV }))).toBeCloseTo(OV, 1);
  });
  it("keeps the check on a typed current, and says when it may be too high", () => {
    const I: SelectArgs = { kv: 110, ust: 793.86, tap: "neutral", pm: 8, furnace: true };
    const rated = run({ ...I, iu: 209.9, basis: "rated", zk: 4 });
    expect(kA(rated)).toBeCloseTo(5.831, 2);
    expect(rated.modelExport).toBe("CV2III-600Y/72.5-10193W");
    expect(rated.dataWarnings ?? []).toEqual([]);
    const typed = run({ ...I, iu: OV, zk: 6 });
    expect(kA(typed)).toBeCloseTo(9.72, 2);
    expect(typed.dataWarnings!.join()).toMatch(/短路电流.*偏大.*容量/);
    // 16 kA is 27 times 583.2 A but 69 times the current without the overload.
    expect(run({ ...I, iu: OV, sc_ka: 16 }).dataWarnings!.join()).toMatch(/16 kA.*系统短路水平.*容量/);
    expect(run({ ...I, iu: OV, sc_ka: 5 }).dataWarnings ?? []).toEqual([]);
  });
  it("+1 / −0: the rated current is the largest, and is the base", () => {
    const f: FormState = { ...INITIAL_FORM, currentMode: "current", currentBasis: "rated", safetyK: 1.2, windingRatedKv: 110, zkPct: 5,
      pm: "", tapRange: { plus: 1, minus: 0, positions: 2, stepPercent: 0.025 }, input: { ...INITIAL_FORM.input, throughCurrentA: 200 } };
    const r = formSelectInput(f);
    expect(r.ok && r.input.shortKa).toBeCloseTo(4, 6);
    expect(checkFormSanity(f, r.ok ? r.duty : null!)).toEqual([]);
  });
});

describe("furnace: the overload sizes the switch", () => {
  it("counts on the rated basis, whether 1.2 is left out or typed", () => {
    for (const more of [{}, { k: 1.2 }, { k: 1 }]) {
      const o = run({ ...F, os_imax: OV, basis: "rated", ...more });
      expect(amps(o)).toBe(OV);
      expect(o.modelExport).toBe("CV2III-600Y/72.5-10193W");
    }
    expect(sized("mva=40&fu=1&oi=583.2&ov=1&cb=rated&k=1.2&mc=1").input.throughCurrentA).toBe(OV);
  });
  it("rated × k still counts where it is the larger: 209.95 × 3 = 629.8 A", () => {
    expect(amps(run({ ...F, os_imax: OV, basis: "rated", k: 3 }))).toBeCloseTo(629.84, 1);
  });
  it("multiplies on the lowest tap and asks whether the overload counts twice", () => {
    const o = run({ ...F, os_imax: OV, k: 2.5 });
    expect(amps(o)).toBeCloseTo(1458, 0);
    expect(o.cautions.join()).toMatch(/安全系数.*两次/);
    expect(run({ ...F, os_imax: OV, k: 1.2 }).cautions.join()).not.toMatch(/两次/);
  });
  it("one below the calculated current is raised to it, never refused", () => {
    for (const os_imax of [200, 215]) for (const more of [{}, { basis: "rated" as const, k: 1 }]) {
      const o = run({ ...F, os_imax, ...more });
      expect(o.ok).toBe(true);
      expect(amps(o)).toBeCloseTo(233.27, 2);
      expect(o.cautions.join()).toMatch(/最大过载电流 2\d\d\.0 A 低于/);
      expect(o.cautions.join()).not.toMatch(/降容量|有没有填错/);
    }
    expect(sized("mva=40&fu=1&oi=200&ov=1").input.throughCurrentA).toBeCloseTo(233.27, 2);
  });
  it("says nothing up to 2.5 times, asks above, and stops trusting it above 5", () => {
    const said = (os_imax: number) => { const o = run({ ...F, os_imax }); return [...o.cautions].join(); };
    expect(said(OV)).not.toMatch(/倍，|有没有填错/);
    expect(said(620)).toMatch(/最大过载电流 620\.0 A 是最负分接电流 233\.3 A 的 2\.66 倍/);
    expect(run({ ...F, os_imax: 620 }).ok).toBe(true);
    const wild = checkFormSanity(form("mva=40&fu=1&oi=5832&ov=1"), sized("mva=40&fu=1&oi=5832&ov=1").duty);
    expect(wild.map((w) => w.code)).toEqual(["overload_magnitude"]);
  });
  it("a wrong step voltage is still held, and the mark waives nothing without a furnace", () => {
    expect(run({ ...F, os_imax: OV, ust: 400 }).status).toBe("unresolved");
    expect(formSelectInput(form("mva=40&ov=1&oi=583.2"))).toMatchObject({ ok: false, held: true });
    expect(formSelectInput(form("mva=40&oi=583.2"))).toMatchObject({ ok: false, held: true });
  });
  it("an autotransformer: the overload counts, a loaded tertiary is still held", () => {
    const A: SelectArgs = { kind: "auto", tap: "junction", mva: 120, hv: 220, mv: 110, pm: 8, step_pct: 1.25, furnace: true };
    const plain = amps(run(A));
    expect(amps(run({ ...A, max_overload: 700 }))).toBe(700);
    expect(amps(run({ ...A, max_overload: 0.9 * plain }))).toBeCloseTo(plain, 1);
    expect(run({ ...A, tap: "neutral", regulates: "hv", tertiary_loaded: true }).ok).toBe(false);
  });
});

describe("furnace: what the answer says", () => {
  const duties: [string, SelectArgs][] = [
    ["no overload", F], ["overload", { ...F, os_imax: OV }], ["typed", { iu: 300, um: 72.5, ust: 800, pm: 8, furnace: true }],
  ];
  it.each(duties)("never screened: %s", (_, a) => {
    const all = { across_li: 200, across_ac: 50, b_li: 200, b_ac: 50, a1_li: 100, a1_ac: 20, earth_li: 325, earth_ac: 140, sc_ka: 3, sc_s: 3, sc_peak: 7.5 };
    expect(run({ ...a, ...all }).status).toBe("conditional");
  });
  it("names the overload as what is missing, and the factory once it is there", () => {
    const pending = (a: SelectArgs) => JSON.stringify((runSelect(a).review as { pending: string[] }).pending);
    expect(pending(F)).toContain("过载倍数");
    expect(pending({ ...F, os_imax: OV })).not.toContain("过载倍数");
    expect(pending({ ...F, os_imax: OV })).toContain("电炉变工况");
    expect(run(F).cautions.join()).toMatch(/未提供过载倍数/);
  });
  it("gives the same lines in the selection, the panel and the check of a type", () => {
    const about = (c: string[]) => c.filter((x) => /电炉变/.test(x)).sort();
    for (const a of [F, { ...F, os_imax: OV }, { ...F, octc: true, pm: 2, step_pct: 2.5 }] as SelectArgs[]) {
      const o = run(a);
      const argv = ["--mva", "40", "--kv", "110", "--tap", "neutral", "--pm", String(a.pm), "--step-pct", String(a.step_pct), "--furnace",
        ...(a.octc ? ["--octc"] : []), ...(a.os_imax ? ["--os-imax", String(a.os_imax)] : [])];
      const panel = readSelectorPanel({ web: webHashFromArgv(argv)! }, { includeUpdateCheck: false }) as unknown as Out;
      const typed = explainType(o.modelExport!, "zh", a) as unknown as Out;
      expect(about(o.cautions).length).toBeGreaterThan(0);
      expect(about(panel.cautions)).toEqual(about(o.cautions));
      expect(about(typed.cautions)).toEqual(about(o.cautions));
      expect(panel.status).toBe(o.status);
    }
  });
  it("off circuit: no 80 % and no operations a day", () => {
    const o = run({ ...F, octc: true, pm: 2, step_pct: 2.5, os_imax: OV });
    expect(o.cautions.join()).toMatch(/电炉变/);
    expect(o.cautions.join()).not.toMatch(/80%|每天/);
  });
  it("gives the limit on operations a day that holds for the type shown", () => {
    const ops = (model: string) => (explainType(model, "zh", F) as unknown as Out).cautions.filter((c) => /每天/.test(c)).join();
    expect(ops("CV2III-350Y/72.5-10193W")).toMatch(/200 次.*VCM.*SHZV/);
    expect(ops("CM2III-500Y/72.5B-10193W")).toMatch(/500 次/);
    expect(ops("CM2III-500Y/72.5B-10193W")).not.toMatch(/一般只用/);
    expect(ops("CVIII-350Y/72.5-10193W")).toMatch(/50 次/);
  });
  it("CV2 above 500 A goes to the factory, and the list keeps its order", () => {
    const at = (iu: number) => selectOltc({ ...sized("mva=40&fu=1").input, throughCurrentA: iu });
    const asked = (iu: number) => at(iu).results.find((r) => r.seriesId === "cv2")!.cautionsZh.some((c) => /技术评审.*500 A/.test(c));
    expect([499.9, 500, 500.1].map(asked)).toEqual([false, false, true]);
    // The 500 A types drop out above 500 A; the rest keep their order and score, asked about or not.
    const list = (iu: number) => at(iu).results.filter((r) => r.currentA !== 500).map((r) => `${r.model} ${r.confidence}`);
    const [below, above] = [list(500), list(500.1)];
    expect(above[0]).toMatch(/^CV2III-600Y/);
    expect(above.filter((r) => below.includes(r))).toEqual(below.filter((r) => above.includes(r)));
    expect(selectOltc({ ...sized("mva=40&fu=1").input, furnace: undefined, throughCurrentA: 550 }).results[0]!.cautionsZh.join()).not.toMatch(/500 A/);
  });
});

describe("furnace: what the page shows", () => {
  const page = (hash: string, lang: Lang = "zh") => selectionFor(form(hash), lang);
  const BASE = "mva=40&kv=110&tp=8&tm=8&fu=1";
  it("asks for the overload, then reads its margin like any transformer, and leaves the factory to the cautions (2027-01-02 Eric)", () => {
    const wide = `${BASE}&bil=200&pf=50&bli=200&bac=50&eli=325&eac=140&a1li=100&a1ac=20`;
    for (const h of [BASE, wide]) expect(page(h)).toMatchObject({ checkPrompts: ["需要过载倍数"], loose: false });
    const given = page(`${wide}&oi=${OV}`);
    expect([given.checkPrompts, given.earthPrompt]).toEqual([[], undefined]);
    expect(given.cautions.join()).toMatch(/请把接线图和铭牌发给厂家确认型号。/);
    for (const h of [BASE, wide]) expect([page(h).roomy.size, page(h).tight.size]).toEqual([0, 0]);
    for (const mark of ["furnace", "rectifier"] as const) for (const [oi, model, loose] of [[300, "CV2III-350Y/72.5-10193W", true], [336, "CV2III-350Y/72.5-10193W", false], [OV, "CV2III-600Y/72.5-10193W", false], [700, "SHZVIII-1000Y/72.5B-10193W", true]] as const) {
      const s = selectionFor(withOverloadA(pickApplication(form("mva=40&kv=110&tp=8&tm=8"), mark), oi), "zh");
      expect([s.primary!.model, s.checkPrompts, s.loose], `${mark} ${oi}`).toEqual([model, [], loose]);
      expect([...s.roomy, ...s.tight].sort()).toEqual(s.alts.map((r) => r.model).sort());
      expect(s.cautions.join()).toMatch(mark === "furnace" ? /按额定值的 80% 核对；请把接线图和铭牌发给厂家确认型号。/ : /请把电流波形、过载情况和每年操作次数发给厂家核对。/);
    }
  });
  it("a typed lowest-tap current stands for the overload: the margin counts, and the caution asks that it be the real one", () => {
    const turned = pickRatingEntry(form(BASE), "lowest_tap");
    // Only turned from the capacity it is a calculated current, and nobody has said a word of the overload.
    expect(selectionFor(turned, "zh")).toMatchObject({ checkPrompts: ["需要过载倍数"], loose: false });
    const s = selectionFor({ ...turned, input: { ...turned.input, throughCurrentA: 300 } }, "zh");
    expect([s.checkPrompts, s.loose]).toEqual([[], true]);
    expect(s.cautions.join()).toMatch(/填写的电流须是实际最大过载电流，型号须厂家确认。/);
  });
  it("no factory badge in any language, and no word in the program that a furnace has no margin", () => {
    for (const lang of ["zh", "en", "vi", "es", "tr", "id"] as const) expect(t(lang, "factoryConfirm")).toBe("factoryConfirm");
  });
  it("an impedance kept from a two-winding form is not judged on an autotransformer, only named as unused", () => {
    const s = form("mva=100&kd=auto&tap=auto_junction&hv=220&mv=110&tp=8&tm=8&zk=0.105&fu=1");
    expect(checkFormSanity(s, sizedForm(s).duty).map((w) => w.code)).toEqual(["impedance_unused"]);
    expect(selectionFor(s, "zh").checkPrompts).not.toContain(t("zh", "checkData"));
  });
  const FILTER = "电炉变用油灭弧开关时，建议配滤油机。", OIL = "CMIII-500Y/72.5B-10193W";
  const filters = (all: string[]) => all.filter((c) => /滤油机|oil filter/.test(c));
  it("beside a type that arcs in oil an oil filter, once, on the page, the plugin, the check of a type and the panel", () => {
    for (const ov of [0, 300]) {
      const oil = withOverloadA(form(BASE), ov), args = { ...F, medium: "oil", ...(ov ? { max_overload: ov } : {}) } as SelectArgs;
      const held = setArc(oil, false);
      expect(filters(selectionFor(held, "zh").cautions)).toEqual([FILTER]);
      expect(filters(selectionFor(setArc(held, true), "zh").cautions)).toEqual([]);
      const read = readSelectorPanel({ web: encodeForm(held) }, { includeUpdateCheck: false }) as unknown as Out;
      for (const o of [run(args), read, explainType(OIL, "zh", { ...F, ...(ov ? { max_overload: ov } : {}) }) as unknown as Out]) expect(filters(o.cautions)).toEqual([FILTER]);
      expect(filters(run({ ...args, lang: "en" } as SelectArgs).cautions)).toEqual(["On a furnace transformer, a type with arcing in oil should have an oil filter."]);
    }
  });
  it("goes by the type and not by what was asked for: none beside vacuum, off circuit or on 电力变", () => {
    for (const o of [run(F), run({ ...F, octc: true, pm: 2, step_pct: 2.5 }), run({ ...T, medium: "oil" } as SelectArgs), explainType("CV2III-350Y/72.5-10193W", "zh", { ...F, medium: "oil" } as SelectArgs) as unknown as Out,
      explainType(OIL, "zh", T) as unknown as Out]) expect(filters(o.cautions)).toEqual([]);
    for (const r of selectOltc(sized(BASE).input).results) expect(filters(r.cautionsZh), r.model).toEqual([]);
  });
  it("a duty marked as both gives one line, the furnace's", () => {
    const both = run({ ...F, rectifier: true, medium: "oil", max_overload: 300 } as SelectArgs);
    expect(filters(both.cautions)).toEqual([FILTER]);
    expect(filters(run({ ...T, rectifier: true, medium: "oil", max_overload: 300 } as SelectArgs).cautions)).toEqual(["整流变用油灭弧开关时，建议配滤油机。"]);
  });
  it("figures that cannot be true still come first", () => {
    expect(page(`${BASE}&oi=5832`).checkPrompts).toEqual([t("zh", "checkData")]);
  });
  it("names the current that decided, in the working and on the basis line", () => {
    // One factor, one step: the multiple × the current 选型电流 names = the current sized on.
    const chain = (hash: string) => { const s = sized(hash); return formulaSteps(s.duty, s.input, null).filter((x) => /^(overload|duty_)/.test(x.id)).map((x) => [x.id, x.rhs!.map(String)]); };
    expect(chain(`${BASE}&mo=2.5&oi=583.1820901&ov=1`)).toEqual([["duty_lowest", ["m\\,I_{max}", expect.stringMatching(/^2\.5 \\times .*233\.3/), expect.stringContaining("583.2")]]]);
    expect(chain(`${BASE}&cb=rated&k=2.5`)).toEqual([["duty_rated", ["m\\,I_N", expect.stringMatching(/^2\.5 \\times .*209\.9/), expect.stringContaining("524.9")]]]);
    expect(chain(`${BASE}&oi=200`)).toEqual([]);
    // In amps, from the plugin, it is a step of its own.
    const d = deriveDuty({ ...formSpec(form(`${BASE}&oi=${OV}`)), overloadA: OV, overloadTimes: undefined });
    expect(formulaSteps(d, sized(BASE).input, null).map((x) => x.id)).toContain("overload");
  });
  it("a typed rated current with no overload asks for it", () => {
    const r = pickRatingEntry(form(BASE), "rated");
    expect(r.input.throughCurrentA).toBeCloseTo(209.9, 1);
    expect(selectionFor(r, "zh").checkPrompts).toEqual(["需要过载倍数"]);
  });
});

it("every furnace line reads in the other languages", () => {
  const lines = new Set<string>();
  const A: SelectArgs = { kind: "auto", tap: "junction", mva: 100, hv: 220, mv: 110, pm: 8, step_pct: 1.25, furnace: true };
  for (const a of [F, { ...F, os_imax: OV, zk: 6 }, { ...F, os_imax: 200 }, { ...F, os_imax: 700 }, { ...F, os_imax: OV, k: 1.5 }, { ...F, os_imax: 1500 },
    { ...F, octc: true, pm: 2, step_pct: 2.5 }, { ...A, max_overload: 100 }, { ...A, max_overload: 1000 }, { ...A, max_overload: 2000 }, { ...A, os_imax: 600, max_overload: 500 },
    { ...F, octc: true, pm: 2, step_pct: 2.5, os_imax: 212, max_overload: 400 },
    { iu: 300, um: 72.5, ust: 800, pm: 8, furnace: true, zk: 6 }, { iu: 300, um: 72.5, ust: 800, pm: 8, furnace: true, sc_ka: 5 }, { iu: 300, um: 72.5, ust: 800, pm: 8, furnace: true, sc_peak: 12 }] as SelectArgs[])
    for (const model of ["CV2III-600Y/72.5-10193W", "CM2III-600Y/72.5B-10193W", "CVIII-350Y/72.5-10193W", null]) {
      const o = model && !a.octc ? explainType(model, "en", a) as unknown as Out : runSelect({ ...a, lang: "en" }) as unknown as Out;
      for (const c of [...(o.cautions ?? []), ...(o.dataWarnings ?? [])]) if (/furnace|overload|short-circuit current/i.test(c)) lines.add(c);
    }
  expect(lines.size).toBeGreaterThanOrEqual(16);
  for (const x of lines) for (const lang of ["vi", "es", "tr", "id"] as const) {
    const y = localizeNote(x, lang);
    expect(y, `${lang}: ${x}`).not.toBe(x);
    expect(y).not.toMatch(/undefined|furnace|overload/i);
  }
});

describe("furnace: from the acceptance review", () => {
  it("a stated step voltage sets the fault base even within 3 %, as the percent it stands for would", () => {
    // 800 V × √3 / 110 kV = 1.2597 %: 233.47 A, 30 times 7.004 kA, so 7 kA is the maker's and counts.
    const { step_pct: _, ...noStep } = F;
    const a: SelectArgs = { ...noStep, os_imax: 300, ust: 800, sc_ka: 7, zk: 6 };
    const o = run(a), same = run({ ...a, step_pct: (800 * Math.sqrt(3)) / 1100 });
    expect([kA(o), o.modelExport]).toEqual([7, "CV2III-600Y/72.5-10193W"]);
    expect([kA(same), same.modelExport]).toEqual([7, o.modelExport]);
  });
  it("an overload never stands in for the maker's current of a loaded tertiary, nor for the tap table", () => {
    const A: SelectArgs = { kind: "auto", mva: 120, hv: 220, mv: 110, tap: "neutral", regulates: "hv", pm: 8, step_pct: 1.25, furnace: true, tertiary_loaded: true };
    for (const max_overload of [200, 700]) {
      const o = run({ ...A, max_overload });
      expect([o.ok, o.status, o.modelExport]).toEqual([false, "unresolved", null]);
      expect(o.errors.join()).toMatch(/过载电流不能代替/);
      expect((explainType("SHZVIII-1000Y/72.5B-10193W", "zh", { ...A, max_overload }).review as { status: string }).status).toBe("unresolved");
    }
    expect(run({ ...A, furnace: undefined, os_imax: 400 }).ok).toBe(true);
    // The maker's own current does, on a furnace too; the larger of the two sizes the switch.
    expect(amps(run({ ...A, os_imax: 400, max_overload: 700 }))).toBe(700);
    expect(amps(run({ ...A, os_imax: 700, max_overload: 400 }))).toBe(700);
    const J = "mva=100&kd=auto&tap=auto_junction&hv=220&mv=110&tp=8&tm=8&ss=1&fu=1&oi=700&ov=1";
    const taps = (h: string) => { const s = sized(h); return JSON.stringify(reviewFormModel(form(h), s.input, s.duty, s.model!, "zh")!.pending); };
    expect(taps(`${J}&ou=1588`)).toContain("分接表");
  });
  it("a known overload survives the change from MVA to amps, and stays out of the short circuit", () => {
    const f = form("mva=40&kv=110&tp=8&tm=8&ss=1&fu=1&oi=583.2&zk=6&ska=16");
    for (const [entry, amps, all] of [["lowest_tap", 233.3, 583.2], ["rated", 209.9, 524.8]] as const) {
      const g = pickRatingEntry(f, entry), r = sizedForm(g);
      expect(g.input.throughCurrentA).toBeCloseTo(amps, 1);
      expect(r.input.throughCurrentA).toBeCloseTo(all, 1);
      expect(r.input.shortKa).toBeCloseTo(3.888, 2);
      expect([r.model, r.input.overload, r.duty.sizedOn.current]).toEqual(["CV2III-600Y/72.5-10193W", "stated", "overload"]);
      const back = pickRatingEntry(g, "capacity");
      expect([back.transformerMva, back.overloadTimes, back.osImaxA]).toEqual([40, f.overloadTimes, 0]);
    }
    // Another current typed under it: the multiple stands on that, and the capacity can be worked back.
    const typed = { ...pickRatingEntry(f, "lowest_tap") };
    const more = { ...typed, input: { ...typed.input, throughCurrentA: 700 } };
    expect(sizedForm(more).input.throughCurrentA).toBeCloseTo(700 * f.overloadTimes, 3);
    expect(pickRatingEntry(more, "capacity").transformerMva).toBeCloseTo(120.03, 1);
    expect(checkFormSanity(more, sizedForm(more).duty).map((w) => w.code)).not.toContain("fault_on_typed_current");
  });
  it("a range with no minus taps goes through the plugin too", () => {
    const a: SelectArgs = { iu: 200, basis: "rated", kv: 110, range: "+8/-0", furnace: true, zk: 5 };
    expect(kA(run(a))).toBeCloseTo(4, 6);
    expect(kA(run({ ...a, ust: 794 }))).toBeCloseTo(4, 6);
    expect(run({ ...a, range: "+0/-0" }).ok).toBe(false);
  });
  it("the assumptions say what the rated basis is weighed against", () => {
    const said = (a: SelectArgs) => JSON.stringify(runSelect(a).assumptions);
    expect(said({ ...F, os_imax: OV, basis: "rated" })).toMatch(/额定电流 ×k 和最大过载电流中取大/);
    expect(said({ ...T, mva: 55, os_imax: 365, basis: "rated" })).toMatch(/额定电流 ×k 和订货表最大电流中取大/);
    expect(said({ ...T, basis: "rated" })).toMatch(/选型电流按额定/);
  });
  it("the factor is not said to multiply an overload that was replaced", () => {
    expect(run({ ...F, os_imax: 215, k: 1.5 }).cautions.join()).not.toMatch(/算了两次/);
  });
  it("an item still to check has its badge, once; behind a missing overload it is named below", () => {
    const s = selectionFor(form("mva=40&kv=110&tp=8&tm=8&ss=1&fu=1&oi=583.2&ska=16"), "zh");
    expect(s.checkPrompts).toEqual(["短路电流 待核"]);
    expect(s.cautions.join()).not.toMatch(/短路电流 待核/);
    const without = selectionFor(form("mva=40&kv=110&tp=8&tm=8&ss=1&fu=1&ska=16"), "zh");
    expect(without.checkPrompts).toEqual(["需要过载倍数"]);
    expect(without.cautions.join()).toMatch(/短路电流 待核/);
  });
  it("says so when the line makes it a furnace against furnace: false", () => {
    const a: SelectArgs = { line: "电炉变 40MVA 110±8x1.25%/10kV YNd11", furnace: false };
    expect(run(a).cautions.join()).toMatch(/招标行写明是电炉变，已按电炉变/);
    expect((explainType("CV2III-350Y/72.5-10193W", "zh", a) as unknown as Out).cautions.join()).toMatch(/招标行写明是电炉变/);
    expect(run({ line: a.line }).cautions.join()).not.toMatch(/招标行写明/);
  });
  it("the multiple shown is never the threshold it is above", () => {
    expect(run({ ...F, os_imax: 589.1 }).cautions.join()).toMatch(/2\.53 倍/);
    expect(run({ ...F, os_imax: 1200 }).dataWarnings!.join()).toMatch(/5\.15 倍/);
    expect(run({ ...F, os_imax: 5832 }).dataWarnings!.join()).toMatch(/25 倍/);
  });
});

describe("furnace: from the second acceptance round", () => {
  const all = (h: string) => (["capacity", "lowest_tap", "rated"] as const).map((e) => { const r = sizedForm(pickRatingEntry(form(h), e)); return { kA: r.input.shortKa, model: r.model, I: r.input.throughCurrentA, duty: r.duty }; });
  it("turning MVA into amps changes no short circuit: 7 kA within 30 times 233.47 A stays the maker's", () => {
    for (const h of ["mva=40&kv=110&tp=8&tm=8&fu=1&oi=300&ou=800&ska=7&zk=6", "mva=40&kv=110&tp=8&tm=8&ou=800&ska=7&zk=6"])
      for (const r of all(h)) expect([r.kA, r.model]).toEqual([7, "CV2III-600Y/72.5-10193W"]);
  });
  it("nor does a load limit of the order come into it that way", () => {
    for (const r of all("mva=40&kv=110&tp=8&tm=8&ss=1&oi=215&zk=6")) expect(r.kA).toBeCloseTo(3.8879, 3);
  });
  it("a typed current of zero is asked for, whatever the overload", () => {
    const f = form("cm=current&a=0&fu=1&oi=300&ov=1&ska=7");
    expect(formSelectInput(f)).toEqual({ ok: false, msgKey: "needInput" });
    expect(selectionFor(f, "zh")).toMatchObject({ primary: null, emptyKey: "needInput", emptyRows: ["最负分接电流"] });
  });
  it("an autotransformer keeps its own worst tap on every entry", () => {
    const h = "mva=160&kd=auto&tap=neutral&hv=220&mv=110&tp=8&tm=8&ss=1&fu=1&oi=440&ov=1&k=1&ko=1&ska=15";
    const [cap, ...typed] = all(h);
    expect(cap!.duty.overloadA).toBeCloseTo(458.06, 1);
    for (const r of typed) { expect(r.model).toBe(cap!.model); expect(r.kA).toBe(cap!.kA); expect(r.duty.overloadA).toBeCloseTo(458.06, 1); }
    // Typed by hand: nothing gives its worst tap, and the two-winding formula does not hold.
    const g = pickRatingEntry(form(h), "rated");
    expect(sizedForm({ ...g, input: { ...g.input, throughCurrentA: 430 } }).duty.overloadA).toBe(430);
  });
  it("no voltage is needed where there are no minus taps", () => {
    for (const range of ["+8/-0", "+1/-0"]) expect(kA(run({ iu: 200, basis: "rated", um: 72.5, range, zk: 5 }))).toBeCloseTo(4, 6);
    expect(kA(run({ iu: 200, basis: "rated", um: 72.5, octc: true, range: "+4/-0", zk: 5 }))).toBeCloseTo(4, 6);
  });
  it("typed amps show the overload in the working, and no caution that it was not covered", () => {
    const s = sized("mva=40&kv=110&tp=8&tm=8&ss=1&fu=1&oi=583.2&zk=6&cm=current&a=209.9&cb=rated&k=1");
    expect(s.duty.cautionsZh.join()).not.toMatch(/低于最负分接时的电流/);
    const steps = formulaSteps(s.duty, s.input, null);
    expect(steps.map((x) => x.id)).toEqual(expect.arrayContaining(["duty_rated", "lowest", "short"]));
    expect(steps.find((x) => x.id === "duty_rated")?.rhs?.join()).toMatch(/209\.9.*583\.2/);
    expect(new Set(steps.map((x) => x.id)).size).toBe(steps.length);
  });
});

describe("from the third acceptance round: a typed current is never taken for a capacity's", () => {
  // 25 MVA at 66 kV, +/-8 x 1.25 %, is 242.99 A: an untouched capacity behind a typed 243 A.
  const MODEL = "CV2III-600Y/72.5-10193W";
  it("the hidden capacity decides nothing beside a typed 243 A", () => {
    for (const h of ["", "&mva=24", "&fu=1&oi=300&ov=1", "&fu=1&oi=300&ov=1&mva=24"]) {
      const s = sizedForm(form(`cm=current&kv=66&a=243&ska=7.29&zk=6${h}`));
      expect([s.input.shortKa, s.model], h).toEqual([7.29, MODEL]);
    }
  });
  it("the plugin's own answer and its panel agree on it", () => {
    const h = webHashFromArgv(["--iu", "243", "--kv", "66", "--ust", "476.31", "--pm", "8", "--sc-ka", "7.29", "--zk", "6"])!;
    expect(new URLSearchParams(h).has("af")).toBe(false);
    expect(new URLSearchParams(webHashFromArgv(["--iu", "145.8", "--kv", "110"])!).has("af")).toBe(false);
    const s = sizedForm(form(h));
    expect([s.input.shortKa, s.model]).toEqual([7.29, MODEL]);
  });
  it("a figure the capacity gave is marked, keeps its link, and loses the mark once another is typed", () => {
    const cap = form("kv=66&zk=6");
    const f = pickRatingEntry(cap, "lowest_tap");
    expect([f.input.throughCurrentA, f.ampsFromMva]).toEqual([243, true]);
    expect(form(encodeForm(f)).ampsFromMva).toBe(true);
    const typed = patchInput(patchInput(f, "throughCurrentA", 244), "throughCurrentA", 243);
    expect(typed.ampsFromMva).toBeUndefined();
    const back = pickRatingEntry(f, "capacity");
    expect([back.transformerMva, back.ampsFromMva]).toEqual([25, undefined]);
    // Typed over, the other basis keeps the figure as typed.
    expect(pickRatingEntry(typed, "rated").input.throughCurrentA).toBe(243);
  });
});
