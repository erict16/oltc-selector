import { isNetworkLevel, type FaultAmps } from "./shortCircuit";
import { OVERLOAD_SLIP, OVERLOAD_WILD, timesOver } from "./transformer";
import { earthInsulationFor } from "./catalog";
import type { WithstandArgs } from "./insulationReview";
import type { Lang } from "./types";

export type SanityCheckInput = WithstandArgs & {
  kind?: "two_winding" | "auto";
  phases?: "I" | "II" | "III";
  mva?: number;
  hv?: number;
  mv?: number;
  kv?: number;
  iu?: number;
  osImax?: number;
  /** The maximum overload current of a furnace or a rectifier. */
  overload?: number;
  /** On a furnace the maker's own current (`osImax`) may hold the overload: above the calculated one it is no slip. */
  furnace?: boolean;
  /** A furnace's lowest-tap current typed in: nothing says whether the overload is in it. */
  furnaceAmps?: boolean;
  rectifier?: boolean;
  /** The same on a rectifier, which has no usual multiple to tell a network level by. */
  rectifierAmps?: boolean;
  ust?: number;
  pm?: number;
  plus?: number;
  minus?: number;
  stepPct?: number;
  earthUm?: number;
  octc?: boolean;
  /** Engine-derived rated & max current (when capacity path was used). */
  calcRatedA?: number;
  calcMaxA?: number;
  calcStepV?: number | null;
  /** The current safety factor, only where it is one: never the overload of a furnace or a rectifier, which has its own check. */
  k?: number;
  /** Short-circuit rms / peak as stated (kA), and the current it is judged on: no safety factor in it. */
  scKa?: number;
  scPeak?: number;
  fault?: FaultAmps;
  /** Short-circuit impedance, %. */
  zk?: number;
};

export type DataWarning = {
  code:
    | "current_magnitude"
    | "voltage_magnitude"
    | "step_magnitude"
    | "factor_magnitude"
    | "li_below_ac"
    | "a1_above_a"
    | "a_above_earth"
    | "phase_bank_mismatch"
    | "os_current_deviation"
    | "ust_magnitude"
    | "range_over_25pct"
    | "earth_um_withstand_conflict"
    | "auto_ratio_unusual"
    | "short_network_level"
    | "impedance_magnitude"
    | "impedance_unused"
    | "overload_magnitude"
    | "fault_on_typed_current";
  zh: string;
  en: string;
};

/** What cannot be true of any transformer: no type is right on it, and none is shown as having margin. */
export const IMPOSSIBLE: ReadonlySet<DataWarning["code"]> = new Set([
  "current_magnitude", "voltage_magnitude", "step_magnitude", "factor_magnitude", "overload_magnitude", "impedance_magnitude", "li_below_ac", "a1_above_a",
]);

/** Below this no power transformer carries a tap changer: 1 MVA at 110 kV is 5.2 A. */
const LEAST_A = 5;
/** Above this a winding has no tap changer (the largest off-circuit series ends at 6000 A): kVA typed as MVA, or the low-voltage side. */
const MOST_A = 10_000;
/** The highest system voltage in service is 1100 kV, Um 1200. */
const MOST_KV = 1200;
/** Real steps start at about 0.5 %. Below this it is a fraction: 0.0125 for 1.25 %. */
const LEAST_STEP_PCT = 0.2;
/** A safety factor is 1 to about 2. Above this the decimal point is missing: 12 for 1.2. */
const MOST_K = 5;

/**
 * High-precision physics & engineering sanity checks on customer-supplied RFQ / OS
 * parameters. Never alters the selection silently; returns actionable warnings so
 * the AI agent can alert the user before quoting on bad customer data.
 */
