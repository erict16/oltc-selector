/**
 * #113: the web form for a CLI or MCP call, so the page the DeepSeek plugin
 * opens shows the duty the agent sized, with the same type. The form is built
 * through the page's own edit functions, the way a person would fill it.
 * `lib/cliToForm.test.ts` holds the CLI and the page to the same type.
 */
import { cliTapPoint, cliToSelectInput, isEster, isFurnace, isRectifier, orderMaxA, overloadA, overloadTimes, parseCliArgs, type CliArgs } from "./cli";
import {
  applyMid,
  BASIS_DEFAULT_K,
  commitSafetyK,
  setCurrentBasis,
  patchInput,
  pickTap,
  pickWinding,
  setArc,
  setCurrentEntry,
  setField,
  setMounting,
  setVoltageEntry,
  setVoltageKv,
} from "./formEdits";
import {
  commitRange,
  editStepPct,
  formMinusSteps,
  formPlusSteps,
  formSelectInput,
  geometryForPm,
  INITIAL_FORM,
  isOctc,
  withApplication,
  pickKind,
  pickPhases,
  pickPm,
  pickOctcSeries,
  pickRegulation,
  readLine,
  toOctc,
  type FormState, joinFactors, setOverloadTimes,
} from "./formState";
import { statedWithstands } from "./insulationReview";
import { encodeForm } from "./formUrl";
import { cageCoverage, normOctcContact, octcContactPositions, requiredCage } from "./octcRules";

/** Usual rated voltage (kV) of each Um class, for a CLI call that gave only Um. */
const RATED_FOR_UM: Record<number, number> = {
  12: 10, 17.5: 15, 24: 20, 36: 33, 40.5: 35, 52: 45, 72.5: 66,
  123: 110, 126: 110, 145: 132, 170: 150, 245: 220, 252: 220, 300: 275, 363: 330, 420: 400,
};

/** The value after a flag, as typed (`--line x` or `--line=x`). */
function rawValue(argv: readonly string[], ...flags: string[]): string | undefined {
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    for (const f of flags) {
      if (a === f) return argv[i + 1];
      if (a.startsWith(`${f}=`)) return a.slice(f.length + 1);
    }
  }
  return undefined;
}

