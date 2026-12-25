import { describe, expect, it } from "vitest";
import { checkInputSanity } from "./inputSanity";
import { runSelect } from "./mcp";

describe("customer data sanity checks", () => {
  it("flags swapped LI and AC withstand values", () => {
    const w = checkInputSanity({ earthLi: 140, earthAc: 350 });
    expect(w.some((x) => x.code === "li_below_ac")).toBe(true);
  });

  it("flags a1 > a and a > earth", () => {
    const w = checkInputSanity({ acrossLi: 120, a1Li: 150, earthLi: 100 });
    expect(w.some((x) => x.code === "a1_above_a")).toBe(true);
    expect(w.some((x) => x.code === "a_above_earth")).toBe(true);
  });

  it("flags ~3x single-phase vs 3-phase bank current mismatch", () => {
    const w = checkInputSanity({ phases: "I", osImax: 600, calcMaxA: 200 });
    expect(w.some((x) => x.code === "phase_bank_mismatch")).toBe(true);
  });

  it("flags >25% one-sided tap range and unusual autotransformer HV/MV ratio", () => {
    const w1 = checkInputSanity({ pm: 8, stepPct: 10 });
    expect(w1.some((x) => x.code === "range_over_25pct")).toBe(true);
    const w2 = checkInputSanity({ kind: "auto", hv: 220, mv: 10.5 });
    expect(w2.some((x) => x.code === "auto_ratio_unusual")).toBe(true);
  });

  it("surfaces dataWarnings in MCP runSelect", () => {
    const res = runSelect({
      mva: 40,
      kv: 110,
      earth_li: 140,
      earth_ac: 350,
      lang: "zh",
    });
    expect(Array.isArray(res.dataWarnings)).toBe(true);
    expect((res.dataWarnings as string[]).length).toBeGreaterThan(0);
    expect((res.cautions as string[]).some((c) => c.includes("LI 与 AC 填反"))).toBe(true);
  });
});
