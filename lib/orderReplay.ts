/**
 * Real-order replay corpus: quoted orders (skip MDU/OCTC) plus signed
 * Order-spec types that already carry duty.
 *
 * Each case is a duty input taken from the QS/OS, the commercially chosen
 * type string, and an optional named backup. Incomplete-duty sources are
 * listed in docs comments / inventory, not invented here.
 */
import { selectOltc } from "./engine";
import type { SelectInput } from "./types";
import { normalizeType, parseTypeString } from "./parseType";
import {
  QUOTE_REPLAY,
  QUOTE_REPLAY_SKIPPED,
} from "./quoteCases.fixtures";

export type ReplayTag = "min-adequate" | "customer-specified";

export type ReplayCase = {
  id: string;
  source: string;
  tag: ReplayTag;
  /** Why customer-specified, or why this is the min-adequate path */
  note: string;
  input: SelectInput;
  /** Commercially chosen / quoted type (no MDU) */
  expectPrimary: string;
  /** Named backup / alternate from the same source, if any */
  expectBackup?: string;
  /** Non-catalogue tap: match family / I / Um / grade only. */
  match?: "full" | "family-i-um";
};

const inTankVac = {
  mounting: "in_tank" as const,
  medium: "oil_vacuum" as const,
  preferVacuum: true,
  phases: "III" as const,
  regulation: "reversing" as const,
  mdu: "none" as const,
};

const inTankOil = {
  mounting: "in_tank" as const,
  medium: "oil" as const,
  preferVacuum: false,
  phases: "III" as const,
  regulation: "reversing" as const,
  mdu: "none" as const,
};

