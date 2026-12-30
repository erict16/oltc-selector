/**
 * `oltc-mcp setup <agent>`: install the OLTC Selector plugin from the npm
 * package itself, no git and no github.com (#149). Users (or their AI agent)
 * run `npx -y oltc-selector@latest setup codex`; npm reaches the registry or
 * a mirror such as npmmirror.
 *
 * The package carries a marketplace root (`market/`: the three marketplace
 * manifests and `plugins/oltc-selector`). Setup copies it to a folder that
 * stays (`~/.oltc-selector/market`, OLTC_SETUP_DIR to change), then has the
 * agent's own CLI add that folder as a local marketplace and install from it.
 * Run again to update: the folder is replaced and the CLIs refresh.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { APP_VERSION } from "../lib/appVersion";

const SETUP_AGENTS = ["claude", "codex", "workbuddy", "antigravity", "dsh"] as const;
type SetupAgent = (typeof SETUP_AGENTS)[number];

const MARKET = "oltc-selector";
const PLUGIN = `oltc-selector@${MARKET}`;
const DSH_PACKAGE = "oltc-selector-dsh";

/** What a marketplace root holds, relative to it. */
export const MARKET_ENTRIES = [
  ".claude-plugin/marketplace.json",
  ".codebuddy-plugin/marketplace.json",
  ".agents/plugins/marketplace.json",
  "plugins/oltc-selector",
] as const;

const SETUP_HELP = `oltc-mcp setup ${APP_VERSION}: install the OLTC Selector plugin from npm (no git, no GitHub)

  npx -y oltc-selector@latest setup claude        Claude Code
  npx -y oltc-selector@latest setup codex         Codex
  npx -y oltc-selector@latest setup workbuddy     WorkBuddy (prints two lines to type in its chat)
  npx -y oltc-selector@latest setup antigravity   Antigravity (needs the agy command)
  npx -y oltc-selector@latest setup dsh [--profile <name>]
                                                  DeepSeek Harness (default profile: desktop)

  The plugin goes to ~/.oltc-selector/market (OLTC_SETUP_DIR to change); keep that folder.
  Run it again to update. Start a new chat afterwards so the tools load.
`;

/** Copy the marketplace root from `src` to `dest`, replacing what was there. */
export function copyMarket(src: string, dest: string): void {
  for (const e of MARKET_ENTRIES) {
    if (!existsSync(path.join(src, e))) throw new Error(`setup: ${e} missing from ${src}`);
  }
  // OLTC_SETUP_DIR may point at an existing project or home directory.
  // Only refresh our own plugin, never recursively remove the destination.
  const plugin = path.join(dest, "plugins", MARKET);
  if (existsSync(dest) && readdirSync(dest).length) {
    if (!MARKET_ENTRIES.every((e) => existsSync(path.join(dest, e))) ||
        path.resolve(src) === path.resolve(dest) ||
        ["", "plugins", ".claude-plugin", ".codebuddy-plugin", ".agents", ".agents/plugins", ...MARKET_ENTRIES]
          .some((e) => lstatSync(path.join(dest, e)).isSymbolicLink())) {
      throw new Error("setup: choose an empty OLTC_SETUP_DIR or the previous installation folder");
    }
    rmSync(plugin, { recursive: true, force: true });
  }
  for (const e of MARKET_ENTRIES) {
    mkdirSync(path.dirname(path.join(dest, e)), { recursive: true });
    cpSync(path.join(src, e), path.join(dest, e), { recursive: true });
  }
}

