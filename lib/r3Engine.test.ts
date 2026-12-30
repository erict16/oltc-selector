import { describe, expect, it } from "vitest";
import { cliToSelectInput, parseCliArgs, runCli } from "./cli";
import { maxThroughCurrent } from "./deriveUm";
import { octcContactCode, octcRoman, selectOltc } from "./engine";
import { localizeNote } from "./noteI18n";
import { deriveDuty, type TransformerSpec } from "./transformer";
import type { SelectInput } from "./types";
import { osLowestTapCurrent, osMarket } from "../scripts/replayTap";

/** 2026-11-04 r3 engine track: every finding's repro (ENGINE-5…10, ORDERS-10/11). */

function cli(argv: string[]): { code: number; out: string; err: string } {
  let out = "";
  let err = "";
  const code = runCli([...argv, "--no-update-check", "--naming", "export"], {
    stdout: (s) => {
      out += s;
    },
    stderr: (s) => {
      err += s;
    },
  });
  return { code, out, err };
}
const args = (s: string) => s.split(/\s+/);
const first = (s: string | string[]) =>
  cli(Array.isArray(s) ? s : args(s)).out.trim().split(/\r?\n/)[0]!;

const LANGS = ["vi", "es", "tr", "id"] as const;
const translated = (en: string) => LANGS.every((l) => localizeNote(en, l) !== en);

const base: SelectInput = {
  mounting: "in_tank",
  medium: "oil",
  preferVacuum: false,
  dutyKind: "octc",
  phases: "III",
  connection: "Y",
  throughCurrentA: 800,
  umKv: 72.5,
  stepVoltageV: 0,
  regulation: "linear",
  selectorSize: "auto",
  preferStructure: "auto",
  mdu: "none",
};

describe("ENGINE-5 a contact written with its grade letter is read", () => {
  it("12x11D, 12×11 and '12 x 11' give the 12x11 row, as 12x11 does", () => {
    const want = first("--iu 800 --um 72.5 --octc --contact 12x11");
    expect(want).toBe("WSLIV-800Y/72.5-12x11D");
    expect(first("--iu 800 --um 72.5 --octc --contact 12x11D")).toBe(want);
    expect(first(["--iu", "800", "--um", "72.5", "--octc", "--contact", "12×11"])).toBe(want);
    expect(first(["--iu", "800", "--um", "72.5", "--octc", "--contact", "12 x 11"])).toBe(want);
  });

  it("preserves an explicit cage even when the contact alone allows a smaller one", () => {
    // Contact geometry determines wiring. Only a bare contact permits resizing.
    const duty = "--iu 800 --um 72.5 --octc --contact ";
    expect(first(duty + "5x2")).toBe("WSLVIII-800/72.5-5x2B");
    expect(first(duty + "5x2B")).toBe("WSLVIII-800/72.5-5x2B");
    expect(first(duty + "6x5")).toBe("WSLIV-800Y/72.5-6x5A");
    expect(first(duty + "6x5B")).toBe("WSLIV-800Y/72.5-6x5B");
    expect(octcContactCode({ ...base, octcContact: "12x11D" }, "wsl")).toBe("12x11");
    expect(octcRoman("Y", "5x2B")).toBe("VIII");
  });

  it("an unreadable --contact is refused, not dropped", () => {
    const r = cli(args("--iu 800 --um 72.5 --octc --contact 6-5"));
    expect(r.code).not.toBe(0);
    expect(r.err + r.out).toContain("--contact must look like 6x5 or 12x11D");
  });
});

