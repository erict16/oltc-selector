import { type DutyBasis } from "./transformer";
import { stepShare } from "./catalog";
import { kaPair, shortRating, thermalLimitKa } from "./shortCircuit";
import type { ModelResult, SelectInput } from "./types";

const round1 = (n: number) => Math.round(n * 10) / 10;
const signedPct = (x: number): string => `${x < 0 ? "\u2212" : "+"}${Math.round(Math.abs(x) * 10000) / 100}%`;

/** One line of the working: a named equation chain, the type check, or the Um rule. */
export type FormulaStepId =
  | "common"
  | "max_stated"
  | "worst"
  | "rated"
  | "lowest_stated"
  | "lowest_held"
  | "lowest_held_mv"
  | "lowest"
  | "overload"
  | "lowest_fault"
  | "duty_rated"
  | "duty_larger"
  | "duty_lowest"
  | "step_stated"
  | "step_jm"
  | "step"
  | "step_worst"
  | "psin"
  | "short"
  | "short_peak"
  | "check"
  | "um";

export interface FormulaStep {
  id: FormulaStepId;
  zh: string;
  en: string;
  /** Equation: lhs = rhs[0] = rhs[1] = …; the last is the result. */
  equation?: string;
  lhs?: string;
  rhs?: string[];
  /** The check: left ≤ right, with the share of the rating used. */
  rows?: { left: string; right: string; share: number | null }[];
  /** Every symbol right of the first equals sign, also one the step above gave: each step reads on its own (2026-12-31). */
  syms?: string[];
  /** Figures the label needs (worst tap, flux). */
  vars?: Record<string, string>;
  /** The insulation rule. */
  um?: {
    rule: "explicit" | "neutral" | "junction" | "line";
    umKv: number;
    mvKv?: number;
    mvClassKv?: number;
    systemKv?: number;
    actualUmKv?: number;
    text: { zh: string; en: string };
  };
}

type Sized = Pick<SelectInput, "throughCurrentA" | "stepVoltageV"> & Partial<Pick<SelectInput, "dutyKind" | "shortKa" | "shortS" | "shortPeakKa" | "shortFrom" | "furnace" | "rectifier">>;
type Rated = Pick<ModelResult, "currentA" | "maxStepVoltageV" | "stepCapacityKva" | "umKv"> & Partial<Pick<ModelResult, "seriesId">>;

/**
 * The working behind a type, step by step: what the MCP gives as Markdown
 * with LaTeX and the page shows folded under the result.
 */
