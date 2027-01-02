/** Shared types for OLTC selection */

export type { Lang } from "./i18n";

export type Mounting =
  | "in_tank"
  | "on_tank"
  | "external_compartment"
  | "dry_type"
  | "reactor";

export type SwitchingMedium = "oil" | "oil_vacuum" | "dry";

export type StructureKind =
  | "combined" // diverter + tap selector (CM / SHZV)
  | "compound" // selector switch (CV family)
  | "cage" // WSL / WDL OCTC
  | "drum"; // WSG / WG OCTC

export type PhaseCode = "I" | "II" | "III";
export type Connection = "Y" | "D" | "any";
export type Regulation = "linear" | "reversing" | "coarse_fine";

export type ChangeOver = "0" | "W" | "G"; // linear / reversing / coarse-fine
export type SelectorSize = "A" | "B" | "C" | "D" | "DE" | "E" | "";
export type DutyKind = "oltc" | "octc";
/** WSL/WSG product series roman. Not phase. I and III are not in the type list. */
export type OctcSeriesRoman = "II" | "IV" | "V" | "VI" | "VII" | "VIII";
export type OctcSeriesChoice = "auto" | OctcSeriesRoman;
export const OCTC_SERIES_ROMANS: readonly OctcSeriesRoman[] = [
  "II",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
];

export interface SelectInput {
  mounting: Mounting;
  medium: SwitchingMedium;
  preferVacuum: boolean;
  /**
   * OLTC (on-load) vs OCTC / 无载 (de-energized).
   * Unset defaults to oltc so in-tank vacuum ranking is unchanged.
   */
  dutyKind?: DutyKind;

  phases: PhaseCode;
  connection: Connection;
  /**
   * Unset = two-winding. `auto` drops compound types (CV/CV2/SV): their
   * 200 kV across-tap limit does not cover an autotransformer tap winding.
   */
  transformerKind?: "two_winding" | "auto";
  /**
   * Compound types (CV/CV2/SV) out on a two-winding job too: a tapped
   * winding on a 220 kV-class system or above (deriveDuty sets it).
   */
  combinedOnly?: boolean;
  /** Required through-current (A) — engine picks next catalogue Ium ≥ this */
  throughCurrentA: number;
  /** Highest voltage for equipment Um (kV) */
  umKv: number;
  /** Max step voltage (V) */
  stepVoltageV: number;
  regulation: Regulation;
  /** Desired max service positions (e.g. 19). */
  positions?: number;
  /** ±N steps */
  plusMinusSteps?: number;
  midPositions?: 0 | 1 | 3;
  /** OCTC contact from OS/QS when known (`6x5`, `12x11`, `5x2`). */
  octcContact?: string;
  /**
   * WSL/WSG wiring (product series roman). Independent of Y/D.
   * Unset / `auto` is linear IV (Y and D). Special contacts still pick V/VI/VII/VIII.
   * WSG auto on D stays II. Ask for II when reversing is wanted.
   * The form always sends an explicit roman when dutyKind=octc.
   */
  octcSeries?: OctcSeriesChoice;
  pitch?: 10 | 12 | 14 | 16 | 18;
  /**
   * Required internal insulation class (tap selector size).
   * Leave empty to auto-pick smallest size that supports Um + across-tap stress.
   */
  selectorSize?: SelectorSize | "auto";
  /**
   * Family construction filter. `auto` = min-adequate across structures.
   * OCTC form uses 接线方式 instead — leave auto.
   */
  preferStructure?: StructureKind | "auto";
  /** Rated kV of the tapped winding's system (two-winding). Drives review notes. */
  tapWindingKv?: number;
  /** Autotransformer HV rated kV, for the tie-in resistor note at any tap point. */
  autoHvKv?: number;
  /** Um class of the system the switch sits on, where its stated class is checked against one. */
  systemUmKv?: number;
  /** An impedance or a short-circuit current was given, whether or not it could be used. */
  shortStated?: boolean;
  /** Country (ISO code), as `--market`. Drives country-practice grades (TR). */
  market?: string;
  /** Optional transformer BIL (kV) to earth */
  bilKv?: number;
  /** Optional PF withstand to earth (kV) */
  pfKv?: number;
  /** Across tap winding LI (kV) — drives B/C/D grade on combined types */
  acrossTapBilKv?: number;
  /** Across tap winding PF (kV) */
  acrossTapPfKv?: number;
  /** Distance b, between tap windings of different phases: LI / PF (kV). */
  insulBBilKv?: number;
  insulBPfKv?: number;
  /** Distance a1, between selected and preselected taps of the tap selector: LI / PF (kV). */
  insulA1BilKv?: number;
  insulA1PfKv?: number;
  /** Distance c1, change-over (−) contact to take-off terminal: LI / PF (kV). */
  insulC1BilKv?: number;
  insulC1PfKv?: number;
  /** Distance c2, change-over (−) contacts of different phases: LI / PF (kV). */
  insulC2BilKv?: number;
  insulC2PfKv?: number;
  /** Short-circuit current through the switch (In / Zk, not the network level): rms kA, its time in s, peak kA. */
  shortKa?: number;
  shortS?: number;
  shortPeakKa?: number;
  /** Set when those come from the transformer impedance (%), with the current they were worked out on. */
  shortFrom?: {
    zkPct: number;
    /** Lowest-tap current, never times the safety factor (A). */
    amps: number;
    /** A typed rated current: how it was raised to the lowest tap. */
    raised?: { ratedA: number; steps: number; fraction: number; beside?: true };
    /** The time and the peak are the maker's, not the 2 s and 2.5 times of the standard. */
    timeStated?: boolean;
    peakStated?: boolean;
  };
  /** Arc-furnace transformer: the step voltage and the step capacity count at 80 % (stepShare). */
  furnace?: boolean;
  /** Rectifier transformer (整流变): plain ratings, a current with harmonics to settle with the factory. */
  rectifier?: boolean;
  /**
   * What is known of a furnace's or a rectifier's maximum overload current: given as such, a
   * typed current that should be it, or nothing (also when left out here).
   */
  overload?: "stated" | "typed" | "missing";
  /** Filled with natural or synthetic ester: vacuum types only on load. */
  ester?: boolean;
  switchesPerDay?: number;
  mdu?: "CMA7" | "SHM-D" | "SHM-DA" | "none" | "auto";
}

