// 2026-11-04: off-circuit (drum WDG/WLG, WSG gate, cage Um), dry CVT and
// reactor HWDK fixes from the OS audit (track C: F1–F3, F5–F12).
import { describe, expect, it } from "vitest";
import { cliToSelectInput, parseCliArgs, runCli } from "./cli";
import { octcSizeLetter, selectOltc } from "./engine";
import { listRowExists, resolveOctcListKey } from "./listIndex";
import { parseTypeString } from "./parseType";
import { commercialTypeExists } from "./typeExists";
import type { SelectInput } from "./types";

const octc: SelectInput = {
  mounting: "in_tank",
  medium: "oil",
  preferVacuum: false,
  dutyKind: "octc",
  phases: "III",
  connection: "Y",
  throughCurrentA: 600,
  umKv: 40.5,
  stepVoltageV: 0,
  regulation: "linear",
  mdu: "none",
};
const run = (p: Partial<SelectInput>) => selectOltc({ ...octc, ...p });
const models = (p: Partial<SelectInput>) => run(p).results.map((r) => r.model);

function cliFirst(argv: string[]): string {
  let out = "";
  runCli(argv, { stdout: (s) => (out += s), stderr: () => {} });
  return out.trim().split(/\r?\n/)[0] ?? "";
}

describe("F1 drum OCTC is WDG/WLG", () => {
  it("parses the OS drum strings", () => {
    expect(parseTypeString("3xWDGIV-400/72.5-5x5A")).toMatchObject({
      unitCount: 3,
      family: "WDG",
      phases: "IV",
      currentA: 400,
      umKv: 72.5,
      tapCode: "5x5",
      selectorSize: "A",
    });
    expect(parseTypeString("3xWLGVIII-800/40.5-4x2A")?.family).toBe("WLG");
  });

  it("listed types exist; other axes do not", () => {
    expect(listRowExists("WDGIV-800/40.5-5x5A")).toBe(true);
    expect(commercialTypeExists("3xWDGIV-800/40.5-5x5A")).toBe(true);
    expect(commercialTypeExists("WDGIV-1250/40.5-5x5A")).toBe(true); // drawn in both brochure editions (#171)
    expect(commercialTypeExists("WDGIV-2500/40.5-5x5A")).toBe(false);
    expect(resolveOctcListKey("3xWDGIV-300/72.5-5x5")).toBe(
      "3xWDGIV-300/72.5-5x5B",
    );
  });

  it("Y 631 A / 40.5 / 5 positions → 3xWDGIV-800/40.5-5x5A", () => {
    const out = run({ preferStructure: "drum", throughCurrentA: 631, positions: 5 });
    expect(out.results[0]?.model).toBe("3xWDGIV-800/40.5-5x5A");
    expect(out.results[0]?.unitCount).toBe(3);
    expect(out.results[0]?.selectorSize).toBe("A");
  });

  it("Y 995 A / 72.5 → 3xWDGIV-1250/72.5-5x5A", () => {
    expect(
      models({ preferStructure: "drum", throughCurrentA: 995, umKv: 72.5, positions: 5 })[0],
    ).toBe("3xWDGIV-1250/72.5-5x5A");
  });

  it("drum lock takes the next Um when there is no 40.5 row", () => {
    expect(
      models({ preferStructure: "drum", throughCurrentA: 995, positions: 5 })[0],
    ).toBe("3xWDGIV-1250/72.5-5x5A");
    // A 40.5 row stays first when it exists.
    expect(
      models({ preferStructure: "drum", throughCurrentA: 631, positions: 5 })[0],
    ).toBe("3xWDGIV-800/40.5-5x5A");
  });

  it("series V → 3xWDGV-800/40.5-6x5B", () => {
    expect(models({ preferStructure: "drum", octcSeries: "V" })[0]).toBe(
      "3xWDGV-800/40.5-6x5B",
    );
  });

  it("D keeps WSG first; no WDG on D", () => {
    const m = models({ preferStructure: "drum", connection: "D", throughCurrentA: 800, positions: 5 });
    expect(m[0]).toBe("WSGII-800D/40.5-4x5A");
    expect(m.some((x) => /W[DL]G/.test(x))).toBe(false);
    expect(models({ connection: "D", throughCurrentA: 364, plusMinusSteps: 2 })[0]).toBe(
      "WSGII-400D/40.5-4x5A",
    );
  });

  it("never under-covers: 6 positions on IV and 9 positions give no WDG", () => {
    expect(models({ preferStructure: "drum", throughCurrentA: 631, positions: 6 }).some((x) => x.includes("WDG"))).toBe(false);
    expect(models({ preferStructure: "drum", positions: 9 }).some((x) => x.includes("WDG"))).toBe(false);
  });

  it("WDG beats WSG on Y (500 A)", () => {
    expect(models({ throughCurrentA: 500 })[0]).toBe("3xWDGIV-800/40.5-5x5A");
  });

  it("WLG only on an explicit VIII drum", () => {
    expect(models({ preferStructure: "drum", octcSeries: "VIII", phases: "II", throughCurrentA: 606 })[0]).toBe(
      "WLGVIII-800/40.5-4x2A",
    );
    expect(models({ preferStructure: "drum", throughCurrentA: 606 }).some((x) => x.includes("WLG"))).toBe(false);
  });
});

