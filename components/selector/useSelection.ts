"use client";

import { reviewDuty } from "@/lib/dutyReview";
import { autoFilledNotes, dutyReminder } from "./autoFilled";
import { earthPrompt, insulationText } from "./insulationText";
import { useMemo } from "react";
import { formatUmKv } from "@/lib/deriveUm";
import { displayModel, displayNote, type Naming } from "@/lib/domesticModel";
import { useTypeNaming } from "@/lib/typeNaming";
import {
  insuranceModel,
  optionsWithInsurance,
  primaryIsInsurance,
  selectOltc,
} from "@/lib/engine";
import { formSelectInput, formSpec, type FormState } from "@/lib/formState";
import { checkInputSanity, formatDataWarnings } from "@/lib/inputSanity";
import { t, type Lang } from "@/lib/i18n";
import { localizeNote, notesFor } from "@/lib/noteI18n";
import { autoStepNote, deriveDuty, type DutyBasis } from "@/lib/transformer";
import type { ModelResult, SelectInput, SelectOutput } from "@/lib/types";

/** Stands in for the duty when the sizing itself threw. */
const NO_DUTY: DutyBasis = {
  ok: false,
  connection: "Y",
  umSystemKv: NaN,
  actualUmKv: NaN,
  umKv: NaN,
  umRule: "line",
  umAssumed: false,
  ratedA: NaN,
  maxA: NaN,
  maxRule: "full_range",
  currentBasis: "lowest_tap",
  safetyK: 1,
  dutyA: NaN,
  currentKv: NaN,
  currentDivisor: "sqrt3",
  stepV: null,
  combinedOnly: false,
  cautionsZh: [],
  cautionsEn: [],
};

const safe = <T,>(get: () => T, fallback: T): T => {
  try {
    return get();
  } catch {
    return fallback;
  }
};

/** A type picked from 其他可选, and the first type it was picked against. */
export interface Choice {
  first: string;
  model: string;
}

/** Everything the page shows that follows from the form. */
export interface Selection {
  /** What went to the engine; null when the duty is incomplete or the sizing threw. */
  sized: SelectInput | null;
  result: SelectOutput;
  /** The sizing threw: shown as "could not calculate". */
  calcFailed: boolean;
  pickedDutyA: number | null;
  pickedStepV: number;
  /** The type on the card: the engine's first, or the one picked from 其他可选. */
  primary: ModelResult | null;
  /** The engine's first type, whichever is on the card. */
  firstModel: string | null;
  /** The type on the card has margin on every load (安全选项). */
  loose: boolean;
  /** The other types offered; after a swap the engine's first is among them. */
  alts: ModelResult[];
  /** The alternative offered as the one with margin. */
  insuranceId: string | null;
  /** Types in the list that have margin on every load. */
  roomy: ReadonlySet<string>;
  duty: DutyBasis;
  review: ReturnType<typeof reviewDuty>;
  earthPrompt?: string;
  checkPrompt?: string;
  /** Through-current the capacity gives; null in current entry. */
  derivedA: number | null;
  /** Step voltage the tap % and rated kV give; null when they cannot. */
  ustV: number | null;
  cautions: string[];
  /** Why there is no type: could not calculate, nothing fits, or the duty is incomplete. */
  emptyKey: "calcFailed" | "noMatch" | "needInput" | "checkData" | "needMore";
  emptyNotes: string[];
  /** What a screen reader hears once typing settles. */
  liveText: string;
}

/**
 * The engine is synchronous and cheap, so the answer follows the form on
 * every change. A Select button used to let the readouts and the type
 * disagree. A throw anywhere in the sizing becomes a visible state, not a
 * blank page.
 */
