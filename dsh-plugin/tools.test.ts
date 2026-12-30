import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { explainTool, guideTool, holdPages, panelTool, selectTool, webFile, WEB_PATH } from "./src/tools";
import { COPY } from "./src/client";
import { DUTIES, lossy } from "./calls";
import { decodeForm } from "../lib/formUrl";

describe("DeepSeek Harness plugin tools (#113)", () => {
  it.each(DUTIES)("gives results the Harness accepts: %j", async (duty) => {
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

  it("a type switched on the panel is the one the chat reads", async () => {
    const r = await selectTool.execute({ line: "40MVA 38.5±2x2.5%/10.5kV YNd11", octc: true, structure: "cage" });
    const [first, other] = [r.model as string, (r.alts as string[])[0]!];
    const web = `${r.web as string}&${new URLSearchParams({ pk: `${first}|${other}` })}`;
    const p = await panelTool.execute({ web });
    expect(p).toMatchObject({ ok: true, model: other, switchedFrom: first });
    expect(p.alts).toContain(first);
    expect(lossy(p)).toEqual([]);
    // It lapses once the first type is another, or the picked one no longer fits.
    for (const pk of [`WSLIV-600Y/72.5-6x5A|${other}`, `${first}|WSLIV-9999Y/72.5-6x5A`]) {
      const back = await panelTool.execute({ web: `${r.web as string}&${new URLSearchParams({ pk })}` });
      expect(back.model).toBe(first);
      expect(back).not.toHaveProperty("switchedFrom");
    }
  });

  it("keeps serving its own page when an update replaces the files", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "oltc-held-"));
    writeFileSync(path.join(root, "old.js"), "1");
    vi.resetModules();
    const fresh = await import("./src/tools");
    const files = await fresh.holdPages(root);
    rmSync(path.join(root, "old.js"));
    const hit = fresh.webFile(root, `${WEB_PATH}/old.js`, files);
    expect(new TextDecoder().decode(files.get(hit!.file))).toBe("1");
    expect(await fresh.holdPages(root)).toBe(files);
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

  it("selection_guide gives the rules as plain text", async () => {
    const r = await guideTool.execute({});
    expect(guideTool.output.render({}, r)[0]!.text).toMatch(/^# Tap-changer selection/);
  });

  it("the model is told to end on the type it recommends, which the panel shows", () => {
    expect(selectTool.description).toMatch(/panel shows your last select_tap_changer call/);
  });

  it("parameters are plain JSON Schema objects", () => {
    for (const t of [guideTool, selectTool, explainTool, panelTool]) {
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
    const files = await holdPages(root);
    expect(webFile(root, `${WEB_PATH}/`, files)?.type).toMatch(/html/);
    expect(webFile(root, `${WEB_PATH}/mcp`, files)?.file).toBe(path.join(root, "mcp", "index.html"));
    expect(webFile(root, `${WEB_PATH}/../package.json`, files)).toBeNull();
    expect(webFile(root, `${WEB_PATH}/%2e%2e/package.json`, files)).toBeNull();
    expect(webFile(root, `${WEB_PATH}/secret.env`, files)).toBeNull();
    expect(webFile(root, `${WEB_PATH}/%E0%A4%A`, files)).toBeNull();
  });

  it("the panel has its words in every language it ships", () => {
    const keys = Object.keys(COPY.en).sort();
    for (const c of Object.values(COPY)) expect(Object.keys(c).sort()).toEqual(keys);
  });
});
