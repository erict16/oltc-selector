import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findPick, PAGE, pageUrl } from "../plugins/oltc-selector/sidebar/sidebar";
import { decodeForm } from "./formUrl";
import { createOltcServer } from "./mcp";

async function select(args: Record<string, unknown>) {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createOltcServer().connect(serverSide);
  const client = new Client({ name: "test", version: "0" });
  await client.connect(clientSide);
  return client.callTool({ name: "select_tap_changer", arguments: args });
}

describe("Claude Code sidebar (plugins/oltc-selector/sidebar)", () => {
  it("the manifest loads the sidebar hook", () => {
    const m = JSON.parse(readFileSync("plugins/oltc-selector/.claude-plugin/plugin.json", "utf8"));
    expect(m.hooks).toBe("./sidebar/hooks.json");
    const h = JSON.parse(readFileSync("plugins/oltc-selector/sidebar/hooks.json", "utf8"));
    expect(h.modules).toEqual(["./sidebar.ts"]);
  });

  it("reads the form from the MCP text answer and opens the public page on it", async () => {
    const r = (await select({ line: "120MVA 220±8x1.25%/66/10.5kV YNa0d11", kind: "auto", tap: "junction" })) as {
      content: { type: string; text: string }[];
    };
    // The text alone, as a host that drops structuredContent passes it.
    const j = findPick(r.content);
    expect(j?.model).toBe("3xVCMI-500/170C-10193W");
    const url = pageUrl(j!)!;
    expect(url.startsWith(`${PAGE}?from=plugin&lang=zh&naming=domestic#`)).toBe(true);
    const form = decodeForm(url.split("#")[1]);
    expect(JSON.stringify(form)).toContain('"kind":"auto"');
    expect(JSON.stringify(form)).toContain('"tapPoint":"auto_junction"');
  });

  it("the page the sidebar opens loads no visit statistics", () => {
    const layout = readFileSync("app/layout.tsx", "utf8");
    expect(layout).toContain("[?&]from=plugin(&|$)");
  });

  it("opens nothing when there is no type", async () => {
    const r = await select({ iu: 99999, um: 72.5 });
    const j = findPick((r as { content: unknown }).content);
    expect(j && pageUrl(j)).toBeFalsy();
  });
});
