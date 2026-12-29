import { reviewFormModel } from "./formReview";
import { patchInput, setArc, setMounting } from "./formEdits";
import { formSelectInput, isOctc, pickPhases, type FormState } from "./formState";
import { selectOltc } from "./engine";
import { isTwoPosition } from "./octcRules";
import type { Lang, t } from "./i18n";
import type { ModelResult } from "./types";

type Key = Parameters<typeof t>[1];

export interface Nearby {
  /** The row of the form that changes, and what it changes to. */
  label: Key;
  value: Key | "III";
  form: FormState;
  model: ModelResult;
}

/**
 * The switch choices of the form, each let go on its own. Only what somebody
 * picked for the switch: never the transformer's data, never less insulation
 * voltage or a smaller safety factor, which would only hide the shortfall.
 */
function changes(f: FormState): Array<Omit<Nearby, "model">> {
  const { input } = f, octc = isOctc(f), out: Array<Omit<Nearby, "model">> = [];
  if ((input.preferStructure ?? "auto") !== "auto") out.push({ label: "specStructure", value: "auto", form: patchInput(f, "preferStructure", "auto") });
  if ((input.selectorSize ?? "auto") !== "auto") out.push({ label: octc ? "cageSize" : "selectorGradeShort", value: "auto", form: patchInput(f, "selectorSize", "auto") });
  // Y-D and series-parallel are what the winding needs, not a choice of switch.
  if (octc && (input.octcSeries ?? "auto") !== "auto" && !isTwoPosition(input.octcSeries)) out.push({ label: "octcSeries", value: "auto", form: patchInput(f, "octcSeries", "auto") });
  if (!f.singleUnit && input.phases !== "III") out.push({ label: "phases", value: "III", form: pickPhases(f, "III") });
  if (input.mounting === "on_tank" || input.mounting === "external_compartment") out.push({ label: "mounting", value: "mountIn", form: setMounting(f, "in_tank") });
  if (!octc && input.mounting !== "dry_type" && input.mounting !== "reactor") out.push({ label: "arcMode", value: input.preferVacuum ? "arcOil" : "arcVac", form: setArc(f, !input.preferVacuum) });
  return out;
}

/** With no type for this form: the types one change of a switch choice gives, three at most. */
export function nearbyTypes(f: FormState, lang: Lang): Nearby[] {
  const out: Nearby[] = [];
  for (const c of changes(f)) {
    if (out.length === 3) break;
    try {
      const sized = formSelectInput(c.form);
      const model = sized.ok ? selectOltc(sized.input).results[0] : undefined;
      if (!sized.ok || !model || out.some((n) => n.model.model === model.model)) continue;
      if (reviewFormModel(c.form, sized.input, sized.duty, model.model, lang)?.status === "outside") continue;
      out.push({ ...c, model });
    } catch {
      /* this change cannot be sized: not a way out */
    }
  }
  return out;
}
