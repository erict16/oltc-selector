"use client";

import { useState } from "react";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import type { SelectorSize } from "@/lib/types";
import { DecimalInput, Field, FieldSelect, controlClass } from "./fields";
import type { FormActions } from "./useFormActions";

/**
 * IEC 60214-1 / OS insulation withstand distances, from main insulation to
 * earth through internal winding distances (brochure Table 2 / 4-3).
 */
const DISTANCES = [
  { id: "earth", label: "insulEarth", li: "bilKv", pf: "pfKv" },
  { id: "a", label: "insulA", li: "acrossTapBilKv", pf: "acrossTapPfKv" },
  { id: "a1", label: "insulA1", li: "insulA1BilKv", pf: "insulA1PfKv" },
  { id: "b", label: "insulB", li: "insulBBilKv", pf: "insulBPfKv" },
  { id: "c1", label: "insulC1", li: "insulC1BilKv", pf: "insulC1PfKv" },
  { id: "c2", label: "insulC2", li: "insulC2BilKv", pf: "insulC2PfKv" },
] as const;

export const GRADES: SelectorSize[] = ["B", "C", "D", "DE"];

/**
 * 绕组绝缘水平 (#111): 自动 or the withstand an order spec states. It works
 * with 选择器等级 in the switch card, as the CLI's --grade with --across-li:
 * a picked letter is the floor, typed values raise it when they need more
 * (the card says so). Neither clears the other (2026-12-18).
 * a1 (between adjacent taps) is the same on every grade and may rule a family
 * out. c1 and c2 exist only on coarse / fine windings (brochure Fig. 6 / 7).
 */
export function WithstandRows({
  lang,
  form,
  actions,
}: {
  lang: Lang;
  form: FormState;
  actions: FormActions;
}) {
  const { input } = form;
  const { patch } = actions;
  const clearWithstand = () => DISTANCES.forEach((d) => (patch(d.li, undefined), patch(d.pf, undefined)));
  const isOctc = formIsOctc(form);
  const [open, setOpen] = useState(false);
  // b is between phases (multi-phase OLTC and OCTC); a1 is on-load only;
  // c1 and c2 sit on the coarse change-over selector.
  const multiPhase = input.phases === "III" || input.phases === "II";
  const coarse = !isOctc && input.regulation === "coarse_fine";
  const distances = DISTANCES.filter(
    (d) =>
      d.id === "earth" ||
      d.id === "a" ||
      (d.id === "a1" && !isOctc) ||
      (d.id === "b" && multiPhase) ||
      (d.id === "c1" && coarse) ||
      (d.id === "c2" && multiPhase && coarse),
  );
  const stated = distances.some((d) => (input[d.li] ?? 0) > 0 || (input[d.pf] ?? 0) > 0);
  const fill = open || stated;
  const typed = (k: (typeof DISTANCES)[number]["li" | "pf"], n: number) => {
    setOpen(true);
    patch(k, n > 0 ? n : undefined);
  };
  return (
    <>
      <Field label={t(lang, "insulLevel")}>
        <FieldSelect
          className={controlClass}
          value={fill ? "fill" : "auto"}
          onChange={(e) => {
            const v = e.target.value === "fill";
            setOpen(v);
            // 自动 drops the typed values and keeps a picked letter.
            if (!v) clearWithstand();
          }}
        >
          <option value="auto">{t(lang, "auto")}</option>
          <option value="fill">{t(lang, "gradeFill")}</option>
        </FieldSelect>
      </Field>
      {/* The rows slide open and shut instead of jumping in (2026-12-14
          Eric: "做个过渡动画，不要生硬的切"); shut, they are out of the tab
          order and hidden from screen readers. */}
      <div className={fill ? "row-reveal is-open" : "row-reveal"} inert={!fill}>
        <div>
          {distances.map((d) => (
            <Field key={d.id} as="div" className="row-pair" label={t(lang, d.label)}>
              <DecimalInput
                className={controlClass}
                label={`${d.id} ${t(lang, "insulLi")} kV`}
                placeholder={t(lang, "insulLi")}
                value={input[d.li] ?? 0}
                onValue={(n) => typed(d.li, n)}
              />
              <DecimalInput
                className={controlClass}
                label={`${d.id} ${t(lang, "insulAc")} kV`}
                placeholder={t(lang, "insulAc")}
                value={input[d.pf] ?? 0}
                onValue={(n) => typed(d.pf, n)}
              />
              <span className="row-unit">kV</span>
            </Field>
          ))}
        </div>
      </div>
    </>
  );
}
