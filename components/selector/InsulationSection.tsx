"use client";

import { useImperativeHandle, useRef, type Ref } from "react";
import { earthInsulationFor, internalInsulation } from "@/lib/catalog";
import { formatUmKv } from "@/lib/deriveUm";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { earthPick, gradePick } from "@/lib/insulationPick";
import { applicable, distances } from "@/lib/insulationReview";
import { t, type Lang } from "@/lib/i18n";
import type { ModelResult, SelectInput } from "@/lib/types";
import { CardHead, DecimalInput, Field, FieldSelect, controlClass } from "./fields";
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

type Class = { id: string; name: string; /** LI / AC it withstands, kV. */ kv?: string; off: boolean };

/**
 * One class out of a list, led by Auto, which also says the class it came to.
 * Classes that do not hold the typed withstands are greyed out.
 */
function ClassRow({ label, auto, came, picked, classes, onPick }: {
  label: string; auto: string;
  /** What Auto came to on the type shown. */
  came: string | null;
  picked: string | null; classes: Class[]; onPick: (id: string | null) => void;
}) {
  return (
    <Field label={label}>
      <FieldSelect className={controlClass} value={picked ?? "auto"}
        onChange={(e) => onPick(e.target.value === "auto" ? null : e.target.value)}>
        <option value="auto">{!picked && came ? `${auto} · ${came}` : auto}</option>
        {classes.map((c) => <option key={c.id} value={c.id} disabled={c.off} data-hint={c.kv}>{c.name}</option>)}
      </FieldSelect>
    </Field>
  );
}

/** Card 4: the switch's Um and selector grade, and the withstands they must hold. */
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
  const rowsRef = useRef<HTMLDivElement>(null);
  const earth = earthPick(form);
  const grade = gradePick(form, model);
  const ums: number[] = EARTH_UM_OPTIONS.filter((u) => umOffered(u, octc, mounting));
  const um = earth.picked ?? model?.umKv ?? null;
  if (um && !ums.includes(um)) ums.push(um);
  ums.sort((a, b) => a - b);

  const rows = distances.filter((d) =>
    applicable(d.id, input.phases !== "I", input.regulation === "coarse_fine", octc));

  useImperativeHandle(earthRef, () => () => {
    // 对地 leads the withstand rows: its first empty box, else its first.
    const boxes = [...(rowsRef.current?.querySelector(".row-pair")?.querySelectorAll("input") ?? [])];
    const target = boxes.find((b) => !b.value) ?? boxes[0];
    if (!target) return;
    // Focus inside the click, so a phone can bring up its keyboard.
    target.focus({ preventScroll: true });
    const narrow = matchMedia("(max-width: 1023px)").matches;
    target.scrollIntoView({ block: narrow ? "start" : "center", inline: "nearest" });
  });

  return (
    <section aria-label={t(lang, "cardInsulation")} className="sheet-section">
      <CardHead title={t(lang, "cardInsulation")} />
      <div ref={rowsRef} className="rows">
        <ClassRow label={t(lang, "switchUm")} auto={t(lang, "auto")} came={um ? `${formatUmKv(um)} kV` : null}
          picked={earth.picked ? String(earth.picked) : null}
          onPick={(id) => actions.setEarthUm(Number(id ?? 0))}
          classes={ums.map((u) => {
            const e = earthInsulationFor(u, octc, mounting === "reactor" ? "hwdk" : undefined);
            return { id: String(u), name: `${formatUmKv(u)} kV`, kv: e ? `${e.bil} / ${e.pf}` : undefined, off: !earth.holds(u) };
          })} />
        {/* Compound, off-circuit and external switches carry no grade. */}
        {grade ? (
          <ClassRow label={t(lang, "selectorGradeShort")} auto={t(lang, "auto")}
            came={model && !model.selectorSize ? t(lang, "gradeNone") : (model?.selectorSize ?? null)}
            picked={grade.picked ?? null}
            onPick={(id) => actions.patch("selectorSize", grade.sizes.find((g) => g === id) ?? "auto")}
            classes={grade.sizes.map((g) => {
              const e = internalInsulation(grade.series, g);
              return { id: g, name: g, kv: `${e.a_li} / ${e.a_pf}`, off: !grade.holds(g) };
            })} />
        ) : null}
        {rows.map((d) => (
          <Field key={d.id} as="div" className="row-pair" label={t(lang, d.label)}>
            {([[d.li, "insulLi"], [d.pf, "insulAc"]] as const).map(([key, test]) => (
              <DecimalInput key={key} className={controlClass} placeholder={t(lang, test)} value={input[key] ?? 0}
                label={`${t(lang, d.label)} ${t(lang, test)} kV`}
                onValue={(n) => actions.patch(key, n > 0 ? n : undefined)} />
            ))}
            <span className="row-unit">kV</span>
          </Field>
        ))}
      </div>
    </section>
  );
}
