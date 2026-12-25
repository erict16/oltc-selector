import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { webHashFromArgv } from "./cliToForm";
import { reviewDuty } from "./dutyReview";
import { selectOltc } from "./engine";
import { setCurrentBasis } from "./formEdits";
import { commitRange, editStepPct, formSelectInput, INITIAL_FORM, readLine } from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { readSelectorPanel } from "./mcp";
import { parseTenderLine, tenderLineSettings } from "./nameplate";
import { transformerTapsFromCode } from "./tapCode";
import { deriveDuty } from "./transformer";
import { resolveOctcListModel } from "./typeExists";

function cliJson(argv: string[]) {
  let out = "";
  let err = "";
  const code = runCli([...argv, "--json"], {
    stdout: (s) => { out += s; },
    stderr: (s) => { err += s; },
  });
  return { code, json: out ? JSON.parse(out) : null, err };
}

describe("Issue #154 regression tests", () => {
  it("1. readLine resets currentBasis back to lowest_tap", () => {
    const rated = setCurrentBasis(INITIAL_FORM, "rated");
    const next = readLine(rated, "61 MVA 110±8x1.25%/10.5 kV YNd11");
    expect(next.currentBasis).toBe("lowest_tap");
    const sized = formSelectInput(next);
    expect(sized.ok).toBe(true);
    if (!sized.ok) return;
    expect(sized.input.throughCurrentA).toBeGreaterThan(350);
    const out = selectOltc(sized.input);
    expect(out.results[0]?.model).toMatch(/^CV2III-600Y/);
  });

  it("2. OCTC tenderLineSettings uses OCTC earth table for neutral BIL", () => {
    const tl = parseTenderLine("40 MVA 110±2x2.5%/10.5 kV YNd11 DETC neutral BIL 350 kV");
    expect(tl).not.toBeNull();
    const res = tenderLineSettings(tl!, { octc: true });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    // OCTC 72.5 kV BIL is 325 < 350, so neutral BIL 350 kV must step up to 126 kV.
    expect(res.s.earthUm).toBe(126);
  });

  it("3. unilateral tap ranges (+N/-0 and +0/-N) keep exact minus steps and survive commitRange", () => {
    const plusOnly = commitRange({ ...INITIAL_FORM, pm: "" }, 16, 0, 1.25);
    expect(plusOnly.tapRange?.plus).toBe(16);
    expect(plusOnly.tapRange?.minus).toBe(0);
    const sizedPlus = formSelectInput(plusOnly);
    expect(sizedPlus.ok).toBe(true);
    if (sizedPlus.ok) {
      expect(sizedPlus.duty.maxA).toBeCloseTo(sizedPlus.duty.ratedA, 2);
    }

    const minusOnly = commitRange({ ...INITIAL_FORM, pm: "" }, 0, 16, 1.25);
    expect(minusOnly.tapRange).not.toBeNull();
    expect(minusOnly.tapRange?.plus).toBe(0);
    expect(minusOnly.tapRange?.minus).toBe(16);
  });

  it("4. clearing step % sets stepVoltageV to 0, while manual Ust dropdown pick is preserved", () => {
    const cleared = editStepPct(
      {
        ...INITIAL_FORM,
        currentMode: "current" as const,
        winding: "delta" as const,
        tapPoint: "line_end" as const,
        windingRatedKv: 110,
        input: { ...INITIAL_FORM.input, throughCurrentA: 600, umKv: 126, connection: "D" as const },
      },
      0,
      true,
    );
    const sizedZero = formSelectInput(cleared);
    expect(sizedZero.ok).toBe(true);
    if (!sizedZero.ok) return;
    expect(sizedZero.input.stepVoltageV).toBe(0);

    const manual = { ...cleared, input: { ...cleared.input, stepVoltageV: 6000 } };
    const sizedManual = formSelectInput(manual);
    expect(sizedManual.ok).toBe(true);
    if (!sizedManual.ok) return;
    expect(sizedManual.input.stepVoltageV).toBe(6000);
  });

  it("5. cliToForm syncs --line + --pos, auto iu + --tap neutral, and OCTC even/special --contact", () => {
    const checkSame = (argv: string[]) => {
      const cli = cliJson(argv);
      expect(cli.code, `${argv.join(" ")}: ${cli.err}`).toBe(0);
      const cliModel = cli.json.modelExport as string;
      const hash = webHashFromArgv(argv);
      const { form } = decodeForm(hash);
      const sized = formSelectInput(form);
      expect(sized.ok, argv.join(" ")).toBe(true);
      if (!sized.ok) return;
      const pageModel = selectOltc(sized.input).results[0]?.model;
      expect(pageModel, argv.join(" ")).toBe(cliModel);
    };
    checkSame(["--line", "40 MVA 110±8x1.25%/10.5 kV YNd11", "--pos", "27"]);
    checkSame(["--iu", "500", "--kind", "auto", "--hv", "220", "--mv", "110", "--tap", "neutral"]);
    checkSame(["--octc", "--iu", "600", "--um", "72.5", "--contact", "7x6"]);
    checkSame(["--octc", "--iu", "600", "--um", "72.5", "--contact", "6×5"]);
  });

  it("6. WSL 252 kV D cage keeps D, 145 kV accepts stated withstand, 170 kV Y upgrades cage before switching to D", () => {
    expect(resolveOctcListModel("WSLIV-1000Y/252-6x5D")).toBe("WSLIV-1000Y/252-6x5D");
    const r145 = selectOltc({
      dutyKind: "octc",
      throughCurrentA: 600,
      umKv: 145,
      stepVoltageV: 0,
      connection: "Y",
      phases: "III",
      mounting: "in_tank",
      medium: "oil",
      preferVacuum: false,
      regulation: "linear",
      positions: 5,
      acrossTapBilKv: 50,
    });
    expect(r145.ok, r145.errorsEn.join("; ")).toBe(true);

    const r170 = selectOltc({
      dutyKind: "octc",
      throughCurrentA: 600,
      umKv: 170,
      stepVoltageV: 0,
      connection: "Y",
      phases: "III",
      mounting: "in_tank",
      medium: "oil",
      preferVacuum: false,
      regulation: "linear",
      positions: 5,
      insulBBilKv: 400,
    });
    expect(r170.ok, r170.errorsEn.join("; ")).toBe(true);
    expect(r170.results[0]?.model).toMatch(/^WSLIV-600Y\/170-6x5[DE]$/);
  });

  it("7. auto + --earth-ac 95 allows CV2 40.5 kV", () => {
    const out = cliJson([
      "--kind", "auto", "--hv", "35", "--mv", "20", "--mva", "10",
      "--tap", "neutral", "--earth-ac", "95",
    ]);
    expect(out.code, out.err).toBe(0);
    expect(out.json.modelExport).toMatch(/^CV2III-350Y\/40\.5/);
  });

  it("8. reviewDuty accepts engine-selected HWDK without false outside status", () => {
    expect(transformerTapsFromCode("0909")).toBe(9);
    const inp = {
      throughCurrentA: 1200,
      umKv: 40.5,
      stepVoltageV: 1000,
      connection: "Y" as const,
      phases: "I" as const,
      mounting: "reactor" as const,
      medium: "oil" as const,
      preferVacuum: false,
      regulation: "reversing" as const,
      plusMinusSteps: 8,
    };
    const hwdkOut = selectOltc(inp);
    expect(hwdkOut.ok, hwdkOut.errorsEn.join("; ")).toBe(true);
    const hwdk = hwdkOut.results[0]!;
    const rev = reviewDuty(inp, hwdk.model, "zh");
    expect(rev).not.toBeNull();
    expect(rev!.status).not.toBe("outside");
  });

  it("readSelectorPanel localizes errors and merges duty cautions", () => {
    const emptyHash = encodeForm({ ...INITIAL_FORM, transformerMva: 0 }, "");
    const bad = readSelectorPanel({ web: emptyHash, lang: "zh" }, { includeUpdateCheck: false });
    expect(bad.ok).toBe(false);
    expect((bad.errors as string[])[0]).not.toBe("needMva");
  });

  it("autotransformer neutral in current mode (mva=0) does not emit NaN common object", () => {
    const d = deriveDuty({
      kind: "auto",
      tapPoint: "neutral",
      winding: "star",
      mva: 0,
      tapKv: 0,
      hvKv: 220,
      mvKv: 110,
      minusSteps: 8,
      plusSteps: 8,
      stepFraction: 0.0125,
      safetyK: 1,
      regulates: "hv",
    });
    expect(d.ok).toBe(true);
    if (!d.ok) return;
    expect(d.common).toBeUndefined();
  });

  it("800 kV neutral stays finite and combinedOnly", () => {
    const uhv = deriveDuty({
      kind: "two_winding",
      tapPoint: "neutral",
      winding: "star",
      mva: 50,
      tapKv: 800,
      hvKv: 0,
      mvKv: 0,
      minusSteps: 8,
      stepFraction: 0.0125,
      safetyK: 1,
    });
    expect(uhv.ok).toBe(true);
    if (!uhv.ok) return;
    expect(uhv.umKv).toBe(126);
    expect(Number.isFinite(uhv.actualUmKv)).toBe(true);
    expect(uhv.combinedOnly).toBe(true);
  });
});
