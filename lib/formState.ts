import { contactAfter, isTwoPosition } from "./octcRules";
import { earthRequirement } from "./insulationRules";
/**
 * The selector page's form as one value, and the transitions that change
 * more than one field at a time (read a tender line, switch 有载 / 无载,
 * commit a +/− range). Pure, so every path can be tested without a browser.
 *
 * 2026-11-04 (r2 UI-1…UI-5): reading a new line or switching mode left
 * values from the previous line or mode in force (an OS Imax, the other
 * winding's range, the OCTC ±2 on the way back to 有载). Each transition
 * here returns the whole next form; the page applies only what changed.
 */
import { DEFAULT_WINDING_RATED_KV } from "./deriveUm";
import { conflictingDuty, conflictNote } from "./transformer";
import { faultAmps, shortNeed, type FaultAmps } from "./shortCircuit";
import {
  geometryForRange,
  parseTenderLine,
  tenderLineSettings,
  type LineSettings,
  type TenderLine,
} from "./nameplate";
import {
  defaultPitch,
  hasMid,
  lookupDiagram,
  pitchFromPlusMinus,
  pmStepOptionsFor,
  positionsFor,
  preferredMid,
  type ParsedTapRange,
} from "./tapCode";
import {
  RATED_SHORT,
  TAP_POINTS_FOR,
  deriveDuty,
  stepFractionFor,
  withTypedOverload,
  type DutyBasis,
  type RegulatedSide,
  type TapPoint,
  type TransformerKind,
  type TransformerSpec,
  type WindingConnection,
} from "./transformer";
import { BASIS_DEFAULT_K, overloadAmps, saysOverload, typedDutyA } from "./safetyK";
import type { CurrentBasis } from "./transformer";
import type { Regulation, SelectInput } from "./types";

/**
 * The selector grade and stated insulation of one transformer. A new line or
 * a new winding starts without them (2026-11-04 r3 UI-8).
 */
const NO_COARSE_INSULATION = {
  insulC1BilKv: undefined,
  insulC1PfKv: undefined,
  insulC2BilKv: undefined,
  insulC2PfKv: undefined,
} satisfies Partial<SelectInput>;

const NO_PHASE_INSULATION = {
  insulBBilKv: undefined,
  insulBPfKv: undefined,
  insulC2BilKv: undefined,
  insulC2PfKv: undefined,
} satisfies Partial<SelectInput>;

const NO_A1_INSULATION = {
  insulA1BilKv: undefined,
  insulA1PfKv: undefined,
} satisfies Partial<SelectInput>;

export const NO_STATED_INSULATION = {
  acrossTapBilKv: undefined,
  acrossTapPfKv: undefined,
  ...NO_PHASE_INSULATION,
  ...NO_A1_INSULATION,
  ...NO_COARSE_INSULATION,
} satisfies Partial<SelectInput>;

type Pitch = 10 | 12 | 14 | 16 | 18;
type Geometry = Pick<SelectInput, "plusMinusSteps" | "positions" | "midPositions" | "pitch">;

export interface FormState {
  input: SelectInput;
  pm: string;
  tapPlus: number;
  tapMinus: number;
  tapRange: ParsedTapRange | null;
  stepPercentPct: number;
  stepPctCustom: boolean;
  currentMode: "current" | "capacity";
  voltageMode: "winding" | "equipment";
  windingRatedKv: number;
  transformerMva: number;
  /** A single-phase transformer: the capacity is one unit's, and the switch is single-phase. */
  singleUnit: boolean;
  mvaCustom: boolean;
  /** The current in the form was worked out from the capacity, not typed: it keeps that capacity's short circuit. */
  ampsFromMva?: boolean;
  /** Shown in MVA, the current waits in its field: it could not be converted, with the voltage missing. */
  ampsHeld?: boolean;
  safetyK: number;
  /** The factor was picked by hand: it stays when the basis changes, also where it equals the other basis's default. */
  safetyKOwn?: boolean;
  /** What the safety factor multiplies: lowest-tap current (default) or rated. */
  currentBasis: CurrentBasis;
  kind: TransformerKind;
  tapPoint: TapPoint;
  winding: WindingConnection;
  tapForced: boolean;
  hvKv: number;
  mvKv: number;
  /** Autotransformer tapped at the neutral or junction: the voltage the ± range is on. */
  autoReg: RegulatedSide;
  /** The same for a tap winding in the MV line: MV unless HV is picked. */
  autoRegLine: RegulatedSide;
  earthUm: number;
  /** The greatest current through the switch the order or the transformer maker gives. Never a furnace's overload. */
  osImaxA: number;
  /**
   * 过载倍数 of a furnace or a rectifier; 0 while nobody has given it. There it is the one factor on the current of 选型电流,
   * in the place of 电流安全系数, which keeps its value but does not count (`liveK`). The amps follow from it and are never typed beside it.
   */
  overloadTimes: number;
  osUstV: number;
  /** Short-circuit impedance on the nameplate, %; 0 when not given. */
  zkPct: number;
  /** The impedance was typed for a furnace or a rectifier: on 电力变 it neither shows nor counts (2027-01-02 Eric). One a link gave does. */
  zkOwn?: boolean;
  market: string;
  lineRead: TenderLine | null;
  /** The step % was typed, picked or read, not the 1.25 % default (ENGINE-12). */
  stepStated?: boolean;
  /** 调压方式 to put back on leaving 无载 (OCTC runs linear, as the CLI). */
  oltcRegulation: Regulation;
  /** The ±N somebody picked, while only 调压方式 has changed it since. It comes back with the 调压方式 it was picked on. */
  stepsFrom?: StepsFrom;
  /** 正反调 / 粗细调 picked by hand for a dry switch, which starts linear: it is there again after 无载. */
  dryOwn?: boolean;
  /** The on-load steps and step % to put back with it, when the page laid the off-circuit preset. */
  oltcRange: ParsedTapRange | null;
  /** The off-circuit steps to put back on coming again to 无载; the preset when there are none. */
  octcRange: ParsedTapRange | null;
  /** Construction, grade or cage size and contact picked on the other side of 有载 / 无载. */
  otherDuty: DutyPicks | null;
  /** 开关位置 picked on the other 类型, where it is not that one's first. */
  otherTap?: OtherTap;
  /** 开关相数 of the bank while the transformer is single-phase, where it is not III. */
  bankPhases?: "I" | "II";
}

export type OtherTap = Pick<FormState, "tapPoint" | "tapForced">;

export interface StepsFrom {
  steps: number;
  regulation: Exclude<Regulation, "linear">;
  mid: 1 | 3;
}

export type DutyPicks = Pick<SelectInput, "preferStructure" | "selectorSize" | "octcContact">;

const dutyPicks = ({ input: { preferStructure, selectorSize, octcContact } }: FormState): DutyPicks | null =>
  (preferStructure ?? "auto") === "auto" && (selectorSize ?? "auto") === "auto" && !octcContact
    ? null
    : { preferStructure, selectorSize, octcContact };

/** Swap in what was picked for this side of 有载 / 无载, and keep the other side's. */
function swapDutyPicks(from: FormState, next: FormState): FormState {
  const back = from.otherDuty;
  return {
    ...next,
    otherDuty: dutyPicks(from),
    input: {
      ...next.input,
      preferStructure: back?.preferStructure ?? "auto",
      selectorSize: back?.selectorSize ?? "auto",
      octcContact: back?.octcContact,
    },
  };
}

