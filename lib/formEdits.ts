/**
 * Single-control edits of the selector form, as pure transitions like the
 * ones in lib/formState. Each takes the form in force and returns the next
 * one, so the page applies them with a functional update and never reads a
 * value from an older render.
 */
import { DEFAULT_WINDING_RATED_KV } from "./deriveUm";
import {
  capacityBasisA,
  commitRange,
  geometryForPm,
  INITIAL_FORM,
  isOctc,
  pickRegulation,
  type FormState,
} from "./formState";
import { BASIS_DEFAULT_K } from "./safetyK";
import { lookupByPositions } from "./tapCode";
import {
  TAP_POINTS_FOR,
  tapAfterWinding,
  type TapPoint,
  type WindingConnection,
} from "./transformer";
import { contactAfter } from "./octcRules";
import type { CurrentBasis } from "./transformer";
import type { SelectInput } from "./types";

function mediumFor(
  mounting: SelectInput["mounting"],
  preferVacuum: boolean,
): SelectInput["medium"] {
  if (mounting === "dry_type") return "dry";
  // Reactor is HWDK, vacuum only; the arc choice is hidden there.
  if (mounting === "reactor") return "oil_vacuum";
  return preferVacuum ? "oil_vacuum" : "oil";
}

/** One top-level field. */
export function setField<K extends Exclude<keyof FormState, "input">>(
  f: FormState,
  k: K,
  v: FormState[K],
): FormState {
  return f[k] === v ? f : { ...f, [k]: v };
}

/** 短路阻抗. A value on view takes the place of a short-circuit current that came with a link and has no row. */
export function setImpedance(f: FormState, pct: number): FormState {
  return { ...f, zkPct: pct, input: { ...f.input, shortKa: undefined, shortS: undefined, shortPeakKa: undefined } };
}

/** One engine-input field. A new connection drops a typed Um in rated-voltage mode. */
export function patchInput<K extends keyof SelectInput>(
  f: FormState,
  k: K,
  v: SelectInput[K],
): FormState {
  const input = { ...f.input, [k]: v };
  // A current typed over the one the capacity gave stands on its own.
  const typed = k === "throughCurrentA" && f.ampsFromMva && v !== f.input.throughCurrentA;
  if (k === "connection" && f.voltageMode === "winding") input.umKv = 0;
  if ((k === "preferStructure" || k === "octcSeries") && f.input[k] !== v) {
    Object.assign(input, contactAfter(f.input, input));
  }
  // The size picked here replaces the letter a stated contact came with (12x11D).
  if (k === "selectorSize" && input.octcContact) input.octcContact = input.octcContact.replace(/[a-e]$/i, "");
  return { ...f, ...(typed ? { ampsFromMva: undefined } : {}), input };
}

export function setVoltageEntry(f: FormState, mode: FormState["voltageMode"]): FormState {
  if (mode === f.voltageMode) return f;
  if (mode === "winding") {
    return {
      ...f,
      voltageMode: mode,
      windingRatedKv: f.windingRatedKv > 0 ? f.windingRatedKv : DEFAULT_WINDING_RATED_KV,
      input: { ...f.input, umKv: 0 },
    };
  }
  return {
    ...f,
    voltageMode: mode,
    windingRatedKv: 0,
    currentMode: f.currentMode === "capacity" ? "current" : f.currentMode,
    input: { ...f.input, umKv: 0 },
  };
}

export function setCurrentEntry(f: FormState, mode: FormState["currentMode"]): FormState {
  if (mode === f.currentMode) return f;
  let next = f;
  if (mode === "current") {
    // Carry the current the capacity gave, before the factor: the factor
    // stays in its own field on both entries (#124).
    const a = capacityBasisA(f);
    if (a != null) next = { ...patchInput(next, "throughCurrentA", Math.round(a * 10) / 10), ampsFromMva: true };
    // Nothing to work it out from: an empty box, not the first form's 400 A, which nobody typed.
    else if (f.input.throughCurrentA === INITIAL_FORM.input.throughCurrentA) next = patchInput(next, "throughCurrentA", 0);
  }
  next = { ...next, currentMode: mode, ampsFromMva: (mode === "current" && next.ampsFromMva) || undefined };
  if (mode === "capacity" && next.voltageMode !== "winding") next = setVoltageEntry(next, "winding");
  return next;
}

