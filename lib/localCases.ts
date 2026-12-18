// Optional local reference only. Never bundle order records or return identifiers.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { lookupType } from "./dutyReview";
import type { OsSalesRow } from "./osReplay";

export function similarOrders(
  raw: string,
  amps: number,
  volts: number,
  steps?: number,
) {
  const dir = process.env.OLTC_PRIVATE_REPLAY_DIR;
  if (!dir || !volts || !amps) return [];
  const key = lookupType(raw);
  const hits = [];
  for (const year of [2026, 2025]) {
    try {
      const rows = JSON.parse(
        readFileSync(join(dir, year + "-os-sales.json"), "utf8"),
      ).sales as OsSalesRow[];
      for (const r of rows) {
        const a = Number(r.i_max_a),
          v = Number(r.ust_max_v) || Number(r.ust_v);
        if (
          !(a > 0 && v > 0) ||
          Math.abs(a / amps - 1) > 0.02 ||
          Math.abs(v / volts - 1) > 0.02 ||
          !r.sold_type ||
          (steps && Number(r.plus_minus_steps) !== steps)
        )
          continue;
        const t = lookupType(r.sold_type);
        if ((t.reference ?? t.original) !== (key.reference ?? key.original))
          continue;
        hits.push({
          year,
          currentA: a,
          stepV: v,
          steps: Number(r.plus_minus_steps) || null,
          referenceOnly: true,
        });
        if (hits.length === 3) return hits;
      }
    } catch {
      continue;
    }
  }
  return hits;
}
