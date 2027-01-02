/**
 * Transformer → OLTC duty.
 *
 * The engine only knows Y/D, Iu, Um and Ust. Getting those right needs the
 * transformer kind and where the tap changer sits; the kV on the tapped
 * winding alone is not enough. 2026-10-27: a 225/115/35 kV autotransformer
 * tapped at the series/common junction was sized from 115 kV as
 * CV2III-600D/126. The right answer is 3×SHZVI-600/252D-10193W: the switch takes
 * the HV system's insulation, and compound types are out.
 */
import {
  iecUmFromRatedKv,
  maxThroughCurrent,
  catalogueUmFromRatedKv,
  catalogueClassOfUm,
} from "./deriveUm";
import type { Connection, PhaseCode } from "./types";

export type TransformerKind = "two_winding" | "auto";

/**
 * Where the OLTC sits.
 * - neutral: star point of a star winding. On an autotransformer the
 *   regulating winding sits at the neutral end of the common winding
 *   (variable flux); it carries the common-winding current and takes one
 *   three-phase star-point switch.
 * - line_end: line end of the tapped winding (star or delta).
 * - winding_mid: middle of the tapped winding (star or delta; the OS
 *   form "star middle" / "delta middle"). Same current and step voltage as
 *   the line end; the insulation to earth is at most the line end's (the
 *   selecting guide's 132 kV delta "in the center": Um 170 as at the line
 *   end, set by the test voltages). Default: the line-end class.
 * - auto_junction: autotransformer, series winding at its MV end (before the junction);
 *   carries the series (HV) current.
 * - auto_mv_line: autotransformer, in the MV line after the junction; carries MV current.
 */
export type TapPoint = "neutral" | "line_end" | "winding_mid" | "auto_junction" | "auto_mv_line";

export type WindingConnection = "star" | "delta";

export const TAP_POINTS_FOR: Record<TransformerKind, readonly TapPoint[]> = {
  two_winding: ["neutral", "winding_mid", "line_end"],
  auto: ["auto_junction", "auto_mv_line", "neutral"],
};

/** Autotransformer, neutral-end taps: the voltage the ± range is written on. */
export type RegulatedSide = "hv" | "mv";

/**
 * Two-winding tap point after the winding changes. Delta has no neutral, so
 * a neutral moves to the line end and `forced` remembers that the move was
 * ours. Back to star undoes it; a line end the user picked stays.
 * 2026-11-01: star neutral → delta → star used to keep the line end, and
 * 25 MVA 110 kV went from CV2III-350Y/72.5 to CV2III-350D/126 unannounced.
 */
export function tapAfterWinding(
  winding: WindingConnection,
  tapPoint: TapPoint,
  forced: boolean,
): { tapPoint: TapPoint; forced: boolean } {
  if (winding === "delta") {
    return tapPoint === "neutral"
      ? { tapPoint: "line_end", forced: true }
      : { tapPoint, forced };
  }
  return forced && tapPoint === "line_end"
    ? { tapPoint: "neutral", forced: false }
    : { tapPoint, forced: false };
}

export interface TransformerSpec {
  kind: TransformerKind;
  tapPoint: TapPoint;
  /** Two-winding only. An autotransformer is star (YNa0). */
  winding: WindingConnection;
  /** Switch phases, when known (capacity mode warns on I / II). */
  phases?: PhaseCode;
  /** True when a single-phase unit rating from a tender line was already scaled ×3 to 3-phase bank MVA. */
  singlePhaseMvaScaled?: boolean;
  /** The form's single-phase transformer: `mva` is three times the unit entered. */
  singleUnit?: boolean;
  mva: number;
  /** Two-winding: rated kV of the tapped winding. */
  tapKv: number;
  /** Autotransformer: HV and MV rated kV. */
  hvKv: number;
  mvKv: number;
  minusSteps: number;
  /** Plus steps, when the range is uneven. Unset = same as minus. */
  plusSteps?: number;
  /**
   * Autotransformer: which voltage carries the ± range (the other one stays
   * constant). Unset = HV at the neutral and junction; MV-line taps vary flux
   * only when this says HV.
   */
  regulates?: RegulatedSide;
  /** Step as a fraction (0.0125). Null when not given. */
  stepFraction: number | null;
  /**
   * The step % was stated (typed, picked or read), not the 1.25 % default.
   * A defaulted step yields to the step a stated Ust implies (ENGINE-12).
   */
  stepFractionStated?: boolean;
  /** Current safety factor ≥ 1. */
  safetyK: number;
  /**
   * Which current the safety factor multiplies: the lowest-tap through
   * current (default) or the rated current (2026-12-11 Eric: "按额定 ×
   * 安全系数" as an option, sized on that alone).
   */
  currentBasis?: CurrentBasis;
  /**
   * OLTC insulation to earth as a catalogue Um class, when the OS or the
   * transformer maker states it. Undefined = rule below.
   */
  earthUmKv?: number;
  /** A single test sets a minimum, never evidence for lowering the automatic class. */
  earthFromTests?: "partial" | "derived";
  /**
   * Max through-current the OS / maker states (A). Some OS forms stop at
   * about −5/−6% (maximum-current tapping): 63 MVA 115 kV ±9×1.78% says
   * 334 A, not the full-range 376.6 A, and CVIII-350Y is right there
   * (2026-11-04 audit D1). Floored at the rated current.
   */
  statedMaxA?: number;
  /** A furnace transformer (电炉变): a greatest current above the calculated one is no slip, and no base for a fault. */
  furnace?: boolean;
  /** A rectifier transformer (整流变): only what its overload is asked about differs. */
  rectifier?: boolean;
  /**
   * Maximum overload current of a furnace or a rectifier (A). The switch is sized on it, never
   * below the calculated lowest-tap current or the maker's own (`statedMaxA`);
   * a short circuit has nothing to do with it.
   */
  overloadA?: number;
  /** Where the overload was given as a multiple of the sizing current: for the words and the working only. */
  overloadTimes?: number;
  /**
   * Step voltage the OS / maker states (V). A floor over the derived Ust:
   * star forms often write the line value (√3 × the phase step), and an
   * autotransformer's extreme tap can sit above nominal (audit D3, D5).
   */
  statedStepV?: number;
  /**
   * Country of the installation (ISO code). Neutral insulation follows country
   * practice, not voltage: Italy takes the line class, Turkey 126 on 220 kV
   * class and above (audit UM-2). Unset = the voltage rule alone.
   */
  market?: string;
}

export type CurrentBasis = "lowest_tap" | "rated";

export type UmRule =
  | "explicit"
  | "line"
  | "neutral_full"
  | "neutral_assumed"
  | "auto_hv";

export const AUTO_MV_UM_FLOOR = 170;

