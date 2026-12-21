import katex from "katex";
import type { FormulaStep } from "./working";

export function tex(s: string): string {
  return katex.renderToString(s, {
    throwOnError: false,
    strict: "ignore",
    output: "htmlAndMathml",
    trust: (c) => c.command === "\\htmlClass",
  });
}

/**
 * One line, as written by hand: formula = figures = result. Inline mode in
 * display style, so fractions keep their size and a chain too long for the
 * column breaks after an = sign instead of running off.
 */
export function chain(s: FormulaStep): string {
  if (s.equation) return "\\displaystyle " + s.equation;
  const rhs = s.rhs ?? [];
  // Each term in braces: a line may break after an = sign only, never inside a term.
  const terms = rhs.map((x, i) => (i === rhs.length - 1 ? `\\htmlClass{wk-res}{${x}}` : `{${x}}`));
  return `\\displaystyle {${s.lhs}} = ${terms.join(" = ")}`;
}
