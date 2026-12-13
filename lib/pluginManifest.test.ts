import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "./appVersion";

const read = (p: string) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));

/** The Claude Code / Codex / WorkBuddy / Antigravity plugin (2026-12-13). */
describe("agent plugin", () => {
  it("keeps the app version", () => {
    for (const p of ["plugins/oltc-selector/.claude-plugin/plugin.json", "plugins/oltc-selector/.codex-plugin/plugin.json", "plugins/oltc-selector/.antigravity-plugin/plugin.json"]) {
      expect(read(p).version, p).toBe(APP_VERSION);
    }
  });
  it("starts the published MCP", () => {
    const s = read("plugins/oltc-selector/.mcp.json").mcpServers["oltc-selector"];
    expect(s.args).toEqual(["-y", "-p", "oltc-selector@latest", "oltc-mcp"]);
    // Antigravity reads mcp_config.json, not .mcp.json.
    expect(read("plugins/oltc-selector/mcp_config.json")).toEqual(read("plugins/oltc-selector/.mcp.json"));
  });
  it("every marketplace points at the plugin folder", () => {
    expect(read(".claude-plugin/marketplace.json").plugins[0].source).toBe("./plugins/oltc-selector");
    expect(read(".codebuddy-plugin/marketplace.json").plugins[0].source).toBe("./plugins/oltc-selector");
    expect(read(".agents/plugins/marketplace.json").plugins[0].source.path).toBe("./plugins/oltc-selector");
  });
});
