import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SHEETS } from "../app/styles";
import { lookChars } from "./lookChars";
import { isThemePref, LOOK_SCHEME, LOOKS, lookOf, THEME_BAR, THEME_INIT } from "./theme";

const root = path.resolve(import.meta.dirname, "..");
const roles = (css: string) => Object.fromEntries([...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
const block = (look: string) => roles(SHEETS.looks.match(new RegExp(`html\\[data-look="${look}"\\] \\{\\n([^}]*?)(?=  --(?:font-sans|brush|canvas|glass))`))![1]!);
/** What the dark theme gives a value is what a look must give one too. */
const wanted = Object.keys(roles(SHEETS.tokens.slice(SHEETS.tokens.indexOf('html[data-theme="dark"] {')))).filter((r) => r !== "--shadow-control");

const lum = (hex: string) => {
  const h = hex.length === 4 ? hex.replace(/[^#]/g, "$&$&") : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};

describe("looks", () => {
  it.each(LOOKS)("%s sets every role the dark theme sets", (look) => {
    const has = block(look);
    expect(wanted.filter((r) => !(r in has))).toEqual([]);
  });

  it.each(LOOKS)("%s reads: 4.5 for text on every ground, 3 for icons and bars", (look) => {
    const c = block(look);
    const low: string[] = [];
    for (const ground of ["--surface", "--surface-2", "--color-paper"]) {
      for (const text of ["--color-ink", "--color-ink-2", "--color-muted", "--color-accent", "--color-ok", "--color-warn", "--color-danger"]) {
        const r = contrast(c[text]!, c[ground]!);
        if (r < 4.5) low.push(`${text} on ${ground} ${r.toFixed(2)}`);
      }
    }
    for (const mark of ["--icon-soft", "--bar-fill"]) {
      const r = contrast(c[mark]!, c["--surface"]!);
      if (r < 3) low.push(`${mark} ${r.toFixed(2)}`);
    }
    if (contrast(c["--color-accent-ink"]!, c["--color-accent"]!) < 4.5) low.push("accent-ink");
    if (contrast(c["--on-ink"]!, c["--color-ink"]!) < 4.5) low.push("on-ink");
    expect(low).toEqual([]);
  });

  it("each has a colour for the browser bar, and its files are there", () => {
    for (const look of LOOKS) expect(THEME_BAR[look]).toMatch(/^#[0-9a-f]{6}$/);
    const files = [...SHEETS.looks.matchAll(/url\("(looks\/[^"]+)"\)/g)].map((m) => m[1]!);
    // The pixel look draws its own backdrop and keeps the page's typeface.
    expect(files.length).toBeGreaterThanOrEqual((LOOKS.length - 1) * 2);
    for (const f of files) expect(existsSync(path.join(root, "public", f)), f).toBe(true);
  });

  it("the typefaces hold every character the pages use (else: npm run gen:looks)", () => {
    const cut = new Set(readFileSync(path.join(root, "public/looks/chars.txt"), "utf8"));
    expect([...lookChars(root)].filter((c) => !cut.has(c)).join("")).toBe("");
  });

  it("the head script draws a stored look before paint; the address wins", () => {
    const run = (search: string, stored: string | null) => {
      const root = { dataset: {} as Record<string, string>, style: {} as Record<string, string> };
      const g = {
        location: { search }, localStorage: { getItem: () => stored }, matchMedia: () => ({ matches: true }),
        window: { matchMedia: () => ({ matches: true }) }, document: { documentElement: root }, URLSearchParams,
      };
      new Function(...Object.keys(g), THEME_INIT)(...Object.values(g));
      return [root.dataset.theme, root.dataset.look ?? null];
    };
    for (const look of LOOKS) expect(run("", look)).toEqual([LOOK_SCHEME[look], look]);
    expect(run("?theme=dark", "ink")).toEqual(["dark", null]);
    expect(run("", "toString")).toEqual(["dark", null]);
    expect(isThemePref("ink")).toBe(true);
    expect(lookOf("dark")).toBeNull();
  });
});
