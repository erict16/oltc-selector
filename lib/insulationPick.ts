import { coversAcrossTap, minFamilyEarthUm, selectorSizesForUm } from "./catalog";
import { isOctc, supportsSelectorGrade, type FormState } from "./formState";
import { statedDistances } from "./insulationRules";
import type { ModelResult, SelectorSize } from "./types";

/**
 * The class menus and the kV boxes are both on screen and both count
 * (2026-12-29 Eric: never hide the withstands). A picked class is the class on
 * the type; one that does not hold the typed values is not offered, and one
 * picked before they were typed gives way to Auto, which names what was used.
 */
export function earthPick(f: FormState) {
  const { bilKv, pfKv, mounting } = f.input;
  const need = mounting !== "reactor" && (bilKv || pfKv) ? minFamilyEarthUm(bilKv, pfKv, isOctc(f)) : null;
  const holds = (um: number) => um >= (need ?? 0);
  return { holds, picked: f.earthUm > 0 && holds(f.earthUm) ? f.earthUm : null };
}

export function gradePick(f: FormState, model: ModelResult | null) {
  const { input } = f;
  if (!supportsSelectorGrade(f)) return null;
  const series = model?.selectorSize ? model.seriesId : input.preferVacuum ? "cm2" : "cm";
  const more = statedDistances(input, model?.phases ?? input.phases, input.regulation);
  const holds = (g: SelectorSize) =>
    coversAcrossTap(g, input.acrossTapBilKv ?? 0, input.acrossTapPfKv ?? 0, series, more);
  const sizes = selectorSizesForUm(model?.umKv ?? f.earthUm);
  const own = input.selectorSize && input.selectorSize !== "auto" ? input.selectorSize : null;
  return { series, sizes, holds, picked: own && sizes.includes(own) && holds(own) ? own : null };
}
