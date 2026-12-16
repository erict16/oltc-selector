"use client";

import { useState } from "react";
import {
  STEP_VOLTAGE_MENU,
  STEP_VOLTAGE_OPTIONS_V,
} from "@/lib/catalog";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { currentLabel, t, type Lang } from "@/lib/i18n";
import { parseTypeString } from "@/lib/parseType";
import { midControl, pmStepOptionsFor } from "@/lib/tapCode";
import { OCTC_SERIES_ROMANS, type SelectInput } from "@/lib/types";
import { CardHead, Field, FieldSelect, PickOrType, controlClass } from "./fields";
import { NumberCombo } from "./NumberCombo";
import type { FormActions } from "./useFormActions";
import type { Selection } from "./useSelection";

/**
 * Usual ratings: the IEC R10 steps plus the 180 / 240 / 360 MVA units the
 * list already had. 自定义 stays pinned at the foot, so the list may scroll
 * (#133, 2026-12-15; before, eight so it showed without scrolling).
 */
const MVA_OPTIONS = [
  10, 12.5, 16, 20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 180, 200, 240,
  250, 360, 400, 500,
] as const;
/** Round currents up to the catalogue's 3000 A; any other is typed (#133). */
const CURRENT_MENU_A = [
  100, 200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000,
] as const;
const SAFETY_K_OPTIONS = [
  1, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.5, 1.6, 1.7, 1.8,
] as const;
/**
 * Six usual steps, so 自定义 shows without scrolling the list; any other is
 * typed (2026-12-14 Eric: "选项稍微少一点…自定义一直要显示…改成6个吧").
 */
const STEP_PERCENT_OPTIONS = [1, 1.25, 1.5, 2, 2.5, 5] as const;
const TAP_SIDE_OPTIONS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
] as const;

