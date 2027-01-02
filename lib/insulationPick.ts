import { GRADE_E_SERIES, cageHoldsRing, coversAcrossTap, internalInsulation, minFamilyEarthUm, selectorSizesForUm, wslAcrossTapWithstand, wslOperatingPositions } from "./catalog";
import { CAGE_SIZES, formSelectInput, isOctc, supportsCageSize, supportsSelectorGrade, type FormState } from "./formState";
import { statedDistances } from "./insulationRules";
import { octcAcrossAc, octcContactCode, octcRoman } from "./octcRules";
import type { ModelResult, SelectorSize } from "./types";

/**
 * The class menus and the kV boxes are both on screen and both count
 * (2026-12-29 Eric: never hide the withstands). A picked class is the class on
 * the type; one that does not hold the typed values is not offered, and one
 * picked before they were typed gives way to Auto, which names what was used.
 * So does a class the type is not made at (CM2 I has no 40.5): the row then
 * names the next one up, and the result says why.
 */
export function earthPick(f: FormState, model: ModelResult | null) {
  const { bilKv, pfKv, mounting } = f.input;
  const need = mounting !== "reactor" && (bilKv || pfKv) ? minFamilyEarthUm(bilKv, pfKv, isOctc(f)) : null;
  const holds = (um: number) => um >= (need ?? 0);
  return { holds, picked: f.earthUm > 0 && holds(f.earthUm) && (!model || model.umKv === f.earthUm) ? f.earthUm : null };
}

/** Contact circle of each cage size, mm (WSL / WDL brochure, 2021). */
export const CAGE_MM: Partial<Record<SelectorSize, number>> = { A: 350, B: 500, D: 600, E: 750 };

/** Off circuit: the cage sizes the brochure makes for this Um, contact and current. */
function cagePick(f: FormState, model: ModelResult | null) {
  const { input } = f;
  const cage = model?.seriesId === "wsl" || model?.seriesId === "wdl" ? model : null;
  const contact = cage?.tapCode ?? octcContactCode(input, "wsl");
  const um = model?.umKv ?? f.earthUm;
  const roman = octcRoman(model?.connection ?? input.connection, contact, input.octcSeries, cage?.seriesCode);
  const amps = cage?.currentA ?? model?.currentA;
  const at = (g: SelectorSize) => cageHoldsRing(g, contact) ? wslAcrossTapWithstand(g, wslOperatingPositions(contact), um, amps, roman, model?.connection ?? input.connection) : null;
  const stands = (g: SelectorSize) => {
    const e = at(g);
    return e ? { li: e.li, ac: e.pf } : null;
  };
  const sized = formSelectInput(f);
  const ac = sized.ok ? octcAcrossAc(sized.input, roman) : (input.acrossTapPfKv ?? 0);
  const holds = (g: SelectorSize) => {
    const e = at(g);
    return !!e && e.li >= (input.acrossTapBilKv ?? 0) && e.pf >= ac;
  };
  const sizes: SelectorSize[] = CAGE_SIZES.filter((g) => at(g));
  // Phase to phase can ask for a larger cage than the one picked: the row then follows the type.
  const own = sizes.find((g) => g === input.selectorSize && holds(g) && (!cage || cage.selectorSize === g));
  return { sizes, holds, stands, picked: own ?? null };
}

export function gradePick(f: FormState, model: ModelResult | null) {
  const { input } = f;
  if (supportsCageSize(f)) return cagePick(f, model);
  if (!supportsSelectorGrade(f)) return null;
  const series = model?.selectorSize ? model.seriesId : input.preferVacuum ? "cm2" : "cm";
  const more = statedDistances(input, model?.phases ?? input.phases, input.regulation);
  // Grade E is SHZV's own, a vacuum type: its figures stand beside it whatever type is on the card.
  const maker = (g: SelectorSize) => (g === "E" ? GRADE_E_SERIES : series);
  const holds = (g: SelectorSize) =>
    coversAcrossTap(g, input.acrossTapBilKv ?? 0, input.acrossTapPfKv ?? 0, maker(g), more);
  const sizes = selectorSizesForUm(model?.umKv ?? f.earthUm, input.preferVacuum ? GRADE_E_SERIES : series);
  const own = input.selectorSize && input.selectorSize !== "auto" ? input.selectorSize : null;
  const stands = (g: SelectorSize) => {
    const e = internalInsulation(maker(g), g);
    return { li: e.a_li, ac: e.a_pf };
  };
  return { sizes, holds, stands, picked: own && sizes.includes(own) && holds(own) ? own : null };
}
