import data from "./listIndex.data.json";
import { parseTypeString } from "./parseType";

type OctcRow = {
  family: string;
  phases: string;
  currentA: number;
  connection: string;
  umKv: number;
  selectorSize: string;
  tapCode: string;
  listKey: string;
};

type IndexFile = {
  source: string;
  generatedOn: string;
  keyCount: number;
  keys: string[];
  octc: OctcRow[];
};

const file = data as IndexFile;

export const LIST_INDEX_META = {
  source: file.source,
  generatedOn: file.generatedOn,
  keyCount: file.keyCount,
};

const KEYS = new Set(file.keys);

export const exactListRow = (model: string) => KEYS.has(compactTypeKey(model));

function stripMdu(raw: string): string {
  return raw.replace(
    /\+(CMA7|SHM-D[A]?|SHM-KX|HMIET|HMJK|ET-SZ6).*$/i,
    "",
  );
}

export function compactTypeKey(model: string): string {
  return stripMdu(model).trim().replace(/\s+/g, "").replace(/[×*]/g, "x");
}

function octcSig(row: {
  family: string;
  phases: string;
  currentA: number;
  connection: string;
  umKv: number;
  selectorSize: string;
  tapCode: string;
}): string {
  return [
    "octc",
    row.family,
    row.phases,
    row.currentA,
    row.connection,
    row.umKv,
    row.selectorSize,
    row.tapCode,
  ].join("|");
}

type OctcIndex = {
  byKey: Set<string>;
  bySig: Map<string, OctcRow[]>;
};

let octcIndex: OctcIndex | null = null;

/**
 * 2026-11-04: WDG/WLG drum rows have no 2025-list sheet. The distinct sold
 * strings of the 45 drum OS rows (docs/replay/2025+2026-os-sales.json) are
 * the row oracle, one unit each (the OS writes 3x for the set).
 */
export const DRUM_SOLD_ROWS = [
  "WDGIV-300/40.5-5x5A",
  "WDGIV-400/40.5-5x5A",
  "WDGIV-800/40.5-5x5A",
  "WDGIV-300/72.5-5x5B",
  "WDGIV-400/72.5-5x5A",
  "WDGIV-800/72.5-5x5A",
  "WDGIV-1250/72.5-5x5A",
  "WDGV-800/40.5-6x5B",
  "WDGV-800/72.5-6x5B",
  "WLGVIII-800/40.5-4x2A",
] as const;

const DRUM_FAMILIES = new Set(["WDG", "WLG"]);

function getOctcIndex(): OctcIndex {
  if (octcIndex) return octcIndex;
  const bySig = new Map<string, OctcRow[]>();
  const drumRows: OctcRow[] = DRUM_SOLD_ROWS.flatMap((listKey) => {
    const p = parseTypeString(listKey);
    return p ? [{ ...p, listKey }] : [];
  });
  for (const row of [...file.octc, ...drumRows]) {
    const k = octcSig(row);
    const bucket = bySig.get(k);
    if (bucket) bucket.push(row);
    else bySig.set(k, [row]);
  }
  octcIndex = { byKey: KEYS, bySig };
  return octcIndex;
}

const OCTC_SIZE_FALLBACK = ["A", "B", "E", "D", "C", ""];

function lookupOctcRows(
  parsed: {
    family: string;
    phases: string;
    currentA: number;
    connection: string;
    umKv: number;
    selectorSize: string;
    tapCode: string;
  },
): OctcRow[] | undefined {
  const idx = getOctcIndex();
  const tryFam = (family: string): OctcRow[] | undefined => {
    const base = { ...parsed, family };
    const exact = idx.bySig.get(octcSig(base));
    if (exact?.length) return exact;
    if (parsed.selectorSize) return undefined;
    for (const sz of OCTC_SIZE_FALLBACK) {
      const hits = idx.bySig.get(octcSig({ ...base, selectorSize: sz }));
      if (hits?.length) return hits;
    }
    return undefined;
  };
  return (
    tryFam(parsed.family) ??
    (parsed.family === "WDL" ? tryFam("WSL") : undefined)
  );
}

/** True when this commercial string is a 2025-list WSL/WDL row or a sold WDG/WLG row (no RMB). */
export function listRowExists(model: string): boolean {
  const compact = compactTypeKey(model);
  if (!compact) return false;
  if (KEYS.has(compact)) return true;
  const parsed = parseTypeString(compact);
  if (!parsed) return false;
  if (
    parsed.family !== "WSL" &&
    parsed.family !== "WDL" &&
    !DRUM_FAMILIES.has(parsed.family)
  ) {
    return false;
  }
  return Boolean(lookupOctcRows(parsed)?.length);
}

/**
 * First 2025-list spelling of an OCTC model, or null.
 * Tries locked size → auto sizes, then the Y/D-stripped twin.
 */
export function resolveOctcListKey(model: string): string | null {
  const parsed = parseTypeString(model);
  if (!parsed) return null;
  if (parsed.family === "WSG") return model;
  // 2026-11-04: a 3x drum set resolves its one-unit row and keeps the count.
  const unit = model.match(/^(\d+)x/i);
  if (unit) {
    const one = resolveOctcListKey(model.slice(unit[0].length));
    return one ? `${unit[1]}x${one}` : null;
  }
  if (
    parsed.family !== "WSL" &&
    parsed.family !== "WDL" &&
    !DRUM_FAMILIES.has(parsed.family)
  ) {
    return null;
  }

  const candidates = new Set<string>();
  const add = (m: string) => {
    if (m) candidates.add(m);
  };
  add(model);
  const stripped = model.replace(/(\d+)[YD]\//, "$1/");
  add(stripped);
  const sizeNow = parsed.selectorSize;
  const sizes = ["A", "B", "D", "E"] as const;
  for (const sz of sizes) {
    if (!sizeNow) {
      add(`${model}${sz}`);
      add(`${stripped}${sz}`);
    } else {
      add(model.replace(new RegExp(`${sizeNow}$`), sz));
      add(stripped.replace(new RegExp(`${sizeNow}$`), sz));
    }
  }
  // 2026-11-13: 21 of 451 list rows carry no size letter (WSLIV-1000Y/252-6x5).
  if (sizeNow) {
    add(model.replace(new RegExp(`${sizeNow}$`), ""));
    add(stripped.replace(new RegExp(`${sizeNow}$`), ""));
  }
  for (const c of candidates) {
    if (listRowExists(c)) {
      const hits = lookupOctcRows(parseTypeString(c) ?? parsed);
      return hits?.[0]?.listKey ?? compactTypeKey(c);
    }
  }
  const hits = lookupOctcRows(parsed);
  return hits?.[0]?.listKey ?? null;
}