const DEFAULT_INPUT: SelectInput = {
  mounting: "in_tank",
  medium: "oil_vacuum",
  preferVacuum: true,
  phases: "III",
  connection: "Y",
  throughCurrentA: 400,
  umKv: 0,
  stepVoltageV: 1500,
  regulation: "reversing",
  // Brochure default: ±8 mid3 → 10193W (most common); must stay in sync with `pm`
  plusMinusSteps: 8,
  positions: 19,
  pitch: 10,
  midPositions: 3,
  selectorSize: "auto",
  preferStructure: "auto",
  mdu: "none",
  dutyKind: "oltc",
};

/** First paint: 25 MVA, 110 kV star neutral, ±8 × 1.25 % W. */
export const INITIAL_FORM: FormState = {
  input: DEFAULT_INPUT,
  pm: "8",
  tapPlus: 8,
  tapMinus: 8,
  tapRange: null,
  stepPercentPct: 1.25,
  stepPctCustom: false,
  currentMode: "capacity",
  voltageMode: "winding",
  windingRatedKv: DEFAULT_WINDING_RATED_KV,
  transformerMva: 25,
  singleUnit: false,
  mvaCustom: false,
  safetyK: 1,
  currentBasis: "lowest_tap",
  kind: "two_winding",
  tapPoint: "neutral",
  winding: "star",
  tapForced: false,
  hvKv: 220,
  mvKv: 110,
  autoReg: "hv",
  autoRegLine: "mv",
  earthUm: 0,
  osImaxA: 0,
  overloadTimes: 0,
  osUstV: 0,
  zkPct: 0,
  market: "",
  lineRead: null,
  oltcRegulation: "reversing",
  oltcRange: null,
  octcRange: null,
  otherDuty: null,
};

/** Brochure (±N, mid) geometry for a SelectInput patch. */
export function geometryForPm(n: number, regulation: Regulation, mid?: 1 | 3): Geometry {
  const m = mid ?? preferredMid(n, regulation);
  const row = lookupDiagram(n, m, regulation);
  return {
    plusMinusSteps: n,
    midPositions: m,
    positions: row?.positions ?? positionsFor(n, m),
    pitch: (row?.pitch ?? pitchFromPlusMinus(n, m)) as Pitch,
  };
}

export const isOctc = (f: FormState): boolean => (f.input.dutyKind ?? "oltc") === "octc";
/** Only in-tank combined on-load families carry a selector grade letter (B/C/D/DE). */
export const supportsSelectorGrade = (f: Pick<FormState, "input">): boolean =>
  (f.input.dutyKind ?? "oltc") !== "octc" &&
  f.input.preferStructure !== "compound" &&
  f.input.mounting === "in_tank";
/** An off-circuit cage (WSL / WDL) comes in sizes A / B / D / E; a drum has none. */
export const CAGE_SIZES = ["A", "B", "D", "E"] as const;
export const supportsCageSize = (f: Pick<FormState, "input">): boolean =>
  f.input.dutyKind === "octc" && f.input.preferStructure !== "drum" && f.input.mounting === "in_tank";
/**
 * The switch data that counts for the form as it stands. A value whose row is
 * hidden (a1 off circuit, b on one phase, c1 / c2 without coarse-fine, a grade
 * on a compound type) stays in the form and is left out here, so going back
 * brings the requirement back. It used to be deleted, and a type below it was
 * offered after a switch there and back (2026-12-30).
 */
export function liveInput(f: FormState): SelectInput {
  const octc = isOctc(f);
  const cage = supportsCageSize(f) ? CAGE_SIZES.find((g) => g === f.input.selectorSize) : undefined;
  return {
    ...f.input,
    furnace: f.input.furnace || undefined,
    rectifier: f.input.rectifier || undefined,
    selectorSize: supportsSelectorGrade(f) ? (f.input.selectorSize ?? "auto") : (cage ?? "auto"),
    ...(octc ? NO_A1_INSULATION : {}),
    ...(octc || f.input.regulation !== "coarse_fine" ? NO_COARSE_INSULATION : {}),
    ...(f.input.phases === "I" ? NO_PHASE_INSULATION : {}),
  };
}

const isLinear = (f: FormState): boolean => isOctc(f) || f.input.regulation === "linear";
/** The +/− range drives the duty only while its selects are on screen. */
const rangeLive = (f: FormState): boolean => isLinear(f) || !f.pm;

function formStepFraction(f: FormState): number | null {
  if (rangeLive(f) && f.tapRange?.stepPercent && f.tapRange.stepPercent > 0) {
    return f.tapRange.stepPercent;
  }
  if (f.stepPercentPct > 0) return f.stepPercentPct / 100;
  return null;
}

/** The step voltage somebody gave: the order's, or the one picked on load where 每级调压 is empty. */
const givenVolts = (f: FormState): number => (f.osUstV > 0 ? f.osUstV : !isOctc(f) && f.input.stepVoltageV > 0 ? f.input.stepVoltageV : 0);

/** 每级调压 is empty and a step voltage picked in its place: the range follows from that, beside a typed rated current too. */
export const stepFromVolts = (f: FormState): boolean =>
  formStepFraction(f) == null && givenVolts(f) > 0 && (f.currentMode === "capacity" || (f.currentBasis === "rated" && f.kind === "two_winding"));

/**
 * 每级调压 is empty and no step voltage says it either, where the range decides the current. From the capacity the
 * lowest tap then read like the rated one, a tenth too small at ±8 × 1.25 % (2027-01-02). Off circuit no step voltage
 * is asked for, so a typed rated current needs it too. A winding with no minus taps carries its rated current at most.
 */
export const lacksStep = (f: FormState): boolean =>
  formStepFraction(f) == null && !(givenVolts(f) > 0) && (f.kind === "auto" || formMinusSteps(f) > 0) &&
  (f.currentMode === "capacity" || (isOctc(f) && f.currentBasis === "rated"));

export function formMinusSteps(f: FormState): number {
  // The steps on screen, never those of the line it was read from: ±2 off circuit
  // was sized on the −12 of a +4/−12 line, 374.9 A for 276.2 (2027-01-01).
  if (rangeLive(f) && f.tapRange && f.tapRange.minus >= 0 && f.tapRange.plus + f.tapRange.minus > 0) return f.tapRange.minus;
  const n = f.pm && Number(f.pm) > 0 ? Number(f.pm) : f.input.plusMinusSteps;
  // 2026-11-04: no range at all sizes on −8, as the CLI; 0 sized on rated current.
  return n != null && n > 0 ? n : 8;
}

/** Plus steps: an uneven range's own, else the same as minus. */
export function formPlusSteps(f: FormState): number {
  if (rangeLive(f) && f.tapRange && f.tapRange.plus >= 0 && f.tapRange.minus >= 0 && f.tapRange.plus + f.tapRange.minus > 0) {
    return f.tapRange.plus;
  }
  return formMinusSteps(f);
}

export interface FormRow {
  /** On the page. */
  shown: boolean;
  /** What counts: the value of a row that applies, else 0, for the overload the amps it comes to. The form keeps the other. */
  value: number;
}

/** The impedance given for the 变压器用途 in force; 0 on 电力变 for one typed for a furnace or a rectifier. */
export const statedZk = (f: FormState): number => (f.zkOwn && applicationOf(f.input) === "power" ? 0 : f.zkPct);

/**
 * The two rows that come and go with 变压器用途 and 类型, in one place for the
 * page, the engine input, the data check and the panel read-back. A value whose
 * row does not apply stays in the form, counts nowhere, and is back with its row.
 * On 电力变 the impedance is there only where a link or the AI plugin gave one,
 * or a short-circuit current; emptied, its row goes too.
 * `editing`: its box is open, or a link failed on it.
 */
