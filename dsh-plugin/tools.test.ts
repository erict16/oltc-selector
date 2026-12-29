import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { explainTool, panelTool, selectTool, webFile, WEB_PATH } from "./src/tools";
import { COPY } from "./src/client";
import { decodeForm } from "../lib/formUrl";

/** Paths the Harness's result check refuses: undefined, NaN, Infinity, -0, class instances. */
function lossy(v: unknown, at = "$"): string[] {
  if (v === null || typeof v === "string" || typeof v === "boolean") return [];
  if (typeof v === "number") return Number.isFinite(v) && !Object.is(v, -0) ? [] : [`${at}: ${v}`];
  if (Array.isArray(v)) return v.flatMap((x, i) => lossy(x, `${at}[${i}]`));
  if (typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype) {
    return Object.entries(v).flatMap(([k, x]) => lossy(x, `${at}.${k}`));
  }
  return [`${at}: ${typeof v}`];
}

describe("DeepSeek Harness plugin tools (#113)", () => {
  it.each([
    // The customer's own calls on 3.6.2 (2026-12-29), then the other branches.
    { line: "25MVA 110±8×1.25%/10.5kV YNd11，高压侧中性点调压，双绕组", kind: "two", winding: "star", tap: "neutral" },
    { mva: 25, kv: 110, kind: "two", winding: "star", tap: "neutral", range: "±8×1.25%" },
    { line: "25MVA 110±8×1.25%/10.5kV YNd11", lang: "en" },
    { mva: 25, kv: 110 },
    { kind: "auto", tap: "neutral", regulates: "hv", mva: 240, hv: 220, mv: 115 },
    { kind: "auto", tap: "junction", mva: 180, hv: 220, mv: 115, earth_ac: 140 },
    { octc: true, iu: 580, um: 72.5, conn: "Y", pos: 5 },
    { octc: true, iu: 56.1, um: 12, conn: "D", pm: 2, step_pct: 2.5 },
    { mva: 25, kv: 110, across_li: 9999 },
  ])("gives results the Harness accepts: %j", async (duty) => {
    const r = await selectTool.execute(duty);
    expect(lossy(r)).toEqual([]);
    expect(lossy(selectTool.output.presentationMeta!(duty, r))).toEqual([]);
    const type = (r.model as string | null) ?? "VCV-GIII-350Y/72.5-10193W";
    expect(lossy(await explainTool.execute({ type, duty }))).toEqual([]);
    const web = (r.web as string) || "default";
    const p = await panelTool.execute({ web });
    expect(lossy(p)).toEqual([]);
    expect(lossy(panelTool.output.presentationMeta!({ web }, p))).toEqual([]);
  });

  it("select_tap_changer gives the MCP's result and the panel's form", async () => {
    const r = await selectTool.execute({ line: "25MVA 110±8x1.25%/10.5kV YNd11" });
    expect(r.model).toBe("VCV-GIII-350Y/72.5-10193W");
    expect(typeof r.web).toBe("string");
    const { form } = decodeForm(r.web as string);
    expect(form.transformerMva).toBe(25);
    expect(form.windingRatedKv).toBe(110);
    // The form is for the panel, not the model.
    const text = selectTool.output.render({}, r)[0]!.text;
    expect(text).not.toContain('"web"');
    expect(selectTool.output.presentationMeta!({}, r)).toEqual({ web: r.web, model: r.model, naming: "domestic", lang: "zh" });
  });

  it("the panel's form gives the same type back", async () => {
    const r = await selectTool.execute({ mva: 50, kv: 220, tap: "neutral", reg: "W", pm: 8, step_pct: 1.5 });
    const p = await panelTool.execute({ web: r.web as string });
    expect(p.model).toBe(r.model);
    const exp = await panelTool.execute({ web: r.web as string, naming: "export" });
    expect(exp.model).not.toBe(r.model);
  });

  it("preserves the required cage on readback and withholds a failed substitution", async () => {
    const duty = { octc: true, structure: "cage", series: "IV", conn: "Y", iu: 580, um: 72.5, pos: 5 };
    const fixed = await selectTool.execute({ ...duty, contact: "6×5b", across_li: 150 });
    expect(fixed.web).toBeTruthy();
    expect(await panelTool.execute({ web: fixed.web })).toMatchObject({ ok: true, modelExport: "WSLIV-600Y/72.5-6x5B" });
    expect(await selectTool.execute({ ...duty, contact: "6x5A", across_li: 158.1 })).toMatchObject({
      web: "", ok: false, status: "outside",
    });
  });

  it("the untouched panel reads as the default form", async () => {
    const p = await panelTool.execute({ web: "default" });
    expect(p.ok).toBe(true);
    expect(p.model).toBe("VCV-GIII-350Y/72.5-10193W");
  });

  it("a call the tool refuses opens no panel (2026-12-12)", async () => {
    // --step-pct beside --iu is refused; the page would still have sized a type.
    const r = (await selectTool.execute({ octc: true, iu: 56.1, um: 12, conn: "D", pm: 2, step_pct: 2.5 })) as {
      ok: boolean;
      web: string;
    };
    expect(r.ok).toBe(false);
    expect(r.web).toBe("");
  });
  it("a bad argument is an error, not a crash", async () => {
    await expect(selectTool.execute({ mva: "big" })).rejects.toThrow(/mva/);
  });

  it("explain_type reads a domestic name", async () => {
    const r = await explainTool.execute({ type: "VCV-GIII-350Y/72.5-10193W" });
    expect(r.ok).not.toBe(false);
  });

  it("parameters are plain JSON Schema objects", () => {
    for (const t of [selectTool, explainTool, panelTool]) {
      expect(t.parameters.type).toBe("object");
      expect(t.parameters.$schema).toBeUndefined();
    }
  });

  it("serves only files inside the page folder", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "oltc-web-"));
    mkdirSync(path.join(root, "mcp"));
    writeFileSync(path.join(root, "index.html"), "<html>");
    writeFileSync(path.join(root, "mcp", "index.html"), "<html>");
    writeFileSync(path.join(root, "secret.env"), "x");
    expect((await webFile(root, `${WEB_PATH}/`))?.type).toMatch(/html/);
    expect((await webFile(root, `${WEB_PATH}/mcp`))?.file).toBe(path.join(root, "mcp", "index.html"));
    expect(await webFile(root, `${WEB_PATH}/../package.json`)).toBeNull();
    expect(await webFile(root, `${WEB_PATH}/%2e%2e/package.json`)).toBeNull();
    expect(await webFile(root, `${WEB_PATH}/secret.env`)).toBeNull();
    expect(await webFile(root, `${WEB_PATH}/%E0%A4%A`)).toBeNull();
  });

  it("the panel has its words in every language it ships", () => {
    const keys = Object.keys(COPY.en).sort();
    for (const c of Object.values(COPY)) expect(Object.keys(c).sort()).toEqual(keys);
  });
});
