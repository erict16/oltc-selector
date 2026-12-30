import { chain, tex } from "./workingMath";
import { describe, expect, it } from "vitest";
import { cliDuty, cliToSelectInput, parseCliArgs } from "./cli";
import { selectOltc } from "./engine";
import { INITIAL_FORM, formSelectInput, pickOctc } from "./formState";
import { LANG_OPTIONS } from "./i18n";
import { WORKING_WORDS, stepName } from "./i18nWorking";
import { formulaLines, formulaSteps, webFormulaSteps } from "./working";

const DUTIES: string[][] = [
  ["--mva", "25", "--kv", "110", "--tap", "neutral", "--reg", "W", "--pm", "8"],
  ["--mva", "40", "--kv", "35", "--tap", "line", "--winding", "delta", "--pm", "8"],
  ["--mva", "63", "--kv", "110", "--tap", "mid", "--pm", "8"],
  ["--kind", "auto", "--mva", "180", "--hv", "220", "--mv", "115", "--tap", "junction", "--pm", "8"],
  ["--kind", "auto", "--mva", "250", "--hv", "220", "--mv", "115", "--tap", "junction", "--regulates", "mv", "--pm", "8"],
  ["--kind", "auto", "--mva", "180", "--hv", "220", "--mv", "115", "--tap", "neutral", "--regulates", "hv", "--pm", "8"],
  ["--kind", "auto", "--mva", "120", "--hv", "230", "--mv", "69", "--tap", "mv-line", "--pm", "8"],
  ["--mva", "25", "--kv", "110", "--tap", "neutral", "--pm", "8", "--k", "1.2", "--basis", "rated"],
  ["--mva", "25", "--kv", "110", "--tap", "neutral", "--pm", "8", "--zk", "10.5"],
  ["--iu", "300", "--kv", "110", "--tap", "neutral", "--ust", "1000", "--pm", "8", "--zk", "8"],
];

function stepsFor(argv: string[]) {
  const args = parseCliArgs(argv);
  const input = cliToSelectInput(args);
  const out = selectOltc(input);
  const primary = out.results[0] ?? null;
  return { steps: formulaSteps(cliDuty(args), input, primary), args, input, primary };
}

describe("计算过程 on the page (formulaSteps)", () => {
  it("gives the same Markdown as before through formulaLines", () => {
    for (const argv of DUTIES) {
      const { steps, args, input, primary } = stepsFor(argv);
      expect(steps.length, argv.join(" ")).toBeGreaterThan(2);
      const md = formulaLines(cliDuty(args), input, primary, false);
      expect(md).toHaveLength(steps.length);
      for (const [i, s] of steps.entries()) expect(md[i]!.startsWith(`**${s.zh}**`)).toBe(true);
    }
  });

  it("names every step, symbol and insulation rule in all six languages", () => {
    for (const argv of DUTIES) {
      for (const s of stepsFor(argv).steps) {
        for (const { id: lang } of LANG_OPTIONS) {
          const name = stepName(lang, s);
          expect(name, `${lang} ${s.id}`).toBeTruthy();
          expect(name).not.toMatch(/\{\w+\}/);
          for (const sym of s.syms ?? []) expect(WORKING_WORDS[lang].syms[sym], `${lang} ${sym}`).toBeTruthy();
        }
      }
    }
  });

  it("explains every symbol of a formula right under it, also one worked out above", () => {
    for (const argv of DUTIES) for (const s of stepsFor(argv).steps) {
      if (!s.rhs || s.rhs.length < 2) continue;
      const used = s.rhs[0]!.replace(/\\(?!delta)[a-z]+|\\,/g, " ").match(/\\delta|[A-Za-z](?:_(?:\{[^}]+\}|[A-Za-z+-]))?/g) ?? [];
      expect(new Set(s.syms), s.id).toEqual(new Set(used));
    }
  });

  it("works the short circuit out from the impedance and checks it against the type", () => {
    const { steps } = stepsFor(DUTIES[8]!);
    expect(steps.find((s) => s.id === "short")!.rhs).toEqual(["\\frac{I_{max}}{u_k}", "\\frac{145.8\\ \\mathrm{A}}{10.5\\,\\%}", "1.39\\ \\mathrm{kA}"]);
    expect(steps.find((s) => s.id === "short_peak")!.rhs!.at(-1)).toBe("3.47\\ \\mathrm{kA}");
    expect(steps.find((s) => s.id === "check")!.rows!.slice(-2).map((r) => r.share)).toEqual([expect.closeTo(1.3885 / 5, 3), expect.closeTo(1.3885 / 5, 3)]);
    expect(stepsFor(DUTIES[9]!).steps.find((s) => s.id === "short")!.syms).toEqual(["I_{max}", "u_k"]);
  });

  it("raises a typed rated current to the lowest tap, and leaves the steps out off circuit", () => {
    const rated = formSelectInput({ ...INITIAL_FORM, currentMode: "current", currentBasis: "rated", safetyK: 1, zkPct: 7, input: { ...INITIAL_FORM.input, throughCurrentA: 524.9 } });
    if (!rated.ok) throw new Error("not sized");
    const steps = formulaSteps(rated.duty, rated.input, selectOltc(rated.input).results[0]!);
    expect(steps.find((s) => s.id === "lowest")!.rhs).toEqual(["\\frac{I_N}{1 - n\\,\\delta}", "\\frac{524.9\\ \\mathrm{A}}{1 - 8 \\times 1.25\\,\\%}", "583.2\\ \\mathrm{A}"]);
    expect(steps.find((s) => s.id === "short")!.rhs!.at(-1)).toBe("8.33\\ \\mathrm{kA}");
    const octc = formSelectInput(pickOctc({ ...INITIAL_FORM, zkPct: 10.5 }));
    if (!octc.ok) throw new Error("not sized");
    const off = formulaSteps(octc.duty, octc.input, selectOltc(octc.input).results[0]!);
    expect(off.map((s) => s.id).filter((id) => id.startsWith("step") || id === "psin")).toEqual([]);
    expect(off.find((s) => s.id === "check")!.rows!.map((r) => r.left.split(" ")[0])).toEqual(["I", "I_k", "i_p"]);
  });

  it("ends each chain in the figure the card shows", () => {
    const { steps } = stepsFor(DUTIES[0]!);
    const lowest = steps.find((s) => s.id === "lowest")!;
    expect(lowest.rhs!.at(-1)).toBe("145.8\\ \\mathrm{A}");
    const check = steps.find((s) => s.id === "check")!;
    expect(check.rows!.map((r) => Math.round(r.share! * 100))).toEqual([42, 40, 17]);
  });

  it("has the same step words keys in every language", () => {
    const keys = Object.keys(WORKING_WORDS.en.steps).sort();
    const syms = Object.keys(WORKING_WORDS.en.syms).sort();
    for (const { id } of LANG_OPTIONS) {
      expect(Object.keys(WORKING_WORDS[id].steps).sort()).toEqual(keys);
      expect(Object.keys(WORKING_WORDS[id].syms).sort()).toEqual(syms);
    }
  });
});

