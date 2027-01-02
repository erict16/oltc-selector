import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { InsulationTable } from "@/components/selector/InsulationTable";
import { shortfalls } from "@/components/selector/insulationText";
import { selectionFor } from "@/components/selector/useSelection";
import { parseCliArgs, runCli } from "./cli";
import { formFromArgs } from "./cliToForm";
import { patchInput, pickTap, setField } from "./formEdits";
import { INITIAL_FORM, pickApplication, pickKind, pickOctc, type FormState } from "./formState";
import { LANG_OPTIONS, type Lang } from "./i18n";
import { localizeNote } from "./noteI18n";
import { reviewSelection } from "./reviewSelection";

const on = (f: FormState, v: Record<string, number>) => Object.entries(v).reduce((x, [k, n]) => patchInput(x, k as "bilKv", n), f);
const T = INITIAL_FORM;
const A = setField({ ...pickTap(pickKind(T, "auto"), "auto_junction"), hvKv: 220, mvKv: 110 }, "transformerMva", 25);
const furnace = (f: FormState) => setField(pickApplication(f, "furnace"), "overloadTimes", 1.2);
/** The table as it reads, a line for a row. */
function table(f: FormState, lang: Lang = "zh") {
  const s = selectionFor(f, lang);
  const html = renderToStaticMarkup(createElement(InsulationTable, { lang, rows: s.review!.insulation, model: s.primary!, input: s.sized!, systemUm: s.systemUm }));
  return { s, html, rows: [...html.matchAll(/<tr data-row[^>]*>(.*?)<\/tr>/g)].map((m) => m[1]!.replace(/<\/t[hd]>/g, "|").replace(/<[^>]+>/g, "").replace(/\|$/, "")) };
}
const cli = (line: string) => {
  let out = "";
  runCli([...line.split(" "), "--naming", "export", "--json", "--no-update-check"], { stdout: (s) => (out += s), stderr: () => {} });
  return JSON.parse(out) as { model: string; cautions: string[] };
};
const ASK = "未填调压绕组首末端耐压，已自动按 C 级选；请向变压器厂要雷电和工频两个数。";

describe("耐压 in one table (2027-01-02 Eric)", () => {
  it("shows earth and the tap winding with nothing typed, the switch's own figures alone", () => {
    const { rows, html } = table(T);
    expect(rows).toEqual(["对地|— / 350|— / 140|", "调压绕组首末端 a|— / 200|— / 50|"]);
    expect(html).not.toContain("<details");
  });
  it("adds another distance only once it is typed", () => {
    const { rows } = table(on(T, { insulBBilKv: 150, insulBPfKv: 40, bilKv: 350, pfKv: 140 }));
    expect(rows).toEqual(["对地|350 / 350|140 / 140|满足", "调压绕组首末端 a|— / 200|— / 50|", expect.stringMatching(/^相间 b\|150 \/ \d+\|40 \/ \d+\|满足$/)]);
  });
  it("one test typed names the other, and never passes", () => {
    expect(table(on(T, { bilKv: 325 })).rows[0]).toMatch(/\|工频未填$/);
  });
  it("the card and the table say one thing where the class is too low for its place", () => {
    const { rows, s } = table(on(furnace(A), { bilKv: 120, pfKv: 70 }));
    expect(s.primary!.model).toBe("3xCM2I-500/72.5C-10193W");
    expect([s.checkPrompts, s.failed, s.loose]).toEqual([["开关电压等级不够"], true, false]);
    expect(rows).toEqual(["对地|120 / 350|70 / 140|要 126 kV 级", "调压绕组首末端 a|— / 350|— / 82|"]);
    expect(s.cautions[0]).toBe("填写的对地耐压只够 40.5 kV 级：开关装在 110 kV 侧，要用 126 kV 级，请核对。");
  });
  it("the right earth withstand clears all of it", () => {
    const { rows, s } = table(on(furnace(A), { bilKv: 480, pfKv: 200 }));
    expect([s.primary!.model, s.checkPrompts, s.failed]).toEqual(["3xCM2I-500/126C-10193W", [], false]);
    expect(rows[0]).toBe("对地|480 / 550|200 / 230|满足");
    expect(s.cautions).toContain(ASK);
  });
  it("every type on the card has both rows, off circuit too where the brochure has figures", () => {
    for (const f of [T, A, pickOctc(T), pickOctc(A), patchInput(T, "preferVacuum", false)]) {
      const { rows, s } = table(f);
      expect(rows.length, s.primary!.model).toBe(2);
    }
  });
  it("each language has its words, a name for every shortfall", () => {
    const keys = ["A", "V", "kVA", "Um", "systemUm", "shortKa", "LI", "a_LI", "a1_AC", "b_LI", "c1_LI", "c2_AC", "taps"];
    for (const { id } of LANG_OPTIONS) {
      const words = shortfalls(id, keys.map((key) => ({ key, pass: false })));
      expect(words.length, id).toBe(11);
      expect(shortfalls(id, []).length).toBe(1);
      expect(table(on(A, { bilKv: 120, pfKv: 70 }), id).rows[0], id).toContain("126 kV");
    }
  });
});