export function transformerRows(f: FormState, editing = false): { overload: FormRow; impedance: FormRow } {
  const special = isSpecial(f);
  // I / z needs two separate windings; an autotransformer needs the maker's current.
  const two = f.kind === "two_winding";
  const zk = statedZk(f);
  return {
    overload: { shown: special, value: special && f.overloadTimes > 0 ? overloadAmps(f.overloadTimes, overloadBaseA(f) ?? 0) : 0 },
    impedance: {
      shown: two && (special || zk > 0 || !!f.input.shortKa || !!f.input.shortPeakKa || editing),
      value: two ? zk : 0,
    },
  };
}

export type Application = "power" | "furnace" | "rectifier";

/** 变压器用途 in force. A line that names both (a DC furnace) keeps both marks: the furnace has the harder rules, so its name stands. */
export const applicationOf = (input: Pick<SelectInput, "furnace" | "rectifier">): Application =>
  input.furnace ? "furnace" : input.rectifier ? "rectifier" : "power";

/** 变压器用途. What was picked by hand holds over the line the form was read from, every way; the overload is never filled in. */
export function pickApplication(f: FormState, to: Application): FormState {
  return withApplication(f, to === "furnace", to === "rectifier");
}

/** Both marks as given: an order can name a furnace fed by a rectifier. */
export function withApplication(f: FormState, furnace: boolean, rectifier: boolean): FormState {
  return f.input.furnace === furnace && f.input.rectifier === rectifier ? f
    : withCapacityAmps(f, { ...f, input: { ...f.input, furnace, rectifier } });
}

const isSpecial = (f: FormState): boolean => !!f.input.furnace || !!f.input.rectifier;

/** The factor that counts. 过载倍数 takes its place on a furnace or a rectifier: two factors on one current count the overload twice. */
export const liveK = (f: FormState): number =>
  isSpecial(f) ? (f.overloadTimes > 0 ? 1 : BASIS_DEFAULT_K[f.currentBasis]) : f.safetyK;

/** The current 过载倍数 multiplies: the one 选型电流 names, as 电流安全系数 does on any other transformer. Null while it is not known. */
export function overloadBaseA(f: FormState): number | null {
  const g: FormState = { ...f, overloadTimes: 0 };
  const rated = g.currentBasis === "rated", amps = g.input.throughCurrentA;
  if (g.currentMode === "capacity" ? !(g.transformerMva > 0) || lacksStep(g) : !(amps > 0)) return null;
  const d = g.currentMode === "capacity" ? deriveDuty(formSpec(g)) : carriedDuty(g);
  // An order's maximum below the calculated current is left out beside an overload.
  const a = !d ? amps : rated ? d.ratedA : Math.max(d.maxA, d.calcMaxA);
  return Number.isFinite(a) && a > 0 ? a : null;
}

/** 过载倍数. */
export function setOverloadTimes(f: FormState, n: number): FormState {
  // As many decimals as a link keeps.
  const overloadTimes = Math.round(n * 1e8) / 1e8;
  return f.overloadTimes === overloadTimes ? f : withCapacityAmps(f, { ...f, overloadTimes });
}

/**
 * A furnace from before 过载倍数: what 电流安全系数 and the overload in amps (0 when there is none) came to together, as the one factor.
 * The amps count from the lowest-tap current up, as the sizing takes them, before a factor beside them does.
 */
export function joinFactors(f: FormState, k: number, amps: number): FormState {
  const base = overloadBaseA(f), first = BASIS_DEFAULT_K[f.currentBasis];
  const times = !(amps > 0) ? (saysOverload(k, f.currentBasis) ? k : 0) : !base ? 0
    : f.currentBasis === "rated" ? Math.max(k, amps / base) : k > 1 ? (Math.max(amps, base) * k) / base : amps / base;
  return setOverloadTimes({ ...f, safetyK: first, safetyKOwn: undefined }, times);
}

/**
 * Beside an overload the order's maximum below the calculated current is left
 * out, so the current a capacity gives can change with either. One that was
 * turned from the capacity, and not touched since, is taken again: it kept the
 * old figure, lost its capacity and was sized a step too small (2027-01-01).
 */
function withCapacityAmps(was: FormState, next: FormState): FormState {
  const a = carriedDuty(was) ? capacityBasisA({ ...next, currentMode: "capacity" }) : null;
  return a == null ? next : { ...next, input: { ...next.input, throughCurrentA: Math.round(a * 10) / 10 } };
}

/** Transformer → duty. The one place current, Ust and Um come from. */
export function formSpec(f: FormState): TransformerSpec {
  const overload = transformerRows(f).overload.value;
  const spec: TransformerSpec = {
    kind: f.kind,
    tapPoint: f.tapPoint,
    winding: f.winding,
    phases: f.input.phases,
    // Three units make the bank the three-phase formulas are written for.
    mva: f.currentMode === "capacity" ? f.transformerMva * (f.singleUnit ? 3 : 1) : 0,
    ...(f.singleUnit ? { singleUnit: true } : {}),
    tapKv: f.windingRatedKv,
    hvKv: f.hvKv,
    mvKv: f.mvKv,
    minusSteps: formMinusSteps(f),
    ...(f.kind === "auto" && (f.tapPoint === "neutral" || f.tapPoint === "auto_junction")
      ? { plusSteps: formPlusSteps(f), regulates: f.autoReg }
      : f.kind === "auto" && f.tapPoint === "auto_mv_line"
        ? { plusSteps: formPlusSteps(f), regulates: f.autoRegLine }
        : {}),
    stepFraction: formStepFraction(f),
    stepFractionStated: f.stepStated === true,
    safetyK: liveK(f),
    currentBasis: f.currentBasis,
    ...earthRequirement(f.earthUm, f.input.bilKv, f.input.pfKv, isOctc(f), f.input.mounting === "reactor"),
    ...(f.currentMode === "capacity" && f.osImaxA > 0 ? { statedMaxA: f.osImaxA } : {}),
    ...(f.input.furnace ? { furnace: true } : {}),
    ...(f.input.rectifier ? { rectifier: true } : {}),
    ...(f.currentMode === "capacity" && overload > 0 ? { overloadA: overload, overloadTimes: f.overloadTimes } : {}),
    // The order's step voltage holds whichever way the current is entered.
    ...(f.osUstV > 0 ? { statedStepV: f.osUstV } : {}),
    ...(f.market ? { market: f.market } : {}),
  };
  return stepFromVolts(f) ? { ...spec, stepFraction: stepFractionFor(spec, givenVolts(f)) } : spec;
}

function withOctcSeries(duty: SelectInput): SelectInput {
  if ((duty.dutyKind ?? "oltc") !== "octc") {
    // The reactor switch (HWDK) is vacuum, whatever the hidden choice says.
    return duty.mounting === "reactor"
      ? { ...duty, preferVacuum: true, medium: "oil_vacuum" }
      : duty;
  }
  // 2026-11-04: auto goes to the engine, like the CLI (WSG on D is II).
  const series = duty.octcSeries ?? "auto";
  return {
    ...duty,
    octcSeries: series,
    preferVacuum: false,
    medium: "oil",
  };
}

type FormSizing =
  | { ok: true; input: SelectInput; duty: DutyBasis }
  | { ok: false; msgKey: "kBelowOne" | "needMva" | "needInput" }
  | { ok: false; duty: DutyBasis; held?: true };

/** +0 / −0: a range that regulates nothing, never the ±8 of an untouched form. A ±N counts only where it is on screen. */
export const noSteps = (f: FormState): boolean => rangeLive(f) && f.tapRange == null && f.tapPlus <= 0 && f.tapMinus <= 0;

