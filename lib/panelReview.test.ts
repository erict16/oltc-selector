import { describe, expect, it } from "vitest";
import { webHashFromArgv } from "./cliToForm";
import { explainType, readSelectorPanel, runSelect, selectArgv, type SelectArgs } from "./mcp";

const base = { iu: 300, um: 72.5, ust: 1200, pm: 8, conn: "Y", reg: "W",
  phases: "III", structure: "combined", lang: "zh" } as const;
function panel(duty: SelectArgs) {
  return readSelectorPanel({ web: webHashFromArgv(selectArgv(duty)), lang: duty.lang }, { includeUpdateCheck: false });
}

describe("review of the stated duty across the plugin", () => {
  it("keeps all twelve LI and AC requirements at the correct distances", () => {
    const duty = { ...base, reg: "G", earth_li: 300, earth_ac: 130, across_li: 190, across_ac: 60,
      a1_li: 50, a1_ac: 10, b_li: 200, b_ac: 80, c1_li: 180, c1_ac: 55, c2_li: 220, c2_ac: 90 } as const;
    const auto = runSelect(duty);
    const values = { earth: [300, 130], a: [190, 60], a1: [50, 10], b: [200, 80], c1: [180, 55], c2: [220, 90] };
    for (const result of [auto, panel(duty), explainType(String(auto.modelExport), "zh", duty)]) {
      expect(result.review).toMatchObject({ insulation: Object.entries(values).flatMap(([id, [li, ac]]) => [
        { id, test: "LI", required: li }, { id, test: "AC", required: ac },
      ]) });
    }
  });
  it.each([
    [{ c1_li: 200, c2_ac: 150.2 }, ["c1 LI 200", "c2 AC 150.2"]],
    [{ phases: "I", reg: "G", b_li: 999, c2_li: 999 }, ["b LI 999", "c2 LI 999"]],
  ] as const)("reports excluded tests without sizing on them %j", (fields, labels) => {
    const duty = { ...base, ...fields };
    const auto = runSelect(duty);
    expect(auto.modelExport).toBeTruthy();
    expect(auto.modelExport).toBe(runSelect({ ...base, phases: duty.phases, reg: duty.reg }).modelExport);
    for (const result of [auto, panel(duty), explainType(String(auto.modelExport), "zh", duty)]) {
      expect(result.modelExport).toBe(auto.modelExport);
      for (const label of labels) {
        expect(result.cautions).toContainEqual(expect.stringContaining(label + " kV 不适用"));
        expect(result.review).toMatchObject({ pending: expect.arrayContaining([label + " kV"]) });
      }
    }
  });
  it("checks c2 against the new grade on a coarse/fine winding", () => {
    const duty = { ...base, reg: "G", c2_ac: 150.2 } as const;
    for (const r of [runSelect(duty), panel(duty)]) {
      expect(r.modelExport).toContain("/72.5C");
      expect(r.review).toMatchObject({ insulation: expect.arrayContaining([
        expect.objectContaining({ id: "c2", test: "AC", required: 150.2, state: "pass" }),
      ]) });
    }
  });
  it.each([
    [{ earth_li: 100, earth_ac: 120 }, /填反/],
    [{ earth_li: 550 }, /冲突/],
    [{ across_li: 45, across_ac: 50, lang: "en" }, /swapped/],
  ] as const)("keeps customer data warnings %j", (fields, warning) => {
    const duty = { ...base, ...fields };
    const auto = runSelect(duty);
    for (const result of [auto, panel(duty), explainType(String(auto.modelExport), duty.lang, duty)]) {
      expect(result.dataWarnings).toContainEqual(expect.stringMatching(warning));
      expect(result.cautions).toContainEqual(expect.stringMatching(warning));
    }
  });
  it("reports the reference's unknown a1 only on the relevant type", () => {
    const duty = { kind: "auto", tap: "junction", hv: 220, mv: 110, mva: 25, pm: 8, a1_li: 151 } as const;
    const auto = runSelect(duty);
    for (const result of [auto, panel(duty), explainType(String(auto.modelExport), "zh", duty)]) {
      expect(result.cautions).toContainEqual(expect.stringMatching(/a1 LI 151 kV.*待核/));
    }
    const old = explainType("3xVCMI-500/170C-10193W", "zh", duty);
    expect(old.review).toMatchObject({ status: "outside" });
    expect(JSON.stringify(old.cautions ?? [])).not.toMatch(/a1 LI 151 kV.*待核/);
  });
});

