import { coversShort, kaPair, shortRating, thermalLimitKa, withinKa } from "./shortCircuit";
import { CV2_ON_FURNACE, CV2_ON_RECTIFIER, factoryReview, reviewLine } from "./factoryReview";
import { operationsNote } from "./operations";
import { drumContactFor, drumDrawn, drumRefusal, drumSeriesFor } from "./drumTypes";
import { candidateGrade, distancesText, earthExcess, familyEarthCoveringUms, gradeCautions,
  hasInternalStress, statedDistances, type InsulationInput } from "./insulationRules";
import { distances } from "./insulationReview";
import {
  selectorSizesForUm,
  earthInsulationFor,
  maxStepVoltageForSeries,
  windingSteps,
  FAMILY_MIN_RANK,
  SERIES,
  coveringUms,
  coversAcrossTap,
  coversInternalTable,
  fixedInternalInsulation,
  internalInsulation,
  LINEAR_ONLY,
  internalPeak,
  type InternalNeed,
  nearestCurrent,
  nearestUm,
  phaseToken,
  resolveWslCageSize,
  stepCapacityKva,
  stepShare,
  GRADE_E_SERIES,
  wsgInternalWithstand,
  ratingCoversDuty,
  wslPhaseBWithstand,
  a1Withstand,
} from "./catalog";
import {
  commercialTypeExists,
  madeAt,
  connectionLetterOnPhase,
  phaseConnectionLegal,
  resolveOctcListModel,
} from "./typeExists";
import { catalogueUmFromRatedKv, formatUmKv } from "./deriveUm";
import { DRUM_LIST_ROWS, exactListRow, needsCageDrawing } from "./listIndex";
import {
  cageCoverage,
  isOctcSeries,
  normOctcContact,
  fixedCageFor,
  drumContact,
  requiredCage,
  octcContactCode,
  octcContactPositions,
  isTwoPosition,
  standardCageContacts,
  wsgMaxPositions,
  octcPositionsAsked,
  octcAcrossAc,
  octcRangeKv,
  octcRoman,
  octcSizeLetter,
} from "./octcRules";
export { octcContactCode, octcRoman, octcSizeLetter } from "./octcRules";
import { parseTypeString } from "./parseType";
import { buildTapCode, resolveTapFields } from "./tapCode";
import type {
  Connection,
  ModelResult,
  OctcSeriesChoice,
  PhaseCode,
  Regulation,
  SelectInput,
  SelectOutput,
  SelectorSize,
  SeriesDef,
} from "./types";

/** Format duty current cleanly while preserving tiny over-rating deltas (e.g. 350.01 A). */
function formatDutyA(a: number): string {
  if (Math.abs(a - Math.round(a)) < 1e-6) return String(Math.round(a));
  const one = Number(a.toFixed(1));
  if (one === Math.round(a)) {
    const two = Number(a.toFixed(2));
    if (two !== Math.round(a)) return String(two);
    return String(Number(a.toFixed(4)));
  }
  return String(one);
}

/** WDG sets and the two-phase WLG share lead notation, not phase count. */
const WDG_WLG = new Set(["wdg", "wlg"]);
function rankUnits(seriesId: string, unitCount: number): number {
  return WDG_WLG.has(seriesId) ? 1 : unitCount;
}

type ResolvedTap = ReturnType<typeof resolveTapFields>;

/**
 * The tap code on a family's own contacts. A Fig. 3-3 pitch the family does
 * not have moves to the smallest listed pitch that holds the positions
 * (±6 mid 1: 14131W → 10131W on CV2, e.g. 10151W / 10091W); null when
 * none does. Linear and families with no pitch list keep the code.
 */
function seriesTap(s: SeriesDef, tap: ResolvedTap, reg: Regulation): ResolvedTap | null {
  if (!s.pitches || reg === "linear" || s.pitches.includes(tap.pitch)) return tap;
  const pitch = s.pitches.find((p) => tap.positions <= 2 * (p - 1) + 1);
  if (pitch == null) return null;
  const tapCode = buildTapCode({ pitch, positions: tap.positions, mid: tap.mid, regulation: reg });
  // The guide lists the pitch-10 small ladder (10131W, 10151W, 10171W).
  const guideRow =
    pitch === 10 &&
    tap.mid === 1 &&
    reg === "reversing" &&
    (tap.positions === 13 || tap.positions === 15 || tap.positions === 17 || tap.positions === 19);
  return { ...tap, pitch, tapCode, standard: guideRow };
}

function formatUmToken(
  um: number,
  size: string,
  usesSelectorSize: boolean,
): string {
  const umStr = String(um);
  if (!usesSelectorSize || !size) return umStr;
  return `${umStr}${size}`;
}

function buildModelString(
  series: SeriesDef,
  phases: string,
  current: number,
  connection: Connection,
  umToken: string,
  tapCode: string,
  unitCount: number,
  octcSeries?: OctcSeriesChoice,
): string {
  // Commercial style:
  //   SHZVIII-600Y/126C-10193W
  //   HWVIII-400Y/72.5-10193W
  //   CV2III-350D/40.5-10193G
  //   3xCM2I-800/72.5B-10191W
  const conn =
    series.connections.includes("any") && connection === "any"
      ? ""
      : connection === "any"
        ? "Y"
        : connection;

  let core: string;
  if (isOctcSeries(series)) {
    // tapCode already includes contact + size (6x5B). Roman is the product series, not phase.
    const yd: "Y" | "D" = conn === "D" ? "D" : "Y";
    const roman = octcRoman(
      yd,
      tapCode.replace(/[A-E]$/i, ""),
      octcSeries,
      series.code,
    );
    // WDG and WLG omit Y/D (WDGIV-800/40.5-5x5A).
    // VI (Y-D change-over) and VIII (series-parallel) omit Y/D in the brochure and list.
    const family = series.id === "wsl" && phases === "I" ? "WDL" : series.code;
    // A reversing one on star is the exception: blank is the delta drum (WDGII-800Y/40.5-4x5A).
    const drumYd = roman === "II" && yd === "Y" ? "Y" : "";
    const ydToken = WDG_WLG.has(series.id) ? drumYd : family === "WDL" || roman === "VI" || roman === "VIII" ? "" : yd;
    core = `${family}${roman}-${current}${ydToken}/${umToken}-${tapCode}`;
  } else if (series.code === "HWDK") {
    // Leaflet: HWDK III - 2000 D / 72.5 - 33. Three-phase carries Y or D (#193).
    core = `${series.code}${phases}-${current}${phases === "III" ? conn : ""}/${umToken}`;
    if (tapCode && /^\d+$/.test(tapCode)) core += `-${tapCode}`;
  } else if (!conn) {
    core = `${series.code}${phases}-${current}/${umToken}-${tapCode}`;
  } else {
    core = `${series.code}${phases}-${current}${conn}/${umToken}-${tapCode}`;
  }

  if (unitCount > 1) {
    // 3xCM2I-800/72.5B-… or 3×SHZVI-…
    return `${unitCount}x${core}`;
  }
  return core;
}

function seriesMatchesMounting(s: SeriesDef, input: SelectInput): boolean {
  if (input.mounting === "dry_type") return s.mounting.includes("dry_type");
  if (input.mounting === "reactor") return s.mounting.includes("reactor");
  if (
    input.mounting === "on_tank" ||
    input.mounting === "external_compartment"
  ) {
    return (
      s.mounting.includes("on_tank") ||
      s.mounting.includes("external_compartment")
    );
  }
  return s.mounting.includes("in_tank");
}

function seriesMatchesMedium(s: SeriesDef, input: SelectInput): boolean {
  // OCTC is oil-immersed cage/drum. No vacuum type exists.
  if (input.dutyKind === "octc") return s.medium === "oil" && !s.vacuum;
  if (input.mounting === "dry_type") return s.medium === "dry";
  if (input.preferVacuum) return true; // soft — oil filtered later if vacuum exists
  if (input.medium === "oil_vacuum") return s.vacuum || s.medium === "oil_vacuum";
  // 油灭弧 is a hard lock. oil_vacuum families (SHZV/SHZVG/SDZV/CM2/CV2)
  // sit in transformer oil but switch in vacuum — they must not leak through
  // when no oil type covers a high Iᵤ.
  if (input.medium === "oil") return s.medium === "oil" && !s.vacuum;
  return true;
}

/**
 * Higher score = better primary pick.
 *
 * Commercial min-adequate (catalogue and usual practice):
 *   1. Family: CV2 → CM2 → SHZV → SDZV → SHZVG
 *      (never SHZV-400 over CV2/CM2 on exact I; SDZV only when SHZV Ust/capacity is short).
 *   2. **Only emit a type that exists in the brochure.**
 *      CM2III-…D is not a type → do not emit it. CV2III-…D and HWVIII-…D exist.
 *      3× I is used when that single-phase type exists and III does not cover
 *      (missing III connection, or Iᵤ above III max).
 *      One legal III still beats 3× when both exist (SHZV-1000 vs 3×CM2I-800).
 *   3. Mild tighter catalogue current / Um.
 */
function adequacyScore(
  s: SeriesDef,
  input: SelectInput,
  current: number,
  um: number,
  unitCount: number,
  pitch: number,
): number {
  let score = 10000;

  // Dominant: family minimum path (lower FAMILY_MIN_RANK → higher score)
  const fam = FAMILY_MIN_RANK[s.id] ?? s.rank;
  score -= fam * 100;

  // Vacuum / oil preference
  if (input.preferVacuum && s.vacuum) score += 40;
  if (input.preferVacuum && !s.vacuum) score -= 800;
  if (!input.preferVacuum && input.medium === "oil" && !s.vacuum) score += 40;
  if (!input.preferVacuum && input.medium === "oil" && s.vacuum) score -= 800;

  // Mounting lock
  if (
    (input.mounting === "on_tank" ||
      input.mounting === "external_compartment") &&
    s.id === "hwv"
  ) {
    score += 2500;
  }
  if (input.mounting === "in_tank" && s.id === "hwv") score -= 4000;

  // Exceptions to the family order (2026-11-04 audit). Each moves the primary
  // only; the other family stays listed.
  // FAM-1: oil CV/SV past the 90% Ust line: CM becomes the primary.
  if (
    (s.id === "cv" || s.id === "sv") &&
    input.stepVoltageV > STEP_VOLTAGE_LINE * stepShare(input) * maxStepVoltageForSeries(s, pitch)
  ) {
    score -= 3500;
  }
  // FAM-4: single-phase duty takes combined CM2I, not compound CV2I
  // Oil single-phase CVI stays.
  if (input.phases === "I" && s.id === "cv2") score -= 3500;
  // FAM-2: tapped winding of 400 kV class: SHZV first.
  // FAM-3: 220–275 kV class, one III unit above 430 A: SHZV first; below it
  // CM2 stays. One III unit only, never a 3× set.
  const windUm = input.tapWindingKv ? catalogueUmFromRatedKv(input.tapWindingKv) : 0;
  if (
    s.id === "shzv" &&
    (windUm >= 420 ||
      (unitCount === 1 &&
        input.phases === "III" &&
        windUm >= 252 &&
        input.throughCurrentA > 430))
  ) {
    score += 1700;
  }

  // Verified withstand data always outranks a series whose brochure omits it.
  if (!isOctcSeries(s)) {
    if (((input.insulA1BilKv ?? 0) > 0 || (input.insulA1PfKv ?? 0) > 0) && !a1Withstand(s.id, current)) {
      score -= 2000;
    }
    if (
      hasInternalStress(input, unitCount > 1 ? "I" : input.phases) &&
      !s.usesSelectorSize &&
      !fixedInternalInsulation(s.id, um, input.connection === "D" ? "D" : "Y", pitch)
    ) {
      score -= 2000;
    }
  }

  // Multi-unit is last resort commercially (see post-sort hard rule too).
  // Soft penalty only ranks among multi options when no single exists.
  if (unitCount > 1) {
    score -= 8000;
    score -= current * 0.05; // prefer cheaper multi pole rating when forced
  }

  // Mild fit preference — must stay << one family step (100 pts)
  const overshootI = current - input.throughCurrentA;
  score -= overshootI * 0.25;
  const overshootUm = um - input.umKv;
  score -= overshootUm * 3;

  // Mild step-capacity tightness
  const psin = stepCapacityKva(s, current, pitch, input.throughCurrentA);
  if (psin && input.stepVoltageV > 0) {
    const need = (input.throughCurrentA * input.stepVoltageV) / 1000;
    if (need > 0 && psin >= need) {
      score -= (psin - need) * 0.01;
    }
  }

  return score;
}

type Attempt = {
  series: SeriesDef;
  phases: PhaseCode;
  current: number;
  um: number;
  unitCount: number;
  /** 3× because combined III cannot sit on delta / line-end */
  deltaForced?: boolean;
};


function buildAttempts(s: SeriesDef, input: SelectInput, octcWide = false, octcEveryUm = false): Attempt[] {
  const out: Attempt[] = [];
  const eligible = familyEarthCoveringUms(s, input);
  if (!eligible.length) return out;
  const covering = coveringUms(eligible[0], eligible);
  if (!covering.length) return out;
  const um0 = covering[0];
  const fixedWalk = !isOctcSeries(s) && !s.usesSelectorSize && hasInternalStress(input);
  // 126 twin only on the min-adequate families (CV2/CM2/…). SHZV extra Ums
  // crowd the ranked list and hide asked-for oil CM rows.
  // OCTC never takes the twin: WSL @72.5 used to beat WSG @40.5 by 4 points.
  // 2026-11-04: except a cage lock. The list has 5 WSL rows at 40.5; the 35 kV
  // class cage types are otherwise WSL @72.5. The Um overshoot keeps 40.5 first.
  const ums = fixedWalk || octcEveryUm
    ? eligible
    : !isOctcSeries(s) && (FAMILY_MIN_RANK[s.id] ?? s.rank) < 40
      ? covering
      : s.id === "wsl" && (input.preferStructure === "cage" || octcWide)
        ? covering
        : [um0];

  // 2026-11-04: single-phase drum, one unit per phase. A drum lock takes the
  // next Um too, as the cage lock does: the list has no WDGIV-1250/40.5 row, and 72.5 is
  // usual on 35 kV windings.
  if (s.id === "wdg") {
    const curI = nearestCurrent(input.throughCurrentA, s.currents.I ?? []);
    if (curI != null && ratingCoversDuty(input.throughCurrentA, curI)) {
      for (const um of input.preferStructure === "drum" || octcWide ? covering : [um0]) {
        out.push({
          series: s,
          phases: "I",
          current: curI,
          um,
          unitCount: input.phases === "I" ? 1 : input.phases === "II" ? 2 : 3,
        });
      }
    }
    return out;
  }

  // CZ dry: 3×CZI only (no CZIII).
  // Do not emit a single-unit CZIII — ranking would put it first.
  if (s.id === "cz") {
    const curI = nearestCurrent(input.throughCurrentA, s.currents.I ?? []);
    if (curI != null && ratingCoversDuty(input.throughCurrentA, curI)) {
      for (const um of fixedWalk ? eligible : [um0]) {
        out.push({
          series: s,
          phases: "I",
          current: curI,
          um,
          // 2026-11-07: one CZI per phase; a single-phase job came out as 3×CZI.
          unitCount: input.phases === "I" ? 1 : input.phases === "II" ? 2 : 3,
        });
      }
    }
    return out;
  }

  const list = s.currents[input.phases];
  const maxPhase = list?.length ? Math.max(...list) : null;
  const connIllegal = !phaseConnectionLegal(
    s,
    input.phases,
    input.connection,
  );

  // Primary phase as requested when a brochure type exists for this connection.
  if (
    !connIllegal &&
    maxPhase != null &&
    ratingCoversDuty(input.throughCurrentA, maxPhase)
  ) {
    const cur = nearestCurrent(input.throughCurrentA, list);
    if (cur != null) {
      for (const um of ums) {
        out.push({
          series: s,
          phases: input.phases,
          current: cur,
          um,
          unitCount: 1,
        });
      }
    }
  }

  // OCTC: never 3× singles.
  // 3× I-units: always emit a covering set so a asked-for 3× stays
  // eligible. Ranking still puts any legal single III first.
  // Extra Um is only for single-unit alts (the 126 twin), not 3×.
  if (isOctcSeries(s)) return out;
  if (
    s.currents.I?.length &&
    // Three-phase dry jobs take the one CVTIII; no three CVTI set is known (#167).
    s.id !== "cvt" &&
    // 2026-11-07: one I-unit per phase; a two-phase (II) delta job came out as 3×.
    (input.phases === "III" || (connIllegal && input.phases === "II"))
  ) {
    const curI = nearestCurrent(input.throughCurrentA, s.currents.I);
    if (curI != null) {
      for (const um of fixedWalk ? eligible : [um0]) {
        out.push({
          series: s,
          phases: "I",
          current: curI,
          um,
          unitCount: input.phases === "II" ? 2 : 3,
          deltaForced: connIllegal,
        });
      }
    }
  }

  return out;
}

