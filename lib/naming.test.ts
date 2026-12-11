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
  it("CLI text gives the export type, then the domestic one, labelled", () => {
    const { out } = run(DUTY);
    const [first, second] = out.split("\n");
    expect(first).toBe("CM2III-500Y/72.5B-10193W");
    expect(second).toBe("国内型号：VCMIII-500Y/72.5B-10193W");
  });
  it("--naming domestic swaps them", () => {
    const { out } = run([...DUTY, "--naming", "domestic", "--lang", "en"]);
    const [first, second] = out.split("\n");
    expect(first).toBe("VCMIII-500Y/72.5B-10193W");
    expect(second).toBe("Export type: CM2III-500Y/72.5B-10193W");
  });
  it("a family with one name gets no second line", () => {
    const { out } = run(["--iu", "600", "--um", "126", "--conn", "Y", "--reg", "W", "--pm", "8", "--ust", "3800"]);
    expect(out.split("\n")[1]).not.toMatch(/国内型号|出口型号/);
  });
  it("JSON always carries both names", () => {
    const j = JSON.parse(run([...DUTY, "--json"]).out);
    expect(j.naming).toBe("export");
    expect(j.modelExport).toBe("CM2III-500Y/72.5B-10193W");
    expect(j.modelDomestic).toBe("VCMIII-500Y/72.5B-10193W");
  });
  it("rejects an unknown naming", () => {
    expect(run([...DUTY, "--naming", "china"]).code).toBe(1);
  });
  it("MCP select passes naming through", () => {
    const r = runSelect({ mva: 50, kv: 220, tap: "neutral", reg: "W", pm: 8, step_pct: 1.5, naming: "domestic" });
    expect(r.model).toBe("VCMIII-500Y/72.5B-10193W");
    expect(r.modelExport).toBe("CM2III-500Y/72.5B-10193W");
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
