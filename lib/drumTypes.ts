/**
 * Drum off-circuit types (WDG / WLG / WSG) as the drum
 * brochure's dimension tables print them, English and 2021 Chinese edition.
 *
 * How a drum is judged (#171):
 *  1. A row here covers its wiring, contact, leads, current and Um: the type exists.
 *  2. It is also in DRUM_LISTED: offered as it is. Otherwise the caution asks the
 *     factory to confirm, because the brochure alone does not prove it is made.
 *  3. No row: no type, and the limit it misses is named. A figure in the summary
 *     table (VI "up to 40.5 kV") does not replace a row (VI is drawn at 12 kV only).
 */
import { ratingCoversDuty, SERIES } from "./catalog";
import { formatUmKv } from "./deriveUm";
import { DRUM_LIST_ROWS } from "./listIndex";
import { isTwoPosition, normOctcContact, octcContactPositions, octcPositionsAsked, octcRoman, requiredCage } from "./octcRules";
import { parseTypeString } from "./parseType";
import type { SelectInput, SeriesDef } from "./types";

type Lead = "A" | "B" | "C";
type DrumRow = {
  family: "WDG" | "WLG" | "WSG";
  roman: string;
  contact: string;
  lead: Lead;
  amps: [number, number];
  ums: readonly number[];
  /** Drawn for this connection only. */
  only?: "Y" | "D";
};

const AMPS = [250, 300, 400, 500, 600, 800, 1000, 1250, 1600, 2000];
const LOW = [12, 40.5] as const;
const ALL = [12, 40.5, 72.5, 126] as const;
const WITH_252 = [...ALL, 252] as const;

/** One- and two-phase drums share their drawings (App. 1–9). */
const PAIR: Array<Omit<DrumRow, "family" | "lead">> = [
  { roman: "IV", contact: "5x5", amps: [250, 2000], ums: ALL },
  { roman: "V", contact: "6x5", amps: [250, 2000], ums: ALL },
  { roman: "V", contact: "8x7", amps: [250, 2000], ums: ALL },
  { roman: "V", contact: "4x3", amps: [250, 2000], ums: ALL },
  { roman: "VI", contact: "3x2", amps: [250, 1000], ums: [12] },
  { roman: "VII", contact: "6x5", amps: [250, 1000], ums: ALL },
  { roman: "VII", contact: "8x7", amps: [250, 1000], ums: ALL },
  { roman: "VII", contact: "4x3", amps: [250, 1000], ums: ALL },
  { roman: "VIII", contact: "3x2", amps: [250, 1000], ums: LOW },
  // The Chinese edition writes 4×2 up to 300 A and 3×2 above; never swap them unasked.
  { roman: "VIII", contact: "4x2", amps: [250, 300], ums: LOW },
  { roman: "II", contact: "4x5", amps: [250, 1600], ums: ALL },
  // App. 6-1, 10-1, 19-1, 20-1 and 25-1 of the Chinese edition: seven positions on delta only.
  { roman: "II", contact: "5x7", amps: [250, 1600], ums: ALL, only: "D" },
];

const DRUM_ROWS: DrumRow[] = [
  ...(["WDG", "WLG"] as const).flatMap((family) => PAIR.map((r) => ({ ...r, family, lead: "A" as const }))),
  // Not drawn, but on the catalogue list: the one 4×2 above 300 A.
  { family: "WLG", roman: "VIII", contact: "4x2", lead: "A", amps: [800, 800], ums: [40.5] },
  { family: "WDG", roman: "IV", contact: "5x5", lead: "B", amps: [250, 2000], ums: WITH_252 },
  { family: "WDG", roman: "V", contact: "6x5", lead: "B", amps: [250, 2000], ums: WITH_252 },
  { family: "WSG", roman: "IV", contact: "5x5", lead: "A", amps: [250, 1000], ums: ALL },
  { family: "WSG", roman: "V", contact: "6x5", lead: "A", amps: [250, 1000], ums: ALL },
  { family: "WSG", roman: "II", contact: "4x5", lead: "A", amps: [250, 1000], ums: ALL },
  { family: "WSG", roman: "II", contact: "5x7", lead: "A", amps: [250, 1000], ums: ALL, only: "D" },
  ...["4x5", "5x7"].flatMap((contact): DrumRow[] => [
    { family: "WSG", roman: "II", contact, lead: "C", amps: [400, 1600], ums: LOW, only: "Y" },
    { family: "WSG", roman: "II", contact, lead: "C", amps: [400, 600], ums: [72.5, 126], only: "Y" },
  ]),
];

