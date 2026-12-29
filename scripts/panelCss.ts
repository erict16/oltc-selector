/**
 * The page's CSS for the offline MCP App panel (scripts/pack-mcp.ts).
 *
 * The panel is one HTML string with no server behind it, so every url() in
 * its CSS must be a data: URL. The app CSS comes straight from app/styles
 * (no `next build` needed); IBM Plex is inlined from @fontsource under the
 * plain family names tokens.ts falls back to. 2026-12-21: the 3.5.3 panel
 * carried no fonts and drew type strings in SimSun on Chinese Windows.
 * KaTeX's stylesheet and the faces our formulas use come in the same way, so
 * 计算过程 looks as on the page: the host's own MathML had no math font in
 * some agents (sans digits, a radical with no bar; Eric 2026-12-21).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { plainCss } from "../app/styles";

/** Faces the panel must carry, and one Windows monospace fallback. */
const REQUIRED_FACES = ["IBM Plex Sans", "IBM Plex Mono", "KaTeX_Main", "KaTeX_Math", "KaTeX_Size1"];
const WINDOWS_MONO = "Consolas";
/** As on the page (app/fonts.ts): Chinese comes from the system face. */
const SUBSETS = ["latin", "latin-ext", "vietnamese"];
const FONTS = [
  { pkg: "ibm-plex-sans", weights: [400, 500, 600, 700] },
  { pkg: "ibm-plex-mono", weights: [400, 500, 600] },
];

const FONT_FACE = /@font-face\s*\{[^}]*\}/g;

/** KaTeX faces the 计算过程 formulas draw with; the rest (Fraktur, Script...) stay out. */
const KATEX_FACES = ["AMS-Regular", "Main-Regular", "Main-Bold", "Main-Italic", "Math-Italic", "Size1-Regular", "Size2-Regular", "Size3-Regular", "Size4-Regular"];

/** KaTeX's stylesheet with its used faces as data URLs and the others dropped. */
export function katexCss(root: string): string {
  const dir = path.join(root, "node_modules", "katex", "dist");
  return readFileSync(path.join(dir, "katex.min.css"), "utf8").replace(FONT_FACE, (face) => {
    const name = /url\(fonts\/KaTeX_([\w-]+)\.woff2\)/.exec(face)?.[1];
    if (!name || !KATEX_FACES.includes(name)) return "";
    const data = readFileSync(path.join(dir, "fonts", `KaTeX_${name}.woff2`)).toString("base64");
    return face.replace(/src:[^}]*/, `src:url(data:font/woff2;base64,${data}) format("woff2")`);
  });
}

/** @font-face rules for the page's Plex subsets, each file as a data URL. */
export function plexFaces(root: string): string {
  return FONTS.flatMap(({ pkg, weights }) =>
    weights.flatMap((w) => {
      const dir = path.join(root, "node_modules", "@fontsource", pkg);
      const sheet = readFileSync(path.join(dir, `${w}.css`), "utf8");
      return SUBSETS.map((subset) => {
        const name = `${pkg}-${subset}-${w}-normal`;
        const face = new RegExp(`/\\* ${name} \\*/\\s*(@font-face\\s*\\{[^}]*\\})`).exec(sheet)?.[1];
        if (!face) throw new Error(`pack: no ${name} face in @fontsource/${pkg}/${w}.css`);
        const file = path.join(dir, "files", `${name}.woff2`);
        const data = `url(data:font/woff2;base64,${readFileSync(file).toString("base64")}) format("woff2")`;
        return face.replace(/src:[^;]*;/, `src: ${data};`);
      });
    }),
  ).join("\n");
}

/** Throws unless the panel CSS can draw the page's faces with nothing beside it. */
export function checkPanelCss(css: string): void {
  if (!css.trim()) throw new Error("pack: the panel has no page CSS");
  for (const family of REQUIRED_FACES) {
    const faces = (css.match(FONT_FACE) ?? []).filter((f) => f.includes(family));
    if (faces.length === 0) throw new Error(`pack: the panel has no @font-face for ${family}`);
  }
  const outside = /url\(\s*["']?(?!data:|#)([^"')]+)/.exec(css);
  if (outside) throw new Error(`pack: the panel CSS points at ${outside[1]}, which an offline panel cannot load`);
  const mono = /--font-mono:([^;}]*)/.exec(css)?.[1] ?? "";
  if (!mono.includes(WINDOWS_MONO)) {
    throw new Error(`pack: --font-mono has no ${WINDOWS_MONO} fallback (Chinese Windows would draw type strings in SimSun)`);
  }
}

/** The panel's whole stylesheet: Plex faces, the page CSS, then KaTeX's (as on the page). Checked. */
export function panelCss(root: string): string {
  const css = `${plexFaces(root)}\n${plainCss()}\n${katexCss(root)}`;
  checkPanelCss(css);
  return css;
}
