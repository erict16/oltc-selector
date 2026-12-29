/**
 * A typed current (page 按电流, CLI --iu) is the rated or the lowest-tap
 * current; the switch is sized on it times the factor, as on the capacity
 * path (2026-12-12 Eric, #124). No factor is 1.0 on either current
 * (2026-12-29 Eric; rated used to start at 1.2).
 */
export function typedDutyA(a: number, k?: number | null): number {
  return a * (k != null && k > 0 ? k : 1);
}
