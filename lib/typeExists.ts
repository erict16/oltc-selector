import {
  GRADE_E_SERIES,
  iiiTypeAllowsConnection,
  SERIES,
  wslAcrossTapWithstand,
  cageHoldsRing,
  wslOperatingPositions,
  wslPhaseBWithstand,
} from "./catalog";
import { compactTypeKey, exactListRow, listRowExists, resolveOctcListKey } from "./listIndex";
import { drumDrawn } from "./drumTypes";
import { standardCageContacts, wsgContacts } from "./octcRules";
import { parseTypeString } from "./parseType";
import { toExport } from "./domesticModel";
import type { PhaseCode, SelectorSize, SeriesDef } from "./types";

const STAR_ONLY_III = new Set(["cm", "cm2", "cmd", "shzv", "sdzv", "shzvg"]);
const II_OMITS_CONNECTION = new Set(["cm", "cm2", "cmd"]);
const COMPOUND_NO_GRADE = new Set(["cv", "cv2", "sv", "cvt", "cz"]);

/** Families whose brochure III type includes D. */
export const III_D_FAMILIES = ["cv", "cv2", "sv", "cvt", "hwv"] as const;

/**
 * Brochure / catalogue-list existence for a commercial type string.
 * Type-list Y/D twins are NOT proof a III-D type exists.
 * WSL/WDL OCTC checks both the catalogue list and the WSL brochure axes.
 */
export function commercialTypeExists(
  model: string,
  series?: SeriesDef,
): boolean {
  // A domestic name (VCM…, VCV-G…, CHVT…) is the same type as its export one.
  const parsed = parseTypeString(toExport(model));
  if (!parsed) return false;
  const family = parsed.family === "WDL" ? "WSL" : parsed.family;
  const s =
    series ??
    SERIES.find((row) => row.code === family);
  if (!s) return false;
  if (s.code !== family) return false;
  // One unit, or one per phase: 0x, 9x and 2x of a three-phase unit are no type (#176).
  if (parsed.unitCount < 1 || parsed.unitCount > 3) return false;
  if (s.dutyKind !== "octc" && parsed.phases !== "I" && parsed.unitCount !== 1) return false;

  if (s.dutyKind === "octc") {
    if (["WSG", "WSL", "WLG"].includes(parsed.family) && parsed.unitCount !== 1) return false;
    // WSG has no type list sheet — catalogue axes only.
    if (s.id === "wsg") {
      if (parsed.selectorSize === "C") return drumDrawn(model);
      const i = s.currents.III?.includes(parsed.currentA) && parsed.selectorSize === "A";
      // Wiring and contact go together (#165): no WSGIV-…-4x5, no WSGVIII.
      const contact = wsgContacts(parsed.phases, parsed.connection || "D").includes(parsed.tapCode);
      return Boolean(
        i &&
          contact &&
          s.umKv.some((u) => u === parsed.umKv),
      );
    }
    if (s.id === "wsl" || s.id === "wdl") {
      return listRowExists(model) || wslBrochureTypeExists(model);
    }
    return listRowExists(model) || drumDrawn(model);
  }

  if (parsed.selectorSize && !["B", "C", "D", "DE"].includes(parsed.selectorSize) &&
      !(parsed.selectorSize === "E" && s.id === GRADE_E_SERIES)) return false;
  if (/[WG]$/.test(parsed.tapCode)) {
    const diagram = /^(10|12|14|16|18)(\d{2})([13])[WG]$/.exec(parsed.tapCode);
    if (!diagram) return false;
    if (s.pitches && !s.pitches.includes(Number(diagram[1]))) return false;
    const positions = Number(diagram[2]);
    // Keep the documented SDZV type outside the regular 27-position range (sdzv.test).
    const knownException = toExport(model) === "SDZVIII-1000Y/72.5B-18353W";
    if (positions <= Number(diagram[3]) || positions > 2 * Number(diagram[1]) - 1) return false;
    if (positions > s.maxPositionsWithChangeOver && !knownException) return false;
  } else if (s.id !== "cvt" && s.id !== "cz" && s.id !== "hwdk") {
    const linear = /^(10|12|14|16|18)(\d{2})0$/.exec(parsed.tapCode);
    if (!linear || Number(linear[2]) < 2 || Number(linear[2]) > s.maxPositionsLinear) return false;
    // One contact per position, on a contact count the family has (#166).
    if (Number(linear[2]) > Number(linear[1])) return false;
    if (s.pitches && !s.pitches.includes(Number(linear[1]))) return false;
  }
  const phase = parsed.phases as PhaseCode;
  const allowedI = s.currents[phase];
  if (!allowedI?.includes(parsed.currentA)) return false;
  if (!s.umKv.some((u) => u === parsed.umKv)) return false;
  if (s.highUm && parsed.umKv > s.highUm.aboveKv &&
      !(s.highUm.phases.includes(phase) && s.highUm.currents.includes(parsed.currentA))) return false;

  if (!madeAt(s, parsed.currentA, parsed.umKv, Number(parsed.tapCode.slice(-2)))) return false;

  if (COMPOUND_NO_GRADE.has(s.id) && parsed.selectorSize) return false;
  if (s.id === "cv2" && parsed.currentA === 500) return false;
  if (s.id === "hwv" && parsed.selectorSize) return false;
  // CVT brochure: 09 (contact pitch) + operating positions, at most 9.
  if (s.id === "cvt") {
    const m = /^09(\d{2})$/.exec(parsed.tapCode);
    if (!m || Number(m[1]) < 3 || Number(m[1]) > (s.maxPositionsLinear ?? 9)) return false;
  }
  // CZ and HWDK use bare position counts (e.g. CZI-500/40.5-9, HWDKI-1500/40.5-17).
  if ((s.id === "cz" || s.id === "hwdk") && !/[WG]$/.test(parsed.tapCode)) {
    const m = /^(\d{1,2})$/.exec(parsed.tapCode);
    const maxPos = s.maxPositionsWithChangeOver ?? s.maxPositionsLinear;
    if (!m || Number(m[1]) < 2 || Number(m[1]) > maxPos) return false;
  }

  if (phase === "III") {
    const conn = (parsed.connection || "Y") as "Y" | "D" | "any";
    if (!iiiTypeAllowsConnection(s, "III", conn === "D" ? "D" : "Y")) {
      return false;
    }
  }
  if (phase === "I" && parsed.connection) return false;
  if (phase === "II") {
    if (STAR_ONLY_III.has(s.id) && parsed.connection === "D") return false;
    if (II_OMITS_CONNECTION.has(s.id) && parsed.connection) return false;
  }
  return true;
}

