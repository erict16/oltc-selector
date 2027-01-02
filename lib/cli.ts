import { faultAmps, shortNeed } from "./shortCircuit";
import { checkInputSanity, formatDataWarnings } from "./inputSanity";
import { applicable, distances, statedWithstands, withstandFields, type WithstandArgs } from "./insulationReview";
import { earthRequirement } from "./insulationRules";
import { cliErrorLines } from "./cliErrorsZh";
import { APP_VERSION } from "./appVersion";
import { parseDecimal } from "./decimal";
import { overloadAmps, saysOverload, typedDutyA } from "./safetyK";
import { formulaLines } from "./working";
import { octcRoman, optionsWithInsurance, selectOltc } from "./engine";
import {
  conflictingDuty,
  conflictNote,
  deriveDuty,
  dutyCautions,
  stepFractionFor,
  umChoices,
  holdsCompound,
  type DutyBasis,
  type RegulatedSide,
  type TapPoint,
  type TransformerKind,
  type TransformerSpec,
  type WindingConnection,
  autoStepNote,
  weighTyped,
  withTypedOverload,
  type TypedOverload,
} from "./transformer";
import { lookupByPositions, parseTapRange, plusMinusFromPositions, resolveTapFields } from "./tapCode";
import {
  defaultRegulationForRange,
  geometryForRange,
  normalizeTenderText,
  parseTenderLine,
  tenderLineSettings,
  type TenderLine,
  type SpecialDuty,
} from "./nameplate";
import { commercialTypeExists } from "./typeExists";
import { minFamilyEarthUm } from "./catalog";
import { catalogueClassOfUm, catalogueUmFromRatedKv, usualKvOfUm } from "./deriveUm";
import { bothNames, displayModel, displayNote, type Naming } from "./domesticModel";
import type {
  Connection,
  DutyKind,
  Mounting,
  OctcSeriesChoice,
  PhaseCode,
  Regulation,
  ModelResult, SelectInput,
  SelectOutput,
  StructureKind,
  SwitchingMedium,
} from "./types";

export type CliArgs = WithstandArgs & {
  /** Output language: zh (default) or en (2026-11-07: overseas engineers). */
  lang?: "zh" | "en";
  /** Type names: export (default) or domestic, the Chinese brochures' (#110). */
  naming?: Naming;
  iu?: number;
  mva?: number;
  kv?: number;
  um?: number;
  ust?: number;
  stepPct?: number;
  k?: number;
  /** Current the factor multiplies: lowest-tap (default) or rated. */
  basis?: "lowest" | "rated";
  conn: Connection;
  /** Transformer kind. Default two-winding. */
  kind: TransformerKind;
  tap?: TapPoint;
  winding?: WindingConnection;
  hv?: number;
  mv?: number;
  /** OLTC insulation to earth as a catalogue Um class (OS or maker). */
  earthUm?: number;
  reg: Regulation;
  pm?: number;
  positions?: number;
  octc: boolean;
  tertiaryLoaded?: boolean;
  structure: StructureKind | "auto";
  series?: OctcSeriesChoice;
  mount: Mounting;
  vacuum: boolean;
  oil: boolean;
  contact?: string;
  phases: PhaseCode;
  json: boolean;
  help: boolean;
  version?: boolean;
  /** --line: the tender line as read. Flags given beside it win. */
  line?: TenderLine;
  /** Minus steps of an asymmetric range (+4-12): sizes the lowest-tap current. */
  minus?: number;
  /** --regulates: autotransformer tapped at the neutral, the side the range is on. */
  regulates?: RegulatedSide;
  /** OS / maker Imax on the --mva path (--os-imax, or --imax beside --mva). */
  osImax?: number;
  /** --max-overload: the maximum overload current of a furnace or a rectifier, beside --mva or --iu. */
  maxOverload?: number;
  /** --sc-ka / --sc-s / --sc-peak: short-circuit current through the switch. */
  scKa?: number;
  scS?: number;
  scPeak?: number;
  /** Short-circuit impedance of the transformer, %. */
  zk?: number;
  /** --grade: a selector grade picked by hand. */
  grade?: "B" | "C" | "D" | "DE" | "E";
  /** --furnace / --rectifier / --ester: said by hand; a --line that names them counts the same. */
  furnace?: boolean;
  rectifier?: boolean;
  ester?: boolean;
  /** Mid positions of the W/G diagram (--mid, or the +a/−b geometry). */
  mid?: 1 | 3;
  /** +a/−b as stated by --range or --line, for the 假定 echo. */
  range?: { plus: number; minus: number };
  /** --octc on a line with two ranges: kV of the winding the OCTC took. */
  lineOctcKv?: number;
  /** --line range the reader guessed (from a position count or a bare %), for the 假定 echo. */
  lineRangeAssumed?: boolean;
  /** Phases typed beside a line for single-phase transformers, where each unit takes a one-phase switch. */
  bankPhases?: PhaseCode;
  /** flags the user actually passed; everything else is a silent default */
  given: Set<string>;
  /** Flag names as typed on the command line (not what --line filled in). */
  typed?: Set<string>;
};

export class CliError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CliError";
  }
}

type Bound = "positive" | "nonNegative" | "any";

function num(raw: string, flag: string, bound: Bound = "positive"): number {
  if (bound !== "any" && /^\s*-\s*[\d.]/.test(raw)) {
    throw new CliError(
      bound === "positive"
        ? `${flag} must be greater than 0 (got ${raw})`
        : `${flag} must not be negative (got ${raw})`,
    );
  }
  const p = parseDecimal(raw);
  if (p.ok) {
    // 2026-11-13: --iu -400 used to answer "Missing value for --iu".
    if (bound === "positive" && !(p.value > 0)) {
      throw new CliError(`${flag} must be greater than 0 (got ${raw})`);
    }
    if (bound === "nonNegative" && p.value < 0) {
      throw new CliError(`${flag} must not be negative (got ${raw})`);
    }
    return p.value;
  }
  if (p.reason === "ambiguous") {
    // 1,200 used to become 1.2 A.
    throw new CliError(
      `Ambiguous number for ${flag}: ${raw}. Write 1200 or 1.2 (no thousands separator).`,
    );
  }
  throw new CliError(`Invalid number for ${flag}: ${raw}`);
}

/** b / c1 / c2 withstand flags → the argument they fill. */
const DISTANCE_FLAGS: Record<string, "a1Li" | "a1Ac" | "bLi" | "bAc" | "c1Li" | "c1Ac" | "c2Li" | "c2Ac"> = {
  "--a1-li": "a1Li",
  "--a1-ac": "a1Ac",
  "--b-li": "bLi",
  "--b-ac": "bAc",
  "--c1-li": "c1Li",
  "--c1-ac": "c1Ac",
  "--c2-li": "c2Li",
  "--c2-ac": "c2Ac",
};

/** Every flag the parser reads, for "did you mean" (and the MCP parameter check). */
export const KNOWN_FLAGS = [
  "--help", "--version", "--json", "--lang", "--naming", "--no-update-check", "--tertiary-loaded", "--furnace", "--rectifier", "--ester", "--octc", "--oil",
  "--vacuum", "--iu", "--imax", "--os-imax", "--max-overload", "--sc-ka", "--sc-s", "--sc-peak", "--zk", "--market", "--across-li", "--across-ac",
  "--b-li", "--b-ac", "--a1-li", "--a1-ac", "--c1-li", "--c1-ac", "--c2-li", "--c2-ac", "--grade",
  "--mva", "--kv", "--um", "--ust", "--step-pct", "--k", "--basis", "--conn", "--connection",
  "--kind", "--auto", "--tap", "--winding", "--hv", "--mv", "--earth-um", "--earth-li", "--earth-ac", "--reg",
  "--regulates",
  "--pm", "--positions", "--pos", "--structure", "--series", "--mount", "--contact",
  "--phases", "--line", "--nameplate", "--minus", "--range", "--mid", "--duty",
];

/** Flags that take no value: a repeat is harmless. */
const SWITCH_FLAGS = new Set([
  "--help", "-h", "--version", "-v", "-V", "--json", "--no-update-check", "--tertiary-loaded", "--furnace", "--rectifier", "--ester", "--octc",
  "--oil", "--vacuum", "--auto",
]);

/** Two spellings of one flag. */
const FLAG_ALIAS: Record<string, string> = {
  "--connection": "--conn",
  "--positions": "--pos",
  "--nameplate": "--line",
};

function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i]![j] = Math.min(
        d[i - 1]![j]! + 1,
        d[i]![j - 1]! + 1,
        d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return d[a.length]![b.length]!;
}

function unknownFlag(a: string): CliError {
  const name = a.replace(/=.*$/s, "");
  const best = KNOWN_FLAGS.map((f) => [f, editDistance(name, f)] as const).sort((x, y) => x[1] - y[1])[0];
  const hint = best && best[1] <= 2 ? ` Did you mean ${best[0]}?` : "";
  return new CliError(`Unknown flag: ${name}.${hint} Run oltc --help for the list.`);
}

/** `--iu=400` → `--iu 400`. A --line value is never split. */
function splitEquals(argv: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    const prev = argv[i - 1];
    const m = /^(--[a-z][a-z-]*)=(.*)$/s.exec(a);
    if (m && SWITCH_FLAGS.has(m[1]!) && prev !== "--line" && prev !== "--nameplate") {
      throw new CliError(`${m[1]} takes no value`);
    }
    if (prev === "--line" || prev === "--nameplate" || !m || /^--(line|nameplate|lang)$/.test(m[1]!)) {
      out.push(a);
    } else {
      out.push(m[1]!, m[2]!);
    }
  }
  return out;
}

