"use client";

import { earthInsulationFor } from "@/lib/catalog";
import { formatUmKv } from "@/lib/deriveUm";
import { isOctc as formIsOctc, supportsSelectorGrade, type FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import type { SelectInput, SelectorSize } from "@/lib/types";
import { CardHead, Field, FieldSelect, controlClass } from "./fields";
import type { FormActions } from "./useFormActions";
import { GRADES } from "./WithstandRows";

/** Catalogue Um classes offered for the switch itself. */
const EARTH_UM_OPTIONS = [12, 17.5, 40.5, 72.5, 126, 145, 170, 252, 300, 363] as const;

function switchUmLabel(um: number, octc: boolean, mounting: SelectInput["mounting"]): string {
  const e = earthInsulationFor(um, octc, mounting === "reactor" ? "hwdk" : undefined);
  const kv = `${formatUmKv(um)} kV`;
  return e ? `${kv} · LI ${e.bil} / AC ${e.pf}` : kv;
}

/** Card 3: on-load or off-circuit, interrupter, construction, mounting. */
export function SwitchSection({
  lang,
  form,
  actions,
}: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
}) {
  const { input, earthUm } = form;
  const { patch, pickPhases, setOffCircuit, setArc, setMounting, setEarthUm } = actions;
  const isOctc = formIsOctc(form);
  const mounting = input.mounting ?? "in_tank";
  const visibleUmOptions = EARTH_UM_OPTIONS.filter((u) => {
    if (mounting === "reactor") return u === 40.5 || u === 72.5;
    if (mounting === "dry_type") return u === 12 || u === 40.5 || u === 72.5;
    if (mounting === "on_tank") return u === 17.5 || u === 40.5 || u === 72.5;
    if (u === 12) return isOctc;
    if (u === 17.5) return false;
    return true;
  });
  const structVal = isOctc
    ? input.preferStructure === "cage" || input.preferStructure === "drum"
      ? input.preferStructure
      : "auto"
    : input.preferStructure === "compound" || input.preferStructure === "combined"
      ? input.preferStructure
      : "auto";
  // 选择器等级 (2026-12-18 Eric): a property of the switch, so it sits here,
  // not with the transformer. In-tank combined on-load types only; compound,
  // on-tank/external (HWV), dry-type and reactor switches carry no grade letter.
  const grade = GRADES.includes(input.selectorSize as SelectorSize) ? input.selectorSize! : "auto";
  const showGrade = supportsSelectorGrade(form);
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

          <Field label={t(lang, "switchUm")}>
            <FieldSelect
              className={controlClass}
              value={String(earthUm)}
              // The floor; higher transformer earth LI/AC (对地绝缘水平) raises it.
              onChange={(e) => setEarthUm(Number(e.target.value))}
            >
              <option value="0">{t(lang, "earthRuleNone")}</option>
              {earthUm > 0 && !(visibleUmOptions as readonly number[]).includes(earthUm) ? (
                <option value={String(earthUm)}>{switchUmLabel(earthUm, isOctc, mounting)}</option>
              ) : null}
              {visibleUmOptions.map((u) => (
                <option key={u} value={String(u)}>
                  {switchUmLabel(u, isOctc, mounting)}
                </option>
              ))}
            </FieldSelect>
          </Field>

          {showGrade ? (
            <Field label={t(lang, "selectorGradeShort")}>
              <FieldSelect
                className={controlClass}
                value={grade}
                // The floor; typed withstand values (绕组绝缘水平) may raise it.
                onChange={(e) => patch("selectorSize", e.target.value as SelectorSize | "auto")}
              >
                <option value="auto">{t(lang, "auto")}</option>
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {t(lang, "gradeLetter").replace("{g}", g)}
                  </option>
                ))}
              </FieldSelect>
            </Field>
          ) : null}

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
