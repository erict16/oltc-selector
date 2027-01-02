import { describe, expect, it } from "vitest";
import { decimalDraft, parseDecimal, pastedDecimal } from "./decimal";
import { reviewDuty } from "./dutyReview";
import { selectOltc } from "./engine";
import { editStepPct, formSelectInput, INITIAL_FORM, pickApplication, pickOctc, type FormState } from "./formState";
import { checkFormSanity } from "./formReview";
import { explainType, runSelect } from "./mcp";
import { shortfalls } from "../components/selector/insulationText";
import { withstandCells } from "../components/selector/withstandCells";
import { pickRatingEntry, setVoltageKv } from "./formEdits";
import { checkInputSanity, IMPOSSIBLE } from "./inputSanity";
import { localizeNote } from "./noteI18n";
import type { SelectInput } from "./types";

// Typed on the page on purpose, 2026-12-31: each of these gave a wrong number,
// a type with margin, or a reason that was not the reason.
const LANGS = ["vi", "es", "tr", "id"] as const;
const translated = (en: string) => {
  for (const lang of LANGS) expect(localizeNote(en, lang), `${lang}: ${en}`).not.toBe(en);
};

const base = (() => {
  const sized = formSelectInput(INITIAL_FORM);
  if (!sized.ok) throw new Error("the page's first form selects a type");
  return sized.input;
})();
const refuse = (x: Partial<SelectInput>, from: SelectInput = base) => {
  const out = selectOltc({ ...from, ...x }, true);
  expect(out.ok, out.results[0]?.model).toBe(false);
  out.errorsEn.forEach(translated);
  return out;
};

describe("a number is read as it was meant, or refused", () => {
  it("takes a Chinese full stop as the decimal point: 31。5 is not 315", () => {
    for (const s of ["31。5", "31．5", "３１．５"]) {
      expect(parseDecimal(s)).toEqual({ ok: true, value: 31.5 });
      expect(decimalDraft(s)).toEqual({ draft: "31.5", value: 31.5 });
      expect(pastedDecimal(s, "MVA")?.value).toBe(31.5);
    }
    expect(decimalDraft("31。5。2").draft).toBeNull();
  });

  it("converts a pasted unit to that of the box", () => {
    expect(pastedDecimal("63000kVA", "MVA")).toEqual({ draft: "63", value: 63 });
    expect(pastedDecimal("110000 V", "kV")?.value).toBe(110);
    expect(pastedDecimal("0.35 kA", "A")?.value).toBe(350);
    expect(pastedDecimal("38,5 kV", "kV")).toEqual({ draft: "38.5", value: 38.5 });
    expect(pastedDecimal("1.25%", "%")?.value).toBe(1.25);
    expect(pastedDecimal("1.5 kV", "V")?.value).toBe(1500);
  });

  it("refuses the unit of another quantity", () => {
    expect(pastedDecimal("0.35 kA", "MVA")).toBeNull();
    expect(pastedDecimal("110 kV", "MVA")).toBeNull();
    expect(pastedDecimal("63 MVA", "kV")).toBeNull();
  });

  it("a cleared current asks for the current", () => {
    const amps = pickRatingEntry(INITIAL_FORM, "rated");
    expect(formSelectInput({ ...amps, input: { ...amps.input, throughCurrentA: 0 } })).toEqual({ ok: false, msgKey: "needInput" });
  });
});

describe("a figure of the wrong size is named and gives no margin", () => {
  const codes = (x: Parameters<typeof checkInputSanity>[0]) => checkInputSanity(x).map((w) => w.code);
  it.each([
    [{ calcRatedA: 131216 }, "current_magnitude"],
    [{ iu: 0.35 }, "current_magnitude"],
    [{ kv: 110000, iu: 350 }, "voltage_magnitude"],
    [{ hv: 220000, mv: 110 }, "voltage_magnitude"],
    [{ stepPct: 0.0125 }, "step_magnitude"],
    [{ k: 12 }, "factor_magnitude"],
  ] as const)("%o", (x, code) => {
    const found = checkInputSanity(x);
    expect(found.map((w) => w.code)).toEqual([code]);
    expect(IMPOSSIBLE.has(code)).toBe(true);
    translated(found[0]!.en);
  });

  // A rectifier may take far more than five times: there `k` is the overload, which has its own check.
  it("asks about a safety factor only, never about the overload of a furnace or a rectifier", () => {
    const warn = (x: Record<string, unknown>) => JSON.stringify(runSelect({ mva: 40, kv: 110, pm: 8, step_pct: 1.25, lang: "zh", ...x }).dataWarnings ?? []);
    expect(warn({ k: 6 })).toContain("电流安全系数 6");
    expect(warn({ k: 6, rectifier: true })).toBe("[]");
    expect(warn({ k: 12, rectifier: true })).toMatch(/过载电流.*12 倍/);
    expect(warn({ k: 12, rectifier: true })).not.toContain("安全系数");
    expect(warn({ k: 6, furnace: true })).toMatch(/过载电流.*6 倍/);
    expect(warn({ k: 6, furnace: true })).not.toContain("安全系数");
  });

  it("the page does the same: a factor whose row is hidden is not judged", () => {
    const found = (f: FormState) => { const s = formSelectInput(f); if (!("duty" in s) || !s.duty) throw new Error("no duty"); return checkFormSanity(f, s.duty).map((w) => w.code); };
    const typo = { ...INITIAL_FORM, safetyK: 12 };
    expect(found(typo)).toContain("factor_magnitude");
    expect(found({ ...pickApplication(typo, "rectifier"), overloadTimes: 6 })).toEqual([]);
  });

  it("stays quiet on real figures", () => {
    expect(codes({ kv: 1100, calcRatedA: 6000, stepPct: 0.5, k: 2.5 })).toEqual([]);
    expect(codes({ kv: 35, iu: 5, stepPct: 10, k: 1 })).toEqual([]);
  });
});