describe("compound types on an autotransformer go by its voltage, not by the stated earth withstand", () => {
  const auto = "--mva 25 --kind auto --hv 220 --mv 110 --pm 8 --step-pct 1.25";
  it.each(["junction", "mv-line", "neutral"])("%s: a low earth withstand never brings CV2 back", (tap) => {
    for (const e of ["--earth-li 120 --earth-ac 70", "--earth-um 40.5", "--earth-li 325 --earth-ac 140", ""]) {
      expect(cli(`${auto} --tap ${tap} ${e}`.trim()).model, e).not.toMatch(/CV/);
    }
  });
  it("a 20 kV regulator and a 66/35 kV one keep theirs", () => {
    expect(cli("--mva 7.5 --kind auto --hv 20 --mv 10 --tap junction --pm 8 --step-pct 1.25").model).toMatch(/CV2III-350D\/40\.5/);
    expect(cli("--mva 25 --kind auto --hv 66 --mv 35 --tap junction --pm 8 --step-pct 1.25 --earth-li 120 --earth-ac 70").model).toMatch(/CV2III-350D\/40\.5/);
  });
  it("nor does it bring grade B on a 110 kV side; stated figures across the winding still decide", () => {
    expect(cli(`${auto} --tap junction --earth-um 72.5`).model).toMatch(/72\.5C/);
    expect(cli(`${auto} --tap junction --earth-um 72.5 --across-li 200 --across-ac 50`).model).toMatch(/72\.5B/);
  });
  it("two windings are not touched by either rule", () => {
    expect(cli("--mva 50 --kv 110 --tap line --pm 8 --step-pct 1.25 --earth-um 72.5").model).toMatch(/^CV2III-350D\/72\.5/);
    expect(cli("--mva 50 --kv 220 --tap line --pm 8 --step-pct 1.25 --earth-um 72.5").model).toMatch(/72\.5B/);
  });
});

