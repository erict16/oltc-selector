/**
 * Short-circuit withstand and recovery-voltage limits, as the technical data
 * books print them. A current a book does not list has no entry: it is never
 * filled from the next one.
 */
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
  return Math.round(r.thermal3sKa * Math.sqrt(3 / Math.max(seconds ?? 3, 3)) * 100) / 100;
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
  return (need.shortKa ?? 0) <= thermalLimitKa(r, need.shortS) && (need.shortPeakKa ?? 0) <= r.peakKa;
}

/**
 * What a transformer lets through its tap winding when the other side is
 * shorted: I / z, with the network taken as infinitely strong, so never too low.
 * Two separate windings only (IEC 60076-5, 3.2.2 and 4.1.2); an autotransformer
 * needs the networks on both sides. 2 s is that standard's time, 2.5 the peak
 * the tap changer is tested at.
 */
export function shortFromImpedance(amps: number, zkPct: number): Need {
  const ka = Math.round(amps / zkPct * 10) / 100;
  return { shortKa: ka, shortS: 2, shortPeakKa: Math.round(ka * 250) / 100 };
}

type Stated = Need & { zkPct?: number };
/**
 * The short circuit to size on: the stated current through the switch, else the
 * one the impedance gives. A network fault level says nothing of the switch: it
 * is asked about, never sized on.
 */
export function shortNeed(s: Stated, throughA: number, maxA: number): Need & Pick<SelectInput, "shortFrom"> {
  if (s.shortKa || s.shortPeakKa) {
    return isNetworkLevel(throughA, s.shortKa, s.shortPeakKa) ? {} : { shortKa: s.shortKa, shortS: s.shortS, shortPeakKa: s.shortPeakKa };
  }
  if (!s.zkPct || !(maxA > 0)) return {};
  return { ...shortFromImpedance(maxA, s.zkPct), shortFrom: { zkPct: s.zkPct, amps: maxA } };
}

/** Share of the switch's own withstand the short circuit takes; null when either is unknown. */
export function shortUse(seriesId: string, currentA: number, need: Need): number | null {
  const r = shortRating(seriesId, currentA);
  if (!r || (!need.shortKa && !need.shortPeakKa)) return null;
  return Math.max((need.shortKa ?? 0) / thermalLimitKa(r, need.shortS), (need.shortPeakKa ?? 0) / r.peakKa);
}

/**
 * The network's fault level (31.5, 40, 63 kA) in place of the current the
 * transformer lets through, In / Zk. More than 30 times the through-current
 * would need an impedance under 3.3 %.
 */
export function isNetworkLevel(currentA: number, ka?: number, peakKa?: number): boolean {
  return Math.max(ka ?? 0, (peakKa ?? 0) / 2.5) * 1000 > 30 * currentA;
}
