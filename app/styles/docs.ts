import { css } from "./css";

/**
 * Document pages: release notes (/changelog/), terms and privacy.
 */
export const docs = css`
/* ── Content pages: release notes and CLI (2026-11-17 redesign) ────────
   White ground, one wide column, big quiet headings, hairlines instead of
   cards. Modelled on Linear, Cursor and Vercel's changelog and docs. */
.doc-page {
  background: var(--doc-bg);
}

/* Release notes (2026-11-17, third pass): one narrow column that shows
   the work. The totals, a bar per day of commits with the days a version
   shipped marked under it, then a timeline. A release that changed the
   page's look carries a screenshot of that version. */
.log-shell {
  width: 100%;
}

.log-rail {
  display: none;
}

@media (min-width: 1100px) {
  .log-shell {
    display: grid;
    grid-template-columns: 1fr minmax(0, 42rem) 1fr;
    align-items: start;
  }

  .log-rail {
    grid-column: 1;
    justify-self: end;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    position: sticky;
    top: 2.5rem;
    margin-top: 4.5rem;
    margin-right: 3rem;
    width: 8.25rem;
  }

  .log {
    grid-column: 2;
  }
}

.log-era-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.375rem 0.5rem;
  border-radius: 7px;
  color: var(--color-muted);
  transition: color 140ms ease, background-color 140ms ease;
}

.log-era-head:hover {
  color: var(--color-ink);
  background: color-mix(in srgb, var(--surface-3) 60%, transparent);
}

.log-era.is-open .log-era-head {
  color: var(--color-ink);
}

.log-era-ver {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  font-weight: 500;
}

.log-era-span {
  font-size: 0.6875rem;
  color: var(--icon-soft);
  white-space: nowrap;
}

.log-era.is-open .log-era-span {
  color: var(--color-muted);
}

.log-era-body {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
}

.log-era.is-open .log-era-body {
  grid-template-rows: 1fr;
  opacity: 1;
  margin-bottom: 0.375rem;
}

.log-era-body > ol {
  position: relative;
  overflow: hidden;
  margin: 0.125rem 0 0 0.5rem;
  padding: 0;
  list-style: none;
  border-left: 1px solid var(--color-line);
}

.log-rail-bar {
  position: absolute;
  top: 0;
  left: -1.5px;
  width: 2px;
  border-radius: 999px;
  background: var(--color-accent);
  pointer-events: none;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), height 180ms ease;
}

@media (prefers-reduced-motion: reduce) {
  .log-rail-bar,
  .log-era-body {
    transition: none;
  }
}

.log-era-body a {
  display: block;
  padding: 0.25rem 0.5rem 0.25rem 0.875rem;
  border-radius: 0 6px 6px 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.45;
  color: var(--color-muted);
  transition: color 140ms ease, background-color 140ms ease;
}

.log-era-body a:hover {
  color: var(--color-ink);
  background: color-mix(in srgb, var(--surface-3) 55%, transparent);
}

.log-era-body a[aria-current="true"] {
  color: var(--color-accent);
  font-weight: 500;
}

.log-era-head:focus-visible,
.log-era-body a:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.log {
  max-width: 42rem;
  padding: 0 1.25rem 3rem;
}

.log-hero {
  padding: 3rem 0 2.5rem;
}

@media (min-width: 640px) {
  .log-hero {
    padding: 4.5rem 0 3rem;
  }
}

.log-title {
  margin: 0;
  font-size: 1.875rem;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.035em;
  color: var(--color-ink);
}

@media (min-width: 640px) {
  .log-title {
    font-size: 2.25rem;
  }
}

.log-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
  margin: 1rem 0 0;
  font-size: 0.9375rem;
  color: var(--color-muted);
}

.log-stats b {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--color-ink);
}

/* The work, day by day: a card of its own. Bars grow in from the left on
   load and get darker on busier days (--k is the day's share of the
   busiest); a line climbs to the running total; release days carry a
   marker. Respects reduced motion. */
.pulse {
  margin: 2.25rem 0 0;
  padding: 1.25rem 1.25rem 1rem;
  border: 1px solid var(--color-line);
  border-radius: 16px;
  background:
    radial-gradient(120% 80% at 100% 0%, rgb(2 132 199 / 0.06), transparent 60%),
    var(--surface);
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.04), 0 24px 48px -32px rgb(var(--shadow-rgb) / 0.25);
}

@media (min-width: 640px) {
  .pulse {
    padding: 1.5rem 1.5rem 1.25rem;
  }
}

.pulse-chart {
  position: relative;
  height: 9.5rem;
  margin-top: 1.25rem;
}

.pulse-line {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}

.pulse-path {
  fill: none;
  stroke: var(--color-ink);
  stroke-width: 1.5;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: pulse-draw 1.6s 0.3s cubic-bezier(0.65, 0, 0.35, 1) forwards;
}

.pulse-area {
  opacity: 0;
  animation: pulse-fade 0.8s 1.2s ease-out forwards;
}

.pulse-bars {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  gap: 1px;
}

@media (min-width: 640px) {
  .pulse-bars {
    gap: 2px;
  }
}

.pulse-day {
  display: flex;
  flex: 1;
  height: 100%;
  align-items: flex-end;
  cursor: default;
}

.pulse-day.is-rel {
  cursor: pointer;
}

.pulse-day i {
  display: block;
  width: 100%;
  border-radius: 3px 3px 1px 1px;
  background: color-mix(in srgb, var(--pulse-hi) calc(30% + var(--k) * 70%), var(--pulse-lo));
  transform-origin: bottom;
  transform: scaleY(0);
  animation: pulse-grow 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  animation-delay: calc(var(--i) * 8ms);
  transition: background-color 120ms ease;
}

.pulse-day.is-zero i {
  height: 2px;
  background: var(--color-line);
}

.pulse-day.is-on i {
  background: var(--color-ink);
}

.pulse-flag {
  position: absolute;
  top: 0.75rem;
  bottom: 0;
  width: 0;
  border-left: 1px dashed rgb(var(--ink-rgb) / 0.22);
  pointer-events: none;
}

.pulse-flag b {
  position: absolute;
  top: -1.375rem;
  left: 0;
  transform: translateX(-50%);
  padding: 0.0625rem 0.375rem;
  border-radius: 5px;
  background: var(--color-ink);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--on-ink);
  white-space: nowrap;
}

.pulse-tip {
  position: absolute;
  top: 1rem;
  z-index: 2;
  min-width: 10rem;
  max-width: 15rem;
  transform: translateX(-50%);
  padding: 0.625rem 0.75rem;
  border-radius: 10px;
  background: var(--color-ink);
  color: var(--on-ink);
  box-shadow: 0 12px 28px -12px rgb(var(--shadow-rgb) / 0.5);
  pointer-events: none;
}

.pulse-tip p {
  margin: 0;
}

.pulse-tip-date {
  font-size: 0.75rem;
  color: color-mix(in srgb, var(--on-ink) 68%, transparent);
}

.pulse-tip-n {
  margin-top: 0.125rem !important;
  font-size: 0.875rem;
}

.pulse-tip-n strong {
  font-size: 1.125rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.pulse-tip-rel {
  margin-top: 0.375rem !important;
  font-size: 0.8125rem;
  line-height: 1.4;
}

.pulse-tip-rel code {
  margin-right: 0.25rem;
  padding: 0 0.3125rem;
  border-radius: 4px;
  background: color-mix(in srgb, var(--on-ink) 14%, transparent);
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.pulse-months {
  position: relative;
  height: 1.5rem;
  margin-top: 1rem;
  border-top: 1px solid var(--color-line);
}

.pulse-months span {
  position: absolute;
  top: 0.5rem;
  font-size: 0.75rem;
  line-height: 1;
  color: var(--color-caption);
  white-space: nowrap;
}

@keyframes pulse-grow {
  to {
    transform: scaleY(1);
  }
}

@keyframes pulse-draw {
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes pulse-fade {
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pulse-day i,
  .pulse-path,
  .pulse-area {
    animation: none;
    transform: none;
    stroke-dashoffset: 0;
    opacity: 1;
  }
}

/* Timeline: a rail with a dot per release; a big dot where the look
   changed. */
.log-list {
  margin: 0;
  padding: 2.5rem 0 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}

.log-rel {
  position: relative;
  padding: 0 0 2.5rem 1.75rem;
  scroll-margin-top: 4.5rem;
}

.log-rel::before {
  content: "";
  position: absolute;
  top: 0.65rem;
  bottom: -0.35rem;
  left: 5.5px;
  width: 1px;
  transform: translateX(-50%);
  background: var(--color-line);
}

.log-rel:last-child::before {
  display: none;
}

.log-rel::after {
  content: "";
  position: absolute;
  top: 0.3125rem;
  left: 5.5px;
  z-index: 1;
  width: 11px;
  height: 11px;
  transform: translateX(-50%);
  border: 2px solid var(--color-line-2);
  border-radius: 50%;
  background: var(--surface);
}

.log-rel.is-now::after {
  border-color: var(--color-accent);
  background: var(--color-accent);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-accent) 16%, transparent);
}

@media (prefers-reduced-motion: no-preference) {
  .log-rel.is-now::after {
    animation: log-now-glow 2.6s ease-in-out infinite;
  }
}

@keyframes log-now-glow {
  0%, 100% {
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--color-accent) 18%, transparent);
  }
  50% {
    box-shadow:
      0 0 0 6px color-mix(in srgb, var(--color-accent) 6%, transparent);
  }
}

.log-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem 0.625rem;
  margin: 0;
  font-size: 0.8125rem;
  color: var(--color-muted);
}

.log-ver {
  padding: 0.125rem 0.5rem;
  border-radius: 6px;
  background: var(--surface-3);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-ink);
  transition: background-color 120ms ease;
}

.log-ver:hover {
  background: var(--surface-hover);
}

.log-ver:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.log-now {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  height: 1.375rem;
  padding: 0 0.5625rem;
  border-radius: 999px;
  background: var(--now-bg);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--now-ink);
}

.log-now::before {
  content: "";
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  background: currentColor;
}

.log-rel-title {
  margin: 0.5rem 0 0;
  font-size: 1.1875rem;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: -0.02em;
  color: var(--color-ink);
}

.log-rel.is-big .log-rel-title {
  font-size: 1.3125rem;
  line-height: 1.3;
}

.log-shot {
  margin: 1.25rem 0 0;
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--surface-3);
  box-shadow:
    0 1px 2px rgb(var(--shadow-rgb) / 0.05),
    0 18px 40px -24px rgb(var(--shadow-rgb) / 0.3);
}

.log-shot img {
  display: block;
  width: 100%;
  height: auto;
}

.log-notes {
  display: grid;
  gap: 1rem;
  margin-top: 1rem;
}

.log-kind {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 0.375rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-ink);
}

.log-kind::before {
  content: "";
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 2px;
}

/* The three kinds keep their own colours: green new, blue improved, orange
   fixed (2026-12-21 Eric: 这个不能变，我很喜欢). */
.log-kind-new::before {
  background: oklch(62% 0.14 155);
}

.log-kind-imp::before {
  background: oklch(58% 0.13 250);
}

.log-kind-fix::before {
  background: oklch(64% 0.16 40);
}

.log-notes ul {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.log-notes li {
  position: relative;
  padding-left: 1rem;
  font-size: 0.9375rem;
  line-height: 1.75;
  color: var(--color-ink-2);
}

.log-notes li .log-lead {
  font-weight: 500;
  color: var(--color-ink);
}

.log-notes li::before {
  content: "";
  position: absolute;
  top: 0.8em;
  left: 0.125rem;
  width: 0.3125rem;
  height: 0.3125rem;
  border-radius: 50%;
  background: var(--color-line-2);
}

.log-notes li code {
  padding: 0 0.25rem;
  border-radius: 4px;
  background: var(--surface-3);
  font-family: var(--font-mono);
  font-size: 0.85em;
  color: var(--color-ink);
  white-space: nowrap;
}

.log-notes li a.log-link {
  color: var(--color-accent);
  text-decoration: none;
  text-underline-offset: 2px;
}

.log-notes li a.log-link:hover {
  text-decoration: underline;
}

.log-born {
  margin: 0;
  padding: 0 0 1rem 1.75rem;
  font-size: 0.875rem;
  color: var(--color-muted);
}

/* Terms and Privacy (2026-12-21 / 2026-12-25 Eric). Editorial layout with
   elevated 3-card summary grid with icon badges, sliding TOC indicator,
   active section numbering, and next-doc card. */
.legal {
  max-width: 68rem;
  padding: 0 1.25rem 4.5rem;
}

@media (min-width: 640px) {
  .legal {
    padding-inline: 2rem;
  }
}

.legal-hero {
  max-width: 46rem;
  padding: 2.75rem 0 2.25rem;
}

@media (min-width: 640px) {
  .legal-hero {
    padding: 4.5rem 0 2.75rem;
  }
}

.legal-title {
  margin: 1rem 0 0;
  font-size: 2.25rem;
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.04em;
  color: var(--color-ink);
}

@media (min-width: 640px) {
  .legal-title {
    font-size: 3.125rem;
  }
}

.legal-lead {
  margin: 1rem 0 0;
  font-size: 1.0625rem;
  line-height: 1.65;
  color: var(--color-ink-2);
}

@media (min-width: 640px) {
  .legal-lead {
    font-size: 1.1875rem;
  }
}

.legal-date {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  border: 1px solid var(--color-line);
  background: var(--surface);
  font-size: 0.75rem;
  color: var(--color-muted);
}

@media (prefers-reduced-motion: no-preference) {
  .legal-hero {
    animation: legal-in 260ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .legal-short {
    animation: legal-in 280ms 55ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  .legal-body {
    animation: legal-in 300ms 105ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }
}

@keyframes legal-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.legal-caption {
  margin: 0 0 0.875rem;
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-muted);
}

/* The three points: elevated crisp 3-card strip with soft cobalt icon badges. */
.legal-short {
  margin-bottom: 3.75rem;
}

.legal-short ul {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.legal-short li {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  padding: 1.25rem 1.375rem 1.375rem;
  border-radius: 14px;
  border: 1px solid var(--color-line);
  background: var(--surface);
  box-shadow:
    0 1px 2px rgb(var(--shadow-rgb) / 0.03),
    0 8px 24px -14px rgb(var(--shadow-rgb) / 0.08);
  transition: border-color 160ms ease, transform 180ms ease;
}

.legal-short li:hover {
  border-color: var(--color-line-2);
}

.legal-short-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.legal-short-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 9px;
  background: color-mix(in srgb, var(--color-accent) 10%, transparent);
}

.legal-short-icon {
  flex: none;
  width: 1.125rem;
  height: 1.125rem;
  color: var(--color-accent);
  stroke-width: 1.65;
}

.legal-short-idx {
  font-size: 0.75rem;
  color: var(--icon-soft);
}

.legal-short p {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--color-ink);
}

@media (min-width: 768px) {
  .legal-short ul {
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }
  .legal-short li {
    padding: 1.375rem 1.5rem 1.625rem;
  }
}

/* The text, with the contents beside it on a wide screen. */
.legal-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.legal-toc {
  display: none;
}

@media (min-width: 1024px) {
  .legal-body {
    grid-template-columns: 14rem minmax(0, 1fr);
    column-gap: 4.5rem;
  }
  .legal-toc {
    display: block;
    position: sticky;
    top: 2rem;
    align-self: start;
    padding-top: 1.75rem;
  }
}

.legal-toc-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 0.875rem;
}

.legal-toc-head .legal-caption {
  margin: 0;
}

.legal-toc-count {
  font-size: 0.75rem;
  color: var(--icon-soft);
}

.legal-toc ol {
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
  border-left: 1px solid var(--color-line);
}

.legal-toc-bar {
  position: absolute;
  top: 0;
  left: -1.5px;
  width: 2px;
  border-radius: 999px;
  background: var(--color-accent);
  pointer-events: none;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), height 200ms ease;
}

@media (prefers-reduced-motion: reduce) {
  .legal-toc-bar {
    transition: none;
  }
}

.legal-toc a {
  display: flex;
  align-items: baseline;
  gap: 0.625rem;
  padding: 0.4375rem 0.5rem 0.4375rem 1rem;
  border-radius: 0 6px 6px 0;
  font-size: 0.8125rem;
  line-height: 1.4;
  color: var(--color-muted);
  transition: color 150ms ease, background-color 150ms ease;
}

.legal-toc a .num {
  font-size: 0.75rem;
  color: var(--icon-soft);
  transition: color 150ms ease;
}

.legal-toc a:hover {
  color: var(--color-ink);
  background: color-mix(in srgb, var(--surface-3) 55%, transparent);
}

.legal-toc a[aria-current="true"] {
  color: var(--color-ink);
  font-weight: 500;
}

.legal-toc a[aria-current="true"] .num {
  color: var(--color-accent);
}

.legal-toc a:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: 4px;
}

.legal-main {
  min-width: 0;
}

.legal-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.legal-sec {
  padding: 2rem 0;
  border-top: 1px solid var(--color-line);
  scroll-margin-top: 4.5rem;
}

@media (min-width: 1024px) {
  .legal-sec {
    scroll-margin-top: 1.5rem;
  }
}

.legal-sec h2 {
  display: flex;
  align-items: baseline;
  gap: 0.875rem;
  margin: 0 0 0.75rem;
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.015em;
  color: var(--color-ink);
}

.legal-num {
  min-width: 1.5rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--icon-soft);
  transition: color 180ms ease;
}

.legal-sec.is-active .legal-num {
  color: var(--color-accent);
}

.legal-sec p {
  margin: 0 0 0 2.375rem;
  font-size: 0.9375rem;
  line-height: 1.85;
  color: var(--color-ink-2);
}

.legal-sec p + p {
  margin-top: 0.75rem;
}

.legal-sec code {
  padding: 0.0625rem 0.35rem;
  border-radius: 5px;
  background: var(--surface-3);
  font-family: var(--font-mono);
  font-size: 0.85em;
  color: var(--color-ink);
  white-space: nowrap;
}

.legal-mail {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin: 1rem 0 0 2.375rem;
  padding: 0.5rem 0.95rem;
  border: 1px solid var(--color-control-line);
  border-radius: 10px;
  background: var(--surface);
  box-shadow: var(--shadow-control);
  font-size: 0.875rem;
  color: var(--color-ink);
  transition: border-color 150ms ease, background-color 150ms ease;
}

.legal-mail svg {
  color: var(--color-accent);
}

.legal-mail:hover {
  border-color: var(--color-muted);
  background: var(--surface-2);
}

.legal-mail:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.legal-next {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  margin-top: 2.5rem;
  padding: 1.25rem 1.5rem;
  border-radius: 14px;
  border: 1px solid var(--color-line);
  background: var(--surface);
  box-shadow:
    0 1px 2px rgb(var(--shadow-rgb) / 0.03),
    0 8px 24px -14px rgb(var(--shadow-rgb) / 0.08);
  transition: border-color 160ms ease, background-color 160ms ease;
}

.legal-next:hover {
  border-color: var(--color-line-2);
  background: var(--surface-2);
}

.legal-next:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.legal-next-copy {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.legal-next-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-ink);
}

.legal-next-lead {
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--color-muted);
}

.legal-next-arrow {
  flex: none;
  width: 1.125rem;
  height: 1.125rem;
  color: var(--color-muted);
  transition: transform 160ms ease, color 160ms ease;
}

.legal-next:hover .legal-next-arrow {
  transform: translateX(3px);
  color: var(--color-accent);
}

@media (max-width: 479px) {
  .legal-sec p,
  .legal-mail {
    margin-left: 0;
  }
}

html[data-theme="dark"] .log-shot {
  /* Screenshots are light pictures: a quiet frame keeps them from glaring. */
  border-color: var(--color-line);
}

html[data-theme="dark"] .log-shot img {
  filter: brightness(0.92);
}

/* Document pages (/plugin/, /changelog/, /terms/, /privacy/): on wide screens,
   scroll inside .doc-scroll so Chromium renders the same 9 px fading scrollbar
   as .selector-page .col-scroll. On phones and narrow screens, let the root
   viewport scroll natively so iOS momentum and toolbar collapse stay smooth. */
.page.doc-page .doc-scroll {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
}

@media (min-width: 1024px) {
  html:has(.page.doc-page),
  body:has(.page.doc-page) {
    height: 100%;
    max-height: 100dvh;
    overflow: hidden;
  }

  .page.doc-page {
    flex: none;
    height: 100dvh;
    max-height: 100dvh;
    min-height: 0;
    overflow: hidden;
  }

  .page.doc-page .doc-scroll {
    --pane-sb: 0px;
    flex: 1 1 0;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  @media (hover: hover) and (pointer: fine) {
    .page.doc-page .doc-scroll {
      --pane-sb: 9px;
      scrollbar-color: auto;
      --pane-thumb: transparent;
    }

    .page.doc-page .doc-scroll[data-scrolling] {
      --pane-thumb: rgb(var(--ink-rgb) / 0.14);
    }

    .page.doc-page .doc-scroll[data-scrolling="hover"] {
      --pane-thumb: rgb(var(--ink-rgb) / 0.24);
    }

    @media (prefers-reduced-motion: no-preference) {
      .page.doc-page .doc-scroll { transition: --pane-thumb 380ms ease-out; }
      .page.doc-page .doc-scroll[data-scrolling] { transition-duration: 160ms; }
      .page.doc-page .doc-scroll[data-scrolling="hover"] { transition-duration: 180ms; }
    }

    .page.doc-page .doc-scroll::-webkit-scrollbar {
      width: var(--pane-sb);
    }

    .page.doc-page .doc-scroll::-webkit-scrollbar-track {
      background: transparent;
      margin-block: 0;
    }

    .page.doc-page .doc-scroll::-webkit-scrollbar-thumb {
      border-radius: 999px;
      border: 2px solid transparent;
      background-clip: content-box;
      background-color: var(--pane-thumb, transparent);
    }

    .page.doc-page .doc-scroll[data-scrolling]::-webkit-scrollbar-thumb {
      background-color: var(--pane-thumb, rgb(var(--ink-rgb) / 0.14));
    }

    .page.doc-page .doc-scroll[data-scrolling="hover"]::-webkit-scrollbar-thumb {
      background-color: var(--pane-thumb, rgb(var(--ink-rgb) / 0.24));
    }

    .page.doc-page .doc-scroll::-webkit-scrollbar-thumb:active {
      background-color: rgb(var(--ink-rgb) / 0.34);
    }

    @supports not selector(::-webkit-scrollbar) {
      .page.doc-page .doc-scroll {
        scrollbar-width: thin;
        scrollbar-color: var(--pane-thumb, transparent) transparent;
      }
    }
  }
}

@media print {
  html:has(.page.doc-page),
  body:has(.page.doc-page),
  .page.doc-page,
  .page.doc-page .doc-scroll {
    height: auto;
    max-height: none;
    overflow: visible;
  }
}
`;