describe("a refusal gives the true reason", () => {
  it("names what is not made for this mounting", () => {
    expect(refuse({ mounting: "dry_type", medium: "dry", preferStructure: "combined" }).errorsZh[0]).toContain("干式开关只有复合式");
    expect(refuse({ mounting: "on_tank", preferStructure: "compound" }).errorsZh[0]).toContain("箱外开关只有组合式");
    expect(refuse({ mounting: "reactor", preferStructure: "compound" }).errorsZh[0]).toContain("电抗式开关只有组合式");
    expect(refuse({ mounting: "on_tank", phases: "II" }).errorsZh).toEqual(["箱外真空没有两相开关，只有三相和单相。"]);
    expect(refuse({ mounting: "dry_type", transformerKind: "auto", umKv: 72.5 }).errorsZh[0]).toContain("40.5 kV 以上的自耦变");
  });

  it("a Um above every type is the reason, not the earth withstand beside it", () => {
    const { errorsZh } = refuse({ mounting: "reactor", umKv: 363, bilKv: 50 });
    expect(errorsZh.join()).toContain("Um 363 kV");
    expect(errorsZh.join()).not.toContain("超出所有目录 Um");
  });
});

describe("off circuit nothing rates the step voltage", () => {
  const octc = (kv: number, pct: number) => {
    const sized = formSelectInput(editStepPct(setVoltageKv(pickOctc(INITIAL_FORM), kv), pct));
    if (!sized.ok) throw new Error(`${kv} kV gives no duty`);
    return sized.input;
  };

  it("750 kV at ±2 × 2.5 % takes a type for twice the range, and the stated a wins", () => {
    const duty = octc(750, 2.5);
    const auto = selectOltc(duty, true).results[0]!;
    expect(auto.model).toBe("WSLIV-600Y/126-6x5B");
    const note = auto.cautionsEn.find((c) => c.includes("across the tap winding not stated"))!;
    expect(note).toContain("twice the 43.3 kV");
    translated(note);
    expect(selectOltc({ ...duty, acrossTapPfKv: 60 }, true).results[0]!.model).toBe("WSLIV-600Y/126-6x5A");
  });

  it("asks for a where no type holds twice the range", () => {
    const { errorsZh } = refuse({ plusMinusSteps: 8, positions: 17, stepVoltageV: 1588 }, octc(220, 1.25));
    expect(errorsZh).toEqual(["调压绕组两端的运行电压是 25.4 kV，没有工频耐压够 2 倍的无载开关。请填写调压绕组首末端的工频耐压。"]);
  });

  it("checking an existing type follows the same rule", () => {
    const check = (type: string) => reviewDuty({ ...octc(750, 2.5) }, type, "zh", false, false, {})!.checks.find((c) => c.key === "a_AC");
    expect(check("WSLIV-600Y/126-6x5A")).toMatchObject({ limit: 65, pass: false });
    expect(check("WSLIV-600Y/126-6x5B")).toBeUndefined();
    // Its cell on the card says the same: red with what it takes, or open where it holds.
    const cell = (type: string) => withstandCells("zh", reviewDuty({ ...octc(750, 2.5) }, type, "zh", false, false, {})!.insulation).find((c) => c.key === "a_AC")!;
    expect([cell("WSLIV-600Y/126-6x5A").need, cell("WSLIV-600Y/126-6x5A").state]).toEqual(["要求\u00a086.6，不够", "fail"]);
    expect([cell("WSLIV-600Y/126-6x5B").need, cell("WSLIV-600Y/126-6x5B").state]).toEqual(["要求\u00a0—", "missing"]);
    expect(shortfalls("zh", reviewDuty({ ...octc(750, 2.5) }, "WSLIV-600Y/126-6x5A", "zh", false, false, {})!.checks)).toEqual(["首末端耐压不够"]);
    const said = (type: string) => JSON.stringify(explainType(type, "zh", { octc: true, mva: 500, kv: 750, pm: 2, step_pct: 2.5 }));
    expect(said("WSLIV-600Y/126-6x5A")).toContain("调压绕组首末端工频耐压不够：此型号 65 kV，按两端运行电压 43.3 kV 的 2 倍要 86.6 kV。");
    expect(said("WSLIV-600Y/126-6x5B")).not.toContain("耐压不够");
  });

  it("500 kV at ±2 × 2.5 % keeps its type, and no refusal speaks of the step voltage", () => {
    expect(selectOltc(octc(500, 2.5)).ok).toBe(true);
    const two = refuse({ phases: "II", connection: "D", umKv: 126 }, octc(110, 2.5));
    expect([...two.errorsZh, ...two.errorsEn].join()).not.toMatch(/级电压|step voltage/);
  });
});