/**
 * Other-options order: same family next I → next list Um (126 after 72.5) →
 * next family at the duty Um → then SHZV / 3×. Stops SHZV filling the first
 * three alts when a 126 twin is on the type list.
 */
function diversifyResults(ranked: ModelResult[]): ModelResult[] {
  if (ranked.length <= 1) return ranked;
  const primary = ranked[0];
  const used = new Set<string>([primary.model]);
  const rest: ModelResult[] = [];

  const take = (pred: (r: ModelResult) => boolean) => {
    const hit = ranked.find((r) => !used.has(r.model) && pred(r));
    if (hit) {
      rest.push(hit);
      used.add(hit.model);
    }
  };

  take(
    (r) =>
      r.seriesId === primary.seriesId &&
      r.unitCount === primary.unitCount &&
      Math.abs(r.umKv - primary.umKv) < 0.1 &&
      r.currentA !== primary.currentA,
  );
  take(
    (r) =>
      r.seriesId === primary.seriesId &&
      r.unitCount === primary.unitCount &&
      r.umKv > primary.umKv + 0.1,
  );
  take(
    (r) =>
      r.seriesId !== primary.seriesId &&
      r.unitCount === 1 &&
      r.umKv <= primary.umKv + 0.1,
  );

  for (const r of ranked) {
    if (used.has(r.model)) continue;
    rest.push(r);
    used.add(r.model);
  }
  return [primary, ...rest];
}

type TapFields = ReturnType<typeof resolveTapFields>;
const stepsOf = (tap: TapFields, linear: boolean) => windingSteps(tap.positions, tap.mid, linear);
type LimitAxis = "um" | "current" | "positions" | "ust" | "kva";
/** One catalogue limit a family misses: what the duty needs, what it has. */
type LimitBlock = {
  axis: LimitAxis; need: number; limit: number; label: string;
  /** Set when the family makes more, but not at this Um (or this many linear positions). */
  at?: { um: number; positions?: number };
};
type FamilyMiss = { s: SeriesDef; blocks: LimitBlock[]; worst: number };

const LIMIT_AXES: LimitAxis[] = ["um", "current", "positions", "ust", "kva"];

/** Mounting + arc medium words for a no-result line (noteI18n translates them). */
function limitScope(input: SelectInput): { en: string; zh: string } {
  if (input.dutyKind === "octc") {
    if (input.preferStructure === "drum") return { en: "listed drum OCTC", zh: "已收录的无载鼓式" };
    if (input.preferStructure === "cage") return { en: "cage OCTC", zh: "无载笼式" };
    return { en: "OCTC", zh: "无载" };
  }
  if (input.mounting === "dry_type") return { en: "dry-type", zh: "干式" };
  if (input.mounting === "reactor") return { en: "reactor", zh: "电抗式" };
  const on =
    input.mounting === "on_tank" || input.mounting === "external_compartment";
  const vac = input.preferVacuum || input.medium === "oil_vacuum";
  const oil = !vac && input.medium === "oil";
  // A construction somebody picked: the limit holds for that one only.
  const built = input.preferStructure === "compound" ? [" compound", "复合式"] : input.preferStructure === "combined" ? [" combined", "组合式"] : ["", ""];
  return {
    en: `${on ? "on-tank" : "in-tank"}${vac ? " vacuum" : oil ? " oil" : ""}${built[0]}`,
    zh: `${on ? "箱外" : "箱内"}${vac ? "真空" : oil ? "油浸" : ""}${built[1]}`,
  };
}

/**
 * No family at all for this mounting and construction: say which of the two is
 * not made. It read "no family matches this mounting / medium" (2026-12-31).
 */
function notMade(input: SelectInput): { en: string; zh: string } | null {
  const { mounting, preferStructure } = input;
  if (mounting === "in_tank") return null;
  if (input.dutyKind === "octc") return {
    en: "Off-circuit switches are made for mounting in the tank only.",
    zh: "无载开关只有箱内安装的型号。",
  };
  if (mounting === "dry_type" && preferStructure === "combined") return {
    en: "Dry-type switches are of compound construction only. Set the construction to Auto.",
    zh: "干式开关只有复合式，没有组合式。请把开关结构改回自动。",
  };
  if (mounting !== "dry_type" && preferStructure === "compound" && input.medium !== "oil") {
    const reactor = mounting === "reactor";
    return {
      en: `${reactor ? "Reactor" : "On-tank"} switches are of combined construction only. Set the construction to Auto.`,
      zh: `${reactor ? "电抗式" : "箱外"}开关只有组合式，没有复合式。请把开关结构改回自动。`,
    };
  }
  return null;
}

/** Every limit this family misses for the duty. Null when no type of it exists for the phase / connection. */
function familyMiss(s: SeriesDef, input: SelectInput, tap: TapFields): FamilyMiss | null {
  const octc = isOctcSeries(s);
  let ratings: { current: number; label: string }[] = [];
  // CZ is 3 × phase I only.
  if (s.id === "cz") {
    const n = input.phases === "I" ? 1 : input.phases === "II" ? 2 : 3;
    for (const c of s.currents.I ?? []) ratings.push({ current: c, label: `${n > 1 ? `${n}×` : ""}${s.code}I-${c}` });
  } else if (s.id === "wdg" || s.id === "wlg") {
    // 2026-11-04 r2 ENGINE-4: name a listed drum row (WDGIV-1250/72.5; no WDGI
    // string exists) and the unit count buildAttempts uses for the phases.
    if (s.id === "wlg" && input.phases !== "II") return null;
    const n = s.id === "wlg" ? 1 : input.phases.length;
    for (const c of s.currents[s.id === "wlg" ? "II" : "I"] ?? []) {
      const row = DRUM_LIST_ROWS.filter((r) => r.startsWith(s.code) && r.includes(`-${c}/`)).pop();
      const name = row ? row.replace(/-[^-]+$/, "") : `${s.code}-${c}`;
      ratings.push({ current: c, label: `${n > 1 ? `${n}×` : ""}${name}` });
    }
  } else {
    const legal = phaseConnectionLegal(s, input.phases, input.connection);
    if (legal) {
      for (const c of s.currents[input.phases] ?? []) {
        // Off circuit the roman is the wiring, never the phases: WSLIII-3000 is no type.
        ratings.push({ current: c, label: octc ? (s.id === "wsl" && input.phases === "I" ? "WDL" : s.code) : `${s.code}${input.phases}-${c}` });
      }
    }
    if (!octc && s.id !== "cvt" && (input.phases === "III" || !legal)) {
      const mult = input.phases === "II" ? 2 : 3;
      for (const c of s.currents.I ?? []) ratings.push({ current: c, label: `${mult}×${s.code}I-${c}` });
    }
  }
  if (!ratings.length) return null;

  // The rating limits selection uses at this Um, not the family's own top:
  // SHZVG makes 3600 A but 3000 A at 363 kV (#170), CZ 600 A only at 40.5 kV.
  const um = Math.min(...s.umKv.filter((u) => u >= input.umKv - 0.1));
  const all = Math.max(...ratings.map((r) => r.current));
  const linear = input.regulation === "linear";
  if (Number.isFinite(um)) {
    const made = ratings.filter((r) =>
      madeAt(s, r.current, um, linear ? tap.positions : 0) &&
      (!s.highUm || um <= s.highUm.aboveKv || s.highUm.currents.includes(r.current)));
    if (made.length) ratings = made;
  }
  const narrowed = Math.max(...ratings.map((r) => r.current)) < all;

  const blocks: LimitBlock[] = [];
  if (!s.umKv.some((u) => u >= input.umKv)) {
    blocks.push({ axis: "um", need: input.umKv, limit: Math.max(...s.umKv), label: s.code });
  }
  const top = ratings.reduce((a, b) => (b.current > a.current ? b : a));
  const covering = ratings.filter((r) => ratingCoversDuty(input.throughCurrentA, r.current));
  if (!covering.length) {
    blocks.push({
      axis: "current", need: input.throughCurrentA, limit: top.current, label: top.label,
      ...(narrowed ? { at: { um: input.umKv, ...(linear && !octc ? { positions: tap.positions } : {}) } } : {}),
    });
  }
  const pool = covering.length ? covering : [top];

  if (octc) {
    let pos = input.positions;
    if (input.plusMinusSteps != null && input.plusMinusSteps > 0) pos = 2 * input.plusMinusSteps + 1;
    const wsg = s.id === "wsg" ? wsgMaxPositions(input) : null;
    const most = wsg?.positions ?? s.maxPositionsLinear;
    if (pos != null && pos > most) {
      blocks.push({ axis: "positions", need: pos, limit: most, label: wsg ? `${s.code}${wsg.roman}` : s.code });
    }
  } else {
    const maxPos =
      input.regulation === "linear" ? s.maxPositionsLinear : s.maxPositionsWithChangeOver;
    if (tap.positions > maxPos) {
      // No diagram has one middle position at ±14 or ±18, so the code is built on
      // three; the user is told the positions asked for, as the lookup does (#196).
      const oneMid = input.midPositions === 1 && !linear && input.plusMinusSteps ? 2 * input.plusMinusSteps + 1 : 0;
      blocks.push({ axis: "positions", need: oneMid > maxPos ? oneMid : tap.positions, limit: maxPos, label: s.code });
    }
    if (input.stepVoltageV > 0) {
      const share = stepShare(input);
      const ust = share * Math.max(
        ...pool.map((r) => maxStepVoltageForSeries(s, tap.pitch, r.current, stepsOf(tap, linear))),
      );
      if (!ratingCoversDuty(input.stepVoltageV, ust)) {
        blocks.push({ axis: "ust", need: input.stepVoltageV, limit: ust, label: s.code });
      }
      const caps = pool.map((r) => {
        const rated = stepCapacityKva(s, r.current, tap.pitch, input.throughCurrentA);
        return { r, kva: rated == null ? null : rated * share };
      });
      const needKva = (input.throughCurrentA * input.stepVoltageV) / 1000;
      if (caps.every((c) => c.kva != null)) {
        const best = caps.reduce((a, b) => ((b.kva ?? 0) > (a.kva ?? 0) ? b : a));
        if (!ratingCoversDuty(needKva, best.kva ?? 0)) {
          blocks.push({ axis: "kva", need: needKva, limit: best.kva ?? 0, label: best.r.label });
        }
      }
    }
  }
  const worst = Math.max(0, ...blocks.map((b) => (b.limit > 0 ? b.need / b.limit : Infinity)));
  return { s, blocks, worst };
}

function fmtNeed(axis: LimitAxis, v: number): string {
  if (axis === "um") return String(v);
  if (axis === "current" && v < 100) return String(Math.round(v * 10) / 10);
  return String(Math.round(v));
}

/** A current just over a limit keeps its decimals: 2400.01 A needed, not 2401 (#190). */
function ampsOver(v: number, limit: number): string {
  return Math.round(v) > limit ? fmtNeed("current", v) : String(Number(v.toPrecision(12)));
}

function formatBlockedDuty(b: LimitBlock, max: string): string {
  const rounded = fmtNeed(b.axis, b.need);
  return rounded === max && b.need > b.limit ? String(Number(b.need.toPrecision(12))) : rounded;
}

/** Cage leaflet 2026: the largest current of each series, above what the type list holds (#195). */
const CAGE_SERIES_A: Record<string, number> = { WSL: 4000, WDL: 6000 };

/** A limit that blocks every family: the duty against the catalogue ceiling. */
function everyFamilyLine(
  b: LimitBlock,
  scope: { en: string; zh: string },
  pitch: number,
): { en: string; zh: string } {
  const max = fmtNeed(b.axis, b.limit);
  const n = formatBlockedDuty(b, max);
  switch (b.axis) {
    case "um":
      return {
        en: `Um ${n} kV is above the highest ${scope.en} class (${max} kV, ${b.label}).`,
        zh: `Um ${n} kV 超出${scope.zh}最高等级（${max} kV，${b.label}）。`,
      };
    case "current":
      if (CAGE_SERIES_A[b.label]) {
        const top = CAGE_SERIES_A[b.label];
        if (b.need > top) return {
          en: `Through-current ${n} A is above the ${b.label} series maximum (${top} A).`,
          zh: `通过电流 ${n} A 超出 ${b.label} 系列最大电流 ${top} A。`,
        };
        return {
          en: `Through-current ${n} A is above the listed ${b.label} types (max ${max} A${b.at ? ` at Um ${formatUmKv(b.at.um)} kV` : ""}). The series goes up to ${top} A; confirm a larger rating with the factory.`,
          zh: `通过电流 ${n} A 超出已收录的 ${b.label} 规格（${b.at ? `${formatUmKv(b.at.um)} kV ` : ""}最大 ${max} A）。该系列最大 ${top} A，更大的规格须厂家确认。`,
        };
      }
      if (b.at) {
        const { um, positions } = b.at;
        return {
          en: `At Um ${formatUmKv(um)} kV${positions ? ` with ${positions} positions` : ""}, through-current ${n} A is above the largest ${scope.en} rating (${max} A, ${b.label}).`,
          zh: `开关设备电压 ${formatUmKv(um)} kV${positions ? `、${positions} 档` : " "}时，通过电流 ${n} A 超出${scope.zh}最大额定（${max} A，${b.label}）。`,
        };
      }
      return {
        en: `Through-current ${n} A is above the largest ${scope.en} rating (${max} A, ${b.label}).`,
        zh: `通过电流 ${n} A 超出${scope.zh}最大额定（${max} A，${b.label}）。`,
      };
    case "positions":
      return {
        en: `${n} positions are above every ${scope.en} family (max ${max}, ${b.label}).`,
        zh: `${n} 个工作位置超出${scope.zh}所有系列（最多 ${max}，${b.label}）。`,
      };
    case "ust":
      return {
        en: `Step voltage ${n} V is above every ${scope.en} family at pitch ${pitch} (max ${max} V, ${b.label}).`,
        zh: `级电压 ${n} V 超出节距 ${pitch} 下${scope.zh}所有系列（最高 ${max} V，${b.label}）。`,
      };
    case "kva":
      return {
        en: `Step capacity ${n} kVA is above every ${scope.en} family at pitch ${pitch} (max ${max} kVA, ${b.label}).`,
        zh: `级容量 ${n} kVA 超出节距 ${pitch} 下${scope.zh}所有系列（最大 ${max} kVA，${b.label}）。`,
      };
  }
}

/** One family's own limit, when no single limit blocks every family. */
function familyLine(code: string, b: LimitBlock, pitch: number): { en: string; zh: string } {
  const max = fmtNeed(b.axis, b.limit);
  const n = formatBlockedDuty(b, max);
  switch (b.axis) {
    case "um":
      return {
        en: `${code}: Um ${n} kV is above its ${max} kV.`,
        zh: `${code}：Um ${n} kV 超出其 ${max} kV。`,
      };
    case "current":
      return {
        en: `${code}: through-current ${n} A is above its ${max} A.`,
        zh: `${code}：通过电流 ${n} A 超出其 ${max} A。`,
      };
    case "positions":
      return {
        en: `${code}: ${n} positions are above its ${max}.`,
        zh: `${code}：${n} 个工作位置超出其 ${max}。`,
      };
    case "ust":
      return {
        en: `${code}: step voltage ${n} V is above its ${max} V at pitch ${pitch}.`,
        zh: `${code}：级电压 ${n} V 超出其节距 ${pitch} 下的 ${max} V。`,
      };
    case "kva":
      return {
        en: `${code}: step capacity ${n} kVA is above its ${max} kVA at pitch ${pitch}.`,
        zh: `${code}：级容量 ${n} kVA 超出其节距 ${pitch} 下的 ${max} kVA。`,
      };
  }
}

