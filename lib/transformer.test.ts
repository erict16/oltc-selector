import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import { deriveDuty, tapAfterWinding, umChoices, type TransformerSpec } from "./transformer";
import type { SelectInput } from "./types";

const spec = (over: Partial<TransformerSpec>): TransformerSpec => ({
  kind: "two_winding",
  tapPoint: "neutral",
  winding: "star",
  mva: 25,
  tapKv: 110,
  hvKv: 0,
  mvKv: 0,
  minusSteps: 8,
  stepFraction: 0.0125,
  safetyK: 1,
  ...over,
});

const run = (s: TransformerSpec, extra: Partial<SelectInput> = {}) => {
  const d = deriveDuty(s);
  expect(d.ok).toBe(true);
  return {
    d,
    out: selectOltc({
      mounting: "in_tank",
      medium: "oil_vacuum",
      preferVacuum: true,
      phases: "III",
      connection: d.connection,
      transformerKind: s.kind,
      throughCurrentA: d.dutyA,
      umKv: d.umKv,
      stepVoltageV: d.stepV ?? 0,
      regulation: "reversing",
      plusMinusSteps: 8,
      midPositions: 3,
      selectorSize: "auto",
      preferStructure: "auto",
      mdu: "none",
      ...extra,
    }),
  };
};

describe("autotransformer tapped at the series/common junction", () => {
  // 125 MVA 225±8×1.25%/115/35 kV YNa0d11, the 27 Oct 2026 case.
  const tonight = spec({
    kind: "auto",
    tapPoint: "auto_junction",
    mva: 125,
    hvKv: 225,
    mvKv: 115,
  });

  // 2026-12-18: this order took 252, another 225 kV one 170; with no earth Um
  // the default is now 170 (MV class, at least 170) and 252 stays offered.
  it("takes HV current, HV step voltage and a 170 kV default insulation", () => {
    const d = deriveDuty(tonight);
    expect(d.connection).toBe("D");
    expect(d.ratedA).toBeCloseTo(320.75, 1);
    expect(d.maxA).toBeCloseTo(356.4, 1);
    expect(d.stepV).toBeCloseTo(1623.8, 0);
    expect(d.umKv).toBe(170);
    expect(d.actualUmKv).toBe(245);
    expect(d.umRule).toBe("auto_hv");
    expect(d.combinedOnly).toBe(true);
  });

  it("never sizes from the 115 kV junction voltage or emits a compound type", () => {
    const { out } = run(tonight);
    expect(out.ok).toBe(true);
    for (const r of out.results) {
      expect(r.model).not.toMatch(/^(3x)?(CV2|CV|SV)/);
      expect(r.umKv).toBeGreaterThanOrEqual(170);
      expect(r.currentA).toBeGreaterThanOrEqual(357);
    }
    expect(out.results[0]!.model).toMatch(/^3x(CM2|SHZV)I-\d+\/170C-10193W$/);
  });

  it("refuses a forced compound structure", () => {
    const { out } = run(tonight, { preferStructure: "compound" });
    expect(out.ok).toBe(false);
    expect(out.errorsZh[0]).toContain("自耦变只用组合式");
  });

  it("asks about the tie-in resistor for reversing only", () => {
    const zh = (o: unknown) => JSON.stringify(o).includes("电位电阻");
    expect(zh(run(tonight).out)).toBe(true);
    expect(zh(run(tonight, { regulation: "linear", plusMinusSteps: 0 }).out)).toBe(false);
  });

  // 2026-12-21 Eric: not every job above 110 kV needs one, and a reminder
  // says what to do: give the winding layout and capacitances.
  it("tells what the tie-in check needs, by regulation", () => {
    const delta132 = spec({ winding: "delta", tapPoint: "line_end", mva: 120, tapKv: 132 });
    const note = (r: { cautionsZh?: string[] }) => (r.cautionsZh ?? []).find((c) => c.includes("电位电阻")) ?? "";
    const w = run(delta132, { tapWindingKv: 132 }).out;
    expect(w.ok).toBe(true);
    expect(note(w.results[0])).toBe("询价时请提供变压器调压绕组布置和电容参数，以确认开关是否需要加装电位电阻。");
    const g = run(delta132, { tapWindingKv: 132, regulation: "coarse_fine" }).out;
    if (g.ok) expect(note(g.results[0])).toBe("询价时请提供变压器调压绕组布置和电容参数，以确认开关是否需要加装电位电阻。");
  });

  it("keeps only the cautions the user must act on", () => {
    const d = deriveDuty(tonight);
    expect(d.cautionsZh.join()).not.toContain("只能用组合式");
    // 2026-11-13: the stray reference type (a different family) is gone.
    expect(d.cautionsZh.join()).not.toContain("3×SHZVI-600/252D-10193W");
    expect(d.cautionsZh.join()).toContain("已自动按开关设备电压 170 kV 选");
  });

  it("even a 126 kV-class autotransformer gets no CV2", () => {
    const { out } = run(
      spec({ kind: "auto", tapPoint: "auto_junction", mva: 40, hvKv: 110, mvKv: 66 }),
    );
    expect(out.ok).toBe(true);
    expect(out.results.every((r) => !/^(3x)?(CV2|CV|SV)/.test(r.model))).toBe(true);
  });
});

