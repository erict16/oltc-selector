/**
 * Plain decimal numbers typed by people in six languages.
 * `,` and `，` are decimal points (vi / es / tr / id write 0,5), and so are
 * `。` and `．`: with a Chinese keyboard on, "31。5" came out as 315 (2026-12-31).
 * Full-width digits are read as digits.
 * `1,200` is ambiguous — 1.2 or 1200 — so it is refused, not guessed.
 * No hex, exponent, sign, or thousands separators.
 */
type DecimalParse =
  | { ok: true; value: number }
  | { ok: false; reason: "empty" | "invalid" | "ambiguous" };

/** Full-width digits and points, as a Chinese keyboard types them. */
const halfWidth = (raw: string): string =>
  raw.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[。．｡]/g, ".");

const GROUPED = /^\d{1,3}([,，]\d{3})+$/;
const PLAIN = /^\d*\.?\d*$/;

export function parseDecimal(raw: string): DecimalParse {
  const s = halfWidth(String(raw)).trim().replace(/\s+/g, "");
  if (!s) return { ok: false, reason: "empty" };
  if (GROUPED.test(s)) return { ok: false, reason: "ambiguous" };
  const t = s.replace(/[,，]/g, ".");
  if (!PLAIN.test(t) || t === ".") return { ok: false, reason: "invalid" };
  const n = Number(t);
  if (!Number.isFinite(n)) return { ok: false, reason: "invalid" };
  return { ok: true, value: n };
}

/**
 * Keystroke filter for a text field: keep the draft the person typed
 * (`1.`, `0,`) and report the number it holds so far, if any.
 * Null `draft` means reject the keystroke.
 */
export function decimalDraft(raw: string): {
  draft: string | null;
  value: number | null;
} {
  const d = halfWidth(raw).replace(/\s+/g, "").replace(/[,，]/g, ".");
  if (!PLAIN.test(d)) return { draft: null, value: null };
  if (d === "" || d === ".") return { draft: d, value: null };
  const n = Number(d);
  return Number.isFinite(n) ? { draft: d, value: n } : { draft: null, value: null };
}

/** What one of a pasted unit is in the unit of the box. */
const UNITS: Record<string, Record<string, number>> = {
  MVA: { mva: 1, kva: 1e-3, va: 1e-6 },
  A: { a: 1, ka: 1e3 },
  kV: { kv: 1, v: 1e-3 },
  V: { v: 1, kv: 1e3 },
  "%": { "%": 1 },
};

/**
 * Pasted text: "25 MVA", "38,5 kV" and "1.25%" keep their number and drop
 * the unit. In a box of a known `unit` another size of it is converted
 * (63000 kVA is 63 MVA, 110000 V is 110 kV) and another quantity is refused:
 * 0.35 kA went into the MVA box as 0.35 (2026-12-31). Typing stays strict
 * (decimalDraft). Null: not a number + unit.
 */
export function pastedDecimal(raw: string, unit?: string): { draft: string; value: number } | null {
  const m = halfWidth(raw).trim().match(/^([\d.,，\s]*\d[\d.,，]*)\s*([A-Za-zΩ]{1,4}|%)?$/);
  if (!m) return null;
  const d = decimalDraft(m[1]!);
  if (d.draft == null || d.value == null) return null;
  const known = unit ? UNITS[unit] : undefined;
  const times = !known || !m[2] ? 1 : known[m[2].toLowerCase()];
  if (times == null) return null;
  if (times === 1) return { draft: d.draft, value: d.value };
  const value = Number((d.value * times).toPrecision(12));
  return { draft: String(value), value };
}
