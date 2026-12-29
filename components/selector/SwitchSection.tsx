"use client";

import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import type { SelectInput } from "@/lib/types";
import { CardHead, Field, FieldSelect, controlClass } from "./fields";
import type { FormActions } from "./useFormActions";
import type { Selection } from "./useSelection";
import { RegulationRows } from "./RegulationRows";

/** Card 2: the switch: on-load or off-circuit, phases, tapping, interrupter, construction, mounting. */
export function SwitchSection({
  lang,
  form,
  actions,
  sel,
}: {
  sel: Selection;
  lang: Lang;
  form: FormState;
  actions: FormActions;
}) {
  const { input } = form;
  const { patch, pickPhases, setArc, setOffCircuit, setMounting } = actions;
  const isOctc = formIsOctc(form);
  const structVal = isOctc
    ? input.preferStructure === "cage" || input.preferStructure === "drum"
      ? input.preferStructure
      : "auto"
    : input.preferStructure === "compound" || input.preferStructure === "combined"
      ? input.preferStructure
      : "auto";
  return (
    <section aria-label={t(lang, "cardSwitch")} className="sheet-section">
      <CardHead title={t(lang, "cardSwitch")} />
      <div id="switch-fields" className="rows">
          <Field label={t(lang, "dutyKind")}>
            <FieldSelect
              className={controlClass}
              value={input.dutyKind ?? "oltc"}
              // 2026-11-04 (r2 UI-2…4): a switch re-maps the read line
              // for the new mode and leaves no ±2 or winding behind.
              onChange={(e) => setOffCircuit(e.target.value === "octc")}
            >
              <option value="oltc">{t(lang, "dutyOltc")}</option>
              <option value="octc">{t(lang, "dutyOctc")}</option>
            </FieldSelect>
          </Field>
          <Field label={t(lang, "phases")}>
            <FieldSelect
              className={controlClass}
              value={input.phases}
              onChange={(e) => pickPhases(e.target.value as SelectInput["phases"])}
            >
              <option value="III">III</option>
              <option value="II">{t(lang, "phaseII")}</option>
              <option value="I">I</option>
            </FieldSelect>
          </Field>
          <RegulationRows lang={lang} form={form} actions={actions} sel={sel} />
          {!isOctc && input.mounting !== "dry_type" && input.mounting !== "reactor" ? (
            <Field label={t(lang, "arcMode")}>
              <FieldSelect
                className={controlClass}
                value={input.preferVacuum ? "vac" : "oil"}
                onChange={(e) => setArc(e.target.value === "vac")}
              >
                <option value="vac">{t(lang, "arcVac")}</option>
                <option value="oil">{t(lang, "arcOil")}</option>
              </FieldSelect>
            </Field>
          ) : null}
          <Field label={t(lang, "specStructure")}>
            <FieldSelect
              className={controlClass}
              value={structVal}
              onChange={(e) =>
                patch(
                  "preferStructure",
                  e.target.value as SelectInput["preferStructure"],
                )
              }
            >
              <option value="auto">{t(lang, "auto")}</option>
              {isOctc ? (
                <>
                  <option value="cage">{t(lang, "specCage")}</option>
                  <option value="drum">{t(lang, "specDrum")}</option>
                </>
              ) : (
                <>
                  <option value="compound">
                    {t(lang, "specCompound")}
                  </option>
                  <option value="combined">
                    {t(lang, "specCombined")}
                  </option>
                </>
              )}
            </FieldSelect>
          </Field>

          <Field label={t(lang, "mounting")}>
            <FieldSelect
              className={controlClass}
              value={input.mounting}
              onChange={(e) => setMounting(e.target.value as SelectInput["mounting"])}
            >
              <option value="in_tank">{t(lang, "mountIn")}</option>
              <option value="on_tank">{t(lang, "mountOn")}</option>
              <option value="external_compartment">
                {t(lang, "mountExt")}
              </option>
              <option value="dry_type">{t(lang, "mountDry")}</option>
              <option value="reactor">
                {t(lang, "mountReactor")}
              </option>
            </FieldSelect>
          </Field>

      </div>
    </section>
  );
}
