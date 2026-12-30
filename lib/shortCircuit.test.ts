import { describe, expect, it } from "vitest";
import { SERIES } from "./catalog";
import { explainType, runSelect, type SelectArgs } from "./mcp";
import { coversShort, isNetworkLevel, recoveryLimitKv, shortRating, thermalLimitKa } from "./shortCircuit";

type Out = { modelExport: string | null; ok: boolean; cautions: string[]; dataWarnings?: string[]; errors: string[]; status?: string;
  review?: { checks: { key: string; required: number; limit: number; pass: boolean }[]; pending: string[] } };
const run = (a: SelectArgs) => runSelect(a) as unknown as Out;
const mva100: SelectArgs = { mva: 100, kv: 110, pm: 8, step_pct: 1.25, tap: "neutral" };

describe("short-circuit withstand", () => {
  it("has a figure for every current but the ones no brochure rates", () => {
    const none = SERIES.flatMap((s) => [...new Set(Object.values(s.currents).flat())]
      .filter((c) => !shortRating(s.id, c)).map((c) => `${s.code} ${c}`));
    expect(none.sort()).toEqual(["CMD 1200", "CVT 200", "CZ 600", "SHZV 1200", "SHZV 1500"]);
  });
  it("covers each rating at its limit and not above it", () => {
    for (const s of SERIES) for (const c of new Set(Object.values(s.currents).flat())) {
      const r = shortRating(s.id, c);
      if (!r) continue;
      expect(coversShort(s.id, c, { shortKa: r.thermal3sKa, shortS: 3, shortPeakKa: r.peakKa })).toBe(true);
      expect(coversShort(s.id, c, { shortKa: r.thermal3sKa + 0.1 })).toBe(false);
      expect(coversShort(s.id, c, { shortPeakKa: r.peakKa + 0.1 })).toBe(false);
    }
  });
  it("allows less for longer than 3 s, never more for less, and leaves the peak alone", () => {
    const r = { thermal3sKa: 8, peakKa: 20 };
    expect(thermalLimitKa(r, 12)).toBe(4);
    expect(thermalLimitKa(r, 1)).toBe(8);
    expect(coversShort("cm2", 500, { shortKa: 4, shortS: 12, shortPeakKa: 20 })).toBe(true);
  });
  it("gives the recovery limits of the brochures", () => {
    expect(["shzv", "cm2", "cv2", "sv", "hwv", "wsl"].map(recoveryLimitKv)).toEqual([35, 35, 15, 15, null, null]);
  });
  it("tells the network level from the current through the switch", () => {
    // 128 A at 8 % lets 1.6 kA through on a 40 kA network.
    expect(isNetworkLevel(128, 1.6)).toBe(false);
    expect(isNetworkLevel(128, 40)).toBe(true);
    expect(isNetworkLevel(128, undefined, 100)).toBe(true);
  });
  it("changes nothing when it is not stated or already covered", () => {
    const plain = run(mva100);
    expect(plain.review!.pending.join()).toContain("短路");
    const ok = run({ ...mva100, sc_ka: 8, sc_s: 3 });
    expect(ok.modelExport).toBe(plain.modelExport);
    expect(ok.review!.pending.join()).not.toContain("短路");
    expect(ok.review!.checks).toContainEqual({ key: "shortKa", required: 8, limit: 8, pass: true });
  });
  it("takes a larger rating when needed and says from which type", () => {
    for (const [ka, type] of [[9, "SHZVIII-1000Y/72.5B-10193W"], [14, "SHZVGIII-1300Y/72.5B-10193W"]] as const) {
      const r = run({ ...mva100, sc_ka: ka, sc_s: 3 });
      expect(r.modelExport).toBe(type);
      expect(r.cautions.join()).toContain("因短路电流，型号由 VCV-GIII-600Y/72.5-10193W");
    }
    expect(run({ octc: true, iu: 580, um: 72.5, conn: "Y", pos: 5, sc_ka: 10 }).modelExport).toBe("WSLIV-800Y/72.5-6x5A");
  });
  it("does not size on a network level, and still lists it as unchecked", () => {
    const r = run({ mva: 25, kv: 110, pm: 8, step_pct: 1.25, tap: "neutral", sc_ka: 40, sc_s: 3 });
    expect(r.modelExport).toBe("CV2III-350Y/72.5-10193W");
    expect(r.dataWarnings!.join()).toContain("系统短路水平");
    expect(r.review!.pending.join()).toContain("短路");
  });
  it("refuses with the reason when nothing withstands it", () => {
    const r = run({ iu: 340, um: 72.5, ust: 1000, conn: "D", pm: 4, structure: "compound", sc_ka: 9 });
    expect(r.ok).toBe(false);
    expect(r.errors.join()).toContain("短路电流 9 kA");
  });
  it("checks an existing type and gives its figures", () => {
    const at = (sc_ka: number) => explainType("SHZVIII-600Y/126C-10193W", "zh", { ...mva100, sc_ka }) as {
      withstand: unknown; review: { status: string; checks: { key: string; pass: boolean }[] } };
    expect(at(8).withstand).toEqual({ shortCircuit: { thermal3sKa: 8, peakKa: 20 }, recoveryLimitKv: 35 });
    expect(at(8).review.status).not.toBe("outside");
    expect(at(8.1).review.status).toBe("outside");
  });
});
