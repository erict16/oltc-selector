import { expect, it } from "vitest";
import { runSelect, explainType } from "./mcp";

const duty = { iu: 340, um: 72.5, conn: "Y", pm: 8, mid: 3, ust: 900 } as const;
it.each([
  ["CV2III-350Y/72.5-10193W", "combined", "compound"],
  ["CM2III-500Y/72.5B-10193W", "compound", "combined"],
] as const)("checks the requested construction of %s", (type, wrong, right) => {
  expect(explainType(type, "en", { ...duty, structure: wrong }).review)
    .toMatchObject({ status: "outside", configurationFits: false });
  expect(explainType(type, "en", { ...duty, structure: right }).review)
    .toMatchObject({ configurationFits: true });
});

const auto = { kind: "auto", tap: "neutral", mva: 200, hv: 400, mv: 220, pm: 10, step_pct: 1 } as const;
it("requires maker current for loaded tertiary only on neutral autos", () => {
  const loaded = { ...auto, tertiary_loaded: true };
  expect(runSelect(loaded)).toMatchObject({ status: "unresolved", model: null, scenarios: [] });
  expect(explainType("SHZVIII-400Y/72.5C-12233W", "zh", loaded).review).toMatchObject({ status: "unresolved" });
  expect(runSelect({ ...loaded, os_imax: 300 }).model).toBeTruthy();
  expect(runSelect({ ...loaded, tap: "junction" }).status).not.toBe("unresolved");
  expect(runSelect(auto).model).toBeTruthy();
});
it.each(["tertiary winding continuously loaded", "第三绕组持续带负荷", "三次绕组带载", "loaded tertiary"])("detects %s", text => {
  const line = "200 MVA 400±10x1%/220/33 kV YNa0d11 ";
  expect(runSelect({ line: line + text, tap: "neutral" }).status).toBe("unresolved");
  expect(runSelect({ line: line + "tertiary not loaded", tap: "neutral" }).model).toBeTruthy();
});

const cage = { octc: true, structure: "cage", series: "IV", conn: "Y", iu: 580, um: 72.5, pos: 5, across_li: 158.1 } as const;
it("keeps a fixed opening separate from an automatic cage choice", () => {
  expect(runSelect({ ...cage, contact: "6×5a" })).toMatchObject({
    ok: false, status: "outside", alts: [], cautions: [expect.stringContaining("开孔")],
    review: { configurationFits: false, cageMismatch: { requested: "A", actual: "B" } },
  });
  expect(runSelect({ ...cage, contact: "6x5" })).toMatchObject({ ok: true, modelExport: "WSLIV-600Y/72.5-6x5B" });
  expect(runSelect({ ...cage, contact: "6x5B", across_li: 150 })).toMatchObject({ ok: true, modelExport: "WSLIV-600Y/72.5-6x5B" });
  expect(runSelect({ ...cage, contact: "6x5A", across_li: 158 }).ok).toBe(true);
});

it("does not offer a larger cage among the alternatives for a fixed opening", () => {
  const args = { ...cage, iu: 799, across_li: 158 };
  expect(runSelect({ ...args, contact: "6x5A" })).toMatchObject({
    ok: true, modelExport: "WSLIV-800Y/72.5-6x5A", alts: [],
  });
  expect(runSelect({ ...args, contact: "6x5" }).alts).toContain("WSLIV-1000Y/72.5-6x5B");
});
