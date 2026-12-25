import { describe, it, expect } from "vitest";
import { runSelect, explainType } from "./mcp";
import { reviewDuty } from "./dutyReview";
import { decodeForm } from "./formUrl";
import { formSelectInput } from "./formState";
const line =
  "83.3 MVA 275/√3±9×1.25%/165/√3/20 kV Ia0+I (1Phase) YNad11 or YNa0+d Primary windings at the neutral side";
const duty = { line, tap: "junction", earth_um: 170 } as const;
describe("OLTC engineering review", () => {
  it("does not commit to a tap point from ambiguous wording", () => {
    expect(runSelect({ line })).toMatchObject({
      model: null,
      status: "unresolved",
      scenarios: [
        { currentA: 591.2, stepV: 1984.6 },
        { currentA: 402.8, stepV: 4141.9 },
      ],
    });
  });
  it("still selects an ordinary autotransformer line with no tap point", () => {
    const r = runSelect({ line: "125MVA 225±8x1,25%/115/35kV YNa0d11", earth_um: 252 });
    expect(r.status).not.toBe("unresolved");
    expect(r.model).toBeTruthy();
  });
  it("does not combine ratings from conflicting arrangements", () => {
    expect(
      runSelect({ ...duty, tap: "neutral", os_imax: 591.4, ust: 1985 }),
    ).toMatchObject({
      model: null,
      status: "unresolved",
      resolved: null,
      stated: { currentA: 591.4, stepV: 1985 },
    });
  });
  it("preserves catalogue spelling and flags nonstandard wiring", () => {
    expect(explainType("CM2I-600Y/170C-12233W", "zh", duty)).toMatchObject({
      exists: false,
      review: {
        nearLimit: true,
        status: "verify_wiring",
        checks: expect.arrayContaining([
          { key: "taps", required: 19, limit: 21, pass: false },
        ]),
      },
    });
  });
  it("distinguishes existence from a failing Um", () => {
    expect(explainType("SHZVI-600/126C-10191W", "en", duty)).toMatchObject({
      exists: true,
      review: { status: "outside" },
    });
  });
});

describe("selector page holds a conflicting OS duty", () => {
  const hash =
    "pm=9&tp=9&tm=9&mva=249.9&mc=1&kd=auto&hv=275&mv=165&um=170&er=1&pl=0&ss=1&ph=I&cn=D&pms=9&mid=1";
  it("gives no type and names both pairs when the OS fits another tap point", () => {
    const { form } = decodeForm(hash + "&tap=neutral&oi=591.4&ou=1985");
    const r = formSelectInput(form);
    expect(r.ok).toBe(false);
    const msg = r.ok ? "" : (r as { duty?: { errorZh?: string } }).duty?.errorZh;
    expect(msg).toBe("订货表的 591.4 A / 1985 V 与计算值 402.8 A / 4141.9 V 对不上，请核对接线图和分接表。");
  });
  it("still selects when the OS matches the calculation", () => {
    const { form } = decodeForm(hash + "&tap=auto_junction&oi=591.4&ou=1985");
    expect(formSelectInput(form).ok).toBe(true);
  });
  it("localizes the review request opening in every language", () => {
    const { form } = decodeForm(hash + "&tap=auto_junction&oi=591.4&ou=1985");
    const sized = formSelectInput(form);
    expect(sized.ok).toBe(true);
    if (!sized.ok) return;
    for (const [lang, expected] of [
      ["vi", "Vui lòng cung cấp"],
      ["es", "Por favor, envíenos"],
      ["tr", "Kademe değiştirici seçimini"],
      ["id", "Mohon kirimkan"],
    ] as const) {
      const rev = reviewDuty(sized.input, "SHZVI-600/170C-10191W", lang, true, false);
      expect(rev?.request).toContain(expected);
      expect(rev?.request).not.toContain("Could you please send");
    }
  });
  it("derives Um from stated earth withstand on two-winding duties too", () => {
    const neutral = runSelect({
      mva: 120,
      kv: 220,
      tap: "neutral",
      earth_li: 550,
      earth_ac: 230,
      lang: "en",
    }) as { resolved?: { umKv?: number }; cautions?: string[] };
    expect(neutral.resolved?.umKv).toBe(126);
    expect((neutral.cautions ?? []).join(" ")).not.toContain("not specified");
    const mid = runSelect({
      mva: 25,
      kv: 132,
      tap: "mid",
      winding: "star",
      earth_li: 350,
      earth_ac: 140,
      lang: "en",
    }) as { resolved?: { umKv?: number }; cautions?: string[] };
    expect(mid.resolved?.umKv).toBe(72.5);
    expect((mid.cautions ?? []).join(" ")).not.toContain("not specified");
  });

  it("checks a1 withstand in explain_type and flags families above limit as outside", () => {
    const res = explainType("CM2III-500Y/72.5B-10193W", "zh", {
      mva: 25,
      kv: 110,
      tap: "neutral",
      a1_li: 160,
    });
    expect(res).toMatchObject({
      exists: true,
      review: {
        status: "outside",
        checks: expect.arrayContaining([
          { key: "a1_LI", required: 160, limit: 150, pass: false },
        ]),
      },
    });
  });

  it("stops as unresolved on ambiguous two-winding 'neutral side' wording", () => {
    const ambig = runSelect({
      line: "100MVA 220±8x1.25%/110kV primary at neutral side",
      lang: "zh",
    });
    expect(ambig).toMatchObject({
      model: null,
      status: "unresolved",
    });
    const plain = runSelect({
      line: "25MVA 110±8x1.25%/10.5kV YNd11 neutral",
      lang: "zh",
    });
    expect(plain.status).not.toBe("unresolved");
    expect(plain.model).toBeTruthy();
  });

  it("does not emit the 'multiply MVA by 3' caution when single-phase line already scaled MVA", () => {
    const res = runSelect({
      line: "250MVA 500/√3±8x1.25%/230/√3kV single-phase",
      kind: "auto",
      tap: "junction",
      lang: "zh",
    }) as { cautions?: string[]; model?: string | null };
    expect(res.model).toBeTruthy();
    expect((res.cautions ?? []).join(" ")).not.toContain("乘 3");
  });
});
