import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { BASIS_DEFAULT_K, commitSafetyK, patchInput, pickRatingEntry, setCurrentBasis } from "./formEdits";
import { editStepPct, INITIAL_FORM, pickKind, pickSingleUnit, formSelectInput, type FormState } from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { explainType, runSelect, selectArgv } from "./mcp";
import { deriveDuty, type TransformerSpec } from "./transformer";

// 2026-12-11 Eric: size on the lowest-tap current (default, k 1.0) or on the
// rated current × factor (k starts at 1.2). 63 MVA 110 kV ±8×1.25 % neutral:
// rated 330.7 A, lowest tap 367.4 A.
const spec: TransformerSpec = {
  kind: "two_winding",
  tapPoint: "neutral",
  winding: "star",
  mva: 63,
  tapKv: 110,
  hvKv: 110,
  mvKv: 0,
  minusSteps: 8,
  stepFraction: 0.0125,
  safetyK: 1,
};

function cli(argv: string[]): { code: number; out: string; err: string } {
  let out = "";
  let err = "";
  const code = runCli(argv, { stdout: (s) => void (out += s), stderr: (s) => void (err += s) });
  return { code, out, err };
}

describe("current basis", () => {
  it("lowest tap by default; rated × k on request", () => {
    const low = deriveDuty(spec);
    expect(low.currentBasis).toBe("lowest_tap");
    expect(low.dutyA).toBeCloseTo(367.4, 1);
    const rated = deriveDuty({ ...spec, currentBasis: "rated", safetyK: 1.2 });
    expect(rated.currentBasis).toBe("rated");
    expect(rated.dutyA).toBeCloseTo(330.7 * 1.2, 0);
    expect(rated.maxA).toBeCloseTo(367.4, 1);
  });

  it("the form's factor follows the basis unless the user set one", () => {
    const r = setCurrentBasis(INITIAL_FORM, "rated");
    expect(r.safetyK).toBe(BASIS_DEFAULT_K.rated);
    expect(setCurrentBasis(r, "lowest_tap").safetyK).toBe(1);
    const own = setCurrentBasis(commitSafetyK(INITIAL_FORM, 1.3), "rated");
    expect(own.safetyK).toBe(1.3);
  });

  it("the form sizes on the chosen current", () => {
    const f = { ...INITIAL_FORM, transformerMva: 63, windingRatedKv: 110 };
    const at = (x: typeof f) => {
      const s = formSelectInput(x);
      return s.ok ? s.input.throughCurrentA : NaN;
    };
    expect(at(f)).toBeCloseTo(367.4, 1);
    expect(at(setCurrentBasis(f, "rated"))).toBeCloseTo(396.8, 1);
  });

  it("the link keeps the basis", () => {
    const f = setCurrentBasis(INITIAL_FORM, "rated");
    const back = decodeForm(encodeForm(f)).form;
    expect(back.currentBasis).toBe("rated");
    expect(back.safetyK).toBe(1.2);
    expect(encodeForm(INITIAL_FORM)).not.toContain("cb=");
  });

  it("CLI --basis rated: 1.2 by default, the type follows the current", () => {
    const base = ["--mva", "63", "--kv", "110", "--tap", "neutral", "--pm", "8", "--step-pct", "1.25", "--naming", "export", "--no-update-check"];
    expect(cli(base).out.split("\n")[0]).toBe("CV2III-600Y/72.5-10193W");
    const r1 = cli([...base, "--basis", "rated", "--k", "1"]);
    expect(r1.out.split("\n")[0]).toBe("CV2III-350Y/72.5-10193W");
    const r = cli([...base, "--basis", "rated", "--json"]);
    const j = JSON.parse(r.out);
    expect(j.basis.currentBasis).toBe("rated");
    expect(j.basis.safetyK).toBe(1.2);
    expect(j.basis.dutyA).toBeCloseTo(396.8, 1);
    expect(cli([...base, "--basis", "rated"]).out).toContain("选型按额定 ×1.2 = 396.8 A");
    // #124: --iu takes --basis too (300 A rated × 1.2 = 360 A: not a 350 A type).
    const iu = cli(["--iu", "300", "--um", "72.5", "--basis", "rated", "--naming", "export", "--no-update-check"]);
    expect(iu.code).toBe(0);
    expect(iu.out.split("\n")[0]).not.toMatch(/-350Y/);
    expect(iu.out).toContain("需求 360 A");
  });

  it("MCP passes basis to the CLI", () => {
    expect(selectArgv({ mva: 63, kv: 110, basis: "rated" })).toEqual(
      expect.arrayContaining(["--basis", "rated"]),
    );
  });
});

