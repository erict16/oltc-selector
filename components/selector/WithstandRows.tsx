"use client";

import { useState } from "react";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import { DecimalInput, Field, FieldSelect, controlClass } from "./fields";
import type { FormActions } from "./useFormActions";

/** The selector's inner distances (brochure Table 4-2), each with LI and AC. */
const DISTANCES = [
  { id: "a", label: "insulA", li: "acrossTapBilKv", pf: "acrossTapPfKv" },
  { id: "b", label: "insulB", li: "insulBBilKv", pf: "insulBPfKv" },
  { id: "c1", label: "insulC1", li: "insulC1BilKv", pf: "insulC1PfKv" },
  { id: "c2", label: "insulC2", li: "insulC2BilKv", pf: "insulC2PfKv" },
] as const;

/**
 * 绕组绝缘水平 (#111): the a / b / c1 / c2 withstand an order spec states.
 * It sat under 选择器绝缘等级 → 填耐压值 in the switch card, where users did
 * not find it. Typed values set the grade; a picked letter clears them.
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
  const { patch, pickSelectorGrade } = actions;
  const isOctc = formIsOctc(form);
  const [open, setOpen] = useState(false);
  // b is between phases (three-phase OLTC and OCTC); c1 and c2 sit on the OLTC change-over selector.
  const threePhase = input.phases === "III";
  const changeOver = !isOctc && input.regulation !== "linear";
  const distances = DISTANCES.filter(
    (d) =>
      d.id === "a" ||
      (d.id === "b" && threePhase) ||
      (d.id === "c1" && changeOver) ||
      (d.id === "c2" && threePhase && changeOver),
  );
  const stated = distances.some((d) => (input[d.li] ?? 0) > 0 || (input[d.pf] ?? 0) > 0);
  const fill = open || stated;
  return (
    <>
      <Field label={t(lang, "windingInsul")}>
        <FieldSelect
          className={controlClass}
          value={fill ? "fill" : "auto"}
          onChange={(e) => {
            const v = e.target.value === "fill";
            setOpen(v);
            // Auto drops the typed values; a letter in the switch card does too.
            if (!v || input.selectorSize !== "auto") pickSelectorGrade("auto");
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
                onValue={(n) => patch(d.li, n > 0 ? n : undefined)}
              />
              <DecimalInput
                className={controlClass}
                label={`${d.id} ${t(lang, "insulAc")} kV`}
                placeholder={t(lang, "insulAc")}
                value={input[d.pf] ?? 0}
                onValue={(n) => patch(d.pf, n > 0 ? n : undefined)}
              />
              <span className="row-unit">kV</span>
            </Field>
          ))}
        </div>
      </div>
    </>
  );
}
