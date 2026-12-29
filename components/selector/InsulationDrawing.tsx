import type { ReactNode } from "react";
import type { distances } from "@/lib/insulationReview";

export type DistanceId = typeof distances[number]["id"];

/** Top to bottom as drawn; the boxes stand in the same order. */
export const DRAWN: readonly DistanceId[] = ["a", "a1", "b", "c1", "c2", "earth"];

/** Row pitch and the middle of the first row's boxes, in px: app/styles/insulation.ts has the same. */
const ROW = 70;
const FIRST = 82;
/** Height of one tap section: 3½ of them make a row, so a1 meets its own boxes. */
const TURN = 20;
/** The selector contacts of phase A and phase B, their tap leads, and the chain of upright dimensions. */
const A = 38;
const B = 92;
const LEAD = 15;
const CHAIN = 124;

const tip = (x: number, y: number, dir: "up" | "down" | "left" | "right") => {
  const [dx, dy] = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[dir];
  return `M${x} ${y}l${dx * 5.5 + dy * 1.8} ${dy * 5.5 + dx * 1.8}l${-dy * 3.6} ${-dx * 3.6}Z`;
};

/**
 * Two phases of the tap winding over the tank floor, its taps led to the
 * selector contacts all distances are measured from (brochure: a across the
 * winding, a1 neighbouring contacts, b phase to phase, c1 start of the coarse
 * winding to the take-off, c2 the coarse starts of two phases). Every distance the form
 * asks for is a dimension on it, and its line runs straight into its boxes.
 * `apart` (0–1): the phases stand further off as the class rises.
 */
