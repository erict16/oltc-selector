import { describe, expect, it } from "vitest";
import { webHashFromArgv } from "./cliToForm";
import { explainType, readSelectorPanel, runSelect, selectArgv, type SelectArgs } from "./mcp";

const base = { iu: 300, um: 72.5, ust: 1200, pm: 8, conn: "Y", reg: "W",
  phases: "III", structure: "combined", lang: "zh" } as const;
function panel(duty: SelectArgs) {
  return readSelectorPanel({ web: webHashFromArgv(selectArgv(duty)), lang: duty.lang }, { includeUpdateCheck: false });
}

describe("review of the stated duty across the plugin", () => {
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
