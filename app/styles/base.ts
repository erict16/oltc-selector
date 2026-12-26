import { css } from "./css";

/**
 * The page frame every route shares: elements, focus, native controls, the
 * header with its language and theme menus, the footer links, print basics.
 */
export const base = css`
html,
body {
  min-height: 100svh;
  background: var(--color-paper);
  color: var(--color-ink-2);
  font-family: var(--font-sans);
  font-feature-settings: "ss01" on, "cv11" on;
  letter-spacing: 0;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* One root scrollbar policy across routes. Wide workbenches scroll
   inside their two panes; document pages scroll at the root. */
html {
  overflow-x: clip;
}

html:has(.page:not(.is-embed):not(.doc-page)) {
  scrollbar-width: thin;
  scrollbar-color: rgb(var(--ink-rgb) / 0.18) transparent;
}

body {
  overflow-x: clip;
  padding-left: env(safe-area-inset-left, 0);
  padding-right: env(safe-area-inset-right, 0);
}

/* Avoid iOS zoom-on-focus for inputs under 16px */
@media (max-width: 639px) {
  select,
  input[type="number"],
  input[type="text"] {
    font-size: 16px;
  }
}

h1 {
  letter-spacing: -0.02em;
}

::selection {
  background: color-mix(in srgb, var(--color-accent) 18%, transparent);
}

/* Focus ring — instant, high contrast */
:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

/* Native controls — white field on paper page */
select,
input[type="number"],
input[type="text"] {
  appearance: none;
  background-color: var(--surface);
}

select {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%234b4b53' d='M3 4.5L6 8l3-3.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.7rem center;
  padding-right: 2rem;
}

/* Native list is painted by the OS; hide our chevron while open so it
   doesn’t sit on top of the popup’s right edge. */
select:open {
  background-image: none;
}

/* ── UI kit · one vocabulary for the whole app ────────────────────────── */
::selection {
  background: color-mix(in oklch, var(--color-accent) 22%, var(--surface));
  color: var(--color-ink);
}

:focus-visible {
  outline-color: var(--color-accent);
}

/* Solid, no blur: at 94 % the blur behind it could not be seen, yet the
   browser blurred the page under it on every scroll frame (2026-12-14 Eric:
   网页卡顿). */
/* Center the same inner rail on the viewport, even when the document
   scrollbar takes space on one route and a pane owns it on another.
   Keep the device safe areas already applied by body. */
.topbar {
  width: 100%;
  flex-shrink: 0;
  border-bottom: 1px solid var(--color-card-rule);
  background: var(--surface);
}

/* Focused fields are not scrolled in behind the dock. Use svh on narrow
   screens so iOS Safari's collapsing toolbar never relayouts the page mid-scroll. */
@media (max-width: 1023px) {
  html {
    scroll-padding-bottom: 6rem;
  }
  .min-h-dvh {
    min-height: 100svh;
  }
}

/* ── Page redesign (2026-11-11) ─────────────────────────────────────────
   Three white cards of rows on the left: name, then a framed dropdown.
   One result card on the right: the type, what each coded part means,
   the loads as bars, the winding on dot paper. */
.page {
  background: var(--color-page);
}

.page .topbar {
  border-bottom-color: var(--color-line);
  background: rgb(var(--surface-rgb) / 0.92);
}

@media (max-width: 639px) {
  /* Phones: 44 px touch targets. */
  .lang-btn {
    height: 2.75rem;
  }
  .lang-btn {
    width: 2.75rem;
  }
  .lang-item {
    height: 2.75rem;
  }
}

/* Language: an icon button that opens a small menu. */
.lang-switch {
  position: relative;
}

.lang-btn {
  display: grid;
  height: 2.5rem;
  width: 2.5rem;
  place-items: center;
  border-radius: 9px;
  color: var(--color-ink-2);
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease;
}

/* Animate just the backing plate so the glyphs never shift on press. */
.lang-btn {
  position: relative;
  isolation: isolate;
}

.lang-btn::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
  background: var(--surface-3);
  opacity: 0;
}

@media (hover: hover) {
  .lang-btn:hover::before { opacity: 1; }
  .lang-btn:hover { color: var(--color-ink); }
}

.lang-btn[data-open] { color: var(--color-ink); }

.lang-btn[data-open]::before,
.lang-btn:active::before { opacity: 1; }

.lang-btn:active::before { background: var(--color-line); }

@media (prefers-reduced-motion: no-preference) {
  .lang-btn {
    transition: background-color 150ms ease, color 150ms ease, transform 220ms cubic-bezier(.22, 1, .36, 1);
  }
  .lang-btn:active {
    transform: scale(.93);
    transition-duration: 75ms;
  }
  .lang-btn::before {
    transition: opacity 160ms ease, background-color 200ms ease, transform 220ms cubic-bezier(.22, 1, .36, 1);
  }
  .lang-btn:active::before {
    transform: scale(.95);
    transition-duration: 75ms;
  }
  .lang-btn[data-open]::before { animation: topbar-press 220ms cubic-bezier(.22, 1, .36, 1); }
  .theme-btn svg {
    transition: transform 240ms cubic-bezier(.22, 1, .36, 1);
  }
  .theme-btn:active svg {
    transform: rotate(-16deg) scale(.92);
    transition-duration: 75ms;
  }
  .theme-btn .theme-on-light,
  .theme-btn .theme-on-dark {
    animation: theme-icon-in 240ms cubic-bezier(.22, 1, .36, 1);
  }
}

@keyframes theme-icon-in {
  from { opacity: 0; transform: rotate(-28deg) scale(.82); }
}

@keyframes topbar-press {
  from { transform: scale(.94); background-color: var(--color-line); }
  to { transform: scale(1); background-color: var(--surface-3); }
}

.lang-btn,
.lang-item {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

.lang-item:active { background-color: var(--surface-3); }

.lang-btn:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 1px;
}

.lang-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 40;
  display: flex;
  min-width: 12.5rem;
  flex-direction: column;
  gap: 1px;
  padding: 0.3125rem;
  border: 1px solid var(--color-line, #e4e4e7);
  border-radius: 12px;
  background: var(--surface);
  box-shadow:
    0 1px 2px rgb(var(--shadow-rgb) / 0.06),
    0 12px 32px rgb(var(--shadow-rgb) / 0.14);
}

@media (prefers-reduced-motion: no-preference) {
  .lang-menu {
    transform-origin: top right;
    animation: lang-menu-in 180ms cubic-bezier(.16, 1, .3, 1);
  }
  .lang-item {
    transition: background-color 120ms ease, color 120ms ease, transform 140ms cubic-bezier(.22, 1, .36, 1);
  }
  .lang-item:active {
    transform: scale(.975);
    transition-duration: 70ms;
  }
}

@keyframes lang-menu-in {
  from { opacity: 0; transform: translateY(-6px) scale(.95); }
}

.lang-item {
  display: flex;
  height: 2.25rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0 0.625rem 0 0.75rem;
  border-radius: 8px;
  color: var(--color-ink-2);
  font-size: 0.875rem;
  text-align: left;
  cursor: pointer;
}

.lang-item:hover,
.lang-item:focus-visible {
  background: var(--surface-3);
  color: var(--color-ink);
  outline: none;
}

.lang-item[aria-checked="true"] {
  color: var(--color-accent);
  font-weight: 600;
}

.lang-tick {
  height: 1rem;
  width: 1rem;
  flex: none;
}

/* Links to the other pages, under the form and the result. */
.page-foot {
  margin: 0 auto;
  width: 100%;
  max-width: 1280px;
  /* The same gap above the links (to the last card) as below them (to the
     bottom bar), about 22px each on a phone (2026-12-12 Eric). */
  margin-top: -1rem;
  /* A little more room at the sides than the cards (2026-12-12 Eric). */
  /* Room for the bottom bar (its two lines, 2026-12-12) and the same gap
     again above it. */
  padding: 0.25rem 2.5rem calc(4.3125rem + max(1rem, env(safe-area-inset-bottom)));
}

.page-foot nav {
  display: flex;
  flex-wrap: wrap;
  /* Right-aligned under the cards on narrow screens (2026-12-12 Eric; they
     were spread across the width before). */
  justify-content: flex-end;
  gap: 0.25rem 1.25rem;
  font-size: 0.75rem;
}

@media (min-width: 1024px) {
  .page-foot nav {
    justify-content: flex-start;
    column-gap: 1.25rem;
  }
}

.page-foot a {
  display: inline-flex;
  min-height: 2.25rem;
  align-items: center;
  color: var(--color-muted);
}

.page-foot a:hover {
  color: var(--color-ink);
  text-decoration: underline;
}

.page-foot a:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: 4px;
}

@media (min-width: 640px) {
  .page-foot {
    padding-inline: 2rem;
  }
}

@media (min-width: 1024px) {
  .page-foot {
    margin-top: 0;
    padding-bottom: 1.25rem;
  }
  .page-foot a {
    min-height: 2rem;
  }
}

/* Reduced motion: the utility transitions in the markup too. */
@media (prefers-reduced-motion: reduce) {
  .page *,
  .page *::before,
  .page *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}

/* Print: the result card and the disclaimer, on white. */
@media print {
  html,
  body,
  .page {
    background: var(--surface) !important;
  }
  .page .topbar,
  .page form,
  .page-foot,
  .no-print {
    display: none !important;
  }
}

/* Animate the colour on the pane, since native scrollbar parts do not
   reliably run their own CSS transitions. */
@property --pane-thumb {
  syntax: "<color>";
  inherits: true;
  initial-value: transparent;
}

@media (min-width: 1024px) {
  /* Terms and privacy sit in the card's foot here, so no row is left
     under the columns. */
  .page .page-foot {
    display: none;
  }
}

/* Header: the two pages people go to, beside the language menu. */
.topbar-version {
  flex-shrink: 0;
  font-size: 0.75rem;
  color: var(--color-muted);
}

.topbar-version:hover {
  color: var(--color-ink);
}

.topbar-nav {
  display: none;
  align-items: center;
  gap: 0.25rem;
}

.topbar-nav a {
  display: inline-flex;
  white-space: nowrap;
  height: 2.25rem;
  align-items: center;
  border-radius: 9px;
  padding: 0 0.75rem;
  font-size: 0.875rem;
  font-weight: 400;
  color: var(--color-ink-2);
  transition: background-color 150ms ease, color 150ms ease;
}

.topbar-nav a:hover {
  background-color: var(--surface-3);
  color: var(--color-ink);
}

.topbar-nav a:focus-visible,
.topbar-version:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 1px;
  border-radius: 6px;
}

.topbar-lang {
  margin-left: auto;
}

/* Four tabs need the room: below 768px they live in the footer. */
@media (min-width: 768px) {
  .topbar-nav {
    display: flex;
  }
  .topbar-lang {
    margin-left: 0.25rem;
  }
  /* The header already carries these two. */
  .page-foot .foot-dup {
    display: none;
  }
}

.lang-btn,
.topbar-nav a {
  border-radius: 8px;
}

.lang-menu {
  padding: 0.25rem;
  border-radius: 10px;
}

.lang-item {
  border-radius: 6px;
}

/* Second detail pass (2026-11-14), from 2x WebKit screenshots. */
/* Header: solid, so the form does not show through as it scrolls under
   (the 8 px blur did not hide text in Safari). */
.page .topbar {
  background: var(--surface);
  backdrop-filter: none;
}

/* Title on the cards' text edge (border + 24 px padding), and the theme icon
   aligned to the right card's inner edge (16 px margin + 9 px icon inset = 25 px). */
@media (min-width: 640px) {
  .page .topbar .mx-auto > :first-child {
    margin-left: 1.5625rem;
  }
  .page .topbar .mx-auto > :last-child {
    margin-right: 1rem;
  }
}

/* Header (2026-11-17, Eric was not happy with the bare title row): the
   app's mark, the name, the version as a tag; CLI and the release notes;
   the language button says which language is on. A hairline and a soft
   shadow come in once the page moves under it. */
.page .topbar {
  border-bottom-color: transparent;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.page .topbar[data-scrolled] {
  border-bottom-color: var(--color-line);
  box-shadow: 0 1px 12px rgb(var(--shadow-rgb) / 0.05);
}

.brand-name {
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--color-ink);
  white-space: nowrap;
}

.page .topbar-version {
  display: inline-flex;
  height: 1.375rem;
  align-items: center;
  border-radius: 999px;
  background: var(--surface-3);
  padding: 0 0.5rem;
  font-size: 0.6875rem;
  font-weight: 400;
  color: var(--color-muted);
  transition: background-color 150ms ease, color 150ms ease;
}

.page .topbar-version:hover {
  background: var(--surface-hover);
  color: var(--color-ink);
}

.page .topbar-nav a {
  height: 2.25rem;
  border-radius: 8px;
  color: var(--color-ink-2);
}

/* Only beside the page links (768 px up): from 640 to 767 the links are in
   the footer and the language menu keeps to the right edge (2026-12-18 Eric,
   the Claude Code sidebar at about 665 px). */
@media (min-width: 768px) {
  .page .topbar-lang {
    margin-left: 0.5rem;
    padding-left: 0.5rem;
    border-left: 1px solid var(--color-line);
  }
}

@media (max-width: 639px) {
  .topbar-lang .theme-btn { width: 2.75rem; height: 2.75rem; }
}

@media (max-width: 359px) {
  /* Keep the name and version together without clipping the last letters. */
  .page .topbar > div,
  .page .topbar > div > :first-child { gap: .375rem; }
  .page .topbar-version { padding-inline: .375rem; }
  .brand-name { font-size: .9375rem; }
}

/* Until the page is drawn in the reader's language (app/layout LANG_WAIT). */
html.lang-wait body {
  visibility: hidden;
}

.topbar-nav a[aria-current="page"] {
  background: var(--surface-3);
  color: var(--color-ink);
}

.brand-link {
  border-radius: 8px;
}

.brand-link:focus-visible,
.brand-reset:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.brand-reset {
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: opacity 140ms ease;
}

.brand-reset:hover {
  opacity: 0.72;
}

.brand-reset:active {
  opacity: 0.55;
}

.reset-toast {
  position: fixed;
  top: calc(var(--topbar-h, 3.5rem) + 0.625rem);
  left: 50%;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  max-width: calc(100vw - 2rem);
  padding: 0.5rem 0.95rem;
  border: 1px solid var(--color-line);
  border-radius: 999px;
  background: color-mix(in srgb, var(--surface) 92%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: var(--color-ink);
  font-size: 0.8125rem;
  line-height: 1.3;
  box-shadow:
    0 1px 2px rgb(var(--shadow-rgb) / 0.06),
    0 8px 24px -6px rgb(var(--shadow-rgb) / 0.14);
  pointer-events: none;
  animation: reset-toast-life 2000ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.reset-toast.is-confirm {
  gap: 0.75rem;
  padding: 0.375rem 0.4375rem 0.375rem 1.05rem;
  pointer-events: auto;
  animation: reset-confirm-in 220ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.reset-toast.is-confirm.is-leaving {
  pointer-events: none;
  animation: reset-confirm-out 160ms cubic-bezier(0.4, 0, 1, 1) forwards;
}

.reset-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
}

.reset-cancel,
.reset-ok {
  border: none;
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.25;
  white-space: nowrap;
  cursor: pointer;
}

.reset-cancel {
  padding: 0.3125rem 0.75rem;
  background: transparent;
  color: var(--color-muted);
  transition: background-color 140ms ease, color 140ms ease, transform 120ms ease;
}

.reset-cancel:hover {
  background: var(--surface-3);
  color: var(--color-ink);
}

.reset-cancel:active {
  transform: scale(0.96);
}

.reset-ok {
  padding: 0.3125rem 0.85rem;
  background: var(--color-accent);
  color: #fff;
  transition: opacity 140ms ease, transform 120ms ease;
}

.reset-ok:hover {
  opacity: 0.88;
}

.reset-ok:active {
  transform: scale(0.96);
}

@keyframes reset-confirm-in {
  0% {
    opacity: 0;
    transform: translate(-50%, -8px) scale(0.96);
  }
  100% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
}

@keyframes reset-confirm-out {
  0% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -6px) scale(0.97);
  }
}

@keyframes reset-toast-life {
  0% {
    opacity: 0;
    transform: translate(-50%, -6px) scale(0.97);
  }
  12% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
  82% {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -4px) scale(0.98);
  }
}

@media (prefers-reduced-motion: reduce) {
  .reset-toast {
    animation: none;
    transform: translateX(-50%);
  }
}

.doc-page .page-foot {
  border-top: 1px solid var(--color-line);
  /* The links in the middle of the band: the same 16 px above and below
     (2026-12-13 Eric: 12 above, 24 below looked off). */
  padding-top: 1rem;
  padding-bottom: calc(1rem + env(safe-area-inset-bottom));
}

.doc-page .page-foot .foot-dup {
  display: inline-flex;
}

@media (min-width: 768px) {
  .doc-page .page-foot .foot-dup {
    display: none;
  }
}

/* Anything you can click shows the hand (2026-12-12 Eric); Tailwind's reset
   leaves buttons on the arrow. */
@layer base {
  button:not(:disabled),
  [role="button"]:not([aria-disabled="true"]),
  select:not(:disabled),
  summary,
  label[for] {
    cursor: pointer;
  }
}

@media (max-width: 639px) {
  /* Every text edge on a phone is the cards' text edge: the gutter, the
     card's 1 px line and its 16 px inset (25 px). The header title starts
     there; the language button's text (10 px inside it) and the page links
     end there. */
  .page-foot {
    padding-inline: calc(0.5rem + 1px + 1rem);
  }
  .page .topbar > div {
    padding-left: calc(0.5rem + 1px + 1rem);
    padding-right: calc(0.5rem + 1px + 1rem - 10px);
  }
}

/* The header sits on the page ground; cards stand on it. */
/* The header is one step above the ground with a hairline under it at
   all times: in dark the two grounds are too close to part by tone alone
   (2026-12-13 Eric). Scrolled, the line firms up and a shadow comes in. */
html[data-theme="dark"] .topbar,
html[data-theme="dark"] .page .topbar {
  background: var(--surface-2);
  border-bottom-color: var(--color-line);
}

html[data-theme="dark"] .page .topbar[data-scrolled] {
  border-bottom-color: var(--color-line-2);
  box-shadow: 0 1px 16px rgb(0 0 0 / 0.4);
}

/* Fade a prepainted edge on the mobile selector. Animating box-shadow
   and border-color repaints the sticky header on every return to y=0. */
@media screen and (max-width: 1023px) {
  .selector-page .topbar,
  .selector-page .topbar[data-scrolled] {
    transition: none;
    border-bottom-color: transparent;
    box-shadow: none;
  }
  .selector-page .topbar::after {
    content: "";
    position: absolute;
    inset: 0 0 -1px;
    pointer-events: none;
    border-bottom: 1px solid var(--color-line);
    box-shadow: 0 1px 12px rgb(var(--shadow-rgb) / 0.05);
    will-change: opacity;
    opacity: 0;
    transition: opacity 150ms ease;
  }
  .selector-page .topbar[data-scrolled]::after {
    opacity: 1;
  }
  html[data-theme="dark"] .selector-page .topbar[data-scrolled] {
    border-bottom-color: var(--color-line);
    box-shadow: none;
  }
  html[data-theme="dark"] .selector-page .topbar::after {
    border-bottom-color: var(--color-line-2);
    box-shadow: 0 1px 16px rgb(0 0 0 / 0.4);
  }
}

html[data-theme="dark"] ::selection {
  background: rgb(134 177 230 / 0.3);
}

/* The plain select's arrow is a picture: give it the dark muted ink. */
html[data-theme="dark"] select:not(.row-control) {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%239d9da5' d='M3 4.5L6 8l3-3.5'/%3E%3C/svg%3E");
}

/* Theme switch: an icon button after the language button, its menu like
   the language menu with an icon per choice. */
.topbar-lang {
  display: flex;
  align-items: center;
  gap: 0.125rem;
}

.theme-menu {
  min-width: 10.5rem;
}

.theme-item-icon {
  width: 1.125rem;
  height: 1.125rem;
  flex: none;
  color: var(--color-muted);
}

.lang-item[aria-checked="true"] .theme-item-icon {
  color: var(--color-ink);
}

.theme-btn .theme-on-dark {
  display: none;
}

html[data-theme="dark"] .theme-btn .theme-on-light {
  display: none;
}

html[data-theme="dark"] .theme-btn .theme-on-dark {
  display: block;
}

.plugin-page .page-foot {
  width: 100%;
  max-width: calc(var(--plugin-width) + 2 * var(--plugin-gutter));
  padding-inline: var(--plugin-gutter);
}

.plugin-page .page-foot {
  display: block;
  margin-top: 0;
  border: 0;
}

.plugin-page .page-foot nav {
  justify-content: flex-start;
  border-top: 1px solid var(--color-rule);
  padding-top: 1rem;
}

.plugin-page .page-foot a:first-child { margin-right: auto; }

/* Keep the native focus size on iOS (#131). Match the label visually
   and keep the number and its unit mirror on identical metrics. */
@media (max-width: 639px), (pointer: coarse) {
  select,
  input,
  textarea {
    font-size: 16px;
  }
}

.selector-page .page-foot * {
  font-weight: var(--selector-weight, 400) !important;
}

/* Only the name is semibold. The version and navigation stay regular. */
.page .topbar .brand-name {
  font-weight: 600;
}

.page .topbar :is(.topbar-nav a, .lang-short, .lang-btn) {
  font-weight: 400;
}
`;
