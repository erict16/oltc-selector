import type { ReactNode } from "react";
import type { distances } from "@/lib/insulationReview";

export type DistanceId = (typeof distances)[number]["id"];
/** Top to bottom on the sketch, and so the order of the rows: the coarse winding stands over the fine one, c2 and c1 with it. */
export const DRAWN: readonly DistanceId[] = ["c2", "c1", "a", "a1", "b", "earth"];

/**
 * One drawing for each column it has to stand in: a wide card, the two narrow columns from 1024 px, a phone, a phone
 * under 390 px. All are on the page and app/styles/form.ts shows the one that goes with its rows, so row and drawing
 * cannot disagree. A script picked it up to 3.6.5: turned upright, Safari kept the wide one in a phone's rows. Each fits
 * its column at its own size (`right` in the test); none is ever squeezed.
 */
export const SKETCHES = {
  /**
   * row: the height of a row, its box 16 less; name: the name under the sketch and the air above it; ground: how far
   * the ground stands over the middle of the last row; then the distances across. gap: from the contacts of one phase
   * to the coils of the next; arm: from the contacts to the line of a1; past: from there to the next upright.
   */
  wide: { row: 52, name: 24, ground: 9, line: 13, toCoil: 6, lead: 11, gap: 8, arm: 13, past: 15, letter: 6 },
  mid: { row: 52, name: 24, ground: 9, line: 12, toCoil: 5, lead: 9, gap: 7, arm: 11, past: 12, letter: 6 },
  phone: { row: 60, name: 24, ground: 9, line: 12, toCoil: 5, lead: 9, gap: 7, arm: 11, past: 12, letter: 6 },
  slim: { row: 60, name: 30, ground: 18, line: 12, toCoil: 3.5, lead: 6.5, gap: 4.5, arm: 9.5, past: 11, letter: 5 },
} as const;
export type SketchSize = keyof typeof SKETCHES;

const tip = (x: number, y: number, dir: "up" | "down" | "left" | "right") => {
  const [dx, dy] = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] }[dir];
  return `M${x} ${y}l${dx * 5.5 + dy * 1.8} ${dy * 5.5 + dx * 1.8}l${-dy * 3.6} ${-dx * 3.6}Z`;
};

/**
 * The turns of each winding: how many the fine winding has (the coarse one two), the one a1 is measured over (from 0),
 * and how high one is in rows of 52, in rows of 60 and, under 390 px, in the narrow column. A turn is a half circle, so its height is its width too.
 */
const TURNS: Record<string, { turns: number; step: number; T: readonly [row52: number, row60: number, slim: number] }> = {
  "c2 c1 a a1 b earth": { turns: 4, step: 2, T: [24, 28, 22] },
  "c1 a a1 earth": { turns: 4, step: 3, T: [17, 20, 20] },
  "a a1 b earth": { turns: 4, step: 2, T: [22, 28, 25] },
  "a a1 earth": { turns: 3, step: 2, T: [22, 28, 25] },
  "a b earth": { turns: 2, step: 0, T: [22, 28, 25] },
  "a earth": { turns: 1, step: 0, T: [22, 28, 25] },
};
/** From the middle of a letter to its baseline, and from there to a level line under it. */
const DROP = 4.5, UNDER = 5;

/**
 * Where everything stands. It starts from the rows: each letter is level with the boxes of its distance, and the winding
 * is laid out so that each distance runs past its own letter. The ground ends over the name, which is level with the
 * last box. Nothing is ever drawn out in one direction to fit (2026-12-31 Eric: 图还是被拉扯了).
 */