export const ORDER_REPLAY: ReplayCase[] = [
  // ── Qu-ET 260001–013 ──────────────────────────────────────────
  {
    id: "O01",
    source: "quote",
    tag: "customer-specified",
    note:
      "I=357 A, Ust≈1986 V (1.25% of 275 kV Y). Min-adequate is CM2-500; buyer locked oil CM-600.",
    input: {
      ...inTankOil,
      connection: "Y",
      throughCurrentA: 356.8,
      umKv: 252,
      stepVoltageV: 1986,
      plusMinusSteps: 8,
      selectorSize: "D",
    },
    expectPrimary: "CMIII-600Y/252D-10193W",
  },
  {
    id: "O02",
    source: "quote",
    tag: "min-adequate",
    note: "I=262 A, Ust=412.5 V (Δ×1.25%). CV2-350 covers.",
    input: {
      ...inTankVac,
      connection: "D",
      throughCurrentA: 262.4,
      umKv: 40.5,
      stepVoltageV: 412.5,
      plusMinusSteps: 8,
    },
    expectPrimary: "CV2III-350D/40.5-10193W",
  },
  {
    id: "O03",
    source: "quote",
    tag: "min-adequate",
    note:
      "I=787 A > CM2 III 600; Ust=953 V. Um 72.5 and grade C as quoted (not 145).",
    input: {
      ...inTankVac,
      connection: "Y",
      throughCurrentA: 787.3,
      umKv: 72.5,
      stepVoltageV: 952.6,
      plusMinusSteps: 10,
      selectorSize: "C",
    },
    expectPrimary: "SHZVIII-1000Y/72.5C-12233W",
  },
  {
    id: "O04",
    source: "quote",
    tag: "customer-specified",
    note:
      "1000 A / 126 kV / 853 V: min-adequate is CM2I-1200. Buyer locked SHZV I 1000 (3× singles on the QS).",
    input: {
      ...inTankVac,
      phases: "I",
      connection: "Y",
      throughCurrentA: 1000,
      umKv: 126,
      stepVoltageV: 853,
      plusMinusSteps: 8,
      selectorSize: "D",
    },
    expectPrimary: "SHZVI-1000/126D-10193W",
  },
  {
    id: "O05",
    source: "quote",
    tag: "min-adequate",
    note:
      "I=630 A > CM2 600; Ust=1588 V. Table phase/Um are template noise; model 170D stands.",
    input: {
      ...inTankVac,
      connection: "Y",
      throughCurrentA: 629.8,
      umKv: 170,
      stepVoltageV: 1588,
      plusMinusSteps: 10,
      selectorSize: "D",
    },
    expectPrimary: "SHZVIII-1000Y/170D-12233W",
  },
  {
    id: "O06",
    source: "quote",
    tag: "min-adequate",
    note: "I=777 A > CM2 600; Ust=1986 V; Um 72.5 C as quoted.",
    input: {
      ...inTankVac,
      connection: "Y",
      throughCurrentA: 776.6,
      umKv: 72.5,
      stepVoltageV: 1986,
      plusMinusSteps: 10,
      selectorSize: "C",
    },
    expectPrimary: "SHZVIII-1000Y/72.5C-12233W",
  },
  {
    id: "O07",
    source: "quote",
    tag: "customer-specified",
    note:
      "I=388 A, Ust=1986 V (pitch 12). CV2 max 1500 V @ 12 contacts → CM2-500 is min-adequate. The buyer locked SHZV-600.",
    input: {
      ...inTankVac,
      connection: "Y",
      throughCurrentA: 388.3,
      umKv: 72.5,
      stepVoltageV: 1986,
      plusMinusSteps: 10,
      selectorSize: "C",
    },
    expectPrimary: "SHZVIII-600Y/72.5C-12233W",
  },
  {
    id: "O08",
    source: "quote",
    tag: "min-adequate",
    note: "Same transformer duty as 005 (later sheet).",
    input: {
      ...inTankVac,
      connection: "Y",
      throughCurrentA: 629.8,
      umKv: 170,
      stepVoltageV: 1588,
      plusMinusSteps: 10,
      selectorSize: "D",
    },
    expectPrimary: "SHZVIII-1000Y/170D-12233W",
  },
  {
    id: "O09",
    source: "quote",
    tag: "min-adequate",
    note: "On-tank lock. I=175 A, Ust=476 V. HWV III floor is 400 A.",
    input: {
      mounting: "on_tank",
      medium: "oil_vacuum",
      preferVacuum: true,
      phases: "III",
      connection: "Y",
      throughCurrentA: 175,
      umKv: 72.5,
      stepVoltageV: 476,
      regulation: "reversing",
      plusMinusSteps: 8,
      mdu: "none",
    },
    expectPrimary: "HWVIII-400Y/72.5-10193W",
  },
  {
    id: "O10",
    source: "quote",
    tag: "min-adequate",
    note:
      "Worksheet: 1360 A → Iᵤ 1500 (1360 > 1300×0.97). Ust=238 V. Grade C as quoted.",
    input: {
      ...inTankVac,
      connection: "Y",
      throughCurrentA: 1360,
      umKv: 72.5,
      stepVoltageV: 238,
      plusMinusSteps: 8,
      selectorSize: "C",
    },
    expectPrimary: "SHZVGIII-1500Y/72.5C-10193W",
  },

  // ── Signed OS (duty present) ──────────────────────────────────
  {
    id: "S01",
    source: "quote",
    tag: "customer-specified",
    note:
      "Imax 179.62 A / Ust 1624 V / Um 72.5 / ±8. Min-adequate is CV2-350; buyer locked CM2-500.",
    input: {
      ...inTankVac,
      connection: "Y",
      throughCurrentA: 179.62,
      umKv: 72.5,
      stepVoltageV: 1624,
      plusMinusSteps: 8,
      selectorSize: "B",
    },
    expectPrimary: "CM2III-500Y/72.5B-10193W",
  },
  {
    id: "S02",
    source: "quote",
    tag: "min-adequate",
    note:
      "Imax 376.6 A sits above 350×0.97 → CV2-600. ±9 mid1 → 10191W.",
    input: {
      ...inTankVac,
      connection: "Y",
      throughCurrentA: 376.6,
      umKv: 72.5,
      stepVoltageV: 1181.8,
      plusMinusSteps: 9,
      midPositions: 1,
    },
    expectPrimary: "CV2III-600Y/72.5-10191W",
  },
  {
    id: "S03",
    source: "quote",
    tag: "customer-specified",
    note:
      "Signed appendix is 72.5C (drawing filename 126C is not the contract). Imax 571 A fits CV2-600; buyer locked SHZV-1000.",
    input: {
      ...inTankVac,
      connection: "Y",
      throughCurrentA: 571,
      umKv: 72.5,
      stepVoltageV: 1624,
      plusMinusSteps: 8,
      selectorSize: "C",
    },
    expectPrimary: "SHZVIII-1000Y/72.5C-10193W",
  },
  {
    id: "S04",
    source: "quote",
    tag: "min-adequate",
    note:
      "27 positions exclude CV2 (max 23). 300 A / 40.5 / 202 V → oil CV-350, ±13 → 14271W.",
    input: {
      ...inTankOil,
      connection: "D",
      throughCurrentA: 300,
      umKv: 40.5,
      stepVoltageV: 202,
      plusMinusSteps: 13,
      midPositions: 1,
    },
    expectPrimary: "CVIII-350D/40.5-14271W",
  },
  {
    id: "S05",
    source: "quote",
    tag: "customer-specified",
    note:
      "400 A / 23 pos / 260 V. Vacuum min-adequate is CV2-600; buyer locked oil SV-500.",
    input: {
      ...inTankOil,
      connection: "D",
      throughCurrentA: 400,
      umKv: 40.5,
      stepVoltageV: 260,
      plusMinusSteps: 11,
      midPositions: 1,
    },
    expectPrimary: "SVIII-500D/40.5-12231W",
  },
  {
    id: "S06",
    source: "quote",
    tag: "customer-specified",
    note:
      "Imax 227 A / 257 V / 40.5 / ±8. Vacuum min-adequate is CV2-350; buyer locked oil CV.",
    input: {
      ...inTankOil,
      connection: "D",
      throughCurrentA: 227,
      umKv: 40.5,
      stepVoltageV: 257,
      plusMinusSteps: 8,
    },
    expectPrimary: "CVIII-350D/40.5-10193W",
  },

  ...QUOTE_REPLAY,
];

