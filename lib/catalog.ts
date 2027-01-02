import type {
  Connection,
  PhaseCode,
  SeriesDef,
  SelectorSize,
} from "./types";

/**
 * Catalogue axes grounded in:
 *  - Technical brochures
 *  - Type list (type keys only)
 *
 * Ranking: minimum adequate (not SHZV-by-default).
 */

/** Earth insulation (to ground) per Um — SHZV Table 2-1 / HWV Table 1 / CV2 Table 2-1 */
export const EARTH_INSULATION: Record<
  number,
  { pf: number; bil: number }
> = {
  12: { pf: 35, bil: 75 },
  17.5: { pf: 45, bil: 105 },
  40.5: { pf: 90, bil: 250 },
  72.5: { pf: 140, bil: 350 },
  126: { pf: 230, bil: 550 },
  145: { pf: 275, bil: 650 },
  170: { pf: 325, bil: 750 },
  252: { pf: 460, bil: 1050 },
  300: { pf: 480, bil: 1100 },
  363: { pf: 510, bil: 1175 },
};

/**
 * Off-circuit (OCTC) earth insulation differences from OLTC (WSL brochure Table 4
 * and drum OCTC brochure Table 4: 40.5 kV is 85/200, 72.5 kV is 140/325).
 */
const OCTC_EARTH_INSULATION: Record<number, { pf: number; bil: number }> = {
  ...EARTH_INSULATION,
  40.5: { pf: 85, bil: 200 },
  72.5: { pf: 140, bil: 325 },
};

/**
 * Per-family OLTC earth insulation differences from the SHZV/HWV default table:
 *  - CV2 (brochure Table 2-1 / 4-2): 40.5 kV = 95 / 250
 *  - CV / SV (brochure Table 1 / 3): 40.5 kV = 85 / 225
 *  - CZ dry (brochure Table 2): 40.5 kV = 85 / 200
 *  - HWDK reactor (brochure Table 3-1): 40.5 kV = 95 / 250, 72.5 kV = 140 / 400
 */
const SERIES_EARTH_INSULATION: Record<
  string,
  Partial<Record<number, { pf: number; bil: number }>>
> = {
  cv2: { 40.5: { pf: 95, bil: 250 } },
  cv: { 40.5: { pf: 85, bil: 225 } },
  sv: { 40.5: { pf: 85, bil: 225 } },
  cz: { 40.5: { pf: 85, bil: 200 } },
  hwdk: {
    40.5: { pf: 95, bil: 250 },
    72.5: { pf: 140, bil: 400 },
  },
};

export function earthInsulationFor(
  um: number,
  octc = false,
  seriesId?: string,
): { pf: number; bil: number } | undefined {
  if (!octc && seriesId) {
    const own = SERIES_EARTH_INSULATION[seriesId]?.[um];
    if (own) return own;
  }
  return (octc ? OCTC_EARTH_INSULATION : EARTH_INSULATION)[um];
}

/** Dry types whose brochures give linear regulation only (CVT brochure Table 1, CZ brochure §5). */
export const LINEAR_ONLY = new Set(["cvt", "cz"]);

/** Discrete Um choices for UI dropdown (brochure and type list). No 35 / 69 — those are HWDK Un. */
export const UM_OPTIONS_KV = [
  12, 17.5, 40.5, 72.5, 126, 145, 170, 252, 300, 363,
] as const;

/** UI menu row. Labels are the catalogue number + unit — no ≤ / ≥ / >. */
type CatalogueMenuItem = {
  value: number;
  labelZh: string;
  labelEn: string;
};

function catalogueMenu(
  steps: readonly number[],
  unit: string,
): CatalogueMenuItem[] {
  return steps.map((v) => {
    const label = `${v} ${unit}`;
    return { value: v, labelZh: label, labelEn: label };
  });
}

export const UM_MENU: CatalogueMenuItem[] = catalogueMenu(UM_OPTIONS_KV, "kV");

/**
 * Through-current UI menu. Exact catalogue Iᵤ (mobile picker).
 * Engine still covers upward from the selected value.
 */
export const CURRENT_OPTIONS_A = [
  160, 200, 350, 400, 500, 600, 700, 800, 1000, 1200, 1300, 1500, 1600, 2000,
  2400, 2500, 3000,
] as const;

export const CURRENT_MENU: CatalogueMenuItem[] = catalogueMenu(
  CURRENT_OPTIONS_A,
  "A",
);

/** Um-mode fallback Ust picks (usual values / brochure ceilings).
 *  Default form derives Ust from tap % × Un — this list is not first-paint. */
export const STEP_VOLTAGE_OPTIONS_V = [
  500, 800, 1000, 1200, 1400, 1500, 1650, 1800, 2000, 2200, 2500, 3000, 3300,
  4000, 4500, 5000, 6000,
] as const;

export const STEP_VOLTAGE_MENU: CatalogueMenuItem[] = catalogueMenu(
  STEP_VOLTAGE_OPTIONS_V,
  "V",
);

/** Re-export ± options (brochure W/G geometry lives in tapCode) */

/**
 * Selector sizes per Um.
 * From the brochures and the type list (CM2III-500Y/72.5DE exists).
 * Auto still picks the *smallest* that meets stress.
 */
const SELECTOR_SIZES_BY_UM: Record<number, SelectorSize[]> = {
  40.5: ["B", "C"],
  72.5: ["B", "C", "D", "DE"],
  126: ["B", "C", "D", "DE"],
  145: ["C", "D", "DE"],
  170: ["B", "C", "D", "DE"],
  // 252 B and 300 D exist for three-phase and single-phase designs. The Um default stays the auto floor.
  252: ["B", "C", "D", "DE"],
  300: ["D", "DE"],
  363: ["DE"],
};

/**
 * Grade E, 670 / 180 kV across the tap winding: SHZV only (data book 2025-06,
 * § 4.8 and Table 4-3; the Chinese one of 2025-08 gives the same figures). The
 * SHZVG book prints an E column too, while its § 4.8 still calls DE the highest,
 * so that one is named and never offered (#177).
 */
export const GRADE_E_SERIES = "shzv";

/** The selector sizes made at this Um, by this family; all of them while the Um is open. */
export const selectorSizesForUm = (um: number, seriesId?: string): SelectorSize[] => [
  ...(SELECTOR_SIZES_BY_UM[um] ?? (["B", "C", "D", "DE"] as const)),
  ...(seriesId === GRADE_E_SERIES ? (["E"] as const) : []),
];

/** Rank selector sizes weakest → strongest */
export const SIZE_ORDER: SelectorSize[] = ["B", "C", "D", "DE", "E"];

type InternalInsulation = {
  a_li: number;
  a_pf: number;
  b_li: number;
  b_pf: number;
  c1_li: number;
  c1_pf: number;
  c2_li: number;
  c2_pf: number;
};

/**
 * The distances that change with the selector size. a0 and a1 are the same
 * on every size, and CM / CM2 d (across the coarse winding) equals a.
 *   a  across one tap winding (fine or coarse), same phase
 *   b  between tap windings of different phases
 *   c1 change-over selector (−) contact to the take-off terminal, same phase
 *   c2 change-over selector (−) contacts of different phases
 */
const INTERNAL_DISTANCES = ["a", "b", "c1", "c2"] as const;
export type InternalDistance = (typeof INTERNAL_DISTANCES)[number];

/** Stated withstand a transformer design needs on each distance (kV). */
export type InternalNeed = Partial<
  Record<InternalDistance, { li?: number; pf?: number }>
>;

const ins = (
  a: [number, number],
  b: [number, number],
  c1: [number, number],
  c2: [number, number],
): InternalInsulation => ({
  a_li: a[0],
  a_pf: a[1],
  b_li: b[0],
  b_pf: b[1],
  c1_li: c1[0],
  c1_pf: c1[1],
  c2_li: c2[0],
  c2_pf: c2[1],
});
const NO_INSULATION = ins([0, 0], [0, 0], [0, 0], [0, 0]);

/**
 * Internal insulation withstand (kV) by selector size — SHZV Table 4-2 of the
 * 2024 edition, which the SDZV book of 2024-11 still prints.
 * Default for every combined family; see INTERNAL_INSULATION_BY_FAMILY for
 * brochure overrides.
 */
