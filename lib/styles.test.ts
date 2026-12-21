import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { appCss, SHEETS } from "../app/styles";

/** Every .tsx under a folder. */
function tsx(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? tsx(p) : p.endsWith(".tsx") ? [p] : [];
  });
}

/** The class names a className attribute spells out as literals. */
function classTokens(source: string): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(/className=(?:"([^"]*)"|\{)/g)) {
    if (m[1] !== undefined) {
      out.push(...m[1].split(/\s+/));
      continue;
    }
    // Up to the matching brace: the string literals and template text inside.
    let depth = 1;
    let i = m.index! + m[0].length;
    const start = i;
    while (depth > 0 && i < source.length) {
      if (source[i] === "{") depth++;
      else if (source[i] === "}") depth--;
      i++;
    }
    const expr = source.slice(start, i - 1);
    for (const s of expr.matchAll(/"([^"]*)"|`([^`]*)`/g)) {
      const text = (s[1] ?? s[2]).replace(/\$\{[^}]*\}/g, " ");
      out.push(...text.split(/\s+/));
    }
  }
  // camelCase words are values compared in the expression, not classes.
  return out.filter((t) => /^[a-z!-][\w:./[\]()%#,!-]*$/i.test(t) && !t.endsWith("-") && !/[a-z][A-Z]/.test(t));
}

/** Class selectors the stylesheet defines, CSS escapes undone. */
function definedClasses(css: string): Set<string> {
  const set = new Set<string>();
  for (const m of css.matchAll(/\.((?:\\.|[\w-])+)/g)) set.add(m[1].replace(/\\(.)/g, "$1"));
  return set;
}

describe("styles", () => {
  it("every class a component names is drawn by the stylesheet (no Tailwind build behind it)", () => {
    const defined = definedClasses(Object.values(SHEETS).join("\n"));
    const root = process.cwd();
    const missing = [...tsx(path.join(root, "components")), ...tsx(path.join(root, "app"))].flatMap((f) =>
      classTokens(readFileSync(f, "utf8"))
        .filter((t) => !defined.has(t))
        .map((t) => `${path.relative(root, f)}: ${t}`),
    );
    expect([...new Set(missing)]).toEqual([]);
  });

  it("builds minified, with prefixes for older Safari", () => {
    expect(appCss.length).toBeGreaterThan(50_000);
    expect(appCss).not.toMatch(/\n\s+/);
    expect(appCss).toContain("-webkit-mask-image");
  });
});
