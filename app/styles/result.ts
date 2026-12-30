import { css } from "./css";

/**
 * The result card: the type, its coded parts, loads, sketch, cautions,
 * 其他可选 and the type's roll and swap motion.
 */
export const result = css`
/* Transformer sketch: tap points. */
.tap-spot:hover .tap-spot-dot,
.tap-spot:focus-visible .tap-spot-dot {
  fill: color-mix(in oklch, var(--color-accent) 14%, var(--surface));
  stroke-dasharray: none;
}

.tap-spot:focus-visible text {
  text-decoration: underline;
}

/* Result panel: the same card as the form, rows split by hairlines. */
.plate {
  border: 1px solid var(--color-card-rule);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.04);
}

.plate-type {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
  transition: opacity 150ms ease;
}

/* RollingType: a changed character glides over in its own slot, old up and
   fading out, new up and fading in at the same time so no frame is empty and
   half-clipped glyphs never collide (2026-12-15 Eric: "自然过渡"). */
.plate-type {
  font-kerning: none;
}

/* overflow: clip (not hidden) keeps the real text baseline on inline-block
   (CSS 2.1 §10.8.1 shifts overflow:hidden inline-blocks to the bottom margin
   edge, causing a visible jump when the roll settles back to plain text). */
.type-roll {
  position: relative;
  display: inline-block;
  overflow: clip;
  overflow-clip-margin: 0.14em 0.04em;
  vertical-align: baseline;
  line-height: inherit;
}

.type-roll-old {
  position: absolute;
  inset: 0;
  display: block;
  line-height: inherit;
  will-change: transform, opacity;
  animation: type-roll-out 360ms cubic-bezier(0.22, 1, 0.36, 1) var(--roll-delay, 0ms) both;
}

.type-roll-new {
  display: block;
  line-height: inherit;
  will-change: transform, opacity;
  animation: type-roll-in 360ms cubic-bezier(0.22, 1, 0.36, 1) var(--roll-delay, 0ms) both;
}

.is-picked .type-roll-old,
.is-picked .type-roll-new {
  animation-duration: 460ms;
}

@keyframes type-roll-out {
  0% { transform: translateY(0); opacity: 1; }
  65% { opacity: 0; }
  100% { transform: translateY(-95%); opacity: 0; }
}

@keyframes type-roll-in {
  0% { transform: translateY(85%); opacity: 0; }
  35% { opacity: 1; }
  100% { transform: translateY(0); opacity: 1; }
}

.num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.tap-spot:hover .tap-spot-dot,
.tap-spot:focus-visible .tap-spot-dot {
  fill: color-mix(in oklch, var(--color-accent) 16%, var(--surface));
}

.tap-spot:focus-visible text {
  text-decoration: underline;
}

@media (prefers-reduced-motion: reduce) {
  .type-roll-old, .type-roll-new { animation: none; }
  .type-roll-old { display: none; }
}

@media (max-width: 639px) {
  .plate {
    border-inline: 0;
    border-radius: 0;
  }
}

/* Must-read notes sit on a warm band between the type and the basis. */
.caution-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0 1.25rem 1rem;
  border-radius: var(--radius-md);
  background: var(--color-warn-bg);
  padding: 0.875rem 1rem;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--caution-ink);
}

.caution-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}

@media (min-width: 640px) {
  .caution-list {
    margin-inline: 1.5rem;
  }
}

/* Duty against the type's rating, one row per checked axis. */
.basis-unit {
  margin-left: 0.25rem;
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--color-muted);
}

.basis-bar {
  position: relative;
  display: inline-block;
  width: 3.5rem;
  height: 0.3125rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-3);
}

.basis-bar i {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--bar-fill);
  transform-origin: left center;
  transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
}

@media (max-width: 400px) {
  .basis-bar {
    display: none;
  }
}

/* Phones: the current type stays at the bottom while the form scrolls. */
.result-dock {
  position: fixed;
  inset: auto 0 0 0;
  z-index: 25;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  border-top: 1px solid var(--color-card-rule);
  background: var(--surface); /* solid, no blur: as .topbar */
  padding: 0.5rem max(0.75rem, env(safe-area-inset-right))
    max(0.5rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
  box-shadow: 0 -6px 20px rgb(var(--shadow-rgb) / 0.07);
  /* Coming in (2026-12-12 Eric: "很自然的上移出来，不要 fade"): only the
     bar moves, up from below the edge like a sheet, with a soft landing.
     Nothing in it fades or moves on its own. */
  transition: transform 420ms cubic-bezier(0.32, 0.72, 0, 1);
}

/* Narrow screens and the plugin panel (2026-12-12 Eric): the result comes
   first, the type on one line, a smaller sketch, tighter rows. */
@media (max-width: 1023px) {
  .result-pane {
    order: -1;
  }
  .page .plate-type.plate-fit {
    white-space: nowrap;
    overflow-wrap: normal;
    font-size: min(1.875rem, calc((100cqi - 4rem) / (var(--chars) * var(--type-advance, 0.64))));
  }
  @container (max-width: 39.99rem) {
    .page .stage-sketch svg {
      max-height: 15rem;
    }
  }
}

@media (max-width: 639px) {
  .page .plate-type.plate-fit {
    font-size: min(1.875rem, calc((100cqi - 2.5rem) / (var(--chars) * var(--type-advance, 0.64))));
  }
}

/* Unlayered display beats Tailwind's lg:hidden, so the breakpoint lives here. */
@media (min-width: 1024px) {
  .result-dock {
    display: none;
  }
}

.result-dock.is-hidden {
  /* Fully out of sight, the white run below it too. */
  transform: translateY(calc(100% + 3rem));
  pointer-events: none;
  /* Going away: the same path down, a little quicker. */
  transition: transform 300ms cubic-bezier(0.4, 0, 1, 1);
}

/* The bar along the bottom edge (2026-12-12 Eric picked C of four, no copy
   button): the tag in words over the type, a round blue arrow on the
   right. Its text starts where the cards' text starts (25 px). */
.result-dock {
  gap: 0.75rem;
  /* Equal top and bottom padding so the text and round arrow sit vertically
     centred in the bar; safe-area-inset-bottom still clears the home bar. */
  padding: 0.875rem max(1.5625rem, env(safe-area-inset-right))
    max(0.875rem, env(safe-area-inset-bottom)) max(1.5625rem, env(safe-area-inset-left));
  border-top: 1px solid var(--color-line);
  /* Plain white, no blur: a blurred layer redrawn on every frame of the
     slide made it stutter on the iPhone. */
  background: var(--surface);
  backdrop-filter: none;
  box-shadow: none;
  will-change: transform;
  /* iOS 26 Safari (2026-12-12 Eric's iPhone: the bar cut off at the bottom):
     lifted by the part Safari draws below the visible screen (ResultDock
     measures it). */
  bottom: var(--dock-lift, 0px);
}

/* Its white runs on below its edge, so a bar drawn a little high shows no
   strip of page under it. */
.result-dock::after {
  content: "";
  position: absolute;
  inset: 100% 0 auto;
  height: 3rem;
  background: var(--surface);
}

.dock-fit {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: flex-start;
  row-gap: 0.1875rem;
  text-align: left;
  container-type: inline-size;
}

.dock-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.125rem;
  color: var(--color-accent-strong);
}

.dock-tag.is-roomy {
  color: var(--color-ok);
}

.dock-tag svg {
  width: 14px;
  height: 14px;
}

.dock-fit .dock-type {
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  overflow-wrap: normal;
  font-weight: 600;
  line-height: 1.25;
  color: var(--color-ink);
  font-size: clamp(0.875rem, calc(100cqi / (var(--chars, 20) * 0.62)), 1.25rem);
}

.dock-empty {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-caption);
}

.dock-empty.is-error {
  color: var(--color-danger);
}

.dock-jump {
  display: grid;
  flex: none;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  border-radius: 999px;
  background: var(--color-accent);
  color: var(--color-accent-ink);
  touch-action: manipulation;
}

.dock-jump svg {
  width: 18px;
  height: 18px;
  transition: transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

@media (hover: hover) {
  .dock-jump:hover svg {
    transform: translateY(-2px);
  }
}

.dock-jump:active svg {
  transform: scale(0.88);
  transition-duration: 90ms;
}

.dock-jump:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .result-dock,
  .result-dock *,
  .result-dock.is-hidden,
  .basis-bar i {
    transition: none;
  }
}

@media (max-width: 639px) {
  /* Phones: 44 px touch targets. */
  .copy-btn {
    height: 2.75rem;
  }
}

/* Result card */
.page .plate {
  overflow: hidden;
  border-color: var(--color-line);
  border-radius: 18px;
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.05), 0 20px 40px -24px rgb(var(--shadow-rgb) / 0.22);
}

@media (max-width: 639px) {
  .page .plate {
    margin: 0 0.75rem;
    border: 1px solid var(--color-line);
    border-radius: 16px;
  }
}

.plate-hero {
  border-bottom: 1px solid var(--color-line);
}

@media (min-width: 640px) {
  .plate-top.plate-hero {
    padding-top: 1.375rem;
  }
  .plate-hero .plate-type.plate-fit {
    margin-top: 0.875rem;
  }
  .plate-hero .type-segs {
    margin-top: 1rem;
  }
}

.plate-badge {
  position: relative;
  display: inline-flex;
  height: 1.625rem;
  min-width: 0;
  align-items: center;
  gap: 0.375rem;
  border-radius: 999px;
  /* srgb: an oklch mix with white drifts pink in Chromium. */
  background: color-mix(in srgb, var(--color-accent) 8%, var(--surface));
  padding: 0 0.625rem 0 0.5rem;
  font-size: 0.8125rem;
  font-weight: 400;
  color: var(--color-accent-strong);
}

/* Margin on every load (2026-11-17 Eric): green, not the accent. 2026-12-21
   polish: a clearer green at body weight, a touch lighter ground; lighter
   control frames and dot paper so the type, bars and winding lead. */
.plate-badge.is-roomy {
  background: color-mix(in srgb, var(--color-ok) 8%, var(--surface));
  color: var(--color-ok);
}

/* In the same place when there is no type. */
.plate-badge.is-none {
  background: color-mix(in srgb, var(--color-danger) 8%, var(--surface));
  color: var(--color-danger);
}

/* The same tag on a 其他可选 row (2026-12-12 Eric). The type and the tag share
   one line of 24 px: a whole, even number of screen pixels at every Windows
   scaling, so the frame and the type are centred alike. At 22 px (33 at 150 %)
   the frame always hung half a pixel low (2026-12-30 Eric: 视觉上没对齐). */
.plate-badge-sm {
  height: 1.5rem;
  gap: 0.25rem;
  padding: 0 0.5625rem 0 0.5rem;
  font-size: 0.75rem;
  line-height: 1.5rem;
}

.alt-fit > .plate-type {
  line-height: 1.5rem;
}

/* Chinese characters stand half a pixel high in their line. */
@media (min-width: 440px) {
  .plate-badge-sm .alt-word:lang(zh) {
    position: relative;
    top: 0.5px;
  }
}

.plate-badge-sm:not(:has(svg)) {
  padding-left: 0.5rem;
}

/* Phones (under 440 px: a side panel has room for the words) show the shield alone on a 其他可选 row: a little wider than square
   (2026-12-12 Eric). */
@media (max-width: 439px) {
  .alt-row .plate-badge-sm.is-roomy {
    padding: 0 0.4375rem;
  }
  .alt-row .plate-badge-sm.is-roomy svg {
    width: 15px;
    height: 15px;
  }
  /* One line on phones: the type shrinks from 15 px only as far as its
     length needs, next to the shield (2026-12-12 Eric). */
  .alt-fit {
    container-type: inline-size;
    column-gap: 0.375rem; /* the shield sits close to its type */
  }
  /* Never below 12 px, so a domestic type and its shield share one line on
     a 390 px phone; past that the shield goes under the type instead. */
  .alt-fit > .plate-type {
    white-space: nowrap;
    font-size: clamp(0.75rem, calc((100cqi - 2.25rem) / (var(--chars) * var(--type-advance, 0.64))), 0.9375rem);
  }

}

.copy-btn {
  display: inline-flex;
  height: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  gap: 0.375rem;
  border-radius: 8px;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--edge), var(--drop);
  padding: 0 0.875rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-ink);
  transition: box-shadow 140ms ease, color 150ms ease, transform 120ms ease;
}

.copy-btn:hover {
  box-shadow: 0 0 0 1px var(--edge-hover), var(--drop);
}

.copy-btn:active {
  transform: scale(0.97);
}

.copy-btn.is-done {
  color: var(--color-ok);
}

.copy-btn:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.type-segs {
  display: grid;
  /* Three equal columns from the left; the first widens only when its
     words need it (vi 真空复合式), 2026-12-12 Eric. */
  grid-template-columns: minmax(max-content, 1fr) minmax(0, 1fr) minmax(0, 1fr);
  column-gap: 0.75rem;
  /* A little more room above the first row and under the last. */
  padding-block: 0.375rem;
  margin-top: 1.125rem;
  border-top: 1px solid var(--color-line);
}

.type-segs > div {
  transition: opacity 140ms ease;
}

.type-segs > div.is-dim {
  opacity: 0.45;
}

.type-segs > div.is-lit dt {
  color: var(--color-accent);
}

.seg-tok {
  transition: color 140ms ease, opacity 140ms ease;
}

.seg-tok.seg-lit {
  color: var(--color-accent);
}

.seg-tok.seg-dim {
  opacity: 0.36;
}

html[data-theme="dark"] .page .plate {
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.05), 0 1px 2px rgb(var(--shadow-rgb) / 0.12), 0 20px 40px -24px rgb(var(--shadow-rgb) / 0.45);
}

@media (max-width: 639px) {
  .type-segs[data-cols="4"] {
    grid-template-columns: minmax(max-content, 1fr) repeat(3, minmax(0, 1fr));
    column-gap: 0.625rem;
  }
}

.type-segs > div {
  min-width: 0;
  padding: 0.75rem 0;
}

.type-segs dt {
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-ink);
}

/* The unit after the current, in the same ink, lighter (350 A). */
.type-segs .seg-unit {
  margin-left: 0.25em;
  font-weight: 500;
}

.type-segs dd {
  margin-top: 0.125rem;
  font-size: 0.75rem;
  line-height: 1.3;
  color: var(--color-muted);
}

@media (min-width: 640px) {
  .type-segs {
    column-gap: 0;
    padding-block: 0;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    grid-template-columns: none;
  }
  .type-segs > div {
    padding: 0.75rem 1rem;
  }
  .type-segs > div + div {
    border-left: 1px solid var(--color-line);
  }
  .type-segs > div:first-child {
    padding-left: 0;
  }
}

/* Notes come after the numbers, on the card's own gutters. */
.page .caution-list {
  margin: 0 1.25rem 1.5rem;
  border-radius: 10px;
  padding: 0.75rem 0.9375rem;
}

@media (min-width: 640px) {
  .page .caution-list {
    margin-inline: 2rem;
  }
}

/* Loads: duty / rating, with a bar for how much of the rating is used. */
.basis {
  min-width: 0;
  align-self: center;
}

.basis-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 0.5rem 0.75rem;
}

.basis-row:first-child {
  padding-top: 0;
}

.basis-row dt {
  font-size: 0.875rem;
  color: var(--color-ink-2);
}

.basis-row dd {
  display: inline-flex;
  align-items: baseline;
  font-size: 0.875rem;
  color: var(--color-muted);
  white-space: nowrap;
}

.basis-row dd b {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-ink);
}

.basis-row dd > span:not(.basis-unit):not(.basis-pct) {
  white-space: pre;
}

.basis-pct {
  min-width: 2.75rem;
  text-align: right;
  font-size: 0.8125rem;
}

.basis-row .basis-bar {
  grid-column: 1 / -1;
  display: block;
  width: 100%;
  height: 0.25rem;
  background: var(--surface-3);
}

.basis-row .basis-path {
  grid-column: 1 / -1;
  font-size: 0.75rem;
  color: var(--color-muted);
}

.basis-row.is-tight .basis-bar i {
  background: var(--bar-tight);
}

.basis-row.is-tight .basis-pct {
  color: var(--color-warn);
  font-weight: 600;
}

.basis-row.is-over .basis-bar i {
  background: var(--color-danger);
}

.basis-row.is-over .basis-pct {
  color: var(--color-danger);
  font-weight: 600;
}

.stage-sketch {
  display: grid;
  place-items: center;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  background: var(--surface-2) radial-gradient(circle, var(--sketch-dot) 1px, transparent 1.2px) 0 0 / 16px 16px;
  padding: 1rem;
}

.sketch-svg.is-switch {
  animation: sketch-in 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes sketch-in {
  from {
    opacity: 0;
    transform: scale(0.965);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sketch-svg.is-switch {
    animation: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .copy-btn {
    transition: none;
  }
  .copy-btn:active {
    transform: none;
  }
}

/* The card clips its corners (overflow hidden), which lets a flex parent
   squash it: opening an alternative cut the card off with no scroll. */
.page .plate {
  flex-shrink: 0;
}

.page .basis-bar {
  background: var(--surface-3);
}

/* Loads: the one accent, a calm cobalt (2026-11-17 Eric: #2563eb read as
   purple on his screen). Tight and over keep amber and red. */
.page .basis-bar i {
  background: var(--bar-fill);
}

.page .basis-row.is-tight .basis-bar i {
  background: var(--bar-tight);
}

.page .basis-row.is-over .basis-bar i {
  background: var(--color-danger);
}

/* Loads beside the sketch only when the card itself is wide enough
   (found at 1024 px: the load names ran under their own numbers). */
.page .plate {
  container-type: inline-size;
}

.plate-mid {
  display: grid;
  gap: 1.25rem 1.75rem;
}

@container (min-width: 40rem) {
  .plate-mid {
    /* Keep the classic ~2:1 balance between loads and sketch while giving the
       unified schematic enough width to stay crisp on both two-winding and auto. */
    grid-template-columns: minmax(0, 1fr) clamp(15.5rem, calc((100dvh - 32rem) * 0.78), 18.5rem);
  }
  @media (max-width: 1023px) {
    /* Medium single-column screens: give the side-by-side sketch a balanced
       share of the card and let the drawing fill its box cleanly without
       pushing the card taller. */
    .plate-mid {
      grid-template-columns: minmax(0, 1fr) clamp(16.5rem, 36cqi, 22rem);
    }
    .plate-body .stage-sketch {
      position: relative;
      min-height: 15rem;
    }
    .plate-body .stage-sketch svg {
      position: absolute;
      inset: 1rem;
      margin: auto;
      width: calc(100% - 2rem);
      height: calc(100% - 2rem);
      max-width: 22rem;
      max-height: 24rem;
    }
  }
}

/* A long load name wraps above its numbers instead of colliding. */
.basis-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.basis-row dd {
  margin-left: auto;
}

.basis-row .basis-bar {
  flex: 0 0 100%;
}

/* Sketch tap points: a ring on keyboard focus. */
.tap-spot:focus-visible .tap-spot-ring {
  stroke: var(--color-accent);
  stroke-width: 2;
}

/* ── Polish pass (2026-11-14) ───────────────────────────────────────────
   The result card and the form end on one line at the end of the page. */
.page .plate {
  overflow: clip;
  display: flex;
  flex-direction: column;
}

.plate-foot {
  margin-top: auto;
  border-top: 1px solid var(--color-line);
  padding: 0.75rem 1.25rem;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--color-muted);
}

@media (min-width: 640px) {
  .plate-foot {
    padding-inline: 2rem;
  }
}

@media (min-width: 1024px) {
  .selector-page .result-pane {
    padding-left: calc(1rem - var(--pane-sb) / 2);
    padding-right: calc(var(--col-gutter) - var(--pane-sb));
  }
  .selector-page .plate {
    margin-bottom: var(--below-columns);
  }
  .selector-page .plate {
    position: static;
    /* Fill the visible column room when short; grow downward by --alts-extra
       so the sketch stays generous and 其他可选 scrolls cleanly. */
    flex: 0 0 auto;
    min-height: calc(100dvh - var(--topbar-h) - 1.25rem - var(--below-columns) + var(--alts-extra, 0px));
  }
  .plate-body {
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
  }
  .plate-body > * {
    flex: none;
  }
  .plate-body > .plate-mid {
    flex: 1 0 auto;
  }
  /* The loads stay under the type; the sketch takes the spare height. */
  .plate-body .plate-facts {
    align-self: start;
  }
  /* The drawing fills its box but never sets the box's size, so it cannot
     push the card taller than the form. */
  .plate-body .stage-sketch {
    position: relative;
    min-height: 18rem;
  }
  .plate-body .stage-sketch svg {
    position: absolute;
    inset: 0.75rem 0.5rem;
    margin: auto;
    width: calc(100% - 1rem);
    height: calc(100% - 1.5rem);
    max-width: 26rem;
    max-height: 30rem;
  }
}

/* Safari: a flex item that clips its overflow lost its content-based
   minimum height, so on a short window the card was cut at the window's
   height (656 px of 988 at 1024 x 768) and the rest could not be reached.
   Chromium kept the minimum. The card no longer clips: its first and last
   bands round their own outer corners instead (2026-11-14). */
@media (min-width: 1024px) {
  .page .plate {
    overflow: visible;
  }
  .page .plate-hero {
    border-radius: 11px 11px 0 0;
  }
  .page .plate-foot {
    border-radius: 0 0 11px 11px;
  }
}

.plate-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem 1rem;
}

.plate-foot nav {
  display: none;
  gap: 1rem;
}

.plate-foot a:hover {
  color: var(--color-ink);
  text-decoration: underline;
}

.plate-foot a:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: 4px;
}

@media (min-width: 1024px) {
  .plate-foot nav {
    display: flex;
  }
}

/* Coded parts: each cell as wide as what it says, so "Um kV · 140 / 350"
   stays on one line beside short cells like "Y". */
@media (min-width: 640px) {
  .type-segs {
    display: flex;
  }
  .type-segs > div {
    flex: 1 1 auto;
  }
  .type-segs dd {
    white-space: nowrap;
  }
}

.page .plate {
  border-radius: 16px;
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.04);
}

/* The loads, then the type's own data, in one column beside the sketch. */
.plate-facts {
  display: grid;
  min-width: 0;
  align-content: start;
  gap: 1.5rem;
}

.spec-inline {
  padding-top: 1.25rem;
  border-top: 1px solid var(--color-line);
}

/* The sketch sits under the data (card under 40rem) but the card is still
   wide, as in the Claude Code sidebar: three columns, not two half-empty
   ones (2026-12-18 Eric). Phones keep two. */
@container (min-width: 30rem) and (max-width: 39.99rem) {
  .spec-inline {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* The type's data: every cell is a label track and a value track shared
   across its row, so a label that wraps (a long one in Spanish, say)
   grows upward and the values in that row stay on one line. */
.spec-grid > div {
  display: grid;
  grid-row: span 2;
  grid-template-rows: subgrid;
  row-gap: 0.125rem;
}

.spec-grid dt {
  align-self: end;
}

.page .plate {
  border-radius: 12px;
}

.page .caution-list {
  border-radius: 10px;
}

/* Other types, at the card's foot over the disclaimer (2026-11-17). */
.plate-alts {
  border-top: 1px solid var(--color-line);
}

/* Keep the mobile result and the empty state at their existing spacing. */
@media (min-width: 640px) {
  .plate-top.plate-hero {
    padding-top: 1.75rem;
  }
  .plate-hero .plate-type.plate-fit {
    margin-top: 1.25rem;
  }
  .type-segs {
    margin-top: 1.5rem;
  }
}

.page .caution-list {
  padding: 0.75rem 0.9375rem;
  /* Warm ground, no edge: an amber hairline made it a box in a box and
     Eric found it uglier (2026-12-21). */
}

/* Phones: a little less inside, so a one-line caution stays one line on a
   375 px screen (2026-12-12 Eric). */
@media (max-width: 639px) {
  .page .caution-list {
    padding: 0.75rem 0.625rem 0.75rem 0.75rem;
  }
  .page .caution-list li {
    gap: 0.375rem;
  }
}

.basis-row {
  padding-block: 0.625rem;
}

.basis-row:first-child {
  padding-top: 0;
}

/* The type's data follows the loads at the loads' own rhythm: 20 px on
   each side of its rule (it was 37 above and 20 below). */
.plate-facts {
  gap: 0;
}

.basis-row:last-child {
  padding-bottom: 1.25rem;
}

/* No type: why, and what one change would give. */
.none-why {
  margin-top: 0.875rem;
  font-size: 1rem;
  line-height: 1.55;
  color: var(--color-ink);
  text-wrap: pretty;
}
.none-why + .none-why { margin-top: 0.25rem; }
.plate-wait .none-why { margin: 0.375rem 0 1rem; }
.none-head {
  margin-top: 1.5rem;
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--color-muted);
}
.none-row {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr) auto;
  align-items: center;
  gap: 0.25rem 1rem;
  padding-block: 0.625rem;
}
.none-row + .none-row { border-top: 1px solid var(--color-line); }
.none-change { font-size: 0.875rem; color: var(--color-ink-2); }
.none-type { font-size: 0.9375rem; color: var(--color-ink); }
@container (max-width: 34rem) {
  .none-row { grid-template-columns: minmax(0, 1fr) auto; }
  .none-type { grid-row: 2; }
  .none-row .alt-use { grid-row: 1 / span 2; grid-column: 2; }
}

/* 其他可选 (2026-12-21, second pass: 不要重复设计). One muted caption, rows
   on hairlines with no hover fill, and one control per row: 换用 and copy
   joined in a framed group drawn like 复制型号 (same line, radius, shadow). */
.alts-head {
  padding-top: 1.125rem;
  padding-bottom: 0.125rem;
  font-size: 0.75rem;
  font-weight: 400;
  letter-spacing: 0.02em;
  color: var(--color-muted);
}

.alts-list {
  display: flex;
  flex-direction: column;
  padding-bottom: 0.5rem;
}

.alts-list > li + li {
  border-top: 1px solid var(--color-line);
}

.alt-row {
  padding-block: 0.75rem;
}

.alt-use {
  display: inline-flex;
  flex: none;
  height: 2rem;
  align-items: center;
  gap: 0.375rem;
  padding: 0 0.75rem 0 0.625rem;
  border-radius: 8px;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--edge), var(--drop);
  font-size: 0.8125rem;
  color: var(--color-ink-2);
  transition: box-shadow 140ms ease, color 150ms ease, transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.alt-use:hover {
  box-shadow: 0 0 0 1px var(--edge-hover), var(--drop);
  color: var(--color-ink);
}

.alt-use:active {
  transform: scale(0.97);
}

.alt-use:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 1px;
}

/* Phones (2026-12-21 Eric: 手机端这里还是不行): a bare 44 px icon target
   keeps one-line room for long model strings. */
@media (max-width: 439px) {
  .alt-word {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .alt-use {
    height: 2.75rem;
    min-width: 2.75rem;
    justify-content: center;
    margin-right: -0.75rem;
    padding: 0;
    border-radius: 10px;
    background: none;
    box-shadow: none;
    color: var(--icon-soft);
  }
  .alt-use:hover {
    box-shadow: none;
    color: var(--color-ink);
  }
}

.alt-pick-icon {
  color: currentColor;
}

/* On hover each swap arrow reaches out a little, the top one right and
   the bottom one left, and goes back on leave (2026-12-12 Eric). */
.swap-arrows {
  position: relative;
  display: inline-block;
}

.swap-arrows > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* Each arrow keeps a layer of its own at rest, so a hover moves only it and
   nothing else in the row is redrawn (Safari). */
.alt-pick-icon .swap-r,
.alt-pick-icon .swap-l {
  will-change: transform;
  transition: transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.alt-use:hover .alt-pick-icon .swap-r,
.alt-use:focus-visible .alt-pick-icon .swap-r {
  transform: translateX(2.5px);
}

.alt-use:hover .alt-pick-icon .swap-l,
.alt-use:focus-visible .alt-pick-icon .swap-l {
  transform: translateX(-2.5px);
}

@media (prefers-reduced-motion: reduce) {
  .alt-pick-icon .swap-r,
  .alt-pick-icon .swap-l { transition: none; transform: none !important; }
  .alt-use { transition: none; }
  .alt-use:active { transform: none; }
}

.legal-toc a .num {
  flex: none;
  color: var(--icon-soft);
  transition: color 150ms ease;
}

.legal-toc a[aria-current="true"] .num {
  color: var(--color-accent);
}

/* Copy ⇄ 已复制 (2026-12-12 Eric): both states sit in the button and cross
   over. Icons are stacked; the copy icon shrinks out while the tick grows in.
   The icon-only button widens to make room for 已复制, which fades in. */
.copy-swap {
  transition: color 200ms ease, background-color 150ms ease;
}

.copy-swap-icon {
  position: relative;
  display: inline-grid;
  width: 1.125rem;
  height: 1.125rem;
  flex: none;
}

.copy-btn .copy-swap-icon,
.copy-swap-icon.is-small {
  width: 1rem;
  height: 1rem;
}

.copy-swap-icon > svg {
  grid-area: 1 / 1;
  width: 100%;
  height: 100%;
  transition: opacity 180ms ease, transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.copy-swap-done {
  opacity: 0;
  transform: scale(0.4) rotate(-20deg);
}

.copy-swap-icon[data-on] .copy-swap-idle {
  opacity: 0;
  transform: scale(0.6);
}

.copy-swap-icon[data-on] .copy-swap-done {
  opacity: 1;
  transform: none;
  transition-delay: 60ms;
}

.copy-swap-icon > .copy-swap-done {
  width: 88%;
  height: 88%;
  place-self: center;
}

.copy-swap-tail {
  display: inline-block;
  max-width: 0;
  overflow: hidden;
  white-space: nowrap;
  opacity: 0;
  font-size: 0.75rem;
  font-weight: 500;
  transition: max-width 280ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 180ms ease, margin 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.copy-swap[data-on] .copy-swap-tail {
  max-width: 6em;
  margin-left: 0.25rem;
  opacity: 1;
  transition-delay: 0ms, 80ms, 0ms;
}

/* Phones: the tick alone says it is copied (2026-12-12 Eric). */
@media (max-width: 639px) {
  .copy-swap-tail,
  .copy-swap[data-on] .copy-swap-tail {
    display: none;
  }
}

.copy-swap-words {
  display: inline-grid;
}

.copy-swap-words > span {
  grid-area: 1 / 1;
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 180ms ease, transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.copy-swap-words > span[data-on] {
  opacity: 1;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .copy-swap-icon > svg,
  .copy-swap-tail,
  .copy-swap-words > span { transition: none; }
}

/* Duty not filled in yet: what a type needs, done or to do (2026-12-12 Eric). */
.plate-wait {
  display: flex;
  max-width: 26rem;
  flex-direction: column;
  align-items: center;
  margin: 0 auto;
  padding: 1.5rem 0 0.5rem;
  text-align: center;
}

@media (min-width: 1024px) {
  .plate-wait {
    padding-top: 4.5rem;
  }
}

.plate-wait-icon {
  display: grid;
  height: 2.75rem;
  width: 2.75rem;
  place-items: center;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-control);
  color: var(--color-muted);
}

.plate-wait-title {
  margin: 0.875rem 0 1.25rem;
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-ink);
}

.plate-wait-list {
  width: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  list-style: none;
  text-align: left;
}

.plate-wait-list > li + li {
  border-top: 1px solid var(--color-line);
}

.plate-wait-row {
  display: flex;
  width: 100%;
  min-height: 3rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  font-size: 0.875rem;
}

.plate-wait-k {
  min-width: 0;
  flex: 1;
}

.plate-wait-row.is-done .plate-wait-k {
  color: var(--color-muted);
}

.plate-wait-mark {
  flex: none;
  color: var(--color-ok);
}

.plate-wait-v {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--color-ink-2);
}

.plate-wait-row.is-todo {
  color: var(--color-ink);
  font-weight: 500;
  text-align: left;
  transition: background-color 150ms ease;
}

.plate-wait-row.is-todo:hover {
  background: var(--surface-2);
}

.plate-wait-row.is-todo:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: -2px;
}

.plate-wait-dot {
  height: 1.25rem;
  width: 1.25rem;
  flex: none;
  margin: 0 0.0625rem;
  border: 1.5px dashed var(--color-accent);
  border-radius: 50%;
}

.plate-wait-go {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8125rem;
  color: var(--color-accent);
}

.plate-wait-go svg {
  transition: transform 150ms ease;
}

.plate-wait-row.is-todo:hover .plate-wait-go svg {
  transform: translateX(2px);
}

@media (prefers-reduced-motion: reduce) {
  .plate-wait-go svg {
    transition: none;
  }
}

@media (max-width: 639px) {
  .page .plate {
    margin: 0 0.5rem;
  }
  .plate-top {
    padding: 1rem 1rem 0.25rem;
  }
  .plate-top:not(.plate-hero) {
    padding-bottom: 1rem;
  }
  .page .plate-type.plate-fit {
    margin-top: 0.875rem;
    font-size: min(1.875rem, calc((100cqi - 2rem) / (var(--chars) * var(--type-advance, 0.64))));
  }
  .type-segs {
    margin-top: 0.75rem;
    padding-block: 0.125rem;
  }
  .type-segs > div {
    padding: 0.5rem 0;
  }
  .plate-mid {
    padding: 1rem;
    gap: 1rem;
  }
  .basis-row {
    padding: 0.5rem 0;
    row-gap: 0.25rem;
  }
  .basis-row:last-child {
    padding-bottom: 0.875rem;
  }
  .spec-inline {
    padding-top: 0.875rem;
    row-gap: 0.625rem;
  }
  .page .caution-list {
    margin: 0 1rem 1rem;
  }
  .alts-head,
  .alts-list,
  .plate-foot {
    padding-inline: 1rem;
  }
}

/* Shadows read as smudges on near-black: a hairline carries the edge. */
html[data-theme="dark"] .plate,
html[data-theme="dark"] .page .plate {
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.015), 0 12px 32px -20px rgb(0 0 0 / 0.6);
}

html[data-theme="dark"] .result-dock {
  box-shadow: 0 -1px 0 var(--color-line), 0 -10px 30px rgb(0 0 0 / 0.45);
}

.dock-tag.dock-warning { color: var(--color-warn); }
.row-reveal:focus-within { transition: none; }
/* The reminder that jumps to its field looks like the other tags at rest
   (2026-12-29 Eric); only the pointer deepens its amber. */
button.result-data-note {
  cursor: pointer;
  transition: opacity 240ms ease-out, transform 320ms cubic-bezier(.2,.8,.2,1), background-color 180ms ease;
}
/* A finger-sized target around the 28 px tag. */
button.result-data-note::after { content: ""; position: absolute; inset: -8px 0; }
@media (hover: hover) {
  .plate-badge.result-data-note:is(button):hover {
    background: color-mix(in srgb, var(--color-warn) 16%, var(--surface));
  }
}
.plate-badge.result-data-note:is(button):active {
  background: color-mix(in srgb, var(--color-warn) 22%, var(--surface));
}
button.result-data-note:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
/* Withstand checks: the disclosure matches 计算过程, the figures read as the
   load rows above do (required in ink / rating in grey). */
.insulation-table {
  margin: 0 2rem 1rem;
  font-size: .8125rem;
  color: var(--color-ink-2);
}
.insulation-table summary {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  list-style: none;
  min-height: 2.75rem;
  transition: color 150ms ease;
}
.insulation-table summary:hover { color: var(--color-ink); }
.insulation-table summary:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: var(--radius-md);
}
.insulation-table summary::-webkit-details-marker { display: none; }
.insulation-table summary svg {
  color: var(--color-muted);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}
.insulation-table[open] summary svg { color: var(--color-ink); transform: rotate(180deg); }
.insulation-table p { margin-block-end: .5rem; line-height: 1.5; }
.insulation-table table { width: 100%; table-layout: fixed; font-variant-numeric: tabular-nums; }
.insulation-table th, .insulation-table td {
  border-top: 1px solid var(--color-line);
  text-align: end;
  vertical-align: baseline;
  padding: .625rem 0 .625rem .5rem;
  font-weight: 400;
  color: var(--color-muted);
  overflow-wrap: anywhere;
}
.insulation-table thead th { border-top: 0; padding-block: .25rem .5rem; }
.insulation-table th:first-child { width: 36%; text-align: start; padding-inline-start: 0; }
.insulation-table tbody th { color: var(--color-ink-2); }
.insulation-table td b { font-weight: 400; color: var(--color-ink); }
.insulation-table [data-state="pass"] > td:last-child { color: var(--color-ok); }
.insulation-table :is([data-state="fail"],[data-state="unverified"]) > td:last-child,
.insulation-table td:is([data-state="fail"],[data-state="unverified"]) b { color: var(--color-warn); }
@media (max-width: 639px) {
  .insulation-table { margin-inline: 1rem; }
  .insulation-table th:first-child { width: 32%; }
}
@media (prefers-reduced-motion: reduce) {
  .insulation-table summary, .insulation-table summary svg { transition: none; }
}

/* The reminder can come and go without moving the margin badge. */
.result-status {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: .75rem;
}

.result-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: .375rem .5rem;
  min-width: 0;
}

.result-badges .plate-badge {
  height: 1.75rem;
  padding-inline: .625rem .75rem;
}

.plate-badge.result-data-note {
  background: color-mix(in srgb, var(--color-warn) 8%, var(--surface));
  color: var(--color-warn);
}

.result-data-note[hidden] { display: none; }

@media (prefers-reduced-motion: no-preference) {
  @supports (transition-behavior: allow-discrete) {
    .result-data-note {
      transition: opacity 240ms ease-out, transform 320ms cubic-bezier(.2,.8,.2,1), display 320ms allow-discrete;
    }
    .result-data-note[hidden] {
      opacity: 0;
      transform: translateY(2px);
      transition-duration: 140ms;
    }
    @starting-style {
      .result-data-note:not([hidden]) {
        opacity: 0;
        transform: translateY(4px);
      }
    }
  }
}

@media (max-width: 639px) {
  .result-status .copy-btn {
    min-width: 2.75rem;
    position: relative;
    height: 2.25rem;
    justify-content: center;
  }
  /* Extend the touch target to 44px without enlarging the painted button. */
  .result-status .copy-btn::after {
    content: "";
    position: absolute;
    inset: -0.25rem 0;
  }
  .result-status .copy-swap-words {
    white-space: nowrap;
    overflow: hidden;
    max-width: 9em;
  }
  .result-status-pair { grid-template-columns: minmax(0, 1fr) 2.75rem; }
  .result-status-pair .copy-btn { padding-inline: .5rem; gap: 0; }
  .result-status-pair .copy-swap-words { max-width: 0; opacity: 0; }
  .result-status > .no-print { justify-self: end; }
}

@media (max-width: 639px) and (prefers-reduced-motion: no-preference) {
  /* Let the copy label make room before the reminder arrives. */
  .result-status .copy-btn {
    transition: padding 200ms ease-out, gap 200ms ease-out, color 150ms ease, border-color 150ms ease, transform 120ms ease;
  }
  .result-status .copy-swap-words {
    transition: max-width 200ms ease-out, opacity 140ms ease-out;
  }
  .result-status-pair .result-data-note { transition-delay: 100ms, 100ms, 0ms; }
}

@media (max-width: 399px) {
  .result-status { column-gap: .5rem; }
  .result-badges { column-gap: .375rem; }
  .result-badges .plate-badge {
    padding-inline: .5rem;
    gap: .25rem;
    font-size: .75rem;
  }
}

@media (max-width: 335px) {
  .result-badges .plate-badge { padding-inline: .375rem; }
}

/* Swap: a changed value on the card glides over with the type's roll
   (same 380 ms curve), old up and out, new up and in; the new text keeps
   the width, the old sits over it. */
.swap {
  position: relative;
  display: inline-block;
}

.swap-old {
  position: absolute;
  top: 0;
  left: 0;
  white-space: nowrap;
  pointer-events: none;
  animation: swap-out 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.swap-new {
  display: inline-block;
  animation: swap-in 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes swap-out {
  60% { opacity: 0; }
  to { opacity: 0; transform: translateY(-0.45em); }
}

@keyframes swap-in {
  from { opacity: 0; transform: translateY(0.45em); }
  40% { opacity: 1; }
}

/* The load bars move on the same beat. */
.basis-bar i {
  transition-duration: 380ms;
  transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

@media (prefers-reduced-motion: reduce) {
  .swap-old { display: none; }
  .swap-new { animation: none; }
}

/* A caution that is new to this result comes in on the same beat. */
@keyframes caution-in {
  from { opacity: 0; transform: translateY(0.3em); }
}

.caution-list li {
  animation: caution-in 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@media (prefers-reduced-motion: reduce) {
  .caution-list li { animation: none; }
}

.plate-type,
.type-segs dt,
.num {
  font-family: var(--font-type);
  font-variant-numeric: tabular-nums;
  letter-spacing: normal;
}

.wk-share .num {
  min-width: 2.1rem;
  text-align: right;
}

@container (max-width: 31rem) {
  .wk-share .num {
    min-width: 0;
  }
}

.plate-hero .plate-type,
.dock-type {
  --selector-weight: 600;
  font-weight: 600;
}

.alt-fit > .plate-type {
  --selector-weight: 500;
  font-weight: 500;
}

@media print {
  .result-dock,
  .page .plate button svg,
  .page .plate li > div > button + button {
    display: none !important;
  }
  .page .plate,
  .plate-hero {
    position: static !important;
  }
  .page .plate {
    flex: none !important;
    min-height: 0 !important;
    margin-bottom: 0 !important;
  }
  .result-pane {
    height: auto !important;
  }
  .plate-foot nav {
    display: none !important;
  }
  .result-pane {
    position: static !important;
    max-height: none !important;
    overflow: visible !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  .page .plate {
    margin: 0;
    border: 1px solid #cbcbd0;
    box-shadow: none;
    overflow: visible;
  }
  /* Alternatives print opened. */
  .page .plate li,
  .basis-row,
  .caution-list li {
    break-inside: avoid;
  }
  .basis-bar,
  .basis-bar i,
  .plate-badge,
  .caution-list,
  .stage-sketch {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .sketch-svg {
    opacity: 1 !important;
  }
  .tap-spot-dot {
    display: none;
  }
}
`;