/**
 * A three-phase type written without Y or D where the family makes both: the
 * two complete types it may stand for (#176). Null when the string is complete.
 */
export function openConnection(model: string): [string, string] | null {
  const type = toExport(model.trim());
  const p = parseTypeString(type);
  const s = p && SERIES.find((row) => row.code === p.family);
  if (!p || !s || p.connection) return null;
  if (p.family === "WSL" && !["VI", "VIII"].includes(p.phases)) {
    const at = (conn: string) => type.replace(/(WSL[IV]+-\d+)(?=[/-])/i, "$1" + conn);
    return [at("Y"), at("D")];
  }
  if (s.dutyKind === "octc" || p.phases !== "III") return null;
  if (!iiiTypeAllowsConnection(s, "III", "Y") || !iiiTypeAllowsConnection(s, "III", "D")) return null;
  const at = (c: string) => type.replace(/(III-\d+)(?=[/-])/i, `$1${c}`);
  return [at("Y"), at("D")];
}

/** A current made only up to some Um and positions (CZ 600 A). */
export function madeAt(s: SeriesDef, current: number, um: number, positions: number): boolean {
  const only = s.onlyUpTo?.[current];
  return !only || (um <= only.umKv + 0.1 && positions <= only.positions);
}

export function phaseConnectionLegal(
  s: SeriesDef,
  phases: PhaseCode,
  conn: "Y" | "D" | "any",
): boolean {
  if (s.dutyKind === "octc") return true;
  if (phases === "III") return iiiTypeAllowsConnection(s, "III", conn);
  if (phases === "II" && STAR_ONLY_III.has(s.id) && conn === "D") return false;
  return true;
}

