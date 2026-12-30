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
 * The zip is then tried by scripts/dsh-smoke.ts, and thrown away if it fails.
 * Same leak check as the npm pack: no list RMB, coefficients or quote data.
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";
import { findLeak } from "./leakPatterns";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "dsh-plugin");
const outRoot = path.join(root, "pack-dsh");
const dir = path.join(outRoot, "oltc-selector-dsh");
const versionMatch = /APP_VERSION = "([^"]+)"/.exec(readFileSync(path.join(root, "lib/appVersion.ts"), "utf8"));
if (!versionMatch) throw new Error("pack: APP_VERSION not found in lib/appVersion.ts");
const version = versionMatch[1];

/** Harness versions the plugin was tried on: 0.2.2-rc.5 (2026-12-11) and
 *  0.3.0-rc.1 (2026-12-13; it refused to run 3.2.0, whose range stopped
 *  below 0.3), 0.4.0-rc.1 (2026-12-29). A caret on 0.x stops at the next
 *  minor: add each one tried. */
const DSH_RANGE = "^0.2.2-rc.5 || ^0.3.0-rc.1 || ^0.4.0-rc.1";

const FORBIDDEN = ["listRmb", "basePrices.data.json", "coefficients.ts", "quoteCases", "FOB Shanghai", "marketCoefficients"];

// Invoke the installed CLIs directly so paths with spaces survive Windows packaging.
const resolveCli = createRequire(import.meta.url).resolve;
if (!process.env.OLTC_SKIP_EMBED_BUILD) {
  execFileSync(
    process.execPath,
    [resolveCli("next/dist/bin/next"), "build"],
    {
      cwd: root,
      env: { ...process.env, NODE_ENV: "production", OLTC_EMBED: "1" },
      stdio: "inherit",
    },
  );
}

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
  const leak = findLeak(text);
  if (leak) throw new Error(`pack leak: ${f} contains ${leak}`);
  for (const needle of FORBIDDEN) {
    if (text.includes(needle)) throw new Error(`pack leak: ${f} contains ${needle}`);
  }
}

cpSync(path.join(src, "static"), dir, { recursive: true });
// The panel's header and footer link only the terms and privacy, so the MCP,
// plugin, release-notes and CLI pages cannot be reached from it
// (2026-12-13 Eric: leave them out to save size, about 0.6 MB). Privacy and
// terms stay: the selector page links them.
const PAGES_OUT = ["mcp", "dsh", "plugin", "changelog", "brand"];
const LEAVE_OUT = PAGES_OUT.flatMap((p) => [
  path.join(web, p),
  path.join(web, `${p}.html`),
  path.join(web, `${p}.txt`),
  path.join(web, "_next", "static", "chunks", "app", p),
]);
cpSync(web, path.join(dir, "web"), {
  recursive: true,
  filter: (f) => !LEAVE_OUT.some((o) => f === o || f.startsWith(o + path.sep)),
});
/** The page files ship too: look through every text one. */
function checkPages(folder: string): void {
  for (const f of readdirSync(folder)) {
    const p = path.join(folder, f);
    if (statSync(p).isDirectory()) checkPages(p);
    else if (/\.(js|css|html|txt|json|svg)$/.test(f)) {
      const leak = findLeak(readFileSync(p, "utf8"));
      if (leak) throw new Error(`pack leak: ${path.relative(dir, p)} contains ${leak}`);
    }
  }
}
checkPages(dir);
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
      homepage: "https://erict16.github.io/oltc-selector/plugin/",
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

const size = (p: string): number => {
  const st = statSync(p);
  return st.isDirectory() ? readdirSync(p).reduce((n, f) => n + size(path.join(p, f)), 0) : st.size;
};
const zip = path.join(outRoot, `oltc-selector-dsh-${version}.zip`);
rmSync(zip, { force: true });
if (process.platform === "win32") {
  execFileSync(
    "powershell",
    [
      "-NoProfile",
      "-Command",
      `Compress-Archive -Path 'oltc-selector-dsh' -DestinationPath '${zip.replace(/'/g, "''")}' -Force`,
    ],
    { cwd: outRoot },
  );
} else {
  execFileSync("zip", ["-qr", "-X", zip, "oltc-selector-dsh"], { cwd: outRoot });
}
// The zip as a user gets it, run under the Harness's rules. One that fails is not kept.
try {
  const pkg = resolveCli("vite-node/package.json");
  const cli = path.resolve(path.dirname(pkg), JSON.parse(readFileSync(pkg, "utf8")).bin["vite-node"]);
  execFileSync(process.execPath, [cli, "scripts/dsh-smoke.ts", zip, version], {
    cwd: root,
    stdio: "inherit",
  });
} catch {
  rmSync(zip, { force: true });
  rmSync(dir, { recursive: true, force: true });
  throw new Error("pack: the packed plugin fails in the Harness (scripts/dsh-smoke.ts); nothing to publish");
}
console.log(`dsh plugin ${version}: ${(size(dir) / 1e6).toFixed(1)} MB → ${path.relative(root, zip)} (${(statSync(zip).size / 1e6).toFixed(1)} MB)`);
