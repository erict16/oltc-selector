import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { webHashFromArgv } from "./cliToForm";
import { SELECT_SHAPE } from "./mcp";

/** 2026-12-18 Eric: hand-picked grade, a1, c1/c2 only for coarse/fine, mid-winding. */
function run(argv: string[]) {
  let out = "";
  let err = "";
  runCli([...argv, "--json", "--no-update-check"], { stdout: (s) => (out += s), stderr: (s) => (err += s) });
  return out ? JSON.parse(out) : { error: err };
}

describe("form changes 2026-12-18", () => {
  it("mid-winding carries the line-end current and step voltage, at the line-end class", () => {
    const base = ["--mva", "120", "--kv", "132", "--winding", "delta", "--pm", "8", "--step-pct", "1.25"];
    const line = run([...base, "--tap", "line"]);
    const mid = run([...base, "--tap", "mid"]);
    expect(mid.modelExport).toBe(line.modelExport);
    expect(mid.resolved.throughCurrentA).toBeCloseTo(line.resolved.throughCurrentA, 1);
    expect(mid.cautions.join()).toContain("开关在绕组中部");
  });
  it("mid-winding takes a lower stated class without a warning", () => {
    const r = run(["--mva", "120", "--kv", "132", "--winding", "delta", "--tap", "mid", "--pm", "8", "--step-pct", "1.25", "--earth-um", "72.5"]);
    expect(r.modelExport).toMatch(/\/72\.5-/);
    expect(r.cautions.join()).not.toContain("低于");
  });
  it("a1 above every brochure value gives no type", () => {
    const r = run(["--iu", "300", "--um", "72.5", "--ust", "800", "--pm", "8", "--structure", "compound", "--a1-li", "250"]);
    expect(r.modelExport ?? null).toBeNull();
  });
  it("a1 inside CM2's 150 / 30 keeps CM2", () => {
    const r = run(["--iu", "300", "--um", "72.5", "--ust", "800", "--pm", "8", "--structure", "combined", "--a1-li", "150", "--a1-ac", "30"]);
    expect(r.modelExport).toMatch(/^CM2III-500Y\/72\.5B/);
  });
  it("a1 and mid reach the page and the MCP", () => {
    const hash = webHashFromArgv(["--iu", "300", "--um", "72.5", "--ust", "800", "--a1-li", "150", "--grade", "C"]);
    expect(hash).toContain("a1li=150");
    expect(hash).toContain("sz=C");
    expect(Object.keys(SELECT_SHAPE)).toEqual(expect.arrayContaining(["a1_li", "a1_ac"]));
    expect(webHashFromArgv(["--mva", "50", "--kv", "110", "--tap", "mid"])).toContain("tap=winding_mid");
  });
});