describe("autotransformer tapped in the MV line lead", () => {
  // Reference MV-lead taps (121 kV and 158 kV) all sold Um 170.
  it("carries MV current and takes Um 170, assumed", () => {
    const d = deriveDuty(
      spec({ kind: "auto", tapPoint: "auto_mv_line", mva: 250, hvKv: 230, mvKv: 121 }),
    );
    expect(d.ratedA).toBeCloseTo((250e3 / (Math.sqrt(3) * 121)), 1);
    expect(d.umKv).toBe(170);
    expect(d.umAssumed).toBe(true);
    expect(d.cautionsZh.join()).toContain("开关设备电压 170 kV");
  });

  it("does not refuse a 330/158 kV MV-lead tap on the HV class", () => {
    const d = deriveDuty(
      spec({ kind: "auto", tapPoint: "auto_mv_line", mva: 250, hvKv: 330, mvKv: 158 }),
    );
    expect(d.ok).toBe(true);
    expect(d.umKv).toBe(170);
  });

  it("takes a maker-stated insulation class", () => {
    const d = deriveDuty(
      spec({
        kind: "auto",
        tapPoint: "auto_mv_line",
        mva: 250,
        hvKv: 230,
        mvKv: 121,
        earthUmKv: 170,
      }),
    );
    expect(d.umKv).toBe(170);
    expect(d.umRule).toBe("explicit");
  });
});

describe("two-winding", () => {
  it("star line end: line current, no √3 division (Vinacomin 16 MVA 22 kV)", () => {
    const { d, out } = run(
      spec({ tapPoint: "line_end", mva: 16, tapKv: 22, winding: "star" }),
    );
    expect(d.ratedA).toBeCloseTo(419.9, 1);
    expect(d.maxA).toBeCloseTo(466.5, 1);
    expect(d.connection).toBe("D");
    expect(d.actualUmKv).toBe(24);
    expect(out.results[0]!.model).toBe("CV2III-600D/40.5-10193W");
  });

  it("delta line end: phase current S/(3U), step on the full line voltage", () => {
    const d = deriveDuty(
      spec({ tapPoint: "line_end", mva: 63, tapKv: 33, winding: "delta" }),
    );
    expect(d.ratedA).toBeCloseTo(63e3 / (3 * 33), 1);
    expect(d.stepV).toBeCloseTo(33000 * 0.0125, 3);
  });

  it("delta has no neutral", () => {
    const d = deriveDuty(spec({ tapPoint: "neutral", winding: "delta" }));
    expect(d.ok).toBe(false);
  });

  it("220 kV neutral: 72.5 assumed and said so, not 252", () => {
    const d = deriveDuty(spec({ mva: 63, tapKv: 220 }));
    expect(d.connection).toBe("Y");
    expect(d.umKv).toBe(72.5);
    expect(d.umAssumed).toBe(true);
    expect(d.cautionsZh[0]).toContain("未填中性点绝缘");
  });

  it("neutral insulation from the OS wins", () => {
    const d = deriveDuty(spec({ mva: 63, tapKv: 220, earthUmKv: 252 }));
    expect(d.umKv).toBe(252);
    expect(d.umAssumed).toBe(false);
  });

  it("35 kV neutral sizes at 40.5 but flags it: most 2026 orders bought 72.5", () => {
    const d = deriveDuty(spec({ mva: 10, tapKv: 35 }));
    expect(d.umKv).toBe(40.5);
    expect(d.umAssumed).toBe(true);
    expect(d.cautionsZh.join()).toContain("72.5");
  });

  it("66 kV neutral keeps the full 72.5 class without a flag", () => {
    const d = deriveDuty(spec({ mva: 20, tapKv: 66 }));
    expect(d.umKv).toBe(72.5);
    expect(d.umAssumed).toBe(false);
  });

  it("220 kV star line end needs 252 and no compound", () => {
    const { d, out } = run(spec({ tapPoint: "line_end", mva: 63, tapKv: 220 }));
    expect(d.ratedA).toBeCloseTo(165.3, 1);
    expect(out.results[0]!.model).toMatch(/\/252D-/);
    expect(out.results[0]!.model).not.toMatch(/^CV2/);
  });
});

