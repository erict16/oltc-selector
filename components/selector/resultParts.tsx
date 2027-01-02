"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  SERIES,
  fixedInternalInsulation,
  internalInsulation,
  octcInternalWithstand,
} from "@/lib/catalog";
import { CAGE_MM } from "@/lib/insulationPick";
import { kaPair, shortRating, thermalLimitKa } from "@/lib/shortCircuit";
import { parseTypeString } from "@/lib/parseType";
import { octcWiring, t, unitWords, type Lang } from "@/lib/i18n";
import { transformerTapsFromCode } from "@/lib/tapCode";
import type { DutyBasis } from "@/lib/transformer";
import type { ModelResult, SelectInput, SelectOutput, SelectorSize, StructureKind } from "@/lib/types";
import { cx } from "./fields";

/** When the page script started; the language and a saved job land in the first moments. */
const BOOT = typeof performance !== "undefined" ? performance.now() : 0;

/**
 * True once the page has started: the language, a link's form or the job
 * saved for a reload are put in during the first second, and the card takes
 * them still. Only a change after that moves.
 */
export function pageSettled(): boolean {
  return typeof performance !== "undefined" && performance.now() - BOOT > 1200;
}

/**
 * A value that changes glides over in place, in step with the type's own
 * roll (2026-12-20 Eric: the rest of the card moved oddly when the type
 * changed): the old text rises and fades out while the new one rises in.
 * An unchanged value stays still; nothing is remounted.
 */
function Swap({ text, children }: { text: string; children?: ReactNode }) {
  const [s, setS] = useState<{ now: string; old: string | null; n: number }>({ now: text, old: null, n: 0 });
  if (s.now !== text) setS({ now: text, old: pageSettled() ? s.now : null, n: s.n + 1 });
  useEffect(() => {
    if (s.old == null) return;
    const n = s.n;
    const id = setTimeout(() => setS((x) => (x.n === n ? { ...x, old: null } : x)), 430);
    return () => clearTimeout(id);
  }, [s.old, s.n]);
  if (s.old == null) return <>{children ?? text}</>;
  return (
    <span className="swap" key={s.n}>
      <span className="swap-old" aria-hidden>
        {s.old}
      </span>
      <span className="swap-new">{children ?? text}</span>
    </span>
  );
}

/** Share of a rating the duty uses; null when either side is missing. */
function useOf(
  need: number | null,
  rating: number | null | undefined,
): number | null {
  if (need == null || rating == null || !(need > 0) || !(rating > 0))
    return null;
  return need / rating;
}

/**
 * Duty beside the chosen type's rating, one row per axis the engine checks.
 * The bar shows how much of the rating the duty takes.
 */