/** The +a / −b row: the only entry on a linear switch, the custom one beside ±N. */
export const stepsLabel = (f: FormState): "tapSteps" | "tapStepsCustom" =>
  isOctc(f) || f.input.regulation === "linear" ? "tapSteps" : "tapStepsCustom";

/** What the page sends to the engine, or why it sends nothing. */
export function formSelectInput(f: FormState): FormSizing {
  const k = liveK(f);
  if (k > 0 && k < 1) return { ok: false, msgKey: "kBelowOne" };
  if (f.currentMode === "capacity" && !(f.transformerMva > 0)) return { ok: false, msgKey: "needMva" };
  // An emptied current read as a duty no type fits (2027-01-01).
  if (noSteps(f) || lacksStep(f) || (f.currentMode === "current" && !(f.input.throughCurrentA > 0))) return { ok: false, msgKey: "needInput" };
  const spec = formSpec(f);
  const d = deriveDuty(spec);
  const rows = transformerRows(f);
  // An OS current or step voltage far off the calculated duty means a
  // different winding arrangement: hold the type until it is checked.
  if (d.ok && !isOctc(f) && (spec.statedMaxA || spec.statedStepV)) {
    const base = deriveDuty({ ...spec, statedMaxA: undefined, statedStepV: undefined });
    if (conflictingDuty(base, spec.statedMaxA, spec.statedStepV, spec.stepFractionStated, f.kind === "auto") && base.ok) {
      const note = conflictNote(base, spec.statedMaxA, spec.statedStepV);
      return {
        ok: false,
        held: true,
        duty: {
          ...d,
          ok: false,
          errorZh: note.zh,
          errorEn: note.en,
        },
      };
    }
  }
  if (!d.ok) return { ok: false, duty: d };
  // To the millivolt: a step percent worked back from 1500 V gives 1500.0000007 V,
  // which must not count as over a 1500 V limit.
  const ust = d.stepV != null && d.stepV > 0 ? Math.round(d.stepV * 1000) / 1000 : null;
  const input = liveInput(f);
  const dry = input.mounting === "dry_type";
  const sized: SelectInput = {
    ...input,
    // No row says it: it goes with the mounting, whatever a link has.
    medium: dry ? "dry" : input.medium !== "dry" ? input.medium : input.preferVacuum ? "oil_vacuum" : "oil",
    // A size asks for a cage, as a grade asks for a combined switch.
    ...(isOctc(f) && input.selectorSize !== "auto" ? { preferStructure: "cage" as const } : {}),
    // 2026-12-18 Eric: 绕组绝缘水平 offers B / C / D / DE again, beside 自动
    // and 填耐压值 (2026-12-11 had dropped the hand pick, #109). A grade below
    // the Um default is kept with a caution, as the CLI's --grade.
    connection: d.connection,
    ...(input.furnace || input.rectifier ? { overload: d.overloadA ? "stated" as const : f.currentMode === "current" && f.currentBasis !== "rated" && !f.ampsFromMva ? "typed" as const : "missing" as const } : {}),
    transformerKind: f.kind,
    combinedOnly: d.combinedOnly,
    ...(f.kind !== "auto" || f.tapPoint === "neutral" ? { tapWindingKv: d.umSystemKv } : {}),
    ...(f.kind === "auto" ? { autoHvKv: d.umSystemKv } : {}),
    ...(d.systemFloorKv ? { systemUmKv: d.systemFloorKv } : {}),
    // 2026-11-04 r3 ORDERS-11: country practice on the grade, as the CLI.
    ...(f.market ? { market: f.market } : {}),
    umKv: d.umKv,
    stepVoltageV: ust ?? (f.stepPercentPct > 0 ? 0 : f.input.stepVoltageV),
  };
  const { shortKa, shortS, shortPeakKa } = input;
  const short = {
    shortKa: undefined, shortS: undefined, shortPeakKa: undefined,
    ...shortNeed({ shortKa, shortS, shortPeakKa, zkPct: rows.impedance.value }, formFaultAmps(f, d)),
    ...(shortKa || shortPeakKa || rows.impedance.value ? { shortStated: true } : {}),
  };
  if (f.currentMode === "capacity") {
    if (!(d.dutyA > 0)) return { ok: false, msgKey: "needMva" };
    return { ok: true, input: withOctcSeries({ ...sized, throughCurrentA: d.dutyA, ...short }), duty: d };
  }
  // A known overload stays one beside a typed current: it sizes the switch, and the short circuit stands on the typed one.
  // Nothing typed yet is asked for below, never covered up by the overload.
  if (rows.overload.value > 0 && f.input.throughCurrentA > 0) {
    const amps = f.input.throughCurrentA;
    // The rise over the range is a two-winding one; an autotransformer has its worst tap only from its capacity.
    const from = carriedDuty(f);
    const duty = withTypedOverload(d, {
      given: rows.overload.value, times: f.overloadTimes, amps,
      lowest: from?.maxA ?? (f.kind === "two_winding" ? formFaultAmps(f, d).lowest : null) ?? amps,
      calc: from?.maxRule === "stated" ? from.calcMaxA : undefined,
      basis: f.currentBasis, k: k > 0 ? k : BASIS_DEFAULT_K[f.currentBasis], auto: f.kind === "auto",
      noUsual: !input.furnace,
    });
    return { ok: true, input: withOctcSeries({ ...sized, overload: "stated", throughCurrentA: duty.dutyA, ...short }), duty };
  }
  // Turned from a capacity whose order gives a larger maximum: that still counts.
  const from = carriedDuty(f);
  if (from && !from.sizedOn.withK) return {
    ok: true, input: withOctcSeries({ ...sized, throughCurrentA: from.dutyA, ...short }),
    duty: { ...d, typedA: f.input.throughCurrentA, maxRule: "stated", dutyA: from.dutyA, sizedOn: from.sizedOn, cautionsZh: d.cautionsZh.filter((c) => c !== RATED_SHORT.zh), cautionsEn: d.cautionsEn.filter((c) => c !== RATED_SHORT.en) },
  };
  // A typed current is rated or lowest-tap, times the factor (#124).
  const a = typedDutyA(f.input.throughCurrentA, f.currentBasis, k);
  return { ok: true, input: withOctcSeries({ ...sized, throughCurrentA: a, ...short }), duty: d };
}

const basisA = (d: DutyBasis) => (d.currentBasis === "rated" ? d.ratedA : d.maxA);

/** The rated or lowest-tap current the capacity gives, without the factor or an overload, which stays in its own field. */
export function capacityBasisA(f: FormState): number | null {
  // Without the range only the rated current is known.
  if (f.currentBasis !== "rated" && lacksStep({ ...f, currentMode: "capacity" })) return null;
  try {
    const d = deriveDuty(formSpec(f));
    const a = basisA(d);
    return d.ok && Number.isFinite(a) && a > 0 ? a : null;
  } catch {
    return null;
  }
}

/**
 * The capacity the current was turned from, while nobody has changed the figure.
 * Never told from the figure alone: a typed 243 A is also what the 25 MVA of an
 * untouched form gives at 66 kV.
 */
function carriedDuty(f: FormState): DutyBasis | null {
  if (!f.ampsFromMva || f.currentMode === "capacity" || f.voltageMode !== "winding" || !(f.transformerMva > 0) || lacksStep({ ...f, currentMode: "capacity" })) return null;
  const d = deriveDuty(formSpec({ ...f, currentMode: "capacity" }));
  return d.ok && Math.round(basisA(d) * 10) / 10 === f.input.throughCurrentA ? d : null;
}