export interface DutyBasis {
  ok: boolean;
  errorZh?: string;
  errorEn?: string;
  /** The data is fine but the voltage is above every catalogue class. */
  outside?: true;
  /** Engine connection: Y = common star point, D = no common star point. */
  connection: Connection;
  /** Voltage whose system Um sets the switch insulation (kV). */
  umSystemKv: number;
  /** IEC 60038 Um of that system, before any catalogue snap. */
  actualUmKv: number;
  /** Catalogue Um class sent to the engine. */
  umKv: number;
  umRule: UmRule;
  earthFromTests?: "partial" | "derived";
  /** With a stated Um: the class the winding voltage alone would give. */
  ruleUmKv?: number;
  /** Required line potential, distinct from the preferred neutral class. */
  systemFloorKv?: number;
  /** True when Um rests on an assumption the user must confirm. */
  umAssumed: boolean;
  /** Rated current through the tap changer (A). */
  ratedA: number;
  /** At the lowest tap: calculated, or the OS Imax. Never an overload. */
  maxA: number;
  /** The lowest-tap (auto: worst-tap) current worked out from the capacity, whatever the order's maximum says: a fault does not know a load limit. */
  calcMaxA: number;
  furnace?: true;
  /** Furnace, rectifier: the overload the switch is sized on, raised to the calculated or the maker's current if it was below. */
  overloadA?: number;
  /** Where the overload was given as a multiple of the sizing current: for the words and the working only. */
  overloadTimes?: number;
  /** A typed current with an overload beside it: what the working starts from. */
  typedA?: number;
  /** full_range: I/(1−n·s) over the whole minus range. stated: OS Imax. */
  maxRule: "full_range" | "stated";
  /** The current the factor multiplies. */
  currentBasis: CurrentBasis;
  /** Safety factor used. */
  safetyK: number;
  /** The current that decided dutyA, and whether the factor is in it. */
  sizedOn: { current: "rated" | "lowest" | "overload"; withK: boolean };
  /** What the engine sizes against (`sizingCurrent`). */
  dutyA: number;
  /** Voltage (kV, line) the current formula uses. */
  currentKv: number;
  /** Current divisor: √3 (line current) or 3 (delta phase current). */
  currentDivisor: "sqrt3" | "three";
  /**
   * Autotransformer neutral end: the switch carries the common-winding
   * current, MV line current minus HV line current.
   */
  common?: {
    hvA: number;
    mvA: number;
    regulates: RegulatedSide;
    /** Tap where current and Ust peak, as a signed fraction of that voltage. */
    worstTap: number;
    /** Core flux at that tap over rated. */
    fluxFactor: number;
  };
  stepV: number | null;
  /** The figures behind ratedA, maxA and stepV, for showing the working. */
  /** Junction tap: Um from the MV class, at least 170 (formulas say so). */
  junctionUm?: { mvKv: number; mvClassKv: number };
  calc?: {
    mva: number;
    /** `mva` is three times one single-phase unit. */
    singleUnit?: boolean;
    minusSteps: number;
    /** Step fraction maxA was taken on (null: no range, or OS Imax). */
    maxStepFraction: number | null;
    /** Voltage per step 1.0 (V): line/√3, or line for a delta winding. */
    stepBaseV: number;
    stepFraction: number | null;
    /** stated: the OS Ust was the larger and was used as it is. */
    stepRule: "derived" | "stated";
  };
  /**
   * Variable flux with one voltage held, the figures behind stepV: series
   * winding's MV end with MV on the range (held hv, r = HV/MV), or a tap
   * winding in the MV line with HV on the range (held mv, r = 1).
   */
  junctionMv?: { r: number; xPlus: number; xMinus: number; steps: number; held: "hv" | "mv" };
  /** Autotransformer tap off the neutral, Ust from the rated tap (none given). */
  autoStepEstimate?: boolean;
  /** Compound (CV/CV2/SV) excluded. */
  combinedOnly: boolean;
  cautionsZh: string[];
  cautionsEn: string[];
}

const SQRT3 = Math.sqrt(3);

const fail = (zh: string, en: string, outside?: true): DutyBasis => ({
  ok: false,
  ...(outside ? { outside } : {}),
  errorZh: zh,
  errorEn: en,
  connection: "Y",
  umSystemKv: NaN,
  actualUmKv: NaN,
  umKv: NaN,
  umRule: "line",
  umAssumed: false,
  ratedA: NaN,
  maxA: NaN,
  calcMaxA: NaN,
  maxRule: "full_range",
  currentBasis: "lowest_tap",
  safetyK: 1,
  sizedOn: { current: "lowest", withK: true },
  dutyA: NaN,
  currentKv: NaN,
  currentDivisor: "sqrt3",
  stepV: null,
  combinedOnly: false,
  cautionsZh: [],
  cautionsEn: [],
});

/**
 * The step, as a fraction, that gives this step voltage: what 每级调压 would read. Null while the voltages are missing.
 * Where the step voltage is not step × one voltage (neutral-end taps, the MV held or on the range) it is searched for;
 * a step voltage no range can give comes out at the widest one, which `deriveDuty` then refuses in its own words.
 */
export function stepFractionFor(spec: TransformerSpec, volts: number): number | null {
  const at = (x: number) => {
    const d = deriveDuty({ ...spec, stepFraction: x, statedStepV: undefined, statedMaxA: undefined, overloadA: undefined });
    return d.ok ? d.stepV : null;
  };
  const probe = at(1e-5);
  if (!(volts > 0) || !probe) return null;
  const curved = spec.kind === "auto" && (spec.tapPoint === "neutral" || (spec.tapPoint === "auto_junction" && spec.regulates === "mv") || (spec.tapPoint === "auto_mv_line" && spec.regulates === "hv"));
  if (!curved) return (volts / probe) * 1e-5;
  let lo = 0, hi = 1;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2, v = at(mid);
    if (v != null && v < volts) lo = mid;
    else hi = mid;
  }
  return hi;
}

/** How far a furnace is usually overloaded, on its largest tap current: above it the figure is asked about. */
const OVERLOAD_USUAL = 2.5;
/** Above this a furnace's overload is a misplaced decimal point, not a duty (`overload_magnitude`). */
export const OVERLOAD_WILD = 5;
/**
 * No book gives a rectifier a usual multiple, so neither figure above holds for one. What is left is the
 * slip itself: a decimal point moved by one makes an overload at least ten times the lowest-tap current.
 */
export const OVERLOAD_SLIP = 10;
/** A factor this large beside an overload reads like the overload itself. */
const DOUBLE_K = 1.5;

/** Neutral of a star winding: full class up to 72.5, else 72.5 assumed. */
const NEUTRAL_DEFAULT_UM = 72.5;

/**
 * Neutral of a 400 kV-class winding (line class above 363). 2026-11-04
 * audit UM-1: 126 is the usual class; some countries use 72.5 on 440/500 kV.
 */
const NEUTRAL_400KV_UM = 126;

/**
 * The current the switch is sized on. The factor on the rated basis stands for
 * the rise to the lowest tap, which an overload and the order's own maximum
 * already cover: the larger counts, never the product. On the lowest-tap basis the factor is
 * the user's own margin and multiplies the overload as well.
 */
function sizingCurrent(basis: CurrentBasis, k: number, a: { rated: number; lowest: number; order?: number; overload?: number; overloadRaised: boolean }):
  Pick<DutyBasis, "sizedOn" | "dutyA"> {
  const top = a.overload && !a.overloadRaised ? "overload" : "lowest";
  if (basis === "lowest_tap") return { dutyA: (a.overload ?? a.lowest) * k, sizedOn: { current: top, withK: true } };
  const rated = a.rated * k;
  const least = a.overload ?? a.order ?? 0;
  return least > rated ? { dutyA: least, sizedOn: { current: top, withK: false } } : { dutyA: rated, sizedOn: { current: "rated", withK: true } };
}

export const RATED_SHORT = {
  zh: "按额定电流选，低于最负分接时的电流；最负分接也要满容量运行时，请改按最负分接电流选。",
  en: "Sized on the rated current, below the lowest-tap current; for full capacity at the lowest tap, size on that current.",
};

/** Two decimals, upwards: the multiple never reads like the threshold it is above. */
export const timesOver = (x: number): string => String(x < 10 ? Math.ceil(x * 100 - 1e-6) / 100 : Math.round(x));

