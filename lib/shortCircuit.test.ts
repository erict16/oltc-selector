import { describe, expect, it } from "vitest";
import { SERIES } from "./catalog";
import { webHashFromArgv } from "./cliToForm";
import { selectOltc } from "./engine";
import { pickRatingEntry } from "./formEdits";
import { checkFormSanity } from "./formReview";
import { INITIAL_FORM, formSelectInput, pickKind } from "./formState";
import { checkInputSanity } from "./inputSanity";
import { localizeNote } from "./noteI18n";
import type { DutyBasis } from "./transformer";
import { explainType, runSelect, type SelectArgs } from "./mcp";
import { coversShort, isNetworkLevel, kaPair, recoveryLimitKv, shortRating, thermalLimitKa } from "./shortCircuit";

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
    // The maker gave the current and its time; the peak is still to be asked for.
    expect(ok.review!.pending.filter((p) => p.includes("短路"))).toEqual(["短路电流峰值"]);
    expect(run({ ...mva100, sc_ka: 8 }).review!.pending.filter((p) => p.includes("短路"))).toEqual(["短路持续时间", "短路电流峰值"]);
    expect(run({ ...mva100, sc_ka: 8, sc_s: 3, sc_peak: 20 }).review!.pending.join()).not.toContain("短路");
    expect(ok.review!.checks).toContainEqual({ key: "shortKa", required: 8, limit: 8, pass: true });
  });
  it("takes a larger rating when needed and says from which type", () => {
    for (const [ka, type] of [[9, "SHZVIII-1000Y/72.5B-10193W"], [14, "SHZVGIII-1300Y/72.5B-10193W"]] as const) {
      const r = run({ ...mva100, sc_ka: ka, sc_s: 3 });
      expect(r.modelExport).toBe(type);
      expect(r.cautions.join()).toContain(`短路电流 ${ka} kA 超过 VCV-GIII-600Y/72.5-10193W 的 8 kA`);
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
  it("works the current out from the impedance, on the page and for the AI alike", () => {
    // 25 MVA, 110 kV ±8 × 1.25 %: 145.8 A at the lowest tap, over 10.5 % is 1.39 kA.
    const r = run({ mva: 25, kv: 110, pm: 8, step_pct: 1.25, tap: "neutral", zk: 10.5 });
    expect(r.modelExport).toBe("CV2III-350Y/72.5-10193W");
    expect(r.review!.checks).toContainEqual({ key: "shortKa", required: 1.3885, limit: 5, pass: true });
    expect(r.review!.checks).toContainEqual({ key: "shortPeakKa", required: 3.4713, limit: 12.5, pass: true });
    expect(r.review!.pending.join()).not.toContain("短路");
    const form = formSelectInput({ ...INITIAL_FORM, zkPct: 10.5 });
    expect(form.ok && [form.input.shortKa, form.input.shortS, form.input.shortPeakKa]).toEqual([expect.closeTo(1.3886, 3), 2, expect.closeTo(3.4715, 3)]);
    // The safety factor sizes the switch; a fault does not grow with it.
    const k = formSelectInput({ ...INITIAL_FORM, zkPct: 10.5, safetyK: 1.5 });
    expect(k.ok && k.input.shortKa).toBe(form.ok && form.input.shortKa);
  });
  it("a full switch on a low impedance needs the next rating", () => {
    const f = { ...INITIAL_FORM, transformerMva: 100, zkPct: 6 };
    const s = formSelectInput(f);
    // 583 A over 6 % is 9.72 kA, above the 8 kA of a 600 A type.
    expect(s.ok && s.input.shortKa).toBeCloseTo(9.72, 3);
    const out = s.ok ? selectOltc(s.input, true).results[0]! : null;
    expect(out!.currentA).toBeGreaterThan(600);
    expect(out!.cautionsZh.join()).toContain("短路电流 9.72 kA 超过");
  });
  it("takes no impedance on an autotransformer", () => {
    const f = { ...pickKind(INITIAL_FORM, "auto"), hvKv: 220, mvKv: 110, transformerMva: 120, zkPct: 10.5 };
    const s = formSelectInput(f);
    expect(s.ok && s.input.shortKa).toBeUndefined();
    expect(() => run({ kind: "auto", tap: "junction", mva: 120, hv: 220, mv: 110, zk: 10.5 })).not.toThrow(TypeError);
  });
  it("leaves a network level out on the page too, and says so", () => {
    const f = { ...INITIAL_FORM, input: { ...INITIAL_FORM.input, shortKa: 100, shortS: 3, shortPeakKa: 250 } };
    const s = formSelectInput(f);
    expect(s.ok && s.input.shortKa).toBeUndefined();
    expect(s.ok && checkFormSanity(f, s.duty).map((w) => w.code)).toEqual(["short_network_level"]);
    expect(checkFormSanity({ ...INITIAL_FORM, zkPct: 0.105 }, (s as { duty: DutyBasis }).duty).map((w) => w.code)).toEqual(["impedance_magnitude"]);
    expect(webHashFromArgv(["--mva", "25", "--kv", "110", "--tap", "neutral", "--sc-ka", "100", "--sc-peak", "250"])).toContain("ska=100");
  });
  // 2026-12-31: a second pair of eyes found these three.
  it("judges on the exact current and rounds only what it shows", () => {
    const at = (iu: number) => run({ iu, um: 72.5, conn: "Y", ust: 800, pm: 8, zk: 6 });
    expect([299.9, 300].map((a) => at(a).modelExport)).toEqual(Array(2).fill("CV2III-350Y/72.5-10193W"));
    for (const a of [300.1, 300.3]) {
      expect(at(a).modelExport).toBe("CV2III-600Y/72.5-10193W");
      const old = explainType("CV2III-350Y/72.5-10193W", "zh", { iu: a, um: 72.5, conn: "Y", ust: 800, pm: 8, zk: 6 }) as { review: { status: string } };
      expect(old.review.status).toBe("outside");
    }
    // Rounded, both would read 5 kA.
    expect(at(300.1).cautions.join()).toContain("短路电流 5.002 kA 超过 VCV-GIII-350Y/72.5-10193W 的 5 kA");
    // 5 kA for 3 s is 3.5355 kA for 6 s.
    const r = { thermal3sKa: 5, peakKa: 12.5 };
    expect(thermalLimitKa(r, 6)).toBeCloseTo(3.53553, 5);
    expect([3.535, 3.536, 3.54].map((shortKa) => coversShort("cv2", 350, { shortKa, shortS: 6 }))).toEqual([true, false, false]);
    expect(kaPair(5.00167, 5, 1)).toEqual(["5.002", "5"]);
    expect(kaPair(2.24, 5, 1)).toEqual(["2.2", "5"]);
  });
  it("gives one type from the MVA and from its rated current", () => {
    const duty = { ...INITIAL_FORM, transformerMva: 100, currentBasis: "rated" as const, safetyK: 1, zkPct: 7 };
    const byMva = formSelectInput(duty);
    const amps = pickRatingEntry(duty, "rated");
    const byAmps = formSelectInput(amps);
    if (!byMva.ok || !byAmps.ok) throw new Error("not sized");
    expect(byMva.input.shortKa).toBeCloseTo(8.331, 2);
    expect(byAmps.input.shortKa).toBeCloseTo(byMva.input.shortKa!, 2);
    expect(selectOltc(byAmps.input).results[0]!.model).toBe(selectOltc(byMva.input).results[0]!.model);
    const back = formSelectInput(pickRatingEntry(amps, "capacity"));
    expect(back.ok && back.input.shortKa).toBeCloseTo(byMva.input.shortKa!, 2);
    // Without the range the rated current says nothing of the largest fault: refused, never sized low.
    const bare = run({ iu: 524.9, um: 72.5, conn: "Y", ust: 794, pm: 8, basis: "rated", k: 1, zk: 7 });
    expect([bare.modelExport ?? null, bare.errors.join()]).toEqual([null, expect.stringContaining("最负分接电流")]);
    const full = run({ iu: 524.9, kv: 110, ust: 793.9, tap: "neutral", pm: 8, basis: "rated", k: 1, zk: 7 });
    expect(full.review!.checks.find((c) => c.key === "shortKa")!.required).toBeCloseTo(8.33, 2);
  });
  it("keeps the impedance beside a network level or a lone peak", () => {
    const base: SelectArgs = { ...mva100, zk: 6 };
    const plain = run(base).modelExport;
    for (const more of [{ sc_ka: 100, sc_s: 3, sc_peak: 250 }, { sc_peak: 10 }]) expect(run({ ...base, ...more }).modelExport).toBe(plain);
    expect(run({ ...base, sc_ka: 100, sc_s: 3, sc_peak: 250 }).dataWarnings!.join()).toContain("已改按短路阻抗核对");
    // The maker's own current comes before the impedance, and that is said.
    const maker = run({ ...base, sc_ka: 5, sc_s: 3, sc_peak: 12.5 });
    expect(maker.modelExport).toBe("CV2III-600Y/72.5-10193W");
    expect(maker.dataWarnings!.join()).toContain("短路阻抗没有用到");
    const form = formSelectInput({ ...INITIAL_FORM, zkPct: 6, input: { ...INITIAL_FORM.input, shortPeakKa: 8 } });
    expect(form.ok && [form.input.shortKa, form.input.shortPeakKa]).toEqual([expect.closeTo(2.43, 2), 8]);
  });
  it("tells a network level by the current itself, not the safety factor", () => {
    for (const k of [1, 1.2]) expect(run({ iu: 320, um: 72.5, conn: "Y", ust: 800, pm: 8, k, sc_ka: 9.7, sc_s: 3 }).dataWarnings?.join(), String(k)).toContain("系统短路水平");
  });
  it("names an impedance that cannot count on an autotransformer", () => {
    const f = { ...pickKind(INITIAL_FORM, "auto"), hvKv: 220, mvKv: 110, transformerMva: 120, zkPct: 6 };
    const s = formSelectInput(f);
    expect(s.ok && checkFormSanity(f, s.duty).map((w) => w.code)).toEqual(["impedance_unused"]);
  });
  it("has its lines in every language", () => {
    const lines = [
      "No type for this duty withstands 9 kA, 22.5 kA peak through the switch for 2 s. CV2 600 A, for example, takes 8 kA for 3 s and 20 kA peak. It comes from the impedance of 6 %: check that.",
      "The short-circuit current of 5.002 kA is above the 5 kA of CV2III-350Y/72.5-10193W, so this type was taken instead.",
      "The short-circuit peak of 16 kA is above the 12.5 kA of CV2III-350Y/72.5-10193W, so this type was taken instead.",
      "No published short-circuit withstand for CZ 600 A: not checked, confirm with the factory.",
      ...[{}, { zk: 6 }, { kind: "auto" as const }, { kind: "auto" as const, zk: 6 }].flatMap((x) => checkInputSanity({ fault: { amps: 146, lowest: 146 }, scKa: 100, ...x })).map((w) => w.en),
      ...checkInputSanity({ fault: { amps: 146, lowest: null }, zk: 6 }).map((w) => w.en), ...checkInputSanity({ fault: { amps: 146, lowest: 146 }, scKa: 1, zk: 6 }).map((w) => w.en), ...checkInputSanity({ zk: 0.1 }).map((w) => w.en),
    ];
    for (const lang of ["vi", "es", "tr", "id"] as const) for (const l of lines) {
      expect(localizeNote(l, lang), lang).not.toBe(l);
      expect(localizeNote(l, lang)).not.toMatch(/undefined|\$1/);
    }
  });
});