/**
 * Why nothing fits, in one or two lines. A limit that blocks every family is
 * reported against the catalogue ceiling. Otherwise the family closest to
 * fitting (fewest misses, smallest overshoot) and the nearest family that
 * clears its limit each name what stops them. Null when some family clears
 * every limit here (type existence, selector grade): the caller keeps its
 * own message.
 */
function noFitReasons(
  families: SeriesDef[],
  input: SelectInput,
  tap: TapFields,
): { en: string[]; zh: string[]; limits?: SelectOutput["limits"] } | null {
  const misses = families
    .map((s) => familyMiss(s, input, tap))
    .filter((m): m is FamilyMiss => m != null);
  if (!misses.length || misses.some((m) => !m.blocks.length)) return null;
  const pitch = tap.pitch;
  const en: string[] = [];
  const zh: string[] = [];

  const everywhere = LIMIT_AXES.filter((ax) =>
    misses.every((m) => m.blocks.some((b) => b.axis === ax)),
  ).filter((ax, _, all) => !(ax === "kva" && all.includes("current"))); // kVA follows from I
  if (everywhere.length) {
    const scope = limitScope(input);
    const limits: NonNullable<SelectOutput["limits"]> = {};
    for (const ax of everywhere.slice(0, 2)) {
      const blocks = misses
        .map((m) => ({ m, b: m.blocks.find((b) => b.axis === ax)! }))
        .sort((x, y) => y.b.limit - x.b.limit || x.m.s.rank - y.m.s.rank);
      const ceiling = blocks[0].b;
      // The bar shows the limit the sentence names: the series maximum once the duty is above it.
      const top = ax === "current" ? CAGE_SERIES_A[ceiling.label] : undefined;
      if (ax === "current" || ax === "ust" || ax === "kva") limits[ax] = top && ceiling.need > top ? top : ceiling.limit;
      // Families that share a code-level ceiling (35 positions) are listed together.
      const label =
        ax === "current" || ax === "kva"
          ? ceiling.label
          : [...new Set(blocks.filter((x) => x.b.limit === ceiling.limit).map((x) => ax === "positions" ? x.b.label : x.m.s.code))]
              .slice(0, 3)
              .join("/");
      const line = everyFamilyLine({ ...ceiling, label }, scope, pitch);
      en.push(line.en);
      zh.push(line.zh);
    }
    return { en, zh, limits };
  }

  const ranked = [...misses].sort(
    (a, b) => a.blocks.length - b.blocks.length || a.worst - b.worst || a.s.rank - b.s.rank,
  );
  const ratio = (b: LimitBlock) => (b.limit > 0 ? b.need / b.limit : Infinity);
  const worstBlock = (m: FamilyMiss) =>
    m.blocks.reduce((a, b) => (ratio(b) > ratio(a) ? b : a));
  const closest = ranked[0];
  const bind = worstBlock(closest);
  const first = familyLine(closest.s.code, bind, pitch);
  en.push(first.en);
  zh.push(first.zh);
  const clears = ranked.find(
    (m) => m !== closest && !m.blocks.some((b) => b.axis === bind.axis),
  );
  if (clears) {
    const second = familyLine(clears.s.code, worstBlock(clears), pitch);
    en.push(second.en);
    zh.push(second.zh);
  }
  return { en, zh };
}

/**
 * Off circuit every limit can pass on its own and still no type exist: which
 * one to give way (2026-12-29: 220 kV at the line end only said "out of range").
 */
// Probe only real catalogue breakpoints. A separate list omitted 2400 A (#190).
const octcFamilies = SERIES.filter(isOctcSeries);
const octcRatings = [...new Set(octcFamilies.flatMap(s => Object.values(s.currents).flat()))]
  .sort((a, b) => b - a);
const octcVoltages = [...new Set(octcFamilies.flatMap(s => s.umKv))].sort((a, b) => b - a);

function octcGap(input: SelectInput): { en: string; zh: string; limits?: SelectOutput["limits"] } | null {
  // The range is its own reason, given first: here it would hide the class or the positions.
  const fits = (x: Partial<SelectInput>) => selectOltc({ ...input, stepVoltageV: 0, ...x }).ok;
  const um = formatUmKv(input.umKv);
  // Y-D and series-parallel switches have two positions (#178), the others start at five.
  const least = isTwoPosition(input.octcSeries) ? 2 : 5;
  const asked = octcPositionsAsked(input) ?? least;
  const few = { positions: least, plusMinusSteps: undefined };
  if (fits({ ...few, throughCurrentA: 1 })) {
    for (let n = Math.min(asked - 1, Math.max(...octcFamilies.map(s => s.maxPositionsLinear))); n >= least; n--) {
      if (fits({ ...few, positions: n })) {
        return {
          en: `Off-circuit types for this current at Um ${um} kV go up to ${n} positions; ${asked} requested.`,
          zh: `开关设备电压 ${um} kV、此电流下，无载开关最多 ${n} 档，要求 ${asked} 档。`,
        };
      }
    }
    const most = octcRatings.find((a) => a < input.throughCurrentA && fits({ throughCurrentA: a }));
    if (most) {
      return {
        en: `Off-circuit types with ${asked} positions at Um ${um} kV go up to ${most} A; ${ampsOver(input.throughCurrentA, most)} A needed.`,
        zh: `开关设备电压 ${um} kV、${asked} 档时，无载开关最大 ${most} A，需要 ${ampsOver(input.throughCurrentA, most)} A。`,
        limits: { current: most },
      };
    }
  }
  // The stated earth withstand alone is what no type here holds.
  if (input.bilKv || input.pfKv) {
    const open = selectOltc({ ...input, bilKv: undefined, pfKv: undefined }).results.map((r) => r.seriesId);
    const over = open.length ? earthExcess(octcFamilies.filter((s) => open.includes(s.id)), input)[0] : undefined;
    if (over) return over;
  }
  // The stated earth withstands belong to the class asked for, not to a lower one.
  const lower = octcVoltages.find((u) => u < input.umKv && fits({ umKv: u, bilKv: undefined, pfKv: undefined }));
  return lower
    ? {
        en: `No off-circuit type at Um ${um} kV fits this duty; the highest is ${formatUmKv(lower)} kV.`,
        zh: `开关设备电压 ${um} kV 没有适用于此工况的无载开关，最高到 ${formatUmKv(lower)} kV。`,
      }
    : null;
}

/**
 * a above grade DE on a duty SHZVG otherwise takes (#177). SHZVG brochure Table
 * 4-3 lists a grade E, 670 / 180 kV, while its 4.8 calls DE the highest: which
 * frames take E is not given, so none is offered, only named.
 */
function aboveDe(input: SelectInput): { en: string; zh: string } | null {
  const li = input.acrossTapBilKv ?? 0;
  const pf = input.acrossTapPfKv ?? 0;
  const de = internalInsulation("shzvg", "DE");
  if (!de || (li <= de.a_li && pf <= de.a_pf)) return null;
  const without = selectOltc({ ...input, acrossTapBilKv: undefined, acrossTapPfKv: undefined });
  if (!without.results.some((r) => r.seriesId === "shzvg")) return null;
  const need = `${li || "–"} / ${pf || "–"} kV`;
  return li <= 670 && pf <= 180
    ? {
        en: `Stated a (LI / AC ${need}) is above grade DE (${de.a_li} / ${de.a_pf} kV), the highest offered here. The SHZVG brochure also lists grade E (670 / 180 kV); confirm with the factory whether it is made for this duty.`,
        zh: `a 要求 ${need}，超过这里能选的最高 DE 级（${de.a_li} / ${de.a_pf} kV）。SHZVG 样本另列 E 级（670 / 180 kV），此工况能否供货须向厂家核实。`,
      }
    : {
        en: `Stated a (LI / AC ${need}) is above every grade in the brochures, SHZVG grade E (670 / 180 kV) included. Contact engineering.`,
        zh: `a 要求 ${need}，超过样本所列的全部等级，包括 SHZVG 的 E 级（670 / 180 kV）。请联系工程。`,
      };
}

/** On-load types the ester statement and the liquid guideline name; both stop at the 220 kV class. */
const ESTER_SERIES = ["cv2", "cm2", "shzv", "shzvg", "hwv"];

/** Why arcing in oil is not for an ester-filled transformer: one wording for picking and for checking a type. */
export const ESTER_NEEDS_VACUUM = {
  en: "An ester-filled transformer takes a vacuum type. Types with arcing in oil are only for a switch that keeps its own mineral oil, as agreed with the factory. Choose vacuum.",
  zh: "酯类油变压器要用真空开关。油灭弧的型号只在开关油室仍用矿物油时可用，且须厂家同意。请改选真空。",
};

/** The liquid guideline rules this type out: arcing in oil, on load, in an ester-filled transformer. */
export const esterRulesOut = (input: SelectInput, s: SeriesDef): boolean =>
  !!input.ester && input.dutyKind !== "octc" && input.mounting !== "dry_type" && !s.vacuum;

const FURNACE_LIMITS = {
  en: "Furnace duty: step voltage and step capacity are checked at 80 % of the rating.",
  zh: "电炉变：级电压和级容量按额定值的 80% 核对；",
};
/** What is still open on a furnace (the first two on a rectifier too). Until the factory has settled the rules, its type is never final. */
const FURNACE_OPEN: Record<NonNullable<SelectInput["overload"]>, { en: string; zh: string }> = {
  missing: {
    en: "The overload factor is not given, so the type is provisional: send it.",
    zh: "未提供过载倍数，型号仅为初选，请补充。",
  },
  typed: {
    en: "The current entered must be the real maximum overload current; confirm the type with the factory.",
    zh: "填写的电流须是实际最大过载电流，型号须厂家确认。",
  },
  stated: {
    en: "Send the wiring diagram and the nameplate to the factory to confirm the type.",
    zh: "请把接线图和铭牌发给厂家确认型号。",
  },
};

/**
 * What a rectifier transformer asks: one source for the page, the plugins and the panel read-back. The selecting
 * manual asks for the current waveform, and for an oil filter beside a type with arcing in oil (`filterNotes`); it gives no reduced
 * step voltage and no multiple of the current, so neither is made up here.
 */
function rectifierNotes(input: SelectInput): { en: string; zh: string }[] {
  if (!input.rectifier) return [];
  const octc = input.dutyKind === "octc", open = input.overload ?? "missing";
  return [
    // On a furnace its own line says it.
    ...(input.furnace || open === "stated" ? [] : [{ en: `Rectifier duty. ${FURNACE_OPEN[open].en}`, zh: `整流变：${FURNACE_OPEN[open].zh}` }]),
    octc
      ? { en: "The current holds harmonics. Send the current waveform and the overload to the factory.", zh: "电流含谐波，请把电流波形和过载情况发给厂家核对。" }
      : { en: "Non-sinusoidal current is harder to interrupt. Send the current waveform, the overload and the number of operations a year to the factory.",
          zh: "含谐波的电流更难开断，请把电流波形、过载情况和每年操作次数发给厂家核对。" },
  ];
}

/** An oil filter beside a type that arcs in oil, by the type itself and not by what was asked for. Said once: a duty that is both reads as the furnace, as its name does. */
function filterNotes(input: SelectInput, s: SeriesDef): { en: string; zh: string }[] {
  if (!(input.furnace || input.rectifier) || input.dutyKind === "octc" || s.medium !== "oil") return [];
  return [input.furnace
    ? { en: "On a furnace transformer, a type with arcing in oil should have an oil filter.", zh: "电炉变用油灭弧开关时，建议配滤油机。" }
    : { en: "On a rectifier transformer, a type with arcing in oil should have an oil filter.", zh: "整流变用油灭弧开关时，建议配滤油机。" }];
}

/** What a furnace, a rectifier or an ester filling asks of a type beside its ratings: for a type picked, an existing one checked and the panel read back. */
const IMPEDANCE_OPEN = "Impedance not stated: the short-circuit current was not checked.";
const ACROSS_OPEN = "Withstand across the tap winding not stated";

/** `grade`: the selector grade the program picked itself. */
export function dutyNotes(input: SelectInput, s: SeriesDef, um: number, current: number, grade?: string): { en: string; zh: string }[] {
  const out: { en: string; zh: string }[] = [];
  const octc = input.dutyKind === "octc";
  if (input.furnace) {
    const open = FURNACE_OPEN[input.overload ?? "missing"];
    out.push(octc
      ? { en: `Furnace duty. ${open.en}`, zh: `电炉变：${open.zh}` }
      : { en: `${FURNACE_LIMITS.en} ${open.en}`, zh: FURNACE_LIMITS.zh + open.zh });
    if (!octc) out.push(operationsNote(s.id, s.code));
  }
  out.push(...rectifierNotes(input), ...filterNotes(input, s));
  // Two windings only: on an autotransformer the impedance alone does not give the current.
  // A power transformer needs neither, so nothing is said there.
  if ((input.furnace || input.rectifier) && input.transformerKind !== "auto" && !input.shortKa && !input.shortPeakKa && !input.shortStated) {
    out.push({ en: IMPEDANCE_OPEN, zh: "未填短路阻抗，短路电流没有核对。" });
  }
  // The impulse across an autotransformer's tap winding runs high, and only its maker can work it out.
  if (!octc && input.transformerKind === "auto" && !input.acrossTapBilKv && !input.acrossTapPfKv) {
    out.push({
      en: `${ACROSS_OPEN}${grade ? `; selector grade ${grade} selected automatically` : " and not checked"}. Ask the transformer maker for its LI and AC.`,
      zh: `未填调压绕组首末端耐压，${grade ? `已自动按 ${grade} 级选` : "没有核对"}；请向变压器厂要雷电和工频两个数。`,
    });
  }
  if (!input.ester || input.mounting === "dry_type") return out;
  if (octc) return [...out, {
    en: "Ester-filled transformer: state the liquid in the order.",
    zh: "变压器用酯类油，订货时请注明油品。",
  }];
  if (esterRulesOut(input, s)) return [...out, ESTER_NEEDS_VACUUM];
  if (!ESTER_SERIES.includes(s.id) || um > 252 + 0.1) out.push({
    en: `Ester liquids are confirmed for CV2, CM2, SHZV, SHZVG and HWV up to the 220 kV class only; confirm this type with the factory.`,
    zh: "酯类油只明确适用于 CV2、CM2、SHZV、SHZVG、HWV，最高 220 kV 级，此型号须厂家确认。",
  });
  else out.push({
    en: "Ester-filled transformer: with natural ester the tank must be sealed, and tap changing blocked below the lowest oil temperature allowed. State the liquid in the order.",
    zh: "酯类油变压器：天然酯须全密封，油温低于下限时须闭锁调压，订货时注明油品。",
  });
  if (Math.abs(um - 252) < 0.1) out.push({
    en: "With ester at the 220 kV class, ask the factory whether to go up one step in insulation to earth or in selector grade.",
    zh: "220 kV 级用酯类油，对地绝缘或分接选择器等级是否放大一级，请与厂家确认。",
  });
  if (input.throughCurrentA > CURRENT_LINE * current) out.push({
    en: "The current is close to the rating; with ester, consider the next larger current.",
    zh: "电流已接近额定上限，用酯类油时宜选大一级电流。",
  });
  return out;
}