const INTERNAL_INSULATION: Record<SelectorSize, InternalInsulation> = {
  "": NO_INSULATION,
  A: NO_INSULATION,
  B: ins([265, 50], [265, 50], [500, 145], [500, 145]),
  C: ins([365, 82], [350, 82], [550, 180], [550, 195]),
  D: ins([460, 105], [460, 146], [590, 225], [590, 225]),
  DE: ins([550, 120], [550, 160], [660, 230], [660, 250]),
  E: NO_INSULATION,
};

/** CM2 brochure Table 2 and CM brochure Table 2: the same numbers. */
const CM_INSULATION: Partial<Record<SelectorSize, InternalInsulation>> = {
  B: ins([265, 50], [265, 50], [485, 143], [495, 150]),
  C: ins([350, 82], [350, 82], [545, 178], [550, 182]),
  D: ins([460, 105], [460, 146], [590, 208], [590, 225]),
  DE: ins([550, 120], [550, 160], [660, 230], [660, 250]),
};

/**
 * Grades where a family's own brochure table differs from SHZV Table 4-2.
 *  - CM2 / CM Table 2: C a = 350 kV LI (SHZV 365); c1 and c2 lower on B, C
 *    and D (B c1 485 / 143, C c1 545 / 178, D c1 590 / 208).
 *  - CMD Table 2: the English book prints D a / b = 490 kV LI, the Chinese
 *    one 460 as every other type; the default 460 stands.
 *  - SHZVG brochure Table 4-3: C b = 365 kV LI.
 *  - SHZV data book 2025-06 Table 4-3: C b = 365 kV LI (350 until 2024), and
 *    grade E.
 * SDZV keeps the default table.
 */
const INTERNAL_INSULATION_BY_FAMILY: Record<
  string,
  Partial<Record<SelectorSize, InternalInsulation>>
> = {
  cm2: CM_INSULATION,
  cm: CM_INSULATION,
  shzvg: { C: ins([365, 82], [365, 82], [550, 180], [550, 195]) },
  shzv: {
    C: ins([365, 82], [365, 82], [550, 180], [550, 195]),
    E: ins([670, 180], [670, 180], [820, 250], [820, 280]),
  },
};

/**
 * Distance a1, between the selected and preselected taps of the tap selector
 * (kV: LI / AC). The same on every grade. Sources (2026-12-18):
 *  - CM brochure Table 3, CM2 brochure Table 2, CMD brochure
 *    Table 3, SHZV brochure Table 4-3, HWV brochure Table 3:
 *    150 / 30.
 *  - CV2 (VCV-G) brochure Table 4-1: 200 / 50 on 10 and 12 contacts.
 *  - SHZVG brochure Table 4-3: 150 / 30 on every grade.
 *  - CVT brochure Table 1 and CZ brochure Tables 1–2:
 *    20 / 5 for the documented ratings only. Never extrapolate to larger units.
 */
export function a1Withstand(seriesId: string, ratedA: number): { li: number; pf: number } | null {
  switch (seriesId) {
    case "cm":
    case "cm2":
    case "cmd":
    case "shzv":
    case "hwv":
    case "shzvg":
      return { li: 150, pf: 30 };
    case "cvt":
      return ratedA === 160 ? { li: 20, pf: 5 } : null;
    case "cz":
      return ratedA === 500 ? { li: 20, pf: 5 } : null;
    case "cv2":
      return { li: 200, pf: 50 };
    default:
      return null;
  }
}

/**
 * Brochure internal insulation (a / b / c1 / c2, kV: LI / AC) for OLTC families
 * that do not carry a selector grade letter (CV2, CV, SV, HWV, CVT, CZ, HWDK).
 * Returns null only for unknown series.
 */
export function fixedInternalInsulation(
  seriesId: string,
  um: number,
  conn: "Y" | "D",
  pitch = 10,
): InternalInsulation | null {
  switch (seriesId) {
    case "cv2": {
      // CV2 brochure Table 4-1 (with Table 2 of the older one for star-neutral b).
      // Conservative D floors b1 and c21 are used for phase-to-phase distances.
      const a: [number, number] = pitch >= 12 ? [200, 60] : [200, 50];
      const b: [number, number] =
        conn === "D"
          ? um <= 40.5 + 0.1
            ? [200, 70]
            : um <= 72.5 + 0.1
              ? [350, 140]
              : um <= 126 + 0.1
                ? [550, 230]
                : [650, 275]
          : um <= 40.5 + 0.1
            ? [200, 50]
            : um <= 72.5 + 0.1
              ? [200, 60]
              : [200, 85];
      const c1: [number, number] =
        um <= 72.5 + 0.1 ? [400, 100] : um <= 126 + 0.1 ? [470, 120] : [500, 130];
      const c2: [number, number] =
        conn === "D"
          ? um <= 40.5 + 0.1
            ? [250, 80]
            : um <= 72.5 + 0.1
              ? [490, 165]
              : um <= 126 + 0.1
                ? [570, 240]
                : [730, 285]
          : [200, 85];
      return ins(a, b, c1, c2);
    }
    case "sv": {
      // CV / SV brochure Table 2, SV columns: half of CV's impulse on a and on b in Y.
      // The table has no SV b or c at 72.5 kV: the 40.5 kV values stand in as a
      // floor, and the type carries a caution.
      const a: [number, number] = pitch >= 12 ? [90, 50] : [100, 50];
      return ins(a, conn === "D" ? [225, 85] : [100, 50], a, [350, 140]);
    }
    case "cv": {
      // CV / SV brochure Table 2 (note under Fig. 9: terminal 0 to upper selector = a).
      const a: [number, number] =
        pitch >= 14 ? [170, 50] : pitch >= 12 ? [180, 50] : [200, 50];
      const b: [number, number] =
        conn === "D"
          ? um <= 40.5 + 0.1
            ? [225, 85]
            : [350, 140]
          : [200, 70];
      return ins(a, b, a, [350, 140]);
    }
    case "hwv": {
      // HWV brochure Table 3.
      const a: [number, number] =
        um <= 17.5 + 0.1 ? [105, 45] : um <= 40.5 + 0.1 ? [135, 50] : [265, 50];
      const b: [number, number] =
        conn === "D"
          ? um <= 17.5 + 0.1
            ? [150, 50]
            : um <= 40.5 + 0.1
              ? [200, 80]
              : [325, 140]
          : a;
      return ins(a, b, [500, 145], [500, 145]);
    }
    case "cvt": {
      // CVT brochure Table 1 (12 kV dry-type, linear only).
      return ins([50, 15], [75, 35], [50, 15], [75, 35]);
    }
    case "cz": {
      // CZ brochure Table 1 & Table 2 (dry-type 40.5 / 72.5 kV).
      const a: [number, number] = um <= 40.5 + 0.1 ? [80, 20] : [120, 27];
      const b: [number, number] = um <= 40.5 + 0.1 ? [200, 85] : [350, 140];
      return ins(a, b, a, b);
    }
    case "hwdk": {
      // HWDK brochure Table 3-1 (reactor-type 40.5 / 72.5 kV).
      const b: [number, number] = um <= 40.5 + 0.1 ? [250, 95] : [400, 140];
      return ins([250, 70], b, [250, 70], b);
    }
    default:
      return null;
  }
}

/** True when every stated distance in `need` fits within `table` (0.5 kV rounding). */
export function coversInternalTable(
  table: InternalInsulation,
  need: InternalNeed,
): boolean {
  return INTERNAL_DISTANCES.every((d) =>
    (["li", "pf"] as const).every(
      (test) => table[`${d}_${test}`] >= (need[d]?.[test] ?? 0),
    ),
  );
}

/** Internal insulation of this grade on this family (default: SHZV table). */
export function internalInsulation(
  seriesId: string | undefined,
  size: SelectorSize,
): InternalInsulation {
  const own = seriesId ? INTERNAL_INSULATION_BY_FAMILY[seriesId]?.[size] : undefined;
  return own ?? INTERNAL_INSULATION[size];
}

/**
 * The stated distance this grade is fullest on: its name, the test, and
 * stated / withstand. Null when nothing is stated. A distance the grade has
 * no number for counts as not covered (ratio Infinity).
 */