const WSL_ROMANS = new Set(["II", "IV", "V", "VI", "VII", "VIII"]);
/** Special contacts the catalogue lists: offered on the row's own current only, never as a standard type. */
const LISTED_SPECIAL = new Set(["IV 12x7", "VIII 12x2", "VI 6x2"]);

/**
 * Brochure existence for WSL / WDL cage OCTC (Table 1 & Table 3):
 * currents 600–2400 A (A ≤ 800 A), Um 12 / 72.5 / 126 / 170 / 252 kV,
 * contacts covering 2–17 operating positions with matching cage diameter A/B/D/E,
 * and legal Y/D.
 */
export function wslBrochureTypeExists(model: string): boolean {
  const parsed = parseTypeString(compactTypeKey(model));
  if (!parsed) return false;
  if (parsed.family !== "WSL" && parsed.family !== "WDL") return false;
  if (!WSL_ROMANS.has(parsed.phases)) return false;
  const s = SERIES.find((r) => r.code === (parsed.family === "WDL" ? "WSL" : parsed.family));
  if (!s) return false;
  const currents = s.currents[parsed.family === "WDL" ? "I" : "III"] ?? [];
  if (!currents.includes(parsed.currentA) || parsed.currentA > 2400) return false;
  if (!s.umKv.some((u) => u === parsed.umKv)) return false;
  const tap = parsed.tapCode.toLowerCase();
  if (!standardCageContacts(parsed.phases).includes(tap)) return false;
  const sz = parsed.selectorSize as SelectorSize;
  if (!["A", "B", "D", "E"].includes(sz)) return false;
  const pos = wslOperatingPositions(tap);
  if (!cageHoldsRing(sz, tap)) return false;
  if (!wslAcrossTapWithstand(sz, pos, parsed.umKv, parsed.currentA, parsed.phases, parsed.connection)) return false;
  if (parsed.family === "WSL") {
    const conn = parsed.connection === "D" ? "D" : "Y";
    if (!wslPhaseBWithstand(parsed.umKv, conn, parsed.phases, sz)) return false;
  }
  return true;
}

/**
 * Canonical spelling of an OCTC model from the catalogue list or brochure.
 * Valid WSL/WDL brochure models (e.g. WSLIV-600D/72.5-9x8D) are kept directly
 * instead of being downgraded to an incomplete catalogue-list letter.
 */
export function resolveOctcListModel(model: string): string | null {
  const parsed = parseTypeString(model);
  if (parsed && (parsed.family === "WSL" || parsed.family === "WDL")) {
    // A historical two-position exception cannot establish a different wiring.
    if (!standardCageContacts(parsed.phases).includes(parsed.tapCode)) {
      return LISTED_SPECIAL.has(`${parsed.phases} ${parsed.tapCode}`) && exactListRow(model) ? compactTypeKey(model) : null;
    }
    // A partial or different-size historical row must not replace a complete type.
    if (wslBrochureTypeExists(model)) return compactTypeKey(model);
    // A missing b value for VII and VIII is not an invitation to use a
    // listed historical assembly at a higher voltage as a standard type.
    if (["VII","VIII"].includes(parsed.phases) && parsed.umKv > 126) return null;
    const exact = resolveOctcListKey(model);
    const row = exact && parseTypeString(exact);
    return row && row.family === parsed.family && row.selectorSize &&
      row.selectorSize === parsed.selectorSize ? exact : null;
  }
  return resolveOctcListKey(model);
}

export function connectionLetterOnPhase(
  s: SeriesDef,
  phases: PhaseCode,
  connection: "Y" | "D" | "any",
): "Y" | "D" | "any" {
  if (s.dutyKind === "octc") return connection === "D" ? "D" : "Y";
  if (phases === "I") return "any";
  if (phases === "II" && II_OMITS_CONNECTION.has(s.id)) return "any";
  if (phases === "II" && STAR_ONLY_III.has(s.id) && connection === "D") {
    return "any";
  }
  if (
    phases === "III" &&
    !iiiTypeAllowsConnection(s, "III", connection)
  ) {
    return "any";
  }
  return connection;
}
