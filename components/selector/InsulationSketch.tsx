import type { ReactNode } from "react";
import type { distances } from "@/lib/insulationReview";

export type DistanceId = (typeof distances)[number]["id"];
/** Top to bottom, as the rows are listed. */
export const DRAWN: readonly DistanceId[] = ["a", "a1", "b", "c1", "c2", "earth"];

/**
 * One drawing for each column it has to stand in: a wide card, the two narrow columns from 1024 px, a phone, a phone
 * under 390 px. All are on the page and app/styles/form.ts shows the one that goes with its rows, so row and drawing
 * cannot disagree. A script picked it up to 3.6.5: turned upright, Safari kept the wide one in a phone's rows. Each fits
 * its column at its own size (`right` in the test); none is ever squeezed.
 */
export const SKETCHES = {
  /** row: the height of a row; name: the name under the sketch and the air above it; then the distances across. */
  wide: { row: 52, name: 24, T: 22, line: 13, toCoil: 6, rx: 11, lead: 13, phases: 40, arm: 13, far: 15, c1: 9 },
  mid: { row: 52, name: 24, T: 22, line: 12, toCoil: 5, rx: 8.5, lead: 10, phases: 33, arm: 11, far: 12, c1: 9 },
  phone: { row: 60, name: 24, T: 26, line: 12, toCoil: 5, rx: 8.5, lead: 10, phases: 33, arm: 11, far: 12, c1: 9 },
  slim: { row: 60, name: 30, T: 26, line: 12, toCoil: 3.5, rx: 6.5, lead: 7, phases: 22.5, arm: 10, far: 11, c1: 11.5 },
} as const;
export type SketchSize = keyof typeof SKETCHES;

const tip = (x: number, y: number, dir: "up" | "down" | "left" | "right") => {
  const [dx, dy] = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[dir];
  return `M${x} ${y}l${dx * 5.5 + dy * 1.8} ${dy * 5.5 + dx * 1.8}l${-dy * 3.6} ${-dx * 3.6}Z`;
};

/** Where everything stands. Heights fill the rows, so the name under the ground ends level with the last box. */
export function sketchLayout(ids: readonly DistanceId[], size: SketchSize) {
  const m = SKETCHES[size];
  const two = ids.includes("b"), coarse = ids.includes("c1"), least = ids.length === 2;
  /** From the head of the first box to the foot of the last, 16 less than the rows, and the name. */
  const H = ids.length * m.row - 16 - m.name, floor = H - 7;
  const turns = least ? 1 : two && ids.includes("a1") ? 3 : 2;
  const node = two && coarse ? 25 : 4.3;
  /** The first contact; the change-over between the two windings; the output under the last contact; the least there is to earth. */
  const first = two && coarse ? 40 : node + (turns === 3 ? 16 : least ? 9 : 12);
  const change = coarse ? 18 : 0, drop = !two ? (least ? 10 : 13) : turns === 3 ? 34 : 24, toEarth = least ? 13 : 22;
  const T = Math.min(m.T, (floor - first - change - drop - toEarth) / (turns + (coarse ? 2 : 0)));
  const top = coarse ? first + 2 * T + change : first;
  const foot = top + turns * T;
  const { lead, line } = m, rx = Math.min(m.rx, T / 2);
  const A = line + m.toCoil + rx + lead, B = two ? A + m.phases : A;
  const arm = B + m.arm, far = arm + m.far + (coarse ? m.c1 : 0);
  /** Narrow, the name of c1 stands inside its line, beside the coarse winding: outside there is no room. */
  const c1Inside = size === "slim";
  /** The word for earth hangs over the edge; in a narrow card, where the row of that name stands beside it, the sheet leaves it out. */
  const right = far + (coarse && !c1Inside ? 20 : 5);
  return { two, coarse, H, floor, turns, node, first, T, top, foot, out: foot + drop, lead, rx, line, A, B, arm, far, right, c1Inside };
}

/**
 * The tap winding as the brochures wire it (SHZV Fig. 4-2): the coarse winding over the
 * fine one, the selector arm on a contact, the output under both. c1 and the distance to
 * earth end at the output. Tied to the boxes by its letters alone; in hand, a distance
 * lights what it is measured between.
 */
export function InsulationSketch(props: SketchProps) {
  return (Object.keys(SKETCHES) as SketchSize[]).map((size) => <Drawing key={size} size={size} {...props} />);
}

interface SketchProps {
  ids: readonly DistanceId[]; hot: DistanceId | null; /** What the form calls the distance to earth. */ earth: string;
  onPick: (id: DistanceId) => void; onHot: (id: DistanceId | null) => void;
}

