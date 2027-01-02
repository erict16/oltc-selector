import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { selectionFor } from "../components/selector/useSelection";
import { commitSafetyK, patchInput, pickRatingEntry, setCurrentBasis, setField, setTapSide } from "./formEdits";
import { editStepPct, INITIAL_FORM, pickApplication, pickKind, pickOctc, pickRegulation, type FormState } from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { t, type Lang } from "./i18n";
import { readSelectorPanel } from "./mcp";

/** What is missing is named by its field, one badge each, never as "more data" (2027-01-01 Eric). */
const T: FormState = { ...INITIAL_FORM, transformerMva: 40 };
const LANGS = ["zh", "en", "vi", "es", "tr", "id"] as const;
const furnace = (f: FormState) => pickApplication(f, "furnace");
const noStep = (f: FormState) => editStepPct(f, 0, true);
const at = (f: FormState, lang: Lang = "zh") => selectionFor(f, lang);
const OVERLOAD = "需要最大过载电流", STEP = "需要级电压", PCT = "每级调压";

describe("beside a type", () => {
  it.each<[string, FormState, string[]]>([
    ["电炉变 without its overload", furnace(T), [OVERLOAD]],
    ["off circuit", furnace(pickOctc(T)), [OVERLOAD]],
    ["an autotransformer", furnace({ ...pickKind(T, "auto"), hvKv: 220, mvKv: 110, transformerMva: 120 }), [OVERLOAD]],
    ["a typed rated current", furnace(pickRatingEntry(T, "rated")), [OVERLOAD]],
    ["a typed current without 每级调压", noStep(pickRatingEntry(T, "lowest_tap")), [STEP]],
    ["both missing", noStep(furnace(pickRatingEntry(T, "rated"))), [OVERLOAD, STEP]],
  ])("%s", (_, f, want) => {
    const s = at(f);
    expect(s.primary).not.toBeNull();
    expect([s.checkPrompts, s.loose]).toEqual([want, false]);
    for (const w of want) expect(s.liveText).toContain(w);
    if (want.includes(STEP)) expect(s.cautions.join()).toMatch(/未给级电压，级电压和级容量没有校验/);
    if (want.includes(OVERLOAD)) expect(s.cautions.join()).toMatch(/未提供最大过载电流/);
  });
  it("each goes once its field is filled in", () => {
    const f = noStep(furnace(pickRatingEntry(T, "rated")));
    expect(at(setField(f, "maxOverloadA", 583.2)).checkPrompts).toEqual([STEP]);
    for (const g of [patchInput(f, "stepVoltageV", 800), editStepPct(f, 1.25, true)]) expect(at(g).checkPrompts).toEqual([OVERLOAD]);
    expect(at(T).checkPrompts).toEqual([]);
  });
  it("figures that cannot be true come before what is missing", () => {
    expect(at(setField(furnace(T), "zkPct", 0.105)).checkPrompts).toEqual(["订货数据要核对"]);
  });
});

describe("without a type", () => {
  const auto = pickKind(T, "auto");
  it.each<[string, FormState, string[]]>([
    ["no capacity", setField(T, "transformerMva", 0), ["变压器容量"]],
    ["no current", patchInput(pickRatingEntry(T, "lowest_tap"), "throughCurrentA", 0), ["最负分接电流"]],
    ["no rated current", patchInput(pickRatingEntry(T, "rated"), "throughCurrentA", 0), ["额定电流"]],
    ["no voltage", setField(T, "windingRatedKv", 0), [t("zh", "umWinding")]],
    ["an autotransformer without either voltage", { ...auto, hvKv: 0, mvKv: 0 }, [t("zh", "hvKv"), t("zh", "mvKv")]],
    ["no steps", { ...pickRegulation(T, "linear"), tapPlus: 0, tapMinus: 0, tapRange: null }, [t("zh", "tapSteps")]],
    ["每级调压 emptied", noStep(T), [PCT]],
    ["emptied in 线性调", noStep(pickRegulation(T, "linear")), [PCT]],
    ["emptied on the rated basis", noStep(setCurrentBasis(T, "rated")), [PCT]],
    ["emptied off circuit", noStep(pickOctc(T)), [PCT]],
    ["emptied off circuit beside a typed rated current", noStep(pickRatingEntry(pickOctc(T), "rated")), [PCT]],
    ["emptied on an autotransformer", noStep({ ...auto, hvKv: 220, mvKv: 110, transformerMva: 120 }), [PCT]],
    ["emptied on a furnace with its overload", noStep(setField(furnace(T), "maxOverloadA", 300)), [PCT]],
    ["a link without either", decodeForm("mva=40&sp=0&sv=0").form, [PCT]],
    ["no capacity and no 每级调压", noStep(setField(T, "transformerMva", 0)), ["变压器容量", PCT]],
    ["no capacity and no voltage", setField(setField(T, "transformerMva", 0), "windingRatedKv", 0), [t("zh", "umWinding"), "变压器容量"]],
  ])("%s", (_, f, want) => {
    const s = at(f);
    expect([s.primary, s.emptyKey, s.emptyRows]).toEqual([null, "needInput", want]);
    expect(s.liveText).toBe(["工况未填全", ...want].join("。"));
  });
  it("a refusal for another reason names no row", () => {
    for (const f of [commitSafetyK(T, 0.5), setField(T, "osImaxA", 5), setField(setCurrentBasis(T, "rated"), "transformerMva", 40000)]) expect(at({ ...f }).emptyRows).toEqual([]);
  });
});

