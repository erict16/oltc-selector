import { describe, expect, it } from "vitest";
import { explainTool, selectTool } from "../dsh-plugin/src/tools";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const base = { lang: "zh", basis: "lowest", k: 1 };
const select = async (d: object): Promise<Any> => selectTool.execute({ ...base, ...d } as Any);
const check = async (type: string, d: object): Promise<Any> => {
  const { lang, ...duty } = { ...base, ...d } as Any;
  return explainTool.execute({ type, duty, lang } as Any);
};
const keys = (r: Any) => r.review.checks.map((c: Any) => c.key);

describe("#192: CMD 1200 A has no rating of its own", () => {
  const duty = { iu: 800, um: 126, ust: 3500, phases: "III", conn: "D", mount: "in-tank", medium: "oil", reg: "W", pm: 8 };

  it("keeps 1000 A first and says what the 1200 A alternative lacks", async () => {
    const r = await select(duty);
    expect(r.model).toBe("3xCMDI-1000/126C-10193W");
    expect(r.cautions).toEqual([]);
    expect(r.alts).toEqual(["3xCMDI-1200/126C-10193W"]);
    expect(r.altCautions).toEqual([{ model: r.alts[0], cautions: [expect.stringMatching(/CMD 1200 A 样本没有额定值.*厂家确认/)] }]);
  });

  it("looks 1200 A up without passing it on the 1000 A figures", async () => {
    const r = await check("3xCMDI-1200/126C-10193W", duty);
    expect(r.exists).toBe(true);
    expect(r.review).toMatchObject({ status: "conditional", ratingUnverified: true });
    expect(keys(r)).not.toContain("V");
    expect(keys(r)).not.toContain("kVA");
    // Over the rating below it, it still fails.
    expect((await check("3xCMDI-1200/126C-10193W", { ...duty, iu: 1100 })).review.status).toBe("outside");
  });

  it.each([[1600, 2750], [2400, 2300]])("%i A keeps its own figures", async (iu, ust) => {
    const r = await select({ ...duty, iu, ust, phases: "I" });
    expect(r.model).toBe(`CMDI-${iu}/126C-10193W`);
    expect(r.review.ratingUnverified).toBe(false);
    expect(keys(r)).toContain("kVA");
  });
});

describe("#193: three-phase HWDK carries its connection", () => {
  const duty = { iu: 1000, um: 40.5, ust: 2000, mount: "reactor", phases: "III", reg: "W", pm: 16, mid: 1 };

  it.each([["Y", "D"], ["D", "Y"]])("%s", async (conn, other) => {
    const r = await select({ ...duty, conn });
    expect(r.model).toBe(`HWDKIII-1500${conn}/40.5-33`);
    expect(r.review.status).toBe("conditional");
    for (const type of [r.model, ...r.alts]) expect((await check(type, { ...duty, conn })).review.status).toBe("conditional");
    expect((await check(`HWDKIII-1500${other}/40.5-33`, { ...duty, conn })).review.status).toBe("outside");
  });

  it("no connection given: the default is named", async () => {
    const r = await select(duty);
    expect(r.model).toBe("HWDKIII-1500Y/40.5-33");
    expect(r.assumptions).toContain("Y 星点（默认）");
  });

  it("a type without the letter is incomplete, a single-phase one is not", async () => {
    const r = await check("HWDKIII-1500/40.5-33", { ...duty, conn: "Y" });
    expect(r.candidates).toEqual(["HWDKIII-1500Y/40.5-33", "HWDKIII-1500D/40.5-33"]);
    expect(r.review.status).toBe("verify_wiring");
    const one = await select({ ...duty, phases: "I" });
    expect(one.model).toBe("HWDKI-1500/40.5-33");
    expect((await check(one.model, { ...duty, phases: "I" })).review.status).toBe("conditional");
  });
});

describe("#194: an alternative brings its own pending notes", () => {
  const dry = { um: 12, ust: 500, mount: "dry", phases: "III", conn: "Y", reg: "0", pos: 9 };

  it.each([[160, "CVTIII-160Y/12-0909", "CVTIII-200Y/12-0909"], [161, "3xCZI-500/40.5-9", "3xCZI-600/40.5-9"]])("%i A", async (iu, model, alt) => {
    const r = await select({ ...dry, iu });
    expect(r.model).toBe(model);
    expect(r.alts).toEqual([alt]);
    expect(r.altCautions).toEqual([{ model: alt, cautions: [expect.stringContaining("样本没有额定值")] }]);
    expect(r.review.ratingUnverified).toBe(false);
    expect(r.cautions.join()).not.toContain("样本没有额定值");
    expect(r.cautions.some((c: string) => c.includes("上调至 40.5 kV"))).toBe(iu === 161);
    expect((await check(alt, { ...dry, iu })).review.ratingUnverified).toBe(true);
  });

  it("stays when it is the first choice", async () => {
    const r = await select({ ...dry, iu: 180, ust: 400 });
    expect(r.model).toBe("CVTIII-200Y/12-0909");
    expect(r.cautions.join()).toContain("CVT 200 A 样本没有额定值");
  });
});

