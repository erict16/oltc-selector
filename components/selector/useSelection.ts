"use client";

import { checkFormSanity, reviewFormModel } from "@/lib/formReview";
import { nearbyTypes, type Nearby } from "@/lib/nearby";
import { autoFilledNotes, dutyReminder, replacedNotes } from "./autoFilled";
import { earthPrompt, insulationText } from "./insulationText";
import { useMemo } from "react";
import { formatUmKv } from "@/lib/deriveUm";
import { displayModel, displayNote, type Naming } from "@/lib/domesticModel";
import type { Choice, LinkFault } from "@/lib/formUrl";
import { linkFaultNote } from "@/lib/linkFault";
import { shortUse } from "@/lib/shortCircuit";
import { useTypeNaming } from "@/lib/typeNaming";
import {
  insuranceModel,
  optionsWithInsurance,
  primaryIsInsurance,
  selectOltc,
} from "@/lib/engine";
import { applicationOf, formSelectInput, formSpec, isOctc, liveInput, noSteps, refusalKey, stepsLabel, supportsSelectorGrade, type FormState } from "@/lib/formState";
import { formatDataWarnings, IMPOSSIBLE } from "@/lib/inputSanity";
import { t, type Lang } from "@/lib/i18n";
import { localizeNote, notesFor } from "@/lib/noteI18n";
import { autoStepNote, deriveDuty, dutyCautions, type DutyBasis } from "@/lib/transformer";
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
  calcMaxA: NaN,
  maxRule: "full_range",
  currentBasis: "lowest_tap",
  safetyK: 1,
  sizedOn: { current: "lowest", withK: true },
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
  /** Types in the list near the limit of a load. */
  tight: ReadonlySet<string>;
  duty: DutyBasis;
  review: ReturnType<typeof reviewFormModel>;
  earthPrompt?: string;
  /** The badges: what is open, one thing each, a missing value by the name of its field. */
  checkPrompts: string[];
  /** Through-current the capacity gives; null in current entry. */
  derivedA: number | null;
  /** Step voltage the tap % and rated kV give; null when they cannot. */
  ustV: number | null;
  cautions: string[];
  /** Why there is no type: could not calculate, nothing fits, or the duty is incomplete. */
  emptyKey: "calcFailed" | "noMatch" | "needInput" | "checkData";
  emptyNotes: string[];
  /** The rows still empty while there is no type, by their names. */
  emptyRows: string[];
  /** What the link the form came from got wrong. */
  linkNote: string | null;
  /** Nothing of the form is somebody's own: no loads, no sketch. */
  bare: boolean;
  /** With no type: what one change of a switch choice gives. */
  nearby: Nearby[];
  /** What a screen reader hears once typing settles. */
  liveText: string;
}

/** The rows a type needs, with what is in them: null for the ones still to fill in. */
export function waitRows(lang: Lang, form: FormState): { label: string; value: string | null }[] {
  const kv = (n: number) => (n > 0 ? `${n} kV` : null);
  const voltage =
    form.kind === "auto"
      ? [
          { label: t(lang, "hvKv"), value: kv(form.hvKv) },
          { label: t(lang, "mvKv"), value: kv(form.mvKv) },
        ]
      : [{ label: t(lang, "umWinding"), value: kv(form.windingRatedKv) }];
  const duty =
    form.currentMode === "capacity"
      ? { label: t(lang, form.singleUnit ? "transformerMvaUnit" : form.input.phases === "I" ? "transformerMvaBank" : "transformerMva"), value: form.transformerMva > 0 ? `${form.transformerMva} MVA` : null }
      : {
          label: t(lang, form.currentBasis === "rated" ? "basisRated" : "basisLowest"),
          value: form.input.throughCurrentA > 0 ? `${form.input.throughCurrentA} A` : null,
        };
  return [...voltage, duty, ...(noSteps(form) ? [{ label: t(lang, stepsLabel(form)), value: null }] : [])];
}

/**
 * The engine is synchronous and cheap, so the answer follows the form on
 * every change. A Select button used to let the readouts and the type
 * disagree. A throw anywhere in the sizing becomes a visible state, not a
 * blank page.
 */
