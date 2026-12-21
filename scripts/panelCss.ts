/**
 * The page's CSS for the offline MCP App panel (scripts/pack-mcp.ts).
 *
 * The panel is one HTML string with no server behind it, so every url() in
 * its CSS must be a data: URL. The app CSS comes straight from app/styles
 * (no `next build` needed); IBM Plex is inlined from @fontsource under the
 * plain family names tokens.ts falls back to. 2026-12-21: the 3.5.3 panel
 * carried no fonts and drew type strings in SimSun on Chinese Windows.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { appCss } from "../app/styles";

/** Faces the panel must carry, and one Windows monospace fallback. */
const REQUIRED_FACES = ["IBM Plex Sans", "IBM Plex Mono"];
const WINDOWS_MONO = "Consolas";
/** As on the page (app/fonts.ts): Chinese comes from the system face. */
const SUBSETS = ["latin", "latin-ext", "vietnamese"];
const FONTS = [
  { pkg: "ibm-plex-sans", weights: [400, 500, 600, 700] },
  { pkg: "ibm-plex-mono", weights: [400, 500, 600] },
];

const FONT_FACE = /@font-face\s*\{[^}]*\}/g;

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

/** The panel's whole stylesheet: Plex faces, then the page CSS. Checked. */
export function panelCss(root: string): string {
  const css = `${plexFaces(root)}\n${appCss}`;
  checkPanelCss(css);
  return css;
}