describe("#195: a cage refused for its current names the right family", () => {
  const cage = { octc: true, um: 126, structure: "cage", series: "IV", contact: "6x5" };

  it("single-phase is WDL: listed to 2400 A, the series to 6000 A", async () => {
    const one = { ...cage, phases: "I", conn: "D" };
    expect((await select({ ...one, iu: 2400 })).model).toBe("WDLIV-2400/126-6x5B");
    for (const iu of [2401, 6000]) {
      const r = await select({ ...one, iu });
      expect(r.model).toBeNull();
      expect(r.errors[0]).toMatch(/已收录的 WDL 规格（最大 2400 A）.*6000 A.*厂家确认/);
    }
    const over = await select({ ...one, iu: 6001 });
    expect(over.errors[0]).toBe("通过电流 6001 A 超出 WDL 系列最大电流 6000 A。");
  });

  it("three-phase stays WSL", async () => {
    const three = { ...cage, phases: "III", conn: "Y" };
    expect((await select({ ...three, iu: 2401 })).model).toBe("WSLIV-3000Y/126-6x5B");
    expect((await select({ ...three, iu: 3001 })).errors[0]).toMatch(/已收录的 WSL 规格（最大 3000 A）/);
    expect((await select({ ...three, iu: 4001 })).errors[0]).toMatch(/WSL 系列最大电流 4000 A/);
  });
});

describe("#196: positions asked for with one middle position", () => {
  const duty = { um: 126, phases: "III", conn: "Y", mount: "in-tank", medium: "oil", reg: "W" };
  const errors = async (d: object) => (await select({ ...duty, ...d })).errors.join("\n");

  it("±14 is 29 against CMD's 27, 31 with three", async () => {
    const d = { iu: 800, ust: 3500, pm: 14 };
    const one = await errors({ ...d, mid: 1 });
    expect(one).toContain("CMD：29 个工作位置超出其 27");
    expect(one).toContain("CMD: 29 positions are above its 27");
    for (const more of [{ mid: 3 }, {}]) expect(await errors({ ...d, ...more })).toContain("CMD：31 个工作位置超出其 27");
  });

  it("±18 is 37 against CM's 35, 39 with three", async () => {
    const d = { iu: 600, ust: 2000, pm: 18 };
    const one = await errors({ ...d, mid: 1 });
    expect(one).toContain("37 个工作位置");
    expect(one).toContain("37 positions are above every in-tank oil family (max 35, CM)");
    for (const more of [{ mid: 3 }, {}]) expect(await errors({ ...d, ...more })).toContain("39 个工作位置");
  });
});

describe("#197: too few positions is a plain no", () => {
  const oil = { um: 126, phases: "III", conn: "Y", mount: "in-tank", medium: "oil" };
  const dry = { iu: 300, um: 40.5, ust: 800, mount: "dry", phases: "III", conn: "Y", reg: "0" };

  it.each([
    ["3xCZI-500/40.5-17", { ...dry, pos: 18 }, 18, 17],
    ["CMDIII-1000Y/126C-14271W", { ...oil, iu: 800, ust: 3500, reg: "W", pm: 14, mid: 1 }, 29, 27],
    ["CMDIII-1000Y/126C-14140", { ...oil, iu: 800, ust: 3500, reg: "0", pos: 15 }, 15, 14],
    ["CMIII-600Y/126C-18351W", { ...oil, iu: 600, ust: 2000, reg: "W", pm: 18, mid: 1 }, 37, 35],
  ])("%s", async (type, duty, need, has) => {
    const zh = await check(type, duty);
    expect(zh.review.status).toBe("outside");
    expect(zh.cautions[0]).toBe(`需要 ${need} 档，该型号只有 ${has} 档，档数不够。`);
    expect((await check(type, { ...duty, lang: "en" })).cautions[0]).toBe(`${need} positions are needed; this type has ${has}.`);
  });

  it("at the limit it fits, and an odd diagram with enough positions stays a wiring question", async () => {
    expect((await check("3xCZI-500/40.5-17", { ...dry, pos: 17 })).review.status).toBe("conditional");
    const more = await check("CMIII-600Y/126C-14131W", { ...oil, iu: 600, ust: 2000, reg: "W", pm: 5 });
    expect(more.review.checks.find((c: Any) => c.key === "taps")).toMatchObject({ required: 11, limit: 13 });
    expect(more.review.status).toBe("verify_wiring");
  });
});