describe("guards", () => {
  it("a winding above the catalogue is refused, not left without Um", () => {
    const d = deriveDuty(spec({ tapPoint: "line_end", tapKv: 500 }));
    expect(d.ok).toBe(false);
    expect(d.errorZh).toContain("363");
  });

  it("autotransformer HV must be above MV", () => {
    expect(
      deriveDuty(spec({ kind: "auto", tapPoint: "auto_junction", hvKv: 115, mvKv: 225 })).ok,
    ).toBe(false);
  });

  it("tap point must fit the kind", () => {
    expect(deriveDuty(spec({ kind: "auto", tapPoint: "line_end", hvKv: 225, mvKv: 115 })).ok).toBe(false);
    expect(deriveDuty(spec({ tapPoint: "auto_junction" })).ok).toBe(false);
  });
});

/**
 * Neutral-end regulation (Dohnal §3.2 fig. 8a): taps at the neutral of the
 * common winding, variable flux, one three-phase star-point switch.
 * 125 MVA 225/115 kV: I_HV 320.8 A, I_MV 627.6 A, common 306.8 A.
 */
describe("autotransformer tapped at the neutral end", () => {
  const auto = (over: Partial<TransformerSpec> = {}) =>
    spec({ kind: "auto", tapPoint: "neutral", mva: 125, hvKv: 225, mvKv: 115, ...over });

  it("HV on the range: common-winding current and Ust at the top tap", () => {
    const d = deriveDuty(auto());
    expect(d.ok).toBe(true);
    expect(d.connection).toBe("Y");
    expect(d.ratedA).toBeCloseTo(306.8, 1);
    // I_MV − I_HV/1.1
    expect(d.maxA).toBeCloseTo(336.0, 1);
    expect(d.stepV).toBeCloseTo(2134, 0);
    expect(d.common?.regulates).toBe("hv");
    expect(d.common?.worstTap).toBeCloseTo(0.1, 6);
    // (r·1.1 − 1)/(r − 1), r = 225/115
    expect(d.common?.fluxFactor).toBeCloseTo(1.2045, 3);
    expect(d.cautionsEn.join(" ")).toContain("variable flux");
  });

  it("MV on the range: the bottom tap is the worst", () => {
    const d = deriveDuty(auto({ regulates: "mv" }));
    // I_MV/0.9 − I_HV
    expect(d.maxA).toBeCloseTo(376.5, 1);
    expect(d.stepV).toBeCloseTo(1896, 0);
    expect(d.common?.worstTap).toBeCloseTo(-0.1, 6);
    expect(d.common?.fluxFactor).toBeCloseTo(1.1045, 3);
  });

  it("an uneven range uses its own plus and minus steps", () => {
    const d = deriveDuty(auto({ plusSteps: 4, minusSteps: 12 }));
    // I_MV − I_HV/1.05
    expect(d.maxA).toBeCloseTo(322.1, 1);
    expect(d.common?.worstTap).toBeCloseTo(0.05, 6);
  });

  it("the neutral takes the neutral Um rule on the HV class", () => {
    expect(deriveDuty(auto()).umKv).toBe(72.5);
    expect(deriveDuty(auto()).umRule).toBe("neutral_assumed");
    expect(deriveDuty(auto({ mva: 500, hvKv: 400, mvKv: 220 })).umKv).toBe(126);
    expect(deriveDuty(auto({ earthUmKv: 126 })).umKv).toBe(126);
  });

  it("gets one three-phase star-point type where the junction takes 3 × single-phase", () => {
    const n = run(auto());
    expect(n.out.results[0]?.model).toBe("CM2III-500Y/72.5B-10193W");
    const j = run(auto({ tapPoint: "auto_junction" }));
    expect(j.out.results[0]?.model).toMatch(/^3xCM2I-/);
  });

  it("refuses a range that crosses the other voltage", () => {
    const hv = deriveDuty(auto({ hvKv: 132, mvKv: 110, minusSteps: 16 }));
    expect(hv.ok).toBe(false);
    expect(hv.errorEn).toContain("Range too wide");
    const mv = deriveDuty(auto({ hvKv: 132, mvKv: 110, plusSteps: 16, minusSteps: 16, regulates: "mv" }));
    expect(mv.ok).toBe(false);
  });
});