export function parseCliArgs(rawArgv: string[]): CliArgs {
  const argv = splitEquals(rawArgv);
  const envLang = typeof process !== "undefined" ? process.env?.OLTC_LANG?.toLowerCase() : undefined;
  const out: CliArgs = {
    ...(envLang === "en" ? { lang: "en" as const } : {}),
    conn: "Y",
    kind: "two_winding",
    reg: "reversing",
    octc: false,
    structure: "auto",
    mount: "in_tank",
    vacuum: true,
    oil: false,
    phases: "III",
    json: false,
    help: false,
    pm: 8,
    given: new Set<string>(),
  };

  const take = (i: number, flag: string): [string, number] => {
    const v = argv[i + 1];
    // A negative figure is a value (the range check names it), not a flag.
    if (v == null || (v.startsWith("-") && !/^-[\d.]/.test(v))) {
      throw new CliError(`Missing value for ${flag}`);
    }
    return [v, i + 1];
  };
  const seenFlags = new Set<string>();

  let lineRaw: string | null = null;
  let rangeRaw: string | null = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    // 2026-11-13: "--iu 400 … --iu 500" used to take the last one unseen.
    if (a.startsWith("--") && !SWITCH_FLAGS.has(a)) {
      const name = a.replace(/=.*$/s, "");
      const key = FLAG_ALIAS[name] ?? name;
      if (seenFlags.has(key)) throw new CliError(`${key} is given twice`);
      seenFlags.add(key);
    }
    // --line=… keeps a pasted line that starts with a dash.
    const eq = a.match(/^--(line|nameplate)=(.*)$/s);
    if (eq) {
      out.given.add("line");
      lineRaw = eq[2]!;
      continue;
    }
    if (a === "-h" || a === "--help") {
      out.help = true;
      continue;
    }
    if (a === "--version" || a === "-v" || a === "-V") {
      out.version = true;
      continue;
    }
    if (a === "--json") {
      out.json = true;
      continue;
    }
    if (a === "--lang" || a.startsWith("--lang=")) {
      const v = a.includes("=") ? a.slice(7) : argv[++i];
      const l = (v ?? "").toLowerCase();
      if (l !== "en" && l !== "zh") throw new CliError("--lang must be en or zh");
      out.lang = l;
      continue;
    }
    if (a === "--naming" || a.startsWith("--naming=")) {
      const v = (a.includes("=") ? a.slice(9) : argv[++i]) ?? "";
      const n = v.toLowerCase();
      if (n !== "export" && n !== "domestic") throw new CliError("--naming must be export or domestic");
      out.naming = n;
      out.given.add("naming");
      continue;
    }
    // Read by scripts/oltc.ts before the update check; nothing to select on.
    if (a === "--no-update-check") {
      continue;
    }
    if (a === "--furnace") {
      out.furnace = true;
      continue;
    }
    if (a === "--rectifier") {
      out.rectifier = true;
      continue;
    }
    if (a === "--ester") {
      out.ester = true;
      continue;
    }
    if (a === "--tertiary-loaded") {
      out.tertiaryLoaded = true;
      continue;
    }
    if (a === "--octc") {
      if (out.given.has("octc") && !out.octc) throw new CliError("--octc conflicts with --duty oltc. Drop one.");
      out.given.add("octc");
      out.octc = true;
      continue;
    }
    if (a === "--oil") {
      if (out.given.has("medium") && out.vacuum) throw new CliError("Give --oil or --vacuum, not both");
      out.given.add("medium");
      out.oil = true;
      out.vacuum = false;
      continue;
    }
    if (a === "--vacuum") {
      if (out.given.has("medium") && out.oil) throw new CliError("Give --oil or --vacuum, not both");
      out.given.add("medium");
      out.vacuum = true;
      out.oil = false;
      continue;
    }
    if (a === "--iu" || a === "--imax") {
      // Two current figures used to overwrite each other in flag order.
      if (out.given.has(a === "--iu" ? "imaxFlag" : "iuFlag")) {
        throw new CliError("Give --iu or --imax, not both");
      }
      if (a === "--iu") out.given.add("iuFlag");
      out.given.add("iu");
      // --imax beside --mva is the OS Imax (moved after the loop).
      if (a === "--imax") out.given.add("imaxFlag");
      const [v, n] = take(i, a);
      out.iu = num(v, a);
      i = n;
      continue;
    }
    if (a === "--os-imax" || a === "--max-overload") {
      const key = a === "--os-imax" ? "osImax" : "maxOverload";
      out.given.add(key);
      const [v, n] = take(i, a);
      out[key] = num(v, a);
      i = n;
      continue;
    }
    if (a === "--sc-ka" || a === "--sc-s" || a === "--sc-peak" || a === "--zk") {
      const key = a === "--zk" ? "zk" : a === "--sc-ka" ? "scKa" : a === "--sc-s" ? "scS" : "scPeak";
      out.given.add(key);
      const [v, n] = take(i, a);
      out[key] = num(v, a);
      i = n;
      continue;
    }
    if (a === "--market") {
      // Removed 2026-11-14: it knew two countries, mostly did nothing, and its
      // Um effect was --earth-um under another name.
      throw new CliError(
        "--market is removed. State the insulation to earth with --earth-um, and the across-tap levels with --across-li / --across-ac.",
      );
    }
    if (a === "--across-li" || a === "--across-ac" || a === "--earth-li" || a === "--earth-ac") {
      const key =
        a === "--across-li"
          ? "acrossLi"
          : a === "--across-ac"
            ? "acrossAc"
            : a === "--earth-li"
              ? "earthLi"
              : "earthAc";
      out.given.add(key);
      const [v, n] = take(i, a);
      // 0 means not stated, as before.
      out[key] = num(v, a, "nonNegative");
      i = n;
      continue;
    }
    if (a === "--mva") {
      out.given.add("mva");
      const [v, n] = take(i, a);
      out.mva = num(v, a);
      i = n;
      continue;
    }
    if (a === "--kv") {
      out.given.add("kv");
      const [v, n] = take(i, a);
      out.kv = num(v, a);
      i = n;
      continue;
    }
    if (a === "--um") {
      out.given.add("um");
      const [v, n] = take(i, a);
      out.um = num(v, a);
      i = n;
      continue;
    }
    if (a === "--ust") {
      out.given.add("ust");
      const [v, n] = take(i, a);
      out.ust = num(v, a, "nonNegative");
      i = n;
      continue;
    }
    if (a === "--step-pct") {
      out.given.add("stepPct");
      const [v, n] = take(i, a);
      out.stepPct = num(v, a);
      i = n;
      continue;
    }
    if (a === "--basis") {
      out.given.add("basis");
      const [v, n] = take(i, a);
      const b = v.trim().toLowerCase();
      if (b === "rated" || b === "额定") out.basis = "rated";
      else if (b === "lowest" || b === "最负" || b === "lowest-tap") out.basis = "lowest";
      else throw new CliError("--basis must be lowest or rated");
      i = n;
      continue;
    }
    if (a === "--k") {
      out.given.add("k");
      const [v, n] = take(i, a);
      out.k = num(v, a);
      i = n;
      continue;
    }
    if (a === "--conn" || a === "--connection") {
      out.given.add("conn");
      const [v, n] = take(i, a);
      const c = v.toUpperCase();
      if (c !== "Y" && c !== "D") throw new CliError(`--conn must be Y or D`);
      out.conn = c;
      i = n;
      continue;
    }
    if (a === "--kind") {
      out.given.add("kind");
      const [v, n] = take(i, a);
      const k = v.toLowerCase();
      if (k === "auto" || k === "autotransformer" || k === "自耦") out.kind = "auto";
      else if (k === "two" || k === "two-winding" || k === "双绕组") {
        out.kind = "two_winding";
      } else throw new CliError(`--kind must be two or auto`);
      i = n;
      continue;
    }
    if (a === "--auto") {
      out.given.add("kind");
      out.kind = "auto";
      continue;
    }
    if (a === "--tap") {
      out.given.add("tap");
      const [v, n] = take(i, a);
      const map: Record<string, TapPoint> = {
        neutral: "neutral",
        line: "line_end",
        "line-end": "line_end",
        mid: "winding_mid",
        middle: "winding_mid",
        junction: "auto_junction",
        "mv-line": "auto_mv_line",
      };
      const t = map[v.toLowerCase()];
      if (!t) throw new CliError(`--tap must be neutral|line|mid|junction|mv-line`);
      out.tap = t;
      i = n;
      continue;
    }
    if (a === "--regulates") {
      out.given.add("regulates");
      const [v, n] = take(i, a);
      const side = v.toLowerCase();
      if (side !== "hv" && side !== "mv") throw new CliError(`--regulates must be hv or mv`);
      out.regulates = side;
      i = n;
      continue;
    }
    if (a === "--winding") {
      out.given.add("winding");
      const [v, n] = take(i, a);
      const w = v.toLowerCase();
      if (w === "star" || w === "y") out.winding = "star";
      else if (w === "delta" || w === "d") out.winding = "delta";
      else throw new CliError(`--winding must be star or delta`);
      i = n;
      continue;
    }
    if (a === "--hv" || a === "--mv" || a === "--earth-um") {
      const key = a === "--hv" ? "hv" : a === "--mv" ? "mv" : "earthUm";
      out.given.add(key);
      const [v, n] = take(i, a);
      out[key] = num(v, a);
      i = n;
      continue;
    }
    if (a === "--reg") {
      out.given.add("reg");
      const [v, n] = take(i, a);
      const r = v.toUpperCase();
      if (r === "W" || r === "REVERSING") out.reg = "reversing";
      else if (r === "G" || r === "COARSE" || r === "COARSE_FINE") {
        out.reg = "coarse_fine";
      } else if (r === "0" || r === "LINEAR") out.reg = "linear";
      else throw new CliError(`--reg must be W, G, or 0`);
      i = n;
      continue;
    }
    if (a === "--pm") {
      out.given.add("pm");
      const [v, n] = take(i, a);
      out.pm = num(v, a);
      // 2026-11-13: --pm 8.5 gave 10181W and --pm 0 printed "±0".
      if (!Number.isInteger(out.pm) || out.pm < 1) {
        throw new CliError("--pm must be a whole number of at least 1");
      }
      i = n;
      continue;
    }
    if (a === "--positions" || a === "--pos") {
      out.given.add("positions");
      const [v, n] = take(i, a);
      out.positions = num(v, a, "nonNegative");
      // 2026-11-04 r2 ORDERS-9: --pos 1 gave tap code 10010 (no regulation).
      if (!Number.isInteger(out.positions) || out.positions < 2) {
        throw new CliError(`${a} must be a whole number of at least 2`);
      }
      i = n;
      continue;
    }
    if (Object.hasOwn(DISTANCE_FLAGS, a)) {
      const key = DISTANCE_FLAGS[a]!;
      out.given.add(key);
      const [v, n] = take(i, a);
      out[key] = num(v, a, "nonNegative");
      i = n;
      continue;
    }
    if (a === "--grade") {
      out.given.add("grade");
      const [v, n] = take(i, a);
      const g = v.toUpperCase();
      if (g !== "AUTO") {
        if (g !== "B" && g !== "C" && g !== "D" && g !== "DE" && g !== "E") {
          throw new CliError("--grade must be auto|B|C|D|DE|E");
        }
        out.grade = g;
      }
      i = n;
      continue;
    }
    if (a === "--structure") {
      out.given.add("structure");
      const [v, n] = take(i, a);
      const s = v.toLowerCase();
      const map: Record<string, StructureKind | "auto"> = {
        auto: "auto",
        combined: "combined",
        compound: "compound",
        cage: "cage",
        drum: "drum",
        组合式: "combined",
        复合式: "compound",
        笼式: "cage",
        鼓式: "drum",
      };
      if (!Object.hasOwn(map, s) && !Object.hasOwn(map, v)) {
        throw new CliError(
          `--structure must be auto|combined|compound|cage|drum`,
        );
      }
      out.structure = map[s] ?? map[v]!;
      i = n;
      continue;
    }
    if (a === "--series") {
      out.given.add("series");
      const [v, n] = take(i, a);
      const r = v.toUpperCase();
      const ok = ["II", "IV", "V", "VI", "VII", "VIII", "AUTO"];
      if (!ok.includes(r)) {
        throw new CliError(`--series must be II|IV|V|VI|VII|VIII`);
      }
      out.series = r === "AUTO" ? "auto" : (r as OctcSeriesChoice);
      i = n;
      continue;
    }
    if (a === "--mount") {
      out.given.add("mount");
      const [v, n] = take(i, a);
      const m = v.toLowerCase().replace("_", "-");
      if (m === "in-tank" || m === "intank") out.mount = "in_tank";
      else if (m === "on-tank" || m === "ontank") out.mount = "on_tank";
      else if (m === "dry" || m === "dry-type") out.mount = "dry_type";
      // 2026-11-04: HWDK used to need the unlisted on-tank --oil route.
      else if (m === "reactor") out.mount = "reactor";
      else throw new CliError(`--mount must be in-tank|on-tank|dry|reactor`);
      i = n;
      continue;
    }
    if (a === "--contact") {
      out.given.add("contact");
      const [v, n] = take(i, a);
      // 2026-11-04 r3 ENGINE-5: an unreadable contact used to be dropped without a word.
      if (!/^\d+\s*[xX×*✕]\s*\d+[A-Ea-e]?$/.test(v.trim())) {
        throw new CliError("--contact must look like 6x5 or 12x11D");
      }
      out.contact = v;
      i = n;
      continue;
    }
    if (a === "--phases") {
      out.given.add("phases");
      const [v, n] = take(i, a);
      const p = v.toUpperCase();
      if (p !== "I" && p !== "II" && p !== "III") {
        throw new CliError(`--phases must be I, II, or III`);
      }
      out.phases = p;
      i = n;
      continue;
    }
    if (a === "--line" || a === "--nameplate") {
      out.given.add("line");
      // 2026-11-04: a pasted line may start with "-" ("- 25 MVA …"); it is
      // still the value, not a flag.
      const v = argv[i + 1];
      if (v == null) throw new CliError(`Missing value for ${a}`);
      lineRaw = v;
      i += 1;
      continue;
    }
    if (a === "--minus") {
      out.given.add("minus");
      const [v, n] = take(i, a);
      const m = num(v, a, "nonNegative");
      if (!(m >= 0) || !Number.isInteger(m)) throw new CliError(`--minus must be a whole number of steps`);
      out.minus = m;
      i = n;
      continue;
    }
    if (a === "--range") {
      const [v, n] = take(i, a);
      rangeRaw = v;
      i = n;
      continue;
    }
    if (a === "--mid") {
      out.given.add("mid");
      const [v, n] = take(i, a);
      if (v !== "1" && v !== "3") throw new CliError(`--mid must be 1 or 3`);
      out.mid = v === "1" ? 1 : 3;
      i = n;
      continue;
    }
    if (a === "--duty") {
      out.given.add("octc");
      const [v, n] = take(i, a);
      const d = v.toLowerCase();
      const had = out.octc;
      if (d === "octc" || d === "off" || d === "detc") out.octc = true;
      else if (d === "oltc" || d === "on") out.octc = false;
      else throw new CliError(`--duty must be oltc or octc`);
      if (had && !out.octc) throw new CliError("--octc conflicts with --duty oltc. Drop one.");
      i = n;
      continue;
    }
    throw unknownFlag(a);
  }
  out.typed = seenFlags;
  dryIsLinear(out, rangeRaw != null);
  if (rangeRaw != null) {
    const r = parseTapRange(rangeRaw);
    if (!r) throw new CliError(`--range must look like +4/-12, +4/-12x1.25% or ±8x1.25%`);
    // 2026-12-18 auto bench: on the --iu path the OS Ust is the step, so a
    // "+2/-14x2.5%" range no longer fails on its percent.
    if (r.stepPercent != null && !out.given.has("stepPct") && out.iu == null) {
      out.stepPct = Math.round(r.stepPercent * 1e6) / 1e4;
      out.given.add("stepPct");
    }
    applyRange(out, r.plus, r.minus);
  }
  if (lineRaw != null) applyTenderLine(out, lineRaw);
  // 2026-11-04 audit D1: `--mva … --imax 334` used to fail "not both".
  // Beside --mva, --imax is the OS Imax; alone it stays the --iu alias.
  if (out.given.has("imaxFlag") && out.mva != null && out.osImax == null) {
    out.osImax = out.iu;
    out.iu = undefined;
    out.given.delete("iu");
    out.given.add("osImax");
  }
  return out;
}

/**
 * A stated +a/−b (--range or --line). 2026-11-04: an uneven W/G range takes
 * the Fig. 3-3 row in the catalogue (+4/−12 → ±8, 10193W; +7/−10 → 10181W) and
 * keeps the real minus steps for the lowest-tap current, also when --pm or
 * --pos picks the diagram. It used to become linear S + 1 positions (17
 * positions put CV2 out of reach) or, beside --pm, size with −8 instead of −12.
 */
function applyRange(out: CliArgs, plus: number, minus: number): void {
  if (out.given.has("range")) return;
  out.given.add("range");
  out.range = { plus, minus };
  if (plus !== minus && !out.given.has("minus")) out.minus = minus;
  // Uneven S ≤ 9 is linear (+2/−6 → 10090) unless --reg says otherwise.
  if (!out.given.has("reg") && defaultRegulationForRange(plus, minus)) out.reg = "linear";
  if (out.given.has("pm") || out.given.has("positions")) return;
  if (plus === minus) {
    out.pm = plus;
    out.given.add("pm");
    return;
  }
  if (out.octc || out.reg === "linear") {
    out.positions = plus + minus + 1;
    out.given.add("positions");
    return;
  }
  const g = geometryForRange(plus, minus, out.reg);
  if (g.plusMinusSteps != null) {
    out.pm = g.plusMinusSteps;
    out.given.add("pm");
  } else {
    out.positions = g.positions;
    out.given.add("positions");
  }
  if (out.mid != null && (g.mid === 1 || g.mid === 3) && out.mid !== g.mid) {
    // --mid 3 on +7/−10 gave 10183W: 15 steps for a 17-step range.
    throw new CliError(
      `--mid ${out.mid} does not fit +${plus}/-${minus}: the Fig. 3-3 row has mid ${g.mid}.`,
    );
  }
  if (out.mid == null && (g.mid === 1 || g.mid === 3)) out.mid = g.mid;
}

/** The dry types are linear only (#175): a dry job with a range and no stated regulation is read as linear. */
function dryIsLinear(out: CliArgs, ranged: boolean): void {
  if (out.mount !== "dry_type" || out.octc || out.given.has("reg") || out.given.has("mid")) return;
  if (!ranged && !out.given.has("pm") && !out.given.has("positions")) return;
  out.reg = "linear";
}