export function internalPeak(
  size: SelectorSize,
  need: InternalNeed,
  seriesId?: string,
): { distance: InternalDistance; test: "li" | "pf"; ratio: number } | null {
  const table = internalInsulation(seriesId, size);
  let peak: { distance: InternalDistance; test: "li" | "pf"; ratio: number } | null = null;
  for (const distance of INTERNAL_DISTANCES) {
    for (const test of ["li", "pf"] as const) {
      const want = need[distance]?.[test] ?? 0;
      if (!(want > 0)) continue;
      const has = table[`${distance}_${test}`];
      const ratio = has > 0 ? want / has : Infinity;
      if (!peak || ratio > peak.ratio) peak = { distance, test, ratio };
    }
  }
  return peak;
}

/** Every stated distance is within this grade's withstand (0.5 kV rounding). */
export function coversInternal(
  size: SelectorSize,
  need: InternalNeed,
  seriesId?: string,
): boolean {
  const table = internalInsulation(seriesId, size);
  return INTERNAL_DISTANCES.every((d) =>
    (["li", "pf"] as const).every(
      (test) => table[`${d}_${test}`] >= (need[d]?.[test] ?? 0),
    ),
  );
}

/** Smallest listed pitch at or above `pitch`; past the last one, the last one. */
function atPitch<T>(table: Record<number, T>, pitch: number): T | undefined {
  const pitches = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);
  const at = pitches.find((p) => p >= pitch) ?? pitches[pitches.length - 1];
  return at != null ? table[at] : undefined;
}

/**
 * Rated step capacity (kVA) at this Iᵤ and contact pitch.
 * A per-pitch table (CV / SV) uses the smallest listed pitch at or above
 * the asked pitch; above the last listed pitch it keeps the last value.
 * With `dutyA`, a brochure footnote rating for a reduced current applies
 * (SV 525 kVA when the duty is ≤350 A). Null when the brochure gives no
 * step capacity for this current.
 */
export function stepCapacityKva(
  s: Pick<
    SeriesDef,
    "stepCapacityByCurrent" | "stepCapacityByPitch" | "stepCapacityReduced"
  >,
  current: number,
  pitch: number,
  dutyA?: number,
): number | null {
  const byPitch = s.stepCapacityByPitch?.[current];
  const rated =
    (byPitch ? atPitch(byPitch, pitch) : undefined) ??
    s.stepCapacityByCurrent?.[current] ??
    null;
  const reduced = s.stepCapacityReduced
    ? atPitch(s.stepCapacityReduced, pitch)
    : undefined;
  // Strict like a catalogue rating (engine ratingCoversDuty, 2026-11-04
  // audit D2). 351 A at 1182 V is 0.3% over
  // the ≤350 A row, so it now goes to the next family, not a silent overrun.
  if (
    rated != null &&
    reduced &&
    dutyA != null &&
    ratingCoversDuty(dutyA, reduced.currentA)
  ) {
    return Math.max(rated, reduced.kva);
  }
  return rated;
}

/** CV2 brochure: 2000 V @ 10 contacts, 1500 V @ 12 contacts (approx by pitch). */
export function maxStepVoltageForSeries(
  s: SeriesDef,
  pitch: number,
  current?: number,
  /** Steps of the tap winding on the selector (windingSteps): CV and SV also limit their sum. */
  steps?: number,
): number {
  const byCurrent = current != null ? s.maxStepVoltageByCurrent?.[current] : undefined;
  if (byCurrent != null) return byCurrent;
  if (s.id === "cv2" || s.id === "cv" || s.id === "sv") {
    if (pitch <= 10) return s.id === "cv2" ? 2000 : 1500;
    if (s.id === "cv2") return 1500;
    const [step, sum] = pitch <= 12 ? [1400, 13200] : [1000, 13000];
    // CV / SV brochure clause 4.1, UT = ΣUi: 13500 / 13200 / 13000 V on 10 / 12 / 14
    // contacts. Only 12 contacts ever feel it: 1200 V over 11 steps, 1320 V over 10.
    return steps ? Math.min(step, Math.floor(sum / steps)) : step;
  }
  return s.maxStepVoltageV;
}

/**
 * Share of the rated step voltage and step capacity a duty may use. The
 * selecting manual (clause 1.12) takes the permissible step voltage of a furnace
 * transformer down to 80 %, and that is the lower of the rated step voltage and
 * the capacity over the current: so both count. Every check asks here.
 */
export const stepShare = (input: { furnace?: boolean }): number => (input.furnace ? 0.8 : 1);

/** Steps across the tap winding on the selector itself: 9 for 10191W, 8 for 10193W, 11 for linear 12. */
export function windingSteps(positions: number, mid: number, linear: boolean): number {
  return linear ? positions - 1 : (positions - mid) / 2;
}

/**
 * Family preference when vacuum preferred / in-tank (lower = more preferred as minimum path).
 * CV2 before CM2 before SHZV when each is eligible.
 */
/**
 * Does a brochure III type exist for this connection?
 * CM2III-…D is not a type (III is star-point only) → false.
 * CV2III-…D and HWVIII-…D exist → true.
 * 3× I is a different type, decided separately when I ratings exist.
 */
export function iiiTypeAllowsConnection(
  s: Pick<SeriesDef, "connections" | "iiiConnections">,
  phases: PhaseCode,
  conn: Connection,
): boolean {
  if (phases !== "III") return true;
  const allowed = s.iiiConnections ?? s.connections;
  if (conn === "any") return true;
  return allowed.includes(conn) || allowed.includes("any");
}

export const FAMILY_MIN_RANK: Record<string, number> = {
  cv2: 10,
  cv: 18,
  sv: 19,
  cm2: 25,
  shzv: 40,
  sdzv: 42, // dual-break vacuum; only when SHZV Ust / step capacity is short
  shzvg: 45, // high-current vacuum after standard SHZV
  cm: 50,
  cmd: 55,
  hwv: 15, // only wins on on-tank path
  cvt: 12,
  cz: 14,
  // 2026-11-04: WDG/WLG are the usual drum OCTC, so they rank
  // before WSG; WSG stays for a delta case.
  wsg: 7,
  wdg: 5.9,
  wlg: 5.9,
  hwdk: 80,
  wsl: 5, // OCTC-only list (never mixed into CV2→CM2→SHZV)
  wdl: 6,
};

