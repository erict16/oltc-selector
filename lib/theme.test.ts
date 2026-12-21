import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { isThemePref, THEME_INIT, THEME_PREFS } from "./theme";

describe("theme", () => {
  it("knows the three choices", () => {
    expect(THEME_PREFS).toEqual(["system", "light", "dark"]);
    expect(isThemePref("dark")).toBe(true);
    expect(isThemePref("sepia")).toBe(false);
  });

  it("the head script sets the attribute before paint, address first", () => {
    const run = (search: string, stored: string | null, systemDark: boolean) => {
      const root = { dataset: {} as Record<string, string>, style: {} as Record<string, string> };
      const g = {
        location: { search },
        localStorage: { getItem: () => stored },
        matchMedia: () => ({ matches: systemDark }),
        window: { matchMedia: () => ({ matches: systemDark }) },
        document: { documentElement: root },
        URLSearchParams,
      };
      new Function(...Object.keys(g), THEME_INIT)(...Object.values(g));
      return root.dataset.theme;
    };
    expect(run("?theme=dark", "light", false)).toBe("dark");
    expect(run("", "light", true)).toBe("light");
    expect(run("", null, true)).toBe("dark");
    expect(run("", null, false)).toBe("light");
  });

  it("surfaces go through the theme roles, so dark mode reaches them", () => {
    const app = path.join(process.cwd(), "app");
    const entry = readFileSync(path.join(app, "globals.css"), "utf8");
    const sheets = Array.from(entry.matchAll(/@import\s+["'](\.\/[^"']+\.css)["']/g), ([, file]) =>
      readFileSync(path.join(app, file), "utf8"),
    );
    const css = [entry, ...sheets].join("\n");
    // A white card or menu must be var(--surface), not a fixed white.
    const fixed = css.split("\n").filter((l) => /^\s*background(-color)?:\s*#fff\b/.test(l));
    expect(fixed).toEqual([]);
    expect(css).toContain('html[data-theme="dark"]');
  });
});