export function InsulationDrawing({ ids, hot, apart, onPick, onHot }: {
  ids: readonly DistanceId[];
  hot: DistanceId | null;
  apart: number;
  onPick: (id: DistanceId) => void;
  onHot: (id: DistanceId | null) => void;
}) {
  const at = (id: DistanceId) => FIRST + ROW * ids.indexOf(id);
  const has = (id: DistanceId) => ids.includes(id);
  // Without a1 the winding stands around the row of a, whose line leaves from its middle.
  const turns = has("a1") ? 6 : 4;
  const top = has("a1") ? at("a") : at("a") - 32;
  const foot = top + turns * TURN;
  const floor = at("earth") + 18;
  const shift = Math.round(8 * apart);
  const y = (k: number) => top + k * TURN;
  const moveA = { transform: `translateX(${-shift}px)` };

  const phase = (x: number, isB: boolean) => {
    const on = (k: number) => (isB && ((hot === "a" && (k === 0 || k === turns)) || (hot === "a1" && (k === 3 || k === 4)) ||
      (hot === "earth" && k === turns))) || (hot === "b" && k === turns);
    const axis = x - LEAD;
    const coil = (y1: number, n: number) => `M${axis} ${y1}${`a${TURN / 2} ${TURN / 2} 0 0 0 0 ${TURN}`.repeat(n)}`;
    const contact = (cy: number, lit: boolean, key?: number) => (
      <g key={key} className="tap" data-on={lit || undefined}>
        <path d={`M${axis} ${cy}H${x}`} /><circle className="ring" cx={x} cy={cy} r={6.5} /><circle cx={x} cy={cy} r={2.6} /></g>
    );
    const take = at("c1") - 21, start = at("c1") + 21;
    const end = top - (has("a1") ? 27 : 17);
    return <>
      <path className="ink" d={`M${axis} ${end + 4.5}V${top}`} />
      <circle className="node" cx={axis} cy={end} r={4.5} />
      {has("b") ? <text x={axis - 9} y={end + 4} textAnchor="end">{isB ? "B" : "A"}</text> : null}
      <path className="coil" data-on={(isB && hot === "a") || undefined} d={coil(top, turns)} />
      {isB && hot === "a1" ? <path className="coil" data-on d={coil(y(3), 1)} /> : null}
      {Array.from({ length: turns + 1 }, (_, k) => contact(y(k), on(k), k))}
      {has("c1") ? <>
        {contact(take, isB && hot === "c1")}
        {/* Only the start of the coarse winding matters: dashes say it goes on. */}
        <path className="coil" d={coil(start, 1)} />
        <path className="coil goes-on" d={`M${axis} ${start + TURN}v13M${axis} ${take}v-13`} />
        {contact(start, (isB && hot === "c1") || hot === "c2")}
      </> : null}
    </>;
  };

  /** One distance: its dimension, and the line from `from` into its boxes. */
  const dimension = (id: DistanceId, zone: [number, number, number, number], from: number, body: ReactNode) => has(id) ? (
    <g className="dim" data-hot={hot === id || undefined} onMouseEnter={() => onHot(id)} onMouseLeave={() => onHot(null)}
      onClick={() => onPick(id)}>
      <rect className="zone" x={zone[0]} y={zone[1]} width={zone[2] - zone[0]} height={zone[3] - zone[1]} rx={4} />
      <line className="line" x1={from} x2="100%" y1={at(id)} y2={at(id)} />
      {body}
      <line className="grab" x1={from} x2="100%" y1={at(id)} y2={at(id)} />
    </g>
  ) : null;
  const upright = (x: number, y1: number, y2: number) => <>
    <path className="ext" d={`M${B + 6} ${y1}H${x + 5}M${B + 6} ${y2}H${x + 5}`} />
    <path className="line" d={`M${x} ${y1 + 4}V${y2 - 4}`} /><path className="tip" d={tip(x, y1, "up") + tip(x, y2, "down")} />
  </>;
  /** Phase to phase, under the two points it is measured from. */
  const level = (id: "b" | "c2", from: number) => <>
    <path className="ext" d={`M${B} ${from}V${at(id) + 5}`} />
    <path className="line stretch" d={`M${A} ${at(id)}H${B}`}
      style={{ transformOrigin: `${B}px 0`, transform: `scaleX(${(B - A + shift - 4) / (B - A)})` }} />
    <path className="tip" d={tip(B, at(id), "right")} />
    <g className="moves" style={moveA}><path className="ext" d={`M${A} ${from}V${at(id) + 5}`} /><path className="tip" d={tip(A, at(id), "left")} /></g>
  </>;

  return (
    <svg className="insul-svg" data-hot={hot ?? undefined} height={floor + 10} aria-hidden>
      {dimension("earth", [0, foot + 6, CHAIN, floor], CHAIN, <>
        <path className="line" d={`M${CHAIN} ${foot + 4}V${floor - 4}`} />
        <path className="tip" d={tip(CHAIN, foot, "up") + tip(CHAIN, floor, "down")} /></>)}
      {dimension("a", [B - LEAD - 14, top, CHAIN, foot], CHAIN, upright(CHAIN, top, foot))}
      {has("a1") ? dimension("a1", [B - LEAD - 14, y(3), B + 17, y(4)], B + 17, upright(B + 17, y(3), y(4))) : null}
      {dimension("b", [A + 7, top, B - LEAD - 14, foot], B, level("b", foot + 6))}
      {has("c1") ? dimension("c1", [B - LEAD, at("c1") - 21, B + 17, at("c1") + 21], B + 17, upright(B + 17, at("c1") - 21, at("c1") + 21)) : null}
      {has("c1") ? dimension("c2", [A + 7, at("c1") + 21, B - LEAD - 14, at("c2") - 8], B, level("c2", at("c1") + 27)) : null}
      <g className="phases">
        {has("b") ? <g className="moves" style={moveA}>{phase(A, false)}</g> : null}
        {phase(B, true)}
        <path className="ink" data-on={hot === "earth" || undefined} d={`M0 ${floor}H${CHAIN + 4}`} />
        <path className="hatch" d={Array.from({ length: 11 }, (_, k) => `M${9 + k * 11} ${floor + 1.5}l-5.5 5.5`).join("")} />
      </g>
    </svg>
  );
}