export function checkInputSanity(inp: SanityCheckInput): DataWarning[] {
  const out: DataWarning[] = [];

  // 0. The network's fault level given as the current through the switch.
  const auto = inp.kind === "auto";
  const faultA = inp.fault ? (inp.fault.lowest ?? inp.fault.amps) : 0;
  const network = faultA > 0 && isNetworkLevel(faultA, inp.scKa, inp.scPeak);
  const byZk = !!inp.zk && !auto && !!inp.fault?.lowest;
  if (network) {
    const ka = inp.scKa ? `${inp.scKa} kA` : `${inp.scPeak} kA peak`;
    const kaZh = inp.scKa ? `${inp.scKa} kA` : `峰值 ${inp.scPeak} kA`;
    out.push({
      code: "short_network_level",
      zh: `短路电流 ${kaZh} 像是系统短路水平，${byZk ? "没有采用，已改按短路阻抗核对。" : auto ? "没有用来核对，请向变压器厂要流过开关的短路电流。" : "没有用来核对，请填变压器的短路阻抗。"}`,
      en: `${ka} is over 30 times the through-current of ${Math.round(faultA)} A and looks like the network fault level, so it was not used. ${byZk ? "The short circuit was checked from the impedance instead." : auto ? "Ask the transformer maker for the current through the switch." : "The transformer impedance limits the current through the switch: ask for the impedance."}`,
    });
  }

  // IEC 60076-5 starts at 4 %. Under 2 or over 50 the figure is a ratio (0.105) or ohms.
  // Not asked on an autotransformer: its impedance is not used, and the page has no row for it.
  if (inp.zk && !auto && (inp.zk < 2 || inp.zk > 50)) {
    out.push({
      code: "impedance_magnitude",
      zh: `客户数据疑误：短路阻抗 ${inp.zk}% 不合常理，请按铭牌上的百分数填写，例如 10.5。`,
      en: `Possible customer data error: an impedance of ${inp.zk} % is not plausible. Give the percentage on the nameplate, 10.5 for example.`,
    });
  }

  // An impedance that was given and did not count is named, never dropped in silence.
  if (inp.zk) {
    const unused = auto
      ? { zh: "自耦变不能用短路阻抗核对短路电流，请向变压器厂要流过开关的短路电流。",
          en: "The impedance was not used: on an autotransformer the short-circuit current also depends on the networks. Ask the transformer maker for the current through the switch." }
      : inp.scKa && !network
        ? { zh: "已按给出的短路电流核对，短路阻抗没有用到。", en: "The stated short-circuit current was checked; the impedance was not used." }
        : inp.fault && !inp.fault.lowest
          ? { zh: "只知道额定电流，短路阻抗没有用来核对，请补调压范围，或填最负分接电流。",
              en: "The impedance was not used: only the rated current is known. Give the tapping range or the lowest-tap current." }
          : null;
    if (unused) out.push({ code: "impedance_unused", ...unused });
  }

  // The check stands, because dropping it would let a smaller switch through; only its base is open.
  if ((inp.furnaceAmps || inp.rectifierAmps) && byZk && (!inp.scKa || network)) out.push({
    code: "fault_on_typed_current",
    zh: "短路电流按填写的电流算出；如果它是过载电流，结果会偏大，请补充变压器容量。",
    en: "The short-circuit current was worked out from the current entered. If that is the overload, the result is too high: give the transformer capacity.",
  });
  if (inp.furnaceAmps && !network && isNetworkLevel(faultA / 2.5, inp.scKa, inp.scPeak)) out.push({
    code: "fault_on_typed_current",
    zh: `短路电流 ${inp.scKa ? "" : "峰值 "}${inp.scKa || inp.scPeak} kA 可能是系统短路水平，只凭填写的电流分不清，请补充变压器容量。`,
    en: `A short-circuit current of ${inp.scKa || inp.scPeak} kA${inp.scKa ? "" : " peak"} may be the network fault level; the current entered alone cannot tell. Give the transformer capacity.`,
  });
  // A rectifier has no book figure for it: only a moved decimal point is sure to be wrong there.
  const wild = (a: number, calc: number) => inp.rectifier && !inp.furnace ? a >= 0.99 * OVERLOAD_SLIP * calc : a > OVERLOAD_WILD * calc;
  if (inp.overload && inp.calcMaxA && wild(inp.overload, inp.calcMaxA)) out.push({
    code: "overload_magnitude",
    zh: `客户数据疑误：最大过载电流 ${inp.overload} A 是计算电流 ${Math.round(inp.calcMaxA)} A 的 ${timesOver(inp.overload / inp.calcMaxA)} 倍，请核对小数点和单位。`,
    en: `Possible customer data error: a maximum overload current of ${inp.overload} A is ${timesOver(inp.overload / inp.calcMaxA)} times the calculated ${Math.round(inp.calcMaxA)} A. Check the decimal point and the unit.`,
  });

  const volts = [inp.hv, inp.mv, inp.kv].find((v) => v != null && v > MOST_KV);
  if (volts) {
    out.push({
      code: "voltage_magnitude",
      zh: `客户数据疑误：额定电压 ${volts} kV 不合常理，请按 kV 填写，例如 110。`,
      en: `Possible customer data error: a rated voltage of ${volts} kV is not plausible. Give it in kV, 110 for example.`,
    });
  }
  if (inp.stepPct && inp.stepPct > 0 && inp.stepPct < LEAST_STEP_PCT) {
    out.push({
      code: "step_magnitude",
      zh: `客户数据疑误：每级调压 ${inp.stepPct}% 不合常理，请按百分数填写，例如 1.25。`,
      en: `Possible customer data error: a step of ${inp.stepPct} % is not plausible. Give it as a percentage, 1.25 for example.`,
    });
  }
  if (inp.k && inp.k > MOST_K) {
    out.push({
      code: "factor_magnitude",
      zh: `客户数据疑误：电流安全系数 ${inp.k} 不合常理，请核对小数点，例如 1.2。`,
      en: `Possible customer data error: a current safety factor of ${inp.k} is not plausible. Check the decimal point, 1.2 for example.`,
    });
  }

  const amps = inp.iu ?? inp.calcRatedA;
  if (amps && amps > MOST_A && !volts) {
    const a = Math.round(amps);
    out.push({
      code: "current_magnitude",
      zh: `客户数据疑误：电流高达 ${a} A，请核对容量单位（MVA 还是 kVA）、电压和电流。`,
      en: `Possible customer data error: the current is as high as ${a} A. Check the capacity unit (MVA or kVA), the voltage and the current.`,
    });
  }
  // A voltage in volts makes the current small: that one is named already.
  if (amps && amps > 0 && amps < LEAST_A && !volts) {
    const a = Number(amps.toPrecision(2));
    out.push({
      code: "current_magnitude",
      zh: `客户数据疑误：电流只有 ${a} A，请核对容量单位（MVA 还是 kVA）、电压和电流。`,
      en: `Possible customer data error: the current is only ${a} A. Check the capacity unit (MVA or kVA), the voltage and the current.`,
    });
  }

  // 1. LI vs AC swapped (AC >= LI is physically impossible on any insulation distance).
  const pairs: Array<[string, string, number | undefined, number | undefined]> = [
    ["对地绝缘", "earth insulation", inp.earthLi, inp.earthAc],
    ["调压绕组首末端 a", "across-tap (a)", inp.acrossLi, inp.acrossAc],
    ["选择器触头之间 a1", "between selector contacts (a1)", inp.a1Li, inp.a1Ac],
    ["相间 b", "phase-to-phase (b)", inp.bLi, inp.bAc],
    ["粗细调同相 c1", "coarse-fine same-phase (c1)", inp.c1Li, inp.c1Ac],
    ["粗细调相间 c2", "coarse-fine phase-to-phase (c2)", inp.c2Li, inp.c2Ac],
  ];
  for (const [zhName, enName, li, ac] of pairs) {
    if (li != null && li > 0 && ac != null && ac > 0 && ac >= li) {
      out.push({
        code: "li_below_ac",
        zh: `客户数据疑误：${zhName}${/\w$/.test(zhName) ? " " : ""}的工频耐压（${ac} kV）不低于雷电冲击（${li} kV），疑似 LI 与 AC 填反，请向客户核实。`,
        en: `Possible customer data error: ${enName} AC (${ac} kV) ≥ LI (${li} kV). LI and AC may be swapped — verify with the customer.`,
      });
    }
  }

  // 2. a1 (between selector contacts) > a (entire tap winding) is physically impossible.
  if (
    (inp.a1Li && inp.acrossLi && inp.a1Li > inp.acrossLi) ||
    (inp.a1Ac && inp.acrossAc && inp.a1Ac > inp.acrossAc)
  ) {
    out.push({
      code: "a1_above_a",
      zh: "客户数据疑误：选择器触头之间的耐压（a1）高于调压绕组首末端（a），可能填反了，请向客户核实。",
      en: "Possible customer data error: withstand between selector contacts (a1) exceeds across-tap withstand (a). Verify the order sheet.",
    });
  }

  // 3. Across-tap withstand a higher than earth withstand (rare outside series transformers).
  if (
    (inp.acrossLi && inp.earthLi && inp.acrossLi > inp.earthLi) ||
    (inp.acrossAc && inp.earthAc && inp.acrossAc > inp.earthAc)
  ) {
    out.push({
      code: "a_above_earth",
      zh: "客户数据疑误：调压绕组首末端耐压（a）比对地耐压还高，很少见，可能填串了，请向客户核实。",
      en: "Possible customer data error: across-tap withstand (a) exceeds earth withstand. Verify the order sheet columns.",
    });
  }

  // 4. Single-phase vs 3-phase bank MVA / line-vs-phase voltage confusion (3× or √3× ratio).
  if (inp.osImax && inp.osImax > 0 && inp.calcMaxA && inp.calcMaxA > 0 && !(inp.furnace && inp.osImax > inp.calcMaxA)) {
    const ratio = inp.osImax / inp.calcMaxA;
    const near = (x: number, target: number) => Math.abs(x - target) / target <= 0.12;
    if (near(ratio, 3) || near(ratio, 1 / 3)) {
      out.push({
        code: "phase_bank_mismatch",
        zh: `客户数据疑误：给定最大电流 ${inp.osImax} A 与容量推算值 ${Math.round(inp.calcMaxA)} A 相差约 3 倍，极可能是单相容量与三相组容量口径混淆，请先核实。`,
        en: `Possible customer data error: stated Imax (${inp.osImax} A) differs by ~3× from calculated ${Math.round(inp.calcMaxA)} A — likely single-phase vs 3-phase bank MVA confusion.`,
      });
    } else if (near(ratio, Math.SQRT1_2 * Math.SQRT2 * Math.sqrt(3)) || near(ratio, 1 / Math.sqrt(3))) {
      out.push({
        code: "phase_bank_mismatch",
        zh: `客户数据疑误：给定最大电流 ${inp.osImax} A 与容量推算值 ${Math.round(inp.calcMaxA)} A 相差约 √3 倍，疑似相电压与线电压口径混淆，请先核实。`,
        en: `Possible customer data error: stated Imax (${inp.osImax} A) differs by ~√3× from calculated ${Math.round(inp.calcMaxA)} A — likely phase vs line voltage confusion.`,
      });
    } else if (inp.calcRatedA && inp.osImax < inp.calcMaxA * 0.88 && inp.osImax >= inp.calcRatedA * 0.95) {
      out.push({
        code: "os_current_deviation",
        zh: `数据核对提示：客户给的电流 ${inp.osImax} A 接近额定电流（${Math.round(inp.calcRatedA)} A），但明显低于最负分接电流（${Math.round(inp.calcMaxA)} A），请确认客户给的是否为额定电流而非最大通过电流。`,
        en: `Data check: stated current (${inp.osImax} A) is close to rated (${Math.round(inp.calcRatedA)} A) but well below lowest-tap (${Math.round(inp.calcMaxA)} A) — confirm whether the customer gave rated current instead of Imax.`,
      });
    }
  }

  // 5. Total regulation range > 25% (often customer typed total ±10% as per-step 10%).
  if (inp.stepPct && inp.stepPct > 0) {
    const plus = inp.plus ?? inp.pm ?? 0;
    const minus = inp.minus ?? inp.pm ?? 0;
    const maxSide = Math.max(plus, minus);
    if (maxSide > 0 && maxSide * inp.stepPct > 25.5) {
      out.push({
        code: "range_over_25pct",
        zh: `客户数据疑误：单边总调压幅度达 ${(maxSide * inp.stepPct).toFixed(1)}%（${maxSide} 级 × ${inp.stepPct}%），常规变压器罕见超 ±25%，请核实客户是否把总调压范围错填成了每级百分比。`,
        en: `Possible customer data error: one-sided tap range is ${(maxSide * inp.stepPct).toFixed(1)}% (${maxSide} × ${inp.stepPct}%). Check if total range was entered as per-step %.`,
      });
    }
  }

  // 6. Step voltage obvious order-of-magnitude typo (e.g. 1.5 kV typed as 15 V or 15000 V).
  if (!inp.octc && inp.ust && inp.ust > 0) {
    if (inp.ust < 50 || inp.ust > 8000) {
      out.push({
        code: "ust_magnitude",
        zh: `客户数据疑误：级电压 Ust = ${inp.ust} V 超出常规有载开关数量级（通常 100–6000 V），疑似单位（V / kV）或小数点填错，请核实。`,
        en: `Possible customer data error: step voltage Ust = ${inp.ust} V is outside typical OLTC magnitude (100–6000 V). Check V vs kV or decimal point.`,
      });
    }
  }

  // 7. Earth Um vs stated Earth LI/AC mismatch (e.g. Um 72.5 with LI 550).
  if (inp.earthUm && inp.earthUm > 0 && ((inp.earthLi ?? 0) > 0 || (inp.earthAc ?? 0) > 0)) {
    const table = earthInsulationFor(inp.earthUm, !!inp.octc);
    if (table) {
      const liOver = inp.earthLi && inp.earthLi > table.bil * 1.15;
      const acOver = inp.earthAc && inp.earthAc > table.pf * 1.15;
      if (liOver || acOver) {
        out.push({
          code: "earth_um_withstand_conflict",
          zh: `客户数据疑误：指定对地 Um ${inp.earthUm} kV（标准耐压 ${table.pf}/${table.bil} kV）与所填对地耐压（AC ${inp.earthAc ?? "—"} / LI ${inp.earthLi ?? "—"} kV）明显冲突，请向客户核实以哪项为准。`,
          en: `Possible customer data error: stated earth Um ${inp.earthUm} kV (${table.pf}/${table.bil} kV) conflicts with stated earth withstand (AC ${inp.earthAc ?? "—"} / LI ${inp.earthLi ?? "—"} kV). Verify with the customer.`,
        });
      }
    }
  }

  // 8. Autotransformer HV/MV ratio unusual (< 1.05 or > 5 — often tertiary LV voltage entered as MV).
  if (inp.kind === "auto" && inp.hv && inp.hv > 0 && inp.mv && inp.mv > 0) {
    const r = inp.hv / inp.mv;
    if (r < 1.05 || r > 5) {
      out.push({
        code: "auto_ratio_unusual",
        zh: `客户数据疑误：自耦变高/中压变比 ${inp.hv}/${inp.mv} kV（比值 ${r.toFixed(2)}）超出常规范围（1.1–4.5），请核实中压是否误填成了低压第三绕组电压。`,
        en: `Possible customer data error: autotransformer HV/MV ratio ${inp.hv}/${inp.mv} kV (${r.toFixed(2)}) is unusual (typically 1.1–4.5) — check if tertiary LV voltage was entered as MV.`,
      });
    }
  }

  return out;
}

export function formatDataWarnings(warnings: DataWarning[], lang: Lang): string[] {
  return warnings.map((w) => (lang === "zh" ? w.zh : w.en));
}
