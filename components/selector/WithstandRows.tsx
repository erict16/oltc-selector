"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { flushSync } from "react-dom";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { applicable, distances } from "@/lib/insulationReview";
import { t, type Lang } from "@/lib/i18n";
import type { SelectorSize } from "@/lib/types";
import { DecimalInput, Field, FieldSelect, controlClass } from "./fields";
import type { FormActions } from "./useFormActions";

export const GRADES: SelectorSize[] = ["B", "C", "D", "DE"];

type Props = {
  lang: Lang;
  form: FormState;
  actions: FormActions;
  earthRef?: Ref<() => void>;
};

export function WithstandRows(props: Props) {
  return <>
    <Group {...props} earth />
    <Group lang={props.lang} form={props.form} actions={props.actions} earth={false} />
  </>;
}

function Group({ lang, form, actions, earth, earthRef }: Props & { earth: boolean }) {
  const { input } = form;
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const group = distances.filter(d => (d.id === "earth") === earth);
  const visible = group.filter(d => applicable(d.id, input.phases !== "I",
    input.regulation === "coarse_fine", formIsOctc(form)));
  const fill = open || visible.some(d => input[d.li] || input[d.pf]);

  useImperativeHandle(earthRef, () => () => {
    // Keep focus in the click gesture so a phone can bring up its keyboard.
    flushSync(() => setOpen(true));
    const target = panel.current?.querySelectorAll("input")[input.bilKv ? 1 : 0];
    if (!target) return;
    target.focus({ preventScroll: true });
    const narrow = matchMedia("(max-width: 1023px)").matches;
    target.scrollIntoView({ block: narrow ? "start" : "nearest", inline: "nearest" });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.animate([{ backgroundColor: "color-mix(in srgb, var(--color-warn) 18%, var(--surface))" },
        { backgroundColor: "var(--surface)" }], 850);
    }
  }, [input.bilKv]);

  return <>
    <Field label={t(lang, earth ? "earthInsul" : "windingInsul")}>
      <FieldSelect className={controlClass} value={fill ? "fill" : "auto"} onChange={e => {
        const next = e.target.value === "fill";
        setOpen(next);
        if (!next) for (const d of group) {
          actions.patch(d.li, undefined);
          actions.patch(d.pf, undefined);
        }
      }}>
        <option value="auto">{t(lang, "auto")}</option>
        <option value="fill">{t(lang, "gradeFill")}</option>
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
