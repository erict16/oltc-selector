import { describe, expect, it } from "vitest";
import { SHEETS } from "../app/styles";
import { isThemePref, LOOK_SCHEME, LOOKS, lookOf, THEME_BAR, THEME_INIT } from "./theme";

const roles = (css: string) => Object.fromEntries([...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
const block = (look: string) => roles(SHEETS.looks.match(new RegExp(`html\\[data-look="${look}"\\] \\{\\n([^}]*?)\\}`))![1]!);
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

  it.each(LOOKS)("%s still reads on a phone, where the thinner glass lets the strongest shark through", (look) => {
    const c = block(look);
    const thin = SHEETS.looks.slice(SHEETS.looks.indexOf("@media (max-width: 1023px)"));
    const [, r, g, b, a, dim] = thin.match(new RegExp(`data-look="${look}"\\] \\{ --glass: rgb\\((\\d+) (\\d+) (\\d+) / ([\\d.]+)\\); --glass-blur: blur\\([\\d.]+px\\) brightness\\(([\\d.]+)\\)`))!.map(Number);
    // The tiles of components/DeepSea.tsx: the lightest on black, the darkest on paper.
    const tile = look === "pixel" ? [177, 187, 206] : [86, 95, 120];
    const ground = "#" + [r!, g!, b!].map((v, i) => Math.round(v * a! + Math.min(255, tile[i]! * dim!) * (1 - a!)).toString(16).padStart(2, "0")).join("");
    for (const text of ["--color-ink", "--color-ink-2", "--color-muted", "--color-ok", "--color-warn", "--color-danger"]) {
      expect(contrast(c[text]!, ground), `${text} on ${ground}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("each has a colour for the browser bar and needs no file", () => {
    for (const look of LOOKS) expect(THEME_BAR[look]).toMatch(/^#[0-9a-f]{6}$/);
    expect(SHEETS.looks).not.toContain("url(");
  });

  it("the head script draws a stored look before paint, also in the Harness panel", () => {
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
    expect(run("?theme=dark", "pixel-light")).toEqual(["light", "pixel-light"]);
    expect(run("?theme=light", null)).toEqual(["light", null]);
    // The three art styles that came before the seas fall back to the system.
    expect(run("", "gogh")).toEqual(["dark", null]);
    expect(run("", "toString")).toEqual(["dark", null]);
    expect(isThemePref("pixel-light")).toBe(true);
    expect(lookOf("dark")).toBeNull();
  });
});