describe("a typed current with one voltage, or none (--iu)", () => {
  const C = "--iu 150 --ust 900 --kind auto --pm 8";
  /** The plugin's type, and the one its link gives on the page. */
  const both = (line: string) => {
    const argv = line.split(" ");
    return [cli(line).model, selectionFor(formFromArgs(parseCliArgs(argv), argv), "en").primary!.model];
  };
  it("the regulated voltage alone keeps a compound type out, in picking and in checking", () => {
    for (const um of ["--um 40.5", "--earth-um 40.5", "--um 72.5", "--earth-um 72.5"]) for (const v of ["--tap junction --hv 220", "--tap junction --mv 110", "--tap mv-line --mv 110"]) {
      const [plugin, page] = both(`${C} ${v} ${um}`);
      expect(plugin, `${v} ${um}`).toMatch(/^3xCM2I-500\/72\.5C/);
      expect(page, `${v} ${um}`).toBe(plugin);
    }
    for (const v of ["--tap junction --hv 220", "--tap mv-line --mv 110"]) {
      const r = reviewSelection(`${C} ${v} --um 40.5`.split(" "), "CV2III-350D/40.5-10193W", true, "existing") as { review?: { status: string } };
      expect(r.review?.status, v).toBe("outside");
    }
  });
  it("the grade is the same in both, at the neutral and where the other voltage is a guess", () => {
    for (const v of ["neutral --hv 220", "neutral --hv 330", "neutral --mv 220", "junction --hv 110", "junction --hv 500", "mv-line --hv 500"]) for (const um of ["--earth-um 40.5", "--um 72.5", "--um 126", "--um 252"]) {
      const [plugin, page] = both(`${C} --tap ${v} ${um}`);
      expect(page, `${v} ${um}`).toBe(plugin);
    }
    expect(both(`${C} --tap neutral --hv 220 --um 72.5`)[0]).toMatch(/72\.5B/);
  });
  it("a low voltage, or the class alone, keeps it, and the link gives the same type", () => {
    for (const um of ["--um 40.5", "--earth-um 40.5"]) for (const v of ["--tap junction", "--tap junction --hv 35", "--tap junction --hv 66", "--tap junction --mv 35", "--tap junction --mv 66", "--tap mv-line --mv 35", "--tap mv-line --hv 220"]) {
      const [plugin, page] = both(`${C} ${v} ${um}`);
      expect(plugin, `${v} ${um}`).toMatch(/^CV2III-350D\/40\.5/);
      expect(page, `${v} ${um}`).toBe(plugin);
    }
  });
});

describe("two reminders, only where they matter", () => {
  const Z = "未填短路阻抗，短路电流没有核对。";
  it("the impedance: a furnace and a rectifier on two windings, never a power transformer", () => {
    for (const app of ["furnace", "rectifier"] as const) for (const f of [pickApplication(T, app), pickOctc(pickApplication(T, app))]) {
      expect(selectionFor(f, "zh").cautions, app).toContain(Z);
      expect(selectionFor(setField(f, "zkPct", 10), "zh").cautions).not.toContain(Z);
    }
    for (const f of [T, A, furnace(A), pickOctc(T)]) expect(selectionFor(f, "zh").cautions).not.toContain(Z);
    expect(cli("--mva 40 --kv 110 --furnace --k 1.5 --sc-ka 2").cautions).not.toContain(Z);
  });
  it("across the tap winding: an autotransformer on load with neither figure", () => {
    expect(selectionFor(A, "zh").cautions.filter((c) => /选择器|首末端/.test(c))).toEqual([ASK]);
    expect(selectionFor(patchInput(A, "selectorSize", "D"), "zh").cautions).toContain("未填调压绕组首末端耐压，没有核对；请向变压器厂要雷电和工频两个数。");
    for (const f of [T, pickOctc(A), on(A, { acrossTapBilKv: 275, acrossTapPfKv: 50 }), on(A, { acrossTapBilKv: 275 })]) {
      expect(selectionFor(f, "zh").cautions.join()).not.toContain("未填调压绕组首末端耐压");
    }
  });
  it("both, and the class too low, read in every language", () => {
    const en = [...selectionFor(furnace(T), "en").cautions, ...selectionFor(on(A, { bilKv: 120, pfKv: 70 }), "en").cautions, ...selectionFor(setField(A, "earthUm", 72.5), "en").cautions, ...selectionFor(patchInput(A, "selectorSize", "D"), "en").cautions]
      .filter((c) => /^(Impedance|Withstand across|The stated earth|The chosen)/.test(c));
    expect(new Set(en).size).toBeGreaterThanOrEqual(5);
    for (const lang of ["vi", "es", "tr", "id"] as const) for (const c of en) expect(localizeNote(c, lang), c).not.toBe(c);
  });
});
