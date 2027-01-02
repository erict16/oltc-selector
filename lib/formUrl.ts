/**
 * The form as a URL hash, so a result can be shared as a link and survives a
 * reload. Only values that differ from the first-paint form are written, under
 * short keys. Reading never throws, and never swaps a value for the program's
 * own in silence (2026-12-31: −63 MVA in a link came out as a type for 25):
 * a value it cannot read and a pair that cannot go together are named in
 * `fault`, and the page says so.
 */
import { formSelectInput, INITIAL_FORM, joinFactors, liveK, stepFromVolts, stepsAgree, strayKept, transformerRows, type DutyPicks, type FormState, type OtherTap, type StepsFrom } from "./formState";
import { parseTenderLine } from "./nameplate";
import { hasMid, type ParsedTapRange } from "./tapCode";
import { TAP_POINTS_FOR, type DutyBasis } from "./transformer";
import type { SelectInput } from "./types";

const BAD = Symbol("bad");
type Bad = typeof BAD;

interface Codec<T> {
  enc: (v: T) => string;
  dec: (s: string) => T | Bad;
}

/** Longest hash read; a real link is far shorter. */
const MAX_HASH = 6000;
const MAX_LINE = 400;

/** As long as a box on the page takes, so what was typed is there after a reload. */
const NUM_RE = /^\d{1,9}(?:\.\d{1,10})?$/;

/** 1.1 / 100 is 0.011000000000000001: write what was meant. */
const tidy = (v: number): string => String(Math.round(v * 1e8) / 1e8);

function readNum(s: string, max: number): number | Bad {
  if (!NUM_RE.test(s)) return BAD;
  const n = Number(s);
  return Number.isFinite(n) && n <= max ? n : BAD;
}

const num = (max = 1e9): Codec<number> => ({
  enc: (v) => tidy(v),
  dec: (s) => readNum(s, max),
});

const bool: Codec<boolean> = {
  enc: (v) => (v ? "1" : "0"),
  dec: (s) => (s === "1" ? true : s === "0" ? false : BAD),
};

const oneOf = <T extends string>(...xs: readonly T[]): Codec<T> => ({
  enc: (v) => v,
  dec: (s) => ((xs as readonly string[]).includes(s) ? (s as T) : BAD),
});

const oneOfNum = <T extends number>(...xs: readonly T[]): Codec<T> => ({
  enc: (v) => String(v),
  dec: (s) => {
    const n = xs.find((x) => String(x) === s);
    return n === undefined ? BAD : n;
  },
});

const text = (re: RegExp): Codec<string> => ({
  enc: (v) => v,
  dec: (s) => (re.test(s) ? s : BAD),
});

const evenPitch: Codec<number> = {
  enc: String,
  dec: (s) => (/^\d{1,2}$/.test(s) && Number(s) >= 4 && Number(s) % 2 === 0 ? Number(s) : BAD),
};

/** An unset field is written as an empty value. */
const optional = <T>(c: Codec<T>): Codec<T | undefined> => ({
  enc: (v) => (v === undefined ? "" : c.enc(v)),
  dec: (s) => (s === "" ? undefined : c.dec(s)),
});

const tapRange: Codec<ParsedTapRange | null> = {
  enc: (v) =>
    v == null
      ? ""
      : [v.plus, v.minus, v.positions, v.stepPercent == null ? "" : tidy(v.stepPercent)].join("_"),
  dec: (s) => {
    if (s === "") return null;
    const p = s.split("_");
    if (p.length !== 4) return BAD;
    const plus = readNum(p[0]!, 99);
    const minus = readNum(p[1]!, 99);
    const positions = readNum(p[2]!, 199);
    const stepPercent = p[3] === "" ? null : readNum(p[3]!, 1);
    if (plus === BAD || minus === BAD || positions === BAD || stepPercent === BAD) return BAD;
    return { plus, minus, positions, stepPercent };
  },
};