export function sketchLayout(ids: readonly DistanceId[], size: SketchSize) {
  const m = SKETCHES[size], { line, lead } = m;
  const two = ids.includes("b"), coarse = ids.includes("c1"), a1 = ids.includes("a1");
  /** The middle of a distance's boxes, from the head of the first box, where the sketch starts. */
  const mid = (id: DistanceId) => (m.row - 16) / 2 + ids.indexOf(id) * m.row;
  const w = TURNS[ids.join(" ")]!;
  /** Under 390 px a sixth row has one turn more, or the turn at a1 would leave a above the winding. */
  const more = size === "slim" && two && coarse ? 1 : 0;
  const turns = w.turns + more, tap = w.step + more;
  const T = w.T[size === "slim" ? 2 : m.row === 60 ? 1 : 0], r = T / 2;
  const H = ids.length * m.row - 16 - m.name, floor = mid("earth") - m.ground;
  /** A level line stands under its letter. */
  const under = (id: "b" | "c2") => mid(id) + DROP + UNDER;
  const top = a1 ? mid("a1") - (tap + 0.5) * T : two ? mid("b") - 11 - turns * T : 12;
  const foot = top + turns * T;
  /** The coarse winding over it, clear of c2's line and of the node; the rest of the room goes to the change-over. */
  const first = coarse ? top - 2 * T - (two ? Math.min(24, top - 2 * T - under("c2") - 18) : 18) : top;
  const node = two && coarse ? under("c2") + 8 : 4.3;
  const out = Math.max(foot + 13, two ? under("b") + 11.5 : 0);
  const A = line + m.toCoil + r + lead, B = two ? A + lead + r + m.gap : A;
  /** a1's line; on one phase the arm leaves above it and passes outside its letter, on two it leaves from the last contact. */
  const at1 = B + m.arm, outside = a1 && !two;
  const arm = outside ? at1 + m.letter + 18 : at1, held = top + (outside ? tap - 1 : two && !a1 ? turns - 1 : turns) * T;
  const far = arm + m.past + (coarse && two ? 21.5 - m.past : 0);
  /** Narrow, the name of c1 stands inside its line, beside the coarse winding: outside there is no room. */
  const c1Inside = coarse && size === "slim";
  const right = far + (coarse && !c1Inside ? 20 : 5);
  return { two, coarse, H, floor, turns, tap, node, first, T, r, top, foot, held, out, lead, line, A, B, at1, arm, far, right, c1Inside, mid, under };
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
  const { two, coarse, H, floor, turns, tap, node, first, T, r, top, foot, held, out, lead, line, A, B, at1, arm, far, right, c1Inside, mid, under } = g;
  const y = (k: number) => top + k * T;
  const letter = SKETCHES[size].letter;
  const on = (lit: boolean) => lit || undefined;

  const dim = (id: DistanceId, reach: string, body: ReactNode, x: number, anchor: "start" | "middle" | "end") => ids.includes(id) ? (
    <g className="dim" data-hot={hot === id || undefined} onMouseEnter={() => onHot(id)} onClick={() => onPick(id)}>
      <path className="reach" d={reach} />
      {body}
      <text className="letter" data-word={id === "earth" || undefined} x={x} y={mid(id) + DROP - (id === "earth" ? 2 : 0)} textAnchor={anchor}>{id === "earth" ? earth : id}</text>
    </g>
  ) : null;
  /** The line twice: the grey one stays, the accent one opens over it from the middle. */
  const upright = (id: DistanceId, x: number, y1: number, y2: number, ext: string, inside = id === "a") => dim(id, `M${x} ${y1}V${y2}`, <>
    <path className="ext" d={ext} />
    <path className="line" d={`M${x} ${y1 + 4}V${y2 - 4}`} />
    <path className="line lit" pathLength={1} d={`M${x} ${y1 + 4}V${y2 - 4}`} />
    <path className="tip" d={tip(x, y1, "up") + tip(x, y2, "down")} />
  </>, inside ? x - 5.5 : x + letter + (id === "earth" ? 3 : 0), inside ? "end" : "start");
  const level = (id: DistanceId, at: number, from: number) => dim(id, `M${A} ${at}H${B}`, <>
    <path className="ext" d={`M${A} ${from}V${at + (at > from ? 4 : -4)}M${B} ${from}V${at + (at > from ? 4 : -4)}`} />
    <path className="line" d={`M${A + 4} ${at}H${B - 4}`} />
    <path className="line lit" pathLength={1} d={`M${A + 4} ${at}H${B - 4}`} />
    <path className="tip" d={tip(A, at, "left") + tip(B, at, "right")} />
  </>, (A + B) / 2, "middle");

  /** a is drawn at the first phase; a1, c1 and the way to earth at the last one. */
  const phase = (x: number) => {
    const axis = x - lead, a = hot === "a" && x === A, a1 = hot === "a1" && x === B, one = (k: number) => a1 && k === tap;
    const turn = (y1: number) => `M${axis} ${y1}a${r} ${r} 0 0 0 0 ${T}`;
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
        <path className="ink" d={`M${axis} ${first + 2 * T}V${top - 13.5}M${axis} ${top}v-4.5l-5 -7.5`} />
      </> : null}
      {Array.from({ length: turns }, (_, k) => <path key={k} className="coil" data-on={on(a || one(k))} d={turn(y(k))} />)}
      {Array.from({ length: turns + 1 }, (_, k) => contact(y(k),
        (a && (k === 0 || k === turns)) || one(k) || one(k - 1) || (hot === "b" && k === turns), a || one(k) || one(k - 1)))}
    </>;
  };
  const atOutput = on(hot === "earth" || hot === "c1");

  return (
    <svg className="insul-sketch" data-size={size} data-hot={hot ?? undefined} onMouseLeave={() => onHot(null)} width={right} height={H} viewBox={`0 0 ${right} ${H}`} preserveAspectRatio="xMinYMax meet" aria-hidden>
      {upright("earth", far, out, floor, `M${arm + 7} ${out}H${far + 4}`)}
      {upright("a", line, top, foot, `M${line - 4} ${top}H${A - lead - 3}M${line - 4} ${foot}H${A - lead - 3}`)}
      {upright("a1", at1, y(tap), y(tap + 1), `M${B + 7} ${y(tap)}H${at1 + 4}M${B + 7} ${y(tap + 1)}H${at1 + 4}`)}
      {two ? level("b", under("b"), foot + 7) : null}
      {upright("c1", far, first, out, `M${B + 7} ${first}H${far + 4}M${arm + 7} ${out}H${far + 4}`, c1Inside)}
      {coarse && two ? level("c2", under("c2"), first - 7) : null}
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