export function BasisTable({
  lang,
  duty,
  dutyA,
  stepV,
  model,
  short,
  octc,
  furnace,
  limits,
}: {
  lang: Lang;
  duty: DutyBasis;
  dutyA: number | null;
  stepV: number;
  model: ModelResult | null;
  /** The short circuit it was sized for; no row without one. */
  short?: Pick<SelectInput, "shortKa" | "shortS" | "shortPeakKa"> | null;
  octc?: boolean;
  /** The limits are 80 % of the ratings, and the names say so. */
  furnace?: boolean;
  /** With no type: the highest rating there is, on the loads that rule every type out. */
  limits?: SelectOutput["limits"];
}) {
  const ok = duty.ok;
  const times = ok && duty.sizedOn.current === "overload" ? duty.overloadTimes : undefined;
  const a = dutyA != null && dutyA > 0 ? dutyA : null;
  const u = ok && stepV > 0 ? stepV : null;
  const kva = a != null && u != null ? (a * u) / 1000 : null;
  // #111 had a line under the current bar, 额定 → 最负分接; it went on
  // 2026-12-11 (Eric: "这个去掉啊 ui好丑"). The safety factor's label says
  // which current it multiplies.
  // Every row is one line: name, duty, rating, use. Insulation is not here:
  // it is a class, not a load, so its bar always read 97–100 % (145 / 145)
  // and looked like a limit reached (2026-11-14 Eric). The class and its
  // withstand levels are in the type's Um cell.
  const rows: Array<{
    key: string;
    label: string;
    need: string;
    unit: string;
    rating: string | null;
    use: number | null;
    path?: string | null;
  }> = [
    {
      key: "i",
      // The current that really decided, ×k only where k is in it and not 1 (#124).
      label:
        t(lang, !ok || duty.sizedOn.current === "lowest" || (times && duty.currentBasis !== "rated") ? "kpiImax" : "basisRated") +
        (times ? ` ×${+times.toFixed(3)}` : ok && duty.sizedOn.withK && duty.safetyK !== 1 ? ` ×${duty.safetyK}` : ""),
      need: a != null ? round1(a) : "—",
      unit: "A",
      rating: model ? `${model.currentA}` : top(limits?.current),
      use: useOf(a, model?.currentA ?? limits?.current),
    },
    {
      key: "u",
      label: furnace ? `${t(lang, "specUst")} ×0.8` : t(lang, "kpiUst"),
      need: u != null ? round1(u) : "—",
      unit: "V",
      rating:
        model?.maxStepVoltageV != null ? `${model.maxStepVoltageV}` : top(limits?.ust),
      use: useOf(u, model?.maxStepVoltageV ?? limits?.ust),
    },
    {
      key: "p",
      label: t(lang, "specPsin") + (furnace ? " ×0.8" : ""),
      need: kva != null ? round1(kva) : "—",
      unit: "kVA",
      rating:
        model?.stepCapacityKva != null ? `${model.stepCapacityKva}` : top(limits?.kva),
      use: useOf(kva, model?.stepCapacityKva ?? limits?.kva),
    },
  ];
  // Off circuit too: the current and this are the two ratings such a switch has.
  // Of the current and its peak, the one nearer its limit: that is what decides.
  if (short?.shortKa || short?.shortPeakKa) {
    const own = model ? shortRating(model.seriesId, model.currentA) : null;
    const sides = [
      { label: "kpiShort" as const, need: short.shortKa ?? 0, rating: own && thermalLimitKa(own, short.shortS) },
      { label: "kpiShortPeak" as const, need: short.shortPeakKa ?? 0, rating: own && own.peakKa },
    ].filter((x) => x.need > 0).map((x) => ({ ...x, use: x.rating ? x.need / x.rating : null }));
    const s = sides.reduce((a, b) => ((b.use ?? 0) > (a.use ?? 0) + 1e-9 ? b : a));
    const [need, rating] = kaPair(s.need, s.rating, 1);
    rows.push({ key: "s", label: t(lang, s.label), need, unit: "kA", rating, use: s.use });
  }
  return (
    <dl className="basis">
      {rows
        // An off-circuit switch moves with the transformer dead: it breaks no step
        // voltage and no brochure rates one, so there is nothing to measure it against.
        .filter((r) => !(octc && (r.key === "u" || r.key === "p")) && !(model && r.rating == null))
        .map((r) => {
          const pct = r.use != null ? Math.round(r.use * 100) : null;
          const tone =
            r.use == null
              ? ""
              : r.use > 1
                ? "is-over"
                : r.use >= 0.95
                  ? "is-tight"
                  : "";
          return (
            <div key={r.key} className={cx("basis-row", tone)}>
              <dt>{r.label}</dt>
              <dd className="num">
                <b>
                  <Swap text={r.need} />
                </b>
                {r.rating != null ? (
                  <span>
                    {" / "}
                    <Swap text={r.rating} />
                  </span>
                ) : null}
                <span className="basis-unit">{r.unit}</span>
                {pct != null ? (
                  <span className="basis-pct">
                    <Swap text={`${pct}%`} />
                  </span>
                ) : null}
              </dd>
              {pct != null ? (
                <span className="basis-bar" aria-hidden>
                  <i
                    style={{ "--use": `${Math.min(100, pct)}%`, transform: `scaleX(${Math.min(100, pct) / 100})` } as CSSProperties}
                  />
                </span>
              ) : null}
              {r.path ? <span className="basis-path num">{r.path}</span> : null}
            </div>
          );
        })}
    </dl>
  );
}