/** Skipped Qu-ET / OS rows — recorded so inventory does not invent duty. */
export const ORDER_REPLAY_SKIPPED: Array<{
  id: string;
  source: string;
  reason: string;
}> = [
  {
    id: "O11",
    source: "quote",
    reason:
      "QS table is catalogue max (2400 A / 4000 V) with no transformer MVA/kV/Ust. Signed OS 851-2533P01 is a scan; duty not recoverable without inventing Ust.",
  },
  {
    id: "O12",
    source: "quote",
    reason: "MDU-only (SHM-D for an existing CM). Selector does not pick drives.",
  },
  {
    id: "O13",
    source: "quote",
    reason:
      "WDLVIII-2000-145; no recoverable transformer Ust. Do not invent OCTC duty.",
  },
  ...QUOTE_REPLAY_SKIPPED,
];

export type { TypeParts } from "./parseType";
export { normalizeType, parseTypeString } from "./parseType";

/**
 * Criterion 2: family, phase, through-current rating, Y/D (when the type
 * includes it), Um, selector grade on combined types, tap code.
 * Single-phase strings omit Y/D after current (D after Um is grade).
 */
export function commercialMatch(
  actual: string,
  expected: string,
  mode: "full" | "family-i-um" = "full",
): boolean {
  const a = parseTypeString(actual);
  const e = parseTypeString(expected);
  if (!a || !e) return normalizeType(actual) === normalizeType(expected);
  if (a.family !== e.family) return false;
  if (a.phases !== e.phases) return false;
  if (a.currentA !== e.currentA) return false;
  if (e.connection && a.phases !== "I" && a.connection !== e.connection) {
    return false;
  }
  if (a.umKv !== e.umKv) return false;
  if (e.selectorSize && a.selectorSize !== e.selectorSize) return false;
  if (mode === "full" && e.tapCode && a.tapCode !== e.tapCode) return false;
  if (e.unitCount > 1 && a.unitCount !== e.unitCount) return false;
  return true;
}

export type ReplayRow = {
  id: string;
  source: string;
  tag: ReplayTag;
  expected: string;
  actualPrimary: string;
  next: string[];
  backup?: string;
  backupOk: boolean | null;
  pass: boolean;
};

export function runOrderReplay(): ReplayRow[] {
  return ORDER_REPLAY.map((c) => {
    const out = selectOltc(c.input);
    const models = out.results.map((r) => r.model);
    const actualPrimary = models[0] ?? "";
    const next = models.slice(1, 4);
    const mode = c.match ?? "full";
    const primaryOk =
      c.tag === "min-adequate"
        ? commercialMatch(actualPrimary, c.expectPrimary, mode)
        : models.some((m) => commercialMatch(m, c.expectPrimary, mode));
    let backupOk: boolean | null = null;
    if (c.expectBackup) {
      backupOk = next.some((m) => commercialMatch(m, c.expectBackup!));
    } else {
      backupOk = next.length > 0 || c.input.dutyKind === "octc";
    }
    return {
      id: c.id,
      source: c.source,
      tag: c.tag,
      expected: c.expectPrimary,
      actualPrimary,
      next,
      backup: c.expectBackup,
      backupOk,
      pass: Boolean(out.ok && primaryOk && backupOk),
    };
  });
}

export function replaySummary(rows: ReplayRow[] = runOrderReplay()) {
  return {
    total: rows.length,
    match: rows.filter((r) => r.tag === "min-adequate" && r.pass).length,
    eligibleDifferent: rows.filter(
      (r) => r.tag === "customer-specified" && r.pass,
    ).length,
    fail: rows.filter((r) => !r.pass).length,
    skip: ORDER_REPLAY_SKIPPED.length,
    engineBugFixed: 0,
  };
}

export function formatReplayMarkdown(rows: ReplayRow[]): string {
  const lines = [
    "# Order replay",
    "",
    "Shipped `selectOltc` on each QS/OS fixture.",
    "",
    "| id | tag | expected | #1 | next | pass |",
    "|---|---|---|---|---|---|",
  ];
  for (const r of rows) {
    const next = r.next.join(", ") || "—";
    lines.push(
      `| ${r.id} | ${r.tag} | \`${r.expected}\` | \`${r.actualPrimary}\` | ${next} | ${r.pass ? "pass" : "FAIL"} |`,
    );
  }
  const failed = rows.filter((r) => !r.pass);
  lines.push("");
  lines.push(
    failed.length
      ? `Failed: ${failed.map((r) => r.id).join(", ")}`
      : `All ${rows.length} replay rows passed.`,
  );
  return lines.join("\n") + "\n";
}
