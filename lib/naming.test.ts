import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { explainType, runSelect } from "./mcp";

const run = (argv: string[]) => {
  let out = "";
  const code = runCli(argv, { stdout: (s) => (out += s), stderr: () => {} });
  return { code, out };
};
const DUTY = ["--mva", "50", "--kv", "220", "--tap", "neutral", "--reg", "W", "--pm", "8", "--step-pct", "1.5"];

describe("export and domestic names (#110)", () => {
  it("CLI gives the domestic type first and the export name under it, and never asks", () => {
    const { out } = run(DUTY);
    const lines = out.split("\n");
    expect(lines[0]).toBe("VCMIII-500Y/72.5B-10193W");
    expect(lines[1]).toBe("出口型号：CM2III-500Y/72.5B-10193W");
    expect(out).not.toMatch(/型号按/);
  });
  it("--naming export turns the order round", () => {
    const { out } = run([...DUTY, "--naming", "export"]);
    const lines = out.split("\n");
    expect(lines[0]).toBe("CM2III-500Y/72.5B-10193W");
    expect(lines[1]).toBe("国内型号：VCMIII-500Y/72.5B-10193W");
    const j = JSON.parse(run([...DUTY, "--naming", "export", "--json"]).out);
    expect(j.assumptions).toContain("型号按出口");
  });
  it("English output names the export type too", () => {
    expect(run([...DUTY, "--lang", "en"]).out.split("\n")[1]).toBe("Export name: CM2III-500Y/72.5B-10193W");
  });
  it("JSON gives both names", () => {
    const j = JSON.parse(run([...DUTY, "--json"]).out);
    expect(j.model).toBe("VCMIII-500Y/72.5B-10193W");
    expect(j.naming).toBe("domestic");
    expect(j.modelDomestic).toBe("VCMIII-500Y/72.5B-10193W");
    expect(j.modelExport).toBe("CM2III-500Y/72.5B-10193W");
    expect(j.assumptions.join(" ")).not.toMatch(/型号按/);
  });
  it("rejects an unknown naming", () => {
    expect(run([...DUTY, "--naming", "china"]).code).toBe(1);
  });
  it("MCP select passes naming through", () => {
    const base = { mva: 50, kv: 220, tap: "neutral" as const, reg: "W" as const, pm: 8, step_pct: 1.5 };
    expect(runSelect(base).model).toBe("VCMIII-500Y/72.5B-10193W");
    expect(runSelect({ ...base, naming: "export" }).model).toBe("CM2III-500Y/72.5B-10193W");
  });
  it("MCP explain_type reads every domestic name and says which it was", () => {
    for (const [dom, exp] of [
      ["VCMIII-500Y/252D-10193W", "CM2III-500Y/252D-10193W"],
      ["VCV-GIII-350Y/72.5-10193W", "CV2III-350Y/72.5-10193W"],
      ["CHVTIII-1300Y/126C-10193W", "SHZVGIII-1300Y/126C-10193W"],
    ]) {
      const r = explainType(dom);
      expect(r.ok).toBe(true);
      expect(r.modelExport).toBe(exp);
      expect(r.modelDomestic).toBe(dom);
      expect(r.inputNaming).toBe("domestic");
      expect((r.family as { code: string } | null)?.code).toBeTruthy();
    }
    expect(explainType("CM2III-500Y/252D-10193W").inputNaming).toBe("export");
  });
});
