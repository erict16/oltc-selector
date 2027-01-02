import { describe, expect, it } from "vitest";
import { runSelect, type SelectArgs } from "./mcp";
import { parseTenderLine } from "./nameplate";

type R = { modelExport: string; basis: { maxA: number }; cautions: string[] };
const pick = (line: string, more: Partial<SelectArgs> = {}) => runSelect({ line, ...more } as SelectArgs) as unknown as R;

/** Order lines as they come from a Chinese keyboard (2026-12-31, DeepSeek Harness plugin test). */
describe("order lines: Chinese full stop as the decimal point", () => {
  it.each([
    ["63。5MVA 110±8×1.25%/10.5kV YNd11", 63.5],
    ["31。5MVA 35±8×1.25%/10.5kV Dyn11", 31.5],
    ["容量63MVA。110±8×1.25%/10.5kV YNd11", 63],
  ])("%s", (line, mva) => expect(parseTenderLine(line)?.mva).toBe(mva));
  it("63。5 MVA gets the type of 63.5 MVA", () => {
    const right = pick("63.5MVA 110±8×1.25%/10.5kV YNd11");
    const typed = pick("63。5MVA 110±8×1。25%/10。5kV YNd11");
    expect(typed.modelExport).toBe(right.modelExport);
    expect(typed.basis.maxA).toBeCloseTo(right.basis.maxA, 3);
  });
});

describe("order lines: one single-phase unit or the bank", () => {
  const END = "220/√3±8×1.25%/35kV";
  const ASK = /单台 40 MVA、三台一组共 120 MVA/;
  it.each([
    "单相变压器组 120MVA（三台）", "三相组总容量120MVA，单相变压器", "三台单相组成 120MVA", "120 MVA bank of 3 x 1-phase units",
  ])("%s is 40 MVA each, and says so", (head) => {
    const r = pick(`${head} ${END}`);
    // 40 MVA over 220/√3 less 10 %: 40000 / 114.32
    expect(r.basis.maxA).toBeCloseTo(349.9, 0);
    expect(r.cautions.some((c) => ASK.test(c))).toBe(true);
  });
  it.each(["3×40MVA 单相", "单相变压器组 单台40MVA", "单相变压器组 3×40MVA"])("%s needs no question", (head) => {
    const r = pick(`${head} ${END}`);
    expect(r.basis.maxA).toBeCloseTo(349.9, 0);
    expect(r.cautions.some((c) => ASK.test(c))).toBe(false);
  });
  // 2026-12-31: a number of units, or units that make a bank, is no total: a third of the current.
  it.each(["单相变压器 40MVA 共3台", "单相变压器 40MVA，共三台", "单相变压器 40MVA，三台组成一组", "单相变压器 40MVA，三台组成三相组"])("%s is one unit's figure, and asks", (head) => {
    const r = pick(`${head} ${END}`);
    expect(r.basis.maxA).toBeCloseTo(349.9, 0);
    expect(r.cautions.some((c) => ASK.test(c))).toBe(true);
  });
  it.each(["由三台单相变压器组成 120MVA", "120MVA 由三台单相变压器组成", "单相变压器 总容量120MVA 共3台"])("%s is the total", (head) => {
    expect(pick(`${head} ${END}`).basis.maxA).toBeCloseTo(349.9, 0);
  });
  it("a three-phase line with 总容量 keeps its figure", () => {
    expect(parseTenderLine("总容量63MVA 110±8×1.25%/10.5kV YNd11")?.mva).toBe(63);
  });
});

describe("autotransformer with no switch position", () => {
  const LINE = "240MVA 220±8×1.25%/115/10.5kV YNa0d11";
  const OPEN = /没有给出开关位置/;
  it("says which position was taken", () => expect(pick(LINE).cautions.some((c) => OPEN.test(c))).toBe(true));
  it("in English too", () => expect(pick(LINE, { lang: "en" }).cautions.join(" ")).toMatch(/switch position is not given/));
  it("is quiet once it is stated", () => {
    expect(pick(LINE, { tap: "junction" }).cautions.some((c) => OPEN.test(c))).toBe(false);
    expect(pick(`${LINE} 中性点调压`).cautions.some((c) => OPEN.test(c))).toBe(false);
  });
});

describe("Chinese units (2026-12-31)", () => {
  const END = "110±8×1.25%/10.5";
  it.each([
    [`63兆伏安 ${END}kV YNd11`, 63], [`63000千伏安 ${END}千伏 YNd11`, 63], [`6.3万千伏安 ${END}kV YNd11`, 63], [`24万kVA ${END}kV YNd11`, 240],
    [`6,3万kVA ${END}kV YNd11`, 63],
  ])("%s", (line, mva) => {
    const t = parseTenderLine(line);
    expect(t?.mva).toBe(mva);
    expect(t?.voltagesKv).toEqual([110, 10.5]);
  });
});

it("a refusal in Chinese uses the names of the page", () => {
  const no = (lang: "zh" | "en") => (runSelect({ mva: 180, kv: 35, pm: 8, step_pct: 2.5, earth_um: 170, lang }) as unknown as { errors: string[] }).errors.join(" ");
  expect(no("zh")).toMatch(/CHVTI-3600/);
  expect(no("zh")).not.toMatch(/SHZVG/);
  expect(no("en")).toMatch(/SHZVGI-3600/);
});