/** Type names the catalogue list holds, beside DRUM_LIST_ROWS: "family roman um contact" and its currents. */
const LISTED: Record<string, number[]> = {
  "WDG IV 40.5 5x5A": [250, 1250],
  "WDG IV 72.5 5x5A": [600, 1600, 2000],
  "WDG IV 72.5 5x5B": [400, 1250],
  "WDG IV 252 5x5B": [400, 600],
  "WDG V 40.5 6x5A": [250, 400, 600, 800, 1000, 1250, 2000],
  "WDG V 72.5 6x5A": [600],
  "WDG V 126 6x5A": [250, 400, 600, 800, 1250],
  "WDG V 40.5 6x5B": [400, 600, 1000, 1250],
  "WDG V 72.5 6x5B": [1000, 1250, 1600],
  "WDG V 126 6x5B": [250, 300, 400, 600, 800, 2000],
  "WDG V 252 6x5B": [250, 300, 400, 600, 800, 1000, 1250, 1600],
  "WDG II 40.5 4x5A": [800, 1000, 1250, 1600],
  "WDG II 72.5 4x5A": [600],
  "WLG II 40.5 4x5A": [800, 1000, 1250, 1600],
  "WLG II 72.5 4x5A": [600],
  "WLG IV 40.5 5x5A": [250],
  "WLG IV 72.5 5x5A": [400],
  "WLG V 40.5 6x5A": [250, 400, 800, 1000, 1250],
  "WLG V 72.5 6x5A": [600],
  "WLG V 126 6x5A": [250, 600, 800],
};

type Parsed = NonNullable<ReturnType<typeof parseTypeString>>;

const rowOf = (p: Parsed): DrumRow | undefined =>
  DRUM_ROWS.find((r) =>
    r.family === p.family && r.roman === p.phases && r.contact === p.tapCode && r.lead === p.selectorSize &&
    AMPS.includes(p.currentA) && p.currentA >= r.amps[0] && p.currentA <= r.amps[1] && r.ums.includes(p.umKv) &&
    // WDG and WLG write Y on a reversing drum only; without a letter it is the delta one.
    (r.roman === "II" || r.family === "WSG" ? !r.only || r.only === (p.connection || "D") : !p.connection));

/** The brochure draws this drum type. */
export function drumDrawn(model: string): boolean {
  const p = parseTypeString(model);
  return !!p && !!rowOf(p);
}

/** Drawn in the brochure, but in no list of types: the factory confirms it. WSG with leads A is the usual one, except 5×7. */
export function drumUnlisted(model: string): boolean {
  const p = parseTypeString(model);
  if (!p || !rowOf(p) || (p.family === "WSG" && p.selectorSize === "A" && p.tapCode !== "5x7")) return false;
  const one = `${p.family}${p.phases}-${p.currentA}/${p.umKv}-${p.tapCode}${p.selectorSize}`;
  return !(DRUM_LIST_ROWS as readonly string[]).includes(one) &&
    !LISTED[`${p.family} ${p.phases} ${p.umKv} ${p.tapCode}${p.selectorSize}`]?.includes(p.currentA);
}

const connOf = (input: SelectInput): "Y" | "D" => (input.connection === "D" ? "D" : "Y");