/** An overload against the lowest-tap current without it, calculated or typed in: what sizes the switch, and what to ask about. */
export function weighOverload(
  given: number, basis: CurrentBasis, k: number,
  /** `calc`: the calculated current, where `lowest` is the maker's own above it. */
  a: { rated: number; lowest: number; calc?: number }, auto: boolean,
  /** Not a furnace: no usual multiple to hold it against. */
  noUsual = false,
) {
  const cautionsZh: string[] = [], cautionsEn: string[] = [];
  const overloadA = Math.max(given, a.lowest);
  const sized = sizingCurrent(basis, k, { ...a, overload: overloadA, overloadRaised: overloadA > given });
  const at = auto ? "最不利档" : "最负分接";
  const atEn = auto ? "worst-tap" : "lowest-tap";
  const calc = a.calc ?? a.lowest;
  if (given < a.lowest && a.calc != null) {
    cautionsZh.push(`最大过载电流 ${fmtA(given)} A 低于订货表的最大电流，已改用 ${fmtA(a.lowest)} A，请核对。`);
    cautionsEn.push(`The maximum overload current (${fmtA(given)} A) is below the specified maximum current; ${fmtA(a.lowest)} A was used instead. Verify the overload.`);
  } else if (given < a.lowest) {
    cautionsZh.push(`最大过载电流 ${fmtA(given)} A 低于${at}电流，已改用 ${fmtA(a.lowest)} A，请核对。`);
    cautionsEn.push(`The maximum overload current (${fmtA(given)} A) is below the ${atEn} current; ${fmtA(a.lowest)} A was used instead. Verify the overload.`);
  } else if (!noUsual && given > OVERLOAD_USUAL * 1.01 * calc && given <= OVERLOAD_WILD * calc) {
    const times = timesOver(given / calc);
    cautionsZh.push(`最大过载电流 ${fmtA(given)} A 是${at}电流 ${fmtA(calc)} A 的 ${times} 倍，请与厂家确认。`);
    cautionsEn.push(`The maximum overload current (${fmtA(given)} A) is ${times} times the ${atEn} current of ${fmtA(calc)} A; confirm it with the factory.`);
  }
  if (sized.sizedOn.current === "overload" && sized.sizedOn.withK && k >= DOUBLE_K) {
    cautionsZh.push(`电流安全系数 ${k} 又乘在最大过载电流上，过载可能算了两次，请核对。`);
    cautionsEn.push(`The current safety factor ${k} multiplies the maximum overload current as well; check that the overload is not counted twice.`);
  }
  return { overloadA, sized, cautionsZh, cautionsEn };
}

/**
 * An overload beside a typed current, for the page and the adapter alike.
 * `lowest` is the typed current raised over the range, or what the capacity gave.
 */
export interface TypedOverload {
  given: number;
  /** The multiple `given` comes from. */
  times?: number;
  amps: number;
  lowest: number;
  calc?: number;
  basis: CurrentBasis;
  k: number;
  auto: boolean;
  noUsual?: boolean;
}
export const weighTyped = (t: TypedOverload) =>
  weighOverload(t.given, t.basis, t.k, { rated: t.amps, lowest: t.lowest, ...(t.calc ? { calc: t.calc } : {}) }, t.auto, t.noUsual);

/** deriveDuty has not seen the typed current: with the overload the lowest tap is covered. */
export function withTypedOverload(d: DutyBasis, t: TypedOverload): DutyBasis {
  const o = weighTyped(t);
  return {
    ...d, typedA: t.amps, overloadA: o.overloadA, ...(t.times ? { overloadTimes: t.times } : {}), ...o.sized, ...(t.calc ? { maxRule: "stated" as const } : {}),
    cautionsZh: [...d.cautionsZh.filter((c) => c !== RATED_SHORT.zh), ...o.cautionsZh],
    cautionsEn: [...d.cautionsEn.filter((c) => c !== RATED_SHORT.en), ...o.cautionsEn],
  };
}

/** An autotransformer whose tap winding regulates this voltage may take a compound type (200 kV across the winding). */
export const holdsCompound = (regulatedKv: number): boolean => catalogueUmFromRatedKv(regulatedKv) <= 72.5 + 0.01;