/** "8W3": ±8 正反调, 中间位 3. It only says what 调压方式 goes back to; the duty stands in the keys of its own. */
const stepsFrom: Codec<StepsFrom | undefined> = {
  enc: (v) => (v ? `${v.steps}${v.regulation === "reversing" ? "W" : "G"}${v.mid}` : ""),
  dec: (s) => {
    if (s === "") return undefined;
    const m = /^([1-9]\d?)([WG])([13])$/.exec(s);
    if (!m) return BAD;
    const steps = Number(m[1]), regulation = m[2] === "W" ? "reversing" : "coarse_fine", mid = m[3] === "1" ? 1 : 3;
    return hasMid(steps, mid, regulation) ? { steps, regulation, mid } : BAD;
  },
};

const TAP_POINT = oneOf("neutral", "line_end", "winding_mid", "auto_junction", "auto_mv_line");

/** "line_end", with "_f" where a delta winding put it there. */
const otherTap: Codec<OtherTap | undefined> = {
  enc: (v) => (v ? `${v.tapPoint}${v.tapForced ? "_f" : ""}` : ""),
  dec: (s) => {
    if (s === "") return undefined;
    const tapPoint = TAP_POINT.dec(s.replace(/_f$/, ""));
    return tapPoint === BAD ? BAD : { tapPoint, tapForced: s.endsWith("_f") };
  },
};

const CONTACT_RE = /^\d{1,5}x\d{1,5}[A-E]?$/i;
const STRUCTURE = oneOf("auto", "combined", "compound", "cage", "drum");
const SIZE = oneOf("auto", "A", "B", "C", "D", "DE", "E", "");

const dutyPicks: Codec<DutyPicks | null> = {
  enc: (v) => (v ? [v.preferStructure ?? "auto", v.selectorSize ?? "auto", v.octcContact ?? ""].join("_") : ""),
  dec: (s) => {
    if (s === "") return null;
    const p = s.split("_");
    if (p.length !== 3) return BAD;
    const preferStructure = STRUCTURE.dec(p[0]!), selectorSize = SIZE.dec(p[1]!);
    if (preferStructure === BAD || selectorSize === BAD || (p[2] && !CONTACT_RE.test(p[2]))) return BAD;
    return { preferStructure, selectorSize, octcContact: p[2] || undefined };
  },
};

type TopKey = Exclude<keyof FormState, "input" | "lineRead">;
type TopSpec = { [K in TopKey]: [short: string, codec: Codec<FormState[K]>] };

const REGULATION = oneOf("reversing", "coarse_fine", "linear");

const TOP: TopSpec = {
  pm: ["pm", text(/^\d{0,2}$/)],
  tapPlus: ["tp", num(99)],
  tapMinus: ["tm", num(99)],
  tapRange: ["tr", tapRange],
  stepPercentPct: ["sp", num()],
  stepPctCustom: ["spc", bool],
  currentMode: ["cm", oneOf("current", "capacity")],
  voltageMode: ["vm", oneOf("winding", "equipment")],
  windingRatedKv: ["kv", num()],
  transformerMva: ["mva", num()],
  zkPct: ["zk", num()],
  zkOwn: ["zo", optional(bool)],
  mvaCustom: ["mc", bool],
  ampsFromMva: ["af", optional(bool)],
  ampsHeld: ["ah", optional(bool)],
  singleUnit: ["su", bool],
  safetyK: ["k", num()],
  safetyKOwn: ["ko", optional(bool)],
  currentBasis: ["cb", oneOf("lowest_tap", "rated")],
  kind: ["kd", oneOf("two_winding", "auto")],
  tapPoint: ["tap", TAP_POINT],
  winding: ["w", oneOf("star", "delta")],
  tapForced: ["tf", bool],
  hvKv: ["hv", num()],
  mvKv: ["mv", num()],
  autoReg: ["ar", oneOf("hv", "mv")],
  autoRegLine: ["arl", oneOf("hv", "mv")],
  earthUm: ["um", num()],
  osImaxA: ["oi", num()],
  overloadTimes: ["mo", num()],
  osUstV: ["ou", num()],
  market: ["mk", text(/^[A-Z]{0,3}$/)],
  stepStated: ["ss", optional(bool)],
  oltcRegulation: ["or", REGULATION],
  stepsFrom: ["sf", stepsFrom],
  oltcRange: ["olr", tapRange],
  octcRange: ["ocr", tapRange],
  otherDuty: ["od", dutyPicks],
  dryOwn: ["ld", optional(bool)],
  otherTap: ["ot", otherTap],
  bankPhases: ["bp", optional(oneOf("I", "II"))],
};

