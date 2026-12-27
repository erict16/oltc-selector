import { reviewDuty } from "./dutyReview";
import type { FormState } from "./formState";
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
  return checkInputSanity({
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
  });
}
