"use client";

import { useId, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from "react";
import { earthInsulationFor, internalInsulation } from "@/lib/catalog";
import { formatUmKv } from "@/lib/deriveUm";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { earthPick, gradePick } from "@/lib/insulationPick";
import { applicable, distances, type InsulationRows } from "@/lib/insulationReview";
import { t, type Lang } from "@/lib/i18n";
import type { ModelResult, SelectInput } from "@/lib/types";
import { CardHead, DecimalInput } from "./fields";
import { DRAWN, InsulationDrawing, type DistanceId } from "./InsulationDrawing";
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

type Class = { id: string; name: string; spoken: string; off: boolean; pick: () => void };

/**
 * One class out of a short list, led by Auto. What the user holds is solid;
 * while that is Auto, the class it came to is ringed. Radios, so arrow keys work.
 */
function ClassScale({ label, auto, value, unit, note, used, pinned, classes, onAuto }: {
  label: string; auto: string;
  /** The class in use, in large figures. */
  value: string | null; unit?: string;
  /** Said beside the name when the switch has no such class. */
  note?: string;
  used: string | null; pinned: boolean; classes: Class[]; onAuto: () => void;
}) {
  const name = useId();
  const i = classes.findIndex((c) => c.id === used);
  return (
    <div className="scale" role="radiogroup" aria-label={label}>
      <div className="scale-head"><span>{label}</span>{note ? <span className="scale-note">{note}</span>
        : value ? <span className="scale-value" key={value}>{value}{unit ? <small>{unit}</small> : null}</span> : null}</div>
      <div className="scale-track">
        <label className="scale-item scale-auto" data-on={!pinned || undefined}>
          <input type="radio" name={name} checked={!pinned} onChange={onAuto}
            aria-label={!pinned && i >= 0 ? `${auto} · ${classes[i].spoken}` : auto} />
          <span aria-hidden>{auto}</span>
        </label>
        <div className="scale-classes" data-pinned={pinned || undefined}
          style={{ "--n": classes.length, "--i": Math.max(i, 0) } as CSSProperties}>
          <span className="scale-thumb" data-shown={i >= 0 || undefined} aria-hidden />
          {classes.map((c) => (
            <label key={c.id} className="scale-item" data-on={c.id === used || undefined} data-off={c.off || undefined}>
              <input type="radio" name={name} checked={pinned && c.id === used} disabled={c.off} aria-label={c.spoken} onChange={c.pick} />
              <span aria-hidden>{c.name}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

const between = (v: number | null | undefined, lo: number, hi: number) =>
  v ? Math.min(1, Math.max(0, (v - lo) / (hi - lo))) : 0;

/** Card 4: the switch's Um and selector grade, and the withstands they must hold, on a drawing of what each one spans. */
export function InsulationSection({ lang, form, actions, model, limits, earthRef }: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
  /** The type on the card: Auto says which class it stands for. */
  model: ModelResult | null;
  /** What the type on the card withstands. */
  limits: InsulationRows;
  earthRef: Ref<() => void>;
}) {
  const { input } = form;
  const octc = formIsOctc(form);
  const mounting = input.mounting ?? "in_tank";
  const panel = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState<DistanceId | null>(null);
  const [typing, setTyping] = useState<DistanceId | null>(null);
  const hot = over ?? typing;
  const earth = earthPick(form);
  const grade = gradePick(form, model);
  const ums: number[] = EARTH_UM_OPTIONS.filter((u) => umOffered(u, octc, mounting));
  const um = earth.picked ?? model?.umKv ?? null;
  if (um && !ums.includes(um)) ums.push(um);
  ums.sort((a, b) => a - b);

  const rows = DRAWN.flatMap((id) => distances.filter((d) => d.id === id &&
    applicable(id, input.phases !== "I", input.regulation === "coarse_fine", octc)));
  const limit = (id: DistanceId, test: "LI" | "AC") => limits.find((r) => r.id === id && r.test === test)?.limit ?? null;

  const focusRow = (id: DistanceId) => {
    const boxes = panel.current?.querySelectorAll<HTMLInputElement>(`[data-row="${id}"] input`);
    return boxes && ([...boxes].find((b) => !b.value) ?? boxes[0]);
  };
  useImperativeHandle(earthRef, () => () => {
    const target = focusRow("earth");
    if (!target) return;
    // Focus inside the click, so a phone can bring up its keyboard.
    target.focus({ preventScroll: true });
    const narrow = matchMedia("(max-width: 1023px)").matches;
    target.scrollIntoView({ block: narrow ? "start" : "center", inline: "nearest" });
  });

  return (
    <section aria-label={t(lang, "cardInsulation")} className="sheet-section insul">
      <CardHead title={t(lang, "cardInsulation")} />
      <ClassScale label={t(lang, "switchUm")} auto={t(lang, "auto")} value={um ? formatUmKv(um) : null} unit="kV"
        used={um ? String(um) : null} pinned={!!earth.picked}
        onAuto={() => actions.setEarthUm(0)}
        classes={ums.map((u) => {
          const e = earthInsulationFor(u, octc, mounting === "reactor" ? "hwdk" : undefined);
          return { id: String(u), name: formatUmKv(u), off: !earth.holds(u), pick: () => actions.setEarthUm(u),
            spoken: `${formatUmKv(u)} kV${e ? ` · ${e.bil} / ${e.pf}` : ""}` };
        })} />
      {/* Compound, off-circuit and external switches carry no grade. */}
      {grade ? (
        <ClassScale label={t(lang, "selectorGradeShort")} auto={t(lang, "auto")} value={grade.picked ?? model?.selectorSize ?? null}
          note={model && !model.selectorSize ? t(lang, "gradeNone") : undefined}
          used={grade.picked ?? model?.selectorSize ?? null} pinned={!!grade.picked}
          onAuto={() => actions.patch("selectorSize", "auto")}
          classes={grade.sizes.map((g) => {
            const e = internalInsulation(grade.series, g);
            return { id: g, name: g, off: !grade.holds(g), pick: () => actions.patch("selectorSize", g),
              spoken: `${t(lang, "gradeLetter").replace("{g}", g)} · ${e.a_li} / ${e.a_pf} kV` };
          })} />
      ) : null}
      <div ref={panel} className="insul-panel">
        <InsulationDrawing ids={rows.map((d) => d.id)} hot={hot} onHot={setOver} onPick={(id) => focusRow(id)?.focus()}
          apart={between(limit("b", "LI"), 100, 700)} />
        <div>
          <div className="insul-head" aria-hidden><span>{t(lang, "insulLi")} kV</span><span>{t(lang, "insulAc")} kV</span></div>
          {rows.map((d) => {
            const [, letter, name] = /^(a1|a|b|c1|c2)(?: ·)? (.*)$/.exec(t(lang, d.label)) ?? [null, null, t(lang, d.label)];
            return (
              <div key={d.id} className="insul-row" data-row={d.id} data-hot={hot === d.id || undefined}
                role="group" aria-label={t(lang, d.label)}
                onMouseEnter={() => setOver(d.id)} onMouseLeave={() => setOver(null)}
                onFocus={() => setTyping(d.id)} onBlur={() => setTyping(null)}>
                <span className="insul-name">{letter ? <b>{letter}</b> : null}<span>{name}</span></span>
                <span className="insul-pair">
                  {(["LI", "AC"] as const).map((test) => {
                    const key = test === "LI" ? d.li : d.pf;
                    const value = input[key] ?? 0;
                    const max = limit(d.id, test);
                    return (
                      <span key={test} className="insul-kv" style={{ "--share": value && max ? Math.min(1, value / max) : 0 } as CSSProperties}>
                        <DecimalInput className="insul-in" placeholder={max ? `≤ ${max}` : "–"} value={value}
                          label={`${t(lang, d.label)} ${t(lang, test === "LI" ? "insulLi" : "insulAc")} kV`}
                          onValue={(n) => actions.patch(key, n > 0 ? n : undefined)} />
                      </span>
                    );
                  })}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
