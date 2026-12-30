import { describe, expect, it } from "vitest";
import { runSelect, explainType, type SelectArgs } from "./mcp";
import { commercialTypeExists } from "./typeExists";
import { parseTypeString } from "./parseType";
import { wsgInternalWithstand, octcInternalWithstand } from "./catalog";
import { buildOsSelectInput, soldTypeInResults } from "./osReplay";
import data from "./listIndex.data.json";

const base = {
  lang: "zh",
  octc: true,
  iu: 800,
  um: 40.5,
  conn: "Y",
  structure: "drum",
  pos: 5,
  series: "II",
} as const;
const pick = (a: SelectArgs) => runSelect({ ...base, ...a });
describe("off-circuit catalogue and duty are separate checks", () => {
  it("#186 replays contacts and assemblies without interpreting wiring as phases", () => {
    const replay = (model: string) => buildOsSelectInput({ i_a: 500 }, parseTypeString(model)!);
    expect(replay("WSLII-600D/72.5-6x5A")).toMatchObject({ positions: 5, phases: "III", octcSeries: "II" });
    expect(replay("WLGVIII-800/40.5-4x2A")).toMatchObject({ positions: 2, phases: "II" });
    expect(soldTypeInResults("3xWLGVIII-800/40.5-4x2A", ["WLGVIII-800/40.5-4x2A"])).toBe(false);
    expect(soldTypeInResults("WSLII-600D/72.5-6x5A", ["WSLII-600D/72.5-6x5B"])).toBe(false);
  });
  it("#171 keeps the two indexes aligned and never loses a size", () => {
    expect(data.keys).toEqual(data.octc.map((row) => row.listKey));
    expect(new Set(data.keys).size).toBe(data.keyCount);
    for (const { listKey, ...row } of data.octc) expect(parseTypeString(listKey)).toMatchObject(row);
    expect(data.keys.filter((k) => /\d$/.test(k))).toHaveLength(6);
    expect(data.keys).toContain("WSLIV-350D/72.5-10x9D");
    for (const um of [12, 40.5]) {
      const prefix = "WSLII-2000Y/" + um + "-6x5";
      expect(data.keys).not.toContain(prefix + "A");
      expect(data.keys).toContain(prefix + "B");
      expect(explainType(prefix + "B", "zh").notes).toContain("此规格的外形尺寸须按厂家图纸确认。");
    }
    for (const code of ["10*9(D)", "10×9（D）", "10X9D", "10✕9D"]) {
      expect(parseTypeString("WSLIV-350D/72.5-" + code)).toMatchObject({
        selectorSize: "D",
        tapCode: "10x9",
      });
    }
    expect(parseTypeString("WSLII-600D/72.5-4×3(6×5)（B）")).toMatchObject({
      selectorSize: "B",
      tapCode: "6x5",
    });
  });
  it("#182 verifies the two phases of a WLG as one unit", () => {
    const duty = { ...base, series: "VIII", pos: 2, phases: "II" } as const;
    const model = "WLGVIII-800/40.5-4x2A";
    expect(pick({ ...duty, b_li: 200, b_ac: 85 }).model).toBe(model);
    expect(explainType(model, "zh", duty)).toMatchObject({ phases: "II", wiring: "VIII", units: 1 });
    for (const requirement of [{ b_li: 201 }, { b_ac: 86 }]) {
      expect(pick({ ...duty, ...requirement }).model).toBeFalsy();
      expect(explainType(model, "zh", { ...duty, ...requirement }).review).toMatchObject({
        status: "outside",
      });
    }
    expect(pick({ ...duty, phases: "III" }).model).toBeFalsy();
    expect(pick({ ...duty, phases: "I" }).model).toBe("WDGVIII-800/40.5-3x2A");
  });
  it("separates WDL, WSL and the unverified two-phase cage", () => {
    const a = { structure: "cage", um: 72.5, conn: "D", series: "IV" } as const;
    expect(pick({ ...a, phases: "I" }).model).toMatch(/^WDLIV-/);
    expect(pick({ ...a, phases: "II" }).model).toBeFalsy();
    expect(pick({ ...a, phases: "III" }).model).toMatch(/^WSLIV-/);
  });
  it("#183 applies the WSG A table to Y and D", () => {
    expect(wsgInternalWithstand(40.5, "Y", "C")?.b).toEqual({ pf: 40, li: 120 });
    for (const b_li of [120, 121, 200]) expect(pick({ b_li }).model).toBe("WSGII-800Y/40.5-4x5A");
    expect(pick({ b_li: 201 }).model).toBe("WSGII-800Y/72.5-4x5A");
    for (const um of [12, 40.5, 72.5, 126]) {
      expect(pick({ iu: 800.01, um, conn: "D" }).model).toBe("WSGII-1000D/" + um + "-4x5A");
      expect(pick({ iu: 1000.01, um, conn: "D" }).model).toBeFalsy();
    }
    expect(commercialTypeExists("WSGII-1250Y/40.5-4x5A")).toBe(false);
  });
  it("#187 does not create a standard type from a mismatched contact or a bogus parenthesis", () => {
    for (const [series, contact] of [
      ["VIII", "3x2"],
      ["IV", "3x2"],
      ["IV", "12x12"],
      ["II", "12x7"],
    ] as const) {
      expect(pick({ structure: "cage", series, contact, iu: 600, um: 72.5, pos: 2 }).model).toBeFalsy();
    }
    expect(commercialTypeExists("WSLIV-600D/72.5-99x99(6x5)A")).toBe(false);
    expect(explainType("WSLIV-600/72.5-6x5A", "zh")).toMatchObject({ complete: false });
    expect(pick({ structure: "auto", phases: "II", series: "VIII", pos: 2, contact: "4x2A" }).model).toBe(
      "WLGVIII-800/40.5-4x2A",
    );
  });
  it("#188 uses the B cage table by wiring and connection", () => {
    const duty = {
      structure: "cage",
      series: "VII",
      conn: "D",
      contact: "10x9B",
      pos: 9,
      um: 72.5,
      iu: 600,
    } as const;
    expect(pick({ ...duty, across_ac: 45, across_li: 200 }).model).toBe("WSLVII-600D/72.5-10x9B");
    expect(pick({ ...duty, across_ac: 46 }).ok).toBe(false);
    expect(pick({ ...duty, across_li: 201 }).ok).toBe(false);
    expect(pick({ ...duty, um: 170, pos: 5, contact: "6x5" }).model).toBeFalsy();
    for (const [um, limit] of [[72.5, 65], [126, 85]]) {
      const short = { ...duty, um, contact: "6x5B", pos: 5, iu: 1000 };
      expect(pick({ ...short, across_ac: limit }).model).toBeTruthy();
      const next = pick({ ...short, across_ac: limit + 1 });
      if (um === 72.5) expect(next.model).toBe("WSLVII-1000D/126-6x5B");
      else expect(next.ok).toBe(false);
    }
    // b of the 2021 book, the lower of the two: 140 / 325 at 72.5 kV, 230 / 550 at 126 kV.
    expect(pick({ ...duty, b_li: 325, b_ac: 140 }).model).toBe("WSLVII-600D/72.5-10x9B");
    expect(pick({ ...duty, b_li: 326 }).model).toBe("WSLVII-600D/126-10x9B");
    expect(pick({ ...duty, um: 126, b_li: 551 }).ok).toBe(false);
    const table = (roman: string, conn: "Y" | "D") =>
      octcInternalWithstand({ cage: true, size: "B", um: 72.5, currentA: 600, contact: "10x9", roman, conn })
        ?.a;
    expect(table("IV", "Y")).toEqual({ pf: 65, li: 158 });
    expect(table("IV", "D")).toEqual({ pf: 45, li: 200 });
    expect(table("II", "D")).toBeNull();
    expect(table("V", "D")).toEqual({ pf: 65, li: 158 });
    const pair = { structure: "cage", series: "VIII", pos: 2, iu: 600 } as const;
    expect(pick({ ...pair, um: 12, b_ac: 90 }).model).toBe("WSLVIII-600/12-5x2B");
    expect(pick({ ...pair, um: 72.5 }).model).toBe("WSLVIII-600/72.5-5x2B");
  });
  it("#190 reports the actual last usable current", () => {
    const a = { structure: "cage", series: "II", um: 72.5, pos: 5 } as const;
    expect(pick({ ...a, iu: 2400 }).model).toBe("WSLII-2400Y/72.5-6x5B");
    for (const iu of [2400.01, 2401]) expect(String(pick({ ...a, iu }).errors)).toContain("2400 A");
  });
  it("#189 keeps commercial SHZV currents distinct from confirmed ratings", () => {
    for (const current of [1200, 1500, 1600]) {
      const row = explainType("SHZVI-" + current + "/126D-12231W", "zh", {
        iu: 1100,
        ust: 2400,
        um: 126,
        conn: "Y",
        phases: "I",
        pm: 11,
        reg: "W",
      });
      expect(row.review).toMatchObject({ ratingUnverified: current !== 1600 });
    }
  });
  it("#184 honors lead arrangements, including review of an existing unit", () => {
    const duty = { ...base, conn: "D", series: "IV" } as const;
    for (const contact of ["5x5B", "5x5C", "5x5D", "5x5E"]) {
      expect(pick({ ...duty, contact }).model).toBeFalsy();
      expect(explainType("WSGIV-800D/40.5-5x5A", "zh", { ...duty, contact }).review).toMatchObject({
        status: "outside",
      });
    }
    expect(pick({ series: "V", contact: "6x5B" }).model).toBe("3xWDGV-800/40.5-6x5B");
  });
  it("12 kV with 6 to 11 positions keeps the listed cage, and larger currents take D one class up", () => {
    const duty = { structure: "auto", series: undefined, um: 12, iu: 200 } as const;
    for (const [pos, contact] of [[6, "7x6"], [7, "8x7"], [8, "9x8"], [9, "10x9"], [10, "11x10"], [11, "12x11"]] as const) {
      expect(pick({ ...duty, pos }).model).toBe("WSLIV-600Y/12-" + contact + "B");
      expect(pick({ ...duty, pos, iu: 1500 }).model).toBe("WSLIV-1600Y/72.5-" + contact + "D");
    }
    expect(pick({ ...duty, conn: "D", pos: 11 }).model).toBe("WSLIV-600D/12-12x11D");
    expect(pick({ ...duty, pos: 7, across_li: 158, across_ac: 65 }).model).toBe("WSLIV-600Y/12-8x7B");
    expect(pick({ ...duty, pos: 7, across_li: 159 }).model).not.toContain("/12-");
    expect(pick({ ...duty, pos: 7, phases: "I" }).model).toBe("WDLIV-600/12-8x7B");
  });
  it("a WSG above 800 A comes only when a drum is asked for", () => {
    const duty = { series: undefined, iu: 900 } as const;
    expect(pick({ ...duty, structure: "auto" }).model).toBe("WSLIV-1000Y/72.5-6x5B");
    expect(pick({ ...duty, structure: "auto", conn: "D" }).model).toBe("WSLIV-1000D/72.5-6x5B");
    expect(pick({ ...duty, structure: "drum", conn: "D", series: "IV" }).model).toBe("WSGIV-1000D/40.5-5x5A");
  });
  it("#187 a special contact needs its own row at the duty's current", () => {
    const duty = { structure: "cage", um: 72.5, pos: 2, conn: "D" } as const;
    expect(pick({ ...duty, series: "VIII", contact: "12x2", iu: 794 })).toMatchObject({ model: "WSLVIII-800/72.5-12x2D" });
    expect(String(pick({ ...duty, series: "VIII", contact: "12x2", iu: 794 }).cautions)).toContain("特殊接线");
    for (const [series, contact, iu] of [["VIII", "12x2", 600], ["VIII", "3x2", 1600], ["VI", "6x2", 600], ["IV", "5x4", 600], ["IV", "4x3", 600]] as const) {
      const r = pick({ ...duty, series, contact, iu });
      expect(r.model).toBeFalsy();
      expect(String(r.errors)).toContain("不是 " + series + " 接线的标准触头");
    }
    expect(String(explainType("WSLIV-600D/72.5-99x99(6x5)A", "zh").errors)).toContain("对不上");
    expect(String(pick({ contact: "5x5D", series: "IV" }).errors)).toContain("只有 A、B、C");
  });
  it("#171 special designs are read with a drawing note and never offered", () => {
    for (const type of ["WSLII-1000Y/12-6x5A", "WSLII-1200Y/72.5-6x5A"]) {
      const r = explainType(type, "zh");
      expect(r.exists).toBe(true);
      expect(String(r.notes)).toContain("图纸");
    }
    expect(explainType("WSLIV-600D/72.5-12x11C", "zh").exists).toBe(true);
    for (const contact of ["6x5", "6x5A"]) {
      const r = pick({ structure: "cage", series: "II", um: 12, iu: 1000, contact });
      expect(String([r.model, r.alts])).not.toMatch(/1[02]00Y\/12-6x5A/);
    }
  });
});
