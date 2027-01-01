import { reviewDuty } from "./dutyReview";
import { formFaultAmps, formMinusSteps, formOverload, formPlusSteps, liveInput, type FormState } from "./formState";
import { withstandFields, type WithstandArgs } from "./insulationReview";
import { checkInputSanity } from "./inputSanity";
import type { DutyBasis } from "./transformer";
import type { Lang, SelectInput } from "./types";

/** Both the result card and panel readback must review the same sized duty. */
export function reviewFormModel(form: FormState, sized: SelectInput, duty: DutyBasis, model: string, lang: Lang) {
  return reviewDuty(sized, model, lang, duty.umAssumed, !!duty.common || !!duty.junctionMv, {
    systemFloorKv: duty.systemFloorKv,
    statedTapTable: form.osImaxA > 0 && form.osUstV > 0 && !formOverload(form),
    statedInput: form.input,
  });
}

export function checkFormSanity(form: FormState, duty: DutyBasis) {
  const tests: WithstandArgs = {};
  const live = liveInput(form);
  for (const { field, arg } of withstandFields) tests[arg] = live[field];
  return checkInputSanity({
    kind: form.kind,
    phases: form.input.phases,
    mva: form.currentMode === "capacity" ? form.transformerMva * (form.singleUnit ? 3 : 1) : undefined,
    hv: form.kind === "auto" ? form.hvKv : undefined,
    mv: form.kind === "auto" ? form.mvKv : undefined,
    kv: form.kind === "two_winding" ? form.windingRatedKv : undefined,
    iu: form.currentMode === "current" ? form.input.throughCurrentA : undefined,
    ...(form.osImaxA > 0 ? { [formOverload(form) ? "overload" : "osImax"]: form.osImaxA } : {}),
    furnaceAmps: !!live.furnace && form.currentMode === "current" && form.currentBasis !== "rated" && !formOverload(form),
    ust: form.osUstV > 0 ? form.osUstV : undefined,
    pm: form.input.plusMinusSteps,
    // The range in force: tapPlus / tapMinus keep the last typed one while a ±N is picked.
    plus: formPlusSteps(form),
    minus: formMinusSteps(form),
    stepPct: form.stepPercentPct > 0 ? form.stepPercentPct : undefined,
    earthUm: form.earthUm > 0 ? form.earthUm : undefined,
    ...tests,
    octc: form.input.dutyKind === "octc",
    calcRatedA: duty.ok && Number.isFinite(duty.ratedA) ? duty.ratedA : undefined,
    calcMaxA: duty.ok && Number.isFinite(duty.maxA) ? duty.maxA : formOverload(form) ? formFaultAmps(form, duty).lowest ?? undefined : undefined,
    calcStepV: duty.ok ? duty.stepV : undefined,
    scKa: live.shortKa,
    scPeak: live.shortPeakKa,
    fault: formFaultAmps(form, duty),
    zk: form.zkPct > 0 ? form.zkPct : undefined,
  });
}