describe("ENGINE-6 OCTC auto falls back to the covering Ums when the duty Um has no row", () => {
  const caution = "40.5 kV 级没有满足此工况的型号，开关设备电压已自动提高到 72.5 kV。";
  it.each([
    ["--mva 6.3 --kv 36.75 --tap neutral --winding star --octc --pm 4 --step-pct 2.5", "WSLIV-600Y/72.5-10x9D"],
    ["--mva 16 --kv 35 --tap line --winding delta --octc --pm 4 --step-pct 1.25", "WSLIV-600D/72.5-10x9D"],
    ["--mva 50 --kv 35 --tap neutral --winding star --octc --pm 2 --step-pct 2.5", "WSLIV-1000Y/72.5-6x5B"],
    ["--iu 900 --um 40.5 --octc --pos 5", "WSLIV-1000Y/72.5-6x5B"],
  ])("%s → %s (the cage lock's type)", (argv, want) => {
    const r = cli(args(argv));
    expect(r.code).toBe(0);
    expect(r.out.split(/\r?\n/)[0]).toBe(want);
    expect(r.out).toContain(caution);
    expect(first(`${argv} --structure cage`)).toBe(want);
  });

  it("a duty with a 40.5 row keeps it first and gets no caution", () => {
    const out = selectOltc({ ...base, throughCurrentA: 300, umKv: 40.5, positions: 5 });
    expect(out.ok).toBe(true);
    expect(out.results[0]!.umKv).toBe(40.5);
    expect(out.results.some((r) => r.cautionsEn.some((c) => c.startsWith("No 40.5 kV catalogue model")))).toBe(false);
  });

  it("the caution has every translation", () => {
    expect(translated("No 40.5 kV catalogue model covers this duty; stepped up to Um 72.5 kV.")).toBe(true);
  });
});

describe("ENGINE-7 the drum Y-only line only when the drum fits on Y", () => {
  it("VIII on D (no drum contact) gives the real reason", () => {
    const r = cli(args("--iu 100 --um 40.5 --octc --conn D --pos 6 --series VIII"));
    expect(r.code).not.toBe(0);
    expect(r.err + r.out).not.toContain("drum OCTC is sold for star");
    expect(r.err + r.out).not.toContain("鼓式无载只用于星点");
  });

  it("a drum lock on D at 6 positions (no drum fits on Y either) names no drum", () => {
    const r = cli(args("--iu 800 --um 72.5 --octc --structure drum --pos 6 --conn D --series IV"));
    expect(r.code).not.toBe(0);
    expect(r.err + r.out).not.toContain("鼓式无载只用于星点");
  });

  it("80 MVA 35 kV delta takes the 72.5 cage; the drum only when asked for", () => {
    expect(first("--mva 80 --kv 35 --tap line --winding delta --octc --pm 2 --step-pct 2.5")).toBe(
      "WSLIV-1000D/72.5-6x5B",
    );
    expect(first("--mva 80 --kv 35 --tap line --winding delta --octc --pm 2 --step-pct 2.5 --structure drum")).toBe(
      "WSGII-1000D/40.5-4x5A",
    );
  });

  it("72.5 kV delta has both a reversing and a linear drum", () => {
    expect(first("--iu 800 --um 72.5 --octc --structure drum --pos 5 --conn D")).toBe("WSGII-800D/72.5-4x5A");
    expect(first("--iu 800 --um 72.5 --octc --structure drum --pos 5 --conn Y")).toMatch(/WDG/);
    const duty = { ...base, connection: "D" as const, positions: 5, octcContact: "5x5" };
    expect(selectOltc({ ...duty, preferStructure: "drum" }).results[0]?.model).toBe("WSGIV-800D/72.5-5x5A");
    expect(selectOltc({ ...duty, preferStructure: "cage" }).ok).toBe(false);
  });

  it("the short line has every translation", () => {
    expect(translated("WDG drum-type OCTC is available for star-point (Y) connections only.")).toBe(true);
  });
});

