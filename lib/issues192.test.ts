import { describe, expect, it } from "vitest";
import { explainTool, selectTool } from "../dsh-plugin/src/tools";
import { selectOltc } from "./engine";
import { formSelectInput } from "./formState";
import { decodeForm } from "./formUrl";
import { localizeNote } from "./noteI18n";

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

describe("#171: drums the brochure draws", () => {
  const drum = { octc: true, structure: "drum" };
  const unlisted = /少见的鼓式规格/;
  // The duty as reported, the type, then the one change that must fail and why.
  it.each([
    [{ phases: "II", conn: "D", series: "V", contact: "8x7A", iu: 2000, um: 126 }, "WLGV-2000/126-8x7A", { iu: 2001 }, "WLG V 8x7A 在 126 kV 最大 2000 A，需要 2001 A"],
    [{ phases: "I", conn: "D", series: "VII", contact: "8x7A", iu: 1000, um: 126 }, "WDGVII-1000/126-8x7A", { iu: 1001 }, "WDG VII 8x7A 在 126 kV 最大 1000 A，需要 1001 A"],
    [{ phases: "II", conn: "D", series: "VI", contact: "3x2A", iu: 1000, um: 12 }, "WLGVI-1000/12-3x2A", { um: 72.5 }, "WLG VI 3x2A 最高 12 kV，需要 72.5 kV"],
    [{ phases: "III", conn: "Y", series: "II", contact: "5x7C", iu: 1600, um: 40.5, b_li: 120 }, "WSGII-1600Y/40.5-5x7C", { b_li: 121 }, "b 120 / 40 kV"],
    [{ phases: "I", conn: "D", series: "V", contact: "6x5B", iu: 2000, um: 252 }, "WDGV-2000/252-6x5B", { iu: 2001 }, "WDG V 6x5B 在 252 kV 最大 2000 A"],
    // Reported on star; seven positions are drawn for delta only.
    [{ phases: "II", conn: "D", series: "II", contact: "5x7A", iu: 1600, um: 126 }, "WLGII-1600/126-5x7A", { conn: "Y" }, "5x7A 只用于角接（D），星接（Y）为 4x5A"],
    [{ phases: "II", conn: "D", series: "II", contact: "5x7A", iu: 1600, um: 126 }, "WLGII-1600/126-5x7A", { iu: 1601 }, "最大 1600 A，需要 1601 A"],
    [{ phases: "I", conn: "D", series: "IV", contact: "5x5A", iu: 2000, um: 126, sc_ka: 20, sc_s: 3, sc_peak: 50 }, "WDGIV-2000/126-5x5A", { sc_peak: 50.1 }, "WDG 2000 A 为 3 秒 20 kA、峰值 50 kA"],
    [{ phases: "I", conn: "D", series: "VIII", contact: "3x2A", iu: 1000, um: 40.5 }, "WDGVIII-1000/40.5-3x2A", { contact: "4x2A" }, "最大 300 A，需要 1000 A。此工况样本为 3x2A"],
  ])("%o", async (d, model, change, why) => {
    const r = await select({ ...drum, ...d });
    expect(r.model).toBe(model);
    expect(r.cautions.join()).toMatch(unlisted);
    const back = await check(model, { ...drum, ...d });
    expect(back.exists).toBe(true);
    expect(back.review.status).not.toBe("outside");
    expect(back.cautions.join()).toMatch(unlisted);
    const no = await select({ ...drum, ...d, ...change });
    expect(no.model).toBeNull();
    expect(no.errors[0]).toContain(why);
    expect((await check(model, { ...drum, ...d, ...change })).review.status).toBe("outside");
  });

  it("a listed one comes without that caution", async () => {
    for (const [d, model] of [
      [{ phases: "I", conn: "D", series: "V", contact: "6x5B", iu: 1600, um: 252 }, "WDGV-1600/252-6x5B"],
      [{ phases: "I", conn: "Y", series: "V", contact: "6x5B", iu: 2000, um: 126 }, "WDGV-2000/126-6x5B"],
      [{ phases: "II", conn: "D", series: "II", iu: 1600, um: 40.5, pos: 5 }, "WLGII-1600/40.5-4x5A"],
    ] as const) {
      const r = await select({ ...drum, ...d });
      expect(r.model).toBe(model);
      expect(r.cautions.join()).not.toMatch(unlisted);
    }
  });

  it("a reversing drum on star writes Y and has five positions", async () => {
    const star = { ...drum, phases: "I", conn: "Y", series: "II", iu: 800, um: 40.5 };
    expect((await select({ ...star, pos: 5 })).model).toBe("WDGII-800Y/40.5-4x5A");
    expect((await select({ ...star, pos: 7 })).errors[0]).toBe("WDG II 4x5A 有 5 档，需要 7 档。5x7A 只用于角接（D）。");
    expect((await select({ ...drum, phases: "III", conn: "Y", series: "II", contact: "5x7A", iu: 600, um: 40.5 })).errors[0]).toBe("WSG II 的 5x7A 只用于角接（D），星接（Y）为 4x5A。");
  });

  it("WSG with leads C is a star one, 600 A at most above 40.5 kV", async () => {
    const c = { ...drum, phases: "III", conn: "Y", series: "II", contact: "4x5C", iu: 600, um: 126 };
    expect((await select(c)).model).toBe("WSGII-600Y/126-4x5C");
    expect((await select({ ...c, iu: 800 })).errors[0]).toContain("最大 600 A");
    expect((await select({ ...c, conn: "D" })).errors[0]).toContain("只用于星接（Y）");
  });

  it("VI, VII and VIII on three phases need an arrangement, not one type", async () => {
    for (const series of ["VI", "VII", "VIII"]) for (const conn of ["Y", "D"])
      expect((await select({ ...drum, phases: "III", conn, series, iu: 600, um: 12 })).errors[0]).toContain(`${series} 要用单相和两相鼓式`);
  });

  it("5x7 on delta is drawn but in no list: the factory confirms it, asked for or on auto", async () => {
    for (const structure of ["drum", undefined]) {
      const r = await select({ octc: true, ...(structure ? { structure } : {}), phases: "III", conn: "D", series: "II", contact: "5x7A", iu: 1000, um: 126 });
      if (!r.model) continue;
      expect(r.model).toBe("WSGII-1000D/126-5x7A");
      expect(r.cautions.join()).toMatch(/少见的鼓式规格/);
    }
    const usual = await select({ ...drum, phases: "III", conn: "D", series: "II", contact: "4x5A", iu: 800, um: 126 });
    expect(usual.cautions.join()).not.toMatch(/少见的鼓式规格/);
  });

  it("the listed WLG VIII 4x2A at 800 A is offered on either connection, no further", async () => {
    const viii = { ...drum, phases: "II", series: "VIII", contact: "4x2A", um: 40.5 };
    for (const conn of ["Y", "D"]) for (const iu of [301, 800]) {
      const r = await select({ ...viii, conn, iu });
      expect([conn, iu, r.model]).toEqual([conn, iu, "WLGVIII-800/40.5-4x2A"]);
      expect(r.cautions.join()).toMatch(/请按接线图核对/);
      expect(r.cautions.join()).not.toMatch(/少见的鼓式规格/);
    }
    const over = await select({ ...viii, conn: "D", iu: 801 });
    expect(over.model).toBeNull();
    expect(over.errors[0]).toMatch(/最大 800 A，需要 801 A。此工况样本为 3x2A/);
    expect((await select({ ...viii, conn: "D", iu: 800, um: 12 })).model).not.toBe("WLGVIII-800/12-4x2A");
  });

  it("two-position wirings say so on either connection", async () => {
    for (const conn of ["Y", "D"]) for (const phases of ["I", "II"])
      expect((await select({ ...drum, phases, conn, series: "VI", iu: 600, um: 12, pos: 5 })).errors[0]).toBe("VI Y-D 转换开关只有 2 个工作位置，要求 5 个。");
  });

  it("on auto a two-phase delta job is pointed to the drum", async () => {
    const r = await select({ octc: true, phases: "II", conn: "D", series: "IV", iu: 600, um: 40.5, pos: 5 });
    expect(r.model).toBeNull();
    expect(r.errors[0]).toBe("鼓式有适合此工况的型号，请把开关结构改为鼓式。");
  });

  it("the page opened from an answer shows the same type", async () => {
    for (const d of [
      { phases: "II", conn: "D", series: "V", contact: "8x7A", iu: 2000, um: 126 },
      { phases: "III", conn: "Y", series: "II", contact: "5x7C", iu: 1600, um: 40.5, b_li: 120 },
      { phases: "I", conn: "D", series: "VIII", contact: "3x2A", iu: 1000, um: 40.5 },
    ]) {
      const r = await select({ ...drum, ...d });
      const s = formSelectInput(decodeForm(r.web).form);
      expect(s.ok && selectOltc(s.input).results[0]?.model).toBe(r.model);
    }
  });

  it("no drum is offered where none was asked for", async () => {
    const r = await select({ octc: true, phases: "II", conn: "D", series: "V", iu: 2000, um: 126 });
    expect([r.model, ...(r.alts ?? [])].join()).not.toContain("WLG");
  });

  it("the listed neighbours are still found", async () => {
    expect((await select({ ...drum, phases: "III", conn: "D", series: "II", contact: "5x7A", iu: 1000, um: 40.5 })).model).toBe("WSGII-1000D/40.5-5x7A");
    expect((await select({ ...drum, phases: "I", conn: "Y", series: "IV", contact: "5x5A", iu: 800, um: 40.5 })).model).toMatch(/^WDGIV-800/);
  });

  it("the refusals and the caution are translated", () => {
    for (const s of [
      "WLG V 8x7A at Um 126 kV goes up to 2000 A; 2001 A is needed. Confirm a larger one with the factory.",
      "WDG VIII 4x2A at Um 40.5 kV goes up to 300 A; 1000 A is needed. The brochure gives 3x2A for this duty.",
      "WLG VI 3x2A goes up to Um 12 kV; 72.5 kV is needed. Confirm a larger one with the factory.",
      "WLG II contact 5x7A is for delta (D) only; star (Y) takes 4x5A.",
      "WDG IV 5x5A / 5x5B has 5 positions; 7 are needed. Wirings V and VII reach 7.",
      "WDG VIII is made with 3x2A / 4x2A, not 5x5A.",
      "The brochure has no WDG VII with lead arrangement B.",
      "Stated insulation is above this drum (WSG C, Um 40.5 kV): a 90 / 30 kV, b 120 / 40 kV (LI / AC).",
    ]) for (const lang of ["vi", "es", "tr", "id"] as const) expect(localizeNote(s, lang), s).not.toBe(s);
  });
});