/** One stated distance alone rules every type out: name it, and the most a type for this duty holds there. */
function distanceShort(input: SelectInput, pitch: number): { en: string; zh: string } | null {
  const short = distances.filter((d) => d.id !== "earth" && d.id !== "a1" && (input[d.li] || input[d.pf])).flatMap((d) => {
    const open = selectOltc({ ...input, [d.li]: undefined, [d.pf]: undefined }).results;
    return open.length ? [{ d, open }] : [];
  });
  if (short.length !== 1) return null;
  const { d, open } = short[0]!;
  const id = d.id as "a" | "b" | "c1" | "c2";
  const best = open
    .flatMap((r) => {
      const sizes = selectorSizesForUm(r.umKv, r.seriesId);
      const fixed = fixedInternalInsulation(r.seriesId, r.umKv, input.connection === "D" ? "D" : "Y", pitch);
      return fixed ? [fixed] : r.selectorSize ? sizes.map((s) => internalInsulation(r.seriesId, s)) : [];
    })
    .map((w) => ({ li: w[`${id}_li`], pf: w[`${id}_pf`] }))
    .sort((x, y) => y.li - x.li || y.pf - x.pf)[0];
  // Only a figure that really gives a type.
  if (!best || !selectOltc({ ...input, [d.li]: input[d.li] ? best.li : undefined, [d.pf]: input[d.pf] ? best.pf : undefined }).ok) return null;
  const said = (li: string, ac: string) => [input[d.li] ? `${li} ${input[d.li]}` : "", input[d.pf] ? `${ac} ${input[d.pf]}` : ""].filter(Boolean).join(" / ");
  return {
    en: `Stated ${id} (${said("LI", "AC")} kV) is above the highest available for this duty (LI ${best.li} / AC ${best.pf} kV). Contact engineering.`,
    zh: `${id} 要求${said("雷电", "工频")} kV，超过此工况可选的最高值（雷电 ${best.li} / 工频 ${best.pf} kV）。请联系工程。`,
  };
}

/** The distances inside the switch beside a, left open. */
const withoutDistances: Partial<SelectInput> = {
  insulBBilKv: undefined, insulBPfKv: undefined,
  insulC1BilKv: undefined, insulC1PfKv: undefined, insulC2BilKv: undefined, insulC2PfKv: undefined,
};

const withoutShort = (input: SelectInput) =>
  selectOltc({ ...input, shortKa: undefined, shortS: undefined, shortPeakKa: undefined });

/** `explain`: for whoever shows the refusal; it tries more duties to find what is in the way, so a yes or no goes without. */
export function selectOltc(input: SelectInput, explain = false): SelectOutput {
  const out = selectFrom(input, explain, false);
  if (out.ok) return out;
  if (input.dutyKind !== "octc") {
    // The limits a refusal names are the reduced ones: say so, or they are cut a second time.
    if (!input.furnace || !out.errorsEn.some((e) => /step (?:voltage|capacity)/i.test(e))) return out;
    return { ...out,
      errorsEn: [...out.errorsEn, "Furnace duty: step voltage and step capacity are checked at 80 % of the rating."],
      errorsZh: [...out.errorsZh, "电炉变的级电压和级容量已按额定值的 80% 核对。"] };
  }
  if (!drumContact(input)) {
    // Auto never takes a drum off the brochure alone: it says that there is one.
    if (!explain || (input.preferStructure ?? "auto") !== "auto" || input.octcContact ||
        !selectOltc({ ...input, preferStructure: "drum" }).ok) return out;
    const vague = (e: string) => !/^Parameters out of catalogue range|^No two-phase off-circuit type|^参数超出目录范围|^两相无载开关没有/.test(e);
    return { ...out,
      errorsEn: [...out.errorsEn.filter(vague), "A drum type covers this duty; set the construction to drum."],
      errorsZh: [...out.errorsZh.filter(vague), "鼓式有适合此工况的型号，请把开关结构改为鼓式。"] };
  }
  // A drum that is asked for and is not among the usual ones: the brochure's own rows (#171).
  const drawn = selectFrom(input, explain, true);
  if (drawn.ok) return drawn;
  const why = drumRefusal(input);
  if (why === "drawn") return drawn;
  if (!why) return out;
  const cage = explain && !input.octcContact && selectFrom({ ...input, preferStructure: "cage" }, false, false).ok;
  return { ok: false, results: [],
    errorsEn: [why.en, ...(cage ? ["A cage type covers this duty."] : [])],
    errorsZh: [why.zh, ...(cage ? ["笼式有适合此工况的型号。"] : [])] };
}

