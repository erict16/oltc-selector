/**
 * The page's stylesheet, kept in TypeScript: Tailwind's compiled reset and
 * utilities, then one sheet per area in cascade order. The site serves it as
 * /app.css (app/app.css/route.ts, a static file at build time);
 * scripts/pack-mcp.ts puts it in the offline MCP panel.
 *
 * lightningcss lowers and minifies it for the browsers Tailwind 4 targeted
 * (Safari 16.4, Chrome 111, Firefox 128): vendor prefixes such as
 * -webkit-mask-image and color-mix fallbacks, as the Tailwind build did.
 */
import { createHash } from "node:crypto";
import { Features, transform } from "lightningcss";
import { base } from "./base";
import { docs } from "./docs";
import { form } from "./form";
import { looks } from "./looks";
import { menu } from "./menu";
import { plugin } from "./plugin";
import { result } from "./result";
import { selector } from "./selector";
import { tailwind } from "./tailwind";
import { tokens } from "./tokens";
import { working } from "./working";

/** Every sheet in cascade order, as written. */
export const SHEETS = { tailwind, tokens, base, selector, menu, form, result, working, docs, plugin, looks };

const version = (major: number, minor: number) => (major << 16) | (minor << 8);

/** Lower and minify CSS for the supported browsers. */
export function buildCss(source: string): string {
  const out = transform({
    filename: "app.css",
    code: Buffer.from(source),
    minify: true,
    include: Features.Nesting | Features.MediaQueries,
    exclude: Features.LogicalProperties | Features.DirSelector | Features.LightDark,
    targets: { safari: version(16, 4), ios_saf: version(16, 4), firefox: version(128, 0), chrome: version(111, 0) },
  });
  return out.code.toString();
}

export const appCss = buildCss(Object.values(SHEETS).join("\n"));
/** Without the art styles, whose pictures and typefaces are files: the offline panel has no theme menu. */
export const plainCss = (): string => buildCss(Object.entries(SHEETS).filter(([name]) => name !== "looks").map(([, sheet]) => sheet).join("\n"));
/** Short content hash for the stylesheet link. */
export const appCssHash = createHash("sha256").update(appCss).digest("hex").slice(0, 10);
