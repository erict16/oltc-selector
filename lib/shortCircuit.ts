/**
 * Short-circuit withstand and recovery-voltage limits, as the technical data
 * books print them. A current a book does not list has no entry: it is never
 * filled from the next one.
 */
import type { DutyBasis } from "./transformer";
import type { SelectInput } from "./types";

/** Thermal current for 3 s and dynamic peak, kA. */
export type ShortRating = { thermal3sKa: number; peakKa: number };
type Rows = Record<number, readonly [number, number]>;

// SDZV I 1600: the 2024 book gives 20 / 50 (24 / 60 in 2020).
const COMBINED: Rows = { 400: [6, 15], 600: [8, 20], 1000: [12, 30], 1600: [20, 50], 2400: [24, 60] };
const CM: Rows = { 500: [8, 20], 600: [8, 20], 800: [16, 40], 1200: [24, 60], 1500: [24, 60] };
const CAGE: Rows = {
  600: [9, 22.5], 800: [12, 30], 1000: [15, 37.5], 1200: [15, 37.5], 1600: [20, 50], 2000: [24, 60], 2400: [26, 65], 3000: [30, 75],
};
const DRUM: Rows = {
  250: [5, 12.5], 300: [5.4, 13.5], 400: [6, 15], 500: [7, 17.5], 600: [8, 20], 800: [10, 25], 1000: [12, 30], 1250: [14, 35],
  1600: [16, 40], 2000: [20, 50],
};
const RATINGS: Record<string, Rows> = {
  shzv: COMBINED, sdzv: COMBINED, cmd: COMBINED, cm: CM, cm2: CM,
  shzvg: { 1300: [15, 37.5], 1500: [20, 50], 2000: [24, 60], 2400: [30, 75], 3000: [32, 80], 3600: [40, 100] },
  hwv: { 400: [8, 20], 800: [8, 20], 1000: [12, 30] },
  cv2: { 350: [5, 12.5], 600: [8, 20] },
  cv: { 350: [5, 12.5], 700: [10, 25] },
  sv: { 500: [7, 17.5] },
  cvt: { 160: [3, 7.5] },
  cz: { 500: [5, 12.5] },
  hwdk: { 1500: [24, 50], 2000: [24, 50], 2500: [24, 50] },
  wsl: CAGE, wdg: DRUM, wlg: DRUM, wsg: DRUM,
};

/** Highest recovery voltage at the change-over selector without a tie-in resistor, kV. */
const RECOVERY: Record<string, number> = { shzv: 35, sdzv: 35, shzvg: 35, cmd: 35, cm: 35, cm2: 35, cv: 15, sv: 15, cv2: 15 };

export function shortRating(seriesId: string, currentA: number): ShortRating | null {
  const r = RATINGS[seriesId]?.[currentA];
  return r ? { thermal3sKa: r[0], peakKa: r[1] } : null;
}

export const recoveryLimitKv = (seriesId: string): number | null => RECOVERY[seriesId] ?? null;

/** Above 3 s the same heat allows less: Ix²·tx = Ik²·tk. Below 3 s the tested current stays the limit. */
export function thermalLimitKa(r: ShortRating, seconds?: number): number {
  return r.thermal3sKa * Math.sqrt(3 / Math.max(seconds ?? 3, 3));
}

/** Exact: a withstand has no rounding allowance, only what a division leaves in the last binary digits. */
export const withinKa = (need: number, limit: number): boolean => need <= limit * (1 + 1e-9);

/**
 * A current and its limit to read side by side. Rounded only here, and with more
 * digits where rounding would hide that the limit is passed (5.002 against 5).
 */
export function kaPair(need: number, limit: number | null, digits = 2): [string, string | null] {
  const text = (x: number, d: number) => String(Number(x.toFixed(d)));
  let d = digits;
  if (limit != null && !withinKa(need, limit)) while (d < 6 && Number(text(need, d)) <= Number(text(limit, d))) d++;
  return [text(need, d), limit == null ? null : text(limit, d)];
}

type Need = Pick<SelectInput, "shortKa" | "shortS" | "shortPeakKa">;

/**
 * False when the book's figure is too low. A current the book does not list is
 * not checked, but where the rating under it is too weak it must not step in as
 * the stronger one either (CZ 600 A for a CZ 500 A at 5 kA).
 */
export function coversShort(seriesId: string, currentA: number, need: Need): boolean {
  const r = shortRating(seriesId, currentA);
  if (!r) {
    const under = Math.max(0, ...Object.keys(RATINGS[seriesId] ?? {}).map(Number).filter((a) => a < currentA));
    return !under || coversShort(seriesId, under, need);
  }
  return withinKa(need.shortKa ?? 0, thermalLimitKa(r, need.shortS)) && withinKa(need.shortPeakKa ?? 0, r.peakKa);
}

