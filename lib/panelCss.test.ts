import { mkdirSync, mkdtempSync, readFileSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { checkPanelCss, inlineFonts, panelCss } from "../scripts/panelCss";

const face = (family: string, file: string) =>
  `@font-face{font-family:${family};font-weight:400;src:url(/_next/static/media/${file}) format("woff2")}`;
const tokens = `:root{--font-mono:"IBM Plex Mono","JetBrains Mono","Cascadia Mono",Consolas,monospace}`;

/** A fake `next build` output: CSS plus the font files it names. */
function fakeOut(css: string, fonts: string[]) {
  const root = mkdtempSync(path.join(tmpdir(), "oltc-panel-"));
  const out = path.join(root, "out");
  mkdirSync(path.join(out, "_next", "static", "css"), { recursive: true });
  mkdirSync(path.join(out, "_next", "static", "media"), { recursive: true });
  for (const f of fonts) writeFileSync(path.join(out, "_next", "static", "media", f), Buffer.from(f));
  writeFileSync(path.join(out, "_next", "static", "css", "a.css"), css);
  return { root, out, media: path.join(out, "_next", "static", "media") };
}

describe("MCP panel CSS", () => {
  it("inlines IBM Plex, drops KaTeX faces and passes the check", () => {
    const css = [face("IBM Plex Sans", "sans.woff2"), face("IBM Plex Mono", "mono.woff2"), face("KaTeX_Main", "k.woff2"), tokens].join("");
    const { root, out } = fakeOut(css, ["sans.woff2", "mono.woff2"]);
    const result = panelCss(root, out);
    expect(result).toContain(`url(data:font/woff2;base64,${Buffer.from("mono.woff2").toString("base64")})`);
    expect(result).not.toContain("KaTeX_Main");
    expect(result).not.toContain("/_next/");
  });

  it("finds fonts under a base path (the OLTC_EMBED build)", () => {
    const { media } = fakeOut("", ["mono.woff2"]);
    const css = `@font-face{font-family:IBM Plex Mono;src:url(/oltc-selector/_next/static/media/mono.woff2) format("woff2")}`;
    expect(inlineFonts(css, media)).toContain("data:font/woff2;base64,");
  });

  it("refuses a panel without the fonts (the 3.5.3 panel drew type strings in SimSun)", () => {
    expect(() => checkPanelCss(tokens)).toThrow(/no @font-face for IBM Plex Sans/);
    expect(() => checkPanelCss("")).toThrow(/no page CSS/);
  });

  it("refuses a font left as a link, a missing font file, and no Windows fallback", () => {
    const linked = face("IBM Plex Sans", "s.woff2") + face("IBM Plex Mono", "m.woff2") + tokens;
    expect(() => checkPanelCss(linked)).toThrow(/offline panel cannot load/);
    const { media } = fakeOut("", []);
    expect(() => inlineFonts(face("IBM Plex Mono", "gone.woff2"), media)).toThrow(/gone\.woff2 is not in/);
    const noFallback = `@font-face{font-family:IBM Plex Sans;src:url(data:x)}@font-face{font-family:IBM Plex Mono;src:url(data:x)}:root{--font-mono:"IBM Plex Mono",monospace}`;
    expect(() => checkPanelCss(noFallback)).toThrow(/no Consolas fallback/);
  });

  it("refuses an out/ build older than the page's styles", () => {
    const css = face("IBM Plex Sans", "s.woff2") + face("IBM Plex Mono", "m.woff2") + tokens;
    const { root, out } = fakeOut(css, ["s.woff2", "m.woff2"]);
    mkdirSync(path.join(root, "app"));
    const style = path.join(root, "app", "x.css");
    writeFileSync(style, "");
    const old = new Date(Date.now() - 60_000);
    utimesSync(path.join(out, "_next", "static", "css", "a.css"), old, old);
    expect(() => panelCss(root, out)).toThrow(/app[\\/]x\.css is newer/);
    expect(() => panelCss(root, path.join(root, "missing"))).toThrow(/run `npm run build` first/);
  });

  it("the page's own --font-mono has the Windows fallback", () => {
    const tokensCss = readFileSync(path.join(process.cwd(), "app", "styles", "tokens.css"), "utf8");
    expect(/--font-mono:([^;]*);/.exec(tokensCss)?.[1]).toContain("Consolas");
  });
});
