import { lacksStep, noSteps, stepsLabel, type FormState } from "./formState";
import { t, type Lang } from "./i18n";

/** The rows a type needs, with what is in them: null for the ones still to fill in. */
export function waitRows(lang: Lang, form: FormState): { label: string; value: string | null }[] {
  const kv = (n: number) => (n > 0 ? `${n} kV` : null);
  const voltage =
    form.kind === "auto"
      ? [
          { label: t(lang, "hvKv"), value: kv(form.hvKv) },
          { label: t(lang, "mvKv"), value: kv(form.mvKv) },
        ]
      : [{ label: t(lang, "umWinding"), value: kv(form.windingRatedKv) }];
  const duty =
    form.currentMode === "capacity"
      ? { label: t(lang, form.singleUnit ? "transformerMvaUnit" : form.input.phases === "I" ? "transformerMvaBank" : "transformerMva"), value: form.transformerMva > 0 ? `${form.transformerMva} MVA` : null }
      : {
          label: t(lang, form.currentBasis === "rated" ? "basisRated" : "basisLowest"),
          value: form.input.throughCurrentA > 0 ? `${form.input.throughCurrentA} A` : null,
        };
  return [...voltage, duty, ...(noSteps(form) ? [{ label: t(lang, stepsLabel(form)), value: null }] : []),
    ...(lacksStep(form) ? [{ label: t(lang, "stepPercent"), value: null }] : [])];
}

/** The names of the empty ones: the card, the bottom bar, the screen reader and the panel read-back all give these. */
export const emptyNames = (lang: Lang, form: FormState): string[] => waitRows(lang, form).filter((r) => r.value == null).map((r) => r.label);