/**
 * Fill the capacity path from a tender line. A flag typed beside --line
 * wins. A field the line only implies (tap point, star winding) is not
 * marked given, so the 假定 block still asks for it. The mapping is
 * tenderLineSettings, shared with the page.
 */
function applyTenderLine(out: CliArgs, raw: string): void {
  let t = parseTenderLine(raw);
  // 2026-12-18 auto bench: "--kind auto" beside a line with no auto sign
  // ("275/√3…/165/√3/20kV single-phase") was read two-winding, so HV and MV
  // stayed empty and the run failed. The stated kind reads the line as auto.
  if (t && t.kind !== "auto" && out.given.has("kind") && out.kind === "auto") {
    t = parseTenderLine(`${raw} autotransformer`) ?? t;
  }
  // 2026-11-07: a line that names only an off-circuit tap changer is OCTC duty.
  if (t?.offCircuitOnly && !out.given.has("octc")) out.octc = true;
  if (t?.dryType && !out.given.has("mount")) out.mount = "dry_type";
  dryIsLinear(out, !!t && !t.assumed.includes("range"));
  if (/(?:第三|三次|三|第3)绕组\s*(?:持续|连续|正常|长期|已|同时|实际|运行中|需|将|仍)?(?:带负荷|带负载|带载|负载运行|接负荷|有负荷)|\btertiary(?:\s+winding)?(?:\s+is)?(?:\s+continuously)?\s+(?:loaded|under load|carries load)\b|(?<!not )\bloaded tertiary\b/i.test(raw)) {
    out.tertiaryLoaded = true;
  }
  const r = t ? tenderLineSettings(t, { octc: out.octc }) : null;
  if (r && !r.ok && r.reason === "auto_needs_mv") {
    throw new CliError(
      `--line reads an autotransformer without both HV and MV kV: ${raw}. Give --hv and --mv.`,
    );
  }
  if (!t || !r || !r.ok) {
    const text = normalizeTenderText(raw);
    const hasMva = /\d\s*(?:MVA|kVA)/i.test(text);
    const hasKv = /\d\s*kV(?!A)/i.test(text);
    const what = !hasMva && !hasKv
      ? "MVA and kV"
      : !hasMva
        ? "the MVA rating"
        : !hasKv
          ? "the kV ratio"
          : "the kV ratio and range";
    throw new CliError(
      `Could not read ${what} from --line: ${raw}. Write it like "25MVA 110±8x1.25%/10.5kV YNd11", or give --mva/--kv (or --hv/--mv) instead.`,
    );
  }
  const s = r.s;
  out.line = t;
  const fill = (key: string, apply: () => void, sure = true) => {
    if (out.given.has(key)) return;
    apply();
    if (sure) out.given.add(key);
  };
  fill("kind", () => (out.kind = s.kind), s.kindStated);
  // Single-phase: 3 × the unit MVA gives the winding current on S/(√3U).
  // 2026-11-04 R4: an MVA the reader had to guess (a "31.500 kVA" thousands misread) is echoed.
  fill("mva", () => (out.mva = s.mva), !t.assumed.includes("mva"));
  if (s.phases) fill("phases", () => (out.phases = s.phases!));
  // Single-phase units stand in their own tanks: III typed for the bank gave
  // one three-phase switch, SHZVIII for three 75 MVA units (2026-12-30).
  if (t.phases === "I" && out.phases !== "I") {
    out.bankPhases = out.phases;
    out.phases = "I";
  }
  if (s.kind === "auto") {
    if (s.hvKv != null) fill("hv", () => (out.hv = s.hvKv!));
    if (s.mvKv != null) fill("mv", () => (out.mv = s.mvKv!));
  } else if (s.tapKv != null) {
    // 2026-11-04 R2: a guessed tapped winding is not a stated --kv; 假定 says so.
    fill("kv", () => (out.kv = s.tapKv!), s.tapKvStated);
    fill("winding", () => (out.winding = s.winding), s.windingStated);
  }
  fill("tap", () => (out.tap = s.tapPoint), s.tapPointStated);
  if (s.regulates) fill("regulates", () => (out.regulates = s.regulates!));
  if (s.octcWinding && s.tapKv != null) out.lineOctcKv = s.tapKv;
  if (s.regulation) fill("reg", () => (out.reg = s.regulation!), s.regulationStated);
  if (s.plus != null && s.minus != null) {
    // 2026-11-04 R3: a range guessed from "21 positions" or "16 steps" was echoed as stated.
    const typed = out.given.has("range") || out.given.has("pm") || out.given.has("positions");
    applyRange(out, s.plus, s.minus);
    if (!typed && !s.octcWinding && t.assumed.includes("range")) out.lineRangeAssumed = true;
  }
  if (s.stepPct != null) fill("stepPct", () => (out.stepPct = s.stepPct!));
  // 2026-11-04 R2: Um from a neutral BIL in the line is read, not typed: not given.
  if (s.earthUm != null) fill("earthUm", () => (out.earthUm = s.earthUm!), false);
}


const CLI_HELP = `oltc — OLTC/OCTC type selection (package: oltc-selector, no prices)

Usage:
  oltc --iu 400 --um 72.5 --conn Y --reg W --pm 8
  oltc --mva 25 --kv 110 --tap neutral --reg W --pm 8
  oltc --mva 16 --kv 22 --tap line --winding star
  oltc --mva 125 --kind auto --hv 225 --mv 115 --tap junction
  oltc --line "125MVA 225±8x1,25%/115/35kV YNa0d11"
  oltc --octc --iu 800 --um 72.5 --conn D --series II --contact 6x5
  oltc --iu 600 --um 72.5 --conn Y --reg W --pm 8 --structure combined

Flags:
  --iu, --imax A     Max through-current (Imax). No safety factor.
                     Beside --mva, --imax means --os-imax.
  --os-imax A        Capacity path: the OS / maker Imax at the lowest tap.
                     Replaces the full-range current, floored at rated I.
                     On a two-winding furnace without --max-overload it is the overload.
  --max-overload A   Furnace or rectifier (--furnace, --rectifier): its maximum overload current
                     where it is given in amps; a multiple goes into --k. Beside --mva or --iu. The switch is sized on it; the short
                     circuit is still worked out without it.
  --zk %                  Transformer impedance: the short-circuit current is worked out and checked
  --sc-ka kA --sc-s s --sc-peak kA
                     Short-circuit current through the switch (In / Zk at the
                     same tap, rms), its duration (3 s unless given) and peak.
                     Not the network fault level.
  --line "text"      (also --nameplate) Tender line: MVA, kV ratio with ±N×x%, vector group.
                     Reads autotransformer from YNa0 / auto / OSFPSZ, delta
                     line end from D, star neutral from Y (asked in 假定).
                     Percent ranges (+0/-30%), single-phase, coarse/fine and
                     linear words are read. Flags given beside it win.
                     --line="…" keeps a line that starts with a dash.
  --mva MVA --kv kV  Capacity path: Imax from rated I, minus steps, --step-pct, --k
                     With --iu, --kv alone gives the winding voltage (220 kV
                     combined-only, 330 kV grade) and Um if omitted.
  --kind two|auto    Transformer kind (--auto = --kind auto). Default two-winding.
  --tap P            Where the OLTC sits: neutral|line|mid (two-winding;
                     mid = middle of the tapped winding, line-end current),
                     junction|mv-line|neutral (autotransformer: series winding,
                     MV end; MV line after the junction; or the neutral end of
                     the common winding). Default neutral; junction with
                     --kind auto. With --mva it replaces --conn.
  --regulates hv|mv  Autotransformer: the voltage the ± range is on (the other
                     stays constant). Default hv; mv with --tap mv-line.
                     Variable flux (neutral; junction mv; mv-line hv): current
                     and Ust are taken at the worst tap.
  --winding star|delta  Tapped winding connection (two-winding). Sets the current
                     formula: star I = S/(√3U), delta I = S/(3U).
  --hv kV --mv kV    Autotransformer HV / MV rated voltage (with --kind auto).
  --earth-um kV      OLTC insulation to earth from the OS or maker (catalogue
                     class). Overrides the rule: line end = winding system,
                     neutral ≤72.5 full else 72.5 assumed, autotransformer = HV
                     (its neutral as any neutral).
  --earth-li kV --earth-ac kV
                     Stated insulation-to-earth LI / AC withstand (kV), checked
                     against each family's own brochure table (e.g. OCTC 72.5 kV
                     is 325 kV LI, HWDK 72.5 kV is 400 kV LI).
  --um kV            Equipment Um (OLTC). With --kv, derived if omitted.
  --ust V            Step voltage. With --mva/--kv/--step-pct, derived if omitted;
                     given, it is the OS figure and a floor (never lowers Ust).
  --across-li kV --across-ac kV
                     Stated across-tap-winding LI / AC withstand (distance a):
                     sets the selector grade (B/C/D/DE/E).
  --b-li kV --b-ac kV
  --a1-li kV --a1-ac kV
  --c1-li kV --c1-ac kV
  --c2-li kV --c2-ac kV
                     Stated LI / AC on the other internal distances. b: between
                     tap windings of different phases (three-phase OLTC and OCTC).
                     c1: change-over (−) contact to take-off terminal. c2: (−)
                     contacts of different phases (OLTC only). The grade is the smallest that covers all of them.
                     b and c2 count on three-phase units, c1 and c2 with W or G.
  --grade B|C|D|DE|E Selector grade picked by hand. Raised, with a note, when it
                     does not cover the stated values. On-load only.
  --step-pct %       Step as percent (1.25 means 1.25%). Capacity path only.
  --basis lowest|rated
                     Current the safety factor multiplies: the lowest-tap current
                     (default) or the rated current. With --iu: what --iu is.
  --k n              Safety factor (default 1.0; 1.2 with --basis rated, same as
                     the web app). With --iu it multiplies --iu.
  --conn Y|D         Switch connection (star point / line end). Default Y.
                     --iu path only. With --mva or --line it is an error: use --tap.
  --reg W|G|0        Reversing / coarse-fine / linear. Default W.
  --pm N             ± steps. Default 8.
  --range +a/-b[xs%] Tap range, e.g. +4/-12x1.25% or ±8x1.25%. W/G takes the Fig. 3-3
                     row (+4/-12 → 10193W); the lowest tap uses −b.
  --minus N          Minus steps for the lowest-tap current (beside --pm/--pos).
  --mid 1|3          Mid positions of the W/G diagram, when Fig. 3-3 has the pair.
  --pos, --positions Linear / OCTC positions.
  --furnace          Arc or ladle furnace transformer: step voltage and step capacity
                     are held to 80 % of the rating. Read from --line too.
  --rectifier        Rectifier transformer: full ratings; the harmonics are for the factory
                     to check. Read from --line too.
  --ester            Transformer filled with ester: vacuum types only on load.
                     Read from --line too.
  --octc             Off-circuit (无载). Default on-load. (--duty octc|oltc is the same.)
  --structure        auto|combined|compound|cage|drum  (组合式/复合式/笼式/鼓式)
  --series           II|IV|V|VI|VII|VIII  OCTC wiring. Default auto is linear IV (Y and D).
  --mount            in-tank|on-tank|dry|reactor. Default in-tank. Reactor is HWDK (vacuum),
                     up to Um 72.5 kV. A higher shunt reactor: leave --mount out,
                     Mvar as --mva, --tap neutral (takes SHZV / CM).
  --oil / --vacuum   Switching medium. Default vacuum (on-load).
  --contact          OCTC contact e.g. 6x5.
  --phases           I|II|III. Default III.
  --json             Machine-readable result (still no prices). Keys: ok, version,
                     model, naming, modelDomestic, modelExport, why, alts, cautions,
                     resolved (the duty as numbers),
                     line, basis, umChoices, assumptions, errors. Errors are JSON too.
  --lang en|zh       Output language (default zh; OLTC_LANG=en also works).
  --naming domestic|export
                     Which name comes first: domestic, as the Chinese brochures
                     print them (VCM, VCV-G, CHVT; default), or export (CM2, CV2,
                     SHZVG). The other name is on the next line.
  --version, -v      Print the version.
  --no-update-check  Skip the check for a newer version on each run. The check only
                     prints a notice on stderr; it never installs anything.
                     OLTC_NO_UPDATE_CHECK=1 or CI=1 also turn it off.
  -h, --help         This text. Also shown when no flag is given.

Every flag with a value also takes --flag=value. A flag that cannot take effect (--series
without --octc, --conn D with --tap neutral, a flag given twice) is an error.
Exit code: 0 a type was found, 1 no type or bad input.

Defaults match the web first paint: on-load, in-tank vacuum, structure auto,
±8 mid-3 reversing. Omitting --octc and --structure auto is minimum-adequate.
`;

/**
 * Where the OLTC sits. An autotransformer defaults to the series/common
 * junction on both paths; a delta winding has no neutral, so
 * `--winding delta` alone means line end.
 */
export function cliTapPoint(args: CliArgs): TapPoint {
  if (args.tap) return args.tap;
  if (args.kind === "auto") return "auto_junction";
  return args.conn === "D" || args.winding === "delta" ? "line_end" : "neutral";
}

/** True when the tap point, not a typed --conn, sets Y/D. */
function tapSetsConnection(args: CliArgs): boolean {
  return (
    args.mva != null ||
    args.tap != null ||
    args.kind === "auto" ||
    args.winding === "delta"
  );
}

/** Y/D the engine actually gets. */
function cliConnection(args: CliArgs): Connection {
  if (!tapSetsConnection(args)) return args.conn;
  return cliTapPoint(args) === "neutral" ? "Y" : "D";
}

const pmGiven = (args: CliArgs): boolean =>
  args.given.has("pm") && args.pm != null && args.pm > 0;

/**
 * W/G ±N and mid. An explicit --pm wins (mid 3, as before); else a
 * brochure position count (--pos 23 → ±10 mid 3, --pos 17 → ±8 mid 1);
 * else the ±8 default. Null: a position count with no Fig. 3-3 row.
 */
