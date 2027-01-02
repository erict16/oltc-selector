import type { CurrentBasis } from "./transformer";

/**
 * The safety factor each current basis starts on (2026-12-11 Eric; 1.0 on both
 * for a day, back on 2026-12-29). The switch must carry the highest current
 * the transformer can carry for long, which is at the lowest tap: that one is
 * exact, so 1. The rated current leaves out the rise to the lowest tap
 * (1.11 at −10 %, 1.18 at −15 %), which 1.2 covers up to −16.7 %; beyond that
 * a caution shows. At 1.0 one duty in seven at −10 % came out too small.
 */
export const BASIS_DEFAULT_K: Record<CurrentBasis, number> = { lowest_tap: 1, rated: 1.2 };

/**
 * A typed current (page 按电流, CLI --iu) is the rated or the lowest-tap
 * current; the switch is sized on it times the factor, as on the capacity
 * path (2026-12-12 Eric, #124).
 */
export function typedDutyA(a: number, basis: CurrentBasis, k?: number | null): number {
  const f = k != null && k > 0 ? k : BASIS_DEFAULT_K[basis];
  return a * f;
}

/** Whether a factor given to a furnace or a rectifier is its overload: 1 and the default of the basis come unasked and say nothing of one. */
export const saysOverload = (k: number | null | undefined, basis: CurrentBasis): boolean => k != null && k > 1 && k !== BASIS_DEFAULT_K[basis];

/**
 * 过载倍数 × its current. To 0.1 mA: an order's 600 A, kept in a link as a multiple of eight decimals,
 * has to come back as 600 A and not as the next size. 1 is the current itself.
 */
export const overloadAmps = (times: number, base: number): number =>
  times >= 1 ? Math.max(base, Math.round(times * base * 1e4) / 1e4) : Math.round(times * base * 1e4) / 1e4;