describe("explicit earth Um and the 363 kV ceiling", () => {
  const auto400 = { kind: "auto" as const, tapPoint: "auto_junction" as const, hvKv: 400, mvKv: 220, mva: 250 };

  it("an OS-stated Um is applied before the range check", () => {
    const d = deriveDuty(spec({ ...auto400, earthUmKv: 252 }));
    expect(d.ok).toBe(true);
    expect(d.umKv).toBe(252);
    expect(d.umRule).toBe("explicit");
  });

  it("without an override, the junction starts from the MV class (2026-12-18)", () => {
    const d = deriveDuty(spec(auto400));
    expect(d.ok).toBe(true);
    expect(d.umKv).toBeLessThanOrEqual(363);
  });

  it("an override above 363 is refused too", () => {
    expect(deriveDuty(spec({ ...auto400, earthUmKv: 420 })).ok).toBe(false);
  });
});

describe("tapAfterWinding", () => {
  it("moves a neutral to the line end on delta and back on star", () => {
    const d = tapAfterWinding("delta", "neutral", false);
    expect(d).toEqual({ tapPoint: "line_end", forced: true });
    expect(tapAfterWinding("star", d.tapPoint, d.forced)).toEqual({
      tapPoint: "neutral",
      forced: false,
    });
  });

  it("keeps a line end the user picked", () => {
    const d = tapAfterWinding("delta", "line_end", false);
    expect(d).toEqual({ tapPoint: "line_end", forced: false });
    expect(tapAfterWinding("star", d.tapPoint, d.forced).tapPoint).toBe("line_end");
  });

  it("round trip gives the star-neutral type again", () => {
    const star = deriveDuty(spec({}));
    const d = tapAfterWinding("delta", "neutral", false);
    const back = tapAfterWinding("star", d.tapPoint, d.forced);
    const again = deriveDuty(spec({ tapPoint: back.tapPoint }));
    expect(again.connection).toBe(star.connection);
    expect(again.umKv).toBe(star.umKv);
  });
});

describe("stated Um below the point's system class", () => {
  it("warns on a 110 kV line end stated at Um 72.5", () => {
    const d = deriveDuty(spec({ tapPoint: "line_end", winding: "delta", tapKv: 110, earthUmKv: 72.5 }));
    expect(d.umKv).toBe(72.5);
    expect(d.cautionsEn.join()).toContain("below the system class (Um 126 kV)");
  });
  it("stays quiet on a 110 kV neutral stated at Um 72.5", () => {
    const d = deriveDuty(spec({ tapPoint: "neutral", tapKv: 110, earthUmKv: 72.5 }));
    expect(d.cautionsEn.join()).not.toContain("below the system class");
  });
  it("warns on an autotransformer stated below its MV class", () => {
    const d = deriveDuty(
      spec({ kind: "auto", tapPoint: "auto_junction", mva: 125, hvKv: 225, mvKv: 115, earthUmKv: 72.5 }),
    );
    expect(d.cautionsEn.join()).toContain("below the system class (Um 126 kV)");
  });
});

describe("mid-winding umAssumed and 1/2-phase capacity cautions (3.5.8)", () => {
  it("marks mid-winding Um as assumed and offers lower Um choices until stated", () => {
    const s = spec({ tapPoint: "winding_mid", winding: "star", tapKv: 132 });
    const d = deriveDuty(s);
    expect(d.umKv).toBe(145);
    expect(d.umAssumed).toBe(true);
    expect(umChoices(d, s)).toEqual([72.5, 126, 145]);
    const stated = deriveDuty(spec({ tapPoint: "winding_mid", winding: "star", tapKv: 132, earthUmKv: 72.5 }));
    expect(stated.umAssumed).toBe(false);
    expect(umChoices(stated, s)).toEqual([]);
  });
  it("warns when single-phase or two-phase uses capacity mode", () => {
    const one = deriveDuty(spec({ phases: "I", mva: 100, tapKv: 220 }));
    expect(one.cautionsEn.join(" ")).toContain("whole three-phase bank");
    expect(one.cautionsZh.join(" ")).toContain("按三相组合计");
    const two = deriveDuty(spec({ phases: "II", mva: 40, tapKv: 110 }));
    expect(two.cautionsEn.join(" ")).toContain("Two-phase capacity mode");
    expect(two.cautionsZh.join(" ")).toContain("两相的电流是按三相公式算的");
    const noMva = deriveDuty(spec({ phases: "I", mva: 0, tapKv: 220 }));
    expect(noMva.cautionsEn.join(" ")).not.toContain("whole three-phase bank");
  });
});