export interface SeriesDef {
  id: string;
  /** Prefix in the Chinese (domestic) brochures, when it differs: CM2 → VCM. */
  domesticCode?: string;
  code: string;
  nameEn: string;
  nameZh: string;
  mounting: Mounting[];
  medium: SwitchingMedium;
  structure: StructureKind;
  vacuum: boolean;
  currents: Partial<Record<PhaseCode, number[]>>;
  umKv: number[];
  usesSelectorSize: boolean;
  umSizePairs?: string[];
  maxStepVoltageV: number;
  /** Lower Ust ceiling for some currents (CMD 400/600 A: 3300 V). */
  maxStepVoltageByCurrent?: Record<number, number>;
  stepCapacityByCurrent?: Record<number, number>;
  /** Currents whose step voltage and kVA no brochure gives: the smaller current's figures screen them, with a caution. */
  unratedCurrents?: number[];
  /** Currents known only up to this Um and these positions. */
  onlyUpTo?: Record<number, { umKv: number; positions: number }>;
  /** Above this Um only these frames are made. */
  highUm?: { aboveKv: number; phases: PhaseCode[]; currents: number[] };
  /**
   * Step capacity (kVA) by Iᵤ, then by contact pitch, where the brochure
   * gives one per pitch (CV / SV Table 1). Wins over `stepCapacityByCurrent`.
   */
  stepCapacityByPitch?: Record<number, Record<number, number>>;
  /**
   * Brochure footnote: a higher step capacity, by pitch, when the duty
   * current is at or below `currentA` (SV: 525 kVA at ≤350 A, 10 contacts).
   */
  stepCapacityReduced?: Record<number, { currentA: number; kva: number }>;
  connections: Connection[];
  /**
   * Connection letters that exist on the III commercial type string.
   * Omit = same as `connections`. CM2 III is Y only (no CM2III-…D).
   */
  iiiConnections?: Connection[];
  maxPositionsLinear: number;
  maxPositionsWithChangeOver: number;
  /**
   * Selector contact counts (pitch) the brochure lists for W/G. Unset: any
   * Fig. 3-3 pitch. 2026-11-07: CV2 10/12, CV 10/12/14, SV 10/12; CV2 was
   * typed 14131W / 16151W, which it does not have.
   */
  pitches?: readonly number[];
  defaultMdu: string;
  notesEn: string;
  notesZh: string;
  /** Base family order for minimum-adequate ranking (lower preferred when eligible) */
  rank: number;
  /** Unset = oltc. WSL/WDL only join the list when input.dutyKind === "octc". */
  dutyKind?: DutyKind;
}

export interface ModelResult {
  seriesId: string;
  seriesCode: string;
  model: string;
  modelWithMdu: string;
  phases: PhaseCode;
  currentA: number;
  connection: Connection;
  umKv: number;
  selectorSize: SelectorSize;
  gradeFromUm?: boolean;
  umToken: string;
  tapCode: string;
  regulation: Regulation;
  changeOver: ChangeOver;
  pitch: number;
  positions: number;
  mid: number;
  mdu: string;
  /** 1 = single unit; 3 = three single-phase units driven together */
  unitCount: number;
  /** Catalogue max Ust for this family/pitch. Null on OCTC. */
  maxStepVoltageV: number | null;
  /** Brochure step capacity (kVA) at this Iᵤ. */
  stepCapacityKva: number | null;
  /** Earth PF / LI from Um table. */
  earthPfKv: number | null;
  earthBilKv: number | null;
  reasonsEn: string[];
  reasonsZh: string[];
  warningsEn: string[];
  warningsZh: string[];
  /**
   * Must-read lines shown on the card and printed by the CLI: duty above the
   * rating, Ust not checked, a raised grade, a tap code outside Fig. 3-3.
   */
  cautionsEn: string[];
  cautionsZh: string[];
  confidence: number;
  /** Sort key components for debugging */
  adequacyScore: number;
}

export interface SelectOutput {
  ok: boolean;
  results: ModelResult[];
  errorsEn: string[];
  errorsZh: string[];
  /** With no type: the highest rating of the allowed families on each load that rules them all out. */
  limits?: { current?: number; ust?: number; kva?: number };
}
