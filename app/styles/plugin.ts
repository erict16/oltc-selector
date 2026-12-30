import { css } from "./css";
import { SWELL_ECHO_MASK, SWELL_MASK } from "./swell";

/**
 * The AI 选型插件 page (/plugin/) and the moved /mcp/ and /dsh/ parts it reuses.
 */
export const plugin = css`
/* ── CLI page (2026-11-20 redesign) ───────────────────────────────────
   The release notes' narrow column: a numbered timeline (send this line,
   send the data, get the type), then real questions as a list, then the
   commands / flags / install as tabs. Light surfaces only; the one dark
   block is the CLI's own output in the install tab. */
.cli {
  --cli-term-bg: oklch(20% 0.018 258);
  --cli-term-ink: oklch(91% 0.012 250);
  --cli-term-dim: oklch(68% 0.025 255);
  --cli-term-accent: oklch(78% 0.11 252);
  --cli-accent-soft: oklch(96.5% 0.018 252);
  --cli-accent-line: oklch(88% 0.045 252);
  max-width: 46rem;
  padding: 0 1.25rem 3rem;
}

.cli-title {
  margin: 0;
  font-size: 1.875rem;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.035em;
  color: var(--color-ink);
}

@media (min-width: 640px) {
  .cli-title {
    font-size: 2.25rem;
  }
}

.cli-lead {
  margin: 0.875rem 0 0;
  font-size: 1rem;
  line-height: 1.65;
  color: var(--color-muted);
}

.cli-link {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-weight: 500;
  color: var(--color-accent);
}

.cli-link:hover {
  text-decoration: underline;
}

.cli-link:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: 4px;
}

/* The guide: numbered dots on one line, like the release timeline. */
.cli-steps {
  margin: 0;
  padding: 2.5rem 0 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}

.cli-step {
  position: relative;
  padding: 0 0 2.75rem 2.75rem;
}

.cli-step::before {
  content: "";
  position: absolute;
  top: 2rem;
  bottom: 0.5rem;
  left: 0.8125rem;
  width: 1px;
  background: var(--color-line);
}

.cli-step:last-child::before {
  display: none;
}

.cli-step-n {
  position: absolute;
  top: 0;
  left: 0;
  display: grid;
  width: 1.75rem;
  height: 1.75rem;
  place-items: center;
  border-radius: 50%;
  background: var(--color-ink);
  font-size: 0.8125rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--on-ink);
}

.cli-step h2 {
  margin: 0;
  padding-top: 0.125rem;
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.5rem;
  letter-spacing: -0.01em;
  color: var(--color-ink);
}

.cli-step-b {
  margin: 0.375rem 0 0;
  font-size: 0.9375rem;
  line-height: 1.65;
  color: var(--color-muted);
}

.cli-step-show {
  margin-top: 1rem;
  min-width: 0;
}

/* Step 1: the line to send, with its copy button. */
.cli-copy {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.375rem;
  height: 2rem;
  padding: 0 0.75rem;
  border: 1px solid var(--color-line-2);
  border-radius: 8px;
  background: var(--surface);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-ink-2);
  touch-action: manipulation;
  transition: border-color 150ms ease, color 150ms ease, background-color 150ms ease;
}

.cli-copy:hover {
  border-color: var(--cli-accent-line);
  background: var(--cli-accent-soft);
  color: var(--color-accent);
}

.cli-copy.is-copied {
  border-color: color-mix(in oklab, var(--color-ok) 35%, var(--surface));
  color: var(--color-ok);
}

.cli-copy:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

/* Sections below the guide. */
.cli-sec {
  padding-top: 2.5rem;
  border-top: 1px solid var(--color-line);
}

.cli-sec + .cli-sec {
  margin-top: 3rem;
}

.cli-sec-h {
  margin: 0 0 0.5rem;
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--color-ink);
}

/* A labelled row: what it is on the left, the content on the right. */
.cli-out {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0.5rem 0 0;
  color: var(--color-caption);
}

.cli-out > code {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-accent);
  overflow-wrap: anywhere;
}

/* Tabs: examples · flags · install. */
.cli-tabs {
  display: flex;
  gap: 0.25rem;
  width: fit-content;
  max-width: 100%;
  padding: 0.25rem;
  overflow-x: auto;
  border-radius: 10px;
  background: var(--surface-3);
  scrollbar-width: none;
}

.cli-tab {
  flex-shrink: 0;
  height: 2rem;
  padding: 0 0.875rem;
  border-radius: 7px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-muted);
  transition: color 150ms ease, background-color 150ms ease;
}

.cli-tab:hover {
  color: var(--color-ink);
}

.cli-tab[aria-selected="true"] {
  background: var(--surface);
  color: var(--color-ink);
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.1), 0 0 0 1px rgb(var(--shadow-rgb) / 0.04);
}

.cli-tab:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 1px;
}

/* A command you click to copy. */
.cli-cmd {
  display: block;
  width: 100%;
  min-width: 0;
  padding: 0.625rem 0.875rem;
  border: 1px solid var(--color-line-2);
  border-radius: 10px;
  background: var(--surface-2);
  text-align: left;
  cursor: pointer;
  touch-action: manipulation;
  transition: border-color 150ms ease, background-color 150ms ease;
}

.cli-cmd:hover {
  border-color: var(--cli-accent-line);
  background: var(--cli-accent-soft);
}

.cli-cmd:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.cli-cmd-k {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--color-caption);
}

.cli-cmd-line {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
}

.cli-cmd-ps {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.6;
  color: var(--color-caption);
  user-select: none;
}

.cli-cmd code {
  flex: 1;
  min-width: 0;
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.6;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.cli-word {
  white-space: nowrap;
}

.cli-cmd-hint {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.3rem;
  margin-top: 0.1rem;
  font-size: 0.75rem;
  color: var(--color-caption);
  transition: color 150ms ease;
}

.cli-cmd:hover .cli-cmd-hint {
  color: var(--color-accent);
}

.cli-cmd.is-copied .cli-cmd-hint {
  color: var(--color-ok);
}

/* Closing row: the caution the user must act on, and npm. */
.cli-end {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--color-line);
  font-size: 0.875rem;
}

.cli-limit {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  padding: 0.5rem 0.875rem;
  border-radius: 8px;
  background: var(--color-warn-bg);
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--color-warn);
}

/* ── MCP page (2026-12-10): the CLI page's column and timeline, plus the
   download card, the platform form, the tool call and the four facts. */
/* Step 1: the file first, the two images under it, checksums at the foot. */
.mcp-dl {
  overflow: hidden;
  border: 1px solid var(--color-line-2);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.04), 0 8px 24px -12px rgb(var(--shadow-rgb) / 0.12);
}

.mcp-dl-main {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.875rem;
  padding: 1.125rem 1.125rem 1.125rem 1.25rem;
}

.mcp-dl-icon {
  display: grid;
  flex-shrink: 0;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  border-radius: 10px;
  background: var(--cli-accent-soft);
  color: var(--color-accent);
}

.mcp-dl-text {
  flex: 1 1 10rem;
  min-width: 0;
}

.mcp-dl-name {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-ink);
  white-space: nowrap;
}

.mcp-dl-meta {
  margin: 0.125rem 0 0;
  font-size: 0.8125rem;
  color: var(--color-caption);
}

.mcp-btn {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.4375rem;
  height: 2.375rem;
  padding: 0 1rem;
  border-radius: 9px;
  background: var(--color-ink);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--on-ink);
  touch-action: manipulation;
  transition: background-color 150ms ease, transform 150ms ease;
}

@media (max-width: 479px) {
  .mcp-btn {
    flex: 1 0 100%;
    justify-content: center;
  }
  .mcp-dl-row-icon {
    display: none;
  }
}

.mcp-btn:hover {
  background: var(--ink-hover);
}

.mcp-btn:active {
  transform: scale(0.98);
}

.mcp-btn:focus-visible,
.mcp-btn-ghost:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.mcp-dl-list {
  margin: 0;
  padding: 0.25rem 0;
  list-style: none;
  border-top: 1px solid var(--color-line);
}

.mcp-dl-row {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 1.125rem 0.5rem 1.25rem;
}

.mcp-dl-row-icon {
  flex-shrink: 0;
  margin: 0 1.0625rem 0 0.6875rem;
  color: var(--color-caption);
}

.mcp-dl-row-k {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-ink-2);
}

.mcp-dl-row-arch {
  flex: 1;
  white-space: nowrap;
  font-size: 0.875rem;
  color: var(--color-ink-2);
}

.mcp-dl-row-arch span {
  margin-left: 0.25rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-caption);
}

.mcp-btn-ghost {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.375rem;
  height: 2rem;
  padding: 0 0.75rem;
  border: 1px solid var(--color-line-2);
  border-radius: 8px;
  background: var(--surface);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-ink-2);
  touch-action: manipulation;
  transition: border-color 150ms ease, color 150ms ease, background-color 150ms ease;
}

.mcp-btn-ghost:hover {
  border-color: var(--cli-accent-line);
  background: var(--cli-accent-soft);
  color: var(--color-accent);
}

/* Step 2: Node.js or Docker, then the health check. */
.mcp-run-tabs {
  margin-bottom: 0.625rem;
}

.mcp-run {
  display: grid;
  gap: 0.625rem;
}

.mcp-run .cli-out {
  margin: 0 0 0 0.875rem;
}

/* Step 3: the fields a platform asks for, then the JSON some take. */
.mcp-code {
  margin-top: 0.75rem;
  overflow: hidden;
  border: 1px solid var(--color-line-2);
  border-radius: 12px;
  background: var(--surface-2);
}

.mcp-code-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0.5rem 0.5rem 1.125rem;
  border-bottom: 1px solid var(--color-line);
  font-size: 0.8125rem;
  color: var(--color-caption);
}

.cli-copy.is-small {
  height: 1.75rem;
  padding: 0 0.625rem;
  font-size: 0.75rem;
}

.mcp-code pre {
  margin: 0;
  padding: 0.875rem 1.125rem 1rem;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.7;
  color: var(--color-ink);
}

/* ── DeepSeek Harness plugin page (#113): the MCP page's parts, plus the
   tool row the plugin draws in the chat and the button that sends back. */
/* The zip name may break on a phone rather than run out of the card. */
.dsh .mcp-dl-name {
  white-space: normal;
  overflow-wrap: anywhere;
}

/* ── MCP and plugin pages, 2026-12-11 Eric: "按钮大小都不一样，padding 也需要
   强化，不要太 noisy". One button size (36px), more room inside every card,
   quieter extras (no dashed pill, no second border on notes). */
.mcp .mcp-btn,
.mcp .mcp-btn-ghost,
.mcp .cli-copy,
.mcp .cli-copy.is-small {
  height: 2.25rem;
  padding: 0 0.875rem;
  border-radius: 8px;
  font-size: 0.8125rem;
}

.mcp .mcp-btn {
  font-weight: 600;
}

.mcp .mcp-btn-ghost,
.mcp .cli-copy {
  font-weight: 500;
}

.mcp .cli-step {
  padding-bottom: 3.5rem;
}

.mcp .cli-step-show {
  margin-top: 1.25rem;
}

.mcp .mcp-dl-main {
  padding: 1.25rem 1.5rem;
}

.mcp .mcp-dl-row {
  padding: 0.625rem 1.5rem;
}

.mcp .mcp-dl-row-icon {
  margin: 0 1rem 0 0.75rem;
}

.mcp .mcp-code-head {
  padding: 0.625rem 0.75rem 0.625rem 1.5rem;
}

.mcp .mcp-code pre {
  padding: 1.125rem 1.5rem 1.25rem;
}

.mcp .mcp-run {
  gap: 0.75rem;
}

.mcp .cli-sec {
  padding-top: 3rem;
}

.mcp .cli-sec + .cli-sec {
  margin-top: 3.5rem;
}

/* Landing look for the MCP and plugin pages (2026-12-11 Eric: "landing 炫技的
   感觉，但是不 overwhelming"). A soft light behind the hero, the title and
   buttons rise in, the showcase card tilts up into place, then the steps rise
   in as they scroll into view (components/Landing.tsx). */
.land {
  position: relative;
  isolation: isolate;
  max-width: 58.5rem;
}

.land::before {
  content: "";
  position: absolute;
  z-index: -1;
  top: -4rem;
  left: 50%;
  width: min(72rem, 100%);
  height: 46rem;
  transform: translateX(-50%);
  background:
    radial-gradient(45% 50% at 50% 32%, color-mix(in srgb, var(--color-accent) 7%, transparent), transparent 70%),
    radial-gradient(rgb(var(--ink-rgb) / 0.07) 1px, transparent 1.2px) 0 0 / 22px 22px;
  -webkit-mask-image: radial-gradient(60% 60% at 50% 35%, #000 30%, transparent 75%);
  mask-image: radial-gradient(60% 60% at 50% 35%, #000 30%, transparent 75%);
  pointer-events: none;
}

.land-hero {
  padding: 3.5rem 0 2.25rem;
  text-align: center;
}

@media (min-width: 640px) {
  .land-hero {
    padding: 5.5rem 0 2.75rem;
  }
}

.land-title {
  background: linear-gradient(180deg, var(--color-ink) 30%, var(--land-title-end));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

@media (min-width: 640px) {
  .land-title {
    font-size: 2.75rem;
    letter-spacing: -0.04em;
  }
}

.land-lead {
  margin-top: 1rem;
}

.land-cta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.625rem;
  margin-top: 1.75rem;
}

.land-cta .mcp-btn,
.land-cta .mcp-btn-ghost {
  height: 2.5rem;
  padding: 0 1.125rem;
  border-radius: 10px;
  font-size: 0.875rem;
}

@media (max-width: 479px) {
  .land-cta .mcp-btn,
  .land-cta .mcp-btn-ghost {
    flex: 1 0 100%;
    justify-content: center;
  }
}

.land-hero > * {
  animation: land-up 700ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.land-hero > :nth-child(2) {
  animation-delay: 80ms;
}

.land-hero > :nth-child(3) {
  animation-delay: 160ms;
}

/* MCP: special cases it also sizes. White cards, the type large, its
   family code as a faint watermark behind it. */
.land-edges {
  display: grid;
  gap: 0.75rem;
  margin: 1.25rem 0 0;
}

@media (min-width: 640px) {
  .land-edges {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.land-edges > div {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.25rem 1.375rem;
  border: 1px solid rgb(var(--ink-rgb) / 0.08);
  border-radius: 16px;
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.04);
  transition:
    transform 240ms cubic-bezier(0.2, 0.7, 0.2, 1),
    box-shadow 240ms ease,
    border-color 240ms ease;
}

@media (hover: hover) {
  .land-edges > div:hover {
    transform: translateY(-3px);
    border-color: var(--color-line-2);
    box-shadow:
      0 1px 2px rgb(var(--shadow-rgb) / 0.04),
      0 18px 36px -22px rgb(var(--shadow-rgb) / 0.3);
  }
}

@media (prefers-reduced-motion: reduce) {
  .land-edges > div,
  .land-edges > div:hover {
    transition: none;
    transform: none;
  }
}

.land-edge-mark {
  position: absolute;
  top: -0.55rem;
  right: -0.2rem;
  z-index: -1;
  font-family: var(--font-mono);
  font-size: 3.75rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.04em;
  color: rgb(var(--ink-rgb) / 0.045);
  pointer-events: none;
  user-select: none;
}

.land-edges dt {
  font-size: 0.8125rem;
  color: var(--color-muted);
}

.land-edges dd {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 1.0625rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.land-sec {
  margin-top: 1rem;
}

/* Plugin: a real run in the DeepSeek Harness window. */
.dsh-show video {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 13px;
  background: var(--surface-2);
}

/* The intranet server, for IT; shown, not folded (2026-12-12 Eric). */
.land-more {
  margin-top: 3rem;
  scroll-margin-top: 4.5rem; /* the header bar sits over a #server jump */
  border-top: 1px solid var(--color-line);
}

.land-more > summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.5rem 0;
  cursor: pointer;
  list-style: none;
}

.land-more-head {
  margin: 0;
  padding: 1.5rem 0 0.75rem;
}

.land-more > summary::-webkit-details-marker {
  display: none;
}

.land-more > summary:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: 14px;
}

.land-more-t {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-ink);
}

.land-more-t svg {
  color: var(--color-caption);
}

.land-more-chev {
  color: var(--color-caption);
  transition: transform 200ms ease;
}

.land-more[open] .land-more-chev {
  transform: rotate(180deg);
}

.land-more-lead {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.65;
  color: var(--color-muted);
}

.land-more .mcp-run {
  margin-bottom: 0.875rem;
}

.land .cli-steps {
  padding-top: 0;
  border-top: 0;
}

/* MCP: a narrower column reads calmer (2026-12-12 Eric). */
.land.mcp {
  max-width: 50rem;
}

.mcp-server-steps {
  margin-top: 2rem;
}

.land .cli-step-show:empty {
  display: none;
}

.land .cli-end {
  margin-top: 3rem;
}

/* Below the fold: rise in once, on view. */
.rv {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity 700ms cubic-bezier(0.2, 0.7, 0.2, 1), transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1);
}

.rv.is-in {
  opacity: 1;
  transform: none;
}

@keyframes land-up {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .land-hero > * {
    animation: none;
  }
  .rv {
    opacity: 1;
    transform: none;
    transition: none;
  }
}

@media print {
  .rv {
    opacity: 1 !important;
    transform: none !important;
  }
}

.mcp-end-links {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
}

/* The copy hint in a command box looks like every other button on the page. */
.mcp .cli-cmd {
  padding: 0.5rem 0.5rem 0.5rem 1rem;
}

.mcp .cli-cmd-line {
  align-items: center;
}

.mcp .cli-cmd-hint {
  height: 2.25rem;
  margin-top: 0;
  padding: 0 0.875rem;
  border: 1px solid var(--color-line-2);
  border-radius: 8px;
  background: var(--surface);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-ink-2);
}

.land-more + .cli-end {
  margin-top: 0.5rem;
}

.land-more[open] + .cli-end {
  margin-top: 2.5rem;
}

html[data-theme="dark"] .cli {
  --cli-term-bg: #0d0d0f;
  --cli-accent-soft: rgb(134 177 230 / 0.08);
  --cli-accent-line: rgb(134 177 230 / 0.3);
}

html[data-theme="dark"] .land::before {
  opacity: 0.9;
}

html[data-theme="dark"] .land-edges > div {
  border-color: var(--color-line);
}

html[data-theme="dark"] .dsh-show video {
  /* Screenshots are light pictures: a quiet frame keeps them from glaring. */
  border-color: var(--color-line);
}

html[data-theme="dark"] .dsh-show video {
  filter: brightness(0.92);
}

html:has(.plugin-page) {
  background: var(--doc-bg);
}

body:has(.land.dsh) {
  background: var(--doc-bg);
  overflow-x: clip;
}

.plugin-page {
  --plugin-width: 56rem;
  --plugin-gutter: clamp(1rem, 3vw, 2rem);
}

/* Keep the title, install actions and demo chevron on one centreline
   with either a classic or an overlay scrollbar. */
.plugin-page .doc-scroll { scrollbar-gutter: stable both-edges; }

.plugin-page .land.dsh {
  width: 100%;
  max-width: calc(var(--plugin-width) + 2 * var(--plugin-gutter));
  padding-inline: var(--plugin-gutter);
}

.plugin-page .land.dsh { padding-bottom: 0; }

.land.dsh { --flow: cubic-bezier(.2,.75,.24,1); }

.land.dsh::before { display: none; }

.plugin-intro {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  /* The sticky navigation occupies the other 3.5rem of the first screen. */
  min-height: calc(100vh - 3.5rem);
  min-height: calc(100dvh - 3.5rem);
  padding-block: 3rem 5rem;
}

.plugin-next {
  position: absolute;
  bottom: clamp(1.25rem, 4vh, 3rem);
  left: 50%;
  transform: translateX(-50%);
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  color: var(--color-muted);
  transition: color 200ms ease;
}

/* Hover darkens the chevron only: no disc (2026-12-21 Eric). */
.plugin-next:hover { color: var(--color-ink); }

.plugin-next:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: 50%;
}

@keyframes demo-hint {
  50% { transform: translateY(.45rem); }
}

.plugin-demo {
  scroll-margin-top: clamp(5rem, 12vh, 9rem);
  view-timeline-name: --demo-entry;
}

@keyframes demo-enter {
  from { opacity: 0; transform: perspective(85rem) translateY(.75rem) rotateX(-4deg) scale(.96); }
  to { opacity: 1; transform: none; }
}

@media (prefers-reduced-motion: no-preference) {
  .plugin-next svg { animation: demo-hint 4.2s ease-in-out infinite; }
  @supports (animation-timeline: view()) {
    .plugin-demo .dsh-show {
      animation: demo-enter cubic-bezier(.2,.65,.35,1) both;
      animation-timeline: --demo-entry;
      animation-range: entry 0% entry 65%;
      transform-origin: center top;
    }
  }
}

.plugin-field {
  position: absolute;
  z-index: -1;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100vw;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
  mask-image: radial-gradient(ellipse 34rem 22rem at 50% 50%, transparent 10%, rgb(0 0 0 / .2) 48%, black 100%),
    linear-gradient(to bottom, transparent, black 16%, black 80%, transparent);
  mask-composite: intersect;
}

/* One swell per screen (its period spans two screens) and a fainter, slower
   one behind it (1.5 screens, moving 3/4 as fast) for depth. */
.plugin-swell {
  transform: translateY(1.375rem);
  height: 100%;
  mask-image: ${SWELL_MASK}, ${SWELL_ECHO_MASK};
  mask-size: 200% 100%, 150% 86%;
  mask-position: 0 center, 0 62%;
  mask-repeat: repeat-x;
  mask-composite: add;
}

@media (prefers-reduced-motion: no-preference) {
  /* 12 s per period: at 40 s it could not be seen moving (2026-12-15 Eric). */
  .plugin-swell { animation: plugin-tide 12s linear infinite; }
}

@keyframes plugin-tide {
  to { mask-position: -200vw center, -150vw 62%; }
}

@media (max-width: 680px) {
  .plugin-field {
    mask-image: radial-gradient(ellipse 55% 26% at 50% 40%, transparent 12%, black),
      linear-gradient(to bottom, transparent 5%, black 34%, black 56%, rgb(0 0 0 / .22) 65%, transparent 86%);
  }
  .plugin-swell { mask-size: 200% 68%, 150% 58%; }
}

/* A halftone screen over the stock mesh keeps the UI and demo unfiltered. */
#plugin-gradient {
  --gradient-color-1: #888888;
  --gradient-color-2: #111111;
  --gradient-color-3: #464646;
  --gradient-color-4: #acacac;
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  filter: grayscale(1);
  mask-image: radial-gradient(circle, black 1px, rgb(0 0 0 / .08) 1.4px);
  mask-size: 5px 5px;
  mask-position: center;
}

#plugin-gradient.isLoaded {
  opacity: .8;
}

html[data-theme="dark"] #plugin-gradient {
  filter: grayscale(1) invert(1);
}

html[data-theme="dark"] #plugin-gradient.isLoaded {
  opacity: .6;
}

@media (prefers-reduced-motion: no-preference) {
  #plugin-gradient {
    transition: opacity 1.4s cubic-bezier(.2, .7, .2, 1);
  }
}

.dsh .dsh-show {
  position: relative;
  width: 100%;
  margin: 0 auto;
  border-radius: 1rem;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid rgb(var(--ink-rgb) / .12);
  box-shadow: 0 24px 60px -30px rgb(var(--shadow-rgb) / .35);
}

.dsh .dsh-show video { display: block; width: 100%; height: auto; border-radius: 0; background: var(--surface); cursor: pointer; }

.dsh #install { scroll-margin-top: 6rem; }

.dsh .land-hero { padding: 0 0 2.25rem; }

.dsh .land-title {
  font-size: clamp(2.25rem, 5vw, 4rem);
  line-height: 1.15;
  letter-spacing: -.045em;
  color: var(--color-ink);
  background: none;
}

.dsh .land-lead { color: var(--color-ink-2); margin: 1.125rem auto 0; font-size: clamp(.94rem, 1.45vw, 1.125rem); text-wrap: balance; }

.pa-install { max-width: 42.75rem; margin: auto; position: relative; z-index: 2; }

.pa-composer {
  padding: 1.375rem 1.125rem 1rem;
  border-radius: 1.375rem;
  background: rgb(var(--surface-rgb) / .94);
  backdrop-filter: blur(24px);
  border: 1px solid rgb(var(--ink-rgb) / .1);
  box-shadow: 0 1px 4px rgb(var(--shadow-rgb) / .04), 0 20px 50px -18px rgb(var(--shadow-rgb) / .24);
}

/* Read aloud only: a selection copies the visible words, not both. */
.streamed-name { -webkit-user-select: none; user-select: none; }

.pa-prompt {
  min-height: 3.4em;
  padding-inline: .375rem;
  font-size: 1.05rem;
  line-height: 1.7;
  color: var(--color-ink);
  overflow-wrap: anywhere;
  user-select: all;
}

.pa-tools, .pa-trigger, .pa-options button, .pa-copy, .pa-offline, .sample-copy {
  display: flex;
  align-items: center;
  gap: .5rem;
  font-weight: 500;
  font-size: .875rem;
  cursor: pointer;
}

.pa-tools { justify-content: space-between; margin-top: 1rem; cursor: auto; }

.pa-picker { position: relative; min-width: 0; }

.pa-trigger {
  border-radius: 10px;
  padding: .375rem .625rem;
  background: var(--surface-3);
  color: var(--color-ink);
  min-height: 2.25rem;
}

.pa-trigger:hover, .pa-picker.is-open .pa-trigger { background: var(--surface-hover); }

.pa-trigger > svg { color: var(--color-muted); }

.pa-options button > svg { flex: none; color: var(--color-muted); }

.pa-picker.is-open .pa-trigger > svg { transform: rotate(180deg); }

.pa-picker .plug-mark, .pa-picker .plug-mark img { width: 1.375rem; height: 1.375rem; }

.pa-options {
  position: absolute;
  z-index: 4;
  top: calc(100% + .5rem);
  left: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 14rem;
  max-height: min(20rem, 45dvh);
  overflow: auto;
  padding: .375rem;
  border: 1px solid var(--color-rule);
  border-radius: 1rem;
  background: var(--surface);
  box-shadow: 0 14px 42px rgb(var(--shadow-rgb) / .14);
  /* Closed: kept in the layout (so it can be measured and fade out), but
     hidden and untouchable. */
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
  transform-origin: top left;
}

.pa-picker.is-open .pa-options { visibility: visible; opacity: 1; pointer-events: auto; }

.pa-picker.opens-up .pa-options { top: auto; bottom: calc(100% + .5rem); transform-origin: bottom left; }

.pa-options button { width: 100%; padding: .5rem; border-radius: .625rem; gap: .75rem; }

.pa-options button:hover, .pa-options button[aria-pressed=true] { background: var(--surface-3); }

.pa-options button > svg { margin-left: auto; }

.pa-copy {
  position: relative;
  overflow: hidden;
  background: var(--color-ink);
  color: var(--on-ink);
  min-height: 2.25rem;
  padding: .375rem 1rem;
  border-radius: 999px;
  justify-content: center;
  font-weight: 600;
  text-align: center;
}

.pa-copy svg { flex: none; }

.pa-copy-short { display: none; }

.pa-copy[data-done=true] { background: var(--color-accent); color: var(--color-accent-ink); }

.pa-extras {
  display: flex;
  align-items: center;
  color: var(--color-muted);
  margin-top: .5rem;
  padding-inline: .25rem;
  justify-content: flex-end;
  gap: .75rem;
  flex-wrap: wrap;
}

.pa-extra-btn,
.pa-offline {
  display: inline-flex;
  align-items: center;
  gap: .375rem;
  padding: .375rem .75rem;
  font-size: .8125rem;
  font-weight: 500;
  color: var(--color-muted);
  cursor: pointer;
  transition: color 180ms ease;
}

.pa-extra-btn:hover,
.pa-extra-btn[aria-expanded=true],
.pa-offline:hover {
  color: var(--color-ink);
}

.pa-extras svg { color: var(--color-muted); }

.pa-extra-caret {
  flex: none;
  transition: transform 240ms cubic-bezier(.2, .8, .2, 1);
}

.pa-extra-btn[aria-expanded=true] .pa-extra-caret {
  transform: rotate(90deg);
}

.pa-offline span { font-size: .75rem; opacity: .75; }

.pa-manual {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  margin-top: 0;
  transition:
    grid-template-rows 300ms cubic-bezier(.2, .8, .2, 1),
    opacity 220ms ease,
    margin-top 300ms cubic-bezier(.2, .8, .2, 1);
}

.pa-manual.is-open {
  grid-template-rows: 1fr;
  opacity: 1;
  margin-top: .75rem;
}

.pa-manual-inner {
  min-height: 0;
  overflow: hidden;
}

.pa-manual-card {
  border-radius: 1.125rem;
  border: 1px solid rgb(var(--ink-rgb) / .09);
  background: rgb(var(--surface-rgb) / .94);
  backdrop-filter: blur(20px);
  box-shadow: 0 1px 3px rgb(var(--shadow-rgb) / .04), 0 14px 36px -18px rgb(var(--shadow-rgb) / .18);
  overflow: hidden;
  text-align: left;
}

.pa-manual-card .plug-steps {
  padding: .375rem 1.125rem;
  background: var(--surface-2);
}

.pa-manual-card .plug-steps li {
  min-height: 2rem;
  padding: .4375rem 0;
  gap: .5rem;
  font-size: .875rem;
  color: var(--color-ink-2);
}

.pa-manual-card .plug-steps li::before {
  width: 1.25rem;
  height: 1.25rem;
  font-size: .6875rem;
  color: var(--color-muted);
}

.pa-manual-card .plug-steps code {
  font-size: .8125rem;
  font-weight: 500;
  padding: .125rem .4375rem;
  border-radius: 6px;
  background: var(--surface);
  border: 1px solid rgb(var(--ink-rgb) / .08);
}

.pa-manual-card .plug-more-head {
  padding: .75rem .75rem .5rem 1.125rem;
}

.pa-manual-card .plug-code {
  margin: 0 .75rem .75rem;
  padding: .75rem .875rem;
  border-radius: .625rem;
  background: var(--surface-2);
  border: 1px solid rgb(var(--ink-rgb) / .06);
}

@media (prefers-reduced-motion: reduce) {
  .pa-manual, .pa-extra-caret { transition: none; }
}

.plug-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.75rem;
  height: 1.75rem;
  color: rgb(var(--ink-rgb) / 0.6);
}

.plug-mark img {
  grid-area: 1 / 1;
  display: block;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 6.3px;
  box-shadow: inset 0 0 0 0.5px rgb(var(--ink-rgb) / 0.08);
}

.plug-mark-dsh img {
  padding: 0.125rem;
  box-sizing: border-box;
  object-fit: contain;
  box-shadow: none;
}

.plug-mark img.is-dark,
html[data-theme="dark"] .plug-mark img:not(.is-dark):has(+ .is-dark) {
  display: none;
}

html[data-theme="dark"] .plug-mark img.is-dark {
  display: block;
}

.plug-steps {
  margin: 0;
  padding: 0.375rem 1rem;
  border-bottom: 1px solid rgb(var(--ink-rgb) / 0.06);
  list-style: none;
  counter-reset: plug-step;
}

.plug-steps li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
  min-height: 2.25rem;
  padding: 0.5rem 0;
  font-size: 0.9375rem;
  color: var(--color-ink);
  counter-increment: plug-step;
}

.plug-steps li + li {
  border-top: 1px solid rgb(var(--ink-rgb) / 0.06);
}

.plug-steps li::before {
  content: counter(plug-step);
  display: grid;
  place-items: center;
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 999px;
  background: rgb(var(--ink-rgb) / 0.07);
  font-size: 0.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--color-ink);
}

.plug-steps code {
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-ink);
}

.plug-more-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.625rem 0.625rem 0 1rem;
  font-size: 0.8125rem;
  color: var(--color-muted);
}

.plug-code {
  margin: 0;
  padding: 0.75rem 1rem 1rem;
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  line-height: 1.7;
  color: var(--color-ink);
  white-space: pre;
  overflow-x: auto;
}

.plug-copy {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  flex: none;
  box-sizing: border-box;
  height: 1.875rem;
  padding: 0 0.625rem;
  border: 1px solid rgb(var(--ink-rgb) / 0.12);
  border-radius: 8px;
  background: var(--surface);
  color: var(--color-ink);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  transition: border-color 150ms ease;
}

.plug-copy:hover {
  border-color: rgb(var(--ink-rgb) / 0.28);
}

.plug-copy:active {
  transform: scale(0.97);
}

/* 2026-12-13 Eric: 特殊工况也能选 sits under the video, above the install
   steps on /mcp/ and /dsh/; the steps keep the video's gap below it. */
.land-sec + .cli-steps {
  margin-top: 4.5rem;
}

/* 2026-12-13 Eric: "按钮大小和比例对齐", then "左右视觉上不对称". The two
   hero buttons on /mcp/ and /dsh/ share height, side padding, weight and icon
   gap, each as wide as its own words (one width left more air around the
   shorter label), 20px apart. */
.land-cta {
  gap: 1.25rem;
}

.land-cta .mcp-btn,
.land-cta .mcp-btn-ghost {
  justify-content: center;
  gap: 0.5rem;
  font-weight: 600;
}

/* 2026-12-13 Eric: in-page jumps (/mcp/ 内网部署 → #server) glide instead of
   cutting; off with reduced motion. */
@media (prefers-reduced-motion: no-preference) {
  html:has(.land-more),
  html:has(.plugin-page),
  .plugin-page .doc-scroll {
    scroll-behavior: smooth;
  }
}

.dsh .plugin-examples { scroll-margin-top: 5rem; margin: clamp(3.5rem, 7vw, 6rem) auto 4.5rem; padding: 0; border: 0; }

.plugin-examples h2 {
  font-size: clamp(1.625rem, 3vw, 2.25rem);
  font-weight: 600;
  text-align: center;
  letter-spacing: -.03em;
  color: var(--color-ink);
}

.plugin-cases { display: flex; justify-content: center; flex-wrap: wrap; gap: .5rem; margin: 1.5rem 0; }

.plugin-cases button {
  font-size: .9rem;
  font-weight: 500;
  border-radius: 999px;
  padding: .5rem 1rem;
  color: var(--color-muted);
  cursor: pointer;
}

.plugin-cases button:hover, .plugin-cases [aria-pressed=true] { color: var(--color-ink); background: var(--surface-3); }

.plugin-sample {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  border-radius: 1.5rem;
  overflow: hidden;
  border: 1px solid var(--color-rule);
  background: var(--surface);
}

.sample-text { padding: clamp(1.5rem, 3.5vw, 3rem); align-self: center; }

.sample-text > p { font-size: 1.0625rem; line-height: 1.85; color: var(--color-ink); text-wrap: pretty; }

.sample-copy { margin-top: .625rem; color: var(--color-muted); height: 2.25rem; }

.sample-copy:hover { color: var(--color-accent); }

.sample-answer { margin-top: 1.25rem; padding-top: 1.5rem; border-top: 1px solid var(--color-rule); }

.sample-answer strong { font: 600 clamp(.94rem, 1.65vw, 1.25rem)/1.4 var(--font-mono); color: var(--color-accent); overflow-wrap: anywhere; }

.sample-answer p { margin-top: .5rem; font-size: .9rem; line-height: 1.65; color: var(--color-muted); }

.sample-diagram {
  display: grid;
  place-items: center;
  padding: 1.5rem;
  background: radial-gradient(rgb(var(--ink-rgb) / .09) 1px, transparent 1px) center / 16px 16px, var(--surface-2);
}

.sample-diagram svg { height: 18rem; max-width: 100%; }

.dsh .land-more { margin: 0; border-top: 1px solid var(--color-rule); }

.dsh .land-more[open] { padding-bottom: 1.5rem; }

.dsh .land-more-head { padding: 0; display: flex; align-items: center; gap: .875rem; font-weight: 500; font-size: 1rem; }

.dsh .land-more-head svg, .dsh .land-more-chev { flex: none; }

.dsh .land-more summary:hover .land-more-head { color: var(--color-accent); }

.dsh .cli-end { margin: 0; padding-block: 1.5rem 2rem; border-top: 0; justify-content: flex-end; }

@media (max-width: 680px), (pointer: coarse) {
  .pa-offline, .pa-extra-btn { min-height: 2.75rem; }
}

@media (max-width: 680px) {
  /* Keep the demo stationary when mobile browser bars retract. */
  .plugin-intro { min-height: 0; padding-block: 3rem 1rem; }
  .plugin-next {
    position: static;
    transform: none;
    align-self: center;
    margin-top: .5rem;
  }
  .plugin-demo { scroll-margin-top: 4.5rem; }
  .dsh .dsh-show { border-radius: .75rem; }
  .dsh .cli-end {
    flex-direction: column;
    align-items: flex-end;
    gap: .5rem;
    padding-block: 1.25rem max(1rem, env(safe-area-inset-bottom));
  }
  .dsh .cli-limit { justify-content: center; padding: .75rem; }
  .dsh .mcp-end-links {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0 1.25rem;
  }
  .dsh .mcp-end-links .cli-link {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    min-height: 2.75rem;
    text-align: right;
    overflow-wrap: anywhere;
  }
  .dsh .mcp-end-links svg { flex-shrink: 0; }
  .dsh .land-hero { padding-bottom: 1.75rem; }
  .dsh .land-lead { max-width: 21em; }
  .pa-composer { padding: 1.125rem .875rem .875rem; }
  .pa-prompt { font-size: .95rem; }
  .pa-tools { flex-wrap: wrap; gap: .625rem; }
  .pa-trigger, .pa-copy { font-size: .8125rem; padding-inline: .625rem; }
  .pa-copy { margin-left: auto; min-width: 5.25rem; }
  .pa-copy-short { display: inline; }
  .pa-copy-long { display: none; }
  .dsh .land-title { text-wrap: balance; }
  .dsh:lang(zh) .land-lead { max-width: 13.5em; }
  .pa-extras { margin-top: .125rem; gap: 0 .375rem; padding-inline: 0; }
  .pa-offline span { display: none; }
  .pa-offline, .pa-extra-btn { font-size: .75rem; padding-inline: .625rem; }
  .plugin-cases {
    flex-wrap: nowrap;
    justify-content: safe center;
    overflow-x: auto;
    scrollbar-width: none;
    gap: .25rem;
  }
  .plugin-cases::-webkit-scrollbar { display: none; }
  .plugin-cases button {
    flex: 0 0 auto;
    white-space: nowrap;
    font-size: .75rem;
    padding-inline: .5rem;
  }
  .plugin-sample { grid-template-columns: minmax(0,1fr); }
  .sample-diagram svg { height: 13rem; }
  .sample-text > p { font-size: .97rem; }
  .dsh .plugin-examples { margin-bottom: 2.5rem; }
}

@keyframes plugin-rise {
  from { opacity: 0; transform: translateY(12px); filter: blur(5px); }
}

@keyframes plugin-pop {
  0% { transform: scale(.5) rotate(-18deg); opacity: 0; }
  65% { transform: scale(1.16) rotate(4deg); }
}

@media (prefers-reduced-motion: no-preference) {
  /* Arrival (2026-12-21 Eric: 进这个网页要有 wow 的感觉). One sequence of
     about 2.4 seconds: the halftone surfaces, the title rises piece by piece
     out of a blur, the lead follows, the install box lifts in, its sentence
     streams in like an assistant's reply, a light crosses the copy button,
     then the links and the chevron. Nothing loops. */
  .plugin-field { animation: plugin-field-in 1.24s cubic-bezier(.2,.7,.2,1) both; }
  .dsh .land-hero > .land-title { animation: none; }
  .land-title-tok {
    display: inline-block;
    animation: plugin-tok-rise .74s cubic-bezier(.16,1,.3,1) backwards;
  }
  .dsh .land-hero > .land-lead { animation: plugin-rise .62s .48s var(--flow) backwards; }
  .pa-install { animation: plugin-lift .77s .60s cubic-bezier(.16,1,.3,1) backwards; }
  .pa-prompt.is-streaming { animation: none; }
  .pa-tok { animation: plugin-tok-in .43s var(--flow) backwards; }
  .pa-tools > * { animation: plugin-rise .46s .81s var(--flow) backwards; }
  .pa-copy:not([data-done=true])::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: linear-gradient(105deg, transparent 35%, rgb(var(--surface-rgb) / .42) 50%, transparent 65%);
    background-size: 250% 100%;
    background-position: 130% 0;
    pointer-events: none;
    animation: plugin-sheen .85s 1.58s cubic-bezier(.4,0,.2,1) backwards;
    opacity: 0;
  }
  .pa-extras { animation: plugin-rise .55s 1.40s var(--flow) backwards; }
  .plugin-next { animation: plugin-fade .62s 1.76s ease backwards; }
  .dsh .land-more[open] > :not(summary) { animation: plugin-rise .32s var(--flow); }
  .pa-prompt, .sample-text > p, .sample-diagram svg { animation: plugin-rise .52s var(--flow); }
  .sample-answer { animation: plugin-rise .65s .22s var(--flow) backwards; }
  .sample-answer p { animation: plugin-rise .6s .4s var(--flow) backwards; }
  .sample-diagram path { stroke-dasharray: 480; animation: plugin-draw 1.15s var(--flow) both; }
  .plugin-examples.rv:not(.is-in) .plugin-sample * { animation-play-state: paused; }
  .pa-trigger .plug-mark, .pa-copy[data-done=true] svg { animation: plugin-pop .46s var(--flow); }
  .pa-copy, .pa-trigger, .plugin-cases button, .pa-trigger > svg { transition: transform .3s var(--flow), background-color .3s, color .3s; }
  .pa-copy:hover { transform: translateY(-2px); }
  .pa-copy:active, .plugin-cases button:active { transform: scale(.96); }
  /* The assistant menu grows out of its button and fades back on close. */
  .pa-options {
    transform: translateY(-6px) scale(.96);
    transition: opacity .16s ease-in, transform .16s ease-in, visibility 0s linear .16s;
  }
  .pa-picker.opens-up .pa-options { transform: translateY(6px) scale(.96); }
  .pa-picker.is-open .pa-options {
    transform: none;
    transition: opacity .22s var(--flow), transform .26s var(--flow), visibility 0s;
  }
}

@keyframes plugin-draw { from { stroke-dashoffset: 480; } }

@keyframes plugin-field-in { from { opacity: 0; transform: translateX(-50%) scale(1.06); } }

@keyframes plugin-tok-rise { from { opacity: 0; transform: translateY(.34em); filter: blur(7px); } }

@keyframes plugin-tok-in { from { opacity: 0; filter: blur(3px); } }

@keyframes plugin-lift {
  from { opacity: 0; transform: translateY(18px) scale(.98); filter: blur(4px); }
}

@keyframes plugin-sheen {
  0% { opacity: 1; background-position: 130% 0; }
  100% { opacity: 1; background-position: -30% 0; }
}

@keyframes plugin-fade { from { opacity: 0; } }
`;