describe("ENGINE-8 the lowest-tap current is not capped at −45%", () => {
  it("maxThroughCurrent uses the whole minus range", () => {
    expect(maxThroughCurrent(270, 16, 0.03)).toBeCloseTo(270 / 0.52, 1);
    expect(Number.isNaN(maxThroughCurrent(270, 40, 0.025))).toBe(true);
  });

  it("±16 × 3% on a 270 A delta winding sizes at least 519 A and CM2I-600 or bigger", () => {
    const r = cli(args("--mva 26.73 --kv 33 --tap line --winding delta --pm 16 --step-pct 3 --reg W"));
    expect(r.code).toBe(0);
    const top = r.out.split(/\r?\n/)[0]!;
    const cur = Number(top.match(/-(\d+)\//)?.[1]);
    expect(cur).toBeGreaterThanOrEqual(600);
    expect(r.out).toContain("最低档 519.2 A");
    expect(r.out).toContain("负分接范围 48% 偏大，最负分接电流达 519.2 A，请核对订货表。");
  });

  const spec = (o: Partial<TransformerSpec>): TransformerSpec => ({
    kind: "two_winding",
    tapPoint: "line_end",
    winding: "delta",
    mva: 26.73,
    tapKv: 33,
    hvKv: 0,
    mvKv: 0,
    minusSteps: 16,
    stepFraction: 0.03,
    safetyK: 1,
    ...o,
  });

  it("deriveDuty refuses a minus range of 100% or more and flags one above 45%", () => {
    const d = deriveDuty(spec({}));
    expect(d.ok).toBe(true);
    expect(d.maxA).toBeGreaterThanOrEqual(519);
    expect(d.cautionsEn).toContain("Negative tapping range (48%) is unusually wide, giving a lowest-tap current of 519.2 A; verify against the order specification.");
    const bad = deriveDuty(spec({ minusSteps: 40, stepFraction: 0.025 }));
    expect(bad.ok).toBe(false);
    expect(bad.errorEn).toBe("Minus range ≥ 100%.");
    expect(deriveDuty(spec({ minusSteps: 8, stepFraction: 0.0125 })).cautionsEn.join(" ")).not.toContain("Negative tapping range");
  });

  it("both notes have every translation", () => {
    expect(translated("Negative tapping range (48%) is unusually wide, giving a lowest-tap current of 519.2 A; verify against the order specification.")).toBe(true);
    expect(translated("Minus range ≥ 100%.")).toBe(true);
  });
});

describe("ENGINE-9 a typed drum contact settles the drum roman", () => {
  it("125 MVA 121 kV ±2, drum, 6x5 → 3xWDGV-800/72.5-6x5B", () => {
    expect(
      first("--mva 125 --kv 121 --tap neutral --winding star --octc --structure drum --pm 2 --contact 6x5"),
    ).toBe("3xWDGV-800/72.5-6x5B");
  });

  it("drum 4x2 at 40.5 → WLGVIII-800/40.5-4x2A", () => {
    expect(first("--iu 800 --um 40.5 --octc --structure drum --pos 2 --phases II --contact 4x2")).toBe(
      "WLGVIII-800/40.5-4x2A",
    );
  });

  it("drum 6x5 at 40.5 → WDGV, not WSGIV", () => {
    expect(first("--iu 800 --um 40.5 --octc --structure drum --pos 5 --contact 6x5")).toBe(
      "3xWDGV-800/40.5-6x5B",
    );
    const out = selectOltc({ ...base, umKv: 40.5, positions: 5, octcContact: "6x5", preferStructure: "drum" });
    expect(out.results.some((r) => r.seriesId === "wsg")).toBe(false);
  });

  it("the roman follows the drum contact", () => {
    expect(octcRoman("Y", "6x5", "auto", "WDG")).toBe("V");
    expect(octcRoman("Y", "4x2", "auto", "WLG")).toBe("VIII");
    expect(octcRoman("Y", "5x5", "auto", "WDG")).toBe("IV");
    // 7 positions: no drum contact covers them.
    expect(octcContactCode({ ...base, positions: 7, octcContact: "6x5" }, "wdg")).toBe("");
  });
});

describe("ENGINE-10 a stress step above the 330 kV-class step is named", () => {
  const argv = "--mva 125 --kv 400 --tap neutral --winding star --reg G --pm 12 --step-pct 1.25";
  it("LI 500 gives DE with the stress caution, not the class caution", () => {
    const r = cli(args(`${argv} --across-li 500`));
    expect(r.out.split(/\r?\n/)[0]).toBe("SHZVIII-400Y/126DE-14273G");
    expect(r.out).not.toContain("分接选择器等级上调一级为 DE");
    expect(r.out).toContain("选择器按给定的调压绕组间耐压定为 DE 级，330 kV 级已上调为 D 级。");
  });

  it("without the stress the class caution stays", () => {
    const r = cli(args(argv));
    expect(r.out.split(/\r?\n/)[0]).toBe("SHZVIII-400Y/126D-14273G");
  });

  it("the stress caution has every translation", () => {
    expect(translated("Selector grade DE selected from the specified across-tap withstand (LI 500 kV; 330 kV class alone gives D).")).toBe(true);
  });
});

describe("ORDERS-11 Turkish 110 kV-class star neutrals take 72.5C (country practice)", () => {
  const tr154 = "--mva 100 --kv 154 --tap neutral --reg G --pm 12 --ust 1111.4";
  it("market TR on a 154 kV neutral gives 72.5C with the practice caution", () => {
    // Engine input: the CLI has no --market since 2.4.0.
    const input = cliToSelectInput(parseCliArgs([...args(tr154), "--no-update-check"]));
    const top = selectOltc({ ...input, market: "TR" }).results[0]!;
    expect(top.model).toBe("CM2III-500Y/72.5C-14273G");
    expect(top.cautionsZh.join("\n")).toContain("按土耳其 110 kV 级惯例，分接选择器等级已自动取 C 级（B 级也满足）。");
  });

  it("no market stays 72.5B", () => {
    expect(first(tr154)).toBe("CM2III-500Y/72.5B-14273G");
  });

  it("the engine reads the market only for Y neutrals of 110 kV class at 72.5", () => {
    const tr: SelectInput = {
      ...base,
      dutyKind: "oltc",
      medium: "oil_vacuum",
      preferVacuum: true,
      regulation: "coarse_fine",
      plusMinusSteps: 12,
      midPositions: 3,
      throughCurrentA: 441,
      stepVoltageV: 1111.4,
      tapWindingKv: 154,
      market: "TR",
    };
    const out = selectOltc(tr);
    expect(out.results[0]!.model).toBe("CM2III-500Y/72.5C-14273G");
    // The B string stays in the list, after the C one and without the caution.
    const models = out.results.map((r) => r.model);
    const b = out.results.find((r) => r.model === "CM2III-500Y/72.5B-14273G");
    expect(b).toBeDefined();
    expect(models.indexOf(b!.model)).toBeGreaterThan(0);
    expect(b!.cautionsEn.some((c) => c.startsWith("Selector grade automatically set to"))).toBe(false);
    expect(selectOltc({ ...tr, market: "IT" }).results[0]!.model).toBe("CM2III-500Y/72.5B-14273G");
    expect(selectOltc({ ...tr, tapWindingKv: 66 }).results[0]!.model).toBe("CM2III-500Y/72.5B-14273G");
    expect(selectOltc({ ...tr, connection: "D" }).results[0]!.model).not.toMatch(/\/72\.5C-/);
    expect(selectOltc({ ...tr, umKv: 126 }).results[0]!.model).toBe("CM2III-500Y/126C-14273G");
  });

  it("the caution has every translation", () => {
    expect(
      translated(
        "Selector grade automatically set to C per Turkish 110 kV neutral practice (grade B also meets the duty).",
      ),
    ).toBe(true);
  });
});

describe("ORDERS-10 replays size on the lowest-tap current when the OS has no Imax", () => {
  it("raises a rated current to the lowest tap", () => {
    expect(osLowestTapCurrent({ iOs: 468.6, mva: 125, kv: 154, conn: "Y", minusSteps: 12, ustV: 1111 })).toBeCloseTo(551.3, 0);
  });

  it("keeps an OS current that is already the lowest-tap figure", () => {
    expect(osLowestTapCurrent({ iOs: 176, mva: 40, kv: 150, conn: "Y", minusSteps: 10, ustV: 1082.5 })).toBeCloseTo(176, 0);
  });

  it("an OS current or Ust from another winding keeps the OS figure", () => {
    expect(osLowestTapCurrent({ iOs: 100, mva: 125, kv: 154, conn: "Y", minusSteps: 12, ustV: 1111 })).toBe(100);
    // 924 V on a 22.4 kV star reads −93% over 13 steps.
    expect(osLowestTapCurrent({ iOs: 128.9, mva: 5, kv: 22.4, conn: "Y", minusSteps: 13, ustV: 924 })).toBe(128.9);
    // A delta's 400 A line current (231 A in the winding).
    expect(osLowestTapCurrent({ iOs: 400, mva: 15.25, kv: 22, conn: "D", minusSteps: 11, ustV: 260 })).toBe(400);
  });

  it("only Turkey goes in as TR", () => {
    expect(osMarket("土耳其")).toBe("TR");
    expect(osMarket("意大利")).toBeUndefined();
  });
});