describe("#198: CMD 2400 A at the end of its curve", () => {
  const duty = { iu: 2400, um: 126, phases: "I", conn: "D", mount: "in-tank", medium: "oil", reg: "W", pm: 8 };

  it("the table's 5600 kVA is the limit, and above the curve the factory is asked", async () => {
    const at = async (ust: number) => select({ ...duty, ust });
    expect((await at(2300)).cautions).toEqual([]);
    const r = await at(2333);
    expect(r.model).toBe("CMDI-2400/126C-10193W");
    expect(r.cautions.join()).toContain("CMD 2400 A 级电压超过 2300 V");
    expect((await check(r.model, { ...duty, ust: 2333 })).cautions.join()).toContain("CMD 2400 A 级电压超过 2300 V");
    const over = await at(2334);
    expect(over.model).toBeNull();
    expect(over.errors[0]).toContain("最大 5600 kVA");
  });
});

describe("#171: a drum the list does not hold", () => {
  const drum = { octc: true, structure: "drum" };
  it.each([
    [{ phases: "II", conn: "D", series: "V", contact: "8x7A", iu: 2000, um: 126 }, "已收录的 WLG 只有 VIII 4x2A，没有 V 8x7A"],
    [{ phases: "I", conn: "D", series: "VII", contact: "8x7A", iu: 1000, um: 126 }, "没有 VII 8x7A"],
    [{ phases: "II", conn: "D", series: "VI", contact: "3x2A", iu: 1000, um: 12 }, "没有 VI 3x2A"],
    [{ phases: "III", conn: "Y", series: "II", contact: "5x7C", iu: 1600, um: 40.5, b_li: 120 }, "C 型引线的 WSG 还没有收录"],
    [{ phases: "I", conn: "D", series: "V", contact: "6x5B", iu: 2000, um: 252 }, "已收录的 WDG V 6x5B 最大 800 A、最高 72.5 kV"],
    [{ phases: "II", conn: "D", series: "II", contact: "5x7A", iu: 1600, um: 126 }, "没有 II 5x7A"],
    [{ phases: "I", conn: "D", series: "VIII", contact: "3x2A", iu: 1000, um: 40.5 }, "没有 VIII 3x2A"],
    // 5x7 is a reversing contact on delta only.
    [{ phases: "III", conn: "Y", series: "II", contact: "5x7A", iu: 600, um: 40.5 }, "WSG 的 II-Y 接线没有 5x7 触头，样本为 4x5"],
  ])("%o", async (d, why) => {
    const r = await select({ ...drum, ...d });
    expect(r.model).toBeNull();
    expect(r.errors[0]).toContain(why);
  });

  it("the listed neighbours are still found", async () => {
    expect((await select({ ...drum, phases: "III", conn: "D", series: "II", contact: "5x7A", iu: 1000, um: 40.5 })).model).toBe("WSGII-1000D/40.5-5x7A");
    expect((await select({ ...drum, phases: "I", conn: "Y", series: "IV", contact: "5x5A", iu: 800, um: 40.5 })).model).toMatch(/^WDGIV-800/);
  });
});

describe("the four older reports, said precisely", () => {
  it("#190: a hair over the limit is not rounded up to the next ampere", async () => {
    const cage = { octc: true, structure: "cage", conn: "Y", um: 72.5, series: "II", pos: 5, phases: "III" };
    expect((await select({ ...cage, iu: 2400 })).model).toBe("WSLII-2400Y/72.5-6x5B");
    expect((await select({ ...cage, iu: 2400.01 })).errors[0]).toContain("最大 2400 A，需要 2400.01 A");
    expect((await select({ ...cage, iu: 2401 })).errors[0]).toContain("需要 2401 A");
  });

  it("#183: one- and two-phase drums name what is listed", async () => {
    const drum = { octc: true, structure: "drum", um: 40.5, conn: "Y", series: "II", pos: 5, iu: 1001 };
    expect((await select({ ...drum, phases: "I" })).errors[0]).toMatch(/已收录的 WDG 只有 .*没有 II，/);
    expect((await select({ ...drum, phases: "II" })).errors[0]).toMatch(/已收录的 WLG 只有 VIII 4x2A，没有 II，/);
  });

  it("#184: B leads on delta", async () => {
    const r = await select({ octc: true, structure: "drum", iu: 800, um: 40.5, conn: "D", series: "IV", contact: "5x5B", phases: "III" });
    expect(r.model).toBeNull();
    expect(r.errors[0]).toBe("B 型引线只有单相 WDG，已收录的只用于星点（Y）。角接（D）请向厂家确认。");
  });

  it.each([1200, 1500])("#189: SHZV %i A names the rating it is held to", async (a) => {
    const zh = await explainTool.execute({ type: `SHZVI-${a}/126D-12231W`, lang: "zh" } as Any) as Any;
    expect(zh.exists).toBe(true);
    expect(zh.notes[0]).toMatch(new RegExp(`没有 ${a} A 的额定值.*以 1000 A 的上限为准`));
  });

  it("#187: a contradicting contact is not read as the one in brackets", async () => {
    const r = await explainTool.execute({ type: "WSLIV-600D/72.5-99x99(6x5)A", lang: "zh" } as Any) as Any;
    expect(r.exists).not.toBe(true);
    expect(JSON.stringify(r)).not.toContain("WSLIV-600D/72.5-6x5A");
  });
});
