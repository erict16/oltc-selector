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
  it("CLI gives the domestic type by default and asks under 假定", () => {
    const { out } = run(DUTY);
    expect(out.split("\n")[0]).toBe("VCMIII-500Y/72.5B-10193W");
    expect(out).not.toMatch(/CM2/);
    expect(out).toMatch(/假定：.*型号按国内（未指定）/);
  });
  it("--naming export gives the export type and no longer asks", () => {
    const { out } = run([...DUTY, "--naming", "export"]);
    expect(out.split("\n")[0]).toBe("CM2III-500Y/72.5B-10193W");
    expect(out).not.toMatch(/VCM|型号按/);
    const j = JSON.parse(run([...DUTY, "--naming", "export", "--json"]).out);
    expect(j.assumptions).toContain("型号按出口");
  });
  it("English output asks too", () => {
    expect(run([...DUTY, "--lang", "en"]).out).toMatch(/Assumed: .*domestic type names \(not stated\)/);
  });
  it("JSON gives one name and the naming", () => {
    const j = JSON.parse(run([...DUTY, "--json"]).out);
    expect(j.model).toBe("VCMIII-500Y/72.5B-10193W");
    expect(j.naming).toBe("domestic");
    expect(j.modelExport).toBeUndefined();
    expect(j.assumptions).toContain("型号按国内（未指定）");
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
