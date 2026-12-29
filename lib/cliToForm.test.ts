import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { formFromArgs, webHashFromArgv } from "./cliToForm";
import { parseCliArgs } from "./cli";
import { selectOltc } from "./engine";
import { formSelectInput } from "./formState";
import { decodeForm } from "./formUrl";

const cliModel = (argv: string[]) => {
  let out = "";
  runCli([...argv, "--json", "--naming", "export", "--no-update-check"], { stdout: (s) => (out += s), stderr: () => {} });
  return JSON.parse(out).model as string | null;
};
const pageModel = (hash: string) => {
  const { form } = decodeForm(hash);
  const s = formSelectInput(form);
  return s.ok ? (selectOltc(s.input).results[0]?.model ?? null) : null;
};

// The CLI page's examples and the cases agents send most.
const CASES: string[][] = [
  ["--mva", "25", "--kv", "110", "--tap", "neutral"],
  ["--mva", "50", "--kv", "220", "--tap", "neutral", "--reg", "W", "--pm", "8", "--step-pct", "1.5"],
  ["--mva", "50", "--kv", "220", "--tap", "neutral", "--reg", "W", "--pm", "8", "--step-pct", "1.5", "--earth-um", "252"],
  ["--mva", "50", "--kv", "220", "--tap", "neutral", "--reg", "W", "--pm", "8", "--step-pct", "1.5", "--k", "1.2"],
  ["--mva", "16", "--kv", "22", "--tap", "line", "--winding", "star"],
  ["--mva", "40", "--kv", "110", "--range", "+4/-12x1.25%"],
  ["--mva", "25", "--kv", "110", "--tap", "neutral", "--earth-um", "126"],
  ["--mva", "125", "--kind", "auto", "--tap", "junction", "--hv", "225", "--mv", "115", "--earth-um", "252"],
  ["--mva", "125", "--kind", "auto", "--tap", "neutral", "--hv", "225", "--mv", "115"],
  ["--mva", "63", "--kv", "110", "--tap", "neutral", "--reg", "G", "--pm", "8"],
  ["--iu", "350", "--um", "40.5", "--conn", "D"],
  ["--iu", "400", "--um", "24", "--conn", "D"],
  ["--iu", "300", "--um", "24", "--conn", "Y"],
  ["--iu", "600", "--um", "72.5", "--conn", "Y", "--structure", "combined"],
  ["--iu", "600", "--um", "126", "--conn", "Y", "--reg", "W", "--pm", "8", "--ust", "1500"],
  ["--line", "125MVA 225±8x1,25%/115/35kV YNa0d11", "--earth-um", "252"],
  ["--line", "180MVA 220±8x1.25%/115/37kV YNyn0d11"],
  ["--octc", "--iu", "800", "--um", "72.5", "--conn", "D", "--series", "II", "--contact", "6x5"],
  // Off-circuit by capacity: the ± range must survive toOctc (2026-12-12).
  ["--octc", "--mva", "50", "--kv", "110", "--tap", "neutral", "--pm", "2", "--step-pct", "2.5"],
  ["--octc", "--line", "SZ-50000/110 110±2x2.5%/10.5kV YNd11", "--tap", "neutral"],
  ["--octc", "--mva", "50", "--kv", "110", "--tap", "neutral"],
  // Found by the 2026-12-12 sweep: each sent the panel a different type.
  ["--line", "16MVA 35±3x2.5%/10.5kV Dyn11", "--tap", "line", "--winding", "delta"],
  ["--line", "8MVA 35±3x2.5%/6.3kV YNd11", "--tap", "neutral", "--mount", "reactor"],
  ["--line", "63MVA 110±8x1.25%/10.5kV YNd11", "--tap", "neutral", "--um", "126"],
  ["--mva", "25", "--kv", "66", "--tap", "neutral", "--reg", "linear", "--pm", "9", "--step-pct", "1.5"],
  ["--mva", "25", "--kv", "66", "--tap", "neutral", "--positions", "27", "--reg", "G"],
  // 2026-12-15: dry-type ±2 (blank ± 级数 bug), non-GB Um, earth-li/ac, linear > 17.
  ["--mva", "1.6", "--kv", "10", "--winding", "delta", "--tap", "line", "--pm", "2", "--step-pct", "2.5", "--mount", "dry"],
  ["--line", "1.6MVA 10±2x2.5%/0.4kV Dyn11", "--mount", "dry"],
  ["--octc", "--iu", "600", "--kv", "66", "--conn", "Y", "--earth-li", "350"],
  ["--mount", "reactor", "--iu", "400", "--um", "72.5", "--earth-li", "400"],
  ["--iu", "400", "--um", "36", "--conn", "D"],
  ["--iu", "600", "--um", "123", "--conn", "Y"],
  ["--mva", "50", "--kv", "110", "--tap", "neutral", "--reg", "G", "--pm", "7"],
  ["--mva", "25", "--kv", "66", "--tap", "neutral", "--reg", "0", "--pos", "41"],
];

