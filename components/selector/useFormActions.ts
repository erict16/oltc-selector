"use client";

import type { CurrentBasis } from "@/lib/transformer";
import { useMemo, type Dispatch, type SetStateAction } from "react";
import {
  applyMid,
  commitSafetyK,
  setCurrentBasis,
  patchInput,
  pickTap,
  pickWinding,
  setArc,
  pickRatingEntry,
  type RatingEntry,
  setField,
  setImpedance,
  setMounting,
  setTapSide,
  setVoltageKv,
} from "@/lib/formEdits";
import {
  editStepPct,
  pickApplication,
  pickKind,
  pickPhases,
  pickSingleUnit,
  pickPm,
  pickRegulation,
  pickOctc,
  pickOctcSeries,
  setOverloadTimes,
  toOltc,
  type Application,
  type FormState,
} from "@/lib/formState";
import { settleOrder, type LinkFault } from "@/lib/formUrl";
import type { RegulatedSide, TapPoint, TransformerKind, WindingConnection } from "@/lib/transformer";
import type { SelectInput } from "@/lib/types";

/**
 * Every edit the form's controls make. Each one is a functional update with a
 * pure transition from lib/formState or lib/formEdits, so no handler reads a
 * value from an older render.
 */
export function useFormActions(setForm: Dispatch<SetStateAction<FormState>>, setFault: Dispatch<SetStateAction<LinkFault | null>>) {
  return useMemo(() => {
    const run = (step: (f: FormState) => FormState) => setForm(step);
    return {
      /** Put a whole form in force (a link was opened). */
      replace: (next: FormState) => setForm(next),
      pickKind: (k: TransformerKind) => run((f) => pickKind(f, k)),
      pickApplication: (to: Application) => run((f) => pickApplication(f, to)),
      setOverloadTimes: (n: number) => run((f) => setOverloadTimes(f, n)),
      pickTap: (p: TapPoint) => run((f) => pickTap(f, p)),
      pickWinding: (w: WindingConnection) => run((f) => pickWinding(f, w)),
      setHvKv: (kv: number) => run((f) => setField(f, "hvKv", kv)),
      setMvKv: (kv: number) => run((f) => setField(f, "mvKv", kv)),
      setAutoReg: (side: RegulatedSide) => run((f) => setField(f, "autoReg", side)),
      setAutoRegLine: (side: RegulatedSide) => run((f) => setField(f, "autoRegLine", side)),
      setVoltageKv: (kv: number) => run((f) => setVoltageKv(f, kv)),
      setEarthUm: (um: number) => run((f) => setField(f, "earthUm", um)),
      patch: <K extends keyof SelectInput>(k: K, v: SelectInput[K]) =>
        run((f) => patchInput(f, k, v)),
      /** The current, typed or picked by the user. */
      enterCurrent: (n: number) => {
        run((f) => patchInput(f, "throughCurrentA", n));
        setFault((fault) => settleOrder(fault, n));
      },
      setImpedance: (n: number) => run((f) => setImpedance(f, n)),
      setTransformerMva: (n: number) => run((f) => setField(f, "transformerMva", n)),
      setMvaCustom: (on: boolean) => run((f) => setField(f, "mvaCustom", on)),
      pickRatingEntry: (e: RatingEntry) => run((f) => pickRatingEntry(f, e)),
      // 2026-11-04 final UI-12: lib/formState pickRegulation, so the tests reach it.
      setRegulation: (reg: SelectInput["regulation"]) => run((f) => pickRegulation(f, reg)),
      // 2026-11-04 (r3 UI-6): lib/formState pickPm; 自定义 keeps the step %.
      applyPm: (raw: string) => run((f) => pickPm(f, raw)),
      // 2026-11-04: the untouched 无载 ±2 is a display; the duty keeps −8.
      setStepPct: (n: number, fromList: boolean) =>
        run((f) => (fromList ? editStepPct(f, n, false) : editStepPct(f, n))),
      setStepPctCustom: (on: boolean) => run((f) => setField(f, "stepPctCustom", on)),
      // 2026-11-04: a W/G custom +a/−b takes the Fig. 3-3 row
      // (+4/−12 → 10193W), not plus + minus + 1 positions on mid 1 (18171W).
      setTapSide: (side: "plus" | "minus", n: number) => run((f) => setTapSide(f, side, n)),
      applyMid: (raw: string) => run((f) => applyMid(f, raw)),
      pickSingleUnit: (on: boolean) => run((f) => pickSingleUnit(f, on)),
      pickPhases: (phases: SelectInput["phases"]) => run((f) => pickPhases(f, phases)),
      // 2026-11-04 (r2 UI-2…4): a switch re-maps the read line for the new
      // mode and leaves no ±2 or winding behind.
      setOctcSeries: (series: SelectInput["octcSeries"]) => run((f) => pickOctcSeries(f, series)),
      setOffCircuit: (octc: boolean) => run(octc ? pickOctc : toOltc),
      setArc: (vacuum: boolean) => run((f) => setArc(f, vacuum)),
      setMounting: (m: SelectInput["mounting"]) => run((f) => setMounting(f, m)),
      commitSafetyK: (n: number) => run((f) => commitSafetyK(f, n)),
      setCurrentBasis: (b: CurrentBasis) => run((f) => setCurrentBasis(f, b)),
    };
  }, [setForm, setFault]);
}

export type FormActions = ReturnType<typeof useFormActions>;
