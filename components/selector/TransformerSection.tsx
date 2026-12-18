"use client";

import { earthInsulationFor } from "@/lib/catalog";
import { formatUmKv } from "@/lib/deriveUm";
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
import { KvField } from "./NumberCombo";
import type { FormActions } from "./useFormActions";
import { WithstandRows } from "./WithstandRows";

/** Catalogue Um classes offered when the OS states the switch insulation. */
const EARTH_UM_OPTIONS = [40.5, 72.5, 126, 145, 170, 252, 300, 363] as const;

/**
 * One spelling for an insulation class everywhere it is picked: the Um plus
 * the AC / LI a tender states, written like the card's 对地工频/雷电 value.
 */
function earthUmLabel(um: number, octc: boolean): string {
  const e = earthInsulationFor(um, octc);
  const kv = `${formatUmKv(um)} kV`;
  return e ? `${kv} · ${e.pf} / ${e.bil}` : kv;
}

/** Card 1: what the transformer is and where the switch sits. */
export function TransformerSection({
  lang,
  form,
  actions,
}: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
}) {
  const { kind, tapPoint, winding, hvKv, mvKv, autoReg, windingRatedKv, earthUm } = form;
  const { pickKind, pickTap, pickWinding, setHvKv, setMvKv, setAutoReg, setVoltageKv, setEarthUm } = actions;
  const isOctc = formIsOctc(form);
  return (
    <section aria-label={t(lang, "transformer")} className="sheet-section">
      {isOctc ? (
        <p id="auto-octc-note" className="sr-only">
          {t(lang, "autoOctcNote")}
        </p>
      ) : null}
      <CardHead title={t(lang, "transformer")} />
      <div className="rows rows-2">
          <Field label={t(lang, "kindLabel")}>
            <FieldSelect
              className={controlClass}
              value={kind}
              aria-describedby={isOctc ? "auto-octc-note" : undefined}
              onChange={(e) => pickKind(e.target.value as TransformerKind)}
            >
              <option value="two_winding">{t(lang, "kindTwo")}</option>
              <option value="auto" disabled={isOctc}>
                {t(lang, "kindAuto")}
              </option>
            </FieldSelect>
          </Field>
          <Field label={t(lang, "tapPoint")}>
            <FieldSelect
              className={controlClass}
              value={tapPoint}
              aria-describedby={
                kind === "two_winding" && winding === "delta"
                  ? "delta-no-neutral"
                  : undefined
              }
              onChange={(e) => pickTap(e.target.value as TapPoint)}
            >
              {TAP_POINTS_FOR[kind].map((p) => (
                <option
                  key={p}
                  value={p}
                  disabled={
                    kind === "two_winding" && winding === "delta" && p === "neutral"
                  }
                >
                  {t(lang, `tap_${p}`)}
                </option>
              ))}
            </FieldSelect>
            {kind === "two_winding" && winding === "delta" ? (
              <span id="delta-no-neutral" className="sr-only">
                {t(lang, "deltaNoNeutral")}
              </span>
            ) : null}
          </Field>
          {/* Right under the tap point it depends on (2026-12-19 Eric). */}
          {kind === "auto" && (tapPoint === "neutral" || tapPoint === "auto_junction") ? (
            <Field label={t(lang, "autoReg")}>
              <FieldSelect
                className={controlClass}
                value={autoReg}
                onChange={(e) => setAutoReg(e.target.value as RegulatedSide)}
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
          <Field label={t(lang, "earthUm")}>
            <FieldSelect
              className={controlClass}
              value={String(earthUm)}
              onChange={(e) => {
                setEarthUm(Number(e.target.value));
              }}
            >
              {/* Plain 自动 (2026-12-11 Eric): the Um it resolves to is on the
                  result card. */}
              <option value="0">{t(lang, "earthRuleNone")}</option>
              {earthUm > 0 && !(EARTH_UM_OPTIONS as readonly number[]).includes(earthUm) ? (
                <option value={String(earthUm)}>{earthUmLabel(earthUm, isOctc)}</option>
              ) : null}
              {EARTH_UM_OPTIONS.map((u) => (
                <option key={u} value={String(u)}>
                  {earthUmLabel(u, isOctc)}
                </option>
              ))}
            </FieldSelect>
          </Field>
          <WithstandRows lang={lang} form={form} actions={actions} />
      </div>
    </section>
  );
}