/** Copy the packaged Antigravity plugin directly into `~/.gemini/config/plugins/oltc-selector` when `agy` is not on PATH. */
export function installAntigravityDirect(srcPlugin: string, destPlugin: string): void {
  const manifest = path.join(srcPlugin, ".antigravity-plugin", "plugin.json");
  if (!existsSync(manifest)) throw new Error(`setup: ${manifest} missing`);
  if (path.resolve(srcPlugin) === path.resolve(destPlugin)) return;
  if (existsSync(destPlugin)) {
    const destManifest = path.join(destPlugin, ".antigravity-plugin", "plugin.json");
    if (lstatSync(destPlugin).isSymbolicLink() || (readdirSync(destPlugin).length > 0 && !existsSync(destManifest))) {
      throw new Error(`setup: refusing to overwrite unrelated directory ${destPlugin}`);
    }
    rmSync(destPlugin, { recursive: true, force: true });
  }
  mkdirSync(path.dirname(destPlugin), { recursive: true });
  cpSync(srcPlugin, destPlugin, { recursive: true });
}

/** The packaged `market/` beside `bin/`, or the repository when run from source. */
export function marketSource(binFile: string): string {
  const packed = path.join(path.dirname(binFile), "..", "market");
  if (existsSync(path.join(packed, "plugins", "oltc-selector"))) return packed;
  return path.join(path.dirname(binFile), "..");
}

type Step = { cmd: string; args: string[]; okIf?: RegExp };
type Plan = { steps: Step[]; manual?: string[]; after: string[] };

/**
 * The commands for one agent. Pure: tests check it. `removeFirst` is true
 * when Codex already has a marketplace of this name from another source
 * (it refuses a second one; Claude Code just repoints it).
 */
export function planSetup(
  agent: SetupAgent,
  dir: string,
  opts: { removeFirst?: boolean; dshBin?: string; profile?: string } = {},
): Plan {
  const newChat = "Start a new chat so the OLTC Selector tools load.";
  switch (agent) {
    case "claude":
      return {
        steps: [
          { cmd: "claude", args: ["plugin", "marketplace", "add", dir] },
          { cmd: "claude", args: ["plugin", "marketplace", "update", MARKET] },
          { cmd: "claude", args: ["plugin", "install", PLUGIN] },
          { cmd: "claude", args: ["plugin", "update", PLUGIN] },
        ],
        after: [`${newChat} In a chat that is already open, /reload-plugins also works.`],
      };
    case "codex":
      return {
        steps: [
          ...(opts.removeFirst ? [{ cmd: "codex", args: ["plugin", "marketplace", "remove", MARKET] }] : []),
          { cmd: "codex", args: ["plugin", "marketplace", "add", dir] },
          { cmd: "codex", args: ["plugin", "add", PLUGIN] },
        ],
        after: [newChat],
      };
    case "antigravity":
      return {
        steps: [{ cmd: "agy", args: ["plugin", "install", path.join(dir, "plugins", "oltc-selector")] }],
        after: [newChat],
      };
    case "workbuddy":
      // WorkBuddy has no command line of its own: the user types these in its chat.
      return {
        steps: [],
        manual: [`/plugin marketplace add ${dir}`, `/plugin install ${PLUGIN}`],
        after: ["Type the two lines above in the WorkBuddy chat, one at a time, then start a new chat."],
      };
    case "dsh":
      // The exact version, never @latest: the Harness's pnpm 11 passes over a
      // release younger than 24 hours and quietly takes an older one (2026-12-30:
      // @latest gave 3.5.9 with 3.6.3 out for 15 hours, and the Harness refused it).
      return {
        steps: [
          { cmd: opts.dshBin ?? "dsh", args: ["plugin", "--profile", opts.profile ?? "desktop", "add", `${DSH_PACKAGE}@${APP_VERSION}`] },
        ],
        after: ["Quit DeepSeek Harness fully and open it again: until then it runs the old version. If OLTC Selector is off under Plugins, enable it, then start a new chat."],
      };
  }
}

const isWin = process.platform === "win32";

