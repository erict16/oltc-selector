import { describe, expect, it } from "vitest";
import { SHEETS } from "../app/styles";
import { checkPanelCss, panelCss } from "../scripts/panelCss";

const face = (family: string, src: string) => `@font-face{font-family:${family};font-weight:400;src:url(${src}) format("woff2")}`;
const katex = ["KaTeX_Main", "KaTeX_Math", "KaTeX_Size1"].map((f) => face(f, "data:x")).join("");
const tokens = `:root{--font-mono:"IBM Plex Mono","JetBrains Mono","Cascadia Mono",Consolas,monospace}`;

describe("MCP panel CSS", () => {
  it("carries every Plex face as data and the page CSS, with nothing linked", () => {
    const css = panelCss(process.cwd());
    const faces = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];
    // Sans 400–700 and Mono 400–600, each in Latin, Latin Extended and Vietnamese.
    expect(faces.filter((f) => f.includes("IBM Plex Sans"))).toHaveLength(12);
    expect(faces.filter((f) => f.includes("IBM Plex Mono"))).toHaveLength(9);
    const plex = faces.filter((f) => f.includes("IBM Plex"));
    expect(plex.every((f) => /unicode-range/.test(f) && f.includes("data:font/woff2;base64,"))).toBe(true);
    expect(css).toContain(".plugin-swell");
  });

  it("carries KaTeX's stylesheet and the faces the formulas use, as data", () => {
    const css = panelCss(process.cwd());
    const faces = (css.match(/@font-face\s*\{[^}]*\}/g) ?? []).filter((f) => f.includes("KaTeX_"));
    expect(faces).toHaveLength(9);
    expect(faces.every((f) => f.includes("data:font/woff2;base64,"))).toBe(true);
    expect(css).toContain(".katex .katex-mathml");
  });

  it("refuses a panel without the fonts (the 3.5.3 panel drew type strings in SimSun)", () => {
    expect(() => checkPanelCss(tokens)).toThrow(/no @font-face for IBM Plex Sans/);
    expect(() => checkPanelCss("")).toThrow(/no page CSS/);
    const noKatex = face("IBM Plex Sans", "data:x") + face("IBM Plex Mono", "data:x") + tokens;
    expect(() => checkPanelCss(noKatex)).toThrow(/no @font-face for KaTeX_Main/);
  });

  it("refuses a font left as a link and a mono stack with no Windows fallback", () => {
    const linked = face("IBM Plex Sans", "/_next/s.woff2") + face("IBM Plex Mono", "data:x") + katex + tokens;
    expect(() => checkPanelCss(linked)).toThrow(/offline panel cannot load/);
    const noFallback = face("IBM Plex Sans", "data:x") + face("IBM Plex Mono", "data:x") + katex + `:root{--font-mono:"IBM Plex Mono",monospace}`;
    expect(() => checkPanelCss(noFallback)).toThrow(/no Consolas fallback/);
  });

  it("the page's own --font-mono has the Windows fallback", () => {
    expect(/--font-mono:([^;]*);/.exec(SHEETS.tokens)?.[1]).toContain("Consolas");
  });
});
