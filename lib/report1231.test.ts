import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import { patchInput } from "./formEdits";
import { formSelectInput, pickOctcSeries, type FormState } from "./formState";
import { decodeForm } from "./formUrl";
import { nearbyTypes } from "./nearby";
import { localizeNote } from "./noteI18n";
import { explainType, readSelectorPanel, runSelect, selectionPanelHash } from "./mcp";
import { linkFaultNote } from "./linkFault";
import { parseTenderLine } from "./nameplate";

const typeOf = (f: FormState) => {
  const r = formSelectInput(f);
  return r.ok ? selectOltc(r.input, true) : null;
};
const first = (f: FormState) => typeOf(f)?.results[0]?.model;
const CASE_44 = "#dk=octc&rg=linear&pm=&pms=&ps=5&mid=0&tp=2&tm=2&tr=2_2_5_0.0125&cm=current&a=380&kv=35&um=72.5&oc=6x5D&os=V";

describe("a stated contact outlives a change it still fits", () => {
  const f = decodeForm(CASE_44).form;
  it("asking for a cage keeps the Ø600 one", () => {
    expect(first(f)).toBe("WSLV-600Y/72.5-6x5D");
    const cage = patchInput(f, "preferStructure", "cage");
    expect(cage.input.octcContact).toBe("6x5D");
    expect(first(cage)).toBe("WSLV-600Y/72.5-6x5D");
    expect(first(patchInput(cage, "preferStructure", "auto"))).toBe("WSLV-600Y/72.5-6x5D");
  });
  it("a wiring made with the same contact keeps it, another takes its own and keeps the size", () => {
    expect(patchInput(f, "octcSeries", "IV").input.octcContact).toBe("6x5D");
    const two = patchInput(f, "octcSeries", "VIII").input;
    expect([two.octcContact, two.selectorSize]).toEqual([undefined, "D"]);
  });
  it("on a drum the letter means the leads, so it goes", () => {
    expect(patchInput(f, "preferStructure", "drum").input.octcContact).toBeUndefined();
  });
});

describe("oil outside the tank says so, whatever insulation was stated", () => {
  it.each([75, 145])("LI %i kV to earth", (li) => {
    const f = decodeForm(`#kv=20&mva=13&um=24&mt=external_compartment&md=oil&pv=0&eli=${li}`).form;
    expect(typeOf(f)!.errorsZh).toEqual(["箱外没有油灭弧的型号，箱外开关都是真空的。请改选真空。"]);
    expect(nearbyTypes(f, "zh").some((n) => n.label === "arcMode" && n.value === "arcVac")).toBe(true);
  });
});

it("a reactor switch says that the oil choice does not apply", () => {
  const at = (preferVacuum: boolean) => selectOltc({
    mounting: "reactor", medium: preferVacuum ? "oil_vacuum" : "oil", preferVacuum, dutyKind: "oltc", phases: "I", connection: "Y",
    throughCurrentA: 400, umKv: 72.5, stepVoltageV: 500, regulation: "reversing", plusMinusSteps: 8, selectorSize: "auto", preferStructure: "auto",
  }, true).results[0]!.cautionsZh.join();
  expect(at(false)).toContain("油灭弧不适用");
  expect(at(true)).not.toContain("油灭弧不适用");
});

describe("grade E is a type of SHZV only", () => {
  it.each([["SHZVIII-600Y/72.5E-10193W", true], ["3xSHZVI-1500/170E-10193W", true], ["CM2III-500Y/72.5E-10193W", false], ["SHZVGIII-1300Y/170E-10193W", false]])("%s", (type, exists) => {
    expect(explainType(type).exists).toBe(exists);
  });
});

it("every new line reads in the other languages", () => {
  const base = { mounting: "in_tank", medium: "oil_vacuum", preferVacuum: true, dutyKind: "oltc", phases: "III", connection: "Y", throughCurrentA: 490, umKv: 252, stepVoltageV: 1500, regulation: "reversing", plusMinusSteps: 8, selectorSize: "auto", preferStructure: "auto" } as const;
  const lines = [
    selectOltc({ ...base, furnace: true, ester: true }, true).results[0]!.cautionsEn,
    selectOltc({ ...base, umKv: 72.5, ester: true, selectorSize: "E" }, true).results[0]!.cautionsEn,
    selectOltc({ ...base, umKv: 300, ester: true }, true).results[0]!.cautionsEn,
    selectOltc({ ...base, umKv: 170, throughCurrentA: 1300, acrossTapBilKv: 600 }, true).results[0]!.cautionsEn,
    selectOltc({ ...base, umKv: 72.5, ester: true, preferVacuum: false, medium: "oil" }, true).errorsEn,
    selectOltc({ ...base, umKv: 72.5, selectorSize: "E", preferVacuum: false, medium: "oil" }, true).errorsEn,
  ].flat().filter((x) => /ester|Furnace|grade E|vacuum type/i.test(x));
  expect(new Set(lines).size).toBeGreaterThanOrEqual(8);
  for (const x of lines) for (const lang of ["vi", "es", "tr", "id"] as const) expect(localizeNote(x, lang), `${lang}: ${x}`).not.toBe(x);
});