export function formulaSteps(
  d: DutyBasis | null,
  input: Sized,
  r: Rated | null,
): FormulaStep[] {
  const out: FormulaStep[] = [];
  const eq = (
    id: FormulaStepId,
    zh: string,
    en: string,
    lhs: string,
    rhs: string[],
    syms: string[] = [],
    vars?: Record<string, string>,
  ) => out.push({ id, zh, en, lhs, rhs, syms, vars });
  const n = (x: number) => {
    const [i, f] = String(round1(x)).split(".");
    return i!.replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") + (f ? `.${f}` : "");
  };
  const u = (x: number, unit: string) => `${n(x)}\\ \\mathrm{${unit}}`;
  const pct = (x: number) => `${Math.round(x * 1e4) / 100}\\,\\%`;
  if (d?.ok && d.ratedA > 0) {
    const c = d.calc;
    if (d.common) {
      const k = d.common;
      eq("common", "公共绕组电流", "Common-winding current", "I_c", ["I_{MV} - I_{HV}", `${u(k.mvA, "A")} - ${u(k.hvA, "A")}`, u(d.ratedA, "A")], ["I_{MV}", "I_{HV}"]);
      if (d.maxRule === "stated") eq("max_stated", "最大电流", "Maximum current", "I_{max}", ["I_{OS}", u(d.maxA, "A")], ["I_{OS}"]);
      else {
        const tap = signedPct(k.worstTap);
        const flux = String(Math.round(k.fluxFactor * 100));
        eq("worst", `最不利档 ${tap}，磁通 ${flux} %`, `Worst tap ${tap}, flux ${flux} %`, "I_{max}", [u(d.maxA, "A")], [], { tap, flux });
      }
    } else if (c && c.mva > 0) {
      const div = d.currentDivisor === "three" ? "3" : "\\sqrt{3}";
      eq("rated", "额定电流", "Rated current", "I_N", [`\\frac{S}{${div}\\,U}`, `\\frac{${c.singleUnit ? `3 \\times ${u((c.mva * 1000) / 3, "kVA")}` : u(c.mva * 1000, "kVA")}}{${div} \\times ${u(d.currentKv, "kV")}}`, u(d.ratedA, "A")], ["S", "U"]);
      if (d.maxRule === "stated") eq("lowest_stated", "最负分接电流", "Lowest-tap current", "I_{max}", ["I_{OS}", u(d.maxA, "A")], ["I_{OS}"]);
      else if (d.junctionMv?.held === "mv")
        eq("lowest_held_mv", "最负分接电流（中压不变，各档相同）", "Lowest-tap current (MV held: same on every tap)", "I_{max}", ["I_N", u(d.maxA, "A")], ["I_N"]);
      else if (d.junctionMv)
        eq("lowest_held", "最负分接电流（高压不变，各档相同）", "Lowest-tap current (HV held: same on every tap)", "I_{max}", ["I_N", u(d.maxA, "A")], ["I_N"]);
      else if (c.maxStepFraction != null && c.minusSteps > 0)
        eq(
          "lowest",
          "最负分接电流",
          "Lowest-tap current",
          "I_{max}",
          [
            "\\frac{I_N}{1 - n\\,\\delta}",
            `\\frac{${u(d.ratedA, "A")}}{1 - ${c.minusSteps} \\times ${pct(c.maxStepFraction)}}`,
            u(d.maxA, "A"),
          ],
          ["I_N", "n", "\\delta"],
        );
    }
  }
  // Typed amps have no capacity to start from; with an overload beside them they show how the two were weighed.
  const fromA = d?.ok ? (d.ratedA > 0 ? d.ratedA : d.typedA) : undefined;
  if (d?.ok && fromA) {
    // A furnace's overload is its own step, never called the lowest-tap current.
    const by = d.sizedOn.current;
    // Given as a multiple it is the one factor: no step of its own, and no larger of two.
    const times = by === "overload" ? d.overloadTimes : undefined, rated = d.currentBasis === "rated", of = rated ? "I_N" : "I_{max}";
    if (times) eq(rated ? "duty_rated" : "duty_lowest", "选型电流", "Selection current", "I", [`m\\,${of}`, `${+times.toFixed(3)} \\times ${u(d.dutyA / times, "A")}`, u(d.dutyA, "A")], ["m", of]);
    else if (d.overloadA && by === "overload") eq("overload", "最大过载电流", "Maximum overload current", "I_{ov}", [u(d.overloadA, "A")]);
    const top = by === "overload" ? "I_{ov}" : "I_{max}";
    // Turned from a capacity into rated amps: the order's own maximum is still the larger one.
    if (d.typedA && d.maxRule === "stated" && !d.sizedOn.withK) eq("lowest_stated", "最负分接电流", "Lowest-tap current", "I_{max}", ["I_{OS}", u(d.dutyA, "A")], ["I_{OS}"]);
    // Waiting for its 过载倍数 a furnace or a rectifier has no safety factor either: its 1.2 stands for the rise to the lowest tap, and goes by no name the page has no row for.
    const named = !(input.furnace || input.rectifier) || !!d.overloadA, k = named ? "k" : `${d.safetyK}`, kName = named ? ["k"] : [];
    if (times) { /* said above */ }
    else if (d.currentBasis === "rated" && !d.sizedOn.withK)
      eq("duty_larger", "选型电流（取大值）", "Selection current (the larger)", "I", [`\\max(${k}\\,I_N,\\ ${top})`, `\\max(${d.safetyK} \\times ${u(fromA, "A")},\\ ${u(d.dutyA, "A")})`, u(d.dutyA, "A")], [...kName, "I_N", top]);
    else if (d.currentBasis === "rated") eq("duty_rated", "选型电流", "Selection current", "I", [`${k}\\,I_N`, `${d.safetyK} \\times ${u(fromA, "A")}`, u(d.dutyA, "A")], [...kName, "I_N"]);
    else if (d.safetyK !== 1) eq("duty_lowest", "选型电流", "Selection current", "I", [`k\\,${top}`, `${d.safetyK} \\times ${u(d.dutyA / d.safetyK, "A")}`, u(d.dutyA, "A")], ["k", top]);
  }
  // Off circuit nothing rates the step voltage or the step capacity.
  const octc = input.dutyKind === "octc";
  const c = d?.ok ? d.calc : undefined;
  if (octc) {
    /* no step to work out */
  } else if (d?.ok && d.stepV != null && c && !d.common) {
    const jm = d.junctionMv;
    if (c.stepRule === "stated") eq("step_stated", "级电压", "Step voltage", "U_{st}", ["U_{st,OS}", u(d.stepV, "V")], ["U_{st,OS}"]);
    else if (jm?.held === "mv") {
      // MV-line taps, HV on the range: r = 1, so no ratio in the chain.
      const mv = round1((c.stepBaseV * Math.sqrt(3)) / 1000);
      eq(
        "step_jm",
        "最大级电压（变磁通，最高档）",
        "Largest step voltage (variable flux, top tap)",
        "U_{st}",
        [
          "\\frac{U_{MV}}{\\sqrt{3}}\\,\\frac{1 + x_+}{N}\\left(\\frac{1}{1 - x_-} - \\frac{1}{1 + x_+}\\right)",
          `\\frac{${u(mv, "kV")}}{\\sqrt{3}} \\times \\frac{${Math.round((1 + jm.xPlus) * 1e4) / 1e4}}{${jm.steps}} \\left(\\frac{1}{${Math.round((1 - jm.xMinus) * 1e4) / 1e4}} - \\frac{1}{${Math.round((1 + jm.xPlus) * 1e4) / 1e4}}\\right)`,
          u(d.stepV, "V"),
        ],
        ["U_{MV}", "x_+", "x_-", "N"],
      );
    } else if (jm) {
      const mv = round1((c.stepBaseV * Math.sqrt(3)) / 1000);
      eq(
        "step_jm",
        "最大级电压（变磁通，最高档）",
        "Largest step voltage (variable flux, top tap)",
        "U_{st}",
        [
          "\\frac{U_{MV}}{\\sqrt{3}}\\,(1 + x_+)\\,\\frac{r}{N}\\left(\\frac{1}{1 - x_-} - \\frac{1}{1 + x_+}\\right)",
          `\\frac{${u(mv, "kV")}}{\\sqrt{3}} \\times ${Math.round((1 + jm.xPlus) * 1e4) / 1e4} \\times \\frac{${Math.round(jm.r * 1000) / 1000}}{${jm.steps}} \\left(\\frac{1}{${Math.round((1 - jm.xMinus) * 1e4) / 1e4}} - \\frac{1}{${Math.round((1 + jm.xPlus) * 1e4) / 1e4}}\\right)`,
          u(d.stepV, "V"),
        ],
        ["U_{MV}", "x_+", "x_-", "r", "N"],
      );
    } else if (c.stepFraction != null) {
      const star = d.currentDivisor !== "three";
      const kv = round1((star ? c.stepBaseV * Math.sqrt(3) : c.stepBaseV) / 1000);
      eq(
        "step",
        "级电压",
        "Step voltage",
        "U_{st}",
        star
          ? ["\\frac{U}{\\sqrt{3}}\\,\\delta", `\\frac{${u(kv, "kV")}}{\\sqrt{3}} \\times ${pct(c.stepFraction)}`, u(d.stepV, "V")]
          : ["U\\,\\delta", `${u(kv, "kV")} \\times ${pct(c.stepFraction)}`, u(d.stepV, "V")],
        ["U", "\\delta"],
      );
    }
  } else if (d?.ok && d.stepV != null && d.common) {
    eq("step_worst", "最不利档级电压", "Step voltage at the worst tap", "U_{st}", [u(d.stepV, "V")]);
  }
  const I = input.throughCurrentA;
  const U = octc ? 0 : input.stepVoltageV;
  const P = (U * I) / 1000;
  if (I > 0 && U > 0) eq("psin", "级容量", "Step capacity", "P_{st}", ["U_{st}\\,I", `${u(U, "V")} \\times ${u(I, "A")}`, u(P, "kVA")], ["U_{st}", "I"]);
  const kA = input.shortKa;
  const peak = input.shortPeakKa;
  const own = r?.seriesId && (kA || peak) ? shortRating(r.seriesId, r.currentA) : null;
  const inKa = (x: string) => `${x}\\ \\mathrm{kA}`;
  // Digits enough to show which side of the limit it is on.
  const [thermal, thermalTop] = kaPair(kA ?? 0, own ? thermalLimitKa(own, input.shortS) : null);
  const [dynamic, dynamicTop] = kaPair(peak ?? 0, own ? own.peakKa : null);
  if (kA && input.shortFrom) {
    const { zkPct, amps, raised, peakStated } = input.shortFrom;
    // Beside the order's own maximum the calculated one needs a name of its own.
    const at = raised?.beside ? "I_{cal}" : "I_{max}";
    if (raised)
      eq(raised.beside ? "lowest_fault" : "lowest", raised.beside ? "计算的最负分接电流（核对短路用）" : "最负分接电流", raised.beside ? "Calculated lowest-tap current (for the short circuit)" : "Lowest-tap current", at,
        ["\\frac{I_N}{1 - n\\,\\delta}", `\\frac{${u(raised.ratedA, "A")}}{1 - ${raised.steps} \\times ${pct(raised.fraction)}}`, u(amps, "A")],
        ["I_N", "n", "\\delta"]);
    const s = String(input.shortS ?? 3);
    eq("short", `短路电流（持续 ${s} 秒）`, `Short-circuit current (for ${s} s)`, "I_k", [`\\frac{${at}}{u_k}`, `\\frac{${u(amps, "A")}}{${zkPct}\\,\\%}`, inKa(thermal)], [at, "u_k"], { s });
    if (peak && !peakStated) eq("short_peak", "短路电流峰值", "Short-circuit peak", "i_p", ["2.5\\,I_k", `2.5 \\times ${inKa(thermal)}`, inKa(dynamic)], ["I_k"]);
  }
  if (r) {
    // The two limits already hold the furnace share: say so beside the symbol.
    const cut = stepShare(input) < 1 ? `${stepShare(input)}\\,` : "";
    const rows: NonNullable<FormulaStep["rows"]> = [];
    const share = (a: number, b: number) => (b > 0 ? a / b : null);
    if (I > 0) rows.push({ left: `I = ${u(I, "A")}`, right: `I_{um} = ${u(r.currentA, "A")}`, share: share(I, r.currentA) });
    if (U > 0 && r.maxStepVoltageV)
      rows.push({ left: `U_{st} = ${u(U, "V")}`, right: `${cut}U_{im} = ${u(r.maxStepVoltageV, "V")}`, share: share(U, r.maxStepVoltageV) });
    if (I > 0 && U > 0 && r.stepCapacityKva)
      rows.push({ left: `P_{st} = ${u(P, "kVA")}`, right: `${cut}P_{StN} = ${u(r.stepCapacityKva, "kVA")}`, share: share(P, r.stepCapacityKva) });
    if (kA && own) rows.push({ left: `I_k = ${inKa(thermal)}`, right: `I_{th} = ${inKa(thermalTop!)}`, share: share(kA, thermalLimitKa(own, input.shortS)) });
    if (peak && own) rows.push({ left: `i_p = ${inKa(dynamic)}`, right: `i_{p,max} = ${inKa(dynamicTop!)}`, share: share(peak, own.peakKa) });
    if (rows.length)
      out.push({ id: "check", zh: "校核", en: "Check against the type", rows, syms: rows.map((x) => x.right.replace(cut, "").split(" ")[0]!) });
  }
  if (d?.ok) {
    const base = { umKv: d.umKv };
    const um: NonNullable<FormulaStep["um"]> =
      d.umRule === "explicit"
        ? { ...base, rule: "explicit", text: { zh: `Um ${d.umKv} kV（指定）`, en: `Um ${d.umKv} kV (stated)` } }
        : d.umRule === "neutral_assumed" || d.umRule === "neutral_full"
          ? { ...base, rule: "neutral", text: { zh: `中性点 Um ${d.umKv} kV`, en: `neutral Um ${d.umKv} kV` } }
          : d.junctionUm
            ? {
                ...base,
                rule: "junction",
                mvKv: d.junctionUm.mvKv,
                mvClassKv: d.junctionUm.mvClassKv,
                text: {
                  zh: `串联中压端按中压 ${d.junctionUm.mvKv} kV（${d.junctionUm.mvClassKv} kV 级），至少 170 kV、不超过高压等级，取 ${d.umKv} kV 级`,
                  en: `series winding MV end: MV ${d.junctionUm.mvKv} kV is class ${d.junctionUm.mvClassKv} kV; at least 170 kV, not above the HV class, so ${d.umKv} kV`,
                },
              }
            : {
                ...base,
                rule: "line",
                systemKv: d.umSystemKv,
                actualUmKv: d.actualUmKv,
                text: {
                  zh: `${d.umSystemKv} kV 系统，Um ${d.actualUmKv} kV，取 ${d.umKv} kV 级`,
                  en: `${d.umSystemKv} kV system, Um ${d.actualUmKv} kV, so class ${d.umKv} kV`,
                },
              };
    out.push({ id: "um", zh: "对地绝缘", en: "Insulation to earth", um });
  }
  return out;
}

