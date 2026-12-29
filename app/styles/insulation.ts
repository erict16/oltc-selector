import { css } from "./css";

/** The insulation card: two class rows, and the winding sketch whose dimension runs into the kV boxes. */
export const insulation = css`
.page .sheet-section.insul { padding-bottom: 1.5rem; }
.insul-panel {
  display: grid;
  /* The boxes stand in the column of the menus above, edge to edge. */
  grid-template-columns: minmax(9.75rem, 1fr) minmax(0, 13rem);
  margin: 0 1.5rem;
}
/* The sketch stands on the same plate as the one on the result card; its lines leave it for the boxes. */
.insul-panel::before {
  content: "";
  grid-area: 1 / 1;
  margin: 10px 16px 0 0;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--surface-2) radial-gradient(circle, var(--sketch-dot) 1px, transparent 1.2px) 0 0 / 16px 16px;
}
.insul-panel > div { grid-area: 1 / 2; }
.insul-svg { --inset: 12px; position: relative; grid-area: 1 / 1; display: block; width: calc(100% - var(--inset)); margin-left: var(--inset); overflow: visible; }
.insul-svg path, .insul-svg line { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.insul-svg .ink, .insul-svg .node { stroke: var(--color-ink-2); stroke-width: 1.35; }
.insul-svg .node { fill: var(--surface); }
.insul-svg text { fill: var(--color-ink); font-size: 0.75rem; }
.insul-svg .coil, .insul-svg .tap path { stroke: var(--color-accent); stroke-width: 1.35; }
.insul-svg .tap circle { fill: var(--color-accent); }
.insul-svg .tap .ring { opacity: 0; }
.insul-svg .tap[data-on] .ring { opacity: 0.22; }
.insul-svg .coil[data-on] { stroke-width: 2; }
.insul-svg .goes-on { stroke-dasharray: 2 4; }
.insul-svg .hatch { stroke: var(--icon-soft); stroke-width: 0.9; }
/* The distance in hand stays in full colour; the rest of the sketch steps back. */
.insul-svg[data-hot] :is(.coil, .tap):not([data-on]), .insul-svg[data-hot] .dim:not([data-hot]) { opacity: 0.38; }
.insul-svg .phases { pointer-events: none; }
.insul-svg .dim { color: var(--icon-soft); cursor: pointer; }
.insul-svg .dim[data-hot] { color: var(--color-accent); }
.insul-svg .line { stroke: currentColor; stroke-width: 0.9; vector-effect: non-scaling-stroke; }
.insul-svg .dim[data-hot] .line { stroke-width: 1.5; }
.insul-svg .ext { stroke: currentColor; stroke-width: 0.8; opacity: 0.5; }
.insul-svg .tip { fill: currentColor; }
.insul-svg .grab { stroke: transparent; stroke-width: 18; }
.insul-svg .zone { fill: var(--color-accent); opacity: 0; }
.insul-svg .dim[data-hot] .zone { opacity: 0.09; }

.insul-head, .insul-pair { display: grid; grid-template-columns: 1fr 1fr; }
.insul-head { height: 40px; padding-top: 14px; text-align: center; font-size: 0.75rem; line-height: 1rem; color: var(--color-muted); }
.insul-row { height: 70px; }
.insul-row:last-child { height: 60px; }
.insul-name { display: flex; height: 24px; align-items: center; gap: 0.375rem; font-size: 0.8125rem; color: var(--color-ink-2); white-space: nowrap; }
.insul-name span { overflow: hidden; text-overflow: ellipsis; }
.insul-name b { --selector-weight: 600; font-weight: 600; color: var(--color-ink); }
.insul-row[data-hot] .insul-name, .insul-row[data-hot] .insul-name b { color: var(--color-accent); }
.insul-pair {
  height: 36px;
  border: 1px solid var(--color-control-line);
  border-radius: 8px;
  background: var(--surface);
  box-shadow: var(--shadow-control);
  overflow: hidden;
}
.insul-pair:hover { border-color: var(--color-muted); }
.insul-row[data-hot] .insul-pair { border-color: var(--color-accent); }
.insul-row:focus-within .insul-pair { border-color: var(--color-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-accent) 16%, transparent); }
.insul-kv { position: relative; min-width: 0; }
.insul-kv + .insul-kv { border-left: 1px solid var(--color-line); }
.insul-kv::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 2.5px;
  background: var(--bar-fill);
  transform: scaleX(var(--share));
  transform-origin: left;
}
.insul-in {
  width: 100%;
  height: 100%;
  border: 0;
  outline: 0;
  background: none;
  text-align: center;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  color: var(--color-ink);
  scroll-margin-block: 1rem;
}
.insul-in::placeholder { color: var(--color-muted); opacity: 0.8; }
.insul-in:focus::placeholder { opacity: 0; }
.insul-kv:focus-within { background: color-mix(in srgb, var(--color-accent) 6%, transparent); }

/* A wide single column: the sketch stays beside its boxes, not a long line away. */
@media (min-width: 640px) and (max-width: 1023px) {
  .insul-panel::before { width: 12.5rem; justify-self: end; }
  .insul-svg { width: 12.5rem; margin-left: auto; }
}
@media (min-width: 1024px) {
  .insul-panel { grid-template-columns: minmax(9.75rem, 1fr) minmax(0, 52%); }
  .insul-svg { --inset: 24px; }
}
@media (max-width: 1023px) {
  .insul-in { font-size: 1rem; scroll-margin-block-start: 10rem; }
}
@media (max-width: 639px) {
  .insul-panel { grid-template-columns: minmax(9.75rem, 1fr) minmax(0, 11rem); margin-inline: 1rem; }
  /* Taller boxes for a finger, on the same middle line. */
  .insul-name { height: 22px; font-size: 0.75rem; }
  .insul-pair { height: 40px; }
}
@media (prefers-reduced-motion: no-preference) {
  .insul-kv::after { transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1); }
  .insul-pair, .insul-name b { transition: border-color 160ms ease, box-shadow 160ms ease, color 160ms ease; }
  .insul-svg .moves, .insul-svg .stretch { transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
  .insul-svg .dim { transition: color 160ms ease, opacity 200ms ease; }
  .insul-svg .zone { transition: opacity 200ms ease; }
  .insul-svg .coil, .insul-svg .tap, .insul-svg .ring { transition: opacity 200ms ease; }
}
`;