export const SERIES: SeriesDef[] = [
  {
    id: "shzv",
    code: "SHZV",
    nameEn: "SHZV in-tank vacuum OLTC (combined)",
    nameZh: "SHZV 箱内真空有载开关（组合式）",
    mounting: ["in_tank"],
    medium: "oil_vacuum",
    structure: "combined",
    vacuum: true,
    currents: {
      I: [400, 600, 1000, 1200, 1500, 1600, 2400],
      II: [400, 600, 1000],
      III: [400, 600, 1000],
    },
    // Commercial currents absent from SHZV brochure Table 2-1. The
    // preliminary 3000 kVA ceiling is from the lower 1000 A frame.
    unratedCurrents: [1200, 1500],
    // List 72.5/126/170/252. 363 is in the brochure only.
    umKv: [72.5, 126, 170, 252, 300, 363],
    usesSelectorSize: true,
    maxStepVoltageV: 4000,
    stepCapacityByCurrent: {
      400: 1500,
      600: 1600,
      1000: 3000,
      1200: 3000,
      1500: 3000,
      1600: 4400,
      2400: 5600,
    },
    connections: ["Y", "D"],
    iiiConnections: ["Y"],
    maxPositionsLinear: 18,
    maxPositionsWithChangeOver: 35,
    defaultMdu: "CMA7",
    notesEn:
      "In-tank vacuum combined. Brochure III type is star-point only (no SHZVIII-…D). Use when compound / CM2 cannot cover. For Iᵤ≫1000 A III see SHZVG.",
    notesZh:
      "箱内真空组合式。样本三相型号只给星点（没有 SHZVIII-…D）。当复合式/CM2 不够时用。三相电流显著大于 1000 A 见 SHZVG。",
    rank: 40,
  },
  {
    id: "sdzv",
    code: "SDZV",
    nameEn: "SDZV in-tank dual-break vacuum OLTC (combined)",
    nameZh: "SDZV 箱内双断口真空有载开关（组合式）",
    mounting: ["in_tank"],
    medium: "oil_vacuum",
    structure: "combined",
    vacuum: true,
    // 2024-11-13 技术数据 / 样本: III 400/600/1000; I 400/600/1000/1600/2400.
    // No II, no I-1200/1500, no III-1300 (old type-test only).
    currents: {
      I: [400, 600, 1000, 1600, 2400],
      III: [400, 600, 1000],
    },
    umKv: [72.5, 126, 170, 252, 300, 363],
    usesSelectorSize: true,
    maxStepVoltageV: 6000,
    stepCapacityByCurrent: {
      400: 2250,
      600: 2400,
      1000: 4500,
      1600: 6600,
      2400: 8400,
    },
    connections: ["Y", "D"],
    iiiConnections: ["Y"],
    maxPositionsLinear: 14,
    maxPositionsWithChangeOver: 27,
    defaultMdu: "CMA7",
    notesEn:
      "Dual-break vacuum combined (two interrupters in series). Brochure III is star-point only (no SDZVIII-…D). Use when SHZV 4000 V / step capacity is short. Standard positions 14 / 27; do not invent 18-contact or III-1300.",
    notesZh:
      "双断口真空组合式。样本三相只给星点（没有 SDZVIII-…D）。仅当 SHZV 级电压 4000 V 或级容量不够时选用。常规档位 14 / 27，不要编 18 触头或 III-1300。",
    rank: 42,
  },
  {
    id: "shzvg",
    code: "SHZVG",
    domesticCode: "CHVT",
    nameEn: "SHZVG in-tank vacuum OLTC (high current)",
    nameZh: "SHZVG 箱内真空有载开关（大电流）",
    mounting: ["in_tank"],
    medium: "oil_vacuum",
    structure: "combined",
    vacuum: true,
    // SHZVG brochure Table 2-1 (2026-12-29; SHZV's 4000 V and lower kVA stood here
    // before). II 1300 is from the type list.
    currents: {
      I: [1300, 1500, 2000, 2400, 3000, 3600],
      II: [1300],
      III: [1300, 1500],
    },
    umKv: [72.5, 126, 170, 252, 300, 363],
    // The dimension tables of III and I 3600 stop at 252 kV.
    highUm: { aboveKv: 252, phases: ["I"], currents: [1300, 1500, 2000, 2400, 3000] },
    usesSelectorSize: true,
    maxStepVoltageV: 6000,
    stepCapacityByCurrent: {
      1300: 6000,
      1500: 6000,
      2000: 9600,
      2400: 9600,
      3000: 14400,
      3600: 14400,
    },
    connections: ["Y", "D"],
    iiiConnections: ["Y"],
    maxPositionsLinear: 18,
    maxPositionsWithChangeOver: 35,
    defaultMdu: "CMA7",
    notesEn:
      "High-current vacuum combined. Brochure III type is star-point only (no SHZVGIII-…D). Prefer when SHZV III max 1000 A is short.",
    notesZh:
      "大电流真空组合式。样本三相型号只给星点（没有 SHZVGIII-…D）。仅当 SHZV 三相 1000 A 不够时选用。",
    rank: 45,
  },
  {
    id: "hwv",
    code: "HWV",
    nameEn: "HWV externally-mounted vacuum OLTC",
    nameZh: "HWV 箱外真空有载开关",
    mounting: ["on_tank", "external_compartment"],
    medium: "oil_vacuum",
    structure: "combined",
    vacuum: true,
    currents: {
      I: [400, 800, 1000],
      III: [400, 800, 1000],
    },
    umKv: [17.5, 40.5, 72.5],
    usesSelectorSize: false,
    maxStepVoltageV: 3300,
    stepCapacityByCurrent: {
      400: 1200,
      800: 2200,
      1000: 2600,
    },
    connections: ["Y", "D", "any"],
    maxPositionsLinear: 18,
    maxPositionsWithChangeOver: 35,
    defaultMdu: "CMA7",
    notesEn:
      "Side-mounted independent oil compartment — retrofit / side tank. Commercial string usually omits selector grade.",
    notesZh: "侧面独立油室，改造常用。商务型号通常不写选择器字母。",
    rank: 15,
  },
  {
    id: "cm2",
    code: "CM2",
    domesticCode: "VCM",
    nameEn: "CM2 in-tank vacuum OLTC (combined)",
    nameZh: "CM2 箱内真空有载开关（组合式）",
    mounting: ["in_tank"],
    medium: "oil_vacuum",
    structure: "combined",
    vacuum: true,
    currents: {
      I: [500, 600, 800, 1200, 1500],
      II: [500, 600],
      III: [500, 600],
    },
    umKv: [72.5, 126, 170, 252],
    usesSelectorSize: true,
    maxStepVoltageV: 3300,
    stepCapacityByCurrent: {
      500: 1400,
      600: 1500,
      800: 2000,
      1200: 3100,
      1500: 3500,
    },
    connections: ["Y", "D"],
    iiiConnections: ["Y"],
    maxPositionsLinear: 18,
    maxPositionsWithChangeOver: 35,
    defaultMdu: "CMA7",
    notesEn:
      "Vacuum combined. Brochure III type is star-point only (no CM2III-…D). Prefer over SHZV when III ≤600 A (or single-phase ratings) and Um/positions fit.",
    notesZh:
      "真空组合式。样本三相型号只给星点（没有 CM2III-…D）。三相 ≤600 A 且 Um/档位满足时优先于 SHZV。",
    rank: 25,
  },
  {
    id: "cm",
    code: "CM",
    nameEn: "CM in-tank oil OLTC (combined)",
    nameZh: "CM 箱内油浸有载开关（组合式）",
    mounting: ["in_tank"],
    medium: "oil",
    structure: "combined",
    vacuum: false,
    currents: {
      I: [500, 600, 800, 1200, 1500],
      II: [500, 600],
      III: [500, 600],
    },
    umKv: [72.5, 126, 170, 252],
    usesSelectorSize: true,
    maxStepVoltageV: 3300,
    stepCapacityByCurrent: {
      500: 1400,
      600: 1500,
      800: 2000,
      1200: 3100,
      1500: 3500,
    },
    connections: ["Y", "D"],
    iiiConnections: ["Y"],
    maxPositionsLinear: 18,
    maxPositionsWithChangeOver: 35,
    defaultMdu: "CMA7",
    notesEn:
      "Oil combined. Brochure III type is star-point only (no CMIII-…D). Prefer vacuum when switching is frequent.",
    notesZh:
      "油切换组合式。样本三相型号只给星点（没有 CMIII-…D）。切换频繁时优先真空。",
    rank: 50,
  },
  {
    id: "cmd",
    code: "CMD",
    nameEn: "CMD in-tank oil OLTC (combined, high current)",
    nameZh: "CMD 箱内油浸有载开关（大电流）",
    mounting: ["in_tank"],
    medium: "oil",
    structure: "combined",
    vacuum: false,
    currents: {
      // From the type list.
      I: [400, 600, 1000, 1200, 1600, 2400],
      II: [400, 600, 1000],
      III: [400, 600, 1000],
    },
    umKv: [72.5, 126, 170, 252],
    usesSelectorSize: true,
    maxStepVoltageV: 4000,
    // TD-CMD Table 1: 3300 V at 400/600 A, 4000 V from 1000 A.
    maxStepVoltageByCurrent: { 400: 3300, 600: 3300 },
    stepCapacityByCurrent: {
      400: 1320,
      600: 1600,
      1000: 3000,
      1200: 3000,
      1600: 4400,
      2400: 5600,
    },
    // Table 1 goes from 1000 to 1600 A; the type list has 1200 A without figures (#192).
    unratedCurrents: [1200],
    connections: ["Y", "D"],
    iiiConnections: ["Y"],
    maxPositionsLinear: 14,
    maxPositionsWithChangeOver: 27,
    defaultMdu: "CMA7",
    notesEn:
      "Higher through-current oil combined type. Brochure III type is star-point only (no CMDIII-…D).",
    notesZh:
      "更大额定电流的油浸组合式。样本三相型号只给星点（没有 CMDIII-…D）。",
    rank: 55,
  },
  {
    id: "cv2",
    code: "CV2",
    domesticCode: "VCV-G",
    nameEn: "CV2 in-tank vacuum compound OLTC (selector switch)",
    nameZh: "CV2 箱内真空复合式有载开关（选择开关）",
    mounting: ["in_tank"],
    medium: "oil_vacuum",
    structure: "compound",
    vacuum: true,
    currents: {
      I: [350, 600],
      III: [350, 600],
    },
    umKv: [40.5, 72.5, 126, 145],
    usesSelectorSize: false,
    pitches: [10, 12], // CV2 Table 1: 10 and 12 contacts
    maxStepVoltageV: 2000,
    stepCapacityByCurrent: {
      350: 700,
      600: 800,
    },
    connections: ["Y", "D"],
    maxPositionsLinear: 12,
    maxPositionsWithChangeOver: 23,
    defaultMdu: "CMA7",
    notesEn:
      "Compound vacuum. III 350/600 only (no 500). Prefer when I≤600 A, Um≤145 kV, positions≤23.",
    notesZh:
      "真空复合式。三相仅 350/600 A（无 500）。I≤600、Um≤145、档位≤23 时优先。",
    rank: 10,
  },
  {
    id: "cv",
    code: "CV",
    nameEn: "CV in-tank oil compound OLTC",
    nameZh: "CV 箱内油浸复合式有载开关",
    mounting: ["in_tank"],
    medium: "oil",
    structure: "compound",
    vacuum: false,
    currents: {
      I: [350, 700],
      III: [350],
    },
    umKv: [40.5, 72.5],
    usesSelectorSize: false,
    pitches: [10, 12, 14], // CV&SV Table 1: 10/12/14
    maxStepVoltageV: 1500,
    stepCapacityByCurrent: {
      350: 525,
      700: 660,
    },
    // CV / SV brochure Table 1 row 7, by contacts 10 / 12 / 14.
    stepCapacityByPitch: {
      350: { 10: 525, 12: 420, 14: 350 },
      700: { 10: 660, 12: 520, 14: 450 },
    },
    connections: ["Y", "D"],
    maxPositionsLinear: 14,
    maxPositionsWithChangeOver: 27,
    defaultMdu: "CMA7",
    notesEn: "Oil compound. 500 A oil compound is SV, not CV.",
    notesZh: "油浸复合式。500 A 油浸复合为 SV。",
    rank: 18,
  },
  {
    id: "sv",
    code: "SV",
    nameEn: "SV in-tank oil compound OLTC",
    nameZh: "SV 箱内油浸复合式有载开关",
    mounting: ["in_tank"],
    medium: "oil",
    structure: "compound",
    vacuum: false,
    currents: {
      III: [500],
    },
    umKv: [40.5, 72.5],
    usesSelectorSize: false,
    pitches: [10, 12], // CV&SV Table 1: SV has no 14
    maxStepVoltageV: 1500,
    stepCapacityByCurrent: {
      500: 400,
    },
    // TD-CV&SV Table 1 gives SV "400~525* / 325~420*" (10 / 12 contacts, no 14).
    // Footnote *: 525 / 420 kVA only with through-current cut to 350 / 300 A.
    // Conservative reading: 400 / 325 kVA at any duty above 350 / 300 A
    // (no interpolation between the two brochure points).
    stepCapacityByPitch: {
      500: { 10: 400, 12: 325 },
    },
    stepCapacityReduced: {
      10: { currentA: 350, kva: 525 },
      12: { currentA: 300, kva: 420 },
    },
    connections: ["Y", "D"],
    maxPositionsLinear: 12,
    maxPositionsWithChangeOver: 23,
    defaultMdu: "CMA7",
    notesEn: "Oil compound 500 A (SVIII-500).",
    notesZh: "油浸复合式 500 A（SVIII-500）。",
    rank: 19,
  },
  {
    id: "cvt",
    code: "CVT",
    nameEn: "CVT dry-type vacuum OLTC",
    nameZh: "CVT 干式真空有载开关",
    mounting: ["dry_type"],
    medium: "dry",
    structure: "compound",
    vacuum: true,
    // CVT brochure Table 1 rates 160 A only, three-phase and (Chinese edition)
    // single-phase. 200 A is known as CVTIII alone (#167).
    currents: {
      I: [160],
      III: [160, 200],
    },
    unratedCurrents: [200],
    umKv: [12],
    usesSelectorSize: false,
    maxStepVoltageV: 500,
    stepCapacityByCurrent: {
      160: 80,
      200: 80,
    },
    connections: ["Y", "D", "any"],
    maxPositionsLinear: 9,
    maxPositionsWithChangeOver: 9,
    defaultMdu: "CMA7",
    notesEn: "Dry-type CVTIII-160/200 / 12 kV.",
    notesZh: "干式 CVTIII-160/200，12 kV。",
    rank: 12,
  },
  {
    id: "cz",
    code: "CZ",
    nameEn: "CZ dry-type vacuum OLTC",
    nameZh: "CZ 干式真空有载开关",
    mounting: ["dry_type"],
    medium: "dry",
    structure: "compound",
    vacuum: true,
    // CZ brochure Table 1 rates 500 A only. 600 A exists at 40.5 kV with 9
    // positions (#168).
    currents: {
      I: [500, 600],
    },
    unratedCurrents: [600],
    onlyUpTo: { 600: { umKv: 40.5, positions: 9 } },
    umKv: [40.5, 72.5],
    usesSelectorSize: false,
    maxStepVoltageV: 950,
    stepCapacityByCurrent: {
      500: 325,
      600: 325,
    },
    connections: ["Y", "D", "any"],
    maxPositionsLinear: 17,
    maxPositionsWithChangeOver: 17,
    defaultMdu: "CMA7",
    notesEn: "Dry-type; 3×CZI only (no CZIII).",
    notesZh: "干式；只有 3×CZI，没有 CZIII。",
    rank: 14,
  },
  {
    id: "hwdk",
    code: "HWDK",
    nameEn: "HWDK reactor-type vacuum OLTC",
    nameZh: "HWDK 电抗式真空有载开关",
    // It hangs on the tank, but needs a preventive autotransformer: only the
    // reactor mounting offers it, never a plain on-tank job.
    mounting: ["reactor"],
    // Leaflet: 外挂电抗式真空有载分接开关, vacuum interrupters as arc contacts.
    // It was held as an oil switch until 2026-12-30.
    medium: "oil_vacuum",
    structure: "combined",
    vacuum: true,
    currents: {
      I: [1500, 2000, 2500],
      III: [1500, 2000, 2500],
    },
    // 2026-11-04: Um classes of HWDK Un 35 / 69 kV. The type carries Um
    // (HWDKI-1500/40.5-17), not Un.
    umKv: [40.5, 72.5],
    usesSelectorSize: false,
    // HWDK leaflet and 2026 catalogue: 2000 V, 2500 kVA for every current.
    maxStepVoltageV: 2000,
    stepCapacityByCurrent: { 1500: 2500, 2000: 2500, 2500: 2500 },
    connections: ["Y", "D", "any"],
    maxPositionsLinear: 18,
    maxPositionsWithChangeOver: 35,
    defaultMdu: "CMA7",
    notesEn: "Reactor family — confirm with engineering.",
    notesZh: "电抗器系列，需工程确认。",
    rank: 80,
  },
  {
    id: "wsl",
    code: "WSL",
    nameEn: "WSL in-tank de-energized tap changer (OCTC)",
    nameZh: "WSL 箱内无载分接开关（OCTC）",
    mounting: ["in_tank"],
    medium: "oil",
    structure: "cage",
    vacuum: false,
    dutyKind: "octc",
    // Regular WSL(WDL) 2025 blocks only — no one-off 350/400/3500 rows.
    currents: {
      I: [600, 800, 1000, 1200, 1600, 2000, 2400],
      III: [600, 800, 1000, 1200, 1600, 2000, 2400, 3000],
    },
    umKv: [12, 40.5, 72.5, 126, 145, 170, 252, 363],
    usesSelectorSize: false,
    maxStepVoltageV: 10000,
    connections: ["Y", "D"],
    maxPositionsLinear: 17,
    maxPositionsWithChangeOver: 17,
    defaultMdu: "CMA7",
    notesEn:
      "Cage OCTC. Eligible only when dutyKind=octc. Wiring roman II/IV/V/VI/VII/VIII is a form field, independent of Y/D. Unset auto is linear IV for Y and D; 5x2→VIII, 3x2→VI, 5x4→V, 12x12→VII. Reversing II only when asked. Contact from P or OS. WDL is the single-phase cage.",
    notesZh:
      "笼式无载开关。仅 dutyKind=octc 时入选。接线方式 II/IV/V/VI/VII/VIII 与 Y/D 分开选。未指定时星接和角接都是线性 IV；5x2→VIII，3x2→VI，5x4→V，12x12→VII。正反调 II 要单独指定。档位映射触头 6x5/7x6/12x11/18x17。单相笼式使用 WDL。",
    rank: 5,
  },
  {
    id: "wsg",
    code: "WSG",
    nameEn: "WSG off-circuit tap changer (OCTC)",
    nameZh: "WSG 无载分接开关（OCTC）",
    mounting: ["in_tank"],
    medium: "oil",
    structure: "drum",
    vacuum: false,
    dutyKind: "octc",
    currents: {
      // drum brochure, Table 1-2 and drawings 10–12. Type C is separate.
      III: [250, 300, 400, 500, 600, 800, 1000],
    },
    umKv: [12, 40.5, 72.5, 126],
    usesSelectorSize: false,
    maxStepVoltageV: 10000,
    connections: ["Y", "D"],
    // Reversing on delta reaches 7 (5×7), every other WSG contact 5
    // (wsgContacts in lib/octcRules.ts).
    maxPositionsLinear: 7,
    maxPositionsWithChangeOver: 7,
    defaultMdu: "CMA7",
    notesEn:
      "Drum OCTC (WG series). dutyKind=octc only. Wiring roman follows octcSeries (form default IV). Auto D → WSGII (e.g. WSG II-800D/40.5-4x5A).",
    notesZh:
      "鼓式无载（WG 系列）。仅 dutyKind=octc。接线方式跟 octcSeries（页面默认 IV）。未指定时 D → WSGII。",
    rank: 7,
  },
  // 2026-11-04: the usual drum OCTC. Single-phase, one per
  // phase (3xWDGIV-800/40.5-5x5A). Existence is the drum list in
  // lib/listIndex.ts; every row is Y or blank, so no D.
  {
    id: "wdg",
    code: "WDG",
    nameEn: "WDG single-phase drum off-circuit tap changer (OCTC)",
    nameZh: "WDG 单相鼓式无载分接开关（OCTC）",
    mounting: ["in_tank"],
    medium: "oil",
    structure: "drum",
    vacuum: false,
    dutyKind: "octc",
    currents: { I: [300, 400, 800, 1250] },
    umKv: [40.5, 72.5],
    usesSelectorSize: false,
    maxStepVoltageV: 10000,
    connections: ["Y"],
    maxPositionsLinear: 5,
    maxPositionsWithChangeOver: 5,
    defaultMdu: "CMA7",
    notesEn:
      "Single-phase drum OCTC, one unit per phase. IV 5x5 up to 5 positions; V 6x5 up to 5 when V is asked.",
    notesZh: "单相鼓式无载，每相一台。IV 5x5 至 5 档；指定 V 时 6x5 至 5 档。",
    rank: 5.9,
  },
  {
    id: "wlg",
    code: "WLG",
    nameEn: "WLG two-phase drum off-circuit tap changer (OCTC)",
    nameZh: "WLG 两相鼓式无载分接开关（OCTC）",
    mounting: ["in_tank"],
    medium: "oil",
    structure: "drum",
    vacuum: false,
    dutyKind: "octc",
    currents: { II: [800] },
    umKv: [40.5],
    usesSelectorSize: false,
    maxStepVoltageV: 10000,
    connections: ["Y"],
    maxPositionsLinear: 2,
    maxPositionsWithChangeOver: 2,
    defaultMdu: "CMA7",
    notesEn: "Two-phase drum, VIII 4x2. Confirm the winding diagram.",
    notesZh: "两相鼓式，串并联 VIII 4x2，须核实接线图。",
    rank: 5.9,
  },
];

