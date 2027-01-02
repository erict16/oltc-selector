"use client";

import { useEffect, useState, type ReactNode, type Ref } from "react";
import { STEP_VOLTAGE_MENU } from "@/lib/catalog";
import { WINDING_RATED_KV } from "@/lib/deriveUm";
import { applicationOf, INITIAL_FORM, OCTC_PRESET, isOctc as formIsOctc, stepFromVolts, stepsLabel, overloadBaseA, transformerRows, type Application, type FormState } from "@/lib/formState";
import type { LinkFault } from "@/lib/formUrl";
import { currentLabel, octcWiring, t, type Lang } from "@/lib/i18n";
import { parseTypeString } from "@/lib/parseType";
import { BASIS_DEFAULT_K } from "@/lib/safetyK";
import { midControl, pmStepOptionsFor } from "@/lib/tapCode";
import { TAP_POINTS_FOR, type CurrentBasis, type RegulatedSide, type TapPoint, type TransformerKind, type WindingConnection } from "@/lib/transformer";
import { OCTC_SERIES_ROMANS, type SelectInput } from "@/lib/types";
import { CardHead } from "./fields";
import { InsulationSection } from "./InsulationSection";
import { ChoiceMenu, NumberMenu, Row } from "./menus";
import type { FormActions } from "./useFormActions";
import type { Selection } from "./useSelection";

const MVA = [10, 16, 20, 25, 31.5, 40, 50, 63, 80, 100, 120, 150, 180, 200, 240, 250, 360, 500, 750];
const AMPS = [100, 200, 300, 350, 400, 500, 600, 800, 1000, 1200, 1500, 1600, 2000, 2400, 3000];
const SAFETY = [1, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.5, 1.6, 1.7, 1.8];
/** 2.5 is the most the selecting manual names for a furnace. */
const OVERLOADS = [1.2, 1.5, 2, 2.5];
const STEPS = [0.625, 1, 1.25, 1.5, 1.78, 2, 2.5, 5];
const SHORT_KEYS = ["zk", "ska", "sks", "skp"];
const IMPEDANCE = [6.5, 7.5, 8, 9.5, 10.5, 12, 12.5, 14, 16, 18];
const reveal = (open: boolean, row: ReactNode) => <div className={`row-reveal steps-reveal${open ? " is-open" : ""}`}><div>{row}</div></div>;
const SIDES = Array.from({ length: 18 }, (_, n) => n);