/** Input fields the page can change. The engine-side ones are derived on every render. */
type InputKey =
  | "mounting"
  | "medium"
  | "preferVacuum"
  | "dutyKind"
  | "phases"
  | "connection"
  | "throughCurrentA"
  | "umKv"
  | "stepVoltageV"
  | "regulation"
  | "positions"
  | "plusMinusSteps"
  | "midPositions"
  | "octcContact"
  | "octcSeries"
  | "pitch"
  | "selectorSize"
  | "preferStructure"
  | "bilKv"
  | "pfKv"
  | "acrossTapBilKv"
  | "acrossTapPfKv"
  | "insulBBilKv"
  | "insulBPfKv"
  | "insulA1BilKv"
  | "insulA1PfKv"
  | "insulC1BilKv"
  | "insulC1PfKv"
  | "insulC2BilKv"
  | "insulC2PfKv"
  | "shortKa"
  | "shortS"
  | "shortPeakKa"
  | "furnace"
  | "rectifier"
  | "ester";
type InputSpec = { [K in InputKey]: [short: string, codec: Codec<SelectInput[K]>] };

const INPUT: InputSpec = {
  // The page asks for the impedance. These come with a link from the AI plugins,
  // so the panel sizes for the same short circuit as the answer in the chat.
  shortKa: ["ska", optional(num())],
  shortS: ["sks", optional(num())],
  shortPeakKa: ["skp", optional(num())],
  // The page has no row for the ester: the card says what it changes.
  furnace: ["fu", optional(bool)],
  // A key of its own: a copy before 3.6.6 skips it, where a third value of `fu` would read as unreadable
  // and `fu=1` would hold the step voltage of a rectifier to 80 %.
  rectifier: ["rf", optional(bool)],
  ester: ["est", optional(bool)],
  mounting: ["mt", oneOf("in_tank", "on_tank", "external_compartment", "dry_type", "reactor")],
  medium: ["md", oneOf("oil", "oil_vacuum", "dry")],
  preferVacuum: ["pv", bool],
  dutyKind: ["dk", optional(oneOf("oltc", "octc"))],
  phases: ["ph", oneOf("I", "II", "III")],
  connection: ["cn", oneOf("Y", "D", "any")],
  throughCurrentA: ["a", num()],
  umKv: ["eu", num()],
  stepVoltageV: ["sv", num()],
  regulation: ["rg", REGULATION],
  positions: ["ps", optional(num(199))],
  plusMinusSteps: ["pms", optional(num(99))],
  midPositions: ["mid", optional(oneOfNum(0, 1, 3))],
  octcContact: ["oc", optional(text(CONTACT_RE))],
  octcSeries: ["os", optional(oneOf("auto", "II", "IV", "V", "VI", "VII", "VIII"))],
  // A read line with ±1…±3 or ±20 holds a pitch outside the brochure's list. It has to go with the steps (stepsAgree).
  pitch: ["pt", optional(evenPitch) as Codec<SelectInput["pitch"]>],
  selectorSize: ["sz", optional(SIZE)],
  preferStructure: ["st", optional(STRUCTURE)],
  bilKv: ["eli", optional(num())],
  pfKv: ["eac", optional(num())],
  acrossTapBilKv: ["bil", optional(num())],
  acrossTapPfKv: ["pf", optional(num())],
  insulBBilKv: ["bli", optional(num())],
  insulBPfKv: ["bac", optional(num())],
  insulA1BilKv: ["a1li", optional(num())],
  insulA1PfKv: ["a1ac", optional(num())],
  insulC1BilKv: ["c1li", optional(num())],
  insulC1PfKv: ["c1ac", optional(num())],
  insulC2BilKv: ["c2li", optional(num())],
  insulC2PfKv: ["c2ac", optional(num())],
};

