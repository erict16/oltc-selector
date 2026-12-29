"use client";

import { useImperativeHandle, useRef, type Ref } from "react";
import { earthInsulationFor, internalInsulation } from "@/lib/catalog";
import { formatUmKv } from "@/lib/deriveUm";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { earthPick, gradePick } from "@/lib/insulationPick";
import { applicable, distances } from "@/lib/insulationReview";
import { t, type Lang } from "@/lib/i18n";
import type { ModelResult, SelectInput, SelectorSize } from "@/lib/types";
import { CardHead, DecimalInput, Field, FieldSelect, controlClass } from "./fields";
import { insulationText } from "./insulationText";
import type { FormActions } from "./useFormActions";

/** Catalogue Um classes offered for the switch itself. */
const EARTH_UM_OPTIONS = [12, 17.5, 40.5, 72.5, 126, 145, 170, 252, 300, 363] as const;

function umOffered(um: number, octc: boolean, mounting: SelectInput["mounting"]): boolean {
  if (mounting === "reactor") return um === 40.5 || um === 72.5;
  if (mounting === "dry_type") return um === 12 || um === 40.5 || um === 72.5;
  if (mounting === "on_tank") return um === 17.5 || um === 40.5 || um === 72.5;
  if (um === 12) return octc;
  return um !== 17.5;
}

/** "126 kV · 550 / 230": lightning / power frequency, short enough for the closed field. */
const pairLabel = (name: string, li?: number, ac?: number) => (li && ac ? `${name} · ${li} / ${ac}` : name);

/** Card 3: the switch's Um and selector grade, each above the withstands it must hold. */
export function InsulationSection({ lang, form, actions, model, earthRef }: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
  /** The type on the card: Auto says which class it stands for. */
  model: ModelResult | null;
  earthRef: Ref<() => void>;
}) {
  const { input } = form;
  const octc = formIsOctc(form);
  const mounting = input.mounting ?? "in_tank";
  const rows = useRef<HTMLDivElement>(null);
  const earth = earthPick(form);
  const grade = gradePick(form, model);
  const ums: number[] = EARTH_UM_OPTIONS.filter((u) => umOffered(u, octc, mounting));
  if (earth.picked && !ums.includes(earth.picked)) ums.unshift(earth.picked);
  const gradeName = (g: SelectorSize) => t(lang, "gradeLetter").replace("{g}", g);
  const auto = (picked: unknown, value?: string | null) =>
    !picked && value ? `${t(lang, "auto")} · ${value}` : t(lang, "auto");

  useImperativeHandle(earthRef, () => () => {
    const target = rows.current?.querySelectorAll("input")[input.bilKv ? 1 : 0];
    if (!target) return;
    // Focus inside the click, so a phone can bring up its keyboard.
    target.focus({ preventScroll: true });
    const narrow = matchMedia("(max-width: 1023px)").matches;
    target.scrollIntoView({ block: narrow ? "start" : "center", inline: "nearest" });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.animate([{ backgroundColor: "color-mix(in srgb, var(--color-warn) 18%, var(--surface))" },
        { backgroundColor: "var(--surface)" }], 850);
    }
  }, [input.bilKv]);

  const boxes = (isEarth: boolean) => distances
    .filter(d => (d.id === "earth") === isEarth &&
      applicable(d.id, input.phases !== "I", input.regulation === "coarse_fine", octc))
    .map(d => (
      <Field key={d.id} as="div" className="row-pair" label={t(lang, d.label)}>
        {([d.li, d.pf] as const).map(key => {
          const test = t(lang, key === d.li ? "insulLi" : "insulAc");
          return <DecimalInput key={key} className={controlClass}
            label={`${t(lang, d.label)} ${test} kV`} placeholder={test}
            value={input[key] ?? 0} onValue={n => actions.patch(key, n > 0 ? n : undefined)} />;
        })}
        <span className="row-unit">kV</span>
      </Field>
    ));

  return (
    <section aria-label={t(lang, "cardInsulation")} className="sheet-section">
      <CardHead title={t(lang, "cardInsulation")} />
      <div ref={rows} className="rows">
        <Field label={t(lang, "switchUm")}>
          <FieldSelect className={controlClass} value={String(earth.picked ?? 0)}
            onChange={e => actions.setEarthUm(Number(e.target.value))}>
            <option value="0">{auto(earth.picked, model && `${formatUmKv(model.umKv)} kV`)}</option>
            {ums.map(u => {
              const e = earthInsulationFor(u, octc, mounting === "reactor" ? "hwdk" : undefined);
              return <option key={u} value={String(u)} disabled={!earth.holds(u)}>
                {pairLabel(`${formatUmKv(u)} kV`, e?.bil, e?.pf)}
              </option>;
            })}
          </FieldSelect>
        </Field>
        {boxes(true)}
        {/* Compound, off-circuit and external switches carry no grade. */}
        {grade ? (
          <Field label={t(lang, "selectorGradeShort")}>
            <FieldSelect className={controlClass} value={grade.picked ?? "auto"}
              onChange={e => actions.patch("selectorSize", e.target.value as SelectorSize | "auto")}>
              <option value="auto">
                {auto(grade.picked, model && (model.selectorSize ? gradeName(model.selectorSize) : insulationText(lang).inapplicable))}
              </option>
              {grade.sizes.map(g => {
                const e = internalInsulation(grade.series, g);
                // The field's own name says "grade"; the word pushed DE out of the field.
                return <option key={g} value={g} disabled={!grade.holds(g)}>
                  {pairLabel(lang === "zh" ? gradeName(g) : g, e.a_li, e.a_pf)}
                </option>;
              })}
            </FieldSelect>
          </Field>
        ) : null}
        {boxes(false)}
      </div>
    </section>
  );
}