function cliPlusMinus(args: CliArgs): { n: number; mid: 1 | 3 } | null {
  // --mid picks the diagram when it is a Fig. 3-3 pair; resolveTapFields
  // falls back to the brochure mid otherwise.
  if (pmGiven(args)) return { n: args.pm!, mid: args.mid ?? 3 };
  if (args.positions != null) {
    const own = args.mid ? lookupByPositions(args.positions, args.mid, args.reg) : null;
    if (own) return { n: own.plusMinus, mid: args.mid! };
    const n = plusMinusFromPositions(args.positions, args.reg);
    if (n == null) return null;
    const mid = lookupByPositions(args.positions, 3, args.reg) ? 3 : 1;
    return { n, mid };
  }
  if (args.given.has("pm")) return null; // --pm 0: no ±N, engine default
  return args.pm != null && args.pm > 0 ? { n: args.pm, mid: args.mid ?? 3 } : null;
}

/**
 * Minus steps for the lowest-tap current. A stated minus (--minus, --range,
 * an uneven --line) wins. Linear / OCTC follow the web range (positions =
 * plus + minus + 1, symmetric): --pos P → (P−1)/2, rounded up; --pm N → N.
 * With no range at all the ±8 default stays.
 */
function cliMinusSteps(args: CliArgs): number {
  if (args.minus != null && args.minus >= 0) return args.minus;
  const fromPositions =
    args.positions != null && args.positions > 1
      ? Math.ceil((args.positions - 1) / 2)
      : null;
  if (args.octc || args.reg === "linear") {
    if (fromPositions != null) return fromPositions;
    if (pmGiven(args)) return args.pm!;
    return 8;
  }
  const pm = cliPlusMinus(args);
  if (pm) return pm.n;
  return fromPositions ?? 8;
}

/** Linear positions: --pos, else 2N+1 from an explicit --pm. */
function cliLinearPositions(args: CliArgs): number | undefined {
  if (args.positions != null) return args.positions;
  if (pmGiven(args)) return Math.round(2 * args.pm! + 1);
  return undefined;
}

/**
 * An autotransformer's typed current with one of its two voltages: the other
 * at 2:1, for the pick and for the page link alike. The one filled in never
 * rules a compound type out by itself, as nobody gave it; where the taps sit
 * in the MV line and only the HV is known, the MV is that of the stated class.
 */
export function loneAutoKv(args: CliArgs): { hv: number; mv: number } | null {
  const { hv, mv } = args, um = args.um ?? args.earthUm;
  if (args.kind !== "auto" || args.mva != null || args.iu == null) return null;
  if (hv != null && hv > 0 && !(mv != null && mv > 0)) {
    const own = um != null && cliTapPoint(args) === "auto_mv_line" ? usualKvOfUm(um) : hv;
    return { hv, mv: own < hv ? own : hv / 2 };
  }
  if (mv != null && mv > 0 && !(hv != null && hv > 0)) {
    if (holdsCompound(mv) && !holdsCompound(2 * mv)) return { hv: mv < 66 ? 66 : mv < 69 ? 69 : 72.5, mv };
    return { hv: mv < 500 ? Math.min(2 * mv, 500) : 2 * mv, mv };
  }
  return null;
}

/** True when the --iu path names the winding voltage (--kv, or --hv/--mv on an auto). */
function iuHasVoltage(args: CliArgs): boolean {
  if (args.mva != null) return false;
  if (args.kind === "auto") {
    return args.hv != null && args.hv > 0 && args.mv != null && args.mv > 0;
  }
  return args.kv != null && args.kv > 0;
}

/**
 * Capacity path: transformer → duty. On the --iu path the same basis with no
 * MVA when the winding voltage is given (as the web form in current mode), so
 * the 220 kV combined-only rule, the 330 kV grade step and the TR practice see
 * the winding. Null on an --iu path with no voltage.
 */
const dutyCache = new WeakMap<CliArgs, DutyBasis | null>();

export function cliDuty(args: CliArgs): DutyBasis | null {
  if (dutyCache.has(args)) return dutyCache.get(args)!;
  const plain = computeCliDuty(args);
  const typed = plain?.ok ? typedOverload(args, plain) : null;
  const d = plain && typed ? withTypedOverload(plain, typed) : plain;
  dutyCache.set(args, d);
  return d;
}

/** An overload beside a typed current, weighed as on the page. */
function typedOverload(args: CliArgs, duty: DutyBasis | null): TypedOverload | null {
  const given = overloadA(args);
  if (!given || args.mva != null || !(args.iu! > 0)) return null;
  const rated = args.basis === "rated", auto = args.kind === "auto";
  return {
    given, times: overloadTimes(args), amps: args.iu!, lowest: (auto ? null : cliFaultAmps(args, duty).lowest) ?? args.iu!,
    basis: rated ? "rated" : "lowest_tap", k: kOf(args) ?? (rated ? 1.2 : 1), auto, noUsual: !isFurnace(args),
  };
}

function computeCliDuty(args: CliArgs): DutyBasis | null {
  if (args.mva == null && !iuHasVoltage(args)) return null;
  const auto = args.kind === "auto";
  if (auto) {
    if (!(args.hv != null && args.hv > 0 && args.mv != null && args.mv > 0)) {
      throw new CliError("--kind auto with --mva needs --hv and --mv");
    }
  } else if (!(args.kv != null && args.kv > 0)) {
    throw new CliError("--mva requires --kv (tap-side rated voltage)");
  }
  const tap = cliTapPoint(args);
  // Legacy --conn D on the capacity path meant a delta winding (I = S/3U).
  const winding: WindingConnection =
    args.winding ?? (tap === "neutral" || args.conn === "Y" ? "star" : "delta");
  const pct =
    args.stepPct != null && args.stepPct > 0 ? args.stepPct / 100 : 0.0125;
  const spec: TransformerSpec = {
    kind: args.kind,
    tapPoint: tap,
    winding,
    phases: args.phases,
    ...(args.line?.phases === "I" && (!args.typed?.has("--mva") || (!args.line.assumed.includes("mva") && !unitMvaClash(args))) ? { singlePhaseMvaScaled: true } : {}),
    mva: args.mva ?? 0,
    tapKv: args.kv ?? 0,
    hvKv: args.hv ?? 0,
    mvKv: args.mv ?? 0,
    minusSteps: cliMinusSteps(args),
    ...(auto && (tap === "neutral" || tap === "auto_junction" || tap === "auto_mv_line")
      ? {
          plusSteps: args.range ? args.range.plus : pmGiven(args) ? args.pm! : cliMinusSteps(args),
          // MV line: the range sits on MV unless HV is said (variable flux).
          regulates: args.regulates ?? (tap === "auto_mv_line" ? "mv" : "hv"),
        }
      : {}),
    stepFraction: pct,
    // 2026-11-04 final ENGINE-12: a defaulted 1.25 % yields to the step --ust implies.
    stepFractionStated: args.given.has("stepPct"),
    // 与网页版首屏一致：容量路径默认不额外加安全系数
    // 2026-12-11 Eric: rated × factor starts at 1.2, the lowest tap at 1.0.
    safetyK: kOf(args)! > 0 ? kOf(args)! : args.basis === "rated" ? 1.2 : 1.0,
    currentBasis: args.basis === "rated" ? "rated" : "lowest_tap",
    ...earthRequirement(args.earthUm || args.um, args.earthLi, args.earthAc, args.octc, args.mount === "reactor"),
    ...(isFurnace(args) ? { furnace: true } : {}),
    ...(isRectifier(args) ? { rectifier: true } : {}),
    ...(args.mva != null && orderMaxA(args)! > 0 ? { statedMaxA: orderMaxA(args) } : {}),
    ...(args.mva != null && overloadA(args)! > 0 ? { overloadA: overloadA(args), overloadTimes: overloadTimes(args) } : {}),
    // --ust used to replace Ust after deriveDuty: basis.stepV disagreed (D3).
    ...(args.ust != null && args.ust > 0 ? { statedStepV: args.ust } : {}),
  };
  // Beside a typed rated current the step voltage is all that says how far the range goes, as on the page:
  // on the default 1.25 % 316 A with 750 V a step came to 351.1 A at the lowest tap for 349.0.
  const implied = args.mva == null && !auto && args.basis === "rated" && args.ust! > 0 && !args.given.has("stepPct") ? stepFractionFor(spec, args.ust!) : null;
  return deriveDuty(implied ? { ...spec, stepFraction: implied } : spec);
}

/**
 * 2026-11-13: flags that used to be dropped without a word. A flag that
 * cannot take effect is an error, so a wrong assumption never hides behind
 * a confident type string.
 */
function checkConflicts(args: CliArgs): void {
  const g = (k: string) => args.given.has(k);
  if (!args.octc) {
    if (g("series")) throw new CliError("--series is off-circuit wiring: add --octc");
    if (g("contact")) throw new CliError("--contact is an off-circuit contact: add --octc");
    if (args.structure === "cage" || args.structure === "drum") {
      throw new CliError(
        `--structure ${args.structure} is off-circuit: add --octc (on-load takes combined or compound)`,
      );
    }
  } else {
    if (g("grade")) throw new CliError("--grade is the on-load selector grade: remove --octc");
    for (const [flag, key] of Object.entries(DISTANCE_FLAGS)) {
      if (key === "bLi" || key === "bAc") continue;
      if (g(key)) throw new CliError(`${flag} is an on-load selector distance: remove --octc`);
    }
    if (args.structure === "combined" || args.structure === "compound") {
      throw new CliError(
        `--structure ${args.structure} is on-load only: with --octc use cage or drum`,
      );
    }
    if (g("medium") && args.vacuum) {
      throw new CliError("--vacuum does not apply with --octc (off-circuit switches do not break current)");
    }
  }
  if (g("medium") && args.oil && args.mount === "dry_type") {
    throw new CliError("--oil does not apply with --mount dry");
  }
  if (g("medium") && args.oil && args.mount === "reactor") {
    throw new CliError("--oil does not apply with --mount reactor (the reactor switch is vacuum)");
  }
  // Both typed: a tap point that --line read does not make a typed --conn an error.
  if (args.typed?.has("--conn") && args.typed.has("--tap") && args.conn === "D" && args.tap === "neutral") {
    throw new CliError("--conn D conflicts with --tap neutral: a neutral tap point is star (Y). Drop one.");
  }
  // 2026-11-14 review: more flags that were dropped or silently overridden.
  const typed = (...flags: string[]) => flags.some((f) => args.typed?.has(f));
  // --mva … --conn D used to swap the current formula to S/(3U) without a word.
  if (typed("--conn", "--connection") && args.mva != null) {
    throw new CliError(
      "--conn does not apply with --mva: the tap point sets Y or D. Use --tap line for a line end, --winding delta for a delta winding.",
    );
  }
  if (typed("--conn", "--connection") && typed("--tap") && args.conn === "Y" && (args.tap === "line_end" || args.tap === "winding_mid")) {
    throw new CliError("--conn Y conflicts with --tap line / mid: a tap point inside the phase is delta (D). Drop one.");
  }
  if (args.kind !== "auto" && (typed("--hv") || typed("--mv"))) {
    throw new CliError("--hv and --mv are autotransformer voltages: add --kind auto (a two-winding transformer takes --kv)");
  }
  if (typed("--regulates") && !(args.kind === "auto" && ["neutral", "auto_junction", "auto_mv_line"].includes(cliTapPoint(args)))) {
    throw new CliError("--regulates is for an autotransformer: add --kind auto --tap neutral|junction|mv-line");
  }
  if (typed("--minus") && args.mva == null) {
    throw new CliError("--minus sets the lowest-tap current on the --mva path; with --iu give the current itself");
  }
  if (typed("--um") && typed("--earth-um") && args.um != null && args.earthUm != null && args.um !== args.earthUm) {
    throw new CliError(`Give --um or --earth-um, not both: ${args.um} and ${args.earthUm} disagree.`);
  }
  if (args.stepPct != null && args.stepPct < 0.1) {
    throw new CliError(`--step-pct is a percent: 1.25 means 1.25 %. ${args.stepPct} is too small.`);
  }
  if (g("pm") && g("positions") && args.pm != null && args.positions != null) {
    // W/G: ±N has a mid-1 and a mid-3 diagram (±9 is 19 or 21 positions), and
    // ±7 G is built on 17. Any of them agrees.
    const wg = () =>
      plusMinusFromPositions(args.positions!, args.reg) === args.pm ||
      ([1, 3] as const).some(
        (mid) =>
          resolveTapFields({ regulation: args.reg, plusMinusSteps: args.pm, midPositions: mid }).positions ===
          args.positions,
      );
    const fromPm = args.octc || args.reg === "linear" ? args.positions === 2 * args.pm + 1 : wg();
    if (!fromPm) {
      throw new CliError(
        `--pm ${args.pm} and --pos ${args.positions} disagree. Give one of them.`,
      );
    }
  }
}

