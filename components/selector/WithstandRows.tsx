"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { flushSync } from "react-dom";
import { earthInsulationFor, internalInsulation, selectorSizesForUm } from "@/lib/catalog";
import { formatUmKv } from "@/lib/deriveUm";
import { isOctc as formIsOctc, supportsSelectorGrade, type FormState } from "@/lib/formState";
import { applicable, distances } from "@/lib/insulationReview";
import { t, type Lang } from "@/lib/i18n";
import type { ModelResult, SelectInput, SelectorSize } from "@/lib/types";
import { DecimalInput, Field, FieldSelect, controlClass } from "./fields";
import { insulationText } from "./insulationText";
import type { FormActions } from "./useFormActions";

/** Catalogue Um classes offered for the switch itself. */
const EARTH_UM_OPTIONS = [12, 17.5, 40.5, 72.5, 126, 145, 170, 252, 300, 363] as const;

/** "126 kV · 550 / 230": lightning / power frequency, short enough for the closed field. */
const pairLabel = (name: string, li?: number, ac?: number) => (li && ac ? `${name} · ${li} / ${ac}` : name);

function umLabel(um: number, octc: boolean, mounting: SelectInput["mounting"]): string {
  const e = earthInsulationFor(um, octc, mounting === "reactor" ? "hwdk" : undefined);
  return pairLabel(`${formatUmKv(um)} kV`, e?.bil, e?.pf);
}

function umOffered(um: number, octc: boolean, mounting: SelectInput["mounting"]): boolean {
  if (mounting === "reactor") return um === 40.5 || um === 72.5;
  if (mounting === "dry_type") return um === 12 || um === 40.5 || um === 72.5;
  if (mounting === "on_tank") return um === 17.5 || um === 40.5 || um === 72.5;
  if (um === 12) return octc;
  return um !== 17.5;
}

type Props = {
  lang: Lang;
  form: FormState;
  actions: FormActions;
  /** The type on the card: Auto says which class it stands for. */
  model: ModelResult | null;
};

/**
 * 开关设备电压 and 选择器等级, each asked once (2026-12-29 Eric): Auto with the
 * value it picked, a catalogue class, or the withstand the customer gave. A
 * class and typed values replace each other, so the field never disagrees with
 * the type. Only a link or a plugin can carry both; the class is then a floor,
 * and the field says so.
 */
export function EarthRows({ lang, form, actions, model, jumpRef }: Props & { jumpRef?: Ref<() => void> }) {
  const { input, earthUm } = form;
  const octc = formIsOctc(form);
  const mounting = input.mounting ?? "in_tank";
  const offered: number[] = EARTH_UM_OPTIONS.filter((u) => umOffered(u, octc, mounting));
  if (earthUm > 0 && !offered.includes(earthUm)) offered.unshift(earthUm);
  return (
    <ClassOrValues
      lang={lang}
      form={form}
      actions={actions}
      label={t(lang, "switchUm")}
      ids={["earth"]}
      picked={earthUm > 0 ? String(earthUm) : null}
      floor={`${formatUmKv(earthUm)} kV`}
      autoValue={model ? `${formatUmKv(model.umKv)} kV` : null}
      options={offered.map((u) => ({ value: String(u), label: umLabel(u, octc, mounting) }))}
      onPick={(v) => actions.pickEarth(v === "auto" || v === "fill" ? v : Number(v))}
      jumpRef={jumpRef}
    />
  );
}

