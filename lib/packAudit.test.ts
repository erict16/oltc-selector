import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "./appVersion";
import { commercialTypeExists } from "./typeExists";

const root = process.cwd();
const bin = path.join(root, "pack", "bin", "oltc.js");

describe("selection-only pack", () => {
  it("bundles oltc.js without prices and prints a stable legal primary", () => {
    const pack = spawnSync(process.execPath, [path.join(root, "scripts", "pack-cli.mjs")], {
      cwd: root,
      encoding: "utf8",
    });
    expect(pack.status, pack.stderr + pack.stdout).toBe(0);
    expect(existsSync(bin)).toBe(true);
    const packedPkg = JSON.parse(
      readFileSync(path.join(root, "pack", "package.json"), "utf8"),
    );
    expect(packedPkg.name).toBe("oltc-selector");
    expect(packedPkg.version).toBe(APP_VERSION);
    expect(packedPkg.bin).toEqual({ oltc: "bin/oltc.js", "oltc-mcp": "bin/oltc-mcp.js" });
    const js = readFileSync(bin, "utf8");
    expect(js.includes("listRmb")).toBe(false);
    expect(js.includes('"listRmb"')).toBe(false);
    expect(js.includes("basePrices.data.json")).toBe(false);
    expect(js.includes("quoteCases")).toBe(false);
    expect(existsSync(path.join(root, "lib", "basePrices.data.json"))).toBe(
      false,
    );
    expect(js).not.toMatch(/coeff|CNY|USD/);

    const argv = ["--iu", "350", "--um", "40.5", "--conn", "D", "--reg", "W", "--pm", "8"];
    const once = spawnSync(process.execPath, [bin, ...argv], {
      cwd: path.join(root, "pack"),
      encoding: "utf8",
    });
    const twice = spawnSync(process.execPath, [bin, ...argv], {
      cwd: path.join(root, "pack"),
      encoding: "utf8",
    });
    expect(once.status, once.stderr).toBe(0);
    expect(once.stdout).toBe(twice.stdout);
    const primary = once.stdout.trim().split(/\r?\n/)[0]!;
    expect(primary).toBe("VCV-GIII-350D/40.5-10193W");
    expect(commercialTypeExists(primary)).toBe(true);
    expect(once.stdout).not.toMatch(/RMB|CNY|USD|listRmb|coeff/i);

    const octc = spawnSync(
      process.execPath,
      [bin, "--octc", "--iu", "800", "--um", "72.5", "--conn", "D", "--series", "II", "--contact", "6x5"],
      { cwd: path.join(root, "pack"), encoding: "utf8" },
    );
    expect(octc.status, octc.stderr).toBe(0);
    const octcPrimary = octc.stdout.trim().split(/\r?\n/)[0]!;
    expect(octcPrimary.startsWith("WSL") || octcPrimary.startsWith("WSG")).toBe(
      true,
    );
    expect(commercialTypeExists(octcPrimary)).toBe(true);
  });

  // Runs after the test above has packed. The MCP file stands alone: no node_modules beside it.
  it("bundles oltc-mcp.js, which answers over stdio with the CLI's type", async () => {
    const mcpBin = path.join(root, "pack", "bin", "oltc-mcp.js");
    expect(existsSync(mcpBin)).toBe(true);
    const js = readFileSync(mcpBin, "utf8");
    expect(js.includes("listRmb")).toBe(false);
    expect(js.includes("quoteCases")).toBe(false);
    const v = spawnSync(process.execPath, [mcpBin, "--version"], { encoding: "utf8" });
    expect(v.stdout.trim()).toBe(`oltc-mcp ${APP_VERSION}`);

    const client = new Client({ name: "pack-audit", version: "0" });
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [mcpBin], cwd: path.join(root, "pack"), env: { ...process.env, OLTC_NO_UPDATE_CHECK: "1" } as Record<string, string> }));
    const r = await client.callTool({
      name: "select_tap_changer",
      arguments: { iu: 350, um: 40.5, conn: "D", reg: "W", pm: 8 },
    });
    expect((r.structuredContent as { model: string }).model).toBe("VCV-GIII-350D/40.5-10193W");
    await client.close();
  }, 20_000);
});