const top = (n: number | undefined) => (n == null ? null : `${n}`);

function round1(n: number): string {
  if (!Number.isFinite(n)) return "—";
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/** Break a type string after "-" and "/", never in the middle of a token. */
export function modelNodes(model: string) {
  return model.split(/([-/])/).map((part, i) =>
    part === "-" || part === "/" ? (
      <span key={i}>
        {part}
        <wbr />
      </span>
    ) : (
      part
    ),
  );
}

/** Split a shown type string into coded segments matching TypeSegments cell IDs. */
export function typeTokenSpans(
  shown: string,
  r: ModelResult,
): Array<{ id: string | null; text: string }> {
  const series = SERIES.find((s) => s.id === r.seriesId);
  const at = shown.lastIndexOf(`-${r.currentA}`);
  if (at < 0) return [{ id: null, text: shown }];
  const head = shown.slice(0, at);
  const offCircuit = series?.structure === "cage" || series?.structure === "drum";
  const wiring = offCircuit ? head.match(/^(.*?)(VIII|VII|VI|IV|IX|V|III|II|I)$/) : null;
  const family = wiring
    ? wiring[1]
    : head.endsWith(r.phases)
      ? head.slice(0, -r.phases.length)
      : head;
  const triple = family.match(/^3[x×]/i)?.[0] ?? "";
  const out: Array<{ id: string | null; text: string }> = [];
  if (triple) out.push({ id: "phases", text: triple });
  out.push({ id: "family", text: family.slice(triple.length) });
  if (wiring) out.push({ id: "wiring", text: wiring[2] });
  else if (family !== head) out.push({ id: "phases", text: head.slice(family.length) });
  out.push({ id: null, text: "-" });
  out.push({ id: "amps", text: String(r.currentA) });
  const rest = shown.slice(at + 1 + String(r.currentA).length);
  const m = rest.match(/^([YD])?\/([^-]+)-(.+)$/);
  if (!m) {
    if (rest) out.push({ id: null, text: rest });
    return out;
  }
  if (m[1]) out.push({ id: "yd", text: m[1] });
  out.push({ id: null, text: "/" });
  const um = m[2].match(/^([\d.]+)([A-Z]+)$/);
  if (um) {
    out.push({ id: "um", text: um[1] });
    out.push({ id: "grade", text: um[2] });
  } else {
    out.push({ id: "um", text: m[2] });
  }
  out.push({ id: null, text: "-" });
  out.push({ id: "taps", text: m[3] });
  return out;
}

/**
 * The type string read aloud: one cell per coded part, with what it means.
 * Cut from the shown string, so the domestic spelling keeps its own letters.
 */
export function TypeSegments({
  lang,
  r,
  shown,
  activeSeg,
  onHover,
}: {
  lang: Lang;
  r: ModelResult;
  shown: string;
  activeSeg?: string | null;
  onHover?: (id: string | null) => void;
}) {
  const series = SERIES.find((s) => s.id === r.seriesId);
  const at = shown.lastIndexOf(`-${r.currentA}`);
  if (at < 0) return null;
  const head = shown.slice(0, at);
  // Off-circuit types carry a wiring roman (WSLIV), not a phase count,
  // and switch no arc: the family cell says the construction only.
  const offCircuit =
    series?.structure === "cage" || series?.structure === "drum";
  const wiring = offCircuit
    ? head.match(/^(.*?)(VIII|VII|VI|IV|IX|V|III|II|I)$/)
    : null;
  const family = wiring
    ? wiring[1]
    : head.endsWith(r.phases)
      ? head.slice(0, -r.phases.length)
      : head;
  // Three single-phase units: the 3× goes with the phase count (3×I), not
  // the series name (2026-12-12 Eric).
  const triple = family.match(/^3[x×]/i)?.[0] ?? "";
  const cells: Array<{ id: string; code: string; says: string; unit?: string }> = [
    {
      id: "family",
      code: family.slice(triple.length),
      // Interrupter and structure as one word, no dot (2026-12-12 Eric): 真空复合式.
      says: offCircuit
        ? t(lang, structureLabelKey(series?.structure))
        : [
            t(lang, series?.vacuum ? "specVac" : "specOil"),
            t(lang, structureLabelKey(series?.structure)),
          ].join(lang === "zh" ? "" : " "),
    },
  ];
  // The code's own meaning, never the name of the row: IV is 线性调 (2026-12-31 Eric).
  if (wiring) cells.push({ id: "wiring", code: wiring[2], says: octcWiring(lang, wiring[2]) });
  else if (family !== head)
    cells.push({
      id: "phases",
      code: `${triple ? "3×" : ""}${r.phases}`,
      says: unitWords(lang, r.phases, triple ? 3 : 1),
    });
  cells.push({ id: "amps", code: String(r.currentA), unit: "A", says: t(lang, "segAmps") });
  // The rest is cut from the string as shown: a single-phase type has no
  // Y/D after the current, and a reactor type ends in its own step count.
  const rest = shown.slice(at + 1 + String(r.currentA).length);
  const m = rest.match(/^([YD])?\/([^-]+)-(.+)$/);
  if (!m) return null;
  if (m[1]) {
    cells.push({
      id: "yd",
      code: m[1],
      says: t(lang, m[1] === "Y" ? "segConnY" : "segConnD"),
    });
  }
  // The withstand levels are in the spec list below (2026-12-11 Eric), so
  // the Um cell says Um only (设备电压 in Chinese, 2026-12-12 Eric).
  // A combined type ends its Um in the selector grade (72.5B): its own cell,
  // so the letter is not read as part of Um (2026-12-12 Eric).
  const um = m[2].match(/^([\d.]+)([A-Z]+)$/);
  if (um) {
    cells.push({ id: "um", code: um[1], unit: "kV", says: t(lang, "segUm") });
    cells.push({ id: "grade", code: um[2], says: t(lang, "selectorGradeShort") });
  } else cells.push({ id: "um", code: m[2], unit: "kV", says: t(lang, "segUm") });
  // A type that ends in a bare count (reactor HWDK …-17, dry CZ) states its
  // own positions; the caption must not print another number under it. Four
  // digits are a code, not a count: CVT 0909 is nine positions, not 909.
  const count = /^\d{1,2}$/.test(m[3]) ? Number(m[3]) : r.positions;
  cells.push({ id: "taps", code: m[3], says: `${t(lang, "positions")} ${count}` });
  return (
    // Two lines on a narrow card: seven parts (a grade letter) take four
    // columns instead of spilling onto a third line (2026-12-12 Eric).
    <dl
      className="type-segs"
      translate="no"
      data-cols={cells.length > 6 ? 4 : undefined}
      onMouseLeave={() => onHover?.(null)}
    >
      {cells.map((c) => (
        <div
          key={c.id}
          className={activeSeg === c.id ? "is-lit" : activeSeg ? "is-dim" : undefined}
          onMouseEnter={() => onHover?.(c.id)}
        >
          <dt>
            <Swap text={c.code} />
            {c.unit ? <span className="seg-unit">{c.unit}</span> : null}
          </dt>
          <dd>
            <Swap text={c.says} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function mountLabelKey(m: SelectInput["mounting"]): string {
  switch (m) {
    case "on_tank":
      return "mountOn";
    case "external_compartment":
      return "mountExt";
    case "dry_type":
      return "mountDry";
    case "reactor":
      return "mountReactor";
    default:
      return "mountIn";
  }
}

function structureLabelKey(structure: StructureKind | undefined): string {
  switch (structure) {
    case "combined":
      return "specCombined";
    case "compound":
      return "specCompound";
    case "cage":
      return "specCage";
    case "drum":
      return "specDrum";
    default:
      return "specCompound";
  }
}

export function ModelSpec({
  lang,
  r,
  dutyMounting,
  compact,
  hideRatings,
  inline,
}: {
  lang: Lang;
  r: ModelResult;
  dutyMounting: SelectInput["mounting"];
  compact?: boolean;
  /** The basis table already shows max Ust and step capacity. */
  hideRatings?: boolean;
  /** Under the loads of the chosen type: two columns, no padding of its own. */
  inline?: boolean;
}) {
  const nb = "\u00a0";
  const series = SERIES.find((s) => s.id === r.seriesId);
  const mount = series?.mounting.includes(dutyMounting)
    ? dutyMounting
    : (series?.mounting[0] ?? dutyMounting);
  const offCircuit =
    series?.structure === "cage" || series?.structure === "drum";
  const parsed = parseTypeString(r.model);
  const pitch = parsed ? Number(parsed.tapCode.slice(0, 2)) : 0;
  const cage = series?.structure === "cage";
  const size = parsed?.selectorSize as SelectorSize | undefined;
  const conn = r.connection === "D" ? "D" : "Y";
  const across = ((): { li: number; pf: number } | null => {
    if (!parsed) return null;
    if (offCircuit) {
      return octcInternalWithstand({
        cage, size, contact: parsed.tapCode, um: r.umKv, conn, currentA: parsed.currentA, roman: parsed.phases,
      })?.a ?? null;
    }
    const table = size ? internalInsulation(r.seriesId, size) : fixedInternalInsulation(r.seriesId, r.umKv, conn, pitch);
    return table && table.a_li > 0 && table.a_pf > 0 ? { li: table.a_li, pf: table.a_pf } : null;
  })();
  const items: Array<{ key: string; value: string }> = [];
  if (!hideRatings && r.maxStepVoltageV != null) {
    items.push({ key: "specUst", value: `${r.maxStepVoltageV}${nb}V` });
  }
  if (!hideRatings && r.stepCapacityKva != null) {
    items.push({ key: "specPsin", value: `${r.stepCapacityKva}${nb}kVA` });
  }
  if (r.earthPfKv != null && r.earthBilKv != null) {
    items.push(
      { key: "specEarthLi", value: `${r.earthBilKv}${nb}kV` },
      { key: "specEarthPf", value: `${r.earthPfKv}${nb}kV` },
    );
  }
  if (across) {
    items.push(
      { key: "specAcrossLi", value: `${across.li}${nb}kV` },
      { key: "specAcrossPf", value: `${across.pf}${nb}kV` },
    );
  }
  // Interrupter and construction are under the type already; a cage adds its diameter.
  const mm = cage && size ? CAGE_MM[size] : undefined;
  if (mm) items.push({ key: "cageDiameter", value: `Ø${mm}${nb}mm` });
  items.push({
    key: "mounting",
    value: t(lang, mountLabelKey(mount)),
  });
  const taps = offCircuit
    ? null
    : transformerTapsFromCode(r.model.slice(r.model.lastIndexOf("-") + 1));
  if (taps != null)
    items.push({ key: "specTransformerTaps", value: String(taps) });

  return (
    <dl
      className={cx(
        "spec-grid grid grid-cols-2 gap-x-5",
        inline
          ? "spec-inline gap-y-4"
          : cx(
              "gap-y-3",
              hideRatings ? "sm:grid-cols-4" : "sm:grid-cols-3",
              compact
                ? "pt-1 pr-5 pb-4 pl-11 sm:pr-8 sm:pl-14"
                : "px-5 py-4 sm:px-8",
            ),
      )}
    >
      {items.map((item) => (
        <div key={item.key} className="min-w-0">
          <dt className="text-[0.75rem] leading-snug break-words text-[var(--color-muted)]">
            {t(lang, item.key)}
          </dt>
          <dd
            className="text-[0.875rem] leading-snug tabular-nums text-[var(--color-ink)]"
            translate="no"
          >
            <Swap text={item.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