/** `drumRows`: the drums the brochure draws, in place of the usual families. */
function selectFrom(input: SelectInput, explain: boolean, drumRows: boolean): SelectOutput {
  const errorsEn: string[] = [];
  const errorsZh: string[] = [];

  if (!(Number.isFinite(input.throughCurrentA) && input.throughCurrentA > 0)) {
    errorsEn.push("Enter rated through-current (A).");
    errorsZh.push("请填写额定通过电流（A）。");
  }
  if (!(Number.isFinite(input.umKv) && input.umKv > 0)) {
    errorsEn.push("Enter highest voltage for equipment Um (kV).");
    errorsZh.push("请填写设备最高电压 Um（kV）。");
  }
  // NaN / undefined used to pass and skip the Ust and step-capacity checks.
  // 0 is allowed: it means not given, and every card says so.
  if (!Number.isFinite(input.stepVoltageV) || input.stepVoltageV < 0) {
    errorsEn.push("Step voltage must be a number ≥ 0 (use 0 if unspecified).");
    errorsZh.push("级电压须为 ≥ 0 的数字（0 表示未给）。");
  }
  // 2026-11-04 r2 ORDERS-9: 1 position gave CV2III-350D/40.5-10010 (no regulation).
  if (
    input.positions != null &&
    !(Number.isInteger(input.positions) && input.positions >= 2)
  ) {
    errorsEn.push("Positions must be a whole number of at least 2.");
    errorsZh.push("档位数须为不小于 2 的整数。");
  }

  // 2026-11-13: a NaN stress read as "above every selector grade".
  for (const [name, v] of [
    ["Across-tap LI", input.acrossTapBilKv],
    ["Across-tap AC", input.acrossTapPfKv],
    ["b LI", input.insulBBilKv],
    ["b AC", input.insulBPfKv],
    ["a1 LI", input.insulA1BilKv],
    ["a1 AC", input.insulA1PfKv],
    ["c1 LI", input.insulC1BilKv],
    ["c1 AC", input.insulC1PfKv],
    ["c2 LI", input.insulC2BilKv],
    ["c2 AC", input.insulC2PfKv],
    ["Earth LI", input.bilKv],
    ["Earth AC", input.pfKv],
  ] as const) {
    if (v != null && !(Number.isFinite(v) && v >= 0)) {
      errorsEn.push(`${name} must be a number ≥ 0 (kV).`);
      errorsZh.push(`${name} 须为 ≥ 0 的数字（kV）。`);
    }
  }
  // 2026-11-13: ±2.5 gave 10061W and ±0 / NaN / −3 fell back to ±8 unseen.
  if (
    input.plusMinusSteps != null &&
    !(Number.isInteger(input.plusMinusSteps) && input.plusMinusSteps >= 1)
  ) {
    errorsEn.push("± steps must be a whole number of at least 1.");
    errorsZh.push("± 级数须为不小于 1 的整数。");
  }

  if (errorsEn.length) {
    return { ok: false, results: [], errorsEn, errorsZh };
  }

  const oilReactor = input.dutyKind !== "octc" && input.mounting === "reactor" && !input.preferVacuum;
  // 2026-11-13: one place for the medium rule, whatever the caller sends:
  // off-circuit switches are oil, the reactor switch (HWDK) is vacuum.
  if (input.dutyKind === "octc") {
    input = { ...input, medium: "oil", preferVacuum: false, octcSeries: input.octcSeries ?? "auto" };
  } else if (input.mounting === "reactor") {
    input = { ...input, medium: "oil_vacuum", preferVacuum: true };
  }

  const baseTap = resolveTapFields({
    regulation: input.regulation,
    positions: input.positions,
    plusMinusSteps: input.plusMinusSteps,
    pitch: input.pitch,
    midPositions: input.midPositions,
  });

  const wantOctc = input.dutyKind === "octc";
  let candidates = (drumRows ? drumSeriesFor(input) : SERIES).filter((s) => {
    if (isOctcSeries(s) !== wantOctc) return false;
    return seriesMatchesMounting(s, input) && seriesMatchesMedium(s, input);
  });

  // Nothing is made for this mounting and medium: that is the reason, whatever
  // insulation was stated (20 kV outside the tank in oil was told its earth
  // withstand was above every catalogue Um).
  const nothingMade = (): SelectOutput => {
    const missing = notMade(input);
    if (missing) return { ok: false, results: [], errorsEn: [missing.en], errorsZh: [missing.zh] };
    const oilOutside = !wantOctc && input.medium === "oil" && (input.mounting === "on_tank" || input.mounting === "external_compartment");
    return {
      ok: false,
      results: [],
      errorsEn: [
        oilOutside
          ? "There is no on-tank type with arcing in oil: every on-tank type is vacuum. Choose vacuum."
          : wantOctc
          ? "No OCTC family matches this mounting / medium combination. Adjust filters or contact engineering."
          : "No OLTC family matches this mounting / medium combination. Adjust filters or contact engineering.",
      ],
      errorsZh: [
        oilOutside
          ? "箱外没有油灭弧的型号，箱外开关都是真空的。请改选真空。"
          : wantOctc
          ? "没有无载系列匹配当前安装位置/介质。请调整条件，或联系工程确认。"
          : "没有系列匹配当前安装位置/介质。请调整条件，或联系工程确认。",
      ],
    };
  };
  if (!candidates.length && !drumRows) return nothingMade();

  // The liquid guideline: arcing in oil is not for a switch filled with ester.
  if (candidates.some((s) => esterRulesOut(input, s))) {
    candidates = candidates.filter((s) => !esterRulesOut(input, s));
    if (!candidates.length) return {
      ok: false,
      results: [],
      errorsEn: [ESTER_NEEDS_VACUUM.en],
      errorsZh: [ESTER_NEEDS_VACUUM.zh],
    };
  }

  // Earth BIL / PF above the Um class is a higher Um, not a stronger grade.
  // Checked against each candidate family's own brochure earth table.
  if ((input.bilKv ?? 0) > 0 || (input.pfKv ?? 0) > 0) {
    const scope = candidates.filter(s => (!input.preferVacuum || s.vacuum) &&
      (!input.preferStructure || input.preferStructure === "auto" || s.structure === input.preferStructure));
    const excess = earthExcess(scope, input);
    if (excess.length) return {
      ok: false, results: [], errorsEn: excess.map(e => e.en), errorsZh: excess.map(e => e.zh),
    };
    // A class above every family here is its own reason: LI 50 beside Um 363 on a
    // reactor switch read "LI 50 is above every catalogue Um" (2026-12-31).
    const anyEarth = scope.some((s) => familyEarthCoveringUms(s, input).length > 0);
    const umTooHigh = scope.length > 0 && scope.every((s) => s.umKv.every((u) => u < input.umKv));
    if (scope.length && !anyEarth && !umTooHigh) {
      return {
        ok: false,
        results: [],
        errorsEn: [
          `Earth insulation LI ${input.bilKv ?? "—"} / PF ${input.pfKv ?? "—"} kV is above every catalogue Um. Contact engineering.`,
        ],
        errorsZh: [
          `对地绝缘 雷电 ${input.bilKv ?? "—"} / 工频 ${input.pfKv ?? "—"} kV 超出所有目录 Um。请联系工程。`,
        ],
      };
    }
  }

  candidates = candidates.filter((s) => {
    if (input.connection === "any") return true;
    return (
      s.connections.includes(input.connection) ||
      s.connections.includes("any")
    );
  });
  // Standard WSG A drawings cover II, IV and V only.
  candidates = candidates.filter(
    (s) =>
      s.id !== "wsg" ||
      ["auto", "II", "IV", "V"].includes(input.octcSeries ?? "auto"),
  );

  const drumLead = wantOctc && drumContact(input) ? requiredCage(input.octcContact) : undefined;
  const fixedCage = fixedCageFor(input);
  const wantStruct = fixedCage ? "cage" : drumLead ? "drum" : input.preferStructure;
  // 2026-12-18 auto bench: a 20 kV autotransformer regulator (YNa0, 7.5 MVA)
  // takes CVIII-350D/40.5, so compound types stay open up to Um 40.5 kV.
  // Above that the 200 kV limit across the tap winding still rules them out.
  const autoKind = input.transformerKind === "auto" && (input.umKv > 40.5 + 0.01 || !!input.combinedOnly);
  if ((autoKind || input.combinedOnly) && !wantOctc) {
    if (wantStruct === "compound") {
      return {
        ok: false,
        results: [],
        errorsEn: [
          autoKind
            ? "Autotransformers require combined tap-changers; compound types (CV/CV2/SV) are limited to 200 kV across the tap winding."
            : "Tapped windings of 220 kV class and above require combined tap-changers; compound types (CV/CV2/SV) are limited to 200 kV across the tap winding.",
        ],
        errorsZh: [
          autoKind
            ? "自耦变只用组合式：复合式（CV/CV2/SV）跨调压绕组冲击上限 200 kV。"
            : "220 kV 级及以上调压绕组只用组合式：复合式（CV/CV2/SV）跨调压绕组冲击上限 200 kV。",
        ],
      };
    }
    candidates = candidates.filter((s) => s.structure !== "compound");
    // CVT and CZ are both compound, so a dry one has nothing left here.
    if (!candidates.length && input.mounting === "dry_type") return {
      ok: false,
      results: [],
      errorsEn: [`Dry-type switches are of compound construction only, not for ${autoKind ? "an autotransformer above Um 40.5 kV" : "a tapped winding of 220 kV class and above"}.`],
      errorsZh: [`干式开关只有复合式，不能用于${autoKind ? "开关设备电压 40.5 kV 以上的自耦变" : " 220 kV 级及以上的调压绕组"}。`],
    };
  }
  if (wantStruct && wantStruct !== "auto") {
    candidates = candidates.filter((s) => s.structure === wantStruct);
  }

  // 2026-11-20: a picked grade letter (B / C / D / DE) exists only on the families that carry one.
  if (!wantOctc && (input.selectorSize ?? "auto") !== "auto") {
    const graded = candidates.filter((s) => s.usesSelectorSize);
    if (wantStruct === "compound" || !graded.length) {
      const compound = wantStruct === "compound";
      return {
        ok: false,
        results: [],
        errorsEn: [
          compound
            ? `Compound types do not use a selector grade; set selector grade ${input.selectorSize} to Auto or choose combined construction.`
            : `No model with a selector grade fits this mounting and switching medium; set selector grade ${input.selectorSize} to Auto.`,
        ],
        errorsZh: [
          compound
            ? `复合式没有分接选择器等级：把等级 ${input.selectorSize} 改回自动，或把开关结构改为组合式。`
            : `当前安装方式/介质下没有带分接选择器等级的型号：把等级 ${input.selectorSize} 改回自动。`,
        ],
      };
    }
    candidates = input.selectorSize === "E" ? graded.filter((s) => s.id === GRADE_E_SERIES) : graded;
    if (!candidates.length) return {
      ok: false,
      results: [],
      errorsEn: ["Selector grade E is made on SHZV only, an in-tank vacuum type. Choose vacuum, or another grade."],
      errorsZh: ["分接选择器 E 级只有 SHZV 有，是箱内真空开关。请改选真空，或换一个等级。"],
    };
  }

  if (!candidates.length) return nothingMade();

  const results: ModelResult[] = [];
  const seen = new Set<string>();
  /** A family fit on current/Um/Ust but no grade covered the across-tap stress. */
  let acrossTapShort = false;
  /** Off circuit, a not stated: twice the voltage of the range is above what was found, kV in service. */
  let rangeShort = 0;
  /** What a drum withstands where the stated a / b is higher. */
  let drumLimit: { code: string; um: number; a: { pf: number; li: number }; b: { pf: number; li: number } } | null = null;
  /** A family fit on current/Um/Ust but its brochure a1 is below the stated a1. */
  let a1Short = false;
  const a1LiNeed = input.insulA1BilKv ?? 0;
  const a1PfNeed = input.insulA1PfKv ?? 0;
  const moreStated =
    Object.keys(statedDistances(input, input.phases, input.regulation)).length > 0;
  /** r3 ORDERS-11: results raised by the TR practice, with the Um-default letter. */
  const trRaised = new Map<ModelResult, SelectorSize>();

  // 2026-11-04 r3 ENGINE-6: OCTC auto takes the duty Um first (WSG @40.5 ranks
  // ahead of WSL @72.5). When that finds nothing, a second pass takes the Ums
  // the cage and drum locks use: the list has only 5 WSL rows at 40.5.
  const octcWidePass = wantOctc && (wantStruct ?? "auto") === "auto";
  // 2026-11-13: the list gates every OCTC type. The first passes try the two
  // smallest covering currents (and the next step), as before; only when they
  // find nothing do the last passes walk every covering current. Walking all
  // at once put WSLIV-1600Y/145 ahead of the 600 A row one class up.
  // 2026-12-29: from Um 12 the next class is 40.5, so a 10 kV winding with ±3
  // never reached the 72.5 kV cages that hold 7 positions. The last pass walks
  // every class above; the ranking keeps the lowest and a caution names it.
  const passes: Array<{ wide: boolean; all: boolean; everyUm?: boolean }> = !wantOctc || drumRows
    ? [{ wide: false, all: drumRows }]
    : octcWidePass
      ? [
          { wide: false, all: false },
          { wide: true, all: false },
          { wide: false, all: true },
          { wide: true, all: true },
          { wide: true, all: true, everyUm: true },
        ]
      : [
          { wide: false, all: false },
          { wide: false, all: true },
          { wide: true, all: true, everyUm: true },
        ];
  for (const { wide, all, everyUm } of passes) {
    if ((wide || all) && results.length) break;
    for (const s of candidates) {
      // 2026-11-07: per family, on the contacts it has.
      const tap = isOctcSeries(s) ? baseTap : seriesTap(s, baseTap, input.regulation);
      if (!tap) continue;

      // Pitch-aware Ust limit (CV2 brochure: 2000 V @ 10 contacts, 1500 V @ 12).
      // Hard reject — do not keep the family by bumping current.
      // OCTC is de-energized: skip OLTC tap-position / pitch envelope.
      if (!isOctcSeries(s)) {
        const pitchMaxUst = stepShare(input) * maxStepVoltageForSeries(s, tap.pitch, undefined, stepsOf(tap, input.regulation === "linear"));
        if (!ratingCoversDuty(input.stepVoltageV, pitchMaxUst)) continue;

        const maxPos =
          input.regulation === "linear"
            ? s.maxPositionsLinear
            : s.maxPositionsWithChangeOver;
        if (tap.positions > maxPos) continue;
      } else {
        let octcPos = input.positions;
        if (input.plusMinusSteps != null && input.plusMinusSteps > 0) {
          octcPos = 2 * input.plusMinusSteps + 1;
        }
        if (octcPos != null && octcPos > s.maxPositionsLinear) continue;
      }

      for (const att of buildAttempts(s, input, wide, everyUm)) {
        const phaseCurrents = s.currents[att.phases] ?? s.currents.I ?? [];

        // Covering catalogue I: smallest first, then the next step so a
        // asked-for larger rating (CM-600, SHZV-1000, SHZVG-1500)
        // still appears in the ranked list.
        const need =
          input.stepVoltageV > 0
            ? (input.throughCurrentA * input.stepVoltageV) / 1000
            : 0;
        const capacityOk = (c: number) => {
          // No brochure rates a step voltage off circuit: 750 kV at ±2 × 2.5 % found no type.
          if (isOctcSeries(s)) return true;
          const psin = stepCapacityKva(s, c, tap.pitch, input.throughCurrentA);
          const share = stepShare(input);
          if (psin != null && !ratingCoversDuty(need, psin * share)) return false;
          if (!ratingCoversDuty(input.stepVoltageV, share * maxStepVoltageForSeries(s, tap.pitch, c, stepsOf(tap, input.regulation === "linear")))) return false;
          return true;
        };
        const shortOk = (c: number) => coversShort(s.id, c, input);
        // Nameplate current already includes short-time overload.
        // 342 A stays on 350. 600 is 综合保险 only when current is the tight
        // axis. The same step-voltage ceiling does not insure a low current.
        const covering = phaseCurrents.filter(
          (c) => ratingCoversDuty(input.throughCurrentA, c) && capacityOk(c) && shortOk(c),
        );
        if (!covering.length) continue;
        // Two covering ratings, plus the next catalogue step in this family.
        // The later family stays in the full list for replay. 综合保险 picks
        // it only when this current step does not raise the tight limit.
        // 2026-11-13: an OCTC type exists only as a list row. Two currents
        // missed WSLIV-2000D/72.5 for 800 A; the fallback pass walks every
        // covering current and stops after three list rows.
        const listGated = isOctcSeries(s) && all;
        let listRowsEmitted = 0;
        const currentsToEmit = listGated ? [...covering] : covering.slice(0, 2);
        const topEmitted = Math.max(...currentsToEmit);
        const stepUpCurrent = [...phaseCurrents]
          .sort((a, b) => a - b)
          .find(
            (c) =>
              c > topEmitted + 0.5 &&
              ratingCoversDuty(input.throughCurrentA, c) &&
              capacityOk(c) &&
              shortOk(c),
          );
        if (stepUpCurrent != null && !currentsToEmit.includes(stepUpCurrent)) {
          currentsToEmit.push(stepUpCurrent);
        }

        for (const current of currentsToEmit) {
        if (listGated && listRowsEmitted >= 3) break;
        const octc = isOctcSeries(s);
        const drawn = drumRows ? drumContactFor(input, s.code, current, att.um) : null;
        const contact = drumRows ? drawn?.contact ?? "" : octc ? octcContactCode(input, s.id) : "";
        if (octc && !contact) continue;
        // #187: a special contact counts only where the catalogue lists it at the
        // current the duty calls for. The current is never raised to reach a row.
        const special = octc && s.structure === "cage" &&
          !standardCageContacts(octcRoman(input.connection, contact, input.octcSeries, s.code)).includes(contact);
        if (special && current !== covering[0]) continue;
        // WSG above 800 A: it is offered only when a drum is asked for.
        if (s.id === "wsg" && current > 800 && wantStruct !== "drum" && !drumContact(input)) continue;
        // a1 (between selected and preselected taps) is the same on every
        // grade, so a stated a1 above the brochure value rules the family out.
        const a1Lim = octc ? null : a1Withstand(s.id, current);
        if (a1Lim && (a1LiNeed > a1Lim.li || a1PfNeed > a1Lim.pf)) {
          a1Short = true;
          continue;
        }
        const grade = candidateGrade(input, s, att);
        const { umDefault, moreNeed, gradePick } = grade;
        if (gradePick && gradePick.size == null) {
          // Above this family's highest grade: do not hand back a grade that does not cover.
          acrossTapShort = true;
          continue;
        }
        // On a WSG the letter is the lead arrangement, A from the middle; it is no size.
        let selectorSize: SelectorSize = drawn ? drawn.lead : s.id === "wsg" ? "A" : octc
          ? octcSizeLetter(
              att.um,
              contact,
              input.selectorSize ?? "auto",
              (input.acrossTapBilKv ?? 0) > 0 || (input.acrossTapPfKv ?? 0) > 0,
            )
          : (gradePick?.size ?? "");
        let conn: Connection =
          input.connection === "any"
            ? s.connections.includes("Y")
              ? "Y"
              : s.connections[0]
            : input.connection;
        // Fixed-insulation OLTC families (CV2, CV, SV, HWV, CVT, CZ, HWDK):
        // check every stated distance (a / b / c1 / c2) against the family's own brochure table.
        const fixedTable =
          !octc && !s.usesSelectorSize
            ? fixedInternalInsulation(s.id, att.um, conn === "D" ? "D" : "Y", tap.pitch)
            : null;
        if (fixedTable && hasInternalStress(input, att.phases)) {
          const fullNeed: InternalNeed = {
            ...moreNeed,
            ...((input.acrossTapBilKv ?? 0) > 0 || (input.acrossTapPfKv ?? 0) > 0
              ? { a: { li: input.acrossTapBilKv ?? 0, pf: input.acrossTapPfKv ?? 0 } }
              : {}),
          };
          if (!coversInternalTable(fixedTable, fullNeed)) {
            acrossTapShort = true;
            continue;
          }
        }
        let octcPhaseBNote: { yPf: number; yLi: number; dPf: number; dLi: number } | null = null;
        let rangeNote: { kv: number; size: SelectorSize } | null = null;
        if (octc) {
          const needALi = input.acrossTapBilKv ?? 0;
          const needAPf = input.acrossTapPfKv ?? 0;
          const aRoman = octcRoman(conn, contact, input.octcSeries, s.code);
          const rangeKv = needAPf ? 0 : octcRangeKv(input, aRoman);
          const rangeAc = needAPf ? 0 : octcAcrossAc(input, aRoman);
          const multiPhase = att.phases === "III" || att.phases === "II";
          const needBLi = multiPhase ? (input.insulBBilKv ?? 0) : 0;
          const needBPf = multiPhase ? (input.insulBPfKv ?? 0) : 0;
          if (s.id === "wsl" || s.id === "wdl") {
            const roman = octcRoman(conn, contact, input.octcSeries, s.code);
            const wslPick = resolveWslCageSize(
              att.um,
              current,
              contact,
              fixedCage ?? input.selectorSize ?? "auto",
              needALi,
              needAPf,
              roman,
              conn,
              rangeAc,
            );
            // Where the range alone moved the size, or left none.
            const plain = rangeAc
              ? resolveWslCageSize(att.um, current, contact, fixedCage ?? input.selectorSize ?? "auto", needALi, needAPf, roman, conn).size
              : wslPick.size;
            if (!wslPick.size) {
              if (plain) rangeShort = rangeKv;
              else if (needALi > 0 || needAPf > 0) acrossTapShort = true;
              continue;
            }
            selectorSize = wslPick.size;
            if (plain !== wslPick.size) rangeNote = { kv: rangeKv, size: wslPick.size };
            if (s.id === "wsl" && (needBLi > 0 || needBPf > 0)) {
              const curB = wslPhaseBWithstand(att.um, conn === "D" ? "D" : "Y", roman, selectorSize);
              const covers = (w: { pf: number; li: number } | null) =>
                Boolean(w && w.li >= needBLi && w.pf >= needBPf);
              if (!covers(curB)) {
                const cageOrder: SelectorSize[] = ["A", "B", "D", "E"];
                const startIdx = Math.max(0, cageOrder.indexOf(selectorSize) + 1);
                let upgraded = false;
                for (let ci = startIdx; ci < cageOrder.length; ci++) {
                  const candSize = cageOrder[ci]!;
                  const candPick = resolveWslCageSize(
                    att.um,
                    current,
                    contact,
                    candSize,
                    needALi,
                    needAPf,
                    roman,
                    conn,
                    rangeAc,
                  );
                  if (candPick.size !== candSize) continue;
                  const candB = wslPhaseBWithstand(att.um, conn === "D" ? "D" : "Y", roman, candSize);
                  if (covers(candB)) {
                    selectorSize = candSize;
                    upgraded = true;
                    break;
                  }
                }
                if (!upgraded) {
                  if (conn === "Y") {
                    const dB = wslPhaseBWithstand(att.um, "D", roman, selectorSize);
                    const delta = resolveWslCageSize(att.um, current, contact, selectorSize, needALi, needAPf, roman, "D", rangeAc);
                    if (covers(dB) && delta.size === selectorSize) {
                      conn = "D";
                      if (curB && dB) octcPhaseBNote = { yPf: curB.pf, yLi: curB.li, dPf: dB.pf, dLi: dB.li };
                    } else {
                      acrossTapShort = true;
                      continue;
                    }
                  } else {
                    acrossTapShort = true;
                    continue;
                  }
                }
              }
            }
          } else if (s.id === "wsg" || s.id === "wdg" || s.id === "wlg") {
            const w = wsgInternalWithstand(att.um, conn === "D" ? "D" : "Y", selectorSize === "C" ? "C" : "A");
            if (w && drumRows) drumLimit ??= { code: `${s.code} ${selectorSize}`, um: att.um, ...w };
            if (needALi > 0 && (!w || w.a.li < needALi)) {
              acrossTapShort = true;
              continue;
            }
            if (needAPf > 0 && (!w || w.a.pf < needAPf)) {
              acrossTapShort = true;
              continue;
            }
            if (w && w.a.pf < rangeAc) {
              rangeShort = rangeKv;
              continue;
            }
            // Table 3: WSG A and WLG A both have b. Only WSG C has a lower Y limit.
            if ((needBLi || needBPf) && (!w || w.b.li < needBLi || w.b.pf < needBPf)) {
              acrossTapShort = true;
              continue;
            }
          }
        }
        const tapCode = octc ? contact : tap.tapCode;
        // 2026-11-04: HWDK writes 2N+1 (HWDKI-1500/40.5-17 for ±8, not
        // Fig. 3-3's 19). CVT and dry CZ are linear only: ±N is 2N+1 positions
        // (±2 is CVT 0905 / CZ -5, not the reversing table's 7).
        const linearPositions =
          input.plusMinusSteps != null && input.plusMinusSteps > 0
            ? 2 * input.plusMinusSteps + 1
            : tap.positions;
        const modelTap = octc
          ? `${contact}${selectorSize}`
          : s.id === "cz" || s.id === "hwdk"
            ? String(linearPositions)
            : s.id === "cvt"
              ? `09${String(linearPositions).padStart(2, "0")}`
              : tap.tapCode;

        const umToken = formatUmToken(att.um, selectorSize, s.usesSelectorSize);
        const phases = phaseToken(att.phases);

        let mduStr = "";
        const mduPref = input.mdu ?? "none";
        if (mduPref && mduPref !== "none" && mduPref !== "auto") {
          mduStr = mduPref;
        } else if (mduPref === "auto") {
          mduStr = s.defaultMdu;
        }

        // I (and CM2/CM/CMD II) omit Y/D after current. D after Um is size.
        const modelConn: Connection = connectionLetterOnPhase(
          s,
          att.phases,
          conn,
        );

        let finalModel = buildModelString(
          s,
          phases,
          current,
          modelConn,
          umToken,
          modelTap,
          att.unitCount,
          input.octcSeries,
        );
        if (att.phases === "I") {
          finalModel = finalModel.replace(
            new RegExp(`(${s.code}I-\\d+)[YD]/`),
            "$1/",
          );
        } else if (att.phases === "II" && modelConn === "any") {
          finalModel = finalModel.replace(
            new RegExp(`(${s.code}II-\\d+)[YD]/`),
            "$1/",
          );
        }

        if (octc) {
          // 12 kV, 6–11 positions: cage B is listed up to 1000 A and the larger
          // currents take D, so B needs a row, and a listed D row (12x11) wins.
          if (s.structure === "cage" && att.um === 12 && selectorSize === "B" && cageCoverage(contact) > 5 && !fixedCage &&
              (input.selectorSize ?? "auto") === "auto" && octcRoman(conn, contact, input.octcSeries, s.code) !== "VII") {
            const row = (size: string) =>
              finalModel.replace(/B$/, size).replace(/^WDL([IV]+-\d+)[YD]?/, "WSL$1Y");
            if (!input.acrossTapBilKv && !input.acrossTapPfKv && exactListRow(row("D"))) {
              selectorSize = "D";
              finalModel = finalModel.replace(/B$/, "D");
            } else if (!exactListRow(row("B"))) continue;
          }
          // Um 40.5, 145 and 363 are not in Table 3: the size is borrowed, so a
          // larger listed cage serves (WSLV-600/145-6x5B, not one class up).
          if (s.structure === "cage" && [40.5, 145, 363].includes(att.um) && !fixedCage && (input.selectorSize ?? "auto") === "auto" &&
              !resolveOctcListModel(finalModel)) {
            const at = (size: string) => finalModel.replace(/[ABDE]$/, size);
            const larger = (["B", "D", "E"] as const).find((g) => g > selectorSize && resolveOctcListModel(at(g)));
            if (larger) {
              finalModel = at(larger);
              selectorSize = larger;
            }
          }
          // 3000 A is in Table 1. Admit only complete, indexed III combinations.
          if (s.id === "wsl" && current > 2400 && !exactListRow(finalModel)) continue;
          const listed = drumRows ? (drumDrawn(finalModel) ? finalModel : null) : resolveOctcListModel(finalModel);
          if (!listed) continue;
          if (drumLead && !listed.endsWith(drumLead)) continue;
          if (s.structure === "cage" && !/[ABDE]$/.test(listed)) continue;
          if (s.id === "wsg" && !commercialTypeExists(listed, s)) continue;
          finalModel = listed;
          // 2026-11-04: the list row's letter wins when the resolver fell back.
          const listedSize = parseTypeString(listed)?.selectorSize;
          if (listedSize) selectorSize = listedSize as SelectorSize;
        } else if (!commercialTypeExists(finalModel, s)) {
          continue;
        }

        if (seen.has(finalModel)) continue;
        seen.add(finalModel);
        listRowsEmitted += 1;

        const modelWithMdu = mduStr ? `${finalModel}+${mduStr}` : finalModel;
        const score = adequacyScore(
          s,
          input,
          current,
          att.um,
          rankUnits(s.id, att.unitCount),
          tap.pitch,
        );

        const reasonsEn: string[] = [];
        const reasonsZh: string[] = [];
        const warningsEn: string[] = [];
        const warningsZh: string[] = [];
        const cautionsEn: string[] = [];
        const cautionsZh: string[] = [];

        if (!octc && !(input.stepVoltageV > 0)) {
          cautionsEn.push(
            "Step voltage not specified; step-voltage and step-capacity limits were not checked.",
          );
          cautionsZh.push("未给级电压，级电压和级容量没有校验，请按订货表补上。");
        }
        // CVT, CZ and HWDK write their own count, not the Fig. 3-3 code.
        if (!octc && !tap.standard && !["cvt", "cz", "hwdk"].includes(s.id)) {
          cautionsEn.push(
            `Tap code ${tap.tapCode} is not a standard connection diagram; engineering confirmation is required.`,
          );
          cautionsZh.push(
            `分接代码 ${tap.tapCode} 不在样本标准接线内，请工程师确认接线方式。`,
          );
        }
        // 2026-11-13: the CVT brochure is linear only (…-0909), and so is CZ's.
        // A ± range on a dry transformer still gets it, but says so.
        if (LINEAR_ONLY.has(s.id) && input.regulation !== "linear") {
          cautionsEn.push(`${s.code} is catalogued for linear regulation only; engineering confirmation is required for this regulation mode.`);
          cautionsZh.push(`${s.code} 样本只有线性调，正反调或粗细调须请工程师确认。`);
        }
        if (s.unratedCurrents?.includes(current)) {
          const from = Math.max(...phaseCurrents.filter((c) => c < current && !s.unratedCurrents!.includes(c)));
          cautionsEn.push(`No brochure rating for ${s.code} ${current} A: step voltage and step capacity were checked on the ${from} A figures and require factory confirmation.`);
          cautionsZh.push(`${s.code} ${current} A 样本没有额定值，级电压和级容量按 ${from} A 核，须厂家确认。`);
        }
        if (s.id === "hwdk" && phases === "III" && conn === "any") {
          cautionsEn.push("A three-phase HWDK type carries Y or D; confirm the connection.");
          cautionsZh.push("三相 HWDK 型号须写明 Y 或 D，请确认接法。");
        }
        if (rangeNote) {
          const kv = Math.round(rangeNote.kv * 10) / 10;
          cautionsZh.push(`未填调压绕组首末端工频耐压，已自动按两端运行电压 ${kv} kV 的 2 倍选 ${rangeNote.size} 型。`);
          cautionsEn.push(`AC withstand across the tap winding not stated; size ${rangeNote.size} selected automatically for twice the ${kv} kV across it in service.`);
        }
        if (octc && needsCageDrawing(finalModel)) {
          cautionsZh.push("此规格的外形尺寸须按厂家图纸确认。");
          cautionsEn.push("Confirm the dimensions against the manufacturer's drawing.");
        }
        if (special) {
          cautionsZh.push(`触头 ${contact} 是特殊接线，请按接线图或图号核对。`);
          cautionsEn.push(`Contact ${contact} is a special wiring; check it against the wiring diagram or drawing number.`);
        }
        if (s.id === "wsl" && att.um === 12 && selectorSize === "B" && cageCoverage(contact) > 5 &&
            octcRoman(conn, contact, input.octcSeries, s.code) === "II") {
          cautionsZh.push("样本没有 12 kV 正反调 B 笼 6 档以上的内部耐压，须厂家确认。");
          cautionsEn.push("The brochure gives no internal insulation for a 12 kV reversing cage B above 5 positions; confirm with the factory.");
        }
        if (s.id === "wlg") {
          cautionsEn.push("WLG is a two-phase unit; confirm the number of units with the factory.");
          cautionsZh.push("WLG 每台为两相，台数须厂家确认。");
        }
        if (drawn?.lead === "C" && !drumLead) {
          cautionsEn.push("Only lead arrangement C, without leads, covers this duty; confirm how it is connected in the transformer.");
          cautionsZh.push("此工况只有 C 型（无引出线）的规格，请确认变压器内的接线方式。");
        }
        if ((s.id === "wdg" || s.id === "wlg") && octcRoman(conn, contact, input.octcSeries, s.code) === "VIII") {
          cautionsEn.push("Series-parallel drums are written 3x2 or 4x2; check the contact against the wiring diagram.");
          cautionsZh.push("串并联鼓式的触头有 3x2 和 4x2 两种写法，请按接线图核对。");
        }
        const reviewed = factoryReview(
          s,
          { type: finalModel, currentA: current, phases: att.phases, um: att.um, size: selectorSize, tapCode: octc ? contact : tap.tapCode, positions: tap.positions },
          input,
        );
        const review = reviewLine(reviewed);
        if (review) {
          cautionsEn.push(review.en);
          cautionsZh.push(review.zh);
        }
        if (!octc) {
          // Change-over selector recovery (bias) voltage, from the technical
          // data: 35 kV for the combined types (CM/CM2/CMD/SHZV), 15 kV for
          // the compound ones (CV/CV2/SV). A tie-in resistor is needed only
          // past that limit, which the winding capacitances decide; 110 kV is
          // only where it starts to matter (2026-12-21 Eric: 不一定是所有的
          // 110 以上都需要电位电阻). The limits stay here, not in the note.
          if (
            tap.changeOver !== "0" &&
            // 2026-12-21: an auto goes by its HV voltage, as a two-winding
            // job by its winding: a stated withstand that sets Um 126 kept
            // the 230 kV job but dropped the note. Um only without the HV.
            (input.transformerKind === "auto"
              ? input.autoHvKv != null
                ? input.autoHvKv > 121
                : (input.umKv ?? 0) > 126
              : (input.tapWindingKv ?? 0) > 121)
          ) {
            // A reminder says what to do, not the theory (2026-12-21 Eric:
            // 这是给用户看的吗？我们这是提醒). The maker works it out from the
            // winding data the order gives (technical data, "parameters must
            // be specified during OLTC selection").
            const rev = tap.changeOver === "W";
            cautionsEn.push(
              `${rev ? "Reversing" : "Coarse-fine"}: whether a tie-in resistor is required depends on winding capacitances; include the regulating winding layout and capacitances with your inquiry.`,
            );
            cautionsZh.push(
              "询价时请提供变压器调压绕组布置和电容参数，以确认开关是否需要加装电位电阻。",
            );
          }
        }
        if (wide) {
          const from = nearestUm(input.umKv, s.umKv);
          if (from != null && att.um > from + 0.1) {
            cautionsEn.push(`No ${from} kV catalogue model covers this duty; stepped up to Um ${att.um} kV.`);
            cautionsZh.push(`${from} kV 级没有满足此工况的型号，开关设备电压已自动提高到 ${att.um} kV。`);
          }
        }
        if (s.id === "sv" && att.um > 40.5 + 0.1) {
          cautionsEn.push("The brochure gives no internal insulation for SV at Um 72.5 kV; confirm with the factory.");
          cautionsZh.push("样本没有给出 SV 在 72.5 kV 的内部耐压，请向厂家确认。");
        }
        const gradeNotes = gradeCautions(input, att.um, grade, selectorSize, s.id);
        cautionsEn.push(...gradeNotes.en);
        cautionsZh.push(...gradeNotes.zh);
        if (
          !octc &&
          !s.usesSelectorSize &&
          !fixedTable &&
          ((input.acrossTapBilKv ?? 0) > 0 || (input.acrossTapPfKv ?? 0) > 0)
        ) {
          cautionsEn.push(
            `Catalogue across-tap withstand data is not available for ${s.code}; across-tap insulation was not checked and requires engineering confirmation.`,
          );
          cautionsZh.push(
            `${s.code} 样本没有调压绕组首末端的耐压，这一项没有核对，请工程师确认。`,
          );
        }

        if (input.shortKa || input.shortPeakKa) {
          if (!shortRating(s.id, current)) {
            cautionsEn.push(`No published short-circuit withstand for ${s.code} ${current} A: not checked, confirm with the factory.`);
            cautionsZh.push(`样本未列 ${s.code} ${current} A 的短路耐受，没有核对，须向厂家确认。`);
          }
          if (input.shortKa && !input.shortS) {
            cautionsEn.push("No short-circuit duration stated; checked for 3 s.");
            cautionsZh.push("未给短路持续时间，已按 3 秒核对。");
          }
        }
        if (!octc && !a1Lim && (a1LiNeed > 0 || a1PfNeed > 0)) {
          cautionsEn.push(`Selector-contact (a1) withstand is unverified for ${s.code}-${current}; the entered a1 value was not checked and requires engineering confirmation.`);
          cautionsZh.push(`${s.code} ${current} A 的样本没有选择器触头之间（a1）的耐压，您填的数没有核对，请工程师确认。`);
        }
        if (!octc && !s.usesSelectorSize && !fixedTable && Object.keys(moreNeed).length > 0) {
          const names = Object.keys(moreNeed).join(" / ");
          cautionsEn.push(
            `${s.code} does not use a selector grade; specified ${names} insulation was not checked and requires engineering confirmation.`,
          );
          cautionsZh.push(`${s.code} 没有分接选择器等级，给定的 ${names} 绝缘没有校验，请工程师确认。`);
        }

        const singleCage = finalModel.startsWith("WDL");
        const dutyA = formatDutyA(input.throughCurrentA);
        reasonsEn.push(
          `Minimum-adequate path: ${singleCage ? s.nameEn.replace("WSL", "WDL") : s.nameEn}, Ium ${current} A ≥ ${dutyA} A, Um ${att.um} kV.`,
        );
        reasonsZh.push(
          `最低满足路径：${singleCage ? s.nameZh.replace("WSL", "WDL") : s.nameZh}，Ium ${current} A ≥ 需求 ${dutyA} A，Um ${att.um} kV。`,
        );

        if (s.structure === "compound" && !octc) {
          reasonsEn.push(
            "Compound type fits duty — preferred over larger combined types when eligible.",
          );
          reasonsZh.push(
            "复合式满足工况时优先于更大的组合式（非默认 SHZV）。",
          );
        }

        if (s.usesSelectorSize) {
          const moreEn = distancesText(moreNeed, "LI", "AC");
          const moreZh = distancesText(moreNeed, "雷电", "工频");
          reasonsEn.push(
            `Tap selector grade ${selectorSize} (smallest covering Um` +
              (input.acrossTapBilKv
                ? ` + across-tap BIL ${input.acrossTapBilKv} kV`
                : "") +
              (moreEn ? ` + ${moreEn} kV` : "") +
              ").",
          );
          reasonsZh.push(
            `分接选择器等级 ${selectorSize}（满足 Um` +
              (input.acrossTapBilKv
                ? ` 与调压绕组首末端 BIL ${input.acrossTapBilKv} kV`
                : "") +
              (moreZh ? ` 与 ${moreZh} kV` : "") +
              " 的最小规格）。",
          );
        }

        if (octc) {
          const roman = octcRoman(conn, contact, input.octcSeries, s.code);
          reasonsEn.push(
            `OCTC contact ${contact}${selectorSize} (${s.code}${roman}).`,
          );
          reasonsZh.push(
            `无载触头 ${contact}${selectorSize}（${s.code}${roman}）。`,
          );
          if (octcPhaseBNote) {
            cautionsEn.push(
              `Phase-to-phase insulation exceeds the star-point (Y) limit (${octcPhaseBNote.yPf}/${octcPhaseBNote.yLi} kV); switched to delta (D) insulation (${octcPhaseBNote.dPf}/${octcPhaseBNote.dLi} kV).`,
            );
            cautionsZh.push(
              `相间耐压超过 Y 接中性点上限 ${octcPhaseBNote.yPf}/${octcPhaseBNote.yLi} kV，已改用 D 分相绝缘。`,
            );
          }
        } else {
          reasonsEn.push(
            `Tap code ${tap.tapCode}: pitch ${tap.pitch}, ${tap.positions} pos, mid ${tap.mid}, ${input.regulation}.`,
          );
          reasonsZh.push(
            `分接代码 ${tap.tapCode}：节距 ${tap.pitch}，${tap.positions} 位，中间位 ${tap.mid}。`,
          );
        }

        if (rankUnits(s.id, att.unitCount) > 1) {
          if (att.deltaForced) {
            reasonsEn.push(
              `${att.unitCount}× single-phase — no brochure III type for this connection (e.g. CM2III-…D does not exist).`,
            );
            reasonsZh.push(
              `${att.unitCount} 台单相 — 样本没有这个连接的三相型号（没有 CM2III-…D）。`,
            );
          } else {
            reasonsEn.push(
              `${att.unitCount}× single-phase — no single III unit covers this Iᵤ (prefer one SHZV/SHZVG when it fits; 3× costs more).`,
            );
            reasonsZh.push(
              `${att.unitCount} 台单相 — 无三相整机可覆盖此电流（有 SHZV/SHZVG 整机时优先；3× 更贵）。`,
            );
          }
        }

        const earth = earthInsulationFor(att.um, octc, s.id);
        if (earth) {
          reasonsEn.push(
            `Earth insulation (catalogue): PF ${earth.pf} / LI ${earth.bil} kV.`,
          );
          reasonsZh.push(
            `对地绝缘（样本）：工频 ${earth.pf} / 雷电 ${earth.bil} kV。`,
          );
        }

        if (current > input.throughCurrentA + 0.5) {
          warningsEn.push(`Through-current rounded up to ${current} A.`);
          warningsZh.push(`额定电流取上一档 ${current} A。`);
        }
        const earthFloor = familyEarthCoveringUms(s, input)[0];
        const coveringUm = nearestUm(Math.max(input.umKv, earthFloor ?? 0), s.umKv);
        const extraUm =
          coveringUm != null && att.um > coveringUm + 0.1;
        if (extraUm) {
          reasonsEn.push(
            `Next catalogue Um ${att.um} kV (list twin of ${coveringUm} kV).`,
          );
          reasonsZh.push(
            `目录下一档 Um ${att.um} kV（${coveringUm} kV 的目录配对）。`,
          );
        } else if (att.um > input.umKv + 0.1) {
          warningsEn.push(`Um rounded up to ${att.um} kV.`);
          warningsZh.push(`开关设备电压取上一级 ${att.um} kV。`);
        }

        warningsEn.push(
          "Indicative selection from published technical data. Final OS requires engineering confirmation.",
        );
        warningsZh.push(
          "依据公开技术样本的选型建议。下单前须经工程确认。",
        );

        // What this duty may use of them: every share, bar and margin rests on these two.
        const share = stepShare(input);
        const maxStepVoltageV = octc
          ? null
          : Math.round(share * maxStepVoltageForSeries(s, tap.pitch, current, stepsOf(tap, input.regulation === "linear")) * 10) / 10;
        const ratedKva = stepCapacityKva(s, current, tap.pitch, input.throughCurrentA);
        const stepCapacity = ratedKva == null ? null : Math.round(share * ratedKva * 10) / 10;
        for (const note of dutyNotes(input, s, att.um, current, (input.selectorSize ?? "auto") === "auto" ? selectorSize : undefined)) {
          cautionsEn.push(note.en);
          cautionsZh.push(note.zh);
        }

        let confidence = 0.88;
        if (rankUnits(s.id, att.unitCount) > 1) confidence -= 0.08;
        // The score settles ties: what a furnace or a rectifier has to ask the factory must not move a type in the list.
        const asksOnly = (input.furnace ? 1 : 0) + rectifierNotes(input).length + filterNotes(input, s).length +
          cautionsEn.filter((c) => c === IMPEDANCE_OPEN || c.startsWith(ACROSS_OPEN)).length +
          (reviewed.length === 1 && (reviewed[0] === CV2_ON_FURNACE || reviewed[0] === CV2_ON_RECTIFIER) ? 1 : 0);
        confidence -= 0.05 * (cautionsEn.length - asksOnly);
        if (warningsEn.length > 2) confidence -= 0.03;
        confidence = Math.max(0.45, Math.min(0.96, confidence));

        results.push({
          seriesId: s.id,
          seriesCode: singleCage ? "WDL" : s.code,
          model: finalModel,
          modelWithMdu,
          phases: att.phases,
          currentA: current,
          connection: conn,
          umKv: att.um,
          selectorSize,
          gradeFromUm: gradeNotes.fromUm,
          umToken,
          tapCode,
          regulation: input.regulation,
          changeOver: octc ? "0" : tap.changeOver,
          pitch: octc ? 0 : tap.pitch,
          // The contact's own count, never the one asked for (#178).
          positions: octc
            ? s.structure === "cage" ? cageCoverage(contact) : octcContactPositions(contact)
            : s.id === "cvt" || s.id === "cz" || s.id === "hwdk"
              ? linearPositions
              : tap.positions,
          mid: octc ? 0 : tap.mid,
          mdu: mduStr,
          unitCount: att.unitCount,
          maxStepVoltageV,
          stepCapacityKva: stepCapacity,
          earthPfKv: earth?.pf ?? null,
          earthBilKv: earth?.bil ?? null,
          reasonsEn,
          reasonsZh,
          warningsEn,
          warningsZh,
          cautionsEn,
          cautionsZh,
          confidence,
          adequacyScore: score,
        });
        if (gradeNotes.trRaise) trRaised.set(results[results.length - 1]!, umDefault);
        }
      }
    }
  }

  // 2026-11-04 r3 ORDERS-11: the TR letter is practice, not a limit, so the
  // Um-default string (72.5B) stays in the list, just after the raised one.
  for (const [r, from] of trRaised) {
    const s = SERIES.find((x) => x.id === r.seriesId);
    if (!s) continue;
    const umToken = formatUmToken(r.umKv, from, true);
    const model = r.model.replace(`/${r.umToken}-`, `/${umToken}-`);
    if (model === r.model || seen.has(model) || !commercialTypeExists(model, s)) continue;
    // ENGINE-11 second guard: never a copy below the stated across-tap stress.
    if (
      !coversAcrossTap(
        from,
        input.acrossTapBilKv ?? 0,
        input.acrossTapPfKv ?? 0,
        r.seriesId,
        statedDistances(input, r.phases, input.regulation),
      )
    )
      continue;
    seen.add(model);
    const keep = r.cautionsEn.map((c) => !c.startsWith("Selector grade automatically set to "));
    results.push({
      ...r,
      model,
      modelWithMdu: r.mdu ? `${model}+${r.mdu}` : model,
      selectorSize: from,
      umToken,
      reasonsEn: r.reasonsEn.map((x) => x.replace(`grade ${r.selectorSize} (`, `grade ${from} (`)),
      reasonsZh: r.reasonsZh.map((x) => x.replace(`等级 ${r.selectorSize}（`, `等级 ${from}（`)),
      cautionsEn: r.cautionsEn.filter((_, i) => keep[i]),
      cautionsZh: r.cautionsZh.filter((_, i) => keep[i]),
      confidence: Math.min(0.96, r.confidence + 0.05),
      adequacyScore: r.adequacyScore - 1e-6,
    });
  }

  // Vacuum / oil are hard locks. Do not fall back across the arc mode
  // (oil 2915 A used to leak 3xSHZVGI; on-tank vacuum used to leak HWDK).
  // OCTC has no vacuum row. A leftover preferVacuum used to wipe the cage
  // and report "out of catalogue" even though WSL was already admitted.
  let final = results;
  if (wantOctc) {
    final = results.filter((r) => {
      const s = SERIES.find((x) => x.id === r.seriesId);
      return s != null && s.medium === "oil" && !s.vacuum;
    });
    // Keep the established WDG and WLG arrangements first on an explicit drum request.
    if (wantStruct === "drum" && final.some((r) => WDG_WLG.has(r.seriesId))) {
      final = final.filter((r) => r.seriesId !== "wsg");
    }
  } else if (input.preferVacuum) {
    final = results.filter(
      (r) => SERIES.find((s) => s.id === r.seriesId)?.vacuum,
    );
  } else if (input.medium === "oil") {
    final = results.filter(
      (r) => SERIES.find((s) => s.id === r.seriesId)?.vacuum === false,
    );
  }

  final.sort((a, b) => {
    // Hard rule: any brochure-legal single-unit outranks any multi.
    const ua = rankUnits(a.seriesId, a.unitCount);
    const ub = rankUnits(b.seriesId, b.unitCount);
    if (ua !== ub) return ua - ub;
    if (b.adequacyScore !== a.adequacyScore)
      return b.adequacyScore - a.adequacyScore;
    return b.confidence - a.confidence;
  });

  if (fixedCage) {
    const matching = final.filter(r => r.selectorSize === fixedCage);
    // Keep only one reference for the failed duty review if the opening cannot be met.
    final = matching.length ? matching : final.slice(0, 1);
  }

  if (!final.length) {
    // Name the limit that blocks. Arc medium is a hard lock, so only the
    // families the result filter keeps count.
    const locked = candidates.filter((s) =>
      wantOctc
        ? s.medium === "oil" && !s.vacuum
        : input.preferVacuum
          ? s.vacuum
          : input.medium === "oil"
            ? !s.vacuum
            : true,
    );
    // Everything else fits: the short-circuit current is what rules the types out.
    if (explain && (input.shortKa || input.shortPeakKa)) {
      const without = withoutShort(input);
      const near = without.results
        .map((r) => ({ r, k: shortRating(r.seriesId, r.currentA) }))
        .sort((a, b) => (b.k?.thermal3sKa ?? 0) - (a.k?.thermal3sKa ?? 0))[0];
      if (near?.k) {
        const { r, k } = near;
        const rms = input.shortKa && kaPair(input.shortKa, thermalLimitKa(k, input.shortS))[0];
        const peak = input.shortPeakKa && kaPair(input.shortPeakKa, k.peakKa)[0];
        const need = [rms && `${rms} kA`, peak && `${peak} kA peak`].filter(Boolean).join(", ");
        const needZh = [rms && `${rms} kA`, peak && `峰值 ${peak} kA`].filter(Boolean).join("、");
        return { ok: false, results: [],
          errorsEn: [`No type for this duty withstands ${need} through the switch${input.shortS ? ` for ${input.shortS} s` : ""}. ${r.seriesCode} ${r.currentA} A, for example, takes ${k.thermal3sKa} kA for 3 s and ${k.peakKa} kA peak. ${input.shortFrom ? `It comes from the impedance of ${input.shortFrom.zkPct} %: check that.` : "Check that the figure is the current through the switch, not the network fault level."}`],
          errorsZh: [`没有型号能承受流过开关的短路电流 ${needZh}${input.shortS ? `（${input.shortS} 秒）` : ""}。例如 ${r.seriesCode} ${r.currentA} A 为 3 秒 ${k.thermal3sKa} kA、峰值 ${k.peakKa} kA。${input.shortFrom ? `这是按短路阻抗 ${input.shortFrom.zkPct}% 算的，请核对阻抗。` : "请核对该值是流过开关的电流，不是系统短路水平。"}`] };
      }
    }
    if (drumRows && acrossTapShort && drumLimit) {
      const { code, um, a, b } = drumLimit;
      return { ok: false, results: [],
        errorsEn: [`Stated insulation is above this drum (${code}, Um ${formatUmKv(um)} kV): a ${a.li} / ${a.pf} kV, b ${b.li} / ${b.pf} kV (LI / AC).`],
        errorsZh: [`内部绝缘要求超过该鼓式（${code}，${formatUmKv(um)} kV）的样本值：a ${a.li} / ${a.pf} kV，b ${b.li} / ${b.pf} kV（雷电 / 工频）。`] };
    }
    const why = noFitReasons(locked, input, baseTap);
    // 2026-11-04 r2 ENGINE-2: a typed contact short of the positions is the block.
    const hinted = normOctcContact(input.octcContact);
    const asked = octcPositionsAsked(input);
    if (drumLead && !["A", "B", "C"].includes(drumLead)) {
      return { ok: false, results: [],
        errorsZh: [`鼓式开关的引线结构只有 A、B、C，没有 ${drumLead}，请核对。`],
        errorsEn: [`Drum types have lead arrangements A, B and C only, not ${drumLead}.`] };
    }
    if (drumLead && !acrossTapShort && why) {
      return { ok: false, results: [], errorsEn: why.en, errorsZh: why.zh, limits: why.limits };
    }
    if (drumLead && !acrossTapShort) {
      return { ok: false, results: [],
        errorsZh: [`没有符合工况的 ${drumLead} 型鼓式开关，请核对引线结构。`],
        errorsEn: [`No matching type ${drumLead} drum. Check the lead arrangement.`] };
    }
    if (wantOctc && wantStruct === "cage" && input.phases === "II") {
      return { ok: false, results: [], errorsZh: ["两相笼式开关需确认接线图，不能直接套用三相 WSL。"],
        errorsEn: ["Confirm the two-phase cage wiring. WSL is a three-phase unit."] };
    }
    const cov = input.preferStructure === "drum" ? octcContactPositions(hinted) : cageCoverage(hinted);
    if (wantOctc && hinted && asked != null && cov < asked) {
      return {
        ok: false,
        results: [],
        errorsEn: [`Contact ${hinted} covers up to ${cov} positions; ${asked} requested.`, ...(why?.en ?? [])],
        errorsZh: [`触头 ${hinted} 只覆盖 ${cov} 个工作位置，要求 ${asked} 个。`, ...(why?.zh ?? [])],
      };
    }
    // #178: a two-position wiring cannot serve a regulating range.
    if (wantOctc && !hinted && isTwoPosition(input.octcSeries) && (asked ?? 0) > 2) {
      const yd = input.octcSeries === "VI";
      return {
        ok: false,
        results: [],
        errorsEn: [`Wiring ${input.octcSeries} (${yd ? "Y-D" : "series-parallel"}) has 2 positions; ${asked} requested.`],
        errorsZh: [`${input.octcSeries} ${yd ? "Y-D 转换" : "串并联"}开关只有 2 个工作位置，要求 ${asked} 个。`],
      };
    }
    // #187: name the wiring's own contacts, and ask for the basis of the typed one.
    if (wantOctc && hinted && wantStruct !== "drum" && !drumContact(input)) {
      const roman = octcRoman(input.connection, hinted, input.octcSeries, "WSL");
      const made = standardCageContacts(roman);
      if (!made.includes(hinted)) {
        const std = made.length > 2 ? `${made[0]} … ${made.at(-1)}` : made.join(" / ");
        return {
          ok: false,
          results: [],
          errorsEn: [`Contact ${hinted} is not standard for wiring ${roman} (brochure: ${std}), and the catalogue lists none for this duty. Check the wiring diagram or drawing number.`],
          errorsZh: [`${hinted} 不是 ${roman} 接线的标准触头（样本为 ${std}），清单里也没有适合此工况的型号，请核对接线图或图号。`],
        };
      }
    }
    if (why) {
      return { ok: false, results: [], errorsEn: why.en, errorsZh: why.zh, limits: why.limits };
    }
    // CV2, the on-tank and the reactor switches are made for three phases and for one.
    if (!wantOctc && input.phases === "II" && locked.length && locked.every((s) => !s.currents.II?.length)) {
      const scope = limitScope(input);
      return { ok: false, results: [],
        errorsEn: [`There is no two-phase ${scope.en} switch: these are made three-phase and single-phase.`],
        errorsZh: [`${scope.zh}没有两相开关，只有三相和单相。`] };
    }
    if (explain && rangeShort && !acrossTapShort && selectOltc({ ...input, stepVoltageV: 0 }).ok) {
      const kv = Math.round(rangeShort * 10) / 10;
      return { ok: false, results: [],
        errorsEn: [`The voltage across the tap winding in service is ${kv} kV, and no off-circuit type for this duty holds twice that. Give the AC withstand across the tap winding.`],
        errorsZh: [`调压绕组两端的运行电压是 ${kv} kV，没有工频耐压够 2 倍的无载开关。请填写调压绕组首末端的工频耐压。`] };
    }
    const gap = explain && wantOctc && !acrossTapShort && !a1Short ? octcGap(input) : null;
    if (gap) return { ok: false, results: [], errorsEn: [gap.en], errorsZh: [gap.zh], limits: gap.limits };
    if (wantOctc && input.phases === "II" && !acrossTapShort && !a1Short) return { ok: false, results: [],
      errorsEn: ["No two-phase off-circuit type suits this connection and wiring. Confirm with the factory."],
      errorsZh: ["两相无载开关没有适合此接法和接线方式的型号，须厂家确认。"] };
    const noGradeOnly = !wantOctc && candidates.every((s) => !s.usesSelectorSize);
    const beyondDe = explain && acrossTapShort && !wantOctc ? aboveDe(input) : null;
    if (beyondDe) return { ok: false, results: [], errorsEn: [beyondDe.en], errorsZh: [beyondDe.zh] };
    const one = explain && acrossTapShort && !wantOctc ? distanceShort(input, baseTap.pitch) : null;
    if (one) return { ok: false, results: [], errorsEn: [one.en], errorsZh: [one.zh] };
    return {
      ok: false,
      results: [],
      errorsEn: [
        wantOctc && acrossTapShort
          ? "Stated internal insulation (a / b) is above every off-circuit type that fits this duty. Contact engineering."
          : noGradeOnly && acrossTapShort
          ? "Stated internal insulation is above every catalogue type that fits this duty. Contact engineering."
          : acrossTapShort && moreStated
          ? "Stated insulation (a / b / c1 / c2) is above every selector grade that fits this duty. Contact engineering."
          : acrossTapShort
          ? "Across-tap insulation is above every selector grade that fits this duty. Contact engineering."
          : a1Short
          ? `Stated a1 (between selected and preselected taps, LI ${a1LiNeed || "–"} / AC ${a1PfNeed || "–"} kV) is above every type that fits this duty. Contact engineering.`
          : wantOctc
          ? "Parameters out of catalogue range (current, Um or positions)."
          : "Parameters out of catalogue range (current, Um, step voltage, or positions).",
      ],
      errorsZh: [
        wantOctc && acrossTapShort
          ? "给定的内部或相间绝缘（a / b）超出满足此工况的无载开关样本上限。请联系工程。"
          : noGradeOnly && acrossTapShort
          ? "给定的内部绝缘要求超出满足此工况的开关样本上限。请联系工程。"
          : acrossTapShort && moreStated
          ? "给定的绝缘要求（a / b / c1 / c2）超出满足此工况的所有分接选择器等级。请联系工程。"
          : acrossTapShort
          ? "调压绕组首末端绝缘超出满足此工况的所有分接选择器等级。请联系工程。"
          : a1Short
          ? `选择器触头之间（a1）的耐压要求 雷电 ${a1LiNeed || "–"} / 工频 ${a1PfNeed || "–"} kV 超出满足此工况的开关样本值。请联系工程。`
          : wantOctc
          ? "参数超出目录范围（电流、开关设备电压或档位数）。"
          : "参数超出目录范围（电流、Um、级电压或档位数）。",
      ],
    };
  }

  // The short-circuit current alone moved the pick: say from which type.
  if (explain && (input.shortKa || input.shortPeakKa)) {
    const was = withoutShort(input).results[0];
    const k = was && shortRating(was.seriesId, was.currentA);
    if (k && was.model !== final[0]!.model) {
      // The figure that is too much, against the one it passes: read together they say why.
      const thermal = thermalLimitKa(k, input.shortS);
      const rms = input.shortKa && !withinKa(input.shortKa, thermal);
      const over = rms ? kaPair(input.shortKa!, thermal)
        : input.shortPeakKa && !withinKa(input.shortPeakKa, k.peakKa) ? kaPair(input.shortPeakKa, k.peakKa) : null;
      if (over) {
        final[0]!.cautionsEn.push(`The short-circuit ${rms ? "current" : "peak"} of ${over[0]} kA is above the ${over[1]} kA of ${was.model}, so this type was taken instead.`);
        final[0]!.cautionsZh.push(`短路电流${rms ? "" : "峰值"} ${over[0]} kA 超过 ${was.model} 的 ${over[1]} kA，已改选此型号。`);
      }
    }
  }
  if (explain && oilReactor) {
    final[0]!.cautionsEn.push("Reactor-type switches are vacuum only; the choice of arcing in oil does not apply.");
    final[0]!.cautionsZh.push("电抗式开关只有真空的，之前选的油灭弧不适用。");
  }
  if (explain && final[0]!.selectorSize === "E" && !wantOctc) {
    const plain = { ...input, selectorSize: "auto" as const };
    if (input.selectorSize === "E" && selectOltc(plain).results[0]?.seriesId !== GRADE_E_SERIES) {
      final[0]!.cautionsEn.push("Selector grade E is made on SHZV only, so SHZV was selected.");
      final[0]!.cautionsZh.push("分接选择器 E 级只有 SHZV 有，已自动改选 SHZV。");
    }
    // Three units where one SHZVG would take everything but the insulation (#177).
    if (final[0]!.unitCount > 1) {
      const one = selectOltc({ ...plain, acrossTapBilKv: undefined, acrossTapPfKv: undefined, ...withoutDistances }).results[0];
      if (one?.seriesId === "shzvg" && one.unitCount === 1) {
        final[0]!.cautionsEn.push("The SHZVG brochure lists a grade E too; ask the factory whether one three-phase SHZVG can be made for this duty.");
        final[0]!.cautionsZh.push("SHZVG 样本也列有 E 级，能否改用一台三相 SHZVG，请向厂家核实。");
      }
    }
  }
  return {
    ok: true,
    results: diversifyResults(final).slice(0, 20),
    errorsEn: [],
    errorsZh: [],
  };
}

