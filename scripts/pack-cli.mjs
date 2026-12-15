#!/usr/bin/env node
/**
 * Bundle selection-only CLI into pack/ for npm publish.
 * Must not include list RMB, coefficients, or quote fixtures.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build, buildSync } from "esbuild";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const packDir = path.join(root, "pack");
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
// Two entries, one engine: `oltc` (CLI) and `oltc-mcp` (MCP server, stdio or
// HTTP). Each is one file with no dependencies, so an offline intranet copy is
// the file and Node.js 20.
/** Build the offline single-file HTML for the MCP App side panel. */
async function buildPanelHtml() {
  const cssDir = path.join(root, "out", "_next", "static", "css");
  let appCss = "";
  if (existsSync(cssDir)) {
    appCss = readdirSync(cssDir)
      .filter((f) => f.endsWith(".css"))
      .map((f) => readFileSync(path.join(cssDir, f), "utf8"))
      .join("\n")
      .replace(/@font-face\{[^}]*\}/g, "");
  }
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
    },
    plugins: [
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
.mcp-panel-model{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;font-weight:600;color:var(--ink,var(--color-text-primary,#1f1f1f));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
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

for (const [entry, file, needsRequire] of [
  ["oltc.ts", "oltc.js", false],
  ["oltc-mcp.ts", "oltc-mcp.js", true],
]) {
  const outFile = path.join(binDir, file);
  buildSync({
    entryPoints: [path.join(root, "scripts", entry)],
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node20",
    outfile: outFile,
    ...(needsRequire && {
      define: { __MCP_PANEL_HTML__: JSON.stringify(panelHtml) },
      banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
      legalComments: "none",
    }),
  });

  let bundled = readFileSync(outFile, "utf8");
  if (!bundled.startsWith("#!")) {
    bundled = "#!/usr/bin/env node\n" + bundled;
    writeFileSync(outFile, bundled);
  }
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
    "OLTC/OCTC type selection CLI and MCP server. No prices. Same engine as the web app.",
  bin: { oltc: "bin/oltc.js", "oltc-mcp": "bin/oltc-mcp.js" },
  type: "module",
  files: ["bin", "README.md", "LICENSE"],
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

// The npm page is the CLI docs (docs/cli.md). The repository README only
// links to npm (2026-12-02 Eric: no CLI instructions in the README).
const cliDocs =
  readFileSync(path.join(root, "docs", "cli.md"), "utf8").trimEnd() +
  "\n\n" +
  readFileSync(path.join(root, "docs", "mcp.md"), "utf8");
const cliReadme =
  "# oltc-selector\n\n" +
  "Tap-changer type selection from the command line. The command is `oltc`. " +
  "No prices. Same engine as the web page: https://oltc-selector.vercel.app/\n\n" +
  "The type is a starting point. Get engineering confirmation before an order.\n\n" +
  cliDocs.trimEnd() +
  "\n";
writeFileSync(path.join(packDir, "README.md"), cliReadme);
writeFileSync(path.join(packDir, "LICENSE"), readFileSync(path.join(root, "LICENSE"), "utf8"));

console.log("packed", packDir);