/** Which drum family the phases and leads call for; null when the brochure rows give no arrangement. */
function familyFor(input: SelectInput): DrumRow["family"] | null {
  const lead = requiredCage(input.octcContact);
  if (lead && !["A", "B", "C"].includes(lead)) return null;
  if (input.phases === "I") return "WDG";
  if (input.phases === "II") return lead === "B" ? "WDG" : "WLG";
  if (lead === "B") return connOf(input) === "Y" ? "WDG" : null;
  // Three single-phase drums, as listed, sit at a star point in IV or V, and go above what WSG does.
  const roman = romanFor(input, "WSG");
  return lead !== "C" && connOf(input) === "Y" && (roman === "IV" || roman === "V") ? "WDG" : "WSG";
}

const romanFor = (input: SelectInput, family: string): string =>
  octcRoman(connOf(input), input.octcContact, input.octcSeries, family);

/** The family with every current and Um its drawings cover, for a drum that is asked for. */
export function drumSeriesFor(input: SelectInput): SeriesDef[] {
  const family = familyFor(input);
  const s = SERIES.find((x) => x.code === family);
  if (!s) return [];
  const rows = DRUM_ROWS.filter((r) => r.family === family);
  const phase = family === "WDG" ? "I" : family === "WLG" ? "II" : "III";
  return [{
    ...s,
    currents: { [phase]: AMPS.filter((a) => rows.some((r) => a >= r.amps[0] && a <= r.amps[1])) },
    umKv: WITH_252.filter((u) => rows.some((r) => r.ums.includes(u))),
    connections: ["Y", "D"],
    maxPositionsLinear: 7,
    maxPositionsWithChangeOver: 7,
  }];
}

function rowsFor(input: SelectInput, family: string): DrumRow[] {
  const roman = romanFor(input, family);
  const lead = requiredCage(input.octcContact);
  const contact = normOctcContact(input.octcContact);
  return DRUM_ROWS.filter((r) => r.family === family && r.roman === roman && (!lead || r.lead === lead) &&
    (contact ? r.contact === contact : r.contact !== "4x3"));
}

/** Contact and lead letter for one current and Um: least positions first. */
export function drumContactFor(input: SelectInput, family: string, currentA: number, um: number): { contact: string; lead: Lead } | null {
  const asked = octcPositionsAsked(input) ?? 0;
  const conn = connOf(input);
  return rowsFor(input, family)
    .filter((r) => (!r.only || r.only === conn) && currentA >= r.amps[0] && currentA <= r.amps[1] &&
      r.ums.includes(um) && octcContactPositions(r.contact) >= asked)
    .sort((a, b) => octcContactPositions(a.contact) - octcContactPositions(b.contact))[0] ?? null;
}