describe("web calculation rendering", () => {
  const delta = ["--mva","25","--kv","110","--winding","delta","--tap","line","--pm","8"];
  function web(argv: string[]) {
    const { args, input, primary } = stepsFor(argv);
    const d = cliDuty(args)!;
    expect(primary, argv.join(" ")).toBeTruthy();
    return webFormulaSteps(d, input, primary!);
  }

  it("hides automatic Y neutral insulation but shows an explicitly stated earth Um", () => {
    for (const index of [0, 5]) {
      const argv = DUTIES[index]!;
      const { steps } = stepsFor(argv);
      expect(steps.at(-1)?.id).toBe("um");
      expect(web(argv)).toEqual(steps.slice(0, -1));
    }
    const statedNeutral = web([...DUTIES[0]!, "--earth-um", "126"]);
    expect(statedNeutral.slice(-2).map((s) => s.id)).toEqual(["um", "check"]);
    expect(statedNeutral.find((s) => s.id === "um")?.equation).toContain("126");
  });

  it("puts the insulation calculation immediately before the final rating check", () => {
    for (const argv of [delta, [...delta, "--earth-um", "145"], ...DUTIES.slice(1, 5), DUTIES[6]!]) {
      expect(web(argv).slice(-2).map((s) => s.id)).toEqual(["um", "check"]);
    }
    const { args, input, primary } = stepsFor(delta);
    const noLoads = { ...input, throughCurrentA: 0, stepVoltageV: 0 };
    const steps = webFormulaSteps(cliDuty(args)!, noLoads, primary!);
    expect(steps.at(-1)?.id).toBe("um");
    expect(steps.some((s) => s.id === "check")).toBe(false);
  });

  it("checks the actual selected rating, including an alternative and a stated class", () => {
    const { args, input, primary } = stepsFor(delta);
    const d = cliDuty(args)!;
    const equation = web(delta).find((s) => s.id === "um")!.equation!;
    for (const value of ["110", "123", "126"]) expect(equation).toContain(value);
    expect(equation).not.toContain("1.04");
    const higher = webFormulaSteps(d, input, { ...primary!, umKv: 170 }).find((s) => s.id === "um")!;
    expect(higher.equation).toContain("170");
    const stated = web([...delta, "--earth-um", "145"]).find((s) => s.id === "um")!.equation!;
    expect(stated).toContain("145");
    expect(stated).not.toContain("1.04");
  });

  it("uses a clean required-class check for both the junction and the MV lead", () => {
    for (const i of [3, 4, 6]) {
      const eq = web(DUTIES[i]!).find((s) => s.id === "um")?.equation ?? "";
      expect(eq).toContain("U_{m,req}");
      expect(eq).not.toContain("\\max(");
    }
  });

  it("renders all steps, checks and symbols in KaTeX with names in all six languages", () => {
    for (const argv of [...DUTIES, delta, [...delta, "--earth-um", "145"]]) {
      for (const step of web(argv)) {
        const expressions = [...(step.syms ?? []), ...(step.rows ?? []).flatMap(r => [r.left, r.right])];
        if (step.lhs || step.equation) expressions.push(chain(step));
        for (const expr of expressions) {
          expect(expr).not.toMatch(/NaN|Infinity|undefined/);
          const html = tex(expr);
          expect(html, expr).not.toMatch(/katex-error|#cc0000/i);
          expect(html).toContain("katex-html");
        }
        for (const { id } of LANG_OPTIONS) {
          expect(stepName(id, step)).not.toMatch(/undefined|NaN|\{\w+\}/);
          for (const sym of step.syms ?? []) expect(WORKING_WORDS[id].syms[sym]).toBeTruthy();
        }
      }
    }
  });
});
