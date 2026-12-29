import { css } from "./css";

/**
 * Colour, type and radius tokens: one light set (:root) and one dark
 * set (html[data-theme="dark"]). lib/theme.ts sets the attribute before paint.
 */
export const tokens = css`
:root {
  /* Latin (incl. ±) from IBM Plex (app/fonts.ts sets --font-plex-*); CJK
     from the system face. Mono only for type strings. */
  --font-sans: var(--font-plex-sans, "IBM Plex Sans"), "PingFang SC", "Segoe UI", "Noto Sans SC", "Microsoft YaHei",
    "Noto Sans CJK SC", ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-plex-mono, "IBM Plex Mono"), "JetBrains Mono", "Cascadia Mono", Consolas,
    "SF Mono", Menlo, ui-monospace, monospace;
  --font-type: var(--font-sans);
  /* Colour (2026-12-21): one cool ink scale, one cobalt accent, and the
     status hues only where the user must act. Every other place (bars,
     badges, the working, the changelog) takes ink tints or the accent.
     Text on white: ink 17.3, ink-2 10.8, muted 5.7, accent 6.0, warn 5.7,
     danger 6.5. */
  --color-paper: #f4f4f5;
  --color-field: var(--surface-2);
  --color-card-rule: #e4e4e7;
  --color-ink: #18181b;
  --color-ink-2: #3a3a41;
  --color-muted: #62626b;
  --color-caption: var(--color-muted);
  --color-rule: #e7e7e9;
  --color-rule-2: #dcdcdf;
  --color-accent: #2864a8;
  --color-accent-ink: #fff;
  --color-ok: #23744d;
  --color-warn: #8d5d1c;
  --color-warn-bg: #fdf6e8;
  --color-danger: #a83630;
  --radius-sm: 6px;
  --radius-md: 8px;
}

/* Neutral greys (2026-12-21 Eric: 背景的淡淡蓝色合理吗): the surfaces carry no
   blue, so the one cobalt (accent, bars, winding) is the only colour that
   marks something. Same lightness steps as the cool scale before.
   Light and dark (2026-12-13 Eric). Surfaces and the few fixed tints go
   through these roles; html[data-theme="dark"] below gives
   each its dark value. lib/theme.ts sets the attribute before paint. */
:root {
  --surface: #fff;
  --surface-rgb: 255 255 255;
  --surface-2: #fafafa;
  --surface-3: #f2f2f3;
  --surface-hover: #e8e8ea;
  /* The header is a strip of its own: white over the grey page, a step above it in dark. */
  --bar-ground: var(--surface);
  --bar-tint: rgb(var(--ink-rgb) / 0.055);
  --bar-tint-2: rgb(var(--ink-rgb) / 0.1);
  --doc-bg: #fff;
  --ink-rgb: 24 24 27;
  --shadow-rgb: 24 24 27;
  --on-ink: #fff;
  --ink-hover: #2f2f35;
  --icon-soft: #81818a;
  --control-hover-line: #acacb3;
  --sketch-dot: #e3e3e6;
  --land-title-end: #3f3f46;
  --caution-ink: #5e411d;
  --now-bg: color-mix(in srgb, var(--color-accent) 9%, var(--surface));
  --now-ink: var(--color-accent);
  --pulse-hi: #0369a1;
  --pulse-lo: #bae6fd;
  --bar-fill: #4788c7;
  --bar-tight: var(--color-warn);
  --step-line: var(--color-line-2);
  /* Page roles (2026-11-11 redesign). */
  --color-page: var(--color-paper);
  --color-line: var(--color-rule);
  --color-line-2: var(--color-rule-2);
  --color-control-line: #d5d5d9;
  --color-accent-strong: #195392;
  --shadow-control: 0 1px 2px rgb(var(--shadow-rgb) / 0.05);
  /* The model, parts, sketch and numbers in the page typeface. */
  --sketch-font: var(--font-sans);
  --type-advance: 0.7;
}

/* ── Dark (2026-12-13 Eric; layers retuned 2026-12-21) ─────────────────
   A cool charcoal ground (not black), cards one step up, recessed parts
   half a step down, hairlines instead of shadows. The accent is the same
   cobalt, lighter and calmer. Text on the cards: ink 14.3, ink-2 10.2,
   muted 6.4, accent 7.7, warn 9.1, danger 6.8. */
html[data-theme="dark"] {
  color-scheme: dark;
  --color-paper: #111113;
  --color-card-rule: #2a2a2e;
  --color-ink: #ececee;
  --color-ink-2: #c7c7cc;
  --color-muted: #9d9da5;
  --color-rule: #2a2a2e;
  --color-rule-2: #343439;
  --color-accent: #6096d4;
  --color-accent-ink: #111113;
  --color-ok: #84bd9e;
  --color-warn: #e0b67b;
  --color-warn-bg: rgb(224 182 123 / 0.08);
  --color-danger: #ea8881;
  --color-control-line: #424248;
  --color-accent-strong: #78aae2;
  --shadow-control: 0 1px 2px rgb(0 0 0 / 0.35);

  --surface: #1a1a1d;
  --surface-rgb: 26 26 29;
  --surface-2: #161618;
  --surface-3: #222225;
  --surface-hover: #2b2b2f;
  --bar-ground: var(--surface-2);
  --bar-tint: var(--surface-3);
  --bar-tint-2: var(--surface-hover);
  --doc-bg: #131315;
  --ink-rgb: 236 236 238;
  --shadow-rgb: 0 0 0;
  --on-ink: #111113;
  --ink-hover: #ffffff;
  --icon-soft: #77777f;
  --control-hover-line: #56565e;
  --sketch-dot: #2c2c30;
  --land-title-end: #b0b0b8;
  --caution-ink: #e8cda1;
  --pulse-hi: #4fb6f0;
  --pulse-lo: #17324a;
  --bar-fill: #4f8ec9;
}
`;