/** Why the brochure has no such drum: "drawn" when it does, null when the request names too little to say. */
export function drumRefusal(input: SelectInput): { en: string; zh: string } | "drawn" | null {
  const lead = requiredCage(input.octcContact);
  if (input.phases === "III" && lead === "B" && input.connection === "D") return {
    en: "Lead arrangement B is made as single-phase WDG only. For three phases on delta, confirm the arrangement with the factory from the wiring diagram.",
    zh: "B 型引线只有单相 WDG。三相角接（D）怎么配台，请按接线图向厂家确认。",
  };
  const wired = romanFor(input, "WDG");
  if (input.phases === "III" && ["VI", "VII", "VIII"].includes(wired)) return {
    en: `Three-phase WSG is made with wiring II, IV and V only. ${wired} takes single- and two-phase drums (WDG, WLG); confirm the arrangement with the factory from the wiring diagram.`,
    zh: `三相 WSG 只有 II、IV、V 接线，${wired} 要用单相和两相鼓式（WDG、WLG）配台，请按接线图向厂家确认。`,
  };
  const family = familyFor(input);
  if (!family) return null;
  const roman = romanFor(input, family);
  const typed = normOctcContact(input.octcContact);
  const conn = connOf(input);
  const code = `${family} ${roman}`;
  const name = (r: DrumRow) => `${r.contact}${r.lead}`;
  const names = (rows: DrumRow[]) => [...new Set(rows.map(name))].join(" / ");
  const wiring = DRUM_ROWS.filter((r) => r.family === family && r.roman === roman);
  const own = rowsFor(input, family);
  if (!own.length) {
    const asked = typed ? `${typed}${lead ?? ""}` : `${lead ?? ""}`;
    const here = names(wiring.filter((r) => !r.only || r.only === conn));
    return here
      ? { en: `${code} is made with ${here}, not ${asked}.`, zh: `${code} 的触头只有 ${here}，没有 ${asked}。` }
      : { en: `The brochure has no ${code} with lead arrangement ${lead}.`, zh: `${lead} 型引线没有 ${code}。` };
  }
  const made = own.filter((r) => !r.only || r.only === conn);
  if (!made.length) {
    const [only, at] = own[0]!.only === "D"
      ? [["delta (D)", "star (Y)"], ["角接（D）", "星接（Y）"]]
      : [["star (Y)", "delta (D)"], ["星接（Y）", "角接（D）"]];
    const here = names(wiring.filter((r) => r.lead === own[0]!.lead && (!r.only || r.only === conn)));
    return {
      en: `${code} contact ${names(own)} is for ${only[0]} only${here ? `; ${only[1]} takes ${here}` : ""}.`,
      zh: `${code} 的 ${names(own)} 只用于${at[0]}${here ? `，${at[1]}为 ${here}` : ""}。`,
    };
  }
  const asked = octcPositionsAsked(input) ?? 0;
  const enough = made.filter((r) => octcContactPositions(r.contact) >= asked);
  if (!enough.length) {
    if (isTwoPosition(roman)) return {
      en: `Wiring ${roman} (${roman === "VI" ? "Y-D" : "series-parallel"}) has 2 positions; ${asked} requested.`,
      zh: `${roman} ${roman === "VI" ? "Y-D 转换" : "串并联"}开关只有 2 个工作位置，要求 ${asked} 个。`,
    };
    const most = Math.max(...made.map((r) => octcContactPositions(r.contact)));
    const more = roman === "II" && conn === "Y"
      ? [" The 5x7A is for delta (D) only.", "5x7A 只用于角接（D）。"]
      : roman === "IV" && input.phases !== "III" ? [" Wirings V and VII reach 7.", "V、VII 接线可到 7 档。"] : ["", ""];
    return {
      en: `${code} ${names(made)} has ${most} positions; ${asked} are needed.${more[0]}`,
      zh: `${code} ${names(made)} 有 ${most} 档，需要 ${asked} 档。${more[1]}`,
    };
  }
  const covers = (r: DrumRow) => ratingCoversDuty(input.throughCurrentA, r.amps[1]) && Math.max(...r.ums) >= input.umKv - 0.1;
  if (enough.some(covers)) return "drawn";
  const other = names(wiring.filter((r) => (!r.only || r.only === conn) && octcContactPositions(r.contact) >= asked && covers(r)));
  const en = other ? ` The brochure gives ${other} for this duty.` : " Confirm a larger one with the factory.";
  const zh = other ? `此工况样本为 ${other}。` : "更大的规格须厂家确认。";
  const atUm = enough.filter((r) => Math.max(...r.ums) >= input.umKv - 0.1);
  if (!atUm.length) {
    const top = formatUmKv(Math.max(...enough.flatMap((r) => r.ums)));
    return {
      en: `${code} ${names(enough)} goes up to Um ${top} kV; ${formatUmKv(input.umKv)} kV is needed.${en}`,
      zh: `${code} ${names(enough)} 最高 ${top} kV，需要 ${formatUmKv(input.umKv)} kV。${zh}`,
    };
  }
  const most = Math.max(...atUm.map((r) => r.amps[1]));
  const need = Math.round(input.throughCurrentA) > most ? Math.round(input.throughCurrentA) : Number(input.throughCurrentA.toPrecision(12));
  return {
    en: `${code} ${names(atUm)} at Um ${formatUmKv(input.umKv)} kV goes up to ${most} A; ${need} A is needed.${en}`,
    zh: `${code} ${names(atUm)} 在 ${formatUmKv(input.umKv)} kV 最大 ${most} A，需要 ${need} A。${zh}`,
  };
}
