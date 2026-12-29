import { css } from "./css";

/** The insulation card: two class scales, and the winding sketch whose dimension runs into the kV boxes. */
export const insulation = css`
.page .sheet-section.insul { padding-bottom: 1.5rem; }
.scale { padding-inline: 1.5rem; }
.scale + .scale { margin-top: 0.75rem; }
.scale-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  height: 2.25rem;
  font-size: 0.875rem;
  color: var(--color-ink-2);
}
.scale-note { color: var(--color-muted); }
.scale-value { font-size: 1.375rem; line-height: 1; letter-spacing: -0.015em; font-variant-numeric: tabular-nums; color: var(--color-ink); }
.scale-value small { margin-left: 0.25rem; font-size: 0.8125rem; letter-spacing: 0; color: var(--color-muted); }

.scale-track {
  display: flex;
  height: 2.5rem;
  padding: 3px;
  border-radius: 11px;
  background: var(--surface-3);
}
.scale-classes {
  position: relative;
  display: grid;
  flex: 1;
  min-width: 0;
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  margin-left: 0.25rem;
}
.scale-thumb {
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(100% / var(--n));
  border-radius: 8px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1.5px var(--color-accent), 0 1px 3px rgb(var(--shadow-rgb) / 0.1);
  transform: translateX(calc(var(--i) * 100%));
  opacity: 0;
}
.scale-thumb[data-shown] { opacity: 1; }
[data-pinned] > .scale-thumb { background: var(--color-accent); }
.scale-item {
  position: relative;
  display: grid;
  place-items: center;
  border-radius: 8px;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  color: var(--color-ink-2);
  cursor: pointer;
}
.scale-auto { flex: none; min-width: 3rem; padding-inline: 0.625rem; }
.scale-item input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: inherit; }
.scale-item:hover:not([data-on]):not([data-off]) { color: var(--color-ink); background: rgb(var(--ink-rgb) / 0.05); }
.scale-classes > .scale-item[data-on] { color: var(--color-accent); }
.scale-auto[data-on] { color: var(--color-accent-ink); background: var(--color-accent); box-shadow: 0 1px 3px rgb(var(--shadow-rgb) / 0.18); }
.scale-classes[data-pinned] > .scale-item[data-on] { color: var(--color-accent-ink); }
.scale-item[data-off] { color: var(--color-caption); opacity: 0.45; cursor: not-allowed; }
.scale-item:has(input:focus-visible) { outline: 2px solid var(--color-accent); outline-offset: 2px; }

.insul-panel {
  display: grid;
  grid-template-columns: clamp(9.25rem, 40%, 11rem) minmax(0, 1fr);
  margin: 1.25rem 1.5rem 0;
  padding: 0 1rem 0 0;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--surface-2) radial-gradient(circle, var(--sketch-dot) 1px, transparent 1.2px) 0 0 / 16px 16px;
}
.insul-svg { display: block; width: 100%; margin-bottom: 1rem; overflow: visible; }
.insul-svg path, .insul-svg line { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.insul-svg .ink, .insul-svg .node { stroke: var(--color-ink-2); stroke-width: 1.35; }
.insul-svg .node { fill: var(--surface); }
.insul-svg text { fill: var(--color-ink); font-size: 0.75rem; }
.insul-svg .coil, .insul-svg .tap path { stroke: var(--color-accent); stroke-width: 1.35; }
.insul-svg .tap circle { fill: var(--color-accent); }
.insul-svg .tap .ring { opacity: 0; }
.insul-svg .tap[data-on] .ring { opacity: 0.22; }
.insul-svg .coil[data-on] { stroke-width: 2; }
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
.insul-svg .dim[data-hot] .zone { opacity: 0.13; }

.insul-head, .insul-pair { display: grid; grid-template-columns: 1fr 1fr; }
.insul-head { height: 42px; padding-top: 14px; text-align: center; font-size: 0.75rem; line-height: 1rem; color: var(--color-muted); }
.insul-row { height: 70px; }
.insul-row:last-child { height: 62px; }
.insul-name { display: flex; height: 24px; align-items: center; gap: 0.375rem; font-size: 0.8125rem; color: var(--color-ink-2); white-space: nowrap; }
.insul-name span { overflow: hidden; text-overflow: ellipsis; }
.insul-name b { --selector-weight: 600; font-weight: 600; color: var(--color-ink); }
.insul-row[data-hot] .insul-name, .insul-row[data-hot] .insul-name b { color: var(--color-accent); }
.insul-pair {
  height: 38px;
  border: 1px solid var(--color-control-line);
  border-radius: 9px;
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

@media (max-width: 1023px) {
  .insul-in { font-size: 1rem; scroll-margin-block-start: 10rem; }
}
@media (max-width: 639px) {
  .scale { padding-inline: 1rem; }
  .insul-panel { margin-inline: 1rem; padding-right: 0.75rem; }
  .scale-auto { min-width: 0; padding-inline: 0.5rem; }
  .scale-item { font-size: 0.75rem; }
  .insul-name { font-size: 0.75rem; }
}
@media (max-width: 374px) {
  .scale-item { font-size: 0.6875rem; letter-spacing: -0.02em; }
  .scale-auto { padding-inline: 0.25rem; }
  .scale-classes { margin-left: 0.125rem; }
}
@media (prefers-reduced-motion: no-preference) {
  .scale-thumb { transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease, opacity 180ms ease; }
  .scale-item { transition: color 180ms ease, background-color 180ms ease; }
  .insul-kv::after { transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1); }
  .insul-pair, .insul-name b { transition: border-color 160ms ease, box-shadow 160ms ease, color 160ms ease; }
  .insul-svg .moves, .insul-svg .stretch { transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1); }
  .insul-svg .dim { transition: color 160ms ease, opacity 200ms ease; }
  .insul-svg .zone { transition: opacity 200ms ease; }
  .insul-svg .coil, .insul-svg .tap, .insul-svg .ring { transition: opacity 200ms ease; }
}
`;
