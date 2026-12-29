import type { ReactNode } from "react";
import type { distances } from "@/lib/insulationReview";

export type DistanceId = (typeof distances)[number]["id"];
/** Top to bottom, as they are drawn. */
export const DRAWN: readonly DistanceId[] = ["a", "a1", "b", "c1", "c2", "earth"];

/** The rows beside it: 52 each, a box of 36 in the middle. app/styles/form.ts has the same. */
const ROWS = (n: number) => n * 52 - 16;
/** What its ground keeps above and below together. */
const PAD = 36;
const LEAD = 14, TOP = 24;
/** Contacts of phases A and B; the near and the far column of dimensions. */
const A = 32, B = 70, NEAR = 83, FAR = 104;

const tip = (x: number, y: number, dir: "up" | "down" | "left" | "right") => {
  const [dx, dy] = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[dir];
  return `M${x} ${y}l${dx * 5.5 + dy * 1.8} ${dy * 5.5 + dx * 1.8}l${-dy * 3.6} ${-dx * 3.6}Z`;
};

/**
 * The tap winding beside the boxes, tied to them by its letters alone: each
 * distance carries the letter its boxes are named with. In hand, it lights what
 * it is measured between: the contacts, the turns, the ground.
 * Its ground is as tall as the list.
 */
export function InsulationSketch({ ids, hot, earth, onPick, onHot }: {
  ids: readonly DistanceId[]; hot: DistanceId | null; /** What the form calls the distance to earth. */ earth: string;
  onPick: (id: DistanceId) => void; onHot: (id: DistanceId | null) => void;
}) {
  const has = (id: DistanceId) => ids.includes(id);
  const two = has("b"), coarse = has("c1");
  const floor = ROWS(ids.length) - PAD - 8;
  // Few and large: enough to show a winding with steps.
  const turns = ids.length > 3 ? 3 : 2, TURN = coarse ? 22 : ids.length > 3 ? 25 : two ? 14 : 21;
  const y = (k: number) => TOP + k * TURN;
  const foot = y(turns), step = turns - 1;
  const take = foot + 42, start = take + 36;

  const dim = (id: DistanceId, zone: [number, number, number, number], body: ReactNode, x: number, ty: number, anchor: "start" | "middle" | "end" = "start") => has(id) ? (
    <g className="dim" data-hot={hot === id || undefined} onMouseEnter={() => onHot(id)} onClick={() => onPick(id)}>
      <rect className="reach" x={zone[0]} y={zone[1]} width={zone[2] - zone[0]} height={zone[3] - zone[1]} />
      {body}
      <text className="letter" x={x} y={ty} textAnchor={anchor}>{id === "earth" ? earth : id}</text>
    </g>
  ) : null;
  /** The line twice: the grey one stays, the accent one opens over it from the middle. */
  const upright = (x: number, y1: number, y2: number, ext = true) => <>
    {ext ? <path className="ext" d={`M${B + 7} ${y1}H${x + 5}M${B + 7} ${y2}H${x + 5}`} /> : null}
    <path className="line" d={`M${x} ${y1 + 4}V${y2 - 4}`} />
    <path className="line lit" pathLength={1} d={`M${x} ${y1 + 4}V${y2 - 4}`} />
    <path className="tip" d={tip(x, y1, "up") + tip(x, y2, "down")} />
  </>;
  const level = (cy: number, from: number) => <>
    <path className="ext" d={`M${A} ${from}V${cy + 5}M${B} ${from}V${cy + 5}`} />
    <path className="line" d={`M${A + 4} ${cy}H${B - 4}`} />
    <path className="line lit" pathLength={1} d={`M${A + 4} ${cy}H${B - 4}`} />
    <path className="tip" d={tip(A, cy, "left") + tip(B, cy, "right")} />
  </>;
  const on = (lit: boolean) => lit || undefined;
  const phase = (x: number, name: string) => {
    const axis = x - LEAD, node = 8;
    /** Distances measured on one winding are drawn at phase B; b and c2 run from A to B. */
    const own = x === B ? hot : null;
    const turn = (y1: number) => `M${axis} ${y1}a${TURN / 2} ${TURN / 2} 0 0 0 0 ${TURN}`;
    const contact = (cy: number, end: boolean, lit = end) => (
      <g key={cy} className="tap" data-on={on(lit)}>
        {/* The lead lights only with the turns it belongs to (a, a1), never as a stub beside a contact. */}
        <path data-on={on(lit && (own === "a" || own === "a1"))} d={`M${axis} ${cy}H${x}`} />
        <circle className="halo" data-on={on(end)} cx={x} cy={cy} r={5.5} /><circle cx={x} cy={cy} r={2.4} />
      </g>
    );
    return <>
      <path className="ink" d={`M${axis} ${node + 3.5}V${TOP}`} /><circle className="node" cx={axis} cy={node} r={3.5} />
      {two ? <text className="phase" x={axis - 9} y={node + 4.3} textAnchor="end">{name}</text> : null}
      {Array.from({ length: turns }, (_, k) => <path key={k} className="coil" data-on={on(own === "a" || (own === "a1" && k === step))} d={turn(y(k))} />)}
      {Array.from({ length: turns + 1 }, (_, k) => contact(y(k),
        (own === "a" && (k === 0 || k === turns)) || (own === "a1" && (k === step || k === step + 1)) || (k === turns && (own === "earth" || hot === "b")),
        own === "a" || undefined))}
      {coarse ? <>{contact(take, own === "c1")}<path className="coil" d={turn(start)} />
        {/* Only the start of the coarse winding matters: dashes say it goes on. */}
        <path className="coil goes-on" d={`M${axis} ${start + TURN}v8M${axis} ${take}v-10`} />{contact(start, own === "c1" || hot === "c2")}</> : null}
    </>;
  };

  /** The words stay inside the figure, left of their line, so it is as wide as the ground. */
  const right = FAR + 4, left = two ? 0 : A;
  return (
    <svg className="insul-sketch" data-hot={hot ?? undefined} onMouseLeave={() => onHot(null)} width={right - left} height={floor + 8} viewBox={`${left} 0 ${right - left} ${floor + 8}`} aria-hidden>
      {dim("earth", [FAR - 40, coarse ? start + 55 : foot + 26, FAR + 6, floor - 2], upright(FAR, foot, floor, false), FAR - 8, floor - 7, "end")}
      {dim("a", [B - LEAD - 10, TOP - 4, FAR + 6, foot + 4], upright(FAR, TOP, foot), FAR - 8, (has("a1") ? y((turns - 1) / 2) : (TOP + foot) / 2) + 4, "end")}
      {dim("a1", [B - LEAD - 10, y(step), NEAR + 22, y(step + 1)], upright(NEAR, y(step), y(step + 1)), NEAR + 5, y(step + 0.5) + 4)}
      {dim("b", [A, foot + 7, B, foot + 24], level(foot + 20, foot + 6), (A + B) / 2, foot + 15.5, "middle")}
      {coarse ? dim("c1", [B - LEAD, take, NEAR + 22, start], upright(NEAR, take, start), NEAR + 5, (take + start) / 2 + 4) : null}
      {coarse ? dim("c2", [A, start + 32, B, start + 54], level(start + 50, start + 7), (A + B) / 2, start + 45.5, "middle") : null}
      <g className="phases">
        {two ? phase(A, "A") : null}{phase(B, "B")}
        <path className="ink ground" data-on={on(hot === "earth")} d={`M${left} ${floor}H${right}`} />
        <path className="hatch" data-on={on(hot === "earth")} d={Array.from({ length: Math.floor((right - left - 5.5) / 11.9) + 1 }, (_, k) => `M${left + 5.5 + k * 11.9} ${floor + 1.5}l-5 5`).join("")} />
      </g>
    </svg>
  );
}