/**
 * Currents an older copy would size smaller. A copy before 3.6.6 skips every key
 * it does not know, and installed panels are offline copies: `mo` alone left it on
 * the plain duty, a size too small, and on the rated basis it leaves the order's
 * own maximum out. So the old keys carry the current the switch is finally sized
 * on, as the largest tap current, on the lowest-tap basis with k = 1, the one way
 * of writing it an old copy cannot read smaller. What was entered goes into keys
 * of its own, read first: basis, factor, typed current, and the order's or the
 * maker's own current. When the sizing rule changes one day, links
 * written by this version must still be read (`carriedKeys`).
 */
const OWN = { currentBasis: "ob", safetyK: "ok", throughCurrentA: "oa", osImaxA: "om" } as const;
type OwnKey = keyof typeof OWN;
const ownCodec = (k: OwnKey): Codec<unknown> =>
  (k === "throughCurrentA" ? INPUT.throughCurrentA[1] : TOP[k][1]) as Codec<unknown>;
/** The old key each of them stands in for, by which a fault is named. */
const OLD_KEY: Record<OwnKey, string> = { currentBasis: "cb", safetyK: "k", throughCurrentA: "a", osImaxA: "oi" };
/** The stated current is an overload: the old mark, still written and read. */
const OVERLOAD_KEY = "ov";

/** The current the switch is sized on, before any limit of a type, and how it came about; null while the form gives none. */
function sizing(f: FormState): { amps: number; duty: DutyBasis } | null {
  let at = formSelectInput(f);
  // Held on its step voltage: the current is still known.
  if (!at.ok && f.osUstV > 0) at = formSelectInput({ ...f, osUstV: 0 });
  return at.ok ? { amps: at.input.throughCurrentA, duty: at.duty } : null;
}

/** Puts the final current into the old keys and the entries into the new ones, where an older copy would leave one out. */
function carryCurrents(f: FormState, p: URLSearchParams): void {
  const overload = transformerRows(f).overload.value;
  // Its current may not be known yet, without 每级调压 for one: what was entered still goes into its own keys, where a link with `mo` is read.
  const times = f.overloadTimes > 0 && !!(f.input.furnace || f.input.rectifier);
  // An older copy knows no range from a step voltage: it took the rated current for the lowest-tap one.
  const implied = f.currentMode === "capacity" && stepFromVolts(f);
  if (!(times || f.osImaxA > 0 || implied)) return;
  const final = sizing(f);
  // A rectifier's overload counts as a furnace's does. Without one its order is read as on 电力变.
  const special = !!f.input.furnace || (!!f.input.rectifier && times);
  // On 电力变 an older copy goes wrong in two places: the order's maximum above rated × k, the one figure
  // decided without the factor, and one below the rated current beside a stated step voltage.
  if (!special && !implied && !(final && (!final.duty.sizedOn.withK || (f.currentMode === "capacity" && f.osUstV > 0 && final.duty.maxRule !== "stated")))) return;
  const own: Record<OwnKey, unknown> = {
    currentBasis: f.currentBasis, safetyK: f.safetyK, throughCurrentA: f.input.throughCurrentA, osImaxA: f.osImaxA,
  };
  const current = f.currentMode === "current";
  for (const k of Object.keys(OWN) as OwnKey[]) {
    const first = k === "throughCurrentA" ? null : INITIAL_FORM[k];
    if (k === "throughCurrentA" ? current : own[k] !== first) p.set(OWN[k], ownCodec(k).enc(own[k]));
  }
  // The mark that these are the old keys of a newer link: nothing else in it may say so.
  if (implied) p.set(OWN.osImaxA, ownCodec("osImaxA").enc(f.osImaxA));
  const amps = final?.amps;
  p.delete("cb");
  // No type yet: the factor stays, so that an old copy asks for the same thing.
  if (amps != null) p.delete("k");
  if (current) {
    p.delete("oi");
    if (amps != null) p.set("a", tidy(amps));
  } else {
    // Held on the order's own maximum: an older copy has to see that figure, or it picks a type on the rest.
    const held = amps == null && f.osImaxA > 0;
    const last = amps ?? (f.osImaxA || overload);
    if (last > 0) p.set("oi", tidy(last));
    if (special && !held && last > 0) p.set(OVERLOAD_KEY, "1");
  }
}

