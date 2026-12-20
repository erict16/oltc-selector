// Autotransformer bench, 3.4.2 (2026-12-18). Three real orders (no names) and
// 27 hand-worked duties, run through the MCP tool as an AI agent would call it.
// Currents and step voltages were checked by hand; neutral-end values against an
// independent turns-and-flux derivation. Report: GitHub issue linked in 3.4.2 notes.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { beforeAll, describe, expect, it } from "vitest";
import { createOltcServer } from "./mcp";

type Result = {
  status?: string;
  model?: string | null;
  modelExport?: string | null;
  cautions?: string[];
  resolved: { throughCurrentA: number; stepVoltageV: number };
};

type Want = { model?: string | null; status?: string; A?: number; V?: number };
const CASES: [number, string, Record<string, unknown>, Want][] = [
  [1, "CM2I-600/170 (C 或 D)-10191W；实供 CM2I-600Y/170C-12233W（9 圈特殊接线）", {"line": "83.3MVA 275/√3±9x1.25%/165/√3/20kV single-phase", "kind": "auto", "tap": "junction", "earth_um": 170, "os_imax": 591.4, "ust": 1985}, {"model": "CM2I-600/170C-10191W", "A": 591.4, "V": 1985}],
  [2, "不能直接按中性点给 SDZV；应列出各位置电流/级电压请人确认，或按串联绕组中压端并提示", {"line": "83.3MVA 275/√3±9x1.25%/165/√3/20kV single-phase, primary windings at the neutral side", "kind": "auto"}, {"status": "unresolved"}],
  [3, "订货表与中性点算法冲突（403 A / 4142 V），应先提示核对，不给型号", {"line": "83.3MVA 275/√3±9x1.25%/165/√3/20kV single-phase", "kind": "auto", "tap": "neutral", "regulates": "hv", "os_imax": 591.4, "ust": 1985}, {"status": "unresolved"}],
  [4, "CVIII-350D/40.5-10193W（实供）", {"iu": 333.09, "ust": 500, "um": 40.5, "range": "+2/-14x2.5%", "conn": "D", "phases": "III"}, {"model": "CV2III-350D/40.5-10193W", "A": 333.1, "V": 500}],
  [5, "SHZVI-1000/126D-10191W（实供）；不能当自耦变处理", {"iu": 607.7, "ust": 3609, "um": 126, "range": "+14/-4x1.25%", "conn": "Y", "phases": "I", "reg": "W", "kv": 500}, {"model": "SHZVI-1000/126D-10191W", "A": 607.7, "V": 3609}],
  [6, "356.4 A，1623.8 V；对地绝缘没给 → 自动按 170 kV 选并提示补参数", {"line": "125MVA 225±8x1,25%/115/35kV YNa0d11", "kind": "auto", "tap": "junction"}, {"model": "3xCM2I-500/170C-10193W", "A": 356.4, "V": 1623.8}],
  [7, "3xCM2I-500/170-10193W，不再提示 Um", {"line": "125MVA 225±8x1,25%/115/35kV YNa0d11", "kind": "auto", "tap": "junction", "earth_um": 170}, {"model": "3xCM2I-500/170C-10193W", "A": 356.4, "V": 1623.8}],
  [8, "697.3 A，829.9 V，Um 170；3xCM2I-800/170-10193W", {"line": "125MVA 225±8x1,25%/115/35kV YNa0d11", "kind": "auto", "tap": "mv-line"}, {"model": "3xCM2I-800/170C-10193W", "A": 697.3, "V": 829.9}],
  [9, "公共绕组最不利 336.0 A，三相星点 III Y，Um 72.5（假定）；CV2III-350Y 或 CM2III-500Y", {"line": "125MVA 225±8x1,25%/115/35kV YNa0d11", "kind": "auto", "tap": "neutral", "regulates": "hv"}, {"model": "CM2III-500Y/72.5B-10193W", "A": 336.0, "V": 2134.1}],
  [10, "公共绕组最不利 376.6 A（I2/0.9 − I1），III Y；CM2III-500Y 或 SHZVIII-600Y", {"line": "125MVA 225±8x1,25%/115/35kV YNa0d11", "kind": "auto", "tap": "neutral", "regulates": "mv"}, {"model": "CM2III-500Y/72.5B-10193W", "A": 376.5, "V": 1895.8}],
  [11, "954.3 A，873.2 V，Um 170；3xCM2I-1200/170-10193W", {"line": "180MVA 220±8x1.25%/121/38.5kV YNa0d11", "kind": "auto", "tap": "mv-line"}, {"model": "3xCM2I-1200/170C-10193W", "A": 954.3, "V": 873.2}],
  [12, "699.8 A，1587.7 V；3xCM2I-800/126-10193W（或 Um 126 低于中压等级的提示）", {"line": "240MVA 220±8x1.25%/121/38.5kV YNa0d11", "kind": "auto", "tap": "junction", "earth_um": 126}, {"model": "3xCM2I-800/126C-10193W", "A": 699.8, "V": 1587.7}],
  [13, "HV 等级 420 超目录；对地绝缘没给 → 自动按中压等级 252 kV 选并提示补参数", {"line": "166.7MVA 400/√3±8x1.25%/220/√3/33kV single-phase", "kind": "auto", "tap": "junction"}, {"model": "CM2I-1200/252D-10193W"}],
  [14, "801.9 A，2886.8 V，级容量 2315 kVA；CM2I-1200/252-10193W（单相，每台一只）", {"line": "166.7MVA 400/√3±8x1.25%/220/√3/33kV single-phase", "kind": "auto", "tap": "junction", "earth_um": 252}, {"model": "CM2I-1200/252D-10193W", "A": 802.0, "V": 2886.8}],
  [15, "1458.1 A，1587.7 V，Um 252；CM2I-1500/252-10193W", {"line": "166.7MVA 400/√3±8x1.25%/220/√3/33kV single-phase", "kind": "auto", "tap": "mv-line"}, {"model": "CM2I-1500/252D-10193W", "A": 1458.2, "V": 1587.7}],
  [16, "最负 −6：275.9 A，1991.9 V，17 档；对地绝缘没给 → 自动按 170 kV 选", {"line": "100MVA 230+10/-6x1.5%/115/13.8kV YNa0d1", "kind": "auto", "tap": "junction"}, {"model": "3xCM2I-500/170C-10193W", "A": 275.8, "V": 1991.9}],
  [17, "437.4 A，952.6 V；对地绝缘没给 → 自动按 145 kV（型号上靠 170）选", {"line": "90MVA 132±8x1.25%/66/11kV YNa0d11", "kind": "auto", "tap": "junction"}, {"model": "3xCM2I-500/170C-10193W", "A": 437.4, "V": 952.6}],
  [18, "194.4 A，476.3 V；对地绝缘没给 → 自动按 72.5 kV 选", {"line": "20MVA 66±8x1.25%/33/11kV YNa0d11", "kind": "auto", "tap": "junction"}, {"model": "3xCM2I-500/72.5B-10193W", "A": 194.4, "V": 476.3}],
  [19, "599.9 A → 600 A 档；3xCM2I-600/252-10193W", {"line": "215.1MVA 230±8x1.25%/115/13.8kV YNa0d11", "kind": "auto", "tap": "junction", "earth_um": 252}, {"model": "3xCM2I-600/252D-10193W", "A": 599.9, "V": 1659.9}],
  [20, "600.2 A → 升到 800；3xCM2I-800/252-10193W", {"line": "215.2MVA 230±8x1.25%/115/13.8kV YNa0d11", "kind": "auto", "tap": "junction", "earth_um": 252}, {"model": "3xCM2I-800/252D-10193W", "A": 600.2, "V": 1659.9}],
  [21, "Ust 3302.4 V > 3300 → 不能用 CM2；SHZVI-600/252（级容量 1661 kVA > 1600 → SHZVI-1000）", {"line": "100MVA 400/√3±8x1.43%/220/√3/33kV single-phase", "kind": "auto", "tap": "junction", "earth_um": 252}, {"model": "SHZVI-1000/252D-10193W", "A": 488.9, "V": 3302.4}],
  [22, "418.5 A，830.0 V，33 档粗细调；对地绝缘没给 → 自动按 170 kV 选", {"line": "150MVA 230±16x0.625%/115/13.8kV YNa0d11", "kind": "auto", "tap": "junction", "reg": "G"}, {"model": "3xCM2I-500/170C-18353G", "A": 418.4, "V": 829.9}],
  [23, "37 档超出 35 档上限，应提示无合适型号或需多级粗细调，不得编号", {"line": "150MVA 230±18x0.625%/115/13.8kV YNa0d11", "kind": "auto", "tap": "junction", "reg": "W"}, {"model": null}],
  [24, "3xCM2I-1500/170-10193W（或 CMDI-1600）", {"iu": 1300, "ust": 900, "um": 170, "pm": 8, "phases": "I", "conn": "D"}, {"model": "CM2I-1500/170C-10193W", "A": 1300, "V": 900}],
  [25, "订货表 697 A 比串联端 356 A 大很多 → 提示核对接线图，不给型号", {"line": "125MVA 225±8x1,25%/115/35kV YNa0d11", "kind": "auto", "tap": "junction", "os_imax": 697}, {"status": "unresolved"}],
  [26, "订货表与计算一致，对地绝缘没给 → 自动按 170 kV 选", {"line": "125MVA 225±8x1,25%/115/35kV YNa0d11", "kind": "auto", "tap": "junction", "os_imax": 357, "ust": 1624}, {"model": "3xCM2I-500/170C-10193W", "A": 357, "V": 1624}],
  [27, "缺容量和调压范围，应要求补资料，不能给型号", {"kind": "auto", "hv": 230, "mv": 115}, {"model": null}],
  [28, "没写开关位置按串联端算，对地绝缘没给 → 自动按 170 kV 选", {"line": "125MVA 225±8x1,25%/115/35kV YNa0d11"}, {"model": "3xCM2I-500/170C-10193W", "A": 356.4, "V": 1623.8}],
  [29, "公共绕组 I2/0.9−I1 = 852.9 A，III Y 中性点 Um 72.5/126 假定；SHZVIII-1000Y 或 SHZVGIII-1300Y", {"line": "240MVA 330/121±8x1.25%/35kV YNa0d11", "kind": "auto", "tap": "neutral", "regulates": "mv"}, {"model": "SHZVIII-1000Y/72.5C-10193W", "A": 852.5, "V": 1463.5}],
  [30, "电流/级电压够，对地绝缘没给 → 自动按 170 kV 选（实供 252，结果列出 252 可选）", {"line": "125MVA 225±8x1,25%/115/35kV YNa0d11", "kind": "auto", "tap": "junction"}, {"model": "3xCM2I-500/170C-10193W", "A": 356.4, "V": 1623.8}],
];

