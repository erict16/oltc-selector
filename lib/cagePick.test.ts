import { describe, expect, it } from "vitest";
import { selectOltc } from "./engine";
import { patchInput } from "./formEdits";
import { liveInput, formSelectInput, INITIAL_FORM, pickPm, toOctc, toOltc, type FormState } from "./formState";
import { gradePick } from "./insulationPick";

const run = (f: FormState) => {
  const s = formSelectInput(f);
  return s.ok ? (selectOltc(s.input).results[0] ?? null) : null;
};

describe("off-circuit cage size", () => {
  it("offers only sizes the type then carries, over range, capacity, voltage and wiring", () => {
    const wrong: string[] = [];
    let picks = 0;
    for (const pm of ["2", "4", "5", "8"]) for (const mva of [10, 25, 63, 120]) for (const kv of [10, 35, 110, 220])
      for (const connection of ["Y", "D"] as const) for (const series of ["auto", "II", "V", "VI", "VII", "VIII"] as const) {
        let f = pickPm(toOctc({ ...INITIAL_FORM, transformerMva: mva, windingRatedKv: kv }), pm);
        f = patchInput(patchInput(f, "connection", connection), "octcSeries", series);
        const auto = run(f);
        if (!auto) continue;
        for (const g of gradePick(f, auto)?.sizes ?? []) {
          const next = patchInput(f, "selectorSize", g);
          const model = run(next);
          picks++;
          if (model?.selectorSize !== g || gradePick(next, model)?.picked !== g)
            wrong.push(`±${pm} ${mva} MVA ${kv} kV ${connection} ${series}: ${g} on ${auto.model} gave ${model?.model}`);
        }
      }
    expect(picks).toBeGreaterThan(300);
    expect(wrong).toEqual([]);
  });

  it("a drum shows no size, on-load has none of it, and both ways back bring it back", () => {
    const f = patchInput(toOctc(INITIAL_FORM), "selectorSize", "D");
    expect(run(f)?.selectorSize).toBe("D");
    const drum = patchInput(f, "preferStructure", "drum");
    expect(liveInput(drum).selectorSize).toBe("auto");
    expect(gradePick(drum, run(drum))).toBeNull();
    expect(run(patchInput(drum, "preferStructure", "auto"))?.selectorSize).toBe("D");
    expect(toOltc(f).input.selectorSize).toBe("auto");
    expect(run(toOctc(toOltc(f)))?.selectorSize).toBe("D");
  });

  it("a size picked here replaces the letter of a stated contact", () => {
    const f = patchInput(toOctc(INITIAL_FORM), "octcContact", "6x5B");
    expect(run(f)?.selectorSize).toBe("B");
    expect(run(patchInput(f, "selectorSize", "D"))?.selectorSize).toBe("D");
  });
});
