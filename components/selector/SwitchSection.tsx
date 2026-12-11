"use client";

import { useState } from "react";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import type { SelectInput } from "@/lib/types";
import { CardHead, Field, FieldSelect, PickOrType, controlClass } from "./fields";
import type { FormActions } from "./useFormActions";

const SAFETY_K_OPTIONS = [
  1, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.5, 1.6, 1.7, 1.8,
] as const;

const GRADES = ["B", "C", "D", "DE"] as const;


/** Card 3: on-load or off-circuit, interrupter, construction, mounting, insulation, safety factor. */
export function SwitchSection({
  lang,
  form,
  actions,
}: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
}) {
  const { input, safetyK } = form;
  const { patch, pickSelectorGrade, setOffCircuit, setArc, setMounting, commitSafetyK } = actions;
  const isOctc = formIsOctc(form);
  const [safetyKCustom, setSafetyKCustom] = useState(false);
  const typed = input.selectorSize;
  const grade = !isOctc && GRADES.some((g) => g === typed) ? typed : "auto";
  return (
    <section aria-label={t(lang, "cardSwitch")} className="sheet-section">
      <CardHead title={t(lang, "cardSwitch")} />
      <div id="switch-fields" className="rows rows-2">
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
              value={input.preferStructure ?? "auto"}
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

          {isOctc ? null : (
            <Field label={t(lang, "selectorSize")}>
              <FieldSelect
                className={controlClass}
                value={grade}
                // A letter or Auto drops the typed 绕组绝缘水平: the two never disagree.
                onChange={(e) => pickSelectorGrade(e.target.value as SelectInput["selectorSize"])}
              >
                <option value="auto">{t(lang, "auto")}</option>
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </FieldSelect>
            </Field>
          )}
          <Field label={t(lang, "safetyK")}>
            <PickOrType
              lang={lang}
              value={safetyK > 0 ? safetyK : 1}
              options={SAFETY_K_OPTIONS}
              optionLabel={(n) => `×${n}`}
              prefix="×"
              custom={safetyKCustom}
              onCustom={setSafetyKCustom}
              onValue={commitSafetyK}
            />
          </Field>
      </div>
    </section>
  );
}
