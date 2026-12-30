/**
 * The sea behind the two pixel looks (2026-12-29 Eric, after recordings of a
 * writing page): hammerheads, jellyfish and a diver, each a solid body lit
 * from above and read off one character cell at a time. This file only works
 * out the cells; components/DeepSea.tsx draws them.
 *
 * World axes: x right, y up, z towards the reader, in CSS pixels from the
 * middle of the window. The camera looks down by PITCH, so the sweep of a
 * tail shows.
 */

/** Creatures by tint; the sharks are solid tiles, the rest glows. */
export const TINT = { none: 0, slate: 1, warm: 2, sand: 3, teal: 4, violet: 5, abyss: 6, diver: 7, drift: 8 } as const;
export const isSolid = (tint: number) => tint >= TINT.slate && tint <= TINT.sand;

export interface Grid {
  cw: number;
  ch: number;
  cols: number;
  rows: number;
  /** 0 to 1: how much light the cell gives back. */
  lum: Float32Array;
  /** Larger is nearer. */
  depth: Float32Array;
  tint: Uint8Array;
  /** A character code the cell must show, 0 to pick one by its light. */
  mark: Uint8Array;
}

export function makeGrid(width: number, height: number, cw: number, ch: number): Grid {
  const cols = Math.ceil(width / cw);
  const rows = Math.ceil(height / ch);
  const n = cols * rows;
  return { cw, ch, cols, rows, lum: new Float32Array(n), depth: new Float32Array(n), tint: new Uint8Array(n), mark: new Uint8Array(n) };
}

function clear(g: Grid) {
  g.lum.fill(0);
  g.depth.fill(-Infinity);
  g.tint.fill(0);
  g.mark.fill(0);
}

/** A steady pseudo-random 0 to 1 for a pair of whole numbers. */
export function hash(a: number, b: number): number {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

type V3 = [number, number, number];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const PITCH = 0.62;
const COS = Math.cos(PITCH);
const SIN = Math.sin(PITCH);
/** Camera distance: near passes loom, far ones shrink. */
const FOCAL = 1500;
const LIGHT = unit([-0.28, 0.74, 0.6]);

function put(g: Grid, x: number, y: number, z: number, lum: number, tint: number, mark = 0) {
  const c = Math.floor(x / g.cw);
  const r = Math.floor(y / g.ch);
  if (c < 0 || r < 0 || c >= g.cols || r >= g.rows) return;
  const i = r * g.cols + c;
  if (z < g.depth[i]!) return;
  // Strands of one jellyfish share a depth: the brighter one stays.
  if (z === g.depth[i] && lum < g.lum[i]!) return;
  g.depth[i] = z;
  g.lum[i] = lum;
  g.tint[i] = tint;
  g.mark[i] = mark;
}

/** A corner on screen: x, y, depth, light. */
type Corner = [number, number, number, number];

function triangle(g: Grid, a: Corner, b: Corner, c: Corner, tint: number) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-3) return;
  const c0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]) / g.cw));
  const c1 = Math.min(g.cols - 1, Math.floor(Math.max(a[0], b[0], c[0]) / g.cw));
  const r0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]) / g.ch));
  const r1 = Math.min(g.rows - 1, Math.floor(Math.max(a[1], b[1], c[1]) / g.ch));
  for (let r = r0; r <= r1; r++) {
    const y = (r + 0.5) * g.ch;
    for (let q = c0; q <= c1; q++) {
      const x = (q + 0.5) * g.cw;
      const u = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
      const v = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
      const w = 1 - u - v;
      if (u < -0.001 || v < -0.001 || w < -0.001) continue;
      const z = u * a[2] + v * b[2] + w * c[2];
      const i = r * g.cols + q;
      if (z <= g.depth[i]!) continue;
      g.depth[i] = z;
      g.lum[i] = u * a[3] + v * b[3] + w * c[3];
      g.tint[i] = tint;
      g.mark[i] = 0;
    }
  }
}

/* ── Hammerhead ─────────────────────────────────────────────────────── */

