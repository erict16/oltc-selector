import { css } from "./css";

/**
 * 计算过程: the step-by-step working under the cautions (KaTeX).
 */
export const working = css`
/* 计算过程 (2026-12-20 Eric: 好看一点 wow 一点; 公式易读易懂): folded under the
   cautions. Open, the steps come down one by one on a thin line, each a
   textbook chain (formula, figures, result) with the = signs lined up and the
   result picked out; a legend names every symbol in the page's language. */
.page .working {
  border-top: 1px solid var(--color-line);
}

.page .working-toggle {
  display: flex;
  width: 100%;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.5rem;
  /* The card's inset (px-5, sm:px-8): the icon lines up with the type above
     (2026-12-21 Eric: 这个 padding 要对齐). */
  padding: 0.875rem 2rem;
  font-size: 0.8125rem;
  font-weight: 400;
  color: var(--color-ink-2);
  text-align: left;
  transition: color 150ms ease;
}

.page .working-toggle:hover {
  color: var(--color-ink);
}

.page .working-toggle:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: -2px;
  border-radius: var(--radius-md);
}

.page .working-icon {
  color: var(--color-muted);
  transition: color 240ms ease, transform 360ms cubic-bezier(0.34, 1.4, 0.64, 1);
}

.page .working.is-open .working-icon {
  color: var(--color-accent);
  transform: scale(1.06);
}

.page .working-chev {
  margin-left: auto;
  color: var(--color-muted);
  transition: transform 380ms cubic-bezier(0.34, 1.36, 0.64, 1), color 200ms ease;
}

.page .working.is-open .working-chev {
  color: var(--color-ink);
  transform: rotate(180deg);
}

.page .working-reveal {
  transition:
    grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 200ms ease-out;
}

.page .working.is-open .working-reveal {
  transition:
    grid-template-rows 520ms cubic-bezier(0.16, 1, 0.3, 1),
    opacity 260ms ease;
}

.page .working-reveal > div {
  transform: translateY(-12px);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.page .working.is-open .working-reveal > div {
  transform: none;
  transition: transform 460ms cubic-bezier(0.16, 1, 0.3, 1);
}

.wk-steps {
  --wk-dot-size: 1.5rem;
  --wk-gap: 1.125rem;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 0.25rem 2rem 1.5rem;
}

.wk-step {
  position: relative;
  display: grid;
  grid-template-columns: var(--wk-dot-size) minmax(0, 1fr);
  column-gap: 0.875rem;
}

/* Include the space before the next step in this step's height. The line
   overlaps each opaque rim by one pixel to avoid seams at fractional zoom. */
.wk-step:not(:last-child) {
  padding-bottom: var(--wk-gap);
}

.wk-step:not(:last-child)::before {
  content: "";
  position: absolute;
  top: calc(var(--wk-dot-size) - 1px);
  bottom: -1px;
  left: calc((var(--wk-dot-size) - 1px) / 2);
  width: 1px;
  background: var(--step-line);
  pointer-events: none;
}

.wk-dot {
  position: relative;
  display: grid;
  width: var(--wk-dot-size);
  height: var(--wk-dot-size);
  place-items: center;
  border-radius: 999px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--color-line-2);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  font-weight: 400;
  color: var(--color-muted);
}

.wk-main {
  min-width: 0;
  container-type: inline-size;
}

.wk-name {
  font-size: 0.8125rem;
  font-weight: 400;
  line-height: var(--wk-dot-size);
  color: var(--color-ink);
}

.wk-eq {
  margin-top: 0.375rem;
  overflow-x: auto;
  overflow-y: hidden;
  border-radius: var(--radius-md);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--color-line);
  padding: 0.875rem 1.125rem;
  color: var(--color-ink);
  scrollbar-width: thin;
}

.wk-steps .katex {
  font-size: 1.06em;
}

/* The figure each step ends in. */
.wk-steps .wk-res {
  color: var(--color-accent);
}

.wk-check {
  display: grid;
  grid-template-columns: max-content max-content max-content minmax(6rem, 1fr);
  align-items: center;
  column-gap: 0.625rem;
  row-gap: 0.5rem;
  margin-top: 0.375rem;
  border-radius: var(--radius-md);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--color-line);
  padding: 0.875rem 1.125rem;
  color: var(--color-ink);
  overflow-x: auto;
}

.wk-check-row {
  display: contents;
}

.wk-le {
  color: var(--color-muted);
}

.wk-share {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-left: 0.5rem;
  font-size: 0.75rem;
  color: var(--color-muted);
}

.wk-share-bar {
  position: relative;
  display: inline-block;
  width: 2.75rem;
  height: 0.3125rem;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surface-3);
}

.wk-share-bar i {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--bar-fill);
  transform-origin: left center;
  transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
}

.wk-check-row.is-tight .wk-share {
  color: var(--color-warn);
}

.wk-check-row.is-tight .wk-share-bar i {
  background: var(--color-warn);
}

.wk-check-row.is-over .wk-share {
  color: var(--color-danger);
}

.wk-check-row.is-over .wk-share-bar i {
  background: var(--color-danger);
}

.wk-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  margin-top: 0.5rem;
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--color-muted);
}

.wk-sym {
  display: inline-flex;
  align-items: baseline;
  gap: 0.375rem;
}

.wk-sym .katex {
  font-size: 1em;
  color: var(--color-ink-2);
}

/* Choreographed reveal: dots pop, spine draws downward, formula cards glide up. */
@keyframes wk-dot-in {
  from {
    opacity: 0;
    transform: scale(0.65);
  }
}

@keyframes wk-spine-in {
  from {
    transform: scaleY(0);
    opacity: 0.4;
  }
}

@keyframes wk-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}

.working.is-open .wk-dot {
  animation: wk-dot-in 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--i) * 55ms + 30ms);
}

.working.is-open .wk-step:not(:last-child)::before {
  transform-origin: top center;
  animation: wk-spine-in 360ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--i) * 55ms + 90ms);
}

.working.is-open .wk-main {
  animation: wk-in 440ms cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--i) * 60ms + 65ms);
}

@media (prefers-reduced-motion: reduce) {
  .page .working-reveal,
  .page .working-reveal > div,
  .page .working-chev,
  .page .working-icon {
    transition: none;
  }
  .working.is-open .wk-dot,
  .working.is-open .wk-step:not(:last-child)::before,
  .working.is-open .wk-main {
    animation: none;
  }
}

@media (max-width: 639px) {
  .page .working-toggle {
    padding-inline: 1rem;
  }
  .wk-steps {
    --wk-gap: 1rem;
    padding-inline: 1rem;
  }
  .wk-step {
    column-gap: 0.625rem;
  }
  .wk-eq,
  .wk-check {
    padding-inline: 0.625rem;
  }
  .wk-steps .katex {
    font-size: 1em;
  }
  .wk-check .wk-share {
    display: none;
  }
  .wk-check {
    grid-template-columns: minmax(0, 1fr);
    row-gap: .875rem;
  }
  .wk-check-row {
    display: flex;
    align-items: baseline;
    justify-content: flex-start;
    gap: .375rem;
    white-space: nowrap;
  }
  .wk-check .katex {
    font-size: min(1em, 5cqi);
  }
}

/* Fit the full comparison in a narrow column or phone screen without
   shrinking desktop formulas that still have plenty of horizontal room. */
@container (max-width: 28rem) {
  .wk-check {
    padding-inline: .625rem;
  }
  @media (min-width: 640px) {
    .wk-check {
      column-gap: .375rem;
      grid-template-columns: max-content max-content max-content minmax(4.5rem, 1fr);
    }
    .wk-check .katex {
      font-size: .95em;
    }
  }
  .wk-share-bar {
    flex: none;
    width: 2.5rem;
  }
}

@container (max-width: 23rem) {
  /* Keep the standard 25 MVA calculation on one line at 375 px phone width. */
  .wk-eq .katex {
    font-size: clamp(.85em, 4.7cqi, .92em);
  }
  .wk-eq {
    scrollbar-width: none;
  }
}

.wk-dot {
  font-family: var(--font-type);
  font-variant-numeric: tabular-nums;
  letter-spacing: normal;
}

/* The share bar sits at the row's end, at most 8 rem, with room between it
   and the comparison (2026-12-21 Eric: bar 占比少一点，留一点 padding). */
.wk-share {
  justify-content: flex-end;
  padding-left: 2rem;
}

.wk-share-bar {
  flex: 0 1 8rem;
  min-width: 2.5rem;
  max-width: 8rem;
  width: auto;
}

/* One-line chains: wrap after an = sign; a chain that wraps gets more
   room above, below and between its lines (2026-12-20 Eric). */
.wk-eq {
  line-height: 1.6;
}

.wk-eq > .katex {
  white-space: normal;
}

/* Safari/WebKit shifts inline-block .base spans containing a fraction down
   ~1-2 px relative to adjacent = and result terms. Keeping .base inline
   shares one baseline across every term while white-space: nowrap on .base
   still prevents breaks inside a term; a zero-width break opportunity
   between bases lets long chains wrap after =. */
.wk-eq .katex-html > .base {
  display: inline;
}

.wk-eq .katex-html > .base:not(:last-child)::after {
  content: "\200B";
  white-space: normal;
}

.wk-eq.is-wrapped {
  padding-block: 1.125rem;
  line-height: 2.25;
}

.wk-eq.is-wrapped > .katex {
  line-height: 2.6;
}
`;
