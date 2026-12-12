import type { CurrentBasis } from "./transformer";

/** The safety factor each current basis starts on (2026-12-11 Eric). */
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
