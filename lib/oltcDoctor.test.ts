import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { APP_VERSION } from "./appVersion";
import { checkCodex, loadedPlugin, PLUGIN_SINCE, reminder } from "../scripts/oltc-doctor";
import { claudeReadsFolder } from "../scripts/oltc-setup";

describe("#185 plugin and engine may update separately", () => {
  it("compares the manifest and skill text, accepts CRLF and ignores unrelated caches", () => {
    const home = mkdtempSync(path.join(tmpdir(), "oltc-doctor-"));
    try {
      const root = path.join(home, "plugins/oltc-selector");
      const cache = path.join(home, "plugins/cache/oltc-selector/oltc-selector", APP_VERSION);
      function install(dir: string, text: string, version = APP_VERSION) {
        mkdirSync(path.join(dir, ".codex-plugin"), { recursive: true });
        mkdirSync(path.join(dir, "skills/tap-changer-selection"), { recursive: true });
        writeFileSync(
          path.join(dir, ".codex-plugin/plugin.json"),
          JSON.stringify({ name: "oltc-selector", version }),
        );
        writeFileSync(path.join(dir, "skills/tap-changer-selection/SKILL.md"), text);
      }
      const check = () => checkCodex(home, home, home);
      install(root, "current\r\n");
      expect(check().ok).toBe(false);
      install(cache, "old\n");
      expect(check().ok).toBe(false);
      install(cache, "current\n", "1.0.0");
      expect(check().ok).toBe(false);
      install(cache, "current\n");
      expect(check().ok).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
  it("only notifies once and never prompts a downgrade", () => {
    const notice = reminder("", { OLTC_PLUGIN_VERSION: "1.0.0" });
    expect(notice("claude")).toHaveProperty("pluginNotice");
    expect(notice("claude")).toEqual({});
    expect(reminder("", { OLTC_PLUGIN_VERSION: "99.0.0" })("other")).toEqual({});
    expect(reminder("", {})("other")).toEqual({});
  });
  it("goes by the folder the app loaded, for installs from before the version marker", () => {
    const root = mkdtempSync(path.join(tmpdir(), "oltc-loaded-"));
    const manifest = (version: string, name = "oltc-selector") => {
      mkdirSync(path.join(root, ".claude-plugin"), { recursive: true });
      writeFileSync(path.join(root, ".claude-plugin/plugin.json"), JSON.stringify({ name, version }));
    };
    const claude = { CLAUDE_PLUGIN_ROOT: root };
    try {
      expect(reminder("", claude)("claude-code")).toEqual({});
      manifest("3.5.5");
      expect(loadedPlugin(claude)).toBe("3.5.5");
      expect(JSON.stringify(reminder("", claude)("claude-code"))).toContain("setup claude");
      const buddy = { ...claude, CODEBUDDY_PLUGIN_ROOT: root };
      expect(JSON.stringify(reminder("", buddy)("codebuddy"))).toContain("setup workbuddy");
      manifest(APP_VERSION);
      expect(reminder("", claude)("claude-code")).toEqual({});
      // A stale marker does not outvote the folder in use.
      expect(reminder("", { ...claude, OLTC_PLUGIN_VERSION: "3.5.5" })("claude-code")).toEqual({});
      manifest("1.0.0", "another-plugin");
      expect(reminder("", claude)("claude-code")).toEqual({});
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
  it("does not nag about an older copy with the same files", () => {
    expect(reminder("", { OLTC_PLUGIN_VERSION: PLUGIN_SINCE })("claude-code")).toEqual({});
    const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
      .flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : [`${dir}/${f.name}`]));
    const text = files("plugins/oltc-selector").filter((f) => !f.endsWith("README.md")).sort()
      .map((f) => f + readFileSync(f, "utf8").replace(/\r\n/g, "\n").replace(/\d+\.\d+\.\d+/g, "x")).join("\n");
    // The plugin files changed: set PLUGIN_SINCE to the release being made, then this hash.
    expect([PLUGIN_SINCE, createHash("sha256").update(text).digest("hex").slice(0, 12)]).toEqual(["3.6.4", "75eef3951121"]);
  });
  it("knows when copying the folder already updates Claude Code", () => {
    const home = mkdtempSync(path.join(tmpdir(), "oltc-claude-"));
    const market = path.join(home, "market");
    const put = (file: string, body: unknown) => writeFileSync(path.join(home, "plugins", file), JSON.stringify(body));
    try {
      mkdirSync(path.join(home, "plugins"));
      expect(claudeReadsFolder(home, market)).toBe(false);
      put("known_marketplaces.json", { "oltc-selector": { source: { source: "directory", path: market } } });
      expect(claudeReadsFolder(home, market)).toBe(false);
      put("installed_plugins.json", { version: 2, plugins: { "oltc-selector@oltc-selector": [{ scope: "user" }] } });
      expect(claudeReadsFolder(home, market)).toBe(true);
      expect(claudeReadsFolder(home, path.join(home, "other"))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});