export function nearestUm(wanted: number, allowed: number[]): number | null {
  if (!allowed.length) return null;
  const sorted = [...allowed].sort((a, b) => a - b);
  const ge = sorted.find((u) => u >= wanted);
  return ge ?? sorted[sorted.length - 1];
}

/**
 * Covering Um plus the next catalogue step (type list).
 * 72.5 duty → 72.5 and 126, not 170/252. 145 (CV2) has no next combined twin.
 */
export function coveringUms(wanted: number, allowed: number[]): number[] {
  if (!allowed.length) return [];
  const sorted = [...allowed].sort((a, b) => a - b);
  const ge = sorted.filter((u) => u >= wanted);
  if (!ge.length) return [];
  return ge.length > 1 ? [ge[0], ge[1]] : [ge[0]];
}

/** Allow only floating-point noise from capacity and factor arithmetic. */
export function ratingCoversDuty(wanted: number, rating: number): boolean {
  return wanted <= rating + 8 * Number.EPSILON * rating;
}

export function nearestCurrent(
  wanted: number,
  allowed: number[] | undefined,
): number | null {
  if (!allowed?.length) return null;
  const sorted = [...allowed].sort((a, b) => a - b);
  // No tolerance above the top rating (2026-11-04 audit D2, IEC "not less than").
  return sorted.find((c) => ratingCoversDuty(wanted, c)) ?? null;
}

