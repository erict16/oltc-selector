import { describe, expect, it } from "vitest";
import {
  cliToSelectInput,
  formatCliText,
  parseCliArgs,
  runCli,
} from "./cli";
import { commercialTypeExists } from "./typeExists";

function capture(argv: string[]): { code: number; out: string; err: string } {
  let out = "";
  let err = "";
  const code = runCli([...argv, "--naming", "export"], {
    stdout: (s) => {
      out += s;
    },
    stderr: (s) => {
      err += s;
    },
  });
  return { code, out, err };
}

describe("oltc CLI", () => {
  it("350 A / 40.5 kV D reversing ±8 → legal CV2-350D primary, no prices", () => {
    const argv = ["--iu", "350", "--um", "40.5", "--conn", "D", "--reg", "W", "--pm", "8"];
    const a = capture(argv);
    const b = capture(argv);
    expect(a.code).toBe(0);
    expect(a.out).toBe(b.out);
    const primary = a.out.trim().split(/\r?\n/)[0]!;
    expect(primary).toBe("CV2III-350D/40.5-10193W");
    expect(commercialTypeExists(primary)).toBe(true);
    expect(a.out).not.toMatch(/RMB|CNY|USD|listRmb|coeff|报价|\$/i);
  });

  it("maps --octc and --structure onto SelectInput", () => {
    const octc = cliToSelectInput(
      parseCliArgs([
        "--octc",
        "--iu",
        "800",
        "--um",
        "72.5",
        "--conn",
        "D",
        "--series",
        "II",
        "--contact",
        "6x5",
      ]),
    );
    expect(octc.dutyKind).toBe("octc");
    expect(octc.octcSeries).toBe("II");
    expect(octc.octcContact).toBe("6x5");
    expect(octc.preferStructure).toBe("auto");

    const combined = cliToSelectInput(
      parseCliArgs([
        "--iu",
        "600",
        "--um",
        "72.5",
        "--conn",
        "Y",
        "--reg",
        "W",
        "--pm",
        "8",
        "--structure",
        "combined",
      ]),
    );
    expect(combined.dutyKind).toBe("oltc");
    expect(combined.preferStructure).toBe("combined");
    const text = formatCliText(combined);
    const primary = text.trim().split(/\r?\n/)[0]!;
    expect(primary.startsWith("CV2")).toBe(false);
    expect(commercialTypeExists(primary)).toBe(true);
  });

  it("MVA path derives Imax and Um", () => {
    const input = cliToSelectInput(
      parseCliArgs(["--mva", "25", "--kv", "110", "--tap", "neutral", "--reg", "W", "--pm", "8"]),
    );
    expect(input.throughCurrentA).toBeGreaterThan(130);
    expect(input.umKv).toBe(72.5);
  });

  it("--iu takes the safety factor as the page does (#124)", () => {
    const k2 = cliToSelectInput(
      parseCliArgs(["--iu", "350", "--k", "2", "--um", "40.5", "--conn", "D"]),
    );
    expect(k2.throughCurrentA).toBe(700);
    const rated = cliToSelectInput(parseCliArgs(["--iu", "300", "--um", "72.5", "--basis", "rated"]));
    expect(rated.throughCurrentA).toBeCloseTo(360);
    const iu = cliToSelectInput(
      parseCliArgs(["--iu", "350", "--um", "40.5", "--conn", "D"]),
    );
    expect(iu.throughCurrentA).toBe(350);
  });

  it("refuses ambiguous thousands separators and conflicting current sources", () => {
    // 1,200 used to parse as 1.2 A → CV2-350.
    expect(() => parseCliArgs(["--iu", "1,200"])).toThrow(/Ambiguous/);
    expect(parseCliArgs(["--iu", "1200"]).iu).toBe(1200);
    expect(parseCliArgs(["--ust", "1500,5"]).ust).toBe(1500.5);
    expect(() => parseCliArgs(["--iu", "0x400"])).toThrow(/Invalid number/);
    expect(() =>
      cliToSelectInput(
        parseCliArgs(["--iu", "1200", "--mva", "25", "--kv", "110"]),
      ),
    ).toThrow(/not both/);
    expect(() =>
      cliToSelectInput(parseCliArgs(["--mva", "25", "--kv", "110", "--k", "0.5"])),
    ).toThrow(/≥ 1/);
    expect(() => parseCliArgs(["--structure", "toString"])).toThrow(/--structure/);
  });

  it("echoes the wiring the emitted OCTC type actually carries", () => {
    const a = capture(["--octc", "--iu", "800", "--um", "40.5", "--conn", "D", "--pm", "2"]);
    expect(a.out.split(/\r?\n/)[0]).toBe("WSGII-800D/40.5-4x5A");
    expect(a.out).toContain("接线=自动（II）");
  });

  it("says when Ust was not given, and prints the engine cautions", () => {
    const a = capture(["--iu", "400", "--um", "72.5"]);
    expect(a.code).toBe(0);
    // Said once, by the note; the 假定 line does not repeat it (2026-11-14).
    expect(a.out).toContain("注意：未给级电压");
    expect(a.out.match(/级电压/g)?.length).toBe(2);
    const j = JSON.parse(capture(["--json", "--iu", "400", "--um", "72.5"]).out);
    expect(j.cautions.join(" ")).toContain("未给级电压");
  });

  it("echoes silent defaults so a wrong assumption cannot hide", () => {
    // minimal input: everything high/medium-risk is defaulted
    const a = capture(["--iu", "350", "--um", "40.5"]);
    expect(a.code).toBe(0);
    // 2026-11-14: the text names what could change the type; the full list,
    // with every default marked, is in --json.
    expect(a.out).toContain("假定：Y 星点 · W 正反调 · ±8 档");
    expect(a.out).not.toContain("（默认）");
    const all = JSON.parse(capture(["--json", "--iu", "350", "--um", "40.5"]).out).assumptions.join(" · ");
    for (const item of ["Y 星点（默认）", "W 正反调（默认）", "±8 档（默认）", "真空（默认）", "箱内（默认）", "相数=III（默认）"]) {
      expect(all).toContain(item);
    }
    // first line stays the bare model
    expect(a.out.trim().split(/\r?\n/)[0]).toBe("CV2III-350Y/40.5-10193W");
  });

  it("octc never borrows the oltc ±8 default for positions", () => {
    // --contact given, no --positions: the contact spec defines the steps
    const a = capture(["--octc", "--iu", "800", "--um", "72.5", "--conn", "D", "--series", "II", "--contact", "6x5"]);
    expect(a.code).toBe(0);
    expect(a.out).not.toContain("17 档");
    // nothing given at all: positions stay honestly unspecified
    const b = capture(["--octc", "--iu", "800", "--um", "72.5"]);
    expect(b.out).toContain("档数未指定");
    // explicit --pm still derives on purpose
    const c = capture(["--octc", "--iu", "800", "--um", "72.5", "--pm", "2"]);
    expect(c.out).toContain("5 档（由 ±2 推）");
  });

  it("capacity path defaults k to 1.0 like the web app and says so", () => {
    const given = ["--mva", "60", "--kv", "110", "--tap", "neutral", "--reg", "W", "--pm", "8", "--step-pct", "1.25"];
    const a = capture(given);
    expect(a.code).toBe(0);
    // k=1.0: 60 MVA 110 kV Y ≈ 350 A duty → CV2-350, not CV2-600
    expect(a.out.trim().split(/\r?\n/)[0]).toBe("CV2III-350Y/72.5-10193W");
    const list = (argv: string[]) => JSON.parse(capture(["--json", ...argv]).out).assumptions.join(" · ");
    expect(list(given)).toContain("k=1.0（默认）");
    // step-pct was given here, so no default mark on it
    expect(list(given)).toContain("每级 1.25%");
    expect(list(given)).not.toContain("每级 1.25%（默认）");
    expect(a.out).not.toContain("每级");
    // a silent step-pct is marked in --json and named in the text
    const silent = given.slice(0, -2);
    expect(list(silent)).toContain("每级 1.25%（默认）");
    expect(capture(silent).out).toContain("每级 1.25%");
  });

  it("drops the （默认） mark for explicitly given flags", () => {
    const a = capture([
      "--iu", "350", "--um", "40.5",
      "--conn", "D", "--reg", "W", "--pm", "8",
    ]);
    const all = JSON.parse(
      capture(["--json", "--iu", "350", "--um", "40.5", "--conn", "D", "--reg", "W", "--pm", "8"]).out,
    ).assumptions.join(" · ");
    expect(all).toContain("D 线端");
    expect(all).not.toContain("D 线端（默认）");
    expect(all).not.toContain("W 正反调（默认）");
    expect(all).toContain("真空（默认）");
    // The text does not repeat what was typed.
    expect(a.out).not.toContain("D 线端");
  });

  it("omits the 假定 block when every watched input is explicit", () => {
    const a = capture([
      "--iu", "350", "--um", "40.5", "--ust", "1000",
      "--conn", "D", "--reg", "W", "--pm", "8",
      "--vacuum", "--mount", "in-tank", "--phases", "III",
    ]);
    expect(a.code).toBe(0);
    expect(a.out).not.toContain("假定：");
  });

  it("--json carries the assumptions array", () => {
    const a = capture(["--json", "--iu", "350", "--um", "40.5"]);
    const j = JSON.parse(a.out);
    expect(j.assumptions.join(" ")).toContain("Y 星点");
    expect(j.assumptions.join(" ")).toContain("（默认）");
  });

  it("octc echo shows wiring and mount, not reg or phantom positions", () => {
    const a = capture(["--octc", "--iu", "800", "--um", "72.5", "--conn", "D", "--contact", "6x5"]);
    expect(a.code).toBe(0);
    expect(a.out).toContain("接线=自动（IV）");
    expect(a.out.trim().split(/\r?\n/)[0]).toBe("WSLIV-800D/72.5-6x5A");
    expect(a.out).not.toContain("正反调");
    expect(a.out).not.toContain("17 档");
  });
});

