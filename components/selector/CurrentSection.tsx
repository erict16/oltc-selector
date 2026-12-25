"use client";

import { useState } from "react";
import type { FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import { CardHead, Field, FieldSelect, PickOrType, controlClass } from "./fields";
import { NumberCombo } from "./NumberCombo";
import type { FormActions } from "./useFormActions";

/** Common transformer ratings (including 25 MVA default & auto ratings); any other is typed. */
const MVA_OPTIONS = [
  10, 16, 20, 25, 31.5, 40, 50, 63, 80, 100, 120, 150, 180, 200, 240, 250, 360, 500, 750,
] as const;
/** Common catalogue currents up to 3000 A; any other is typed. */
const CURRENT_MENU_A = [
  100, 200, 300, 350, 400, 500, 600, 800, 1000, 1200, 1500, 1600, 2000, 2400, 3000,
] as const;
const SAFETY_K_OPTIONS = [
  1, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.5, 1.6, 1.7, 1.8,
] as const;

/** Card 2: capacity or through-current entry, current basis, and safety factor. */
export function CurrentSection({
  lang,
  form,
  actions,
}: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
}) {
  const { input, currentMode, transformerMva } = form;
  const { patch, setTransformerMva, setCurrentEntry, setCurrentBasis, commitSafetyK } = actions;
  const [safetyKCustom, setSafetyKCustom] = useState(false);

  return (
    <section aria-label={t(lang, "cardCurrent")} className="sheet-section">
      <CardHead title={t(lang, "cardCurrent")} />
      <div className="rows">
        {/* A plain select, like every other row (2026-12-12 Eric: "不喜欢这个pill"). */}
        <Field label={t(lang, "entryMode")}>
          <FieldSelect
            className={controlClass}
            value={currentMode}
            onChange={(e) => setCurrentEntry(e.target.value === "current" ? "current" : "capacity")}
          >
            <option value="capacity">{t(lang, "tabCapacity")}</option>
            <option value="current">{t(lang, "tabCurrent")}</option>
          </FieldSelect>
        </Field>

        {/* Basis above the value it names (2026-12-12 Eric), on both entries (#124). */}
        <Field label={t(lang, "currentBasis")}>
          <FieldSelect
            className={controlClass}
            value={form.currentBasis}
            onChange={(e) => setCurrentBasis(e.target.value === "rated" ? "rated" : "lowest_tap")}
          >
            <option value="lowest_tap">{t(lang, "basisLowest")}</option>
            <option value="rated">{t(lang, "basisRated")}</option>
          </FieldSelect>
        </Field>

        <Field
          label={
            currentMode === "capacity"
              ? t(lang, input.phases === "I" ? "transformerMvaBank" : "transformerMva")
              : t(lang, form.currentBasis === "rated" ? "basisRated" : "basisLowest")
          }
        >
          {currentMode === "capacity" ? (
            <NumberCombo
              lang={lang}
              value={transformerMva}
              options={MVA_OPTIONS}
              unit="MVA"
              // 2026-11-07: "12,5" read as 125 in a type=number field.
              onValue={setTransformerMva}
            />
          ) : (
            <NumberCombo
              lang={lang}
              value={input.throughCurrentA}
              options={CURRENT_MENU_A}
              unit="A"
              groupedError={t(lang, "groupedNumber")}
              onValue={(n) => patch("throughCurrentA", n)}
            />
          )}
        </Field>

        <Field label={t(lang, "safetyK")}>
          <PickOrType
            lang={lang}
            value={safetyKCustom ? form.safetyK : form.safetyK > 0 ? form.safetyK : 1}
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