export function phaseToken(p: PhaseCode): string {
  return p;
}

/**
 * Commercial default selector grade from Um (selecting rules).
 *   ≤72.5 (≤115 kV class) → B
 *   126 / 145 (~110–150 kV) → C
 *   170 / 252 (~170–220 kV) → D
 *   ≥300 → DE
 * Across-tap stress raises it; a stated stress on a star point or a
 * single-phase unit may also lower it (resolveSelectorSize, GRADE-2).
 */
/**
 * Grade when none is picked or stated. 2026-12-18: 170 kV moved from D to C.
 * D stays available for 170 kV; the 330 kV-class step below raises it where
 * the tapped winding needs it.
 */
export function defaultSelectorSizeForUm(um: number): SelectorSize {
  if (um <= 72.5 + 0.1) return "B";
  if (um <= 170 + 0.1) return "C";
  if (um <= 252 + 0.1) return "D";
  return "DE";
}

function firstAllowedAtOrAbove(
  min: SelectorSize,
  allowed: SelectorSize[],
): SelectorSize {
  const minIdx = SIZE_ORDER.indexOf(min);
  for (let i = Math.max(0, minIdx); i < SIZE_ORDER.length; i++) {
    if (allowed.includes(SIZE_ORDER[i])) return SIZE_ORDER[i];
  }
  return allowed[allowed.length - 1] ?? "B";
}

// 2026-11-04 final ENGINE-11: exported so the TR practice grade can test the Um default.
export function coversAcrossTap(
  size: SelectorSize,
  needALi: number,
  needAPf: number,
  seriesId?: string,
  more?: InternalNeed,
): boolean {
  return coversInternal(size, { ...more, a: { li: needALi, pf: needAPf } }, seriesId);
}

type SelectorSizePick = {
  /** Null when no grade on this Um row covers the across-tap stress. */
  size: SelectorSize | null;
  /** The typed grade, when the engine had to raise it. */
  raisedFrom?: SelectorSize;
  /** The Um default, when a stated across-tap stress took the grade below it. */
  loweredFrom?: SelectorSize;
};