describe("F2 WSG covers its positions and listed romans only", () => {
  it("Um 12, 100 A, Y, 7 positions, II → no WSG A; a drum lock finds the C one", () => {
    expect(models({ umKv: 12, throughCurrentA: 100, positions: 7, octcSeries: "II" }).some((x) => x.startsWith("WSG"))).toBe(false);
    const drum = run({ umKv: 12, throughCurrentA: 100, positions: 7, octcSeries: "II", preferStructure: "drum" });
    expect(drum.results[0]?.model).toBe("WSGII-400Y/12-5x7C");
    expect(drum.results[0]?.cautionsZh.join()).toMatch(/只有 C 型.*少见的鼓式规格/);
  });

  it("no WSGVII / WSGVIII and no 12x12 hint", () => {
    expect(models({ throughCurrentA: 300, positions: 5, octcSeries: "VII" }).some((x) => x.startsWith("WSG"))).toBe(false);
    expect(models({ connection: "D", throughCurrentA: 300, umKv: 12, positions: 12, octcContact: "12x12", octcSeries: "VII" }).some((x) => x.startsWith("WSG"))).toBe(false);
    expect(commercialTypeExists("WSGVIII-600D/40.5-4x5A")).toBe(false);
    expect(commercialTypeExists("WSGVII-300D/40.5-12x12D")).toBe(false);
    expect(commercialTypeExists("WSGII-800D/40.5-4x5A")).toBe(true);
  });

  it("D 800 A / 40.5 / 5 positions auto → WSGII-800D/40.5-4x5A (unchanged)", () => {
    expect(models({ connection: "D", throughCurrentA: 800, positions: 5 })[0]).toBe(
      "WSGII-800D/40.5-4x5A",
    );
  });
});