/** Same family / phase / unit count, next catalogue current above the primary. */
export function stepUpOf(
  primary: ModelResult,
  results: ModelResult[],
): ModelResult | null {
  const same = results.filter(
    (r) =>
      r.model !== primary.model &&
      r.seriesId === primary.seriesId &&
      r.phases === primary.phases &&
      r.unitCount === primary.unitCount &&
      r.currentA > primary.currentA,
  );
  if (!same.length) return null;
  same.sort((a, b) => {
    const aUm = Math.abs(a.umKv - primary.umKv) < 0.1 ? 0 : 1;
    const bUm = Math.abs(b.umKv - primary.umKv) < 0.1 ? 0 : 1;
    return aUm - bUm || a.currentA - b.currentA;
  });
  return same[0];
}

/**
 * One price step. 其他可选 may show this family after the primary.
 * It does not jump CM2 → SHZVG, and it does not offer SDZV or SHZVG
 * as a safety upsell of a switch that already covers the duty.
 */
const NEXT_FAMILY: Record<string, string> = {
  cv2: "cm2",
  cm2: "shzv",
  cv: "sv",
  sv: "cm",
  cm: "cmd",
};

function sameMachine(a: ModelResult, b: ModelResult): boolean {
  return a.unitCount === b.unitCount && a.phases === b.phases;
}