export function formFromArgs(args: CliArgs, argv: readonly string[]): FormState {
  let f: FormState = INITIAL_FORM;
  const line = rawValue(argv, "--line", "--nameplate");
  if (line) f = readLine(f, line, args.octc);
  const given = (k: string) => args.given.has(k);
  // A range the CLI read out of --line is already on the form from readLine:
  // laying it again went through the +a/−b path (±3 → the ±4 row) and the
  // page dropped the whole link as inconsistent (2026-12-12).
  const own = (flag: string) => !line || (args.typed?.has(flag) ?? true);

  // An a0 in --line made the form an autotransformer; an explicit --kind two
  // (an HV line-end tap entered as two-winding) keeps it two-winding.
  if (args.kind !== "auto" && f.kind === "auto") f = pickKind(f, "two_winding");
  if (args.kind === "auto") {
    f = pickKind(f, "auto");
    if (args.hv != null) f = setField(f, "hvKv", args.hv);
    if (args.mv != null) f = setField(f, "mvKv", args.mv);
    if (args.regulates) f = setField(f, cliTapPoint(args) === "auto_mv_line" ? "autoRegLine" : "autoReg", args.regulates);
  }

  if (args.mva != null) {
    f = setCurrentEntry(f, "capacity");
    f = setField(setField(f, "transformerMva", args.mva), "mvaCustom", true);
    if (args.kind !== "auto" && args.kv != null) f = setVoltageKv(setVoltageEntry(f, "winding"), args.kv);
    if (args.kind !== "auto" && args.winding) f = pickWinding(f, args.winding);
    if (given("tap") || given("winding") || args.kind === "auto") f = pickTap(f, cliTapPoint(args));
    // --um beside a capacity: the switch's Um to earth (dropped before 2026-12-12).
    if (args.um != null && own("--um") && given("um")) f = setField(f, "earthUm", args.um);
  } else if (args.iu != null) {
    // The page has no bare Um entry: a typed Um becomes the usual rated
    // voltage of that class, with the Um itself as the insulation to earth.
    f = setCurrentEntry(f, "current");
    // Typed, also where it is the very figure the untouched capacity gives (145.8 A).
    f = { ...patchInput(f, "throughCurrentA", args.iu), ampsFromMva: undefined };
    const um = args.um ?? args.earthUm;
    const kv = args.kv ?? (um != null ? (RATED_FOR_UM[um] ?? Math.max(1, Math.round(um / 1.15))) : undefined);
    if (kv != null) f = setVoltageKv(setVoltageEntry(f, "winding"), kv);
    if (args.um != null && own("--um") && given("um")) f = setField(f, "earthUm", args.um);
    if (args.kind === "auto") {
      // No voltages given: the page's own 220/110 would contradict a class under 126,
      // flag it and rule the compound types out. The class's usual voltage at the same 2:1.
      if (kv != null && args.hv == null && args.mv == null && um != null && um < 126) {
        f = setField(setField(f, "hvKv", kv), "mvKv", kv / 2);
      }
      // One of the two given: the other at 2:1 too, or the MV of the stated class where the taps sit there.
      if (args.hv == null && args.mv != null) f = setField(f, "hvKv", args.mv * 2);
      if (args.mv == null && args.hv != null) {
        f = setField(f, "mvKv", kv != null && kv < args.hv && cliTapPoint(args) === "auto_mv_line" ? kv : args.hv / 2);
      }
      if (given("tap")) f = pickTap(f, cliTapPoint(args));
    } else {
      const winding = args.winding ?? (args.conn === "D" ? "delta" : "star");
      f = pickTap(pickWinding(f, winding), cliTapPoint(args));
    }
  }

  // Off-circuit last among the duty fields: tap and winding edits re-lay the range.
  if (args.octc) f = toOctc(f);
  if (!args.octc && given("reg")) f = pickRegulation(f, args.reg);
  // Only a typed ±N: the CLI fills ±8 by default, which would undo the ±2
  // off-circuit default toOctc just laid (panel showed 18x17E, 2026-12-12).
  if (args.pm != null && own("--pm") && (given("pm") || !args.octc)) f = pickPm(f, String(args.pm));
  if (args.positions != null && (own("--pos") || own("--positions"))) {
    // Match (positions, mid) across both mid=3 and mid=1; for linear/OCTC even
    // counts, lay an asymmetric +ceil/−floor range so total positions stay exact.
    const pos = args.positions;
    const reg = f.input.regulation;
    const straight = isOctc(f) || reg === "linear";
    if (straight && !given("pm")) {
      if (pos >= 2) {
        const plus = Math.ceil((pos - 1) / 2);
        const minus = Math.floor((pos - 1) / 2);
        f = commitRange({ ...f, pm: "" }, plus, minus, args.stepPct ?? f.stepPercentPct);
      }
    } else if (!given("pm")) {
      const matchDefault = [...Array(40).keys()].find((k) => k > 0 && geometryForPm(k, reg).positions === pos);
      if (matchDefault != null) {
        f = pickPm(f, String(matchDefault));
      } else {
        const matchMid1 = [...Array(40).keys()].find((k) => k > 0 && geometryForPm(k, reg, 1).positions === pos);
        if (matchMid1 != null) {
          f = applyMid(pickPm(f, String(matchMid1)), "1");
        }
      }
    }
    f = patchInput(f, "positions", pos);
  }
  if (args.mid != null && own("--mid")) f = applyMid(f, String(args.mid));
  if (args.stepPct != null && own("--step-pct")) f = editStepPct(f, args.stepPct, true);
  if (args.range && own("--range")) f = commitRange({ ...f, pm: "" }, args.range.plus, args.range.minus, args.stepPct ?? f.stepPercentPct);
  else if (args.minus != null && own("--minus")) f = commitRange({ ...f, pm: "" }, f.tapPlus, args.minus, args.stepPct ?? f.stepPercentPct);
  if (args.ust != null) {
    if (args.ust <= 0) {
      f = editStepPct(f, 0, true);
    } else if (args.mva != null) f = setField(f, "osUstV", args.ust);
    else if (f.windingRatedKv > 0) {
      // Current entry: the page derives Ust from the step % and its own
      // voltages (an autotransformer's HV/MV, not the rated kV: 500 V came
      // back as 3143 V on a 220 kV default, 2026-12-21). Scale the % until
      // the page's figure is the stated one; neutral-end taps are not linear.
      const pageUst = (form: FormState) => {
        const s = formSelectInput(form);
        return s.ok ? s.input.stepVoltageV : NaN;
      };
      let pct = f.winding === "delta" && f.kind !== "auto"
        ? (args.ust / (f.windingRatedKv * 1000)) * 100
        : (args.ust / ((f.windingRatedKv * 1000) / Math.sqrt(3))) * 100;
      for (let i = 0; i < 4; i++) {
        const got = pageUst(editStepPct(f, pct, true));
        if (!(got > 0) || Math.abs(got - args.ust) < 0.05) break;
        pct *= args.ust / got;
      }
      const candidate = editStepPct(f, pct, true);
      // Um alone names no winding voltage. A step far too large for the one put in
      // its place says so: give the volts, not a percent nobody stated.
      const range = Math.max(formPlusSteps(candidate), formMinusSteps(candidate)) * pct;
      if (formSelectInput(candidate).ok && (args.kv != null || range <= 25)) {
        f = candidate;
      } else {
        // High Ust on a low-kV --iu job (e.g. 3000 V at 40.5 kV) would push
        // minusSteps * pct >= 100%; pass stepVoltageV directly with step % cleared.
        f = patchInput(editStepPct(f, 0, true), "stepVoltageV", args.ust);
      }
    }
  }
  // A current with no step figure: the CLI leaves Ust and kVA unchecked, so the
  // page must not work them out from its own 1.25 % and a guessed kV (#172).
  if (args.mva == null && args.iu != null && !args.octc && !(cliToSelectInput(args).stepVoltageV > 0)) {
    f = editStepPct(f, 0, true);
  }
  if (isFurnace(args) || isRectifier(args)) f = withApplication(f, isFurnace(args), isRectifier(args));
  const maker = orderMaxA(args);
  if (maker != null) f = setField(f, "osImaxA", maker);
  if (isEster(args)) f = patchInput(f, "ester", true);
  // As stated: the page leaves a network fault level out itself, and says so.
  for (const [key, v] of [["shortKa", args.scKa], ["shortS", args.scS], ["shortPeakKa", args.scPeak]] as const) {
    if (v != null) f = patchInput(f, key, v);
  }
  if (args.zk != null) f = setField(f, "zkPct", args.zk);
  if (args.basis === "rated") f = setCurrentBasis(f, "rated");
  const special = isFurnace(args) || isRectifier(args);
  if (args.k != null && !special) f = commitSafetyK(f, args.k);
  if (args.earthUm != null) f = setField(f, "earthUm", args.earthUm);
  if (given("phases")) f = pickPhases(f, args.phases);
  if (given("mount")) f = setMounting(f, args.mount);
  if (!args.octc && (given("reg") || args.mount === "dry_type") && f.input.regulation !== args.reg) f = pickRegulation(f, args.reg);
  if (args.oil) f = setArc(f, false);
  else if (args.vacuum) f = setArc(f, true);
  if (args.structure !== "auto") {
    const valid = args.octc
      ? args.structure === "cage" || args.structure === "drum"
      : args.structure === "combined" || args.structure === "compound";
    if (valid) f = patchInput(f, "preferStructure", args.structure);
  }
  if (args.series) f = args.positions == null && !given("pm") && !args.range ? pickOctcSeries(f, args.series) : patchInput(f, "octcSeries", args.series);
  if (args.octc && args.contact) {
    // A fixed contact is a constraint. Its capacity cannot overwrite a stated range.
    const code = normOctcContact(args.contact);
    if (args.positions == null && !given("pm") && !args.range) {
      const pos = args.structure === "drum" ? octcContactPositions(code) : cageCoverage(code);
      if (pos >= 2) {
        f = commitRange({ ...f, pm: "" }, Math.ceil((pos - 1) / 2), Math.floor((pos - 1) / 2), f.stepPercentPct);
      }
    }
    f = patchInput(f, "octcContact", code + (requiredCage(args.contact) ?? ""));
  }
  f = { ...f, input: { ...f.input, ...statedWithstands(args) } };
  if (args.grade && !args.octc) f = patchInput(f, "selectorSize", args.grade);
  // Last, because amps are written as the multiple they are of the current in force.
  if (special) f = overloadTimes(args) ? setOverloadTimes(f, overloadTimes(args)!) : joinFactors(f, args.k ?? BASIS_DEFAULT_K[f.currentBasis], overloadA(args) ?? 0);
  // A job given as linear was never a ±N on the page.
  return { ...f, stepsFrom: undefined, dryOwn: undefined, otherTap: undefined };
}

/** The page's hash (no "#") for a CLI argv. Empty when the argv does not parse. */
export function webHashFromArgv(argv: readonly string[]): string {
  try {
    const args = parseCliArgs([...argv]);
    const line = rawValue(argv, "--line", "--nameplate") ?? "";
    return encodeForm(formFromArgs(args, argv), line);
  } catch {
    return "";
  }
}