/** The keys these currents are written in. A link with `mo` whose old keys say something else contradicts itself. */
const CARRIED = ["oi", OVERLOAD_KEY, "cb", "k", "a", ...Object.values(OWN)];
function carriedKeys(f: FormState, p: URLSearchParams): boolean {
  const want = new URLSearchParams(encodeForm(f));
  const first: Record<string, string> = { oi: "0", ov: "0", cb: "lowest_tap", k: "1", a: "400", ob: "lowest_tap", ok: "1", om: "0" };
  return CARRIED.every((k) => {
    const x = p.get(k) || (first[k] ?? ""), y = want.get(k) || (first[k] ?? "");
    return x === y || Math.abs(Number(x) - Number(y)) <= 1e-6 * Math.abs(Number(y));
  });
}

/** What another choice goes back to: unreadable, it hides no contradiction in the rest. */
const KEPT = new Set((["stepsFrom", "dryOwn", "otherTap", "bankPhases", "ampsHeld"] as const).map((k) => TOP[k][0]));
/** Every part of the steps: together they say one thing (stepsAgree). */
const STEP_KEYS = new Set(["pm", "tp", "tm", "tr", "sp", "dk", "rg", "ps", "pms", "mid", "pt"]);
const LINE_KEY = "ln";
/** The type picked from 其他可选: `first|picked`. */
const PICK_KEY = "pk";
const PICK_RE = /^([\w/.-]{4,60})\|([\w/.-]{4,60})$/;

/** A type picked from 其他可选, and the first type it was picked against. */
export interface Choice {
  first: string;
  model: string;
}

/**
 * What a link got wrong. `keys` are the short keys of the values that could not
 * be read, or, with `clash`, of the two that cannot go together; then nothing
 * of the link is used. `form` is the form as it was read.
 */
export interface LinkFault {
  keys: string[];
  clash: boolean;
  /** Longer than any form of ours: nothing of it was read. */
  long?: boolean;
  form: FormState;
}

const FAULT_KEY = "bad";
const SHORTS = new Map<string, (f: FormState) => unknown>([
  ...(Object.keys(TOP) as TopKey[]).map((k) => [TOP[k][0], (f: FormState) => f[k]] as const),
  ...(Object.keys(INPUT) as InputKey[]).map((k) => [INPUT[k][0], (f: FormState) => f.input[k]] as const),
]);

/**
 * The order's maximum has no row, so a current the user enters takes its place
 * and settles a fault in it, for good. For the one control that enters a current:
 * it cannot be told from the form, where turning MVA to A puts in a figure too.
 */
export function settleOrder(fault: LinkFault | null, amps: number): LinkFault | null {
  if (!fault || fault.clash || fault.long || !fault.keys.includes("oi") || !(amps > 0)) return fault;
  const keys = fault.keys.filter((k) => k !== "oi");
  return keys.length ? { ...fault, keys } : null;
}

