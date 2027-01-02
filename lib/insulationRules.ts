import { coversAcrossTap, defaultSelectorSizeForUm, earthInsulationFor, minFamilyEarthUm,
  resolveSelectorSize, selectorSizesForUm, SIZE_ORDER, type InternalNeed } from "./catalog";
import { applicable, distances, missingEarth } from "./insulationReview";
import { isOctcSeries } from "./octcRules";
import type { PhaseCode, SelectInput, SelectorSize, SeriesDef } from "./types";

/** Same class floor for the form and the selection adapter. Reactor ratings are family-specific. */
export function earthRequirement(um?: number, li?: number, ac?: number, octc = false, reactor = false) {
  const minimum = !reactor && (li || ac) ? minFamilyEarthUm(li, ac, octc) : null;
  if (um && um > 0 && um >= (minimum ?? 0)) return { earthUmKv: um };
  if (!minimum) return {};
  return {
    earthUmKv: minimum,
    earthFromTests: missingEarth(li, ac) ? "partial" : "derived",
  } as const;
}

/** True when the user stated any internal withstand distance (a / b / c1 / c2). */
export function hasInternalStress(input: SelectInput, phases = input.phases): boolean {
  return distances.some(d => d.id !== "earth" && d.id !== "a1" &&
    applicable(d.id, phases !== "I", input.regulation === "coarse_fine", false) &&
    (!!input[d.li] || !!input[d.pf]));
}

/** Ums of `s` at or above `input.umKv` whose own brochure earth withstand covers bilKv/pfKv. */
export function familyEarthCoveringUms(s: SeriesDef, input: SelectInput): number[] {
  const needBil = input.bilKv ?? 0;
  const needPf = input.pfKv ?? 0;
  const octc = isOctcSeries(s);
  return [...s.umKv]
    .sort((a, b) => a - b)
    .filter((u) => {
      if (u < input.umKv) return false;
      if (needBil > 0 || needPf > 0) {
        const e = earthInsulationFor(u, octc, s.id);
        if (!e || e.bil < needBil || e.pf < needPf) return false;
      }
      return true;
    });
}

/** The stated across-tap (a) pair, as the grade functions take it. */
export type InsulationInput = Pick<
  SelectInput,
  | "acrossTapBilKv"
  | "acrossTapPfKv"
  | "insulBBilKv"
  | "insulBPfKv"
  | "insulC1BilKv"
  | "insulC1PfKv"
  | "insulC2BilKv"
  | "insulC2PfKv"
>;

/**
 * Stated b / c1 / c2 that exist on this unit. b and c2 are between phases
 * (II and III units; a single-phase unit has neither). c1 and c2 sit on the
 * coarse change-over selector (coarse / fine only, brochure Fig. 6 / 7).
 */
export function statedDistances(
  input: InsulationInput,
  phases: string | undefined,
  regulation: SelectInput["regulation"] | undefined,
): InternalNeed {
  const multiPhase = phases === "III" || phases === "II";
  const coarse = regulation === "coarse_fine";
  const need: InternalNeed = {};
  for (const d of distances) {
    if (d.id === "earth" || d.id === "a1" || d.id === "a") continue;
    if (!applicable(d.id, multiPhase, coarse, false)) continue;
    const li = input[d.li] ?? 0;
    const pf = input[d.pf] ?? 0;
    if (li > 0 || pf > 0) need[d.id] = { li, pf };
  }
  return need;
}

/** "b LI 350 / AC 82, c1 LI 520" for the reason line; "" when none. */
export function distancesText(need: InternalNeed, li: string, ac: string): string {
  return (["b", "c1", "c2"] as const)
    .filter((d) => need[d])
    .map((d) => {
      const v = need[d]!;
      const parts = [
        (v.li ?? 0) > 0 ? `${li} ${v.li}` : "",
        (v.pf ?? 0) > 0 ? `${ac} ${v.pf}` : "",
      ].filter(Boolean);
      return `${d} ${parts.join(" / ")}`;
    })
    .join(", ");
}