describe("#165 WSG: each wiring has its own contact, and 6x5 is five positions", () => {
  const drum = { preferStructure: "drum", connection: "D", throughCurrentA: 800 } as const;
  const wsg = (o: Parameters<typeof run>[0]) => run({ ...drum, ...o }).results.filter((r) => r.seriesId === "wsg");
  it.each([
    ["II", 5, "WSGII-800D/40.5-4x5A", 5],
    ["IV", 5, "WSGIV-800D/40.5-5x5A", 5],
    ["V", 5, "WSGV-800D/40.5-6x5A", 5],
    ["II", 6, "WSGII-800D/40.5-5x7A", 7],
    ["II", 7, "WSGII-800D/40.5-5x7A", 7],
  ] as const)("%s, %i positions → %s", (octcSeries, positions, model, reach) => {
    const [first] = wsg({ octcSeries, positions });
    expect([first!.model, first!.positions]).toEqual([model, reach]);
    expect(commercialTypeExists(model)).toBe(true);
  });
  it.each(["IV", "V"] as const)("%s has no six-position drum", (octcSeries) => {
    const out = run({ ...drum, octcSeries, positions: 6 });
    expect(out.ok).toBe(false);
    expect(out.errorsZh.join("")).toMatch(new RegExp(`^WSG ${octcSeries} \\dx5A 有 5 档，需要 6 档。`));
    // On Y three WDG V reach seven with 8x7 (#171); IV stops at five there too.
    expect(run({ ...drum, connection: "Y", octcSeries, positions: 6 }).results[0]?.model).toBe(octcSeries === "V" ? "3xWDGV-800/40.5-8x7A" : undefined);
  });
  it("a typed contact of another wiring is refused, on its own it names the wiring", () => {
    expect(wsg({ octcSeries: "IV", positions: 5, octcContact: "4x5" })).toEqual([]);
    expect(wsg({ octcSeries: "II", positions: 5, octcContact: "6x5" })).toEqual([]);
    expect(run({ ...drum, octcSeries: "II", positions: 5, octcContact: "6x5" }).errorsZh).toEqual(["WSG II 的触头只有 4x5A / 5x7A，没有 6x5。"]);
    expect(wsg({ positions: 5, octcContact: "6x5" })[0]!.model).toBe("WSGV-800D/40.5-6x5A");
    expect(wsg({ positions: 5, octcContact: "5x5" })[0]!.model).toBe("WSGIV-800D/40.5-5x5A");
  });
  it("mixed strings do not exist; 5x7 is delta only", () => {
    for (const t of ["WSGIV-800D/40.5-4x5A", "WSGV-800D/40.5-4x5A", "WSGIV-800D/40.5-6x5A", "WSGII-800D/40.5-6x5A", "WSGII-800Y/40.5-5x7A"]) {
      expect(commercialTypeExists(t)).toBe(false);
    }
  });
});

describe("F3 cage lock on a 35 kV class winding", () => {
  it("40 MVA / 38.5 kV ±2 cage → WSLIV-800Y/72.5-6x5A", () => {
    expect(
      cliFirst(["--octc", "--mva", "40", "--kv", "38.5", "--pm", "2", "--step-pct", "2.5", "--structure", "cage"]),
    ).toBe("WSLIV-800Y/72.5-6x5A");
  });

  it("63 MVA → WSLIV-1000Y/72.5-6x5B", () => {
    expect(
      cliFirst(["--octc", "--mva", "63", "--kv", "38.5", "--pm", "2", "--step-pct", "2.5", "--structure", "cage"]),
    ).toBe("WSLIV-1000Y/72.5-6x5B");
  });

  it("auto still stays at the duty Um", () => {
    expect(models({ throughCurrentA: 600, plusMinusSteps: 2 }).some((x) => x.startsWith("WSL") && x.includes("/72.5"))).toBe(false);
  });
});

describe("F6 / F7 reactor HWDK", () => {
  it("--mount reactor is vacuum HWDK with the stated Um and 17 positions", () => {
    const args = parseCliArgs(["--mount", "reactor", "--iu", "765", "--um", "40.5", "--phases", "I", "--reg", "0", "--pos", "17"]);
    const input = cliToSelectInput(args);
    expect(input.mounting).toBe("reactor");
    expect(input.medium).toBe("oil_vacuum");
    expect(input.preferVacuum).toBe(true);
    expect(selectOltc(input).results[0]?.model).toBe("HWDKI-1500/40.5-17");
  });

  it("±8 on a 10 kV reactor → HWDKI-1500/40.5-17", () => {
    expect(
      cliFirst(["--iu", "765", "--um", "12", "--phases", "I", "--mount", "reactor", "--pm", "8"]),
    ).toBe("HWDKI-1500/40.5-17");
  });

  it("Um 72.5 reactor is HWDK @72.5, not 69", () => {
    const out = selectOltc({
      ...octc,
      dutyKind: "oltc",
      mounting: "reactor",
      phases: "I",
      connection: "any",
      throughCurrentA: 765,
      umKv: 72.5,
      regulation: "reversing",
      plusMinusSteps: 8,
    });
    expect(out.results[0]?.model).toBe("HWDKI-1500/72.5-17");
  });

  it("a caller that still says oil finds HWDK too", () => {
    const out = selectOltc({
      ...octc,
      dutyKind: "oltc",
      mounting: "reactor",
      medium: "oil",
      preferVacuum: false,
      throughCurrentA: 765,
      umKv: 40.5,
      regulation: "reversing",
      plusMinusSteps: 8,
    });
    expect(out.ok).toBe(true);
    expect(out.results[0]?.seriesCode).toBe("HWDK");
  });
});