describe("oltc CLI tap range and tap point", () => {
  const first = (argv: string[]) => capture(argv).out.trim().split(/\r?\n/)[0];

  it("--kind auto --tap neutral: one star-point type on the common-winding current", () => {
    const base = ["--mva", "125", "--kind", "auto", "--tap", "neutral", "--hv", "225", "--mv", "115", "--pm", "8", "--step-pct", "1.25"];
    const hv = capture(base).out;
    expect(hv.split(/\r?\n/)[0]).toBe("CM2III-500Y/72.5B-10193W");
    expect(hv).toContain("I = I中压 − I高压 = 627.6 − 320.8 = 306.8 A，+10% 档 336 A");
    expect(hv).toContain("调压侧高压");
    const mv = capture([...base, "--regulates", "mv", "--lang", "en"]).out;
    expect(mv).toContain("at the −10% tap 376.5 A");
    const j = JSON.parse(capture([...base, "--json"]).out);
    expect(j.basis.common).toEqual({ regulates: "hv", hvA: 320.8, mvA: 627.6, worstTapPct: 10, fluxPct: 120.5 });
    // The side comes from the line: range on the MV figure.
    const line = capture(["--line", "500 MVA autotransformer 400/220±10x1.25%/33 kV YNa0d11, OLTC at neutral end", "--json"]);
    expect(JSON.parse(line.out).basis.common.regulates).toBe("mv");
  });

  it("--regulates without an autotransformer is an error", () => {
    expect(capture(["--mva", "125", "--kv", "110", "--regulates", "mv"]).err).toContain("--kind auto --tap neutral|junction|mv-line");
  });

  // Tap winding in the MV lead regulating HV, MV held (IEC 60214-2 §5.2,
  // fig. 4b): the MV current on every tap, variable-flux step (2026-12-21).
  it("--tap mv-line --regulates hv: constant MV current, variable-flux step", () => {
    const base = ["--mva", "230", "--kind", "auto", "--hv", "230", "--mv", "115", "--tap", "mv-line", "--pm", "8", "--step-pct", "1.25"];
    const mv = JSON.parse(capture([...base, "--json"]).out);
    const hv = JSON.parse(capture([...base, "--regulates", "hv", "--json"]).out);
    expect(mv.resolved.throughCurrentA).toBeCloseTo(1283.0, 1);
    expect(mv.resolved.stepVoltageV).toBeCloseTo(829.9, 1);
    expect(hv.resolved.throughCurrentA).toBeCloseTo(1154.7, 1);
    expect(hv.resolved.stepVoltageV).toBeCloseTo(922.2, 1);
    expect(hv.modelExport).toBe("3xCM2I-1200/170C-10193W");
  });

  // Series winding's MV end, HV held, MV on the range (2026-12-19 Eric): the
  // HV current on every tap, the largest step at the top MV tap.
  it("--tap junction --regulates mv: constant current, variable-flux step", () => {
    const base = ["--mva", "250", "--kind", "auto", "--hv", "220", "--mv", "115", "--tap", "junction", "--pm", "8", "--step-pct", "1.25"];
    const hv = JSON.parse(capture([...base, "--json"]).out);
    const mv = JSON.parse(capture([...base, "--regulates", "mv", "--json"]).out);
    expect(hv.resolved.throughCurrentA).toBeCloseTo(729, 0);
    expect(mv.resolved.throughCurrentA).toBeCloseTo(656.1, 1);
    expect(mv.basis.stepV).toBeCloseTo(1764.1, 0);
    expect(mv.cautions.join()).not.toContain("自耦变额定档级电压");
    expect(mv.formulas.join("\n")).toContain("变磁通");
  });

  it("--pos on W/G sets the brochure ±N instead of the ±8 default", () => {
    // 27 positions G is ±12 mid 3; CV2 stops at 23, so CM2.
    expect(first(["--iu", "300", "--um", "72.5", "--reg", "G", "--pos", "27"])).toBe(
      "CM2III-500Y/72.5B-14273G",
    );
    expect(first(["--iu", "300", "--um", "72.5", "--pos", "23"])).toBe(
      "CV2III-350Y/72.5-12233W",
    );
    expect(capture(["--iu", "300", "--um", "72.5", "--pos", "23"]).out).toContain("23 档（±10）");
    // --pm alone is unchanged
    expect(first(["--iu", "300", "--um", "72.5", "--pm", "8"])).toBe("CV2III-350Y/72.5-10193W");
    expect(first(["--iu", "300", "--um", "72.5"])).toBe("CV2III-350Y/72.5-10193W");
  });

  it("linear --pm N means 2N+1 positions, same as --pos", () => {
    const a = capture(["--iu", "300", "--um", "72.5", "--reg", "0", "--pm", "8"]);
    expect(a.out.split(/\r?\n/)[0]).toBe("CM2III-500Y/72.5B-18170");
    expect(a.out).toContain("17 档（由 ±8 推）");
    expect(first(["--iu", "300", "--um", "72.5", "--reg", "0", "--pos", "17"])).toBe(
      "CM2III-500Y/72.5B-18170",
    );
  });

  it("capacity path takes minus steps from the linear / OCTC range", () => {
    const basis = (argv: string[]) => JSON.parse(capture(["--json", ...argv]).out).basis;
    // 131.2 A rated; −4 × 1.25% → 138.1, −2 × 1.25% → 134.6 (was −8 → 145.8)
    expect(basis(["--mva", "25", "--kv", "110", "--reg", "0", "--pos", "9"]).maxA).toBe(138.1);
    expect(basis(["--mva", "25", "--kv", "110", "--reg", "0", "--pm", "4"]).maxA).toBe(138.1);
    expect(basis(["--mva", "25", "--kv", "110", "--octc", "--pos", "5"]).maxA).toBe(134.6);
    // W/G --pos 23 → ±10
    expect(basis(["--mva", "25", "--kv", "110", "--pos", "23"]).maxA).toBe(150);
    // no range given: the ±8 default stays
    expect(basis(["--mva", "25", "--kv", "110", "--reg", "0"]).maxA).toBe(145.8);
    expect(basis(["--mva", "25", "--kv", "110"]).maxA).toBe(145.8);
  });

  it("--kind auto on the --iu path defaults to the junction and echoes D", () => {
    const a = capture(["--iu", "600", "--um", "252", "--kind", "auto"]);
    expect(a.out.split(/\r?\n/)[0]).toBe("3xCM2I-600/252D-10193W");
    expect(a.out).toContain("D 线端");
    expect(a.out).not.toContain("Y 星点");
    expect(a.out).toContain("开关在串联绕组中压端");
    const b = capture(["--iu", "600", "--um", "252", "--kind", "auto", "--tap", "junction"]);
    expect(b.out.split(/\r?\n/)[0]).toBe("3xCM2I-600/252D-10193W");
    expect(b.out).toContain("D 线端");
    expect(b.out).not.toContain("开关在");
  });

  it("--winding delta without --tap sits at the line end", () => {
    const a = capture(["--mva", "10", "--kv", "33", "--winding", "delta"]);
    expect(a.code).toBe(0);
    expect(a.out.split(/\r?\n/)[0]).toBe("CV2III-350D/40.5-10193W");
    expect(a.out).toContain("I = S/(3×33 kV)");
    expect(a.out).toContain("开关在线端");
  });

  it("--earth-um rescues a duty whose rule Um is above 363", () => {
    const a = capture(["--mva", "250", "--kind", "auto", "--hv", "400", "--mv", "220", "--earth-um", "252"]);
    expect(a.code).toBe(0);
    expect(a.out.split(/\r?\n/)[0]).toBe("3xCM2I-500/252D-10193W");
    // 2026-12-18: with no earth Um the junction starts from the MV class, 252.
    const b = capture(["--mva", "250", "--kind", "auto", "--hv", "400", "--mv", "220"]);
    expect(b.code).toBe(0);
    expect(b.out.split(/\r?\n/)[0]).toBe("3xCM2I-500/252D-10193W");
  });
});