/** What of a fault still stands: a value is settled once it is filled in again, a clash by any change. */
export function openFault(fault: LinkFault | null, form: FormState): LinkFault | null {
  if (!fault) return null;
  if (fault.clash || fault.long) return JSON.stringify(form) === JSON.stringify(fault.form) ? fault : null;
  const keys = fault.keys.filter((k) => {
    const get = SHORTS.get(k);
    return get && JSON.stringify(get(form)) === JSON.stringify(get(fault.form));
  });
  return keys.length ? { ...fault, keys } : null;
}

/**
 * The hash for a form, without the leading "#". Empty for the default form.
 * `line` is the tender line the form was last read from, kept so the reader's
 * figures (its real minus steps) come back with the link. `pick` is the type
 * the user switched to, so the chat reads the type on the card (2026-12-30:
 * a switched type was sent back as the first one). `fault` stays in it until
 * it is settled, so a reload does not hide it.
 */
export function encodeForm(f: FormState, line = "", pick: Choice | null = null, fault: LinkFault | null = null): string {
  const p = new URLSearchParams();
  for (const k of Object.keys(TOP) as TopKey[]) {
    const [short, codec] = TOP[k] as [string, Codec<unknown>];
    const v = codec.enc(f[k]);
    if (v !== codec.enc(INITIAL_FORM[k])) p.set(short, v);
  }
  for (const k of Object.keys(INPUT) as InputKey[]) {
    const [short, codec] = INPUT[k] as [string, Codec<unknown>];
    const v = codec.enc(f.input[k]);
    if (v !== codec.enc(INITIAL_FORM.input[k])) p.set(short, v);
  }
  // 过载倍数 stands in its place there: kept under its own key, an old copy does not count it and a new one knows it for the hidden one.
  // What an old copy does count is the factor in force, or it sizes 1.2 × the rated current on 1.
  if (f.input.furnace || f.input.rectifier) {
    const k = TOP.safetyK[1] as Codec<number>, live = k.enc(liveK(f)), first = k.enc(INITIAL_FORM.safetyK);
    if (k.enc(f.safetyK) !== first || live !== first) p.set(OWN.safetyK, k.enc(f.safetyK));
    if (live !== first) p.set("k", live);
    else p.delete("k");
  }
  carryCurrents(f, p);
  const text = line.trim();
  if (f.lineRead && text && text.length <= MAX_LINE) p.set(LINE_KEY, text);
  if (pick) p.set(PICK_KEY, `${pick.first}|${pick.model}`);
  if (fault) p.set(FAULT_KEY, [fault.clash ? "clash" : fault.long ? "long" : "", ...fault.keys].join("_"));
  return p.toString();
}

export interface DecodedForm {
  form: FormState;
  /** Tender line the form was read from; "" when none. */
  line: string;
  /** Type picked from 其他可选; null when the first one stands. */
  pick: Choice | null;
  fault: LinkFault | null;
}

const DEFAULTS: DecodedForm = { form: INITIAL_FORM, line: "", pick: null, fault: null };

/** The two values the page's own controls could not have put together; null for a sound form. */
function clashIn(f: FormState): [string, string] | null {
  const { input } = f;
  if (!TAP_POINTS_FOR[f.kind].includes(f.tapPoint)) return ["kd", "tap"];
  if (f.kind === "two_winding" && f.winding === "delta" && f.tapPoint === "neutral") return ["w", "tap"];
  // A hand-edited link must not show one thing in a dropdown and size another.
  if (f.singleUnit && input.phases !== "I") return ["su", "ph"];
  const octc = input.dutyKind === "octc";
  const st = input.preferStructure ?? "auto";
  if (octc && input.regulation !== "linear") return ["dk", "rg"];
  if (octc ? st === "combined" || st === "compound" : st === "cage" || st === "drum") return ["dk", "st"];
  if (f.pm !== "" && input.plusMinusSteps != null && Number(f.pm) !== input.plusMinusSteps && !octc) return ["pm", "pms"];
  return null;
}