/** Same family, the next higher catalogue Um, current not below the primary. */
function nextUmOf(
  primary: ModelResult,
  results: ModelResult[],
): ModelResult | null {
  const higher = results.filter(
    (r) =>
      r.model !== primary.model &&
      r.seriesId === primary.seriesId &&
      sameMachine(r, primary) &&
      r.umKv > primary.umKv + 0.1 &&
      r.currentA + 0.5 >= primary.currentA,
  );
  if (!higher.length) return null;
  const minUm = Math.min(...higher.map((r) => r.umKv));
  const at = higher.filter((r) => Math.abs(r.umKv - minUm) < 0.1);
  at.sort((a, b) => {
    const aSame = Math.abs(a.currentA - primary.currentA) < 0.5 ? 0 : 1;
    const bSame = Math.abs(b.currentA - primary.currentA) < 0.5 ? 0 : 1;
    return aSame - bSame || a.currentA - b.currentA;
  });
  return at[0] ?? null;
}

/** The adjacent family only, same number of units, current and Um not lower. */
function nextFamilyOf(
  primary: ModelResult,
  results: ModelResult[],
): ModelResult | null {
  const nextId = NEXT_FAMILY[primary.seriesId];
  if (!nextId) return null;
  const cands = results.filter(
    (r) =>
      r.seriesId === nextId &&
      sameMachine(r, primary) &&
      r.currentA + 0.5 >= primary.currentA &&
      r.umKv + 0.1 >= primary.umKv,
  );
  if (!cands.length) return null;
  cands.sort((a, b) => {
    const aUm = Math.abs(a.umKv - primary.umKv) < 0.1 ? 0 : 1;
    const bUm = Math.abs(b.umKv - primary.umKv) < 0.1 ? 0 : 1;
    return aUm - bUm || a.umKv - b.umKv || a.currentA - b.currentA;
  });
  return cands[0] ?? null;
}