export function deriveDuty(spec: TransformerSpec): DutyBasis {
  const cautionsZh: string[] = [];
  let autoStepEstimate = false;
  const cautionsEn: string[] = [];
  const auto = spec.kind === "auto";

  if (!TAP_POINTS_FOR[spec.kind].includes(spec.tapPoint)) {
    return auto
      ? fail(
          "自耦变的开关位置是串联绕组中压端、中压出线或中性点；开关在高压线端时按双绕组线端填，电压填高压。",
          "An autotransformer is tapped at the series winding's MV end, the MV line or the neutral. For an HV line-end tap, enter a two-winding line-end tap on the HV voltage.",
        )
      : fail(
          "双绕组变压器的开关位置是中性点、绕组中部或线端。",
          "A two-winding transformer is tapped at the neutral, mid-winding or line end.",
        );
  }
  if (auto) {
    if (!(spec.hvKv > 0) || !(spec.mvKv > 0)) {
      return fail("自耦变要填高压和中压额定电压。", "Enter the autotransformer's HV and MV rated voltage.");
    }
    if (!(spec.hvKv > spec.mvKv)) {
      return fail("自耦变高压要高于中压。", "Autotransformer HV must be above MV.");
    }
  } else {
    if (!(spec.tapKv > 0)) {
      return fail("请填写调压绕组额定电压。", "Enter the tapped winding's rated voltage.");
    }
    if (spec.tapPoint === "neutral" && spec.winding === "delta") {
      return fail(
        "角形绕组没有中性点，开关只能在线端。",
        "A delta winding has no neutral; the tap changer sits at the line end.",
      );
    }
  }

  // Current and step voltage follow the winding the switch is in.
  let currentKv: number;
  let currentDivisor: "sqrt3" | "three";
  let stepBaseV: number;
  const autoNeutral = auto && spec.tapPoint === "neutral";
  // Series winding's MV end with HV held and MV on the range (2026-12-19 Eric).
  const junctionMvOnly = auto && spec.tapPoint === "auto_junction" && spec.regulates === "mv";
  // Tap winding in the MV line, MV held, HV on the range (IEC 60214-2 §5.2,
  // fig. 4b: variable flux). The switch carries the MV current on every tap.
  const lineHv = auto && spec.tapPoint === "auto_mv_line" && spec.regulates === "hv";
  const junctionMv = junctionMvOnly || lineHv;
  const stepFr = spec.stepFraction != null && spec.stepFraction > 0 ? spec.stepFraction : 0;
  if (autoNeutral) {
    currentKv = spec.mvKv;
    currentDivisor = "sqrt3";
    stepBaseV = (spec.mvKv * 1000) / SQRT3;
  } else if (auto) {
    currentKv = spec.tapPoint === "auto_junction" ? spec.hvKv : spec.mvKv;
    currentDivisor = "sqrt3";
    // The ± range sits on the voltage the switch regulates.
    stepBaseV = ((junctionMvOnly ? spec.mvKv : currentKv) * 1000) / SQRT3;
  } else if (spec.winding === "delta") {
    currentKv = spec.tapKv;
    currentDivisor = "three";
    stepBaseV = spec.tapKv * 1000;
  } else {
    currentKv = spec.tapKv;
    currentDivisor = "sqrt3";
    stepBaseV = (spec.tapKv * 1000) / SQRT3;
  }
  // No MVA (current typed directly): Um and Ust still follow; current is NaN.
  let ratedA =
    spec.mva > 0
      ? (spec.mva * 1000) / ((currentDivisor === "three" ? 3 : SQRT3) * currentKv)
      : NaN;
  /**
   * Neutral-end taps on an autotransformer (Dohnal, On-Load Tap-Changers for
   * Power Transformers §3.2, fig. 8a; IEEMA manual ch. 2 §1.3.8 scheme a).
   * Turns: common 1, series r−1 (r = HV/MV), taps t at the neutral, shared by
   * both voltages, so the ratio is (r+t)/(1+t) and the flux moves with the
   * tap. The switch carries the common-winding current I_MV − I_HV.
   * HV on the range, MV constant: worst tap is the top one. Flux
   * (r(1+x)−1)/(r−1), current I_MV − I_HV/(1+x).
   * MV on the range, HV constant: worst tap is the bottom one. Flux
   * (r−1+x)/(r−1), current I_MV/(1−x) − I_HV.
   * 125 MVA 225/115 kV ±8×1.25 % on HV: 336 A and 2134 V a step, against
   * 830 V in the MV line and 1624 V at the series winding's MV end.
   */
  let neutralEnd: { maxA: number; stepV: number | null; common: NonNullable<DutyBasis["common"]> } | null = null;
  if (autoNeutral) {
    const r = spec.hvKv / spec.mvKv;
    const regulates: RegulatedSide = spec.regulates ?? "hv";
    const nMinus = spec.minusSteps > 0 ? spec.minusSteps : 0;
    const nPlus = spec.plusSteps != null && spec.plusSteps >= 0 ? spec.plusSteps : nMinus;
    const xPlus = nPlus * stepFr;
    const xMinus = nMinus * stepFr;
    const hvA = spec.mva > 0 ? (spec.mva * 1000) / (SQRT3 * spec.hvKv) : NaN;
    const mvA = spec.mva > 0 ? (spec.mva * 1000) / (SQRT3 * spec.mvKv) : NaN;
    ratedA = mvA - hvA;
    let tLow: number;
    let tHigh: number;
    let fluxFactor: number;
    let peakA: number;
    if (regulates === "hv") {
      if (!(r * (1 - xMinus) > 1)) {
        return fail(
          "调压范围太大：最低档高压已不高于中压。",
          "Range too wide: at the lowest tap HV is no longer above MV.",
        );
      }
      tLow = (-r * xPlus) / (r * (1 + xPlus) - 1);
      tHigh = (r * xMinus) / (r * (1 - xMinus) - 1);
      fluxFactor = (r * (1 + xPlus) - 1) / (r - 1);
      peakA = mvA - hvA / (1 + xPlus);
    } else {
      if (!(r - 1 - xPlus > 0) || xMinus >= 1) {
        return fail(
          "调压范围太大：最高档中压已不低于高压。",
          "Range too wide: at the highest tap MV is no longer below HV.",
        );
      }
      tHigh = (r * xPlus) / (r - 1 - xPlus);
      tLow = (-r * xMinus) / (r - 1 + xMinus);
      fluxFactor = (r - 1 + xMinus) / (r - 1);
      peakA = mvA / (1 - xMinus) - hvA;
    }
    const steps = nPlus + nMinus;
    neutralEnd = {
      maxA: peakA,
      stepV: stepFr > 0 && steps > 0 ? ((tHigh - tLow) / steps) * stepBaseV * fluxFactor : null,
      common: {
        hvA,
        mvA,
        regulates,
        worstTap: regulates === "hv" ? xPlus : -xMinus,
        fluxFactor,
      },
    };
  }
  /**
   * Series winding's MV end, HV held, MV on the range (Dohnal fig. 8b): the
   * taps change the series turns, so the volts per turn follow HV/(series +
   * common). Turns in common-winding units: n = r/(1+x), equal turns a step.
   * The switch carries the HV current, the same on every tap at constant MVA.
   * Largest step at the top MV tap: MV/√3 · (1+x₊) · r · (1/(1−x₋) − 1/(1+x₊)) / steps.
   * 250 MVA 220/115 kV ±8×1.25 % MV: 656 A on every tap, 1764 V a step.
   * MV-line taps with HV on the range are the same with r = 1 (MV turns
   * 1/(1+x), MV held): 230 MVA 230/115 kV ±8×1.25 % HV: 1155 A, 922 V.
   */
  let junctionMvDuty: { maxA: number; stepV: number | null; junctionMv: NonNullable<DutyBasis["junctionMv"]> } | null = null;
  if (junctionMv) {
    const r = lineHv ? 1 : spec.hvKv / spec.mvKv;
    const nMinus = spec.minusSteps > 0 ? spec.minusSteps : 0;
    const nPlus = spec.plusSteps != null && spec.plusSteps >= 0 ? spec.plusSteps : nMinus;
    const xPlus = nPlus * stepFr;
    const xMinus = nMinus * stepFr;
    if (xMinus >= 1 || (!lineHv && !(r / (1 + xPlus) > 1))) {
      return fail(
        "调压范围太大：最高档中压已不低于高压。",
        "Range too wide: at the highest tap MV is no longer below HV.",
      );
    }
    const steps = nPlus + nMinus;
    junctionMvDuty = {
      junctionMv: { r, xPlus, xMinus, steps, held: lineHv ? "mv" : "hv" },
      maxA: ratedA,
      stepV:
        stepFr > 0 && steps > 0
          ? (stepBaseV * (1 + xPlus) * r * (1 / (1 - xMinus) - 1 / (1 + xPlus))) / steps
          : null,
    };
  }
  // 2026-11-04 r3 ENGINE-8: the lowest-tap current is no longer capped at −45%.
  const minusDrop =
    spec.stepFraction != null && spec.stepFraction > 0 && spec.minusSteps > 0
      ? spec.minusSteps * spec.stepFraction
      : 0;
  if (minusDrop >= 1) {
    return fail("负分接范围 ≥ 100%。", "Minus range ≥ 100%.");
  }
  const derivedMaxA = neutralEnd
    ? neutralEnd.maxA
    : junctionMvDuty
      ? junctionMvDuty.maxA
      : spec.stepFraction != null && spec.stepFraction > 0
      ? maxThroughCurrent(ratedA, spec.minusSteps, spec.stepFraction)
      : ratedA;
  if (minusDrop > 0.45 && Number.isFinite(derivedMaxA)) {
    const pct = String(Math.round(minusDrop * 1000) / 10);
    cautionsZh.push(`负分接范围 ${pct}% 偏大，最负分接电流达 ${fmtA(derivedMaxA)} A，请核对订货表。`);
    cautionsEn.push(`Negative tapping range (${pct}%) is unusually wide, giving a lowest-tap current of ${fmtA(derivedMaxA)} A; verify against the order specification.`);
  }
  const derivedStepV = neutralEnd
    ? neutralEnd.stepV
    : junctionMvDuty
      ? junctionMvDuty.stepV
      : spec.stepFraction != null && spec.stepFraction > 0
      ? stepBaseV * spec.stepFraction
      : null;
  const statedStepV = spec.statedStepV ?? 0;
  const ratio = derivedStepV != null && derivedStepV > 0 ? statedStepV / derivedStepV : 0;
  const implied = statedStepV / stepBaseV;
  // Some OS forms write a star winding's Ust as √3 × the phase step.
  const lineStep = (auto || spec.winding === "star") && ratio >= 1.7 && ratio <= 1.76;
  // Neutral-end taps: the step voltage is not step % × one voltage.
  const stepImplies = ratio > 1 && !lineStep && Number.isFinite(ratedA) && !autoNeutral && !junctionMv;
  // Within 3 % it is the same step rounded off: nothing to say, and the load current stays.
  const largerStep = stepImplies && ratio > 1.03;
  // The fault has no such tolerance: a typed current is raised by the same Ust (faultAmps), and both entries must agree.
  const calcMaxA = stepImplies && !spec.stepFractionStated && spec.minusSteps * implied < 1
    ? Math.max(derivedMaxA, maxThroughCurrent(ratedA, spec.minusSteps, implied)) : derivedMaxA;
  // What the order's own maximum is compared with.
  const expectedA = largerStep ? calcMaxA : derivedMaxA;
  let maxA = derivedMaxA;
  let maxStepFraction: number | null =
    !neutralEnd && !junctionMvDuty && spec.stepFraction != null && spec.stepFraction > 0 && spec.minusSteps > 0 ? spec.stepFraction : null;
  let maxRule: DutyBasis["maxRule"] = "full_range";
  const overload = spec.overloadA ?? 0;
  // Beside an overload the larger counts, so a maximum below the calculated current is said and left out.
  const left = overload > 0 && (spec.statedMaxA ?? 0) > 0 && spec.statedMaxA! < expectedA;
  const statedMaxA = left ? 0 : spec.statedMaxA ?? 0;
  if (left && spec.statedMaxA! < 0.97 * expectedA) {
    cautionsZh.push(`订货表的最大电流 ${fmtA(spec.statedMaxA!)} A 低于计算值 ${fmtA(expectedA)} A，没有采用，请核对。`);
    cautionsEn.push(`Specified maximum current (${fmtA(spec.statedMaxA!)} A) is below the calculated ${fmtA(expectedA)} A and was not used. Verify against the order specification.`);
  }
  const k = spec.safetyK > 0 ? spec.safetyK : 1;
  const basis: CurrentBasis = spec.currentBasis === "rated" ? "rated" : "lowest_tap";
  // On the rated basis the order's figure decides only when it is above rated × k.
  const onRated = basis === "rated" && !(statedMaxA > ratedA * k);
  const sizedOnZh = onRated ? `选型按额定电流 ×${k}` : "已按订货表选";
  const sizedOnEn = onRated ? `sized on the rated current × ${k}` : "sized on the specified value";
  if (statedMaxA > 0) {
    // 2026-11-04 audit D1: the maker's Imax is the highest tap current that
    // really occurs (IEC 60214-2, SelMan §1.11). Never below rated.
    maxA = statedMaxA;
    maxRule = "stated";
    if (Number.isFinite(ratedA) && statedMaxA < ratedA - 0.05) {
      // 2026-11-07: an Imax below rated is a typing slip ("1.200" read as
      // 1.2 A), not a maker's cap. Keep the full-range current, not rated.
      maxA = expectedA;
      maxRule = "full_range";
      cautionsZh.push(`订货表的最大电流 ${fmtA(statedMaxA)} A 比额定电流还小，${onRated ? sizedOnZh : `已按计算值 ${fmtA(expectedA)} A 选`}，请核对。`);
      cautionsEn.push(`Specified maximum current (${fmtA(statedMaxA)} A) is below the rated current; ${onRated ? sizedOnEn : `sized on the calculated ${fmtA(expectedA)} A`}. Verify against the order specification.`);
    } else if (Number.isFinite(expectedA) && statedMaxA < 0.97 * expectedA) {
      const capPct = (Math.max(0, 1 - ratedA / statedMaxA) * 100).toFixed(1);
      cautionsZh.push(`订货表的最大电流 ${fmtA(statedMaxA)} A 低于计算值 ${fmtA(expectedA)} A，当作 −${capPct}% 以下降容量运行，${sizedOnZh}。`);
      cautionsEn.push(`Specified maximum current (${fmtA(statedMaxA)} A) is below the calculated ${fmtA(expectedA)} A; treated as current-limited below −${capPct}% and ${sizedOnEn}.`);
    } else if (Number.isFinite(expectedA) && statedMaxA > 1.25 * Math.max(expectedA, overload)) {
      // Reference delta row: OS Imax 577 A = 2.0× rated; delta rows give the line current.
      cautionsZh.push(`订货表的最大电流 ${fmtA(statedMaxA)} A 远高于计算值 ${fmtA(expectedA)} A，${sizedOnZh}，请确认有没有填错。`);
      cautionsEn.push(`Specified maximum current (${fmtA(statedMaxA)} A) is far above the calculated ${fmtA(expectedA)} A; ${sizedOnEn}. Verify against the order specification.`);
    }
  }
  let stepV = derivedStepV;
  if (statedStepV > 0) {
    // 2026-11-04 audit D3: a floor, never an override. --ust 300 on a 498 V
    // job used to size at 300 V while the basis still printed 498.
    stepV = derivedStepV != null ? Math.max(derivedStepV, statedStepV) : statedStepV;
    if (lineStep) {
      cautionsZh.push(`订货表的级电压 ${Math.round(statedStepV)} V 像是线电压，按相电压算是 ${Math.round(derivedStepV!)} V；已按订货表选，请核对。`);
      cautionsEn.push(`Specified step voltage (${Math.round(statedStepV)} V) appears to be a line-to-line value (calculated phase step: ${Math.round(derivedStepV!)} V); sized on the specified value. Verify against the order specification.`);
    } else if (derivedStepV != null && statedStepV < derivedStepV * 0.97) {
      // A lower stated Ust was dropped with no word (checker, track B).
      cautionsZh.push(`订货表的级电压 ${Math.round(statedStepV)} V 低于计算值，已按 ${Math.round(derivedStepV)} V 选，请核对。`);
      cautionsEn.push(`Specified step voltage (${Math.round(statedStepV)} V) is below the calculated ${Math.round(derivedStepV)} V; sized on ${Math.round(derivedStepV)} V. Verify against the order specification.`);
    } else if (
      // 2026-11-04 final ENGINE-12: --ust 1588 on 110 kV with no step % is
      // 2.5 % per step, but the lowest tap was sized on the 1.25 % default
      // (333.3 A on a 350 A switch; 375 A at 2.5 %). A stated Imax decides
      // the current itself; an auto's extreme tap sits above nominal (D5).
      largerStep &&
      (statedMaxA <= 0 || (expectedA > maxA && !spec.stepFractionStated)) &&
      !(auto && spec.stepFractionStated)
    ) {
      const pct = (x: number) => String(Math.round(x * 1e4) / 100);
      const ust = Math.round(statedStepV);
      if (!spec.stepFractionStated && spec.minusSteps * implied < 1) {
        if (statedMaxA <= 0 && calcMaxA > maxA) {
          maxA = calcMaxA;
          maxStepFraction = implied;
        }
        cautionsZh.push(`订货表的级电压 ${ust} V 相当于每级 ${pct(implied)}%，最负分接电流已按 ${pct(implied)}% 算。`);
        cautionsEn.push(`Specified step voltage (${ust} V) corresponds to ${pct(implied)}% per step rather than ${pct(spec.stepFraction!)}%; lowest-tap current calculated at ${pct(implied)}%.`);
      } else if (spec.stepFractionStated) {
        cautionsZh.push(`订货表的级电压 ${ust} V 相当于每级 ${pct(implied)}%，和填写的 ${pct(spec.stepFraction!)}% 对不上，请核对。`);
        cautionsEn.push(`Specified step voltage (${ust} V) corresponds to ${pct(implied)}% per step, which conflicts with the entered ${pct(spec.stepFraction!)}%; verify against the order specification.`);
      }
    }
  }

  // maxA is the calculated current, with the step a stated Ust implies, or the maker's own above it.
  const over = overload > 0
    ? weighOverload(overload, basis, k, { rated: ratedA, lowest: maxA, ...(maxRule === "stated" ? { calc: calcMaxA } : {}) }, auto, !!spec.rectifier && !spec.furnace) : undefined;
  if (over) {
    cautionsZh.push(...over.cautionsZh);
    cautionsEn.push(...over.cautionsEn);
  }
  const overloadA = over?.overloadA;
  const sized = over?.sized ?? sizingCurrent(basis, k, { rated: ratedA, lowest: maxA, order: maxRule === "stated" ? maxA : undefined, overloadRaised: false });

  // Insulation to earth.
  let umSystemKv: number;
  let umKv: number;
  let umRule: UmRule;
  let umAssumed = false;
  let junctionUm: { mvKv: number; mvClassKv: number } | undefined;
  let neutralMarket: "IT" | "TR" | null = null;
  // The neutral of an autotransformer is the neutral of its HV winding.
  const neutralKv = auto ? spec.hvKv : spec.tapKv;
  if (auto && !autoNeutral) {
    umSystemKv = spec.hvKv;
    umKv = catalogueUmFromRatedKv(spec.hvKv);
    umRule = "auto_hv";
    // 2026-12-18: junction taps on 225–275 kV autotransformers usually take
    // 170, now and then 252. The HV
    // class picked a 300 kV DE switch needing a special review. So
    // the MV class, at least 170, never above the HV class; the other
    // classes stay offered (umChoices) and the card asks to confirm.
    if (spec.tapPoint === "auto_junction") {
      junctionUm = { mvKv: spec.mvKv, mvClassKv: catalogueUmFromRatedKv(spec.mvKv) };
      umKv = Math.min(umKv, Math.max(junctionUm.mvClassKv, AUTO_MV_UM_FLOOR));
    }
    if (spec.tapPoint === "auto_mv_line") {
      junctionUm = { mvKv: spec.mvKv, mvClassKv: catalogueUmFromRatedKv(spec.mvKv) };
      umKv = Math.min(umKv, Math.max(junctionUm.mvClassKv, AUTO_MV_UM_FLOOR));
    }
    umAssumed = true;
  } else if (spec.tapPoint === "neutral") {
    umSystemKv = neutralKv;
    const lineClass = catalogueUmFromRatedKv(neutralKv);
    if (Number.isFinite(lineClass) && lineClass <= NEUTRAL_DEFAULT_UM) {
      umKv = lineClass;
      umRule = "neutral_full";
      // Many projects want 72.5 on star neutrals of 30–40.5 kV windings.
      // Keep 40.5 but do not state it as settled.
      if (lineClass === 40.5) umAssumed = true;
    } else {
      umKv = !Number.isFinite(lineClass) || lineClass > 363 ? NEUTRAL_400KV_UM : NEUTRAL_DEFAULT_UM;
      umRule = "neutral_assumed";
      umAssumed = true;
      // The country rules below hold for two-winding units only.
      const market = auto ? "" : (spec.market ?? "").trim().toUpperCase();
      // 2026-11-04 audit UM-2, country practice on neutrals above the 72.5 class.
      // Italy: the line class (170 for 150 kV) up to 252; above it the voltage
      // rule stays.
      if (market === "IT" && lineClass <= 252) {
        umKv = lineClass === 145 ? 170 : lineClass;
        neutralMarket = "IT";
      } else if (market === "TR" && lineClass >= 252 && lineClass <= 363) {
        // Turkey 220 kV class and above: 126.
        umKv = 126;
        neutralMarket = "TR";
      }
    }
  } else {
    umSystemKv = spec.tapKv;
    umKv = catalogueUmFromRatedKv(spec.tapKv);
    umRule = "line";
    if (spec.tapPoint === "winding_mid") umAssumed = true;
  }
  let ruleUmKv: number | undefined;
  let systemFloorKv: number | undefined;
  // The OS / maker figure wins before the range check: a 400/220 kV auto
  // whose switch is stated at Um 252 must not be refused on the HV rule.
  if (spec.earthUmKv != null && spec.earthUmKv > 0) {
    // A line end, or an autotransformer below its MV class, cannot sit under
    // the system it is connected to. The stated class still wins; say so.
    // Mid-winding sits below line potential: a lower stated class is normal.
    const floor =
      umRule === "line" && spec.tapPoint !== "winding_mid"
        ? umKv
        : auto && !autoNeutral
          ? catalogueUmFromRatedKv(spec.mvKv)
          : 0;
    if (floor > 0) systemFloorKv = floor;
    // An IEC Um is its catalogue class: 123 is the 126 class, not below it.
    if (spec.earthFromTests !== "partial" && catalogueClassOfUm(spec.earthUmKv) < floor - 0.01) {
      const side = auto ? spec.mvKv : spec.tapKv;
      const tests = spec.earthFromTests === "derived";
      cautionsZh.push(`${tests ? `填写的对地耐压只够 ${spec.earthUmKv} kV 级` : `所选的开关设备电压 ${spec.earthUmKv} kV 太低`}：开关装在 ${side} kV 侧，要用 ${floor} kV 级，请核对。`);
      cautionsEn.push(`${tests ? `The stated earth withstand only reaches Um ${spec.earthUmKv} kV` : `The chosen Um ${spec.earthUmKv} kV`} is below the system class (Um ${floor} kV): the switch sits on the ${side} kV side. Check it.`);
    }
    // 2026-12-18 auto bench: an autotransformer tap at the junction or in the
    // MV line sits at MV potential, so a stated Um is checked against the MV
    // class (e.g. 275/165 kV took 170), not the HV class.
    // An assumed neutral class is no rule to fall short of on an
    // autotransformer (a stated 95/38 kV neutral on 400 kV is normal) or
    // above 72.5 on a two-winding one; below 72.5 there still is.
    ruleUmKv =
      auto && !autoNeutral
        ? floor
        : spec.tapPoint === "winding_mid"
          ? undefined
          : umRule === "neutral_assumed"
            ? auto
              ? undefined
              : Math.min(umKv, NEUTRAL_DEFAULT_UM)
            : umKv;
    umKv = spec.earthFromTests === "partial" ? Math.max(umKv, spec.earthUmKv) : spec.earthUmKv;
    umRule = "explicit";
    umAssumed = false;
  }
  if (auto && spec.tapPoint === "auto_junction" && umRule === "auto_hv" && umKv > 363) {
    // 2026-11-04 audit UM-4: no evidence-backed junction default above 363,
    // but the user needs the way forward, not a bare refusal.
    const mvClass = catalogueUmFromRatedKv(spec.mvKv);
    const open = [72.5, 126, 170, 252, 300, 363].filter((u) => u >= mvClass - 0.01);
    // 2026-11-13: 765/400 kV printed an empty list ("…--earth-um):  kV.").
    if (!open.length) {
      return fail(
        `自耦变高压 Um ${umKv} kV、中压 Um ${mvClass} kV 均超出目录上限（最高 363 kV），请联系工程。`,
        `Autotransformer HV class (Um ${umKv} kV) and MV class (Um ${mvClass} kV) both exceed the catalogue maximum of 363 kV. Contact engineering.`,
        true,
      );
    }
    return fail(
      `自耦变高压 Um ${umKv} kV 超出目录上限（最高 363 kV），请按订货规范指定开关对地绝缘（可选 ${open.join("、")} kV）。`,
      `Autotransformer HV class (Um ${umKv} kV) exceeds the catalogue maximum of 363 kV; specify the tap changer's insulation to earth from the order specification (${open.join(", ")} kV).`,
    );
  }
  if (!Number.isFinite(umKv) || umKv > 363) {
    return fail(
      "电压超出目录上限：开关最高设备电压为 Um 363 kV。",
      "Voltage exceeds the catalogue maximum: the highest tap-changer class is Um 363 kV.",
      true,
    );
  }

  if (spec.mva > 0 && spec.singleUnit) {
    // Between two lines the winding takes the line voltage as it stands: nothing to get wrong.
    if (spec.kind === "auto" || spec.winding !== "delta") {
      cautionsZh.push("电压请填线电压，110/√3 kV 填 110；接在两线之间的（如 V/v 牵引变）请选角形。");
      cautionsEn.push("Sized on the MVA of one single-phase unit: enter 110 for 110/√3 kV; for a unit between two lines (V/v traction), pick delta.");
    }
  } else if (spec.mva > 0 && spec.phases === "I" && !spec.singlePhaseMvaScaled) {
    cautionsZh.push("容量已按三相组合计；若是单台容量，请把变压器相数改为单相。");
    cautionsEn.push("The capacity is taken as the whole three-phase bank's; if it is one single-phase unit's, set the transformer phases to single-phase.");
  } else if (spec.mva > 0 && spec.phases === "II") {
    cautionsZh.push("两相的电流是按三相公式算的；V/v、斯科特等接法请直接填电流。");
    cautionsEn.push("Two-phase capacity mode uses the three-phase current formula; for V/V, Scott, or other two-phase connections, switch to current input.");
  }

  if (umRule === "neutral_full" && umAssumed) {
    // 2026-11-04 audit UM-5: practice is split between 40.5 and 72.5.
    cautionsZh.push("未填中性点绝缘强度，已自动按开关设备电压 40.5 kV 选；不少项目要 72.5 kV。");
    cautionsEn.push("Neutral insulation to earth not specified; Um 40.5 kV selected automatically (many projects require 72.5 kV).");
  }
  if (umRule === "neutral_assumed") {
    if (neutralMarket === "IT") {
      cautionsZh.push(`未填中性点绝缘强度，已自动按意大利惯例 ${umKv} kV 选，部分项目用 72.5 kV。`);
      cautionsEn.push(`Neutral insulation to earth not specified; Um ${umKv} kV selected per Italian practice (some projects use 72.5 kV).`);
    } else if (neutralMarket === "TR") {
      cautionsZh.push(`未填中性点绝缘强度，已自动按土耳其惯例 ${umKv} kV 选。`);
      cautionsEn.push(`Neutral insulation to earth not specified; Um ${umKv} kV selected per Turkish practice.`);
    } else if (umKv === NEUTRAL_400KV_UM) {
      cautionsZh.push(`未填中性点绝缘强度，已自动按开关设备电压 ${umKv} kV 选；不少项目用 72.5 kV。`);
      cautionsEn.push(`Neutral insulation to earth not specified; Um ${umKv} kV selected automatically (many projects use 72.5 kV).`);
    } else {
      cautionsZh.push(`未填中性点绝缘强度，自动按开关设备电压 ${umKv} kV 填入。`);
      cautionsEn.push(`Neutral insulation to earth not specified; Um ${umKv} kV selected automatically.`);
    }
  }
  // 2026-11-18 Eric: no caution for "combined only"; the result shows the
  // structure and a forced compound pick is refused with the reason.
  // Tapped windings on 220 kV class and above take CM / CM2 / SHZV. CV2's 200 kV across-tap limit does not
  // cover a 220 kV regulating winding, neutral end included.
  const tapClass = catalogueUmFromRatedKv(spec.tapKv);
  const highWinding = !auto && (!Number.isFinite(tapClass) || tapClass >= 252);
  if (neutralEnd && spec.mva > 0) {
    // The figures are already the worst tap; the flux is in the formulas.
    cautionsZh.push(`中性点调压为变磁通，已按最不利档计算，请用厂家分接表逐档核对。`);
    cautionsEn.push(`Neutral-end regulation operates under variable flux and is sized for the worst-case tap; verify each tap against the transformer tap table.`);
  } else if (spec.tapPoint === "winding_mid" && umRule === "line") {
    cautionsZh.push(`开关在绕组中部，未填开关对地绝缘，已自动按线端开关设备电压 ${umKv} kV 选。`);
    cautionsEn.push(`Mid-winding: insulation to earth not specified; Um ${umKv} kV selected automatically from the line-end class.`);
  } else if (auto) {
    if (spec.tapPoint === "auto_mv_line" && umRule === "auto_hv") {
      // 2026-11-04 audit UM-4: avoid printing a specific voltage example on any MV line.
      // 2026-12-18 plugin test: the 170 kV line named 230/121 kV on any MV line.
      cautionsZh.push(`未填开关对地绝缘，已自动按开关设备电压 ${umKv} kV 选。`);
      cautionsEn.push(`MV line: insulation to earth not specified; Um ${umKv} kV selected automatically.`);
    } else if (spec.tapPoint === "auto_junction" && umRule === "auto_hv") {
      // 2026-11-04 (r3 UI-11): 132/33 at Um 145 is assumed, but the card
      // said so nowhere since the basis-row flag went (8b4bc64).
      cautionsZh.push(`未填开关对地绝缘，已自动按开关设备电压 ${umKv} kV 选。`);
      cautionsEn.push(`Series winding MV end: insulation to earth not specified; Um ${umKv} kV selected automatically.`);
    }
    if (junctionMvDuty && spec.mva > 0) {
      cautionsZh.push("当前调压方式为变磁通，已按最不利档计算，请用厂家分接表逐档核对。");
      cautionsEn.push("Variable flux: sized on the worst tap; check the maker's table.");
    }
    // 2026-11-04 audit D5 (IEC 60214-2 §7.2.1.4.2): MV-line OS Ust ran
    // −3.6…+5.7% around nominal. MR General Section 1800061 §2.1/§6.2: size
    // on the maximum Ust, which differs from the rated-tap figure only with
    // variable flux or unequal step turns (its autotransformer example 2
    // takes the rated-tap figure). Only when none is given: a stated one
    // below the estimate has its own caution (2026-12-19 Eric: 写得准确吗).
    // The type is not known here: autoStepNote speaks once it is.
    if (!(statedStepV > 0) && derivedStepV != null && !junctionMv) autoStepEstimate = true;
  }

  // With 1.0 as the factor on both (2026-12-29 Eric), a type sized on the rated
  // current can be short at the lowest tap. A typed current has no MVA: the
  // range alone gives the rise, on a two-winding transformer.
  const lowestRise = ratedA > 0
    ? (sized.dutyA < maxA ? maxA / ratedA : 0)
    : !auto && maxStepFraction != null ? 1 / (1 - spec.minusSteps * maxStepFraction) : 1;
  if (basis === "rated" && lowestRise > k + 1e-6) {
    cautionsZh.push(RATED_SHORT.zh);
    cautionsEn.push(RATED_SHORT.en);
  }

    const iec = iecUmFromRatedKv(umSystemKv);
    return {
    ok: true,
    connection: spec.tapPoint === "neutral" ? "Y" : "D",
    umSystemKv,
    actualUmKv: Number.isFinite(iec) ? iec : Math.round(umSystemKv * 1.1),
    umKv,
    umRule,
    ...(spec.earthFromTests ? { earthFromTests: spec.earthFromTests } : {}),
    ...(systemFloorKv != null ? { systemFloorKv } : {}),
    ...(ruleUmKv != null ? { ruleUmKv } : {}),
    ...(junctionUm && umRule === "auto_hv" ? { junctionUm } : {}),
    umAssumed,
    ratedA,
    maxA,
    calcMaxA,
    ...(spec.furnace ? { furnace: true as const } : {}),
    ...(overloadA ? { overloadA, ...(spec.overloadTimes ? { overloadTimes: spec.overloadTimes } : {}) } : {}),
    maxRule,
    currentBasis: basis,
    safetyK: k,
    ...sized,
    currentKv,
    currentDivisor,
    ...(neutralEnd && spec.mva > 0 ? { common: neutralEnd.common } : {}),
    ...(junctionMvDuty ? { junctionMv: junctionMvDuty.junctionMv } : {}),
    stepV,
    calc: {
      mva: spec.mva, ...(spec.singleUnit ? { singleUnit: true } : {}),
      minusSteps: spec.minusSteps,
      maxStepFraction: maxRule === "stated" ? null : maxStepFraction,
      stepBaseV,
      stepFraction: spec.stepFraction != null && spec.stepFraction > 0 ? spec.stepFraction : null,
      stepRule: statedStepV > 0 && derivedStepV != null && statedStepV > derivedStepV ? "stated" : statedStepV > 0 && derivedStepV == null ? "stated" : "derived",
    },
    // 2026-12-18 auto bench: compound stays open on autotransformers up to
    // Um 40.5 kV (a 20 kV YNa0 regulator takes CVIII-350D/40.5). What limits it
    // is the impulse across the tap winding, which follows the voltage that
    // winding regulates and not the switch's own insulation to earth: a low
    // stated earth withstand let it back in on 220/110 kV (2027-01-02). At ±10 %
    // five times the range of 550 kV is 275 kV, over the 200 kV of a compound
    // type; of the 325 to 350 kV of the 72.5 class it is 175, which it holds.
    combinedOnly: (auto && (umKv > 40.5 + 0.01 || !holdsCompound(spec.tapPoint === "auto_mv_line" ? spec.mvKv : spec.hvKv))) || highWinding,
    autoStepEstimate,
    cautionsZh,
    cautionsEn,
  };
}