/**
 * What the form's short circuit is judged on: the same current for the type and
 * for the data check. Turning MVA into amps changes no transformer, so the
 * current it gave keeps the base of its capacity: unrounded, on the step the
 * order's Ust implies, without the order's load limit.
 */
export function formFaultAmps(f: FormState, d: DutyBasis): FaultAmps {
  if (f.currentMode === "capacity") return faultAmps(d);
  const rated = f.currentBasis === "rated";
  const from = carriedDuty(f);
  if (!from) return faultAmps(d, { amps: f.input.throughCurrentA, rated });
  const at = faultAmps(from);
  // Beside the order's own maximum the calculated current already has its step and its own name, or reads the same.
  if (at.raised || (from.maxRule === "stated" && !from.sizedOn.withK)) return at;
  const n = from.calc?.minusSteps ?? 0;
  // Beside a typed rated current the working shows the rise to the lowest tap. The order's own maximum is no such rise.
  return rated && f.kind === "two_winding" && n && at.amps > from.ratedA && at.amps <= from.calcMaxA * (1 + 1e-9)
    ? { amps: at.amps, lowest: at.amps, raised: { ratedA: from.ratedA, steps: n, fraction: (1 - from.ratedA / at.amps) / n } } : at;
}

/**
 * What the card says when the page sends nothing. 工况未填全 only while a value
 * is really missing (2026-12-29: 500 kV at the line end said so with every
 * row ticked, and never that it is above the catalogue).
 */
export function refusalKey(f: FormState, r: Extract<FormSizing, { ok: false }>): "needInput" | "checkData" | "noMatch" {
  if ("held" in r && r.held) return "checkData";
  const voltage = f.kind === "auto" ? f.hvKv > 0 && f.mvKv > 0 : f.windingRatedKv > 0;
  const load = f.currentMode === "capacity" ? f.transformerMva > 0 : f.input.throughCurrentA > 0;
  if (!voltage || !load || noSteps(f) || lacksStep(f)) return "needInput";
  return "duty" in r && r.duty.outside ? "noMatch" : "checkData";
}

/** One range as the form holds it: the selects, the live range and the geometry. */
type RangeFields = Pick<FormState, "pm" | "tapPlus" | "tapMinus" | "tapRange"> &
  Geometry & { regulation: Regulation };

function withRange(f: FormState, r: RangeFields): FormState {
  return {
    ...f,
    pm: r.pm,
    tapPlus: r.tapPlus,
    tapMinus: r.tapMinus,
    tapRange: r.tapRange,
    input: {
      ...f.input,
      regulation: r.regulation,
      plusMinusSteps: r.plusMinusSteps,
      positions: r.positions,
      midPositions: r.midPositions,
      pitch: r.pitch,
    },
  };
}

/** The ±N of one 调压方式 for a ±N picked on another: up to the first it is made with, never down; ±18 and more has no row to go to. */
const liftPm = (n: number, reg: Regulation): number => pmStepOptionsFor(reg).find((o) => o >= n) ?? n;

/** `stepsFrom` belongs to this form: its on-load steps are what that ±N gives on the 调压方式 in force. */
function stepsFromFits(f: FormState): boolean {
  const from = f.stepsFrom;
  if (!from) return true;
  const { input } = f, octc = isOctc(f);
  const r = octc ? f.oltcRange : f.pm ? { plus: Number(f.pm), minus: Number(f.pm), positions: input.positions } : f.tapRange;
  if (!f.pm) return (octc || input.regulation === "linear") && r?.plus === from.steps && r.minus === from.steps && r.positions === 2 * from.steps + 1;
  const reg = octc ? f.oltcRegulation : input.regulation;
  if (reg === "linear" || reg === from.regulation) return false;
  const n = liftPm(from.steps, reg);
  return Number(f.pm) === n && r?.plus === n && r.minus === n && r.positions === geometryForPm(n, reg).positions;
}

/** What a link keeps for a choice that is not in force, and that this form could not have. */
export function strayKept(f: FormState): Array<"stepsFrom" | "dryOwn" | "otherTap" | "bankPhases" | "ampsHeld"> {
  const other = f.otherTap && (f.kind === "auto" ? "two_winding" : "auto");
  return [
    ...(stepsFromFits(f) ? [] : ["stepsFrom" as const]),
    ...(f.dryOwn && (f.input.mounting !== "dry_type" || (isOctc(f) ? f.oltcRegulation : f.input.regulation) === "linear") ? ["dryOwn" as const] : []),
    ...(other && (!TAP_POINTS_FOR[other].includes(f.otherTap!.tapPoint) ||
      (other === "two_winding" && f.winding === "delta" && f.otherTap!.tapPoint === "neutral")) ? ["otherTap" as const] : []),
    ...(f.bankPhases && !f.singleUnit ? ["bankPhases" as const] : []),
    ...(f.ampsHeld && (f.currentMode !== "capacity" || !(f.input.throughCurrentA > 0) || f.voltageMode !== "winding") ? ["ampsHeld" as const] : []),
  ];
}

/**
 * The steps on screen, the live range and the switch's positions say the same.
 * A link where they do not showed one range and sized another (2027-01-01).
 */
export function stepsAgree(f: FormState): boolean {
  const { input, tapRange: r, tapPlus: plus, tapMinus: minus } = f, octc = isOctc(f);
  const preset = !isLinear(f) && !!f.pm;
  if (!preset && plus + minus <= 0) return !r || r.plus + r.minus <= 0;
  if (r && !preset && (r.plus !== plus || r.minus !== minus || Math.abs((r.stepPercent ?? 0) * 100 - f.stepPercentPct) > 1e-6)) return false;
  // Off circuit without a live range the ±N waiting in `pm` is sized on: the one on view, or ±8 under ±2 (octcDefaultRange).
  if (!preset && !r && !(octc && plus === minus && (f.pm === String(plus) || (plus === 2 && f.pm === "8")))) return false;
  const g = octc ? octcGeometry(plus, minus)
    : preset ? geometryForPm(Number(f.pm), input.regulation, input.midPositions === 1 ? 1 : 3)
    : input.regulation === "linear" ? octcGeometry(plus, minus)
    : (({ mid, ...x }) => ({ ...x, midPositions: mid }))(geometryForRange(plus, minus, input.regulation));
  if (r && !preset && r.positions !== g.positions) return false;
  // 中间位 and pitch count on 正反调 and 粗细调 only; links of 3.6.5 have others beside linear steps.
  return (["positions", "plusMinusSteps", ...(isLinear(f) ? [] : ["midPositions", "pitch"] as const)] as const).every((k) => input[k] === g[k]);
}

/** OCTC contact: plus + minus + 1 positions, no mid (as the CLI --octc). */
function octcGeometry(plus: number, minus: number): Geometry {
  const positions = plus + minus + 1;
  return {
    plusMinusSteps: undefined,
    positions,
    midPositions: 0,
    pitch: defaultPitch(positions, "linear") as Pitch,
  };
}

/**
 * 无载 with no stated range: the selects show ±2 (6x5, the engine default)
 * and the duty stays on −8 (pm 8, no live range), as the CLI --octc.
 */
function octcDefaultRange(): RangeFields {
  return { pm: "8", tapPlus: 2, tapMinus: 2, tapRange: null, regulation: "linear", ...octcGeometry(2, 2) };
}