function quoteWin(arg: string): string {
  const safe = arg.replace(/%/g, "%%");
  return /[\s"&|<>^()%]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function run(cmd: string, args: string[], quiet = false) {
  const r = spawnSync(
    isWin ? quoteWin(cmd) : cmd,
    isWin ? args.map(quoteWin) : args,
    {
      encoding: "utf8",
      shell: isWin,
      stdio: quiet ? "pipe" : ["ignore", "inherit", "inherit"],
    },
  );
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}`, missing: !!r.error || r.status === 127 };
}

function has(cmd: string): boolean {
  const r = spawnSync(isWin ? "where" : "which", [isWin ? quoteWin(cmd) : cmd], {
    stdio: "ignore",
    shell: isWin,
  });
  return r.status === 0;
}

/** Where the Windows installer put an app, from the `reg query … /s` print of its Uninstall keys. */
export function installedAt(reg: string, app: string): string | undefined {
  const key = reg.split(/\r?\n(?=HKEY_)/).find((k) => new RegExp(`^\\s*DisplayName\\s+REG_SZ\\s+${app}(?: [\\d.]\\S*)?\\s*$`, "m").test(k));
  return /^\s*InstallLocation\s+REG_SZ\s+(.+?)\s*$/m.exec(key ?? "")?.[1];
}

/** DeepSeek Harness: on PATH, or inside the desktop app (its installer puts nothing on PATH). */
function findDsh(): string | undefined {
  if (has("dsh")) return "dsh";
  if (isWin) {
    const keys = String.raw`HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall`;
    const reg = spawnSync("reg", ["query", keys, "/s"], { encoding: "utf8", maxBuffer: 1e8 });
    const dir = installedAt(reg.stdout ?? "", "DeepSeek Harness");
    const bin = dir && path.join(dir, "resources", "runtime", "cli", "bin", "dsh.cmd");
    return bin && existsSync(bin) ? bin : undefined;
  }
  const mac = "/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh";
  return existsSync(mac) ? mac : undefined;
}

/** The profile to install into: the one asked for, else desktop, else web, else the only one (desktop when there is none). */
export function pickDshProfile(names: string[], asked?: string): string | { error: string } {
  if (asked) return asked;
  for (const p of ["desktop", "web"]) if (names.includes(p)) return p;
  const own = names.filter((n) => n !== "headless");
  // None yet: the desktop app's own profile, which dsh creates on first use.
  if (own.length === 0) return "desktop";
  if (own.length === 1) return own[0]!;
  return { error: `Several DeepSeek Harness profiles (${names.join(", ")}). Run again with --profile <name>.` };
}

/**
 * `codex plugin marketplace list` prints `MARKETPLACE  ROOT` rows. True when
 * oltc-selector is there with another root (a GitHub clone, another folder).
 */
export function codexNeedsRemove(list: string, dir: string): boolean {
  const row = new RegExp(`^${MARKET}\\s+(.+)$`, "m").exec(list);
  return !!row && path.resolve(row[1]!.trim()) !== path.resolve(dir);
}

/**
 * True when Claude Code already has the plugin from this folder. It reads a
 * local marketplace in place, so the copy alone updates it: the desktop app
 * has no `claude` command on PATH to run.
 */
export function claudeReadsFolder(config: string, dir: string): boolean {
  try {
    const read = (f: string) => JSON.parse(readFileSync(path.join(config, "plugins", f), "utf8"));
    const source = read("known_marketplaces.json")[MARKET]?.source;
    return source?.source === "directory" && path.resolve(source.path) === path.resolve(dir) &&
      !!read("installed_plugins.json").plugins?.[PLUGIN]?.length;
  } catch {
    return false;
  }
}

const CLI_NAME: Record<SetupAgent, string> = {
  claude: "claude (Claude Code)",
  codex: "codex (Codex CLI)",
  antigravity: "agy (Antigravity)",
  workbuddy: "",
  dsh: "dsh (DeepSeek Harness)",
};

export async function runSetup(argv: string[], binFile: string): Promise<number> {
  const out = (s: string) => process.stdout.write(`${s}\n`);
  const err = (s: string) => process.stderr.write(`${s}\n`);
  let agent: SetupAgent | undefined;
  let profile: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--help" || a === "-h") {
      out(SETUP_HELP);
      return 0;
    }
    if (a === "--profile") {
      const val = argv[++i];
      if (!val || !/^[A-Za-z0-9._-]+$/.test(val)) {
        err("--profile requires a valid profile name (letters, digits, ., _, -).");
        return 1;
      }
      profile = val;
    }
    else if ((SETUP_AGENTS as readonly string[]).includes(a.toLowerCase())) agent = a.toLowerCase() as SetupAgent;
    else if (a === "claude-code") agent = "claude";
    else if (a === "deepseek") agent = "dsh";
    else {
      err(`Unknown: ${a}\n\n${SETUP_HELP}`);
      return 1;
    }
  }
  if (!agent) {
    err(SETUP_HELP);
    return 1;
  }

  const dir = path.resolve(process.env.OLTC_SETUP_DIR || path.join(homedir(), ".oltc-selector", "market"));

  let plan: Plan;
  if (agent === "dsh") {
    // From npm straight into the profile: no folder to keep.
    const bin = findDsh();
    const home = process.env.DSH_HOME || path.join(homedir(), ".dsh");
    const names = existsSync(path.join(home, "profiles")) ? readdirSync(path.join(home, "profiles")) : [];
    const p = pickDshProfile(names, profile);
    if (typeof p !== "string") {
      err(p.error);
      return 1;
    }
    plan = planSetup("dsh", dir, { dshBin: bin, profile: p });
    if (!bin) {
      err(`DeepSeek Harness's dsh command was not found. In DeepSeek Harness open Plugins › Add plugin, enter ${DSH_PACKAGE}@${APP_VERSION}, then Install and Enable now.`);
      return 1;
    }
  } else {
    copyMarket(marketSource(binFile), dir);
    out(`OLTC Selector ${APP_VERSION} plugin copied to ${dir} (keep this folder).`);
    let removeFirst = false;
    if (agent === "codex" && has("codex")) {
      // Already added from GitHub or another folder: Codex refuses a second source of the same name.
      removeFirst = codexNeedsRemove(run("codex", ["plugin", "marketplace", "list"], true).out, dir);
    }
    plan = planSetup(agent, dir, { removeFirst });
  }

  if (plan.steps.length && !has(plan.steps[0]!.cmd) && !existsSync(plan.steps[0]!.cmd)) {
    if (agent === "antigravity") {
      const destPlugin = path.resolve(
        process.env.OLTC_ANTIGRAVITY_PLUGIN_DIR ||
          path.join(homedir(), ".gemini", "config", "plugins", MARKET),
      );
      installAntigravityDirect(path.join(dir, "plugins", MARKET), destPlugin);
      out(`agy command not found; synced OLTC Selector ${APP_VERSION} directly to ${destPlugin}.`);
      for (const a of plan.after) out(a);
      out("Then ask, for example: 25 MVA, 110±8×1.25%/10.5 kV, YNd11, which on-load tap changer?");
      return 0;
    }
    if (agent === "claude" && claudeReadsFolder(process.env.CLAUDE_CONFIG_DIR || path.join(homedir(), ".claude"), dir)) {
      out("Claude Code reads the plugin from this folder, so it is up to date.");
      for (const a of plan.after) out(a);
      return 0;
    }
    err(`The ${CLI_NAME[agent]} command was not found on this computer. Install it, or run these yourself once it is:`);
    for (const s of plan.steps) err(`  ${s.cmd} ${s.args.map((a) => (a.includes(" ") ? `"${a}"` : a)).join(" ")}`);
    return 1;
  }

  for (const s of plan.steps) {
    const shown = `${path.basename(s.cmd)} ${s.args.join(" ")}`;
    out(`> ${shown}`);
    // update after add / install is a refresh: it may say "already up to date" or fail on a first install.
    const soft = s.args.includes("update") || s.args.includes("remove");
    const r = run(s.cmd, s.args);
    if (!r.ok && !soft) {
      err(`Failed: ${shown}`);
      return 1;
    }
  }
  if (plan.manual) for (const m of plan.manual) out(m);
  for (const a of plan.after) out(a);
  out("Then ask, for example: 25 MVA, 110±8×1.25%/10.5 kV, YNd11, which on-load tap changer?");
  return 0;
}