describe("off-circuit panel constraints", () => {
  const cage = { octc: true, structure: "cage", series: "IV", conn: "Y", iu: 580, um: 72.5, pos: 5 } as const;
  it("keeps the requested opening even if a smaller one passes", () => {
    for (const contact of ["6×5b", "6 x 5B", "6x5B"]) {
      const duty = { ...cage, contact, across_li: 150 };
      expect(panel(duty)).toMatchObject({ ok: true, modelExport: "WSLIV-600Y/72.5-6x5B" });
    }
  });
  it("keeps the reference outside when the requested cage fails", () => {
    const duty = { ...cage, contact: "6x5A", across_li: 158.1, across_ac: 65 };
    for (const r of [runSelect(duty), panel(duty)]) {
      expect(r).toMatchObject({ ok: false, status: "outside", alts: [],
        review: { cageMismatch: { requested: "A", actual: "B" } },
        cautions: expect.arrayContaining([expect.stringContaining("开孔")]) });
    }
  });
  it("does not turn an unlisted cage letter into permission to resize", () => {
    const duty = { ...cage, contact: "6x5C" };
    for (const result of [runSelect(duty), panel(duty)]) {
      expect(result.ok).toBe(false);
      expect(result.alts).toEqual([]);
    }
    expect(explainType("WSLIV-600Y/72.5-6x5A", "zh", duty).review).toMatchObject({ status: "outside" });
  });
  it("filters out larger alternatives only when a cage was specified", () => {
    const duty = { ...cage, iu: 799, across_li: 158 };
    expect((panel({ ...duty, contact: "6x5A" }).alts as string[]).every(m => m.endsWith("6x5A"))).toBe(true);
    expect(panel({ ...duty, contact: "6x5" }).alts).toContain("WSLIV-1000Y/72.5-6x5B");
  });
  it("does not bypass an explicit opening with an automatic drum substitution", () => {
    const duty = { ...cage, structure: "auto", contact: "6x5B", across_li: 150 } as const;
    expect(runSelect(duty)).toMatchObject({ ok: true, modelExport: "WSLIV-600Y/72.5-6x5B" });
    expect(panel(duty).modelExport).toBe(runSelect(duty).modelExport);
    expect(explainType("WSGIV-800Y/40.5-6x5A", "en", { ...duty, um: 40.5 }).review)
      .toMatchObject({ configurationFits: false });
  });
  it("never replaces a stated seven-position duty with the five contacts available", () => {
    const duty = { ...cage, contact: "6x5", pos: 7 };
    expect(runSelect(duty).ok).toBe(false);
    expect(panel(duty).ok).toBe(false);
  });
});

describe("panel input integrity", () => {
  it.each(["", "unknown=1", "mva=63&eli=invalid", "mva=63&eli=550&eli=250", "kd=auto&tap=line_end",
    "mva=63&oc=bad", "mva=63&" + "x".repeat(6000)])("rejects unreadable or ambiguous panel data %#", web => {
    for (const lang of ["en", "zh"] as const) {
      expect(readSelectorPanel({ web, lang })).toMatchObject({
        ok: false, model: null, errors: [expect.stringMatching(lang === "en" ? /panel/i : /面板/)],
      });
    }
  });
  it("keeps explicit defaults and old forms with extra query keys readable", () => {
    expect(readSelectorPanel({ web: "default" }).ok).toBe(true);
    expect(readSelectorPanel({ web: "#mva=63&unknown=1" }).model).toBe(readSelectorPanel({ web: "mva=63" }).model);
  });
});
