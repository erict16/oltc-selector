import { describe, expect, it } from "vitest";
import { cliDuty, cliToSelectInput, parseCliArgs } from "./cli";
import { selectOltc } from "./engine";
import { checkInputSanity, formatDataWarnings, IMPOSSIBLE } from "./inputSanity";
import { localizeNote } from "./noteI18n";
import { dutyCautions } from "./transformer";

const duty = (line: string) => {
  const args = parseCliArgs(line.split(" "));
  return { out: selectOltc(cliToSelectInput(args), true), duty: cliDuty(args)! };
};

describe("what the card says at the edges (53 duties run through the page, 2026-12-30)", () => {
  it("shows the current limit its own sentence names", () => {
    const over = duty("--octc --mva 360 --kv 35 --winding star --tap neutral --pm 2 --step-pct 2.5").out;
    expect(over.errorsEn[0]).toContain("WSL series maximum (4000 A)");
    expect(over.limits?.current).toBe(4000);
    const between = duty("--octc --mva 200 --kv 35 --winding star --tap neutral --pm 2 --step-pct 2.5").out;
    expect(between.errorsEn[0]).toContain("max 3000 A");
    expect(between.limits?.current).toBe(3000);
  });

  it("names one neutral class, that of the type", () => {
    const { out, duty: d } = duty("--octc --mva 160 --kv 35 --winding star --tap neutral --pm 2 --step-pct 2.5");
    expect(out.results[0]!.umKv).toBe(72.5);
    expect(d.umKv).toBe(40.5);
    const said = dutyCautions(d, 72.5);
    expect(said.zh.join()).not.toContain("40.5");
    expect(said.zh).toContain("未填中性点绝缘强度，自动按开关设备电压 72.5 kV 填入。");
    expect(said.en).toContain("Neutral insulation to earth not specified; Um 72.5 kV selected automatically.");
    // A type at the assumed class keeps the line as it is.
    expect(dutyCautions(d, 40.5).zh).toBe(d.cautionsZh);
  });

  it("names the distance that is too high, with a limit that does give a type", () => {
    const at = (c1: number) => duty(`--mva 25 --kv 110 --winding star --tap neutral --pm 8 --step-pct 1.25 --reg coarse_fine --c1-li ${c1}`).out;
    const no = at(900);
    expect(no.ok).toBe(false);
    const top = Number(no.errorsZh[0]!.match(/^c1 要求雷电 900 kV，超过此工况可选的最高值（雷电 (\d+) \//)![1]);
    expect(at(top).ok).toBe(true);
    expect(at(top + 1).ok).toBe(false);
  });

  it("asks about a current no tap changer carries", () => {
    const codes = (x: Parameters<typeof checkInputSanity>[0]) => checkInputSanity(x).map((w) => w.code);
    expect(codes({ calcRatedA: 0.0525 })).toEqual(["current_magnitude"]);
    expect(codes({ iu: 0.4 })).toEqual(["current_magnitude"]);
    expect(codes({ calcRatedA: 5.25 })).toEqual([]);
    expect(IMPOSSIBLE.has("current_magnitude")).toBe(true);
  });

  it("says every one of these in the other languages too", () => {
    const warnings = checkInputSanity({
      calcRatedA: 0.05, bLi: 250, bAc: 300, earthLi: 95, earthAc: 250, earthUm: 40.5, acrossLi: 150, a1Li: 300, c2Li: 1, c2Ac: 2,
      c1Li: 1, c1Ac: 2, ust: 9000, pm: 8, stepPct: 12.5, kind: "auto", hv: 220, mv: 210,
    });
    const more = [{ osImax: 300, calcMaxA: 100 }, { osImax: 173, calcMaxA: 100 }, { osImax: 85, calcMaxA: 100, calcRatedA: 85 }].flatMap(checkInputSanity);
    const said = [...formatDataWarnings([...warnings, ...more], "en"), "Stated c1 (LI 700 kV) is above the highest available for this duty (LI 660 / AC 230 kV). Contact engineering."];
    expect(new Set([...warnings, ...more].map((w) => w.code)).size).toBe(10);
    for (const line of said) for (const lang of ["vi", "es", "tr", "id"] as const) {
      const text = localizeNote(line, lang);
      expect(text, `${lang}: ${line}`).not.toBe(line);
      expect(text).not.toMatch(/undefined|Possible customer/);
    }
  });
});
