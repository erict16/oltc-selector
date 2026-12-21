import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { describe, expect, it } from "vitest";
import { MARKET_ENTRIES } from "../scripts/oltc-setup";
import { APP_VERSION } from "./appVersion";
import { commercialTypeExists } from "./typeExists";

const root = process.cwd();
// A temp folder, never pack/: a test run must not replace what `npm publish ./pack` sends.
const packDir = mkdtempSync(path.join(tmpdir(), "oltc-pack-"));
const bin = path.join(packDir, "bin", "oltc-mcp.js");

describe("selection-only pack", () => {
  it("exports only the plugin runtime", () => {
    const viteNode = path.join(root, "node_modules", "vite-node", "dist", "cli.mjs");
    const pack = spawnSync(process.execPath, [viteNode, path.join(root, "scripts", "pack-mcp.ts")], {
      cwd: root,
      encoding: "utf8",
      // OLTC_PACK_TEST: no page CSS needed (CI tests run before the build); lib/panelCss.test.ts covers it.
      env: { ...process.env, OLTC_PACK_DIR: packDir, OLTC_PACK_TEST: "1" },
    });
    expect(pack.status, pack.stderr + pack.stdout).toBe(0);
    expect(existsSync(bin)).toBe(true);
    const packedPkg = JSON.parse(
      readFileSync(path.join(packDir, "package.json"), "utf8"),
    );
    expect(packedPkg.name).toBe("oltc-selector");
    expect(packedPkg.version).toBe(APP_VERSION);
    expect(packedPkg.bin).toEqual({ "oltc-mcp": "bin/oltc-mcp.js" });
    // market/: the plugin for `oltc-mcp setup <agent>` (#149).
    expect(packedPkg.files).toEqual(["bin/oltc-mcp.js", "market", "README.md", "LICENSE"]);
    expect(existsSync(path.join(packDir, "market", "plugins", "oltc-selector", "skills", "tap-changer-selection", "SKILL.md"))).toBe(true);
    for (const entry of MARKET_ENTRIES) {
      expect(existsSync(path.join(packDir, "market", entry)), entry).toBe(true);
    }
    const js = readFileSync(bin, "utf8");
    expect(js).not.toMatch(/listRmb|basePrices\.data\.json|quoteCases/);
  }, 20_000);

  // Runs after the test above has packed. The MCP file stands alone: no node_modules beside it.
  it("bundles oltc-mcp.js, which answers over stdio for OLTC and OCTC", async () => {
    const mcpBin = bin;
    expect(existsSync(mcpBin)).toBe(true);
    const js = readFileSync(mcpBin, "utf8");
    expect(js.includes("listRmb")).toBe(false);
    expect(js.includes("quoteCases")).toBe(false);
    const v = spawnSync(process.execPath, [mcpBin, "--version"], { encoding: "utf8" });
    expect(v.stdout.trim()).toBe(`oltc-mcp ${APP_VERSION}`);

    const client = new Client({ name: "pack-audit", version: "0" });
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [mcpBin], cwd: packDir, env: { ...process.env, OLTC_NO_UPDATE_CHECK: "1" } as Record<string, string> }));
    const r = await client.callTool({
      name: "select_tap_changer",
      arguments: { iu: 350, um: 40.5, conn: "D", reg: "W", pm: 8 },
    });
    expect((r.structuredContent as { model: string }).model).toBe("VCV-GIII-350D/40.5-10193W");
    expect(r.structuredContent).not.toHaveProperty("cli");
    const repeat = await client.callTool({name:"select_tap_changer",arguments:{iu:350,um:40.5,conn:"D",reg:"W",pm:8}});
    expect(repeat.structuredContent).toEqual(r.structuredContent);
    const off = await client.callTool({name:"select_tap_changer",arguments:{octc:true,iu:800,um:72.5,conn:"D",series:"II",contact:"6x5"}});
    const code = (off.structuredContent as {model:string}).model;
    expect(code).toMatch(/^WS[LG]/);
    expect(commercialTypeExists(code)).toBe(true);
    await client.close();
  }, 20_000);
});