/** The range a read line gives in one mode (same rules as the CLI --line). */
function lineRangeFields(s: LineSettings, octc: boolean, baseReg: Regulation, stepPct: number): RangeFields {
  const stepPercent = stepPct > 0 ? stepPct / 100 : null;
  if (octc) {
    if (s.plus == null || s.minus == null) return octcDefaultRange();
    const g = octcGeometry(s.plus, s.minus);
    return {
      pm: "",
      tapPlus: s.plus,
      tapMinus: s.minus,
      tapRange: { plus: s.plus, minus: s.minus, positions: g.positions!, stepPercent },
      regulation: "linear",
      ...g,
    };
  }
  const keepReg: Regulation = baseReg === "linear" ? "reversing" : baseReg;
  if ((s.plus != null && s.minus != null && s.plus !== s.minus) || s.regulation === "linear") {
    // An uneven +a/−b keeps W/G on the Fig. 3-3 row (+4/−12 →
    // 10193W) with the real minus steps.
    const plus = s.plus ?? 8;
    const minus = s.minus ?? 8;
    const reg = s.regulation ?? keepReg;
    const g = geometryForRange(plus, minus, reg);
    return {
      pm: "",
      tapPlus: plus,
      tapMinus: minus,
      tapRange: { plus, minus, positions: g.positions, stepPercent },
      regulation: reg,
      plusMinusSteps: g.plusMinusSteps,
      positions: g.positions,
      midPositions: g.mid,
      pitch: g.pitch,
    };
  }
  const n = s.plus ?? 8;
  const want = s.regulation ?? keepReg;
  const reg: Regulation = pmStepOptionsFor(want).includes(n) ? want : "reversing";
  return { pm: String(n), tapPlus: n, tapMinus: n, tapRange: null, regulation: reg, ...geometryForPm(n, reg) };
}

/** The range on screen now, mapped onto 无载. */
function rangeToOctc(f: FormState): RangeFields {
  const live = !f.pm || f.input.regulation === "linear" ? f.tapRange : null;
  if (live) {
    const g = octcGeometry(live.plus, live.minus);
    return {
      pm: f.pm,
      tapPlus: live.plus,
      tapMinus: live.minus,
      tapRange: { ...live, positions: g.positions! },
      regulation: "linear",
      ...g,
    };
  }
  const n = Number(f.pm) > 0 ? Number(f.pm) : 8;
  // Only the ±8 OLTC default becomes ±2; a picked ±5 stays (current 8 % low otherwise).
  if (n === 8) return octcDefaultRange();
  return { pm: f.pm, tapPlus: n, tapMinus: n, tapRange: null, regulation: "linear", ...octcGeometry(n, n) };
}

/**
 * The range on screen now, mapped back onto 有载. A ±N preset (pm) comes
 * back as it was, 中间位 included (`positions`: what it had on load); the OCTC
 * ±2 display and +/− edits do not stay in force.
 */
function rangeToOltc(f: FormState, reg: Regulation, positions?: number): RangeFields {
  if (!f.pm && f.tapRange) {
    const { plus, minus } = f.tapRange;
    const g = geometryForRange(plus, minus, reg);
    return {
      pm: "",
      tapPlus: plus,
      tapMinus: minus,
      tapRange: { ...f.tapRange, positions: g.positions },
      regulation: reg,
      plusMinusSteps: g.plusMinusSteps,
      positions: g.positions,
      midPositions: g.mid,
      pitch: g.pitch,
    };
  }
  const n = Number(f.pm) > 0 ? Number(f.pm) : 8;
  if (reg === "linear") {
    const positions = 2 * n + 1;
    return {
      pm: "",
      tapPlus: n,
      tapMinus: n,
      tapRange: { plus: n, minus: n, positions, stepPercent: f.stepPercentPct > 0 ? f.stepPercentPct / 100 : null },
      regulation: "linear",
      plusMinusSteps: undefined,
      positions,
      midPositions: 0,
      pitch: defaultPitch(positions, "linear") as Pitch,
    };
  }
  const mid = ([1, 3] as const).find((m) => hasMid(n, m, reg) && geometryForPm(n, reg, m).positions === positions);
  return { pm: String(n), tapPlus: n, tapMinus: n, tapRange: null, regulation: reg, ...geometryForPm(n, reg, mid) };
}

const lineStep = (s: LineSettings): number => (s.stepPct != null && s.stepPct > 0 ? s.stepPct : 1.25);
const connFor = (p: TapPoint): SelectInput["connection"] => (p === "neutral" ? "Y" : "D");

/** Where the switch sits at first (auto: junction; delta: line end). */
const firstTap = (kind: TransformerKind, winding: WindingConnection): OtherTap => kind === "auto"
  ? { tapPoint: "auto_junction", tapForced: false }
  : { tapPoint: winding === "delta" ? "line_end" : "neutral", tapForced: winding === "delta" };

/**
 * 类型. 开关位置 has its own choices on each, so each keeps its own: one picked
 * at the line end was back at the neutral after a look at 自耦变, 126 kV down
 * to 72.5 (2027-01-01).
 */
export function pickKind(f: FormState, k: TransformerKind): FormState {
  if (k === f.kind) return f;
  const to = f.otherTap ?? firstTap(k, f.winding), own = firstTap(f.kind, f.winding);
  return {
    ...f,
    ...to,
    kind: k,
    otherTap: f.tapPoint === own.tapPoint && f.tapForced === own.tapForced ? undefined : { tapPoint: f.tapPoint, tapForced: f.tapForced },
    input: { ...f.input, connection: connFor(to.tapPoint) },
  };
}

/** Fill the form from one read line (s = tenderLineSettings for the current mode). */
function applyLine(f: FormState, tl: TenderLine, s: LineSettings, octc: boolean): FormState {
  const step = lineStep(s);
  const phases: SelectInput["phases"] = s.phases === "I" ? "I" : "III";
  const next: FormState = {
    ...f,
    lineRead: tl,
    currentMode: "capacity",
    voltageMode: "winding",
    transformerMva: s.mva,
    singleUnit: false,
    mvaCustom: false,
    ampsFromMva: undefined,
    ampsHeld: undefined,
    stepsFrom: undefined,
    dryOwn: undefined,
    otherTap: undefined,
    bankPhases: undefined,
    kind: s.kind,
    ...(s.kind === "auto"
      ? {
          hvKv: s.hvKv ?? f.hvKv,
          mvKv: s.mvKv ?? f.mvKv,
          windingRatedKv: INITIAL_FORM.windingRatedKv,
          winding: INITIAL_FORM.winding,
        }
      : {
          windingRatedKv: s.tapKv ?? f.windingRatedKv,
          winding: s.winding,
          hvKv: INITIAL_FORM.hvKv,
          mvKv: INITIAL_FORM.mvKv,
        }),
    tapPoint: s.tapPoint,
    tapForced: false,
    autoReg: s.tapPoint !== "auto_mv_line" ? (s.regulates ?? INITIAL_FORM.autoReg) : INITIAL_FORM.autoReg,
    autoRegLine: s.tapPoint === "auto_mv_line" ? (s.regulates ?? INITIAL_FORM.autoRegLine) : INITIAL_FORM.autoRegLine,
    earthUm: s.earthUm ?? 0,
    osImaxA: 0,
    overloadTimes: 0,
    osUstV: 0,
    zkPct: 0,
    zkOwn: undefined,
    market: INITIAL_FORM.market,
    safetyK: INITIAL_FORM.safetyK,
    safetyKOwn: undefined,
    currentBasis: INITIAL_FORM.currentBasis,
    stepPercentPct: step,
    stepPctCustom: false,
    stepStated: s.stepPct != null && s.stepPct > 0,
    input: {
      ...f.input,
      octcContact: undefined,
      // The short circuit of the last transformer has no row to empty by hand.
      shortKa: undefined,
      shortS: undefined,
      shortPeakKa: undefined,
      furnace: tl.specialDuty?.includes("furnace") || undefined,
      rectifier: tl.specialDuty?.includes("rectifier") || undefined,
      ester: tl.specialDuty?.includes("ester") || undefined,
      connection: connFor(s.tapPoint),
      umKv: 0,
      phases,
      ...NO_STATED_INSULATION,
      bilKv: undefined,
      pfKv: undefined,
      selectorSize: "auto",
      ...(tl.dryType
        ? { mounting: "dry_type" as const, medium: "dry" as const }
        : f.input.mounting === "dry_type" || f.input.mounting === "reactor"
          ? {
              mounting: DEFAULT_INPUT.mounting,
              medium: f.input.preferVacuum ? ("oil_vacuum" as const) : ("oil" as const),
            }
          : {}),
    },
  };
  return withRange(next, lineRangeFields(s, octc, "reversing", step));
}