/** Compound, off-circuit and external switches carry no grade: the row then asks for the withstand only. */
export function WindingRows({ lang, form, actions, model }: Props) {
  const { input } = form;
  const graded = supportsSelectorGrade(form);
  const size = graded && input.selectorSize && input.selectorSize !== "auto" ? input.selectorSize : null;
  const sizes: SelectorSize[] = graded
    ? selectorSizesForUm(model?.umKv ?? form.earthUm)
    : [];
  if (size && !sizes.includes(size)) sizes.unshift(size);
  const series = model?.selectorSize ? model.seriesId : input.preferVacuum ? "cm2" : "cm";
  const grade = (g: SelectorSize) => t(lang, "gradeLetter").replace("{g}", g);
  return (
    <ClassOrValues
      lang={lang}
      form={form}
      actions={actions}
      label={t(lang, graded ? "selectorGradeShort" : "windingInsul")}
      ids={["a", "a1", "b", "c1", "c2"]}
      picked={size}
      floor={size ? grade(size) : ""}
      autoValue={graded && model ? (model.selectorSize ? grade(model.selectorSize) : insulationText(lang).inapplicable) : null}
      options={sizes.map((g) => {
        const e = internalInsulation(series, g);
        // The field's own name says "grade"; the word pushed DE out of the field.
        return { value: g, label: pairLabel(lang === "zh" ? grade(g) : g, e.a_li, e.a_pf) };
      })}
      onPick={(v) => actions.pickWithstandGrade(v as "auto" | "fill" | SelectorSize)}
    />
  );
}

function ClassOrValues({ lang, form, actions, label, ids, picked, floor, autoValue, options, onPick, jumpRef }: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
  label: string;
  ids: ReadonlyArray<(typeof distances)[number]["id"]>;
  picked: string | null;
  /** The class as text, for a link that carries it beside typed values. */
  floor: string;
  autoValue: string | null;
  options: Array<{ value: string; label: string }>;
  onPick: (value: string) => void;
  jumpRef?: Ref<() => void>;
}) {
  const { input } = form;
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const visible = distances.filter(d => ids.includes(d.id) && applicable(d.id, input.phases !== "I",
    input.regulation === "coarse_fine", formIsOctc(form)));
  const stated = visible.some(d => input[d.li] || input[d.pf]);
  const mode = stated ? "fill" : picked ?? (open ? "fill" : "auto");
  const fill = mode === "fill";

  useImperativeHandle(jumpRef, () => () => {
    // Keep focus in the click gesture so a phone can bring up its keyboard.
    flushSync(() => setOpen(true));
    const target = panel.current?.querySelectorAll("input")[input.bilKv ? 1 : 0];
    if (!target) return;
    target.focus({ preventScroll: true });
    const narrow = matchMedia("(max-width: 1023px)").matches;
    // The opening row has no height yet: aim at the field above it.
    const row = narrow ? target : panel.current?.previousElementSibling ?? target;
    row.scrollIntoView({ block: narrow ? "start" : "center", inline: "nearest" });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.animate([{ backgroundColor: "color-mix(in srgb, var(--color-warn) 18%, var(--surface))" },
        { backgroundColor: "var(--surface)" }], 850);
    }
  }, [input.bilKv]);

  return <>
    <Field label={label}>
      <FieldSelect className={controlClass} value={mode} onChange={e => {
        setOpen(e.target.value === "fill");
        onPick(e.target.value);
      }}>
        <option value="auto">
          {mode === "auto" && autoValue ? `${t(lang, "auto")} · ${autoValue}` : t(lang, "auto")}
        </option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        <option value="fill" data-custom>
          {stated && picked ? `≥ ${floor}` : t(lang, "gradeFill")}
        </option>
      </FieldSelect>
    </Field>
    <div ref={panel} className={fill ? "row-reveal is-open" : "row-reveal"} inert={!fill}>
      <div>
        {visible.map(d => (
          <Field key={d.id} as="div" className="row-pair" label={t(lang, d.label)}>
            {([d.li, d.pf] as const).map(key => {
              const test = t(lang, key === d.li ? "insulLi" : "insulAc");
              return <DecimalInput key={key} className={controlClass}
                label={`${t(lang, d.label)} ${test} kV`} placeholder={test}
                value={input[key] ?? 0} onValue={n => {
                  setOpen(true);
                  actions.patch(key, n > 0 ? n : undefined);
                }} />;
            })}
            <span className="row-unit">kV</span>
          </Field>
        ))}
      </div>
    </div>
  </>;
}
