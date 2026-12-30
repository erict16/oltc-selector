import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import { patchInput } from "./formEdits";
import { formSelectInput, type FormState } from "./formState";
import { decodeForm } from "./formUrl";
import { nearbyTypes } from "./nearby";
import { localizeNote } from "./noteI18n";
import { explainType } from "./mcp";

const typeOf = (f: FormState) => {
  const r = formSelectInput(f);
  return r.ok ? selectOltc(r.input, true) : null;
};
const first = (f: FormState) => typeOf(f)?.results[0]?.model;
const CASE_44 = "#dk=octc&rg=linear&pm=&pms=&ps=5&mid=0&tp=2&tm=2&tr=2_2_5_0.0125&cm=current&a=380&kv=35&um=72.5&oc=6x5D&os=V";

describe("a stated contact outlives a change it still fits", () => {
  const f = decodeForm(CASE_44).form;
  it("asking for a cage keeps the Ø600 one", () => {
    expect(first(f)).toBe("WSLV-600Y/72.5-6x5D");
    const cage = patchInput(f, "preferStructure", "cage");
    expect(cage.input.octcContact).toBe("6x5D");
    expect(first(cage)).toBe("WSLV-600Y/72.5-6x5D");
    expect(first(patchInput(cage, "preferStructure", "auto"))).toBe("WSLV-600Y/72.5-6x5D");
  });
  it("a wiring made with the same contact keeps it, another takes its own and keeps the size", () => {
    expect(patchInput(f, "octcSeries", "IV").input.octcContact).toBe("6x5D");
    const two = patchInput(f, "octcSeries", "VIII").input;
    expect([two.octcContact, two.selectorSize]).toEqual([undefined, "D"]);
  });
  it("on a drum the letter means the leads, so it goes", () => {
    expect(patchInput(f, "preferStructure", "drum").input.octcContact).toBeUndefined();
  });
});

describe("oil outside the tank says so, whatever insulation was stated", () => {
  it.each([75, 145])("LI %i kV to earth", (li) => {
    const f = decodeForm(`#kv=20&mva=13&um=24&mt=external_compartment&md=oil&pv=0&eli=${li}`).form;
    expect(typeOf(f)!.errorsZh).toEqual(["箱外没有油灭弧的型号，箱外开关都是真空的。请改选真空。"]);
    expect(nearbyTypes(f, "zh").some((n) => n.label === "arcMode" && n.value === "arcVac")).toBe(true);
  });
});

it("a reactor switch says that the oil choice does not apply", () => {
  const at = (preferVacuum: boolean) => selectOltc({
    mounting: "reactor", medium: preferVacuum ? "oil_vacuum" : "oil", preferVacuum, dutyKind: "oltc", phases: "I", connection: "Y",
    throughCurrentA: 400, umKv: 72.5, stepVoltageV: 500, regulation: "reversing", plusMinusSteps: 8, selectorSize: "auto", preferStructure: "auto",
  }, true).results[0]!.cautionsZh.join();
  expect(at(false)).toContain("油灭弧不适用");
  expect(at(true)).not.toContain("油灭弧不适用");
});

describe("grade E is a type of SHZV only", () => {
  it.each([["SHZVIII-600Y/72.5E-10193W", true], ["3xSHZVI-1500/170E-10193W", true], ["CM2III-500Y/72.5E-10193W", false], ["SHZVGIII-1300Y/170E-10193W", false]])("%s", (type, exists) => {
    expect(explainType(type).exists).toBe(exists);
  });
});

it("every new line reads in the other languages", () => {
  const base = { mounting: "in_tank", medium: "oil_vacuum", preferVacuum: true, dutyKind: "oltc", phases: "III", connection: "Y", throughCurrentA: 490, umKv: 252, stepVoltageV: 1500, regulation: "reversing", plusMinusSteps: 8, selectorSize: "auto", preferStructure: "auto" } as const;
  const lines = [
    selectOltc({ ...base, furnace: true, ester: true }, true).results[0]!.cautionsEn,
    selectOltc({ ...base, umKv: 72.5, ester: true, selectorSize: "E" }, true).results[0]!.cautionsEn,
    selectOltc({ ...base, umKv: 300, ester: true }, true).results[0]!.cautionsEn,
    selectOltc({ ...base, umKv: 170, throughCurrentA: 1300, acrossTapBilKv: 600 }, true).results[0]!.cautionsEn,
    selectOltc({ ...base, umKv: 72.5, ester: true, preferVacuum: false, medium: "oil" }, true).errorsEn,
    selectOltc({ ...base, umKv: 72.5, selectorSize: "E", preferVacuum: false, medium: "oil" }, true).errorsEn,
  ].flat().filter((x) => /ester|Furnace|grade E|vacuum type/i.test(x));
  expect(new Set(lines).size).toBeGreaterThanOrEqual(8);
  for (const x of lines) for (const lang of ["vi", "es", "tr", "id"] as const) expect(localizeNote(x, lang), `${lang}: ${x}`).not.toBe(x);
});