function Drawing({ size, ids, hot, earth, onPick, onHot }: SketchProps & { size: SketchSize }) {
  const g = sketchLayout(ids, size);
  const { two, coarse, H, floor, turns, node, first, T, top, foot, out, lead, rx, line, A, B, arm, far, right, c1Inside } = g;
  const y = (k: number) => top + k * T;
  const on = (lit: boolean) => lit || undefined;

  const dim = (id: DistanceId, reach: string, body: ReactNode, x: number, ty: number, anchor: "start" | "middle" | "end") => ids.includes(id) ? (
    <g className="dim" data-hot={hot === id || undefined} onMouseEnter={() => onHot(id)} onClick={() => onPick(id)}>
      <path className="reach" d={reach} />
      {body}
      <text className="letter" data-word={id === "earth" || undefined} x={x} y={ty} textAnchor={anchor}>{id === "earth" ? earth : id}</text>
    </g>
  ) : null;
  /** The line twice: the grey one stays, the accent one opens over it from the middle. */
  const upright = (id: DistanceId, x: number, y1: number, y2: number, ext: string, inside = id === "a", ty = (y1 + y2) / 2) => dim(id, `M${x} ${y1}V${y2}`, <>
    <path className="ext" d={ext} />
    <path className="line" d={`M${x} ${y1 + 4}V${y2 - 4}`} />
    <path className="line lit" pathLength={1} d={`M${x} ${y1 + 4}V${y2 - 4}`} />
    <path className="tip" d={tip(x, y1, "up") + tip(x, y2, "down")} />
  </>, inside ? x - 5.5 : x + 6, ty + 4, inside ? "end" : "start");
  const level = (id: DistanceId, at: number, from: number) => dim(id, `M${A} ${at}H${B}`, <>
    <path className="ext" d={`M${A} ${from}V${at + (at > from ? 4 : -4)}M${B} ${from}V${at + (at > from ? 4 : -4)}`} />
    <path className="line" d={`M${A + 4} ${at}H${B - 4}`} />
    <path className="line lit" pathLength={1} d={`M${A + 4} ${at}H${B - 4}`} />
    <path className="tip" d={tip(A, at, "left") + tip(B, at, "right")} />
  </>, (A + B) / 2, at - 5, "middle");

  /** a is drawn at the first phase; a1, c1 and the way to earth at the last one. */
  const phase = (x: number) => {
    const axis = x - lead, a = hot === "a" && x === A, a1 = hot === "a1" && x === B;
    const turn = (y1: number) => `M${axis} ${y1}a${rx} ${T / 2} 0 0 0 0 ${T}`;
    const contact = (cy: number, end: boolean, run = false) => (
      <g key={cy} className="tap" data-on={on(end || run)}>
        {/* The lead lights only with the turns it belongs to (a, a1), never as a stub beside a contact. */}
        <path data-on={on(run)} d={`M${axis} ${cy}H${x}`} />
        <circle className="halo" data-on={on(end)} cx={x} cy={cy} r={6} /><circle cx={x} cy={cy} r={2.1} />
      </g>
    );
    return <>
      <path className="ink" d={`M${axis} ${node + 3.3}V${first}`} /><circle className="node" cx={axis} cy={node} r={3.3} />
      {coarse ? <>
        <path className="coil" d={turn(first)} /><path className="coil" d={turn(first + T)} />
        {contact(first, hot === "c2" || (hot === "c1" && x === B))}{contact(first + 2 * T, false)}
        {/* The change-over selector, open. */}
        <path className="ink" d={`M${axis} ${first + 2 * T}v4.5M${axis} ${top}v-4.5l-5 -7.5`} />
      </> : null}
      {Array.from({ length: turns }, (_, k) => <path key={k} className="coil" data-on={on(a || (a1 && k === 0))} d={turn(y(k))} />)}
      {Array.from({ length: turns + 1 }, (_, k) => contact(y(k),
        (a && (k === 0 || k === turns)) || (a1 && k < 2) || (hot === "b" && k === turns), a || (a1 && k < 2)))}
    </>;
  };
  /** The arm keeps off the contact b is measured at. */
  const held = y(two ? turns - 1 : turns);
  const atOutput = on(hot === "earth" || hot === "c1");

  return (
    <svg className="insul-sketch" data-size={size} data-hot={hot ?? undefined} onMouseLeave={() => onHot(null)} width={right} height={H} viewBox={`0 0 ${right} ${H}`} preserveAspectRatio="xMinYMax meet" aria-hidden>
      {upright("earth", far, out, floor, `M${arm + 7} ${out}H${far + 4}`)}
      {upright("a", line, top, foot, `M${line - 4} ${top}H${A - lead - 3}M${line - 4} ${foot}H${A - lead - 3}`)}
      {upright("a1", arm, y(0), y(1), `M${B + 7} ${y(0)}H${arm + 4}M${B + 7} ${y(1)}H${arm + 4}`)}
      {level("b", foot + (turns === 3 ? 20 : 17), foot + 7)}
      {upright("c1", far, first, out, `M${B + 7} ${first}H${far + 4}M${arm + 7} ${out}H${far + 4}`, c1Inside, c1Inside ? first + T : undefined)}
      {level("c2", 14, first - 7)}
      <g className="phases">
        {two ? phase(A) : null}{phase(B)}
        <path className="ink" d={`M${B + 6} ${held}H${arm}V${out - 3.3}`} /><path className="arm" d={tip(B + 4, held, "left")} />
        <circle className="halo" data-on={atOutput} cx={arm} cy={out} r={6.5} /><circle className="node" data-on={atOutput} cx={arm} cy={out} r={3.3} />
        <path className="ink ground" data-on={on(hot === "earth")} d={`M0.7 ${floor}H${far + 4}`} />
        <path className="hatch" data-on={on(hot === "earth")} d={Array.from({ length: Math.floor((far - 2) / 11.9) + 1 }, (_, k) => `M${6 + k * 11.9} ${floor + 1.5}l-5 5`).join("")} />
      </g>
    </svg>
  );
}
