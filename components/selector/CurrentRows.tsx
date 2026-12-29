"use client";

import { useState } from "react";
import type { FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import { Field, FieldSelect, PickOrType, controlClass } from "./fields";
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

type Rows = { lang: Lang; form: FormState; actions: FormActions };

/** What the current is multiplied from: rated or at the lowest tap. */
function BasisRow({ lang, form, actions }: Rows) {
  return (
    <Field label={t(lang, "currentBasis")}>
      <FieldSelect
        className={controlClass}
        value={form.currentBasis}
        onChange={(e) => actions.setCurrentBasis(e.target.value === "rated" ? "rated" : "lowest_tap")}
      >
        <option value="lowest_tap">{t(lang, "basisLowest")}</option>
        <option value="rated">{t(lang, "basisRated")}</option>
      </FieldSelect>
    </Field>
  );
}

/** Capacity or through-current, near the top of the transformer card as on a nameplate. */
export function RatingRows({ lang, form, actions }: Rows) {
  const { input, currentMode, transformerMva } = form;
  return (
    <>
      {/* A plain select, like every other row (2026-12-12 Eric: "不喜欢这个pill"). */}
      <Field label={t(lang, "entryMode")}>
        <FieldSelect
          className={controlClass}
          value={currentMode}
          onChange={(e) => actions.setCurrentEntry(e.target.value === "current" ? "current" : "capacity")}
        >
          <option value="capacity">{t(lang, "tabCapacity")}</option>
          <option value="current">{t(lang, "tabCurrent")}</option>
        </FieldSelect>
      </Field>
      {currentMode === "capacity" ? (
        <Field label={t(lang, form.singleUnit ? "transformerMvaUnit" : input.phases === "I" ? "transformerMvaBank" : "transformerMva")}>
          <NumberCombo
            lang={lang}
            value={transformerMva}
            options={MVA_OPTIONS}
            unit="MVA"
            // 2026-11-07: "12,5" read as 125 in a type=number field.
            onValue={actions.setTransformerMva}
          />
        </Field>
      ) : (
        <>
          {/* Basis above the value it names (2026-12-12 Eric). */}
          <BasisRow lang={lang} form={form} actions={actions} />
          <Field label={t(lang, form.currentBasis === "rated" ? "basisRated" : "basisLowest")}>
            <NumberCombo
              lang={lang}
              value={input.throughCurrentA}
              options={CURRENT_MENU_A}
              unit="A"
              groupedError={t(lang, "groupedNumber")}
              onValue={(n) => actions.patch("throughCurrentA", n)}
            />
          </Field>
        </>
      )}
    </>
  );
}

/** How the switch current is taken from the rating: the foot of the transformer card. */
export function MarginRows({ lang, form, actions }: Rows) {
  const [safetyKCustom, setSafetyKCustom] = useState(false);
  return (
    <>
      {form.currentMode === "capacity" ? <BasisRow lang={lang} form={form} actions={actions} /> : null}
      <Field label={t(lang, "safetyK")}>
        <PickOrType
          lang={lang}
          value={safetyKCustom ? form.safetyK : form.safetyK > 0 ? form.safetyK : 1}
          options={SAFETY_K_OPTIONS}
          optionLabel={(n) => `×${n}`}
          prefix="×"
          custom={safetyKCustom}
          onCustom={setSafetyKCustom}
          onValue={actions.commitSafetyK}
        />
      </Field>
    </>
  );
}