/** Along the body, nose to tail root: place, half height, half width (of its length). */
const BODY: ReadonlyArray<readonly [number, number, number]> = [
  [0.02, 0.016, 0.034], [0.07, 0.036, 0.044], [0.13, 0.055, 0.052], [0.2, 0.074, 0.066], [0.28, 0.09, 0.076], [0.36, 0.095, 0.08],
  [0.45, 0.089, 0.074], [0.54, 0.075, 0.062], [0.63, 0.059, 0.049], [0.72, 0.044, 0.037], [0.81, 0.031, 0.026], [0.9, 0.022, 0.019], [0.97, 0.019, 0.014],
];
const RING = 12;
/** Flat parts: place along the body, out to the side, up. */
const FINS: ReadonlyArray<readonly [V3, V3, V3]> = [
  // First and second dorsal.
  [[0.27, 0, 0.075], [0.44, 0, 0.07], [0.455, 0, 0.24]],
  [[0.71, 0, 0.028], [0.77, 0, 0.024], [0.785, 0, 0.07]],
  // Pectorals, swept back.
  [[0.22, 0.05, -0.03], [0.36, 0.055, -0.03], [0.43, 0.25, -0.09]],
  [[0.22, -0.05, -0.03], [0.36, -0.055, -0.03], [0.43, -0.25, -0.09]],
  // Pelvic pair.
  [[0.62, 0.03, -0.03], [0.68, 0.025, -0.025], [0.71, 0.08, -0.055]],
  [[0.62, -0.03, -0.03], [0.68, -0.025, -0.025], [0.71, -0.08, -0.055]],
  // Tail: the long upper lobe, the short lower one.
  [[0.93, 0, 0.014], [1.04, 0, 0], [1.19, 0, 0.21]],
  [[0.93, 0, -0.012], [1.04, 0, 0.005], [1.11, 0, -0.13]],
];
/** The hammer, tip to tip: out to the side, back from the nose, half its depth, half its thickness. */
const HAMMER: ReadonlyArray<readonly [number, number, number, number]> = [
  [-0.155, 0.062, 0.014, 0.012], [-0.14, 0.05, 0.03, 0.018], [-0.08, 0.036, 0.034, 0.02], [0, 0.026, 0.036, 0.024],
  [0.08, 0.036, 0.034, 0.02], [0.14, 0.05, 0.03, 0.018], [0.155, 0.062, 0.014, 0.012],
];

interface Shark {
  tint: number;
  /** Of the window: the middle of its round, and how far it reaches. */
  at: readonly [number, number];
  reach: readonly [number, number];
  /** Of the usual length. */
  size: number;
  /** Pixels a second; the sign is the way round. The tail beat in `shark` goes with it, or they tread water. */
  speed: number;
  /** Where on the round it starts, in turns. */
  start: number;
}

const SHARKS: readonly Shark[] = [
  { tint: TINT.warm, at: [0.36, 0.3], reach: [0.46, 0.2], size: 0.98, speed: -34, start: 0.42 },
  { tint: TINT.slate, at: [0.6, 0.66], reach: [0.5, 0.3], size: 1.18, speed: 36, start: 0.2 },
  { tint: TINT.sand, at: [0.78, 0.5], reach: [0.36, 0.36], size: 0.84, speed: -28, start: 0.02 },
  { tint: TINT.warm, at: [0.7, 0.26], reach: [0.44, 0.16], size: 1.02, speed: 31, start: 0.86 },
  { tint: TINT.slate, at: [0.2, 0.62], reach: [0.34, 0.34], size: 0.9, speed: 30, start: 0.6 },
];

/* ── Jellyfish ──────────────────────────────────────────────────────── */

/** Narrower than this is a phone: cards fill the window, and the sea is seen through them. */
export const NARROW = 700;

interface Jelly { tint: number; at: readonly [number, number]; narrow: readonly [number, number]; size: number; beat: number; seed: number; depth: number }

const JELLIES: readonly Jelly[] = [
  { tint: TINT.violet, at: [0.045, 0.66], narrow: [0.24, 0.7], size: 1, beat: 1.25, seed: 3, depth: -180 },
  { tint: TINT.teal, at: [0.955, 0.25], narrow: [0.78, 0.27], size: 0.92, beat: 1.45, seed: 11, depth: -120 },
  { tint: TINT.abyss, at: [0.425, 0.44], narrow: [0.5, 0.46], size: 0.8, beat: 1.1, seed: 23, depth: -420 },
];

const SPINE = 30;
const DASH = 45;
const RING_O = 111;

export interface Ripple { x: number; y: number; age: number }