/** Web-only presentation. Automatic Y neutral stays concise; explicit earth Um,
 * D / line-end / mid-winding, and autotransformer taps show the insulation check. */
export function webFormulaSteps(
  d: DutyBasis,
  input: Sized,
  model: Rated,
): FormulaStep[] {
  const steps = formulaSteps(d, input, model).filter((s) => !s.um);
  if (!d.ok || (d.connection === "Y" && d.umRule !== "explicit")) return steps;

  const tc = "U_{m,TC}";
  const rating = '\\htmlClass{wk-res}{' + model.umKv + '\\ \\mathrm{kV}}';
  const kv = (v: number) => String(v) + '\\ \\mathrm{kV}';
  const required = "U_{m,req}";
  let equation: string;
  let syms: string[];
  if (d.umRule === "explicit" && !d.earthFromTests) {
    equation = '{U_{m,OS} = ' + kv(d.umKv) + '} \\le {' + tc + ' = ' + rating + '}';
    syms = ["U_{m,OS}", tc];
  } else if (d.umRule === "auto_hv" || d.earthFromTests) {
    equation = '{' + required + ' = ' + kv(d.umKv) + '} \\le {' + tc + ' = ' + rating + '}';
    syms = [required, tc];
  } else {
    if (![d.umSystemKv, d.actualUmKv].every(Number.isFinite)) return steps;
    equation = '{U = ' + kv(d.umSystemKv) + '} \\Rightarrow {U_m = ' + kv(d.actualUmKv) +
      '} \\le {' + tc + ' = ' + rating + '}';
    syms = ["U", "U_m", tc];
  }
  // Keep the comparison with the chosen type as the final step.
  const check = steps.findIndex((s) => s.id === "check");
  steps.splice(check < 0 ? steps.length : check, 0, {
    id: "um", zh: "对地绝缘", en: "Insulation to earth", equation, syms,
  });
  return steps;
}

export function formulaLines(
  d: DutyBasis | null,
  input: Sized,
  r: Rated | null,
  en: boolean,
): string[] {
  // Markdown with LaTeX (2026-12-19 Eric: 要 md 里专业的 LaTeX 公式): a bold
  // name, then the formula as a display equation with the figures put in.
  return formulaSteps(d, input, r).map((s) => {
    const name = en ? s.en : s.zh;
    if (s.um) return en ? `**${name}**: ${s.um.text.en}` : `**${name}**：${s.um.text.zh}`;
    if (s.rows) {
      const rows = s.rows.map((x) => {
        const op = x.share != null && x.share > 1 ? ">" : "\\le";
        return `${x.left} &${op} ${x.right}${x.share != null ? `\\quad(${Math.round(x.share * 100)}\\,\\%)` : ""}`;
      });
      return `**${name}**\n$$\\begin{aligned}${rows.join(" \\\\ ")}\\end{aligned}$$`;
    }
    return `**${name}**\n$$${[s.lhs, ...s.rhs!].join(" = ")}$$`;
  });
}