/**
 * Um classes the switch could take when the tender has not fixed it, lowest
 * first. Empty when the rule is settled (line end, or a stated Um).
 * Star points above 110 kV come at 72.5 / 126 / 170 / 252, and an
 * autotransformer can need 252 where IEC 60214-2 starts from the MV class. Showing the type for each class turns the
 * assumption into a choice the OEM makes from its own insulation table.
 */
export function umChoices(d: DutyBasis, spec: TransformerSpec): number[] {
  if (!d.ok || d.umRule === "explicit") return [];
  const ladder = [40.5, 72.5, 126, 170, 252, 300, 363];
  if (d.umRule === "neutral_assumed" || (d.umRule === "neutral_full" && d.umAssumed)) {
    // 35 kV-class neutrals: many projects want 72.5, so offer it too. An
    // assumed 126/170/252 (400 kV class, market) still offers 72.5,
    // which some countries use (2026-11-04 audit UM-1/UM-2).
    const neutralKv = spec.kind === "auto" ? spec.hvKv : spec.tapKv;
    const top = Math.max(catalogueUmFromRatedKv(neutralKv), NEUTRAL_DEFAULT_UM);
    const low = Math.min(d.umKv, NEUTRAL_DEFAULT_UM);
    return ladder.filter((u) => u >= low - 0.01 && u <= top + 0.01);
  }
  if (d.umRule === "line" && spec.tapPoint === "winding_mid") {
    const low = Math.min(d.umKv, NEUTRAL_DEFAULT_UM);
    const choices = ladder.filter((u) => u >= low - 0.01 && u <= d.umKv + 0.01);
    if (d.umKv === 145 && !choices.includes(145)) choices.push(145);
    return choices.length > 1 ? choices : [];
  }
  if (d.umRule === "auto_hv") {
    if (spec.tapPoint === "auto_mv_line") {
      const hv = catalogueUmFromRatedKv(spec.hvKv);
      const mv = catalogueUmFromRatedKv(spec.mvKv);
      return ladder.filter((u) => u >= mv - 0.01 && u <= Math.min(hv, 363) + 0.01);
    }
    const floor = catalogueUmFromRatedKv(spec.mvKv);
    const hv = Math.min(catalogueUmFromRatedKv(spec.hvKv), 363);
    return ladder.filter((u) => u >= floor - 0.01 && u <= Math.max(hv, d.umKv) + 0.01);
  }
  return [];
}

