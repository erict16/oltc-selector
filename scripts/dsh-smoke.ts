/**
 * Try the packed DeepSeek Harness plugin before anyone installs it.
 *   npx vite-node scripts/dsh-smoke.ts pack-dsh/oltc-selector-dsh-<version>.zip [version]
 * (or a plugin folder). `npm run pack:dsh` runs it and keeps no zip that fails.
 *
 * 3.6.2 passed every source test and failed in the Harness on every type it
 * picked (2026-12-29): nothing had run the package itself under the
 * Harness's rules. This unpacks it into a folder with a space and Chinese in
 * its name, loads it as the Harness does, makes real calls, and opens the
 * panel's page with everything the page links.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, cpSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { runInNewContext } from "node:vm";
import { DUTIES, lossy } from "../dsh-plugin/calls";

type Json = Record<string, unknown>;
interface Tool {
  name: string;
  parameters: Json;
  output: { render(a: unknown, v: Json): { text: string }[]; presentationMeta?(a: unknown, v: Json): Json };
  execute(a: unknown): Promise<Json>;
}

const problems: string[] = [];
const need = (ok: unknown, what: string) => { if (!ok) problems.push(what); };

async function check(dir: string, version?: string): Promise<void> {
  const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8")) as {
    version: string; engines?: { dsh?: string }; exports: Record<string, string>; files: string[]; dsh: { bundle: { patch: string } };
  };
  if (version) need(pkg.version === version, `package.json says ${pkg.version}, expected ${version}`);
  need(pkg.engines?.dsh, "package.json names no Harness version (engines.dsh)");
  for (const f of [...Object.values(pkg.exports), ...pkg.files, pkg.dsh.bundle.patch, "locale/zh.json", "locale/en.json"]) {
    if (!f.includes("*")) need(existsSync(path.join(dir, f)), `missing file ${f}`);
  }

  const tools = new Map<string, Tool>();
  let serve: ((r: Request) => Promise<Response>) | undefined;
  const ctx = {
    tools: { register: (t: Tool) => { tools.set(t.name, t); return () => {}; } },
    webServer: { register: (r: { resource: typeof serve }) => { serve = r.resource; return () => {}; } },
    effect: (fn: () => unknown) => { fn(); },
    inject: (_: string[], fn: (c: unknown) => void) => { fn(ctx); },
  };
  const host = createRequire(import.meta.url)(path.join(dir, "index.js")) as { apply(c: unknown): void };
  host.apply(ctx);

  /** One call, checked as the Harness checks it. */
  const call = async (name: string, args: Json): Promise<Json> => {
    const tool = tools.get(name);
    if (!tool) { need(false, `no tool ${name}`); return {}; }
    const at = `${name} ${JSON.stringify(args)}`;
    try {
      const value = await tool.execute(args);
      const meta = tool.output.presentationMeta?.(args, value) ?? {};
      for (const bad of [...lossy(value), ...lossy(meta, "meta")]) need(false, `${at}: not lossless JSON at ${bad}`);
      need(tool.output.render(args, value)[0]?.text, `${at}: no text for the model`);
      return value;
    } catch (e) {
      need(false, `${at}: ${String(e)}`);
      return {};
    }
  };
  for (const t of tools.values()) for (const bad of lossy(t.parameters)) need(false, `${t.name} parameters at ${bad}`);
  need(String((await call("selection_guide", {})).guide ?? "").includes("select_tap_changer"), "selection_guide gives no rules");
  for (const [i, duty] of DUTIES.entries()) {
    const r = await call("select_tap_changer", duty);
    if (i === 0) need(r.modelExport === "CV2III-350Y/72.5-10193W", `the first duty gives ${String(r.modelExport)}`);
    await call("explain_type", { type: r.model ?? "VCV-GIII-350Y/72.5-10193W", duty });
    const back = await call("read_selector_panel", { web: r.web || "default" });
    if (r.web) need(back.modelExport === r.modelExport, `the panel turns ${String(r.modelExport)} into ${String(back.modelExport)}`);
  }

  // The panel's page and all it links, one step deep: a missing one is a blank panel.
  const get = async (url: string) => {
    const r = await serve!(new Request(new URL(url, "http://x/oltc-selector/")));
    need(r.status === 200, `${url} answers ${r.status}`);
    return r.status === 200 ? r.text() : "";
  };
  need(serve, "no page is served");
  if (serve) {
    const seen = new Set<string>();
    for (const page of ["/oltc-selector/", "/oltc-selector/terms/", "/oltc-selector/privacy/"]) {
      const html = await get(page);
      for (const m of html.matchAll(/(?:src|href)="(\/oltc-selector\/[^"#?]*)[^"]*"/g)) seen.add(m[1]!);
      for (const m of html.matchAll(/static\/chunks\/[\w./()[\]-]+?\.js/g)) seen.add(`/oltc-selector/_next/${m[0]}`);
      need(!/(?:src|href)="https?:\/\/[^"]+\.(?:js|css|woff2)/.test(html), `${page} loads a file from the internet`);
    }
    need(seen.size > 5, `the page links only ${seen.size} files`);
    for (const url of seen) await get(url);
  }

  // The Client half registers itself and hands back inject and apply.
  let client: { id?: string; factory?: (r: (n: string) => unknown) => { apply?: unknown; inject?: unknown } } = {};
  const window = { __ModuleLoader__: { load: (m: typeof client) => { client = m; } } };
  try {
    runInNewContext(readFileSync(path.join(dir, "client.js"), "utf8"), { window, console });
    const react = createRequire(import.meta.url)("react") as unknown;
    const half = client.factory?.((name) => { if (name !== "react") throw new Error(`asks for ${name}`); return react; });
    need(client.id === "oltc-selector-dsh" && typeof half?.apply === "function" && half.inject, "client.js does not register the panel");
  } catch (e) {
    need(false, `client.js: ${String(e)}`);
  }
}

const [target, version] = process.argv.slice(2);
if (!target || !existsSync(target)) throw new Error("dsh-smoke: give the plugin's zip or folder");
const tmp = mkdtempSync(path.join(tmpdir(), "oltc-dsh-"));
try {
  const home = path.join(tmp, "选型 插件");
  mkdirSync(home);
  const dir = path.join(home, "oltc-selector-dsh");
  if (statSync(target).isDirectory()) cpSync(target, dir, { recursive: true });
  else if (process.platform === "win32") {
    execFileSync("powershell", ["-NoProfile", "-Command", `Expand-Archive -LiteralPath '${path.resolve(target).replace(/'/g, "''")}' -DestinationPath '${home.replace(/'/g, "''")}'`]);
  } else execFileSync("unzip", ["-q", path.resolve(target), "-d", home]);
  await check(dir, version);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
if (problems.length) {
  console.error(`dsh-smoke: ${problems.length} problem(s)\n${[...new Set(problems)].slice(0, 20).map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`dsh-smoke: ok, ${DUTIES.length} duties, panel page and client loaded`);