/**
 * Map a tender line (from AI plugin `line` / CLI `--line`) onto a form.
 * Returns `f0` unchanged when the line cannot be parsed.
 */
export function readLine(f0: FormState, text: string, octc?: boolean): FormState {
  const tl = parseTenderLine(text);
  if (!tl) return f0;
  const wantOctc = octc ?? (tl.offCircuitOnly || isOctc(f0));
  const f = wantOctc && !isOctc(f0) ? toOctc(f0) : f0;
  const r = tenderLineSettings(tl, { octc: wantOctc });
  if (!r.ok) return f0;
  return applyLine(f, tl, r.s, wantOctc);
}

/** 无载. */
export function toOctc(f: FormState): FormState {
  if (isOctc(f)) return f;
  // Dry made it linear: what it was before is still what it goes back to.
  const dried = f.input.mounting === "dry_type" && f.input.regulation === "linear";
  let next: FormState = dried ? f : { ...f, oltcRegulation: f.input.regulation };
  next = withRange(next, rangeToOctc(next));
  // B…DE and the on-load construction wait for the way back; so do a1 and c1 / c2 (liveInput).
  return swapDutyPicks(f, {
    ...next,
    input: { ...next.input, dutyKind: "octc", octcSeries: next.input.octcSeries ?? "auto" },
  });
}

/** What an off-circuit job starts from: five positions, ±2 × 2.5 % (2026-12-29 Eric: 选一个比较 popular 的 preset). */
export const OCTC_PRESET = { steps: 2, pct: 2.5 } as const;

/**
 * 无载 picked on the page. The on-load steps never come along: ±9 and more is
 * past every off-circuit type (17 positions), so the switch gave no type. The
 * preset is in force, not a display: the current is that of its −5 % tap.
 * Off-circuit steps left from last time come back instead of the preset.
 */
export function pickOctc(f: FormState): FormState {
  if (isOctc(f)) return f;
  const last = f.octcRange;
  const plus = last?.plus ?? OCTC_PRESET.steps, minus = last?.minus ?? OCTC_PRESET.steps;
  const pct = last ? pctOf(last) : OCTC_PRESET.pct;
  const own = {
    plus: f.tapPlus,
    minus: f.tapMinus,
    positions: f.input.positions ?? f.tapPlus + f.tapMinus + 1,
    stepPercent: f.stepPercentPct > 0 ? f.stepPercentPct / 100 : null,
  };
  const next = toOctc(f);
  // A Y-D or series-parallel wiring left from last time has two positions, not the preset's five.
  if (!last && isTwoPosition(next.input.octcSeries)) next.input = { ...next.input, octcSeries: "auto" };
  return { ...commitRange({ ...next, tapPlus: plus, tapMinus: minus, stepPercentPct: pct }, plus, minus, pct), oltcRange: own, octcRange: null };
}

/**
 * 接线方式 picked on the page. Y-D and series-parallel switches have two
 * positions, so the untouched ±2 becomes +1 / −0 there and comes back after
 * (#178). Steps somebody set stay, and the card says what does not fit. The
 * on-load ±N waits in `pm`: cleared here, ±12 came back as +8/−8 (2027-01-01).
 */
export function pickOctcSeries(f: FormState, series: SelectInput["octcSeries"]): FormState {
  if (series === f.input.octcSeries) return f;
  const input = { ...f.input, octcSeries: series };
  const next = { ...f, input: { ...input, ...contactAfter(f.input, input) } };
  const { steps } = OCTC_PRESET;
  if (isTwoPosition(series) && f.tapPlus === steps && f.tapMinus === steps) return commitRange(next, 1, 0, f.stepPercentPct);
  if (!isTwoPosition(series) && isTwoPosition(f.input.octcSeries) && f.tapPlus === 1 && f.tapMinus === 0) {
    return commitRange(next, steps, steps, f.stepPercentPct);
  }
  return next;
}

const pctOf = (r: ParsedTapRange): number => (r.stepPercent == null ? 0 : Math.round(r.stepPercent * 1e6) / 1e4);

/** 有载: put back the on-load 调压方式 and range. */
export function toOltc(from: FormState): FormState {
  if (!isOctc(from)) return from;
  const own = from.oltcRange;
  const f: FormState = !own ? from : {
    ...from,
    tapPlus: own.plus,
    tapMinus: own.minus,
    tapRange: from.pm || own.plus + own.minus <= 0 ? null : own,
    stepPercentPct: pctOf(own),
    oltcRange: null,
  };
  // Dry picked off circuit: the dry on-load types are linear only (#175). Dry left there: what it was before.
  const reg = f.input.mounting === "dry_type" && !f.dryOwn ? "linear" : f.oltcRegulation;
  const load: FormState = { ...f, input: { ...f.input, dutyKind: "oltc" } };
  let next: FormState;
  if (own && own.plus + own.minus <= 0) next = { ...load, pm: "", input: { ...load.input, regulation: reg } };
  else if (f.stepsFrom) next = layPicked(load, f.stepsFrom, reg);
  else {
    next = withRange(load, rangeToOltc(f, f.oltcRegulation, own?.positions));
    if (reg !== f.oltcRegulation) next = pickRegulation(next, reg);
  }
  return swapDutyPicks(from, {
    ...next,
    oltcRegulation: f.oltcRegulation,
    octcRange: from.tapRange || noSteps(from)
      ? { ...(from.tapRange ?? { plus: 0, minus: 0, positions: 1 }), stepPercent: from.stepPercentPct > 0 ? from.stepPercentPct / 100 : null } : null,
  });
}

/** +/− selects (and a step % change while they drive the duty). */
export function commitRange(f: FormState, plus: number, minus: number, pct: number): FormState {
  if (!(plus >= 0) || !(minus >= 0) || plus + minus <= 0) return { ...f, tapRange: null };
  const octc = isOctc(f);
  const reg = f.input.regulation;
  // A W/G custom +a/−b takes the Fig. 3-3 row (+4/−12 → 10193W).
  const g = !octc && reg !== "linear" ? geometryForRange(plus, minus, reg) : null;
  const range: ParsedTapRange = {
    plus,
    minus,
    positions: g?.positions ?? plus + minus + 1,
    stepPercent: pct > 0 ? pct / 100 : null,
  };
  const input: SelectInput = g
    ? {
        ...f.input,
        positions: g.positions,
        plusMinusSteps: g.plusMinusSteps,
        midPositions: g.mid,
        pitch: g.pitch,
      }
    : {
        ...f.input,
        positions: range.positions,
        plusMinusSteps: undefined,
        midPositions: octc || reg === "linear" ? 0 : 1,
        pitch: defaultPitch(range.positions, octc ? "linear" : reg) as Pitch,
      };
  return { ...f, tapPlus: plus, tapMinus: minus, tapRange: range, input };
}