describe("the four older reports, said precisely", () => {
  it("#190: a hair over the limit is not rounded up to the next ampere", async () => {
    const cage = { octc: true, structure: "cage", conn: "Y", um: 72.5, series: "II", pos: 5, phases: "III" };
    expect((await select({ ...cage, iu: 2400 })).model).toBe("WSLII-2400Y/72.5-6x5B");
    expect((await select({ ...cage, iu: 2400.01 })).errors[0]).toContain("最大 2400 A，需要 2400.01 A");
    expect((await select({ ...cage, iu: 2401 })).errors[0]).toContain("需要 2401 A");
  });

  it("#183: one- and two-phase drums go past the 1000 A of a WSG", async () => {
    const drum = { octc: true, structure: "drum", um: 40.5, conn: "Y", series: "II", pos: 5, iu: 1001 };
    expect((await select({ ...drum, phases: "I" })).model).toBe("WDGII-1250Y/40.5-4x5A");
    expect((await select({ ...drum, phases: "II" })).model).toBe("WLGII-1250Y/40.5-4x5A");
  });

  it("#184: B leads on delta", async () => {
    const r = await select({ octc: true, structure: "drum", iu: 800, um: 40.5, conn: "D", series: "IV", contact: "5x5B", phases: "III" });
    expect(r.model).toBeNull();
    expect(r.errors[0]).toBe("B 型引线只有单相 WDG。三相角接（D）怎么配台，请按接线图向厂家确认。");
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
