"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { t, type Lang } from "@/lib/i18n";
import {
  TAP_POINTS_FOR,
  type TapPoint,
  type TransformerKind,
  type WindingConnection,
} from "@/lib/transformer";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/**
 * One-phase schematic in IEC 60617 style: windings as coil loops, the
 * regulating winding with its tap leads and the selector contact. Coordinates
 * are in a 240 × 236 box; the main column runs at X.
 */
const X = 104;
// One system face for Latin and Chinese labels.
const SKETCH_FONT = 'var(--sketch-font, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC", system-ui, sans-serif)';
const TAP_N = 5; // tap leads drawn on the regulating winding
const TAP_PITCH = 8;
const SLOT = TAP_PITCH * TAP_N;
const CONTACT_X = 14.5;
const CONTACT_R = 1.85;
const PIVOT = { x: 36, y: 27 }; // selector pivot, slot-local
const TAP_HIT = 1; // tap the contact rests on

/** Middle of each slot, global coordinates. */
const SLOT_AT: Record<TapPoint, { x: number; y: number; dir: "down" | "right" }> = {
  line_end: { x: X, y: 28, dir: "down" },
  winding_mid: { x: X, y: 94, dir: "down" },
  neutral: { x: X, y: 160, dir: "down" },
  auto_junction: { x: X, y: 64, dir: "down" },
  auto_mv_line: { x: 140, y: 116, dir: "right" },
};