/** The rated-voltage field: tap-side kV, or the equipment Um in Um mode. */
export function setVoltageKv(f: FormState, kv: number): FormState {
  if (f.voltageMode === "winding") {
    return { ...f, windingRatedKv: kv, input: { ...f.input, umKv: 0 } };
  }
  return { ...f, windingRatedKv: 0, input: { ...f.input, umKv: kv } };
}

export function pickTap(f: FormState, p: TapPoint): FormState {
  if (!TAP_POINTS_FOR[f.kind].includes(p)) return f;
  if (f.kind === "two_winding" && f.winding === "delta" && p === "neutral") return f;
  // Engine Y = one switch on a common star point; D = no common star point.
  return {
    ...f,
    tapPoint: p,
    tapForced: false,
    input: { ...f.input, connection: p === "neutral" ? "Y" : "D" },
  };
}

export function pickWinding(f: FormState, w: WindingConnection): FormState {
  if (f.kind !== "two_winding") return { ...f, winding: w };
  const next = tapAfterWinding(w, f.tapPoint, f.tapForced);
  const out: FormState = { ...f, winding: w, tapForced: next.forced };
  if (next.tapPoint === f.tapPoint) return out;
  return {
    ...out,
    tapPoint: next.tapPoint,
    input: { ...f.input, connection: next.tapPoint === "neutral" ? "Y" : "D" },
  };
}

export function applyMid(was: FormState, raw: string): FormState {
  const f: FormState = was.stepsFrom ? { ...was, stepsFrom: undefined } : was;
  const mid = (Number(raw) === 1 ? 1 : 3) as 1 | 3;
  const s = f.input;
  const n = s.plusMinusSteps;
  if (n != null && n > 0) {
    // Mid is part of the connection diagram: P and pitch must follow
    return { ...f, input: { ...s, ...geometryForPm(n, s.regulation, mid) } };
  }
  // Custom P: keep position count, take pitch from the matching Fig. 3-3 row.
  const positions = s.positions ?? 19;
  const row = lookupByPositions(positions, mid, s.regulation);
  return {
    ...f,
    input: {
      ...s,
      midPositions: mid,
      pitch: (row?.pitch ?? s.pitch ?? 10) as 10 | 12 | 14 | 16 | 18,
    },
  };
}

/** One side of the +a/−b range. */
export function setTapSide(f: FormState, side: "plus" | "minus", n: number): FormState {
  const plus = side === "plus" ? n : f.tapPlus;
  const minus = side === "minus" ? n : f.tapMinus;
  // Changed on load, the range is the user's own and no longer a ±N: also where the
  // row was still closing under a ±N just picked (±10 on screen, +16/−10 sized).
  const own = !isOctc(f) && (plus !== f.tapPlus || minus !== f.tapMinus);
  return commitRange({ ...f, tapPlus: plus, tapMinus: minus, ...(own ? { pm: "", stepsFrom: undefined } : {}) }, plus, minus, f.stepPercentPct);
}

/**
 * The factor works on both entries. It used to send 按电流 back to 按容量
 * when an MVA was still in the form (2026-12-12 Eric, #124). Picking the
 * basis's own default hands it back to the program.
 */
export function commitSafetyK(f: FormState, n: number): FormState {
  if (n === f.safetyK) return f;
  return { ...f, safetyK: n, safetyKOwn: n !== BASIS_DEFAULT_K[f.currentBasis] || undefined };
}

export { BASIS_DEFAULT_K };

