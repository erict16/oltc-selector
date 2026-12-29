"use client";

import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import {
  TAP_POINTS_FOR,
  type RegulatedSide,
  type TapPoint,
  type TransformerKind,
  type WindingConnection,
} from "@/lib/transformer";
import { CardHead, Field, FieldSelect, controlClass } from "./fields";
import { MarginRows, RatingRows } from "./CurrentRows";
import { KvField } from "./NumberCombo";
import type { FormActions } from "./useFormActions";

/** Card 1: the transformer as its nameplate reads, where the switch sits, and the current taken from it. */
export function TransformerSection({
  lang,
  form,
  actions,
}: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
}) {
  const { kind, tapPoint, winding, hvKv, mvKv, autoReg, autoRegLine, windingRatedKv } = form;
  const { pickKind, pickTap, pickWinding, setHvKv, setMvKv, setAutoReg, setAutoRegLine, setVoltageKv } = actions;
  const isOctc = formIsOctc(form);
  return (
    <section aria-label={t(lang, "transformer")} className="sheet-section">
      {isOctc ? (
        <p id="auto-octc-note" className="sr-only">
          {t(lang, "autoOctcNote")}
        </p>
      ) : null}
      <CardHead title={t(lang, "transformer")} />
      <div className="rows">
          <Field label={t(lang, "kindLabel")}>
            <FieldSelect
              className={controlClass}
              value={kind}
              aria-describedby={isOctc ? "auto-octc-note" : undefined}
              onChange={(e) => pickKind(e.target.value as TransformerKind)}
            >
              <option value="two_winding">{t(lang, "kindTwo")}</option>
              <option value="auto">
                {t(lang, "kindAuto")}
              </option>
            </FieldSelect>
          </Field>
          <Field label={t(lang, "unitPhases")}>
            <FieldSelect
              className={controlClass}
              value={form.singleUnit ? "1" : "3"}
              onChange={(e) => actions.pickSingleUnit(e.target.value === "1")}
            >
              <option value="3">{t(lang, "unitThree")}</option>
              <option value="1">{t(lang, "unitSingle")}</option>
            </FieldSelect>
          </Field>
          <RatingRows lang={lang} form={form} actions={actions} />
          <Field label={t(lang, "tapPoint")}>
            <FieldSelect
              className={controlClass}
              value={tapPoint}
              onChange={(e) => pickTap(e.target.value as TapPoint)}
            >
              {/* A delta winding has no neutral: the point is not offered at all (#148). */}
              {TAP_POINTS_FOR[kind]
                .filter((p) => !(kind === "two_winding" && winding === "delta" && p === "neutral"))
                .map((p) => (
                  <option key={p} value={p}>
                    {t(lang, `tap_${p}`)}
                  </option>
                ))}
            </FieldSelect>
          </Field>
          {/* Right under the tap point it depends on (2026-12-19 Eric). */}
          {kind === "auto" && (tapPoint === "neutral" || tapPoint === "auto_junction" || tapPoint === "auto_mv_line") ? (
            <Field label={t(lang, "autoReg")}>
              <FieldSelect
                className={controlClass}
                value={tapPoint === "auto_mv_line" ? autoRegLine : autoReg}
                onChange={(e) =>
                  (tapPoint === "auto_mv_line" ? setAutoRegLine : setAutoReg)(e.target.value as RegulatedSide)
                }
              >
                <option value="hv">{t(lang, "autoRegHv")}</option>
                <option value="mv">{t(lang, "autoRegMv")}</option>
              </FieldSelect>
            </Field>
          ) : null}
          {kind === "two_winding" ? (
            <Field label={t(lang, "winding")}>
              <FieldSelect
                className={controlClass}
                value={winding}
                onChange={(e) => pickWinding(e.target.value as WindingConnection)}
              >
                <option value="star">{t(lang, "windingStar")}</option>
                <option value="delta">{t(lang, "windingDelta")}</option>
              </FieldSelect>
            </Field>
          ) : null}
          {kind === "auto" ? (
            <>
              <KvField
                lang={lang}
                label={t(lang, "hvKv")}
                kvValue={hvKv}
                onKv={setHvKv}
              />
              <KvField
                lang={lang}
                label={t(lang, "mvKv")}
                kvValue={mvKv}
                onKv={setMvKv}
              />
            </>
          ) : (
            <KvField
              lang={lang}
              label={t(lang, "umWinding")}
              kvValue={windingRatedKv}
              onKv={setVoltageKv}
            />
          )}
          <MarginRows lang={lang} form={form} actions={actions} />
      </div>
    </section>
  );
}
