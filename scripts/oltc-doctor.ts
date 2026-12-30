/** Local checks only. No host settings, credentials, duty data or network calls. */
import { readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { APP_VERSION } from "../lib/appVersion";
import { isNewer } from "../lib/mcpUpdate";

const name = "oltc-selector";
/**
 * The release in which the installed plugin files last changed. The rules
 * come from the engine (selection_guide), so an older copy with the same files
 * is not worth a reminder. A test holds this to the files.
 */
export const PLUGIN_SINCE = "3.6.4";
const version = /^\d+\.\d+\.\d+$/;
function inspect(root: string, expected: string) {
  try {
    const m = JSON.parse(readFileSync(path.join(root, ".codex-plugin/plugin.json"), "utf8"));
    const body = readFileSync(path.join(root, "skills/tap-changer-selection/SKILL.md"), "utf8").replace(
      /\r\n/g,
      "\n",
    );
    if (m.name !== name || !version.test(m.version) || !body.trim()) return null;
    return { version: String(m.version), matches: body === expected };
  } catch {
    return null;
  }
}

export function checkCodex(source: string, market: string, home: string) {
  const cache = path.join(home, "plugins/cache", name, name);
  const expected = readFileSync(
    path.join(source, "plugins", name, "skills/tap-changer-selection/SKILL.md"),
    "utf8",
  ).replace(/\r\n/g, "\n");
  const installed = inspect(path.join(market, "plugins", name), expected);
  let folders: string[] = [];
  try {
    folders = readdirSync(cache).filter((x) => version.test(x));
  } catch {
    /* no installation */
  }
  const copies = folders.map((folder) => ({ folder, skill: inspect(path.join(cache, folder), expected) }));
  const current = copies.find((c) => c.folder === APP_VERSION)?.skill;
  const cacheOK = current?.version === APP_VERSION && current.matches;
  const ok = cacheOK && installed?.version === APP_VERSION && installed.matches;
  return { engine: APP_VERSION, installed, copies, cacheOK, ok };
}

export function localDoctor(source: string) {
  return checkCodex(
    source,
    process.env.OLTC_SETUP_DIR || path.join(homedir(), ".oltc-selector/market"),
    process.env.CODEX_HOME || path.join(homedir(), ".codex"),
  );
}

/**
 * The version of the plugin folder the host really loaded. Claude Code and
 * CodeBuddy pass that folder to a plugin's server. Claude Code reads a local
 * marketplace in place, so its cache folders say nothing about what is in use.
 */
export function loadedPlugin(env: Record<string, string | undefined>): string | null {
  const root = env.CODEBUDDY_PLUGIN_ROOT || env.CLAUDE_PLUGIN_ROOT;
  if (!root) return null;
  try {
    const m = JSON.parse(readFileSync(path.join(root, ".claude-plugin/plugin.json"), "utf8"));
    return m.name === name && version.test(m.version) ? String(m.version) : null;
  } catch {
    return null;
  }
}

/** The setup name of the app that started the server, when it is known. */
function setupName(host: string, env: Record<string, string | undefined>): string | null {
  if (/codex/i.test(host)) return "codex";
  if (env.CODEBUDDY_PLUGIN_ROOT || /codebuddy|workbuddy/i.test(host)) return "workbuddy";
  if (/antigravity/i.test(host)) return "antigravity";
  if (env.CLAUDE_PLUGIN_ROOT || /claude/i.test(host)) return "claude";
  return null;
}

// Only the local stdio entry point supplies this callback. No DSH or HTTP checks.
export function reminder(source: string, env: Record<string, string | undefined>) {
  let checked = false;
  return (host: string): Record<string, unknown> => {
    if (checked) return {};
    checked = true;
    const agent = setupName(host, env);
    const codex = agent === "codex";
    // The loaded folder is the fact; the packed marker is for apps that do not name it.
    const plugin = (codex ? null : loadedPlugin(env)) ?? env.OLTC_PLUGIN_VERSION;
    let stale = !!plugin && isNewer(PLUGIN_SINCE, plugin);
    if (codex) {
      try {
        const report = localDoctor(source);
        const only = report.copies.length === 1 ? report.copies[0] : undefined;
        if (only && (isNewer(PLUGIN_SINCE, only.folder) ||
          (!!only.skill && !only.skill.matches && !isNewer(only.folder, APP_VERSION)))) stale = true;
      } catch {
        /* an unavailable cache is not evidence of an old plugin */
      }
    }
    if (!stale) return {};
    return {
      pluginNotice: codex
        ? "OLTC Selector skill differs from the engine. Run npx -y oltc-selector@latest setup codex and start a new chat."
        : `OLTC Selector plugin is older than the engine. Run ${
            agent ? `npx -y oltc-selector@latest setup ${agent}` : "setup for this host"
          } and start a new chat.`,
    };
  };
}