/**
 * Visible other options. Not padded to three.
 * Same-family next current, then the next Um, then one family up the ladder.
 */
export function pickOtherOptions(
  results: ModelResult[],
  n = 3,
): ModelResult[] {
  if (results.length <= 1) return [];
  const primary = results[0];
  const picked: ModelResult[] = [];
  const push = (row: ModelResult | null) => {
    if (!row) return;
    if (picked.some((x) => x.model === row.model)) return;
    picked.push(row);
  };
  push(stepUpOf(primary, results));
  push(nextUmOf(primary, results));
  push(nextFamilyOf(primary, results));
  // SHZV-1000 has no bigger III current and no 126 row in the list.
  // Still show the next single III. The page labels that row 综合保险.
  if (!picked.length) push(nextSingleIii(primary, results));
  return picked.slice(0, n);
}

/** Next single III above a family that has no same-series step left. */
function nextSingleIii(
  primary: ModelResult,
  results: ModelResult[],
): ModelResult | null {
  if (primary.seriesId !== "shzv" || primary.currentA + 0.5 < 1000) return null;
  const later = results.filter(
    (r) =>
      r.seriesId === "shzvg" &&
      sameMachine(r, primary) &&
      r.currentA + 0.5 >= primary.currentA &&
      r.umKv + 0.1 >= primary.umKv,
  );
  later.sort((a, b) => a.currentA - b.currentA || a.umKv - b.umKv);
  return later[0] ?? null;
}

/**
 * Label lines only. They do not change which model is the primary.
 * Past the line (`>`, so sitting on it still counts as 综合保险):
 * current 95%, step voltage 90% (a lower Ust ceiling is left early),
 * step capacity 95%, across-tap lightning / power frequency 95% when a
 * number was typed. Blank 自动 does not count.
 */
const CURRENT_LINE = 0.95;
const STEP_VOLTAGE_LINE = 0.9;
const STEP_CAPACITY_LINE = 0.95;
const INSULATION_LINE = 0.95;
const LINE_EPS = 1e-9;

type MarginNeed = InsulationInput & {
  /** Linear regulation has no change-over selector: c1 / c2 do not count. */
  regulation?: SelectInput["regulation"];
};

type DutyUse = { iUse: number; uUse: number; pUse: number; nUse: number };

function pastLine(use: number, line: number): boolean {
  return use > line + LINE_EPS;
}

/** Stated insulation against this model's own withstand, fullest distance. No number → 0. */
function insulationUse(row: ModelResult, need?: MarginNeed): number {
  if (!need) return 0;
  const bil = need.acrossTapBilKv ?? 0;
  const pf = need.acrossTapPfKv ?? 0;
  const fullNeed = { ...statedDistances(need, row.phases, need.regulation), a: { li: bil, pf } };
  const series = SERIES.find((s) => s.id === row.seriesId);
  if (series && !series.usesSelectorSize) {
    const fixed = fixedInternalInsulation(
      row.seriesId,
      row.umKv,
      row.connection === "D" ? "D" : "Y",
      row.pitch,
    );
    let peak = series.structure === "compound" ? Math.max(bil > 0 ? bil / 200 : 0, pf > 0 ? pf / 50 : 0) : 0;
    if (fixed) {
      for (const k of ["a", "b", "c1", "c2"] as const) {
        const req = fullNeed[k];
        if (!req) continue;
        const limLi = fixed[`${k}_li`];
        const limPf = fixed[`${k}_pf`];
        const reqLi = req.li ?? 0;
        const reqPf = req.pf ?? 0;
        if (reqLi > 0 && limLi > 0) peak = Math.max(peak, reqLi / limLi);
        if (reqPf > 0 && limPf > 0) peak = Math.max(peak, reqPf / limPf);
      }
    }
    return peak;
  }
  if (!row.selectorSize) return 0;
  const peak = internalPeak(row.selectorSize, fullNeed, row.seriesId);
  return peak && Number.isFinite(peak.ratio) ? peak.ratio : 0;
}

/**
 * Display only. Does not choose a larger type.
 * True when current, Ust, step capacity, and a typed across-tap stress
 * all stay on or under their lines. 486 A on CV2-600 (81%) is still this
 * card. 342 A on CV2-350 (97%) is not.
 */
export function primaryIsInsurance(
  primary: ModelResult,
  dutyA: number,
  stepVoltageV: number,
  need?: MarginNeed,
): boolean {
  if (!(dutyA > 0) || !(primary.currentA > dutyA)) return false;
  const u = dutyUse(primary, dutyA, stepVoltageV, need);
  return (
    !pastLine(u.iUse, CURRENT_LINE) &&
    !pastLine(u.uUse, STEP_VOLTAGE_LINE) &&
    !pastLine(u.pUse, STEP_CAPACITY_LINE) &&
    !pastLine(u.nUse, INSULATION_LINE)
  );
}

function dutyUse(
  row: ModelResult,
  dutyA: number,
  stepVoltageV: number,
  need?: MarginNeed,
): DutyUse {
  const iUse = row.currentA > 0 ? dutyA / row.currentA : 1;
  const uUse =
    stepVoltageV > 0 && row.maxStepVoltageV && row.maxStepVoltageV > 0
      ? stepVoltageV / row.maxStepVoltageV
      : 0;
  const needKva = stepVoltageV > 0 ? (dutyA * stepVoltageV) / 1000 : 0;
  const pUse =
    needKva > 0 && row.stepCapacityKva && row.stepCapacityKva > 0
      ? needKva / row.stepCapacityKva
      : 0;
  return { iUse, uUse, pUse, nUse: insulationUse(row, need) };
}

/**
 * Same-series next current shares the step-voltage ceiling (CV2 350 and
 * 600 are both 2000 V) and the compound across-tap limit. It insures only
 * when current is the tight axis. 342 A on 350 qualifies. 188 A at 1949 V
 * does not — Ust is tighter.
 */
function currentStepInsures(
  primary: ModelResult,
  step: ModelResult,
  dutyA: number,
  stepVoltageV: number,
  need?: MarginNeed,
): boolean {
  const a = dutyUse(primary, dutyA, stepVoltageV, need);
  if (a.uUse >= a.iUse - 1e-9) return false;
  if (a.pUse >= a.iUse - 1e-9) return false;
  if (a.nUse >= a.iUse - 1e-9) return false;
  const b = dutyUse(step, dutyA, stepVoltageV, need);
  return b.iUse < a.iUse - 1e-9;
}

/** Next family insures when it lowers the worst axis, including across-tap. */
function familyInsures(
  primary: ModelResult,
  family: ModelResult,
  dutyA: number,
  stepVoltageV: number,
  need?: MarginNeed,
): boolean {
  const a = dutyUse(primary, dutyA, stepVoltageV, need);
  const b = dutyUse(family, dutyA, stepVoltageV, need);
  const peak = Math.max(a.iUse, a.uUse, a.pUse, a.nUse);
  const next = Math.max(b.iUse, b.uUse, b.pUse, b.nUse);
  return next < peak - 1e-9;
}

/**
 * Smallest row on `seriesId` that actually lowers the primary's peak.
 * Same Um first, then the lowest current. A same-amp CM2-600 does not
 * qualify when current is what is tight.
 */
function insuringOnFamily(
  seriesId: string,
  primary: ModelResult,
  results: ModelResult[],
  dutyA: number,
  stepVoltageV: number,
  need?: MarginNeed,
): ModelResult | null {
  const cands = results.filter(
    (r) =>
      r.seriesId === seriesId &&
      sameMachine(r, primary) &&
      r.currentA + 0.5 >= primary.currentA &&
      r.umKv + 0.1 >= primary.umKv &&
      familyInsures(primary, r, dutyA, stepVoltageV, need),
  );
  if (!cands.length) return null;
  cands.sort((a, b) => {
    const aUm = Math.abs(a.umKv - primary.umKv) < 0.1 ? 0 : 1;
    const bUm = Math.abs(b.umKv - primary.umKv) < 0.1 ? 0 : 1;
    return aUm - bUm || a.umKv - b.umKv || a.currentA - b.currentA;
  });
  return cands[0] ?? null;
}

/**
 * Model that wears 综合保险方案 beside a true minimum.
 * Same-family next current when that current is what is tight.
 * Otherwise the first later family that lowers the peak. A same-amp
 * neighbour does not count: CV2-600 and CM2-600 are both 600 A, so a
 * current past 95% continues to SHZV-1000. CM2 still wears the tag when
 * it is the axis that is tight (step voltage, step capacity, across-tap).
 * SHZV-1000 tags SHZVG. Null when the primary is already inside every line,
 * or when no later row lowers the peak.
 */
export function insuranceModel(
  results: ModelResult[],
  dutyA: number,
  stepVoltageV: number,
  need?: MarginNeed,
): string | null {
  const primary = results[0];
  if (!primary) return null;
  if (primaryIsInsurance(primary, dutyA, stepVoltageV, need)) return null;
  const step = stepUpOf(primary, results);
  if (step && currentStepInsures(primary, step, dutyA, stepVoltageV, need)) {
    return step.model;
  }
  const seen = new Set<string>();
  let seriesId: string | undefined = primary.seriesId;
  while (seriesId && !seen.has(seriesId)) {
    seen.add(seriesId);
    // Explicit type: assigning this back onto seriesId is TS7022, and next build fails on it.
    const nextId: string | undefined = NEXT_FAMILY[seriesId];
    if (!nextId) break;
    const hit = insuringOnFamily(
      nextId,
      primary,
      results,
      dutyA,
      stepVoltageV,
      need,
    );
    if (hit) return hit.model;
    seriesId = nextId;
  }
  const single = nextSingleIii(primary, results);
  if (single && familyInsures(primary, single, dutyA, stepVoltageV, need)) {
    return single.model;
  }
  return null;
}

/**
 * 满足最低要求 when any axis is past its line.
 * No bigger catalogue step does not rename a snug rating to 综合保险.
 * 684 A on SHZV-1000 is under 95%, so the card itself stays 综合保险.
 */
export function showsMinimumLabel(loose: boolean): boolean {
  return !loose;
}

/**
 * One other row. Inside every line: the same-family next current only
 * (300 A → CV2-600, not CM2), and the page does not tag it.
 * Past a line: only the model insuranceModel names. No next Um.
 */
export function optionsWithInsurance(
  results: ModelResult[],
  dutyA: number,
  stepVoltageV: number,
  n = 3,
  need?: MarginNeed,
): ModelResult[] {
  const primary = results[0];
  if (!primary) return [];
  const id = insuranceModel(results, dutyA, stepVoltageV, need);
  if (id) {
    const found = results.find((r) => r.model === id);
    return found ? [found].slice(0, n) : [];
  }
  const step = stepUpOf(primary, results);
  return step ? [step].slice(0, n) : [];
}
