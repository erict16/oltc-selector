#!/usr/bin/env node
/**
 * Build the DeepSeek Harness plugin (#113) into pack-dsh/oltc-selector-dsh/
 * and zip it as pack-dsh/oltc-selector-dsh-<version>.zip.
 * Published to npm as oltc-selector-dsh (2026-12-11 Eric), so DeepSeek Harness
 * installs it by name and offers its updates:
 *   npm run pack:dsh && npm publish ./pack-dsh/oltc-selector-dsh
 * The zip is for a computer with no internet.
 *
 * Needs the page built for it first: `OLTC_EMBED=1 npm run build` (out/,
 * served at /oltc-selector, no visit statistics). The plugin is that page,
 * the Host half (index.js, the engine bundled in) and the Client half
 * (client.js, React from the Harness). No dependencies, no install scripts.
 * Same leak check as the npm pack: no list RMB, coefficients or quote data.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "dsh-plugin");
const outRoot = path.join(root, "pack-dsh");
const dir = path.join(outRoot, "oltc-selector-dsh");
const version = /APP_VERSION = "([^"]+)"/.exec(readFileSync(path.join(root, "lib/appVersion.ts"), "utf8"))[1];

/** Oldest Harness the plugin was tried on (2026-12-11). */
const DSH_RANGE = "^0.2.2-rc.5";

const FORBIDDEN = ["listRmb", "basePrices.data.json", "coefficients.ts", "quoteCases", "FOB Shanghai", 'vietnam": 1.1'];

const web = path.join(root, "out");
const embedded = existsSync(path.join(web, "index.html")) &&
  readFileSync(path.join(web, "index.html"), "utf8").includes("/oltc-selector/_next/") &&
  !readFileSync(path.join(web, "index.html"), "utf8").includes("clarity.ms");
if (!embedded) {
  throw new Error("out/ is not the plugin's page. Run `OLTC_EMBED=1 npm run build` first.");
}

rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

buildSync({
  entryPoints: [path.join(src, "src/host.ts")],
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  outfile: path.join(dir, "index.js"),
  banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
  legalComments: "none",
});

// The Harness loads a Client module as window.__ModuleLoader__.load({ id,
// factory(require) }) and hands it React through that require.
const client = buildSync({
  entryPoints: [path.join(src, "src/client.ts")],
  bundle: true,
  platform: "browser",
  format: "cjs",
  target: "es2022",
  external: ["react"],
  write: false,
  legalComments: "none",
});
const cjs = client.outputFiles[0].text;
writeFileSync(
  path.join(dir, "client.js"),
  `window.__ModuleLoader__.load({
  id: "oltc-selector-dsh",
  factory(require) {
    const module = { exports: {} };
    (function (module, exports, require) {
${cjs}
    })(module, module.exports, require);
    return module.exports;
  },
});
`,
);

for (const f of ["index.js", "client.js"]) {
  const text = readFileSync(path.join(dir, f), "utf8");
  for (const needle of FORBIDDEN) {
    if (text.includes(needle)) throw new Error(`pack leak: ${f} contains ${needle}`);
  }
}

cpSync(path.join(src, "static"), dir, { recursive: true });
// The plugin page's demo video is for the public site; nobody plays it inside
// DeepSeek Harness, and it would double the zip. Its poster still shows.
const LEAVE_OUT = new Set([path.join(web, "dsh", "demo.mp4")]);
cpSync(web, path.join(dir, "web"), { recursive: true, filter: (f) => !LEAVE_OUT.has(f) });
// The npm page: the same text the Plugins page shows.
cpSync(path.join(src, "static/docs/DETAIL.md"), path.join(dir, "README.md"));

const files = ["index.js", "client.js", "cordis.patch.yml", "locale/*.json", "docs", "icon.svg", "web"];
writeFileSync(
  path.join(dir, "package.json"),
  JSON.stringify(
    {
      name: "oltc-selector-dsh",
      version,
      description: "OLTC / OCTC tap-changer type selection for DeepSeek Harness, offline.",
      type: "module",
      license: "MIT",
      homepage: "https://erict16.github.io/oltc-selector/dsh/",
      repository: { type: "git", url: "git+https://github.com/erict16/oltc-selector.git" },
      keywords: ["deepseek-harness", "dsh-plugin", "OLTC", "OCTC", "tap-changer"],
      exports: {
        ".": "./index.js",
        "./client": "./client.js",
        "./locale/*.json": "./locale/*.json",
        "./icon": "./icon.svg",
      },
      files,
      engines: { dsh: DSH_RANGE },
      dsh: {
        bundle: { patch: "./cordis.patch.yml" },
        client: {
          platform: "web",
          inject: ["@deepseek-ai/dsh-client-ui-sidebar-right", "@deepseek-ai/dsh-client-ui-tool"],
        },
      },
    },
    null,
    2,
  ) + "\n",
);

const size = (p) => {
  const st = statSync(p);
  return st.isDirectory() ? readdirSync(p).reduce((n, f) => n + size(path.join(p, f)), 0) : st.size;
};
const zip = path.join(outRoot, `oltc-selector-dsh-${version}.zip`);
rmSync(zip, { force: true });
execFileSync("zip", ["-qr", "-X", zip, "oltc-selector-dsh"], { cwd: outRoot });
console.log(`dsh plugin ${version}: ${(size(dir) / 1e6).toFixed(1)} MB → ${path.relative(root, zip)} (${(statSync(zip).size / 1e6).toFixed(1)} MB)`);