function fmtA(a: number): string {
  return (Math.round(a * 10) / 10).toFixed(1);
}



// Use the existing OS warning thresholds for screening, not as a rating margin.
// An overload is no current of the tap table: it is never passed here (deriveDuty weighs it).
// The maker's own current of a furnace may hold the overload, so there only too small a one is a conflict.
export function conflictingDuty(base:DutyBasis|null, current?:number, step?:number, explicitStep=false, auto=false) {
  return !!base?.ok && (
    (!!current && (current<base.ratedA-0.05 || (!base.furnace && current>1.25*base.maxA))) ||
    (!!step && !!base.stepV && explicitStep &&
      (step<base.stepV*0.97 || (auto && step>base.stepV*1.03))));
}

/** The words for such a conflict, one for every entry (#169). */
export function conflictNote(base: DutyBasis, current?: number, step?: number): { zh: string; en: string } {
  // Only what the order gives: 「80 A / – V」 read as a value gone missing.
  const pair = (a?: number | null, v?: number | null) =>
    [current && a ? `${+a.toFixed(1)} A` : "", step && v ? `${+v.toFixed(1)} V` : ""].filter(Boolean).join(" / ");
  const os = pair(current, step);
  const calc = pair(base.maxA, base.stepV);
  return {
    zh: `订货表的 ${os} 与计算值 ${calc} 对不上，请核对接线图和分接表。`,
    en: `Order specification values (${os}) conflict with calculated values (${calc}); verify the winding diagram and tap table.`,
  };
}