describe("F8 web OCTC first paint", () => {
  const firstPaint: Partial<SelectInput> = {
    throughCurrentA: 145.8,
    umKv: 72.5,
    octcSeries: "auto",
  };
  it("±2 (the new OCTC default) → WSLIV-600Y/72.5-6x5A, as the CLI", () => {
    expect(models({ ...firstPaint, positions: 5 })[0]).toBe("WSLIV-600Y/72.5-6x5A");
    expect(cliFirst(["--octc", "--mva", "25", "--kv", "110"])).toBe("WSLIV-600Y/72.5-6x5A");
  });
  it("an explicit ±8 still gives 18x17E", () => {
    expect(models({ ...firstPaint, plusMinusSteps: 8 })[0]).toBe("WSLIV-600Y/72.5-18x17E");
  });
});

describe("F9 VIII without a contact field", () => {
  it("VIII D 794 A / 72.5 / 2 positions → WSLVIII-800/72.5-5x2B", () => {
    expect(
      models({ octcSeries: "VIII", connection: "D", throughCurrentA: 794, umKv: 72.5, positions: 2 })[0],
    ).toBe("WSLVIII-800/72.5-5x2B");
  });
  it("an explicit contact still wins", () => {
    expect(
      models({ octcSeries: "VIII", connection: "D", throughCurrentA: 794, umKv: 72.5, positions: 2, octcContact: "12x2" })[0],
    ).toBe("WSLVIII-800/72.5-12x2D");
  });
  it("more positions do not get a 5x2", () => {
    expect(
      models({ octcSeries: "VIII", connection: "D", throughCurrentA: 794, umKv: 72.5, positions: 12 }).some((x) => x.includes("5x2")),
    ).toBe(false);
  });
});

describe("F10 auto wiring reaches the engine", () => {
  it("delta line end drum, auto → WSGII like the CLI; IV only when asked", () => {
    const d = { connection: "D" as const, throughCurrentA: 364.5, plusMinusSteps: 2, preferStructure: "drum" as const };
    expect(models({ ...d, octcSeries: "auto" })[0]).toBe("WSGII-400D/40.5-4x5A");
    expect(cliFirst(["--octc", "--mva", "40", "--kv", "38.5", "--pm", "2", "--step-pct", "2.5", "--tap", "line", "--winding", "delta", "--structure", "drum"])).toBe(
      "WSGII-400D/40.5-4x5A",
    );
    expect(models({ ...d, octcSeries: "IV" })[0]).toBe("WSGIV-400D/40.5-5x5A");
  });
});

describe("F11 CVT tap code is pitch 09 + positions", () => {
  const dry: SelectInput = {
    ...octc,
    dutyKind: "oltc",
    mounting: "dry_type",
    medium: "dry",
    preferVacuum: true,
    throughCurrentA: 93,
    umKv: 12,
  };
  it("9 positions → CVTIII-160Y/12-0909", () => {
    expect(selectOltc({ ...dry, positions: 9 }).results[0]?.model).toBe("CVTIII-160Y/12-0909");
  });
  it("7 positions → 0907, not 0707", () => {
    expect(selectOltc({ ...dry, positions: 7 }).results[0]?.model).toBe("CVTIII-160Y/12-0907");
  });
});