export function selectionFor(
  form: FormState,
  lang: Lang,
  /** A type picked from 其他可选 while `first` led. It lapses once the
      inputs give another first type, or when it is no longer offered. */
  chosen: Choice | null = null,
  /** Type names; the language's unless the page address says otherwise. */
  naming: Naming | string = lang,
  /** What the link the form came from got wrong. */
  fault: LinkFault | null = null,
): Selection {
  let calcFailed = false;
  let computedDuty: DutyBasis | undefined;
  let refusal: ReturnType<typeof refusalKey> | null = null;
  let sized: SelectInput | null = null;
  let result: SelectOutput;
  try {
    const r = formSelectInput(form);
    if (fault?.clash) {
      // None of the link was used: a type for the default form is not its answer.
      refusal = "checkData";
      result = { ok: false, results: [], errorsEn: [], errorsZh: [] };
    } else if (r.ok) {
      computedDuty = r.duty;
      sized = r.input;
      result = selectOltc(r.input, true);
    } else {
      refusal = refusalKey(form, r);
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
  const marginNeed = liveInput(form);
  const short = sized && (sized.shortKa || sized.shortPeakKa) ? sized : null;
  const shortShare = (r: ModelResult) => (short ? shortUse(r.seriesId, r.currentA, short) : 0);
  const hasMargin = (r: ModelResult) =>
    pickedDutyA != null &&
    (shortShare(r) ?? 0) < 0.95 &&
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
  const reviewModel = (r: ModelResult) => sized && reviewFormModel(form, sized, duty, r.model, lang);
  const review = primary && reviewModel(primary);
  const rows = review?.insulation ?? [];
  const { show, overload } = dutyReminder(lang, review, form, duty);
  const prompt = show ? earthPrompt(lang, form.input) : undefined;
  const tx = insulationText(lang);
  const unresolved = rows.filter(r => r.state === "unverified" || r.state === "fail");
  // Without a step voltage neither it nor the kVA is checked: no 裕度充足 (#172).
  const noStep = !!primary && !isOctc(form) && !(pickedStepV > 0);
  // A furnace or a rectifier without its overload is a first choice only, and never has ample margin (2026-12-31, 2027-01-01).
  const special = !!sized?.furnace || !!sized?.rectifier;
  const noOverload = !!primary && special && sized?.overload === "missing";
  const sanityWarnings = safe(() => checkFormSanity(form, duty), []);
  const dataNotes = (all: typeof sanityWarnings) => notesFor(lang, formatDataWarnings(all, "zh"), formatDataWarnings(all, "en"));
  // Figures that cannot be true: the type rests on them, so it is not shown as having margin.
  const impossible = sanityWarnings.filter((w) => IMPOSSIBLE.has(w.code));
  const linkNote = linkFaultNote(lang, fault, applicationOf(form.input) !== "power");
  // Stated, and not checked: a network level, or a current the brochure gives no figure for.
  const shortOpen = (r: ModelResult) => shortShare(r) === null || (!sized?.shortKa && sanityWarnings.some((w) => w.code === "short_network_level" || w.code === "impedance_unused"));
  // The badge of a furnace or a rectifier comes before these, so the card names them in the cautions instead.
  const open = unresolved.length || review?.ratingUnverified || review?.regulationUnverified || (primary && shortOpen(primary))
    ? [...new Set([...(review?.regulationUnverified ? [t(lang, "regulation")] : []), ...(review?.ratingUnverified ? [t(lang, "specPsin")] : []), ...(primary && shortOpen(primary) ? [t(lang, "kpiShort")] : []), ...unresolved.map(r => r.id)])].join("/") + " " + tx.unverified
    : undefined;
  // What is missing is named by its field, each on its own (2027-01-01 Eric), in the order of the form.
  const missing = [...(noOverload ? [t(lang, "needOverload")] : []), ...(noStep ? [t(lang, "needUst")] : [])];
  const checkPrompts = impossible.length || linkNote ? [t(lang, "checkData")]
    : review?.status === "outside" ? [tx.fail]
    : missing.length ? missing
    // The factory confirms every furnace, until its rules are settled, and every rectifier, for its waveform.
    : primary && special ? [t(lang, "factoryConfirm")] : open ? [open] : [];
  const ignored = [...new Set(rows.filter(r => r.state === "inapplicable").map(r => r.id))];
  const loose = !!primary && !checkPrompts.length && !prompt && hasMargin(primary);
  // An earth class still to confirm holds for every type alike and the card says so: the row keeps its margin.
  const roomy = new Set(alts.filter(r => {
    if (noStep || special || impossible.length || linkNote || !hasMargin(r) || shortOpen(r)) return false;
    const alt = reviewModel(r);
    return alt && alt.status !== "outside" && !alt.ratingUnverified && !alt.regulationUnverified && !alt.insulation.some(x => x.state === "unverified");
  }).map(r => r.model));
  const tight = new Set(special ? [] : alts.filter(r => !hasMargin(r)).map(r => r.model));
  const derivedA =
    form.currentMode === "capacity" && duty.ok && Number.isFinite(duty.dutyA) && duty.dutyA > 0
      ? duty.dutyA
      : null;
  const ustV = duty.ok && duty.stepV != null && duty.stepV > 0 ? duty.stepV : null;
  const ruleDuty = form.earthUm > 0 ? safe(() => deriveDuty({ ...formSpec(form), earthUmKv: undefined }), NO_DUTY) : duty;

  // Picking a grade drops the compound types: compare with the type Auto gives.
  const graded = supportsSelectorGrade(form) && (form.input.selectorSize ?? "auto") !== "auto" &&
    (form.input.preferStructure ?? "auto") === "auto";
  const ungraded = primary && sized && graded
    ? safe(() => selectOltc({ ...sized, selectorSize: "auto" }).results[0] ?? null, null)
    : null;

  // Notes belong to a type: with no type the card says only why there is none.
  const cautions = (
    primary
      ? [
          ...(linkNote ? [linkNote] : []),
          ...dataNotes(sanityWarnings),
          ...(special && open ? [open] : []),
          ...(ignored.length ? [ignored.join(" / ") + " · " + tx.excluded] : []),
          ...replacedNotes(lang, form, primary, ungraded),
          ...autoFilledNotes(lang, form, primary, rows, duty),
          ...(overload ? [overload] : []),
          // An autotransformer tap at the junction or in the MV line is checked
          // against the MV class in deriveDuty, which says so itself.
          ...(form.earthUm > 0 && ruleDuty.ok && form.earthUm < ruleDuty.umKv &&
          !(form.kind === "auto" && form.tapPoint !== "neutral") &&
          // Mid-winding sits below line potential: a lower class is normal.
          form.tapPoint !== "winding_mid" &&
          // deriveDuty says it itself where the switch sits on the line.
          !(duty.ok && duty.systemFloorKv && form.earthUm < duty.systemFloorKv)
            ? [
                t(lang, "earthBelowRule", {
                  um: formatUmKv(form.earthUm),
                  rule: formatUmKv(ruleDuty.umKv),
                }),
              ]
            : []),
          ...notesFor(lang, primary.cautionsZh, primary.cautionsEn),
          ...(duty.ok ? ((c) => notesFor(lang, c.zh, c.en))(dutyCautions(duty, primary.umKv)) : []),
          ...((n) => (n ? notesFor(lang, [n.zh], [n.en]) : []))(
            pickedDutyA != null ? safe(() => autoStepNote(duty, primary, pickedDutyA), null) : null,
          ),
        ]
      : []
  )
    .map((c) => displayNote(c, naming))
    .filter((c, i, all) => all.indexOf(c) === i);

  // Nothing fits figures that cannot be true: ask for those, not for another switch.
  const badData = !primary && !calcFailed && !refusal && impossible.length > 0;
  const emptyKey = calcFailed ? "calcFailed" : badData ? "checkData" : refusal ?? "noMatch";
  const emptyNotes = primary
    ? []
    : badData
    ? dataNotes(impossible)
    : [...(linkNote ? [linkNote] : []), ...(emptyKey === "noMatch" ? dataNotes(sanityWarnings) : []), ...notesFor(lang, result.errorsZh, result.errorsEn)]
        .filter(Boolean)
        .map((e) => displayNote(e, naming));
  const emptyRows = emptyKey === "needInput" ? waitRows(lang, form).filter((r) => r.value == null).map((r) => r.label) : [];
  const nearby = emptyKey === "noMatch" && !primary ? nearbyTypes(form, lang) : [];
  // With no type the reader hears why, never the type that was there before.
  const stop = lang === "zh" ? "。" : ". ";
  const liveText = primary
    ? [
        displayModel(primary.model, naming),
        ...(prompt ? [prompt] : []), ...checkPrompts,
        ...(cautions.length > 0 ? [t(lang, "cautionCount", { n: cautions.length })] : []),
      ].join(stop)
    : [t(lang, emptyKey), ...(emptyKey === "needInput" ? [...(linkNote ? [linkNote] : []), ...emptyRows] : emptyNotes)].map((s) => s.replace(/[。.]$/, "")).join(stop);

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
    tight,
    review,
    earthPrompt: prompt,
    checkPrompts,
    duty,
    derivedA,
    ustV,
    cautions,
    emptyKey,
    emptyNotes,
    emptyRows,
    linkNote,
    bare: !!fault?.clash,
    nearby,
    liveText,
  };
}

export function useSelection(
  form: FormState,
  lang: Lang,
  chosen: Choice | null = null,
  fault: LinkFault | null = null,
): Selection {
  const naming = useTypeNaming(lang);
  return useMemo(() => selectionFor(form, lang, chosen, naming, fault), [form, lang, chosen, naming, fault]);
}