// 2026-11-04 tender-line and tap-range audit (track A).
describe("oltc CLI uneven ranges and tender lines", () => {
  const first = (argv: string[]) => capture(argv).out.trim().split(/\r?\n/)[0];
  const json = (argv: string[]) => JSON.parse(capture(["--json", ...argv]).out);

  it("an uneven line takes the Fig. 3-3 row the maker sold (UNEVEN-1, WC-05)", () => {
    // B01/B02 +7/−10 → 10181W; W02 +12/−8 had no type (21 linear positions).
    expect(first(["--line", "65MVA 150+7-10x1.5%/20kV YNd11"])).toBe("CV2III-350Y/72.5-10181W");
    expect(first(["--line", "165MVA 150+7-10x1.5%/20kV YNd11"])).toBe("SHZVIII-1000Y/72.5B-10181W");
    expect(first(["--line", "370MVA 275+12-8x1.25%/33kV YNd11"])).toBe("SHZVIII-1000Y/72.5B-12233W");
    expect(first(["--line", "120MVA 110+6-10x1.25%/33kV YNd11"])).toBe("SHZVIII-1000Y/72.5B-10193W");
    expect(first(["--line", "130MVA 132+6-4x2.5%/33kV YNd11"])).toBe("SHZVIII-1000Y/72.5B-12111W");
    expect(first(["--line", "110MVA 64+10-15x1.5%/20kV YNd11"])).toBe("SHZVGIII-1300Y/72.5B-14271W");
    // 432 A on a 275 kV class III unit: SHZV first (FAM-3; W02 was quoted SHZV).
    expect(first(["--line", "185 MVA, 275/33 kV, YNd11, +12/-8 x 1.25%"])).toBe("SHZVIII-600Y/72.5B-12233W");
    // A19 and TRAEL were 3 × single-phase 18170.
    expect(first(["--line", "7.5MVA 20+2-14x2.5%/0.4kV YNd11 line end", "--oil"])).toBe("CVIII-350D/40.5-10193W");
    expect(first(["--line", "20MVA 69+4-12x1.25%/13.8kV Dyn1", "--oil"])).toBe("CVIII-350D/72.5-10193W");
    // G rows
    expect(first(["--line", "60MVA 150+8-9x1.5%/20kV YNd11", "--reg", "G"])).toBe("CV2III-350Y/72.5-10181G");
    expect(first(["--line", "66MVA 132+8-11x2%/20kV YNd11", "--reg", "G"])).toMatch(/-12233G$/);
    expect(first(["--line", "20MVA 34.5+4-12x1.25%/0.4kV Dyn11", "--reg", "G", "--oil"])).toBe(
      "CVIII-350D/40.5-10193G",
    );
    // symmetric unchanged
    expect(first(["--line", "25MVA 110±8x1.25%/10.5kV YNd11"])).toBe("CV2III-350Y/72.5-10193W");
  });

  it("the lowest tap uses the real minus steps", () => {
    const b = json(["--line", "65MVA 150+7-10x1.5%/20kV YNd11"]).basis;
    expect([b.maxA, b.stepV]).toEqual([294.3, 1299]);
    expect(json(["--line", "370MVA 275+12-8x1.25%/33kV YNd11"]).basis.maxA).toBe(863.1);
    // E-CV2250412 (WEG): sold CV2III-600Y/40.5-10193W at OS 369.15 A
    const weg = json(["--line", "7.5MVA 13.8+4-12x1.25%/0.44kV YNd11"]);
    expect([weg.model, weg.basis.maxA]).toEqual(["CV2III-600Y/40.5-10193W", 369.1]);
  });

  it("an uneven S ≤ 9 stays linear unless --reg says otherwise (UNEVEN-6)", () => {
    expect(first(["--line", "30MVA 22+2-6x2.5%/0.4kV Dyn11"])).toBe("CV2III-600D/40.5-10090");
    expect(first(["--line", "30MVA 22+2-6x2.5%/0.4kV Dyn11", "--reg", "0"])).toBe("CV2III-600D/40.5-10090");
  });

  it("--pm beside an uneven line keeps the line's minus (UNEVEN-2)", () => {
    // B05 +0/−16: −8 gave 339.6 A and a 350 A switch.
    const a = json(["--line", "10MVA 20+0-16x1.875%/0.4kV YNd11 line end", "--pm", "8", "--oil"]);
    expect(a.basis.maxA).toBe(412.4);
    expect(a.model).toBe("SVIII-500D/40.5-10193W");
    const b = json(["--line", "160MVA 120+3-17x1.5%/20kV YNd11", "--reg", "G", "--pm", "10"]);
    expect(b.basis.maxA).toBe(1033.3);
    expect(Number(b.model.match(/-(\d+)Y\//)[1])).toBeGreaterThanOrEqual(1033);
  });

  it("reads the range after a closed ratio and percent ranges (UNEVEN-3, UNEVEN-4)", () => {
    expect(first(["--line", "10MVA 20/0.4kV ±8x1.875% Dyn11", "--oil"])).toBe("CVIII-350D/40.5-10193W");
    expect(first(["--line", "10MVA 20/0.4kV +0/-30% YNd11 line end", "--oil"])).toBe("SVIII-500D/40.5-10193W");
    expect(first(["--line", "7.5MVA 20/0.4kV +5/-35% YNd11 line end", "--oil"])).toBe("CVIII-350D/40.5-10193W");
    const a = capture(["--line", "10MVA 20/0.4kV +0/-30% YNd11 line end", "--oil"]);
    expect(a.out).toContain("+0/-30% read as +0/−16 × 1.875 %");
  });

  it("±7 G is 10173G, as sold (UNEVEN-5)", () => {
    expect(first(["--iu", "525", "--um", "72.5", "--reg", "G", "--pm", "7", "--oil"])).toBe(
      "CMIII-600Y/72.5B-10173G",
    );
  });

  it("says when the lowest tap assumes a symmetric range (D4)", () => {
    const flags = ["--mva", "45", "--kv", "138", "--tap", "line", "--winding", "delta", "--step-pct", "1.25"];
    const a = capture([...flags, "--pm", "8"]);
    expect(a.out).toContain("最低档按 −8（未指定）");
    expect(json([...flags, "--pm", "8"]).basis.maxA).toBe(120.8);
    const b = capture([...flags, "--minus", "12"]);
    expect(b.out).not.toContain("（未指定）");
    expect(json([...flags, "--minus", "12"]).basis.maxA).toBe(127.9);
    const c = capture(["--line", "45MVA 138+4-12x1.25%/13.8kV Dyn1"]);
    expect(c.out).not.toContain("（未指定）");
    expect(json(["--line", "45MVA 138+4-12x1.25%/13.8kV Dyn1"]).basis.maxA).toBe(127.9);
    expect(c.out.split(/\r?\n/)[0]).toMatch(/-10193W$/);
  });

  it("--range, --minus and --mid state what the web form can (WC-10)", () => {
    const flags = ["--mva", "40", "--kv", "66", "--tap", "line", "--winding", "delta"];
    const a = json([...flags, "--range", "+4/-12x1.25%"]);
    expect(a.model).toMatch(/-10193W$/);
    expect(a.basis.maxA).toBe(237.7); // 202 A / (1 − 12 × 1.25 %)
    expect(first(["--mva", "40", "--kv", "66", "--range", "+2/-6"])).toMatch(/-10090$/);
    expect(first(["--iu", "300", "--um", "72.5", "--pm", "9", "--mid", "3"])).toBe("CV2III-350Y/72.5-10191W");
    expect(first(["--iu", "300", "--um", "72.5", "--pos", "19", "--mid", "1"])).toBe("CV2III-350Y/72.5-10191W");
    expect(capture(["--iu", "300", "--um", "72.5", "--mid", "2"]).code).toBe(1);
  });

  it("refuses an autotransformer line without MV, like the page (WC-06)", () => {
    const a = capture(["--line", "OSFPSZ-250000/220 220±8x1.25%"]);
    expect(a.code).toBe(1);
    expect(a.err).toContain("--hv and --mv");
  });

  it("sizes a single-phase unit on 3 × MVA, single-phase (WC-03)", () => {
    const a = json(["--line", "333 MVA single-phase 500/220 kV, 500 kV ±13x1.25%, regulation at the neutral point"]);
    // 500 kV-class neutral: Um 126 assumed (UM-1, 11 of 13 orders).
    // 2026-11-04 r2 ORDERS-1: 330 kV-class neutral one grade up, C → D (T05;
    // E-SHZVG250001 HMR-PMTT single-phase was sold 126DE).
    expect(a.model).toBe("SHZVI-2400/126D-14271W");
    expect(a.basis.maxA).toBe(1377.4); // tender Imax 1377.33 A
  });

  it("reads delta words, coarse/fine and a contradicted 'auto' (WC-07, WC-13, WC-14)", () => {
    expect(first(["--line", "15 MVA, 33/11 kV, ±8x1.25%, D connection"])).toBe("CV2III-350D/40.5-10193W");
    expect(first(["--line", "10 MVA, 33/11.5 kV, Dyn11, ±8x1.25% coarse/fine"])).toBe("CV2III-350D/40.5-10193G");
    expect(first(["--line", "130 MVA 132/33 kV, +15%/-10%, 11 positions (2.5% steps), linear"])).toMatch(/-12110$/);
    // 571 A on a 225 kV class III unit: SHZV first (FAM-3; buyer PO26-667 sold SHZVIII-1000Y).
    expect(first(["--line", "200 MVA, 225/115 kV; Auto-transformer, vector group YNd11d11; ±8x1.25%"])).toBe(
      "SHZVIII-600Y/72.5B-10193W",
    );
  });

  it("reads separators and tap ladders (WC-02, WC-04, WC-09)", () => {
    expect(json(["--line", "150,000 kVA 150±10*1,25%/11 kV Yd11"]).basis.maxA).toBe(659.8);
    expect(json(["--line", "YNd11,66±12x1.78%/10.5 kV,40 MVA"]).basis.maxA).toBe(445);
    const q = json(["--line", "80/100/120 MVA, 118.25/110/96.25 kV (+6/-10 x 1.25%), Y"]);
    expect([q.model, q.basis.maxA]).toEqual(["SHZVIII-1000Y/72.5B-10193W", 719.8]);
  });

  it("±0 gives the ±8 default with a note; a line may start with a dash (WC-15)", () => {
    const a = capture(["--line", "25 MVA 110±0x1.25%/11 kV YNd11"]);
    expect(a.out.split(/\r?\n/)[0]).toBe("CV2III-350Y/72.5-10193W");
    expect(a.out).toContain("range ±0 ignored");
    expect(first(["--line", "- 25 MVA 110±8x1.25%/11 kV YNd11"])).toBe("CV2III-350Y/72.5-10193W");
    expect(first(["--line=-25 MVA 110±8x1.25%/11 kV YNd11"])).toBe("CV2III-350Y/72.5-10193W");
  });

  it("--octc takes the second winding's range (F4)", () => {
    const line = "40MVA 115±8x1.25%/38.5±2x2.5%/11kV YNyn0d11";
    const off = json(["--line", line, "--octc"]);
    expect(off.basis.maxA).toBe(631.4);
    expect(off.assumptions.join(" ")).toContain("38.5 kV 绕组");
    const on = json(["--line", line]);
    expect([on.model, on.basis.maxA]).toEqual(["CV2III-350Y/72.5-10193W", 223.1]);
  });
});

// 2026-11-04 checker round: defects found after the three audit tracks merged.
describe("oltc CLI checker regressions", () => {
  const top = (argv: string[]) =>
    capture([...argv, "--no-update-check"]).out.split(/\r?\n/)[0];
  const errOf = (argv: string[]) => capture([...argv, "--no-update-check"]).err;

  it("keeps a stated ±N × s % beside an impedance figure", () => {
    expect(top(["--line", "20 MVA 66/11 kV Dyn1, OLTC on HV, Uz 8%, ±10x2.5%"])).toBe(
      "3xCM2I-500/72.5B-12233W",
    );
    expect(top(["--line", "25 MVA YNd11 Uk 10.5% 110±8x1.25%/11 kV"])).toBe("CV2III-350Y/72.5-10193W");
  });

  it("does not take 'highest voltage' as the tapped winding", () => {
    const out = capture(["--line", "40 MVA YNd11 rated voltage 132 kV highest voltage 145 kV ±10x1.25%", "--no-update-check"]).out;
    expect(out).toContain("√3×132 kV");
  });

  it("does not read an auxiliary single-phase supply as a single-phase unit", () => {
    expect(top(["--line", "40 MVA 132±8x1.25%/33 kV YNd11, auxiliary supply 230 V single-phase"])).toBe(
      "CV2III-350Y/72.5-10193W",
    );
  });

  it("joins '1 600 kVA' after a vector group", () => {
    expect(capture(["--line", "Dyn11 1 600 kVA 11±2x2.5%/0.4 kV", "--no-update-check"]).out).toContain("48.5 A");
  });

  it("refuses a --mid that does not fit the uneven range, and --iu with --imax", () => {
    expect(errOf(["--range", "+7/-10x1.5%", "--mid", "3", "--mva", "65", "--kv", "150"])).toContain("does not fit");
    expect(errOf(["--mva", "63", "--kv", "115", "--iu", "400", "--imax", "334"])).toContain("not both");
  });

  it("refuses a typed drum contact that covers fewer positions", () => {
    expect(capture(["--octc", "--iu", "600", "--um", "40.5", "--structure", "drum", "--pos", "6", "--contact", "4x5", "--no-update-check"]).code).toBe(1);
  });

  it("says when a stated Ust below the derived one is not used", () => {
    expect(capture(["--mva", "25", "--kv", "110", "--tap", "neutral", "--ust", "300", "--no-update-check"]).out).toContain(
      "低于计算值，已改按",
    );
  });
});

describe("oltc CLI checker regressions, round 2", () => {
  const top = (argv: string[]) => capture([...argv, "--no-update-check"]).out.split(/\r?\n/)[0];

  it("reads 'Grid / Network transformer N MVA' as the rating", () => {
    expect(top(["--line", "Grid transformer 90 MVA, tertiary 30 MVA, 132±8x1.25%/33 kV YNyn0d11"])).toBe(
      "CV2III-600Y/72.5-10193W",
    );
    expect(top(["--line", "Network transformer 63 MVA, 132±8x1.25%/11 kV, Dyn1"])).toMatch(/^CV2III-350D\/145/);
  });

  it("does not read an ambient temperature range as the tap range", () => {
    expect(top(["--line", "40 MVA 132/33 kV YNd11, ambient -25/+40 deg C, OLTC ±8x1.25%"])).toBe(
      "CV2III-350Y/72.5-10193W",
    );
    expect(top(["--line", "ambient -25 to +40, 40 MVA 132±8x1.25%/33 kV YNd11"])).toBe("CV2III-350Y/72.5-10193W");
  });

  it("keeps the 330 kV-class grade raise when only one across-tap value is given", () => {
    expect(
      top(["--mva", "125", "--kv", "400", "--tap", "neutral", "--reg", "G", "--pm", "12", "--ust", "2886.8", "--across-li", "100"]),
    ).toBe("SHZVIII-400Y/126D-14273G");
  });

  it("reads a contact written with ×", () => {
    expect(top(["--octc", "--iu", "800", "--um", "72.5", "--contact", "6×5", "--pos", "5"])).toBe("WSLIV-800Y/72.5-6x5A");
  });
});

describe("oltc CLI checker regressions, round 3", () => {
  const top = (argv: string[]) => capture([...argv, "--no-update-check"]).out.split(/\r?\n/)[0];
  const out = (argv: string[]) => capture([...argv, "--no-update-check"]).out;

  it("joins thousands in a unit-first kVA rating", () => {
    expect(out(["--line", "Rated power, kVA: 31 500; 33±8x1.25%/11 kV; Dyn11"])).toContain("318.2 A");
    expect(out(["--line", "Rated power (kVA): 31,500; 33±8x1.25%/11 kV; Dyn11"])).toContain("318.2 A");
  });

  it("does not take an LV or kV-named neutral, or a bare Um figure, as the HV neutral BIL", () => {
    expect(top(["--line", "40 MVA 132±8x1.25%/33 kV YNyn0, LV winding neutral 170 kV BIL"])).toBe("CV2III-350Y/72.5-10193W");
    expect(top(["--line", "40 MVA 132±8x1.25%/33 kV YNyn0, 33 kV neutral 170 kV BIL"])).toBe("CV2III-350Y/72.5-10193W");
    expect(top(["--line", "100 MVA 220±8x1.25%/33 kV YNd11, HV neutral 110 kV"])).toBe("CM2III-500Y/72.5B-10193W");
    expect(top(["--line", "100 MVA 220±8x1.25%/22 kV YNd11, HV neutral 550 kV BIL"])).toBe("CM2III-500Y/126C-10193W");
  });

  it("does not read 'HV/LV ±8' as an LV tap", () => {
    expect(top(["--line", "40 MVA, 132/33 kV, YNd11, HV/LV ±8x1.25%"])).toBe("CV2III-350Y/72.5-10193W");
  });
});

describe("oltc CLI checker regressions, final round", () => {
  const top = (argv: string[]) => capture([...argv, "--no-update-check"]).out.split(/\r?\n/)[0];
  const out = (argv: string[]) => capture([...argv, "--no-update-check"]).out;
  it("keeps the HV figure before a multi-word insulation label", () => {
    expect(out(["--line", "10 MVA, HV 132 kV lightning impulse withstand 650 kV, LV 33 kV, YNd11, OLTC ±8x1.25%"])).toContain("√3×132 kV");
  });
  it("reads 'HV/LV 132/33 kV' after an insulation clause", () => {
    expect(top(["--line", "40 MVA, YNd11, BIL 650/170 kV, HV/LV 132/33 kV, OLTC ±8x1.25%"])).toBe("CV2III-350Y/72.5-10193W");
  });
  it("keeps 'HV delta' after 'LV star'", () => {
    expect(top(["--line", "40 MVA 132/33 kV ±8x1.25%, LV star and HV delta with OLTC"])).toBe("CV2III-350D/145-10193W");
  });
  it("does not read a surge arrester code or 'per phase impedance' as single-phase", () => {
    expect(top(["--line", "ТДН-16000/110 110±9х1,78%/11 кВ, ОПН-110/73 в нейтрали"])).toBe("CV2III-350Y/72.5-10191W");
    expect(top(["--line", "40 MVA, per phase impedance 10%, 132±8x1.25%/33 kV YNd11"])).toBe("CV2III-350Y/72.5-10193W");
  });
  it("does not take a bare N after LV as the HV neutral", () => {
    expect(out(["--line", "100 MVA 220±8x1.25%/33 kV YNyn0, BIL (HV/LV/N) 1050/170/95 kV"])).not.toContain("17.5");
  });
});

describe("oltc CLI --iu path with the winding voltage (review 2026-11-07)", () => {
  const top = (argv: string[]) => capture([...argv, "--no-update-check"]).out.split(/\r?\n/)[0];
  const base = ["--um", "72.5", "--conn", "Y", "--reg", "W"];
  it("230 kV neutral takes the combined-only rule, as the web form", () => {
    expect(top(["--iu", "300", ...base, "--kv", "230", "--pm", "10", "--ust", "1300"])).toBe("CM2III-500Y/72.5B-12233W");
  });
  it("400 kV combined neutral steps to SHZV grade C", () => {
    expect(top(["--iu", "300", ...base, "--kv", "400", "--pm", "10", "--ust", "1300", "--structure", "combined"])).toBe("SHZVIII-400Y/72.5C-12233W");
  });
  it("--market is removed and says what to use instead", () => {
    const r = capture(["--iu", "400", ...base, "--kv", "132", "--market", "TR", "--no-update-check"]);
    expect(r.code).not.toBe(0);
    expect(r.err).toContain("--market is removed");
    expect(r.err).toContain("--earth-um");
  });
  it("--kv on the --iu path derives Um when --um is left out; the current stays --iu", () => {
    const input = cliToSelectInput(parseCliArgs(["--iu", "400", "--conn", "Y", "--kv", "132", "--reg", "W", "--pm", "8", "--ust", "1000"]));
    expect(input.throughCurrentA).toBe(400);
    expect(input.umKv).toBe(72.5);
    expect(input.tapWindingKv).toBe(132);
    expect(input.stepVoltageV).toBe(1000);
  });
});

describe("oltc CLI --lang en (2026-11-07 tender test)", () => {
  const CJK = /[　-〿一-鿿＀-￯]/;
  const run = (argv: string[]) => capture([...argv, "--lang", "en", "--no-update-check"]);
  const cases: string[][] = [
    ["--line", "63 MVA 115±9x1.78%/23/11 kV YNyn0d11"],
    ["--mva", "25", "--kv", "110", "--tap", "neutral", "--reg", "W", "--pm", "8"],
    ["--mva", "40", "--kv", "132", "--range", "4/12", "--step-pct", "1.25"],
    ["--octc", "--iu", "800", "--um", "72.5", "--conn", "D", "--series", "II", "--contact", "6x5"],
    ["--octc", "--iu", "300", "--um", "40.5", "--conn", "D", "--pm", "2"],
    ["--line", "200 MVA 220/132/11 kV YNa0d11 -5% to +15% in steps of 1.25%"],
    ["--iu", "300", "--um", "40.5", "--conn", "D", "--reg", "0", "--pos", "9", "--ust", "500", "--mount", "dry"],
    ["--iu", "350", "--um", "40.5", "--conn", "D", "--reg", "G", "--pm", "8", "--across-li", "200"],
  ];
  it.each(cases)("text and JSON carry no Chinese: %s", (...argv) => {
    const t = run(argv);
    expect(t.code).toBe(0);
    expect(t.out).not.toMatch(CJK);
    const j = run([...argv, "--json"]);
    expect(j.out).not.toMatch(CJK);
  });
  it("an error comes in English too, and a bad --lang is refused", () => {
    const e = run(["--mva", "25", "--kv", "110", "--pm", "60"]);
    expect(e.err).not.toMatch(CJK);
    expect(capture(["--iu", "300", "--um", "40.5", "--lang", "fr"]).err).toContain("--lang must be en or zh");
  });
});

// The AI plugin shows the working (2026-12-19 Eric): every figure on the
// result card, with the numbers put into its formula.
describe("formulas in the JSON answer (Markdown with LaTeX)", () => {
  it("25 MVA 110 kV ±8×1.25 % star neutral", () => {
    const j = JSON.parse(capture(["--mva", "25", "--kv", "110", "--range", "±8x1.25%", "--json"]).out);
    expect(j.formulas).toEqual([
      "**额定电流**\n$$I_N = \\frac{S}{\\sqrt{3}\\,U} = \\frac{25\\,000\\ \\mathrm{kVA}}{\\sqrt{3} \\times 110\\ \\mathrm{kV}} = 131.2\\ \\mathrm{A}$$",
      "**最负分接电流**\n$$I_{max} = \\frac{I_N}{1 - n\\,\\delta} = \\frac{131.2\\ \\mathrm{A}}{1 - 8 \\times 1.25\\,\\%} = 145.8\\ \\mathrm{A}$$",
      "**级电压**\n$$U_{st} = \\frac{U}{\\sqrt{3}}\\,\\delta = \\frac{110\\ \\mathrm{kV}}{\\sqrt{3}} \\times 1.25\\,\\% = 793.9\\ \\mathrm{V}$$",
      "**级容量**\n$$P_{st} = U_{st}\\,I = 793.9\\ \\mathrm{V} \\times 145.8\\ \\mathrm{A} = 115.7\\ \\mathrm{kVA}$$",
      "**校核**\n$$\\begin{aligned}I = 145.8\\ \\mathrm{A} &\\le I_{um} = 350\\ \\mathrm{A}\\quad(42\\,\\%) \\\\ U_{st} = 793.9\\ \\mathrm{V} &\\le U_{st,max} = 2\\,000\\ \\mathrm{V}\\quad(40\\,\\%) \\\\ P_{st} = 115.7\\ \\mathrm{kVA} &\\le P_{st,max} = 700\\ \\mathrm{kVA}\\quad(17\\,\\%)\\end{aligned}$$",
      "**对地绝缘**：中性点 Um 72.5 kV",
    ]);
  });
  it("delta line end in English uses the phase current and U δ", () => {
    const j = JSON.parse(capture(["--mva", "25", "--kv", "110", "--range", "±8x1.25%", "--winding", "delta", "--tap", "line", "--lang", "en", "--json"]).out);
    expect(j.formulas[0]).toBe("**Rated current**\n$$I_N = \\frac{S}{3\\,U} = \\frac{25\\,000\\ \\mathrm{kVA}}{3 \\times 110\\ \\mathrm{kV}} = 75.8\\ \\mathrm{A}$$");
    expect(j.formulas[2]).toBe("**Step voltage**\n$$U_{st} = U\\,\\delta = 110\\ \\mathrm{kV} \\times 1.25\\,\\% = 1\\,375\\ \\mathrm{V}$$");
  });
});

describe("formulas: autotransformer at the series winding MV end", () => {
  it("says the earth class comes from the MV side, at least 170 kV", () => {
    const { out } = capture(["--line", "180MVA 220±8x1.25%/115/37kV YNa0d11", "--kind", "auto", "--tap", "junction", "--json", "--lang", "zh"]);
    const f: string[] = JSON.parse(out).formulas;
    expect(f[0]).toContain("= 472.4\\ \\mathrm{A}$$");
    expect(f.at(-1)).toBe("**对地绝缘**：串联中压端按中压 115 kV（126 kV 级），至少 170 kV、不超过高压等级，取 170 kV 级");
  });
});