export function cliToSelectInput(args: CliArgs): SelectInput {
  checkConflicts(args);
  const dutyKind: DutyKind = args.octc ? "octc" : "oltc";
  const oil = args.octc || (args.mount !== "reactor" && (args.oil || !args.vacuum));
  const medium: SwitchingMedium = args.mount === "dry_type"
    ? "dry"
    : oil
      ? "oil"
      : "oil_vacuum";

  let iu = args.iu;
  let um = args.um;
  let ust = args.ust ?? 0;

  // Two current sources used to resolve silently in favour of --mva.
  if (args.iu != null && args.mva != null) {
    throw new CliError("Give --iu or --mva/--kv, not both (the OS Imax beside --mva is --os-imax)");
  }
  if (args.osImax != null && args.mva == null) {
    throw new CliError("--os-imax needs --mva/--kv; on the --iu path give the current as --iu");
  }
  if (args.maxOverload != null && !isFurnace(args) && !isRectifier(args)) {
    throw new CliError("--max-overload is the overload of a furnace or rectifier transformer: add --furnace or --rectifier. On any other give the order's largest current as --os-imax");
  }
  if (args.scS != null && args.scKa == null && args.zk == null) {
    throw new CliError("--sc-s is the duration of --sc-ka: give the current too");
  }
  if (args.zk != null && args.kind === "auto") {
    throw new CliError("--zk is for transformers with two separate windings. On an autotransformer the current also depends on the networks: ask the maker for the current through the switch and give it as --sc-ka");
  }
  if (args.k != null && args.k < 1) {
    throw new CliError("--k must be ≥ 1");
  }
  if (args.stepPct != null && args.mva == null) {
    throw new CliError("--step-pct needs --mva/--kv; give --ust on the --iu path");
  }

  const duty = cliDuty(args);
  let conn = args.conn;
  if (duty && args.mva != null) {
    if (!duty.ok) throw new CliError((args.lang === "en" ? duty.errorEn : duty.errorZh) ?? duty.errorEn ?? "Bad transformer data");
    iu = duty.dutyA;
    if (um == null || !(um > 0)) um = duty.umKv;
    // duty.stepV already holds max(derived, --ust).
    if (duty.stepV != null) ust = duty.stepV;
    conn = duty.connection;
  } else {
    // --iu path: --tap, --kind auto (junction) or a delta winding set Y/D.
    // A given --kv only adds the voltage basis; the current stays --iu.
    if (duty && !duty.ok) throw new CliError((args.lang === "en" ? duty.errorEn : duty.errorZh) ?? duty.errorEn ?? "Bad transformer data");
    if (duty && (um == null || !(um > 0))) um = duty.umKv;
    conn = cliConnection(args);
    // 2026-11-13: with no winding voltage --earth-um was dropped. It is the Um.
    if (!duty && args.earthUm != null && args.earthUm > 0) {
      if (um != null && um > 0 && Math.abs(um - args.earthUm) > 0.01) {
        throw new CliError("Give --um or --earth-um, not both, when no winding voltage (--kv) is given");
      }
      um = args.earthUm;
    }
  }

  if (iu == null || !(iu > 0)) {
    throw new CliError("Need --iu (Imax) or --mva plus --kv");
  }
  // 2026-12-12 Eric (#124): a typed current is rated or lowest-tap, and the
  // safety factor works on it as on the capacity path (same as the page).
  const over = typedOverload(args, duty);
  if (over) iu = weighTyped(over).sized.dutyA;
  else if (args.mva == null) iu = typedDutyA(iu, args.basis === "rated" ? "rated" : "lowest_tap", kOf(args));
  if (um == null || !(um > 0)) {
    throw new CliError("Need --um, or --mva/--kv so Um can be derived");
  }

  const fault = cliFaultAmps(args, duty);
  if (args.zk != null && args.scKa == null && fault.lowest == null) {
    throw new CliError("--zk needs the lowest-tap current: give that as --iu, or --kv and --ust beside the rated current");
  }

  // One voltage beside a typed current gives no duty, yet it says what the
  // tap winding regulates, as on the page its link opens.
  const lone = duty || args.octc ? null : loneAutoKv(args);
  const lonePlace = cliTapPoint(args);

  const input: SelectInput = {
    mounting: args.mount,
    medium,
    preferVacuum: !oil && dutyKind === "oltc",
    dutyKind,
    phases: args.phases,
    connection: conn,
    ...(args.kind === "auto" ? { transformerKind: "auto" as const } : {}),
    ...(duty?.combinedOnly || (lone && !holdsCompound(lonePlace === "auto_mv_line" ? lone.mv : lone.hv)) ? { combinedOnly: true } : {}),
    // An autotransformer's neutral sits in the HV winding: its class counts
    // for the 330 kV grade step (2026-12-21: auto neutrals on
    // 330–500 kV take C or D). Junction and MV-line taps have no such winding.
    ...(duty?.ok && (args.kind !== "auto" || cliTapPoint(args) === "neutral") ? { tapWindingKv: duty.umSystemKv } : {}),
    // Current and Um name no winding, yet a switch insulated for 252 kV sits on
    // one of 220 kV or above. The page fills that in, so both pick the same type.
    ...(!duty && args.kind !== "auto" && !args.octc && WINDING_OF_UM[um] ? { tapWindingKv: WINDING_OF_UM[um] } : {}),
    ...(duty?.ok && args.kind === "auto" ? { autoHvKv: duty.umSystemKv } : {}),
    ...(duty?.ok && duty.systemFloorKv ? { systemUmKv: duty.systemFloorKv } : {}),
    ...(lone ? { autoHvKv: lone.hv, ...(lonePlace === "neutral" ? { tapWindingKv: lone.hv } : { systemUmKv: catalogueUmFromRatedKv(lone.mv) }) } : {}),
    // 2026-11-04 r3 ORDERS-11: country practice on the grade (TR 72.5C neutrals).
    throughCurrentA: iu,
    umKv: um,
    stepVoltageV: ust,
    regulation: args.octc ? "linear" : args.reg,
    selectorSize: args.grade ?? "auto",
    ...statedWithstands(args),
    ...shortNeed({ shortKa: args.scKa, shortS: args.scS, shortPeakKa: args.scPeak, zkPct: args.zk }, fault),
    ...(args.scKa || args.scPeak || args.zk ? { shortStated: true } : {}),
    preferStructure: args.structure,
    ...(isFurnace(args) ? { furnace: true } : {}),
    ...(isRectifier(args) ? { rectifier: true } : {}),
    ...(isFurnace(args) || isRectifier(args) ? { overload: overloadA(args) ? "stated" as const : args.mva == null && args.basis !== "rated" ? "typed" as const : "missing" as const } : {}),
    ...(isEster(args) ? { ester: true } : {}),
    mdu: "none",
  };

  if (args.octc) {
    input.octcSeries = args.series ?? "auto";
    if (args.contact) input.octcContact = args.contact;
    if (args.positions != null) input.positions = args.positions;
    else if (args.given.has("pm") && args.pm != null && args.pm > 0) {
      // 只从显式给的 --pm 推档数；pm 的解析默认值 8 是有载的概念，不能偷渡
      input.positions = Math.round(2 * args.pm + 1);
    }
  } else if (args.reg === "linear") {
    const pos = cliLinearPositions(args);
    if (pos != null) input.positions = pos;
  } else {
    // --pos used to lose to the parse default ±8 (--reg G --pos 27 → 10193G).
    const pm = cliPlusMinus(args);
    if (pm) {
      input.plusMinusSteps = pm.n;
      input.midPositions = pm.mid;
    }
    if (args.positions != null) input.positions = args.positions;
    // 10181W / 10183W: no Fig. 3-3 row, so the mid comes from the range or --mid.
    if (args.mid && input.plusMinusSteps == null) input.midPositions = args.mid;
  }

  return input;
}

const MOUNT_ZH: Record<Mounting, string> = {
  in_tank: "箱内",
  on_tank: "箱顶",
  dry_type: "干式",
  // CLI 不接收外置隔室，列上只为 Record 完整性
  external_compartment: "外置隔室",
  reactor: "电抗器",
};

/**
 * High/medium-risk effective inputs, with （默认） on the ones left silent.
 * The web form shows these as visible dropdowns; the CLI must echo them
 * so a wrong assumption never hides inside a confident type string.
 */
/** `family` is the primary's code, so auto wiring echoes what was emitted (WSG on D is II). */
export function assumptionsFromArgs(args: CliArgs, family?: string): string[] {
  // #110 (2026-12-11 Eric): domestic names (VCM, VCV-G, CHVT) are the norm
  // and go unsaid; only an export job is named, as the user asked for it.
  const core = assumptionsCore(args, family);
  return args.naming === "export" ? [...core, "型号按出口"] : core;
}

// A supplied value must not appear as a checked requirement if its
// insulation distance does not exist in this configuration.
function unusedDistances(a: CliArgs): string[] {
  const stated = statedWithstands(a);
  return distances.filter(d =>
    (stated[d.li] || stated[d.pf]) && !applicable(d.id, a.phases !== "I", a.reg === "coarse_fine", a.octc),
  ).map(d => d.id);
}

function assumptionsCore(args: CliArgs, family?: string): string[] {
  const mark = (key: string) => (args.given.has(key) ? "" : "（默认）");
  const items: string[] = [];
  const tapZh: Record<TapPoint, string> = {
    neutral: "中性点",
    line_end: "线端",
    winding_mid: "绕组中部",
    auto_junction: "串联绕组中压端",
    auto_mv_line: "中压出线",
  };
  // 2026-11-04 R4: a delta the --line reader only guessed does not make its line end stated.
  const tapGiven =
    args.given.has("tap") || args.given.has("conn") || (args.winding === "delta" && (args.line == null || args.given.has("winding")));
  if (args.mva != null) {
    const duty = cliDuty(args);
    const tap = cliTapPoint(args);
    items.push(`${args.kind === "auto" ? "自耦变" : "双绕组"}${mark("kind")}`);
    if (!args.given.has("mva")) items.push(`容量 ${args.mva} MVA（默认）`);
    items.push(`开关在${tapZh[tap]}${tapGiven ? "" : "（默认）"}`);
    if (args.kind === "auto" && (tap === "neutral" || tap === "auto_junction" || tap === "auto_mv_line")) {
      const side = args.regulates ?? (tap === "auto_mv_line" ? "mv" : "hv");
      items.push(`调压侧${side === "hv" ? "高压" : "中压"}${mark("regulates")}`);
    }
    if (args.kind !== "auto") {
      const w = args.winding ?? (tap === "neutral" || args.conn === "Y" ? "star" : "delta");
      items.push(`${w === "star" ? "星形" : "角形"}绕组${args.given.has("winding") ? "" : "（默认）"}`);
      // 2026-11-04 R2: a tender line's guessed tapped winding was silent.
      if (args.kv != null && !args.given.has("kv")) items.push(`调压绕组 ${args.kv} kV（默认）`);
    }
    if (args.earthUm != null && !args.given.has("earthUm") && args.line?.neutralBilKv != null) {
      items.push(`对地 Um ${args.earthUm}（招标行中性点 BIL ${args.line.neutralBilKv} kV）`);
    }
    if (duty?.umAssumed && !earthOutOfRange(args)) items.push(`对地 Um ${duty.umKv}（未指定）`);
  } else {
    // Echo the Y/D the engine got, not the --conn default it replaced.
    const conn = cliConnection(args);
    const derived = tapSetsConnection(args);
    items.push(
      `${conn} ${conn === "Y" ? "星点" : "线端"}${derived ? "" : mark("conn")}`,
    );
    if (args.kind === "auto") items.push("自耦变");
    if (derived) {
      items.push(
        `开关在${tapZh[cliTapPoint(args)]}${tapGiven ? "" : "（默认）"}`,
      );
    }
  }
  // --iu 路径：只在给了 --basis / --k 时说一声
  if (args.mva == null && (args.basis != null || args.given.has("k"))) {
    if (args.basis === "rated") items.push(overloadA(args) && !overloadTimes(args) ? "选型电流在额定电流 ×k 和最大过载电流中取大" : "选型电流按额定");
    if (args.given.has("k") || args.basis === "rated") {
      items.push(kSaid(args));
    }
  }
  // 容量路径上 k 和 step-pct 也会静默生效，必须喊出来
  if (args.mva != null) {
    if (args.basis === "rated") items.push((!args.osImax && !args.maxOverload) || overloadTimes(args) ? "选型电流按额定" : overloadA(args) ? "选型电流在额定电流 ×k 和最大过载电流中取大" : "选型电流在额定电流 ×k 和订货表最大电流中取大");
    items.push(
      kSaid(args),
    );
    items.push(
      args.given.has("stepPct") ? `每级 ${args.stepPct}%` : "每级 1.25%（默认）",
    );
    // 2026-11-04: +4/−12 built on 17 positions was sized as ±8; say the
    // lowest tap assumes a symmetric range when no minus was stated.
    if (!args.given.has("minus") && !args.given.has("range")) {
      items.push(`最低档按 −${cliMinusSteps(args)}（未指定）`);
    }
    if (args.lineRangeAssumed && args.range) {
      const { plus, minus } = args.range;
      items.push(`调压范围 ${plus === minus ? `±${plus}` : `+${plus}/−${minus}`}（默认，招标行未写全）`);
    }
    if (args.lineOctcKv != null) {
      // 2026-11-04 R4: a range with no winding of its own takes the OLTC's: say it is a default.
      const guess = args.given.has("kv") ? "" : "默认，";
      items.push(`无载开关取 ${args.lineOctcKv} kV 绕组的范围（${guess}招标行有两个调压范围）`);
    }
  }
  if ((args.earthLi ?? 0) > 0 || (args.earthAc ?? 0) > 0) {
    const parts = [
      (args.earthLi ?? 0) > 0 ? `LI ${args.earthLi}` : "",
      (args.earthAc ?? 0) > 0 ? `AC ${args.earthAc}` : "",
    ].filter(Boolean);
    items.push(`对地耐压 ${parts.join(" / ")} kV`);
  }
  // 2026-11-04 r2 ENGINE-1: echo the across-tap stress; one value alone keeps the Um default grade.
  if (args.given.has("acrossLi") || args.given.has("acrossAc")) {
    const li = args.acrossLi != null && args.acrossLi > 0 ? `LI ${args.acrossLi}` : "LI 未指定";
    const ac = args.acrossAc != null && args.acrossAc > 0 ? `AC ${args.acrossAc}` : "AC 未指定";
    const hasGrade =
      !args.octc &&
      args.mount !== "dry_type" &&
      args.mount !== "reactor" &&
      args.mount !== "on_tank" &&
      args.structure !== "compound";
    const half = hasGrade && li.includes("未指定") !== ac.includes("未指定");
    items.push(`调压绕组首末端 ${li} / ${ac} kV${half ? "（只给一项：等级不低于 Um 默认）" : ""}`);
  }
  const unused = unusedDistances(args);
  for (const [name, li, ac] of [
    ["b", args.bLi, args.bAc],
    ["a1", args.a1Li, args.a1Ac],
    ["c1", args.c1Li, args.c1Ac],
    ["c2", args.c2Li, args.c2Ac],
  ] as const) {
    const parts = [(li ?? 0) > 0 ? `LI ${li}` : "", (ac ?? 0) > 0 ? `AC ${ac}` : ""].filter(Boolean);
    if (parts.length && !unused.includes(name)) items.push(`${name} ${parts.join(" / ")} kV`);
  }
  if (args.grade) items.push(`分接选择器等级=${args.grade}（指定）`);
  const phases = `相数=${args.phases}${mark("phases")}`;
  if (args.octc) {
    if (args.positions != null) {
      items.push(`${args.positions} 档`);
    } else if (args.given.has("pm") && args.pm != null && args.pm > 0) {
      items.push(`${Math.round(2 * args.pm + 1)} 档（由 ±${args.pm} 推）`);
    } else if (!args.given.has("contact")) {
      // 有 --contact 时档数由触头规格决定，不从有载的 ±8 偷
      items.push("档数未指定");
    }
    const s = args.series ?? "auto";
    items.push(
      s === "auto"
        ? `接线=自动（${octcRoman(args.conn, args.contact, undefined, family)}）${mark("series")}`
        : `接线=${s}${mark("series")}`,
    );
    items.push(`${MOUNT_ZH[args.mount]}${mark("mount")}`);
    items.push(phases);
    return items;
  }
  items.push(
    `${
      args.reg === "reversing"
        ? "W 正反调"
        : args.reg === "coarse_fine"
          ? "G 粗细调"
          : "0 线性调"
    }${mark("reg")}`,
  );
  const uneven =
    args.range && args.range.plus !== args.range.minus
      ? `+${args.range.plus}/−${args.range.minus}`
      : null;
  if (args.reg === "linear") {
    items.push(
      args.positions != null
        ? `${args.positions} 档${uneven ? `（${uneven}）` : mark("positions")}`
        : pmGiven(args)
          ? `${cliLinearPositions(args)} 档（由 ±${args.pm} 推）`
          : "档数未指定",
    );
  } else if (uneven) {
    // +4/−12 → ±8 (10193W); +7/−10 → 18 档 (10181W).
    const pm = cliPlusMinus(args);
    items.push(
      `${uneven} 级 → ${args.positions != null && !pmGiven(args) ? `${args.positions} 档` : `±${pm?.n ?? args.pm}`}（最低档按 −${cliMinusSteps(args)}）`,
    );
  } else if (args.positions != null && !args.given.has("pm")) {
    const pm = cliPlusMinus(args);
    items.push(pm ? `${args.positions} 档（±${pm.n}）` : `${args.positions} 档`);
  } else {
    items.push(`±${args.pm ?? 8} 档${mark("pm")}`);
  }
  if (!args.given.has("ust") && args.mva == null) {
    items.push("Ust 未指定（级电压、级容量未校验）");
  }
  items.push(
    `${args.mount !== "reactor" && (args.oil || !args.vacuum) ? "油浸" : "真空"}${mark("medium")}`,
  );
  items.push(`${MOUNT_ZH[args.mount]}${mark("mount")}`);
  items.push(phases);
  return items;
}