let client: Client;
beforeAll(async () => {
  process.env.OLTC_NO_UPDATE_CHECK = "1";
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createOltcServer().connect(a);
  client = new Client({ name: "auto-bench", version: "1" });
  await client.connect(b);
});

describe("autotransformer bench (30 duties)", () => {
  it.each(CASES)("case %i: %s", async (_id, _why, args, want) => {
    const r = (await client.callTool({ name: "select_tap_changer", arguments: { ...args, lang: "en" } })).structuredContent as Result;
    if (want.status) expect(r.status).toBe(want.status);
    if ("model" in want) expect(r.modelExport ?? r.model ?? null).toBe(want.model);
    if (want.A != null) expect(r.resolved.throughCurrentA).toBeCloseTo(want.A, 1);
    if (want.V != null) expect(r.resolved.stepVoltageV).toBeCloseTo(want.V, 1);
  });
});

it("a 20 kV autotransformer may take a compound type, as sold (CVIII-350D/40.5)", async () => {
  const r = (await client.callTool({ name: "select_tap_changer", arguments: { line: "10MVA 20±8x1.25%/11kV YNa0d11", kind: "auto", tap: "junction", lang: "en" } })).structuredContent as Result;
  expect(r.modelExport ?? r.model).toBe("CV2III-350D/40.5-10193W");
});

it("a stated Um at the MV class on a junction tap draws no below-rule note", async () => {
  const r = (await client.callTool({ name: "select_tap_changer", arguments: { line: "83.3MVA 275/√3±9x1.25%/165/√3/20kV single-phase", kind: "auto", tap: "junction", earth_um: 170, lang: "en" } })).structuredContent as Result;
  expect(JSON.stringify(r.cautions)).not.toMatch(/below/);
});
