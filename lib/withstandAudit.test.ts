import { describe, expect, it } from "vitest";
import { webHashFromArgv } from "./cliToForm";
import { explainType, readSelectorPanel, runSelect, selectArgv } from "./mcp";

const dry = { mount: "dry", phases: "III", reg: "0", naming: "export" } as const;
const cases = [
  ["SHZVGIII-1300Y/72.5B-10193W", { iu: 1100, um: 72.5, ust: 1500, conn: "Y", reg: "W", pm: 8, structure: "combined" }, 150, 30],
  ["CVTIII-160Y/12-0909", { ...dry, iu: 160, um: 12, conn: "Y", pos: 9, ust: 400 }, 20, 5],
  ["3xCZI-500/40.5-17", { ...dry, iu: 500, um: 40.5, conn: "D", pos: 17, ust: 540 }, 20, 5],
] as const;

describe("rated a1 LI / AC", () => {
  for (const [type, input, li, ac] of cases) {
    it(type, () => {
      const at = { ...input, naming: "export", a1_li: li, a1_ac: ac } as const;
      expect(runSelect(at)).toMatchObject({ model: type, review: { checks: expect.arrayContaining([
        { key: "a1_LI", required: li, limit: li, pass: true },
        { key: "a1_AC", required: ac, limit: ac, pass: true },
      ]) } });
      for (const duty of [{ ...at, a1_li: li + 1 }, { ...at, a1_ac: ac + 1 }]) {
        const r = runSelect(duty);
        expect([r.model, ...(r.alts as string[])]).not.toContain(type);
        expect(explainType(type, "zh", duty)).toMatchObject({ review: { status: "outside" } });
      }
    });
  }
  it("does not transfer the smaller dry type's table to another rating", () => {
    const duty = { ...dry, iu: 501, um: 40.5, conn: "D", pos: 17, ust: 540, a1_ac: 6 } as const;
    expect(runSelect(duty)).toMatchObject({ model: "3xCZI-600/40.5-17", status: "conditional", cautions: expect.arrayContaining([expect.stringContaining("a1")]) });
  });
});

describe("tender input safeguards", () => {
  const line = "75MVA 230/√3±8x1.25%/115/√3/20kV single-phase, primary regulating winding at neutral side";
  it("requires confirmation even if the line reader inferred a neutral tap", () => {
    const duty = { line, kind: "auto", earth_li: 550 } as const;
    expect(runSelect(duty)).toMatchObject({ status: "unresolved", model: null, alts: [], assumptions: [] });
    expect(runSelect({ ...duty, tap: "junction" }).model).toBeTruthy();
    expect(runSelect({ ...duty, line: line.replace("neutral side", "neutral point") }).model).toBeTruthy();
  });

  it("separates ignored insulation distances from assumptions", () => {
    const duty = { iu: 300, um: 72.5, ust: 1200, pm: 8, conn: "Y", lang: "zh" } as const;
    for (const r of [
      runSelect({ ...duty, phases: "I", reg: "G", b_li: 999, c2_li: 999 }),
      runSelect({ ...duty, reg: "W", c1_li: 999 }),
    ]) {
      expect(r.cautions).toEqual(expect.arrayContaining([expect.stringContaining("不适用")]));
      expect(JSON.stringify(r.assumptions)).not.toContain("999");
    }
  });
});

describe("withstand explanations", () => {
  it("retains a class change on panel readback without claiming the lower rating is absent", () => {
    const a = { ...dry, iu: 501, um: 40.5, conn: "D", pos: 17, ust: 540, earth_li: 201, earth_ac: 86 } as const;
    const panel = readSelectorPanel({ web: webHashFromArgv(selectArgv(a)) });
    for (const r of [runSelect(a), panel]) {
      expect(r.cautions).toEqual(expect.arrayContaining([expect.stringMatching(/40\.5.*72\.5/)]));
      expect(JSON.stringify(r)).not.toMatch(/没有 40\.5 kV 等级|定分接选择器等级/);
    }
  });
  it("does not invent an assumed neutral level for an out-of-table requirement", () => {
    const r = runSelect({ mva: 25, kv: 110, tap: "neutral", earth_li: 1176, earth_ac: 510 });
    expect(r).toMatchObject({ model: null, umChoices: [] });
    expect(JSON.stringify(r.cautions)).not.toContain("未填中性点");
  });
});

describe("off-circuit duty review", () => {
  const duty = { octc: true, structure: "cage", series: "IV", pos: 5, iu: 600, um: 72.5,
    conn: "Y", phases: "III", across_li: 159, across_ac: 66, b_li: 170, b_ac: 70 } as const;
  it("checks the actual cage and never treats IV as the phase count", () => {
    const expected = { checks: expect.arrayContaining([
      { key: "a_LI", required: 159, limit: 258, pass: true },
      { key: "b_AC", required: 70, limit: 70, pass: true },
    ]), internal: true };
    expect(runSelect(duty)).toMatchObject({ review: expected });
    expect(readSelectorPanel({ web: webHashFromArgv(selectArgv(duty)) })).toMatchObject({ review: expected });
    expect(explainType("WSLIV-600Y/72.5-6x5A", "en", duty)).toMatchObject({
      review: { status: "outside", internal: false },
    });
  });

  it("checks drum positions, wiring and the OCTC earth table without OLTC switching checks", () => {
    const drum = { octc: true, iu: 799, um: 40.5, conn: "D", structure: "drum", series: "II", pos: 5, earth_li: 200 } as const;
    const type = "WSGII-800D/40.5-4x5A";
    expect(explainType("3xWDGV-800/40.5-6x5B")).toMatchObject({
      wiring: "V", tapCodeParts: { operatingPositions: 5 },
    });
    expect(explainType(type, "en", drum)).toMatchObject({ review: {
      checks: expect.arrayContaining([{ key: "LI", required: 200, limit: 200, pass: true }]),
      configurationFits: true,
    } });
    for (const bad of [{ pos: 6 }, { iu: 801 }, { earth_li: 201 }, { series: "IV" as const }]) {
      expect(explainType(type, "en", { ...drum, ...bad })).toMatchObject({ review: { status: "outside" } });
    }
  });
  it("distinguishes specified Um from line potential and stops the recommendation", () => {
    const line = { mva: 25, kv: 110, tap: "line", winding: "star", octc: true, pos: 5, earth_li: 325, earth_ac: 140 } as const;
    expect(runSelect(line)).toMatchObject({ ok: false, status: "outside", alts: [], why: null,
      review: { checks: expect.arrayContaining([{ key: "systemUm", required: 126, limit: 72.5, pass: false }]) } });
    expect(runSelect({ ...line, tap: "mid" }).ok).toBe(true);
  });
});
