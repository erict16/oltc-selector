import { describe, expect, it } from "vitest";
import { decimalDraft, parseDecimal, pastedDecimal } from "./decimal";
import { formSelectInput, INITIAL_FORM } from "./formState";
import { pickRatingEntry } from "./formEdits";

// Typed on the page on purpose, 2026-12-31: each of these gave a wrong number,
// a type with margin, or a reason that was not the reason.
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