/** Card 2: capacity or current, regulation, range, step, phases. */
export function DutySection({
  lang,
  form,
  actions,
  sel,
}: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
  sel: Selection;
}) {
  const { input, pm, tapPlus, tapMinus, stepPercentPct, currentMode, transformerMva } = form;
  const {
    patch,
    setTransformerMva,
    setCurrentEntry,
    setCurrentBasis,
    commitSafetyK,
    setRegulation,
    applyPm,
    setStepPct,
    setTapSide,
    applyMid,
    pickPhases,
  } = actions;
  const { primary, ustV } = sel;
  const isOctc = formIsOctc(form);
  const [safetyKCustom, setSafetyKCustom] = useState(false);
  const isLinear = isOctc || input.regulation === "linear";
  const pmOptions = pmStepOptionsFor(input.regulation);
  const pmN =
    pm && Number(pm) > 0
      ? Number(pm)
      : input.plusMinusSteps && input.plusMinusSteps > 0
        ? input.plusMinusSteps
        : null;
  const midCtrl = !pm
    ? { show: false, options: [] as Array<1 | 3> }
    : midControl(pmN, input.regulation, input.positions);
  const midOpts = midCtrl.options;
  return (
    <section aria-label={t(lang, "cardDuty")} className="sheet-section">
      <CardHead title={t(lang, "cardDuty")} />
      <div className="rows rows-2">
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
          ? t(lang, "transformerMva")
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


    {isOctc ? (
      <Field label={t(lang, "octcSeries")}>
        <FieldSelect
          className={controlClass}
          value={input.octcSeries ?? "auto"}
          onChange={(e) =>
            patch(
              "octcSeries",
              e.target.value as SelectInput["octcSeries"],
            )
          }
        >
          <option value="auto">
            {(() => {
              const roman = primary
                ? parseTypeString(primary.model)?.phases
                : undefined;
              return roman
                ? `${t(lang, "auto")} · ${roman}`
                : t(lang, "auto");
            })()}
          </option>
          {OCTC_SERIES_ROMANS.map((r) => (
            <option key={r} value={r}>
              {t(lang, `octc${r}`)}
            </option>
          ))}
        </FieldSelect>
      </Field>
    ) : (
      <Field label={t(lang, "regulation")}>
        <FieldSelect
          className={controlClass}
          value={input.regulation}
          onChange={(e) =>
            setRegulation(e.target.value as SelectInput["regulation"])
          }
        >
          <option value="reversing">{t(lang, "regW")}</option>
          <option value="coarse_fine">{t(lang, "regG")}</option>
          <option value="linear">{t(lang, "regLinear")}</option>
        </FieldSelect>
      </Field>
    )}

    {isLinear ? null : (
      <Field label={t(lang, "pmSteps")}>
        <FieldSelect
          className={controlClass}
          value={pm}
          onChange={(e) => applyPm(e.target.value)}
        >
          {pm && Number(pm) > 0 && !pmOptions.includes(Number(pm)) ? (
            <option value={pm}>±{pm}</option>
          ) : null}
          {pmOptions.map((n) => (
            <option key={n} value={String(n)}>
              ±{n}
            </option>
          ))}
          {/* Last and held in sight, like 自定义 in the other lists
              (2026-12-15 Eric: "和其他tab一样那个固定可见"). */}
          <option value="" data-custom>
            {t(lang, "customPos")}
          </option>
        </FieldSelect>
      </Field>
    )}

    {isLinear || !pm ? (
      <>
        <Field
          as="div"
          label={t(lang, "positions")}
        >
          <div className="flex min-w-0 flex-1 gap-1">
              <FieldSelect
                className={controlClass}
                value={String(Math.max(0, tapPlus))}
                onChange={(e) => setTapSide("plus", Number(e.target.value))}
                aria-label={`${t(lang, "positions")} +`}
              >
                {!(TAP_SIDE_OPTIONS as readonly number[]).includes(Math.max(0, tapPlus)) ? (
                  <option value={String(Math.max(0, tapPlus))}>
                    +{Math.max(0, tapPlus)}
                  </option>
                ) : null}
                {TAP_SIDE_OPTIONS.map((n) => (
                  <option key={`p${n}`} value={String(n)}>
                    +{n}
                  </option>
                ))}
              </FieldSelect>
              <FieldSelect
                className={controlClass}
                value={String(Math.max(0, tapMinus))}
                onChange={(e) => setTapSide("minus", Number(e.target.value))}
                aria-label={`${t(lang, "positions")} −`}
              >
                {!(TAP_SIDE_OPTIONS as readonly number[]).includes(Math.max(0, tapMinus)) ? (
                  <option value={String(Math.max(0, tapMinus))}>
                    −{Math.max(0, tapMinus)}
                  </option>
                ) : null}
                {TAP_SIDE_OPTIONS.map((n) => (
                  <option key={`m${n}`} value={String(n)}>
                    −{n}
                  </option>
                ))}
              </FieldSelect>
            </div>
        </Field>
      </>
    ) : null}

    {midCtrl.show ? (
      <Field label={t(lang, "mid")}>
        <FieldSelect
          className={controlClass}
          value={String(
            midOpts.includes((input.midPositions as 1 | 3) ?? 3)
              ? input.midPositions
              : midOpts[0] ?? 3,
          )}
          onChange={(e) => applyMid(e.target.value)}
        >
          {midOpts.map((m) => (
            <option key={m} value={String(m)}>
              {m === 1 ? t(lang, "midOpt1") : t(lang, "midOpt3")}
            </option>
          ))}
        </FieldSelect>
      </Field>
    ) : null}

    <Field label={t(lang, "stepPercent")}>
      <NumberCombo
        lang={lang}
        value={stepPercentPct}
        options={STEP_PERCENT_OPTIONS}
        unit="%"
        onValue={setStepPct}
      />
    </Field>

    {/* Volt picker only when tap % cannot derive Ust (Um mode, no rated kV). */}
    {ustV == null ? (
    <Field
      label={t(lang, "ust")}
    >
      <FieldSelect
        className={controlClass}
        value={
          STEP_VOLTAGE_OPTIONS_V.includes(
            input.stepVoltageV as (typeof STEP_VOLTAGE_OPTIONS_V)[number],
          )
            ? String(input.stepVoltageV)
            : String(
                [...STEP_VOLTAGE_OPTIONS_V].find(
                  (v) => v >= input.stepVoltageV,
                ) ?? input.stepVoltageV,
              )
        }
        onChange={(e) => patch("stepVoltageV", Number(e.target.value))}
      >
        {/* Keep odd calculated values visible if example set one */}
        {!STEP_VOLTAGE_OPTIONS_V.includes(
          input.stepVoltageV as (typeof STEP_VOLTAGE_OPTIONS_V)[number],
        ) && input.stepVoltageV > 0 ? (
          <option value={input.stepVoltageV}>
            {input.stepVoltageV} V
          </option>
        ) : null}
        {STEP_VOLTAGE_MENU.map((item) => (
          <option key={item.value} value={item.value}>
            {currentLabel(lang, item.labelZh, item.labelEn)}
          </option>
        ))}
      </FieldSelect>
    </Field>
    ) : null}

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

    {/* Last in the card (2026-12-12 Eric). */}
    <Field label={t(lang, "safetyK")}>
      <PickOrType
        lang={lang}
        value={form.safetyK > 0 ? form.safetyK : 1}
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
