"use client";

import {
  STEP_VOLTAGE_MENU,
  STEP_VOLTAGE_OPTIONS_V,
} from "@/lib/catalog";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { currentLabel, t, type Lang } from "@/lib/i18n";
import { parseTypeString } from "@/lib/parseType";
import { midControl, pmStepOptionsFor } from "@/lib/tapCode";
import { OCTC_SERIES_ROMANS, type SelectInput } from "@/lib/types";
import { CardHead, Field, FieldSelect, controlClass } from "./fields";
import { NumberCombo } from "./NumberCombo";
import type { FormActions } from "./useFormActions";
import type { Selection } from "./useSelection";

/**
 * Eight usual steps (including IEEE 0.625 % and GB 1.78 %); any other is typed.
 */
const STEP_PERCENT_OPTIONS = [0.625, 1, 1.25, 1.5, 1.78, 2, 2.5, 5] as const;
const TAP_SIDE_OPTIONS = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
] as const;

/** Card 3: on-load or off-circuit, regulation/wiring scheme, tap steps, step size, and mid-positions. */
export function RegulationSection({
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
  const { input, pm, tapPlus, tapMinus, stepPercentPct } = form;
  const {
    patch,
    setOffCircuit,
    setRegulation,
    applyPm,
    setStepPct,
    setTapSide,
    applyMid,
  } = actions;
  const { primary, ustV } = sel;
  const isOctc = formIsOctc(form);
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
    <section aria-label={t(lang, "cardRegulation")} className="sheet-section">
      <CardHead title={t(lang, "cardRegulation")} />
      <div className="rows">
        {/* First, because it changes the rows below it and in the switch card. */}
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
          <Field as="div" label={t(lang, "tapSteps")}>
            <div className="flex min-w-0 flex-1 gap-1">
              <FieldSelect
                className={controlClass}
                value={String(Math.max(0, tapPlus))}
                onChange={(e) => setTapSide("plus", Number(e.target.value))}
                aria-label={`${t(lang, "tapSteps")} +`}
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
                aria-label={`${t(lang, "tapSteps")} −`}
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
          <Field label={t(lang, "ust")}>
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
      </div>
    </section>
  );
}