/** Grade limits and commercial defaults are evaluated for the actual candidate. */
export function candidateGrade(input: SelectInput, s: SeriesDef, att: { um: number; phases: PhaseCode }) {
  const octc = isOctcSeries(s);
  // 2026-11-04 r2 ORDERS-1: a 330 kV-class neutral at Um ≤ 126 takes one
  // grade above the Um default.
  const umDefault = defaultSelectorSizeForUm(att.um);
  const moreNeed = statedDistances(input, att.phases, input.regulation);
  const completeA = !!input.acrossTapBilKv && !!input.acrossTapPfKv;
  const classBump =
    !octc &&
    s.usesSelectorSize &&
    // An autotransformer passes tapWindingKv only for a neutral tap.
    (input.tapWindingKv ?? 0) >= 330 &&
    // 2026-12-21: 330–500 kV star neutrals at Um 170 step up too, as 126 does.
    att.um <= 170 + 0.1 &&
    // One stated value alone does not settle the grade (ENGINE-1).
    !completeA
      ? SIZE_ORDER[SIZE_ORDER.indexOf(umDefault) + 1]
      : undefined;
  // 2026-11-04 r3 ORDERS-11: Turkish practice is 72.5C on star neutrals of
  // 110 kV class and up. Practice, not a limit: the B string stays in the alternatives.
  const trBump =
    !octc &&
    !classBump &&
    s.usesSelectorSize &&
    (input.market ?? "").trim().toUpperCase() === "TR" &&
    input.connection === "Y" &&
    input.transformerKind !== "auto" &&
    (input.tapWindingKv ?? 0) >= 110 &&
    att.um <= 72.5 + 0.1 &&
    !completeA &&
    // 2026-11-04 final ENGINE-11: one stated value above what B withstands
    // (LI 350 > 265) sets C from the stress, not from practice: no
    // "B also fits" caution and no B copy.
    coversAcrossTap(umDefault, input.acrossTapBilKv ?? 0, input.acrossTapPfKv ?? 0, s.id, moreNeed)
      ? SIZE_ORDER[SIZE_ORDER.indexOf(umDefault) + 1]
      : undefined;
  // An autotransformer's switch stated at 72.5 on a 110 kV side is flagged, and
  // must not bring grade B with it: the impulse across that tap winding, 275 kV
  // in the selecting manual's second example, is over B's 265.
  const systemBump = !octc && s.usesSelectorSize && !completeA && input.transformerKind === "auto" && umDefault === "B" && (input.systemUmKv ?? 0) > 72.5 + 0.1
    ? "C" as const : undefined;
  const gradePick =
    !octc && s.usesSelectorSize
      ? resolveSelectorSize(
          att.um,
          input.selectorSize ?? "auto",
          input.acrossTapBilKv,
          input.acrossTapPfKv,
          s.id,
          // The stated a may lower the grade where no phase-to-phase gap
          // matters (2026-11-04 GRADE-2). Stated b / c1 / c2 only raise it.
          att.phases === "I" || (att.phases === "III" && input.connection === "Y"),
          classBump ?? trBump ?? systemBump,
          moreNeed,
        )
      : null;
  return { umDefault, moreNeed, classBump, trBump, gradePick };
}

