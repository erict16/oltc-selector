import { mkdtempSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKET_ENTRIES,
  codexNeedsRemove,
  copyMarket,
  installAntigravityDirect,
  pickDshProfile,
  planSetup,
} from "../scripts/oltc-setup";

const root = path.join(__dirname, "..");
const dir = path.resolve("/home/u/.oltc-selector/market");

describe("oltc-mcp setup (#149)", () => {
  it("installs from a local folder, never from GitHub", () => {
    for (const agent of ["claude", "codex", "antigravity", "workbuddy"] as const) {
      const p = planSetup(agent, dir);
      const all = [...p.steps.flatMap((s) => s.args), ...(p.manual ?? [])].join(" ");
      expect(all).not.toMatch(/github|erict16/);
      expect(all.replaceAll("\\", "/")).toContain(dir.replaceAll("\\", "/"));
      expect(p.after.join(" ")).toMatch(/new chat/);
    }
  });

  it("Codex drops a marketplace of the same name from another source first", () => {
    const list = "MARKETPLACE    ROOT\noltc-selector  /home/u/.codex/.tmp/marketplaces/oltc-selector\n";
    expect(codexNeedsRemove(list, dir)).toBe(true);
    expect(codexNeedsRemove(`MARKETPLACE  ROOT\noltc-selector  ${dir}\n`, dir)).toBe(false);
    expect(codexNeedsRemove("MARKETPLACE  ROOT\n", dir)).toBe(false);
    expect(planSetup("codex", dir, { removeFirst: true }).steps[0]!.args).toEqual([
      "plugin", "marketplace", "remove", "oltc-selector",
    ]);
  });

  it("DeepSeek Harness takes the latest package into the desktop profile by default", () => {
    expect(pickDshProfile(["desktop", "headless"])).toBe("desktop");
    expect(pickDshProfile([])).toBe("desktop");
    expect(pickDshProfile(["mine"])).toBe("mine");
    expect(pickDshProfile(["a", "b"])).toHaveProperty("error");
    expect(pickDshProfile(["a", "b"], "b")).toBe("b");
    expect(planSetup("dsh", dir, { profile: "desktop" }).steps[0]!.args).toEqual([
      "plugin", "--profile", "desktop", "add", "oltc-selector-dsh@latest",
    ]);
  });

  it("copies the marketplace root and replaces an old copy", () => {
    const dest = mkdtempSync(path.join(tmpdir(), "oltc-setup-"));
    try {
      copyMarket(root, dest);
      const stale = path.join(dest, "plugins/oltc-selector/stale.txt");
      writeFileSync(stale, "old");
      writeFileSync(path.join(dest, "keep.txt"), "keep");
      copyMarket(root, dest);
      for (const e of MARKET_ENTRIES) expect(existsSync(path.join(dest, e))).toBe(true);
      expect(existsSync(stale)).toBe(false);
      expect(readFileSync(path.join(dest, "keep.txt"), "utf8")).toBe("keep");
      expect(existsSync(path.join(dest, "plugins/oltc-selector/skills/tap-changer-selection/SKILL.md"))).toBe(true);
    } finally {
      rmSync(dest, { recursive: true, force: true });
    }
  });

  it("refuses to replace an unrelated setup directory", () => {
    const dest = mkdtempSync(path.join(tmpdir(), "oltc-setup-"));
    try {
      writeFileSync(path.join(dest, "keep.txt"), "keep");
      expect(() => copyMarket(root, dest)).toThrow(/OLTC_SETUP_DIR/);
      expect(readFileSync(path.join(dest, "keep.txt"), "utf8")).toBe("keep");
    } finally {
      rmSync(dest, { recursive: true, force: true });
    }
  });

  it("the /plugin/ sentences use the npm setup, not GitHub", () => {
    // Read as text: vitest here does not compile TSX.
    const src = readFileSync(path.join(root, "components/OtherPlugins.tsx"), "utf8");
    const hosts = src.slice(src.indexOf("export const PLUGIN_HOSTS"), src.indexOf("] as const;"));
    expect(hosts).not.toMatch(/github|marketplace add|erict16/);
    for (const id of ["claude", "codex", "antigravity"]) expect(hosts).toContain(`setupZh("${id}"`);
    expect(hosts).toContain('SETUP("workbuddy")');
    expect(src).toContain("装好后提醒我新开一个对话");
    expect(src).toContain("then remind me to start a new chat");
    expect(hosts).toContain("plugin_manager");
  });

  it("installAntigravityDirect copies plugin cleanly and refuses unrelated folders", () => {
    const srcPlugin = path.join(root, "plugins", "oltc-selector");
    const base = mkdtempSync(path.join(tmpdir(), "oltc-agy-"));
    try {
      const destPlugin = path.join(base, "oltc-selector");
      installAntigravityDirect(srcPlugin, destPlugin);
      expect(existsSync(path.join(destPlugin, ".antigravity-plugin", "plugin.json"))).toBe(true);
      expect(existsSync(path.join(destPlugin, "skills", "tap-changer-selection", "SKILL.md"))).toBe(true);

      const stale = path.join(destPlugin, "stale.txt");
      writeFileSync(stale, "old");
      installAntigravityDirect(srcPlugin, destPlugin);
      expect(existsSync(stale)).toBe(false);

      writeFileSync(path.join(base, "keep.txt"), "keep");
      expect(() => installAntigravityDirect(srcPlugin, base)).toThrow(/unrelated directory/);
      expect(readFileSync(path.join(base, "keep.txt"), "utf8")).toBe("keep");
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});
