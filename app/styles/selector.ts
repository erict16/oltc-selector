import { css } from "./css";

/**
 * The selector form: the cards of rows, menus, typed numbers, the two-column
 * layout and the phone result dock.
 */
export const selector = css`
/* The form is one card; sections inside it are split by a hairline. */
.sheet {
  border: 1px solid var(--color-card-rule);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.04);
}

.sheet-section {
  padding: 1.375rem 1.25rem;
}

.sheet-section + .sheet-section {
  border-top: 1px solid var(--color-rule);
}

@media (min-width: 640px) {
  .sheet-section {
    padding: 1.75rem 2rem;
  }
}

/* Rows that open below a choice (绕组绝缘水平 → 填耐压值): the height
   slides from 0 and the rows fade in, both ways (2026-12-14 Eric: "做个过渡
   动画，不要生硬的切"). */
.row-reveal {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 280ms cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 200ms ease;
}

.row-reveal.is-open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.row-reveal > div {
  min-height: 0;
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .row-reveal {
    transition: none;
  }
}

/* Phones: cards run edge to edge, so the form gets the full width. */
@media (max-width: 639px) {
  .sheet {
    border-inline: 0;
    border-radius: 0;
  }
  .sheet-section {
    padding: 1.25rem 1rem;
  }
}

@media (max-width: 1023px) {
  /* The document scrolls on phones. Stop the whole viewport bouncing after
     a fling reaches either edge, without intercepting touch or momentum. */
  html:has(.selector-page:not(.is-embed)) {
    overscroll-behavior-y: none;
  }

  .row {
    min-height: 2.875rem;
    padding-top: 0.25rem;
    padding-bottom: 0.25rem;
  }
}

/* Form cards */
.page .sheet {
  display: grid;
  gap: 1rem;
  border: 0;
  border-radius: 0;
  background: none;
  box-shadow: none;
}

.page .sheet-section {
  padding: 0;
  border: 1px solid var(--color-line);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.04);
}

.page .sheet-section + .sheet-section {
  border-top: 1px solid var(--color-line);
}

.card-head {
  display: flex;
  align-items: center;
  padding: 1rem 1.25rem 0.75rem;
}

.card-head h2 {
  --selector-weight: 600;
}

.rows {
  display: block;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 3.25rem;
  padding: 0.4375rem 1.25rem;
  border-top: 1px solid var(--color-line);
}

.row-label {
  min-width: 0;
  font-size: 0.875rem;
  line-height: 1.3;
  color: var(--color-ink-2);
}

.row-value {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  width: 13rem;
  min-width: 0;
  align-items: center;
  gap: 0.375rem;
}

.row-control {
  width: 100%;
  min-width: 0;
  flex: 1 1 4rem;
  height: 2.375rem;
  border: 1px solid var(--color-control-line);
  border-radius: 9px;
  background-color: var(--surface);
  box-shadow: var(--shadow-control);
  padding: 0 0.75rem;
  font-size: 0.875rem;
  font-weight: 400;
  color: var(--color-ink);
  font-variant-numeric: tabular-nums;
  text-overflow: ellipsis;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

select.row-control,
.row-control.menu-btn {
  cursor: pointer;
  padding-right: 2rem;
  background-repeat: no-repeat;
  /* heroicons 24/outline chevron-up-down */
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='%2371717a'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9'/%3E%3C/svg%3E");
  background-size: 1rem;
  background-position: right 0.5rem center;
}

.row-control:hover {
  border-color: var(--color-muted);
}

.row-control.menu-btn {
  display: flex;
  align-items: center;
  text-align: left;
}

.row-control.menu-btn:disabled {
  cursor: not-allowed;
}

.menu-value {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The list of a menu: under its control, at the control's width. */
.menu-list {
  position: fixed;
  z-index: 60;
  display: flex;
  flex-direction: column;
  gap: 1px;
  max-width: calc(100vw - 1.5rem);
  /* The rows scroll inside (.menu-scroll); a pinned 自定义 stays outside. */
  overflow: hidden;
  padding: 0.3125rem;
  border: 1px solid var(--color-line-2, #d5d5d9);
  border-radius: 12px;
  background: var(--surface);
  box-shadow:
    0 1px 2px rgb(var(--shadow-rgb) / 0.06),
    0 10px 26px -6px rgb(var(--shadow-rgb) / 0.18);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  transform-origin: top;
  will-change: transform, opacity;
  /* Crisp native-app feel: fast single-surface pop without clipping the shadow
     or staggering rows across 400 ms. */
  animation: menu-list-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

.menu-list[data-side="top"] {
  transform-origin: bottom;
  animation-name: menu-list-in-up;
}

.menu-list[data-closing] {
  pointer-events: none;
  animation: menu-list-out 110ms cubic-bezier(0.4, 0, 1, 1) both;
}

.menu-list[data-side="top"][data-closing] {
  animation-name: menu-list-out-up;
}

.menu-scroll {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  flex-direction: column;
  gap: 1px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-color: auto;
}

.menu-scroll::-webkit-scrollbar {
  width: 8px;
}

.menu-scroll::-webkit-scrollbar-track {
  background: transparent;
  margin-block: 4px;
}

.menu-scroll::-webkit-scrollbar-thumb {
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: content-box;
  background-color: rgb(var(--ink-rgb) / 0.14);
}

.menu-scroll::-webkit-scrollbar-thumb:hover {
  background-color: rgb(var(--ink-rgb) / 0.24);
}

@supports not selector(::-webkit-scrollbar) {
  .menu-scroll {
    scrollbar-width: thin;
    scrollbar-color: rgb(var(--ink-rgb) / 0.18) transparent;
  }
}

@keyframes menu-list-in {
  from {
    opacity: 0;
    transform: translateY(-4px) scale(0.985);
  }
}

@keyframes menu-list-in-up {
  from {
    opacity: 0;
    transform: translateY(4px) scale(0.985);
  }
}

@keyframes menu-list-out {
  to {
    opacity: 0;
    transform: translateY(-2px) scale(0.985);
  }
}

@keyframes menu-list-out-up {
  to {
    opacity: 0;
    transform: translateY(2px) scale(0.985);
  }
}

.menu-item {
  display: flex;
  flex: none;
  min-height: 2.125rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0 0.5rem 0 0.625rem;
  border-radius: 8px;
  color: var(--color-ink-2);
  cursor: pointer;
  user-select: none;
  transition: background-color 60ms ease, color 60ms ease, transform 80ms ease;
}

.menu-item:not([aria-disabled]):active {
  transform: scale(0.99);
}

.menu-item[data-active] {
  background: var(--surface-3);
  color: var(--color-ink);
}

.menu-item[aria-selected="true"] {
  --selector-weight: 600;
  color: var(--color-accent);
  font-weight: 600;
}

.menu-item[aria-disabled] {
  color: var(--color-caption);
  cursor: not-allowed;
}

.menu-tick {
  height: 1rem;
  width: 1rem;
  flex: none;
}

@media (prefers-reduced-motion: reduce) {
  .menu-list,
  .menu-list[data-closing],
  .menu-item {
    animation: none;
    transition: none;
  }
}

/* The capacity / current field opens a list on a click like the menus, so
   it shows the hand too; once in it, the text cursor for typing (2026-12-12 Eric). */
.combo-input {
  cursor: pointer;
}

.combo[data-editing] .combo-input:focus {
  cursor: text;
}

/* No caret unless typing: a click is a menu (2026-12-12 Eric). */
.combo:not([data-editing]) .combo-input {
  caret-color: transparent;
}

.row-control:focus-visible,
.row-control.menu-btn[data-open] {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-accent) 22%, transparent);
}

.row-control:disabled {
  cursor: not-allowed;
  border-color: var(--color-line);
  background-color: var(--color-page);
  box-shadow: none;
  color: var(--color-caption);
}

.row-unit {
  flex-shrink: 0;
  min-width: 1.25rem;
  text-align: center;
  font-size: 0.75rem;
  color: var(--color-muted);
}

.row-back {
  display: inline-flex;
  height: 2.375rem;
  width: 2.375rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-control-line);
  border-radius: 9px;
  background: var(--surface);
  box-shadow: var(--shadow-control);
  color: var(--color-muted);
  transition: border-color 150ms ease, color 150ms ease;
}

.row-back:hover {
  border-color: var(--color-muted);
  color: var(--color-ink);
}

.row-back:focus-visible {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-accent) 22%, transparent);
}

/* Two columns: the form takes two parts in five, and the controls take
   half of a row, so both grow with the window (2026-11-14: a fixed 28rem
   form read as narrow beside the result). */
@media (min-width: 1024px) {
  .row-value {
    width: 52%;
  }
}

@media (max-width: 639px) {
  .page .sheet {
    padding: 0 0.75rem;
  }
  .row {
    padding-inline: 1rem;
  }
  .card-head {
    padding-inline: 1rem;
  }
  .row-value {
    width: 11rem;
  }
  /* Phones: 44 px touch targets. */
  .row-control,
  .row-back {
    height: 2.75rem;
  }
  .row-back {
    width: 2.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .row-control,
  .row-back {
    transition: none;
  }
}

/* Typed fields: the example text reads at 5.4:1, not Tailwind's half-ink. */
.row-control::placeholder {
  color: var(--color-muted);
  -webkit-text-fill-color: var(--color-muted);
  opacity: 1;
}

/* Leave room for seven Chinese characters on narrow phones. */
@media (max-width: 359px) {
  .row { gap: 0.5rem; }
  .row-value:lang(zh) { width: clamp(10rem, 100% - 6.75rem, 11rem); }
  select.row-control { padding-right: 1.75rem; }
}

/* Two typed values in one row (LI and AC): they share the width one
   control has, so the column edge stays straight on a phone too. */
.row-pair .row-value {
  flex-wrap: nowrap;
}

.row-pair .row-control {
  flex: 1 1 0;
  padding-inline: 0.5rem;
}

@media print {
  .selector-page {
    height: auto !important;
    overflow: visible !important;
  }
  .page-grid {
    display: block !important;
    max-width: none !important;
    height: auto !important;
    padding: 0 !important;
  }
}

/* Wide screens: the card stays under the header and is as tall as the
   window leaves room for, never taller than the form and never shorter
   than its own content. So the two columns end on one line at the end of
   the page. Spare height makes the sketch larger instead of leaving an
   empty band. Nothing scrolls inside the card: a card taller than the
   window rides up with the page at the very end, held by its column
   (2026-11-14: a stretched panel left a gap; an inner scroll hid 其他可选). */
@media (min-width: 1024px) {
  .selector-page {
    --topbar-h: 3.5rem;
    --below-columns: 1.25rem;
    --pane-sb: 0px;
    --col-gutter: max(2rem, calc((100vw - 1280px) / 2 + 2rem));
    height: 100dvh;
    overflow: hidden;
  }
  .selector-page.is-embed {
    --topbar-h: 0px;
  }
  /* Two independent scroll columns spanning the full viewport width so
     scrolling in the outer margins still moves the nearer column, while
     cards keep the exact 1280px centered 2:3 geometry (2026-12-15 Eric). */
  .selector-page .page-grid {
    max-width: none;
    flex: 1 1 0;
    min-height: 0;
    align-items: stretch;
    align-content: stretch;
    gap: 0;
    padding: 0;
    grid-template-columns:
      calc(var(--col-gutter) + max(25rem, (min(100vw, 1280px) - 6rem) * 0.4) + 1rem + var(--pane-sb) / 2)
      minmax(0, 1fr);
  }
  .selector-page .col-scroll {
    --pane-sb: 0px;
    height: 100%;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior-y: contain;
    padding-top: 1.25rem;
    padding-bottom: 1px;
    -webkit-overflow-scrolling: touch;
  }
  @media (hover: hover) and (pointer: fine) {
    .selector-page {
      --pane-sb: 9px;
    }
    .selector-page .col-scroll {
      /* Break scrollbar-color inheritance from html so Chromium/Safari keep
         ::-webkit-scrollbar active and run the --pane-thumb fade-out. */
      scrollbar-color: auto;
    }
    .selector-page .col-scroll[data-scrolling] {
      --pane-thumb: rgb(var(--ink-rgb) / 0.14);
    }
    .selector-page .col-scroll[data-scrolling="hover"] {
      --pane-thumb: rgb(var(--ink-rgb) / 0.24);
    }
    @media (prefers-reduced-motion: no-preference) {
      .selector-page .col-scroll { transition: --pane-thumb 380ms ease-out; }
      .selector-page .col-scroll[data-scrolling] { transition-duration: 160ms; }
      .selector-page .col-scroll[data-scrolling="hover"] { transition-duration: 180ms; }
    }
    .selector-page .col-scroll::-webkit-scrollbar {
      width: var(--pane-sb);
    }
    .selector-page .col-scroll::-webkit-scrollbar-track {
      background: transparent;
      margin-block: 0;
    }
    .selector-page .col-scroll::-webkit-scrollbar-thumb {
      border-radius: 999px;
      border: 2px solid transparent;
      background-clip: content-box;
      background-color: var(--pane-thumb, transparent);
    }
    /* Explicit thumb rules so WebKit/Safari repaints when data-scrolling toggles. */
    .selector-page .col-scroll[data-scrolling]::-webkit-scrollbar-thumb {
      background-color: var(--pane-thumb, rgb(var(--ink-rgb) / 0.14));
    }
    .selector-page .col-scroll[data-scrolling="hover"]::-webkit-scrollbar-thumb {
      background-color: var(--pane-thumb, rgb(var(--ink-rgb) / 0.24));
    }
    .selector-page .col-scroll::-webkit-scrollbar-thumb:active {
      background-color: rgb(var(--ink-rgb) / 0.34);
    }
    @supports not selector(::-webkit-scrollbar) {
      .selector-page .col-scroll {
        scrollbar-width: thin;
        scrollbar-color: var(--pane-thumb, transparent) transparent;
      }
    }
  }
  .selector-page .form-col {
    padding-left: var(--col-gutter);
    padding-right: calc(1rem - var(--pane-sb) / 2);
  }
  .selector-page .sheet {
    margin-bottom: var(--below-columns);
  }
}

/* Both columns are the same kind of card: one radius, one quiet shadow. */
.page .sheet-section {
  border-radius: 16px;
  box-shadow: 0 1px 2px rgb(var(--shadow-rgb) / 0.04);
}

/* Detail pass (2026-11-14, Eric: the corners and the spacing did not look
   right). Nine radii from 4 to 18 px were in use, and a 16 px card around
   9 px controls read as bubbly. One scale now: card 12, control and button
   8, menu 10 with 6 px items. */
.page .sheet-section {
  border-radius: 12px;
}

.row-control,
.row-back {
  border-radius: 8px;
}

.menu-list {
  padding: 0.25rem;
  border-radius: 10px;
}

.menu-item {
  border-radius: 6px;
}

.menu-item {
  min-height: 2rem;
}

/* Rows: hairlines stop short of the card's edge and none sits under the
   title, so the card reads as one group, not a ruled table. Controls are
   36 px in a 52 px row: 8 px above and below, 16 px between two. */
.page .sheet {
  gap: 1.25rem;
}

.rows {
  padding-bottom: 0.5rem;
}

.row {
  position: relative;
  border-top: 0;
}

.row::before {
  content: "";
  position: absolute;
  top: 0;
  right: 1.25rem;
  left: 1.25rem;
  height: 1px;
  background: var(--color-line);
  opacity: 0.55;
}

.rows > .row:first-child::before {
  display: none;
}

.card-head {
  padding-bottom: 0.375rem;
}

.row-control,
.row-back {
  height: 2.25rem;
}

.row-back {
  width: 2.25rem;
}

.row-control:hover,
.row-back:hover {
  border-color: var(--control-hover-line);
}

select.row-control,
.row-control.menu-btn {
  /* heroicons 24/outline chevron-up-down, quieter */
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='%2371717a'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9'/%3E%3C/svg%3E");
  background-size: 0.875rem;
  background-position: right 0.625rem center;
}

html[data-theme="dark"] select.row-control,
html[data-theme="dark"] .row-control.menu-btn {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='%23a1a1aa'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9'/%3E%3C/svg%3E");
}

@media (min-width: 640px) {
  .row,
  .card-head {
    padding-inline: 1.5rem;
  }
  .row::before {
    right: 1.5rem;
    left: 1.5rem;
  }
}

@media (max-width: 639px) {
  .row::before {
    right: 1rem;
    left: 1rem;
  }
  /* Phones keep 44 px touch targets. */
  .row-control,
  .row-back {
    height: 2.75rem;
  }
  .row-back {
    width: 2.75rem;
  }
}

/* Form cards: 24 px at the sides, 20 px above the title, and 23 px under
   the last control so it reads as far from the edge as the title's letters
   (2026-12-12 Eric: the last row sat tight). */
.card-head {
  padding-top: 1.25rem;
  padding-bottom: 0.5rem;
}

.rows {
  padding-bottom: 1rem;
}

@media (max-width: 639px) {
  /* 8px on each side of the divider, 16px below the final control. */
  .sheet-section .row {
    padding-block: 0.5rem;
  }
  .sheet-section > .rows {
    padding-bottom: 0.5rem;
  }
}

.lang-btn.has-label {
  display: inline-flex;
  width: auto;
  height: 2.25rem;
  align-items: center;
  gap: 0.375rem;
  padding: 0 0.625rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 400;
}

@media (max-width: 639px) {
  .lang-btn.has-label { height: 2.75rem; }
}

@media (max-width: 359px) {
  .lang-btn.has-label { padding-inline: .375rem; gap: .25rem; }
}

/* A typed number with its unit and list arrow inside the box (NumberCombo). */
.combo {
  --combo-h: 2.25rem;
  position: relative;
  display: block;
  width: 100%;
  min-width: 0;
  flex: 1 1 4rem;
}

@media (max-width: 639px) {
  .combo {
    --combo-h: 2.75rem;
  }
}

.combo-end {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  height: var(--combo-h);
  align-items: center;
  gap: 0.125rem;
  padding-right: 0.25rem;
}

.combo-input {
  padding-right: 2.5rem;
}

/* The unit drawn right after the number: a copy of the text, unseen, then the unit. */
.combo-mirror {
  pointer-events: none;
  position: absolute;
  top: 0;
  left: 0;
  right: 2.5rem;
  display: flex;
  height: var(--combo-h);
  align-items: center;
  overflow: hidden;
  padding-left: calc(0.75rem + 1px);
  font-size: 0.875rem;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
  white-space: pre;
}

.combo-ghost {
  visibility: hidden;
}

/* The unit and the room after it: the menu part of the box. */
.combo-unit,
.combo-rest {
  pointer-events: auto;
  cursor: pointer;
}

.combo-rest {
  align-self: stretch;
  flex: 1;
}

.combo-unit {
  color: var(--color-ink);
}

.combo-unit.is-empty {
  color: var(--color-caption);
}

.combo-btn {
  display: inline-flex;
  height: 1.875rem;
  width: 1.75rem;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  /* Same size and grey as the other boxes' arrow (2026-12-12 review). */
  color: var(--icon-soft);
  cursor: pointer;
}

@media (max-width: 639px) {
  /* Use the input's reserved space. Keep the chevron 18px from the edge. */
  .combo-end { padding-right: 0; }
  .combo-btn { width: 2.5rem; height: 100%; padding-left: .25rem; }
}

.combo:hover .combo-input {
  border-color: var(--control-hover-line);
}

.combo[data-quiet]:not([data-open]) .combo-input:focus-visible {
  border-color: var(--color-control-line);
  box-shadow: var(--shadow-control);
}

.combo[data-quiet]:not([data-open]):hover .combo-input:focus-visible {
  border-color: var(--control-hover-line);
}

.combo:not([data-quiet]) .combo-input:focus-visible {
  border-color: var(--color-accent);
}

.combo[data-open] .combo-input {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-accent) 22%, transparent);
}

/* 自定义 stays in sight on the edge next to the field: above the rows when
   the list opens below it, under them when it opens above (2026-12-14 Eric:
   "自定义一直要显示在屏幕上"; 2026-12-15: "为什么这个自定义不是靠近input").
   It sits outside the scrolling rows (.menu-scroll), so no number can leak
   past it and nothing moves at the end of a scroll (2026-12-15 Eric: a
   sticky row inside the scroll let a sliver through and jumped). */
.menu-item-custom {
  position: relative;
  order: -1;
  margin-bottom: 0.5rem;
}

.menu-item-custom::before {
  content: "";
  position: absolute;
  bottom: -0.25rem;
  left: 0.25rem;
  right: 0.25rem;
  border-top: 1px solid var(--color-line);
}

.menu-list[data-side="top"] .menu-item-custom {
  order: 1;
  margin-top: 0.5rem;
  margin-bottom: 0;
}

.menu-list[data-side="top"] .menu-item-custom::before {
  top: -0.25rem;
  bottom: auto;
}

/* Phones, tighter (2026-12-12 Eric: "有点宽了"). Narrower side gutters, a
   16 px inset in the card and shorter gaps between the type, its parts,
   the loads and the type's data. Desktop is unchanged. */
@media (max-width: 639px) {
  .page .sheet {
    padding: 0 0.5rem;
  }
}

html[data-theme="dark"] .page .sheet-section,
html[data-theme="dark"] .sheet {
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.015), 0 12px 32px -20px rgb(0 0 0 / 0.6);
}

@media (max-width: 639px), (pointer: coarse) {
  .row-control,
  .combo-mirror {
    font-family: inherit;
    font-size: 16px;
    font-size-adjust: ic-width 0.875;
    font-weight: 400;
    color: var(--color-ink-2);
    -webkit-text-fill-color: currentColor;
  }
  .combo-unit:not(.is-empty) {
    color: inherit;
  }
  /* Older Safari must also keep the 16px focus threshold. */
  @supports not (font-size-adjust: ic-width 0.875) {
    .row-label { font-size: 16px; }
  }
}

/* A finger needs taller rows than a mouse (#147: phones use this list too). */
@media (pointer: coarse) {
  .menu-list .menu-item {
    min-height: 2.75rem;
  }
}

/* Keep the light reading weight inside the selector. Other pages have
   their own hierarchy, notably the plugin examples and family watermarks. */
.selector-page .page-grid *,
.menu-list * {
  font-weight: var(--selector-weight, 400) !important;
}
`;