/**
 * Size on the lowest-tap or the rated current. The factor moves to the new
 * basis's default unless the user set one of their own (2026-12-30: ×1.2 by
 * hand went to ×1 after a look at the rated current, where 1.2 is the default).
 */
export function setCurrentBasis(f: FormState, basis: CurrentBasis): FormState {
  if (basis === f.currentBasis) return f;
  const own = f.safetyK > 0 && (f.safetyKOwn || f.safetyK !== BASIS_DEFAULT_K[f.currentBasis]);
  return { ...f, currentBasis: basis, safetyKOwn: own || undefined, safetyK: own ? f.safetyK : BASIS_DEFAULT_K[basis] };
}

/** 选型方式 as one choice: the capacity, or which current the user has. */
export type RatingEntry = "capacity" | CurrentBasis;

/**
 * The basis is set before the current is carried over, so the figure is the
 * one its label names. A carried figure nobody has changed is taken again on
 * the new basis; a typed one stays as typed.
 */
export function pickRatingEntry(f: FormState, entry: RatingEntry): FormState {
  if (entry === "capacity" && f.currentMode === "capacity") return f;
  const byCapacity: FormState = { ...f, currentMode: "capacity" };
  const a = f.voltageMode === "winding" ? capacityBasisA(byCapacity) : null;
  const carried = !!f.ampsFromMva && a != null && f.input.throughCurrentA === Math.round(a * 10) / 10;
  if (entry === "capacity") {
    const next = setCurrentEntry(f, "capacity");
    // A current the program worked out does not stay behind: an emptied MVA would bring it back as if it was typed.
    const done = f.ampsFromMva ? { ...next, input: { ...next.input, throughCurrentA: INITIAL_FORM.input.throughCurrentA } } : next;
    if (carried) return done; // Keep the original MVA despite rounding the displayed amps.
    // Turned to A with the voltage missing, there was no current: the capacity is as it was.
    if (!(f.input.throughCurrentA > 0) && a == null) return next;
    // The basis current is proportional to MVA, before k. Let the same winding,
    // tap and single-unit rules supply the ratio. A fixed OS current has no inverse; an overload is never in the ratio.
    const fixed = f.currentBasis === "lowest_tap" && f.osImaxA > 0;
    const perMva = !fixed && f.voltageMode === "winding"
      ? capacityBasisA({ ...next, transformerMva: 1 }) : null;
    const mva = perMva && f.input.throughCurrentA > 0 ? f.input.throughCurrentA / perMva : 0;
    // Use the link's precision without nudging an exact catalogue current above its limit.
    return { ...(perMva ? done : next), transformerMva: Math.floor(mva * 1e8) / 1e8 };
  }
  const from = carried ? byCapacity : f;
  return setCurrentEntry(setCurrentBasis(from, entry), "current");
}

export function setArc(f: FormState, vacuum: boolean): FormState {
  return {
    ...f,
    input: { ...f.input, preferVacuum: vacuum, medium: mediumFor(f.input.mounting, vacuum) },
  };
}

export function setMounting(from: FormState, mounting: SelectInput["mounting"]): FormState {
  let f = from;
  const dry = mounting === "dry_type", wasDry = from.input.mounting === "dry_type";
  // The dry types are linear only (#175): dry starts there, and leaving it
  // puts back the 调压方式 it had, with its ±N or the user's own range.
  if (!isOctc(from) && dry && !wasDry) {
    f = { ...from, oltcRegulation: from.input.regulation };
    if (from.input.regulation !== "linear") f = pickRegulation(f, "linear");
  } else if (!isOctc(from) && wasDry && !dry && from.input.regulation === "linear" && from.oltcRegulation !== "linear") {
    f = pickRegulation(from, from.oltcRegulation);
  }
  return {
    ...f,
    dryOwn: dry ? f.dryOwn : undefined,
    input: {
      ...f.input,
      mounting,
      medium: mediumFor(mounting, f.input.preferVacuum),
    },
  };
}
