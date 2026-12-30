import { reviewFormModel } from "./formReview";
import { patchInput, setArc, setMounting } from "./formEdits";
import { formSelectInput, isOctc, pickPhases, type FormState } from "./formState";
import { selectOltc } from "./engine";
import { drumContact, isTwoPosition, requiredCage } from "./octcRules";
import type { Lang, t } from "./i18n";
import type { ModelResult } from "./types";

type Key = Parameters<typeof t>[1];

export interface Nearby {
  /** The row of the form that changes, and what it changes to. */
  label: Key;
  value: Key | "III";
  /** The contact arrangement of the type, where the stated one had to go too. */
  contact?: string;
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
  // Try with a stated contact first: one change is one change. Then with its cage size alone, then without.
  const size = octc && input.octcContact && !drumContact(input) ? requiredCage(input.octcContact) : null;
  const add = (label: Key, value: Key, form: FormState) => {
    if (octc && input.octcContact) out.push({ label, value, form: { ...form, input: { ...form.input, octcContact: input.octcContact } } });
    if (size) out.push({ label, value, form: { ...form, input: { ...form.input, octcContact: undefined, selectorSize: size } } });
    out.push({ label, value, form: { ...form, input: { ...form.input, octcContact: undefined } } });
  };
  if ((input.preferStructure ?? "auto") !== "auto") add("specStructure", "auto", patchInput(f, "preferStructure", "auto"));
  if ((input.selectorSize ?? "auto") !== "auto") out.push({ label: octc ? "cageSize" : "selectorGradeShort", value: "auto", form: patchInput(f, "selectorSize", "auto") });
  // Y-D and series-parallel are what the winding needs, not a choice of switch.
  if (octc && (input.octcSeries ?? "auto") !== "auto" && !isTwoPosition(input.octcSeries)) add("octcSeries", "auto", patchInput(f, "octcSeries", "auto"));
  if (!f.singleUnit && input.phases !== "III") out.push({ label: "phases", value: "III", form: pickPhases(f, "III") });
  if (input.mounting === "on_tank" || input.mounting === "external_compartment") out.push({ label: "mounting", value: "mountIn", form: setMounting(f, "in_tank") });
  if (!octc && input.mounting !== "dry_type" && input.mounting !== "reactor") out.push({ label: "arcMode", value: input.preferVacuum ? "arcOil" : "arcVac", form: setArc(f, !input.preferVacuum) });
  return out;
}

/** With no type for this form: the types one change of a switch choice gives, three at most. */
export function nearbyTypes(f: FormState, lang: Lang): Nearby[] {
  const out: Nearby[] = [];
  const stated = f.input.octcContact;
  for (const c of changes(f)) {
    if (out.length === 3) break;
    // The same change gave a type with the stated contact kept.
    if (out.some((n) => n.label === c.label)) continue;
    try {
      const sized = formSelectInput(c.form);
      const model = sized.ok ? selectOltc(sized.input).results[0] : undefined;
      if (!sized.ok || !model || out.some((n) => n.model.model === model.model)) continue;
      if (reviewFormModel(c.form, sized.input, sized.duty, model.model, lang)?.status === "outside") continue;
      const contact = model.model.slice(model.model.lastIndexOf("-") + 1);
      const gone = stated && !c.form.input.octcContact ;
      out.push({ ...c, ...(gone ? { contact } : {}), model });
    } catch {
      /* this change cannot be sized: not a way out */
    }
  }
  return out;
}