/** The current a fault is judged on, without the safety factor. `lowest` is null when only the rated one is known. */
export interface FaultAmps {
  amps: number;
  lowest: number | null;
  /** `beside`: another current, the order's own maximum, is the one the switch runs on. */
  raised?: { ratedA: number; steps: number; fraction: number; beside?: true };
}

/**
 * From the capacity the lowest-tap current is worked out, without a furnace's
 * overload: the impedance refers to the transformer, not to its load. So a maximum the
 * order keeps below it changes nothing here, while a higher one counts, except on a
 * furnace, where it may hold the overload. A typed rated current
 * is raised to it over the range, I / (1 − n·δ): the fault is largest there, and
 * the same transformer must give the same type from its MVA and its current.
 */
export function faultAmps(d: DutyBasis | null, typed?: { amps: number; rated: boolean }): FaultAmps {
  if (!typed) {
    if (!d || !(d.maxA > 0)) return { amps: d?.maxA ?? 0, lowest: null };
    const calculated = d.calcMaxA > d.maxA * (1 + 1e-9) || (d.furnace && d.calcMaxA > 0);
    if (!calculated) return { amps: d.maxA, lowest: d.maxA };
    const n = d.calc?.minusSteps ?? 0;
    return {
      amps: d.calcMaxA, lowest: d.calcMaxA,
      // Where the two read the same, to 0.1 A, no step of its own.
      ...(n && d.calcMaxA.toFixed(1) !== d.maxA.toFixed(1) ? { raised: { ratedA: d.ratedA, steps: n, fraction: (1 - d.ratedA / d.calcMaxA) / n, beside: true as const } } : {}),
    };
  }
  const { amps, rated } = typed;
  if (!rated) return { amps, lowest: amps };
  const steps = d?.calc?.minusSteps ?? 0;
  // No minus taps at all (+8 / −0): the rated current is the largest there is.
  if (d?.calc && d.calc.minusSteps === 0) return { amps, lowest: amps };
  const fraction = d?.stepV && d.calc && d.calc.stepBaseV > 0 ? d.stepV / d.calc.stepBaseV : 0;
  if (!steps || !(fraction > 0) || steps * fraction >= 1) return { amps, lowest: null };
  return { amps, lowest: amps / (1 - steps * fraction), raised: { ratedA: amps, steps, fraction } };
}

type Stated = Need & { zkPct?: number };
/**
 * The short circuit to size on. The maker's current through the switch comes
 * first; without it, the one the impedance gives, I / z, with the network taken
 * as infinitely strong, so never too low. Two separate windings only (IEC
 * 60076-5, 3.2.2 and 4.1.2); an autotransformer needs the networks on both
 * sides. 2 s is that standard's time, 2.5 the peak the tap changer is tested
 * at. A stated peak alone leaves the heating open: the impedance fills it, and
 * the larger peak counts. A network fault level says nothing of the switch: it
 * is asked about, never sized on, and never stands in the way of the impedance.
 */
export function shortNeed(s: Stated, at: FaultAmps): Need & Pick<SelectInput, "shortFrom"> {
  const network = isNetworkLevel(at.lowest ?? at.amps, s.shortKa, s.shortPeakKa);
  if (s.shortKa && !network) return { shortKa: s.shortKa, shortS: s.shortS, shortPeakKa: s.shortPeakKa };
  const peak = network ? 0 : s.shortPeakKa ?? 0;
  if (s.zkPct && at.lowest) {
    const ka = at.lowest / s.zkPct / 10;
    return {
      shortKa: ka, shortS: s.shortS || 2, shortPeakKa: Math.max(ka * 2.5, peak),
      shortFrom: {
        zkPct: s.zkPct, amps: at.lowest,
        ...(at.raised ? { raised: at.raised } : {}), ...(s.shortS ? { timeStated: true } : {}), ...(peak > ka * 2.5 ? { peakStated: true } : {}),
      },
    };
  }
  return peak ? { shortPeakKa: peak } : {};
}

/** Share of the switch's own withstand the short circuit takes; null when either is unknown. */
export function shortUse(seriesId: string, currentA: number, need: Need): number | null {
  const r = shortRating(seriesId, currentA);
  if (!r || (!need.shortKa && !need.shortPeakKa)) return null;
  return Math.max((need.shortKa ?? 0) / thermalLimitKa(r, need.shortS), (need.shortPeakKa ?? 0) / r.peakKa);
}

/**
 * The network's fault level (31.5, 40, 63 kA) in place of the current the
 * transformer lets through, In / Zk. More than 30 times the current itself,
 * safety factor left out, would need an impedance under 3.3 %.
 */
export function isNetworkLevel(currentA: number, ka?: number, peakKa?: number): boolean {
  return Math.max(ka ?? 0, (peakKa ?? 0) / 2.5) * 1000 > 30 * currentA;
}
