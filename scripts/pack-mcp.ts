/**
 * Bundle the plugin MCP runtime into pack/ for npm publish.
 * Must not include list RMB, coefficients, or quote fixtures.
 */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build, buildSync } from "esbuild";
import { MARKET_ENTRIES } from "./oltc-setup";
import { panelCss } from "./panelCss";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// OLTC_PACK_DIR: lib/packAudit.test.ts packs into a temp folder, so a test
// run never overwrites the pack/ that `npm publish ./pack` sends.
const packDir = process.env.OLTC_PACK_DIR ? path.resolve(process.env.OLTC_PACK_DIR) : path.join(root, "pack");
// Only that test may pack without the page CSS (CI tests run before the build).
const testPack = process.env.OLTC_PACK_TEST === "1" && Boolean(process.env.OLTC_PACK_DIR);
const binDir = path.join(packDir, "bin");

const FORBIDDEN = [
  "listRmb",
  "basePrices.data.json",
  "coefficients.ts",
  "quoteCases",
  "FOB Shanghai",
  "vietnam\": 1.1",
];

// No rm of pack/: a stray shell sitting in it (CWD lock) makes the delete
// fail with EPERM on Windows. The file set is fixed, so overwrite in place.
mkdirSync(binDir, { recursive: true });

// JS API, not the bin shim: on Unix the postinstall replaces
// node_modules/esbuild/bin/esbuild with the native binary, so
// `node .../bin/esbuild` crashes there (ELF is not JS).
// Bundle the standalone MCP runtime for Node.js 20+.
/** Build the offline single-file HTML for the MCP App side panel. */
async function buildPanelHtml() {
  // Page CSS with IBM Plex inlined; throws when out/ is missing or stale.
  const appCss = testPack ? "" : panelCss(root);
  const panelRes = await build({
    entryPoints: [path.join(root, "scripts", "mcp-panel.tsx")],
    bundle: true,
    platform: "browser",
    format: "iife",
    target: "es2020",
    jsx: "automatic",
    minify: true,
    write: false,
    define: {
      "process.env.NEXT_PUBLIC_EMBED": '"1"',
      "process.env.NEXT_PUBLIC_BASE_PATH": '""',
      "process.env.NODE_ENV": '"production"',
      "process.env.OLTC_MATHML": '"1"',
    },
    plugins: [
      {
        // KaTeX's stylesheet and fonts stay out of the offline panel (MathML there).
        name: "no-katex-css",
        setup(build) {
          build.onResolve({ filter: /^katex\/dist\/katex(\.min)?\.css$/ }, () => ({ path: "katex-css", namespace: "empty-css" }));
          build.onLoad({ filter: /.*/, namespace: "empty-css" }, () => ({ contents: "", loader: "js" }));
        },
      },
      {
        name: "next-link-shim",
        setup(build) {
          build.onResolve({ filter: /^next\/link$/ }, () => ({ path: "next-link-shim", namespace: "shim" }));
          build.onLoad({ filter: /.*/, namespace: "shim" }, () => ({
            contents: `import { createElement } from "react"; export default function Link({ href, children, ...rest }) { return createElement("a", { href, target: "_blank", rel: "noreferrer", ...rest }, children); }`,
            loader: "js",
            resolveDir: root,
          }));
        },
      },
    ],
  });
  const panelJs = panelRes.outputFiles[0].text;
  const barCss = `html,body{height:100%;margin:0;overflow:hidden}
#root{height:100%}
.mcp-panel-wrap{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;background:var(--bg,var(--color-background-primary,#fff))}
.mcp-panel-bar{display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid var(--border,var(--color-border-primary,#e5e7eb));background:var(--surface,var(--color-background-secondary,#f9fafb));flex-shrink:0}
.mcp-panel-model{font-family:var(--font-mono,"Cascadia Mono",Consolas,ui-monospace,monospace);font-size:12px;font-weight:600;color:var(--ink,var(--color-text-primary,#1f1f1f));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mcp-panel-note{font-size:12px;color:var(--muted,var(--color-text-tertiary,#6b7280))}
.mcp-panel-send{margin-left:auto;font:inherit;font-size:12px;padding:4px 10px;border-radius:6px;border:1px solid var(--border,var(--color-border-primary,#d1d5db));background:var(--surface,var(--color-background-primary,#fff));color:var(--ink,var(--color-text-primary,#1f1f1f));cursor:pointer;flex-shrink:0}
.mcp-panel-send:hover{opacity:.85}
.mcp-panel-send:disabled{opacity:.6;cursor:default}
.mcp-panel-body{position:relative;flex:1;min-height:0;overflow:auto}`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>OLTC Selector</title>
<style>${appCss}\n${barCss}</style>
</head>
<body>
<div id="root"></div>
<script>${panelJs.replace(/<\/script>/gi, "<\\/script>")}</script>
</body>
</html>`;
}

const panelHtml = await buildPanelHtml();

{
  const entry = "oltc-mcp.ts";
  const file = "oltc-mcp.js";
  const outFile = path.join(binDir, file);
  buildSync({
    entryPoints: [path.join(root, "scripts", entry)],
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node20",
    outfile: outFile,
    // The panel once, in the banner: a define of the string itself is pasted at
    // every use in lib/mcp.ts (twice), doubling the inlined fonts.
    define: { __MCP_PANEL_HTML__: "__oltcPanelHtml" },
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);\nconst __oltcPanelHtml = ' + JSON.stringify(panelHtml) + ";" },
    legalComments: "none",
  });

  let bundled = readFileSync(outFile, "utf8");
  if (!bundled.startsWith("#!")) {
    bundled = "#!/usr/bin/env node\n" + bundled;
    writeFileSync(outFile, bundled);
  }
  const panels = bundled.split("<title>OLTC Selector</title>").length - 1;
  if (panels !== 1) throw new Error(`pack: ${file} holds the panel ${panels} times, not once`);
  for (const needle of FORBIDDEN) {
    if (bundled.includes(needle)) {
      throw new Error(`pack leak: bundled ${file} contains ${needle}`);
    }
  }
}

// One version number: lib/appVersion.ts. The agent skill is a separate repo
// (private) and must pin this same number.
const versionMatch = /APP_VERSION = "(\d+\.\d+\.\d+)"/.exec(
  readFileSync(path.join(root, "lib", "appVersion.ts"), "utf8"),
);
if (!versionMatch) throw new Error("pack: APP_VERSION not found in lib/appVersion.ts");
const VERSION = versionMatch[1];

const pkg = {
  name: "oltc-selector",
  version: VERSION,
  description:
    "OLTC/OCTC type selection MCP server for AI plugins. No prices. Same engine as the web app.",
  bin: { "oltc-mcp": "bin/oltc-mcp.js" },
  type: "module",
  files: ["bin/oltc-mcp.js", "market", "README.md", "LICENSE"],
  engines: { node: ">=20" },
  license: "MIT",
  repository: {
    type: "git",
    url: "git+https://github.com/erict16/oltc-selector.git",
  },
  keywords: ["OLTC", "OCTC", "tap-changer", "mcp"],
};

writeFileSync(
  path.join(packDir, "package.json"),
  JSON.stringify(pkg, null, 2) + "\n",
);

// Explicit allowlist above also excludes stale binaries from pre-3.4 builds.
writeFileSync(path.join(packDir, "README.md"),
  "# OLTC Selector\n\n[Install the plugin](https://oltc-selector.vercel.app/plugin/) or use the [web selector](https://oltc-selector.vercel.app/).\n\n" +
  "From 3.4.0 the package ships only oltc-mcp. The standalone oltc command has been retired.\n\n" +
  "Install the plugin without git or GitHub: `npx -y oltc-selector@latest setup claude` (or codex, workbuddy, antigravity, dsh).\n\n" +
  readFileSync(path.join(root, "docs", "mcp.md"), "utf8"));
// The plugin as a marketplace root, for `oltc-mcp setup <agent>` (#149): no git, no GitHub.
const marketDir = path.join(packDir, "market");
rmSync(marketDir, { recursive: true, force: true });
for (const e of MARKET_ENTRIES) {
  mkdirSync(path.dirname(path.join(marketDir, e)), { recursive: true });
  cpSync(path.join(root, e), path.join(marketDir, e), { recursive: true });
}
/** Every file under a folder, for the leak check. */
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
for (const f of walk(marketDir)) {
  const text = readFileSync(f, "utf8");
  for (const needle of FORBIDDEN) {
    if (text.includes(needle)) throw new Error(`pack leak: ${path.relative(packDir, f)} contains ${needle}`);
  }
}

writeFileSync(path.join(packDir, "LICENSE"), readFileSync(path.join(root, "LICENSE"), "utf8"));

console.log("packed", packDir);