it("reads in six languages, each missing value in words of its own", () => {
  for (const lang of LANGS) {
    const words = [...at(noStep(furnace(pickRatingEntry(T, "rated"))), lang).checkPrompts, t(lang, "checkData"), t(lang, "needInput")];
    expect(new Set(words).size, lang).toBe(4);
  }
  for (const lang of LANGS) for (const [need, field] of [["needOverload", "maxOverload"], ["needUst", "ust"]] as const) {
    const plain = (k: string) => t(lang, k).toLowerCase().replace(/\.$/, "");
    // The Spanish badge leaves out "máx.": with it the badge breaks into two lines on a 320 px phone.
    expect(plain(need), lang).toContain(plain(field).replace(lang === "es" ? "máx. " : "\0", ""));
  }
});

it("the catch-all wording is gone from the program", () => {
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
  for (const f of ["lib", "components"].flatMap(files).filter((x) => /\.tsx?$/.test(x) && !/\.test\./.test(x))) {
    expect(readFileSync(f, "utf8"), f).not.toMatch(/needMore|需要更多工况参数/);
  }
});

it("the panel read-back names what is empty too", () => {
  const read = (f: FormState) => (readSelectorPanel({ web: encodeForm(f) }, { includeUpdateCheck: false }) as unknown as { errors: string[] }).errors.join();
  expect(read(setField(T, "transformerMva", 0))).toBe("请填写变压器容量。");
  expect(read(patchInput(pickRatingEntry(T, "lowest_tap"), "throughCurrentA", 0))).toBe("请填写最负分接电流。");
  expect(read(patchInput(pickRatingEntry(T, "rated"), "throughCurrentA", 0))).toBe("请填写额定电流。");
  // Several empty rows: every one, as the page lists them, never the first alone.
  for (const f of [T, pickRatingEntry(T, "rated")].map((x) => setField(setField(patchInput(x, "throughCurrentA", 0), "transformerMva", 0), "windingRatedKv", 0))) {
    expect(read(f)).toBe(`请填写${at(f).emptyRows.join("、")}。`);
    expect(at(f).emptyRows).toHaveLength(2);
  }
  for (const f of [T, pickOctc(T)]) expect(read(noStep(f))).toBe("请填写每级调压。");
  expect(read(setTapSide(setTapSide(pickRegulation(T, "linear"), "plus", 0), "minus", 0))).toBe("请填写调压级数。");
});

it("off circuit no step voltage is asked for, shown or read back", () => {
  const read = (f: FormState) => readSelectorPanel({ web: encodeForm(f) }, { includeUpdateCheck: false }) as unknown as { ok: boolean; stepVoltageV: number | null };
  for (const f of [pickOctc(T), pickApplication(pickOctc(T), "rectifier")]) expect([read(f).ok, read(f).stepVoltageV]).toEqual([true, null]);
  expect(read(T).stepVoltageV).toBeCloseTo(793.857, 2);
  expect(readFileSync("components/selector/FormPanel.tsx", "utf8")).toContain("{!octc && sel.ustV == null &&");
});