/** What moves, and where it has got to. */
export class DeepSea {
  readonly coarse: Grid;
  /** The diver is drawn in a smaller hand. */
  readonly fine: Grid;
  time = 0;
  readonly ripples: Ripple[] = [];
  /** Fewer on a phone, where a card fills the window. */
  private readonly sharks: readonly Shark[];
  private readonly turn: number[];
  private readonly fright: number[];
  private readonly beat: number[];
  /** Phones get smaller animals, but never toys. */
  private readonly scale: number;

  constructor(readonly width: number, readonly height: number, cell: { coarse: [number, number]; fine: [number, number] }) {
    this.coarse = makeGrid(width, height, ...cell.coarse);
    this.fine = makeGrid(width, height, ...cell.fine);
    this.scale = clamp(Math.min(width / 1440, height / 800), 0.62, 1.3);
    this.sharks = width < NARROW ? SHARKS.slice(0, 3) : SHARKS;
    this.turn = SHARKS.map((s) => s.start * Math.PI * 2);
    this.fright = SHARKS.map(() => 0);
    this.beat = JELLIES.map((j) => j.seed);
  }

  /** Carry on from another size of the same window. */
  resume(from: DeepSea) {
    this.time = from.time;
    from.turn.forEach((v, i) => { this.turn[i] = v; });
    from.beat.forEach((v, i) => { this.beat[i] = v; });
  }

  /** A touch of the open water: a ring runs out and the sharks near it bolt. */
  touch(x: number, y: number) {
    this.ripples.push({ x, y, age: 0 });
    if (this.ripples.length > 4) this.ripples.shift();
    this.sharks.forEach((s, i) => {
      const [hx, hy] = this.project(this.round(s, this.turn[i]!));
      if (Math.hypot(hx - x, hy - y) < 420 * this.scale) this.fright[i] = 1;
    });
  }

  step(dt: number) {
    this.time += dt;
    this.sharks.forEach((s, i) => {
      this.fright[i] = this.fright[i]! * Math.exp(-dt * 0.9);
      this.turn[i] = this.turn[i]! + (s.speed * this.scale * (1 + 5 * this.fright[i]!) * dt) / this.pace(s, this.turn[i]!);
    });
    JELLIES.forEach((j, i) => { this.beat[i] = this.beat[i]! + j.beat * dt; });
    for (const r of this.ripples) r.age += dt;
    while (this.ripples[0] && this.ripples[0].age > 2.6) this.ripples.shift();
  }

  /** Works out every cell for the present moment. */
  render() {
    clear(this.coarse);
    clear(this.fine);
    this.drift();
    JELLIES.forEach((j, i) => this.jelly(j, this.beat[i]!));
    this.sharks.forEach((s, i) => this.shark(s, this.turn[i]!, i));
    this.diver();
    this.ring();
  }

  private project(p: V3): V3 {
    const y = p[1] * COS - p[2] * SIN;
    const z = p[2] * COS + p[1] * SIN;
    const k = FOCAL / Math.max(FOCAL - z, 300);
    return [this.width / 2 + p[0] * k, this.height / 2 - y * k, z];
  }

  /** The round a shark swims: a slanting oval in depth, so it turns away and comes back. */
  private round(s: Shark, u: number): V3 {
    const { width: w, height: h } = this;
    const wide = Math.max(w * s.reach[0], 300 * this.scale);
    const deep = Math.max(h * s.reach[1], 260 * this.scale) * 1.25;
    return [
      (s.at[0] - 0.5) * w + Math.cos(u) * wide,
      ((0.5 - s.at[1]) * h) / COS + Math.sin(u * 2 + s.start * 9) * h * 0.05,
      Math.sin(u) * deep,
    ];
  }

  private pace(s: Shark, u: number): number {
    const a = this.round(s, u - 0.01);
    const b = this.round(s, u + 0.01);
    return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.02;
  }

