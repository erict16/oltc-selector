import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "./appVersion";
import { KNOWN_FLAGS, runCli } from "./cli";
import { createOltcServer, explainType, INSTRUCTIONS, SELECT_SHAPE, selectArgv, type SelectArgs } from "./mcp";
import { commercialTypeExists } from "./typeExists";

async function connect() {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createOltcServer().connect(serverSide);
  const client = new Client({ name: "test", version: "0" });
  await client.connect(clientSide);
  return client;
}

function cliJson(argv: string[]): Record<string, unknown> {
  let out = "";
  runCli(["--json", "--no-update-check", ...argv], { stdout: (s) => (out += s), stderr: () => {} });
  return JSON.parse(out);
}

describe("oltc MCP server", () => {
  it("keeps its instructions whole where a host cuts them at 2 KB", () => {
    expect(Buffer.byteLength(INSTRUCTIONS)).toBeLessThan(2000);
  });

  it("offers its read-only tools and says to relay assumptions", async () => {
    const client = await connect();
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name)).toEqual(["selection_guide", "select_tap_changer", "read_selector_panel", "explain_type"]);
    for (const t of tools) expect(t.annotations?.readOnlyHint).toBe(true);
    expect(client.getServerVersion()?.version).toBe(APP_VERSION);
    expect(client.getInstructions()).toMatch(/assumptions/);
    const { resources } = await client.listResources();
    expect(resources.some((r) => r.uri === "ui://oltc-selector/panel.html")).toBe(true);
    await client.close();
  });

  // The MCP answer is the CLI's --json answer, plus the disclaimer.
  const cases: [string, SelectArgs, string[]][] = [
    ["tender line, autotransformer", { line: "125MVA 225±8x1,25%/115/35kV YNa0d11", earth_um: 252, lang: "en" },
      ["--lang", "en", "--line", "125MVA 225±8x1,25%/115/35kV YNa0d11", "--earth-um", "252", "--naming", "export"]],
    ["capacity at the neutral", { mva: 25, kv: 110, tap: "neutral" }, ["--mva", "25", "--kv", "110", "--tap", "neutral"]],
    ["current and Um, delta", { iu: 350, um: 40.5, conn: "D" }, ["--iu", "350", "--um", "40.5", "--conn", "D"]],
    ["off-circuit", { octc: true, iu: 800, um: 72.5, conn: "D", series: "II", contact: "6x5" },
      ["--octc", "--iu", "800", "--um", "72.5", "--conn", "D", "--series", "II", "--contact", "6x5"]],
    ["dry-type, linear", { mva: 1.6, kv: 33, tap: "line", mount: "dry", reg: "0", pm: 4 },
      ["--mva", "1.6", "--kv", "33", "--tap", "line", "--mount", "dry", "--reg", "0", "--pm", "4"]],
    ["combined wanted", { iu: 600, um: 72.5, structure: "combined" }, ["--iu", "600", "--um", "72.5", "--structure", "combined"]],
    ["earth Um from the OS", { mva: 25, kv: 110, tap: "neutral", earth_um: 126 },
      ["--mva", "25", "--kv", "110", "--tap", "neutral", "--earth-um", "126"]],
    ["missing duty is an error", { kv: 110 }, ["--kv", "110"]],
  ];
  for (const [name, args, argv] of cases) {
    it(`same answer as the CLI: ${name}`, async () => {
      const client = await connect();
      const r = await client.callTool({ name: "select_tap_changer", arguments: args });
      const sc = r.structuredContent as Record<string, unknown>;
      const { cli, disclaimer, review: _review, status: _status, web: _web, lang: _lang, ...rest } = sc;
      // The working lives in the panel / web page (2026-12-20/21): neither formulas nor a page URL in the reply.
      const { formulas: _formulas, ...fromCli } = cliJson(argv) as Record<string, unknown>;
      expect(rest).toEqual(fromCli);
      expect(sc).not.toHaveProperty("formulas");
      expect(sc).not.toHaveProperty("page");
      expect(r.isError).toBe(sc.ok === false);
      expect(cli).toBeUndefined();
      expect(disclaimer).toBeTruthy();
      if (sc.ok) expect(commercialTypeExists(sc.model as string)).toBe(true);
      // The text a model reads is the same object (without panel-only web/lang).
      const text = (r.content as { type: string; text: string }[])[0]!.text;
      const { web: _w, lang: _l, ...forModel } = sc;
      expect(JSON.parse(text)).toEqual(forModel);
      await client.close();
    });
  }

  it("turns every parameter into a CLI flag", () => {
    const all: Record<string, unknown> = {};
    for (const key of Object.keys(SELECT_SHAPE)) all[key] = key === "octc" ? true : key === "medium" ? "oil" : "x";
    const argv = selectArgv(all as SelectArgs);
    for (const key of Object.keys(SELECT_SHAPE)) {
      if (key === "lang") continue;
      const flag = key === "octc" ? "--octc" : key === "medium" ? "--oil" : `--${key.replace(/_/g, "-")}`;
      expect(argv, key).toContain(flag);
    }
    expect(argv).not.toContain("--lang");
  });

  it("has a parameter for every CLI flag", () => {
    // Output, aliases and the removed --market have none; --vacuum / --oil are `medium`.
    const none = new Set([
      "--help", "--version", "--json", "--lang", "--no-update-check", "--market",
      "--imax", "--connection", "--positions", "--nameplate", "--auto", "--duty",
      "--vacuum", "--oil",
    ]);
    const params = new Set(Object.keys(SELECT_SHAPE).map((k) => `--${k.replace(/_/g, "-")}`));
    for (const flag of KNOWN_FLAGS) {
      if (!none.has(flag)) expect(params, `no MCP parameter for ${flag}`).toContain(flag);
    }
    expect(params).toContain("--medium");
  });

  it("rejects a parameter of the wrong kind before the engine runs", async () => {
    const client = await connect();
    const r = await client.callTool({ name: "select_tap_changer", arguments: { mva: "25", kv: 110 } });
    expect(r.isError).toBe(true);
    await client.close();
  });

  it("explains a type part by part", () => {
    const e = explainType("CV2III-350Y/72.5-10193W");
    expect(e).toMatchObject({
      ok: true,
      exists: true,
      units: 1,
      phases: "III",
      currentA: 350,
      connection: "Y",
      umKv: 72.5,
      selectorGrade: null,
      tapCode: "10193W",
      tapCodeParts: { contactPitch: 10, operatingPositions: 19, midPositions: 3, transformerTaps: 17 },
    });
    expect((e.family as { code: string }).code).toBe("CV2");
    expect(explainType("3x CM2 I-500/252D-10193W").exists).toBe(true);
    expect(explainType("WSLIV-600D/72.5-9x8D")).toMatchObject({
      ok: true,
      exists: true,
      currentA: 600,
      connection: "D",
      umKv: 72.5,
      selectorGrade: null,
      cageSize: "D",
      tapCode: "9x8",
      tapCodeParts: { contact: "9x8", contactPitch: 9, operatingPositions: 8 },
    });
  });

  it("says when a type does not exist, and when it cannot be read", async () => {
    const no = explainType("CM2III-500D/72.5-10193W", "en");
    expect(no.ok).toBe(true);
    expect(no.exists).toBe(false);
    expect((no.notes as string[]).join(" ")).toMatch(/select_tap_changer/);
    expect((no.notes as string[]).join(" ")).not.toMatch(/2025/);

    const client = await connect();
    const r = await client.callTool({ name: "explain_type", arguments: { type: "hello" } });
    expect(r.isError).toBe(true);
    expect((r.structuredContent as { errors: string[] }).errors.length).toBe(1);
    await client.close();
  });
});

