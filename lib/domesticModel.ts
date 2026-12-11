/**
 * Export and domestic (Chinese brochure) names of one type (#110).
 * Brochure prefixes: CV2→VCV-G, CM2→VCM, SHZVG→CHVT (the 1300 A class).
 * SHZV Chinese books still print SHZV. Do not rename that prefix to CHVT.
 * The prefixes live on the series in `catalog.ts` (`domesticCode`). The
 * engine works on export codes; the web page, the CLI (`--naming`) and the
 * MCP (`naming`) turn them into the domestic spelling here, and read either.
 */
import { SERIES } from "./catalog";

export type Naming = "export" | "domestic";

export function isNaming(v: unknown): v is Naming {
  return v === "export" || v === "domestic";
}

/** export code → domestic code, longest first so SHZVG wins over SHZV. */
const PAIRS: ReadonlyArray<readonly [string, string]> = SERIES.filter((s) => s.domesticCode)
  .map((s) => [s.code, s.domesticCode!] as const)
  .sort((a, b) => b[0].length - a[0].length);

const LEAD = /^(?:(\d+)([x×]))?([A-Z][A-Z0-9-]*?)(III|II|I)(?=\d|\/|-)/;

/** Domestic names come in "domestic", or "zh" from older callers. */
function domestic(naming: Naming | string): boolean {
  return naming === "domestic" || naming === "zh";
}

function swapLead(model: string, from: 0 | 1): string {
  const m = LEAD.exec(model);
  if (!m) return model;
  const hit = PAIRS.find((p) => p[from] === m[3]);
  if (!hit) return model;
  const count = (m[1] ?? "") + (m[2] ?? "");
  return count + hit[from === 0 ? 1 : 0] + m[4] + model.slice(m[0].length);
}

/** The domestic spelling; a type with no domestic name comes back as it is. */
export function toDomestic(model: string): string {
  return swapLead(model, 0);
}

/** The export spelling of a type written either way. */
export function toExport(model: string): string {
  return swapLead(model, 1);
}

/** The type as this naming spells it. */
export function displayModel(model: string, naming: Naming | string): string {
  return domestic(naming) ? toDomestic(model) : model;
}

/** Both names of a type; domestic is null when the family has no other name. */
export function bothNames(model: string): { modelExport: string; modelDomestic: string | null } {
  const modelExport = toExport(model);
  const d = toDomestic(modelExport);
  return { modelExport, modelDomestic: d === modelExport ? null : d };
}

/** True when this type has a domestic name that differs. */
export function hasDomesticName(model: string): boolean {
  return bothNames(model).modelDomestic != null;
}

const NOTE_FAMILY = new RegExp(
  `(?<![A-Za-z0-9])(${PAIRS.map((p) => p[0]).join("|")})(?=(?:III|II|I)?(?![A-Za-z0-9]))`,
  "g",
);

/**
 * A note names families as the type above it does
 * (2026-11-11: the card read VCV-G while its notes said CV2).
 */
export function displayNote(text: string, naming: Naming | string): string {
  if (!domestic(naming)) return text;
  return text.replace(NOTE_FAMILY, (code) => PAIRS.find((p) => p[0] === code)?.[1] ?? code);
}
