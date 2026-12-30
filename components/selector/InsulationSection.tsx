"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { earthInsulationFor } from "@/lib/catalog";
import { formatUmKv } from "@/lib/deriveUm";
import { isOctc, type FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import { CAGE_MM, earthPick, gradePick } from "@/lib/insulationPick";
import { applicable, distances } from "@/lib/insulationReview";
import type { ModelResult, SelectInput, SelectorSize } from "@/lib/types";
import { CardHead, DecimalInput } from "./fields";
import { DRAWN, InsulationSketch, type DistanceId } from "./InsulationSketch";
import { ChoiceMenu, Row } from "./menus";
import type { FormActions } from "./useFormActions";

/** Catalogue Um classes offered for the switch itself. */
const UMS = [12, 17.5, 40.5, 72.5, 126, 145, 170, 252, 300, 363];

function offered(um: number, octc: boolean, mounting: SelectInput["mounting"]): boolean {
  if (mounting === "reactor") return um === 40.5 || um === 72.5;
  if (mounting === "dry_type") return um === 12 || um === 40.5 || um === 72.5;
  if (mounting === "on_tank") return um === 17.5 || um === 40.5 || um === 72.5;
  return um === 12 ? octc : um !== 17.5;
}

/** Um and grade as menus, then the withstands beside a sketch of the winding that shows what each one is measured between. */
export function InsulationSection({ lang, form, actions, model, earthRef }: {
  lang: Lang; form: FormState; actions: FormActions; model: ModelResult | null;
  earthRef: Ref<() => void>;
}) {
  const { input } = form;
  const octc = isOctc(form);
  const mounting = input.mounting ?? "in_tank";
  const panel = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState<DistanceId | null>(null);
  const [typing, setTyping] = useState<DistanceId | null>(null);
  const hot = over ?? typing;
  const [grouped, setGrouped] = useState(0);
  const earth = earthPick(form, model);
  const grade = gradePick(form, model);
  // The letter of an off-circuit cage is its outline size, as the brochure has it; on load it is an insulation grade.
  const gradeLabel = t(lang, octc ? "cageSize" : "selectorGradeShort");
  const letter = (g: SelectorSize) => (octc && lang === "zh" ? `${g} 型` : g);
  const cage = model?.seriesId === "wsl" || model?.seriesId === "wdl";
  const came = !model || (octc && !cage) ? null : model.selectorSize ? letter(model.selectorSize) : t(lang, "gradeNone");
  const um = earth.picked ?? model?.umKv ?? null;
  const ums = [...new Set([...UMS.filter((u) => offered(u, octc, mounting)), ...(um ? [um] : [])])].sort((a, b) => a - b);
  /** The full name of the distance in hand, without the letter its row and the sketch already show. */
  const named = hot ? t(lang, distances.find((d) => d.id === hot)!.label).replace(/^[abc][12]?[ ·]+/, "") : t(lang, "unit");
  const rows = DRAWN.flatMap((id) => distances.filter((d) => d.id === id &&
    applicable(id, input.phases !== "I", input.regulation === "coarse_fine", octc)));
  const auto = (came: string | null | undefined) => (came ? `${t(lang, "auto")} · ${came}` : t(lang, "auto"));

  const firstBox = (id: DistanceId) => {
    const boxes = [...(panel.current?.querySelectorAll<HTMLInputElement>(`[data-row="${id}"] input`) ?? [])];
    return boxes.find((b) => !b.value) ?? boxes[0];
  };
  useImperativeHandle(earthRef, () => () => {
    const target = firstBox("earth");
    if (!target) return;
    // Focus inside the click, so a phone can bring up its keyboard.
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: matchMedia("(max-width: 1023px)").matches ? "start" : "center", inline: "nearest" });
  });

  return (
    <section aria-label={t(lang, "cardInsulation")} className="sheet-section">
      <CardHead title={t(lang, "cardInsulation")} />
      <div className="form-rows">
        <Row label={t(lang, "switchUm")}>
          <ChoiceMenu label={t(lang, "switchUm")} value={earth.picked ? String(earth.picked) : "auto"} set={!!earth.picked}
            shown={earth.picked ? undefined : auto(um ? `${formatUmKv(um)} kV` : null)}
            options={[{ value: "auto", label: t(lang, "auto") }, ...ums.map((u) => {
              const e = earthInsulationFor(u, octc, mounting === "reactor" ? "hwdk" : undefined);
              return { value: String(u), label: `${formatUmKv(u)} kV`, shortcut: e ? `${e.bil} / ${e.pf}` : undefined, disabled: !earth.holds(u) };
            })]}
            onPick={(v) => actions.setEarthUm(v === "auto" ? 0 : Number(v))} />
        </Row>
        {/* Compound, drum and external switches carry no grade; an off-circuit cage has its size here. */}
        {grade ? (
          <Row label={gradeLabel}>
            <ChoiceMenu label={gradeLabel} value={grade.picked ?? "auto"} set={!!grade.picked}
              shown={grade.picked ? undefined : auto(came)}
              options={[{ value: "auto", label: t(lang, "auto") }, ...grade.sizes.map((g) => {
                const e = grade.stands(g);
                return { value: g as string, label: octc ? `${letter(g)} · Ø${CAGE_MM[g]}` : g, shortcut: e ? `${e.li} / ${e.ac}` : undefined, disabled: !grade.holds(g) };
              })]}
              onPick={(v) => actions.patch("selectorSize", grade.sizes.find((g) => g === v) ?? "auto")} />
          </Row>
        ) : null}
      </div>
      <div ref={panel} className="insul-set">
        <div className="insul-figure" style={{ gridRow: `1 / span ${rows.length}` }}>
          <InsulationSketch ids={rows.map((d) => d.id)} hot={hot} earth={t(lang, "earthLetter")} onHot={setOver} onPick={(id) => firstBox(id)?.focus()} />
          {/* The boxes carry both names already. */}
          <p className="insul-name" data-hot={!!hot || undefined} aria-hidden><span>{named}{"\u00a0"}<i>kV</i></span></p>
        </div>
        <div className="insul-list" onMouseLeave={() => setOver(null)}>
          {rows.map((d) => {
            const name = t(lang, d.label);
            return (
              <div key={d.id} className="insul-row" data-row={d.id} data-hot={hot === d.id || undefined} role="group" aria-label={name}
                onMouseEnter={() => setOver(d.id)} onFocus={() => setTyping(d.id)} onBlur={() => setTyping(null)}>
                {/* The letter it has on the sketch; its full name on hover and to a screen reader. */}
                <span className="insul-letter" title={`${name} (kV)`} aria-hidden>{d.id === "earth" ? t(lang, "earthLetter") : d.id}</span>
                <div className="form-value" data-pair>
                  {([[d.li, "insulLi"], [d.pf, "insulAc"]] as const).map(([key, word]) => (
                    <span key={key} className="form-kv">
                      <DecimalInput className="form-box" placeholder={t(lang, word)} unit="kV" value={input[key] ?? 0} groupedError={t(lang, "groupedNumber")} onGrouped={(on) => setGrouped((n) => n + (on ? 1 : -1))}
                        label={`${name} ${t(lang, word)} kV`} onValue={(n) => actions.patch(key, n > 0 ? n : undefined)} />
                      {input[key] ? <span className="form-unit" aria-hidden>{t(lang, word)}</span> : null}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {grouped ? <p className="insul-error" role="alert">{t(lang, "groupedNumber")}</p> : null}
      </div>
    </section>
  );
}