describe("a code review of 3.6.5", () => {
  it.each([["oc=5x5A&os=IV&st=drum", "V", /WDGV-|WSGV-/], ["oc=6x5A&os=V&st=drum", "IV", /WDGIV-|WSGIV-/], ["oc=6x5D&os=V", "IV", /^WSLIV-600Y\/72\.5-6x5D$/]] as const)(
    "the page's wiring row leaves a type: %s to %s", (had, to, type) => {
      const f = decodeForm(CASE_44.replace("oc=6x5D&os=V", had)).form;
      expect(first(f)).toBeTruthy();
      expect(first(pickOctcSeries(f, to))).toMatch(type);
    });

  it("a type offered in place keeps the stated cage size", () => {
    const f = decodeForm(CASE_44.replace("ps=5", "ps=7").replace("tp=2&tm=2&tr=2_2_5", "tp=3&tm=3&tr=3_3_7").replace("6x5D", "6x5E") + "&st=cage").form;
    const near = nearbyTypes(f, "zh");
    expect(near.length).toBeGreaterThan(0);
    for (const n of near) expect(n.model.model).toMatch(/E$/);
  });

  const LINE = "50 MVA 110±8x1.25%/10.5 kV YNd11 ";
  it.each(["FR3", "酯类油", "酯类绝缘油", "天然酯", "éster natural", "dầu este", "Envirotemp", "natural ester, no-load loss 30 kW"])("%s is an ester", (w) => {
    expect(parseTenderLine(LINE + w)?.specialDuty).toEqual(["ester"]);
    expect(runSelect({ line: LINE + w, medium: "oil" }).modelExport).toBeNull();
  });
  it.each(["矿物油，非酯油", "非酯类油", "non-ester", "mineral oil, not natural ester", "ester değil", "sin éster", "聚酯类绝缘", "非电炉变", "不用于电炉变", "not a furnace transformer", "电炉变：否"])("%s is no special duty", (w) => {
    expect(parseTenderLine(LINE + w)?.specialDuty).toBeUndefined();
    expect(runSelect({ line: LINE + w, os_imax: 500 }).status).toBe("unresolved");
  });
  it.each(["电炉变", "电炉变：无载损耗 30 kW", "No. 3 furnace transformer", "有无励磁调压的电炉变"])("%s is a furnace", (w) => {
    expect(parseTenderLine(LINE + w)?.specialDuty).toEqual(["furnace"]);
  });

  // Every insulation and short-circuit figure stated, so nothing else holds the verdict back.
  const FULL = { iu: 300, um: 72.5, ust: 1000, pm: 8, earth_li: 300, earth_ac: 120, across_li: 170, across_ac: 45, b_li: 170, b_ac: 45, sc_ka: 5, sc_s: 3, sc_peak: 12 };
  const check = (type: string, duty: object) => explainType(type, "zh", { ...FULL, ...duty } as never) as unknown as { review: { status: string; configurationFits: boolean }; cautions: string[] };
  it("arcing in oil does not pass on an ester-filled transformer", () => {
    for (const medium of ["oil", undefined] as const) {
      const r = check("CVIII-350Y/72.5-10193W", { ester: true, ...(medium ? { medium } : {}) });
      expect([r.review.status, r.review.configurationFits]).toEqual(["outside", false]);
      expect(r.cautions.join()).toContain("酯类油变压器要用真空开关");
    }
    expect(check("CV2III-350Y/72.5-10193W", { ester: true }).review.status).toBe("screened");
    expect(check("CVIII-350Y/72.5-10193W", { medium: "oil" }).review.status).toBe("screened");
  });
  it.each([
    ["E", "SHZVIII-400Y/72.5DE-10193W", "outside"], ["E", "SHZVIII-400Y/72.5E-10193W", "screened"], ["E", "CV2III-350Y/72.5-10193W", "outside"],
    ["D", "CM2III-500Y/72.5B-10193W", "outside"], ["C", "CM2III-500Y/72.5D-10193W", "screened"],
  ])("grade %s asked, %s is %s", (grade, type, status) => {
    const r = check(type, { grade });
    expect(r.review.status).toBe(status);
    expect(r.cautions.some((c) => c.startsWith(`指定分接选择器 ${grade} 级`))).toBe(status === "outside");
  });
  it("an existing type gets the furnace and ester cautions of its own", () => {
    const said = check("CV2III-350Y/72.5-10193W", { furnace: true, ester: true }).cautions.join();
    for (const x of ["80%", "实际最大过载电流", "天然酯须全密封"]) expect(said).toContain(x);
    expect(check("SHZVIII-400Y/300DE-10193W", { um: 300, ester: true }).cautions.join()).toContain("最高 220 kV 级");
  });
  it("a refusal says that its limits are at 80 %, once, and only when they decide", () => {
    const why = (d: object) => (runSelect({ iu: 300, um: 72.5, ust: 5000, pm: 8, ...d }).errors as string[] | undefined ?? []).filter((e) => e.includes("80%")).length;
    expect([why({ furnace: true }), why({ ust: 9000 }), why({ furnace: true, iu: 5000, ust: 500 })]).toEqual([1, 0, 0]);
  });
  it("the panel sends back the cautions of the type it was opened with", () => {
    const duty = { kind: "auto", tap: "junction", mva: 100, hv: 220, mv: 110, pm: 8, step_pct: 2, furnace: true } as const;
    const picked = runSelect(duty);
    const back = readSelectorPanel({ web: selectionPanelHash(duty, picked) }, { includeUpdateCheck: false }).cautions as string[];
    for (const x of ["其他档若超过", "每天操作超过 500 次"]) expect(back.join()).toContain(x);
  });
  it("a furnace or ester mark that cannot be read is named", () => {
    for (const lang of ["zh", "en", "vi", "es", "tr", "id"] as const)
      expect(new Set(["fu=abc", "est=2", "fu=x&est=x"].map((h) => linkFaultNote(lang, decodeForm(`mva=50&mc=1&ss=1&${h}`).fault))).size).toBe(3);
    expect(linkFaultNote("zh", decodeForm("mva=50&mc=1&ss=1&fu=1").fault)).toBeNull();
  });
  it("the letter of an off-circuit type is never a selector grade", () => {
    expect(explainType("WSLIV-600Y/72.5-6x5E")).toMatchObject({ selectorGrade: null, cageSize: "E" });
    expect(explainType("SHZVIII-400Y/72.5E-10193W")).toMatchObject({ selectorGrade: "E" });
  });
  it("the refusals and the reactor line are translated", () => {
    const oil = { mounting: "on_tank", medium: "oil", preferVacuum: false, dutyKind: "oltc", phases: "III", connection: "Y", throughCurrentA: 300, umKv: 72.5, stepVoltageV: 1000, regulation: "reversing", plusMinusSteps: 8, selectorSize: "auto", preferStructure: "auto" } as const;
    const lines = [
      ...selectOltc(oil, true).errorsEn,
      ...selectOltc({ ...oil, mounting: "in_tank", medium: "oil_vacuum", preferVacuum: true, stepVoltageV: 5000, furnace: true }, true).errorsEn,
      ...selectOltc({ ...oil, mounting: "reactor", phases: "I", stepVoltageV: 500 }, true).results[0]!.cautionsEn.filter((c) => c.startsWith("Reactor-type")),
    ];
    expect(lines).toHaveLength(4);
    for (const x of lines) for (const lang of ["vi", "es", "tr", "id"] as const) expect(localizeNote(x, lang), `${lang}: ${x}`).not.toBe(x);
  });
  it("the points the factory checks are held to 80 % on a furnace too", () => {
    const said = (d: object) => (runSelect({ iu: 300, um: 72.5, ust: 2200, pm: 8, structure: "combined", ...d }).cautions as string[]).join();
    expect(said({})).not.toContain("级电压超过");
    expect(said({ furnace: true })).toContain("VCM 级电压超过 2000 V");
  });
  it("an answer in Chinese uses one set of type names, picked, read back or checked", () => {
    const duty = { iu: 300, um: 252, ust: 2600, pm: 8, furnace: true, structure: "combined" } as const;
    const picked = runSelect(duty);
    const back = readSelectorPanel({ web: selectionPanelHash(duty, picked) }, { includeUpdateCheck: false });
    for (const r of [picked, back, explainType("CM2III-500Y/252D-10193W", "zh", duty)]) {
      expect((r.cautions as string[]).join()).toContain("VCM 用于 252 kV");
      expect((r.cautions as string[]).join()).not.toMatch(/CM2|CV2|SHZVG/);
    }
    const en = readSelectorPanel({ web: selectionPanelHash(duty, picked), lang: "en" }, { includeUpdateCheck: false });
    expect((en.cautions as string[]).join()).not.toMatch(/VCM|VCV/);
  });
});