/**
 * ± 级数 select. 自定义 ("") opens the +/− selects on the current ±N.
 * 2026-11-04 (r3 UI-6): it keeps the step % on screen. Resetting to 1.25
 * took a 2.5 % line from 384.9 A to 329.9 A and a 350 A switch.
 */
export function pickPm(was: FormState, raw: string): FormState {
  const f: FormState = was.stepsFrom && !isOctc(was) ? { ...was, stepsFrom: undefined } : was;
  if (!raw) {
    const n = Number(f.pm) > 0 ? Number(f.pm) : 8;
    // An empty 每级调压 stays empty and is asked for, as everywhere else.
    return commitRange({ ...f, pm: "", tapPlus: n, tapMinus: n }, n, n, f.stepPercentPct);
  }
  const n = Number(raw);
  // Off-circuit and linear have no mid positions: ±2 is five positions, not
  // the on-load table's seven (panel showed 6x5A with 工作位置数 7, 2026-12-12).
  if (isLinear(f) && Number.isFinite(n) && n > 0) {
    return commitRange({ ...f, pm: "" }, n, n, f.stepPercentPct);
  }
  const next: FormState = { ...f, pm: raw, tapRange: null };
  if (!Number.isFinite(n) || n <= 0) return next;
  // Always the brochure mid for this ±N: mid 1 carried from ±4…±7 onto ±8
  // would emit 18171W instead of the commercial 10193W.
  return { ...next, tapPlus: n, tapMinus: n, input: { ...next.input, ...geometryForPm(n, next.input.regulation) } };
}

/**
 * 调压方式 (on-load only). 2026-11-04 final UI-12: moved here from the page.
 * An even live range (a ±10 linear line, a custom +12/−12) went to the ±8
 * default on W/G (340.9 A on a 350 A switch for a 363.6 A duty), and linear
 * took stale +/− selects after a ±12 pick (+8/−8).
 *
 * There and back (2027-01-01: ±8 came back from linear as a custom +8/−8, without its 中间位;
 * ±4 came back from 粗细调 as ±8):
 * - a ±N somebody picked stays known while only 调压方式 changes. What is laid
 *   depends on it and on the 调压方式 in force, not on the way there: itself with
 *   its 中间位 on its own 调压方式, +N/−N on linear, and on the other one the usual
 *   rule, a ±N below its list goes up to the first of it (±4 to 粗细调: ±8).
 * - any other range is the user's own, also an even one set in linear, back at
 *   the first figures or not: it stays as it is, +8/−6 as +8/−6.
 * No way through here gives fewer steps than the user picked.
 */
export function pickRegulation(from: FormState, reg: Regulation): FormState {
  const { regulation: was, mounting, midPositions } = from.input;
  // The one in force picked again changes nothing (a read ±2 went up to ±4).
  if (isOctc(from) || (from.pm && reg === was)) return from;
  // Picked while dry, it takes the place of the one dry was to put back (±4 by hand went to ±8 with it).
  const f = mounting === "dry_type" && reg !== was ? { ...from, oltcRegulation: reg, dryOwn: reg !== "linear" || undefined } : from;
  const n = Number(f.pm) > 0 ? Number(f.pm) : 0;
  const mid = midPositions === 1 ? 1 : 3;
  const picked = f.stepsFrom ?? (n && was !== "linear" ? { steps: n, regulation: was, mid: hasMid(n, mid, was) ? mid : preferredMid(n, was) } as const : null);
  if (picked) return layPicked(f, picked, reg);
  // +0/−0 is asked for, never filled in.
  if (!f.tapRange) return { ...f, input: { ...f.input, regulation: reg } };
  const { plus, minus } = f.tapRange;
  if (reg === "linear") return withRange(f, linearRange(f, plus, minus));
  const g = geometryForRange(plus, minus, reg);
  return withRange(f, {
    pm: "",
    tapPlus: plus,
    tapMinus: minus,
    tapRange: { ...f.tapRange, positions: g.positions },
    regulation: reg,
    plusMinusSteps: g.plusMinusSteps,
    positions: g.positions,
    midPositions: g.mid,
    pitch: g.pitch,
  });
}

function linearRange(f: FormState, plus: number, minus: number): RangeFields {
  const positions = plus + minus + 1;
  return {
    pm: "",
    tapPlus: plus,
    tapMinus: minus,
    tapRange: { plus, minus, positions, stepPercent: f.stepPercentPct > 0 ? f.stepPercentPct / 100 : null },
    regulation: "linear",
    ...octcGeometry(plus, minus),
  };
}

/** The steps a picked ±N gives on one 调压方式. */
function layPicked(f: FormState, from: StepsFrom, reg: Regulation): FormState {
  if (reg === "linear") return withRange({ ...f, stepsFrom: from }, linearRange(f, from.steps, from.steps));
  const own = reg === from.regulation, n = own ? from.steps : liftPm(from.steps, reg);
  return withRange({ ...f, stepsFrom: own ? undefined : from }, {
    pm: String(n), tapPlus: n, tapMinus: n, tapRange: null, regulation: reg, ...geometryForPm(n, reg, own ? from.mid : undefined),
  });
}

/** Three-phase or single-phase transformer. One unit takes one single-phase switch; the bank's own 开关相数 waits for the way back. */
export function pickSingleUnit(f: FormState, on: boolean): FormState {
  if (f.singleUnit === on) return f;
  const { phases } = f.input;
  return pickPhases({ ...f, singleUnit: on, bankPhases: on && phases !== "III" ? phases : undefined }, on ? "I" : (f.bankPhases ?? "III"));
}

/** 开关相数 picked by hand. b and c2 do not count on one phase (liveInput). */
export function pickPhases(f: FormState, phases: SelectInput["phases"]): FormState {
  return { ...f, input: { ...f.input, phases } };
}

/**
 * 单次调节比例 typed or picked: a stated step (ENGINE-12), and the live
 * +/− range follows it (stepMovesRange).
 */
export function editStepPct(f: FormState, pct: number, custom = f.stepPctCustom): FormState {
  const next: FormState = {
    ...f,
    stepPercentPct: pct,
    stepPctCustom: custom,
    stepStated: pct > 0,
    ...(pct <= 0 ? { input: { ...f.input, stepVoltageV: 0 } } : {}),
  };
  return stepMovesRange(next) ? commitRange(next, next.tapPlus, next.tapMinus, pct) : next;
}

/**
 * A step % change re-commits the +/− range only while that range is live.
 * The untouched 无载 ±2 stays a display: the duty keeps −8, as the CLI.
 */
export function stepMovesRange(f: FormState): boolean {
  return rangeLive(f) && !(isOctc(f) && f.tapRange == null);
}

/** Fields of `next` that differ from `was`, input field by field. */
export function formDiff(
  was: FormState,
  next: FormState,
): Partial<Omit<FormState, "input">> & { input?: Partial<SelectInput> } {
  const out: Partial<Omit<FormState, "input">> & { input?: Partial<SelectInput> } = {};
  for (const k of Object.keys(next) as Array<keyof FormState>) {
    if (k === "input" || next[k] === was[k]) continue;
    (out as Record<string, unknown>)[k] = next[k];
  }
  if (next.input !== was.input) {
    const d: Partial<SelectInput> = {};
    const keys = new Set([...Object.keys(was.input), ...Object.keys(next.input)]) as Set<keyof SelectInput>;
    for (const k of keys) {
      if (next.input[k] !== was.input[k]) (d as Record<string, unknown>)[k] = next.input[k];
    }
    if (Object.keys(d).length) out.input = d;
  }
  return out;
}
