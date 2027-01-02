/**
 * Off-circuit tap changer (OCTC / DETC) contact, cage-size and wiring-scheme rules
 * (WSL brochure Table 1 & Table 3, plus the WDG / WLG / WSG drum types).
 */
import { wslOperatingPositions } from "./catalog";
import type {
  Connection,
  OctcSeriesChoice,
  OctcSeriesRoman,
  SelectInput,
  SelectorSize,
  SeriesDef,
} from "./types";

// Preserve even C, which the parser accepts but the cage table does not list.
// The review must reject a substitute instead of treating C as an automatic opening.
export function requiredCage(raw?: string): "A" | "B" | "C" | "D" | "E" | undefined {
  const size = raw?.trim().slice(-1).toUpperCase();
  return size === "A" || size === "B" || size === "C" || size === "D" || size === "E" ? size : undefined;
}

/** The Roman numeral after the family describes wiring, never phase count. */
export function octcUnitPhases(family: string) {
  if (family === "WDG" || family === "WDL") return "I";
  return family === "WLG" ? "II" : "III";
}

/** Drum-only contacts have a lead suffix even when construction is automatic. */
export function drumContact(input: SelectInput) {
  return input.preferStructure === "drum" || (input.preferStructure !== "cage" &&
    ["4x2", "4x5", "5x5", "5x7"].includes(normOctcContact(input.octcContact)));
}

export function fixedCageFor(input: SelectInput) {
  return input.dutyKind === "octc" && !drumContact(input) ? requiredCage(input.octcContact) : undefined;
}

export function normOctcContact(raw: string | undefined): string {
  // "6×5" and "6*5" are written in OS sheets too.
  const t = (raw ?? "").replace(/\s+/g, "").replace(/[×*✕]/g, "x").toLowerCase();
  // 2026-11-04 r3 ENGINE-5: the OS writes the grade letter too (12x11D, 6x5B);
  // it was dropped and 6x5 came out. The list lookup still picks the letter.
  const m = t.match(/^(\d+)x(\d+)[a-e]?$/);
  if (!m) return "";
  return `${Number(m[1])}x${Number(m[2])}`;
}

/**
 * WSG A type, drum brochure App. 10–12 and the 2021 Chinese edition (App. 8–11
 * and 23–27; 10-1 and 25-1 draw 5×7 for delta only): each wiring has its own contacts, least positions first. The first
 * number is the contact pitch, the second the operating positions (Fig. 1).
 * 5×7 is listed on delta only. #165: IV and V used to come out as 4×5.
 */
const WSG_CONTACTS: Partial<Record<OctcSeriesRoman, readonly string[]>> = {
  II: ["4x5", "5x7"],
  IV: ["5x5"],
  V: ["6x5"],
};

/** The contacts a WSG is made with on this wiring and connection. */
export function wsgContacts(roman: string, connection: string): readonly string[] {
  const all = WSG_CONTACTS[roman as OctcSeriesRoman] ?? [];
  return connection === "D" ? all : all.filter((c) => c !== "5x7");
}

/** The most positions a WSG reaches on the wiring and connection asked for. */
export function wsgMaxPositions(input: SelectInput): { roman: OctcSeriesRoman; positions: number } {
  const conn = input.connection === "D" ? "D" : "Y";
  const roman = octcRoman(conn, input.octcContact, input.octcSeries, "WSG");
  return { roman, positions: Math.max(0, ...wsgContacts(roman, conn).map(octcContactPositions)) };
}

/**
 * Positions a drum contact covers: pitch × positions, so 6×5 is 5 and 8×7 is 7
 * (#165: 6×5 used to count as 6). The Y-D and series-parallel contacts, 3×2 /
 * 4×2 / 5×2, have two: n = 2 in drum brochure App. 3, 5, 16 and 18, and the
 * second figure in cage brochure Fig. 1 (#178; they used to pass for 5).
 */
export function octcContactPositions(contact: string): number {
  return Number(normOctcContact(contact).split("x")[1]) || 0;
}

/** Y-D (VI) and series-parallel (VIII) switches have two positions. */
export const isTwoPosition = (series?: string): boolean => series === "VI" || series === "VIII";

/** Ordinary cage contacts encode pitch × operating positions. Drum and special contacts differ. */
export function cageCoverage(contact: string): number {
  if (contact === "12x12") return wslOperatingPositions(contact);
  return /^(?:6x5|7x6|8x7|9x8|10x9|11x10|12x11|14x13|16x15|18x17)$/.test(contact)
    ? wslOperatingPositions(contact)
    : octcContactPositions(contact);
}

