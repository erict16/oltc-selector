import { css } from "./css";

/** The insulation card's withstand rows: LI and AC share one box in the column of the menus. */
export const insulation = css`
.insul-head {
  position: relative;
  display: flex;
  justify-content: flex-end;
  margin-inline: 1.5rem;
  padding-top: 0.875rem;
  font-size: 0.75rem;
  line-height: 1rem;
  text-align: center;
  color: var(--color-muted);
}
.insul-head::before { content: ""; position: absolute; inset: 0 0 auto; height: 1px; background: var(--color-line); opacity: 0.55; }
.insul-head span { width: 6.5rem; }
.insul-head + .insul-row::before { display: none; }
.insul-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
  height: 2.25rem;
  border: 1px solid var(--color-control-line);
  border-radius: 8px;
  background: var(--surface);
  box-shadow: var(--shadow-control);
  overflow: hidden;
}
.insul-pair:hover { border-color: var(--control-hover-line); }
.insul-pair:focus-within { border-color: var(--color-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-accent) 16%, transparent); }
.insul-kv { height: 100%; }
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
@media (min-width: 1024px) {
  .insul-head span { width: 26%; }
}
@media (max-width: 1023px) {
  .insul-in { font-size: 1rem; scroll-margin-block-start: 10rem; }
}
@media (max-width: 639px) {
  .insul-head { margin-inline: 1rem; }
  .insul-head span { width: 5.5rem; }
  .insul-pair { height: 2.75rem; }
}
@media (prefers-reduced-motion: no-preference) {
  .insul-kv::after { transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1); }
  .insul-pair { transition: border-color 160ms ease, box-shadow 160ms ease; }
}
`;