  private shark(s: Shark, turn: number, n: number) {
    const L = 400 * this.scale * s.size;
    const way = Math.sign(s.speed);
    const line: V3[] = [];
    let u = turn;
    // The body lies along the way it has just come, so it bends as it turns.
    for (let k = 0; k <= SPINE; k++) {
      line.push(this.round(s, u));
      u -= (way * (L * 1.25)) / SPINE / this.pace(s, u);
    }
    const swim = this.time * (1.4 + 0.17 * n) + n * 2 + turn * 2;
    const frames = line.map((p, k) => {
      const t = unit(add(line[Math.max(0, k - 1)]!, line[Math.min(SPINE, k + 1)]!, -1));
      const side = unit(cross(t, [0, 1, 0]));
      const at = (k / SPINE) * 1.25;
      const sway = L * (0.012 + 0.1 * at ** 1.8) * Math.sin(at * 5.4 - swim);
      return { p: add(p, side, sway), t, side };
    });
    // The tail wave turns each slice of the body as well as moving it.
    const spine = frames.map((f, k) => {
      const t = unit(add(frames[Math.max(0, k - 1)]!.p, frames[Math.min(SPINE, k + 1)]!.p, -1));
      const side = unit(cross(t, [0, 1, 0]));
      return { p: f.p, side, up: cross(side, t) };
    });
    const at = (place: number, out: number, up: number): V3 => {
      const f = clamp((place / 1.25) * SPINE, 0, SPINE - 0.001);
      const k = Math.floor(f);
      const a = spine[k]!;
      const b = spine[k + 1]!;
      const p: V3 = [mix(a.p[0], b.p[0], f - k), mix(a.p[1], b.p[1], f - k), mix(a.p[2], b.p[2], f - k)];
      return add(add(p, a.side, out * L), a.up, up * L);
    };
    const corner = (p: V3, normal: V3): Corner => {
      const [x, y, z] = this.project(p);
      const ny = normal[1] * COS - normal[2] * SIN;
      const nz = normal[2] * COS + normal[1] * SIN;
      const d = Math.max(0, normal[0] * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
      const fog = clamp(0.88 + z / 1600, 0.5, 1.05);
      return [x, y, z, (0.3 + 0.42 * d + 0.4 * d ** 8) * fog];
    };
    const skin = (rings: V3[][], hubs: V3[]) => {
      const lit = rings.map((ring, k) => ring.map((p) => corner(p, unit(add(p, hubs[k]!, -1)))));
      for (let k = 0; k + 1 < lit.length; k++) {
        const a = lit[k]!;
        const b = lit[k + 1]!;
        for (let j = 0; j < RING; j++) {
          const m = (j + 1) % RING;
          triangle(this.coarse, a[j]!, b[j]!, a[m]!, s.tint);
          triangle(this.coarse, a[m]!, b[j]!, b[m]!, s.tint);
        }
      }
    };
    const angles = Array.from({ length: RING }, (_, j) => (j / RING) * Math.PI * 2);
    skin(
      BODY.map(([place, tall, wide]) => angles.map((q) => at(place, Math.cos(q) * wide, Math.sin(q) * tall))),
      BODY.map(([place]) => at(place, 0, 0)),
    );
    skin(
      HAMMER.map(([out, back, deep, thick]) => angles.map((q) => at(back + Math.cos(q) * deep, out, Math.sin(q) * thick))),
      HAMMER.map(([out, back]) => at(back, out, 0)),
    );
    for (const fin of FINS) {
      const [a, b, c] = fin.map(([place, out, up]) => at(place, out, up)) as [V3, V3, V3];
      let normal = unit(cross(add(b, a, -1), add(c, a, -1)));
      if (normal[1] * SIN + normal[2] * COS < 0) normal = [-normal[0], -normal[1], -normal[2]];
      triangle(this.coarse, corner(a, normal), corner(b, normal), corner(c, normal), s.tint);
    }
    for (const out of [-0.158, 0.158]) {
      const [x, y, z] = this.project(at(0.045, out, 0.004));
      put(this.coarse, x, y, z + 14, 0.86, s.tint, RING_O);
    }
  }

  private jelly(j: Jelly, beat: number) {
    const g = this.coarse;
    const t = this.time;
    const R = 78 * this.scale * j.size;
    // A quick squeeze, then a long glide.
    const squeeze = Math.max(0, Math.sin(beat)) ** 2;
    const w = R * (1.06 - 0.2 * squeeze);
    const h = R * (0.92 + 0.16 * squeeze);
    // At the edges of a phone they would be cut to a strip beside the cards.
    const [ax, ay] = this.width < NARROW ? j.narrow : j.at;
    const cx = this.width * ax + Math.sin(t * 0.11 + j.seed) * this.width * 0.022;
    const cy = this.height * ay + Math.sin(t * 0.085 + j.seed * 2) * this.height * 0.07 - squeeze * R * 0.1;
    const lean = Math.sin(t * 0.21 + j.seed) * 0.16;
    const dim = j.tint === TINT.abyss ? 0.6 : 1;
    for (let y = cy - h * 1.05; y < cy + h * 0.45; y += g.ch) {
      for (let x = cx - w * 1.2; x < cx + w * 1.2; x += g.cw) {
        // Read at the middle of the cell, so that the bell keeps its edge.
        const px = (Math.floor(x / g.cw) + 0.5) * g.cw;
        const py = (Math.floor(y / g.ch) + 0.5) * g.ch;
        const u = (px - cx + (py - cy) * lean) / w;
        const v = (py - cy) / h;
        const hem = 0.2 + 0.07 * Math.cos(u * 13 + j.seed);
        if (v > hem || Math.abs(u) > 1 || (v < 0 && u * u + v * v > 1)) continue;
        const face = v < 0 ? Math.sqrt(Math.max(0, 1 - u * u - v * v)) : Math.sqrt(1 - u * u);
        const rib = Math.cos(Math.asin(clamp(u / Math.sqrt(Math.max(0.02, 1 - Math.min(v, 0) ** 2)), -1, 1)) * 11);
        const band = v > -0.12 && v < 0.12 ? 0.26 : 0;
        put(g, px, py, j.depth, dim * clamp(0.34 + 0.2 * (1 - face) + 0.1 * rib + band + 0.12 * squeeze - (v < -0.82 ? 0.16 : 0), 0.08, 1), j.tint);
      }
    }
    const strand = (from: number, long: number, bright: number, sway: number, seed: number) => {
      const steps = Math.ceil((long * R) / (g.ch * 0.5));
      for (let k = 0; k < steps; k++) {
        const f = k / steps;
        const wave = Math.sin(f * 4.6 - beat * 0.9 + seed) * sway * f;
        const y = cy + h * 0.12 + f * long * R * (1 - 0.1 * squeeze);
        const x = cx + from * w * (0.9 + 0.4 * f) - lean * (y - cy) * 1.8 + wave * R;
        const light = bright * (1 - f) ** 0.8;
        if (hash(Math.floor(y / g.ch), seed * 7) < f * 0.45) continue;
        put(g, x, y, j.depth, dim * clamp(light, 0.05, 1), j.tint);
      }
    };
    for (let k = 0; k < 15; k++) {
      strand(-0.94 + (k / 14) * 1.88, 1.9 + 1.3 * hash(k, j.seed), 0.42, 0.42, j.seed + k * 1.7);
    }
    for (let k = 0; k < 4; k++) strand(-0.24 + k * 0.16, 1.15 + 0.5 * hash(k, j.seed + 1), 1, 0.16, j.seed + k);
  }

  private diver() {
    const g = this.fine;
    const t = this.time;
    const L = 146 * this.scale;
    const u = t * 0.045 + 0.9;
    const x = this.width * (0.5 + 0.47 * Math.sin(u));
    const y = this.height * (0.62 + 0.27 * Math.sin(u * 1.7 + 1));
    const dir = Math.cos(u) >= 0 ? 1 : -1;
    const tilt = Math.sin(t * 0.33) * 0.5 - 0.18;
    const [c, s] = [Math.cos(tilt), Math.sin(tilt)];
    /** Body lengths ahead and up, to the screen. */
    const at = (a: number, b: number): [number, number] => [x + dir * (a * c - b * s) * L, y - (a * s + b * c) * L];
    const limbs: Array<[from: [number, number], to: [number, number], r: number, lit: number]> = [];
    const limb = (a: [number, number], b: [number, number], r: number, lit = 1) => { limbs.push([at(...a), at(...b), r * L, lit]); };
    limb([0.28, 0], [-0.1, -0.01], 0.125);
    limb([0.24, 0.13], [-0.06, 0.13], 0.075, 0.75);
    limb([0.47, 0.03], [0.48, 0.04], 0.105, 1.15);
    const reach = Math.sin(t * 0.8) * 0.06;
    limb([0.27, -0.05], [0.42, -0.21 + reach], 0.052);
    limb([0.42, -0.21 + reach], [0.58, -0.2 + reach], 0.044);
    for (const side of [1, -1]) {
      const kick = Math.sin(t * 2.4) * side;
      const knee: [number, number] = [-0.4, 0.01 + kick * 0.17];
      const foot: [number, number] = [-0.66, 0.03 + kick * 0.27 + Math.cos(t * 2.4) * side * 0.05];
      limb([-0.12, 0], knee, 0.072, 0.95);
      limb(knee, foot, 0.055, 0.9);
      limb(foot, [foot[0] - 0.24, foot[1] - kick * 0.09], 0.05, 1.1);
    }
    for (const [[ax, ay], [bx, by], r, lit] of limbs) {
      const [dx, dy] = [bx - ax, by - ay];
      const long = dx * dx + dy * dy || 1;
      for (let py = (Math.floor((Math.min(ay, by) - r) / g.ch) + 0.5) * g.ch; py < Math.max(ay, by) + r; py += g.ch) {
        for (let px = (Math.floor((Math.min(ax, bx) - r) / g.cw) + 0.5) * g.cw; px < Math.max(ax, bx) + r; px += g.cw) {
          const k = clamp(((px - ax) * dx + (py - ay) * dy) / long);
          const [ox, oy] = [(px - ax - k * dx) / r, (py - ay - k * dy) / r];
          const off = ox * ox + oy * oy;
          if (off > 1) continue;
          const d = Math.max(0, ox * LIGHT[0] - oy * LIGHT[1] + Math.sqrt(1 - off) * LIGHT[2]);
          put(g, px, py, Math.sqrt(1 - off) * r, clamp((0.3 + 0.62 * d) * lit), TINT.diver);
        }
      }
    }
    // Breath, in bursts.
    const [hx, hy] = at(0.56, 0.06);
    for (let k = 0; k < 6; k++) {
      const age = (t * 0.42 + k * 0.035) % 1;
      put(this.coarse, hx + Math.sin(age * 9 + k * 2) * 7 + (k % 3) * 6 - 6, hy - 10 - age * 150 * this.scale - k * 3, 0, 0.75 * (1 - age), TINT.drift, RING_O);
    }
  }

  /** Specks in the water, and the current along the bottom. */
  private drift() {
    const g = this.coarse;
    const t = this.time;
    const n = Math.round((this.width * this.height) / 21000);
    for (let k = 0; k < n; k++) {
      const x = (hash(k, 1) * this.width + t * (3 + 9 * hash(k, 2))) % this.width;
      const y = hash(k, 3) * this.height + Math.sin(t * 0.2 + k) * 14;
      put(g, x, y, -900, 0.16 + 0.42 * (0.5 + 0.5 * Math.sin(t * 0.7 + k * 2.4)), TINT.drift, DASH);
    }
    for (let q = 0; q < g.cols; q++) {
      const x = q * g.cw;
      const swell = this.height * (0.95 + 0.03 * Math.sin(x * 0.006 + t * 0.16));
      for (let k = -3; k <= 3; k++) {
        const r = Math.floor(swell / g.ch) + k;
        const flow = Math.floor(q - t * (0.7 + 0.12 * k));
        if (hash(flow, r + 90) > 0.15 - Math.abs(k) * 0.025) continue;
        put(g, x, (r + 0.5) * g.ch, -900, 0.3 + 0.3 * hash(flow, r), TINT.drift, DASH);
      }
    }
  }

  private ring() {
    const g = this.coarse;
    for (const { x, y, age } of this.ripples) {
      const far = 30 + 330 * (1 - Math.exp(-age * 1.1));
      const fade = Math.exp(-age * 1.35);
      const c0 = Math.max(0, Math.floor((x - far - 20) / g.cw));
      const c1 = Math.min(g.cols - 1, Math.ceil((x + far + 20) / g.cw));
      const r0 = Math.max(0, Math.floor((y - far - 20) / g.ch));
      const r1 = Math.min(g.rows - 1, Math.ceil((y + far + 20) / g.ch));
      for (let r = r0; r <= r1; r++) {
        for (let q = c0; q <= c1; q++) {
          const d = Math.abs(Math.hypot((q + 0.5) * g.cw - x, (r + 0.5) * g.ch - y) - far);
          if (d > 16) continue;
          const i = r * g.cols + q;
          const lift = fade * (1 - d / 16);
          if (g.tint[i]) g.lum[i] = clamp(g.lum[i]! + lift * 0.6);
          else if (hash(q, r) < 0.6) {
            g.lum[i] = lift * 0.8;
            g.tint[i] = TINT.drift;
            g.mark[i] = DASH;
          }
        }
      }
    }
  }
}