/** One contact more than the positions: the ring cage brochure draws for II, IV, V and VII. */
const CAGE_RING: readonly string[] = [
  "6x5", "7x6", "8x7", "9x8", "10x9", "11x10", "12x11", "14x13", "16x15", "18x17",
];

/** The contacts the brochure draws for a cage wiring. Any other needs its own catalogue row (#187). */
export function standardCageContacts(roman: string): readonly string[] {
  return roman === "VIII" ? ["5x2"] : roman === "VI" ? ["3x2"] : CAGE_RING;
}

/** Position count the OCTC duty asks for: ±N → 2N+1, else positions. */
export function octcPositionsAsked(input: SelectInput): number | undefined {
  if (input.plusMinusSteps != null && input.plusMinusSteps > 0) return 2 * input.plusMinusSteps + 1;
  return input.positions;
}

/**
 * kV between the ends of the tap winding in service, over the whole range.
 * Reversing (II) has half of it on the winding. 0 where it cannot be told: no
 * step voltage, or a two-position switch (VI, VIII), whose a is no range.
 */
export function octcRangeKv(input: SelectInput, roman: string): number {
  if (input.dutyKind !== "octc" || !(input.stepVoltageV > 0) || isTwoPosition(roman)) return 0;
  const steps = Math.max(0, (octcPositionsAsked(input) ?? 5) - 1);
  return (input.stepVoltageV * steps * (roman === "II" ? 0.5 : 1)) / 1000;
}

/**
 * The AC withstand of a that an off-circuit type has to hold: the stated one,
 * else twice the voltage of the range in service. The factor is borrowed from the
 * induced test and not quoted from a clause: say 2 倍, never IEC. Unstated, 500 kV at ±4 × 1.25 % took a cage of 50 kV with
 * 28.9 kV across it in service (2026-12-31).
 */
export function octcAcrossAc(input: SelectInput, roman: string): number {
  return input.acrossTapPfKv || 2 * octcRangeKv(input, roman);
}

/**
 * DETC contact from service positions (or ±N → 2N+1).
 * type list also has 8x7 / 9x8 / 10x9 / 16x15 — map those when P needs them.
 * A known OS contact (`input.octcContact`) wins.
 */
export function octcContactCode(
  input: SelectInput,
  seriesId?: string,
): string {
  const hinted = normOctcContact(input.octcContact);
  let pos = input.positions;
  if (input.plusMinusSteps != null && input.plusMinusSteps > 0) {
    pos = 2 * input.plusMinusSteps + 1;
  }
  // 2026-11-04: drum contacts must cover the positions; "" = no type. A 6x5
  // used to stand for 7–12 positions and a 12x12 hint made WSGVII strings.
  if (seriesId === "wsg") {
    const conn = input.connection === "D" ? "D" : "Y";
    // A typed contact must be made on this wiring and cover the positions too.
    return wsgContacts(octcRoman(conn, hinted, input.octcSeries, "WSG"), conn)
      .find((c) => (!hinted || c === hinted) && octcContactPositions(c) >= (pos ?? 0)) ?? "";
  }
  if (seriesId === "wdg" || seriesId === "wlg") {
    const roman = input.octcSeries ?? "auto";
    // 2026-11-04 r3 ENGINE-9: each drum contact has one roman (WDG 6x5 = V,
    // WLG 4x2 = VIII), so a typed contact on auto settles it. It gave no type.
    const hintRoman = roman === "auto" && hinted === "6x5" && seriesId === "wdg";
    let drum = "";
    if (seriesId === "wlg") {
      if ((roman === "VIII" || (roman === "auto" && hinted === "4x2")) && (pos == null || pos <= 2)) {
        drum = "4x2";
      }
    } else if (roman === "V" || hintRoman) {
      if (pos == null || pos <= 5) drum = "6x5";
    } else if (roman === "auto" || roman === "IV") {
      if (pos == null || pos <= 5) drum = "5x5";
    }
    return hinted && hinted !== drum ? "" : drum;
  }
  // 2026-11-04 r2 ENGINE-2: a typed cage contact must cover the positions too
  // (6x5 for 17 positions gave WSLIV-800D/72.5-6x5A).
  if (hinted && pos != null && cageCoverage(hinted) < pos) return "";
  if (hinted) return hinted;
  // 2026-11-04: WSLVIII is 5x2 and WSLVI is 3x2 (web has no contact field).
  if (isTwoPosition(input.octcSeries)) return (pos ?? 2) > 2 ? "" : input.octcSeries === "VIII" ? "5x2" : "3x2";
  // Brochure Fig. 1: pitch × operating positions (6x5 → 5, 9x8 → 8, 12x11 → 11, 18x17 → 17).
  if (pos == null || pos <= 5) return "6x5";
  if (pos === 6) return "7x6";
  if (pos === 7) return "8x7";
  if (pos === 8) return "9x8";
  if (pos === 9) return "10x9";
  if (pos === 10) return "11x10";
  if (pos <= 11) return "12x11";
  if (pos <= 13) return "14x13";
  if (pos <= 15) return "16x15";
  return pos <= 17 ? "18x17" : "";
}