function fmtKv(kv: number): string {
  if (!(kv > 0)) return "—";
  const r = Math.round(kv * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/** Slot-local point to global, for a slot that starts at (x, y). */
function toGlobal(slot: TapPoint, lx: number, ly: number) {
  const s = SLOT_AT[slot];
  return s.dir === "down" ? { x: s.x + lx, y: s.y + ly } : { x: s.x + ly, y: s.y - lx };
}

function slotMid(slot: TapPoint) {
  return toGlobal(slot, 0, SLOT / 2);
}

const INK = "stroke-[var(--color-ink-2)]";

/** Main winding: n loops bulging left, from (X, y) downwards. */
function Winding({ y, loops }: { y: number; loops: number }) {
  const r = 5;
  let d = `M${X} ${y}`;
  for (let i = 0; i < loops; i++) d += ` a${r} ${r} 0 0 0 0 ${2 * r}`;
  return <path d={d} fill="none" className={INK} strokeWidth={1.6} strokeLinejoin="round" />;
}

function Wire({ d, faint }: { d: string; faint?: boolean }) {
  return (
    <path
      d={d}
      fill="none"
      className={faint ? "stroke-[var(--color-rule-2)]" : INK}
      strokeWidth={faint ? 1.2 : 1.6}
      strokeDasharray={faint ? "3 3" : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Node({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={2.6} className="fill-[var(--color-ink-2)]" />;
}

function Terminal({
  x,
  y,
  label,
  subLabel,
  lx,
  ly,
  anchor = "start",
}: {
  x: number;
  y: number;
  label: string;
  subLabel?: string;
  lx: number;
  ly: number;
  anchor?: "start" | "end" | "middle";
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={4.5} className={`fill-[var(--surface)] ${INK}`} strokeWidth={1.6} />
      <text
        x={lx}
        y={ly}
        textAnchor={anchor}
        className="fill-[var(--color-ink)] text-[11px] font-medium tabular-nums"
      >
        {label}
        {subLabel ? (
          <tspan x={lx} dy={13}>
            {subLabel}
          </tspan>
        ) : null}
      </text>
    </g>
  );
}

/**
 * Regulating winding with tap leads and the selector contact, slot-local:
 * the winding runs from (0,0) to (0,SLOT), leads point to +x.
 */
function Regulator({ slot }: { slot: TapPoint }) {
  const s = SLOT_AT[slot];
  const r = TAP_PITCH / 2;
  const taps = Array.from({ length: TAP_N }, (_, i) => r + i * TAP_PITCH);
  // The free end stops at its tap. Only the end wired to the main winding
  // extends to the slot boundary, clear of the selector's return wire.
  let d = slot === "line_end" ? `M0 ${r}` : `M0 0 V${r}`;
  for (let i = 0; i < TAP_N - 1; i++) d += ` a${r} ${r} 0 0 0 0 ${TAP_PITCH}`;
  if (slot === "line_end") d += ` V${SLOT}`;
  for (const y of taps) d += ` M0 ${y} H${CONTACT_X}`;
  // Draw the arm along its own axis so the tip meets the contact's rim.
  const hitY = taps[TAP_HIT]!;
  const dx = PIVOT.x - CONTACT_X;
  const dy = PIVOT.y - hitY;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  const length = Math.hypot(dx, dy) - CONTACT_R;
  const transform =
    s.dir === "down" ? `translate(${s.x} ${s.y})` : `translate(${s.x} ${s.y}) rotate(-90)`;
  return (
    <g transform={transform} className="text-[var(--color-accent)]" fill="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} fill="none" stroke="currentColor" />
      {taps.map((ty) => (
        <circle key={ty} cx={CONTACT_X} cy={ty} r={CONTACT_R} />
      ))}
      <g transform={`translate(${CONTACT_X} ${hitY}) rotate(${angle}) translate(${CONTACT_R} 0)`}>
        <line x1={4.5} x2={length} stroke="currentColor" />
        <path d="M-0.25 0 L4.5 -2.1 V2.1 Z" />
      </g>
      <circle cx={PIVOT.x} cy={PIVOT.y} r={2.6} className="fill-[var(--surface)]" stroke="currentColor" />
    </g>
  );
}

function Spot({
  point,
  label,
  selected,
  onPick,
  labelAt,
  anchor,
}: {
  point: TapPoint;
  label: string;
  selected: boolean;
  onPick: (p: TapPoint) => void;
  labelAt: { x: number; y: number };
  anchor: "start" | "end" | "middle";
}) {
  const m = slotMid(point);
  const key = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick(point);
      return;
    }
    // Radio group: the arrows move the choice, and focus goes with it.
    const step =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? -1
          : 0;
    if (!step) return;
    const all = Array.from(
      e.currentTarget.parentElement?.querySelectorAll<SVGGElement>('[role="radio"]') ?? [],
    );
    const next = all[(all.indexOf(e.currentTarget) + step + all.length) % all.length];
    const to = next?.dataset.point as TapPoint | undefined;
    if (!next || !to || to === point) return;
    e.preventDefault();
    onPick(to);
    next.focus();
  };
  return (
    <g
      role="radio"
      aria-checked={selected}
      aria-label={label}
      data-point={point}
      // One tab stop for the group: the picked point.
      tabIndex={selected ? 0 : -1}
      onClick={() => onPick(point)}
      onKeyDown={key}
      className="tap-spot cursor-pointer outline-none"
    >
      <rect x={m.x - 22} y={m.y - 22} width={44} height={44} rx={8} fill="transparent" className="tap-spot-ring" />
      {!selected ? (
        <circle
          cx={m.x}
          cy={m.y}
          r={6}
          className="tap-spot-dot fill-[var(--surface)] stroke-[var(--color-accent)]"
          strokeWidth={1.4}
          strokeDasharray="2.4 2.4"
        />
      ) : null}
      <text
        x={labelAt.x}
        y={labelAt.y}
        textAnchor={anchor}
        className={cx(
          // One weight for every label (medium: at semibold the Latin ran
          // heavier than the Chinese, 2026-12-19 Eric); picking only
          // changes the colour (2026-12-12 Eric).
          "text-[11px] font-medium transition-colors duration-150",
          selected ? "fill-[var(--color-accent)]" : "fill-[var(--color-muted)]",
        )}
      >
        {label}
      </text>
    </g>
  );
}

/** Leave the selected slot open. Its regulator is drawn over the wires. */
function SlotWire({ slot, on }: { slot: TapPoint; on: boolean }) {
  if (on) return null;
  const a = toGlobal(slot, 0, 0);
  const b = toGlobal(slot, 0, SLOT);
  return <Wire d={`M${a.x} ${a.y} L${b.x} ${b.y}`} />;
}

/** Fitted view boxes, by what is drawn: see TransformerSketch. */
const FITTED = new Map<string, string>();

/** Unified viewBox minimum so two-winding and autotransformer render at the
 *  exact same physical scale (coil radius, line weight, and font size). */
const MIN_VIEW_W = 184;
const MIN_VIEW_H = 236;

function defaultBox(kind: TransformerKind, winding: WindingConnection): string {
  if (kind === "auto") return `24 -2 ${MIN_VIEW_W} ${MIN_VIEW_H}`;
  if (winding === "delta") return `18 -2 ${MIN_VIEW_W} ${MIN_VIEW_H}`;
  return `${X - MIN_VIEW_W / 2} -2 ${MIN_VIEW_W} ${MIN_VIEW_H}`;
}

export function TransformerSketch({
  lang,
  kind,
  tapPoint,
  winding,
  tapKv,
  hvKv,
  mvKv,
  onTap,
  octc,
}: {
  /** Off-circuit tap changer: the switch is labelled OCTC. */
  octc?: boolean;
  lang: Lang;
  kind: TransformerKind;
  tapPoint: TapPoint;
  winding: WindingConnection;
  tapKv: number;
  hvKv: number;
  mvKv: number;
  onTap: (p: TapPoint) => void;
}) {
  const points = TAP_POINTS_FOR[kind].filter(
    (p) => !(kind === "two_winding" && winding === "delta" && p === "neutral"),
  );
  const pv = toGlobal(tapPoint, PIVOT.x, PIVOT.y);
  const on = (p: TapPoint) => p === tapPoint;
  let body: ReactNode;
  let labels: Partial<Record<TapPoint, { x: number; y: number; anchor: "start" | "end" | "middle" }>>;

  if (kind === "auto") {
    const row = 116; // MV junction row
    const mvX = 194; // compact MV terminal x so auto matches two-winding scale cleanly
    const mvEnd = toGlobal("auto_mv_line", 0, SLOT).x;
    body = (
      <>
        <Terminal x={X} y={12} label={`A ${fmtKv(hvKv)} kV`} lx={X - 12} ly={16} anchor="end" />
        <Wire d={`M${X} 16.5 V20`} />
        <Winding y={20} loops={4} />
        <Wire d={`M${X} 60 V64`} />
        <SlotWire slot="auto_junction" on={on("auto_junction")} />
        {on("auto_junction") ? (
          <Wire d={`M${pv.x} ${pv.y} V${row}`} />
        ) : (
          <Wire d={`M${X} 104 V${row}`} />
        )}
        <Wire d={`M${X} ${row} H${SLOT_AT.auto_mv_line.x}`} />
        <SlotWire slot="auto_mv_line" on={on("auto_mv_line")} />
        {on("auto_mv_line") ? (
          <Wire d={`M${pv.x} ${pv.y} H${mvX} V${row - 4.5}`} />
        ) : (
          <Wire d={`M${mvEnd} ${row} H${mvX - 4.5}`} />
        )}
        <Terminal
          x={mvX}
          y={row}
          label="Am"
          subLabel={`${fmtKv(mvKv)} kV`}
          lx={mvX}
          ly={row + 19}
          anchor="middle"
        />
        <Node x={on("auto_junction") ? pv.x : X} y={row} />
        <Wire d={`M${X} ${row} V122`} />
        <Winding y={122} loops={3} />
        <Wire d={`M${X} 152 V160`} />
        <SlotWire slot="neutral" on={on("neutral")} />
        {on("neutral") ? (
          <Wire d={`M${pv.x} ${pv.y} V224 H${X}`} />
        ) : (
          <Wire d={`M${X} 200 V224`} />
        )}
        <Node x={X} y={224} />
        <text x={X - 10} y={228} textAnchor="end" className="fill-[var(--color-ink)] text-[11px] font-medium">
          N
        </text>
      </>
    );
    labels = {
      auto_junction: { x: X - 12, y: 88, anchor: "end" },
      auto_mv_line: { x: 152, y: row + 19, anchor: "middle" },
      neutral: { x: X - 12, y: 184, anchor: "end" },
    };
  } else {
    const delta = winding === "delta";
    body = (
      <>
        {delta ? <Wire d={`M${X} 224 H196 V12 H${X}`} faint /> : null}
        <Terminal x={X} y={12} label={`A ${fmtKv(tapKv)} kV`} lx={X - 12} ly={16} anchor="end" />
        {on("line_end") ? (
          <Wire d={`M${X + 4.5} 12 H${pv.x} V${pv.y}`} />
        ) : (
          <Wire d={`M${X} 16.5 V28`} />
        )}
        <SlotWire slot="line_end" on={on("line_end")} />
        <Wire d={`M${X} 68 V72`} />
        <Winding y={72} loops={2} />
        <Wire d={`M${X} 92 V94`} />
        {/* Mid-winding: the main winding in two halves, the selector between. */}
        <SlotWire slot="winding_mid" on={on("winding_mid")} />
        {on("winding_mid") ? (
          <Wire d={`M${pv.x} ${pv.y} V136 H${X} V138`} />
        ) : (
          <Wire d={`M${X} 134 V138`} />
        )}
        <Winding y={138} loops={2} />
        <Wire d={`M${X} 158 V160`} />
        <SlotWire slot="neutral" on={on("neutral")} />
        {delta ? (
          <>
            <Wire d={`M${X} 200 V219.5`} />
            <Terminal x={X} y={224} label="B" lx={X - 12} ly={228} anchor="end" />
          </>
        ) : (
          <>
            {on("neutral") ? (
              <Wire d={`M${pv.x} ${pv.y} V224 H${X}`} />
            ) : (
              <Wire d={`M${X} 200 V224`} />
            )}
            <Node x={X} y={224} />
            <text x={X - 10} y={228} textAnchor="end" className="fill-[var(--color-ink)] text-[11px] font-medium">
              N
            </text>
          </>
        )}
      </>
    );
    labels = {
      line_end: { x: X - 16, y: 52, anchor: "end" },
      winding_mid: { x: X - 16, y: 118, anchor: "end" },
      neutral: { x: X - 16, y: 184, anchor: "end" },
    };
  }

  // The drawing sits in a 240 × 236 box but fills only part of it, off to
  // the left, so it looked small and off-centre (2026-12-11 Eric). Fit the
  // view box to what is drawn: the ink, its labels and the tap dots, not the
  // invisible 44-unit tap targets.
  //
  // Measuring forces the browser to lay out the page in the middle of an
  // update; it took up to 100 ms a change, and the sketch is drawn anew with
  // each new type (2026-12-14 Eric: 网页卡顿). So each drawing is measured
  // once and remembered; fonts still loading are measured again when ready.
  const fitKey = [kind, tapPoint, winding, tapKv, hvKv, mvKv, lang, octc ? 1 : 0].join("|");
  const svgRef = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState(() => FITTED.get(fitKey) ?? defaultBox(kind, winding));
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const known = FITTED.get(fitKey);
    if (known) {
      setBox((prev) => (prev === known ? prev : known));
      return;
    }
    let live = true;
    const fit = () => {
      if (!live) return;
      const m = svg.getScreenCTM();
      if (!m) return;
      const inv = m.inverse();
      const at = (px: number, py: number) => new DOMPoint(px, py).matrixTransform(inv);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      svg.querySelectorAll<SVGGraphicsElement>("path, line, circle, polygon, text, rect:not(.tap-spot-ring)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return;
        const a = at(r.left, r.top);
        const b = at(r.right, r.bottom);
        x0 = Math.min(x0, a.x); y0 = Math.min(y0, a.y);
        x1 = Math.max(x1, b.x); y1 = Math.max(y1, b.y);
      });
      if (!Number.isFinite(x0)) return;
      const pad = 5;
      // A star winding is one spine with a short lead beside it: the spine
      // itself goes in the middle (2026-12-11 Eric, "视觉上还是没居中").
      // Delta and auto have a second column: equal margins both sides.
      const spine = kind !== "auto" && winding !== "delta";
      const cxm = spine ? X : (x0 + x1) / 2;
      const w = Math.max((Math.max(cxm - x0, x1 - cxm) + pad) * 2, MIN_VIEW_W);
      const h = Math.max(y1 - y0 + 2 * pad, MIN_VIEW_H);
      const cy = (y0 + y1) / 2;
      const next = [cxm - w / 2, cy - h / 2, w, h].map((v) => Math.round(v * 10) / 10).join(" ");
      setBox((prev) => (prev === next ? prev : next));
      const fonts = typeof document === "undefined" ? undefined : document.fonts;
      if (!fonts || fonts.status === "loaded") FITTED.set(fitKey, next);
    };
    fit();
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(fit);
    return () => {
      live = false;
    };
    // fitKey holds every input the drawing's extent depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);

  return (
    <svg
      ref={svgRef}
      viewBox={box}
      role="radiogroup"
      aria-label={t(lang, "diagramAria")}
      className="block h-auto w-full max-w-[208px] select-none sm:max-w-[272px]"
      // One typeface for every label: Plex for the Latin beside the system
      // Chinese font looked thick and thin side by side (2026-12-19 Eric).
      style={{ fontFamily: SKETCH_FONT }}
    >
      {body}
      <Regulator slot={tapPoint} />
      {points.map((p) => {
        const l = labels[p]!;
        return (
          <Spot
            key={p}
            point={p}
            label={t(lang, `tapShort_${p}`)}
            selected={on(p)}
            onPick={onTap}
            labelAt={l}
            anchor={l.anchor}
          />
        );
      })}
      {(() => {
        const at =
          SLOT_AT[tapPoint].dir === "down"
            ? { x: pv.x + 8, y: pv.y + 4, anchor: "start" as const }
            : { x: pv.x, y: pv.y - 9, anchor: "middle" as const };
        return (
          <text
            x={at.x}
            y={at.y}
            textAnchor={at.anchor}
            className="pointer-events-none fill-[var(--color-accent)] text-[11px] font-medium"
          >
            {octc ? "OCTC" : "OLTC"}
          </text>
        );
      })()}
    </svg>
  );
}