/**
 * Smallest selector grade that covers the Um commercial default and a typed
 * across-tap stress. Earth insulation is the Um class, not the grade
 * (see `umForEarthInsulation`).
 * A typed grade stays when it is legal on this Um and covers the stress.
 * Otherwise it is raised and `raisedFrom` says so.
 * Stress above the family's highest grade returns null, and so does a typed
 * grade above it. Never hand back a grade that does not cover.
 * `seriesId` picks that family's own withstand table (CM2 C is 350, not 365).
 * `statedFloor`: a star point or single-phase unit with a stated across-tap
 * stress starts from the weakest grade on the Um row, not the Um default.
 * 2026-11-04 audit GRADE-2: LI 350 / AC 82 across the tap winding at Um 170
 * is met by grade C; the Um map alone gave D. Only distance
 * a is checked, so three-phase line-end / delta units keep the Um default.
 * 2026-11-04 r2 ENGINE-1: both LI and AC must be stated to go below the Um
 * default. A missing value read as 0 kV, so LI 260 alone gave 170B.
 * `minSize`: an untyped floor above the Um default (ORDERS-1, 330 kV class).
 * `more`: stated b / c1 / c2 withstand. They raise the grade like a; going
 * below the Um default still rests on a (LI and AC both stated).
 */
export function resolveSelectorSize(
  um: number,
  requested: SelectorSize | "auto" | undefined,
  acrossTapBilKv?: number,
  acrossTapPfKv?: number,
  seriesId?: string,
  statedFloor = false,
  minSize?: SelectorSize,
  more?: InternalNeed,
): SelectorSizePick {
  const allowed = selectorSizesForUm(um, seriesId);
  const needALi = acrossTapBilKv ?? 0;
  const needAPf = acrossTapPfKv ?? 0;
  const typed = requested && requested !== "auto" ? requested : null;
  if (typed === "E" && !allowed.includes("E")) return { size: null };
  const stated = statedFloor && needALi > 0 && needAPf > 0;
  const umDefault = defaultSelectorSizeForUm(um);
  const untyped =
    minSize && SIZE_ORDER.indexOf(minSize) > SIZE_ORDER.indexOf(umDefault)
      ? minSize
      : umDefault;

  // Floor = typed grade, else the commercial Um default
  // (not always the weakest letter for that Um row).
  const floor = firstAllowedAtOrAbove(
    typed ?? (stated ? allowed[0]! : untyped),
    allowed,
  );
  for (let i = SIZE_ORDER.indexOf(floor); i < SIZE_ORDER.length; i++) {
    const cand = SIZE_ORDER[i];
    if (!allowed.includes(cand)) continue;
    // Across-tap winding (a distance) — e.g. BIL 285 → C.
    // b / c1 / c2, when the design states them, are held the same way.
    if (!coversAcrossTap(cand, needALi, needAPf, seriesId, more)) continue;
    if (typed && cand !== typed) return { size: cand, raisedFrom: typed };
    if (!typed && SIZE_ORDER.indexOf(cand) < SIZE_ORDER.indexOf(umDefault)) {
      return { size: cand, loweredFrom: umDefault };
    }
    return { size: cand };
  }
  return { size: null };
}

/** Grade only. Null when the across-tap stress is above every grade on this Um. */
export function pickSelectorSize(
  um: number,
  requested: SelectorSize | "auto" | undefined,
  acrossTapBilKv?: number,
  acrossTapPfKv?: number,
  seriesId?: string,
  statedFloor = false,
): SelectorSize | null {
  return resolveSelectorSize(um, requested, acrossTapBilKv, acrossTapPfKv, seriesId, statedFloor).size;
}

/**
 * Lowest catalogue Um whose earth withstand covers a typed transformer
 * BIL / PF to earth. A neutral or line end above the class is a higher Um,
 * not a stronger selector grade. Null when nothing in the table covers it.
 */
export function minFamilyEarthUm(
  bilKv?: number,
  pfKv?: number,
  octc = false,
): number | null {
  const needBil = bilKv ?? 0;
  const needPf = pfKv ?? 0;
  const table = octc ? OCTC_EARTH_INSULATION : EARTH_INSULATION;
  const classes = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);
  const fams = SERIES.filter((s) => (s.dutyKind === "octc") === octc);
  for (const u of classes) {
    if (fams.some((s) => {
      const e = earthInsulationFor(u, octc, s.id);
      return Boolean(e && e.bil >= needBil && e.pf >= needPf);
    })) {
      return u;
    }
  }
  return null;
}

export function umForEarthInsulation(
  umKv: number,
  bilKv?: number,
  pfKv?: number,
  octc = false,
): number | null {
  const needBil = bilKv ?? 0;
  const needPf = pfKv ?? 0;
  const table = octc ? OCTC_EARTH_INSULATION : EARTH_INSULATION;
  const classes = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);
  for (const u of classes) {
    if (u < umKv) continue;
    const e = table[u]!;
    if (e.bil >= needBil && e.pf >= needPf) return u;
  }
  return null;
}

/**
 * Operating positions a WSL/WDL cage contact covers (brochure Fig. 1:
 * contact pitch × operating positions, e.g. 6x5 → 5, 9x8 → 8, 12x11 → 11,
 * 18x17 → 17), change-over codes too: 5x2 and 3x2 have two (#178).
 */
export function wslOperatingPositions(contact: string): number {
  const c = contact.trim().toLowerCase().replace(/[×*✕]/g, "x");
  if (c === "12x12") return 11;
  const m = /^(\d+)x(\d+)$/.exec(c);
  if (!m) return 5;
  return Number(m[2]) || 5;
}

const WSL_BROCHURE_UMS = new Set([12, 72.5, 126, 170, 252]);

/**
 * WSL/WDL cage internal insulation a (across tap winding, same phase) from
 * brochure Table 3 (kV: 50 Hz 1 min AC / 1.2/50 µs LI).
 * Brochure Table 3 covers Um 12 / 72.5 / 126 / 170 / 252 (not 40.5 or 145).
 * Type A Ø350 and B Ø500 cover 2–5 positions; D Ø600 covers 2–11; E Ø750 covers 2–17.
 */
export function wslAcrossTapWithstand(
  size: SelectorSize,
  positions: number,
  um: number,
  currentA = 600,
  roman?: string,
  connection?: string,
): { pf: number; li: number } | null {
  if (!WSL_BROCHURE_UMS.has(um)) return null;
  if (roman === "VII" && um > 126) return null;
  if (roman === "VIII" && size === "A" && um !== 12) return null;
  // VII B, 2–5 positions: the generic 90 kV is too high (Table 3, p.8).
  if (roman === "VII" && size === "B" && positions <= 5 && um !== 12)
    return { pf: um === 72.5 ? 65 : 85, li: 258 };
  // Ø500 with 6–11 positions: only the Chinese edition of 2013 (Table 3, pp. 7–8;
  // on the site since 2024-12, which is not its date) and the list have it. The
  // 2021 book and the 2026 leaflet stop size B at 5, so it is never the default.
  // IV at 72.5 differs between Y and D. II is not in this block.
  if (size === "B" && positions >= 6 && positions <= 11 && um <= 126 &&
      (roman === "IV" || roman === "V" || roman === "VII")) {
    if (um === 72.5 && roman === "IV" && !connection) return null;
    return (roman === "VII" && um !== 12) || (roman === "IV" && um === 72.5 && connection === "D")
      ? { pf: 45, li: 200 } : { pf: 65, li: 158 };
  }
  if (roman === "VI") {
    if (um > 126 + 0.1) return null;
    if (size === "A") {
      return um <= 12 + 0.1 && currentA <= 800 + 0.1 ? { pf: 50, li: 125 } : null;
    }
    if (size === "B") return um <= 72.5 + 0.1 ? { pf: 140, li: 325 } : null;
    if (size === "D") return { pf: 275, li: 650 };
    return null;
  }
  if (positions <= 5) {
    if (size === "A") {
      if (currentA > 800 + 0.1 || um > 126 + 0.1) return null;
      return { pf: 65, li: 158 };
    }
    if (size === "B") return um <= 252 + 0.1 ? { pf: 90, li: 258 } : null;
    if (size === "D") return um >= 72.5 - 0.1 && um <= 252 + 0.1 ? { pf: 185, li: 450 } : null;
    if (size === "E") return um >= 72.5 - 0.1 && um <= 252 + 0.1 ? { pf: 275, li: 650 } : null;
    return null;
  }
  if (positions <= 11) {
    if (um < 72.5 - 0.1 || um > 126 + 0.1) return null;
    // VII: Table 3 prints size D for 10–11 positions only.
    if (size === "D") return roman === "VII" && positions < 10 ? null : { pf: 50, li: 125 };
    if (size === "E") return { pf: 115, li: 280 };
    return null;
  }
  if (positions <= 17) {
    if (um < 72.5 - 0.1 || um > 126 + 0.1) return null;
    if (size === "E") return { pf: 38, li: 75 };
    return null;
  }
  return null;
}

