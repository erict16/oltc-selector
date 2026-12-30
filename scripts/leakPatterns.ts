/**
 * What must never be in this public repository or in a package (2026-12-30).
 * lib/noLeaks.test.ts runs it over every tracked text file, both pack scripts
 * over what they ship. Words are written as escapes or classes so that this
 * file does not contain them.
 */
export const LEAKS: ReadonlyArray<readonly [what: string, pattern: RegExp]> = [
  ["maker's name", /\u534e\u660e|hua[m]ing/i],
  // Capitals only: Next.js writes "hmr-refresh".
  ["maker's branch", /\bH[M][TR]\b/],
  ["maker's document number", /\bH[M]0\.\d{3}/],
  ["order serial", /\b[E]-[A-Z][A-Z0-9]{0,6}\d{6}\b/],
  ["order or purchase number", /\bP[O]\d{2}-\d|\b\d{3}-\d{4}P\d{2}\b/],
  ["order statistics", /\b\d+ (?:of|\/) \d+ (?:[a-z-]+ ){0,3}(?:sold|orders|sales|units|rows)\b|\b\d+ (?:sold|[O]S) rows\b|\b20\d\d (?:sales|shipments|orders)\b/i],
  ["order wording", /\b[a]s sold\b|\b(?:most|many|own|real) (?:sold )?order[s]\b|\border[s] (?:took|bought)\b|\u5df2\u552e|\u6210\u4ea4|\u51fa\u8d27|\u5b9e\u5355|\u4ef7\u76ee\u8868/i],
  ["path on a private machine", /\b[A-Z]:[\\/]+User[s][\\/]|(?<![\w.])\/User[s]\/[a-z]/],
];

/** The first leak in a text, or null. Embedded pictures and fonts are skipped. */
export function findLeak(text: string): string | null {
  const plain = text.replace(/base64,[A-Za-z0-9+/=\s]+/g, "base64,");
  for (const [what, pattern] of LEAKS) {
    const hit = pattern.exec(plain);
    if (hit) return `${what} (line ${plain.slice(0, hit.index).split("\n").length})`;
  }
  return null;
}
