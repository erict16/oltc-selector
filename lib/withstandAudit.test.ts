import { describe, expect, it } from "vitest";
import { explainType, runSelect } from "./mcp";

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
