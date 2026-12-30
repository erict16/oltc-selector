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

/* Rows that open below a choice (计算过程): the height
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

/* A form row: out of reach while closed, and room at the sides for the focus ring. */
.steps-reveal > div {
  margin-inline: -6px;
  padding-inline: 6px;
  visibility: hidden;
  transition: visibility 280ms;
}

.steps-reveal.is-open > div {
  visibility: visible;
}

@media (prefers-reduced-motion: reduce) {
  .row-reveal, .steps-reveal > div {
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

@media (max-width: 639px) {
  .page .sheet {
    padding: 0 0.75rem;
  }
  .card-head {
    padding-inline: 1rem;
  }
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
  .selector-page.no-header {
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

/* Rows: hairlines stop short of the card's edge and none sits under the
   title, so the card reads as one group, not a ruled table. Controls are
   36 px in a 52 px row: 8 px above and below, 16 px between two. */
.page .sheet {
  gap: 1.25rem;
}

.card-head {
  padding-bottom: 0.375rem;
}

@media (min-width: 640px) {
  .card-head {
    padding-inline: 1.5rem;
  }
}

/* Form cards: 24 px at the sides, 20 px above the title, and 23 px under
   the last control so it reads as far from the edge as the title's letters
   (2026-12-12 Eric: the last row sat tight). */
.card-head {
  padding-top: 1.25rem;
  padding-bottom: 0.5rem;
}

.lang-btn.has-label {
  display: inline-flex;
  width: auto;
  height: 2rem;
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

/* Keep the light reading weight inside the selector. Other pages have
   their own hierarchy, notably the plugin examples and family watermarks. */
.selector-page .page-grid *{
  font-weight: var(--selector-weight, 400) !important;
}
`;