describe("F12 OCTC letter A up to 145 kV", () => {
  it("IV D 289 A / 126 / 5 positions → …/126-6x5A", () => {
    expect(
      models({ octcSeries: "IV", connection: "D", throughCurrentA: 289, umKv: 126, positions: 5 })[0],
    ).toBe("WSLIV-600D/126-6x5A");
  });
  it("a stated across-tap stress keeps B", () => {
    expect(octcSizeLetter(126, "6x5", "auto", true)).toBe("B");
    expect(octcSizeLetter(126, "6x5", "auto")).toBe("A");
    expect(octcSizeLetter(170, "6x5", "auto")).toBe("B");
    expect(
      models({ octcSeries: "IV", connection: "D", throughCurrentA: 289, umKv: 126, positions: 5, acrossTapBilKv: 200 })[0],
    ).toBe("WSLIV-600D/126-6x5B");
  });
});

describe("CVT dry-type is linear: ±N is 2N+1 positions (2026-12-12)", () => {
  const model = (line: string) => {
    let out = "";
    runCli(["--json", "--no-update-check", "--line", line, "--tap", "line", "--mount", "dry"], {
      stdout: (s) => (out += s),
      stderr: () => {},
    });
    return JSON.parse(out) as { model: string; cautionsZh?: string[] };
  };
  it("±2 is 0905, ±4 is 0909, with no Fig. 3-3 caution", () => {
    const a = model("1MVA 10±2x2.5%/0.4kV Dyn11");
    expect(a.model).toBe("CVTIII-160D/12-0905");
    expect(JSON.stringify(a)).not.toContain("10073W");
    expect(model("2.5MVA 10±4x2.5%/0.4kV Dyn11").model).toBe("CVTIII-160D/12-0909");
  });
});

describe("OCTC WSL brochure insulation (a & b) and 6-11 pos D cage (2026-12-15)", () => {
  it("8 positions at Um 72.5 D with b=325/140 → WSLIV-600D/72.5-9x8D", () => {
    expect(
      cliFirst(["--octc", "--iu", "600", "--um", "72.5", "--conn", "D", "--positions", "8", "--b-li", "325", "--b-ac", "140"]),
    ).toBe("WSLIV-600D/72.5-9x8D");
  });

  it("8 positions at Um 72.5 Y with b=170/70 stays Y → WSLIV-600Y/72.5-9x8D", () => {
    expect(
      cliFirst(["--octc", "--iu", "600", "--um", "72.5", "--conn", "Y", "--positions", "8", "--b-li", "170", "--b-ac", "70"]),
    ).toBe("WSLIV-600Y/72.5-9x8D");
  });

  it("8 positions at Um 72.5 Y with b=325/140 upgrades to D with caution", () => {
    const out = run({ umKv: 72.5, throughCurrentA: 600, connection: "Y", positions: 8, insulBBilKv: 325, insulBPfKv: 140 });
    expect(out.results[0]?.model).toBe("WSLIV-600D/72.5-9x8D");
    expect(out.results[0]?.cautionsEn.join(" ")).toMatch(/switched to delta \(D\) insulation \(140\/325 kV\)/);
  });

  it("b=550/230 at Um 72.5 steps up to Um 126 D", () => {
    expect(
      cliFirst(["--octc", "--iu", "600", "--um", "72.5", "--conn", "D", "--positions", "8", "--b-li", "550", "--b-ac", "230"]),
    ).toBe("WSLIV-600D/126-9x8D");
  });

  it("8 positions with across-tap a=200 LI steps cage D (125 LI) to E (280 LI)", () => {
    expect(
      cliFirst(["--octc", "--iu", "600", "--um", "72.5", "--conn", "D", "--positions", "8", "--across-li", "200"]),
    ).toBe("WSLIV-600D/72.5-9x8E");
  });

  it("b above every WSL class reports an off-circuit insulation error (not selector grade)", () => {
    const out = run({ umKv: 72.5, throughCurrentA: 600, connection: "D", positions: 8, insulBBilKv: 900, insulBPfKv: 400 });
    expect(out.ok).toBe(false);
    expect(out.errorsZh.join(" ")).toContain("无载开关样本上限");
    expect(out.errorsEn.join(" ")).toContain("off-circuit type");
  });
});