function selectionFor(
  form: FormState,
  lang: Lang,
  /** A type picked from 其他可选 while `first` led. It lapses once the
      inputs give another first type, or when it is no longer offered. */
  chosen: Choice | null = null,
  /** Type names; the language's unless the page address says otherwise. */
  naming: Naming | string = lang,
): Selection {
  let calcFailed = false;
  let held = false;
  let computedDuty: DutyBasis | undefined;
  let need = false;
  let sized: SelectInput | null = null;
  let result: SelectOutput;
  try {
    const r = formSelectInput(form);
    if (r.ok) {
      computedDuty = r.duty;
      sized = r.input;
      result = selectOltc(r.input);
    } else {
      held = "held" in r && !!r.held;
      need = "need" in r && !!r.need;
      const msg =
        "msgKey" in r
          ? t(lang, r.msgKey)
          : (lang === "zh" ? r.duty.errorZh : localizeNote(r.duty.errorEn ?? "", lang)) ||
            t(lang, "needRated");
      result = { ok: false, results: [], errorsEn: [msg], errorsZh: [msg] };
    }
  } catch {
    calcFailed = true;
    sized = null;
    const msg = t(lang, "calcFailedHint");
    result = { ok: false, results: [], errorsEn: [msg], errorsZh: [msg] };
  }
  const pickedDutyA = sized ? sized.throughCurrentA : null;
  const pickedStepV = sized && sized.stepVoltageV > 0 ? sized.stepVoltageV : 0;
  const first = result.ok ? (result.results[0] ?? null) : null;

  // The stated insulation and the regulation it applies to (c1 / c2).
  const marginNeed = form.input;
  const hasMargin = (r: ModelResult) =>
    pickedDutyA != null &&
    safe(() => primaryIsInsurance(r, pickedDutyA, pickedStepV, marginNeed), false);
  const firstAlts =
    result.ok && pickedDutyA != null
      ? safe(() => optionsWithInsurance(result.results, pickedDutyA, pickedStepV, 3, marginNeed), [])
      : [];
  const insuranceId =
    first != null && !hasMargin(first) && result.ok && pickedDutyA != null
      ? safe(() => insuranceModel(result.results, pickedDutyA, pickedStepV, marginNeed), null)
      : null;
  // 其他可选 swaps with the card: the picked type goes up, the first comes
  // down into the list, so one click brings it back (2026-11-17 Eric).
  const options = first ? [first, ...firstAlts] : [];
  const primary =
    (chosen && first && chosen.first === first.model
      ? options.find((r) => r.model === chosen.model)
      : undefined) ?? first;
  const alts = options.filter((r) => r !== primary);


  const duty = computedDuty ?? safe(() => deriveDuty(formSpec(form)), NO_DUTY);
  const reviewModel = (r: ModelResult) => sized && reviewDuty(sized, r.model, lang,
    duty.umAssumed, !!duty.common || !!duty.junctionMv, {
      systemFloorKv: duty.systemFloorKv,
      statedTapTable: form.osImaxA > 0 && form.osUstV > 0,
    });
  const review = primary && reviewModel(primary);
  const rows = review?.insulation ?? [];
  const { show, overload } = dutyReminder(lang, review, form, duty);
  const prompt = show ? earthPrompt(lang, form.input) : undefined;
  const tx = insulationText(lang);
  const unresolved = rows.filter(r => r.state === "unverified" || r.state === "fail");
  const checkPrompt = review?.status === "outside" ? tx.fail
    : unresolved.length ? [...new Set(unresolved.map(r => r.id))].join("/") + " " + tx.unverified : undefined;
  const ignored = [...new Set(rows.filter(r => r.state === "inapplicable").map(r => r.id))];
  const loose = !!primary && !checkPrompt && !prompt && hasMargin(primary);
  const roomy = new Set(alts.filter(r => {
    if (prompt || !hasMargin(r)) return false;
    const alt = reviewModel(r);
    return alt && alt.status !== "outside" && !alt.insulation.some(x => x.state === "unverified");
  }).map(r => r.model));
  const derivedA =
    form.currentMode === "capacity" && duty.ok && Number.isFinite(duty.dutyA) && duty.dutyA > 0
      ? duty.dutyA
      : null;
  const ustV = duty.ok && duty.stepV != null && duty.stepV > 0 ? duty.stepV : null;
  const ruleDuty = form.earthUm > 0 ? safe(() => deriveDuty({ ...formSpec(form), earthUmKv: undefined }), NO_DUTY) : duty;
  const sanityWarnings = safe(
    () =>
      checkInputSanity({
        kind: form.kind,
        phases: form.input.phases,
        mva: form.currentMode === "capacity" ? form.transformerMva : undefined,
        hv: form.kind === "auto" ? form.hvKv : undefined,
        mv: form.kind === "auto" ? form.mvKv : undefined,
        kv: form.kind === "two_winding" ? form.windingRatedKv : undefined,
        iu: form.currentMode === "current" ? form.input.throughCurrentA : undefined,
        osImax: form.osImaxA > 0 ? form.osImaxA : undefined,
        ust: form.osUstV > 0 ? form.osUstV : undefined,
        pm: form.input.plusMinusSteps,
        plus: form.tapPlus,
        minus: form.tapMinus,
        stepPct: form.stepPercentPct > 0 ? form.stepPercentPct : undefined,
        earthUm: form.earthUm > 0 ? form.earthUm : undefined,
        earthLi: form.input.bilKv,
        earthAc: form.input.pfKv,
        acrossLi: form.input.acrossTapBilKv,
        acrossAc: form.input.acrossTapPfKv,
        a1Li: form.input.insulA1BilKv,
        a1Ac: form.input.insulA1PfKv,
        bLi: form.input.insulBBilKv,
        bAc: form.input.insulBPfKv,
        c1Li: form.input.insulC1BilKv,
        c1Ac: form.input.insulC1PfKv,
        c2Li: form.input.insulC2BilKv,
        c2Ac: form.input.insulC2PfKv,
        octc: form.input.dutyKind === "octc",
        calcRatedA: duty.ok && Number.isFinite(duty.ratedA) ? duty.ratedA : undefined,
        calcMaxA: duty.ok && Number.isFinite(duty.maxA) ? duty.maxA : undefined,
        calcStepV: duty.ok ? duty.stepV : undefined,
      }),
    [],
  );

  // Notes belong to a type: with no type the card says only why there is none.
  const cautions = (
    primary
      ? [
          ...formatDataWarnings(sanityWarnings, lang),
          ...(ignored.length ? [ignored.join(" / ") + " · " + tx.excluded] : []),
          ...autoFilledNotes(lang, form, primary, rows, duty),
          ...(overload ? [overload] : []),
          // An autotransformer tap at the junction or in the MV line is checked
          // against the MV class in deriveDuty, which says so itself.
          ...(form.earthUm > 0 && ruleDuty.ok && form.earthUm < ruleDuty.umKv &&
          !(form.kind === "auto" && form.tapPoint !== "neutral") &&
          // Mid-winding sits below line potential: a lower class is normal.
          form.tapPoint !== "winding_mid"
            ? [
                t(lang, "earthBelowRule", {
                  um: formatUmKv(form.earthUm),
                  rule: formatUmKv(ruleDuty.umKv),
                }),
              ]
            : []),
          ...notesFor(lang, primary.cautionsZh, primary.cautionsEn),
          ...(duty.ok ? notesFor(lang, duty.cautionsZh, duty.cautionsEn) : []),
          ...((n) => (n ? notesFor(lang, [n.zh], [n.en]) : []))(
            pickedDutyA != null ? safe(() => autoStepNote(duty, primary, pickedDutyA), null) : null,
          ),
        ]
      : []
  )
    .map((c) => displayNote(c, naming))
    .filter((c, i, all) => all.indexOf(c) === i);

  const emptyKey = calcFailed ? "calcFailed" : need ? "needMore" : held ? "checkData" : sized ? "noMatch" : "needInput";
  const emptyNotes = primary
    ? []
    : notesFor(lang, result.errorsZh, result.errorsEn)
        .filter(Boolean)
        .map((e) => displayNote(e, naming));
  // With no type the reader hears why, never the type that was there before.
  const stop = lang === "zh" ? "。" : ". ";
  const liveText = primary
    ? [
        displayModel(primary.model, naming),
        ...[prompt, checkPrompt].filter(Boolean),
        ...(cautions.length > 0 ? [t(lang, "cautionCount", { n: cautions.length })] : []),
      ].join(stop)
    : [t(lang, emptyKey), ...emptyNotes].join(stop);

  return {
    sized,
    result,
    calcFailed,
    pickedDutyA,
    pickedStepV,
    primary,
    firstModel: first?.model ?? null,
    loose,
    alts,
    insuranceId,
    roomy,
    review,
    earthPrompt: prompt,
    checkPrompt,
    duty,
    derivedA,
    ustV,
    cautions,
    emptyKey,
    emptyNotes,
    liveText,
  };
}

export function useSelection(
  form: FormState,
  lang: Lang,
  chosen: Choice | null = null,
): Selection {
  const naming = useTypeNaming(lang);
  return useMemo(() => selectionFor(form, lang, chosen, naming), [form, lang, chosen, naming]);
}
