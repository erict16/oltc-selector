/**
 * The page's CSS for the offline MCP App panel (scripts/pack-mcp.ts).
 *
 * The panel is one HTML string with no server behind it, so every url() in
 * its CSS must be a data: URL. IBM Plex is inlined from out/_next/static/media
 * (2026-12-21: stripping every @font-face left type strings in SimSun on
 * Chinese Windows, with wide gaps after the decimal point). KaTeX's faces stay
 * out: the panel draws formulas as MathML.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

/** Faces the panel must carry, and one Windows monospace fallback. */
const REQUIRED_FACES = ["IBM Plex Sans", "IBM Plex Mono"];
const WINDOWS_MONO = "Consolas";

const FONT_FACE = /@font-face\{[^}]*\}/g;

/** Every file under a folder whose name passes `keep`. */
function files(dir: string, keep: (f: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? files(p, keep) : keep(f) ? [p] : [];
  });
}

const MIME: Record<string, string> = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", svg: "image/svg+xml", png: "image/png", webp: "image/webp" };

/** Drop KaTeX's faces, then inline every file a url() names (fonts, masks). */
export function inlineFonts(css: string, mediaDir: string): string {
  const noKatex = css.replace(FONT_FACE, (face) => (/font-family:\s*["']?KaTeX_/.test(face) ? "" : face));
  return noKatex.replace(/url\(\s*["']?([^"')]+)["']?\s*\)/g, (whole, url: string) => {
    if (url.startsWith("data:") || url.startsWith("#")) return whole;
    // The plain and OLTC_EMBED builds differ only in the base path.
    const file = path.join(mediaDir, path.basename(url.split(/[?#]/)[0]));
    if (!existsSync(file)) throw new Error(`pack: ${url} is not in ${mediaDir}`);
    const mime = MIME[path.extname(file).slice(1)];
    if (!mime) throw new Error(`pack: no MIME type for ${url}`);
    return `url(data:${mime};base64,${readFileSync(file).toString("base64")})`;
  });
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

/**
 * Read the exported page's CSS from `outDir` (a `next build`), inline its
 * fonts and check it. Throws when the build is missing or older than the
 * styles and components in `root`, so a stale or empty panel never ships.
 */
export function panelCss(root: string, outDir = path.join(root, "out")): string {
  const cssDir = path.join(outDir, "_next", "static", "css");
  const cssFiles = files(cssDir, (f) => f.endsWith(".css"));
  if (cssFiles.length === 0) throw new Error(`pack: no page CSS in ${cssDir}; run \`npm run build\` first`);
  const built = Math.min(...cssFiles.map((f) => statSync(f).mtimeMs));
  const sources = ["app", "components"].flatMap((d) => files(path.join(root, d), (f) => /\.(css|tsx)$/.test(f)));
  const newest = sources.reduce((a, f) => (statSync(f).mtimeMs > statSync(a).mtimeMs ? f : a), sources[0]);
  if (newest && statSync(newest).mtimeMs > built) {
    throw new Error(`pack: ${path.relative(root, newest)} is newer than the page CSS in out/; run \`npm run build\` first`);
  }
  const css = inlineFonts(cssFiles.map((f) => readFileSync(f, "utf8")).join("\n"), path.join(outDir, "_next", "static", "media"));
  checkPanelCss(css);
  return css;
}