describe("catalogue and rating boundaries", () => {
  it("recognises every indexed cage type under its original family", async () => {
    const { keys } = (await import("./listIndex.data.json")).default;
    for (const key of keys) {
      expect(explainType(key), key).toMatchObject({ exists: true, family: { code: key.slice(0, 3) } });
    }
  });

  it.each(["CM2III-500Y/72.5B-99999", "CM2III-500Y/72.5B-99999W", "CM2III-500Y/72.5B-10993W",
    "CV2III-350Y/72.5-18353W", "CM2III-500Y/72.5BB-10193W"])("rejects %s", (type) => {
    expect(explainType(type).exists).toBe(false);
  });

  it.each([["6x5", 5], ["7x6", 6], ["12x11", 11], ["18x17", 17]] as const)(
    "checks both sides of cage contact %s", (contact, limit) => {
      const argv = ["--octc", "--structure", "cage", "--series", "IV", "--iu", "800",
        "--um", "72.5", "--conn", "Y", "--contact", contact, "--pos"];
      expect(cliJson([...argv, String(limit)]).ok).toBe(true);
      expect(cliJson([...argv, String(limit + 1)]).ok).toBe(false);
    },
  );

  it("does not round an above-rating duty down", () => {
    const argv = ["--um", "72.5", "--conn", "Y", "--pm", "8", "--ust", "800", "--iu"];
    expect(cliJson([...argv, "350"]).modelExport).toContain("-350Y");
    expect(cliJson([...argv, "350.01"]).modelExport).toContain("-600Y");
  });
});

describe("catalogue editions and panel transfer", () => {
  it("reserves the 2500 A exception for lookup and selects the listed 3000 A VI row", () => {
    const row = explainType("WSLVI-2500/40.5-3x2B");
    expect(row.exists).toBe(true);
    expect(row.notes).toEqual([expect.stringContaining("2500 A")]);
    const args = ["--octc","--structure","cage","--series","VI","--pos","2","--um","40.5","--conn","D","--iu"];
    expect(cliJson([...args,"2480"]).modelExport).toBe("WSLVI-3000/72.5-3x2B");
    expect(cliJson([...args,"3000.001"]).ok).toBe(false);
    expect(commercialTypeExists("WSLIV-3000Y/72.5-10x9D")).toBe(false);
  });

  it("reads a VII B cage above 5 positions with a factory review and never picks it (only the 2013 book has it)", () => {
    const row = explainType("WSLVII-600D/72.5-10x9B");
    expect(row.exists).toBe(true);
    expect(row.notes).toEqual(["须厂家技术评审：B 笼超过 5 档。"]);
    const result = cliJson(["--octc","--structure","cage","--series","VII","--pos","9","--um","72.5","--conn","D","--iu","598"]);
    expect(result.modelExport).toBe("WSLVII-600D/72.5-10x9E");
  });

  it("preserves star winding and line end on the current path", async () => {
    const client = await connect();
    try {
      const selected = await client.callTool({name:"select_tap_changer", arguments:{iu:675,kv:33,um:40.5,tap:"line",winding:"star",range:"+3/-15",ust:310}});
      const sc = selected.structuredContent as {web:string; modelExport:string};
      expect(sc.web).toContain("tap=line_end");
      const panel = await client.callTool({name:"read_selector_panel",arguments:{web:sc.web}});
      expect(panel.structuredContent).toMatchObject({ok:true,modelExport:sc.modelExport});
    } finally {
      await client.close();
    }
  });
});