/** The form: what a nameplate gives on top, the insulation with its sketch, then the rest of the duty. */
export function FormPanel({ lang, form, actions, sel, earthRef, fault }: {
  lang: Lang; form: FormState; actions: FormActions; sel: Selection; earthRef: Ref<() => void>; fault: LinkFault | null;
}) {
  const { input, pm, kind, tapPoint, winding } = form;
  const init = INITIAL_FORM;
  const octc = formIsOctc(form);
  const linear = octc || input.regulation === "linear";

  // Picked by the user, even at the program's own value; a reset starts over.
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => { if (form === INITIAL_FORM) setTouched((s) => (s.size ? new Set() : s)); }, [form]);
  const set = (key: string, changed: boolean) => changed || touched.has(key);
  // Off circuit the defaults are the preset's.
  const stepsSet = set("pm", octc ? form.tapPlus !== OCTC_PRESET.steps || form.tapMinus !== OCTC_PRESET.steps : form.pm !== init.pm);
  const did = (key: string, act: () => void) => { setTouched((s) => new Set(s).add(key)); act(); };

  // Emptied to type another, the row stays until its box closes.
  const [zkOpen, setZkOpen] = useState(false);
  const rows = transformerRows(form, zkOpen || !!fault?.keys.some((k) => SHORT_KEYS.includes(k)));
  const overloadOn = rows.overload.shown ? overloadBaseA(form) : null;
  const byCapacity = form.currentMode === "capacity";
  const kv = (key: "hvKv" | "mvKv" | "windingRatedKv", label: string, onKv: (n: number) => void) => (
    <Row label={label}>
      <NumberMenu label={label} value={form[key]} options={WINDING_RATED_KV} unit="kV" set={set(key, form[key] !== init[key])}
        onValue={(n) => did(key, () => onKv(n))} />
    </Row>
  );
  const pick = <T extends string>(key: string, label: string, value: T, first: T,
    options: Parameters<typeof ChoiceMenu<T>>[0]["options"], onPick: (v: T) => void, shown?: string) => (
    <ChoiceMenu label={label} value={value} options={options} shown={shown} set={set(key, value !== first)} onPick={(v) => did(key, () => onPick(v))} />
  );
  const choice = <T extends string>(key: string, label: string, ...rest: Parameters<typeof pick<T>> extends [string, string, ...infer R] ? R : never) => (
    <Row label={label}>{pick(key, label, ...rest)}</Row>
  );

  const stepLabel = t(lang, "stepPercent");
  const stepMenu = (
    <NumberMenu label={stepLabel} value={form.stepPercentPct} options={STEPS} unit="%" set={set("step", form.stepPercentPct !== (octc ? OCTC_PRESET.pct : init.stepPercentPct))}
      onValue={(n, fromList) => did("step", () => actions.setStepPct(n, fromList))} />
  );
  const side = (sign: "+" | "−", which: "plus" | "minus", n: number) => {
    const all = SIDES.includes(n) ? SIDES : [...SIDES, n];
    return <ChoiceMenu columns={4} label={`${t(lang, stepsLabel(form))} ${sign}`} value={String(n)} set={stepsSet}
      options={all.map((v) => ({ value: String(v), label: `${sign}${v}` }))} onPick={(v) => did("pm", () => actions.setTapSide(which, Number(v)))} />;
  };
  const pmList = pmStepOptionsFor(input.regulation);
  const pmAll = pm && !pmList.includes(Number(pm)) ? [Number(pm), ...pmList] : pmList;

  const mids = pm ? midControl(Number(pm) > 0 ? Number(pm) : (input.plusMinusSteps ?? null), input.regulation, input.positions) : { show: false, options: [] };
  const midNow = mids.options.includes(input.midPositions as 1 | 3) ? input.midPositions! : (mids.options[0] ?? 3);
  const structures: ReadonlyArray<[NonNullable<SelectInput["preferStructure"]>, string]> = octc
    ? [["auto", t(lang, "auto")], ["cage", t(lang, "specCage")], ["drum", t(lang, "specDrum")]]
    : [["auto", t(lang, "auto")], ["compound", t(lang, "specCompound")], ["combined", t(lang, "specCombined")]];
  const structure = structures.some(([v]) => v === input.preferStructure) ? input.preferStructure! : "auto";
  const roman = sel.primary ? parseTypeString(sel.primary.model)?.phases : undefined;

  const more: Array<{ key: string; label: string; control: ReactNode }> = [];
  const add = <T extends string>(key: string, label: string, value: T, first: T, options: ReadonlyArray<[T, string]>, onPick: (v: T) => void, shown?: string) => {
    more.push({ key, label, control: pick(key, label, value, first, options.map(([v, l]) => ({ value: v, label: l })), onPick, shown) });
  };
  // Taken from the capacity, or the one typed: either way this says which current it is.
  add<CurrentBasis>("basis", t(lang, "currentBasis"), form.currentBasis, init.currentBasis,
    [["lowest_tap", t(lang, "basisLowestMenu")], ["rated", t(lang, "basisRated")]],
    byCapacity ? actions.setCurrentBasis : actions.pickRatingEntry);
  // 过载倍数 is this factor on a furnace or a rectifier, and has its row under the capacity.
  if (!rows.overload.shown) more.push({
    key: "k", label: t(lang, "safetyK"),
    control: <NumberMenu label={t(lang, "safetyK")} value={form.safetyK} options={SAFETY} unit="" prefix="×" set={set("k", form.safetyK !== BASIS_DEFAULT_K[form.currentBasis])}
      onValue={(n) => did("k", () => actions.commitSafetyK(n))} />,
  });
  if (!form.singleUnit) add("phases", t(lang, "phases"), input.phases, init.input.phases,
    [["III", "III"], ["II", t(lang, "phaseII")], ["I", "I"]], (v) => actions.pickPhases(v as SelectInput["phases"]));
  if (!octc && input.mounting !== "dry_type" && input.mounting !== "reactor") add("arc", t(lang, "arcMode"), input.preferVacuum ? "vac" : "oil", "vac",
    [["vac", t(lang, "arcVac")], ["oil", t(lang, "arcOil")]], (v) => actions.setArc(v === "vac"));
  add("structure", t(lang, "specStructure"), structure, "auto", structures, (v) => actions.patch("preferStructure", v));
  add("mounting", t(lang, "mounting"), input.mounting ?? "in_tank", "in_tank",
    [["in_tank", t(lang, "mountIn")], ["on_tank", t(lang, "mountOn")], ["external_compartment", t(lang, "mountExt")], ["dry_type", t(lang, "mountDry")], ["reactor", t(lang, "mountReactor")]],
    (v) => actions.setMounting(v as SelectInput["mounting"]));

  const onLine = tapPoint === "auto_mv_line";
  const ratingLabel = t(lang, !byCapacity ? (form.currentBasis === "rated" ? "basisRated" : "basisLowest")
    : form.singleUnit ? "transformerMvaUnit" : input.phases === "I" ? "transformerMvaBank" : "transformerMva");

  return (
    <div className="form-panel">
      <section aria-label={t(lang, "cardPlate")} className="sheet-section">
        <CardHead title={t(lang, "cardPlate")} />
        <div className="form-rows">
          {choice("duty", t(lang, "dutyKind"), octc ? "octc" : "oltc", "oltc",
            [{ value: "oltc", label: t(lang, "dutyOltc") }, { value: "octc", label: t(lang, "dutyOctc") }], (v) => {
              actions.setOffCircuit(v === "octc");
              // Each side has its own steps: the other's are not the user's here.
              setTouched((s) => new Set([...s].filter((k) => k !== "pm" && k !== "step")));
            })}
          {choice<TransformerKind>("kind", t(lang, "kindLabel"), kind, init.kind,
            [{ value: "two_winding", label: t(lang, "kindTwo") }, { value: "auto", label: t(lang, "kindAuto") }], actions.pickKind)}
          {choice<Application>("application", t(lang, "application"), applicationOf(input), "power",
            [{ value: "power", label: t(lang, "appPower") }, { value: "furnace", label: t(lang, "appFurnace") }, { value: "rectifier", label: t(lang, "appRectifier") }], actions.pickApplication)}
          {/* Of the transformer, not the switch: single-phase means one unit's MVA. */}
          {choice("unit", t(lang, "transformerPhases"), form.singleUnit ? "1" : "3", "3",
            [{ value: "3", label: t(lang, "unitThree") }, { value: "1", label: t(lang, "unitSingle") }], (v) => actions.pickSingleUnit(v === "1"))}
          {/* One line for the rating: an order specification or an old nameplate may give only the current. */}
          <Row label={ratingLabel}>
            <NumberMenu label={ratingLabel} unit={byCapacity ? "MVA" : "A"} units={["MVA", "A"]}
              onUnit={(u) => did("mva", () => actions.pickRatingEntry(u === "MVA" ? "capacity" : form.currentBasis))}
              value={byCapacity ? form.transformerMva : input.throughCurrentA} options={byCapacity ? MVA : AMPS}
              set={!byCapacity || set("mva", form.transformerMva !== init.transformerMva)}
              groupedError={byCapacity ? undefined : t(lang, "groupedNumber")}
              onValue={(n) => (byCapacity ? did("mva", () => actions.setTransformerMva(n)) : actions.enterCurrent(n))} />
          </Row>
          {/* Never filled in by the program. Both rows open below the control in hand, so it does not move. */}
          {reveal(rows.overload.shown, (
            <Row label={t(lang, "overloadTimes")}>
              <NumberMenu label={t(lang, "overloadTimes")} value={form.overloadTimes} options={OVERLOADS} unit="" prefix="×" set={form.overloadTimes > 0}
                aside={overloadOn ? (n) => `${+(n * overloadOn).toFixed(1)} A` : undefined} onValue={(n) => actions.setOverloadTimes(n)} />
            </Row>
          ))}
          {kind === "auto" ? <>{kv("hvKv", t(lang, "hvKv"), actions.setHvKv)}{kv("mvKv", t(lang, "mvKv"), actions.setMvKv)}</>
            : kv("windingRatedKv", t(lang, "umWinding"), actions.setVoltageKv)}
          {/* Above the steps it decides: picked further down, it changed them out of sight (2027-01-01). */}
          {octc
            ? choice<NonNullable<SelectInput["octcSeries"]>>("series", t(lang, "octcSeries"), input.octcSeries ?? "auto", "auto",
              [{ value: "auto", label: t(lang, "auto") }, ...OCTC_SERIES_ROMANS.map((r) => ({ value: r, label: t(lang, `octc${r}`) }))], actions.setOctcSeries,
              (input.octcSeries ?? "auto") === "auto" && roman ? `${t(lang, "auto")} · ${roman} ${octcWiring(lang, roman)}` : undefined)
            : choice<SelectInput["regulation"]>("regulation", t(lang, "regulation"), input.regulation, init.input.regulation,
              [{ value: "reversing", label: t(lang, "regW") }, { value: "coarse_fine", label: t(lang, "regG") }, { value: "linear", label: t(lang, "regLinear") }], actions.setRegulation)}
          {linear ? null : (
            <Row label={t(lang, "stepsBySize")} pair>
              <ChoiceMenu columns={4} label={t(lang, "pmSteps")} value={pm} set={set("pm", pm !== init.pm)}
                shown={pm ? `±${pm}` : `+${form.tapPlus}/−${form.tapMinus}`}
                options={[...pmAll.map((n) => ({ value: String(n), label: `±${n}` })), { value: "", label: t(lang, "customPos"), divider: true }]}
                onPick={(v) => did("pm", () => actions.applyPm(v))} />
              {stepMenu}
            </Row>
          )}
          {/* Slides open under 自定义级数. Where it takes the other row's place (linear) it stands there at once: the key. */}
          <div key={linear ? "linear" : "steps"} className={`row-reveal steps-reveal${linear || !pm ? " is-open" : ""}`}>
            <div>
              <Row label={t(lang, stepsLabel(form))} pair>
                {side("+", "plus", Math.max(0, form.tapPlus))}{side("−", "minus", Math.max(0, form.tapMinus))}
              </Row>
            </div>
          </div>
          {linear ? <Row label={stepLabel}>{stepMenu}</Row> : null}
          {mids.show ? choice("mid", t(lang, "mid"), String(midNow), "3", mids.options.map((m) => ({ value: String(m), label: String(m) })), actions.applyMid) : null}
          {/* Only when kV and step % cannot give the step voltage; off circuit nothing rates it. */}
          {!octc && sel.ustV == null && (sel.sized || sel.emptyKey === "needInput" || stepFromVolts(form)) ? choice("ust", t(lang, "ust"), String(input.stepVoltageV), String(init.input.stepVoltageV),
            STEP_VOLTAGE_MENU.map((m) => ({ value: String(m.value), label: currentLabel(lang, m.labelZh, m.labelEn) })),
            (v) => actions.patch("stepVoltageV", Number(v)), input.stepVoltageV > 0 ? `${input.stepVoltageV} V` : "—") : null}
          {kind === "two_winding" ? choice<WindingConnection>("winding", t(lang, "winding"), winding, init.winding,
            [{ value: "star", label: t(lang, "windingStar") }, { value: "delta", label: t(lang, "windingDelta") }], actions.pickWinding) : null}
          {choice<TapPoint>("tap", t(lang, "tapPoint"), tapPoint, init.tapPoint,
            TAP_POINTS_FOR[kind].filter((p) => !(kind === "two_winding" && winding === "delta" && p === "neutral"))
              .map((p) => ({ value: p, label: t(lang, `tap_${p}`) })), actions.pickTap)}
          {kind === "auto" && (tapPoint === "neutral" || tapPoint === "auto_junction" || onLine)
            ? choice<RegulatedSide>("autoReg", t(lang, "autoReg"), onLine ? form.autoRegLine : form.autoReg, onLine ? init.autoRegLine : init.autoReg,
              [{ value: "hv", label: t(lang, "autoRegHv") }, { value: "mv", label: t(lang, "autoRegMv") }], onLine ? actions.setAutoRegLine : actions.setAutoReg) : null}
          {/* Asked for on 电炉变 and 整流变 only (2027-01-02 Eric). On 电力变 it is there where a link brought a short circuit: to read, correct or empty. */}
          {reveal(rows.impedance.shown, (
            <Row label={t(lang, "impedance")}>
              <NumberMenu label={t(lang, "impedance")} value={form.zkPct} options={IMPEDANCE} unit="%" set={form.zkPct > 0} onValue={(n) => actions.setImpedance(n)} onToggle={setZkOpen} />
            </Row>
          ))}
        </div>
      </section>

      <InsulationSection lang={lang} form={form} actions={actions} model={sel.primary} earthRef={earthRef} />

      <section aria-label={t(lang, "cardDuty")} className="sheet-section">
        <CardHead title={t(lang, "cardDuty")} />
        <div className="form-rows">{more.map((m) => <Row key={m.key} label={m.label}>{m.control}</Row>)}</div>
      </section>
    </div>
  );
}