/**
 * Autotransformer, junction or MV line, no Ust given. Constant flux, so in
 * theory every step equals the rated-tap figure; makers' tables still run a
 * few per cent over (e.g. 1397 V calculated, 1477 V maker's
 * maximum, +5.7 %). Silent when the type covers 6 % more; otherwise names the
 * step voltage where it stops (2026-12-19 Eric: 彻底理解逻辑再写).
 */
const AUTO_STEP_SPREAD = 1.06;
export function autoStepNote(
  duty: Pick<DutyBasis, "ok" | "autoStepEstimate" | "stepV">,
  row: { maxStepVoltageV: number | null; stepCapacityKva: number | null } | null | undefined,
  dutyA: number,
): { zh: string; en: string } | null {
  if (!duty.ok || !duty.autoStepEstimate || !row || !(duty.stepV! > 0)) return null;
  const est = duty.stepV!;
  const limits = [
    row.maxStepVoltageV ?? 0,
    row.stepCapacityKva && dutyA > 0 ? (row.stepCapacityKva * 1000) / dutyA : 0,
  ].filter((x) => x > 0);
  if (!limits.length) return null;
  const lim = Math.min(...limits);
  if (lim >= est * AUTO_STEP_SPREAD) return null;
  const v = Math.floor(lim);
  return {
    zh: `额定档的级电压约 ${Math.round(est)} V；其他档若超过 ${v} V，本型号不够用，请用分接表核对。`,
    en: `Autotransformer step voltage is ${Math.round(est)} V at the rated tap; this model is limited to ${v} V at the highest-voltage step.`,
  };
}

/** The duty's cautions beside a type. When the class assumed for the neutral has no type and a higher one
 *  was taken, the line names the class of the type: two classes side by side contradicted each other. */
export function dutyCautions(duty: DutyBasis, umKv?: number | null): { zh: string[]; en: string[] } {
  if (!duty.umAssumed || !umKv || umKv <= duty.umKv + 0.1) return { zh: duty.cautionsZh, en: duty.cautionsEn };
  return {
    zh: duty.cautionsZh.map((c) => c.startsWith("未填中性点绝缘强度") ? `未填中性点绝缘强度，自动按开关设备电压 ${umKv} kV 填入。` : c),
    en: duty.cautionsEn.map((c) => c.startsWith("Neutral insulation to earth not specified") ? `Neutral insulation to earth not specified; Um ${umKv} kV selected automatically.` : c),
  };
}