/** Without these there is no type. Left empty when unreadable, so that the page asks for them. */
const NEEDED: Partial<FormState> = { transformerMva: 0, windingRatedKv: 0, hvKv: 0, mvKv: 0, stepPercentPct: 0 };

/** What can be read of a link, and what could not. */
export function decodeForm(hash: string): DecodedForm {
  return parseHash(hash, false) ?? DEFAULTS;
}

/** An agent must not report the default type after a missing or corrupt panel message. */
export function decodePanelForm(hash: string): DecodedForm | null {
  return hash === "default" ? DEFAULTS : parseHash(hash, true);
}

function parseHash(hash: string, strict: boolean): DecodedForm | null {
  try {
    if (typeof hash !== "string") return null;
    const raw = hash.startsWith("#") ? hash.slice(1) : hash;
    if (!raw) return null;
    const tooLong: DecodedForm = { ...DEFAULTS, fault: { keys: [], clash: false, long: true, form: INITIAL_FORM } };
    if (raw.length > MAX_HASH) return strict ? null : tooLong;
    const p = new URLSearchParams(raw);
    const top: Record<string, unknown> = {};
    const input: Record<string, unknown> = {};
    let touched = false;
    const listed = (p.get(FAULT_KEY) ?? "").split("_");
    // An agent must not read a type off a form with a hole in it.
    if (strict && p.has(FAULT_KEY)) return null;
    const unread = listed.slice(1).filter((k) => SHORTS.has(k));
    for (const [schema, values] of [[TOP, top], [INPUT, input]] as const) {
      for (const [k, [short, codec]] of Object.entries(schema)) {
        const s = p.get(short);
        if (s == null) continue;
        // Written twice with two values: neither is the one to believe. The overload is not to be written twice at all.
        const v = p.getAll(short).some((x, i) => x !== s || (i > 0 && short === "mo")) ? BAD : codec.dec(s);
        if (strict && (v === BAD || p.getAll(short).length !== 1)) return null;
        if (v === BAD) {
          unread.push(short);
          if (k in NEEDED) values[k] = 0;
          if (k === "throughCurrentA") values[k] = 0;
          // An emptied 每级调压 stands on the step voltage picked in its place; here nobody picked one.
          if (k === "stepPercentPct" && !p.has("sv")) input.stepVoltageV = 0;
          continue;
        }
        values[k] = v;
        touched = true;
      }
    }
    const marks = p.getAll(OVERLOAD_KEY);
    const over = marks.length ? (marks.some((x) => x !== marks[0]) ? BAD : bool.dec(marks[0]!)) : undefined;
    if (strict && (over === BAD || marks.length > 1)) return null;
    // `mo` or `om`: written by 3.6.6 or later. An unreadable `fu` or `rf` leaves this way of writing in force.
    const special = input.furnace === true || input.rectifier === true || unread.includes("fu") || unread.includes("rf");
    const split = p.has(OWN.osImaxA) || (p.has("mo") && special);
    // The overload has a row, the old key has none: what is wrong with either is asked for there, and not counted.
    const oldOverload = !split && input.furnace === true && (top.kind !== "auto" || over === true || over === BAD);
    if (((split && special) || oldOverload) && p.has("oi") && (over === BAD || unread.includes("oi"))) {
      if (unread.includes("oi")) unread.splice(unread.indexOf("oi"), 1);
      unread.push("mo");
      if (oldOverload) top.osImaxA = 0;
    }
    if (unread.includes("mo")) top.overloadTimes = 0;
    // Whose impedance it is decides whether it counts on 电力变: unread, the impedance is asked for.
    if (unread.includes("zo") && p.has("zk")) {
      top.zkPct = 0;
      unread[unread.indexOf("zo")] = "zk";
    }
    const own: Partial<Record<OwnKey, unknown>> = {};
    for (const k of Object.keys(OWN) as OwnKey[]) {
      const all = p.getAll(OWN[k]);
      if (!all.length) continue;
      const v = all.length > 1 ? BAD : ownCodec(k).dec(all[0]!);
      if (strict && v === BAD) return null;
      // A figure that cannot be read is asked for; a choice falls back to the first form's. Either is named.
      if (v === BAD) unread.push(OLD_KEY[k]);
      if (v !== BAD && !unread.includes(OLD_KEY[k])) own[k] = v;
      else if (k === "throughCurrentA") own[k] = 0;
    }
    let oldAmps = 0;
    if (split) {
      top.osImaxA = own.osImaxA ?? 0;
      top.currentBasis = own.currentBasis ?? INITIAL_FORM.currentBasis;
      top.safetyK = own.safetyK ?? INITIAL_FORM.safetyK;
      if (top.currentMode === "current") input.throughCurrentA = own.throughCurrentA ?? input.throughCurrentA;
    } else {
      if (own.safetyK != null) top.safetyK = own.safetyK;
      if (oldOverload && Number(top.osImaxA) > 0) {
        // Before 3.6.6 a furnace's overload stood in the place of the order's maximum.
        oldAmps = Number(top.osImaxA);
        top.osImaxA = 0;
      }
    }
    const picked = p.get(PICK_KEY);
    const m = picked == null ? null : PICK_RE.exec(picked);
    if (strict && picked != null && (!m || p.getAll(PICK_KEY).length !== 1)) return null;
    const pick = m ? { first: m[1]!, model: m[2]! } : null;
    if (listed[0] === "long") return tooLong;
    if (!touched && !pick && !unread.length) return null;
    let form: FormState = {
      ...INITIAL_FORM,
      ...(top as Partial<FormState>),
      input: { ...INITIAL_FORM.input, ...(input as Partial<SelectInput>) },
    };
    let line = (p.get(LINE_KEY) ?? "").trim();
    if (line.length > MAX_LINE) line = "";
    // Before the currents are compared: its real minus steps are in them.
    const read = line ? parseTenderLine(line) : null;
    if (read) form = { ...form, lineRead: read };
    else line = "";
    // Before 3.6.6 the line alone said that it is a rectifier. Since then the choice made is always written beside it.
    if (read?.specialDuty?.includes("rectifier") && !p.has("rf") && input.furnace !== false) form = { ...form, input: { ...form.input, rectifier: true } };
    // Before 3.6.6 电流安全系数 counted on a furnace too, and carried its overload where nothing else did.
    if (!split && !p.has(OWN.safetyK) && (form.input.furnace || form.input.rectifier)) form = joinFactors(form, form.safetyK, oldAmps);
    const mixed = ["mo", ...Object.values(OWN)].some((k) => p.has(k)) && !unread.some((k) => !KEPT.has(k)) && !carriedKeys(form, p);
    const written = form.currentMode === "current" ? "a" : "oi";
    // On 电力变 it is the order's maximum against the current it was to be sized on, whatever overload is kept.
    // One of them unreadable is named as such.
    const steps = !unread.some((k) => STEP_KEYS.has(k)) && !stepsAgree(form);
    const clash = clashIn(form) ?? (steps ? ["tr", "sp"] : null) ?? (mixed ? (special || !p.has(OWN.osImaxA) ? ["mo", written] : [written, "cb"]) : null);
    if (clash) return strict ? null : { ...DEFAULTS, fault: { keys: clash, clash: true, form: INITIAL_FORM } };
    if (listed[0] === "clash") return { ...DEFAULTS, fault: { keys: unread, clash: true, form: INITIAL_FORM } };
    // They say what a choice goes back to, never what is in force: one that does not go with the rest is left out.
    for (const k of strayKept(form)) {
      if (strict) return null;
      form = { ...form, [k]: undefined };
      unread.push(TOP[k][0]);
    }
    if (strict && form.input.octcContact && form.input.dutyKind !== "octc") return null;
    const keys = [...new Set(unread)];
    return { form, line, pick, fault: keys.length ? { keys, clash: false, form } : null };
  } catch {
    return null;
  }
}
