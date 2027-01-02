import { reviewDuty } from "./dutyReview";
import { formFaultAmps, formMinusSteps, formPlusSteps, liveInput, liveK, statedZk, transformerRows, type FormState } from "./formState";
import { withstandFields, type WithstandArgs } from "./insulationReview";
import { checkInputSanity } from "./inputSanity";
import type { DutyBasis } from "./transformer";
import type { Lang, SelectInput } from "./types";

/** Both the result card and panel readback must review the same sized duty. */
export function reviewFormModel(form: FormState, sized: SelectInput, duty: DutyBasis, model: string, lang: Lang) {
  return reviewDuty(sized, model, lang, duty.umAssumed, !!duty.common || !!duty.junctionMv, {
    systemFloorKv: duty.systemFloorKv,
    statedTapTable: form.osImaxA > 0 && form.osUstV > 0,
    statedInput: form.input,
  });
}

export function checkFormSanity(form: FormState, duty: DutyBasis) {
  const tests: WithstandArgs = {};
  const live = liveInput(form);
  const overload = Math.round(transformerRows(form).overload.value * 10) / 10;
  for (const { field, arg } of withstandFields) tests[arg] = live[field];
  return checkInputSanity({
    kind: form.kind,
    phases: form.input.phases,
    mva: form.currentMode === "capacity" ? form.transformerMva * (form.singleUnit ? 3 : 1) : undefined,
    hv: form.kind === "auto" ? form.hvKv : undefined,
    mv: form.kind === "auto" ? form.mvKv : undefined,
    kv: form.kind === "two_winding" ? form.windingRatedKv : undefined,
    iu: form.currentMode === "current" ? form.input.throughCurrentA : undefined,
    osImax: form.osImaxA > 0 ? form.osImaxA : undefined,
    overload: overload > 0 ? overload : undefined,
    furnace: live.furnace,
    furnaceAmps: !!live.furnace && form.currentMode === "current" && form.currentBasis !== "rated" && !overload,
    rectifier: live.rectifier,
    rectifierAmps: !!live.rectifier && form.currentMode === "current" && form.currentBasis !== "rated" && !overload,
    ust: form.osUstV > 0 ? form.osUstV : undefined,
    pm: form.input.plusMinusSteps,
    // The range in force: tapPlus / tapMinus keep the last typed one while a ±N is picked.
    plus: formPlusSteps(form),
    minus: formMinusSteps(form),
    stepPct: form.stepPercentPct > 0 ? form.stepPercentPct : undefined,
    k: liveK(form),
    earthUm: form.earthUm > 0 ? form.earthUm : undefined,
    ...tests,
    octc: form.input.dutyKind === "octc",
    calcRatedA: duty.ok && Number.isFinite(duty.ratedA) ? duty.ratedA : undefined,
    calcMaxA: duty.ok && Number.isFinite(duty.maxA) ? (duty.furnace || overload ? duty.calcMaxA : duty.maxA) : overload ? formFaultAmps(form, duty).lowest ?? undefined : undefined,
    calcStepV: duty.ok ? duty.stepV : undefined,
    scKa: live.shortKa,
    scPeak: live.shortPeakKa,
    fault: formFaultAmps(form, duty),
    // Also where its row does not apply: a value that was given and did not count is named.
    zk: statedZk(form) || undefined,
  });
}