describe("选型方式 as one choice", () => {
  const amps = (f: FormState) => f.input.throughCurrentA;
  it("carries the current its label names, and takes it again on the other basis", () => {
    const low = pickRatingEntry(INITIAL_FORM, "lowest_tap");
    const rated = pickRatingEntry(INITIAL_FORM, "rated");
    expect([low.currentMode, amps(low), low.safetyK]).toEqual(["current", 145.8, 1]);
    expect([rated.currentMode, amps(rated), rated.safetyK]).toEqual(["current", 131.2, 1.2]);
    expect(pickRatingEntry(low, "rated")).toEqual(rated);
    expect(pickRatingEntry(rated, "lowest_tap")).toEqual(low);
  });
  it("keeps a typed current as typed", () => {
    const typed = patchInput(pickRatingEntry(INITIAL_FORM, "lowest_tap"), "throughCurrentA", 437);
    expect(amps(pickRatingEntry(typed, "rated"))).toBe(437);
  });
  it.each([
    INITIAL_FORM, pickSingleUnit(INITIAL_FORM, true), pickKind(INITIAL_FORM, "auto"),
    { ...INITIAL_FORM, currentBasis: "rated" as const, safetyK: 1.2 },
  ])("converts a typed current back to MVA before k ($kind, $currentBasis, single=$singleUnit)", (form) => {
    const current = patchInput(pickRatingEntry(form, form.currentBasis), "throughCurrentA", 437);
    const capacity = pickRatingEntry(current, "capacity");
    const sized = formSelectInput(decodeForm(encodeForm(capacity)).form);
    expect(sized.ok && sized.input.throughCurrentA).toBeCloseTo(437 * form.safetyK, 5);
    expect(amps(pickRatingEntry(capacity, form.currentBasis))).toBe(437);
  });
  it("does not substitute the old MVA when current cannot be converted", () => {
    const current = pickRatingEntry(INITIAL_FORM, "lowest_tap");
    expect(pickRatingEntry({ ...current, osImaxA: 160 }, "capacity").transformerMva).toBe(0);
    expect(pickRatingEntry(patchInput(current, "throughCurrentA", 0), "capacity").transformerMva).toBe(0);
  });
  it("goes back to the capacity", () => {
    expect(pickRatingEntry(pickRatingEntry(INITIAL_FORM, "lowest_tap"), "capacity").transformerMva).toBe(25);
    expect(pickRatingEntry(pickRatingEntry(INITIAL_FORM, "lowest_tap"), "capacity").currentMode).toBe("capacity");
  });
});

describe("rated current short of the lowest tap", () => {
  const warned = (f: FormState) => {
    const s = formSelectInput(f);
    return s.ok && s.duty!.cautionsZh.some((x) => x.startsWith("按额定电流选，"));
  };
  const rated = setCurrentBasis(INITIAL_FORM, "rated");
  it("says so by capacity and by a typed current", () => {
    expect(warned(commitSafetyK(rated, 1))).toBe(true);
    expect(warned(commitSafetyK(pickRatingEntry(INITIAL_FORM, "rated"), 1))).toBe(true);
  });
  it("says so when the range is wider than 1.2 covers", () => {
    expect(warned(editStepPct(rated, 1.78))).toBe(false); // 8 × 1.78 % below: 1.166
    expect(warned(editStepPct(rated, 2.5))).toBe(true); // 8 × 2.5 % below: 1.25
  });
  it.each(["zh", "en"] as const)("retains duty cautions when reviewing an existing type (%s)", (lang) => {
    const duty = { mva: 63, kv: 110, tap: "neutral", pm: 8, step_pct: 1.25, basis: "rated", k: 1, earth_um: 72.5, lang } as const;
    const type = "CV2III-350Y/72.5-10193W";
    const warning = lang === "zh" ? "低于最负分接时的电流" : "below the lowest-tap current";
    const expected = expect.arrayContaining([expect.stringContaining(warning)]);
    expect(runSelect(duty).cautions).toEqual(expected);
    expect(explainType(type, lang, duty).cautions).toEqual(expected);
    expect(explainType(type, lang, { ...duty, k: 1.2 }).cautions).not.toEqual(expected);
  });
  it("stays quiet once the factor covers it, and on the lowest tap", () => {
    expect(warned(rated)).toBe(false);
    expect(warned(INITIAL_FORM)).toBe(false);
    expect(warned(pickRatingEntry(INITIAL_FORM, "lowest_tap"))).toBe(false);
  });
});