/**
 * Defaults nobody questions, and items another line already says. They stay
 * in --json `assumptions`; the text line names only what could change the
 * type (2026-11-14 review: the line ran to twelve items).
 */
const QUIET_ASSUMPTIONS: RegExp[] = [
  /^(双绕组|自耦变)（默认）$/,
  /^(星形|角形)绕组（默认）$/,
  /^k=1\.0（默认）$/,
  /^(真空|油浸)（默认）$/,
  /^相数=.+（默认）$/,
  // The note and the per-class line under the type already say it.
  /^对地 Um [\d.]+（未指定）$/,
  // The engine's own note says the step voltage was not given.
  /^Ust 未指定/,
  new RegExp(`^(${Object.values(MOUNT_ZH).map((m) => m.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|")})（默认）$`),
];

/** The assumed items worth a line of text, without the （默认） mark the title already carries. */
function assumptionsShown(args: CliArgs, family?: string): string[] {
  // Assumed (a default, not stated, guessed from the line) or worked out
  // from another flag (a tap point from --winding, positions from ±N). What
  // the user typed as it stands is not repeated.
  const assumed = (i: string) => i.includes("（默认") || i.includes("未指定") || i.includes("招标行");
  const workedOut = (i: string) =>
    /（由 |（±|→/.test(i) ||
    (i.startsWith("开关在") && !args.given.has("tap")) ||
    (/^[YD] (星点|线端)$/.test(i) && args.mva == null && !args.given.has("conn"));
  return assumptionsFromArgs(args, family)
    .filter((i) => assumed(i) || workedOut(i))
    .filter((i) => !QUIET_ASSUMPTIONS.some((re) => re.test(i)))
    .map((i) => i.replace(/（默认）$/, ""));
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** --lang en: the 假定 items in English (same facts, same order). */
const ASSUMPTION_EN: Array<[RegExp | string, string]> = [
  [/^最低档按 −(\d+)（未指定）$/, "lowest tap at −$1 (not stated)"],
  ["型号按国内", "domestic type names"],
  ["选型电流按额定", "sized on rated current"],
  ["选型电流在额定电流 ×k 和最大过载电流中取大", "sized on the larger of rated current × k and the maximum overload current"],
  ["选型电流在额定电流 ×k 和订货表最大电流中取大", "sized on the larger of rated current × k and the order's maximum current"],
  ["型号按出口", "export type names"],
  ["（默认，招标行未写全）", " (default; the line does not give it all)"],
  ["（默认）", " (default)"],
  ["（未指定）", " (not stated)"],
  ["（待 OS 核对）", " (check the OS)"],
  [/（只给一项：等级不低于 Um 默认）/, " (one value only: grade not below the Um default)"],
  [/^无载开关取 ([\d.]+) kV 绕组的范围（(默认，)?招标行有两个调压范围）$/, "off-circuit range from the $1 kV winding (two ranges on the line)"],
  [/^对地耐压 (.+) kV$/, "earth withstand $1 kV"],
  [/^对地 Um ([\d.]+)（招标行中性点 BIL ([\d.]+) kV）$/, "Um to earth $1 (line neutral BIL $2 kV)"],
  ["Ust 未指定（级电压、级容量未校验）", "Ust not stated (step voltage and capacity not checked)"],
  ["调压侧高压", "range on HV"],
  ["调压侧中压", "range on MV"],
  ["串联绕组中压端", "series winding, MV end"],
  ["中压出线", "MV line"],
  ["开关在中性点", "tap at neutral"],
  ["开关在线端", "tap at line end"],
  ["开关在绕组中部", "tap at mid-winding"],
  ["开关在", "tap at "],
  ["绕组中部", "mid-winding"],
  [/^分接选择器等级=([A-Z]+)\s*（指定）$/, "selector grade=$1 (specified)"],
  ["分接选择器等级=", "selector grade="],
  ["（指定）", " (specified)"],
  ["自耦变", "autotransformer"],
  ["双绕组", "two-winding"],
  [/^容量 /, "power "],
  [/^每级 /, "step "],
  ["星形绕组", "star winding"],
  ["角形绕组", "delta winding"],
  [/^调压绕组首末端 /, "across tap winding "],
  [/^调压绕组 /, "tapped winding "],
  [/^调压范围 /, "range "],
  ["对地 Um", "Um to earth"],
  ["星点", "star point"],
  ["线端", "line end"],
  ["中性点", "neutral"],
  ["相数=", "phases="],
  ["接线=自动", "wiring=auto"],
  ["接线=", "wiring="],
  [/（由 ±([\d.]+) 推）/, " (from ±$1)"],
  [/（最低档按 −(\d+)）/, " (lowest tap at −$1)"],
  ["档数未指定", "positions not stated"],
  [/^±([\d.]+) 档/, "±$1 steps"],
  [/^([+−\-\d/]+) 级 → /, "$1 steps → "],
  [/ 档/g, " positions"],
  ["W 正反调", "W reversing"],
  ["G 粗细调", "G coarse/fine"],
  ["0 线性调", "0 linear"],
  ["油浸", "oil"],
  ["真空", "vacuum"],
  ["箱内", "in tank"],
  ["箱顶", "on tank"],
  ["干式", "dry-type"],
  ["外置隔室", "external compartment"],
  ["电抗器", "reactor"],
  ["未指定", "not stated"],
  ["（", " ("],
  ["）", ")"],
  ["，", ", "],
];

function assumptionEn(item: string): string {
  let s = item;
  for (const [from, to] of ASSUMPTION_EN) s = typeof from === "string" ? s.split(from).join(to) : s.replace(from, to);
  return s;
}

/** +0.1 → "+10%": the tap an autotransformer's neutral-end duty is taken at. */
const signedPct = (x: number): string => `${x < 0 ? "−" : "+"}${Math.round(Math.abs(x) * 10000) / 100}%`;

/** --lang en form of basisLineZh. */
function basisLineEn(d: DutyBasis): string {
  const div = d.currentDivisor === "three" ? "3" : "√3";
  const um =
    d.earthFromTests ? `Um to earth ${d.umKv} (derived)` : d.umRule === "explicit"
      ? `Um to earth ${d.umKv} (stated)`
      : d.umRule === "neutral_assumed" || d.umRule === "neutral_full"
        ? `neutral Um ${d.umKv}`
        : d.junctionUm
          ? `MV ${d.junctionUm.mvKv} kV (class ${d.junctionUm.mvClassKv}, ≥170, ≤HV) → class ${d.umKv}`
          : `${d.umSystemKv} kV system Um ${d.actualUmKv} → class ${d.umKv}`;
  const ust = d.stepV == null ? "" : ` · Ust ${round1(d.stepV)} V`;
  const max = d.maxRule === "stated" ? "OS Imax" : "lowest tap";
  const by = d.sizedOn.current === "overload" ? "the maximum overload" : max;
  const sized = d.overloadTimes && d.sizedOn.current === "overload"
    ? `, overload ×${d.overloadTimes} on ${d.currentBasis === "rated" ? "the rated current" : d.ratedA > 0 ? max : "it"} = ${round1(d.dutyA)} A` :
    d.sizedOn.current === "rated"
      ? `, sized on rated ×${d.safetyK} = ${round1(d.dutyA)} A`
      : d.sizedOn.withK && d.safetyK !== 1
        ? `, ${d.overloadA ? `sized on ${by} ` : ""}×${d.safetyK} = ${round1(d.dutyA)} A`
        : d.overloadA || !d.sizedOn.withK ? `, sized on ${by} = ${round1(d.dutyA)} A` : "";
  // --iu with --kv: the current is typed, only the voltage basis is derived.
  if (!(d.ratedA > 0)) return `${d.typedA ? `I = ${round1(d.typedA)} A as given${sized}` : "Imax as given"} · ${um}`;
  if (d.common) {
    const c = d.common;
    const at = d.maxRule === "stated" ? "OS Imax" : `at the ${signedPct(c.worstTap)} tap`;
    return `I = I_MV − I_HV = ${round1(c.mvA)} − ${round1(c.hvA)} = ${round1(d.ratedA)} A, ${at} ${round1(d.maxA)} A${sized}${ust} · ${um}`;
  }
  return `I = S/(${div}×${d.currentKv} kV) = ${round1(d.ratedA)} A, ${max} ${round1(d.maxA)} A${sized}${ust} · ${um}`;
}

/** One line: where the current, Ust and Um came from. */
function basisLineZh(d: DutyBasis): string {
  const div = d.currentDivisor === "three" ? "3" : "√3";
  const um =
    d.earthFromTests ? `对地 Um ${d.umKv}（推算）` : d.umRule === "explicit"
      ? `对地 Um ${d.umKv}（指定）`
      : d.umRule === "neutral_assumed" || d.umRule === "neutral_full"
        ? `中性点 Um ${d.umKv}`
        : d.junctionUm
          ? `按中压 ${d.junctionUm.mvKv} kV（${d.junctionUm.mvClassKv} 级，不低于 170 且不超高压）→ ${d.umKv} 级`
          : `${d.umSystemKv} kV 系统 Um ${d.actualUmKv} → ${d.umKv} 级`;
  const ust = d.stepV == null ? "" : ` · Ust ${round1(d.stepV)} V`;
  const max = d.maxRule === "stated" ? "OS Imax" : "最低档";
  const by = d.sizedOn.current === "overload" ? "最大过载" : max;
  const sized = d.overloadTimes && d.sizedOn.current === "overload"
    ? `，选型按${d.currentBasis === "rated" ? "额定" : d.ratedA > 0 ? max : "该电流"} × 过载倍数 ${d.overloadTimes} = ${round1(d.dutyA)} A` :
    d.sizedOn.current === "rated"
      ? `，选型按额定 ×${d.safetyK} = ${round1(d.dutyA)} A`
      : d.sizedOn.withK && d.safetyK !== 1
        ? `，${d.overloadA ? `选型按${by} ` : ""}×${d.safetyK} = ${round1(d.dutyA)} A`
        : d.overloadA || !d.sizedOn.withK ? `，选型按${by} = ${round1(d.dutyA)} A` : "";
  if (!(d.ratedA > 0)) return `${d.typedA ? `I = ${round1(d.typedA)} A 按给定值${sized}` : "Imax 按给定值"} · ${um}`;
  if (d.common) {
    const c = d.common;
    const at = d.maxRule === "stated" ? "OS Imax" : `${signedPct(c.worstTap)} 档`;
    return `I = I中压 − I高压 = ${round1(c.mvA)} − ${round1(c.hvA)} = ${round1(d.ratedA)} A，${at} ${round1(d.maxA)} A${sized}${ust} · ${um}`;
  }
  return `I = S/(${div}×${d.currentKv} kV) = ${round1(d.ratedA)} A，${max} ${round1(d.maxA)} A${sized}${ust} · ${um}`;
}

/**
 * The working, one step a line, with the figures put in: rated current,
 * lowest-tap current, selection current, step voltage, step capacity, then
 * each against the type's rating. For the AI selection plugin, so a reader
 * can follow or check every number (2026-12-19 Eric). Not on the web page:
 * its bars already show duty against rating.
 */
/** Keep the reason factual: the lower class can exist but fail LI, AC,
 * internal insulation or another constraint. Several classes may be skipped. */
export function classChangeNote(from: number, to: number, en: boolean, notes: string[]): string | null {
  if (to <= from + 0.01 || notes.some((c) => /stepped up to Um|next class|上一级|下一级|自动提高到/.test(c))) return null;
  return en
    ? `For this duty, stepped up to Um ${to} kV from ${from} kV.`
    : `按本工况要求，开关设备电压已从 ${from} kV 上调至 ${to} kV。`;
}

function earthOutOfRange(args: CliArgs): boolean {
  return !!(args.earthLi || args.earthAc) &&
    minFamilyEarthUm(args.earthLi, args.earthAc, args.octc) == null;
}

/**
 * Notes the CLI adds beside the engine's: a stated Um below the rule, a Um
 * that is not a catalogue class.
 */
/**
 * What special duties need beside the ratings. The type is sized on the figures given; these
 * say what those figures have to be.
 */
const SPECIAL_DUTY_NOTE: Record<"cold", [string, string]> = {
  cold: [
    "Below −25 °C the standard switch and drive do not apply. State the lowest temperature in the order.",
    "低于 −25 ℃ 超出标准开关和电动机构的使用范围，订货时请写明最低温度。",
  ],
};

/** The same lines for a type picked, an existing one checked and the panel read back. */
export function specialDutyNotes(named: SpecialDuty[] | undefined, input: SelectInput, en: boolean): string[] {
  return [...new Set(named ?? [])].flatMap((k) =>
    // Furnace, rectifier and ester are the engine's to say (`dutyNotes`): they depend on the type, and on the form in force rather than on the line.
    k !== "cold" || input.mounting === "dry_type"
      ? [] : [SPECIAL_DUTY_NOTE[k][en ? 0 : 1]]);
}

function cliNotes(
  args: CliArgs | undefined,
  input: SelectInput,
  primaryUmKv: number | null,
  en: boolean,
  engineNotes: string[] = [],
): string[] {
  if (!args) return [];
  const notes: string[] = [];
  const unused = unusedDistances(args).join(" / ");
  if (unused) {
    notes.push(en
      ? `${unused} does not apply to this phase or regulation arrangement and was not checked. Verify the winding diagram.`
      : `当前相数或调压方式不适用 ${unused}，未校验这些耐压值，请核对绕组接线图。`);
  }
  notes.push(...specialDutyNotes(args.line?.specialDuty, input, en));
  if (args.bankPhases) {
    notes.push(en
      ? "Each single-phase transformer takes its own switch; a bank of three needs three."
      : "单相变压器每台配一只开关，三台一组共需 3 只。");
  }
  // 2026-12-31 plugin test: an autotransformer whose line does not say where the switch sits
  // got a type for the series winding, and only the list of assumptions, never shown, said so.
  if (args.kind === "auto" && args.mva && !args.given.has("tap")) {
    notes.push(en
      ? "The switch position is not given; sized at the MV end of the series winding. At the neutral the current, step voltage and type all change: confirm the position first."
      : "没有给出开关位置，按串联绕组中压端计算。如在中性点，电流、级电压和型号都会变，请先确认位置。");
  }
  // One unit's MVA or the bank's: three times the current apart. Quiet where the line leaves no doubt.
  const unit = args.line?.phases === "I" && !args.line.unitMvaStated && !args.typed?.has("--mva") ? args.line.mva : null;
  if (unit) {
    const bank = +(3 * unit).toFixed(1);
    notes.push(en
      ? `Sized for ${+unit.toFixed(2)} MVA per single-phase unit, ${bank} MVA for the bank of three: confirm which of the two the stated capacity is.`
      : `按单台 ${+unit.toFixed(2)} MVA、三台一组共 ${bank} MVA 计算，请核对给出的容量是单台还是总容量。`);
  }
  const duty = cliDuty(args);
  // With a Um alone there is no duty to carry what the overload says.
  const bare = duty ? null : typedOverload(args, null);
  if (bare) notes.push(...weighTyped(bare)[en ? "cautionsEn" : "cautionsZh"]);
  if (duty?.ok && duty.ruleUmKv != null && catalogueClassOfUm(duty.umKv) < duty.ruleUmKv - 0.01) {
    const already = duty.cautionsEn.some((c) => c.startsWith("Specified insulation to earth"));
    if (!already) {
      notes.push(
        en
          ? `Specified insulation to earth (Um ${duty.umKv} kV) is below the ${duty.ruleUmKv} kV class derived from the winding voltage; verify against the order specification.`
          : `填写的开关对地绝缘 ${duty.umKv} kV 低于按绕组电压得出的开关设备电压 ${duty.ruleUmKv} kV，请核对。`,
      );
    }
  }
  const change = primaryUmKv == null ? null : classChangeNote(input.umKv, primaryUmKv, en, engineNotes);
  if (change) notes.push(change);
  return notes;
}

/** The --line read-back, for text and JSON. */
function lineKindLabel(t: TenderLine, en: boolean): string {
  if (t.kind === "auto") return en ? "autotransformer" : "自耦变";
  if (t.voltagesKv.length >= 3) return en ? "three-winding" : "三绕组";
  return en ? "two-winding" : "双绕组";
}

/** What to try next when nothing fits. */
function noTypeHint(args: CliArgs | undefined, en: boolean): string | null {
  if (!args) return null;
  if (args.mount === "dry_type" && !args.octc && args.reg !== "linear" && !args.given.has("mid")) {
    return en
      ? "Dry-type switches stop at 17 positions: try --mid 1 (±8 → 17 positions) or fewer steps."
      : "干式开关最多 17 档：试 --mid 1（±8 为 17 档）或减少级数。";
  }
  return null;
}

/**
 * A loaded tertiary shifts the common-winding current of a neutral tap: only
 * the maker's own maximum sizes it. Every entry asks here (#174).
 */
export function tertiaryNeedsCurrent(args: CliArgs): boolean {
  return !!args.tertiaryLoaded && args.kind === "auto" && !!args.mva && cliTapPoint(args) === "neutral" && !(orderMaxA(args)! > 0);
}

const TERTIARY_NOTE = {
  zh: "第三绕组带载，请提供厂家确认的各档最大通过电流后再选型。",
  en: "The tertiary carries load. Obtain the manufacturer's maximum through-current over all taps before selecting.",
};
const TERTIARY_FURNACE = {
  zh: "第三绕组带载，最大过载电流不能代替厂家确认的各档最大通过电流，请先提供后者。",
  en: "The tertiary carries load, and the maximum overload current cannot stand in for the manufacturer's maximum through-current over all taps. Obtain that first.",
};
export const tertiaryNote = (args: CliArgs) => ((isFurnace(args) || isRectifier(args)) && args.maxOverload ? TERTIARY_FURNACE : TERTIARY_NOTE);

/**
 * A line that gives one single-phase unit's MVA beside a typed total that is
 * not three times it (#173): 100 typed beside "100 MVA single-phase" sized
 * the switch on a third of the current. Null when they agree.
 */
export function unitMvaClash(args: CliArgs): { zh: string; en: string } | null {
  const unit = args.line?.phases === "I" && !args.line.assumed.includes("mva") ? args.line.mva : null;
  if (!unit || !args.mva || !args.typed?.has("--mva")) return null;
  const bank = +(3 * unit).toFixed(3);
  if (Math.abs(args.mva - bank) <= bank * 0.02) return null;
  return {
    zh: `招标行是单台 ${unit} MVA，三相组共 ${bank} MVA，另填的总容量却是 ${args.mva} MVA，请核对容量。`,
    en: `The line gives ${unit} MVA per single-phase unit, ${bank} MVA for the bank, but the total entered is ${args.mva} MVA; verify the capacity.`,
  };
}

/** Lowest rated winding voltage a switch of this Um class is used on, kV. */
const WINDING_OF_UM: Record<number, number> = { 252: 220, 300: 275, 363: 330 };

/** An arc furnace: its largest current is well above the rated one, and the step voltage counts at 80 %. */
export const isFurnace = (args: CliArgs): boolean => !!args.furnace || !!args.line?.specialDuty?.includes("furnace");
/** A rectifier transformer: full ratings, a current with harmonics. */
export const isRectifier = (args: CliArgs): boolean => !!args.rectifier || !!args.line?.specialDuty?.includes("rectifier");
/**
 * The maximum overload current of a furnace or a rectifier. On a furnace with two windings --os-imax still stands for
 * it where --max-overload is not given: agents learned it so.
 */
export const overloadA = (args: CliArgs): number | undefined => {
  const times = overloadTimes(args);
  return times ? overloadAmps(times, overloadBaseA(args)) : statedOverloadA(args);
};
const statedOverloadA = (args: CliArgs): number | undefined =>
  isFurnace(args) ? (args.maxOverload ?? (args.kind === "auto" ? undefined : args.osImax)) : isRectifier(args) ? args.maxOverload : undefined;
/**
 * 过载倍数. On a furnace or a rectifier `k` is the overload itself, as on the page, unless the overload is given in amps.
 * 1 and the default of its basis say nothing of an overload: agents pass them unasked.
 */
export const overloadTimes = (args: CliArgs): number | undefined =>
  (isFurnace(args) || isRectifier(args)) && statedOverloadA(args) == null && saysOverload(args.k, args.basis === "rated" ? "rated" : "lowest_tap") ? args.k : undefined;
/** The safety factor that counts. On a furnace or a rectifier the overload stands in its place; without one it is the default, as on the page. */
const kOf = (args: CliArgs): number | undefined =>
  overloadTimes(args) ? 1 : (isFurnace(args) || isRectifier(args)) && statedOverloadA(args) == null ? undefined : args.k;
/** The factor an answer names is the one it counted, never one that was sent and did not. */
const kSaid = (args: CliArgs): string =>
  args.given.has("k") && kOf(args) != null ? `k=${args.k}` : args.basis === "rated" ? "k=1.2（默认）" : "k=1.0（默认）";
const baseCache = new WeakMap<CliArgs, number>();
/** What the multiple stands on, as on the page (`overloadBaseA` in lib/formState.ts). */
function overloadBaseA(args: CliArgs): number {
  if (!baseCache.has(args)) {
    const d = args.mva != null ? computeCliDuty({ ...args, k: undefined }) : null;
    baseCache.set(args, !d ? args.iu ?? 0 : args.basis === "rated" ? d.ratedA : Math.max(d.maxA, d.calcMaxA));
  }
  return baseCache.get(args)!;
}
/** The largest tap current the order or the transformer maker gives. An overload is none: no tap table holds it. */
export const orderMaxA = (args: CliArgs): number | undefined =>
  isFurnace(args) && args.kind !== "auto" && args.maxOverload == null ? undefined : args.osImax;
/** Filled with natural or synthetic ester. */
export const isEster = (args: CliArgs): boolean => !!args.ester || !!args.line?.specialDuty?.includes("ester");

/** A stated current or step voltage far off the calculated one holds the type, as on the page (#169). */
function selectUnlessHeld(input: SelectInput, args?: CliArgs): SelectOutput & { held?: true } {
  const why = args && (tertiaryNeedsCurrent(args) ? tertiaryNote(args) : unitMvaClash(args));
  if (why) return { ok: false, held: true, results: [], errorsEn: [why.en], errorsZh: [why.zh] };
  if (args && !args.octc && args.mva && (args.osImax || args.ust)) {
    const base = cliDuty({ ...args, osImax: undefined, ust: undefined });
    if (base?.ok && conflictingDuty(base, orderMaxA(args), args.ust, args.given.has("stepPct"), args.kind === "auto")) {
      const note = conflictNote(base, orderMaxA(args), args.ust);
      return { ok: false, held: true, results: [], errorsEn: [note.en], errorsZh: [note.zh] };
    }
  }
  return selectOltc(input, true);
}

export function formatCliText(input: SelectInput, args?: CliArgs): string {
  const out = selectUnlessHeld(input, args);
  const en = args?.lang === "en";
  if (!out.ok || !out.results.length) {
    const hint = noTypeHint(args, en);
    const err =
      [...(en ? out.errorsEn : [...out.errorsZh, ...out.errorsEn]), ...(hint ? [hint] : [])].join("\n") ||
      "No type found.";
    throw new CliError(err);
  }
  const primary = out.results[0]!;
  if (!commercialTypeExists(primary.model)) {
    throw new CliError(`Engine emitted a non-catalogue type: ${primary.model}`);
  }
  const alts = optionsWithInsurance(
    out.results,
    input.throughCurrentA,
    input.stepVoltageV,
    3,
    input,
  );
  const naming: Naming = args?.naming ?? "domestic";
  const nm = (m: string) => displayModel(m, naming);
  const nn = (t: string) => displayNote(t, naming);
  const lines = [
    nm(primary.model),
    ...otherNameLine(primary.model, naming, en),
    nn(
      en
        ? primary.reasonsEn[0] || "Lowest type that meets the duty"
        : primary.reasonsZh[0] || primary.reasonsEn[0] || "最低满足",
    ),
  ];
  const duty = args ? cliDuty(args) : null;
  const note = en ? "Note: " : "注意：";
  for (const w of args ? cliDataWarnings(args) : []) lines.push(`${note}${w}`);
  if (duty?.ok) lines.push(en ? `Basis: ${basisLineEn(duty)}` : `依据：${basisLineZh(duty)}`);
  for (const c of en ? primary.cautionsEn : primary.cautionsZh) lines.push(`${note}${nn(c)}`);
  for (const c of duty ? dutyCautions(duty, primary.umKv)[en ? "en" : "zh"] : []) lines.push(`${note}${nn(c)}`);
  for (const c of cliNotes(args, input, primary.umKv, en, [...primary.cautionsEn, ...primary.cautionsZh])) {
    lines.push(`${note}${c}`);
  }
  const choices = args && duty?.ok ? umChoicesFor(args, input) : [];
  if (choices.length > 1) {
    const list = choices.map((c) => `Um ${c.um} → ${c.model ? nm(c.model) : en ? "none" : "无"}`).join(" · ");
    lines.push(
      en
        ? `By insulation class: ${list} (set it with --earth-um)`
        : `各绝缘等级对应型号：${list}（用 --earth-um 指定）`,
    );
  }
  if (args?.line) {
    const t = args.line;
    const kind = lineKindLabel(t, en);
    const vg = t.vectorGroup ? ` · ${t.vectorGroup}` : en ? " · no vector group" : " · 无联结组";
    lines.push(`${en ? "Line: " : "招标行："}${kind} · ${t.mva} MVA · ${t.voltagesKv.join("/")} kV${vg}`);
    for (const w of t.warnings) lines.push(en ? `Note: line ${w}` : `注意：招标行 ${w}`);
  }
  if (alts.length) {
    lines.push("");
    lines.push(en ? "Other types that cover the duty" : "其他可选");
    for (const a of alts) lines.push(nm(a.model));
  }
  if (args) {
    const shown = assumptionsShown(args, primary.seriesCode);
    if (shown.length) {
      lines.push("");
      lines.push(en ? `Assumed: ${shown.map(assumptionEn).join(" · ")}` : `假定：${shown.join(" · ")}`);
    }
  }
  return lines.join("\n") + "\n";
}

/**
 * The type's other name under it, when it has one: domestic is shown first by
 * default and the export name follows, never asked (2026-12-11 Eric).
 */
function otherNameLine(model: string, naming: Naming, en: boolean): string[] {
  const { modelExport, modelDomestic } = bothNames(model);
  if (modelDomestic == null) return [];
  return naming === "export"
    ? [en ? `Domestic name: ${modelDomestic}` : `国内型号：${modelDomestic}`]
    : [en ? `Export name: ${modelExport}` : `出口型号：${modelExport}`];
}

/** What an alternative has to confirm and the type itself has not (CVT 200 A beside 160 A, #194). */
export function altCautions(
  alts: ModelResult[], primary: ModelResult | null, en: boolean, name: (m: string) => string, note: (t: string) => string,
): { altCautions?: { model: string; cautions: string[] }[] } {
  const of = (r: ModelResult | null) => (en ? r?.cautionsEn : r?.cautionsZh) ?? [];
  const list = alts
    .map((r) => ({ model: name(r.model), cautions: of(r).filter((c) => !of(primary).includes(c)).map(note) }))
    .filter((x) => x.cautions.length);
  return list.length ? { altCautions: list } : {};
}

const ka4 = (n?: number) => (n ? Number(n.toFixed(4)) : null);

/** As the page's: a typed rated current rises over the range only where the step voltage was given with it, or where there is nothing to rise over. */
const cliFaultAmps = (args: CliArgs, duty: DutyBasis | null) =>
  faultAmps(duty?.ok && (args.mva != null || (args.ust ?? 0) > 0) ? duty : null,
    args.mva != null ? undefined : { amps: args.iu ?? 0, rated: args.basis === "rated" && args.minus !== 0 });

/** What looks wrong in the customer's own figures: the same check the page runs, on the flags as typed. */
function cliDataWarnings(args: CliArgs): string[] {
  let duty: DutyBasis | null = null;
  try {
    duty = earthOutOfRange(args) ? null : cliDuty(args);
  } catch {
    /* the error itself says what is missing */
  }
  const own = <T,>(v: T, ...flags: string[]): T | undefined => (flags.some((f) => args.typed?.has(f)) ? v : undefined);
  const d = duty?.ok ? duty : null;
  const tests: WithstandArgs = {};
  for (const { arg } of withstandFields) tests[arg] = args[arg];
  return formatDataWarnings(checkInputSanity({
    kind: args.kind === "auto" ? "auto" : "two_winding",
    mva: own(args.mva, "--mva"),
    hv: own(args.hv, "--hv"),
    mv: own(args.mv, "--mv"),
    kv: own(args.kv, "--kv"),
    iu: args.iu,
    osImax: orderMaxA(args),
    overload: overloadA(args),
    furnace: isFurnace(args),
    furnaceAmps: isFurnace(args) && args.mva == null && args.basis !== "rated" && !overloadA(args),
    rectifier: isRectifier(args),
    rectifierAmps: isRectifier(args) && args.mva == null && args.basis !== "rated" && !overloadA(args),
    ust: own(args.ust, "--ust"),
    pm: own(args.pm, "--pm"),
    plus: own(args.range?.plus, "--range"),
    minus: own(args.minus, "--minus") ?? own(args.range?.minus, "--range"),
    stepPct: own(args.stepPct, "--step-pct"),
    // On a furnace or a rectifier it is the overload, which is checked as one.
    k: overloadTimes(args) ? undefined : own(args.k, "--k"),
    earthUm: own(args.earthUm, "--earth-um") ?? own(args.um, "--um"),
    ...tests,
    octc: args.octc,
    calcRatedA: d?.ratedA || undefined,
    calcMaxA: (d?.furnace || (d && overloadA(args)) ? d.calcMaxA : d?.maxA) || (overloadA(args) ? cliFaultAmps(args, duty).lowest ?? undefined : undefined),
    calcStepV: d?.stepV,
    scKa: args.scKa,
    scPeak: args.scPeak,
    // On an autotransformer the flag itself is refused.
    zk: args.kind === "auto" ? undefined : args.zk,
    fault: cliFaultAmps(args, duty),
  }), args.lang === "en" ? "en" : "zh");
}

export function formatCliJson(input: SelectInput, args?: CliArgs): string {
  const out = selectUnlessHeld(input, args);
  const primary = out.results[0] ?? null;
  // Same gate as the text output.
  if (primary && !commercialTypeExists(primary.model)) {
    throw new CliError(`Engine emitted a non-catalogue type: ${primary.model}`);
  }
  const alts = optionsWithInsurance(
    out.results,
    input.throughCurrentA,
    input.stepVoltageV,
    3,
    input,
  );
  const en = args?.lang === "en";
  const naming: Naming = args?.naming ?? "domestic";
  const nm = (m: string) => displayModel(m, naming);
  const nn = (t: string) => displayNote(t, naming);
  const dutyJ = args && !earthOutOfRange(args) ? cliDuty(args) : null;
  const stepNote = dutyJ && primary ? autoStepNote(dutyJ, primary, input.throughCurrentA) : null;
  const hint = out.ok ? null : noTypeHint(args, en);
  const payload = {
    ok: out.ok && primary != null,
    version: APP_VERSION,
    model: primary ? nm(primary.model) : null,
    naming,
    // Both names, always: an export job may still use the domestic one,
    // so the reader picks (2026-12-11 Eric). modelDomestic is null for a
    // family with one name.
    ...(primary ? bothNames(primary.model) : { modelExport: null, modelDomestic: null }),
    why: (() => {
      const w = en ? (primary?.reasonsEn[0] ?? null) : (primary?.reasonsZh[0] ?? primary?.reasonsEn[0] ?? null);
      return w == null ? null : nn(w);
    })(),
    alts: alts.map((r) => nm(r.model)),
    ...altCautions(alts, primary, en, nm, nn),
    ...(args && cliDataWarnings(args).length ? { dataWarnings: cliDataWarnings(args) } : {}),
    cautions: (en
      ? [...(primary?.cautionsEn ?? []), ...(dutyJ ? dutyCautions(dutyJ, primary?.umKv).en : []), ...(stepNote ? [stepNote.en] : []), ...cliNotes(args, input, primary?.umKv ?? null, true, primary?.cautionsEn)]
      : [...(primary?.cautionsZh ?? []), ...(dutyJ ? dutyCautions(dutyJ, primary?.umKv).zh : []), ...(stepNote ? [stepNote.zh] : []), ...cliNotes(args, input, primary?.umKv ?? null, false, primary?.cautionsZh)]
    ).map(nn),
    // What the engine was asked, as numbers: no prose to parse.
    resolved: {
      dutyKind: input.dutyKind,
      throughCurrentA: Number(input.throughCurrentA.toFixed(4)),
      umKv: input.umKv,
      stepVoltageV: round1(input.stepVoltageV),
      connection: input.connection,
      phases: input.phases,
      regulation: input.regulation,
      plusMinusSteps: input.plusMinusSteps ?? null,
      positions: input.positions ?? null,
      mounting: input.mounting,
      medium: input.medium,
      // Held to 80 % of the step ratings; vacuum types only.
      ...(input.furnace ? { furnace: true } : {}),
      ...(input.rectifier ? { rectifier: true } : {}),
      ...(input.ester ? { ester: true } : {}),
      // The short circuit it was sized on, and where that came from.
      ...(input.shortKa || input.shortPeakKa
        ? { shortCircuit: { kA: ka4(input.shortKa), seconds: input.shortS ?? null, peakKa: ka4(input.shortPeakKa), impedancePct: input.shortFrom?.zkPct ?? null } }
        : {}),
    },
    line: args?.line
      ? {
          kind: lineKindLabel(args.line, true),
          mva: args.line.mva,
          voltagesKv: args.line.voltagesKv,
          vectorGroup: args.line.vectorGroup ?? null,
          warnings: args.line.warnings,
        }
      : null,
    basis: (() => {
      const d = dutyJ;
      return d?.ok
        ? {
            connection: d.connection,
            ratedA: d.ratedA > 0 ? round1(d.ratedA) : null,
            maxA: d.maxA > 0 ? round1(d.maxA) : null,
            maxRule: d.maxRule,
            ...(d.overloadA ? { overloadA: round1(d.overloadA) } : {}),
            ...(d.overloadTimes ? { overloadTimes: d.overloadTimes } : {}),
            sizedOn: d.sizedOn.current,
            currentBasis: d.currentBasis,
            safetyK: d.safetyK,
            dutyA: d.dutyA > 0 ? round1(d.dutyA) : null,
            stepV: d.stepV == null ? null : round1(d.stepV),
            umSystemKv: d.umSystemKv,
            actualUmKv: d.actualUmKv,
            umKv: d.umKv,
            umRule: d.umRule,
            ...(d.earthFromTests ? { earthFromTests: d.earthFromTests } : {}),
            umAssumed: d.umAssumed,
            ...(d.common
              ? {
                  common: {
                    regulates: d.common.regulates,
                    hvA: round1(d.common.hvA),
                    mvA: round1(d.common.mvA),
                    worstTapPct: Math.round(d.common.worstTap * 10000) / 100,
                    fluxPct: Math.round(d.common.fluxFactor * 1000) / 10,
                  },
                }
              : {}),
          }
        : null;
    })(),
    formulas: formulaLines(dutyJ, input, primary, en),
    umChoices: args && dutyJ && !out.held ? umChoicesFor(args, input).map((c) => ({ ...c, model: c.model ? nm(c.model) : null })) : [],
    assumptions: args
      ? assumptionsFromArgs(args, primary?.seriesCode).map((a) => (en ? assumptionEn(a) : a))
      : [],
    // Same lines as the text output: Chinese then English, or English alone.
    // The names follow the answer's, as on the page: a Chinese refusal said SHZVG.
    errors: [...(en ? out.errorsEn : [...out.errorsZh, ...out.errorsEn]), ...(hint ? [hint] : [])].map(nn),
  };
  return JSON.stringify(payload, null, 2) + "\n";
}

/** The primary type at each open Um class (empty when Um is settled). */
function umChoicesFor(
  args: CliArgs,
  input: SelectInput,
): Array<{ um: number; model: string | null }> {
  const d = cliDuty(args);
  if (!d?.ok) return [];
  const tap = cliTapPoint(args);
  const spec = {
    kind: args.kind,
    tapPoint: tap,
    winding: args.winding ?? (tap === "neutral" ? "star" : "delta"),
    mva: args.mva ?? 0,
    tapKv: args.kv ?? 0,
    hvKv: args.hv ?? 0,
    mvKv: args.mv ?? 0,
    minusSteps: 0,
    stepFraction: null,
    safetyK: 1,
  } as const;
  return umChoices(d, spec).map((um) => ({
    um,
    model: selectOltc({ ...input, umKv: um }).results[0]?.model ?? null,
  }));
}

/** Exit codes: 0 a type was found (or help / version), 1 no type or bad input. */
export function runCli(
  argv: string[],
  io: { stdout: (s: string) => void; stderr: (s: string) => void } = {
    stdout: (s) => process.stdout.write(s),
    stderr: (s) => process.stderr.write(s),
  },
): number {
  // The value of --line may itself be "-h"; anything else asking for help gets it.
  const asksHelp = argv.some(
    (a, i) => (a === "-h" || a === "--help") && argv[i - 1] !== "--line" && argv[i - 1] !== "--nameplate",
  );
  const selecting = argv.filter((a) => a !== "--no-update-check");
  if (asksHelp || selecting.length === 0) {
    io.stdout(CLI_HELP);
    return 0;
  }
  const wantsJson = argv.includes("--json");
  // Known before parsing, so a parse error is in the right language too.
  const langAt = argv.findIndex((a) => a === "--lang" || a.startsWith("--lang="));
  const langArg = langAt < 0 ? undefined : argv[langAt]!.includes("=") ? argv[langAt]!.split("=")[1] : argv[langAt + 1];
  const envLang = typeof process !== "undefined" ? process.env?.OLTC_LANG : undefined;
  const lang: "en" | "zh" = (langArg ?? envLang ?? "zh").toLowerCase() === "en" ? "en" : "zh";
  let args: CliArgs | undefined;
  try {
    args = parseCliArgs(argv);
    if (args.version) {
      io.stdout(
        wantsJson
          ? JSON.stringify({ ok: true, version: APP_VERSION }, null, 2) + "\n"
          : `oltc-selector ${APP_VERSION}\n`,
      );
      return 0;
    }
    const input = cliToSelectInput(args);
    if (args.json) {
      const text = formatCliJson(input, args);
      io.stdout(text);
      return (JSON.parse(text) as { ok: boolean }).ok ? 0 : 1;
    }
    io.stdout(formatCliText(input, args));
    return 0;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    // Chinese output: the Chinese line, then the English one. English: as thrown.
    const lines = cliErrorLines(msg, lang);
    // 2026-11-13: under --json an error is JSON too, so a caller never parses
    // prose. 2026-11-14: and nothing goes to stderr then, as when no type fits.
    if (wantsJson) {
      const dataWarnings = args ? cliDataWarnings(args) : [];
      io.stdout(JSON.stringify({ ok: false, version: APP_VERSION, model: null, ...(dataWarnings.length ? { dataWarnings } : {}), errors: lines }, null, 2) + "\n");
      return 1;
    }
    io.stderr(lines.join("\n") + "\n");
    return 1;
  }
}
