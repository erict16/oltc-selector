import { css } from "./css";

/** The left form: rows of a name and a menu, and the insulation group with its sketch. The menus are in menu.ts. */
export const form = css`
/* affectUI's colours are the page's own. */
:is(.form-panel, .topbar-lang) {
  --aui-ink: var(--color-ink); --aui-muted: var(--color-ink-2); --aui-placeholder: var(--color-muted);
  --aui-surface: var(--surface); --aui-border: var(--color-line); --aui-border-strong: var(--color-line-2);
  --aui-focus: var(--color-accent); --aui-font: var(--font-sans);
}
:is(.form-panel, .plate) {
  --edge: rgb(var(--ink-rgb) / 0.13); --edge-hover: rgb(var(--ink-rgb) / 0.24); --drop: 0 1px 2px 0 rgb(var(--shadow-rgb) / 0.06);
}
.form-panel {
  display: grid;
  gap: 1.25rem;
}
.form-rows { padding: 0 1.5rem 1.25rem; }
.form-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 52%); align-items: center; gap: 1rem; min-height: 3.25rem; }
.form-label { font-size: 0.875rem; line-height: 1.3; color: var(--color-ink-2); }
.form-value { display: grid; gap: 0.5rem; }
.form-value[data-pair] { grid-template-columns: 1fr 1fr; }
.form-pick { display: grid; min-width: 0; }
.ui-dmc.form-anchor { display: grid; }

.form-field {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  height: 36px;
  padding: 0 10px 0 12px;
  border-radius: 8px;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--edge), var(--drop);
  font-size: 0.875rem;
  color: var(--color-muted);
  text-align: start;
  cursor: pointer;
  transition: box-shadow 140ms ease, color 140ms ease;
}
/* Ink once it is the user's own value; the program's stay muted. */
.form-field[data-set] { color: var(--color-ink); }
.form-field:hover { box-shadow: 0 0 0 1px var(--edge-hover), var(--drop); }
.form-value[data-pair] .form-field { gap: 0; }
.form-field[data-open] { box-shadow: 0 0 0 1px rgb(var(--ink-rgb) / 0.45), var(--drop); color: var(--color-ink); }
.form-field:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }
.form-shown { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
.form-chevron { flex: none; width: 14px; height: 14px; color: var(--icon-soft); transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1); }
.form-field[data-open] .form-chevron { transform: rotate(180deg); }

.form-menu.ui-dmc__panel { min-width: max(168px, var(--ui-dmc-trigger-w)); max-height: min(328px, calc(100vh - 16px)); font-size: 0.875rem; }
/* In a field's column: its width, and its words start and end where the field's do. */
.form-anchor .form-menu.ui-dmc__panel { min-width: 0; }
.form-anchor .form-menu .ui-dmc__list:not([data-grid]) .ui-dmc__item, .form-anchor .form-menu .ui-dmc__list [data-line] { padding: 0 6px 0 8px; }
.form-menu .ui-dmc__text { font-variant-numeric: tabular-nums; }
/* One line per class: its LI / AC in small figures at the right. */
.form-menu .ui-dmc__kbd { letter-spacing: 0; font-variant-numeric: tabular-nums; color: var(--color-muted); }
.form-type { display: flex; flex: none; align-items: center; gap: 6px; height: 36px; margin-bottom: 4px; padding: 0 8px; border-radius: 8px; background: var(--surface-3); color: var(--color-muted); }
.form-type:focus-within { box-shadow: inset 0 0 0 1.5px var(--color-accent); }
.form-type-in { flex: 1; width: 100%; min-width: 0; border: 0; outline: 0; background: none; color: var(--color-ink); font-variant-numeric: tabular-nums; }
/* MVA or A: one key on a track of its own, clicked or slid over (UnitSwitch.tsx). */
.unit-switch { --cell: 38px; position: relative; display: flex; flex: none; margin-right: -4px; padding: 2px; border-radius: 8px; background: rgb(var(--ink-rgb) / 0.07); touch-action: none; user-select: none; -webkit-user-select: none; }
.unit-key { position: absolute; top: 2px; bottom: 2px; left: 2px; width: var(--cell); border-radius: 6px; background: var(--unit-key, var(--surface)); box-shadow: 0 0 0 0.5px rgb(var(--shadow-rgb) / 0.06), 0 1px 2px rgb(var(--shadow-rgb) / 0.12); transform: translateX(calc(var(--at) * 100%)); transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 160ms ease; }
.unit-switch[data-held] .unit-key { transition: box-shadow 160ms ease; box-shadow: 0 0 0 0.5px rgb(var(--shadow-rgb) / 0.08), 0 2px 8px -1px rgb(var(--shadow-rgb) / 0.22); }
.unit-switch[data-held], .unit-switch[data-held] .unit-word { cursor: grabbing; }
.unit-word { position: relative; width: var(--cell); height: 24px; padding: 0; border: 0; border-radius: 6px; background: none; font: inherit; font-size: 0.75rem; font-weight: 500; color: var(--color-muted); cursor: pointer; transition: color 200ms ease; }
.unit-word:hover, .unit-word[data-on] { color: var(--color-ink); }
.unit-word[aria-pressed="true"] { cursor: default; }
.unit-word:focus-visible { outline: 2px solid var(--color-accent); outline-offset: -1px; }
@media (prefers-reduced-motion: reduce) { .unit-key { transition: none; } }
html[data-theme="dark"] .unit-switch { --unit-key: rgb(var(--ink-rgb) / 0.16); }

/* The same rows as above: their height, their column of menus. The sketch and
   the letters share the column of the names, the letters in one fixed width
   so that the sketch is as large in every language. InsulationSketch.tsx counts on both.
   The rule parts what is picked from what is typed, 20 px from the boxes on each side. */
.form-rows:has(+ .insul-set) { padding-bottom: 0; }
.insul-set { --row: 3.25rem; --field: 36px; --letter: 3.75rem; display: grid; grid-template-columns: minmax(0, 1fr) var(--letter) minmax(0, 52%); grid-auto-rows: var(--row); margin: 12px 1.5rem 0; padding: 12px 0 1.25rem; border-top: 1px solid var(--color-line); }
.insul-list, .insul-row { display: contents; }
.insul-letter { display: flex; align-items: center; justify-content: flex-end; padding-right: 12px; font-size: 0.875rem; color: var(--color-ink-2); white-space: nowrap; transition: color 160ms ease; }
.insul-row .form-value { align-items: center; }
.insul-row[data-hot] .insul-letter { color: var(--color-accent); }

.form-kv { position: relative; display: grid; min-width: 0; }
.form-box {
  width: 100%;
  min-width: 0;
  height: var(--field);
  padding: 0 10px 0 12px;
  border: 0;
  border-radius: 8px;
  outline: 0;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--edge), var(--drop);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  color: var(--color-ink);
  scroll-margin-block: 3rem;
  transition: box-shadow 140ms ease;
}
.form-box:hover, .insul-row[data-hot] .form-box { box-shadow: 0 0 0 1px var(--edge-hover), var(--drop); }
.insul-row .form-kv .form-box:focus { box-shadow: 0 0 0 1.5px var(--color-accent), var(--drop); }
.form-box::placeholder { color: var(--color-muted); }
/* A character the box does not take: its edge says so for a moment. */
.insul-row .form-kv .form-box:is([data-refused], [aria-invalid]) { box-shadow: 0 0 0 1.5px var(--color-danger); }
.form-type:has([data-refused]) { box-shadow: inset 0 0 0 1.5px var(--color-danger); }
.form-kv:has(.form-unit) .form-box { padding-right: 38px; }
.form-unit { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); font-size: 0.75rem; color: var(--color-muted); pointer-events: none; }

/* On the card itself, no ground and no frame, its left edge that of the names above; the name under it ends level with the last box.
   The sketch hangs from the head of the first box, so neither the name nor the air above it can move a letter off its row.
   Fine lines, a step lighter than the names; with a distance in hand all else steps back. */
.insul-figure { display: flex; flex-direction: column; grid-column: 1; align-items: flex-start; gap: 8px; container-type: inline-size; min-width: 0; margin: calc((var(--row) - var(--field)) / 2) -1rem calc((var(--row) - var(--field)) / 2) 0; }
/* One line; a longer name hangs its second line in the foot of the card, so the sketch never moves. */
.insul-name { height: 16px; margin-top: auto; font-size: 0.75rem; line-height: 16px; text-wrap: balance; color: var(--color-muted); }
.insul-name[data-hot] { color: var(--color-ink); }
.insul-name i { font-style: normal; color: var(--color-muted); }
/* Under the boxes, all of them: no row moves for it. */
.insul-set:has(.insul-error) { padding-bottom: 0; }
.insul-error { grid-column: 1 / -1; align-self: start; padding-top: 6px; text-align: end; font-size: 0.75rem; line-height: 1.4; color: var(--color-danger); }
/* The winding leads, its dimensions stand back, the letters read first. */
.insul-sketch { --wire: color-mix(in srgb, var(--color-muted) 88%, var(--surface)); position: relative; display: none; flex: none; max-width: none; overflow: visible; }
/* Each at its own size, chosen by the widths that set the rows. Never scaled, not even to fit, or its letters leave their rows: under 320 px the boxes give way (77 px, with the 1rem margin, is the slim drawing). */
.insul-sketch[data-size="wide"] { display: block; }
@media (min-width: 1024px) and (max-width: 1167px) {
  .insul-sketch[data-size="wide"] { display: none; }
  .insul-sketch[data-size="mid"] { display: block; }
}
.insul-sketch path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.insul-sketch :is(.coil, .tap path, .ink, .node) { stroke: var(--wire); stroke-width: 1.05; }
.insul-sketch .node { fill: none; }
.insul-sketch .tap circle { fill: var(--wire); }
.insul-sketch .hatch { stroke: var(--control-hover-line); stroke-width: 0.7; }
.insul-sketch text { fill: var(--color-muted); font-size: 0.75rem; }
.insul-sketch .phases { pointer-events: none; }
@container (max-width: 206px) {
  .insul-sketch [data-word] { display: none; }
  /* Tierra and Toprak stand close: the name keeps to its own column there. */
  .insul-name:lang(es, tr) { width: calc(100% - 1rem); }
}
.insul-sketch .dim { color: color-mix(in srgb, var(--icon-soft) 75%, var(--control-hover-line)); cursor: pointer; }
.insul-sketch .reach { stroke: transparent; stroke-width: 16; }
.insul-sketch .arm { fill: var(--wire); }
.insul-sketch .line { stroke: currentColor; stroke-width: 0.75; vector-effect: non-scaling-stroke; }
.insul-sketch .ext { stroke: currentColor; stroke-width: 0.7; opacity: 0.7; }
.insul-sketch .tip { fill: currentColor; }
.insul-sketch .halo { fill: var(--color-accent); opacity: 0; }
.insul-sketch .lit { stroke: var(--color-accent); stroke-width: 1.2; stroke-dasharray: 0 0.5 0 0.5; stroke-linecap: butt; vector-effect: none; opacity: 0; }
/* A distance in hand: what it is measured between turns accent, all the rest steps back alike. */
.insul-sketch[data-hot] :is(.coil, .tap, .ink, .node, .arm, .hatch):not([data-on]), .insul-sketch[data-hot] .dim:not([data-hot]) { opacity: 0.42; }
.insul-sketch[data-hot] .tap[data-on] path:not([data-on]) { opacity: 0.42; }
.insul-sketch .dim[data-hot] { color: var(--color-accent); }
.insul-sketch .dim[data-hot] .letter, .insul-sketch .tap[data-on] circle { fill: var(--color-accent); }
.insul-sketch .node[data-on] { fill: var(--color-accent); stroke: var(--color-accent); }
.insul-sketch .coil[data-on], .insul-sketch .tap path[data-on] { stroke: var(--color-accent); stroke-width: 1.3; }
.insul-sketch :is(.ground, .hatch)[data-on] { stroke: var(--color-accent); }
.insul-sketch .halo[data-on] { opacity: 0.16; }
.insul-sketch .dim[data-hot] .lit { stroke-dasharray: 0 0 1 0; opacity: 1; }
.insul-sketch .dim[data-hot] .ext { opacity: 0.7; }

@media (min-width: 1024px) and (max-width: 1151px) {
  /* Half a narrow column still holds "0.625 %". */
  .form-value[data-pair] .form-field { padding-right: 8px; }
}
@media (max-width: 1023px) {
  /* Under the sticky header when the result asks for it. */
  .form-box { scroll-margin-block-start: 10rem; }
}
@media (max-width: 639px) {
  .form-rows { padding: 0 1rem 0.75rem; }
  .form-row { min-height: 3.75rem; }
  .form-field { gap: 4px; height: 44px; font-size: 15px; }
  /* Two of one width: the longest, 0.625 % and +4/−12, still fit. */
  .form-value[data-pair] { gap: 6px; }
  .insul-set { --row: 3.75rem; --field: 44px; --letter: 3.25rem; margin-inline: 1rem; padding-bottom: 0.75rem; }
  .insul-letter { padding-right: 8px; font-size: 0.8125rem; }
  .insul-sketch[data-size="wide"] { display: none; }
  .insul-sketch[data-size="phone"] { display: block; }
  .form-kv .form-box, .form-kv:has(.form-unit) .form-box { padding: 0 8px 0 12px; font-size: 16px; }
  .form-box::placeholder { font-size: 13px; }
  .form-unit { display: none; }
  .form-menu.ui-dmc__panel { font-size: 16px; }
  .form-type { height: 44px; }
  .unit-switch { --cell: 48px; }
  .unit-word { height: 32px; font-size: 0.8125rem; }
  .form-type-in { font-size: 16px; }
}
@media (max-width: 439px) {
  /* Too narrow for the other rows' insets: menus and boxes share a smaller one. */
  .form-value[data-pair] .form-field { padding: 0 4px 0 8px; }
  .form-value[data-pair] .form-chevron { width: 12px; }
  .form-kv .form-box, .form-kv:has(.form-unit) .form-box { padding-left: 8px; }
}
@media (max-width: 389px) {
  .form-row { grid-template-columns: minmax(0, 1fr) minmax(0, 58%); }
  .insul-set { --letter: 2.25rem; grid-template-columns: minmax(77px, 1fr) var(--letter) minmax(0, 58%); }
  .insul-figure { gap: 14px; }
  .insul-sketch[data-size="phone"] { display: none; }
  .insul-sketch[data-size="slim"] { display: block; }
}
@media (prefers-reduced-motion: no-preference) {
  .insul-sketch :is(.coil, .tap, .tap path, .tap circle, .ink, .node, .arm, .halo, .hatch, .dim, .ext, .letter) { transition: opacity 180ms ease, stroke 180ms ease, fill 180ms ease, color 180ms ease; }
  .insul-sketch .lit { transition: stroke-dasharray 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 120ms ease; }
}
@media (prefers-reduced-motion: reduce) {
  .form-field, .form-chevron, .form-box { transition: none; }
}
`;