describe("CLI argv → web form (#113)", () => {
  for (const argv of CASES) {
    it(`same type on the page: ${argv.join(" ")}`, () => {
      const hash = webHashFromArgv(argv);
      expect(hash).not.toBe("");
      expect(pageModel(hash)).toBe(cliModel(argv));
    });
  }
  it("keeps the capacity and the factor on the form", () => {
    const argv = ["--mva", "50", "--kv", "220", "--k", "1.2"];
    const f = formFromArgs(parseCliArgs(argv), argv);
    expect(f.transformerMva).toBe(50);
    expect(f.windingRatedKv).toBe(220);
    expect(f.safetyK).toBe(1.2);
  });
  it("off-circuit ±2 is five positions on the page (2026-12-12)", () => {
    const argv = ["--octc", "--mva", "50", "--kv", "110", "--tap", "neutral", "--pm", "2", "--step-pct", "2.5"];
    const f = formFromArgs(parseCliArgs(argv), argv);
    expect(f.input.positions).toBe(5);
    expect(f.tapPlus).toBe(2);
    expect(f.tapMinus).toBe(2);
  });
  it("Um 24 alone fills rated 20 kV and keeps 24 as the insulation to earth (3.3.0)", () => {
    const argv = ["--iu", "400", "--um", "24", "--conn", "D"];
    const f = formFromArgs(parseCliArgs(argv), argv);
    expect(f.windingRatedKv).toBe(20);
    expect(f.earthUm).toBe(24);
  });
  it("a bad argv gives no link", () => {
    expect(webHashFromArgv(["--iu", "abc"])).toBe("");
  });
  it("the page keeps a hand-picked grade, as the CLI's --grade (2026-12-18)", () => {
    const argv = ["--mva", "50", "--kv", "220", "--tap", "neutral", "--earth-um", "252"];
    const hash = webHashFromArgv(argv);
    expect(pageModel(`${hash}&sz=C`)).toBe("CM2III-500Y/252C-10193W");
    expect(pageModel(webHashFromArgv([...argv, "--grade", "C"]))).toBe("CM2III-500Y/252C-10193W");
  });
  it("every AI-filled case keeps non-empty visible form fields (2026-12-15)", () => {
    for (const argv of CASES) {
      const hash = webHashFromArgv(argv);
      const { form } = decodeForm(hash);
      // Every displayed dropdown or numeric input must hold a concrete value.
      expect(["capacity", "current"]).toContain(form.currentMode);
      expect(["lowest_tap", "rated"]).toContain(form.currentBasis);
      expect(["two_winding", "auto"]).toContain(form.kind);
      expect(["reversing", "coarse_fine", "linear"]).toContain(form.input.regulation);
      expect(["I", "II", "III"]).toContain(form.input.phases);
      if (form.currentMode === "capacity") expect(form.transformerMva).toBeGreaterThan(0);
      else expect(form.input.throughCurrentA).toBeGreaterThan(0);
      if (form.kind === "auto") {
        expect(form.hvKv).toBeGreaterThan(0);
        expect(form.mvKv).toBeGreaterThan(0);
      } else {
        expect(form.windingRatedKv).toBeGreaterThan(0);
      }
      // Except a step nobody stated beside a typed current: worked out from the
      // page's 1.25 % it changed the type (#172). The page asks for it instead.
      const unstated = form.currentMode === "current" && form.stepStated === false;
      if (!unstated) expect(form.stepPercentPct).toBeGreaterThan(0);
      if (form.input.dutyKind !== "octc" && form.input.regulation !== "linear") {
        // Either a concrete ±N (pm) or custom +a/−b (tapPlus/tapMinus) is filled.
        if (form.pm) expect(Number(form.pm)).toBeGreaterThan(0);
        else {
          expect(form.tapPlus).toBeGreaterThanOrEqual(0);
          expect(form.tapMinus).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});
