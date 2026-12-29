import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { BASIS_DEFAULT_K, commitSafetyK, patchInput, pickRatingEntry, setCurrentBasis } from "./formEdits";
import { INITIAL_FORM, formSelectInput, type FormState } from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { selectArgv } from "./mcp";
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
  it("goes back to the capacity", () => {
    expect(pickRatingEntry(pickRatingEntry(INITIAL_FORM, "lowest_tap"), "capacity").currentMode).toBe("capacity");
  });
});