/** WSL cage diameter letter (A/B/D/E) from brochure Table 1 & Table 3. */
export function octcSizeLetter(
  um: number,
  contact: string,
  requested?: SelectorSize | "auto",
  acrossTapGiven = false,
): SelectorSize {
  if (requested && requested !== "auto") {
    if (requested === "DE") return "E";
    return requested;
  }
  const c = contact.toLowerCase();
  if (c === "18x17" || c === "16x15" || c === "14x13") return "E";
  if (["7x6", "8x7", "9x8", "10x9", "11x10", "12x11", "12x12", "12x7", "12x2"].includes(c)) return "D";
  // 2–5 positions: A (Ø350) up to 145 kV when no across-tap stress bumps to B (Ø500).
  if (
    um <= (acrossTapGiven ? 72.5 : 145) + 0.1 &&
    ["6x5", "4x5", "5x4", "5x2", "4x3", "3x2"].includes(c)
  ) {
    return "A";
  }
  return "B";
}

/**
 * Product series roman, not phase.
 * Explicit octcSeries wins. Else 5x2 → VIII, 3x2 → VI, 5x4 → V, 12x12 → VII.
 * Otherwise linear IV for both Y and D. Delta is not reversing.
 * WSG auto on D stays II: that is the usual drum type, and WSG is not list-gated.
 */
export function octcRoman(
  connection: Connection,
  contact?: string,
  series?: OctcSeriesChoice,
  familyCode?: string,
): OctcSeriesRoman {
  if (series && series !== "auto") return series;
  // r3 ENGINE-5: a typed contact may carry its grade letter (5x2B).
  const c = normOctcContact(contact);
  if (c === "5x2" || c === "12x2") return "VIII";
  if (c === "3x2" || c === "6x2") return "VI";
  if (c === "5x4" || c === "4x3") return "V";
  if (c === "12x12") return "VII";
  // r3 ENGINE-9: the drum list ties the contact to the roman.
  if (familyCode === "WDG" || familyCode === "WLG") {
    return c === "6x5" || c === "8x7" ? "V" : c === "4x2" ? "VIII" : c === "4x5" || c === "5x7" ? "II" : "IV";
  }
  if (familyCode === "WSG") {
    // The contact settles it, else delta is the reversing one (#165).
    const own = (["II", "IV", "V"] as const).find((r) => WSG_CONTACTS[r]!.includes(c));
    return own ?? (connection === "D" ? "II" : "IV");
  }
  return "IV";
}

export function isOctcSeries(s: SeriesDef): boolean {
  return s.dutyKind === "octc";
}

/**
 * What is left of a stated contact once the construction or the wiring changes.
 * It stays wherever the new choice is made with it: asking for a cage beside a
 * stated 6x5D used to drop it and hand back the smaller 6x5A. A wiring with
 * other contacts takes its own, and a stated cage size stays as the size.
 */
export function contactAfter(was: SelectInput, now: SelectInput): Partial<SelectInput> {
  const stated = was.octcContact;
  if (!stated || was.dutyKind !== "octc") return { octcContact: undefined };
  const drum = drumContact(was);
  // The letter is a lead arrangement on a drum and a diameter on a cage.
  if (drum !== drumContact(now)) return { octcContact: undefined };
  const wired = now.octcSeries ?? "auto";
  if (wired === (was.octcSeries ?? "auto") || wired === "auto") return { octcContact: stated };
  if (drum) return { octcContact: undefined };
  if (standardCageContacts(wired).includes(normOctcContact(stated))) return { octcContact: stated };
  const size = requiredCage(stated);
  return { octcContact: undefined, ...(size && size !== "C" ? { selectorSize: size } : {}) };
}