/**
 * WSL/WDL cage phase-to-phase insulation b (between tap windings of different
 * phases) from brochure Table 3 (kV: AC / LI).
 * Y = neutral point (IV Y, II Y); D = line end / delta / any connection (IV D, V, VII, II D);
 * VI (Y-D) and VIII (series-parallel) carry b up to 126 kV.
 */
export function wslPhaseBWithstand(
  um: number,
  conn: "Y" | "D",
  roman: string,
  size: SelectorSize,
): { pf: number; li: number } | null {
  if (!WSL_BROCHURE_UMS.has(um) || (roman === "VII" && um > 126)) return null;
  if (roman === "VIII" && size === "A" && um !== 12) return null;
  if (roman === "VIII" && size === "B" && um === 12) return { pf: 90, li: 125 };
  if (roman === "VI" || roman === "VIII") {
    if (um <= 12 + 0.1) return { pf: 50, li: 125 };
    if (um <= 72.5 + 0.1) return { pf: 140, li: 325 };
    if (um <= 126 + 0.1) return { pf: 230, li: 550 };
    return null;
  }
  const starNeutral = conn === "Y" && (roman === "IV" || roman === "II");
  if (starNeutral) {
    if (um <= 12 + 0.1) return { pf: 50, li: 125 };
    if (um <= 72.5 + 0.1) return { pf: 70, li: 170 };
    if (um <= 145 + 0.1) return { pf: 90, li: 258 };
    if (um <= 170 + 0.1) {
      // II, size B: 325 / 750 in the English book, 105 / 240 in the Chinese one.
      return size === "D" || size === "E"
        ? { pf: 325, li: 750 }
        : { pf: 105, li: 240 };
    }
    if (um <= 252 + 0.1) {
      if (roman === "II" && size !== "B") return null;
      return { pf: 118, li: 270 };
    }
    return null;
  }
  // D (any connection / line end), V (single-bridging), VII (double-bridging)
  if (um <= 12 + 0.1) return { pf: 50, li: 125 };
  if (um <= 72.5 + 0.1) return { pf: 140, li: 325 };
  if (um <= 145 + 0.1) return { pf: 230, li: 550 };
  if (um <= 170 + 0.1) return { pf: 325, li: 750 };
  return null;
}

/**
 * WSG / WDG drum internal insulation a (across tap) and b (phase-to-phase)
 * from the drum OCTC brochure Table 3 (kV: AC / LI).
 */
export function wsgInternalWithstand(
  um: number,
  conn: "Y" | "D",
  construction: "A" | "B" | "C" = "A",
): { a: { pf: number; li: number }; b: { pf: number; li: number } } | null {
  const a =
    um <= 12 + 0.1
      ? { pf: 18, li: 54 }
      : um <= 40.5 + 0.1
        ? { pf: 30, li: 90 }
        : um <= 72.5 + 0.1
          ? { pf: 45, li: 140 }
          : um <= 126 + 0.1
            ? { pf: 55, li: 175 }
            : um <= 252 + 0.1
              ? { pf: 90, li: 285 }
              : null;
  if (!a) return null;
  const b =
    construction === "C" && conn === "Y"
      ? um <= 12 + 0.1
        ? { pf: 30, li: 65 }
        : um <= 40.5 + 0.1
          ? { pf: 40, li: 120 }
          : { pf: 50, li: 150 }
      : um <= 12 + 0.1
        ? { pf: 35, li: 75 }
        : um <= 40.5 + 0.1
          ? { pf: 85, li: 200 }
          : um <= 72.5 + 0.1
            ? { pf: 140, li: 325 }
            : um <= 126 + 0.1
              ? { pf: 230, li: 550 }
              : { pf: 460, li: 1050 };
  return { a, b };
}

/**
 * a and b of an off-circuit type as its brochure's Table 3 gives them, for the
 * check of a type and for the result card. Null where the table has no figure
 * (a cage at Um 40.5, 145 or 363): never filled in from a neighbouring class.
 */
export function octcInternalWithstand(p: {
  cage: boolean;
  size?: SelectorSize;
  contact: string;
  um: number;
  conn: "Y" | "D";
  currentA: number;
  roman: string;
}): { a: { pf: number; li: number } | null; b: { pf: number; li: number } | null } | null {
  if (!p.cage) return wsgInternalWithstand(p.um, p.conn, p.size === "C" ? "C" : "A");
  if (!p.size) return { a: null, b: null };
  return {
    a: wslAcrossTapWithstand(p.size, wslOperatingPositions(p.contact), p.um, p.currentA, p.roman, p.conn),
    b: wslPhaseBWithstand(p.um, p.conn, p.roman, p.size),
  };
}

/** A contact ring of more than six needs Ø600 whatever its positions: 12x2 has two and takes D. */
export function cageHoldsRing(size: SelectorSize, contact: string): boolean {
  return wslOperatingPositions(contact) > 5 || parseInt(contact, 10) <= 6 || size === "D" || size === "E";
}

const WSL_CAGE_ORDER: SelectorSize[] = ["A", "B", "D", "E"];

/**
 * Smallest WSL/WDL cage diameter letter (A/B/D/E) covering operating positions,
 * current (A ≤ 800 A), Um, and any stated across-tap withstand a.
 * Returns null when the stated a stress exceeds every cage on this Um.
 */
export function resolveWslCageSize(
  um: number,
  currentA: number,
  contact: string,
  requested?: SelectorSize | "auto",
  needALi = 0,
  needAPf = 0,
  roman?: string,
  connection?: string,
  /** AC on a worked out from the range (octcAcrossAc) where none is stated: compared, but no proof is asked for. */
  rangeAc = 0,
): { size: SelectorSize | null; raisedFrom?: SelectorSize } {
  const pos = wslOperatingPositions(contact);
  const typed: SelectorSize | null =
    requested && requested !== "auto"
      ? requested === "DE"
        ? "E"
        : requested === "C"
          ? "D"
          : requested
      : null;
  const startIdx = typed ? Math.max(0, WSL_CAGE_ORDER.indexOf(typed)) : 0;
  // A neighbouring class can help find the mechanical size, never prove withstand.
  if ((needALi || needAPf) && !WSL_BROCHURE_UMS.has(um)) return { size: null };
  const tableUm = um === 145 ? 126 : um === 363 ? 252 : um === 40.5 ? 12 : um;
  for (let i = startIdx; i < WSL_CAGE_ORDER.length; i++) {
    const cand = WSL_CAGE_ORDER[i]!;
    // From 72.5 kV up IV, V and VII take D or E past five positions; a
    // specified B opening is checked on its own table, never on the D rating. At
    // 12 kV Table 3 has no D or E, so B is the size: skipping it raised the duty
    // to a 72.5 kV D cage. The engine admits it only at the currents listed.
    if (cand === "B" && pos > 5 && typed !== "B" && um !== 12) continue;
    // II has listed 12 kV B rows and no figure in Table 3: only while nothing is
    // stated, and the engine admits it only as a catalogue row, with a caution.
    if (cand === "B" && um === 12 && pos > 5 && pos <= 11 && roman === "II" && !needALi && !needAPf) {
      return { size: "B" };
    }
    const w = wslAcrossTapWithstand(cand, pos, tableUm, currentA, roman, connection);
    // A small-Um historical large cage is reference-only without a published a rating.
    if (!w && !needALi && !needAPf && um <= 40.5 && pos > 5 && (cand === "D" && pos <= 11 || cand === "E")) {
      return { size: cand };
    }
    if (!w || !cageHoldsRing(cand, contact)) continue;
    if (needALi > 0 && w.li < needALi) continue;
    if (Math.max(needAPf, rangeAc) > w.pf) continue;
    if (typed && cand !== typed) return { size: cand, raisedFrom: typed };
    return { size: cand };
  }
  return { size: null };
}