export function gradeCautions(input: SelectInput, um: number,
  grade: ReturnType<typeof candidateGrade>, selectorSize: SelectorSize, series?: string) {
  const { gradePick, classBump, trBump, umDefault } = grade;
  const cautionsEn: string[] = [];
  const cautionsZh: string[] = [];
  // No withstand asked for more: this Um simply has no such size (363 kV is DE only).
  if (gradePick?.raisedFrom && !selectorSizesForUm(um, series).includes(gradePick.raisedFrom)) {
    cautionsEn.push(`Selector grade ${gradePick.raisedFrom} is not made at Um ${um} kV; grade ${selectorSize} selected.`);
    cautionsZh.push(`开关设备电压 ${um} kV 没有 ${gradePick.raisedFrom} 级选择器，已自动按 ${selectorSize} 级选。`);
  } else if (gradePick?.raisedFrom) {
    cautionsEn.push(
      `Selector grade automatically raised from ${gradePick.raisedFrom} to ${selectorSize} to meet the insulation requirements.`,
    );
    cautionsZh.push(
      `分接选择器等级已按绝缘要求自动由 ${gradePick.raisedFrom} 级升为 ${selectorSize} 级。`,
    );
  }
  // 2026-11-04 r3 ENGINE-10: the class caution only for the class step; a
  // grade above it comes from the stated stress (LI 500 gave DE, not D).
  const gradeAuto =
    !gradePick?.raisedFrom && (input.selectorSize ?? "auto") === "auto";
  if (gradeAuto && classBump && selectorSize === classBump) {
    cautionsEn.push(
      `Selector grade automatically raised to ${selectorSize} for a tapped winding of 330 kV class or above.`,
    );
    cautionsZh.push(`调压绕组为 330 kV 级及以上，分接选择器等级已自动上调为 ${selectorSize} 级。`);
  } else if (
    gradeAuto &&
    classBump &&
    ((input.acrossTapBilKv ?? 0) > 0 || (input.acrossTapPfKv ?? 0) > 0) &&
    SIZE_ORDER.indexOf(selectorSize) > SIZE_ORDER.indexOf(classBump)
  ) {
    // Without the class step the reason line already names the stress.
    const li = input.acrossTapBilKv ?? 0;
    const ac = input.acrossTapPfKv ?? 0;
    const en = [li > 0 ? `LI ${li}` : "", ac > 0 ? `AC ${ac}` : ""].filter(Boolean).join(" / ");
    cautionsEn.push(
      `Selector grade ${selectorSize} selected from the specified across-tap withstand (${en} kV; 330 kV class alone gives ${classBump}).`,
    );
    cautionsZh.push(`选择器按给定的调压绕组首末端耐压定为 ${selectorSize} 级，330 kV 级已上调为 ${classBump} 级。`);
  }
  const trRaise = gradeAuto && trBump != null && selectorSize === trBump;
  if (trRaise) {
    cautionsEn.push(
      `Selector grade automatically set to ${selectorSize} per Turkish 110 kV neutral practice (grade ${umDefault} also meets the duty).`,
    );
    cautionsZh.push(
      `按土耳其 110 kV 级惯例，分接选择器等级已自动取 ${selectorSize} 级（${umDefault} 级也满足）。`,
    );
  }
  // 2026-11-04 r2 ENGINE-1: a grade below the Um default rests on the stated values.
  if (gradePick?.loweredFrom) {
    cautionsEn.push(
      `Selector grade ${selectorSize} selected from the specified across-tap insulation, below the standard grade ${gradePick.loweredFrom} for Um ${um} kV.`,
    );
    cautionsZh.push(
      `选择器按调压绕组首末端绝缘取 ${selectorSize} 级，低于开关设备电压 ${um} kV 默认的 ${gradePick.loweredFrom} 级。`,
    );
  }
  // #109: a grade picked by hand below the Um default is kept, but said.
  // The screen shows only the type, so 252C read as the program's choice.
  const typedGrade = input.selectorSize && input.selectorSize !== "auto" ? input.selectorSize : null;
  if (
    gradePick &&
    typedGrade &&
    !gradePick?.raisedFrom &&
    SIZE_ORDER.indexOf(selectorSize) < SIZE_ORDER.indexOf(umDefault) &&
    !((input.acrossTapBilKv ?? 0) > 0 && (input.acrossTapPfKv ?? 0) > 0)
  ) {
    cautionsEn.push(
      `Manually selected selector grade ${selectorSize} is below the standard grade ${umDefault} for Um ${um} kV.`,
    );
    cautionsZh.push(
      `分接选择器等级 ${selectorSize} 级为手动指定，低于开关设备电压 ${um} kV 常规的 ${umDefault} 级。`,
    );
  }
  return { en: cautionsEn, zh: cautionsZh, trRaise, fromUm: !!gradePick && gradeAuto && selectorSize === umDefault };
}

/** Report only limits exceeded across the entire eligible family scope.
 * A missing rating or a combination of individually valid values is not proof of excess. */
export function earthExcess(families: SeriesDef[], input: SelectInput) {
  const ratings = families.flatMap(s => s.umKv.map(u => earthInsulationFor(u, isOctcSeries(s), s.id)));
  if (!ratings.length || ratings.some(r => !r)) return [];
  const maxLi = Math.max(...ratings.map(r => r!.bil));
  const maxAc = Math.max(...ratings.map(r => r!.pf));
  const errors = [];
  if (input.bilKv && input.bilKv > maxLi) errors.push({
    en: `Earth LI ${input.bilKv} kV exceeds the catalogue limit of ${maxLi} kV.`,
    zh: `对地雷电冲击要求 ${input.bilKv} kV，超过所选范围的样本上限 ${maxLi} kV。`,
  });
  if (input.pfKv && input.pfKv > maxAc) errors.push({
    en: `Earth AC ${input.pfKv} kV exceeds the catalogue limit of ${maxAc} kV.`,
    zh: `对地工频耐压要求 ${input.pfKv} kV，超过所选范围的样本上限 ${maxAc} kV。`,
  });
  return errors;
}
